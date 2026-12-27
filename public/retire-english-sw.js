// Replace the old app shell on the next online visit, retaining downloaded audio.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  const prefix = 'maiya-shell:' + self.registration.scope + ':'
  const keys = await caches.keys()
  await Promise.all(keys.filter(key => key.startsWith(prefix)).map(key => caches.delete(key)))
  await self.registration.unregister()
})()))
