{
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const RUCH = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const CW = {}; for (const T of [...TRENINGI, ROZCIAGANIE]) for (const c of T.cw) CW[c.id] = { ...c, T };
const IK = { wstecz: '<path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>', dom: '<path d="M12 3L2.5 11.5H5V21h5v-6h4v6h5v-9.500h2.500z" fill="currentColor"/>', duze: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', strz: '<path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', ok: '<path d="M4 12l6 6L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  gw: '<path d="M12 1.500l3.200 6.900 7.500.9-5.500 5.200 1.400 7.400L12 18.200l-6.600 3.700 1.400-7.400L1.300 9.300l7.500-.9z" fill="currentColor"/>',
  pilka: '<circle cx="12" cy="12" r="10.5" fill="#fff" stroke="#14204f"/><path d="M12 7l4.7 3.4-1.8 5.6H9.1L7.3 10.4zM12 7V2M16.7 10.4l5-1.6M14.9 16l3 4M9.1 16l-3 4M7.3 10.4l-5-1.6" fill="#14204f" stroke="#14204f" stroke-width="1.3"/>' };
const ik = (n, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${IK[n]}</svg>`;
const odmiana = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;

/* Zapis: tylko w tej przeglądarce */
const KLUCZ = 'trening-domowy-1';
let pamiec = { gracze: [], kto: null, dzwiek: true, tempo: {} }, trwale = true;
try { const z = JSON.parse(localStorage.getItem(KLUCZ)); if (z && Array.isArray(z.gracze)) pamiec = { ...pamiec, ...z }; } catch { trwale = false; }
try { navigator.storage?.persist?.().catch(() => {}); } catch {}
// Druga karta albo powrót do aplikacji po czasie: bierzemy najnowszy zapis, żeby stara karta nie skasowała postępów
let dzisBylo;
function odswiez() {
  let z = null; try { z = JSON.parse(localStorage.getItem(KLUCZ)); } catch {}
  const nowe = z && Array.isArray(z.gracze) && JSON.stringify(z) !== JSON.stringify(pamiec), dz = dzisBylo !== data();
  if (nowe) pamiec = { ...pamiec, ...z }; if (dz) Object.assign(KAL, { m: 0, dz: null, prz: null });
  if ((nowe || dz) && box.hidden && !szkic) rysuj(true);
}
const zapisz = () => { try { localStorage.setItem(KLUCZ, JSON.stringify(pamiec)); trwale = true; } catch { trwale = false; } };
const ja = () => pamiec.gracze.find(g => g.id === pamiec.kto), look = () => ja()?.look || DOMYSLNY;
const data = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dzien = d => ja()?.dni[d || data()] || { cw: [], tr: [] };
function zalicz(rodzaj, id) {
  const g = ja(); if (!g) return; const d = g.dni[data()] ||= { cw: [], tr: [] };
  if (!d[rodzaj].includes(id)) { d[rodzaj].push(id); zapisz(); }
  // Wszystkie ćwiczenia z bloku zrobione jednego dnia, nawet po kolei, to cały trening
  const T = rodzaj === 'cw' && CW[id].T; if (T && T.cw.every(c => d.cw.includes(c.id))) zalicz('tr', T.id);
}
function staty(g) {
  const s = { gw: 0, tren: 0, rozc: 0, ile: {}, rozne: 0 }, r = new Set();
  for (const d of Object.values(g?.dni || {})) {
    d.cw.forEach(i => s.ile[i] = (s.ile[i] || 0) + 1); s.gw += d.cw.length + d.tr.length * 5;
    d.tr.forEach(t => t === 'rozciaganie' ? s.rozc++ : (s.tren++, r.add(t)));
  }
  s.rozne = r.size; return s;
}
function wTygodniu() {
  const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); let n = 0;
  for (let i = 0; i < 7; i++) { if (dzien(data(d)).tr.some(t => t !== 'rozciaganie')) n++; d.setDate(d.getDate() + 1); }
  return n;
}

/* Kalendarz: g.plan = { data: [id bloku] }, g.klub = dni tygodnia z treningiem w klubie (0 = poniedziałek) */
const BL = Object.fromEntries([...TRENINGI, ROZCIAGANIE].map(T => [T.id, T])), nazwaBl = id => BL[id].nr ? `Trening ${BL[id].nr}` : 'Rozciąganie';
const zDaty = s => new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)), za = (s, n) => { const d = zDaty(s); d.setDate(d.getDate() + n); return data(d); }, dzTyg = s => (zDaty(s).getDay() + 6) % 7;
const limit = () => { const d = new Date(), k = new Date(d.getFullYear(), d.getMonth() + 4, 0); return data(new Date(d.getFullYear(), d.getMonth() + 3, Math.min(d.getDate(), k.getDate()))); };
const opisDnia = s => s === data() ? 'dzisiaj' : s === za(data(), 1) ? 'jutro' : s === za(data(), -1) ? 'wczoraj' : zDaty(s).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
const planDnia = s => ja()?.plan?.[s] || [], zrobione = (s, id) => dzien(s).tr.includes(id), wZakresie = s => s >= data() && s <= limit();
function wPlan(s, id) { const g = ja(); if (!g || !wZakresie(s)) return false; const l = (g.plan ||= {})[s] ||= []; if (!l.includes(id)) l.push(id); zapisz(); return true; }
function zPlanu(s, id) { const g = ja(), l = planDnia(s).filter(x => x !== id); if (l.length) g.plan[s] = l; else if (g.plan) delete g.plan[s]; zapisz(); }
function odhacz(s, id, tak) { const g = ja(); if (s > data()) return; const d = g.dni[s] ||= { cw: [], tr: [] }; d.tr = d.tr.filter(x => x !== id); if (tak) d.tr.push(id); if (!d.tr.length && !d.cw.length) delete g.dni[s]; zapisz(); }
const reszta = (id, s = data()) => zrobione(s, id) ? [] : BL[id].cw.filter(c => !dzien(s).cw.includes(c.id));
const zalegle = () => Object.keys(ja()?.plan || {}).filter(s => s < data() && s >= za(data(), -14)).sort().flatMap(s => planDnia(s).filter(id => !zrobione(s, id)).map(id => [s, id]));
const dniSort = () => Object.keys(ja()?.dni || {}).sort();
function kolejny(id) { // następny trening w kolejce 1, 2, 3
  if (!id) for (const s of dniSort()) for (const t of ja().dni[s].tr) if (BL[t].nr) id = t;
  return 'trening-' + (id ? BL[id].nr % 3 + 1 : 1);
}
function dniTreningu(klub) { // do 3 dni bez klubu, możliwie daleko od siebie
  const w = [0, 1, 2, 3, 4, 5, 6].filter(d => !klub.includes(d)); let naj = [], pkt = -1;
  for (let m = 1; m < 128; m++) {
    const z = w.filter(d => m >> d & 1); if (!z.length || z.length > 3) continue;
    const przerwa = z.length > 1 ? Math.min(...z.map((d, i) => (z[(i + 1) % z.length] - d + 7) % 7)) : 7, p = (przerwa >= 2 ? 100 : 0) + z.length * 10 + Math.min(przerwa, 3) - z.reduce((a, b) => a + b, 0) / 100;
    if (p > pkt) { pkt = p; naj = z; }
  }
  return naj;
}
function ulozPlan(tyg) {
  const g = ja(), dni = dniTreningu(g.klub || []), kon = [za(data(), tyg * 7 - 1), limit()].sort()[0]; let ile = 0, ost;
  for (const s of dniSort()) for (const t of g.dni[s].tr) if (BL[t].nr) ost = t;
  for (let s = data(); s <= kon; s = za(s, 1)) {
    const ma = planDnia(s).filter(i => BL[i].nr).pop(); if (ma) { ost = ma; continue; }
    if (!dni.includes(dzTyg(s)) || dzien(s).tr.some(t => BL[t].nr)) continue;
    const pn = za(s, -dzTyg(s)); let wTyg = 0; for (let i = 0; i < 7; i++) { const x = za(pn, i); if (planDnia(x).some(t => BL[t].nr) || dzien(x).tr.some(t => BL[t].nr)) wTyg++; }
    const obok = [za(s, -1), za(s, 1)].some(x => planDnia(x).some(t => BL[t].nr) || dzien(x).tr.some(t => BL[t].nr)); if (wTyg >= 3 || obok) continue;
    ost = kolejny(ost); wPlan(s, ost); ile++;
  }
  return ile;
}
// Długość treningu wybiera każdy gracz dla siebie; bez profilu obowiązuje wybór wspólny
const mojeTempo = () => { const g = ja(); return g ? g.tempo ||= { ...pamiec.tempo } : pamiec.tempo; };
const tempo = T => mojeTempo()[T.id] || 0, wariant = (l, T) => l[Math.min(tempo(T), l.length - 1)];
const maWybor = T => (T.serie?.length || 1) > 1 || T.cw.some(c => c.sek.length > 1);

/* Rysunki i filmy */
const zywy = id => `<svg viewBox="0 0 200 140" data-ruch="${id}" aria-hidden="true">${figurka(id, POZY[id].s, look())}</svg>`;
const KLIPY = { krzeselko: '1. Z pauzą', 'krzeselko-sciana': '2. Przy ścianie', superman: '1. Unieś i trzymaj', 'superman-plywanie': '2. Pływanie', pingwin: 'Pingwin', czapla: 'Czapla', 'robak-rece': '1. Same ręce', 'robak-nogi': '2. Same nogi', robak: Widok3D.ma('robak-nogi') ? '3. Ręce i nogi' : '2. Ręce i nogi' };
function scena(c, bezFilmu, stoj) {
  const f = !bezFilmu && FILMY[c.id], w3 = (c.rys || []).filter(Widok3D.ma), r = w3.length ? w3 : c.rys || [c.id];
  if (Widok3D.ma(r[0])) { const [prz, tyl] = Widok3D.strony(r[0]), wy = (d, t) => `<button type="button" data-w="${d}">${t}</button>`;
    return `<div class="trzy" data-3d="${r[0]}" ${stoj ? 'data-stoj' : ''}><div class="gora3d"><button type="button" class="btn maly" data-w="duze">Zmniejsz</button></div><div class="ekran"><img src="mini/${c.id}.webp" alt=""><button type="button" class="ikona lupa" data-w="duze" aria-label="Powiększ">${ik('duze')}</button></div>${r.length > 1 ? `<div class="wid">${r.map(i => `<button type="button" data-klip="${i}">${KLIPY[i]}</button>`).join('')}</div>` : ''}<div class="wid">${wy('przod', prz)}${wy('bok', 'Bok')}${wy('tyl', tyl)}${wy('gora', 'Z góry')}${wy('wolno', 'Wolniej')}${wy('stop', 'Zatrzymaj')}</div><p class="stan3d" role="status"></p></div>`; }
  if (f) return `<div class="scena">${f.map(p => `<video src="filmy/${p}" autoplay loop muted playsinline controls aria-label="Film: ${esc(c.k)}"></video>`).join('')}</div>`;
  return `<div class="scena" role="img" aria-label="Animacja: ${esc(c.nazwa || c.k)}">${r.map(i => r.length > 1 ? `<figure>${zywy(i)}${KLIPY[i]}</figure>` : zywy(i)).join('')}</div>`;
}
if (RUCH) { let o = 0; const klatka = t => { if (t - o > 30) { o = t; for (const s of document.querySelectorAll('svg[data-ruch],g[data-ruch]')) s.innerHTML = figurka(s.dataset.ruch, t, look()); } requestAnimationFrame(klatka); }; requestAnimationFrame(klatka); }

/* Dźwięk */
let ac; const budz = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} };
function pik(hz, ms = 130, za = 0) { // miękki dzwonek: ton podstawowy i dwa szybko gasnące alikwoty
  if (!pamiec.dzwiek || !ac) return; const t = ac.currentTime + za + .01, dl = Math.max(.35, ms / 1000);
  for (const [k, gl, d] of [[1, .3, dl], [2, .1, dl * .6], [4, .07, .09]]) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = hz * k; o.connect(g).connect(ac.destination);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gl, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02);
  }
}
const odlicz = s => pik([880, 784, 659, 587, 523][s - 1], 300), final = () => [1047, 1319, 1568].forEach((h, i) => pik(h, 600, i * .09)); // 5, 4, 3, 2, 1 coraz wyżej i akord na koniec
function mow(t) { if (!pamiec.dzwiek) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'pl-PL'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }

/* Kroki minutnika */
function plan(co) {
  const K = [], cwicz = c => ({ f: 'praca', c: c.id, s: wariant(c.sek, CW[c.id].T), pol: c.pol });
  const rozg = T => K.push({ f: 'rozg', T: T.id, s: 300 });
  // co.tylko = ćwiczenia, które zostały na dziś; wtedy cały trening zalicza funkcja zalicz
  const ma = c => !co.tylko || co.tylko.includes(c.id);
  const obwod = T => { const n = wariant(T.serie, T), L = T.cw.filter(ma); for (let r = 1; r <= n; r++) L.forEach((c, i) => {
    if (r === 1 && !i) K.push({ f: 'start', c: c.id, s: 10 });
    K.push({ ...cwicz(c), r, n, tr: co.tylko ? 0 : T.id }); if (i < L.length - 1) K.push({ f: 'przerwa', c: L[i + 1].id, s: T.przerwa, r, n }); else if (r < n) K.push({ f: 'przerwa', c: L[0].id, s: T.dluga, dl: T.po, r, n }); }); };
  const rozc = lista => lista.forEach(c => { for (let r = 1; r <= 2; r++) for (const st of c.strony || ['']) { K.push({ f: 'start', c: c.id, s: 6, st }); K.push({ ...cwicz(c), r, n: 2, st, tr: lista.length === 7 ? 'rozciaganie' : 0 }); } });
  const T = TRENINGI.find(t => t.id === co.id);
  if (co.t === 'rozg') rozg(T);
  else if (co.t === 'trening') { rozg(T); obwod(T); rozc(ROZCIAGANIE.cw); }
  else if (co.t === 'obwod') obwod(T);
  else if (co.t === 'rozc') rozc(ROZCIAGANIE.cw.filter(ma));
  else { const c = CW[co.id]; if (c.T === ROZCIAGANIE) rozc([c]); else { const n = wariant(c.T.serie, c.T); K.push({ f: 'start', c: c.id, s: 6 }); for (let r = 1; r <= n; r++) { K.push({ ...cwicz(c), r, n }); if (r < n) K.push({ f: 'przerwa', c: c.id, s: c.T.przerwa, r, n }); } } }
  return K;
}
const minuty = co => Math.round(plan(co).reduce((a, k) => a + k.s, 0) / 60);

/* Odtwarzacz treningu */
let G = null, blok = null; const box = $('#graj');
// Ekran nie gaśnie, dopóki idzie trening albo stoper. System zwalnia blokadę po wyjściu z aplikacji, więc po powrocie prosimy o nią znowu
let prosba = false;
function czuwaj() {
  const chce = !document.hidden && (G && !G.pauza || ST.idzie);
  if (!chce) { blok?.release().catch(() => {}); blok = null; return; }
  if (prosba || blok && !blok.released || !navigator.wakeLock) return;
  prosba = true; navigator.wakeLock.request('screen').then(b => { blok = b; }, () => {}).then(() => { prosba = false; if (!(G && !G.pauza || ST.idzie)) czuwaj(); });
}
const podepnij = () => Widok3D.podepnij($('[data-3d]', box) || $('#widok [data-3d]'));
const nazwaCo = co => co.t === 'cw' ? CW[co.id].k : co.t === 'rozc' ? 'Rozciąganie' : 'Trening ' + co.id.slice(-1);
function otworz(co) {
  budz(); ST.idzie = false; ST.ma = 0;
  if (co.t !== 'cw' && co.t !== 'rozc') {
    pokazBox('cale', `<div class="okno">${scena({ id: 'trucht', k: 'Trucht w miejscu' }, 1)}<h2>Gotowy na ${co.t === 'rozg' ? 'rozgrzewkę' : 'trening'}?</h2><ul><li>Leży dywan albo mata</li><li>Mam skarpetki antypoślizgowe albo buty sportowe</li><li>Wokół mnie jest wolne miejsce</li>${co.id === 'trening-3' ? '<li>Mam „linię” z taśmy albo kapcia</li>' : ''}</ul><div class="rzad"><button class="btn" id="tak">Gotowe, zaczynamy</button><button class="btn cichy" id="nie">Wróć</button></div></div>`);
    podepnij(); $('#tak').onclick = () => zacznij(co); $('#nie').onclick = zamknij; $('#tak').focus();
  } else zacznij(co);
}
function pokazBox(kl, html) { if (box.hidden && hasz() !== 'sesja') location.hash = 'sesja'; box.className = kl; box.innerHTML = html; box.hidden = false; document.body.style.overflow = 'hidden'; for (const i of ['gora', 'widok', 'dol']) $('#' + i).inert = true; }
const zamknij = () => hasz() === 'sesja' ? wstecz() : schowaj();
function schowaj() { G && zapamietaj(); G = null; clearInterval(zegar); Widok3D.mniejszy(); try { speechSynthesis.cancel(); } catch {} czuwaj(); box.hidden = true; box.innerHTML = ''; document.body.style.overflow = ''; for (const i of ['gora', 'widok', 'dol']) $('#' + i).inert = false; rysuj(); }
let zegar; const zdobyte = s => ODZNAKI.filter(o => { const [a, b] = o.f(s); return a >= b; }).map(o => o.n);
function zacznij(co, stan) {
  G = { co, K: plan(co), i: 0, zost: 0, od: 0, pauza: false, zrob: {}, tr: {}, ...stan }; const g = ja(); if (g) { const s = staty(g); G.przed = { gw: s.gw, odz: zdobyte(s) }; } budz();
  krok(G.i, stan?.zost); if (stan) pauza(true); clearInterval(zegar); zegar = setInterval(tik, 100); czuwaj();
}
function zapamietaj() { const g = ja(); if (!g) return; g.przerwany = G && G.i < G.K.length ? { co: G.co, i: G.i, zost: Math.ceil(zostalo()), zrob: G.zrob, tr: G.tr, d: data(), tempo: { ...mojeTempo() } } : null; zapisz(); }
const zostalo = () => G.pauza ? G.zost : Math.max(0, (G.kon - performance.now()) / 1000);
function pauza(p) { if (G.pauza === p) return; if (p) { G.zost = zostalo(); G.pauza = true; } else { G.kon = performance.now() + G.zost * 1000; G.pauza = false; budz(); } $('#pz').textContent = p ? 'Wznów' : 'Pauza'; zapamietaj(); czuwaj(); }
// Przewijanie w obrębie jednego kroku. Do zaliczenia liczy się tylko czas naprawdę przećwiczony, bez przewiniętego (G.prz)
function przewinDo(z) {
  const k = G.K[G.i]; z = Math.min(k.s, Math.max(.3, z)); G.prz += zostalo() - z; if (G.pauza) G.zost = z; else G.kon = performance.now() + z * 1000; G.last = null;
  if (k.pol && z > k.s / 2 && G.pol) { G.pol = false; $('.faza', box).textContent = 'Ćwicz!'; } tik();
}
const cwiczyl = k => k.s - zostalo() - G.prz >= 5;
const krokiR = k => k.f === 'rozg' ? TRENINGI.find(t => t.id === k.T).kroki : null;
const doKroku = n => { const k = G.K[G.i]; przewinDo(k.s * (1 - n / krokiR(k).length)); };
function krok(i, zost) {
  if (i >= G.K.length) return koniec(); G.i = Math.max(0, i); const k = G.K[G.i], c = CW[k.c], T = TRENINGI.find(t => t.id === k.T);
  G.pauza = false; G.kon = performance.now() + (zost ?? k.s) * 1000; G.last = null; G.pol = false; G.prz = 0; zapamietaj();
  const nast = G.K.slice(G.i + 1).find(x => x.f === 'praca'), praca = k.f === 'praca' || k.f === 'rozg', kol = (T || c.T).kolor;
  const faza = k.f === 'rozg' ? 'Rozgrzewka' : k.f === 'praca' ? (k.st || 'Ćwicz!') : k.f === 'start' ? 'Przygotuj się' + (k.st ? ': ' + k.st : '') : k.dl ? `Długa przerwa po ${k.dl}` : 'Przerwa';
  pokazBox((praca ? 'praca ' : '') + kol, `<div class="fala" aria-hidden="true"></div><div class="gg"><span>${nazwaCo(G.co)}${k.n ? `, ${c.T.nr === 3 ? 'runda' : 'seria'} ${k.r} z ${k.n}` : ''}</span><span class="rzad"><button class="btn cichy maly" id="dz">${pamiec.dzwiek ? 'Wycisz' : 'Włącz dźwięk'}</button><button class="btn cichy maly" id="x">Zakończ</button></span></div>
  <div class="gs"><div id="sc">${T ? scena({ id: T.kroki[0][0], k: T.kroki[0][1] }, 1) : scena(c, 0, k.f !== 'praca')}</div><div class="gt"><span class="faza">${faza[0].toUpperCase() + faza.slice(1)}</span><span class="num" id="t" role="timer"></span><div class="tor"><i></i>${ik('pilka')}<input type="range" id="suwak" min="0" max="${k.s}" step="1" value="0" aria-label="Przewiń czas"></div>
  <h2 id="nz">${T ? T.kroki[0][1] : (praca ? '' : 'Za chwilę: ') + esc(c.k)}</h2>${T ? `<ul class="lista">${T.kroki.map((x, j) => `<li><button type="button" data-kr="${j}">${x[1]}</button></li>`).join('')}</ul>` : `<p class="tip ${praca ? '' : 'ust'}">${praca ? c.tip : JAK[c.id][0]}</p>`}${praca && !T && nast && nast.c !== k.c ? `<p>Potem: ${esc(CW[nast.c].k)}</p>` : ''}</div></div>
  <div class="gd"><button class="btn cichy" id="wst" ${G.i ? '' : 'disabled'}>Poprzednie</button><button class="btn" id="pz">Pauza</button><button class="btn cichy" id="dal">${k.f === 'praca' ? 'Kończę wcześniej' : k.f === 'rozg' ? 'Następne' : 'Dalej'}</button></div>`);
  podepnij(); $('#x').onclick = zamknij; $('#pz').onclick = () => pauza(!G.pauza); $('#wst').onclick = () => T && G.kr ? doKroku(G.kr - 1) : krok(G.i - 1);
  $('#suwak').oninput = e => przewinDo(k.s - e.target.value); box.querySelectorAll('[data-kr]').forEach(b => b.onclick = () => doKroku(+b.dataset.kr));
  $('#dal').onclick = () => { if (T && G.kr < T.kroki.length - 1) return doKroku(G.kr + 1); if (k.f === 'praca' && cwiczyl(k)) zal(k); krok(G.i + 1); };
  $('#dz').onclick = e => { pamiec.dzwiek = !pamiec.dzwiek; zapisz(); e.target.textContent = pamiec.dzwiek ? 'Wycisz' : 'Włącz dźwięk'; if (!pamiec.dzwiek) try { speechSynthesis.cancel(); } catch {} };
  $('#pz').focus({ preventScroll: true });
  if (k.f === 'praca') { pik(880, 350); if (k.st && G.K[G.i - 1]?.f !== 'start') mow(k.st); } else mow(T ? 'Rozgrzewka. ' + T.kroki[0][1] : `${k.f === 'start' ? 'Przygotuj się' : 'Przerwa. Następne'}: ${c.k}${k.st ? ', ' + k.st : ''}`);
  G.kr = 0; tik();
}
function zal(k) { G.zrob[k.c] = 1; zalicz('cw', k.c); if (k.tr) { G.tr[k.tr] = (G.tr[k.tr] || 0) + 1; const wsz = G.K.filter(x => x.tr === k.tr).length; if (G.tr[k.tr] >= wsz * .6) zalicz('tr', k.tr); } }
function tik() {
  if (!G) return; const k = G.K[G.i], z = zostalo(), s = Math.ceil(z);
  const su = $('#suwak'); if (document.activeElement !== su || !G.pauza) su.value = k.s - z; su.setAttribute('aria-valuetext', `zostało ${s} s`);
  $('#t').textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s; box.style.setProperty('--p', 1 - z / k.s); box.classList.toggle('koncowka', !G.pauza && s <= 5 && s > 0);
  if (k.f === 'rozg') { const kr = TRENINGI.find(t => t.id === k.T).kroki, n = Math.min(kr.length - 1, Math.floor((k.s - z) / k.s * kr.length + 1e-6));
    if (n !== G.kr) { G.kr = n; $('#nz').textContent = kr[n][1]; $('#sc').innerHTML = scena({ id: kr[n][0], k: kr[n][1] }, 1); podepnij(); pik(660); mow(kr[n][1]); $('#wst').disabled = !n && !G.i; $('#dal').textContent = n === kr.length - 1 ? 'Rozgrzewka gotowa' : 'Następne'; }
    box.querySelectorAll('.lista li').forEach((l, i) => { if (i === n && !l.className) { const u = l.parentElement; u.scrollLeft = l.offsetLeft - u.offsetLeft - 20; } l.className = i === n ? 'teraz' : ''; }); }
  if (G.pauza) return;
  if (k.pol && !G.pol && z <= k.s / 2) { G.pol = true; pik(660, 250); $('.faza', box).textContent = 'Zmiana strony!'; mow('Zmiana strony'); }
  if (s !== G.last) { if (G.last !== null && s <= (k.s > 6 ? 5 : 3) && s > 0) odlicz(s); G.last = s; if (s % 5 === 0) zapamietaj(); }
  if (z <= 0) { if (k.f === 'praca') { if (cwiczyl(k)) zal(k); final(); } krok(G.i + 1); }
}
function koniec() {
  Widok3D.mniejszy();
  const przed = G.przed, co = G.co, n = Object.keys(G.zrob).length, g = ja(); clearInterval(zegar); if (g) { g.przerwany = null; zapisz(); } G = null; czuwaj(); const s1 = g && przed && staty(g), gwn = s1 ? s1.gw - przed.gw : 0, noweO = s1 ? zdobyte(s1).filter(x => !przed.odz.includes(x)) : []; [659, 784, 1047, 1319].forEach((h, i) => pik(h, 500, .35 + i * .14));
  const roz = co.t === 'obwod', gra = co.t === 'rozg';
  pokazBox('cale', `<div class="okno">${scena({ id: 'pajacyki', k: 'Radość' }, 1)}<h2>${gra ? 'Mięśnie rozgrzane!' : 'Brawo, zrobione!'}</h2><p>${gra ? 'Czas na ćwiczenia.' : n ? `${n} ${odmiana(n, 'ćwiczenie zaliczone', 'ćwiczenia zaliczone', 'ćwiczeń zaliczonych')} w tej sesji.` : 'Następnym razem spróbuj wytrzymać chociaż 5 sekund ćwiczenia, żeby je zaliczyć.'}</p>${gwn > 0 ? `<p class="nagr">${ik('gw')}<b>+${gwn} ${odmiana(gwn, 'gwiazdka', 'gwiazdki', 'gwiazdek')}</b>${noweO.map(x => `<span>Nowa odznaka: ${x}</span>`).join('')}</p>` : ''}${zostaloDzis()}<div class="rzad">${gra ? '<button class="btn" id="dalej">Zacznij ćwiczenia</button>' : roz ? '<button class="btn" id="dalej">Teraz rozciąganie</button>' : ''}<button class="btn ${gra || roz ? 'cichy' : ''}" id="ok">Wróć do planu</button></div></div>`);
  podepnij(); if ($('#dalej')) $('#dalej').onclick = () => zacznij(gra ? { t: 'obwod', id: co.id } : { t: 'rozc', id: 'rozciaganie' }); $('#ok').onclick = zamknij; $('#ok').focus();
}
addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape' && !Widok3D.jestDuzy()) zamknij(); if (e.key === ' ' && G && e.target.tagName !== 'BUTTON') { e.preventDefault(); pauza(!G.pauza); } });
addEventListener('pagehide', () => G && zapamietaj());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G) pauza(true); } else odswiez(); czuwaj(); });
addEventListener('storage', e => { if (e.key === KLUCZ) odswiez(); });

/* Widoki */
const portret = awatar;
const karta = (n, l, gw) => `<span class="karta">${gw ? `<span class="gwk" role="img" aria-label="${gw} ${odmiana(gw, 'gwiazdka', 'gwiazdki', 'gwiazdek')}">${ik('gw')}${gw}</span>` : ''}${portret(l)}<b>${esc(n.trim()) || 'Twoja ksywka'}</b></span>`;
const obrazek = id => `<img src="mini/${id}.webp" width="360" height="315" alt="" loading="lazy">`;
const mini = (id, ok) => `<span class="mini">${obrazek(id)}${ok ? ik('ok', 'ok') : ''}</span>`;
const wiersz = (c, T) => `<a class="poz" href="#cw-${c.id}">${mini(c.id, dzien().cw.includes(c.id))}<span>${c.partia ? `<small>${c.partia}</small>` : ''}<b>${c.nazwa}</b></span><span data-l="Czas">${c.czas}</span>${c.przerwa ? `<span data-l="Przerwa">${c.przerwa}</span>` : ''}<span data-l="">${c.tip}</span></a>`;
const zwin = id => !!pamiec.zwin?.[id], BLOKI = [...TRENINGI, ROZCIAGANIE].map(T => T.id), wszystkie = () => BLOKI.every(zwin) ? 'Rozwiń wszystko' : 'Zwiń wszystko';
const czesc = T => `<section class="czesc ${T.kolor} ${T.nr ? '' : 'roz'}" id="s-${T.id}"><div class="nagl"><a class="tyt" href="#${T.id}"><h2>${T.nr ? `Trening ${T.nr}: ` : ''}${T.tytul}</h2><span class="go">${ik(dzien().tr.includes(T.id) ? 'ok' : 'play')}</span></a><button class="zwin" data-zwin="${T.id}" aria-expanded="${!zwin(T.id)}" aria-controls="b-${T.id}" aria-label="Lista ćwiczeń: ${T.krotko}">${ik('strz')}</button></div>
  <div class="blok" id="b-${T.id}" ${zwin(T.id) ? 'hidden' : ''}>${T.nr ? `<a class="rozg" href="#rg-${T.nr}-1"><span><b>Rozgrzewka (5 min):</b> ${T.rozgrzewka}</span><span class="rgm">${T.kroki.map(x => obrazek(x[0])).join('')}</span></a>` : ''}
  <div class="tab"><div class="poz gl"><span></span>${T.kol.filter(Boolean).map(k => `<span>${k}</span>`).join('')}</div>${T.cw.map(c => wiersz(c, T)).join('')}</div></div></section>`;
const pokoj = '<img class="pokoj" src="tlo.webp" width="2200" height="920" alt="Młody piłkarz stoi na jednej nodze na dywanie w pokoju, za oknem pada śnieg" fetchpriority="high">';
const link = (co, t, kl = '') => `<button class="btn ${kl}" data-graj='${JSON.stringify(co)}'>${t}</button>`;
const wyborTempa = T => maWybor(T) ? `<fieldset class="wyb"><legend>${T.nr === 3 ? 'Ile rund dzisiaj?' : 'Jak długo dzisiaj?'}</legend>${(T.nr === 3 ? ['3 rundy', '4 rundy'] : ['Krócej', 'Dłużej']).map((t, i) => `<label><input type="radio" name="tempo" data-tempo="${T.id}" value="${i}" ${tempo(T) === i ? 'checked' : ''}>${t}</label>`).join('')}</fieldset>` : '';

/* Podpowiedź na dziś */
const startBl = (id, kl) => { const r = reszta(id), T = BL[id], cz = r.length < T.cw.length; return link({ t: cz ? (T.nr ? 'obwod' : 'rozc') : T.nr ? 'trening' : 'rozc', id, ...(cz && { tylko: r.map(c => c.id) }) }, cz ? 'Zrób resztę' : 'Zacznij', kl); };
const naDzis = () => { const p = planDnia(data()); return [...p, ...Object.keys(BL).filter(id => !p.includes(id) && reszta(id).length && reszta(id).length < BL[id].cw.length)]; };
function zostaloDzis() { const l = ja() ? naDzis().filter(id => !zrobione(data(), id)) : []; return l.length ? `<p><b>Na dziś zostało:</b> ${l.map(id => `${nazwaBl(id)} (${reszta(id).map(c => c.k).join(', ')})`).join('; ')}.</p>` : ''; }
const wierszBl = (id, s, gu) => { const ok = zrobione(s, id), r = reszta(id, s), n = BL[id].cw.length; return `<li class="${BL[id].kolor} ${ok ? 'ok' : ''}"><label class="odh"><input type="checkbox" data-odhacz="${id}" data-dz="${s}" ${ok ? 'checked' : ''} ${s > data() ? 'disabled' : ''}><span class="kw">${ik('ok')}</span><span><b>${nazwaBl(id)}</b><small>${ok ? 'Zrobione!' : r.length < n ? `Zostało: ${r.map(c => c.k).join(', ')}` : s < data() ? 'Niezrobione' : BL[id].krotko === nazwaBl(id) ? `7 ćwiczeń, około ${minuty({ t: 'rozc' })} min` : BL[id].krotko}</small></span></label>${gu ? `<div class="rzad">${gu}</div>` : ''}</li>`; };
function dzisiaj() {
  if (!ja()) return ''; const t = data(), l = naDzis(), z = zalegle().slice(-2), wcz = dzien(za(t, -1)).tr.some(i => BL[i].nr), zrob = dzien().tr.some(i => BL[i].nr), id = kolejny();
  const nast = Object.keys(ja().plan || {}).filter(s => s > t).sort()[0]; let tekst = '', gu = '';
  if (!l.length) {
    if (zrob) tekst = 'Dzisiejszy trening zrobiony, brawo! Jutro daj mięśniom odpocząć.';
    else if (wTygodniu() >= 3) tekst = 'Masz już 3 treningi w tym tygodniu. Dziś odpocznij albo się porozciągaj.', gu = startBl('rozciaganie', 'maly');
    else if (wcz) tekst = 'Wczoraj był trening, więc dziś odpocznij albo się porozciągaj.', gu = startBl('rozciaganie', 'maly');
    else tekst = `Na dziś nic nie ma w planie. Teraz kolej na ${nazwaBl(id).toLowerCase()}: ${BL[id].krotko}.`, gu = startBl(id, 'maly') + `<button class="btn cichy maly" data-dodaj="${id}" data-dz="${t}">Wpisz do planu</button>`;
  } else if (l.every(i => zrobione(t, i))) tekst = 'Wszystko na dziś zrobione, brawo!';
  return `<section class="dzis"><div class="rzad"><h2>Dzisiaj</h2><a class="btn cichy maly" href="#kalendarz">Kalendarz</a></div>${tekst ? `<p>${tekst}</p>` : ''}${l.length ? `<ul class="bloki">${l.map(i => wierszBl(i, t, zrobione(t, i) ? '' : startBl(i, 'maly'))).join('')}</ul>` : ''}${gu ? `<div class="rzad">${gu}</div>` : ''}
  ${z.length ? `<h3>Zaległe</h3><ul class="bloki">${z.map(([s, i]) => wierszBl(i, s, `<span>${opisDnia(s)}</span><button class="btn cichy maly" data-nadzis="${i}" data-dz="${s}">Przenieś na dziś</button>`)).join('')}</ul>` : ''}${nast ? `<p class="uwaga">Następne w planie: ${opisDnia(nast)}, ${planDnia(nast).map(nazwaBl).join(' i ').toLowerCase()}.</p>` : ''}</section>`;
}
const KAL = { m: 0, dz: null, prz: null, ile: 4, info: '', czysc: false, po: '' }, DNI = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];

const ZROB = `${ik('ok', 'maly')}Zrobione dzisiaj (cofnij)`;
const strz = (c, t, kl) => c ? `<a class="ikona ${kl}" href="#cw-${c.id}" aria-label="${t}: ${c.k}">${ik('wstecz')}</a>` : `<span class="ikona ${kl}"></span>`;

const W = {
  plan() {
    const g = ja(), n = wTygodniu(), p = g?.przerwany?.d === data() ? g.przerwany : null;
    return `<div class="hero ${g ? 'zal' : ''}"><div class="w"><div class="t"><h1>${g ? `Cześć, ${esc(g.nick)}!` : 'Trenuj w domu przez całe ferie'}</h1><p>Dotknij ćwiczenia, a zawodnik pokaże Ci krok po kroku, jak je zrobić.</p>
    ${g ? `<div class="cel"><span>${[0, 1, 2].map(i => ik('pilka', 'pilka' + (i < n ? '' : ' nie'))).join('')}</span><span>${n >= 3 ? 'Cel tygodnia zdobyty! Pora na odpoczynek.' : `Treningi w tym tygodniu: ${n}. <span class="nb">Cel to 2–3.</span>`}</span></div>` : ''}
    <div class="rzad">${p ? '<button class="btn" id="wznow">Dokończ: ' + nazwaCo(p.co) + '</button>' : ''}<a class="btn ${p ? 'cichy' : ''}" href="#kartka" data-kartka>Zobacz ćwiczenia</a></div></div></div>${pokoj}</div>
    <div class="w mapa" id="mapa">${dzisiaj()}<div class="skoki">${[...TRENINGI, ROZCIAGANIE].map(T => `<button class="${T.kolor}" data-skocz="${T.id}">${nazwaBl(T.id)}</button>`).join('')}</div><div class="rzad skok"><button class="btn cichy maly" id="zwinW">${wszystkie()}</button></div><div class="kartki"><article class="kartka"><div class="dok"><small>Kategoria Orlik Starszy (U-11, 10–11 lat) • Trening domowy</small><h2>Plany treningowe z ciężarem własnego ciała</h2><p>Zestaw 3 jednostek ogólnorozwojowych oraz program rozciągania po treningu.</p></div>${czesc(TRENINGI[0])}${czesc(TRENINGI[1])}</article>
    <article class="kartka">${czesc(TRENINGI[2])}${czesc(ROZCIAGANIE)}</article></div></div>`;
  },
  trening(T) {
    const R = T === ROZCIAGANIE;
    return `<div class="${T.kolor}"><div class="pas"><div class="w dwa"><div class="stos"><a class="wroc" href="#plan">Wróć do planu</a><h1>${R ? T.krotko : `Trening ${T.nr}: ${T.krotko}`}</h1>${R ? '<p class="tip">Po treningu, spokojnie i bez szarpania. Ma lekko ciągnąć. Gdy boli, odpuść.</p>' : `<p><b>Rozgrzewka (5 min):</b> ${T.rozgrzewka}</p>`}${wyborTempa(T)}
    <div class="rzad">${R ? link({ t: 'rozc', id: T.id }, `Start, około ${minuty({ t: 'rozc' })} min`) : link({ t: 'trening', id: T.id }, `Cały trening, około ${minuty({ t: 'trening', id: T.id })} min`) + `<a class="btn cichy" href="#rg-${T.nr}-1">Rozgrzewka</a>` + link({ t: 'obwod', id: T.id }, 'Same ćwiczenia', 'cichy')}</div>${R ? '' : `<p class="uwaga">Robisz 5 ćwiczeń po kolei z przerwami ${T.przerwa} s. Po każdej ${T.po === 'serii' ? 'serii' : 'rundzie'} odpoczywasz ${T.dluga} s i zaczynasz od nowa. Cały trening kończy się rozciąganiem.</p>`}</div>${scena({ id: T.cw[R ? 3 : [0, 3, 2][T.nr - 1]].id, k: T.krotko }, 1)}</div></div>
    <div class="w siatka">${T.cw.map(c => `<a class="kafel" href="#cw-${c.id}">${mini(c.id, dzien().cw.includes(c.id))}<b>${c.nazwa}</b><span>${c.czas}</span></a>`).join('')}</div></div>`;
  },
  rg([T, i]) {
    const n = T.kroki.length, [id, k] = T.kroki[i], str = (j, t, kl) => T.kroki[j] ? `<a class="ikona ${kl}" href="#rg-${T.nr}-${j + 1}" aria-label="${t}: ${esc(T.kroki[j][1])}">${ik('wstecz')}</a>` : `<span class="ikona ${kl}"></span>`;
    return `<div class="${T.kolor}" id="rozgrzewka-${T.nr}-${id}"><div class="pas"><div class="w"><div class="nawi"><a class="wroc" href="#${T.id}"><span>Rozgrzewka ${T.nr}, krok ${i + 1} z ${n}</span><b>${k}</b></a>${str(i - 1, 'Poprzednie', 'lewo')}${str(i + 1, 'Następne', '')}</div><div class="dwa">${scena({ id, k }, 1)}<div class="stos"><h1>${k}</h1><p>${JAK_ROZG[id]}</p>
    <div class="rzad">${link({ t: 'rozg', id: T.id }, 'Zacznij rozgrzewkę, 5 min')}</div></div></div></div></div>
    <div class="w siatka">${T.kroki.map((x, j) => `<a class="kafel" href="#rg-${T.nr}-${j + 1}" ${j === i ? 'aria-current="true"' : ''}>${mini(x[0])}<b>${j + 1}. ${x[1]}</b></a>`).join('')}</div></div>`;
  },
  cw(c) {
    const T = c.T, i = T.cw.findIndex(x => x.id === c.id), po = T.cw[i + 1], ok = dzien().cw.includes(c.id);
    return `<div class="${T.kolor}" id="cwiczenie-${c.id}"><div class="pas"><div class="w"><div class="nawi"><a class="wroc" href="#${T.id}"><span>${T.nr ? 'Trening ' + T.nr : 'Rozciąganie'}, ćwiczenie ${i + 1} z ${T.cw.length}</span><b>${c.k}</b></a>${strz(T.cw[i - 1], 'Poprzednie', 'lewo')}${strz(po, 'Następne', '')}</div><div class="dwa">${scena(c)}<div class="stos"><h1>${c.nazwa}</h1>${c.partia ? `<p><b>Rozciągasz:</b> ${c.partia}</p>` : ''}<p class="tip">${c.tip}</p><dl class="fakty"><div><dt>${T.nr === 3 ? 'Czas / Rundy' : T.nr ? 'Serie / Czas' : 'Czas / Powtórzenia'}</dt><dd>${c.czas}</dd></div>${c.przerwa ? `<div><dt>Przerwa</dt><dd>${c.przerwa}</dd></div>` : ''}</dl>
    <ol class="jak">${['Jak się ustawić', 'Jak ćwiczyć'].map((t, i) => `<li><button type="button" class="etap" data-etap="${i}" aria-pressed="${i === 1}"><b>${i + 1}. ${t}</b><span>${JAK[c.id][i]}</span></button></li>`).join('')}</ol>
    <div class="rzad">${link({ t: 'cw', id: c.id }, `Zacznij: ${T.nr ? wariant(T.serie, T) + (T.nr === 3 ? ' rundy' : ' serie') : '2 serie'} z minutnikiem`)}${ja() ? `<button class="btn cichy" id="zrob">${ok ? ZROB : 'Oznacz jako zrobione'}</button>` : ''}</div><p class="uwaga">Lepiej skończyć 5 sekund wcześniej z dobrą postawą niż ćwiczyć z krzywymi plecami.</p></div></div></div></div>
    <div class="w sek"><div class="pn">${i ? `<a class="btn cichy maly" href="#cw-${T.cw[i - 1].id}"><small>Poprzednie</small>${T.cw[i - 1].k}</a>` : '<span></span>'}${po ? `<a class="btn cichy maly" href="#cw-${po.id}"><small>Następne</small>${po.k}</a>` : ''}</div></div></div>`;
  },
  stoper() { return `<div class="stoper"><div class="fala" aria-hidden="true"></div><h1>Stoper</h1><fieldset class="wyb"><legend hidden>Tryb</legend>${[[0, 'Mierz czas w górę'], [20, '20 s'], [25, '25 s'], [30, '30 s'], [60, '60 s'], [75, '75 s'], [90, '90 s']].map(([v, t]) => `<label><input type="radio" name="st" value="${v}" ${ST.cel === v ? 'checked' : ''}>${t}</label>`).join('')}</fieldset><div class="stl"><button class="btn cichy" id="stM" aria-label="−5 s, odejmij 5 sekund">−5 s</button><div class="num" id="st" role="timer">0</div><button class="btn cichy" id="stP" aria-label="+5 s, dodaj 5 sekund">+5 s</button></div><div class="tor"><i></i>${ik('pilka')}</div><div class="rzad"><button class="btn" id="stStart">Start</button><button class="btn cichy" id="stZero">Wyzeruj</button></div></div>`; },
  postepy() {
    const g = ja(); if (!g) return `<div class="w sek"><h1>Postępy</h1><p>Ćwiczenia i stoper działają bez profilu. Jeśli chcesz zbierać gwiazdki i odznaki, możesz go założyć.</p><div class="rzad"><a class="btn" href="#plan">Wróć do ćwiczeń</a><a class="btn cichy" href="#profil">Załóż profil</a></div></div>`;
    const s = staty(g);
    return `<div class="pas c4"><div class="w stos"><h1>Postępy: ${esc(g.nick)}</h1><div class="licz"><div><span class="num">${s.gw}</span>${odmiana(s.gw, 'gwiazdka', 'gwiazdki', 'gwiazdek')}</div><div><span class="num">${s.tren}</span>${odmiana(s.tren, 'trening', 'treningi', 'treningów')}</div><div><span class="num">${wTygodniu()}</span>w tym tygodniu, <span class="nb">cel 2–3</span></div></div><p>1 gwiazdka za ćwiczenie, 5 za cały trening albo rozciąganie.</p><a class="btn" href="#kalendarz">Otwórz kalendarz</a></div></div>
    <div class="w"><div class="sek"><h2>Odznaki</h2><div class="siatka" id="odzn" style="padding-block:0 24px">${ODZNAKI.map(o => { const [a, b] = o.f(s), k = Math.min(a, b); return `<div class="odz ${k >= b ? 'ma' : ''}">${obrazek(o.rys)}<h3>${o.n}</h3><span>${o.o}</span>${k >= b ? '<b>Zdobyta!</b>' : `<div class="pasek"><i style="width:${k / b * 100}%"></i></div><b>${k} z ${b}</b>`}</div>`; }).join('')}</div></div></div>`;
  },
  kalendarz() {
    const g = ja(); if (!g) return `<div class="w sek"><h1>Kalendarz</h1><p>Ćwiczenia i stoper działają bez profilu. Jeśli chcesz planować treningi, możesz go założyć.</p><div class="rzad"><a class="btn" href="#plan">Wróć do ćwiczeń</a><a class="btn cichy" href="#profil">Załóż profil</a></div></div>`;
    const t = data(), lim = limit(), s = KAL.dz ||= t, dz = new Date(), d = new Date(dz.getFullYear(), dz.getMonth() + KAL.m, 1), r = d.getFullYear(), m = d.getMonth(), wst = (d.getDay() + 6) % 7, ile = new Date(r, m + 1, 0).getDate(), P = KAL.prz;
    const pole = i => { const x = data(new Date(r, m, i + 1)), l = [...new Set([...planDnia(x), ...dzien(x).tr])], wolno = P ? wZakresie(x) : x <= lim;
      return `<button type="button" data-dzien="${x}" class="${x === t ? 'dzis' : ''} ${x === s && !P ? 'wyb1' : ''} ${(g.klub || []).includes(dzTyg(x)) ? 'klub' : ''}" ${wolno ? '' : 'disabled'} ${x === s ? 'aria-current="date"' : ''} aria-label="${i + 1} ${d.toLocaleDateString('pl-PL', { month: 'long' })}${l.length ? ': ' + l.map(b => nazwaBl(b) + (zrobione(x, b) ? ' zrobione' : ' w planie')).join(', ') : dzien(x).cw.length ? ': pojedyncze ćwiczenia' : ''}">${i + 1}<span>${l.map(b => `<i class="${BL[b].kolor} ${zrobione(x, b) ? 'zr' : ''}">${BL[b].nr || 'R'}</i>`).join('')}${!l.length && dzien(x).cw.length ? '<i class="kr"></i>' : ''}</span></button>`; };
    const lista = [...new Set([...planDnia(s), ...dzien(s).tr])], wolne = Object.keys(BL).filter(b => !lista.includes(b)), opis = opisDnia(s), ileP = Object.values(g.plan || {}).flat().length;
    return `<div class="w kalend"><div class="sek"><h1>Kalendarz</h1><p id="kInfo" role="status">${KAL.info ? `${ik('ok', 'maly')}<b>${KAL.info}</b>` : ''}</p>${P ? `<p class="prz" role="status"><b>Dotknij dnia, na który przenieść ${nazwaBl(P.id).toLowerCase()}.</b> <button class="btn cichy maly" id="przNie">Anuluj</button></p>` : ''}
    <div class="rzad mies"><button class="btn cichy maly" id="mWst">Wcześniej</button><h2>${d.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())}</h2><button class="btn cichy maly" id="mDal" ${KAL.m >= 3 ? 'disabled' : ''}>Później</button></div>
    <div class="kal">${DNI.map(x => `<span class="nag">${x}</span>`).join('')}${'<span class="pusty"></span>'.repeat(wst)}${Array.from({ length: ile }, (_, i) => pole(i)).join('')}</div>
    <p class="leg"><span><i class="c1">1</i> w planie</span><span><i class="c1 zr">1</i> zrobione</span><span><i class="c4">R</i> rozciąganie</span></p>
    ${KAL.czysc ? `<div class="prz" role="alert"><b>Usunąć cały plan? ${ileP} ${odmiana(ileP, 'wpis zniknie', 'wpisy znikną', 'wpisów zniknie')} z kalendarza.</b><span>Zrobione treningi i gwiazdki zostaną.</span><span class="rzad"><button class="btn cichy maly" id="czyscTak">Tak, usuń</button><button class="btn cichy maly" id="czyscNie">Nie, zostaw</button></span></div>` : ileP ? '<div><button class="btn cichy maly" id="czysc">Wyczyść cały plan</button></div>' : ''}<p id="kPo" role="status"><b>${KAL.po}</b></p></div>
    <div class="sek"><h2>${opis[0].toUpperCase() + opis.slice(1)}</h2>${lista.length ? `<ul class="bloki">${lista.map(b => wierszBl(b, s, (s === t && !zrobione(s, b) ? startBl(b, 'maly') : '') + (planDnia(s).includes(b) && !zrobione(s, b) ? `<button class="btn cichy maly" data-prz="${b}">Przenieś</button><button class="btn cichy maly" data-usunpl="${b}">Usuń</button>` : ''))).join('')}</ul>` : `<p>${s < t ? 'Tego dnia nie było treningu.' : 'Nic nie jest zaplanowane.'}</p>`}
    ${dzien(s).cw.length && !dzien(s).tr.length ? `<p class="uwaga">Zrobione ćwiczenia: ${dzien(s).cw.map(i => CW[i].k).join(', ')}.</p>` : ''}
    ${planDnia(s).length ? '<div><button class="btn cichy maly" id="czyscD">Wyczyść plan dnia</button></div>' : ''}
    ${wZakresie(s) && wolne.length ? `<div><b>Dodaj do planu</b><div class="rzad dodaj">${wolne.map(b => `<button class="btn cichy maly ${BL[b].kolor}" data-dodaj="${b}" data-dz="${s}">${nazwaBl(b)}</button>`).join('')}</div></div>` : ''}
    <div class="uloz"><h2>Ułóż plan za mnie</h2><fieldset class="wyb"><legend>Kiedy masz trening w klubie?</legend>${DNI.map((x, i) => `<label><input type="checkbox" data-klub="${i}" ${(g.klub || []).includes(i) ? 'checked' : ''}>${x}</label>`).join('')}</fieldset>
    <fieldset class="wyb"><legend>Na jak długo?</legend>${[[1, 'Tydzień'], [4, '4 tygodnie'], [14, '3 miesiące']].map(([v, n]) => `<label><input type="radio" name="ileT" value="${v}" ${KAL.ile === v ? 'checked' : ''}>${n}</label>`).join('')}</fieldset>
    <p class="uwaga">Wpiszę najwyżej 3 treningi w tygodniu, w dni bez klubu i z dniem przerwy. Tego, co już masz w planie, nie zmienię.</p><div class="rzad"><button class="btn" id="uloz">Ułóż plan</button></div></div></div></div>`;
  },
  profil() {
    const g = ja();
    if (!g && pamiec.gracze.length && !nowy) return `<div class="w sek"><h1>Kto dzisiaj trenuje?</h1><div class="osoby">${pamiec.gracze.map(x => `<button class="osoba" data-kto="${x.id}">${karta(x.nick, x.look, staty(x).gw)}</button>`).join('')}</div><div class="rzad"><button class="btn" id="nowy">Nowy profil</button></div>${wczyt}</div>`;
    const e = g || {}; szkic ||= { nick: e.nick || '', look: { ...(e.look || DOMYSLNY) } };
    const kol = (k, t) => `<fieldset class="wyb"><legend>${t}</legend>${WYGLAD[k].map((v, i) => `<label class="kol" style="--k:${v}"><input type="radio" name="${k}" value="${i}" ${szkic.look[k] === i ? 'checked' : ''} aria-label="${t} ${i + 1}">${ik('ok')}</label>`).join('')}</fieldset>`;
    const fryz = `<fieldset class="wyb fryz"><legend>Fryzura</legend>${['Krótkie', 'Kucyk', 'Loki', 'Czapka', 'Na jeża', 'Irokez', 'Grzywka', 'Fala'].map((v, i) => `<label><input type="radio" name="wlosy" value="${i}" ${szkic.look.wlosy === i ? 'checked' : ''}><span data-fryz="${i}">${portret({ ...szkic.look, wlosy: i })}</span>${v}</label>`).join('')}</fieldset>`;
    return `<form class="w" id="fp"><h1>${g ? 'Twój profil' : 'Załóż profil'}</h1>${g ? '' : `<p class="opcja">Profil jest dodatkiem. Ćwiczyć możesz bez niego.</p>${zIkony()}`}<div class="forma"><div id="podglad">${karta(szkic.nick, szkic.look, staty(g).gw)}</div><div class="pola"><label class="pole">Ksywka<input type="text" id="nick" maxlength="14" autocomplete="off" placeholder="Np. Błyskawica" value="${esc(szkic.nick)}"></label><p class="uwaga">Wymyśl ksywkę. Nie wpisuj nazwiska, adresu ani numeru telefonu.</p><p class="blad" id="blad" role="alert"></p>
    ${kol('koszulka', 'Koszulka')}${fryz}${kol('kolor', 'Kolor włosów')}${kol('skora', 'Kolor skóry')}<div class="rzad"><button class="btn">${g ? 'Zapisz zmiany' : 'Gotowe'}</button>${g ? '<button type="button" class="btn cichy" id="wyl">Zmień gracza</button>' : pamiec.gracze.length ? '<button type="button" class="btn cichy" id="anuluj">Wróć</button>' : ''}</div></div></div></form>
    <div class="w sek">${g ? `${zIkony()}<h2>Przenieś postępy na inne urządzenie</h2><p class="uwaga">Profil jest zapisany tylko w tej przeglądarce. Skopiuj kod i wklej go na drugim telefonie albo komputerze. Zachowaj go też na wypadek wyczyszczenia przeglądarki.</p><p class="uwaga"><b>iPhone:</b> po dodaniu strony do ekranu początkowego ikona ma osobny zapis. Najpierw skopiuj kod, potem otwórz stronę z ikony i wklej go w „Mam kod z innego urządzenia”.</p><label class="pole">Twój kod<textarea id="kod" readonly>${koduj(g)}</textarea></label><div class="rzad"><button class="btn maly" id="kopiuj">Kopiuj kod</button><button class="btn cichy maly" id="usun">Usuń profil z tego urządzenia</button></div><p id="info" role="status"></p>` : wczyt}</div>`;
  }
};
const wczyt = `<details class="kodd"><summary>Mam kod z innego urządzenia</summary><label class="pole">Wklej kod<textarea id="wklej"></textarea></label><div class="rzad"><button class="btn cichy maly" id="wczytaj">Wczytaj profil</button></div><p class="blad" id="bladKod" role="alert"></p></details>`;
// Safari kasuje zapis strony po 7 dniach bez wizyty, chyba że strona jest dodana do ekranu początkowego (webkit.org/tracking-prevention)
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
let instal = null; const ikonka = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instal = e; const x = $('#instal'); if (x) x.outerHTML = zIkony(); });
addEventListener('appinstalled', () => { instal = null; const x = $('#instal'); if (x) x.outerHTML = zIkony(); });
const zIkony = () => window.claude || ikonka() || !IOS && !instal ? '<div id="instal" hidden></div>' : `<details id="instal"><summary>${IOS ? 'iPhone: najpierw dodaj ikonę do ekranu' : 'Dodaj ikonę do ekranu telefonu'}</summary>${IOS ? `<p>${ja() ? 'Safari kasuje postępy po 7 dniach bez wizyty. Ikona temu zapobiega.' : 'Zrób to przed założeniem profilu. Bez ikony Safari kasuje postępy po 7 dniach bez wizyty.'}</p><ol><li>Dotknij „Udostępnij” (kwadrat ze strzałką w górę).</li><li>Wybierz „Do ekranu początkowego”.</li><li>Otwórz stronę z nowej ikony.${ja() ? ' Wklej tam swój kod z dołu tej strony.' : ''}</li></ol>` : '<p>Otworzysz trening jednym dotknięciem, także bez internetu.</p><button type="button" class="btn maly" id="dodajIk">Dodaj ikonę</button>'}</details>`;
let nowy = false, szkic = null;
const koduj = g => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ v: 1, id: g.id, nick: g.nick, look: g.look, dni: g.dni, plan: g.plan, klub: g.klub }))));
function dekoduj(t) {
  const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)))), look = {}, dni = {}, plan = {}, TR = [...TRENINGI, ROZCIAGANIE].map(x => x.id);
  if (o.v !== 1 || typeof o.nick !== 'string' || !o.nick.trim()) throw 0;
  for (const k in WYGLAD) look[k] = WYGLAD[k][o.look?.[k]] ? +o.look[k] : 0;
  for (const [d, x] of Object.entries(o.dni || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) dni[d] = { cw: [...new Set(x.cw)].filter(i => Object.hasOwn(CW, i)), tr: [...new Set(x.tr)].filter(i => TR.includes(i)) };
  for (const [d, x] of Object.entries(o.plan || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) { const l = [...new Set(x)].filter(i => TR.includes(i)); if (l.length) plan[d] = l; }
  const klub = [...new Set(o.klub || [])].filter(i => [0, 1, 2, 3, 4, 5, 6].includes(i));
  return { id: /^[a-z0-9]{1,20}$/.test(o.id) ? o.id : nowyId(), nick: o.nick.trim().slice(0, 14), look, dni, plan, klub };
}
const nowyId = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* Stoper: jeden dla paska na dole i strony Stoper. cel 0 = mierzy w górę */
const ST = { cel: 30, idzie: false, ma: 0, od: 0, last: 0, cw: null, ile: 0, n: 0, przerwa: false, pol: false, info: '' };
const stCzas = () => ST.ma + (ST.idzie ? (performance.now() - ST.od) / 1000 : 0);
const zalecany = c => wariant(c.sek, c.T);
function stNastaw(cel) { Object.assign(ST, { cel, ma: 0, idzie: false, pol: false }); }
const czysty = () => { Object.assign(ST, { cw: null, ile: 0, info: '', przerwa: false }); stNastaw(30); czuwaj(); };
function stCwicz(c) {
  if (ST.idzie || ST.cw === c.id) return stRys();
  Object.assign(ST, { cw: c.id, ile: 0, n: (c.T.serie ? wariant(c.T.serie, c.T) : 2) * (c.strony?.length || 1), przerwa: false, info: '' }); stNastaw(zalecany(c)); stRys();
}
function stKoniec() {
  const c = CW[ST.cw]; ST.idzie = false; czuwaj(); final(); ST.info = '';
  if (c && !ST.przerwa) { ST.ile = Math.min(ST.n, ST.ile + 1); if (ST.ile === ST.n) { ST.info = 'Wszystkie serie zrobione, brawo!'; zalicz('cw', c.id); const b = $('#zrob'); if (b && hasz() === 'cw-' + c.id) b.innerHTML = ZROB; } }
  else ST.info = ST.przerwa ? 'Koniec przerwy, ćwicz dalej!' : 'Koniec czasu!';
  ST.przerwa = false; stNastaw(c ? zalecany(c) : ST.cel);
  const h = location.hash.slice(4), d = location.hash.startsWith('#cw-') && Object.hasOwn(CW, h) && CW[h]; if (d && d.id !== ST.cw) stCwicz(d);
}
function stStart() {
  budz(); if (ST.idzie) { ST.ma = stCzas(); ST.idzie = false; } else { if (ST.cw && !ST.przerwa && ST.ile >= ST.n) ST.ile = 0; ST.info = ''; ST.od = performance.now(); ST.last = 0; ST.idzie = true; if (!ST.ma) pik(880, 300); } stRys(); czuwaj();
}
function stRys() {
  let t = stCzas(); const c = CW[ST.cw];
  if (ST.cel && ST.idzie) {
    const s = Math.ceil(ST.cel - t); if (s !== ST.last && s <= 5 && s > 0) odlicz(s); ST.last = s;
    if (c?.pol && !ST.przerwa && !ST.pol && t >= ST.cel / 2) { ST.pol = true; ST.info = 'Zmiana strony!'; pik(660, 250); mow('Zmiana strony'); }
    if (t >= ST.cel) { stKoniec(); t = 0; }
  }
  const v = ST.cel ? Math.ceil(ST.cel - t) : t, mm = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const txt = ST.cel ? (v >= 60 ? mm(v) : v) : mm(v), przyc = ST.idzie ? 'Pauza' : ST.ma ? 'Wznów' : 'Start';
  if ($('#st')) { $('#st').textContent = ST.cel ? txt : `${txt},${Math.floor(v * 10 % 10)}`; $('#stStart').textContent = przyc; for (const b of ['#stM', '#stP']) { $(b).disabled = ST.idzie; $(b).hidden = !ST.cel; } document.querySelectorAll('[name=st]').forEach(e => e.checked = +e.value === ST.cel); }
  const P = $('#pasek'), w = (q, x) => { const e = $(q, P); if (e.textContent !== String(x)) e.textContent = x; };
  w('#pT', txt); w('#pStart', przyc); P.classList.toggle('idzie', ST.idzie); P.classList.toggle('luz', !c && !ST.info);
  const r = c?.T.przerwa; $('#pPrz').hidden = !r || ST.idzie; w('#pPrz', `Przerwa ${r || ''} s`);
  w('#pInfo', ST.info || (ST.przerwa ? 'Przerwa' : c ? `${c.k}: ${c.T.nr === 3 ? 'runda' : 'seria'} ${Math.min(ST.ile + 1, ST.n)} z ${ST.n}` : ST.cel ? 'Stoper' : 'Mierzę czas'));
  const kr = c ? Array.from({ length: ST.n }, (_, i) => `<i class="${i < ST.ile ? 'ma' : ''}"></i>`).join('') : ''; if ($('#pIle').innerHTML !== kr) $('#pIle').innerHTML = kr;
  const kon = !!ST.cel && ST.idzie && ST.cel - t <= 5; for (const e of [P, $('.stoper')]) if (e) { e.style.setProperty('--p', ST.cel ? t / ST.cel : t % 60 / 60); e.classList.toggle('koncowka', kon); }
  for (const b of ['#pM', '#pP']) $(b).disabled = ST.idzie || !ST.cel;
}
$('#pasek').innerHTML = `<div class="tor ptor"><i></i>${ik('pilka')}</div><div class="w"><div class="pop"><b id="pInfo" role="status"></b><span id="pIle" aria-hidden="true"></span><button class="btn cichy maly" id="pPrz"></button></div><div class="pst"><button id="pM" class="kolko" aria-label="Odejmij 5 sekund">−5</button><a href="#stoper" id="pT" class="num" title="Otwórz duży stoper"></a><button id="pP" class="kolko" aria-label="Dodaj 5 sekund">+5</button></div><div class="pst"><button class="btn maly" id="pStart"></button><button class="btn cichy maly" id="pZero">Zeruj</button></div></div>`;
new ResizeObserver(() => document.documentElement.style.setProperty('--pas', $('#pasek').offsetHeight + 'px')).observe($('#pasek'));
setInterval(() => ST.idzie && stRys(), 60);
$('#rady').innerHTML = `<h2>Wskazówki organizacyjne i techniczne</h2><ul>${WSKAZOWKI.map(([a, b]) => `<li><b>${a}</b>${b[0].toUpperCase() + b.slice(1)}</li>`).join('')}</ul>`;

/* Nawigacja: każdy widok ma wpis w historii, więc systemowe „wstecz” cofa o jeden ekran, a w trakcie treningu tylko go zamyka */
const hasz = () => decodeURIComponent(location.hash.slice(1)) || 'plan';
let slad = [], przewin = {}, zapas;
const rozgrz = h => { const m = /^rg-([1-3])-(\d)$/.exec(h), T = m && TRENINGI[m[1] - 1]; return T?.kroki[m[2] - 1] ? [T, m[2] - 1] : null; };
const wyzej = h => rozgrz(h) ? rozgrz(h)[0].id : h.startsWith('cw-') && Object.hasOwn(CW, h.slice(3)) ? CW[h.slice(3)].T.id : 'plan';
function wstecz() {
  const h = hasz(), cel = slad.length > 1 ? slad[slad.length - 2] : wyzej(h);
  if (slad.length < 2) { location.hash = cel; return; }
  history.back(); clearTimeout(zapas); zapas = setTimeout(() => { if (hasz() === h) location.hash = cel; }, 400);
}
function gora(h) {
  const g = ja();
  $('#gora').innerHTML = `<div class="w">${h === 'plan' ? '' : `<button class="ikona" id="wstecz" aria-label="Wstecz">${ik('wstecz')}</button>`}<a class="ikona" href="#plan" aria-label="Strona startowa" ${h === 'plan' ? 'aria-current="page"' : ''}>${ik('dom')}</a><b><a href="#plan">${ik('pilka')}Krakus</a></b><nav>${[['plan', 'Plan'], ['stoper', 'Stoper'], ['kalendarz', 'Kalendarz'], ['postepy', 'Postępy']].map(([i, t]) => `<a href="#${i}" ${h === i ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><a class="ja" href="#profil"><span>${g ? esc(g.nick) : 'Profil'}</span><i ${g ? '' : 'class="nikt"'}>${portret(g ? g.look : DOMYSLNY)}</i></a></div>`;
}
let bylo = null;
function rysuj(cofa) {
  const h = hasz() === 'sesja' ? bylo || 'plan' : hasz(), v = $('#widok'), T = [...TRENINGI, ROZCIAGANIE].find(t => t.id === h), c = h.startsWith('cw-') && Object.hasOwn(CW, h.slice(3)) && CW[h.slice(3)];
  if (h !== 'kalendarz') Object.assign(KAL, { m: 0, dz: null, prz: null, info: '', czysc: false, po: '' });
  if (h !== 'profil') { szkic = null; nowy = false; }
  gora(h); v.innerHTML = T ? W.trening(T) : c ? W.cw(c) : rozgrz(h) ? W.rg(rozgrz(h)) : ['stoper', 'kalendarz', 'postepy', 'profil'].includes(h) ? W[h]() : W.plan();
  // Pusty stoper nie zasłania stron, na których się nie ćwiczy
  $('#pasek').hidden = h === 'stoper' || !ST.idzie && !ST.ma && ['profil', 'kalendarz', 'postepy'].includes(h); $('#rady').hidden = !(h === 'plan' || T || rozgrz(h)); if (c) stCwicz(c); else { if (!ST.idzie && !ST.ma && h !== 'stoper' && ST.cw) { Object.assign(ST, { cw: null, ile: 0, info: '' }); stNastaw(30); } stRys(); }
  if (box.hidden) podepnij();
  if (bylo !== null && bylo !== h) { v.focus({ preventScroll: true }); scrollTo(0, cofa && przewin[h] || 0); }
  if (!trwale) v.insertAdjacentHTML('afterbegin', '<p class="w blad" style="padding-block:10px">Ta przeglądarka nie zapisuje postępów. Wyłącz tryb prywatny albo użyj innej.</p>');
  bylo = h; dzisBylo = data();
}
addEventListener('hashchange', () => {
  clearTimeout(zapas);
  const h = hasz(), cofa = slad.length > 1 && slad[slad.length - 2] === h; if (cofa) slad.pop(); else slad.push(h);
  if (h === 'sesja') { if (box.hidden) wstecz(); return; }
  if (!box.hidden) schowaj(); else { if (bylo) przewin[bylo] = scrollY; rysuj(cofa); }
});
try { history.scrollRestoration = 'manual'; } catch {}
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-kartka]'); if (!t || box.contains(t)) return; const g = ja();
  if (t.dataset.graj) return otworz(JSON.parse(t.dataset.graj));
  if ('kartka' in t.dataset) { e.preventDefault(); return $('#mapa').scrollIntoView({ behavior: RUCH ? 'smooth' : 'auto' }); }
  const D = t.dataset;
  if (D.dzien) { if (KAL.prz) { const p = KAL.prz; if (wPlan(D.dzien, p.id) && p.z !== D.dzien) zPlanu(p.z, p.id); KAL.prz = null; } KAL.dz = D.dzien; KAL.po = ''; KAL.czysc = false; rysuj(); $(`[data-dzien="${D.dzien}"]`).focus({ preventScroll: true }); return; }
  if (D.skocz) { const b = $('#b-' + D.skocz); if (b.hidden) $(`[data-zwin="${D.skocz}"]`).click(); return $('#s-' + D.skocz).scrollIntoView({ behavior: RUCH ? 'smooth' : 'auto' }); }
  if (D.dodaj) { wPlan(D.dz, D.dodaj); return rysuj(); }
  if (D.nadzis) { wPlan(data(), D.nadzis); zPlanu(D.dz, D.nadzis); return rysuj(); }
  if (D.prz) { KAL.prz = { z: KAL.dz, id: D.prz }; if (KAL.dz < data()) KAL.m = 0; rysuj(); $('.prz').scrollIntoView({ block: 'center' }); return; }
  if (D.usunpl) { zPlanu(KAL.dz, D.usunpl); return rysuj(); }
  const zw = t.id === 'zwinW' ? BLOKI : t.dataset.zwin ? [t.dataset.zwin] : null;
  if (zw) {
    const x = zw.length > 1 ? !BLOKI.every(zwin) : !zwin(zw[0]); pamiec.zwin = { ...pamiec.zwin, ...Object.fromEntries(zw.map(i => [i, x])) }; zapisz();
    for (const i of zw) { $('#b-' + i).hidden = x; $(`[data-zwin="${i}"]`).setAttribute('aria-expanded', !x); } $('#zwinW').textContent = wszystkie(); return;
  }
  if (t.dataset.kto) { czysty(); pamiec.kto = t.dataset.kto; zapisz(); location.hash = 'plan'; return; }
  const zeruj = () => { ST.info = ''; if (ST.przerwa) ST.przerwa = false; stNastaw(ST.cw ? zalecany(CW[ST.cw]) : ST.cel); czuwaj(); if (!ST.ma && t.id === 'pZero') ST.ile = 0; stRys(); };
  const A = {
    mWst() { KAL.m--; rysuj(); $('#mWst').focus(); }, mDal() { KAL.m++; rysuj(); $('#mDal').focus(); },
    przNie() { KAL.prz = null; rysuj(); },
    uloz() { KAL.po = ''; KAL.czysc = false; const n = ulozPlan(KAL.ile); KAL.info = n ? `Gotowe: ${n} ${odmiana(n, 'nowy trening', 'nowe treningi', 'nowych treningów')} w kalendarzu.` : (g.klub || []).length > 6 ? 'Klub zajmuje każdy dzień. Odznacz jeden, żeby ułożyć plan.' : 'Ten czas masz już zaplanowany.'; rysuj(); $('#uloz').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: RUCH ? 'smooth' : 'auto' }); },
    czysc() { KAL.czysc = true; KAL.po = ''; rysuj(); $('.prz').scrollIntoView({ block: 'center' }); $('#czyscNie').focus({ preventScroll: true }); }, czyscNie() { KAL.czysc = false; rysuj(); $('#czysc').focus({ preventScroll: true }); },
    czyscTak() { g.plan = {}; zapisz(); Object.assign(KAL, { czysc: false, po: 'Cały plan jest pusty.', info: '' }); rysuj(); },
    czyscD() { delete g.plan[KAL.dz]; zapisz(); KAL.info = ''; rysuj(); },
    wznow() { const p = g.przerwany; g.tempo = { ...p.tempo }; zacznij(p.co, { i: p.i, zost: p.zost, zrob: p.zrob, tr: p.tr }); },
    zrob() {
      const id = location.hash.slice(4), d = g.dni[data()], T = CW[id].T;
      if (!d?.cw.includes(id)) zalicz('cw', id);
      else { if (T.cw.every(c => d.cw.includes(c.id))) d.tr = d.tr.filter(x => x !== T.id); d.cw = d.cw.filter(x => x !== id); if (!d.cw.length && !d.tr.length) delete g.dni[data()]; zapisz(); }
      t.innerHTML = dzien().cw.includes(id) ? ZROB : 'Oznacz jako zrobione';
    }, nowy() { nowy = true; rysuj(); }, anuluj() { nowy = false; szkic = null; rysuj(); },
    wyl() { pamiec.kto = null; szkic = null; zapisz(); rysuj(); },
    usun() { if (t.dataset.pewne) { pamiec.gracze = pamiec.gracze.filter(x => x !== g); pamiec.kto = null; szkic = null; zapisz(); rysuj(); } else { t.dataset.pewne = 1; t.textContent = 'Na pewno? Dotknij jeszcze raz, a postępy znikną'; } },
    kopiuj() { const k = $('#kod'); navigator.clipboard.writeText(k.value).then(() => $('#info').textContent = 'Skopiowane.', () => { k.select(); $('#info').textContent = 'Kod jest zaznaczony. Skopiuj go ręcznie.'; }); },
    wczytaj() { try { const n = dekoduj($('#wklej').value), s = pamiec.gracze.find(x => x.id === n.id);
      if (s) for (const [d, x] of Object.entries(n.dni)) { const y = s.dni[d] ||= { cw: [], tr: [] }; for (const k of ['cw', 'tr']) y[k] = [...new Set([...y[k], ...x[k]])]; } if (s) { for (const [d, l] of Object.entries(n.plan)) (s.plan ||= {})[d] = [...new Set([...(s.plan[d] || []), ...l])]; if (!s.klub?.length) s.klub = n.klub; } else pamiec.gracze.push(n);
      pamiec.kto = n.id; zapisz(); location.hash = 'postepy'; } catch { $('#bladKod').textContent = 'Ten kod jest niepełny. Skopiuj go jeszcze raz w całości.'; } },
    dodajIk() { instal?.prompt(); },
    wstecz, stStart, pStart: stStart, stZero: zeruj, pZero: zeruj,
    stM() { A.pM(); }, stP() { A.pP(); },
    pM() { ST.ma = 0; ST.cel = Math.max(5, ST.cel - 5); stRys(); }, pP() { ST.ma = 0; ST.cel = Math.min(600, ST.cel + 5); stRys(); },
    pPrz() { ST.przerwa = true; stNastaw(CW[ST.cw].T.przerwa); stStart(); }
  };
  A[t.id]?.();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'st') { Object.assign(ST, { cw: null, przerwa: false, info: '' }); stNastaw(+t.value); stRys(); }
  if (t.dataset.odhacz) { odhacz(t.dataset.dz, t.dataset.odhacz, t.checked); const q = `[data-odhacz="${t.dataset.odhacz}"][data-dz="${t.dataset.dz}"]`; rysuj(); $(q)?.focus({ preventScroll: true }); return; }
  if (t.dataset.klub) { const g = ja(), i = +t.dataset.klub; g.klub = (g.klub || []).filter(x => x !== i); if (t.checked) g.klub.push(i); zapisz(); rysuj(); $(`[data-klub="${i}"]`).focus({ preventScroll: true }); return; }
  if (t.name === 'ileT') { KAL.ile = +t.value; return; }
  if (t.dataset.tempo) { mojeTempo()[t.dataset.tempo] = +t.value; zapisz(); rysuj(); $(`[data-tempo][value="${t.value}"]`)?.focus(); }
  const pokaz = () => { $('#podglad').innerHTML = karta(szkic.nick, szkic.look, staty(ja()).gw); };
  if (szkic && t.id === 'nick') { szkic.nick = t.value; pokaz(); }
  if (szkic && t.name in WYGLAD) { szkic.look[t.name] = +t.value; pokaz(); if (t.name !== 'wlosy') document.querySelectorAll('[data-fryz]').forEach(e => e.innerHTML = portret({ ...szkic.look, wlosy: +e.dataset.fryz })); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const n = szkic.nick.trim(); if (!n) { $('#blad').textContent = 'Wpisz ksywkę.'; return $('#nick').focus(); }
  const g = ja(); if (pamiec.gracze.some(x => x !== g && x.nick.toLowerCase() === n.toLowerCase())) { $('#blad').textContent = 'Taka ksywka już tu jest. Wybierz inną.'; return $('#nick').focus(); }
  if (!g) czysty(); if (g) Object.assign(g, { nick: n, look: szkic.look }); else { const x = { id: nowyId(), nick: n, look: szkic.look, dni: {} }; pamiec.gracze.push(x); pamiec.kto = x.id; }
  zapisz(); szkic = null; location.hash = 'plan'; navigator.storage?.persist?.().catch(() => {});
});
// Po pierwszej wizycie strona działa też bez internetu
if ('serviceWorker' in navigator && !window.claude && /github\.io$|^localhost$/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
window.claude?.hot?.snapshot?.(() => ({ szkic, nowy, st: { ...ST, ma: stCzas(), idzie: false } }));
const start = d => { if (d?.st) Object.assign(ST, d.st); if (d?.szkic) { szkic = d.szkic; nowy = d.nowy; }
  // Wejście prosto na podstronę: dokładamy stronę startową pod spód, żeby „wstecz” nie zamykało aplikacji
  const h = hasz() === 'sesja' ? 'plan' : hasz(); let byl = false; try { byl = sessionStorage.getItem('start'); sessionStorage.setItem('start', 1); } catch {}
  slad = [h]; if (hasz() === 'sesja') { slad = []; location.replace('#plan'); } else if (h !== 'plan' && !byl) { slad = []; location.replace('#plan'); const dalej = () => setTimeout(() => location.hash = h, 50); document.readyState === 'complete' ? dalej() : addEventListener('load', dalej); }
  rysuj(); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
