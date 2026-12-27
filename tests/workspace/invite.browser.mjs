// Build first, then run auth-lifecycle.test.mjs with WORKSPACE_INVITE_BROWSER=1.
// All accounts are isolated in the temporary local D1 instance used by that test.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';

export async function checkInvitation(worker, owner, password) {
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
    assert.deepEqual(errors,[]);
    console.log('PASS public links, admin invitation, mobile activation, isolated classroom databases, profile access and revocation');
  } finally {
    await browser?.close();
    await server.close();
  }
}
