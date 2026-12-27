/**
 * 朗读页（核心）
 */
import { loadLesson } from '../main.js';
import { compileLesson, pronunciationText, syllableKey } from '../pinyin.js';
import { Matcher } from '../matcher.js';
import { Mic } from '../mic.js';
import { AliyunASR, prewarmToken } from '../asr-aliyun.js';
import { DemoASR } from '../asr-demo.js';
import { settings, progress, recordings } from '../store.js';
import { icon, esc, h, toast, modal, sfx, confetti, speak, stopSpeak, readingClip, preloadReading, parentGate, STICKERS, STARS_PER_STICKER } from '../ui.js';
import { openSettings } from './settings.js';
import { coverHTML } from './home.js';
import { openLearning } from './learn.js';

const PY_PUNCT_OPEN = new Set([...'“‘（《【「『']);

const FS_ORDER = ['s', 'm', 'l', 'xl'];
const FS_LABEL = { s: '小', m: '中', l: '大', xl: '特大' };

function starsFor(errors) {
  if (errors <= 1) return 3;
  if (errors <= 4) return 2;
  return 1;
}

function fmtTime(sec) {
  sec = Math.round(sec);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m ? `${m} 分 ${s} 秒` : `${s} 秒`;
}

export function mountReader(root, id) {
  root.className = 'view-reader';
  root.innerHTML = `<div class="loading-dots center"><i></i><i></i><i></i></div>`;
  let disposed = false;
  let teardown = () => {};

  loadLesson(id)
    .then((lesson) => {
      if (disposed) return;
      teardown = build(root, lesson);
    })
    .catch((e) => {
      root.innerHTML = `<div class="empty">${esc(e.message)}<br/><a class="btn" href="#/">回到书架</a></div>`;
    });

  return () => {
    disposed = true;
    teardown();
  };
}

function build(root, lesson) {
  const S = settings.get();
  const { sentences, tokens } = compileLesson(lesson);
  const N = tokens.length;
  const matcher = new Matcher(tokens, S.level);

  // 收集连环画分镜（按句去重，保留对应第一句索引）
  const scenes = [];
  sentences.forEach((s, si) => {
    if (s.isTitle || !s.image) return;
    if (!scenes.length || scenes[scenes.length - 1].image !== s.image) {
      scenes.push({ image: s.image, sent: si, first: s.first });
    }
  });
  // 预热语音 Token 与首句带读音频
  if (S.asr !== 'demo') {
    // 部分设备首次查询只会触发加载，提前准备好点读用的本地语音。
    window.speechSynthesis?.getVoices();
    prewarmToken();
  }
  if (S.leadMode) preloadReading(sentences[0]?.text);

  /* ---------------- 页面结构 ---------------- */
  root.innerHTML = `
    <div class="reader ${S.showPinyin ? 'show-py' : ''} ${S.focus ? 'focus-mode' : ''}">
      <div class="art-ambient" id="art-ambient" aria-hidden="true"></div>

      <header class="topbar">
        <div class="tb-left">
          <a class="icon-btn" href="#/" aria-label="返回书架">${icon('back')}</a>
        </div>
        <div class="tb-title">${esc(lesson.title)}</div>
        <div class="tb-actions">
          <button class="toggle-lead ${S.leadMode ? 'on' : ''}" id="btn-lead" aria-label="带读模式" aria-pressed="${S.leadMode}">${icon('speaker', 'ld-ic')}<span class="ld-b">带读</span></button>
          <button class="toggle-fs" id="btn-fs" aria-label="调整字号"><span class="fs-a">A</span><span class="fs-b">${FS_LABEL[S.fontSize] || '中'}</span></button>
          <button class="toggle-py ${S.showPinyin ? 'on' : ''}" id="btn-py" aria-label="拼音开关"><span class="py-a">pīn</span><span class="py-b">拼</span></button>
          <button class="icon-btn" id="btn-rec" aria-label="我的录音">${icon('headphones')}</button>
          <button class="icon-btn" id="btn-set" aria-label="家长设置">${icon('gear')}</button>
        </div>
      </header>

      <section class="stage">
        <div class="art-col">
          <div class="art-frame">
            <figure class="art" id="art"></figure>
            <button type="button" id="btn-learn" aria-haspopup="dialog">
              <svg viewBox="0 0 36 32" width="33" height="30" aria-hidden="true">
                <path fill="#fffdf3" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M18 8Q12 3 2 5v21q10-2 16 2 6-4 16-2V5Q24 3 18 8Z"/>
                <path fill="none" stroke="#efbb72" stroke-width="1.6" d="M18 8v19"/>
                <g fill="currentColor"><circle cx="11" cy="14" r="1.8"/><circle cx="25" cy="14" r="1.8"/></g>
                <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M14 18q4 5 8 0"/>
                <path stroke="#ff917f" stroke-width="2.7" stroke-linecap="round" d="M7 18h2m18 0h2"/>
              </svg>
              从头学
            </button>
            ${scenes.length > 1 ? `<span class="scene-badge" id="scene-badge">1 / ${scenes.length}</span>` : ''}
            <button type="button" class="cinema-btn" id="btn-cinema" aria-label="全屏绘本">
              ${icon('expand', 'i-exp')}${icon('compress', 'i-cmp')}<span class="cb-lbl">全屏</span>
            </button>
          </div>
          ${
            scenes.length > 1
              ? `<div class="scene-strip" id="scene-strip" role="tablist" aria-label="故事分镜">
                  ${scenes
                    .map(
                      (sc, idx) =>
                        `<button class="sc-thumb" type="button" data-sc="${idx}" data-t="${sc.first ?? 0}" aria-label="第 ${idx + 1} 幅画面"></button>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>

        <div class="page-wrap">
          <article class="page" id="page">
            <div class="page-inner" id="text"></div>
            ${
              lesson.words && lesson.words.length
                ? `<div class="words">${lesson.words
                    .map((w) => `<button class="word" data-w="${esc(w)}">${esc(w)}</button>`)
                    .join('')}</div>`
                : ''
            }
          </article>
        </div>
      </section>

      <div class="bubble" id="bubble" hidden></div>

      <footer class="dock">
        <div class="dock-side left">
          <button class="round-btn" id="btn-restart" aria-label="从头再读">${icon('restart')}<span>重来</span></button>
        </div>
        <div class="dock-center">
          <div class="progress"><i id="bar"></i></div>
          <div class="mic-wrap">
            <span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>
            <button class="mic" id="mic" aria-label="开始朗读">${icon('mic', 'i-mic')}${icon('pause', 'i-pause')}</button>
          </div>
          <div class="status-wrap">
            <div class="status" id="status">点一下话筒，开始读吧</div>
            <div class="heard" id="heard" aria-live="polite"></div>
            <button type="button" class="rehear-btn" id="btn-rehear" hidden>${icon('speaker')}<span>再听这句</span></button>
          </div>
        </div>
        <div class="dock-side right">
          <button class="round-btn" id="btn-skip" aria-label="跳过这个字">${icon('skip')}<span>跳过</span></button>
        </div>
      </footer>
      ${
        S.asr === 'demo'
          ? `<form class="demo-bar" id="demo-bar"><span class="tag">演示模式</span><input class="input" placeholder="输入文字模拟识别结果，回车" /><button class="btn sm">发送</button></form>`
          : ''
      }
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const readerEl = $('.reader');
  const ambientEl = $('#art-ambient');
  const textEl = $('#text');
  const pageEl = $('#page');
  const artEl = $('#art');
  const sceneBadge = $('#scene-badge');
  const sceneThumbs = [...root.querySelectorAll('.sc-thumb')];
  const bubble = $('#bubble');
  const bar = $('#bar');
  const statusEl = $('#status');
  const heardEl = $('#heard');
  const rehearBtn = $('#btn-rehear');
  const leadBtn = $('#btn-lead');
  const micBtn = $('#mic');
  const micWrap = $('.mic-wrap');

  /* ---------------- 渲染课文 ---------------- */
  const chEls = new Array(N);
  const sentEls = [];
  let paraEl = null;

  sentences.forEach((s, si) => {
    if (s.isTitle) {
      paraEl = h(`<h2 class="title-line"></h2>`);
      textEl.appendChild(paraEl);
    } else if (s.paraStart) {
      paraEl = h(`<p class="para"></p>`);
      textEl.appendChild(paraEl);
    }
    const sEl = h(`<span class="sent" data-s="${si}"></span>`);
    sentEls[si] = sEl;
    paraEl.appendChild(sEl);

    // 字 + 后面的标点合成一个不可断行的组；开引号粘到后一个字
    let group = null;
    let pendingOpen = '';
    s.items.forEach((it) => {
      if (it.kind === 'hz') {
        const t = tokens[it.t];
        group = h(`<span class="w"></span>`);
        if (pendingOpen) {
          group.appendChild(h(`<span class="pu">${esc(pendingOpen)}</span>`));
          pendingOpen = '';
        }
        const el = h(
          `<button type="button" class="ch${t.isNew ? ' new' : ''}" data-t="${t.i}" aria-label="听读${esc(t.ch)}"><i class="py">${esc(t.py)}</i><b class="hz" data-c="${esc(t.ch)}">${esc(t.ch)}</b></button>`
        );
        chEls[t.i] = el;
        group.appendChild(el);
        sEl.appendChild(group);
      } else if (PY_PUNCT_OPEN.has(it.ch)) {
        pendingOpen += it.ch;
      } else if (group) {
        group.appendChild(h(`<span class="pu">${esc(it.ch)}</span>`));
      } else {
        sEl.appendChild(h(`<span class="w"><span class="pu">${esc(it.ch)}</span></span>`));
      }
    });
  });

  /* ---------------- 配图与分镜 ---------------- */
  let curImg = undefined;
  function showArt(si) {
    // 当前句的图 → 往前找最近一张 → 整页图 → 占位图
    let src = null;
    for (let k = si; k >= 0; k--) {
      if (sentences[k] && sentences[k].image) {
        src = sentences[k].image;
        break;
      }
    }
    src = src || lesson.image || null;

    // 更新分镜条高亮
    if (scenes.length > 1) {
      let activeIdx = 0;
      for (let i = 0; i < scenes.length; i++) {
        if (si >= scenes[i].sent) activeIdx = i;
      }
      if (sceneBadge) sceneBadge.textContent = `${activeIdx + 1} / ${scenes.length}`;
      sceneThumbs.forEach((btn, idx) => {
        btn.classList.toggle('on', idx === activeIdx);
        btn.classList.toggle('done', idx < activeIdx);
      });
    }

    if (src === curImg) return;
    const isFirst = curImg === undefined;
    curImg = src;
    const layer = src
      ? h(`<div class="art-layer${isFirst ? ' in' : ''}"><img class="fg" src="${esc(src)}" alt=""/></div>`)
      : h(`<div class="art-layer${isFirst ? ' in' : ''}">${coverHTML(lesson, 'big')}<div class="art-hint">配图待添加</div></div>`);
    artEl.appendChild(layer);
    // 跳到未缓存的画面时，等新图可用再淡出上一幅。快速切换时忽略过期请求。
    function reveal() {
      if (artEl.lastElementChild !== layer || !artEl.isConnected) return;
      const old = [...artEl.children].slice(0, -1);
      const oldAmb = [...ambientEl.children];
      const amb = document.createElement('div');
      amb.className = 'amb-layer';
      if (src) amb.style.backgroundImage = `url("${src}")`;
      ambientEl.appendChild(amb);
      requestAnimationFrame(() => {
        layer.classList.add('in');
        amb.classList.add('in');
      });
      setTimeout(() => old.forEach(o => o.remove()), 650);
      setTimeout(() => oldAmb.forEach(o => o.remove()), 850);

      const next = scenes.find(scene => scene.sent > si && scene.image !== src);
      if (next && !navigator.connection?.saveData) {
        const preview = new Image();
        preview.fetchPriority = 'low';
        preview.src = next.image;
      }
    }
    const img = layer.querySelector('.fg');
    if (!img) reveal();
    else {
      img.onload = reveal;
      img.onerror = () => {
        img.replaceWith(h('<div class="art-hint">插图暂时无法加载</div>'));
        reveal();
      };
    }
  }

  /* ---------------- 状态 → 界面（O(Δ) 增量更新，零主线程重排卡顿） ---------------- */
  let phase = 'idle'; // idle | connecting | listening | paused | done
  let lastPos = -1;
  let lastSent = -1;
  let curEl = null;
  let errEl = null;
  let lastStatusHtml = '';
  let lastStatusCls = '';
  let lastHeardText = '';
  let heardTimer = 0;
  let scrollRaf = 0;
  let activePrompt = null;
  let learning = null;
  let lastLedSent = -1;
  let silenceTimer = 0;
  const SILENCE_PCM = new ArrayBuffer(1280);

  function updateRehear() {
    if (!rehearBtn) return;
    rehearBtn.hidden = !(S.leadMode && phase === 'listening' && !activePrompt && !matcher.done);
  }

  function setPhase(p, msg) {
    phase = p;
    $('#btn-learn').disabled = p === 'connecting' || p === 'done';
    readerEl.dataset.phase = p;
    micBtn.setAttribute('aria-label', p === 'listening' ? '暂停' : '开始朗读');
    if (msg != null) setStatus(msg);
    if (p !== 'listening') setHeard('');
    updateRehear();
  }
  function setStatus(msg, cls = '') {
    if (msg === lastStatusHtml && cls === lastStatusCls) return;
    lastStatusHtml = msg;
    lastStatusCls = cls;
    statusEl.innerHTML = msg;
    statusEl.className = 'status ' + cls;
  }
  function setHeard(text) {
    clearTimeout(heardTimer);
    if (!text) {
      if (lastHeardText) {
        lastHeardText = '';
        heardEl.textContent = '';
      }
      heardEl.classList.remove('show');
      return;
    }
    const clean = text.trim();
    if (!clean) return;
    const tail = clean.length > 14 ? '…' + clean.slice(-14) : clean;
    const display = `听到：${tail}`;
    if (display !== lastHeardText) {
      lastHeardText = display;
      heardEl.textContent = display;
    }
    heardEl.classList.add('show');
    heardTimer = setTimeout(() => heardEl.classList.remove('show'), 2800);
  }

  function render(state, { silent = false } = {}) {
    const pos = state.pos;
    const err = state.error;
    if (pos !== lastPos) {
      if (lastPos < 0) {
        for (let i = 0; i < N; i++) {
          chEls[i].classList.toggle('read', matcher.covered.has(i));
        }
      } else if (pos > lastPos) {
        for (let i = lastPos; i < pos && i < N; i++) {
          if (matcher.covered.has(i)) chEls[i].classList.add('read');
        }
      }
      bar.style.width = (matcher.covered.size / N) * 100 + '%';
    }

    const nextCur = pos < N && phase !== 'idle' ? chEls[pos] : null;
    if (curEl !== nextCur) {
      if (curEl) curEl.classList.remove('cur');
      if (nextCur) nextCur.classList.add('cur');
      curEl = nextCur;
    }

    // 当前句
    const si = pos < N ? tokens[pos].sent : sentences.length - 1;
    const sentChanged = si !== lastSent;
    if (sentChanged) {
      const activeSent = si === 0 && sentences.length > 1 ? new Set([0, 1]) : new Set([si]);
      sentEls.forEach((el, k) => {
        el.classList.toggle('on', k === si);
        el.classList.toggle('past', k < si);
        el.classList.toggle('cin-on', activeSent.has(k));
      });
      if (!silent && lastSent >= 0 && si > lastSent) sfx.sentence();
      lastSent = si;
      showArt(si);
    }
    if (!readerEl.classList.contains('cinema') && pos !== lastPos && pos < N) {
      scheduleScrollToToken(pos);
    }

    // 读错（仅增量更新单个错误字节点）
    const nextErr = err && err.at < N ? chEls[err.at] : null;
    if (errEl && errEl !== nextErr) errEl.classList.remove('err');
    errEl = nextErr;
    if (nextErr) {
      nextErr.classList.add('err');
      showBubble(nextErr, err);
      readerEl.classList.add('has-err');
      setStatus(`再读一遍「<b>${esc(tokens[err.at].ch)}</b>」`, 'warn');
    } else {
      hideBubble();
      readerEl.classList.remove('has-err');
      if (phase === 'listening' && !activePrompt && !reconnectingHint) {
        setStatus(S.leadMode ? '轮到你读这句啦～' : '我在听，请大声读～', 'live');
      }
    }
    lastPos = pos;

    if (sentChanged && !silent && S.leadMode && phase === 'listening' && !state.done && si !== lastLedSent) {
      leadSentence(si);
    }
  }

  function scheduleScrollToToken(pos) {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      scrollToToken(pos);
    });
  }

  function scrollToToken(pos) {
    const el = chEls[pos];
    if (!el) return;
    const pr = pageEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < pr.top + 44 || r.bottom > pr.bottom - 56) {
      pageEl.scrollTo({ top: pageEl.scrollTop + (r.top - pr.top) - pr.height * 0.35, behavior: 'smooth' });
    }
  }

  let bubbleFor = -1;
  function showBubble(el, err) {
    const t = tokens[err.at];
    if (bubbleFor !== err.at + err.heard) {
      bubbleFor = err.at + err.heard;
      bubble.innerHTML = `
        <div class="bb-main"><span class="bb-py">${esc(t.py)}</span><span class="bb-hz">${esc(t.ch)}</span></div>
        <div class="bb-side">
          <div>再读一遍哦</div>
          <small>听成了「${esc(err.heard)}」</small>
        </div>
        <button class="bb-say" aria-label="听一听">${icon('speaker')}</button>`;
      bubble.querySelector('.bb-say').onclick = () => pronounce(t);
      bubble.hidden = false;
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      sfx.oops();
    }
  }
  function hideBubble() {
    bubbleFor = -1;
    bubble.hidden = true;
  }

  /* ---------------- 识别会话 ---------------- */
  let asr = null;
  let mic = null;
  let wakeLock = null;
  let activeMs = 0;
  let activeSince = 0;
  let reconnectingHint = false;

  const handlers = {
    onPartial: (text) => {
      if (activePrompt || learning) return;
      reconnectingHint = false;
      setHeard(text);
      apply(matcher.feed(text, false));
    },
    onFinal: (text) => {
      if (learning) return;
      // 示范期间的静音可能让识别服务结束上一句。只更新起点，不计分。
      if (activePrompt) return matcher.commit();
      reconnectingHint = false;
      setHeard(text);
      apply(matcher.feed(text, true));
    },
    onReconnectStart: () => {
      // 无感重连前固化已读进度，新连接返回下半句时直接从当前字往后对齐，不丢字不卡顿
      matcher.commit();
    },
    onReconnecting: () => {
      if (phase !== 'listening' || activePrompt) return;
      reconnectingHint = true;
      setStatus('语音自动重连中，请继续读～', 'live');
    },
    onReconnected: () => {
      reconnectingHint = false;
      if (phase !== 'listening' || activePrompt) return;
      mic && mic.resume();
      setStatus(S.leadMode ? '轮到你读这句啦～' : '我在听，请大声读～', 'live');
    },
    onError: async (e) => {
      reconnectingHint = false;
      if (phase !== 'listening') return;
      if (e && e.needCode) {
        await pause('需要重新验证口令');
        const entered = await askAccessCode(Boolean(settings.get().accessCode));
        if (entered) {
          settings.set({ accessCode: entered });
          start();
        }
        return;
      }
      toast((e && e.message) || '语音连接中断，点话筒继续');
      pause('连接中断啦，点话筒继续读');
    },
  };

  function stopPrompt() {
    if (!activePrompt) return;
    clearInterval(silenceTimer);
    activePrompt.target?.classList.remove('pronouncing');
    activePrompt = null;
    readerEl.classList.remove('lead-speaking');
    stopSpeak();
    updateRehear();
  }

  function leadSentence(si) {
    const s = sentences[si];
    if (!s || phase !== 'listening' || !S.leadMode) return;
    lastLedSent = si;
    playPrompt(s.text, { lead: true, clip: readingClip(s.text) });
    preloadReading(sentences[si + 1]?.text);
  }

  function pronounce(token) {
    const key = syllableKey(token);
    playPrompt(pronunciationText(token), {
      target: chEls[token.i],
      clip: key ? `audio/syllables/${key}.mp3` : '',
    });
  }

  // 带读、点字和词语共用一个播放通道。只有最后一次播放可以恢复收音。
  async function playPrompt(text, { lead = false, target = null, clip = '' } = {}) {
    stopPrompt();
    const prompt = { target };
    activePrompt = prompt;
    target?.classList.add('pronouncing');
    updateRehear();
    if (lead) {
      readerEl.classList.add('lead-speaking');
      setStatus('老师领读中，请仔细听～', 'lead');
    }
    if (phase === 'listening') {
      mic?.pause();
      if (S.asr === 'demo') asr?.stop();
      else silenceTimer = setInterval(() => asr?.feed(SILENCE_PCM), 100);
    }

    const played = await speak(text, { wait: true, clip, preferLocal: !!target }).catch(() => false);
    if (activePrompt !== prompt) return;
    stopPrompt();
    if (!played) toast('暂时无法发音，请再点一下');
    if (phase !== 'listening') return;

    if (lead && played) sfx.sentence();
    mic?.resume();
    render(matcher.state(false), { silent: true });
    if (S.asr === 'demo') {
      asr = makeAsr();
      await asr.start().catch(() => {});
    }
  }

  function makeAsr() {
    // 每个新识别会话都从当前字开始，不能沿用上一段的文字前缀。
    matcher.commit();
    return S.asr === 'demo'
      ? new DemoASR(handlers, { tokens, startPos: matcher.pos })
      : new AliyunASR(handlers);
  }

  function apply(state) {
    if (phase !== 'listening') return;
    render(state);
    if (matcher.complete) finish();
    else if (state.done) returnToUnread();
  }

  function returnToUnread() {
    const first = matcher.firstUnread;
    if (first < 0) return;
    matcher.jumpTo(first);
    matcher.commit();
    lastLedSent = -1;
    lastPos = -1;
    const msg = `还差 ${N - matcher.covered.size} 个字，点话筒补读`;
    if (phase === 'listening') pause(msg);
    else {
      render(matcher.state(false), { silent: true });
      setStatus(msg);
    }
    toast(`从「${tokens[first].ch}」开始，补读完就能得星星啦`);
  }

  let levelRaf = 0;
  let level = 0;
  function onLevel(v) {
    level = Math.min(1, v * 9);
    if (!levelRaf)
      levelRaf = requestAnimationFrame(() => {
        levelRaf = 0;
        micWrap.style.setProperty('--lv', level.toFixed(3));
      });
  }

  async function start() {
    stopPrompt();
    if (matcher.done) await restart(true);
    setPhase('connecting', '准备中…');
    render(matcher.state(false), { silent: true });
    try {
      if (S.asr !== 'demo') {
        if (!mic) {
          mic = new Mic({ onPcm: (b) => asr && asr.feed(b), onLevel, record: S.record });
          await mic.start();
        } else mic.resume();
      }
      asr = makeAsr();
      await asr.start();
      stopPrompt();
      reconnectingHint = false;
      activeSince = Date.now();
      setPhase('listening', S.leadMode ? '老师领读中，请仔细听～' : '我在听，请大声读～');
      setStatus(S.leadMode ? '老师领读中，请仔细听～' : '我在听，请大声读～', S.leadMode ? 'lead' : 'live');
      render(matcher.state(false), { silent: true });
      requestWakeLock();
      if (S.asr === 'demo' && !S.leadMode) fakeLevel();
      if (S.leadMode && !matcher.done) {
        const curSi = matcher.pos < N ? tokens[matcher.pos].sent : 0;
        leadSentence(curSi);
      }
    } catch (e) {
      console.error(e);
      if (asr) asr.stop().catch(() => {});
      asr = null;
      if (mic && phase === 'connecting') mic.pause();
      if (e && e.needCode) {
        setPhase('idle', '点一下话筒，输入口令即可开始');
        const entered = await askAccessCode(Boolean(settings.get().accessCode));
        if (entered) {
          settings.set({ accessCode: entered });
          return start();
        }
        return;
      }
      setPhase('idle');
      const msg =
        e && e.name === 'NotAllowedError'
          ? '需要允许使用麦克风哦（点地址栏左边的锁可以打开）'
          : (e && e.message) || '启动失败';
      setStatus(esc(msg), 'warn');
      if (S.asr !== 'demo' && /Token|token|接口/.test(msg)) {
        setStatus(esc(msg) + '　<button class="link" id="try-demo">先用演示模式看看</button>', 'warn');
        const b = root.querySelector('#try-demo');
        b && b.addEventListener('click', () => {
          settings.set({ asr: 'demo' });
          location.reload();
        });
      }
    }
  }

  let fakeTimer = 0;
  function fakeLevel() {
    clearInterval(fakeTimer);
    fakeTimer = setInterval(() => {
      if (phase !== 'listening') return clearInterval(fakeTimer);
      onLevel(0.02 + Math.random() * 0.06);
    }, 120);
  }

  async function pause(msg = '暂停啦，点话筒继续') {
    if (phase !== 'listening' && phase !== 'connecting') return;
    reconnectingHint = false;
    stopPrompt();
    setPhase('paused', msg);
    if (activeSince) activeMs += Date.now() - activeSince;
    activeSince = 0;
    const a = asr;
    asr = null;
    mic && mic.pause();
    if (a) await a.stop().catch(() => {});
    micWrap.style.setProperty('--lv', 0);
    releaseWakeLock();
    render(matcher.state(false), { silent: true });
  }

  async function stopAll() {
    stopPrompt();
    const a = asr;
    asr = null;
    if (a) await a.stop().catch(() => {});
    let rec = null;
    if (mic) rec = await mic.stop().catch(() => null);
    mic = null;
    if (activeSince) activeMs += Date.now() - activeSince;
    activeSince = 0;
    clearInterval(fakeTimer);
    clearTimeout(heardTimer);
    cancelAnimationFrame(scrollRaf);
    scrollRaf = 0;
    releaseWakeLock();
    micWrap.style.setProperty('--lv', 0);
    return rec;
  }

  async function restart(keepPhase) {
    await stopAll();
    matcher.reset(0);
    activeMs = 0;
    lastSent = -1;
    lastLedSent = -1;
    lastPos = -1;
    if (!keepPhase) setPhase('idle', '点一下话筒，开始读吧');
    render(matcher.state(false), { silent: true });
    pageEl.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function finish() {
    if (!matcher.complete || phase === 'done') return;
    setPhase('done', '读完啦！');
    hideBubble();
    if (curEl) { curEl.classList.remove('cur'); curEl = null; }
    if (errEl) { errEl.classList.remove('err'); errEl = null; }
    const rec = await stopAll();
    const errors = matcher.errorCount || 0;
    const stars = starsFor(errors);
    const result = progress.complete(lesson.id, stars, STICKERS.length, STARS_PER_STICKER);
    if (rec && rec.blob) {
      try {
        await recordings.add(lesson.id, rec.blob, rec.duration, stars);
      } catch (e) {
        console.warn(e);
      }
    }
    readerEl.classList.add('celebrate');
    setTimeout(() => readerEl.classList.remove('celebrate'), 1600);
    sfx.win();
    confetti();
    setTimeout(() => showResult({ stars, errors, rec, newStickers: result.newStickers }), 700);
  }

  /* ---------------- 访问口令弹窗（每台设备只需输一次） ---------------- */
  function askAccessCode(wrong) {
    return new Promise((resolve) => {
      let val = '';
      const m = modal(
        `<form class="code-box">
          <h3>输入访问口令</h3>
          <p class="muted">${wrong ? '口令不对，请重新输入' : '在这台设备输一次就会自动记住'}</p>
          <input class="input code-input" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="请输入口令" />
          <div class="res-actions">
            <button type="button" class="btn ghost" data-close>取消</button>
            <button type="submit" class="btn primary">确定</button>
          </div>
        </form>`,
        { onClose: () => resolve(val) }
      );
      const inp = m.card.querySelector('input');
      setTimeout(() => inp && inp.focus(), 80);
      m.card.querySelector('form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const v = inp.value.trim();
        if (!v) return;
        val = v;
        m.close();
      });
    });
  }

  /* ---------------- 结果弹窗 ---------------- */
  function showResult({ stars, errors, rec, newStickers }) {
    const praise = ['继续加油哦！', '读得真好！', '太棒啦，满分！'][stars - 1];
    const url = rec && rec.blob ? URL.createObjectURL(rec.blob) : null;
    const sticker = newStickers.length ? STICKERS[newStickers[newStickers.length - 1]] : null;
    const m = modal(
      `<div class="result">
        <div class="res-stars">${[0, 1, 2]
          .map((i) => `<i class="${i < stars ? 'on' : ''}" style="--d:${i}">${icon('star')}</i>`)
          .join('')}</div>
        <h3>${praise}</h3>
        <p class="muted">用时 ${fmtTime(activeMs / 1000)} · ${errors ? `读错 ${errors} 个字` : '一个字都没读错'}</p>
        ${
          sticker
            ? `<div class="res-sticker" style="--bg:${sticker[2]}"><span class="emo">${sticker[0]}</span><div><b>获得新贴纸</b><small>${sticker[1]}</small></div></div>`
            : ''
        }
        ${url ? `<button class="btn ghost wide" id="res-play">${icon('play')}<span>听听我读的</span></button>` : ''}
        <div class="res-actions">
          <button class="btn ghost" id="res-again">${icon('restart')} 再读一次</button>
          <a class="btn primary" href="#/" data-close>${icon('book')} 回书架</a>
        </div>
      </div>`,
      {
        cls: 'pop-modal',
        onClose: () => {
          audio.pause();
          if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
      }
    );
    [0, 1, 2].slice(0, stars).forEach((i) => setTimeout(() => sfx.star(i), 350 + i * 260));
    const playBtn = m.card.querySelector('#res-play');
    if (playBtn) playBtn.addEventListener('click', () => togglePlay(url, playBtn));
    m.card.querySelector('#res-again').addEventListener('click', () => {
      m.close();
      restart();
    });
  }

  /* ---------------- 录音回放 ---------------- */
  const audio = new Audio();
  let playingBtn = null;
  function togglePlay(url, btn) {
    if (playingBtn === btn && !audio.paused) {
      audio.pause();
      return;
    }
    if (playingBtn) playingBtn.classList.remove('playing');
    audio.src = url;
    audio.play().catch(() => toast('播放失败'));
    playingBtn = btn;
    btn.classList.add('playing');
    btn.querySelector('svg').outerHTML = icon('pause');
    const reset = () => {
      btn.classList.remove('playing');
      const svg = btn.querySelector('svg');
      if (svg) svg.outerHTML = icon('play');
    };
    audio.onended = audio.onpause = reset;
  }

  async function openRecordings() {
    const list = await recordings.list(lesson.id).catch(() => []);
    const urls = [];
    const m = modal(
      `<div class="recs">
        <div class="set-head"><h3>${icon('headphones')} 我的录音</h3><button class="icon-btn sm" data-close>${icon('close')}</button></div>
        ${
          list.length
            ? `<ul>${list
                .map((r, i) => {
                  const u = URL.createObjectURL(r.blob);
                  urls.push(u);
                  const d = new Date(r.createdAt);
                  return `<li>
                    <button class="play-btn" data-i="${i}">${icon('play')}</button>
                    <div class="rec-info"><b>${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</b>
                    <small>${fmtTime(r.duration || 0)}</small></div>
                    <span class="stars sm">${[0, 1, 2].map((k) => `<i class="${k < (r.stars || 0) ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>
                    <button class="icon-btn sm ghost" data-del="${r.id}" aria-label="删除">${icon('trash')}</button>
                  </li>`;
                })
                .join('')}</ul>`
            : `<div class="empty small">还没有录音<br/><small class="muted">读完一整篇就会自动保存</small></div>`
        }
      </div>`,
      {
        cls: 'sheet',
        onClose: () => {
          audio.pause();
          urls.forEach((u) => URL.revokeObjectURL(u));
        },
      }
    );
    m.card.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => togglePlay(urls[b.dataset.i], b)));
    m.card.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', async () => {
        await recordings.remove(Number(b.dataset.del));
        b.closest('li').remove();
      })
    );
  }

  /* ---------------- 屏幕常亮 ---------------- */
  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    } catch (e) {}
  }
  function releaseWakeLock() {
    try {
      wakeLock && wakeLock.release();
    } catch (e) {}
    wakeLock = null;
  }

  /* ---------------- 交互 ---------------- */
  $('#btn-learn').addEventListener('click', () => {
    if (learning || phase === 'connecting' || phase === 'done') return;
    stopPrompt();
    if (phase === 'listening') pause();
    learning = openLearning(root, lesson, sentences, tokens, () => {
      learning = null;
    });
  });

  async function restartDemo() {
    if (S.asr !== 'demo' || phase !== 'listening' || !asr) return;
    await asr.stop();
    asr = makeAsr();
    await asr.start();
  }

  function jumpToToken(t, msg) {
    if (phase === 'done') return;
    stopPrompt();
    lastLedSent = -1;
    const st = matcher.jumpTo(t);
    lastPos = -1;
    render(st, { silent: true });
    if (S.leadMode && phase === 'listening' && !st.done) {
      leadSentence(tokens[st.pos].sent);
    } else if (phase === 'listening') {
      mic?.resume();
      restartDemo();
    }
    if (msg) toast(msg, 1600);
  }

  micBtn.addEventListener('click', () => {
    if (phase === 'listening') pause();
    else if (phase !== 'connecting') start();
  });

  $('#btn-restart').addEventListener('click', () => {
    if (matcher.pos === 0 && !matcher.covered.size && phase === 'idle' && !activePrompt) return;
    restart();
    toast('从头开始读');
  });

  $('#btn-skip').addEventListener('click', () => {
    if (matcher.done || phase === 'connecting') return;
    stopPrompt();
    if (phase === 'listening') mic?.resume();
    const st = matcher.skip();
    lastPos = -1;
    if (st.done) return returnToUnread();
    if (phase === 'idle' || phase === 'paused') render(st, { silent: true });
    else apply(st);
    if (!activePrompt) restartDemo();
  });

  textEl.addEventListener('click', (e) => {
    const ch = e.target.closest('.ch');
    if (!ch) return;
    pronounce(tokens[Number(ch.dataset.t)]);
  });

  sceneThumbs.forEach((btn) =>
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.sc);
      const t = Number(btn.dataset.t);
      jumpToToken(t, `跳到第 ${idx + 1} 幅画面`);
    })
  );

  root.querySelectorAll('.word').forEach((b) =>
    b.addEventListener('click', () => {
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
      playPrompt(b.dataset.w, { clip: readingClip(b.dataset.w) });
    })
  );

  leadBtn.addEventListener('click', async () => {
    const on = !S.leadMode;
    S.leadMode = on;
    settings.set({ leadMode: on });
    leadBtn.classList.toggle('on', on);
    leadBtn.setAttribute('aria-pressed', on);
    if (!on) {
      const wasSpeaking = activePrompt;
      stopPrompt();
      if (wasSpeaking && phase === 'listening') {
        mic && mic.resume();
        if (S.asr === 'demo') {
          asr = makeAsr();
          await asr.start().catch(() => {});
        }
        setStatus('我在听，请大声读～', 'live');
      }
      toast('已切回自读模式', 1600);
    } else {
      toast('已开启带读：老师读一句，你跟读一句', 2000);
      if (phase === 'listening' && !matcher.done) {
        leadSentence(tokens[matcher.pos].sent);
      } else {
        preloadReading(sentences[tokens[matcher.pos]?.sent]?.text);
        updateRehear();
      }
    }
  });

  rehearBtn && rehearBtn.addEventListener('click', () => {
    if (phase === 'listening' && !matcher.done && !activePrompt) {
      leadSentence(tokens[matcher.pos].sent);
    }
  });

  $('#btn-fs').addEventListener('click', (e) => {
    const cur = settings.get().fontSize || 'm';
    const next = FS_ORDER[(FS_ORDER.indexOf(cur) + 1) % FS_ORDER.length];
    settings.set({ fontSize: next });
    e.currentTarget.querySelector('.fs-b').textContent = FS_LABEL[next];
    toast('字号：' + FS_LABEL[next], 1200);
  });

  $('#btn-py').addEventListener('click', (e) => {
    const on = !readerEl.classList.contains('show-py');
    readerEl.classList.toggle('show-py', on);
    e.currentTarget.classList.toggle('on', on);
    settings.set({ showPinyin: on });
  });

  const cinemaBtn = $('#btn-cinema');
  const artFrameEl = $('.art-frame');
  const tbActionsEl = $('.tb-actions');
  const stageEl = $('.stage');
  const pageWrapEl = $('.page-wrap');
  const dockEl = $('.dock');
  const dockCenterEl = $('.dock-center');
  function setCinema(on) {
    readerEl.classList.toggle('cinema', on);
    cinemaBtn.querySelector('.cb-lbl').textContent = on ? '退出全屏' : '全屏';
    cinemaBtn.setAttribute('aria-label', on ? '退出全屏绘本' : '全屏绘本');
    if (on) {
      tbActionsEl.prepend(cinemaBtn);
      dockEl.insertBefore(pageWrapEl, dockCenterEl);
    } else {
      artFrameEl.appendChild(cinemaBtn);
      stageEl.appendChild(pageWrapEl);
    }
    if (!on && matcher.pos < N) requestAnimationFrame(() => scrollToToken(matcher.pos));
  }
  cinemaBtn.addEventListener('click', () => setCinema(!readerEl.classList.contains('cinema')));

  const onKey = (e) => {
    if (e.key === 'Escape' && !learning && readerEl.classList.contains('cinema')) setCinema(false);
  };
  document.addEventListener('keydown', onKey);

  $('#btn-rec').addEventListener('click', () => {
    if (phase === 'listening') pause();
    openRecordings();
  });

  $('#btn-set').addEventListener('click', async () => {
    if (phase === 'listening') await pause();
    if (await parentGate()) {
      openSettings(() => {
        const ns = settings.get();
        if (ns.asr !== S.asr || ns.record !== S.record) {
          location.reload();
          return;
        }
        S.level = ns.level;
        S.focus = ns.focus;
        S.sound = ns.sound;
        S.leadMode = ns.leadMode;
        leadBtn.classList.toggle('on', ns.leadMode);
        leadBtn.setAttribute('aria-pressed', ns.leadMode);
        updateRehear();
        matcher.level = ns.level;
        readerEl.classList.toggle('focus-mode', ns.focus);
      });
    }
  });

  const demoBar = $('#demo-bar');
  if (demoBar) {
    demoBar.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = demoBar.querySelector('input');
      const v = input.value.trim();
      if (!v || phase === 'done' || phase === 'connecting') return;
      input.value = '';
      setHeard(v);
      if (phase !== 'listening') {
        const prev = phase;
        phase = 'listening';
        apply(matcher.feed(v, true));
        if (phase === 'listening') phase = prev;
        return;
      }
      apply(matcher.feed(v, true));
    });
  }

  const onVis = () => {
    if (!document.hidden) return;
    if (phase === 'listening') pause();
    else stopPrompt();
  };
  document.addEventListener('visibilitychange', onVis);

  // 初始渲染
  setPhase('idle');
  render(matcher.state(false), { silent: true });
  if (S.asr === 'demo') setStatus('点话筒看朗读演示');

  return () => {
    learning?.close();
    document.removeEventListener('visibilitychange', onVis);
    document.removeEventListener('keydown', onKey);
    audio.pause();
    stopAll();
  };
}
