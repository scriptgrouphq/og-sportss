// Keeps the shop on the phone after the first visit, the way a console keeps an installed game.
// The page itself comes from the network when there is one; everything in the release folder never changes, so it is served from the phone.
const REL = 'r9', KEEP = 'og-' + REL;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('og-') && n !== KEEP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).pathname; if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(base)) return;
  const path = u.pathname.slice(base.length), save = r => { if (r.ok) { const c = r.clone(); caches.open(KEEP).then(k => k.put(e.request, c)); } return r; };
  if (path.startsWith(REL + '/')) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(save)));
  else if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
