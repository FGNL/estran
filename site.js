// Propre au site hébergé : écran de chargement, copie complète du jeu sur l'appareil, mises à jour. Le jeu (style.css, jeu.js) n'est lancé que d'ici.
// Rien n'est mélangé : une nouvelle version est reçue à part (cache « estran-neuf »), chaque fichier vérifié, puis elle remplace l'ancienne d'un coup.
(() => {
  const ICI = document.querySelector('meta[name=estran-version]')?.content || '', $ = s => document.querySelector(s), W = ms => new Promise(r => setTimeout(r, ms)), NEUF = { cache: 'no-store', headers: { 'X-Neuf': '1' } };
  const E = $('#charge'), q = s => E.querySelector(s), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, POSSIBLE = 'serviceWorker' in navigator && 'caches' in window, ANDROID = /Android/.test(navigator.userAgent), ICONE = navigator.standalone || matchMedia('(display-mode:standalone)').matches || ANDROID && matchMedia('(display-mode:fullscreen)').matches;
  const TH = window.Themes?.id || ''; // thème du moment (calendrier dans index.html), '' = jeu d'origine

  // ---------- langue : le dictionnaire (langues/<code>.js) est chargé juste avant ce fichier ----------
  const LG = window.ESTRAN_DICO ? window.ESTRAN_LG : 'fr', T = (k, ...a) => (window.ESTRAN_DICO?.t[k] ?? k).replace(/\{(\d)\}/g, (m, i) => a[i] ?? m), NB = o => o.toLocaleString({ pt: 'pt-BR', zh: 'zh-CN', tw: 'zh-TW' }[LG] || LG, { minimumFractionDigits: o < 10 ? 1 : 0, maximumFractionDigits: o < 10 ? 1 : 0 });
  if (LG !== 'fr') { document.documentElement.lang = { zh: 'zh-Hans', tw: 'zh-Hant', pt: 'pt-BR' }[LG] || LG; document.documentElement.classList.add('lg-' + LG); [E, ...E.querySelectorAll('[aria-label]')].forEach(e => e.setAttribute('aria-label', T(e.getAttribute('aria-label')))); }
  const COMPLET = T('Jeu complet gardé sur cet appareil, jouable sans réseau.');

  // ---------- phrases ----------
  const PHRASES = ['On gonfle les vagues à la bouche…', 'On réveille les marmottes. Doucement.', 'On compte les grains de sable. On en était à combien ?', 'On demande à la marée de patienter…', 'On apprend aux crabes à marcher droit…', 'On repasse les voiles, pli par pli…', 'On cherche la clé du casier. Elle est dans le casier.', 'On cire la moustache du capitaine…', 'On négocie avec un goéland pour récupérer les frites…', 'On mélange les cartes. Une mouette surveille.', 'On remonte le phare. Il était en kit.', 'On sale la mer à la main…', 'On fait goûter la soupe au kraken. Il en reprend.', 'On accorde les cornes de brume…', 'On peigne les algues dans le bon sens…', 'On démêle huit tentacules et un lacet…', 'On explique les règles à un bigorneau. C’est long.', 'On vérifie que l’eau est bien mouillée…', 'On rebouche la barque. Encore.', 'On polit les perles, on n’en croque aucune…', 'On apprend le mot « bâbord » aux moussaillons. L’autre droite !', 'On souffle dans un coquillage. Personne ne répond.', 'On range la tempête dans son tiroir…', 'On retrouve la jambe de bois. Elle flottait.', 'On paie la sirène en heures supplémentaires…', 'On chatouille une huître pour voir sa perle…', 'On met la lune en place pour la marée haute…', 'On demande son chemin à une étoile de mer. Cinq réponses.', 'On sèche les poissons. Ils ne comprennent pas pourquoi.', 'On enlève le sable des chaussettes. De toutes.', 'On cherche l’horizon. Il recule.', 'On fait croire au léviathan que c’est complet…'].map(t => t.replace('babord', 'bâbord').replace('leviathan', 'léviathan'));
  if (TH === 'noel') PHRASES.unshift('On décroche les guirlandes du mât. Non, on les raccroche.', 'On met un bonnet au phare…', 'On emballe un crabe. Il refuse le ruban.', 'On laisse une carotte pour les hippocampes…', 'On cherche la cheminée du bateau pour le Père Noël…');
  let vues = [], fixe = 0, tp = 0;
  const texte = t => { const p = q('.ct'); if (p.textContent === t) return; if (!p.textContent) { p.textContent = t; return; } p.classList.add('f'); setTimeout(() => { p.textContent = t; p.classList.remove('f'); }, 250); };
  const phrase = () => { if (fixe) return; if (!vues.length) vues = PHRASES.map(t => T(t)).map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]); texte(vues.pop()); };
  const dis = (t, note = '') => { fixe = t ? 1 : 0; if (t) texte(t); else phrase(); petit = note; };

  // ---------- jauge : la mer remplit le tube, la barque la suit ----------
  let but = 0, vu = 0, petit = '', fini = false, boucle = 0, dt0 = 0; const J = q('.cj canvas'), g = J.getContext('2d'), B = q('.cb'), EAU = Object.assign(new Image(), { src: 'charge/eau.webp' }), bulles = Array.from({ length: 14 }, (_, i) => ({ i: i % 3, x: Math.random(), y: Math.random(), r: .4 + Math.random(), v: .15 + Math.random() * .3 }));
  const avance = v => { but = Math.max(but, Math.min(100, v)); };
  function dessine(t) {
    boucle = requestAnimationFrame(dessine); const dt = Math.min(60, t - dt0) / 1000; dt0 = t; vu += Math.max(Math.min(but - vu, dt * 14), (but - vu) * Math.min(1, dt * 5)); if (but - vu < .15) vu = but;
    const b = J.getBoundingClientRect(), z = Math.min(2, devicePixelRatio || 1), w = Math.round(b.width * z), h = Math.round(b.height * z); if (!w) return; if (J.width !== w || J.height !== h) { J.width = w; J.height = h; }
    const T = calme ? 0 : t / 1000, X = w * vu / 100; g.clearRect(0, 0, w, h);
    if (EAU.naturalWidth) { // eau.webp : nappe de devant (640 × 150), nappe du fond, vague de tête (410 × 152), trois bulles de 72
      const fin = Math.max(0, (vu - 90) / 10), tete = X + h * (.85 + 2.1 * fin * fin), lv = h * 2.1, dos = tete - lv * .8, L = h * 4.6, nappe = (y, v, k, haut) => { let x = -(((T * v * h + k * L) % L + L) % L); for (; x < dos; x += L) g.drawImage(EAU, 0, y, 640, 150, x, haut, L + 1, h * 1.02 - haut); };
      g.save(); g.beginPath(); g.rect(0, 0, Math.max(0, dos), h); g.clip(); nappe(152, -.16, .37, h * (.10 + .025 * Math.sin(T * 1.3 + 1))); nappe(0, .3, 0, h * (.13 + .03 * Math.sin(T * 1.9)));
      for (const p of bulles) { p.y -= p.v * dt * (calme ? 0 : 1); if (p.y < .3) { p.y = 1.1; p.x = Math.random(); } const r = p.r * h * .055; g.globalAlpha = Math.min(1, (p.y - .3) * 5) * .9; g.drawImage(EAU, 420 + p.i * 73, 306, 72, 72, p.x * dos - r + Math.sin(T * 3 + p.x * 40) * h * .03, p.y * h - r, r * 2, r * 2); } g.restore();
      const m = h * (.10 + .03 * Math.sin(T * 1.9)); g.drawImage(EAU, 0, 304, 410, 152, dos - lv * .2, m, lv * 1.2, h * 1.02 - m);
    }
    const pas = b.width * (.05 + .82 * vu / 100); B.style.transform = `translate(${pas.toFixed(1)}px,${(calme ? 0 : Math.sin(T * 2.4) * b.height * .05).toFixed(1)}px) rotate(${(calme ? 0 : Math.sin(T * 1.9) * 4 - (but > vu + 1 ? 3 : 0)).toFixed(2)}deg)`;
    const n = q('.cn'), v = Math.floor(vu); if (n.dataset.v !== v + petit) { n.dataset.v = v + petit; n.textContent = `${v} %`; if (petit) { const s = document.createElement('small'); s.textContent = petit; n.append(s); } q('.cj').setAttribute('aria-valuenow', v); }
    if (!fini && vu >= 100 && pret) { fini = true; pret(); }
  }
  let pret = null;
  const lien = (t, f) => { const r = q('.cr'); r.hidden = !t; if (t) { r.textContent = t; r.onclick = f; } };

  // ---------- copie sur l'appareil ----------
  const json = (x, o) => new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' }, ...o }), MEMO = './gardes.json', lis = async (c, k) => { try { const r = await c.match(k); return r ? await r.json() : null; } catch { return null; } };
  const attends = (p, ms) => ms ? Promise.race([p, W(ms).then(() => { throw Error('délai'); })]) : p, prendre = async (u, ms) => { const r = await attends(fetch(u + '?' + Date.now(), NEUF), ms); if (!r.ok) throw Error(r.status); return attends(r.json(), ms); };
  const ORDRE = k => /^charge\//.test(k) ? 0 : /^(\.\/|jeu\.js|style\.css|site\.js)$|^polices/.test(k) || k === `langues/${LG}.js` || k === `theme-${TH}.js` ? 1 : 2; // de quoi jouer d'abord, le reste ensuite
  async function recois(k, [hash, poids], c, note) { // un fichier, vérifié avant d'être rangé
    for (let e = 0; ; e++) { let lu = 0; try {
      const r = await attends(fetch(k + '?h=' + hash, NEUF), 30000); if (!r.ok) throw Error(r.status); const T = r.headers.get('Content-Type') || '', P = [], L = r.body?.getReader?.();
      if (L) for (;;) { const { done, value } = await attends(L.read(), 30000); if (done) break; P.push(value); lu += value.length; note(value.length); } else { const x = new Uint8Array(await r.arrayBuffer()); P.push(x); note(lu = x.length); }
      const F = new Blob(P, { type: T }); if (crypto.subtle) { const s = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await F.arrayBuffer())).slice(0, 8), x => x.toString(16).padStart(2, '0')).join(''); if (s !== hash) throw Error('fichier abîmé : ' + k); }
      await c.put(k, new Response(F, { headers: { 'Content-Type': T } })); note(poids - lu); return true;
    } catch (x) { note(-lu); if (e >= 2 || !navigator.onLine) throw x; await W(600 * 3 ** e); } }
  }
  // thèmes : leurs fichiers (P.t) ne sont gardés sur l'appareil que pendant leur période et la semaine d'avant, puis effacés
  const VEUT = () => window.Themes?.bientot(7) || [], paquet = async ms => { const P = await prendre('paquet.json', ms); for (const t of VEUT()) Object.assign(P.f, P.t?.[t]); return P; };
  const themes = P => enCours ||= (async () => { // même version du jeu : seuls les fichiers de thème changent
    const c = await caches.open('estran'), m = await lis(c, MEMO) || {}, V = VEUT(), de = k => /^(?:theme|musique)-(\w+)\.js$|^charge\/([a-z0-9]+)(?:\/|_)/.exec(k), L = window.Themes?.L.map(x => x.id) || [], B = new URL('./', location).pathname; if (!m['*']) return;
    for (const r of await c.keys()) { const k = new URL(r.url).pathname.slice(B.length), x = de(k), t = x && (x[1] || x[2]); if (t && L.includes(t) && (!V.includes(t) || /^charge\/\w+_/.test(k))) { await c.delete(r); delete m[k]; } }
    if (P) for (const t of V) for (const k in P.t?.[t]) if (m[k] !== P.t[t][k][0]) { await recois(k, P.t[t][k], c, () => {}); m[k] = P.t[t][k][0]; }
    await c.put(MEMO, json(m));
  })().finally(() => { enCours = null; });
  /* Reçoit la version P. Rend vrai si tout est là. Reprend où il s'était arrêté. */
  let enCours = null; const recoit = (P, suivi) => enCours ||= (async () => {
    const c = await caches.open('estran'), m = await lis(c, MEMO) || {}, complet = !!m['*'], d = complet ? await caches.open('estran-neuf') : c, a = complet ? await lis(d, MEMO) || {} : m; if (complet) await d.delete('./pret.json');
    const N = Object.keys(P.f), F = N.filter(k => m[k] !== P.f[k][0]).sort((x, y) => ORDRE(x) - ORDRE(y)), R = F.filter(k => a[k] !== P.f[k][0]), tot = F.reduce((s, k) => s + P.f[k][1], 0); let faits = tot - R.reduce((s, k) => s + P.f[k][1], 0), i = 0, rate = null, base = R.filter(k => ORDRE(k) < 2).length, n = 0;
    const note = () => d.put(MEMO, json(a)), va = o => { faits += o; suivi?.(faits, tot, !base); }; va(0); if (!complet && R.length) { a['*'] = 0; await note(); }
    await Promise.all(Array.from({ length: 6 }, async () => { for (let k; !rate && (k = R[i++]);) try { await recois(k, P.f[k], d, va); a[k] = P.f[k][0]; if (ORDRE(k) < 2) base--; if (++n % 20 === 0) await note(); } catch (x) { rate = x; } })); await note(); if (rate) throw rate;
    if (complet) await d.put('./pret.json', json(P)); else { a['*'] = 1; a['@'] = P.v; await note(); } return true;
  })().finally(() => { enCours = null; });
  /* Met en place une version entièrement reçue. Si l'appareil s'éteint au milieu, ça reprend au lancement suivant. */
  async function pose() {
    if (!await caches.has('estran-neuf')) return ''; const d = await caches.open('estran-neuf'), P = await lis(d, './pret.json'); if (!P) return ''; const c = await caches.open('estran'), m = {};
    for (const r of await d.keys()) { const k = new URL(r.url).pathname; if (!/\/(pret|gardes)\.json$/.test(k) && k !== new URL('./', location).pathname) await c.put(r, await d.match(r)); } const x = await d.match('./'); if (x) await c.put('./', x);
    for (const k in P.f) m[k] = P.f[k][0]; m['*'] = 1; m['@'] = P.v; await c.put(MEMO, json(m)); await caches.delete('estran-neuf'); return P.v;
  }
  const recharge = v => { if (!v || v === ICI || sessionStorage.getItem('estran.saut') === v) return false; sessionStorage.setItem('estran.saut', v); location.reload(); return true; };

  // ---------- l'appareil : allure.js le reconnaît (type, puce, cœurs, mémoire), puis l'accueil, qui tourne derrière le panneau, donne sa vraie vitesse ----------
  // Au premier lancement et après chaque mise à jour. Un calcul test de la puce ne suffit pas : au repos, une carte de PC rapide paraît dix fois plus lente (mesuré le 23/12/2026).
  const NOTE = 'estran.mesure', jauger = async () => {
    if (typeof Allure === 'undefined' || !Allure.dit) return; petit = Allure.dit();
    let fait = ''; try { fait = localStorage.getItem(NOTE); } catch {} if (fait === ICI + '/3' || !Allure.auto || document.hidden) return;
    const t0 = performance.now(); dis(T('On prend les mesures de votre appareil…'), Allure.dit()); await W(500); await Allure.epreuve(); if (document.hidden) return; try { localStorage.setItem(NOTE, ICI + '/3'); } catch {}
    await W(Math.max(0, 1300 - performance.now() + t0)); dis(T('Le jeu est réglé pour votre appareil.'), Allure.resultat()); await W(1100);
  };
  /* L'accueil tourne derrière le panneau : on attend que ses images s'enchaînent bien avant de proposer « Jouer ». */
  const stable = max => new Promise(r => { const t0 = performance.now(); let l = t0, bon = 0; const pas = t => { bon = t - l < 40 ? bon + 1 : 0; l = t; if (bon > 24 || t - t0 > max) r(); else requestAnimationFrame(pas); }; requestAnimationFrame(pas); setTimeout(r, max + 500); });

  // ---------- lancement ----------
  let lance = null; const ajoute = (t, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(t), o); e.onload = ok; e.onerror = () => { e.remove(); no(Error(o.src || o.href)); }; (t === 'link' ? document.head : document.body).append(e); });
  const jeu = depart => lance ||= (async () => {
    lien(); dis('', ''); const p = v => avance(depart + (100 - depart) * v); p(.1); await W(60); try { localStorage.removeItem('estran.allure'); } catch {} p(.25);
    try { await ajoute('link', { rel: 'stylesheet', href: 'style.css?' + ICI }); p(.4); if (TH) await ajoute('script', { src: `theme-${TH}.js?` + ICI }).catch(() => {}); p(.55); await ajoute('script', { src: 'jeu.js?' + ICI }); } catch { lance = null; dis(T('La mer est coupée. Le jeu n’a pas pu se charger.'), T('Vérifiez le réseau')); lien(T('Réessayer'), () => { lien(); jeu(depart); }); return; }
    new MutationObserver(affiche).observe($('#screen'), { childList: true }); affiche(); if (typeof Allure !== 'undefined' && Allure.dit) petit = Allure.dit(); p(.8); await stable(1800); p(.9); await jauger().catch(() => {}); pret = bouton; p(1);
  })();
  function bouton() {
    const b = q('.cg'), n = q('.cn'); clearInterval(tp); n.style.opacity = 0; b.hidden = false; let maj = ''; try { maj = sessionStorage.getItem('maj'); sessionStorage.removeItem('maj'); sessionStorage.removeItem('estran.saut'); } catch {}
    if (maj === ICI && maj) dis(T('Moonstrand est à jour. Bon vent !'));
    const touche = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; addEventListener('keydown', touche);
    b.onclick = () => { b.onclick = null; removeEventListener('keydown', touche); navigator.vibrate?.(12); setTimeout(() => E.classList.add('part'), 90); setTimeout(() => { cancelAnimationFrame(boucle); E.remove(); suite(); }, 700); };
  }

  // ---------- pendant le jeu : la suite arrive en fond, jamais appliquée au milieu d'une partie ----------
  let neuve = '', etat = '', mot = LG === 'fr' ? 'Mettre à\u00a0jour' : T('Mettre à jour'), prise = false, vuA = 0, range = null;
  const st = document.createElement('style'); st.textContent = '#maj{position:absolute;z-index:5;top:calc(14px + var(--st));right:var(--mg);width:104px;min-height:54px;padding:0;font-size:16px;line-height:1.05;white-space:normal;animation:maj .6s cubic-bezier(.2,1.3,.4,1)}@media(max-height:760px){#maj{top:calc(4px + var(--st))}}@media(min-width:600px){#maj{right:calc(var(--mg) + 142px)}}@keyframes maj{from{opacity:0;transform:translateY(-20px)}}'; document.head.append(st);
  function affiche() {
    const h = $('#screen .home'); let b = $('#maj'); if (!neuve || !h) b?.remove(); else { if (!b) { b = document.createElement('button'); b.id = 'maj'; b.className = 'btn sm pri'; b.onclick = installe; h.style.position = 'relative'; h.append(b); } if (b.textContent !== mot) b.textContent = mot; b.disabled = prise; }
    const g = $('.garde'); if (g && etat) g.textContent = etat; // l'état de la copie se lit dans Paramètres
  }
  const dit = t => { etat = t; affiche(); };
  async function installe() { if (prise) return; prise = true; mot = T('Préparation…'); affiche(); try { if (POSSIBLE) await pose(); sessionStorage.setItem('maj', neuve); } catch {} location.reload(); }
  async function cherche() {
    if (!ICI || prise || neuve || document.hidden || enCours || Date.now() - vuA < 20000) return; vuA = Date.now();
    try { const { v } = await prendre('version.json', 15000), m = POSSIBLE ? await lis(await caches.open('estran'), MEMO) || {} : {}; if (POSSIBLE && navigator.serviceWorker.controller && (v !== ICI || !m['*'])) { const P = await paquet(20000); await recoit(P, (f, t) => dit(T(m['*'] ? 'Mise à jour en cours de copie : {0} %' : 'Jeu en cours de copie : {0} %', Math.floor(f / t * 100)))); dit(COMPLET); if (P.v !== ICI) neuve = P.v; } else if (v !== ICI) neuve = v; else if (POSSIBLE && navigator.serviceWorker.controller && (range !== VEUT().join() || VEUT().some(t => !m[`theme-${t}.js`]))) { await themes(VEUT().some(t => !m[`theme-${t}.js`]) ? await paquet(20000) : null); range = VEUT().join(); } affiche(); } catch { if (etat && etat !== COMPLET) dit(T('Copie en attente du réseau.')); }
  }
  function suite() { setTimeout(cherche, 2500); setInterval(cherche, 300000); addEventListener('online', cherche); document.addEventListener('visibilitychange', cherche); }

  async function depart() {
    if (!POSSIBLE) return jeu(0); const NS = navigator.serviceWorker;
    try { await NS.register('sw.js'); await attends(NS.ready, 6000); if (!NS.controller) await attends(new Promise(r => NS.addEventListener('controllerchange', r, { once: true })), 3000).catch(() => {}); } catch { if (!NS.controller) return jeu(0); }
    if (ICONE) navigator.storage?.persist?.(); avance(4); const c = await caches.open('estran'); if (recharge(await pose())) return; let m = await lis(c, MEMO) || {}; const complet = !!m['*'], fin = () => { if (complet || m['*']) etat = COMPLET; };
    let P; try { if (complet && m['@']) { const { v } = await prendre('version.json', navigator.onLine ? 2500 : 1); if (v === m['@']) { fin(); return recharge(v) || jeu(12); } } P = await paquet(complet ? 5000 : 20000); } catch { P = null; }
    if (!P) { if (complet) { fin(); return jeu(12); } if (navigator.onLine && ICI) return jeu(12); dis(T('Pas de réseau à l’horizon. La première fois, il en faut un peu.'), T('Le chargement reprendra tout seul')); lien(T('Réessayer'), () => location.reload()); addEventListener('online', () => location.reload(), { once: true }); return; }
    const D = performance.now(), Mo = o => NB(o / 1e6), gros = o => T(complet ? 'Mise à jour : {0} Mo' : 'Première installation : {0} Mo', o); let assez = false, coupe = false;
    const suivi = (f, t, base) => { if (lance) return; assez = complet || base; if (!coupe) petit = t ? gros(Mo(t)) : ''; avance(6 + 82 * (t ? f / t : 1)); if (assez && performance.now() - D > 5000 && t - f > 3e6 && q('.cr').hidden) lien(complet ? T('Jouer sans attendre la mise à jour') : T('Jouer sans attendre la fin'), () => jeu(but)); };
    for (let essai = 0; ; essai++) {
      try { await recoit(P, suivi); if (lance) { if (P.v !== ICI) { neuve = P.v; affiche(); } dit(COMPLET); return; } break; }
      catch { if (lance) return; if (complet && !navigator.onLine) { fin(); return jeu(but); } coupe = true; dis(T('Le vent est tombé. On attend que le réseau revienne…'), T('Rien n’est perdu, ça reprend tout seul')); if (assez) lien(T('Jouer quand même'), () => jeu(but)); await Promise.race([W(Math.min(30000, 3000 * 2 ** essai)), new Promise(r => addEventListener('online', r, { once: true }))]); if (lance) return; coupe = false; dis(''); try { P = await prendre('paquet.json', 15000); } catch {} }
    }
    lien(); petit = ''; m['*'] = 1; if (complet) try { sessionStorage.setItem('maj', P.v); } catch {} await pose(); if (recharge(P.v)) return; fin(); return jeu(88);
  }

  // ---------- plein écran sur Android : ni barre d'état, ni barre de navigation, ni barre d'adresse ----------
  // Un navigateur ne l'accorde qu'après un toucher : « Jouer », ou le premier toucher où que ce soit. S'il est perdu (retour, autre application, clavier), le toucher suivant le remet.
  // Le jeu installé démarre déjà ainsi quand son manifeste est à jour (display_override). L'iPhone n'est pas concerné.
  if (ANDROID && document.fullscreenEnabled) {
    let refus = 0; const champ = e => !!e?.matches?.('input:not([type=range]):not([type=checkbox]),textarea,select,[contenteditable]'), deja = () => document.fullscreenElement || matchMedia('(display-mode:fullscreen)').matches;
    addEventListener('pointerup', e => { if (refus < 3 && !champ(e.target) && !deja()) setTimeout(() => { // après le clic : le jeu a fini de traiter le toucher
      if (!deja() && !champ(document.activeElement)) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { refus = 0; }, () => { refus++; });
    }, 80); }, true);
  }

  // ---------- à l'écran dès que le panneau est là ----------
  phrase(); tp = setInterval(phrase, 3400); requestAnimationFrame(dessine);
  const images = ['panneau', 'logo', 'bouton', 'barque', 'eau', 'verre', innerWidth > innerHeight ? 'fond_l' : 'fond_p'].map(n => { const i = new Image(), t = TH && !/^(barque|eau|verre)$/.test(n); i.src = `charge/${t ? TH + '/' : ''}${n}.webp`; return i.decode().catch(() => { if (t) E.classList.remove(TH); }); }); // une image du thème manque : tout le panneau reprend son aspect d'origine
  Promise.race([Promise.all(images), W(4000)]).then(() => { E.classList.add('la'); return depart(); }).catch(e => { console.error(e); jeu(but); });
  window.Chargement = { get garde() { return etat; }, get etat() { return { but, vu, fini, neuve, lance: !!lance }; } };
})();
