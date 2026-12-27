import { esc, h, icon, readingClip, speak, stopSpeak } from '../ui.js';
import { pronunciationText, syllableKey } from '../pinyin.js';

const INTRO = '我读一个字，你跟着读。不会的字，点一下再听。';
const JOIN = '现在，连起来读一读。';
const FINISH = '学完啦！试着自己读一读吧。';

// 学习游标只用于示范，不驱动朗读识别、录音或奖励。
export function openLearning(root, lesson, sentences, tokens, onClose) {
  const dialog = h(`
    <dialog class="learn" aria-label="从头学">
      <div class="learn-shell">
        <header class="learn-head">
          <button class="learn-exit" autofocus>${icon('back')}回课文</button>
          <strong>${esc(lesson.title)}</strong>
          <span class="learn-count"></span>
        </header>
        <div class="learn-track"><i></i></div>
        <section class="learn-body">
          <div class="learn-art"><img alt=""/></div>
          <div class="learn-board">
            <div class="learn-cue" role="status"></div>
            <button class="learn-focus" aria-label="再听这个字">
              <span></span><b></b><i>${icon('speaker')}</i>
            </button>
            <div class="learn-phrase" hidden></div>
            <div class="learn-line" aria-label="点字重听"></div>
          </div>
        </section>
        <footer class="learn-controls">
          <button data-action="prev">${icon('prev')}上一句</button>
          <button data-action="repeat">${icon('restart')}重学这句</button>
          <button data-action="toggle"></button>
          <button data-action="whole">${icon('speaker')}听整句</button>
          <button data-action="next">${icon('next')}下一句</button>
        </footer>
      </div>
    </dialog>`);
  root.append(dialog);
  const $ = sel => dialog.querySelector(sel);
  const button = key => $(`[data-action="${key}"]`);
  const cue = $('.learn-cue');
  const focus = $('.learn-focus');
  const phrase = $('.learn-phrase');
  const line = $('.learn-line');
  const image = $('.learn-art img');
  let si = 0;
  let pos = sentences[0].first;
  let whole = false;
  let running = false;
  let completed = false;
  let timer;
  let revision = 0;

  // 点击、切句、暂停、退出都会使上次示范的回调失效。
  function cancel() {
    revision++;
    clearTimeout(timer);
    stopSpeak();
  }

  function setRunning(value) {
    running = value;
    const key = completed ? 'restart' : value ? 'pause' : 'play';
    const label = completed ? '再学一遍' : value ? '暂停' : '继续';
    button('toggle').innerHTML = icon(key) + label;
  }

  function setCue(mode, text) {
    dialog.dataset.mode = mode;
    cue.textContent = text;
  }

  function showSentence(index) {
    si = index;
    const sentence = sentences[si];
    pos = sentence.first;
    whole = false;
    completed = false;
    $('.learn-count').textContent = si === 0 ? '题目' : `第 ${si} / ${sentences.length - 1} 句`;
    button('prev').disabled = si === 0;
    button('next').disabled = si === sentences.length - 1;
    const src = sentence.image || lesson.image || lesson.cover;
    if (image.getAttribute('src') !== src) image.src = src;
    // 标点与相邻的字同排，避免换行后单独显示问号、引号。
    const groups = [];
    let open = '';
    for (const item of sentence.items) {
      if (item.kind !== 'hz') {
        if (item.ch === '“' || !groups.length) open += esc(item.ch);
        else groups[groups.length - 1] += esc(item.ch);
        continue;
      }
      const t = tokens[item.t];
      groups.push(`${open}<button data-index="${item.t}" aria-label="重听${esc(t.ch)}"><small>${esc(t.py)}</small>${esc(t.ch)}</button>`);
      open = '';
    }
    line.innerHTML = groups.map(g => `<span>${g}</span>`).join('');
    line.scrollTop = 0;
  }

  function highlight() {
    const t = tokens[pos];
    $('.learn-track i').style.width = `${100 * ((whole ? sentences[si].last : pos) + 1) / tokens.length}%`;
    focus.hidden = whole;
    line.classList.toggle('full', whole);
    phrase.hidden = true;
    focus.querySelector('span').textContent = t.py;
    focus.querySelector('b').textContent = t.ch;
    line.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if (whole) {
      line.scrollTop = 0;
    } else {
      const current = line.querySelector(`[data-index="${pos}"]`);
      current.setAttribute('aria-current', 'true');
      centerLetter();
    }
  }

  function centerLetter() {
    line.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function pause(message = '暂停啦，点字再听') {
    cancel();
    setRunning(false);
    setCue('paused', message);
  }

  function guide(text) {
    return speak(text, { wait: true, preferLocal: true, clip: `audio/guide/${encodeURIComponent(text)}.mp3` });
  }

  // 一字一停 → 整句示范 → 留出孩子跟读的时间 → 下一句。
  async function play({ auto = true, prompt = '' } = {}) {
    cancel();
    const current = revision;
    completed = false;
    setRunning(auto);
    highlight();
    if (prompt) {
      setCue('listen', prompt === INTRO ? '听一听，跟我读' : '连起来读一读');
      await guide(prompt).catch(() => false);
      if (current !== revision) return;
    }
    const sentence = sentences[si];
    const t = tokens[pos];
    setCue('listen', whole ? '听老师读整句' : '听一听');
    const ok = await speak(whole ? sentence.text : pronunciationText(t), {
      wait: true, preferLocal: true,
      clip: whole ? readingClip(sentence.text) : `audio/syllables/${syllableKey(t)}.mp3`,
    }).catch(() => false);
    if (current !== revision) return;
    if (!ok) return pause('没听清，点继续再试一次');
    if (!auto) return pause();
    setCue('turn', '换你读啦');
    const wait = whole ? 1400 + 480 * (sentence.last - sentence.first + 1) : 1650;
    timer = setTimeout(() => {
      if (current !== revision) return;
      if (!whole && pos < sentence.last) {
        pos++;
        play();
      } else if (!whole) {
        whole = true;
        play({ prompt: si === 0 ? JOIN : '' });
      } else if (si + 1 < sentences.length) {
        showSentence(si + 1);
        play();
      } else {
        completed = true;
        setRunning(false);
        setCue('done', '学完啦！');
        phrase.hidden = false;
        phrase.innerHTML = `<button class="learn-ready">${icon('book')}我来自己读</button>`;
        $('.learn-ready').onclick = close;
        guide(FINISH).catch(() => {});
      }
    }, wait);
  }

  function close() {
    if (!dialog.isConnected) return;
    cancel();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('resize', centerLetter);
    dialog.close();
    dialog.remove();
    onClose();
  }
  function onVisibility() {
    if (document.hidden) {
      if (completed) cancel();
      else pause();
    }
  }

  $('.learn-exit').onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('resize', centerLetter);
  button('toggle').onclick = () => {
    if (running) return pause();
    if (completed) showSentence(0);
    play();
  };
  button('whole').onclick = () => {
    whole = true;
    play({ auto: running });
  };
  for (const [key, delta] of [['prev', -1], ['repeat', 0], ['next', 1]]) {
    button(key).onclick = () => {
      showSentence(si + delta);
      play();
    };
  }
  focus.onclick = () => play({ auto: running });
  line.onclick = e => {
    const target = e.target.closest('button');
    if (!target) return;
    pos = Number(target.dataset.index);
    whole = false;
    play({ auto: running });
  };

  showSentence(0);
  dialog.showModal();
  play({ prompt: INTRO });
  return { close };
}
