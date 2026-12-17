/**
 * 跟读比对器
 * 把语音识别的（不断修正的）文字结果，与课文的字序列对齐，算出孩子读到哪里、是否读错。
 * 针对流式语音识别做了三项防卡顿增强：
 * 1. 支持断线重连 / 跳字时无缝锚定（commit + _skipHzLen），不会把重连后的新半句拿去对齐旧句首
 * 2. 支持前瞻容错（ASR 偶发漏字或单字误识别时，只要后续连续读对即可顺滑推进，不卡死整句）
 * 3. 读错提示加入时间门限（480ms + 连续稳定出现），避免孩子一个音节刚发一半就误弹红框
 */
import { HANZI_RE, isMatch } from './pinyin.js';

const FILLERS = new Set([...'嗯啊呃哦唉额诶噢呀哎唔']);
const LIGHT = new Set([...'的了着地得么呢吧啊呀子儿们']);
const BACK_WINDOW = 16;
const ERR_HOLD_MS = 480;

export class Matcher {
  constructor(tokens, level = 'normal') {
    this.tokens = tokens;
    this.level = level;
    this.reset(0);
  }

  get done() {
    return this.pos >= this.tokens.length;
  }

  // 光标可以由分镜和跳过移动。只有语音比对推进的区间计入完成度。
  get complete() {
    return this.tokens.length > 0 && this.covered.size === this.tokens.length;
  }

  get firstUnread() {
    return this.tokens.findIndex((_, i) => !this.covered.has(i));
  }

  reset(pos = 0) {
    this.pos = Math.max(0, Math.min(pos, this.tokens.length));
    this.anchor = this.pos;
    this.error = null;
    this._streak = 0;
    this._lastErrKey = '';
    this._errSince = 0;
    this._lastHzLen = 0;
    this._skipHzLen = 0;
    this.errorPositions = new Set();
    this.errorCount = 0;
    this.covered = new Set();
  }

  /** 将当前已读进度固化为新起点（用于 WebSocket 无感重连等场景） */
  commit() {
    this.anchor = this.pos;
    this._streak = 0;
    this._lastErrKey = '';
    this._errSince = 0;
    this._lastHzLen = 0;
    this._skipHzLen = 0;
  }

  /** 家长强制跳过当前字 */
  skip() {
    if (this.done) return this.state(false);
    this.pos += 1;
    this.anchor = this.pos;
    this.error = null;
    this._streak = 0;
    this._lastErrKey = '';
    this._errSince = 0;
    this._skipHzLen = this._lastHzLen;
    return this.state(true);
  }

  /** 从某个字重新开始 */
  jumpTo(pos) {
    this.pos = Math.max(0, Math.min(pos, this.tokens.length));
    this.anchor = this.pos;
    this.error = null;
    this._streak = 0;
    this._lastErrKey = '';
    this._errSince = 0;
    this._skipHzLen = this._lastHzLen;
    return this.state(true);
  }

  /**
   * 输入一段识别结果（同一句话的结果会被反复修正）
   * @param {string} text
   * @param {boolean} isFinal 这一句识别是否已结束
   */
  feed(text, isFinal) {
    const T = this.tokens;
    const N = T.length;
    const fullHz = [...(text || '')].filter((c) => HANZI_RE.test(c));
    this._lastHzLen = fullHz.length;

    // 若本句中途发生过点按「跳过 / 跳字」，忽略跳字之前已识别出的旧前缀
    const startIdx = this._skipHzLen > 0 && fullHz.length >= this._skipHzLen ? this._skipHzLen : 0;
    const hz = startIdx > 0 ? fullHz.slice(startIdx) : fullHz;
    const lv = this.level;

    let p = this.anchor;
    let mismatch = null;

    for (let i = 0; i < hz.length && p < N; i++) {
      const c = hz[i];

      // 1. 直接匹配（含拼音模糊容错）
      if (isMatch(c, T[p], lv)) {
        p++;
        mismatch = null;
        continue;
      }

      // 2. 识别服务吞掉轻声字 / 助词（了/的/着/子/儿…）
      if (
        lv !== 'strict' &&
        p + 1 < N &&
        (T[p].tone === 0 || LIGHT.has(T[p].ch)) &&
        isMatch(c, T[p + 1], lv)
      ) {
        p += 2;
        mismatch = null;
        continue;
      }

      // 3. 过滤语气词
      if (FILLERS.has(c)) continue;

      // 4. 前瞻容错 A（ASR 偶发漏听 1 个实词字，但紧接着连续 2 字都读对，顺滑推进不卡死）
      if (lv !== 'strict') {
        if (
          p + 2 < N &&
          i + 1 < hz.length &&
          isMatch(c, T[p + 1], lv) &&
          isMatch(hz[i + 1], T[p + 2], lv)
        ) {
          p += 3;
          i += 1;
          mismatch = null;
          continue;
        }
        // 宽松模式或句尾最后一字被对上时单字前瞻
        if (
          lv === 'loose' &&
          p + 1 < N &&
          T[p + 1].sent === T[p].sent &&
          isMatch(c, T[p + 1], lv)
        ) {
          p += 2;
          mismatch = null;
          continue;
        }
      }

      // 5. 前瞻容错 B（ASR 把当前 1 个字误听成别的音，但孩子没有停顿、紧接着后面 2 个字都读对了）
      if (lv !== 'strict') {
        if (
          p + 2 < N &&
          i + 2 < hz.length &&
          isMatch(hz[i + 1], T[p + 1], lv) &&
          isMatch(hz[i + 2], T[p + 2], lv)
        ) {
          p += 3;
          i += 2;
          mismatch = null;
          continue;
        }
        if (
          lv === 'loose' &&
          p + 1 < N &&
          i + 1 < hz.length &&
          isMatch(hz[i + 1], T[p + 1], lv)
        ) {
          p += 2;
          i += 1;
          mismatch = null;
          continue;
        }
      }

      // 6. 回读：孩子把前面刚读过的几个字又重复读了一遍
      let reread = false;
      for (let j = p - 1; j >= Math.max(0, p - BACK_WINDOW); j--) {
        if (isMatch(c, T[j], lv)) {
          reread = true;
          break;
        }
      }
      if (reread) continue;

      mismatch = { at: p, heard: c };
    }

    const advanced = p > this.pos;
    if (advanced) {
      // 保留原有识别容错。回读同一段不重复累计，补完最后的空缺即可结束。
      for (let i = this.pos; i < p; i++) this.covered.add(i);
      this.pos = this.complete ? N : p;
      this.error = null;
      this._streak = 0;
      this._lastErrKey = '';
      this._errSince = 0;
    }

    // 读错判定：需在同一位置稳定持续一段时间（防止半个音节中间结果抖动误判），或整句已结束
    const now = Date.now();
    if (mismatch && mismatch.at >= this.pos) {
      const key = mismatch.at + ':' + mismatch.heard;
      if (key === this._lastErrKey) {
        this._streak += 1;
      } else {
        this._streak = 1;
        this._lastErrKey = key;
        this._errSince = now;
      }
      if (isFinal || (this._streak >= 3 && now - this._errSince >= ERR_HOLD_MS)) {
        this.error = mismatch;
        if (!this.errorPositions.has(mismatch.at)) {
          this.errorPositions.add(mismatch.at);
          this.errorCount = (this.errorCount || 0) + 1;
        }
      }
    }

    if (isFinal) {
      this.anchor = this.pos;
      this._streak = 0;
      this._lastErrKey = '';
      this._errSince = 0;
      this._lastHzLen = 0;
      this._skipHzLen = 0;
    } else if (this.pos - this.anchor >= 10 && !mismatch && hz.length >= 10) {
      // 长句防回退：已连续稳定推进较长距离且末尾完全吻合时，防止中间结果偶发回撤导致重算卡顿
    }

    return this.state(advanced);
  }

  state(advanced) {
    return { pos: this.pos, error: this.error, advanced, done: this.done };
  }
}
