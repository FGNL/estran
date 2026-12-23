// ESSAI PRIVÉ, à ne jamais mettre en ligne : test de fluidité à lancer sur un vrai appareil.
(() => {
  const $ = s => document.querySelector(s), W = ms => new Promise(r => setTimeout(r, ms)), css = (e, s) => { e.style.cssText = s; return e; }, mk = (t, s, h = '') => { const e = css(document.createElement(t), s); e.innerHTML = h; return e; };
  const jusqua = async (f, max = 40000) => { const t = performance.now(); while (!f()) { if (performance.now() - t > max) throw Error('trop long'); await W(60); } };
  const POLICE = 'font:500 16px/1.3 "Alegreya Sans",sans-serif;color:#fff3dc;';
  let D = null; // relevé en cours
  const tic = t => { if (D) { if (D.l) D.d.push(t - D.l); D.l = t; } requestAnimationFrame(tic); }; requestAnimationFrame(tic);
  async function mesure(nom, f, gl) { // une scène : la durée de chaque image pendant f
    etat.textContent = `Mesure en cours : ${nom}`; D = { d: [], l: 0 }; const px = window.__g?.px || 0, t = performance.now(); let err = ''; try { await f(); } catch (e) { err = e.message; }
    const d = D.d; D = null; const s = d.slice().sort((a, b) => a - b), T = d.reduce((a, b) => a + b, 0); const r = { nom, err, ips: Math.round(d.length / T * 1000) || 0, p95: Math.round(s[s.length * .95 | 0] || 0), pire: Math.round(s[s.length - 1] || 0), sacc: Math.round(1000 * d.filter(x => x > 34).length / d.length) / 10, duree: Math.round(performance.now() - t) }; if (window.__g) r.mpx = (__g.px - px) / 1e6 / d.length; R.push(r); return r;
  }
  let caches = 0, coupes = []; document.addEventListener('visibilitychange', () => { if (document.hidden) caches++; }); { const g = HTMLCanvasElement.prototype.getContext, vus = new WeakSet(); HTMLCanvasElement.prototype.getContext = function (t, ...a) { const x = g.call(this, t, ...a); if (/webgl/.test(t) && !vus.has(this)) { vus.add(this); suis(this); } return x; }; }
  const suis = c => c.addEventListener('webglcontextlost', () => { if (c.width !== 384 && c.id !== 'casse') coupes.push(`${c.id || c.className || 'relief'} pendant ${etat.textContent.split(' : ')[1] || 'départ'}`); });
  const R = [], etat = mk('p', POLICE + 'position:fixed;left:0;right:0;top:max(6px,env(safe-area-inset-top));margin:0 auto;width:max-content;max-width:92vw;padding:3px 14px;border-radius:14px;background:#000a;z-index:90;pointer-events:none;font-size:14px');
  const range = () => { UI.prise.G = null; $('#game').hidden = true; $('#modal').hidden = true; document.querySelectorAll('.tip,.say').forEach(e => e.remove()); };
  const defile = async ms => { const e = $('#screen'), t0 = performance.now(); let s = 1, l = t0; while (performance.now() - t0 < ms) { const n = performance.now(); e.scrollTop += s * (n - l) * .9; l = n; if (e.scrollTop + e.clientHeight >= e.scrollHeight - 2) s = -1; if (e.scrollTop <= 0) s = 1; await new Promise(r => requestAnimationFrame(r)); } };
  const carte = (id, o) => ({ u: ++__estran.G.uid, id, o, a: 3, h: 4, m: 5, k: 0, z: 0, s: 0, n: 0, x: 0, dd: 0 });
  async function duel() {
    UI.launch({ mode: 'duel', h0: 'orage', h1: 'braise', lvl: 0, tide: 0 }); await jusqua(() => $('#modal:not([hidden]) .btn')); await W(500); $('#modal .btn').click(); await jusqua(() => !__estran.busy && __estran.G?.act === 0, 60000); plateau(5); Fin.chauffe(['braise', 'abysse']); await Fin.attente; Legendes.chauffe(['cinabre']); for (let i = 0, c = 0; i < 300 && c < 25; i++) { await W(100); c = Fin.pret && Legendes.etat === 2 && !Fin.pris ? c + 1 : 0; }
  }
  const plateau = n => { const G = __estran.G, q = G.P[0]; q.mana = q.mx = 10; q.hand = ['golem', 'boulet', 'crabe', 'carto', 'torpille'].map(id => ({ u: ++G.uid, id, d: 0 })); const L = ['tortue', 'golem', 'crabe', 'carto', 'tortue'].slice(0, n); G.P[1].board = L.map(i => carte(i, 1)); q.board = L.slice(0, Math.max(0, n - 1)).map(i => carte(i, 0)); G.P[1].hp = 30; G.P[0].hp = 30; document.querySelectorAll('.tip,.say').forEach(e => e.remove()); __estran.sync(); };
  const calme = async () => { await jusqua(() => !__estran.busy, 30000); await W(200); };
  const roll = Arch.roll; let force = 0; Arch.roll = (c, rnd = Math.random, or = 0) => { if (!force) return roll(c, rnd, or); force = 0; for (let i = 0; i < 900; i++) { const t = JSON.parse(JSON.stringify(c)); t.dry = 39; const L = roll(t, rnd, or); if (L.some(r => Arch.EXP.find(x => x.id === r.id).rar === 'l')) { Object.assign(c, t); return L; } } return roll(c, rnd, or); };
  const SC = [
    ['Accueil', async () => { range(); UI.home(); await W(400); }, () => W(4000)],
    ['Choix du capitaine', async () => { UI.home(); $('#du').click(); await W(500); }, () => W(3000)],
    ['Collection, en défilant', async () => { UI.home(); Archipel.collection(); await W(900); }, () => defile(4000)],
    ['Carte marine', async () => { UI.store.set('run', CarteR.neuf('orage')); Traversee.accueil(); await W(1500); }, () => defile(3500)],
    ['Casier légendaire', async () => { range(); UI.col.cas = 5; UI.col.or = 0; force = 1; Archipel.open(); await W(3500); }, async () => { for (let i = 0; i < 3; i++) { $('#cs')?.click(); await W(420); } await jusqua(() => $('.donne'), 20000); await W(2500); }],
    ['Duel, plateau plein', async () => { range(); await duel(); }, () => W(5000)],
    ['Arrivée d’une légendaire', async () => { plateau(3); __estran.G.P[0].hand = [{ u: ++__estran.G.uid, id: 'cinabre', d: 0 }]; __estran.sync(); await W(600); }, async () => { __estran.doAct({ t: 'play', u: __estran.G.P[0].hand[0].u }); await W(3200); await calme(); }],
    ['Mort du capitaine (feu)', async () => { plateau(3); await W(600); }, async () => { await Fin.coule([1], 'braise', { mots: 'Je reviendrai avec la marée.' }); $('#game').classList.remove('coule1'); }],
    ['Mort du capitaine (abysses)', async () => { plateau(3); await W(600); }, async () => { await Fin.coule([1], 'abysse', { mots: 'Je reviendrai avec la marée.' }); $('#game').classList.remove('coule1'); }],
  ];
  async function lance() {
    fen.remove(); R.length = 0; document.body.append(etat); const garde = { ...localStorage }; UI.opt.fast = 0; let veille; try { veille = await navigator.wakeLock?.request('screen'); } catch {}
    if (!window.SEUL) { etat.textContent = 'Le jeu choisit la finesse de l’image'; range(); UI.home(); await W(9000); } Allure.etalon();
    for (const [n, avant, f] of SC) { if (window.SEUL && !SEUL.some(x => n.startsWith(x))) continue; etat.textContent = `Préparation : ${n}`; try { await avant(); } catch (e) { R.push({ nom: n, err: e.message }); continue; } await mesure(n, f); }
    veille?.release?.(); etat.remove(); range(); try { localStorage.clear(); for (const k in garde) localStorage.setItem(k, garde[k]); } catch {} UI.home(); window.MES = R; bilan();
  }
  const juge = r => r.err ? ['à revoir', '#ff9b8a'] : r.ips >= 50 && r.sacc < 4 ? ['fluide', '#8fe0a8'] : r.ips >= 28 && r.sacc < 25 ? ['correct', '#ffd98a'] : ['saccade', '#ff9b8a'];
  function bilan() {
    const e = $('#sea'), info = `${innerWidth}×${innerHeight}, écran ×${devicePixelRatio}, mer ×${(e.width / innerWidth).toFixed(2)}, relief ${Relief.on ? Relief.level : 'arrêté'}, image ${['belle', 'légère', 'très légère'][Allure.n]}${Allure.bride ? ' (bridé à 30)' : ''}, puce ${Allure.cout.toFixed(2)}, page quittée ${caches} fois, animations ${UI.calm ? 'RÉDUITES' : Mouvement.reduit ? 'complètes, forcées' : 'complètes'}, 3D coupée : ${coupes.length ? coupes.join(' ; ') : 'jamais'}${matchMedia('(display-mode: standalone)').matches || navigator.standalone ? ', icône' : ''}`;
    const txt = () => `Test Estran\n${info}\n${navigator.userAgent.replace(/.*?\((.*?)\).*?(Version\/[\d.]+|Chrome\/[\d.]+|Firefox\/[\d.]+)?.*/, '$1 $2')}\n` + R.map(r => `${r.nom} : ${r.err || `${r.ips} images/s, pire ${r.pire} ms, ${r.sacc} % de saccades`}`).join('\n');
    fen.innerHTML = `<div style="${BOITE}"><h2 style="margin:0;font-size:26px">Résultats</h2><table style="width:100%;border-collapse:collapse;font-size:15px;text-align:left">${R.map(r => { const [j, c] = juge(r); return `<tr style="border-top:1px solid #fff2"><td style="padding:5px 4px">${r.nom}</td><td style="white-space:nowrap;padding:5px 4px">${r.err ? '' : r.ips + ' img/s'}</td><td style="color:${c};font-weight:700">${j}</td></tr>`; }).join('')}</table><small style="opacity:.8">${info}</small><button class="btn pri" id="mcop">Copier les résultats</button><button class="btn" id="mre">Recommencer</button><button class="btn" id="mjeu">Jouer</button></div>`; document.body.append(fen);
    $('#mre').onclick = lance; $('#mjeu').onclick = () => fen.remove(); $('#mcop').onclick = async ev => { try { await navigator.clipboard.writeText(txt()); ev.target.textContent = 'Copié'; } catch { const a = mk('textarea', 'width:100%;height:150px;font-size:12px'); a.value = txt(); ev.target.replaceWith(a); a.select(); } }; window.MTXT = txt();
  }
  const BOITE = POLICE.replace(/"/g, "'") + 'max-width:480px;width:100%;margin:auto;display:grid;gap:12px;text-align:center;padding:18px 14px;border-radius:16px;background:#0b1f26f7;border:2px solid #b98439', fen = mk('div', 'position:fixed;inset:0;z-index:91;display:flex;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 12px 14px;background:#02090ccc');
  fen.innerHTML = `<div style="${BOITE}"><h2 style="margin:0;font-size:28px">Test de fluidité</h2><p style="margin:0">Le jeu va dérouler neuf scènes tout seul, pendant une à deux minutes. Laissez l’écran allumé et ne touchez à rien. Les résultats s’affichent à la fin.</p><p style="margin:0">Coupez le mode économie d’énergie : il limite l’iPhone à 30 images par seconde.</p><button class="btn pri" id="mgo">Lancer le test</button></div>`;
  document.body.append(fen); $('#mgo').onclick = lance; window.MESURE = lance;
})();
