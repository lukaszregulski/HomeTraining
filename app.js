{
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const RUCH = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const CW = {}; for (const T of [...TRENINGI, ROZCIAGANIE]) for (const c of T.cw) CW[c.id] = { ...c, T };
const IK = { wstecz: '<path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>', dom: '<path d="M12 3L2.5 11.5H5V21h5v-6h4v6h5v-9.500h2.500z" fill="currentColor"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', ok: '<path d="M4 12l6 6L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  pilka: '<circle cx="12" cy="12" r="10.5" fill="#fff" stroke="#14204f"/><path d="M12 7l4.7 3.4-1.8 5.6H9.1L7.3 10.4zM12 7V2M16.7 10.4l5-1.6M14.9 16l3 4M9.1 16l-3 4M7.3 10.4l-5-1.6" fill="#14204f" stroke="#14204f" stroke-width="1.3"/>' };
const ik = (n, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${IK[n]}</svg>`;
const odmiana = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;

/* Zapis: tylko w tej przeglądarce */
const KLUCZ = 'trening-domowy-1';
let pamiec = { gracze: [], kto: null, dzwiek: true, tempo: {} }, trwale = true;
try { const z = JSON.parse(localStorage.getItem(KLUCZ)); if (z && Array.isArray(z.gracze)) pamiec = { ...pamiec, ...z }; } catch { trwale = false; }
const zapisz = () => { try { localStorage.setItem(KLUCZ, JSON.stringify(pamiec)); trwale = true; } catch { trwale = false; } };
const ja = () => pamiec.gracze.find(g => g.id === pamiec.kto), look = () => ja()?.look || DOMYSLNY;
const data = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dzien = d => ja()?.dni[d || data()] || { cw: [], tr: [] };
function zalicz(rodzaj, id) {
  const g = ja(); if (!g) return; const d = g.dni[data()] ||= { cw: [], tr: [] };
  if (!d[rodzaj].includes(id)) { d[rodzaj].push(id); zapisz(); }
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
const tempo = T => pamiec.tempo[T.id] || 0, wariant = (l, T) => l[Math.min(tempo(T), l.length - 1)];
const maWybor = T => (T.serie?.length || 1) > 1 || T.cw.some(c => c.sek.length > 1);

/* Rysunki i filmy */
const zywy = id => `<svg viewBox="0 0 200 140" data-ruch="${id}" aria-hidden="true">${figurka(id, POZY[id].s, look())}</svg>`;
function scena(c, bezFilmu) {
  const f = !bezFilmu && FILMY[c.id], r = c.rys || [c.id];
  if (Widok3D.ma(r[0])) { const wy = (d, t) => `<button type="button" data-w="${d}">${t}</button>`;
    return `<div class="trzy" data-3d="${r[0]}"><div class="ekran">${zywy(r[0])}</div>${r.filter(Widok3D.ma).length > 1 ? `<div class="wid">${r.filter(Widok3D.ma).map(i => `<button type="button" data-klip="${i}">${i === 'czapla' ? 'Czapla' : 'Pingwin'}</button>`).join('')}</div>` : ''}<div class="wid">${wy('przod', 'Przód')}${wy('bok', 'Bok')}${wy('tyl', 'Tył')}${wy('gora', 'Z góry')}${wy('wolno', 'Wolniej')}${wy('stop', 'Zatrzymaj')}</div><p class="stan3d" role="status"></p></div>`; }
  if (f) return `<div class="scena">${f.map(p => `<video src="filmy/${p}" autoplay loop muted playsinline controls aria-label="Film: ${esc(c.k)}"></video>`).join('')}</div>`;
  return `<div class="scena" role="img" aria-label="Animacja: ${esc(c.nazwa || c.k)}">${r.map(i => r.length > 1 ? `<figure>${zywy(i)}${i === 'czapla' ? 'Czapla' : 'Pingwin'}</figure>` : zywy(i)).join('')}</div>`;
}
if (RUCH) { let o = 0; const klatka = t => { if (t - o > 30) { o = t; for (const s of document.querySelectorAll('svg[data-ruch],g[data-ruch]')) s.innerHTML = figurka(s.dataset.ruch, t, look()); } requestAnimationFrame(klatka); }; requestAnimationFrame(klatka); }

/* Dźwięk */
let ac; const budz = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} };
function pik(hz, ms = 130, za = 0) {
  if (!pamiec.dzwiek || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + za;
  o.frequency.value = hz; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); o.start(t); o.stop(t + ms / 1000);
}
function mow(t) { if (!pamiec.dzwiek) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'pl-PL'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }

/* Kroki minutnika */
function plan(co) {
  const K = [], cwicz = c => ({ f: 'praca', c: c.id, s: wariant(c.sek, CW[c.id].T), pol: c.pol });
  const rozg = T => K.push({ f: 'rozg', T: T.id, s: 300 });
  const obwod = T => { const n = wariant(T.serie, T); for (let r = 1; r <= n; r++) T.cw.forEach((c, i) => {
    if (r === 1 && !i) K.push({ f: 'start', c: c.id, s: 10 });
    K.push({ ...cwicz(c), r, n, tr: T.id }); if (i < 4) K.push({ f: 'przerwa', c: T.cw[i + 1].id, s: T.przerwa, r, n }); else if (r < n) K.push({ f: 'przerwa', c: T.cw[0].id, s: T.dluga, dl: T.po, r, n }); }); };
  const rozc = lista => lista.forEach(c => { for (let r = 1; r <= 2; r++) for (const st of c.strony || ['']) { K.push({ f: 'start', c: c.id, s: 6, st }); K.push({ ...cwicz(c), r, n: 2, st, tr: lista.length > 1 ? 'rozciaganie' : 0 }); } });
  const T = TRENINGI.find(t => t.id === co.id);
  if (co.t === 'rozg') rozg(T);
  else if (co.t === 'trening') { rozg(T); obwod(T); rozc(ROZCIAGANIE.cw); }
  else if (co.t === 'obwod') obwod(T);
  else if (co.t === 'rozc') rozc(ROZCIAGANIE.cw);
  else { const c = CW[co.id]; if (c.T === ROZCIAGANIE) rozc([c]); else { const n = wariant(c.T.serie, c.T); K.push({ f: 'start', c: c.id, s: 6 }); for (let r = 1; r <= n; r++) { K.push({ ...cwicz(c), r, n }); if (r < n) K.push({ f: 'przerwa', c: c.id, s: c.T.przerwa, r, n }); } } }
  return K;
}
const minuty = co => Math.round(plan(co).reduce((a, k) => a + k.s, 0) / 60);

/* Odtwarzacz treningu */
let G = null, blok = null; const box = $('#graj');
const podepnij = () => Widok3D.podepnij($('[data-3d]', box) || $('#widok [data-3d]'));
const nazwaCo = co => co.t === 'cw' ? CW[co.id].k : co.t === 'rozc' ? 'Rozciąganie' : 'Trening ' + co.id.slice(-1);
function otworz(co) {
  budz(); ST.idzie = false; ST.ma = 0;
  if (co.t !== 'cw' && co.t !== 'rozc') {
    pokazBox('cale', `<div class="okno"><h2>Gotowy na ${co.t === 'rozg' ? 'rozgrzewkę' : 'trening'}?</h2><ul><li>Leży dywan albo mata</li><li>Mam skarpetki antypoślizgowe albo buty sportowe</li><li>Wokół mnie jest wolne miejsce</li>${co.id === 'trening-3' ? '<li>Mam „linię” z taśmy albo kapcia</li>' : ''}</ul><div class="rzad"><button class="btn" id="tak">Gotowe, zaczynamy</button><button class="btn cichy" id="nie">Wróć</button></div></div>`);
    $('#tak').onclick = () => zacznij(co); $('#nie').onclick = zamknij; $('#tak').focus();
  } else zacznij(co);
}
function pokazBox(kl, html) { if (box.hidden && hasz() !== 'sesja') location.hash = 'sesja'; box.className = kl; box.innerHTML = html; box.hidden = false; document.body.style.overflow = 'hidden'; for (const i of ['gora', 'widok', 'dol']) $('#' + i).inert = true; }
const zamknij = () => hasz() === 'sesja' ? wstecz() : schowaj();
function schowaj() { G && zapamietaj(); G = null; clearInterval(zegar); try { speechSynthesis.cancel(); } catch {} blok?.release?.().catch(() => {}); blok = null; box.hidden = true; box.innerHTML = ''; document.body.style.overflow = ''; for (const i of ['gora', 'widok', 'dol']) $('#' + i).inert = false; rysuj(); }
let zegar;
function zacznij(co, stan) {
  G = { co, K: plan(co), i: 0, zost: 0, od: 0, pauza: false, zrob: {}, tr: {}, ...stan }; budz();
  try { navigator.wakeLock?.request('screen').then(b => G ? blok = b : b.release()).catch(() => {}); } catch {}
  krok(G.i, stan?.zost); if (stan) pauza(true); clearInterval(zegar); zegar = setInterval(tik, 100);
}
function zapamietaj() { const g = ja(); if (!g) return; g.przerwany = G && G.i < G.K.length ? { co: G.co, i: G.i, zost: Math.ceil(zostalo()), zrob: G.zrob, tr: G.tr, d: data(), tempo: { ...pamiec.tempo } } : null; zapisz(); }
const zostalo = () => G.pauza ? G.zost : Math.max(0, (G.kon - performance.now()) / 1000);
function pauza(p) { if (G.pauza === p) return; if (p) { G.zost = zostalo(); G.pauza = true; } else { G.kon = performance.now() + G.zost * 1000; G.pauza = false; budz(); } $('#pz').textContent = p ? 'Wznów' : 'Pauza'; zapamietaj(); }
function krok(i, zost) {
  if (i >= G.K.length) return koniec(); G.i = Math.max(0, i); const k = G.K[G.i], c = CW[k.c], T = TRENINGI.find(t => t.id === k.T);
  G.pauza = false; G.kon = performance.now() + (zost ?? k.s) * 1000; G.last = null; G.pol = false; zapamietaj();
  const nast = G.K.slice(G.i + 1).find(x => x.f === 'praca'), praca = k.f === 'praca' || k.f === 'rozg', kol = (T || c.T).kolor;
  const faza = k.f === 'rozg' ? 'Rozgrzewka' : k.f === 'praca' ? (k.st || 'Ćwicz!') : k.f === 'start' ? 'Przygotuj się' + (k.st ? ': ' + k.st : '') : k.dl ? `Długa przerwa po ${k.dl}` : 'Przerwa';
  pokazBox((praca ? 'praca ' : '') + kol, `<div class="gg"><span>${nazwaCo(G.co)}${k.n ? `, ${c.T.nr === 3 ? 'runda' : 'seria'} ${k.r} z ${k.n}` : ''}</span><span class="rzad"><button class="btn cichy maly" id="dz">${pamiec.dzwiek ? 'Wycisz' : 'Włącz dźwięk'}</button><button class="btn cichy maly" id="x">Zakończ</button></span></div>
  <div class="gs"><div id="sc">${T ? scena({ id: T.kroki[0][0], k: T.kroki[0][1] }, 1) : scena(c)}</div><div class="gt"><span class="faza">${faza[0].toUpperCase() + faza.slice(1)}</span><span class="num" id="t" role="timer"></span><div class="tor"><i id="tor"></i></div>
  <h2 id="nz">${T ? T.kroki[0][1] : (praca ? '' : 'Za chwilę: ') + esc(c.k)}</h2>${T ? `<ul class="lista">${T.kroki.map(x => `<li>${x[1]}</li>`).join('')}</ul>` : `<p class="tip">${c.tip}</p>`}${praca && nast && nast.c !== k.c ? `<p>Potem: ${esc(CW[nast.c].k)}</p>` : ''}</div></div>
  <div class="gd"><button class="btn cichy" id="wst" ${G.i ? '' : 'disabled'}>Poprzednie</button><button class="btn" id="pz">Pauza</button><button class="btn cichy" id="dal">${k.f === 'praca' ? 'Kończę wcześniej' : k.f === 'rozg' ? 'Rozgrzewka gotowa' : 'Dalej'}</button></div>`);
  podepnij(); $('#x').onclick = zamknij; $('#pz').onclick = () => pauza(!G.pauza); $('#wst').onclick = () => krok(G.i - 1);
  $('#dal').onclick = () => { if (k.f === 'praca' && k.s - zostalo() >= 5) zal(k); krok(G.i + 1); };
  $('#dz').onclick = e => { pamiec.dzwiek = !pamiec.dzwiek; zapisz(); e.target.textContent = pamiec.dzwiek ? 'Wycisz' : 'Włącz dźwięk'; if (!pamiec.dzwiek) try { speechSynthesis.cancel(); } catch {} };
  $('#pz').focus({ preventScroll: true });
  if (k.f === 'praca') { pik(880, 350); if (k.st && G.K[G.i - 1]?.f !== 'start') mow(k.st); } else mow(T ? 'Rozgrzewka. ' + T.kroki[0][1] : `${k.f === 'start' ? 'Przygotuj się' : 'Przerwa. Następne'}: ${c.k}${k.st ? ', ' + k.st : ''}`);
  G.kr = 0; tik();
}
function zal(k) { G.zrob[k.c] = 1; zalicz('cw', k.c); if (k.tr) { G.tr[k.tr] = (G.tr[k.tr] || 0) + 1; const wsz = G.K.filter(x => x.tr === k.tr).length; if (G.tr[k.tr] >= wsz * .6) zalicz('tr', k.tr); } }
function tik() {
  if (!G) return; const k = G.K[G.i], z = zostalo(), s = Math.ceil(z);
  $('#t').textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s; $('#tor').style.width = (1 - z / k.s) * 100 + '%';
  if (k.f === 'rozg') { const kr = TRENINGI.find(t => t.id === k.T).kroki, n = Math.min(kr.length - 1, Math.floor((k.s - z) / k.s * kr.length));
    if (n !== G.kr) { G.kr = n; $('#nz').textContent = kr[n][1]; $('#sc').innerHTML = scena({ id: kr[n][0], k: kr[n][1] }, 1); pik(660); mow(kr[n][1]); }
    box.querySelectorAll('.lista li').forEach((l, i) => l.className = i === n ? 'teraz' : ''); }
  if (G.pauza) return;
  if (k.pol && !G.pol && z <= k.s / 2) { G.pol = true; pik(660, 250); $('.faza', box).textContent = 'Zmiana strony!'; mow('Zmiana strony'); }
  if (s !== G.last) { if (G.last !== null && s <= 3 && s > 0) pik(520); G.last = s; if (s % 5 === 0) zapamietaj(); }
  if (z <= 0) { if (k.f === 'praca') { zal(k); pik(1180, 400); } krok(G.i + 1); }
}
function koniec() {
  const co = G.co, n = Object.keys(G.zrob).length, g = ja(); clearInterval(zegar); if (g) { g.przerwany = null; zapisz(); } G = null; [660, 880, 1180].forEach((h, i) => pik(h, 250, i * .16));
  const roz = co.t === 'obwod', gra = co.t === 'rozg';
  pokazBox('cale', `<div class="okno">${scena({ id: 'pajacyki', k: 'Radość' }, 1)}<h2>${gra ? 'Mięśnie rozgrzane!' : 'Brawo, zrobione!'}</h2><p>${gra ? 'Czas na ćwiczenia.' : n ? `${n} ${odmiana(n, 'ćwiczenie zaliczone', 'ćwiczenia zaliczone', 'ćwiczeń zaliczonych')} w tej sesji.` : 'Następnym razem spróbuj wytrzymać chociaż 5 sekund ćwiczenia, żeby je zaliczyć.'}</p>${!g && n ? '<p>Załóż profil, żeby następnym razem zapisać gwiazdki.</p>' : ''}<div class="rzad">${gra ? '<button class="btn" id="dalej">Zacznij ćwiczenia</button>' : roz ? '<button class="btn" id="dalej">Teraz rozciąganie</button>' : ''}<button class="btn ${gra || roz ? 'cichy' : ''}" id="ok">Wróć do planu</button></div></div>`);
  if ($('#dalej')) $('#dalej').onclick = () => zacznij(gra ? { t: 'obwod', id: co.id } : { t: 'rozc', id: 'rozciaganie' }); $('#ok').onclick = zamknij; $('#ok').focus();
}
addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape') zamknij(); if (e.key === ' ' && G && e.target.tagName !== 'BUTTON') { e.preventDefault(); pauza(!G.pauza); } });
addEventListener('pagehide', () => G && zapamietaj());

/* Widoki */
const mini = (id, ok) => `<span class="mini">${rysunek(id, look()).replace('0 0 200 140', '25 4 150 133')}${ok ? ik('ok', 'ok') : ''}</span>`;
const wiersz = (c, T) => `<a class="poz" href="#cw-${c.id}">${mini(c.id, dzien().cw.includes(c.id))}<span>${c.partia ? `<small>${c.partia}</small>` : ''}<b>${c.nazwa}</b></span><span data-l="Czas">${c.czas}</span>${c.przerwa ? `<span data-l="Przerwa">${c.przerwa}</span>` : ''}<span data-l="">${c.tip}</span></a>`;
const czesc = T => `<section class="czesc ${T.kolor} ${T.nr ? '' : 'roz'}" id="s-${T.id}"><a class="tyt" href="#${T.id}"><h2>${T.nr ? `Trening ${T.nr}: ` : ''}${T.tytul}</h2><span class="go">${ik(dzien().tr.includes(T.id) ? 'ok' : 'play')}</span></a>
  ${T.nr ? `<button class="rozg" data-graj='{"t":"rozg","id":"${T.id}"}'><b>Rozgrzewka (5 min):</b> ${T.rozgrzewka}</button>` : ''}
  <div class="tab"><div class="poz gl"><span></span>${T.kol.filter(Boolean).map(k => `<span>${k}</span>`).join('')}</div>${T.cw.map(c => wiersz(c, T)).join('')}</div></section>`;
const snieg = Array.from({ length: 26 }, (_, i) => `<circle cx="${70 + (i * 67) % 250}" cy="${36 + (i * 41) % 130}" r="${1.4 + i % 3}"/>`).join('');
const pokoj = () => `<svg class="pokoj" viewBox="0 0 640 400" role="img" aria-label="Młody piłkarz ćwiczy na macie w pokoju, za oknem pada śnieg">
  <defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#15245f"/><stop offset="1" stop-color="#5b6fd0"/></linearGradient><clipPath id="o"><rect x="64" y="32" width="262" height="170" rx="8"/></clipPath></defs>
  <path d="M0 0H640V400H0Z" fill="#ffcf4a"/><path d="M0 306H640V400H0Z" fill="#e08a3c"/><path d="M0 306H640V314H0Z" fill="#fff3d0"/><path d="M0 340H640M0 372H640M130 314V340M420 314V340M250 340V372M560 340V372M90 372V400M380 372V400" stroke="#c97228" stroke-width="2"/>
  <path d="M326 202L640 306H200L64 202Z" fill="#ffe08a" opacity=".55"/>
  <g clip-path="url(#o)"><path d="M60 30H330V210H60Z" fill="url(#n)"/><circle cx="276" cy="70" r="17" fill="#fff6cf"/><path d="M60 160L96 132L132 160V210H60ZM150 168V120L170 96L190 120V168ZM214 166L250 128L290 166V210H214Z" fill="#27357f"/><path d="M84 150h10v12H84zM104 150h10v12h-10zM165 124h10v14h-10zM238 152h10v12h-10zM258 152h10v12h-10z" fill="#ffc91f"/><path d="M60 172Q120 154 190 170T330 164V210H60Z" fill="#eef4ff"/><g fill="#fff">${snieg}</g></g>
  <path d="M64 32H326V202H64ZM195 32V202M64 112H326" fill="none" stroke="#fff" stroke-width="11"/><path d="M50 200H340V214H50Z" fill="#fff"/><path d="M50 214H340V219H50Z" fill="#dca12c"/>
  <path d="M470 40l64 0 18 22-16 16-8-8v62h-52V70l-8 8-16-16z" fill="#2a6df4"/><path d="M490 40q12 14 24 0" fill="none" stroke="#fff" stroke-width="6"/><text x="502" y="112" text-anchor="middle" font-family="Baloo,sans-serif" font-weight="800" font-size="38" fill="#fff">11</text>
  <path d="M548 306V214q0-10 10-10h82v102z" fill="#c4342c"/><path d="M524 306V252q0-14 15-14t15 14v18h86v36z" fill="#e8503f"/><path d="M524 306V252q0-14 15-14" fill="none" stroke="#ff8a78" stroke-width="4"/>
  <g transform="translate(96 72) scale(2.15)" data-ruch="${hero}">${figurka(hero, POZY[hero].s, look())}</g>
  <ellipse cx="82" cy="372" rx="36" ry="6" fill="#0a143c44"/><g transform="translate(48 304) scale(2.8)">${IK.pilka}</g></svg>`;
const hero = ['wykroki', 'krab', 'polprzysiad', 'niedzwiedz'][new Date().getDate() % 4];
const link = (co, t, kl = '') => `<button class="btn ${kl}" data-graj='${JSON.stringify(co)}'>${t}</button>`;
const wyborTempa = T => maWybor(T) ? `<fieldset class="wyb"><legend>${T.nr === 3 ? 'Ile rund dzisiaj?' : 'Jak długo dzisiaj?'}</legend>${(T.nr === 3 ? ['3 rundy', '4 rundy'] : ['Krócej', 'Dłużej']).map((t, i) => `<label><input type="radio" name="tempo" data-tempo="${T.id}" value="${i}" ${tempo(T) === i ? 'checked' : ''}>${t}</label>`).join('')}</fieldset>` : '';

const W = {
  plan() {
    const g = ja(), n = wTygodniu(), p = g?.przerwany?.d === data() ? g.przerwany : null;
    return `<div class="hero"><div class="w"><div class="t"><h1>${g ? `Cześć, ${esc(g.nick)}!` : 'Trenuj w domu przez całe ferie'}</h1><p>Wybierz trening z kartki poniżej. Dotknij ćwiczenia, a zobaczysz, jak je zrobić.</p>
    ${g ? `<div class="cel"><span>${[0, 1, 2].map(i => ik('pilka', 'pilka' + (i < n ? '' : ' nie'))).join('')}</span><span>${n >= 3 ? 'Cel tygodnia zdobyty! Pora na odpoczynek.' : `Treningi w tym tygodniu: ${n}. Cel to 2–3.`}</span></div>` : ''}
    <div class="rzad">${p ? '<button class="btn" id="wznow">Dokończ: ' + nazwaCo(p.co) + '</button>' : g ? '' : '<a class="btn" href="#profil">Załóż profil</a>'}<a class="btn ${p || !g ? 'cichy' : ''}" href="#kartka" data-kartka>Zobacz plan</a></div></div>${pokoj()}</div></div>
    <div class="w mapa" id="mapa"><div class="kartki"><article class="kartka"><div class="dok"><small>Kategoria Orlik Starszy (U-11, 10–11 lat) • Trening domowy</small><h2>Plany treningowe z ciężarem własnego ciała</h2><p>Zestaw 3 jednostek ogólnorozwojowych oraz program rozciągania po treningu.</p></div>${czesc(TRENINGI[0])}${czesc(TRENINGI[1])}</article>
    <article class="kartka">${czesc(TRENINGI[2])}${czesc(ROZCIAGANIE)}</article></div></div>`;
  },
  trening(T) {
    const R = T === ROZCIAGANIE;
    return `<div class="${T.kolor}"><div class="pas"><div class="w dwa"><div class="stos"><a class="wroc" href="#plan">Wróć do planu</a><h1>${R ? T.krotko : `Trening ${T.nr}: ${T.krotko}`}</h1>${R ? '<p class="tip">Po treningu, spokojnie i bez szarpania.</p>' : `<p><b>Rozgrzewka (5 min):</b> ${T.rozgrzewka}</p>`}${wyborTempa(T)}
    <div class="rzad">${R ? link({ t: 'rozc', id: T.id }, `Start, około ${minuty({ t: 'rozc' })} min`) : link({ t: 'trening', id: T.id }, `Cały trening, około ${minuty({ t: 'trening', id: T.id })} min`) + link({ t: 'rozg', id: T.id }, 'Rozgrzewka', 'cichy') + link({ t: 'obwod', id: T.id }, 'Same ćwiczenia', 'cichy')}</div>${R ? '' : `<p class="uwaga">Robisz 5 ćwiczeń po kolei z przerwami ${T.przerwa} s. Po każdej ${T.po === 'serii' ? 'serii' : 'rundzie'} odpoczywasz ${T.dluga} s i zaczynasz od nowa. Cały trening kończy się rozciąganiem.</p>`}</div>${scena({ id: T.cw[R ? 3 : [0, 3, 2][T.nr - 1]].id, k: T.krotko }, 1)}</div></div>
    <div class="w siatka">${T.cw.map(c => `<a class="kafel" href="#cw-${c.id}">${mini(c.id, dzien().cw.includes(c.id))}<b>${c.nazwa}</b><span>${c.czas}</span></a>`).join('')}</div></div>`;
  },
  cw(c) {
    const T = c.T, i = T.cw.findIndex(x => x.id === c.id), po = T.cw[i + 1], ok = dzien().cw.includes(c.id);
    return `<div class="${T.kolor}"><div class="pas"><div class="w"><a class="wroc" href="#${T.id}">${T.nr ? 'Trening ' + T.nr : 'Rozciąganie'}, ćwiczenie ${i + 1} z ${T.cw.length}</a><div class="dwa">${scena(c)}<div class="stos"><h1>${c.nazwa}</h1>${c.partia ? `<p><b>Rozciągasz:</b> ${c.partia}</p>` : ''}<p class="tip">${c.tip}</p><dl class="fakty"><div><dt>${T.nr === 3 ? 'Czas / Rundy' : T.nr ? 'Serie / Czas' : 'Czas / Powtórzenia'}</dt><dd>${c.czas}</dd></div>${c.przerwa ? `<div><dt>Przerwa</dt><dd>${c.przerwa}</dd></div>` : ''}</dl>
    <div class="rzad">${link({ t: 'cw', id: c.id }, 'Wszystkie serie po kolei')}${ja() ? `<button class="btn cichy" id="zrob" ${ok ? 'disabled' : ''}>${ok ? 'Zrobione dzisiaj' : 'Oznacz jako zrobione'}</button>` : ''}</div><p class="uwaga">Lepiej skończyć 5 sekund wcześniej z dobrą postawą niż ćwiczyć z krzywymi plecami.</p></div></div></div></div>
    <div class="w sek"><div class="rzad">${i ? `<a class="btn cichy maly" href="#cw-${T.cw[i - 1].id}">Poprzednie: ${T.cw[i - 1].k}</a>` : ''}${po ? `<a class="btn cichy maly" href="#cw-${po.id}">Następne: ${po.k}</a>` : ''}</div></div></div>`;
  },
  stoper() { return `<div class="stoper"><h1>Stoper</h1><fieldset class="wyb"><legend hidden>Tryb</legend>${[[0, 'Mierz czas w górę'], [20, '20 s'], [25, '25 s'], [30, '30 s'], [60, '60 s'], [75, '75 s'], [90, '90 s']].map(([v, t]) => `<label><input type="radio" name="st" value="${v}" ${ST.cel === v ? 'checked' : ''}>${t}</label>`).join('')}</fieldset><div class="stl"><button class="btn cichy" id="stM" aria-label="Odejmij 5 sekund">−5 s</button><div class="num" id="st" role="timer">0</div><button class="btn cichy" id="stP" aria-label="Dodaj 5 sekund">+5 s</button></div><div class="rzad"><button class="btn" id="stStart">Start</button><button class="btn cichy" id="stZero">Wyzeruj</button></div></div>`; },
  postepy() {
    const g = ja(); if (!g) return `<div class="w sek"><h1>Postępy</h1><p>Załóż profil, a tutaj zobaczysz swoje gwiazdki, odznaki i kalendarz treningów.</p><div><a class="btn" href="#profil">Załóż profil</a></div></div>`;
    const s = staty(g), dz = new Date(), d = new Date(dz.getFullYear(), dz.getMonth() + mies, 1), r = d.getFullYear(), m = d.getMonth(), wst = (new Date(r, m, 1).getDay() + 6) % 7, ile = new Date(r, m + 1, 0).getDate();
    return `<div class="pas c4"><div class="w stos"><h1>Postępy: ${esc(g.nick)}</h1><div class="licz"><div><span class="num">${s.gw}</span>${odmiana(s.gw, 'gwiazdka', 'gwiazdki', 'gwiazdek')}</div><div><span class="num">${s.tren}</span>${odmiana(s.tren, 'trening', 'treningi', 'treningów')}</div><div><span class="num">${wTygodniu()}</span>w tym tygodniu, cel 2–3</div></div><p>1 gwiazdka za ćwiczenie, 5 za cały trening albo rozciąganie.</p></div></div>
    <div class="w dwa gora"><div class="sek c4"><div class="rzad mies"><button class="btn cichy maly" id="mWst">Wcześniej</button><button class="btn cichy maly" id="mDal" ${mies ? '' : 'disabled'}>Później</button></div><h2>${d.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())}</h2><div class="kal">${['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].map(x => `<span class="nag">${x}</span>`).join('')}${'<span class="pusty"></span>'.repeat(wst)}${Array.from({ length: ile }, (_, i) => { const x = dzien(data(new Date(r, m, i + 1))), t = x.tr.some(y => y !== 'rozciaganie'); return `<span class="${t ? 'tr' : x.cw.length ? 'jest' : ''} ${!mies && i + 1 === dz.getDate() ? 'dzis' : ''}" title="${t ? 'Trening' : x.cw.length ? 'Ćwiczenia' : ''}">${i + 1}</span>`; }).join('')}</div><p class="uwaga">Ciemne pole to dzień z całym treningiem, jasne kolorowe to dzień z pojedynczymi ćwiczeniami.</p></div>
    <div class="sek"><h2>Odznaki</h2><div class="siatka" style="padding-block:0 24px">${ODZNAKI.map(o => { const [a, b] = o.f(s), k = Math.min(a, b); return `<div class="odz ${k >= b ? 'ma' : ''}">${rysunek(o.rys, g.look)}<h3>${o.n}</h3><span>${o.o}</span>${k >= b ? '<b>Zdobyta!</b>' : `<div class="pasek"><i style="width:${k / b * 100}%"></i></div><b>${k} z ${b}</b>`}</div>`; }).join('')}</div></div></div>`;
  },
  profil() {
    const g = ja();
    if (!g && pamiec.gracze.length && !nowy) return `<div class="w sek"><h1>Kto dzisiaj trenuje?</h1><div class="osoby">${pamiec.gracze.map(x => `<button class="osoba" data-kto="${x.id}">${rysunek('polprzysiad', x.look, 0)}${esc(x.nick)}</button>`).join('')}</div><div class="rzad"><button class="btn" id="nowy">Nowy profil</button></div>${wczyt}</div>`;
    const e = g || {}; szkic ||= { nick: e.nick || '', look: { ...(e.look || DOMYSLNY) } };
    const kol = (k, t, n) => `<fieldset class="wyb"><legend>${t}</legend>${WYGLAD[k].map((v, i) => `<label class="${n ? '' : 'kol'}" style="--k:${n ? '' : v}"><input type="radio" name="${k}" value="${i}" ${szkic.look[k] === i ? 'checked' : ''} aria-label="${n ? n[i] : `${t} ${i + 1}`}">${n ? n[i] : ''}</label>`).join('')}</fieldset>`;
    return `<form class="w" id="fp"><div class="forma"><div class="scena" style="background:var(--b4)" id="podglad">${rysunek('polprzysiad', szkic.look, 0)}</div><div class="pola"><h1>${g ? 'Twój profil' : 'Załóż profil'}</h1><label class="pole">Ksywka<input type="text" id="nick" maxlength="14" autocomplete="off" value="${esc(szkic.nick)}"></label><p class="uwaga">Wymyśl ksywkę. Nie wpisuj nazwiska, adresu ani numeru telefonu.</p><p class="blad" id="blad" role="alert"></p>
    ${kol('koszulka', 'Koszulka')}${kol('wlosy', 'Fryzura', ['Krótkie', 'Kucyk', 'Loki', 'Czapka'])}${kol('kolor', 'Kolor włosów')}${kol('skora', 'Kolor skóry')}<div class="rzad"><button class="btn">${g ? 'Zapisz zmiany' : 'Gotowe'}</button>${g ? '<button type="button" class="btn cichy" id="wyl">Zmień gracza</button>' : pamiec.gracze.length ? '<button type="button" class="btn cichy" id="anuluj">Wróć</button>' : ''}</div></div></div></form>
    <div class="w sek">${g ? `<h2>Przenieś postępy na inne urządzenie</h2><p class="uwaga">Profil jest zapisany tylko w tej przeglądarce. Skopiuj kod i wklej go na drugim telefonie albo komputerze. Zachowaj go też na wypadek wyczyszczenia przeglądarki.</p><label class="pole">Twój kod<textarea id="kod" readonly>${koduj(g)}</textarea></label><div class="rzad"><button class="btn maly" id="kopiuj">Kopiuj kod</button><button class="btn cichy maly" id="usun">Usuń profil z tego urządzenia</button></div><p id="info" role="status"></p>` : wczyt}</div>`;
  }
};
const wczyt = `<h2>Mam kod z innego urządzenia</h2><label class="pole">Wklej kod<textarea id="wklej"></textarea></label><div class="rzad"><button class="btn cichy maly" id="wczytaj">Wczytaj profil</button></div><p class="blad" id="bladKod" role="alert"></p>`;
let mies = 0, nowy = false, szkic = null;
const koduj = g => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ v: 1, id: g.id, nick: g.nick, look: g.look, dni: g.dni }))));
function dekoduj(t) {
  const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)))), look = {}, dni = {}, TR = [...TRENINGI, ROZCIAGANIE].map(x => x.id);
  if (o.v !== 1 || typeof o.nick !== 'string' || !o.nick.trim()) throw 0;
  for (const k in WYGLAD) look[k] = WYGLAD[k][o.look?.[k]] ? +o.look[k] : 0;
  for (const [d, x] of Object.entries(o.dni || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) dni[d] = { cw: [...new Set(x.cw)].filter(i => Object.hasOwn(CW, i)), tr: [...new Set(x.tr)].filter(i => TR.includes(i)) };
  return { id: /^[a-z0-9]{1,20}$/.test(o.id) ? o.id : nowyId(), nick: o.nick.trim().slice(0, 14), look, dni };
}
const nowyId = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* Stoper: jeden dla paska na dole i strony Stoper. cel 0 = mierzy w górę */
const ST = { cel: 30, idzie: false, ma: 0, od: 0, last: 0, cw: null, ile: 0, n: 0, przerwa: false, pol: false, info: '' };
const stCzas = () => ST.ma + (ST.idzie ? (performance.now() - ST.od) / 1000 : 0);
const zalecany = c => wariant(c.sek, c.T);
function stNastaw(cel) { Object.assign(ST, { cel, ma: 0, idzie: false, pol: false }); }
function stCwicz(c) {
  if (ST.idzie || ST.cw === c.id) return stRys();
  Object.assign(ST, { cw: c.id, ile: 0, n: (c.T.serie ? wariant(c.T.serie, c.T) : 2) * (c.strony?.length || 1), przerwa: false, info: '' }); stNastaw(zalecany(c)); stRys();
}
function stKoniec() {
  const c = CW[ST.cw]; ST.idzie = false; pik(1180, 500); ST.info = '';
  if (c && !ST.przerwa) { ST.ile = Math.min(ST.n, ST.ile + 1); if (ST.ile === ST.n) { ST.info = 'Wszystkie serie zrobione, brawo!'; zalicz('cw', c.id); const b = $('#zrob'); if (b && hasz() === 'cw-' + c.id) { b.disabled = true; b.textContent = 'Zrobione dzisiaj'; } } }
  else ST.info = ST.przerwa ? 'Koniec przerwy, ćwicz dalej!' : 'Koniec czasu!';
  ST.przerwa = false; stNastaw(c ? zalecany(c) : ST.cel);
  const h = location.hash.slice(4), d = location.hash.startsWith('#cw-') && Object.hasOwn(CW, h) && CW[h]; if (d && d.id !== ST.cw) stCwicz(d);
}
function stStart() {
  budz(); if (ST.idzie) { ST.ma = stCzas(); ST.idzie = false; } else { if (ST.cw && !ST.przerwa && ST.ile >= ST.n) ST.ile = 0; ST.info = ''; ST.od = performance.now(); ST.last = 0; ST.idzie = true; if (!ST.ma) pik(880, 300); } stRys();
}
function stRys() {
  let t = stCzas(); const c = CW[ST.cw];
  if (ST.cel && ST.idzie) {
    const s = Math.ceil(ST.cel - t); if (s !== ST.last && s <= 3 && s > 0) pik(520); ST.last = s;
    if (c?.pol && !ST.przerwa && !ST.pol && t >= ST.cel / 2) { ST.pol = true; ST.info = 'Zmiana strony!'; pik(660, 250); mow('Zmiana strony'); }
    if (t >= ST.cel) { stKoniec(); t = 0; }
  }
  const v = ST.cel ? Math.ceil(ST.cel - t) : t, mm = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const txt = ST.cel ? (v >= 60 ? mm(v) : v) : mm(v), przyc = ST.idzie ? 'Stop' : ST.ma ? 'Dalej' : 'Start';
  if ($('#st')) { $('#st').textContent = ST.cel ? txt : `${txt},${Math.floor(v * 10 % 10)}`; $('#stStart').textContent = przyc; for (const b of ['#stM', '#stP']) { $(b).disabled = ST.idzie; $(b).hidden = !ST.cel; } document.querySelectorAll('[name=st]').forEach(e => e.checked = +e.value === ST.cel); }
  const P = $('#pasek'), w = (q, x) => { const e = $(q, P); if (e.textContent !== String(x)) e.textContent = x; };
  w('#pT', txt); w('#pStart', przyc); P.classList.toggle('idzie', ST.idzie);
  const r = c?.T.przerwa; $('#pPrz').hidden = !r || ST.idzie; w('#pPrz', `Przerwa ${r || ''} s`);
  w('#pInfo', ST.info || (ST.przerwa ? 'Przerwa' : c ? `${c.k}: ${c.T.nr === 3 ? 'runda' : 'seria'} ${Math.min(ST.ile + 1, ST.n)} z ${ST.n}` : ST.cel ? 'Stoper' : 'Mierzę czas'));
  const kr = c ? Array.from({ length: ST.n }, (_, i) => `<i class="${i < ST.ile ? 'ma' : ''}"></i>`).join('') : ''; if ($('#pIle').innerHTML !== kr) $('#pIle').innerHTML = kr;
  $('#pTor').style.width = ST.cel ? t / ST.cel * 100 + '%' : 0; for (const b of ['#pM', '#pP']) $(b).disabled = ST.idzie || !ST.cel;
}
$('#pasek').innerHTML = `<div class="ptor"><i id="pTor"></i></div><div class="w"><div class="pop"><b id="pInfo" role="status"></b><span id="pIle" aria-hidden="true"></span><button class="btn cichy maly" id="pPrz"></button></div><div class="pst"><button id="pM" class="kolko" aria-label="Odejmij 5 sekund">−5</button><a href="#stoper" id="pT" class="num" role="timer" aria-label="Czas, otwórz duży stoper"></a><button id="pP" class="kolko" aria-label="Dodaj 5 sekund">+5</button></div><div class="pst"><button class="btn maly" id="pStart"></button><button class="btn cichy maly" id="pZero">Zeruj</button></div></div>`;
setInterval(() => ST.idzie && stRys(), 60);
$('#rady').innerHTML = `<h2>Wskazówki organizacyjne i techniczne</h2><ul>${WSKAZOWKI.map(([a, b]) => `<li><b>${a}</b>${b[0].toUpperCase() + b.slice(1)}</li>`).join('')}</ul>`;

/* Nawigacja: każdy widok ma wpis w historii, więc systemowe „wstecz” cofa o jeden ekran, a w trakcie treningu tylko go zamyka */
const hasz = () => decodeURIComponent(location.hash.slice(1)) || 'plan';
let slad = [], przewin = {}, zapas;
const wyzej = h => h.startsWith('cw-') && Object.hasOwn(CW, h.slice(3)) ? CW[h.slice(3)].T.id : 'plan';
function wstecz() {
  const h = hasz(), cel = slad.length > 1 ? slad[slad.length - 2] : wyzej(h);
  if (slad.length < 2) { location.hash = cel; return; }
  history.back(); clearTimeout(zapas); zapas = setTimeout(() => { if (hasz() === h) location.hash = cel; }, 400);
}
function gora(h) {
  const g = ja();
  $('#gora').innerHTML = `<div class="w">${h === 'plan' ? '' : `<button class="ikona" id="wstecz" aria-label="Wstecz">${ik('wstecz')}</button>`}<a class="ikona" href="#plan" aria-label="Strona startowa" ${h === 'plan' ? 'aria-current="page"' : ''}>${ik('dom')}</a><b><a href="#plan">${ik('pilka')}Krakus</a></b><nav>${[['plan', 'Plan'], ['stoper', 'Stoper'], ['postepy', 'Postępy']].map(([i, t]) => `<a href="#${i}" ${h === i ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><a class="ja" href="#profil"><span>${g ? esc(g.nick) : 'Zaloguj'}</span><i>${g ? `<svg viewBox="72 12 56 56">${figurka('mlynki', 0, g.look)}</svg>` : ''}</i></a></div>`;
}
let bylo = null;
function rysuj(cofa) {
  const h = hasz() === 'sesja' ? bylo || 'plan' : hasz(), v = $('#widok'), T = [...TRENINGI, ROZCIAGANIE].find(t => t.id === h), c = h.startsWith('cw-') && Object.hasOwn(CW, h.slice(3)) && CW[h.slice(3)];
  if (h !== 'postepy') mies = 0;
  if (h !== 'profil') { szkic = null; nowy = false; }
  gora(h); v.innerHTML = T ? W.trening(T) : c ? W.cw(c) : ['stoper', 'postepy', 'profil'].includes(h) ? W[h]() : W.plan();
  $('#pasek').hidden = h === 'stoper'; if (c) stCwicz(c); else { if (!ST.idzie && !ST.ma && h !== 'stoper' && ST.cw) { Object.assign(ST, { cw: null, ile: 0, info: '' }); stNastaw(30); } stRys(); }
  if (box.hidden) podepnij();
  if (bylo !== null && bylo !== h) { v.focus({ preventScroll: true }); scrollTo(0, cofa && przewin[h] || 0); }
  if (!trwale) v.insertAdjacentHTML('afterbegin', '<p class="w blad" style="padding-block:10px">Ta przeglądarka nie zapisuje postępów. Wyłącz tryb prywatny albo użyj innej.</p>');
  bylo = h;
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
  if (t.dataset.kto) { pamiec.kto = t.dataset.kto; zapisz(); location.hash = 'plan'; return; }
  const zeruj = () => { ST.info = ''; if (ST.przerwa) ST.przerwa = false; stNastaw(ST.cw ? zalecany(CW[ST.cw]) : ST.cel); if (!ST.ma && t.id === 'pZero') ST.ile = 0; stRys(); };
  const A = {
    mWst() { mies--; rysuj(); $('#mWst').focus(); }, mDal() { mies++; rysuj(); $('#mDal').focus(); },
    wznow() { const p = g.przerwany; pamiec.tempo = { ...p.tempo }; zacznij(p.co, { i: p.i, zost: p.zost, zrob: p.zrob, tr: p.tr }); },
    zrob() { zalicz('cw', location.hash.slice(4)); rysuj(); }, nowy() { nowy = true; rysuj(); }, anuluj() { nowy = false; szkic = null; rysuj(); },
    wyl() { pamiec.kto = null; szkic = null; zapisz(); rysuj(); },
    usun() { if (t.dataset.pewne) { pamiec.gracze = pamiec.gracze.filter(x => x !== g); pamiec.kto = null; szkic = null; zapisz(); rysuj(); } else { t.dataset.pewne = 1; t.textContent = 'Na pewno? Dotknij jeszcze raz, a postępy znikną'; } },
    kopiuj() { const k = $('#kod'); navigator.clipboard.writeText(k.value).then(() => $('#info').textContent = 'Skopiowane.', () => { k.select(); $('#info').textContent = 'Kod jest zaznaczony. Skopiuj go ręcznie.'; }); },
    wczytaj() { try { const n = dekoduj($('#wklej').value), s = pamiec.gracze.find(x => x.id === n.id);
      if (s) for (const [d, x] of Object.entries(n.dni)) { const y = s.dni[d] ||= { cw: [], tr: [] }; for (const k of ['cw', 'tr']) y[k] = [...new Set([...y[k], ...x[k]])]; } else pamiec.gracze.push(n);
      pamiec.kto = n.id; zapisz(); location.hash = 'postepy'; } catch { $('#bladKod').textContent = 'Ten kod jest niepełny. Skopiuj go jeszcze raz w całości.'; } },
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
  if (t.dataset.tempo) { pamiec.tempo[t.dataset.tempo] = +t.value; zapisz(); rysuj(); $(`[data-tempo][value="${t.value}"]`)?.focus(); }
  if (szkic && t.id === 'nick') szkic.nick = t.value;
  if (szkic && t.name in WYGLAD) { szkic.look[t.name] = +t.value; $('#podglad').innerHTML = rysunek('polprzysiad', szkic.look, 0); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const n = szkic.nick.trim(); if (!n) { $('#blad').textContent = 'Wpisz ksywkę.'; return $('#nick').focus(); }
  const g = ja(); if (g) Object.assign(g, { nick: n, look: szkic.look }); else { const x = { id: nowyId(), nick: n, look: szkic.look, dni: {} }; pamiec.gracze.push(x); pamiec.kto = x.id; }
  zapisz(); szkic = null; location.hash = 'plan';
});
window.claude?.hot?.snapshot?.(() => ({ szkic, nowy, st: { ...ST, ma: stCzas(), idzie: false } }));
const start = d => { if (d?.st) Object.assign(ST, d.st); if (d?.szkic) { szkic = d.szkic; nowy = d.nowy; }
  // Wejście prosto na podstronę: dokładamy stronę startową pod spód, żeby „wstecz” nie zamykało aplikacji
  const h = hasz() === 'sesja' ? 'plan' : hasz(); let byl = false; try { byl = sessionStorage.getItem('start'); sessionStorage.setItem('start', 1); } catch {}
  slad = [h]; if (hasz() === 'sesja') { slad = []; location.replace('#plan'); } else if (h !== 'plan' && !byl) { slad = []; location.replace('#plan'); const dalej = () => setTimeout(() => location.hash = h, 50); document.readyState === 'complete' ? dalej() : addEventListener('load', dalej); }
  rysuj(); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
