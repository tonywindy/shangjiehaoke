(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'xiezimu_stars_v1';
  const SAMPLE_STEP = 3;
  const MAX_STEP_WINDOW = 16; // ~48 SVG units: 严防在 a/d/g/b/p/q 折返处抄近路
  const END_SNAP_POINTS = 5;

  const MASCOT_META = {
    rocket: { icon: '🚀', name: '小飞船', particleColors: ['#FF7A59', '#FFD166', '#38BDF8', '#A78BFA'] },
    plane:  { icon: '✈️', name: '小飞机', particleColors: ['#FFFFFF', '#BAE6FD', '#38BDF8', '#FDE68A'] },
    bee:    { icon: '🐝', name: '小蜜蜂', particleColors: ['#FACC15', '#FDE047', '#FB923C', '#FEF08A'] },
    car:    { icon: '🚗', name: '小赛车', particleColors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF'] },
  };

  // ==================== 状态 ====================
  const state = {
    letterIndex: 0,
    letterCase: 'lower',
    mascot: 'rocket',
    mode: 'guided',
    soundEnabled: true,
    filter: 'all',
    completedStars: loadStars(),

    sampledStrokes: [],
    activeStrokeIdx: 0,
    progressIdx: 0,
    isDrawing: false,
    activePointerId: null,
    activePointerType: 'mouse',
    isDemoRunning: false,
    demoRafId: null,
    resetAnimRafId: null,
    lastChimeStep: -1,
    drawerOpen: false,
  };

  // ==================== DOM 引用 ====================
  const els = {
    openDrawerBtn: document.getElementById('openDrawerBtn'),
    closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    mascotBtns: document.querySelectorAll('.mascot-btn'),
    modeToggleBtn: document.getElementById('modeToggleBtn'),
    modeToggleIcon: document.getElementById('modeToggleIcon'),
    modeToggleLabel: document.getElementById('modeToggleLabel'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundToggleIcon: document.getElementById('soundToggleIcon'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    fullscreenIcon: document.getElementById('fullscreenIcon'),
    starCountText: document.getElementById('starCountText'),

    upperTabBtn: document.getElementById('upperTabBtn'),
    lowerTabBtn: document.getElementById('lowerTabBtn'),
    upperTabChar: document.getElementById('upperTabChar'),
    lowerTabChar: document.getElementById('lowerTabChar'),
    upperTabStrokes: document.getElementById('upperTabStrokes'),
    lowerTabStrokes: document.getElementById('lowerTabStrokes'),
    upperTabStar: document.getElementById('upperTabStar'),
    lowerTabStar: document.getElementById('lowerTabStar'),

    speakWordBtn: document.getElementById('speakWordBtn'),
    wordEmoji: document.getElementById('wordEmoji'),
    wordEn: document.getElementById('wordEn'),

    statusBanner: document.getElementById('statusBanner'),
    statusEmoji: document.getElementById('statusEmoji'),
    statusMessage: document.getElementById('statusMessage'),

    boardWrap: document.getElementById('boardWrap'),
    svg: document.getElementById('letterSvg'),
    ghostLayer: document.getElementById('ghostLayer'),
    completedLayer: document.getElementById('completedLayer'),
    activeTrackLayer: document.getElementById('activeTrackLayer'),
    drawnTrailLayer: document.getElementById('drawnTrailLayer'),
    tetherLine: document.getElementById('tetherLine'),
    touchHaloLayer: document.getElementById('touchHaloLayer'),
    startMarkerLayer: document.getElementById('startMarkerLayer'),
    endMarkerLayer: document.getElementById('endMarkerLayer'),
    mascotLayer: document.getElementById('mascotLayer'),
    fxCanvas: document.getElementById('fxCanvas'),

    celebrateOverlay: document.getElementById('celebrateOverlay'),
    celebrateTitle: document.getElementById('celebrateTitle'),
    celebrateDesc: document.getElementById('celebrateDesc'),
    celebrateRetryBtn: document.getElementById('celebrateRetryBtn'),
    celebrateNextBtn: document.getElementById('celebrateNextBtn'),

    strokeSteps: document.getElementById('strokeSteps'),
    strokeTipText: document.getElementById('strokeTipText'),
    gridDescBadge: document.getElementById('gridDescBadge'),

    prevLetterBtn: document.getElementById('prevLetterBtn'),
    demoBtn: document.getElementById('demoBtn'),
    resetBtn: document.getElementById('resetBtn'),
    nextLetterBtn: document.getElementById('nextLetterBtn'),

    filterTabs: document.querySelectorAll('.filter-tab'),
    alphabetGrid: document.getElementById('alphabetGrid'),
  };

  // ==================== 本地存储 ====================
  function loadStars() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveStars() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.completedStars));
    } catch {
      // ignore
    }
  }

  function getStarKey(item, caseType) {
    return `${item.id}_${caseType}`;
  }

  // ==================== 触感反馈（Android 平板/手机） ====================
  function haptic(pattern) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    }
  }

  // ==================== 音效与语音引擎 ====================
  let audioCtx = null;

  function ensureAudio() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = 'sine', volume = 0.12, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playStartPop() {
    playTone(523.25, 0.09, 'triangle', 0.14, 0);
    playTone(659.25, 0.11, 'triangle', 0.12, 0.05);
  }

  function playProgressTick(ratio) {
    const notes = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
    const idx = Math.min(notes.length - 1, Math.floor(ratio * notes.length));
    playTone(notes[idx], 0.08, 'sine', 0.065);
  }

  function playStrokeDone() {
    playTone(523.25, 0.12, 'triangle', 0.14, 0);
    playTone(659.25, 0.12, 'triangle', 0.14, 0.08);
    playTone(783.99, 0.2, 'triangle', 0.15, 0.16);
  }

  function playOopsBoing() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  function playFanfare() {
    const melody = [
      [523.25, 0, 0.13],
      [659.25, 0.1, 0.13],
      [783.99, 0.2, 0.14],
      [1046.5, 0.32, 0.32],
    ];
    melody.forEach(([f, d, dur]) => playTone(f, dur, 'triangle', 0.16, d));
  }

  // ==================== 真人语音包播放引擎（Qwen3-TTS-1.7B 预生成） ====================
  const voicePlayer = new Audio();
  voicePlayer.preload = 'auto';
  let voiceQueue = [];
  let lastVoiceWarnAt = 0;

  voicePlayer.addEventListener('ended', () => {
    if (!state.soundEnabled || voiceQueue.length === 0) return;
    const nextUrl = voiceQueue.shift();
    voicePlayer.src = nextUrl;
    voicePlayer.play().catch(() => {});
  });

  function stopVoice() {
    voiceQueue = [];
    try {
      voicePlayer.pause();
      voicePlayer.currentTime = 0;
    } catch {
      // ignore
    }
  }

  function playVoiceClip(key, followUpKey = null) {
    if (!state.soundEnabled) return;
    stopVoice();
    if (followUpKey) {
      voiceQueue.push(`./audio/${followUpKey}.mp3`);
    }
    voicePlayer.src = `./audio/${key}.mp3`;
    voicePlayer.play().catch(() => {});
  }

  function playPraiseAndWord(item) {
    const idx = Math.floor(Math.random() * 3) + 1;
    playVoiceClip(`praise_${idx}`, `word_${item.id}`);
  }

  function speakLetterAndWord(item) {
    playVoiceClip(`word_${item.id}`);
  }

  // ==================== 全屏高分屏粒子特效系统 ====================
  const fxCtx = els.fxCanvas.getContext('2d');
  const particles = [];
  let fxRunning = false;
  let fxCssW = 440;
  let fxCssH = 440;

  function resizeFxCanvas() {
    const rect = els.boardWrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCssW = rect.width;
    fxCssH = rect.height;
    els.fxCanvas.width = Math.round(fxCssW * dpr);
    els.fxCanvas.height = Math.round(fxCssH * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function svgToFxCoords(svgX, svgY) {
    const ctm = els.svg.getScreenCTM();
    if (!ctm) return { x: fxCssW / 2, y: fxCssH / 2 };
    const pt = els.svg.createSVGPoint();
    pt.x = svgX;
    pt.y = svgY;
    const screen = pt.matrixTransform(ctm);
    const wrapRect = els.boardWrap.getBoundingClientRect();
    return {
      x: screen.x - wrapRect.left,
      y: screen.y - wrapRect.top,
    };
  }

  function spawnTrailParticle(svgX, svgY) {
    const pos = svgToFxCoords(svgX, svgY);
    const colors = MASCOT_META[state.mascot].particleColors;
    const color = colors[Math.floor(Math.random() * colors.length)];
    particles.push({
      x: pos.x + (Math.random() - 0.5) * 14,
      y: pos.y + (Math.random() - 0.5) * 14,
      vx: (Math.random() - 0.5) * 1.8,
      vy: (Math.random() - 0.5) * 1.8 - 0.5,
      size: 4 + Math.random() * 5.5,
      alpha: 1,
      decay: 0.032 + Math.random() * 0.02,
      color,
      shape: state.mascot === 'plane' ? 'circle' : 'star',
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.14,
    });
    startFxLoop();
  }

  function spawnBurst(svgX, svgY, count = 22) {
    const pos = svgToFxCoords(svgX, svgY);
    const colors = ['#FF7A59', '#FFB830', '#38BDF8', '#34C759', '#A78BFA', '#FB7185'];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 2.6 + Math.random() * 5.8;
      particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.5,
        size: 5.5 + Math.random() * 6.5,
        alpha: 1,
        decay: 0.017 + Math.random() * 0.012,
        color: colors[i % colors.length],
        shape: i % 2 === 0 ? 'star' : 'confetti',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        gravity: 0.09,
      });
    }
    startFxLoop();
  }

  function spawnConfettiCelebration() {
    spawnBurst(220, 190, 40);
    setTimeout(() => spawnBurst(120, 140, 26), 140);
    setTimeout(() => spawnBurst(320, 140, 26), 260);
  }

  function drawStar(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const innerA = outerA + Math.PI / 5;
      ctx.lineTo(Math.cos(outerA) * r, Math.sin(outerA) * r);
      ctx.lineTo(Math.cos(innerA) * (r * 0.46), Math.sin(innerA) * (r * 0.46));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function startFxLoop() {
    if (fxRunning) return;
    fxRunning = true;
    requestAnimationFrame(tickFx);
  }

  function tickFx() {
    fxCtx.clearRect(0, 0, fxCssW, fxCssH);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.gravity) p.vy += p.gravity;
      p.rot += p.vrot;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.alpha);
      fxCtx.fillStyle = p.color;
      if (p.shape === 'star') {
        drawStar(fxCtx, p.x, p.y, p.size, p.rot);
      } else if (p.shape === 'confetti') {
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }
    if (particles.length > 0) {
      requestAnimationFrame(tickFx);
    } else {
      fxRunning = false;
    }
  }

  // ==================== SVG 工具与路径采样 ====================
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function sampleStroke(strokeDef) {
    const tempPath = createSvgEl('path', { d: strokeDef.d, visibility: 'hidden' });
    els.svg.appendChild(tempPath);
    const totalLen = tempPath.getTotalLength();
    const count = Math.max(2, Math.ceil(totalLen / SAMPLE_STEP));
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const len = (totalLen * i) / count;
      const pt = tempPath.getPointAtLength(len);
      pts.push({ x: pt.x, y: pt.y, len, angle: 0 });
    }
    els.svg.removeChild(tempPath);

    for (let i = 0; i < pts.length; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      pts[i].angle = Math.hypot(dx, dy) > 0.01 ? (Math.atan2(dy, dx) * 180) / Math.PI : 0;
    }

    return {
      d: strokeDef.d,
      hint: strokeDef.hint,
      isDot: Boolean(strokeDef.isDot),
      totalLen,
      points: pts,
    };
  }

  function buildPolylineD(points, upToIdx) {
    const end = Math.min(points.length - 1, Math.max(0, upToIdx));
    if (end === 0) {
      const p = points[0];
      return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.1).toFixed(1)} ${p.y.toFixed(1)}`;
    }
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 1; i <= end; i++) {
      d += ` L ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`;
    }
    return d;
  }

  function getSvgCoords(clientX, clientY) {
    const pt = els.svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = els.svg.getScreenCTM();
    if (!ctm) return { x: 220, y: 220 };
    const local = pt.matrixTransform(ctm.inverse());
    return { x: local.x, y: local.y };
  }

  function getStartRadius(pointerType) {
    return pointerType === 'touch' ? 68 : 54;
  }

  function getTrackTolerance(pointerType) {
    return pointerType === 'touch' ? 66 : 52;
  }

  // ==================== 触控发光光环（缓解手指遮挡） ====================
  function showTouchHalo(x, y) {
    els.touchHaloLayer.innerHTML = '';
    const g = createSvgEl('g', { transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})` });
    g.appendChild(createSvgEl('circle', { r: '38', class: 'touch-halo-outer' }));
    g.appendChild(createSvgEl('circle', { r: '22', class: 'touch-halo-inner' }));
    els.touchHaloLayer.appendChild(g);
  }

  function hideTouchHalo() {
    els.touchHaloLayer.innerHTML = '';
  }

  // ==================== 可爱 SVG 小领航员 ====================
  function renderMascotGraphic(type) {
    els.mascotLayer.innerHTML = '';
    const g = createSvgEl('g', { id: 'mascotBody' });

    if (type === 'rocket') {
      g.innerHTML = `
        <g id="rocketFlame">
          <path d="M -24 -5 Q -37 0 -24 5 Q -29 0 -24 -5 Z" fill="#FF9F1C" />
          <path d="M -23 -3 Q -31 0 -23 3 Z" fill="#FFF3B0" />
        </g>
        <path d="M -18 -9 L -25 -17 L -10 -12 Z" fill="#FF595E" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M -18 9 L -25 17 L -10 12 Z" fill="#FF595E" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M -21 -10 C -8 -14 10 -12 24 0 C 10 12 -8 14 -21 10 C -25 4 -25 -4 -21 -10 Z" fill="#FFFFFF" stroke="#243047" stroke-width="2.2" />
        <path d="M 8 -9 C 15 -7 20 -4 24 0 C 20 4 15 7 8 9 C 11 3 11 -3 8 -9 Z" fill="#FF595E" />
        <circle cx="-1" cy="0" r="6.5" fill="#38BDF8" stroke="#243047" stroke-width="2" />
        <circle cx="1.2" cy="-1.8" r="2.2" fill="#FFFFFF" opacity="0.9" />
      `;
    } else if (type === 'plane') {
      g.innerHTML = `
        <path d="M -16 -5 L -24 -13 L -15 -11 L -9 -4 Z" fill="#FF7A59" stroke="#243047" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M -4 -8 L 4 -22 L 10 -20 L 6 -6 Z" fill="#38BDF8" stroke="#243047" stroke-width="2" stroke-linejoin="round" />
        <path d="M -4 8 L 4 22 L 10 20 L 6 6 Z" fill="#38BDF8" stroke="#243047" stroke-width="2" stroke-linejoin="round" />
        <path d="M -22 0 C -18 -8 2 -11 22 -3 C 27 -1 27 1 22 3 C 2 11 -18 8 -22 0 Z" fill="#FFFFFF" stroke="#243047" stroke-width="2.2" />
        <ellipse cx="6" cy="-1.5" rx="6" ry="3.8" fill="#7DD3FC" stroke="#243047" stroke-width="1.6" />
        <line x1="25" y1="-9" x2="25" y2="9" stroke="#FFB830" stroke-width="3.2" stroke-linecap="round" />
      `;
    } else if (type === 'bee') {
      g.innerHTML = `
        <ellipse cx="-2" cy="-14" rx="8" ry="11" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.8" opacity="0.92" />
        <ellipse cx="6" cy="-12" rx="6.5" ry="9" fill="#FFFFFF" stroke="#38BDF8" stroke-width="1.6" opacity="0.92" />
        <ellipse cx="0" cy="0" rx="18" ry="13" fill="#FFD43B" stroke="#243047" stroke-width="2.2" />
        <path d="M -7 -12 L -7 12 M 2 -13 L 2 13" stroke="#243047" stroke-width="4.2" />
        <circle cx="11" cy="-3" r="2.3" fill="#243047" />
        <path d="M 10 3 Q 13 6 16 3" fill="none" stroke="#243047" stroke-width="1.8" stroke-linecap="round" />
        <path d="M 15 -8 Q 21 -15 24 -12" fill="none" stroke="#243047" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="24" cy="-12" r="2" fill="#243047" />
      `;
    } else {
      g.innerHTML = `
        <rect x="-15" y="-14" width="10" height="5" rx="2.5" fill="#243047" />
        <rect x="6" y="-14" width="10" height="5" rx="2.5" fill="#243047" />
        <rect x="-15" y="9" width="10" height="5" rx="2.5" fill="#243047" />
        <rect x="6" y="9" width="10" height="5" rx="2.5" fill="#243047" />
        <rect x="-21" y="-11" width="43" height="22" rx="10" fill="#FF595E" stroke="#243047" stroke-width="2.2" />
        <rect x="-8" y="-8" width="18" height="16" rx="6" fill="#BAE6FD" stroke="#243047" stroke-width="1.8" />
        <rect x="17" y="-8" width="4" height="5" rx="2" fill="#FFF3B0" />
        <rect x="17" y="3" width="4" height="5" rx="2" fill="#FFF3B0" />
      `;
    }

    els.mascotLayer.appendChild(g);
  }

  function positionMascot(x, y, angle, scale = 1) {
    els.mascotLayer.setAttribute(
      'transform',
      `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`
    );
  }

  // ==================== 界面渲染 ====================
  function getCurrentItem() {
    return window.ALPHABET_DATA[state.letterIndex];
  }

  function getCurrentLetterSpec() {
    const item = getCurrentItem();
    return state.letterCase === 'upper' ? item.upper : item.lower;
  }

  function setStatus(tone, emoji, message) {
    els.statusBanner.dataset.tone = tone;
    els.statusEmoji.textContent = emoji;
    els.statusMessage.textContent = message;
  }

  function openDrawer() {
    state.drawerOpen = true;
    els.drawerBackdrop.classList.add('open');
    els.drawerBackdrop.setAttribute('aria-hidden', 'false');
    renderAlphabetGrid();
  }

  function closeDrawer() {
    state.drawerOpen = false;
    els.drawerBackdrop.classList.remove('open');
    els.drawerBackdrop.setAttribute('aria-hidden', 'true');
  }

  function renderAlphabetGrid() {
    els.alphabetGrid.innerHTML = '';
    const items = window.ALPHABET_DATA.filter((item) =>
      state.filter === 'all' ? true : Boolean(item.lower.tricky)
    );

    items.forEach((item) => {
      const idx = window.ALPHABET_DATA.findIndex((x) => x.id === item.id);
      const upperDone = Boolean(state.completedStars[getStarKey(item, 'upper')]);
      const lowerDone = Boolean(state.completedStars[getStarKey(item, 'lower')]);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alpha-tile';
      if (idx === state.letterIndex) btn.classList.add('active');
      if (item.lower.tricky) btn.classList.add('tricky');
      btn.setAttribute('aria-label', `字母 ${item.upper.char} 和 ${item.lower.char}`);

      btn.innerHTML = `
        <span class="alpha-pair">${item.upper.char}${item.lower.char}</span>
        <span class="alpha-dots">
          <span class="alpha-dot ${upperDone ? 'done' : ''}"></span>
          <span class="alpha-dot ${lowerDone ? 'done' : ''}"></span>
        </span>
      `;

      btn.addEventListener('click', () => {
        state.letterIndex = idx;
        if (state.filter === 'tricky') {
          state.letterCase = 'lower';
        }
        closeDrawer();
        loadCurrentLetter();
      });

      els.alphabetGrid.appendChild(btn);
    });
  }

  function updateHeaderAndMeta() {
    const item = getCurrentItem();
    const spec = getCurrentLetterSpec();

    els.upperTabChar.textContent = item.upper.char;
    els.lowerTabChar.textContent = item.lower.char;

    const uCount = item.upper.strokes.length;
    const lCount = item.lower.strokes.length;
    els.upperTabStrokes.textContent = `${uCount}笔`;
    els.lowerTabStrokes.textContent = `${lCount}笔`;

    els.upperTabBtn.classList.toggle('active', state.letterCase === 'upper');
    els.lowerTabBtn.classList.toggle('active', state.letterCase === 'lower');
    els.upperTabBtn.setAttribute('aria-selected', String(state.letterCase === 'upper'));
    els.lowerTabBtn.setAttribute('aria-selected', String(state.letterCase === 'lower'));

    els.upperTabStar.classList.toggle('earned', Boolean(state.completedStars[getStarKey(item, 'upper')]));
    els.lowerTabStar.classList.toggle('earned', Boolean(state.completedStars[getStarKey(item, 'lower')]));

    els.wordEmoji.textContent = item.emoji;
    els.wordEn.textContent = item.word;
    els.gridDescBadge.textContent = spec.gridDesc;
    els.strokeTipText.textContent = `💡 ${spec.tip}`;

    const totalEarned = Object.keys(state.completedStars).length;
    els.starCountText.textContent = `⭐ ${totalEarned}/52`;

    renderStrokeSteps();
    if (state.drawerOpen) renderAlphabetGrid();
  }

  function renderStrokeSteps() {
    const total = state.sampledStrokes.length;
    els.strokeSteps.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pill = document.createElement('span');
      pill.className = 'step-pill';
      if (i < state.activeStrokeIdx) {
        pill.classList.add('done');
        pill.textContent = `✓ 第 ${i + 1} 笔`;
      } else if (i === state.activeStrokeIdx) {
        pill.classList.add('current');
        pill.textContent = total === 1 ? '★ 一笔写完（不要断）' : `▶ 第 ${i + 1} 笔`;
      } else {
        pill.textContent = `第 ${i + 1} 笔`;
      }
      els.strokeSteps.appendChild(pill);
    }
  }

  function renderBoardLayers() {
    els.ghostLayer.innerHTML = '';
    els.completedLayer.innerHTML = '';
    els.activeTrackLayer.innerHTML = '';
    els.drawnTrailLayer.innerHTML = '';
    els.startMarkerLayer.innerHTML = '';
    els.endMarkerLayer.innerHTML = '';
    hideTouchHalo();
    els.tetherLine.setAttribute('visibility', 'hidden');

    state.sampledStrokes.forEach((stroke) => {
      els.ghostLayer.appendChild(createSvgEl('path', { d: stroke.d, class: 'stroke-ghost' }));
      els.ghostLayer.appendChild(createSvgEl('path', { d: stroke.d, class: 'stroke-ghost-inner' }));
    });

    for (let i = 0; i < state.activeStrokeIdx; i++) {
      const s = state.sampledStrokes[i];
      els.completedLayer.appendChild(createSvgEl('path', { d: s.d, class: 'stroke-completed' }));
      els.completedLayer.appendChild(createSvgEl('path', { d: s.d, class: 'stroke-completed-shine' }));
    }

    if (state.activeStrokeIdx >= state.sampledStrokes.length) {
      return;
    }

    const active = state.sampledStrokes[state.activeStrokeIdx];

    if (state.mode === 'guided') {
      els.activeTrackLayer.appendChild(createSvgEl('path', { d: active.d, class: 'stroke-active-channel' }));
      els.activeTrackLayer.appendChild(createSvgEl('path', { d: active.d, class: 'stroke-active-rail' }));
      if (!active.isDot) {
        els.activeTrackLayer.appendChild(createSvgEl('path', { d: active.d, class: 'stroke-active-dash' }));
        renderDirectionalChevrons(active);
      }
    }

    els.drawnTrailLayer.appendChild(createSvgEl('path', { id: 'drawnMainPath', d: '', class: 'stroke-drawn' }));
    els.drawnTrailLayer.appendChild(createSvgEl('path', { id: 'drawnShinePath', d: '', class: 'stroke-drawn-shine' }));

    const endPt = active.points[active.points.length - 1];
    if (!active.isDot) {
      const endG = createSvgEl('g', { transform: `translate(${endPt.x.toFixed(1)}, ${endPt.y.toFixed(1)})` });
      endG.appendChild(createSvgEl('circle', { r: '15', class: 'end-ring' }));
      endG.appendChild(createSvgEl('text', {
        x: '0',
        y: '1',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-size': '15',
      })).textContent = '⭐';
      els.endMarkerLayer.appendChild(endG);
    }

    // 起飞点脉动光环 + 防遮挡外置数字徽章
    const startPt = active.points[0];
    const startG = createSvgEl('g', {
      id: 'startMarkerGroup',
      transform: `translate(${startPt.x.toFixed(1)}, ${startPt.y.toFixed(1)})`,
    });
    startG.appendChild(createSvgEl('circle', { r: '27', class: 'start-pulse' }));
    startG.appendChild(createSvgEl('circle', { r: '15', class: 'start-core', opacity: '0.28' }));
    const badgeOffsetX = startPt.x > 330 ? -28 : 27;
    const badgeOffsetY = startPt.y < 75 ? 24 : -24;
    const badgeG = createSvgEl('g', {
      transform: `translate(${badgeOffsetX}, ${badgeOffsetY})`,
    });
    badgeG.appendChild(createSvgEl('circle', { r: '13.5', class: 'start-core' }));
    const badgeNum = createSvgEl('text', { x: '0', y: '0.5', class: 'start-badge-text' });
    badgeNum.textContent = String(state.activeStrokeIdx + 1);
    badgeG.appendChild(badgeNum);
    startG.appendChild(badgeG);
    els.startMarkerLayer.appendChild(startG);

    renderMascotGraphic(state.mascot);
    positionMascot(startPt.x, startPt.y, startPt.angle, 1.08);
  }

  function renderDirectionalChevrons(stroke) {
    const spacing = 58;
    const count = Math.floor(stroke.totalLen / spacing);
    for (let k = 1; k <= count; k++) {
      const targetLen = k * spacing;
      if (targetLen > stroke.totalLen - 26) break;
      const pt = stroke.points.find((p) => p.len >= targetLen);
      if (!pt) continue;
      const chevron = createSvgEl('path', {
        d: 'M -6 -6 L 2 0 L -6 6',
        class: 'arrow-chevron',
        transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${pt.angle.toFixed(1)})`,
      });
      els.activeTrackLayer.appendChild(chevron);
    }
  }

  function updateDrawnTrail(upToIdx) {
    const active = state.sampledStrokes[state.activeStrokeIdx];
    if (!active) return;
    const d = upToIdx > 0 ? buildPolylineD(active.points, upToIdx) : '';
    const mainPath = document.getElementById('drawnMainPath');
    const shinePath = document.getElementById('drawnShinePath');
    if (mainPath) mainPath.setAttribute('d', d);
    if (shinePath) shinePath.setAttribute('d', d);
  }

  // ==================== 加载与重置 ====================
  function cancelAnimations() {
    if (state.demoRafId) {
      cancelAnimationFrame(state.demoRafId);
      state.demoRafId = null;
    }
    if (state.resetAnimRafId) {
      cancelAnimationFrame(state.resetAnimRafId);
      state.resetAnimRafId = null;
    }
    state.isDemoRunning = false;
  }

  function loadCurrentLetter(options = {}) {
    cancelAnimations();
    stopVoice();
    const spec = getCurrentLetterSpec();
    state.sampledStrokes = spec.strokes.map(sampleStroke);
    state.activeStrokeIdx = 0;
    state.progressIdx = 0;
    state.isDrawing = false;
    state.activePointerId = null;
    state.lastChimeStep = -1;

    els.celebrateOverlay.classList.remove('visible');
    els.celebrateOverlay.setAttribute('aria-hidden', 'true');
    els.boardWrap.classList.remove('oops-flash', 'is-drawing');

    updateHeaderAndMeta();
    renderBoardLayers();

    const mascotName = MASCOT_META[state.mascot].name;
    if (state.sampledStrokes.length === 1) {
      setStatus('ready', MASCOT_META[state.mascot].icon, `按住发光的「1」起飞！一笔写完 ${spec.char}，不要松手哦～`);
    } else {
      setStatus('ready', MASCOT_META[state.mascot].icon, `按住起飞点「1」，带着${mascotName}写第 1 笔吧！`);
    }

    if (options.speak) {
      const item = getCurrentItem();
      playVoiceClip(`guide_${item.id}_${state.letterCase}`);
    }
  }

  // ==================== 高精度触控追踪（支持多点防误触 + 120Hz Coalesced） ====================
  function processMoveSample(clientX, clientY, pointerType) {
    const active = state.sampledStrokes[state.activeStrokeIdx];
    if (!active) return false;

    const pt = getSvgCoords(clientX, clientY);
    const pts = active.points;
    const lastIdx = pts.length - 1;
    const tolerance = getTrackTolerance(pointerType);

    let advanced = false;
    for (let iter = 0; iter < 3; iter++) {
      const searchEnd = Math.min(lastIdx, state.progressIdx + MAX_STEP_WINDOW);
      let bestIdx = state.progressIdx;
      let bestDist = Math.hypot(pt.x - pts[state.progressIdx].x, pt.y - pts[state.progressIdx].y);

      for (let i = state.progressIdx + 1; i <= searchEnd; i++) {
        const d = Math.hypot(pt.x - pts[i].x, pt.y - pts[i].y);
        if (d <= bestDist + 0.8) {
          bestDist = d;
          bestIdx = i;
        }
      }

      if (bestIdx > state.progressIdx && bestDist <= tolerance) {
        state.progressIdx = bestIdx;
        advanced = true;
      } else {
        break;
      }
    }

    const cur = pts[state.progressIdx];
    const distFromCur = Math.hypot(pt.x - cur.x, pt.y - cur.y);

    if (advanced) {
      els.tetherLine.setAttribute('visibility', 'hidden');
      updateDrawnTrail(state.progressIdx);
      const scale = pointerType === 'touch' ? 1.2 : 1.14;
      positionMascot(cur.x, cur.y, cur.angle, scale);
      showTouchHalo(cur.x, cur.y);

      if (Math.random() < 0.55) {
        spawnTrailParticle(cur.x, cur.y);
      }

      const ratio = state.progressIdx / lastIdx;
      const chimeBucket = Math.floor(ratio * 8);
      if (chimeBucket > state.lastChimeStep) {
        state.lastChimeStep = chimeBucket;
        playProgressTick(ratio);
      }

      if (state.progressIdx >= lastIdx - END_SNAP_POINTS) {
        state.progressIdx = lastIdx;
        updateDrawnTrail(lastIdx);
        const endPt = pts[lastIdx];
        positionMascot(endPt.x, endPt.y, endPt.angle, 1.18);
        spawnBurst(endPt.x, endPt.y, 22);
        completeCurrentStroke();
        return true; // 本笔已完成
      }
    } else if (distFromCur > tolerance + 6) {
      els.tetherLine.setAttribute('x1', cur.x.toFixed(1));
      els.tetherLine.setAttribute('y1', cur.y.toFixed(1));
      els.tetherLine.setAttribute('x2', pt.x.toFixed(1));
      els.tetherLine.setAttribute('y2', pt.y.toFixed(1));
      els.tetherLine.setAttribute('visibility', 'visible');
      setStatus('drawing', '🧭', `别松手！把${MASCOT_META[state.mascot].name}带回虚线航道往前飞～`);
    } else {
      els.tetherLine.setAttribute('visibility', 'hidden');
    }

    return false;
  }

  function onPointerDown(e) {
    if (state.drawerOpen) return;
    if (state.activeStrokeIdx >= state.sampledStrokes.length) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    // 防多指/手掌误触：正在写字时忽略其他手指
    if (state.isDrawing && state.activePointerId !== null && e.pointerId !== state.activePointerId) {
      return;
    }

    ensureAudio();

    if (state.isDemoRunning || state.resetAnimRafId) {
      cancelAnimations();
      state.progressIdx = 0;
      renderBoardLayers();
    }

    const active = state.sampledStrokes[state.activeStrokeIdx];
    const pt = getSvgCoords(e.clientX, e.clientY);
    const startPt = active.points[0];
    const dist = Math.hypot(pt.x - startPt.x, pt.y - startPt.y);

    if (dist > getStartRadius(e.pointerType)) {
      playTone(320, 0.1, 'sine', 0.1);
      haptic(18);
      setStatus('oops', '👉', `要从发光的起飞点「${state.activeStrokeIdx + 1}」开始落笔哦！`);
      const now = Date.now();
      if (now - lastVoiceWarnAt > 2400) {
        lastVoiceWarnAt = now;
        playVoiceClip('oops_start');
      }
      pulseStartAttention();
      return;
    }

    if (active.isDot) {
      playStartPop();
      haptic(18);
      updateDrawnTrail(active.points.length - 1);
      spawnBurst(startPt.x, startPt.y, 18);
      completeCurrentStroke();
      return;
    }

    e.preventDefault();
    try {
      els.svg.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    state.isDrawing = true;
    state.activePointerId = e.pointerId;
    state.activePointerType = e.pointerType || 'touch';
    state.progressIdx = 0;
    state.lastChimeStep = -1;
    els.boardWrap.classList.remove('oops-flash');
    els.boardWrap.classList.add('is-drawing');

    playStartPop();
    haptic(12);
    showTouchHalo(startPt.x, startPt.y);
    positionMascot(startPt.x, startPt.y, startPt.angle, state.activePointerType === 'touch' ? 1.2 : 1.14);

    const startMarker = document.getElementById('startMarkerGroup');
    if (startMarker) startMarker.setAttribute('opacity', '0.32');

    const total = state.sampledStrokes.length;
    if (total === 1) {
      setStatus('drawing', '🔥', '起飞啦！按住别松手，顺着箭头一笔飞到终点！');
    } else {
      setStatus('drawing', '🔥', `正在飞第 ${state.activeStrokeIdx + 1} / ${total} 笔，不要松手哦！`);
    }
  }

  function onPointerMove(e) {
    if (!state.isDrawing || e.pointerId !== state.activePointerId) return;
    e.preventDefault();

    const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
    if (samples && samples.length > 0) {
      for (let i = 0; i < samples.length; i++) {
        const completed = processMoveSample(samples[i].clientX, samples[i].clientY, state.activePointerType);
        if (completed) break;
      }
    } else {
      processMoveSample(e.clientX, e.clientY, state.activePointerType);
    }
  }

  function onPointerUpOrCancel(e) {
    if (!state.isDrawing || e.pointerId !== state.activePointerId) return;
    state.isDrawing = false;
    state.activePointerId = null;
    els.boardWrap.classList.remove('is-drawing');
    els.tetherLine.setAttribute('visibility', 'hidden');
    hideTouchHalo();

    const active = state.sampledStrokes[state.activeStrokeIdx];
    if (!active) return;

    const lastIdx = active.points.length - 1;
    if (state.progressIdx < lastIdx - END_SNAP_POINTS) {
      // 如果只是在起点轻点了一下还没开始滑，温和提示“按住滑动”而不是报错断笔
      if (state.progressIdx <= 2) {
        const startPt = active.points[0];
        updateDrawnTrail(0);
        positionMascot(startPt.x, startPt.y, startPt.angle, 1.08);
        const startMarker = document.getElementById('startMarkerGroup');
        if (startMarker) startMarker.setAttribute('opacity', '1');
        setStatus('ready', '👆', '按住起飞点别松手，顺着箭头方向滑过去哦～');
        const now = Date.now();
        if (now - lastVoiceWarnAt > 2600) {
          lastVoiceWarnAt = now;
          playVoiceClip('oops_tap');
        }
        return;
      }
      handleBrokenStroke(active);
    }
  }

  function handleBrokenStroke(active) {
    const startIdx = state.progressIdx;
    const mascotName = MASCOT_META[state.mascot].name;
    const isSingleStroke = state.sampledStrokes.length === 1;

    playOopsBoing();
    haptic([28, 30, 28]);
    els.boardWrap.classList.add('oops-flash');
    setTimeout(() => els.boardWrap.classList.remove('oops-flash'), 550);

    const msg = isSingleStroke
      ? `哎呀断掉啦！这一笔不能松手哦，${mascotName}飞回起点再来一次～`
      : `哎呀第 ${state.activeStrokeIdx + 1} 笔断掉啦！不能中途松手，回起点再来一次～`;
    setStatus('oops', '💨', msg);

    if (startIdx > 6) {
      playVoiceClip('oops_broken');
    }

    const duration = Math.min(480, Math.max(220, startIdx * 4));
    const startTime = performance.now();

    function animateReturn(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const idx = Math.round(startIdx * (1 - eased));
      const p = active.points[idx];
      updateDrawnTrail(idx);
      positionMascot(p.x, p.y, p.angle, 1.02);

      if (t < 1) {
        state.resetAnimRafId = requestAnimationFrame(animateReturn);
      } else {
        state.resetAnimRafId = null;
        state.progressIdx = 0;
        const startMarker = document.getElementById('startMarkerGroup');
        if (startMarker) startMarker.setAttribute('opacity', '1');
        positionMascot(active.points[0].x, active.points[0].y, active.points[0].angle, 1.08);
      }
    }

    state.resetAnimRafId = requestAnimationFrame(animateReturn);
  }

  function pulseStartAttention() {
    const active = state.sampledStrokes[state.activeStrokeIdx];
    if (!active) return;
    const s = active.points[0];
    positionMascot(s.x, s.y, s.angle, 1.32);
    setTimeout(() => {
      if (!state.isDrawing && !state.isDemoRunning) {
        positionMascot(s.x, s.y, s.angle, 1.08);
      }
    }, 240);
  }

  function completeCurrentStroke() {
    state.isDrawing = false;
    state.activePointerId = null;
    els.boardWrap.classList.remove('is-drawing');
    els.tetherLine.setAttribute('visibility', 'hidden');
    hideTouchHalo();

    const prevEnd = state.sampledStrokes[state.activeStrokeIdx].points.at(-1);
    state.activeStrokeIdx += 1;
    state.progressIdx = 0;

    if (state.activeStrokeIdx < state.sampledStrokes.length) {
      playStrokeDone();
      haptic([18, 35, 22]);
      renderStrokeSteps();
      renderBoardLayers();
      const nextStart = state.sampledStrokes[state.activeStrokeIdx].points[0];
      animateMascotHop(prevEnd, nextStart);
      setStatus(
        'ready',
        '👏',
        `第 ${state.activeStrokeIdx} 笔完成！现在按住发光的「${state.activeStrokeIdx + 1}」继续飞～`
      );
      return;
    }

    finishLetter();
  }

  function animateMascotHop(fromPt, toPt) {
    const duration = 340;
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const x = fromPt.x + (toPt.x - fromPt.x) * ease;
      const y = fromPt.y + (toPt.y - fromPt.y) * ease - Math.sin(t * Math.PI) * 28;
      const scale = 1.08 + Math.sin(t * Math.PI) * 0.24;
      positionMascot(x, y, toPt.angle, scale);
      if (t < 1 && !state.isDrawing) {
        requestAnimationFrame(step);
      } else if (!state.isDrawing) {
        positionMascot(toPt.x, toPt.y, toPt.angle, 1.08);
      }
    }
    requestAnimationFrame(step);
  }

  function finishLetter() {
    const item = getCurrentItem();
    const spec = getCurrentLetterSpec();

    state.completedStars[getStarKey(item, state.letterCase)] = true;
    saveStars();

    renderBoardLayers();
    updateHeaderAndMeta();
    playFanfare();
    haptic([20, 40, 20, 40, 45]);
    spawnConfettiCelebration();

    const caseLabel = state.letterCase === 'upper' ? '大写' : '小写';
    const oneStrokePraise =
      spec.strokes.length === 1
        ? `你一口气写好了${caseLabel} ${spec.char}，笔顺完全正确！`
        : `你按正确笔顺写好了${caseLabel} ${spec.char}！`;

    setStatus('success', '🎉', `太棒啦！${oneStrokePraise}`);
    els.celebrateTitle.textContent = `太棒啦！${spec.char} 过关！`;
    els.celebrateDesc.textContent = oneStrokePraise;

    setTimeout(() => {
      if (state.activeStrokeIdx >= state.sampledStrokes.length) {
        els.celebrateOverlay.classList.add('visible');
        els.celebrateOverlay.setAttribute('aria-hidden', 'false');
      }
    }, 420);

    playPraiseAndWord(item);
  }

  // ==================== 🎬 看示范 ====================
  function runDemoFlight() {
    ensureAudio();
    cancelAnimations();

    state.activeStrokeIdx = 0;
    state.progressIdx = 0;
    state.isDrawing = false;
    state.isDemoRunning = true;
    els.celebrateOverlay.classList.remove('visible');
    els.celebrateOverlay.setAttribute('aria-hidden', 'true');

    const item = getCurrentItem();
    const spec = getCurrentLetterSpec();
    const mascotName = MASCOT_META[state.mascot].name;
    setStatus('demo', '🎬', `看仔细哦！${mascotName}正在示范 ${spec.char} 的正确笔顺……`);
    playVoiceClip(`guide_${item.id}_${state.letterCase}`);

    let demoStroke = 0;
    const SPEED_PX_PER_SEC = 185;

    function playStrokeDemo() {
      if (!state.isDemoRunning) return;
      state.activeStrokeIdx = demoStroke;
      renderStrokeSteps();
      renderBoardLayers();

      const stroke = state.sampledStrokes[demoStroke];
      if (stroke.isDot) {
        const pt = stroke.points[0];
        updateDrawnTrail(stroke.points.length - 1);
        positionMascot(pt.x, pt.y, 0, 1.24);
        spawnBurst(pt.x, pt.y, 14);
        playStrokeDone();
        setTimeout(() => advanceDemoStroke(), 460);
        return;
      }

      const duration = Math.max(700, (stroke.totalLen / SPEED_PX_PER_SEC) * 1000);
      const startTime = performance.now();
      const lastIdx = stroke.points.length - 1;

      function frame(now) {
        if (!state.isDemoRunning) return;
        const t = Math.min(1, (now - startTime) / duration);
        const idx = Math.round(t * lastIdx);
        const pt = stroke.points[idx];
        updateDrawnTrail(idx);
        positionMascot(pt.x, pt.y, pt.angle, 1.15);
        if (Math.random() < 0.45) spawnTrailParticle(pt.x, pt.y);

        if (t < 1) {
          state.demoRafId = requestAnimationFrame(frame);
        } else {
          playStrokeDone();
          spawnBurst(pt.x, pt.y, 14);
          setTimeout(() => advanceDemoStroke(), 420);
        }
      }

      state.demoRafId = requestAnimationFrame(frame);
    }

    function advanceDemoStroke() {
      if (!state.isDemoRunning) return;
      demoStroke += 1;
      if (demoStroke < state.sampledStrokes.length) {
        playStrokeDemo();
      } else {
        state.activeStrokeIdx = state.sampledStrokes.length;
        renderBoardLayers();
        setStatus('demo', '✨', '示范完成！现在轮到你按住起点「1」试一试啦～');
        setTimeout(() => {
          if (!state.isDemoRunning) return;
          state.isDemoRunning = false;
          loadCurrentLetter();
        }, 900);
      }
    }

    playStrokeDemo();
  }

  // ==================== 全屏 API 控制 ====================
  function supportsFullscreen() {
    const el = document.documentElement;
    return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function syncFullscreenButton() {
    if (!supportsFullscreen()) {
      els.fullscreenBtn.style.display = 'none';
      return;
    }
    const active = isFullscreenActive();
    els.fullscreenBtn.classList.toggle('active', active);
    els.fullscreenIcon.textContent = active ? '⤫' : '⛶';
    els.fullscreenBtn.title = active ? '退出全屏' : '进入全屏';
  }

  function toggleFullscreen() {
    const el = document.documentElement;
    if (!isFullscreenActive()) {
      const fn = el.requestFullscreen || el.webkitRequestFullscreen;
      if (fn) {
        Promise.resolve(fn.call(el)).catch(() => {});
      }
    } else {
      const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFn) {
        Promise.resolve(exitFn.call(document)).catch(() => {});
      }
    }
  }

  // ==================== 导航与事件绑定 ====================
  function goNext() {
    if (state.filter === 'tricky') {
      const trickyIndices = window.ALPHABET_DATA
        .map((item, idx) => (item.lower.tricky ? idx : -1))
        .filter((idx) => idx >= 0);
      const pos = trickyIndices.indexOf(state.letterIndex);
      state.letterIndex = trickyIndices[(pos + 1) % trickyIndices.length];
      state.letterCase = 'lower';
      loadCurrentLetter();
      return;
    }

    if (state.letterCase === 'upper') {
      state.letterCase = 'lower';
    } else {
      state.letterIndex = (state.letterIndex + 1) % window.ALPHABET_DATA.length;
      state.letterCase = 'upper';
    }
    loadCurrentLetter();
  }

  function goPrev() {
    if (state.filter === 'tricky') {
      const trickyIndices = window.ALPHABET_DATA
        .map((item, idx) => (item.lower.tricky ? idx : -1))
        .filter((idx) => idx >= 0);
      const pos = trickyIndices.indexOf(state.letterIndex);
      state.letterIndex = trickyIndices[(pos - 1 + trickyIndices.length) % trickyIndices.length];
      state.letterCase = 'lower';
      loadCurrentLetter();
      return;
    }

    if (state.letterCase === 'lower') {
      state.letterCase = 'upper';
    } else {
      state.letterIndex = (state.letterIndex - 1 + window.ALPHABET_DATA.length) % window.ALPHABET_DATA.length;
      state.letterCase = 'lower';
    }
    loadCurrentLetter();
  }

  function setMascot(type) {
    state.mascot = type;
    els.mascotBtns.forEach((b) => b.classList.toggle('active', b.dataset.mascot === type));
    renderMascotGraphic(state.mascot);
    const active = state.sampledStrokes[state.activeStrokeIdx];
    if (active) {
      const p = active.points[state.progressIdx] || active.points[0];
      positionMascot(p.x, p.y, p.angle, 1.08);
    }
    if (els.statusBanner.dataset.tone === 'ready') {
      els.statusEmoji.textContent = MASCOT_META[state.mascot].icon;
    }
    playStartPop();
  }

  function bindEvents() {
    // 禁止画板区域触发浏览器默认的滚动/下拉刷新/双指缩放
    els.boardWrap.addEventListener('touchstart', (e) => {
      if (!e.target.closest('button')) e.preventDefault();
    }, { passive: false });
    els.boardWrap.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });

    // iOS 首次触摸自动解锁音频上下文
    window.addEventListener('pointerdown', () => ensureAudio(), { once: true });

    // 书写画板指针事件
    els.svg.addEventListener('pointerdown', onPointerDown);
    els.svg.addEventListener('pointermove', onPointerMove);
    els.svg.addEventListener('pointerup', onPointerUpOrCancel);
    els.svg.addEventListener('pointercancel', onPointerUpOrCancel);

    // 字母站抽屉开关
    els.openDrawerBtn.addEventListener('click', openDrawer);
    els.closeDrawerBtn.addEventListener('click', closeDrawer);
    els.drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === els.drawerBackdrop) closeDrawer();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.drawerOpen) closeDrawer();
    });

    // 大小写切换
    els.upperTabBtn.addEventListener('click', () => {
      state.letterCase = 'upper';
      loadCurrentLetter();
    });
    els.lowerTabBtn.addEventListener('click', () => {
      state.letterCase = 'lower';
      loadCurrentLetter();
    });

    // 听读音
    els.speakWordBtn.addEventListener('click', () => {
      ensureAudio();
      speakLetterAndWord(getCurrentItem());
    });

    // 切换小领航员（同步顶部栏和抽屉内按钮）
    els.mascotBtns.forEach((btn) => {
      btn.addEventListener('click', () => setMascot(btn.dataset.mascot));
    });

    // 领航模式 / 挑战模式
    els.modeToggleBtn.addEventListener('click', () => {
      state.mode = state.mode === 'guided' ? 'challenge' : 'guided';
      const isChallenge = state.mode === 'challenge';
      els.modeToggleBtn.classList.toggle('challenge', isChallenge);
      els.modeToggleIcon.textContent = isChallenge ? '✨' : '🌟';
      els.modeToggleLabel.textContent = isChallenge ? '挑战' : '领航';
      renderBoardLayers();
      if (state.progressIdx > 0) updateDrawnTrail(state.progressIdx);
    });

    // 音效开关
    els.soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      els.soundToggleBtn.classList.toggle('active', state.soundEnabled);
      els.soundToggleIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
      if (!state.soundEnabled) {
        stopVoice();
      }
    });

    // 全屏开关
    els.fullscreenBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', syncFullscreenButton);
    document.addEventListener('webkitfullscreenchange', syncFullscreenButton);

    // 底部大触控按钮
    els.demoBtn.addEventListener('click', runDemoFlight);
    els.resetBtn.addEventListener('click', () => loadCurrentLetter());
    els.prevLetterBtn.addEventListener('click', goPrev);
    els.nextLetterBtn.addEventListener('click', goNext);

    // 过关浮层按钮
    els.celebrateRetryBtn.addEventListener('click', () => loadCurrentLetter());
    els.celebrateNextBtn.addEventListener('click', goNext);

    // 字母筛选
    els.filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.filter = tab.dataset.filter;
        els.filterTabs.forEach((t) => t.classList.toggle('active', t === tab));
        if (state.filter === 'tricky' && !getCurrentItem().lower.tricky) {
          state.letterIndex = 0;
          state.letterCase = 'lower';
          loadCurrentLetter();
        }
        renderAlphabetGrid();
      });
    });

    // 动态适配全屏/旋转屏幕后的粒子画布尺寸
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => resizeFxCanvas());
      ro.observe(els.boardWrap);
    }
    window.addEventListener('resize', resizeFxCanvas);
    window.addEventListener('orientationchange', () => setTimeout(resizeFxCanvas, 150));
  }

  // ==================== 启动 ====================
  bindEvents();
  syncFullscreenButton();
  resizeFxCanvas();
  loadCurrentLetter();
})();
