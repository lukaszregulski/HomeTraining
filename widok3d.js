// Obracany zawodnik 3D: jeden wspólny ekran, który przenosi się do aktualnego miejsca [data-3d].
const Widok3D = (() => {
  let R, scena, kam, ster, mikser, klipy, gracz, dod, zegar, miejsce, id, akcja, biblioteka, stoi = matchMedia('(prefers-reduced-motion: reduce)').matches, wolno = false, tasmy = [], sciany = [], duzy = false, ustaw = false;
  const skrypt = src => new Promise((ok, zle) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = zle; document.head.append(s); });
  async function pobierz(url, postep) {
    const r = await fetch(url); if (!r.ok) throw Error(r.status); const cz = r.body.getReader(), k = []; let n = 0;
    for (;;) { const { done, value } = await cz.read(); if (done) break; k.push(value); n += value.length; postep(n); }
    return new Blob(k).arrayBuffer();
  }
  function przygotuj() {
    return biblioteka ||= (async () => {
      const opis = t => { const e = miejsce && miejsce.querySelector('.stan3d'); if (e) e.textContent = t; };
      if (!document.createElement('canvas').getContext('webgl2')) throw Error('webgl');
      opis('Ładuję zawodnika 3D');
      const [, dane] = await Promise.all([skrypt('lib/three-0.187.0.min.js'), pobierz(PLIK3D, n => opis(`Ładuję zawodnika 3D: ${(n / 1e6).toFixed(1).replace('.', ',')} MB`))]);
      R = new T3.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFShadowMap;
      scena = new T3.Scene(); kam = new T3.PerspectiveCamera(35, 10 / 7, .05, 50); zegar = new T3.Timer();
      scena.add(new T3.HemisphereLight(0xffffff, 0xc9d4ff, 2.2)); const s = new T3.DirectionalLight(0xffffff, 2.4); s.position.set(1.5, 4, 2.5); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.normalBias = .02;
      Object.assign(s.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); scena.add(s);
      const mata = new T3.Mesh(new T3.CylinderGeometry(1.5, 1.5, .04, 64), new T3.MeshStandardMaterial({ color: 0xa996f5, roughness: 1 })); mata.position.y = -.021; mata.receiveShadow = true; scena.add(mata);
      dod = new T3.Group(); scena.add(dod);
      const bitmapa = self.createImageBitmap; let g;
      try { self.createImageBitmap = undefined; g = await new Promise((ok, zle) => new T3.GLTFLoader().parse(dane, '', ok, zle)); } finally { self.createImageBitmap = bitmapa; }
      gracz = g.scene; gracz.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); scena.add(gracz);
      mikser = new T3.AnimationMixer(gracz); klipy = Object.fromEntries(g.animations.map(a => [a.name, a]));
      ster = new T3.OrbitControls(kam, R.domElement); ster.enablePan = false; ster.enableDamping = true; ster.minPolarAngle = .15; ster.maxPolarAngle = Math.PI / 2 - .02;
      R.domElement.style.touchAction = duzy ? 'none' : 'pan-y';
      R.domElement.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); R.domElement.setAttribute('role', 'img');
      new ResizeObserver(rozmiar).observe(R.domElement.parentElement || document.body);
      R.setAnimationLoop(klatka);
    })();
  }
  const lezy = i => Math.abs(MODEL3D[i].przod?.[0]) > .5, nogami = i => MODEL3D[i].przod[0] < 0;
  function rozmiar() { const p = R.domElement.parentElement; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (w && h) { R.setSize(w, h, false); kam.aspect = w / h; kam.fov = 2 * Math.atan(Math.max(Math.tan(35 * Math.PI / 360), (id && lezy(id) ? .45 : .27) / kam.aspect)) * 180 / Math.PI; kam.updateProjectionMatrix(); } }
  function klatka(t) {
    if (!miejsce || !miejsce.isConnected) return;
    zegar.update(t); const d = Math.min(zegar.getDelta(), .1) * (stoi || ustaw ? 0 : wolno ? .4 : 1); mikser.update(d);
    for (const [m, v, dl] of tasmy) { m.offset.x = (m.offset.x + v * d / dl) % 1; }
    ster.update();
    for (const m of sciany) { const n = m.userData.n, z = kam.position.clone().sub(m.position).dot(n) * ster.target.clone().sub(m.position).dot(n) < 0; m.material.opacity = z ? .18 : 1; m.material.depthWrite = !z; m.castShadow = false; }
    const c = R.domElement; if (c.parentElement && (c.clientWidth !== c.dataset.w * 1 || c.clientHeight !== c.dataset.h * 1)) { rozmiar(); c.dataset.w = c.clientWidth; c.dataset.h = c.clientHeight; }
    R.render(scena, kam);
  }
  function rekwizyty(lista) {
    dod.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); dod.clear(); tasmy = []; sciany = [];
    for (const r of lista || []) {
      if (r.typ === 'ruch') {
        const k = document.createElement('canvas'); k.width = 128; k.height = 4; const x = k.getContext('2d'); x.fillStyle = '#a996f5'; x.fillRect(0, 0, 128, 4); x.fillStyle = '#9682ea'; x.fillRect(0, 0, 64, 4);
        const tx = new T3.CanvasTexture(k), v = Math.hypot(...r.v); tx.colorSpace = T3.SRGBColorSpace; tx.wrapS = tx.wrapT = T3.RepeatWrapping; tx.repeat.x = 6;
        const m = new T3.Mesh(new T3.CircleGeometry(1.5, 64), new T3.MeshStandardMaterial({ map: tx, roughness: 1 })); m.rotation.set(-Math.PI / 2, 0, Math.atan2(-r.v[1], r.v[0])); m.position.y = .001; m.receiveShadow = true; dod.add(m); tasmy.push([tx, -v, .5]); continue;
      }
      const kol = { sciana: 0x9fb2e6, tasma: 0xe5302a, krzeslo: 0xe08a3c }[r.typ] ?? 0xb9c6e6;
      const m = new T3.Mesh(new T3.BoxGeometry(...r.wym), new T3.MeshStandardMaterial({ color: kol, roughness: .9, transparent: r.typ === 'sciana' })); m.position.set(...r.poz); m.rotation.y = r.obrot || 0; m.castShadow = m.receiveShadow = true; dod.add(m);
      if (r.typ === 'sciana') { m.userData.n = new T3.Vector3(...(r.wym[0] < r.wym[2] ? [1, 0, 0] : [0, 0, 1])).applyAxisAngle(new T3.Vector3(0, 1, 0), r.obrot || 0); sciany.push(m); }
    }
  }
  function kamera(jak) {
    const M = MODEL3D[id], cel = new T3.Vector3(...M.cel), p = new T3.Vector3(...M.kamera).sub(cel), d = p.length(), y = new T3.Vector3(0, 1, 0), f = M.przod ? new T3.Vector3(...M.przod) : p.clone().setY(0).normalize();
    if (jak === 'przod') p.copy(f); if (jak === 'tyl') p.copy(f).negate(); if (jak === 'bok') p.copy(f).applyAxisAngle(y, Math.PI / 2);
    if (jak === 'gora') p.copy(f).multiplyScalar(.25).add(y); else if (jak) p.y = .25;
    const daleko = jak === 'gora' && lezy(id) ? 1.35 : 1;
    ster.minDistance = d * .4; ster.maxDistance = d * 1.7; ster.target.copy(cel); kam.position.copy(cel).add(p.normalize().multiplyScalar(d * daleko)); ster.update();
  }
  function pokaz(nowe) {
    id = nowe; const M = MODEL3D[id]; mikser.stopAllAction(); akcja = mikser.clipAction(klipy[id]); akcja.reset().play(); mikser.update(0); rekwizyty(M.rekwizyty); kamera();
    const e = miejsce.querySelector('.ekran'); e.querySelectorAll(':scope > svg, :scope > img').forEach(s => s.remove()); e.append(R.domElement); R.domElement.setAttribute('aria-label', 'Zawodnik 3D pokazuje ćwiczenie. Przeciągnij w bok, żeby go obrócić.'); rozmiar();
    miejsce.querySelector('.stan3d').textContent = 'Przeciągnij, żeby obrócić. Dotknij dwa razy, żeby powiększyć.'; miejsce.classList.add('gotowe'); stan();
  }
  function stan() { const p = miejsce.querySelector('[data-w=stop]'), w = miejsce.querySelector('[data-w=wolno]'); if (p) p.textContent = stoi || ustaw ? 'Ruszaj' : 'Zatrzymaj'; if (w) w.setAttribute('aria-pressed', wolno); document.querySelectorAll('.etap').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.etap === !ustaw)); miejsce.querySelectorAll('[data-klip]').forEach(b => b.setAttribute('aria-pressed', b.dataset.klip === id)); }
  // Duży widok: ma swój wpis w historii, więc systemowe „wstecz” tylko go zmniejsza
  function powieksz(tak) {
    if (tak === duzy || (tak && !miejsce)) return; duzy = tak; miejsce?.classList.toggle('duze', duzy); document.documentElement.classList.toggle('jest-duze', duzy);
    if (R) { R.domElement.style.touchAction = duzy ? 'none' : 'pan-y'; if (!duzy && miejsce?.isConnected) kamera(); }
  }
  const mniejszy = () => { if (!duzy) return; powieksz(false); if (history.state?.duze) history.back(); };
  const wiekszy = () => { powieksz(true); if (duzy) history.pushState({ duze: 1 }, ''); };
  addEventListener('popstate', () => { if (!history.state?.duze) powieksz(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && duzy) { e.stopImmediatePropagation(); mniejszy(); } }, true);
  document.addEventListener('wheel', e => { if (R && e.target === R.domElement && !duzy) e.stopPropagation(); }, { capture: true, passive: true });
  let tap = 0, tx = 0, ty = 0, zx = 0, zy = 0;
  document.addEventListener('pointerdown', e => { zx = e.clientX; zy = e.clientY; }, true);
  document.addEventListener('pointerup', e => {
    if (!miejsce?.contains(e.target) || !e.target.closest('.ekran') || e.target.closest('button') || Math.hypot(e.clientX - zx, e.clientY - zy) > 10) { tap = 0; return; }
    if (e.timeStamp - tap < 450 && Math.hypot(e.clientX - tx, e.clientY - ty) < 40) { tap = 0; duzy ? mniejszy() : wiekszy(); } else { tap = e.timeStamp; tx = e.clientX; ty = e.clientY; }
  });
  document.addEventListener('click', e => {
    if (e.target.classList.contains('gora3d')) return mniejszy();
    const et = e.target.closest('.etap'); if (et && miejsce && R) { ustaw = et.dataset.etap === '0'; if (ustaw) { mikser.setTime(0); } else stoi = false; return stan(); }
    const b = e.target.closest('[data-w],[data-klip]');
    if (b?.dataset.klip && miejsce?.contains(b) && miejsce.classList.contains('obraz')) { miejsce.querySelector('.ekran img').src = `mini/${b.dataset.klip}.webp`; miejsce.querySelectorAll('[data-klip]').forEach(k => k.setAttribute('aria-pressed', k === b)); return; }
    if (!b || !R || !miejsce?.contains(b)) return; const w = b.dataset.w;
    if (b.dataset.klip) pokaz(b.dataset.klip); else if (w === 'duze') duzy ? mniejszy() : wiekszy(); else if (w === 'stop') { if (ustaw) { ustaw = false; stoi = false; } else stoi = !stoi; } else if (w === 'wolno') wolno = !wolno; else kamera(w); stan();
  });
  return {
    mniejszy, jestDuzy: () => duzy,
    // W pozycjach leżących „przód” i „tył” to widok od głowy albo od stóp
    strony: i => !lezy(i) ? ['Przód', 'Tył'] : nogami(i) ? ['Od stóp', 'Od głowy'] : ['Od głowy', 'Od stóp'],
    ma: i => typeof MODEL3D === 'object' && Object.hasOwn(MODEL3D, i),
    podepnij(m) {
      miejsce = m; if (!m) return mniejszy(); ustaw = 'stoj' in m.dataset; m.classList.toggle('duze', duzy); const chce = m.dataset['3d'];
      przygotuj().then(() => { if (miejsce === m && m.isConnected) { if (!klipy[chce]) throw Error('brak klipu ' + chce); pokaz(chce); } }).catch(e => { console.warn('3D', e); const nigdy = e.message === 'webgl'; if (!nigdy && !klipy) { R?.dispose(); R = null; biblioteka = null; } /* następne ćwiczenie spróbuje pobrać jeszcze raz */
        if (m.isConnected) { m.querySelector('.stan3d').textContent = nigdy ? 'Ta przeglądarka nie pokazuje 3D, więc masz tu obrazek.' : 'Nie udało się pobrać zawodnika 3D. Sprawdź internet i otwórz ćwiczenie jeszcze raz.'; m.classList.remove('gotowe'); m.classList.add('obraz'); } });
    }
  };
})();
