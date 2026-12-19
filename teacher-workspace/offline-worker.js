const cachePrefix = 'sjhk-teacher-shell-';
const cacheName = cachePrefix + '__CACHE_VERSION__';
const resources = [/* offline assets */].flat();
const scope = self.registration.scope;
const files = new Map();
for (const resource of resources) {
  const url = new URL(resource, scope);
  files.set(url.pathname, url.href);
  if (resource.endsWith('.html')) files.set(url.pathname.slice(0, -5), url.href);
  if (resource.endsWith('/index.html')) files.set(url.pathname.slice(0, -10), url.href);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.all([...new Set(files.values())].map(async url => {
      const response = await fetch(url, { cache: 'reload' });
      if (!response.ok) throw new Error('离线资源加载失败');
      // Pages canonicalizes .html URLs. A redirected response cannot serve a manual navigation.
      const stored = response.redirected
        ? new Response(response.body, { headers: response.headers, status: response.status }) : response;
      await cache.put(url, stored);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const file = files.get(url.pathname);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !file) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (event.request.mode !== 'navigate') {
      const cached = await cache.match(file);
      if (cached) return cached;
    }
    try {
      const response = await fetch(event.request);
      if (response.status < 500) return response;
    } catch {
      // Offline navigations use only the public shell. Account and API responses are never cached.
    }
    return await cache.match(file) || Response.error();
  })());
});
