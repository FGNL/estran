// Propre au site hébergé : compte les appareils, les ouvertures et les parties. Seuls des « +1 » partent : ni nom, ni identifiant, ni contenu de partie.
// Service : abacus.jasoncameron.dev. Lecture : compteurs.html. Le jeu ne dépend jamais de la réponse.
window.Compteur = (() => {
  const BASE = 'https://abacus.jasoncameron.dev/hit/estran-fgnl/', CLE = 'estran-compteur', PAUSE = 30 * 60000; // sans « estran. » : réinitialiser le jeu ne crée pas un nouvel appareil
  const lis = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } }, ecris = e => { try { localStorage.setItem(CLE, JSON.stringify(e)); return true; } catch { return false; } };
  const jour = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
  const permis = location.hostname === 'fgnl.github.io' && !navigator.webdriver; // ni essais locaux, ni navigateurs automatiques
  let cours = false;
  async function envoie() { // un par un ; ce qui n'est pas parti attend le réseau
    if (cours || !permis) return; cours = true;
    try {
      for (let q; (q = lis().q)?.length;) {
        const r = await fetch(BASE + q[0], { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }); if (!r.ok) break;
        const e = lis(); e.q = (e.q || []).slice(1); if (!ecris(e)) break;
      }
    } catch {} finally { cours = false; }
  }
  function ajoute(e, ...noms) { e.q = [...(e.q || []), ...noms].slice(-60); if (ecris(e)) envoie(); } // sans mémoire (navigation privée stricte), rien n'est compté plutôt que compté à chaque fois
  function ouvre() {
    const e = lis(), t = Date.now(), n = []; if (e.non || !permis) return;
    if (!e.a) { e.a = 1; n.push('appareils'); }
    if (!(t - e.v < PAUSE)) n.push('ouvertures');
    if (e.j !== jour()) { e.j = jour(); n.push('actifs-' + e.j); }
    e.v = t; ajoute(e, ...n);
  }
  const quitte = () => { const e = lis(); if (!e.non && e.a) { e.v = Date.now(); ecris(e); } };
  ouvre(); addEventListener('online', envoie); addEventListener('pagehide', quitte);
  document.addEventListener('visibilitychange', () => document.hidden ? quitte() : ouvre());
  addEventListener('estran:partie', () => { const e = lis(); if (!e.non && permis) ajoute(e, 'parties', 'parties-' + jour()); });
  return {
    get actif() { return !lis().non; },
    bascule() { const e = lis(); if (e.non) { delete e.non; ecris(e); ouvre(); } else { e.non = 1; e.q = []; ecris(e); } }
  };
})();
