// Generated per static release. Only these three URLs are needed to mount a page.
const scope = self.registration.scope
const prefix = 'maiya-shell:' + scope + ':'
const cacheName = prefix + 'my49nkx1'
const script = scope + 'app.js?v=my49nkx1'
const pages = [scope, scope + 'mobile/']

async function installShell() {
  const cache = await caches.open(cacheName)
  // A deployment may change between fetching this worker and fetching its files.
  // Keep the previous worker active unless the entire new release matches.
  const responses = await Promise.all(pages.map(url => fetch(url, {cache:'no-cache'})))
  for (const response of responses) {
    if (!response.ok || !(await response.clone().text()).includes('app.js?v=my49nkx1"')) {
      throw new Error('Incomplete app release')
    }
  }
  await cache.add(new Request(script, {cache:'force-cache', integrity:'sha256-PWBQ/duRB9KjnQ/tadJzv4LubgIgXmdQCb7rrDNh6ek='}))
  await Promise.all(pages.map((url, i) => cache.put(url, responses[i])))
  await self.skipWaiting()
}

self.addEventListener('install', event => event.waitUntil(installShell()))

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )))
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = request.url.replace(/#.*$/, '')
  const key = request.mode === 'navigate' ? url.replace(/\/index\.html$/, '/') : url
  if (key !== script && !pages.includes(key)) return
  event.respondWith(caches.match(key, {cacheName}).then(hit => hit || fetch(request)))
})
