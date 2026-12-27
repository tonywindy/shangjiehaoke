// Build first, then run auth-lifecycle.test.mjs with WORKSPACE_INVITE_BROWSER=1.
// All accounts are isolated in the temporary local D1 instance used by that test.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

export async function checkInvitation(worker, owner, password, resetOwner) {
  const server = await preview({preview:{host:'127.0.0.1',port:4315,proxy:{'/api':worker}}});
  let browser;
  try {
    const base = server.resolvedUrls.local[0];
    const root = base + 'teacher-workspace/';
    browser = await chromium.launch(process.platform==='win32' && !existsSync(chromium.executablePath()) ? {channel:'msedge'} : {});
    const errors = [];
    const page = async width=>{
      const p = await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'});
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(4500);
      return p;
    };
    const admin=await page(1366);
    await admin.goto(root+'admin.html');
    await admin.fill('#adminLoginForm [name=username]',owner);
    await admin.fill('#adminLoginForm [name=password]',password);
    await admin.click('#adminLoginForm [type=submit]');
    const issue=async()=>{
      await admin.click('#generateForm [type=submit]');
      await admin.waitForSelector('#generatedCodes');
      const link=await admin.innerText('#generatedCodes');
      assert.ok(link.startsWith(root+'account.html#invite='));
      return link;
    };
    const teacher=await page(390);
    let requests=0;
    teacher.on('request',r=>{if(r.url().includes('/api/workspace/'))requests++});
    await teacher.goto(base);
    await teacher.waitForSelector('a[href*="teacher-workspace/account"]',{state:'attached'});
    await teacher.goto(base+'shizhen.html');
    assert.ok(!teacher.url().includes('account'));
    await teacher.goto(root);
    await teacher.waitForSelector('.hero-actions a[href*="experience=1"]');
    await teacher.waitForSelector('.hero-actions a[href*="tab=register"]');
    assert.equal(requests,0);
    const link=await issue();
    await teacher.goto(link);
    await teacher.waitForSelector('#registerForm');
    assert.ok(await teacher.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
    assert.ok(!teacher.url().includes('invite='));
    assert.ok((await teacher.inputValue('#registerForm [name=licenseCode]')).startsWith('SJIV-'));
    await teacher.fill('#registerForm [name=username]','classdemo');
    await teacher.fill('#registerForm [name=password]','Teacher2026');
    await teacher.fill('#registerForm [name=confirmPassword]','Teacher2026');
    await teacher.check('#registerForm [name=agreement]');
    await teacher.click('#registerForm [type=submit]');
    await teacher.waitForURL(/\/class(\.html)?$/);
    await teacher.waitForFunction(()=>window.TeacherWorkspaceAccess?.isAuthorized);
    const teacherDb=await teacher.evaluate(()=>window.TeacherWorkspaceAccess.databaseName);
    assert.ok(teacherDb.includes('-user-'));
    await teacher.goto(root+'profile.html');
    await teacher.waitForSelector('#profileContent');
    assert.equal(await teacher.locator('.profile-actions a[href*="admin"]').count(),0);
    await admin.goto(root+'account.html');
    await admin.waitForSelector('#adminEntry');
    await admin.click('#enterWorkspace');
    await admin.waitForFunction(()=>window.TeacherWorkspaceAccess?.isAuthorized);
    assert.notEqual(await admin.evaluate(()=>window.TeacherWorkspaceAccess.databaseName),teacherDb);
    await admin.goto(root+'profile.html');
    await admin.click('.profile-actions a[href*="admin"]');
    await issue();
    await admin.click('[data-panel=licenses]');
    admin.on('dialog',d=>d.accept());
    await admin.click('[data-revoke]');
    await admin.waitForSelector('[data-revoke]',{state:'detached'});
    const assistant=base+'ai-math-assistant/';
    await teacher.goto(assistant);
    await teacher.getByText('当前账号未开通数学助手').waitFor();
    await admin.goto(root+'profile.html');
    await admin.waitForSelector('#rememberLogin');
    await admin.check('#rememberLogin');
    await admin.fill('#devicePassword',password);
    await admin.click('#deviceForm [type=submit]');
    await admin.locator('#deviceInfo').filter({hasText:'免登录至'}).waitFor();
    assert.ok(await admin.isChecked('#rememberLogin'));
    assert.equal(await admin.isChecked('#trustedDevice'),false);
    await admin.click('#mathAssistant');
    await admin.waitForSelector('.ai-math-app');
    assert.equal((await admin.request.get(base+'api/workspace/math/auth/me')).status(),200);
    await admin.click('[aria-label="退出教师账号"]');
    await admin.waitForURL(/account\.html/);
    assert.equal((await admin.request.get(base+'api/workspace/math/auth/me')).status(),401);
    await admin.goto(assistant);
    await admin.getByText('使用教师账号登录').click();
    await admin.waitForSelector('#loginForm');
    await admin.fill('#loginForm [name=username]',owner);
    await admin.fill('#loginForm [name=password]',password);
    await admin.click('#loginForm [type=submit]');
    await admin.waitForSelector('.ai-math-app');
    const directory = await mkdtemp(join(tmpdir(),'workspace-browser-'));
    const launch = () => chromium.launchPersistentContext(directory, {
      ...(process.platform==='win32' && !existsSync(chromium.executablePath()) ? {channel:'msedge'} : {}),
      headless:true, serviceWorkers:'block', timeout:10000,
    });
    let context;
    try {
      context=await launch();
      const login=await context.newPage();
      await login.goto(root+'account.html?to=math');
      await login.fill('#loginForm [name=username]',owner);
      await login.fill('#loginForm [name=password]',password);
      await login.check('#loginForm [name=remember]');
      await login.click('#loginForm [type=submit]');
      await login.waitForSelector('.ai-math-app');
      await context.close();
      context=await launch();
      const reopened=await context.newPage();
      await reopened.goto(assistant);
      await reopened.waitForSelector('.ai-math-app',{timeout:6000});
      const session=await (await context.request.get(base+'api/workspace/auth/session')).json();
      assert.equal(session.device.remember,true);
      assert.equal(session.device.trusted,false);
      await reopened.goto(root+'profile.html');
      await reopened.locator('#deviceInfo').filter({hasText:'免登录至'}).waitFor({timeout:6000});
      await reopened.uncheck('#rememberLogin');
      await reopened.click('#deviceForm [type=submit]');
      await reopened.locator('#deviceInfo').filter({hasText:/^本机仅限联网使用/}).waitFor({timeout:6000});
      assert.equal((await (await context.request.get(base+'api/workspace/auth/session')).json()).device.idleMinutes,5);
      console.log('PASS opt-in, persistent browser restart, AI, device settings and opt-out');
    } finally {
      await context?.close();
      await rm(directory,{force:true,recursive:true,maxRetries:4});
    }
    const {setupKey,temporary}=resetOwner();
    const first=await page(390);
    await first.goto(root+'account.html#setup='+setupKey);
    await first.waitForSelector('#loginForm');
    assert.ok(!first.url().includes('setup='));
    await first.fill('#loginForm [name=username]',owner);
    await first.fill('#loginForm [name=password]',temporary);
    await first.click('#loginForm [type=submit]');
    await first.waitForSelector('#passwordForm');
    assert.equal(await first.isVisible('#enterWorkspace'),false);
    await first.fill('#passwordForm [name=currentPassword]',temporary);
    await first.fill('#passwordForm [name=newPassword]',password);
    await first.fill('#passwordForm [name=confirmPassword]',password);
    await first.click('#passwordForm [type=submit]');
    await first.waitForURL(/class\.html/);
    await first.goto(assistant);
    await first.waitForSelector('.ai-math-app');
    console.log('PASS administrator setup, AI login return, common logout, invited user isolation');
    assert.deepEqual(errors,[]);
    console.log('PASS public links, admin invitation, mobile activation, isolated classroom databases, profile access and revocation');
  } finally {
    await browser?.close();
    await server.close();
  }
}
