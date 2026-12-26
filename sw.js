// Sert le jeu gardé sur l'appareil. Seul site.js range des fichiers, après les avoir vérifiés : ici, la copie d'abord, sinon le réseau.
const NOM = 'estran';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), n = u.pathname.split('/').pop();
  if (r.method !== 'GET' || r.headers.get('X-Neuf') || u.origin !== location.origin || /^(version|paquet|fichiers)\.json$|^sw\.js$|^hors-ligne\.js$|^test/.test(n)) return;
  const cle = r.mode === 'navigate' && (n === '' || n === 'index.html') ? new URL('./', location).href : r;
  e.respondWith(caches.open(NOM).then(c => c.match(cle, { ignoreSearch: true, ignoreVary: true })).catch(() => null).then(async x => {
    if (!x) return fetch(r); const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get('Range') || ''); if (!m || !m[1] && !m[2]) return x;
    const b = await x.blob(), t = b.size, d = m[1] ? +m[1] : Math.max(0, t - m[2]), f = m[1] && m[2] ? Math.min(+m[2], t - 1) : t - 1; // vidéos : Safari les demande par morceaux et refuse un fichier entier
    if (d > f) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${t}` } });
    return new Response(b.slice(d, f + 1), { status: 206, headers: { 'Content-Type': x.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${d}-${f}/${t}`, 'Content-Length': f - d + 1, 'Accept-Ranges': 'bytes' } });
  }));
});
