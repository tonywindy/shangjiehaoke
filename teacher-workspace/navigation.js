import { mountRail, mountPocketMenu } from './studio.js';
// Only fixed, public teaching templates can be mounted. Account and admin
// pages always use a document navigation with their own authentication.
import { mount as today } from './today-bridge.js';
import { mount as tasks } from './tasks-bridge.js';
import { mount as classroom } from './class-view.js';
import { mount as review } from './review-export-data.js';
import { mount as profile } from './profile.js';

const routes = new Map([
  ['today', today], ['tasks', tasks], ['class', classroom],
  ['review-export', review], ['profile', profile], ['v07/', null],
]);
const root = new URL(location.pathname.includes('/v07/') ? '../' : './', location.href);
const build = document.querySelector('meta[name="workspace-build"]')?.content;
const templates = new Map();
const styles = new Map();
const pageExtras = ':scope > .scrim, :scope > .sheet, :scope > .hw-hist-scrim, :scope > .hw-hist-drawer, :scope > .toast, :scope > .profile-toast, :scope > dialog:not(#deviceLock)';
const access = window.TeacherWorkspaceAccess;

function route(url) {
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  const key = url.pathname.slice(root.pathname.length).replace(/index\.html$/, '').replace(/\.html$/, '');
  if (routes.has(key)) return key;
}

function address(key) {
  // GitHub Pages and the Vite dev server also support file-based entry points.
  const file = import.meta.env.DEV || import.meta.env.BASE_URL !== '/';
  return new URL(file ? key + (key.endsWith('/') ? 'index.html' : '.html') : key, root);
}

function pageCss(doc) {
  return [...doc.querySelectorAll('link[rel="stylesheet"]')].filter(link =>
    /(?:teacherWorkspace(?:V07|Profile)-[\w-]+|styles|profile)\.css$/.test(link.getAttribute('href')));
}

function preloadCss(href) {
  if (!styles.has(href)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.media = 'not all';
    link.href = href;
    const loaded = new Promise((resolve, reject) => {
      link.onload = () => resolve(link);
      link.onerror = () => {
        link.remove();
        styles.delete(href);
        reject(new Error('页面样式加载失败'));
      };
    });
    styles.set(href, loaded);
    if (href.includes('teacherWorkspaceV07') || href.includes('/v07/')) {
      document.head.insertBefore(link, document.querySelector('link[href*="workspace-shell"]'));
    } else document.head.append(link);
  }
  return styles.get(href);
}

async function prepare(key) {
  const url = address(key);
  const response = await fetch(url, { signal: AbortSignal.timeout(8000), priority: 'low' });
  if (!response.ok || route(new URL(response.url)) !== key) throw new Error('页面地址已变更');
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
  if (doc.querySelector('meta[name="workspace-build"]')?.content !== build) throw new Error('工作台版本更新');
  doc.querySelectorAll('script,iframe,object,embed').forEach(el => el.remove());
  const main = doc.querySelector('.app > .main, .app-shell > .main');
  if (!main) throw new Error('页面不完整');
  const css = await Promise.all(pageCss(doc).map(link => preloadCss(new URL(link.getAttribute('href'), url).href)));
  return { doc, main, css };
}

function load(key) {
  if (!templates.has(key)) {
    const pending = Promise.all([prepare(key), key === 'v07/' ? import('./v07/app.js').then(m => m.mount) : routes.get(key)]);
    templates.set(key, pending.catch(error => {
      templates.delete(key);
      throw error;
    }));
  }
  return templates.get(key);
}

// Global listeners and timers live exactly as long as their view. Late
// completions can only update the detached nodes, never a new page's fields.
function lifetime() {
  const controller = new AbortController();
  const { signal } = controller;
  return {
    root: document, signal,
    on(target, name, fn, options) {
      const settings = typeof options === 'boolean' ? { capture: options } : options;
      target.addEventListener(name, fn, { ...settings, signal });
    },
    delay(fn, ms) { return setTimeout(() => { if (!signal.aborted) fn(); }, ms); },
    leave() {
      controller.abort();
      this.root = document.createDocumentFragment();
      this.root.append(document.querySelector('.app > .main, .app-shell > .main'), ...document.body.querySelectorAll(pageExtras));
    },
  };
}

export function startNavigation(shell) {
  const side = document.querySelector('aside.side,aside.sidebar');
  if (!side) return;
  const app = side.parentElement;
  mountRail(side, address, root);
  const shortcuts = mountPocketMenu(side, async action => {
    if (action === 'lookup') return side.querySelector('[data-kopen]').click();
    const key = ({ note:'today', task:'tasks', profile:'profile', 'review-export':'review-export' })[action] || 'class';
    const link = [...links].find(([, name]) => name === key)?.[0];
    if (!link || app.hasAttribute('aria-busy')) return;
    if (key !== current) await go(new URL(link.href));
    if (current !== key || app.dataset.ready !== key || document.querySelector('#deviceLock')) return;
    if (action === 'note' || action === 'task') {
      const input = app.querySelector(action === 'note' ? '#inp' : '#qi');
      input?.focus({preventScroll:true});
      input?.scrollIntoView({block:'center'});
    } else if (key === 'class') {
      const room = app.querySelector('.atelier');
      if (!room || room.inert) return;
      if (room.classList.contains('new-class')) return shell.openClassOnboarding();
      window.scrollTo(0,0);
      room.querySelector(action === 'history' ? '#openHomeworkHistory' : '[data-tool="'+action+'"]')?.click();
    }
  });
  let current = route(location);
  let life = lifetime();
  let generation = 0;
  let mountedUrl = location.href;
  const links = new Map();
  for (const a of side.querySelectorAll('a')) {
    const url = new URL(a.href);
    const key = route(url);
    // A relative URL would resolve against the wrong directory after pushState.
    a.href = url.href;
    if (!key) continue;
    const dest = address(key);
    if (key === 'v07/') dest.hash = 'matrix';
    if (new URL(location.href).searchParams.get('experience') === '1') dest.search = 'experience=1';
    a.href = dest.href;
    links.set(a, key);
    if (key === 'class' || key === 'v07/') a.dataset.mainView = key === 'class' ? 'class' : 'learning';
  }
  for (const link of pageCss(document)) {
    styles.set(link.href, Promise.resolve(link));
    if (current === 'v07/') document.head.insertBefore(link, document.querySelector('link[href*="workspace-shell"]'));
  }

  function highlight(key) {
    for (const [a, name] of links) {
      const active = name === key;
      a.classList.remove('active', 'on');
      a.classList.toggle(a.classList.contains('main-link') ? 'active' : 'on', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  }

  function openView(path, returnAfterStudent = false) {
    const requested = new URL(path, location.href);
    const key = route(requested);
    if (!key) return;
    const destination = address(key);
    destination.search = requested.search;
    destination.hash = requested.hash;
    if (new URLSearchParams(location.search).get('experience') === '1') destination.searchParams.set('experience','1');
    go(destination, false, returnAfterStudent).catch(showError);
  }

  async function mount(fn) {
    life.navigate = openView;
    life.openShortcuts = () => shortcuts.click();
    app.dataset.view = current;
    shell.mountHeader();
    access.mountStatus();
    highlight(current);
    await fn(life);
    const params = new URLSearchParams(location.search);
    if (params.get('onboarding') === 'students' || params.get('action') === 'import') shell.openClassOnboarding();
    mountedUrl = location.href;
    app.dataset.ready = current;
    performance.clearMarks('workspace-view-ready');
    performance.mark('workspace-view-ready');
  }

  function replaceView({ doc, main, css }) {
    life.leave();
    life = lifetime();
    shell.closeGlobalSearch();
    shell.closeClassPopover();
    shell.closeClassModal();
    document.body.classList.remove('class-mode');
    document.getElementById('workspaceAccessDialog')?.remove();
    document.querySelectorAll('style[data-page-style]').forEach(el => el.remove());
    for (const style of doc.querySelectorAll('style[data-page-style]')) {
      const shared = document.querySelector('link[href*="workspace-shell"]');
      document.head.insertBefore(style.cloneNode(true), shared);
    }
    for (const link of pageCss(document)) link.media = css.includes(link) ? 'all' : 'not all';
    app.className = main.parentElement.className;
    app.append(main.cloneNode(true));
    for (const extra of doc.body.querySelectorAll(pageExtras)) document.body.append(extra.cloneNode(true));
    document.title = doc.title;
    window.scrollTo(0, 0);
  }

  function showError(error) {
    console.error('工作台页面初始化失败', error);
    app.removeAttribute('aria-busy');
    const main = app.querySelector('.main');
    main.inert = false;
    const retry = document.createElement('button');
    retry.textContent = '页面暂时无法打开，点击重新加载';
    retry.onclick = () => location.reload();
    main.replaceChildren(retry);
  }

  let mounting = (async () => {
    const fn = routes.get(current) || (await import('./v07/app.js')).mount;
    await shell.ready;
    await mount(fn);
  })().catch(showError);

  async function go(url, fromHistory = false, returnAfterStudent = false) {
    let key = route(url);
    const ticket = ++generation;
    if (!fromHistory && url.href === location.href && current === key) {
      highlight(current);
      app.removeAttribute('aria-busy');
      return;
    }
    app.setAttribute('aria-busy', 'true');
    highlight(key);
    // Reuse the live, unlocked workspace. Recheck in the background, except
    // for the device settings page, which always requires a fresh response.
    const refresh = access.refreshSession();
    const mustWait = key === 'profile' || (!navigator.onLine && !access.session?.device?.trusted);
    let view;
    try {
      [view] = await Promise.all([load(key), mounting, mustWait ? refresh : null]);
    } catch {
      // A newer build can replace cached HTML while this tab stays open.
      // Flush pending input before falling back to a full navigation.
      await mounting;
    }
    if (ticket !== generation) return;
    if (!['experience', 'authorized'].includes(access.mode) || document.querySelector('#deviceLock') || document.documentElement.hidden) {
      highlight(current);
      app.removeAttribute('aria-busy');
      return;
    }
    try {
      await life.beforeLeave?.();
      if (!view) {
        if (ticket === generation) location.assign(url.href);
        return;
      }
      const context = await window.TeacherClassManager.getContext();
      if (key === 'v07/' && !context.activeClassId) {
        key = 'class';
        url = address(key);
        url.searchParams.set('onboarding', 'students');
        view = await load(key);
        if (fromHistory && ticket === generation) history.replaceState(null, '', url.href);
      }
    } catch (error) {
      console.error(error);
      highlight(current);
      app.removeAttribute('aria-busy');
      window.alert('本机记录未能保存或读取，请检查后再切换。');
      return;
    }
    if (ticket !== generation) return;
    if (document.querySelector('#deviceLock') || document.documentElement.hidden || !['experience', 'authorized'].includes(access.mode)) {
      highlight(current);
      app.removeAttribute('aria-busy');
      return;
    }
    if (!fromHistory) history.pushState({ returnAfterStudent }, '', url.href);
    current = key;
    delete app.dataset.ready;
    replaceView(view[0]);
    mounting = mount(view[1]).catch(showError);
    await mounting;
    if (ticket === generation) app.removeAttribute('aria-busy');
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('a[data-studio-link],a[data-real-search-result]');
    if (target && route(new URL(target.href)) && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !target.target) {
      event.preventDefault();
      openView(target.href, new URL(target.href).searchParams.has('student') && current !== 'class');
      return;
    }
    const link = event.target.closest('a');
    if (!links.has(link) || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    event.preventDefault();
    go(new URL(link.href)).catch(showError);
  });
  window.addEventListener('popstate', () => {
    if (!route(location)) return location.reload();
    if (current === 'v07/' && location.href.split('#')[0] === mountedUrl.split('#')[0]) return;
    go(new URL(location.href), true).catch(showError);
  });

  document.addEventListener('click', event => {
    const target = event.target.closest('a[href]');
    if (!target || new URLSearchParams(location.search).get('experience') !== '1') return;
    const url = new URL(target.href);
    if (!route(url)) return;
    url.searchParams.set('experience', '1');
    target.href = url.href;
  }, true);
  const warm = key => load(key).catch(() => {});
  side.addEventListener('pointerover', event => {
    const key = links.get(event.target.closest('a'));
    if (key) warm(key);
  });
  if (!navigator.connection?.saveData) {
    const preload = () => { for (const key of routes.keys()) warm(key); };
    if ('requestIdleCallback' in window) requestIdleCallback(preload, { timeout: 1200 });
    else setTimeout(preload, 150);
  }
}
