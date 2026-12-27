import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createServer } from 'vite';

let server, browser;
before(async () => {
  server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
  await server.listen();
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function reader(t, id) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  t.after(() => page.close());
  page.setDefaultTimeout(5000);
  await page.addInitScript(() => {
    localStorage.setItem('reading.settings.v1', JSON.stringify({ asr: 'demo', sound: false }));
  });
  await page.goto(server.resolvedUrls.local[0] + 'langdu/index.html#/read/' + id);
  await page.waitForSelector('#mic');
  return page;
}

const progress = page => page.evaluate(() => JSON.parse(localStorage.getItem('reading.progress.v1')));
async function read(page, text) {
  await page.fill('#demo-bar input', text);
  await page.press('#demo-bar input', 'Enter');
}

test('跳过到末字只记一个字，补完其余内容后只奖励一次', async t => {
  const page = await reader(t, 'tian-he-di');
  const chars = await page.locator('#text .hz').allTextContents();
  await page.evaluate(count => {
    for (let i = 1; i < count; i++) document.querySelector('#btn-skip').click();
  }, chars.length);
  await page.click('#mic');
  await page.waitForSelector('[data-phase="paused"]');
  assert.equal(await progress(page), null);
  assert.equal(await page.locator('.ch.read').count(), 1);
  assert.match(await page.innerText('#status'), /补读/);
  await read(page, chars.slice(0, -1).join(''));
  await page.waitForSelector('.result');
  const result = await progress(page);
  assert.equal(result.lessons['tian-he-di'].times, 1);
  assert.equal(result.totalStars, 3);
  assert.deepEqual(result.stickers, [0]);
});

test('全部课文的注音均有对应的本地 MP3', () => {
  const keys = JSON.parse(execFileSync(process.execPath, ['scripts/langdu-syllables.mjs']));
  const files = readdirSync('public/langdu/audio/syllables').filter(f => f.endsWith('.mp3'));
  assert.deepEqual(files.sort(), keys.map(key => key + '.mp3').sort());
});

test('每个标题、带读句和词语都有本地音频', () => {
  const entries = JSON.parse(execFileSync(process.execPath, ['scripts/langdu-syllables.mjs', '--reading']));
  const files = readdirSync('public/langdu/audio/reading').filter(f => f.endsWith('.mp3'));
  assert.deepEqual(files.sort(), Object.keys(entries).map(text => text + '.mp3').sort());
});

// 只模拟系统语音，MP3 仍由浏览器实际加载和播放。
async function mockSpeech(page) {
  await page.evaluate(() => {
    window.spoken = [];
    window.clips = [];
    window.completedClips = [];
    window.clipVersions = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const url = new URL(this.src);
      const name = decodeURIComponent(url.pathname.split('/').pop());
      this.addEventListener('playing', () => {
        window.clipVersions.push(url.searchParams.get('v'));
        window.clips.push(name);
      }, { once: true });
      this.addEventListener('ended', () => window.completedClips.push(name), { once: true });
      return play.call(this);
    };
    speechSynthesis.speak = u => {
      window.spoken.push(u.text);
      window.utterance = u;
    };
    speechSynthesis.cancel = () => window.utterance?.onerror?.();
  });
}

test('轻点汉字或拼音直接读音，连续点按只高亮最后一个字，不跳转进度', async t => {
  const page = await reader(t, 'tian-he-di');
  await mockSpeech(page);
  await page.locator('#text .hz').last().tap();
  await page.waitForFunction(() => window.clips.includes('cao3.mp3'));
  await page.locator('#text .py').first().tap();
  await page.waitForFunction(() => window.clips.includes('tian1.mp3'));
  assert.deepEqual(await page.evaluate(() => window.clipVersions), ['f5-1', 'f5-1']);
  assert.equal(await page.innerText('.pronouncing .hz'), '天');
  await page.waitForSelector('.pronouncing', { state: 'detached' });
  assert.deepEqual(await page.evaluate(() => window.spoken), []);
  assert.equal(await page.locator('.ch.read, .modal').count(), 0);
  assert.equal(await page.innerText('#scene-badge'), '1 / 2');
  await read(page, '天和地');
  assert.equal(await page.locator('.ch.read').count(), 3);
});

test('带读中点字中断整句，读音结束后自动恢复，暂停后不会自行重启', async t => {
  const page = await reader(t, 'yue-dui');
  await mockSpeech(page);
  await page.click('#btn-lead');
  await page.click('#mic');
  await page.waitForFunction(() => window.clips.includes('乐队.mp3'));
  await page.locator('#text .hz').first().tap();
  await page.waitForFunction(() => window.clips.includes('yue4.mp3'));
  assert.deepEqual(await page.evaluate(() => window.spoken), []);
  assert.equal(await page.locator('.lead-speaking').count(), 0);
  await page.waitForSelector('#btn-rehear');
  await page.locator('#text .hz').last().tap();
  await page.click('#mic');
  assert.equal(await page.locator('.pronouncing').count(), 0);
  assert.equal(await page.getAttribute('.reader', 'data-phase'), 'paused');
});

test('词语卡按原文播放本地 MP3，不改变跟读位置', async t => {
  const page = await reader(t, 'fang-xiang-ge');
  await mockSpeech(page);
  await page.getByRole('button', { name: '东西', exact: true }).tap();
  await page.waitForFunction(() => window.completedClips.includes('东西.mp3'));
  assert.deepEqual(await page.evaluate(() => window.clipVersions), ['f5-1']);
  assert.deepEqual(await page.evaluate(() => window.spoken), []);
  assert.equal(await page.locator('.ch.read').count(), 0);
});

test('带读长句完整播放，点击再听这句复用同一段 MP3', async t => {
  const page = await reader(t, 'jiu-yueqi');
  await mockSpeech(page);
  const clip = '看到箱子里装着很多被丢弃的旧乐器，有小提琴、单簧管、二胡等。.mp3';
  await page.locator('.sc-thumb').nth(3).click();
  await page.click('#btn-lead');
  await page.click('#mic');
  await page.waitForFunction(name => window.completedClips.includes(name), clip, { timeout: 12000 });
  await page.click('#btn-rehear');
  await page.waitForFunction(name => window.clips.filter(s => s === name).length === 2, clip);
  await page.click('#mic');
  assert.deepEqual(await page.evaluate(() => window.spoken), []);
});

test('同一个字依课文读音选择 MP3，文件缺失时仍能听读', async t => {
  const page = await reader(t, 'shei-de-shou-ming-chang');
  await mockSpeech(page);
  assert.equal(await page.locator('.title-line .py').first().innerText(), 'shéi');
  await page.locator('.title-line .hz').first().tap();
  await page.waitForFunction(() => window.clips.includes('shei2.mp3'));
  await page.locator('.title-line .hz').last().tap();
  await page.waitForFunction(() => window.clips.includes('chang2.mp3'));
  await page.evaluate(() => { location.hash = '#/read/tian-he-di'; });
  await page.locator('.tb-title', { hasText: '天和地' }).waitFor();
  await page.locator('.para .hz', { hasText: '长' }).tap();
  await page.waitForFunction(() => window.clips.includes('zhang3.mp3'));
  await page.route('**/audio/syllables/tian1.mp3?v=f5-1', r => r.abort());
  await page.locator('#text .hz').first().tap();
  await page.waitForFunction(() => window.spoken.includes('天'));
  await page.evaluate(() => window.utterance.onend());
  assert.equal(await page.locator('.pronouncing').count(), 0);
});

test('选分镜、跳过和重复朗读不增加覆盖字数，重来清零', async t => {
  const page = await reader(t, 'tian-he-di');
  await page.locator('.sc-thumb').last().click();
  await page.click('#btn-skip');
  assert.equal(await page.locator('.ch.read').count(), 0);
  await read(page, '地是绿绿的长满树和花草');
  assert.equal(await progress(page), null);
  const count = await page.locator('.ch.read').count();
  assert.equal(count, 11);
  await page.locator('.sc-thumb').last().click();
  await page.click('#btn-skip');
  await read(page, '地是绿绿的长满树和花草');
  assert.equal(await page.locator('.ch.read').count(), count);
  await page.click('#btn-restart');
  assert.equal(await page.locator('.ch.read').count(), 0);
  await read(page, '天和地天空是蓝蓝的飘着朵朵白云大地是绿绿的长满树和花草');
  await page.waitForSelector('.result');
  assert.equal((await progress(page)).totalStars, 3);
});

test('手机横竖屏和全屏模式下，长标题与操作按钮可见', async t => {
  const page = await reader(t, 'shei-de-shou-ming-chang');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[320, 568], [360, 800], [390, 844], [430, 932], [568, 320], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const cinema of [false, true]) {
      if (cinema) await page.click('#btn-cinema');
      const clipped = await page.locator('.tb-title, .topbar button, .tb-left a, #btn-skip, #mic').evaluateAll(els =>
        els.filter(el => {
          const box = el.getBoundingClientRect();
          return el.scrollWidth > el.clientWidth || box.x < 0 || box.right > innerWidth || box.bottom > innerHeight;
        }).map(el => el.id || el.className));
      assert.deepEqual(clipped, [], JSON.stringify({width, height, cinema}));
    }
    await page.keyboard.press('Escape');
  }
});

test('旧乐器首次只加载当前画面和下一幅，分镜切换后按需预取', async t => {
  const page = await reader(t, 'jiu-yueqi');
  const images = () => page.evaluate(() => performance.getEntriesByType('resource')
    .filter(r => r.name.includes('/images/')).map(r => r.name.split('/').pop()).sort());
  await page.waitForLoadState('networkidle');
  assert.deepEqual(await images(), ['01.webp', '02.webp']);
  await page.locator('.sc-thumb').nth(1).click();
  await page.waitForFunction(() => performance.getEntriesByType('resource').some(r => r.name.endsWith('/03.webp')));
  assert.deepEqual(await images(), ['01.webp', '02.webp', '03.webp']);
});

test('从头学不用开麦，自动逐字留白、连读整句，不改朗读进度', { timeout: 33000 }, async t => {
  const page = await reader(t, 'tian-he-di');
  await mockSpeech(page);
  await page.click('#btn-py');
  await page.click('#btn-learn');
  await page.waitForSelector('.learn[open]');
  assert.equal(await page.locator('.learn-focus b').innerText(), '天');
  assert.equal(await page.locator('.learn-focus span').innerText(), 'tiān');
  await page.waitForSelector('.learn[data-mode="turn"]', { timeout: 8500 });
  assert.deepEqual(await page.evaluate(() => window.completedClips), [
    '我读一个字，你跟着读。不会的字，点一下再听。.mp3', 'tian1.mp3',
  ]);
  await page.waitForFunction(() => window.completedClips.includes('天和地.mp3'), null, { timeout: 14500 });
  assert.deepEqual(await page.evaluate(() => window.clips.slice(1, 6)),
    ['tian1.mp3', 'he2.mp3', 'di4.mp3', '现在，连起来读一读。.mp3', '天和地.mp3']);
  await page.waitForFunction(() => document.querySelector('.learn-count').textContent.includes('第 1'));
  await page.click('.learn-exit');
  assert.equal(await page.locator('.learn').count(), 0);
  assert.equal(await page.getAttribute('.reader', 'data-phase'), 'idle');
  assert.equal(await page.locator('.ch.read').count(), 0);
  assert.equal(await progress(page), null);
  assert.deepEqual(await page.evaluate(() => window.spoken), []);
});

test('从头学可以打断示范，暂停后点字重听并退出，不会重复续播', async t => {
  const page = await reader(t, 'shei-de-shou-ming-chang');
  await mockSpeech(page);
  await read(page, '谁的');
  const before = await page.locator('.ch.read').count();
  await page.tap('#btn-learn');
  await page.tap('.learn [data-action="next"]');
  await page.tap('.learn [data-action="toggle"]');
  await page.tap('.learn-line [aria-label="重听谁"]');
  await page.waitForFunction(() => window.completedClips.includes('shei2.mp3'));
  assert.equal(await page.locator('.learn-focus span').innerText(), 'shéi');
  await page.waitForSelector('.learn[data-mode="paused"]');
  await page.tap('.learn [data-action="whole"]');
  await page.waitForFunction(() => window.clips.includes('大家猜，谁的寿命长？.mp3'));
  await page.tap('.learn [data-action="prev"]');
  await page.waitForSelector('.learn[data-mode="turn"]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.learn', { state: 'detached' });
  const count = await page.evaluate(() => window.clips.length);
  await page.waitForTimeout(1850);
  assert.equal(await page.evaluate(() => window.clips.length), count);
  assert.equal(await page.locator('.ch.read').count(), before);
  assert.equal(await progress(page), null);
});

test('从头学学到末句后可以自己读，小屏横竖屏都能操作', async t => {
  const page = await reader(t, 'tian-he-di');
  await mockSpeech(page);
  await page.tap('#btn-learn');
  await page.tap('.learn [data-action="next"]');
  await page.tap('.learn [data-action="next"]');
  assert.equal(await page.locator('.learn-art img').getAttribute('src'), 'images/tian-he-di/02.webp');
  await page.tap('.learn [aria-label="重听长"]');
  await page.waitForFunction(() => window.clips.includes('zhang3.mp3'));
  for (const [width, height] of [[320,568], [568,320], [390,844], [1024,768]]) {
    await page.setViewportSize({ width, height });
    const clipped = await page.locator('.learn-head, .learn-controls button, .learn-focus, .learn-line [aria-current]').evaluateAll(els =>
      els.filter(el => {
        const box = el.getBoundingClientRect();
        return box.x < 0 || box.y < 0 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1;
      }).map(el => el.outerHTML.slice(0, 100)));
    assert.deepEqual(clipped, [], JSON.stringify({ width, height }));
  }
  await page.tap('.learn [data-action="whole"]');
  await page.waitForSelector('.learn-ready', { timeout: 13500 });
  await page.tap('.learn-ready');
  assert.equal(await progress(page), null);
  assert.equal(await page.locator('.learn, .result, .ch.read').count(), 0);
});

test('带读途中打开从头学会停止收音和带读，返回后由孩子继续', async t => {
  const page = await reader(t, 'yue-dui');
  await mockSpeech(page);
  await page.tap('#btn-lead');
  await page.tap('#mic');
  await page.waitForFunction(() => window.clips.includes('乐队.mp3'));
  // DemoASR 启动时会立即模拟第一个字，学习期间应保留进入前的进度。
  const covered = await page.locator('.ch.read').count();
  await page.tap('#btn-learn');
  assert.equal(await page.getAttribute('.reader', 'data-phase'), 'paused');
  await page.tap('.learn-focus');
  await page.waitForFunction(() => window.completedClips.includes('yue4.mp3'));
  await page.tap('.learn-exit');
  assert.equal(await page.getAttribute('.reader', 'data-phase'), 'paused');
  assert.equal(await page.locator('.ch.read').count(), covered);
  assert.equal(await page.getAttribute('#btn-lead', 'aria-pressed'), 'true');
});
