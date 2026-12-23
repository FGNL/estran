// Propre au site hébergé : écran de chargement, copie complète du jeu sur l'appareil, mises à jour. Le jeu (style.css, jeu.js) n'est lancé que d'ici.
// Rien n'est mélangé : une nouvelle version est reçue à part (cache « estran-neuf »), chaque fichier vérifié, puis elle remplace l'ancienne d'un coup.
(() => {
  const ICI = document.querySelector('meta[name=estran-version]')?.content || '', $ = s => document.querySelector(s), W = ms => new Promise(r => setTimeout(r, ms)), NEUF = { cache: 'no-store', headers: { 'X-Neuf': '1' } };
  const E = $('#charge'), q = s => E.querySelector(s), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, POSSIBLE = 'serviceWorker' in navigator && 'caches' in window, ICONE = navigator.standalone || matchMedia('(display-mode:standalone)').matches;
  const JOUR = new Date(), NOEL = JOUR > new Date(2026, 11, 24, 20) && JOUR < new Date(2027, 0, 1, 6);

  // ---------- phrases ----------
  const PHRASES = ['On gonfle les vagues à la bouche…', 'On réveille les marmottes. Doucement.', 'On compte les grains de sable. On en était à combien ?', 'On demande à la marée de patienter…', 'On apprend aux crabes à marcher droit…', 'On repasse les voiles, pli par pli…', 'On cherche la clé du casier. Elle est dans le casier.', 'On cire la moustache du capitaine…', 'On négocie avec un goéland pour récupérer les frites…', 'On mélange les cartes. Une mouette surveille.', 'On remonte le phare. Il était en kit.', 'On sale la mer à la main…', 'On fait goûter la soupe au kraken. Il en reprend.', 'On accorde les cornes de brume…', 'On peigne les algues dans le bon sens…', 'On démêle huit tentacules et un lacet…', 'On explique les règles à un bigorneau. C’est long.', 'On vérifie que l’eau est bien mouillée…', 'On rebouche la barque. Encore.', 'On polit les perles, on n’en croque aucune…', 'On apprend le mot « babord » aux moussaillons. L’autre droite !', 'On souffle dans un coquillage. Personne ne répond.', 'On range la tempête dans son tiroir…', 'On retrouve la jambe de bois. Elle flottait.', 'On paie la sirène en heures supplémentaires…', 'On chatouille une huître pour voir sa perle…', 'On met la lune en place pour la marée haute…', 'On demande son chemin à une étoile de mer. Cinq réponses.', 'On sèche les poissons. Ils ne comprennent pas pourquoi.', 'On enlève le sable des chaussettes. De toutes.', 'On cherche l’horizon. Il recule.', 'On fait croire au leviathan que c’est complet…'].map(t => t.replace('babord', 'bâbord').replace('leviathan', 'léviathan'));
  if (NOEL) PHRASES.unshift('On décroche les guirlandes du mât. Non, on les raccroche.', 'On met un bonnet au phare…', 'On emballe un crabe. Il refuse le ruban.', 'On laisse une carotte pour les hippocampes…', 'On cherche la cheminée du bateau pour le Père Noël…');
  let vues = [], fixe = 0, tp = 0;
  const texte = t => { const p = q('.ct'); if (p.textContent === t) return; if (!p.textContent) { p.textContent = t; return; } p.classList.add('f'); setTimeout(() => { p.textContent = t; p.classList.remove('f'); }, 250); };
  const phrase = () => { if (fixe) return; if (!vues.length) vues = PHRASES.map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]); texte(vues.pop()); };
  const dis = (t, note = '') => { fixe = t ? 1 : 0; if (t) texte(t); else phrase(); petit = note; };

  // ---------- jauge : la mer remplit le tube, la barque la suit ----------
  let but = 0, vu = 0, petit = '', fini = false, boucle = 0, dt0 = 0; const J = q('.cj canvas'), g = J.getContext('2d'), B = q('.cb'), bulles = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), r: .4 + Math.random(), v: .15 + Math.random() * .3 }));
  const avance = v => { but = Math.max(but, Math.min(100, v)); };
  function dessine(t) {
    boucle = requestAnimationFrame(dessine); const dt = Math.min(60, t - dt0) / 1000; dt0 = t; vu += Math.max(Math.min(but - vu, dt * 14), (but - vu) * Math.min(1, dt * 5)); if (but - vu < .15) vu = but;
    const b = J.getBoundingClientRect(), z = Math.min(2, devicePixelRatio || 1), w = Math.round(b.width * z), h = Math.round(b.height * z); if (!w) return; if (J.width !== w || J.height !== h) { J.width = w; J.height = h; }
    const T = calme ? 0 : t / 1000, X = w * (.02 + .98 * vu / 100), y0 = h * .2, onde = (x, k) => y0 + h * (.055 * Math.sin(x / h * 1.7 - T * 2.6 + k) + .03 * Math.sin(x / h * 3.9 + T * 1.7 + k * 2)); g.clearRect(0, 0, w, h);
    const corps = (k, d, f) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= X + 3; x += 4) { const u = Math.max(0, (x - X + h * .55) / (h * .55)); g.lineTo(Math.min(x, X), onde(x, k) + d + (h - y0) * (vu > 99.5 ? 0 : u ** 3)); } g.lineTo(X, h); g.closePath(); g.fillStyle = f; g.fill(); };
    const eau = g.createLinearGradient(0, y0, 0, h); eau.addColorStop(0, '#5fd6c6'); eau.addColorStop(.3, '#1f9a9c'); eau.addColorStop(1, '#0a4a5c'); corps(1.6, -h * .05, '#2a8f94aa'); corps(0, 0, eau);
    g.save(); g.clip(); for (const p of bulles) { p.y -= p.v * dt * (calme ? 0 : 1); if (p.y < .22) { p.y = 1.05; p.x = Math.random(); } g.beginPath(); g.arc(p.x * X, p.y * h, p.r * h * .035, 0, 7); g.fillStyle = '#d8fff766'; g.fill(); } for (let i = 0; i < 5; i++) { const x = ((i / 5 + T * .035) % 1) * X; g.fillStyle = '#c9fff018'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + h * .5, y0); g.lineTo(x + h * .1, h); g.lineTo(x - h * .3, h); g.fill(); } g.restore();
    g.beginPath(); for (let x = 0; x <= X - h * .2; x += 4) g[x ? 'lineTo' : 'moveTo'](x, onde(x, 0)); g.strokeStyle = '#eafff6d0'; g.lineWidth = h * .055; g.lineCap = 'round'; g.stroke();
    if (vu < 99.5) for (let i = 0; i < 9; i++) { const u = (i * .37 + T * .9) % 1; g.beginPath(); g.arc(X - h * (.1 + u * .9), y0 + h * (.05 + .16 * Math.sin(i * 5 + T * 3) + .1), h * (.09 * (1 - u) + .015), 0, 7); g.fillStyle = `rgba(240,255,250,${.75 * (1 - u)})`; g.fill(); } // écume du sillage
    const pas = b.width * (.05 + .82 * vu / 100); B.style.transform = `translate(${pas.toFixed(1)}px,${(calme ? 0 : Math.sin(T * 2.4) * b.height * .05).toFixed(1)}px) rotate(${(calme ? 0 : Math.sin(T * 1.9) * 4 - (but > vu + 1 ? 3 : 0)).toFixed(2)}deg)`;
    const n = q('.cn'), v = Math.floor(vu); if (n.dataset.v !== v + petit) { n.dataset.v = v + petit; n.textContent = `${v} %`; if (petit) { const s = document.createElement('small'); s.textContent = petit; n.append(s); } q('.cj').setAttribute('aria-valuenow', v); }
    if (!fini && vu >= 100 && pret) { fini = true; pret(); } if (flocons) neige(dt, z);
  }
  let pret = null, flocons = NOEL && !calme ? Array.from({ length: 60 }, () => [Math.random(), Math.random(), .5 + Math.random()]) : null;
  function neige(dt, z) { const c = q('.cf'), k = c.getContext('2d'); c.hidden = false; const w = c.width = innerWidth * z, h = c.height = innerHeight * z; k.fillStyle = '#fffc'; for (const f of flocons) { f[1] += dt * .05 * f[2]; f[0] += dt * .012 * Math.sin(f[1] * 9 + f[2] * 20); if (f[1] > 1.02) { f[1] = -.02; f[0] = Math.random(); } k.beginPath(); k.arc(f[0] * w, f[1] * h, f[2] * 1.7 * z, 0, 7); k.fill(); } }
  const lien = (t, f) => { const r = q('.cr'); r.hidden = !t; if (t) { r.textContent = t; r.onclick = f; } };

  // ---------- copie sur l'appareil ----------
  const json = (x, o) => new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' }, ...o }), MEMO = './gardes.json', lis = async (c, k) => { try { const r = await c.match(k); return r ? await r.json() : null; } catch { return null; } };
  const attends = (p, ms) => ms ? Promise.race([p, W(ms).then(() => { throw Error('délai'); })]) : p, prendre = async (u, ms) => { const r = await attends(fetch(u + '?' + Date.now(), NEUF), ms); if (!r.ok) throw Error(r.status); return attends(r.json(), ms); };
  const ORDRE = k => /^charge\//.test(k) ? 0 : /^(\.\/|jeu\.js|style\.css|site\.js)$|^polices/.test(k) ? 1 : 2; // de quoi jouer d'abord, le reste ensuite
  async function recois(k, [hash, poids], c, note) { // un fichier, vérifié avant d'être rangé
    for (let e = 0; ; e++) { let lu = 0; try {
      const r = await attends(fetch(k + '?h=' + hash, NEUF), 30000); if (!r.ok) throw Error(r.status); const T = r.headers.get('Content-Type') || '', P = [], L = r.body?.getReader?.();
      if (L) for (;;) { const { done, value } = await attends(L.read(), 30000); if (done) break; P.push(value); lu += value.length; note(value.length); } else { const x = new Uint8Array(await r.arrayBuffer()); P.push(x); note(lu = x.length); }
      const F = new Blob(P, { type: T }); if (crypto.subtle) { const s = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await F.arrayBuffer())).slice(0, 8), x => x.toString(16).padStart(2, '0')).join(''); if (s !== hash) throw Error('fichier abîmé : ' + k); }
      await c.put(k, new Response(F, { headers: { 'Content-Type': T } })); note(poids - lu); return true;
    } catch (x) { note(-lu); if (e >= 2 || !navigator.onLine) throw x; await W(600 * 3 ** e); } }
  }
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

  // ---------- finesse de l'image : la puce graphique est mesurée une fois, quand rien d'autre ne travaille (fonction reprise d'allure.js) ----------
  function mesure() {
    try { if (localStorage.getItem('estran.allure') || JSON.parse(localStorage.getItem('estran.opt') || '{}').img) return;
      const c = document.createElement('canvas'), N = 384; c.width = c.height = N; const g = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }), p = g.createProgram();
      for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, 'precision highp float;uniform float u;void main(){vec2 p=gl_FragCoord.xy*.013+u;float s=0.;for(int i=0;i<48;i++){p=fract(p*vec2(1.234,1.456)+.17);p+=dot(p,p+4.32);s+=fract(p.x*p.y);}gl_FragColor=vec4(fract(s));}']]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }
      g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, N, N);
      const u = g.getUniformLocation(p, 'u'), px = new Uint8Array(4), tour = k => { const t = performance.now(); for (let i = 0; i < k; i++) { g.uniform1f(u, i * .37); g.drawArrays(g.TRIANGLES, 0, 3); } g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - t; };
      tour(1); let k = 4, t = tour(k); while (t < 12 && k < 256) { k *= 2; t = tour(k); } if (t < 60) t = Math.min(t, tour(k), tour(k)); g.getExtension('WEBGL_lose_context')?.loseContext(); const m = t / k * 1e6 / (N * N);
      localStorage.setItem('estran.allure', JSON.stringify({ n: m < .25 ? 0 : m < .8 ? 1 : 2, t: Date.now() })); // iPhone 14 : 0,1 ; iPad lent : 0,4 ; 0,8 est estimé
    } catch {}
  }
  /* L'accueil tourne derrière le panneau : on attend que ses images s'enchaînent bien avant de proposer « Jouer ». */
  const stable = max => new Promise(r => { const t0 = performance.now(); let l = t0, bon = 0; const pas = t => { bon = t - l < 40 ? bon + 1 : 0; l = t; if (bon > 24 || t - t0 > max) r(); else requestAnimationFrame(pas); }; requestAnimationFrame(pas); setTimeout(r, max + 500); });

  // ---------- lancement ----------
  let lance = null; const ajoute = (t, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(t), o); e.onload = ok; e.onerror = () => { e.remove(); no(Error(o.src || o.href)); }; (t === 'link' ? document.head : document.body).append(e); });
  const jeu = depart => lance ||= (async () => {
    lien(); dis('', ''); const p = v => avance(depart + (100 - depart) * v); p(.1); await W(60); mesure(); p(.25);
    try { await ajoute('link', { rel: 'stylesheet', href: 'style.css?' + ICI }); p(.55); await ajoute('script', { src: 'jeu.js?' + ICI }); } catch { lance = null; dis('La mer est coupée. Le jeu n’a pas pu se charger.', 'Vérifiez le réseau'); lien('Réessayer', () => { lien(); jeu(depart); }); return; }
    new MutationObserver(affiche).observe($('#screen'), { childList: true }); affiche(); p(.8); await stable(1800); pret = bouton; p(1);
  })();
  function bouton() {
    const b = q('.cg'), n = q('.cn'); clearInterval(tp); n.style.opacity = 0; b.hidden = false; let maj = ''; try { maj = sessionStorage.getItem('maj'); sessionStorage.removeItem('maj'); sessionStorage.removeItem('estran.saut'); } catch {}
    if (maj === ICI && maj) dis('Estran est à jour. Bon vent !');
    const touche = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; addEventListener('keydown', touche);
    b.onclick = () => { b.onclick = null; removeEventListener('keydown', touche); navigator.vibrate?.(12); setTimeout(() => E.classList.add('part'), 90); setTimeout(() => { cancelAnimationFrame(boucle); E.remove(); suite(); }, 700); };
  }

  // ---------- pendant le jeu : la suite arrive en fond, jamais appliquée au milieu d'une partie ----------
  let neuve = '', etat = '', mot = 'Mettre à\u00a0jour', prise = false, vuA = 0;
  const st = document.createElement('style'); st.textContent = '#maj{position:absolute;z-index:5;top:calc(14px + var(--st));right:var(--mg);width:104px;min-height:54px;padding:0;font-size:16px;line-height:1.05;white-space:normal;animation:maj .6s cubic-bezier(.2,1.3,.4,1)}@media(max-height:760px){#maj{top:calc(4px + var(--st))}}@media(min-width:600px){#maj{right:calc(var(--mg) + 142px)}}@keyframes maj{from{opacity:0;transform:translateY(-20px)}}'; document.head.append(st);
  function affiche() {
    const h = $('#screen .home'); let b = $('#maj'); if (!neuve || !h) b?.remove(); else { if (!b) { b = document.createElement('button'); b.id = 'maj'; b.className = 'btn sm pri'; b.onclick = installe; h.style.position = 'relative'; h.append(b); } if (b.textContent !== mot) b.textContent = mot; b.disabled = prise; }
    const p = $('#screen .pied'); if (!p || !etat) return; let e = $('#garde'); if (!e) { e = document.createElement('p'); e.id = 'garde'; e.style.width = '100%'; p.append(e); } if (e.textContent !== etat) e.textContent = etat;
  }
  const dit = t => { etat = t; affiche(); };
  async function installe() { if (prise) return; prise = true; mot = 'Préparation…'; affiche(); try { if (POSSIBLE) await pose(); sessionStorage.setItem('maj', neuve); } catch {} location.reload(); }
  async function cherche() {
    if (!ICI || prise || neuve || document.hidden || enCours || Date.now() - vuA < 20000) return; vuA = Date.now();
    try { const { v } = await prendre('version.json', 15000), m = POSSIBLE ? await lis(await caches.open('estran'), MEMO) || {} : {}; if (POSSIBLE && navigator.serviceWorker.controller && (v !== ICI || !m['*'])) { const P = await prendre('paquet.json', 20000); await recoit(P, (f, t) => dit(`${m['*'] ? 'Mise à jour' : 'Jeu'} en cours de copie : ${Math.floor(f / t * 100)} %`)); dit('Jeu complet gardé sur cet appareil, jouable sans réseau.'); if (P.v !== ICI) neuve = P.v; } else if (v !== ICI) neuve = v; affiche(); } catch { if (etat && !/complet/.test(etat)) dit('Copie en attente du réseau.'); }
  }
  function suite() { setTimeout(cherche, 2500); setInterval(cherche, 300000); addEventListener('online', cherche); document.addEventListener('visibilitychange', cherche); }

  async function depart() {
    if (!POSSIBLE) return jeu(0); const NS = navigator.serviceWorker;
    try { await NS.register('sw.js'); await attends(NS.ready, 6000); if (!NS.controller) await attends(new Promise(r => NS.addEventListener('controllerchange', r, { once: true })), 3000).catch(() => {}); } catch { if (!NS.controller) return jeu(0); }
    if (ICONE) navigator.storage?.persist?.(); avance(4); const c = await caches.open('estran'); if (recharge(await pose())) return; let m = await lis(c, MEMO) || {}; const complet = !!m['*'], fin = () => { if (complet || m['*']) etat = 'Jeu complet gardé sur cet appareil, jouable sans réseau.'; };
    let P; try { if (complet && m['@']) { const { v } = await prendre('version.json', navigator.onLine ? 2500 : 1); if (v === m['@']) { fin(); return recharge(v) || jeu(12); } } P = await prendre('paquet.json', complet ? 5000 : 20000); } catch { P = null; }
    if (!P) { if (complet) { fin(); return jeu(12); } if (navigator.onLine && ICI) return jeu(12); dis('Pas de réseau à l’horizon. La première fois, il en faut un peu.', 'Le chargement reprendra tout seul'); lien('Réessayer', () => location.reload()); addEventListener('online', () => location.reload(), { once: true }); return; }
    const D = performance.now(), Mo = o => (o / 1e6).toFixed(o < 1e7 ? 1 : 0).replace('.', ','), gros = () => complet ? 'Mise à jour' : 'Première installation'; let assez = false, coupe = false;
    const suivi = (f, t, base) => { if (lance) return; assez = complet || base; if (!coupe) petit = t ? `${gros()} : ${Mo(t)} Mo` : ''; avance(6 + 82 * (t ? f / t : 1)); if (assez && performance.now() - D > 5000 && t - f > 3e6 && q('.cr').hidden) lien(complet ? 'Jouer sans attendre la mise à jour' : 'Jouer sans attendre la fin', () => jeu(but)); };
    for (let essai = 0; ; essai++) {
      try { await recoit(P, suivi); if (lance) { if (P.v !== ICI) { neuve = P.v; affiche(); } dit('Jeu complet gardé sur cet appareil, jouable sans réseau.'); return; } break; }
      catch { if (lance) return; if (complet && !navigator.onLine) { fin(); return jeu(but); } coupe = true; dis('Le vent est tombé. On attend que le réseau revienne…', 'Rien n’est perdu, ça reprend tout seul'); if (assez) lien('Jouer quand même', () => jeu(but)); await Promise.race([W(Math.min(30000, 3000 * 2 ** essai)), new Promise(r => addEventListener('online', r, { once: true }))]); if (lance) return; coupe = false; dis(''); try { P = await prendre('paquet.json', 15000); } catch {} }
    }
    lien(); petit = ''; m['*'] = 1; if (complet) try { sessionStorage.setItem('maj', P.v); } catch {} await pose(); if (recharge(P.v)) return; fin(); return jeu(88);
  }

  // ---------- à l'écran dès que le panneau est là ----------
  phrase(); tp = setInterval(phrase, 3400); requestAnimationFrame(dessine);
  const images = ['panneau', 'logo', 'bouton', 'barque', innerWidth > innerHeight ? 'fond_l' : 'fond_p'].map(n => { const i = new Image(); i.src = `charge/${n}.webp`; return i.decode().catch(() => {}); });
  Promise.race([Promise.all(images), W(4000)]).then(() => { E.classList.add('la'); return depart(); }).catch(e => { console.error(e); jeu(but); });
  window.Chargement = { get etat() { return { but, vu, fini, neuve, lance: !!lance }; } };
})();
