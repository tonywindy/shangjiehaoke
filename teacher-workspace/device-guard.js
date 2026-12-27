(function () {
  'use strict';

  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const base = (local ? '' : 'https://api.shangjiehaoke.com') + '/api/workspace/auth/';
  const recoveryUrl = new URL(location.pathname.includes('/ai-math-assistant/')
    ? '../teacher-workspace/account.html?recover=1'
    : location.pathname.includes('/v07/') ? '../account.html?recover=1' : './account.html?recover=1', location.href);
  const offlineKey = 'sjhk-offline-device-v1';
  const activeKey = 'sjhk-device-activity';
  let device;
  let session;
  let idleTimer;
  let lastPing = 0;
  let lastTouch = 0;
  let locked;

  async function request(path, data) {
    const response = await fetch(base + path, {
      method: data ? 'POST' : 'GET', credentials: 'include', cache: 'no-store',
      headers: data ? { 'Content-Type': 'application/json' } : {},
      body: data ? JSON.stringify(data) : undefined,
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error(result.message), { status: response.status });
    return result;
  }

  function remember() {
    if (!device.trusted || !session.authorized || session.user.mustChangePassword) {
      localStorage.removeItem(offlineKey);
      return;
    }
    const until = Math.min(Date.parse(device.expiresAt), Date.parse(session.expiresAt || device.expiresAt),
      session.offlineUntil || Date.now() + 86400000);
    const user = { id: session.user.id, displayName: session.user.displayName, role: 'user' };
    localStorage.setItem(offlineKey, JSON.stringify({
      user, device, offlineUntil: until, authenticated: true, authorized: true, offline: true,
    }));
  }

  function offlineSession(quick = false) {
    try {
      const cached = JSON.parse(localStorage.getItem(offlineKey) || 'null');
      const now = Date.now();
      if (!cached?.authenticated || !cached.authorized || !cached.offline || !cached.user?.id || cached.user.mustChangePassword
        || !cached.device?.trusted || !cached.device.id || !Number.isFinite(cached.device.lockAt)
        || !(cached.offlineUntil > now) || !(Date.parse(cached.device.expiresAt) > now)) return null;
      if (quick && (cached.device.locked || cached.device.lockAt <= now)) return null;
      // Local grants allow teaching records only. Privileged UI waits for the server.
      cached.user.role = 'user';
      return cached;
    } catch {
      return null;
    }
  }

  function scheduleLock() {
    clearTimeout(idleTimer);
    const deadline = Math.min(device.lockAt, Date.parse(device.expiresAt), session.offlineUntil || Infinity);
    if (deadline <= Date.now() || device.locked) return lock();
    // Browser timers cannot represent 30 days in a single delay.
    idleTimer = setTimeout(scheduleLock, Math.min(deadline - Date.now(), 86400000));
  }

  function lock() {
    if (locked) return locked;
    clearTimeout(idleTimer);
    document.documentElement.classList.add('workspace-idle');
    locked = new Promise(resolve => {
      const mount = () => {
        const dialog = document.createElement('dialog');
        dialog.id = 'deviceLock';
        dialog.innerHTML = '<form><h2>工作台已锁定</h2><p>联网后输入当前账号密码，继续上次的工作。</p>' +
          '<input type="password" autocomplete="current-password" aria-label="登录密码" placeholder="登录密码" required maxlength="72">' +
          '<p role="alert"></p><button type="submit">解锁工作台</button><p><a>忘记密码？用账号找回码重设</a></p></form>';
        dialog.querySelector('a').href = recoveryUrl.href;
        document.body.append(dialog);
        dialog.oncancel = event => event.preventDefault();
        dialog.showModal();
        const input = dialog.querySelector('input');
        const button = dialog.querySelector('button');
        input.focus();
        dialog.querySelector('form').onsubmit = async event => {
          event.preventDefault();
          button.disabled = true;
          try {
            const verified = await request('verify-password', { currentPassword: input.value });
            if (verified.userId !== session.user.id) return location.reload();
            const fresh = await request('session');
            if (fresh.device?.id !== device.id || fresh.device.locked) return location.reload();
            session = fresh;
            device = fresh.device;
            remember();
            localStorage.setItem(activeKey, JSON.stringify(device));
            dialog.close();
            dialog.remove();
            document.documentElement.classList.remove('workspace-idle');
            locked = null;
            scheduleLock();
            resolve();
            window.dispatchEvent(new Event('workspace-unlocked'));
          } catch (error) {
            if (error.status === 401 && !(await request('session').catch(() => null))?.authenticated && navigator.onLine) {
              localStorage.removeItem(offlineKey);
              location.reload();
            }
            dialog.querySelector('[role=alert]').textContent = error.status ? error.message : '请联网后重试。';
          } finally {
            input.value = '';
            button.disabled = false;
          }
        };
      };
      if (document.body) mount();
      else document.addEventListener('DOMContentLoaded', mount, { once: true });
    });
    return locked;
  }

  async function observe(next) {
    if (!next?.device) return;
    if (device && next.device.id !== device.id) {
      location.reload();
      return;
    }
    session = next;
    device = next.device;
    if (!next.offline) remember();
    await scheduleLock();
    if (locked) await locked;
  }

  async function activity(event) {
    if (!device || locked || !event.isTrusted) return;
    const now = Date.now();
    if (now >= device.lockAt) return lock();
    if (now - lastTouch < 2000) return;
    lastTouch = now;
    if (session.offline) {
      if (session.checking || offlineSession()?.device.id !== device.id) return;
      if (!device.remember) device.lockAt = Math.min(now + device.idleMinutes * 60000, Date.parse(device.expiresAt));
      remember();
    } else {
      if (now - lastPing < 30000) return;
      lastPing = now;
      try {
        const result = await request('activity', {});
        if (device.id !== result.device.id) return location.reload();
        device = result.device;
        remember();
      } catch (error) {
        if (error.status === 423) return lock();
        if (error.status === 401) {
          localStorage.removeItem(offlineKey);
          location.reload();
        }
        return;
      }
    }
    localStorage.setItem(activeKey, JSON.stringify(device));
    scheduleLock();
  }

  const style = document.createElement('style');
  style.textContent = '.workspace-idle body>:not(#deviceLock){visibility:hidden!important}#deviceLock{margin:auto;width:min(390px,94vw);border:0;border-radius:18px;padding:28px;color:#233d33;background:white}#deviceLock::backdrop{background:#f3f5f1}#deviceLock p{font-size:14px;margin:12px 0;color:#66736a}#deviceLock input,#deviceLock button{width:100%;padding:13px;border-radius:10px;border:1px solid #ccd5cd}#deviceLock button{background:#157447;color:white;cursor:pointer}';
  document.head.append(style);
  for (const name of ['keydown', 'pointerdown', 'wheel', 'input']) {
    document.addEventListener(name, activity, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (device && !document.hidden && !locked) scheduleLock();
  });
  window.addEventListener('storage', event => {
    if (event.key === offlineKey && device?.trusted && offlineSession()?.device.id !== device.id) {
      document.documentElement.hidden = true;
      location.reload();
      return;
    }
    if (event.key !== activeKey || !device || locked) return;
    const active = JSON.parse(event.newValue || 'null');
    if (active?.id === device.id) {
      device = active;
      scheduleLock();
    }
  });
  window.WorkspaceDevice = { observe, offlineSession, forget: () => localStorage.removeItem(offlineKey) };
})();
