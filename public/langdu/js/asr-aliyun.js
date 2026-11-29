/**
 * 阿里云 · 智能语音交互 · 实时语音识别 & 语音合成（WebSocket）
 * 文档：https://help.aliyun.com/zh/isi/developer-reference/websocket
 *
 * 稳定性与低延迟增强：
 * 1. Token 本地持久化缓存（24h 有效期内跨刷新免请求 Worker，消除跨境冷启动耗时）+ 预热接口
 * 2. 断线无感自动重连：底层连接断开 / 空闲超时自动后台重连，重连期间滚动缓存最近 1.28 秒语音帧，连上后自动补发不漏字
 * 3. 内置心跳静音帧（2.4s 无音频自动保活，防止阿里云 10s IDLE_TIMEOUT 踢下线）与发送缓冲背压保护（防网络抖动积压延迟）
 * 4. 浏览器直连阿里云上海网关流式语音合成（SpeechSynthesizer），绕过海外 Worker 中转音频，大幅提速带读与点读
 */
import { settings } from './store.js';

const CFG = window.APP_CONFIG || {};
const TOKEN_STORAGE_KEY = 'reading.aliyunToken.v1';
const KEEPALIVE_PCM = new ArrayBuffer(1280); // 40ms 静音帧
const MAX_QUEUE_FRAMES = 32; // 重连/握手期间最多缓存最近 ~1.28s 音频
const MAX_BUFFERED_BYTES = 48000; // ~1.5s 音频，超出则丢帧防延迟堆积
const STALL_BUFFERED_BYTES = 160000; // ~5s 严重积压则主动换新连接

let tokenCache = null; // { token, expireTime, appkey, cacheKey }
let tokenInflight = null;

function uid32() {
  if (window.crypto && crypto.getRandomValues) {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return (Date.now().toString(16) + Math.random().toString(16).slice(2) + '0'.repeat(32)).slice(0, 32);
}

function currentCacheKey() {
  const s = settings.get();
  const url = s.tokenUrl || CFG.tokenUrl || '';
  const code = s.accessCode || '';
  return `${url}|${code}`;
}

function loadStoredToken() {
  try {
    const raw = JSON.parse(localStorage.getItem(TOKEN_STORAGE_KEY));
    if (raw && raw.token && raw.appkey && raw.expireTime) return raw;
  } catch (e) {}
  return null;
}

function saveStoredToken(obj) {
  try {
    if (obj) localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(obj));
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch (e) {}
}

export function invalidateToken() {
  tokenCache = null;
  saveStoredToken(null);
}

export async function getToken() {
  const now = Date.now() / 1000;
  const key = currentCacheKey();
  if (!tokenCache) tokenCache = loadStoredToken();
  if (tokenCache && tokenCache.cacheKey === key && tokenCache.expireTime - 300 > now) {
    return tokenCache;
  }
  if (tokenInflight) return tokenInflight;

  tokenInflight = (async () => {
    const url = settings.get().tokenUrl || CFG.tokenUrl;
    if (!url) throw new Error('还没有配置 Token 接口地址');
    const headers = {};
    const code = settings.get().accessCode;
    if (code) headers['X-Access-Code'] = code;

    let res;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeout = ctrl ? setTimeout(() => ctrl.abort(), 8000) : 0;
    try {
      res = await fetch(url, { headers, cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
    } catch (e) {
      throw new Error('连不上 Token 接口，请检查网络');
    } finally {
      if (timeout) clearTimeout(timeout);
    }

    if (res.status === 401) {
      invalidateToken();
      const err = new Error('需要输入访问口令');
      err.needCode = true;
      throw err;
    }
    if (!res.ok) throw new Error('获取 Token 失败（' + res.status + '）');
    const data = await res.json();
    if (!data.token) throw new Error(data.error || 'Token 接口没有返回 token');

    const next = {
      token: data.token,
      expireTime: Number(data.expireTime) || now + 3600,
      appkey: data.appkey || CFG.appkey,
      cacheKey: key,
    };
    if (!next.appkey) throw new Error('缺少 appkey，请在 config.js 或后端配置');
    tokenCache = next;
    saveStoredToken(next);
    return next;
  })().finally(() => {
    tokenInflight = null;
  });

  return tokenInflight;
}

/** 进入朗读页时静默预热 Token（无口令时静默忽略，不打扰用户） */
export function prewarmToken() {
  getToken().catch(() => {});
}

/* ---------------- 浏览器直连阿里云 WebSocket 语音合成（复用长连接，极速低延迟） ---------------- */
let ttsWs = null;
let ttsWsToken = '';
let ttsIdleTimer = 0;
let ttsChain = Promise.resolve();

function closeTtsWs() {
  clearTimeout(ttsIdleTimer);
  ttsIdleTimer = 0;
  if (ttsWs) {
    try {
      ttsWs.onopen = ttsWs.onmessage = ttsWs.onerror = ttsWs.onclose = null;
      ttsWs.close();
    } catch (e) {}
    ttsWs = null;
    ttsWsToken = '';
  }
}

function getOpenTtsWs(gateway, token) {
  if (ttsWs && ttsWs.readyState === 1 && ttsWsToken === token) return Promise.resolve(ttsWs);
  closeTtsWs();
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(gateway + '?token=' + encodeURIComponent(token));
    ws.binaryType = 'arraybuffer';
    const timer = setTimeout(() => {
      try { ws.close(); } catch (e) {}
      reject(new Error('TTS WS timeout'));
    }, 6000);
    ws.onopen = () => {
      clearTimeout(timer);
      ttsWs = ws;
      ttsWsToken = token;
      ws.onclose = ws.onerror = () => {
        if (ttsWs === ws) {
          ttsWs = null;
          ttsWsToken = '';
        }
      };
      resolve(ws);
    };
    ws.onerror = () => {
      clearTimeout(timer);
      reject(new Error('TTS WS error'));
    };
  });
}

/**
 * 直连阿里云上海网关合成 MP3 Blob（串行复用同一个热连接，后续句子零握手耗时）
 */
export function synthesizeSpeech(text) {
  const clean = String(text || '').trim().slice(0, 120);
  if (!clean) return Promise.reject(new Error('empty text'));

  const job = ttsChain.then(
    () => runSingleTts(clean),
    () => runSingleTts(clean)
  );
  // 保持队列不因单次失败中断
  ttsChain = job.then(
    () => {},
    () => {}
  );
  return job;
}

async function runSingleTts(clean, retried = false) {
  const { token, appkey } = await getToken();
  const gateway = CFG.aliyunGateway || 'wss://nls-gateway-cn-shanghai.aliyuncs.com/ws/v1';
  let ws;
  try {
    ws = await getOpenTtsWs(gateway, token);
  } catch (e) {
    if (!retried) return runSingleTts(clean, true);
    throw e;
  }

  clearTimeout(ttsIdleTimer);

  return new Promise((resolve, reject) => {
    const taskId = uid32();
    const chunks = [];
    let settled = false;

    const finish = (err, blob) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (ttsWs === ws && ws.readyState === 1) {
        ws.onmessage = null;
        ttsIdleTimer = setTimeout(closeTtsWs, 30000);
      }
      if (err) reject(err);
      else resolve(blob);
    };

    const timer = setTimeout(() => {
      closeTtsWs();
      finish(new Error('TTS synthesis timeout'));
    }, 8000);

    ws.onmessage = (e) => {
      if (typeof e.data !== 'string') {
        if (e.data && e.data.byteLength) chunks.push(e.data);
        return;
      }
      let msg;
      try {
        msg = JSON.parse(e.data);
      } catch (er) {
        return;
      }
      const h = msg.header || {};
      if (h.task_id && h.task_id !== taskId) return;
      if (h.name === 'SynthesisCompleted') {
        if (!chunks.length) return finish(new Error('empty audio'));
        finish(null, new Blob(chunks, { type: 'audio/mpeg' }));
      } else if (h.name === 'TaskFailed') {
        if ((h.status_text || '').includes('TOKEN') || h.status === 40000001) invalidateToken();
        closeTtsWs();
        finish(new Error(h.status_text || 'TTS TaskFailed'));
      }
    };

    const prevClose = ws.onclose;
    ws.onclose = (ev) => {
      prevClose && prevClose(ev);
      if (!settled) finish(new Error('TTS WS closed'));
    };

    try {
      ws.send(
        JSON.stringify({
          header: {
            message_id: uid32(),
            task_id: taskId,
            namespace: 'SpeechSynthesizer',
            name: 'StartSynthesis',
            appkey,
          },
          payload: {
            text: clean,
            format: 'mp3',
            sample_rate: 16000,
            voice: 'zhixiaoxia',
            speech_rate: -120,
          },
        })
      );
    } catch (e) {
      closeTtsWs();
      finish(e);
    }
  }).catch((err) => {
    if (!retried) return runSingleTts(clean, true);
    throw err;
  });
}

/* ---------------- 实时语音识别（带无感自动重连与静音保活） ---------------- */
export class AliyunASR {
  constructor(h = {}) {
    this.h = h;
    this.ws = null;
    this.ready = false;
    this.queue = [];
    this.taskId = '';
    this.active = false;
    this.sessionSeq = 0;
    this.reconnects = 0;
    this.reconnecting = false;
    this.reconnectTimer = 0;
    this.slowHintTimer = 0;
    this.keepaliveTimer = 0;
    this.healthyTimer = 0;
    this.lastSentAt = 0;
  }

  async start() {
    this.active = true;
    this.ready = false;
    this.queue = [];
    this.reconnects = 0;
    this.reconnecting = false;
    await this._connectOnce();
    this._startKeepalive();
  }

  _startKeepalive() {
    clearInterval(this.keepaliveTimer);
    this.keepaliveTimer = setInterval(() => {
      if (!this.active || !this.ready || !this.ws || this.ws.readyState !== 1) return;
      if (Date.now() - this.lastSentAt >= 2400) {
        try {
          this.ws.send(KEEPALIVE_PCM);
          this.lastSentAt = Date.now();
        } catch (e) {}
      }
    }, 1000);
  }

  _teardownSocket() {
    clearTimeout(this.healthyTimer);
    this.healthyTimer = 0;
    this.ready = false;
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
      try {
        ws.close();
      } catch (e) {}
    }
  }

  async _connectOnce() {
    const seq = ++this.sessionSeq;
    const { token, appkey } = await getToken();
    if (!this.active || seq !== this.sessionSeq) return;

    const gateway = CFG.aliyunGateway || 'wss://nls-gateway-cn-shanghai.aliyuncs.com/ws/v1';
    const taskId = uid32();
    this.taskId = taskId;
    this.appkey = appkey;
    this.ready = false;

    return new Promise((resolve, reject) => {
      let settled = false;
      let disconnected = false;

      const onDrop = (reason, statusText = '') => {
        if (seq !== this.sessionSeq || disconnected) return;
        disconnected = true;
        clearTimeout(connTimer);
        if (statusText.includes('TOKEN')) invalidateToken();

        if (!settled) {
          settled = true;
          this._teardownSocket();
          reject(new Error(reason));
        } else if (this.active) {
          this._teardownSocket();
          this._scheduleReconnect(reason);
        }
      };

      const connTimer = setTimeout(() => onDrop('语音识别连接超时'), 12000);

      let ws;
      try {
        ws = new WebSocket(gateway + '?token=' + encodeURIComponent(token));
      } catch (e) {
        clearTimeout(connTimer);
        reject(new Error('无法创建语音连接'));
        return;
      }
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      ws.onopen = () => {
        if (seq !== this.sessionSeq || !this.active) return;
        try {
          ws.send(
            JSON.stringify({
              header: {
                message_id: uid32(),
                task_id: taskId,
                namespace: 'SpeechTranscriber',
                name: 'StartTranscription',
                appkey,
              },
              payload: {
                format: 'pcm',
                sample_rate: 16000,
                enable_intermediate_result: true,
                enable_punctuation_prediction: false,
                enable_inverse_text_normalization: false,
                max_sentence_silence: 550,
              },
            })
          );
        } catch (e) {
          onDrop('发送启动指令失败');
        }
      };

      ws.onmessage = (e) => {
        if (seq !== this.sessionSeq || typeof e.data !== 'string') return;
        let msg;
        try {
          msg = JSON.parse(e.data);
        } catch (err) {
          return;
        }
        const h = msg.header || {};
        const name = h.name;
        const p = msg.payload || {};
        switch (name) {
          case 'TranscriptionStarted':
            clearTimeout(connTimer);
            this.ready = true;
            this.lastSentAt = Date.now();
            // 补发握手/重连期间积攒的最近语音帧，确保重连开口不漏字
            for (let i = 0; i < this.queue.length; i++) {
              if (ws.readyState === 1 && ws.bufferedAmount < MAX_BUFFERED_BYTES) {
                ws.send(this.queue[i]);
              }
            }
            this.queue = [];
            clearTimeout(this.healthyTimer);
            this.healthyTimer = setTimeout(() => {
              this.reconnects = 0;
            }, 3000);
            if (!settled) {
              settled = true;
              resolve();
            }
            break;
          case 'TranscriptionResultChanged':
            this.reconnects = 0;
            this.h.onPartial && this.h.onPartial(p.result || '');
            break;
          case 'SentenceEnd':
            this.reconnects = 0;
            this.h.onFinal && this.h.onFinal(p.result || '');
            break;
          case 'TranscriptionCompleted':
            this._completed && this._completed();
            break;
          case 'TaskFailed':
            onDrop('语音识别中断：' + (h.status_text || h.status), h.status_text || '');
            break;
        }
      };

      ws.onerror = () => onDrop('语音识别网络波动');
      ws.onclose = () => {
        this._completed && this._completed();
        onDrop('语音识别连接断开');
      };
    });
  }

  _scheduleReconnect(reason) {
    if (!this.active || this.reconnecting) return;
    this.reconnecting = true;
    // 先通知上层固化当前已读字位置（anchor = pos），防止新连接只返回后半句导致卡字
    this.h.onReconnectStart && this.h.onReconnectStart();

    // 短暂重连（<1.8s）完全静默无感；只有重连真正耗时较长时才温和提示，不刷红字惊扰孩子
    clearTimeout(this.slowHintTimer);
    this.slowHintTimer = setTimeout(() => {
      if (this.active && this.reconnecting) {
        this.h.onReconnecting && this.h.onReconnecting();
      }
    }, 1800);

    const attempt = async () => {
      if (!this.active) return;
      this.reconnects += 1;
      if (this.reconnects > 5) {
        clearTimeout(this.slowHintTimer);
        this.reconnecting = false;
        this.h.onError && this.h.onError(new Error(reason || '语音网络连接不稳定，请点话筒继续'));
        return;
      }
      const delay = [80, 300, 700, 1300, 2000][this.reconnects - 1] || 1500;
      await new Promise((r) => {
        this.reconnectTimer = setTimeout(r, delay);
      });
      if (!this.active) return;
      try {
        await this._connectOnce();
        clearTimeout(this.slowHintTimer);
        this.reconnecting = false;
        this.h.onReconnected && this.h.onReconnected();
      } catch (e) {
        if (e && e.needCode) {
          clearTimeout(this.slowHintTimer);
          this.reconnecting = false;
          this.h.onError && this.h.onError(e);
          return;
        }
        attempt();
      }
    };

    attempt();
  }

  feed(buf) {
    if (!this.active) return;
    if (this.ready && this.ws && this.ws.readyState === 1) {
      const buffered = this.ws.bufferedAmount || 0;
      if (buffered > STALL_BUFFERED_BYTES) {
        // TCP 发送队列严重卡死，果断无缝切换新连接
        this.sessionSeq++;
        this._teardownSocket();
        this._scheduleReconnect('语音通道拥塞重连');
        return;
      }
      if (buffered > MAX_BUFFERED_BYTES) {
        // 轻度网络抖动时丢弃当前帧，绝不让识别结果比孩子嘴型慢几秒
        return;
      }
      try {
        this.ws.send(buf);
        this.lastSentAt = Date.now();
      } catch (e) {}
    } else {
      if (this.queue.length >= MAX_QUEUE_FRAMES) this.queue.shift();
      this.queue.push(buf);
    }
  }

  async stop() {
    this.active = false;
    this.reconnecting = false;
    this.sessionSeq++;
    clearInterval(this.keepaliveTimer);
    clearTimeout(this.reconnectTimer);
    clearTimeout(this.slowHintTimer);
    clearTimeout(this.healthyTimer);
    this.keepaliveTimer = this.reconnectTimer = this.slowHintTimer = this.healthyTimer = 0;
    this.queue = [];

    const ws = this.ws;
    const wasReady = this.ready;
    this.ws = null;
    this.ready = false;
    if (!ws) return;

    if (ws.readyState === 1 && wasReady) {
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 350);
        this._completed = () => {
          clearTimeout(t);
          resolve();
        };
        try {
          ws.send(
            JSON.stringify({
              header: {
                message_id: uid32(),
                task_id: this.taskId,
                namespace: 'SpeechTranscriber',
                name: 'StopTranscription',
                appkey: this.appkey,
              },
            })
          );
        } catch (e) {
          clearTimeout(t);
          resolve();
        }
      });
    }
    ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
    try {
      ws.close();
    } catch (e) {}
    this._completed = null;
  }
}
