// Generated per static release. Keep the shell and book art available offline.
const scope = self.registration.scope
const prefix = 'maiya-shell:' + scope + ':'
const cacheName = prefix + 'my5usfi4'
const script = scope + 'app.js?v=my5usfi4'
const pages = [scope, scope + 'mobile/']
const art = ['3a','3b','4a','4b','5a','6a','6b','trail','desk','spots'].map(file => 'trail-art/' + file + '.webp')
const resources = [...art, 'trail-art/fox.png', 'images/trail/logo.svg', 'images/trail/owlet.webp', 'fonts/fredoka-latin.woff2',
  'fonts/trail-round-zh-bold.woff2','fonts/trail-round-zh-reg.woff2'].map(file => scope + file)

async function installShell() {
  const cache = await caches.open(cacheName)
  // A deployment may change between fetching this worker and fetching its files.
  // Keep the previous worker active unless the entire new release matches.
  const responses = await Promise.all(pages.map(url => fetch(url, {cache:'no-cache'})))
  for (const response of responses) {
    if (!response.ok || !(await response.clone().text()).includes('app.js?v=my5usfi4"')) {
      throw new Error('Incomplete app release')
    }
  }
  await cache.add(new Request(script, {cache:'force-cache', integrity:'sha256-+uxggctGhAUce70RkEW2LvN/0W9+6F1NzenxZB2706A='}))
  await Promise.all(pages.map((url, i) => cache.put(url, responses[i])))
  await cache.addAll(resources.map(url => new Request(url, {cache:'no-cache'})))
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
  const clean = url.split('?')[0]
  // The website entry should pick up new releases immediately, including on returning devices.
  if (request.mode === 'navigate' && pages.includes(clean) && url === clean + '?from=works') {
    event.respondWith(fetch(request, {cache:'no-cache'}).catch(() => caches.match(clean, {cacheName})))
    return
  }
  if (resources.includes(clean)) {
    event.respondWith(caches.match(clean, {cacheName}).then(hit => hit || fetch(request)))
    return
  }
  const key = request.mode === 'navigate' ? url.replace(/\/index\.html$/, '/') : url
  if (key !== script && !pages.includes(key)) return
  event.respondWith(caches.match(key, {cacheName}).then(hit => hit || fetch(request)))
})
