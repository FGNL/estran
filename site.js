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

// Mise à jour : quand le site a changé depuis l'ouverture du jeu, un bouton apparaît sur l'accueil. Jamais pendant une partie.
{
  const ICI = document.querySelector('meta[name=estran-version]')?.content, $ = s => document.querySelector(s), NEUF = { cache: 'no-store', headers: { 'X-Neuf': '1' } };
  let neuve = '', texte = 'Mettre à\u00a0jour', cours = false, vu = 0;
  const st = document.createElement('style');
  st.textContent = '#maj{position:absolute;z-index:5;top:calc(14px + var(--st));right:var(--mg);width:104px;min-height:54px;padding:0;font-size:16px;line-height:1.05;white-space:normal;animation:maj .6s cubic-bezier(.2,1.3,.4,1)}@media(max-height:760px){#maj{top:calc(4px + var(--st))}}@keyframes maj{from{opacity:0;transform:translateY(-20px)}}.majok{position:fixed;z-index:75;left:50%;top:calc(14px + var(--st));transform:translateX(-50%);padding:9px 18px;border-radius:14px;background:#0a2226f5;border:2px solid #b98439;color:#fff6df;font-weight:700;white-space:nowrap;pointer-events:none;transition:opacity .6s}';
  document.head.append(st);
  const montre = () => { const h = $('#screen .home'); let b = $('#maj'); if (!neuve || !h) return b?.remove(); if (!b) { b = document.createElement('button'); b.id = 'maj'; b.className = 'btn sm pri'; b.onclick = installe; h.style.position = 'relative'; h.append(b); } if (b.textContent !== texte) b.textContent = texte; b.disabled = cours; };
  async function cherche() {
    if (!ICI || cours || document.hidden || Date.now() - vu < 20000) return; vu = Date.now();
    try { const r = await fetch('version.json?' + vu, NEUF); if (!r.ok) return; const { v } = await r.json(); neuve = v && v !== ICI ? v : ''; montre(); } catch {}
  }
  async function installe() {
    if (cours) return; cours = true; texte = 'Préparation…'; montre();
    try { // le nouveau code est entièrement reçu avant de recharger : une coupure laisse la version actuelle en place
      const F = ['./', 'jeu.js', 'style.css', 'site.js'], R = await Promise.all(F.map(f => fetch(f + '?' + neuve, NEUF).then(async r => { if (!r.ok) throw 0; return [f, await r.blob(), r.headers.get('Content-Type')]; })));
      if (!(await R[0][1].text()).includes(neuve)) throw 0;
      if ('caches' in window) { const c = await caches.open('estran'); await Promise.all(R.map(([f, b, t]) => c.put(f, new Response(b, { headers: { 'Content-Type': t } })))); }
      sessionStorage.setItem('maj', neuve); location.reload();
    } catch { cours = false; texte = 'Réessayer'; montre(); }
  }
  addEventListener('load', () => {
    if (sessionStorage.getItem('maj')) { const ok = sessionStorage.getItem('maj') === ICI; sessionStorage.removeItem('maj'); if (ok) { const d = document.createElement('div'); d.className = 'majok'; d.setAttribute('role', 'status'); d.textContent = 'Estran est à jour'; document.body.append(d); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, 2600); } }
    new MutationObserver(montre).observe($('#screen'), { childList: true }); setTimeout(cherche, 2500); setInterval(cherche, 300000); addEventListener('online', cherche); document.addEventListener('visibilitychange', cherche);
  });
}
