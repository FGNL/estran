// Sert le jeu gardé sur l'appareil. Seul site.js range des fichiers, après les avoir vérifiés : ici, la copie d'abord, sinon le réseau.
const NOM = 'estran';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), n = u.pathname.split('/').pop();
  if (r.method !== 'GET' || r.headers.get('X-Neuf') || u.origin !== location.origin || /^(version|paquet|fichiers)\.json$|^sw\.js$|^hors-ligne\.js$|^test/.test(n)) return;
  const cle = r.mode === 'navigate' && (n === '' || n === 'index.html') ? new URL('./', location).href : r;
  e.respondWith(caches.open(NOM).then(c => c.match(cle, { ignoreSearch: true, ignoreVary: true })).catch(() => null).then(x => x || fetch(r)));
});
