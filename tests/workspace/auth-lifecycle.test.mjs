import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';

import { hashPassword } from '../../worker/src/auth.ts';

const workerDirectory = resolve('worker');
const wrangler = resolve(workerDirectory, 'node_modules/wrangler/bin/wrangler.js');
const origin = 'http://127.0.0.1:5173';

async function waitForWorker(url, process, output) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (process.exitCode != null) throw new Error(`本地授权服务提前退出：\n${output()}`);
    try {
      const response = await fetch(`${url}/api/workspace/health`, { headers: { Connection: 'close' } });
      await response.text();
      if (response.ok) return;
    } catch {
      // Wrangler 启动和初始化 D1 时会短暂拒绝连接。
    }
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 100));
  }
  throw new Error(`本地授权服务启动超时：\n${output()}`);
}

test('授权码注册、续期、停用授权码和停用账号形成完整闭环', { timeout: 60_000 }, () => lifecycle(false));
test('邀请、首次改密、数学助手统一身份与权限隔离', { timeout: 120_000 }, () => lifecycle(true));

async function lifecycle(inviteOnly) {
  const persistDirectory = await mkdtemp(resolve(tmpdir(), 'sjhk-workspace-auth-test-'));
  const port = 18788 + Math.floor(Math.random() * 500);
  const baseUrl = `http://127.0.0.1:${port}`;
  let workerProcess;
  let workerOutput = '';
  try {
    const migration = spawnSync(process.execPath, [wrangler,
      'd1', 'migrations', 'apply', 'AUTH_DB', '--local', '--persist-to', persistDirectory,
    ], { cwd: workerDirectory, encoding: 'utf8' });
    assert.equal(migration.status, 0, `${migration.error || ''}\n${migration.stdout}\n${migration.stderr}`);

    const localSql = (db, command)=>{
      const result=spawnSync(process.execPath,[wrangler,'d1','execute',db,'--local','--persist-to',persistDirectory,'--command',command],
        {cwd:workerDirectory,encoding:'utf8'});
      assert.equal(result.status,0,result.stderr);
    };
    const initialAdminPassword = inviteOnly ? String(24681357) : 'Admin2026';
    const changedAdminPassword = 'Admin2027';
    const adminHash = await hashPassword(initialAdminPassword);
    const variables = {
      WORKSPACE_ADMIN_USERNAME: 'workspaceadmin',
      WORKSPACE_PERSONAL_MODE: String(inviteOnly),
      WORKSPACE_INVITE_ONLY: String(inviteOnly),
      WORKSPACE_ADMIN_PASSWORD_HASH: adminHash,
      WORKSPACE_SESSION_SECRET: 'test-session-secret-2026',
      WORKSPACE_LICENSE_PEPPER: 'test-license-pepper-2026',
      WORKSPACE_PASSWORD_PEPPER: 'test-password-pepper-2026',
    };
    const argumentsList = ['dev', '--local', '--port', String(port), '--persist-to', persistDirectory];
    Object.entries(variables).forEach(([key, value]) => argumentsList.push('--var', `${key}:${value}`));
    workerProcess = spawn(process.execPath, [wrangler, ...argumentsList], { cwd: workerDirectory, stdio: ['ignore', 'pipe', 'pipe'] });
    workerProcess.stdout.on('data', (chunk) => { workerOutput += chunk; });
    workerProcess.stderr.on('data', (chunk) => { workerOutput += chunk; });
    await waitForWorker(baseUrl, workerProcess, () => workerOutput);

    async function request(path, { method = 'GET', body, cookie = '' } = {}) {
      const response = await fetch(`${baseUrl}/api/workspace${path}`, {
        method,
        headers: {
          // Synchronous D1 fixture setup can outlast the local Worker's keep-alive.
          Connection: 'close',
          Accept: 'application/json',
          Origin: origin,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(cookie ? { Cookie: cookie } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const payload = await response.json();
      return {
        response,
        payload,
        cookie: response.headers.get('set-cookie')?.split(';')[0] || cookie,
      };
    }

    let result = await request('/auth/login', {
      method: 'POST', body: { username: 'workspaceadmin', password: initialAdminPassword },
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.user.mustChangePassword, true);
    let adminCookie = result.cookie;

    if (inviteOnly) {
      const dbMigration=spawnSync(process.execPath,[wrangler,'d1','migrations','apply','DB','--local','--persist-to',persistDirectory],
        {cwd:workerDirectory,encoding:'utf8'});
      assert.equal(dbMigration.status,0,dbMigration.stderr);
      localSql('DB',`INSERT INTO teachers (id,email,display_name) VALUES ('teacher-primary','test@example.invalid','测试教师');
        INSERT INTO classes (id,teacher_id,name) VALUES ('existing','teacher-primary','旧班级');`);
      const setupKey=randomBytes(32).toString('base64url');
      localSql('AUTH_DB',`INSERT INTO math_teacher_links(user_id,teacher_id) SELECT id,'teacher-primary' FROM users WHERE role='admin';
        UPDATE users SET setup_link_hash='${createHash('sha256').update(setupKey).digest('base64url')}' WHERE role='admin';`);
      assert.equal((await request('/auth/session',{cookie:adminCookie})).payload.authenticated,false);
      const body={username:'workspaceadmin',password:initialAdminPassword};
      assert.equal((await request('/auth/login',{method:'POST',body})).response.status,403);
      const entry=await request('/auth/login',{method:'POST',body:{...body,setupKey}});
      assert.equal(entry.payload.user.mustChangePassword,true);
      adminCookie=entry.cookie;
      assert.equal((await request('/math/auth/me',{cookie:adminCookie})).response.status,403);
    }

    result = await request('/auth/change-password', {
      method: 'POST', cookie: adminCookie,
      body: { currentPassword: initialAdminPassword, newPassword: changedAdminPassword },
    });
    assert.equal(result.response.status, 200);

    if (inviteOnly) {
      assert.equal((await request('/math/auth/me',{cookie:adminCookie})).payload.teacher.id,'teacher-primary');
      const roster=await request('/math/classes',{cookie:adminCookie});
      assert.ok(roster.payload.classes.some(c=>c.id==='existing'));
      assert.equal((await request('/math/auth/me')).response.status,401);
      assert.equal((await fetch(baseUrl+'/api/auth/me')).status,401);
      assert.equal((await fetch(baseUrl+'/api/classes')).status,401);
      assert.equal((await request('/mode')).payload.inviteOnly, true);
      const generate = async () => {
        const issued = await request('/admin/licenses', {
          method: 'POST', cookie: adminCookie, body: {count: 3, plan: 'yearly', redeemBeforeDays: 0},
        });
        assert.equal(issued.response.status, 201);
        assert.equal(issued.payload.codes.length, 1);
        const [invitation] = issued.payload.codes;
        assert.equal(invitation.durationDays, 0);
        assert.ok(Math.abs(Date.parse(invitation.redeemBefore) - Date.now() - 7 * 86400000) < 10000);
        return invitation;
      };
      const join = (licenseCode, username) => request('/auth/register', {
        method: 'POST', body: {licenseCode, username, role:'admin', password:'Invited2026', acceptedTerms:true, termsVersion:'2026-12-27'},
      });
      const revoke = id => request('/admin/licenses/'+id+'/revoke', {method:'POST', cookie:adminCookie, body:{}});
      assert.equal((await join('', 'noinvitation')).response.status,400);
      const unused = await generate();
      assert.equal((await join(unused.code.replace('SJIV','SJHK'), 'oldcode')).response.status,400);
      assert.equal((await revoke(unused.id)).response.status,200);
      assert.equal((await join(unused.code,'revoked')).response.status,400);
      const expired = await generate();
      const backdate = spawnSync(process.execPath, [wrangler,'d1','execute','AUTH_DB','--local','--persist-to',persistDirectory,
        '--command', "UPDATE license_codes SET redeem_before='2001-01-01' WHERE id='"+expired.id+"'"],
      {cwd:workerDirectory,encoding:'utf8'});
      assert.equal(backdate.status,0,backdate.stderr);
      assert.equal((await join(expired.code,'expired')).payload.code,'LICENSE_EXPIRED');
      const fresh = await generate();
      const both = await Promise.all([join(fresh.code,'teacherone'),join(fresh.code,'teachertwo')]);
      assert.equal(both.filter(r=>r.response.status===201).length,1);
      const teacher = both.find(r=>r.response.status===201);
      assert.equal(teacher.payload.user.role,'user');
      assert.equal(teacher.payload.authorized,true);
      assert.equal(teacher.payload.expiresAt,null);
      assert.equal((await request('/math/classes',{cookie:teacher.cookie})).response.status,403);
      assert.equal((await revoke(fresh.id)).response.status,409);
      assert.equal((await join(fresh.code,'repeat')).response.status,400);
      assert.equal((await request('/admin/users',{cookie:teacher.cookie})).response.status,403);
      assert.equal((await request('/admin/licenses',{method:'POST',cookie:teacher.cookie,body:{}})).response.status,403);
      const setStatus=status=>request('/admin/users/'+teacher.payload.user.id+'/status',{method:'POST',cookie:adminCookie,body:{status}});
      assert.equal((await setStatus('disabled')).response.status,200);
      assert.equal((await request('/auth/session',{cookie:teacher.cookie})).payload.authenticated,false);
      assert.equal((await setStatus('active')).response.status,200);
      assert.equal((await request('/auth/login',{method:'POST',body:{username:teacher.payload.user.username,password:'Invited2026'}})).payload.authorized,true);
      if (process.env.WORKSPACE_INVITE_BROWSER === '1') {
        const { checkInvitation } = await import('./invite.browser.mjs');
        const newKey = randomBytes(32).toString('base64url');
        await checkInvitation(baseUrl, variables.WORKSPACE_ADMIN_USERNAME, changedAdminPassword, () => {
          localSql('AUTH_DB',`UPDATE users SET must_change_password=1, password_hash='${adminHash}',
            setup_link_hash='${createHash('sha256').update(newKey).digest('base64url')}' WHERE role='admin'`);
          return {setupKey:newKey, temporary:initialAdminPassword};
        });
      }
      return;
    }

    result = await request('/admin/ai/organize', {
      method: 'POST', cookie: adminCookie,
      body: { text: '明天整理课堂记录', currentDate: '2026-08-23', studentTokens: [] },
    });
    assert.equal(result.response.status, 503);
    assert.equal(result.payload.code, 'MIMO_AI_NOT_CONFIGURED');

    result = await request('/admin/licenses', {
      method: 'POST', cookie: adminCookie,
      body: { count: 2, plan: 'yearly', redeemBeforeDays: 30 },
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.payload.codes.length, 2);
    const [registrationLicense, renewalLicense] = result.payload.codes;

    result = await request('/auth/register', {
      method: 'POST',
      body: {
        username: 'testteacher', password: 'Teacher2026',
        licenseCode: registrationLicense.code, acceptedTerms: true, termsVersion: '2026-08-27',
      },
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.payload.authorized, true);
    const userId = result.payload.user.id;
    let userCookie = result.cookie;

    const first = await request('/auth/session', { cookie: userCookie });
    assert.equal(first.payload.device.idleMinutes, 5);
    const other = await request('/auth/login', {
      method: 'POST', body: { username: 'testteacher', password: 'Teacher2026', trusted: 'on' },
    });
    const second = await request('/auth/session', { cookie: other.cookie });
    assert.equal(second.payload.device.idleMinutes, 15);
    assert.equal(second.payload.device.remember, false);
    const devices = await request('/auth/devices', { cookie: userCookie });
    assert.equal(devices.payload.devices.length, 2);
    const change = { action: 'update', id: devices.payload.current, trusted: true, name: '私人电脑' };
    assert.equal((await request('/auth/devices', { method: 'POST', cookie: userCookie, body: change })).response.status, 401);
    const trusted = await request('/auth/devices', {
      method: 'POST', cookie: userCookie, body: { ...change, password: 'Teacher2026' },
    });
    assert.equal(trusted.response.status, 200);
    const activity = await request('/auth/activity', { method: 'POST', cookie: userCookie, body: {} });
    assert.equal(activity.payload.device.trusted, true);
    assert.equal(activity.payload.device.name, change.name);
    const remembered = { ...change, remember: true };
    const updateDevice = body => request('/auth/devices', { method: 'POST', cookie: userCookie, body });
    assert.equal((await updateDevice(remembered)).response.status, 401);
    const enabled = await updateDevice({ ...remembered, password: 'Teacher2026' });
    assert.equal(enabled.response.status, 200);
    assert.match(enabled.response.headers.get('set-cookie'), /Max-Age=2592000; HttpOnly/);
    const afterEnable = (await request('/auth/session', {cookie:userCookie})).payload.device;
    assert.equal(afterEnable.lockAt, Date.parse(afterEnable.expiresAt));
    assert.equal(afterEnable.remember, true);
    assert.ok(Math.abs(afterEnable.lockAt - Date.now() - 30 * 86400000) < 60000);
    localSql('AUTH_DB', `UPDATE sessions SET activity_at='2001-01-01T00:00:00.000Z'
      WHERE id IN ('${change.id}','${second.payload.device.id}')`);
    assert.equal((await request('/sync/status', {cookie:other.cookie})).response.status, 423);
    const stillActive = await request('/auth/activity', {method:'POST',cookie:userCookie,body:{}});
    assert.equal(stillActive.payload.device.locked, false);
    assert.equal(stillActive.payload.device.expiresAt, afterEnable.expiresAt);
    assert.equal((await updateDevice({ ...change, remember:false })).response.status, 200);
    assert.equal((await request('/auth/session',{cookie:userCookie})).payload.device.idleMinutes, 15);
    const personal = await request('/auth/login', {
      method:'POST', body:{username:'testteacher',password:'Teacher2026',remember:'on'},
    });
    const privateSession=(await request('/auth/session',{cookie:personal.cookie})).payload.device;
    assert.equal(privateSession.remember,true);
    assert.equal(privateSession.trusted,false);
    localSql('AUTH_DB', `UPDATE sessions SET expires_at='2001-01-01T00:00:00.000Z' WHERE id='${privateSession.id}'`);
    assert.equal((await request('/auth/session',{cookie:personal.cookie})).payload.authenticated,false);
    const revoke = { action: 'revoke', id: second.payload.device.id };
    await request('/auth/devices', { method: 'POST', cookie: adminCookie, body: revoke });
    assert.equal((await request('/auth/session', { cookie: other.cookie })).payload.authenticated, true);
    await request('/auth/devices', { method: 'POST', cookie: userCookie, body: revoke });
    assert.equal((await request('/auth/session', { cookie: other.cookie })).payload.authenticated, false);

    result = await request('/sync/status', { cookie: userCookie });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.enabled, false);

    const encrypted = {
      cipherVersion: 1,
      algorithm: 'AES-GCM',
      iv: 'AAAAAAAAAAAAAAAA',
      ciphertext: 'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    };
    result = await request('/sync/snapshot', {
      method: 'PUT', cookie: userCookie,
      body: { baseRevision: 0, deviceId: 'test-device', encrypted },
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.revision, 1);

    result = await request('/sync/snapshot', { cookie: userCookie });
    assert.equal(result.response.status, 200);
    assert.deepEqual(result.payload.encrypted, encrypted);

    result = await request('/sync/snapshot', {
      method: 'PUT', cookie: userCookie,
      body: { baseRevision: 0, deviceId: 'stale-device', encrypted },
    });
    assert.equal(result.response.status, 409);
    assert.equal(result.payload.code, 'SYNC_CONFLICT');
    const updated = { ...encrypted, ciphertext: 'C'.repeat(32) };
    result = await request('/sync/snapshot', {
      method: 'PUT', cookie: userCookie,
      body: { baseRevision: 1, purpose: 'archive', encrypted: updated },
    });
    assert.equal(result.payload.revision, 2);
    const history = await request('/sync/history', { cookie: userCookie });
    assert.deepEqual(history.payload.versions.map(row => row.purpose), ['archive', 'auto']);
    assert.deepEqual((await request('/sync/snapshot?revision=1', { cookie: userCookie })).payload.encrypted, encrypted);
    assert.equal((await request('/sync/snapshot?revision=1', { cookie: adminCookie })).response.status, 404);

    result = await request('/admin/ai/organize', {
      method: 'POST', cookie: userCookie,
      body: { text: '尝试调用管理员AI', currentDate: '2026-08-23', studentTokens: [] },
    });
    assert.equal(result.response.status, 403);
    assert.equal(result.payload.code, 'ADMIN_REQUIRED');

    result = await request('/auth/renew', {
      method: 'POST', cookie: userCookie, body: { licenseCode: renewalLicense.code },
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.authorized, true);

    result = await request(`/admin/licenses/${renewalLicense.id}/revoke`, {
      method: 'POST', cookie: adminCookie, body: {},
    });
    assert.equal(result.response.status, 200);
    result = await request('/auth/session', { cookie: userCookie });
    assert.equal(result.payload.authenticated, false);

    result = await request('/auth/login', {
      method: 'POST', body: { username: 'testteacher', password: 'Teacher2026' },
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.payload.authorized, true);
    userCookie = result.cookie;

    result = await request(`/admin/users/${userId}/status`, {
      method: 'POST', cookie: adminCookie, body: { status: 'disabled' },
    });
    assert.equal(result.response.status, 200);
    result = await request('/auth/session', { cookie: userCookie });
    assert.equal(result.payload.authenticated, false);
    result = await request('/auth/login', {
      method: 'POST', body: { username: 'testteacher', password: 'Teacher2026' },
    });
    assert.equal(result.response.status, 403);
    assert.equal(result.payload.code, 'ACCOUNT_DISABLED');

    const issueCode = currentPassword => request('/auth/recovery-code', {
      method: 'POST', cookie: adminCookie, body: { currentPassword },
    });
    assert.equal((await issueCode('wrong')).response.status, 401);
    const old = await issueCode(changedAdminPassword);
    const issued = await issueCode(changedAdminPassword);
    const reset = code => request('/auth/recover', {
      method: 'POST', body: { username: 'workspaceadmin', code, newPassword: 'NewAdmin2028' },
    });
    assert.equal((await reset(old.payload.code)).response.status, 400);
    const attempts = await Promise.all([reset(issued.payload.code), reset(issued.payload.code)]);
    assert.deepEqual(attempts.map(item => item.response.status).sort(), [200, 400]);
    assert.equal((await request('/auth/session', { cookie: adminCookie })).payload.authenticated, false);
    assert.equal((await request('/auth/login', {
      method: 'POST', body: { username: 'workspaceadmin', password: 'NewAdmin2028' },
    })).response.status, 200);

    // An installation that has changed owners must not recreate the bootstrap admin.
    const replacement = spawnSync(process.execPath, [wrangler, 'd1', 'execute', 'AUTH_DB',
      '--local', '--persist-to', persistDirectory, '--command', `
        INSERT INTO users (id, username, password_hash, role, created_at, updated_at)
          SELECT 'replacement-owner', 'nextowner', password_hash, role, created_at, updated_at
          FROM users WHERE id = 'workspace-admin-primary';
        DELETE FROM audit_events WHERE actor_user_id = 'workspace-admin-primary';
        DELETE FROM license_codes WHERE created_by = 'workspace-admin-primary';
        DELETE FROM users WHERE id = 'workspace-admin-primary';`],
    { cwd: workerDirectory, encoding: 'utf8' });
    assert.equal(replacement.status, 0, replacement.stderr);
    assert.equal((await request('/auth/login', {
      method: 'POST', body: { username: 'workspaceadmin', password: initialAdminPassword },
    })).response.status, 401);
    assert.equal((await request('/auth/login', {
      method: 'POST', body: { username: 'nextowner', password: 'NewAdmin2028' },
    })).response.status, 200);
  } finally {
    if (workerProcess && workerProcess.exitCode == null) {
      workerProcess.kill('SIGTERM');
      await new Promise((resolvePromise) => workerProcess.once('exit', resolvePromise));
    }
    await rm(persistDirectory, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
  }
}
