// Garde le jeu sur l'appareil. Images et sons : la copie d'abord. Code du jeu : le réseau d'abord, la copie s'il ne répond pas en 4 s.
const NOM = 'estran';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const garde = async (r, rep) => { if (rep.ok || rep.type === 'opaque') try { await (await caches.open(NOM)).put(r, rep.clone()); } catch {} return rep; };
const copie = r => caches.open(NOM).then(c => c.match(r, { ignoreSearch: true, ignoreVary: true }));
async function copieDabord(r) { return await copie(r) || garde(r, await fetch(r)); }
async function reseauDabord(r, e) {
  const net = fetch(r.url, { cache: 'no-cache' }).then(rep => { if (!rep.ok) throw Error(rep.status); return garde(r, rep); }); e.waitUntil(net.catch(() => {}));
  try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]); } catch { return await copie(r) || net; }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || r.headers.get('X-Neuf')) return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(copieDabord(r));
  if (u.origin !== location.origin || u.pathname.endsWith('/fichiers.json')) return;
  e.respondWith(/\/(art\/|polices\/|sons|musique-|icone-)/.test(u.pathname) ? copieDabord(r) : reseauDabord(r, e));
});
