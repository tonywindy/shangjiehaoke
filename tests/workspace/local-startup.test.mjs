import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { EncryptedSyncManager } from '../../teacher-workspace/encrypted-sync.js';

const load = file => readFileSync(new URL('../../teacher-workspace/' + file, import.meta.url), 'utf8');
const key = 'sjhk-offline-device-v1';

function grant() {
  return {
    authenticated: true, authorized: true, offline: true, offlineUntil: Date.now() + 60000,
    user: { id: 'teacher', role: 'user' },
    device: {
      trusted: true, id: 'laptop', lockAt: Date.now() + 60000,
      expiresAt: new Date(Date.now() + 60000).toISOString(),
    },
  };
}

// Keep the session request pending until the test explicitly responds.
function boot(cached, localFirst = true) {
  const storage = new Map([[key, JSON.stringify(cached)]]);
  const window = new EventTarget();
  const document = Object.assign(new EventTarget(), {
    readyState: 'loading', documentElement: {}, head: { append() {} },
    currentScript: { src: 'https://example.org/device-guard.js', hasAttribute: () => localFirst },
    createElement: () => ({}), querySelector: () => null,
  });
  const location = {
    href: 'https://example.org/class', hostname: 'example.org', pathname: '/class', search: '',
    replace(path) { this.redirect = path; },
  };
  const opened = [];
  function request(result) {
    const req = { result };
    queueMicrotask(() => req.onsuccess());
    return req;
  }
  const store = {
    get: id => request(id === 'signed-out-v1' ? null : { value: 'teacher' }),
    getAll: () => request([{ id: 'class' }]),
  };
  let reply;
  const response = new Promise(resolve => { reply = resolve; });
  const context = vm.createContext({
    window, document, location, URL, URLSearchParams, AbortController, Event, console,
    setInterval() {}, setTimeout() {}, clearTimeout() {},
    localStorage: {
      getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k),
    },
    indexedDB: {
      open(name) {
        opened.push(name);
        return request({ close() {}, transaction: () => ({ objectStore: () => store }) });
      },
    },
    fetch: () => response,
  });
  for (const script of ['device-guard.js', 'access-control.js']) vm.runInContext(load(script), context);
  return { access: window.TeacherWorkspaceAccess, window, document, location, storage, opened, reply };
}

test('可信设备先读本机，服务器确认后才恢复同步和管理员功能', { timeout: 1500 }, async () => {
  const { access, window, reply } = boot(grant());
  await access.ready;
  assert.match(access.databaseName, /-user-teacher$/);
  assert.equal(access.session.checking, true);
  assert.equal(await new EncryptedSyncManager(access).syncNow(), null);
  let connected = 0;
  window.addEventListener('workspace-connected', () => connected++);
  reply(Response.json({ ...grant(), offline: false, user: { id: 'teacher', role: 'admin' } }));
  await access.refreshSession();
  assert.equal(connected, 1);
  assert.equal(access.session.user.role, 'admin');
});

test('未信任、锁定、过期或管理页面不得提前读取学生数据', async () => {
  for (const change of [
    item => { item.device.trusted = false; },
    item => { item.device.locked = true; },
    item => { item.device.lockAt = Date.now() - 1; },
    item => { item.device.expiresAt = new Date(0).toISOString(); },
    item => { item.offlineUntil = 0; },
    null,
  ]) {
    const cached = grant();
    change?.(cached);
    const { access, opened } = boot(cached, !!change);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(access.isAuthorized, false);
    assert.equal(opened.length, 0);
  }
});

test('后台核验发现会话撤销、账号变化或设备不匹配时遮挡记录并离开', { timeout: 1500 }, async () => {
  for (const response of [
    Response.json({ authenticated: false }),
    Response.json({}, { status: 403 }),
    Response.json({ ...grant(), user: { id: 'other' } }),
    Response.json({ ...grant(), device: { id: 'other' } }),
  ]) {
    const { access, reply, storage, document, location } = boot(grant());
    await access.ready;
    reply(response);
    await access.refreshSession();
    assert.equal(document.documentElement.hidden, true);
    assert.equal(access.isAuthorized, false);
    assert.equal(storage.has(key), false);
    assert.equal(location.redirect, 'account.html');
  }
});

test('服务暂时中断保留有效离线权限且不延长有效期', async () => {
  const cached = grant();
  const { access, reply } = boot(cached);
  await access.ready;
  reply(Response.json({}, { status: 503 }));
  await access.refreshSession();
  assert.equal(access.session.offlineUntil, cached.offlineUntil);
  assert.equal(access.session.offline, true);
  assert.equal(access.session.checking, undefined);
});
