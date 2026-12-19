import { studioTest } from './studio.browser.mjs';
// Run after npm run build. Uses disposable local browser contexts only.
import { chromium } from 'playwright';
import { preview } from 'vite';
import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';

const server = await preview({ preview: { host: '127.0.0.1', port: 4309 } });
const base = server.resolvedUrls.local[0] + 'teacher-workspace/';
const options = process.platform === 'win32' && !existsSync(chromium.executablePath()) ? { channel: 'msedge' } : {};
const browser = await chromium.launch(options);
const errors = [];
function watch(page) {
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + new URL(response.url()).pathname);
  });
  page.on('console', m => { if (m.type() === 'error') console.error(m.location().url, m.text().slice(0, 160)); });
}
const ready = (page, key) => page.waitForFunction(k => document.querySelector('[data-ready]')?.dataset.ready === k &&
  !document.querySelector('[aria-busy="true"]'), key);
async function visit(page, key) {
  const link = page.locator('aside.side a,aside.sidebar a').filter({ hasText: ({
    tasks: '任务', today: '今日', class: '班级', 'v07/': '学情', profile: '我的', 'review-export': '回顾与导出',
  })[key] });
  await link.click();
  await ready(page, key);
  assert.equal(await page.locator('.workspace-access-badge').count(), 1);
  assert.equal(await page.locator('.main').count(), 1);
  assert.equal(await page.evaluate(() => window.savedSide === document.querySelector('aside.side,aside.sidebar')), true);
}
async function experience() {
  const page = await browser.newPage();
  watch(page);
  await page.goto(base + 'today?experience=1');
  await ready(page, 'today');
  await page.evaluate(() => { window.savedSide = document.querySelector('aside.side'); });
  for (const key of ['tasks', 'class', 'today', 'tasks', 'class', 'tasks']) await visit(page, key);
  await page.fill('#qi', '虚拟任务回归');
  await page.press('#qi', 'Enter');
  await page.waitForFunction(() => !document.querySelector('#qi').value);
  await visit(page, 'class');
  assert.match(await page.innerText('#viewSub'), /12 人/);
  await visit(page, 'v07/');
  await page.locator('[data-open-detail]').first().click();
  await page.fill('#noteInput', '虚拟错因回归');
  await visit(page, 'review-export');
  await visit(page, 'profile');
  await visit(page, 'today');
  await page.goBack();
  await ready(page, 'profile');
  await page.goForward();
  await ready(page, 'today');
  await visit(page, 'tasks');
  await visit(page, 'v07/');
  await page.locator('[data-open-detail]').first().click();
  assert.equal(await page.inputValue('#noteInput'), '虚拟错因回归');
  const count = await page.evaluate(async () => {
    const { db } = await window.TeacherClassManager.ready;
    const req = db.transaction('followupTasks').objectStore('followupTasks').getAll();
    return new Promise(resolve => { req.onsuccess = () => resolve(req.result.filter(x => x.title === '虚拟任务回归').length); });
  });
  assert.equal(count, 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, 'class');
  await visit(page, 'today');
  await page.keyboard.press('Control+k');
  await page.fill('#kq','林');
  await page.locator('[data-real-search-result]').first().click();
  await ready(page,'class');
  await page.waitForSelector('#sheet.on');
  assert.equal(new URL(page.url()).searchParams.get('experience'),'1');
  await page.click('#shX');
  await ready(page,'today');
  await page.goto(base + 'v07/?experience=1#matrix');
  await ready(page, 'v07/');
  await page.evaluate(() => {
    window.savedSide = document.querySelector('aside.sidebar');
    for (const key of ['tasks', 'class', 'tasks', 'today']) {
      document.querySelector('aside.sidebar a[href*="/' + key + '?"]').click();
    }
  });
  await ready(page, 'today');
  await visit(page, 'tasks');
  await visit(page, 'class');
  await visit(page, 'v07/');
  await page.waitForSelector('#matrixView.active');
  await page.close();
  console.log('PASS repeated navigation, task once, note flush, history, mobile');
}

async function sessionTest(trusted) {
  const page = await browser.newPage();
  watch(page);
  await page.addInitScript(() => sessionStorage.setItem('sjhk-local-auth', '1'));
  let revoked = false;
  let resume;
  const pending = new Promise(resolve => { resume = resolve; });
  let pause = false;
  await page.route('**/api/workspace/**', async route => {
    if (!route.request().url().endsWith('/session')) return route.fulfill({ json: { ok: true } });
    if (pause) await pending;
    const expiresAt = new Date(Date.now() + 600000).toISOString();
    await route.fulfill({ json: revoked ? { authenticated: false } : {
      authenticated: true, authorized: true, user: { id: 'fixture', role: 'user' }, expiresAt,
      device: { id: 'fixture-device', trusted, lockAt: Date.now() + 180000, expiresAt, idleMinutes: 5 },
    } });
  });
  await page.goto(base + 'today');
  await ready(page, 'today');
  if (trusted) {
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    await page.context().setOffline(true);
    await page.reload();
    await ready(page, 'today');
    await page.evaluate(() => { window.savedSide = document.querySelector('aside.side'); });
    await visit(page, 'tasks');
    await visit(page, 'class');
    await page.context().setOffline(false);
  }
  pause = true;
  const request = page.waitForRequest('**/auth/session');
  await page.goto(base + 'today');
  await request;
  if (trusted) {
    await ready(page, 'today');
    assert.equal(await page.evaluate(() => window.TeacherWorkspaceAccess.session.checking), true);
  } else {
    assert.equal(await page.locator('[data-ready]').count(), 0);
  }
  resume();
  await ready(page, 'today');
  await page.evaluate(() => window.TeacherWorkspaceAccess.refreshSession());
  await page.evaluate(() => { window.savedSide = document.querySelector('aside.side'); });
  await visit(page, 'tasks');
  await page.locator('aside.side a').filter({ hasText: '学情' }).click();
  await ready(page, 'class');
  await page.waitForSelector('[data-class-onboarding]');
  await page.click('[data-close-class-modal]');
  await visit(page, 'tasks');
  revoked = true;
  await page.locator('aside.side a').filter({ hasText: '班级' }).click();
  await page.waitForURL(/\/account(\.html)?/);
  await page.close();
  console.log('PASS session and revocation. Trusted =', trusted);
}
try {
  await studioTest({browser,base,watch,ready,visit});
  await experience();
  await sessionTest(false);
  await sessionTest(true);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
