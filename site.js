// Propre au site hébergé : jeu gardé sur l'appareil quand il est lancé depuis l'écran d'accueil.
if ('serviceWorker' in navigator && 'caches' in window) {
  const MEMO = './gardes.json'; let etat = '', cours = false;
  const affiche = () => { const p = document.querySelector('#screen .pied'); if (!p || !etat) return; let e = document.getElementById('garde'); if (!e) { e = document.createElement('p'); e.id = 'garde'; e.style.width = '100%'; p.append(e); } if (e.textContent !== etat) e.textContent = etat; };
  const dit = t => { etat = t; affiche(); };
  async function toutGarder() {
    if (cours) return; cours = true;
    try {
      await navigator.serviceWorker.ready; const c = await caches.open('estran'), m = await c.match(MEMO), a = m ? await m.json() : {};
      let L; try { L = await (await fetch('fichiers.json', { cache: 'no-cache' })).json(); } catch { if (Object.keys(a).length) dit(a['*'] ? 'Jeu complet gardé sur cet appareil.' : 'Images en attente du réseau.'); return; }
      const N = Object.keys(L), F = N.filter(k => a[k] !== L[k]), note = () => c.put(MEMO, new Response(JSON.stringify(a), { headers: { 'Content-Type': 'application/json' } })); let i = 0, faits = N.length - F.length, rate = 0;
      if (F.length) { a['*'] = 0; await note(); }
      await Promise.all(Array.from({ length: 4 }, async () => { for (let k; (k = F[i++]);) { try { const r = await fetch(k, { cache: 'no-cache', headers: { 'X-Neuf': '1' } }); if (!r.ok) throw 0; await c.put(k, r); a[k] = L[k]; if (++faits % 20 === 0) await note(); dit(`Jeu gardé sur cet appareil : ${Math.floor(faits / N.length * 100)} %`); } catch { rate++; } } }));
      a['*'] = rate ? 0 : 1; await note(); dit(rate ? 'Images en attente du réseau.' : 'Jeu complet gardé sur cet appareil, jouable sans réseau.');
    } catch {} finally { cours = false; }
  }
  addEventListener('load', async () => {
    try { await navigator.serviceWorker.register('sw.js'); } catch { return; }
    new MutationObserver(affiche).observe(document.getElementById('screen'), { childList: true });
    if (!(navigator.standalone || matchMedia('(display-mode: standalone)').matches)) return;
    navigator.storage?.persist?.(); setTimeout(toutGarder, 3000); addEventListener('online', toutGarder); document.addEventListener('visibilitychange', () => { if (!document.hidden && !/complet/.test(etat)) toutGarder(); });
  });
}
