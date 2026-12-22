// Licznik użycia i panel admina. Kod serwera jest w folderze statystyki/. Pusty adres wyłącza wszystko.
const LICZNIK = '';
{
  const adres = window.LICZNIK_TEST || LICZNIK, K = 'krakus-licznik', KROK = 15;
  const wyslij = (co, d) => fetch(adres + co, { method: 'POST', body: JSON.stringify(d), keepalive: true });
  const dzien = () => new Date().toLocaleDateString('sv-SE');
  let mem = null, ruch = Date.now(), kroki = 0;
  const stan = () => {
    let s = mem; try { s = JSON.parse(localStorage.getItem(K)) || mem; } catch {}
    // Nowy losowy numer każdego dnia, więc nie da się śledzić nikogo z dnia na dzień
    return s?.d === dzien() ? s : { d: dzien(), id: Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join(''), s: 0 };
  };
  const zapisz = s => { mem = s; try { localStorage.setItem(K, JSON.stringify(s)); } catch {} };
  const melduj = () => { const s = stan(); zapisz(s); wyslij('/licz', { id: s.id, s: s.s }).catch(() => {}); };

  if (adres && !window.claude) {
    for (const z of ['pointerdown', 'keydown', 'scroll']) addEventListener(z, () => ruch = Date.now(), { passive: true, capture: true });
    // Liczymy czas, gdy strona jest na ekranie i ktoś jej używa albo biegnie stoper
    setInterval(() => {
      if (document.hidden || !(window.cwiczy?.() || Date.now() - ruch < 180000)) return;
      const s = stan(); s.s += KROK; zapisz(s); if (++kroki % 4 === 0) melduj();
    }, KROK * 1000);
    document.addEventListener('visibilitychange', () => document.hidden && melduj());
    setTimeout(melduj, 3000);

    const stopka = document.querySelector('#dol');
    stopka.insertAdjacentHTML('beforeend', '<p class="info">Liczymy, ile telefonów dziennie używa strony i jak długo. Nie zbieramy ksywek ani postępów.</p><button id="admin" aria-label="Panel admina"></button>');
    document.querySelector('#admin').onclick = otworz;
  }

  const czas = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' m' : ''}`; };
  function otworz() {
    const D = document.createElement('dialog'); D.id = 'panel'; D.setAttribute('aria-label', 'Panel admina');
    D.innerHTML = `<form><h2>Panel admina</h2><label for="haslo">Hasło</label><input id="haslo" type="password" inputmode="numeric" autocomplete="off" required><p role="alert"></p><div class="rzad"><button class="btn">Wejdź</button><button type="button" class="btn cichy" data-zam>Zamknij</button></div></form>`;
    document.body.append(D); D.showModal(); D.onclose = () => { clearInterval(zegar); D.remove(); };
    D.onclick = e => { if (e.target === D || e.target.closest('[data-zam]')) D.close(); };
    const F = D.querySelector('form'), I = D.querySelector('input'), P = D.querySelector('[role=alert]'), B = D.querySelector('.btn'); let zegar;
    const blokuj = s => { const kon = Date.now() + s * 1000, r = () => { const z = Math.ceil((kon - Date.now()) / 1000); I.disabled = B.disabled = z > 0; P.textContent = z > 0 ? `Trzy błędne hasła. Spróbuj za ${Math.floor(z / 60)}:${String(z % 60).padStart(2, '0')}.` : ''; if (z <= 0) clearInterval(zegar); }; clearInterval(zegar); zegar = setInterval(r, 500); r(); };
    F.onsubmit = async e => {
      e.preventDefault(); e.stopPropagation(); B.disabled = true; P.textContent = '';
      try {
        const o = await wyslij('/panel', { haslo: I.value }), d = await o.json(); B.disabled = false; I.value = '';
        if (o.ok) pokaz(D, d); else if (d.blokada) blokuj(d.blokada); else if (d.zostalo) { P.textContent = `Złe hasło. ${d.zostalo === 1 ? 'Została 1 próba' : `Zostały ${d.zostalo} próby`}.`; I.focus(); } else throw 0;
      } catch { B.disabled = false; P.textContent = 'Nie udało się połączyć ze statystykami. Spróbuj za chwilę.'; }
    };
  }
  function pokaz(D, { dzis, dni }) {
    const m = Object.fromEntries(dni.map(x => [x.dzien, x])), t0 = new Date(dzis + 'T12:00'), n = Math.min(366, dni.length ? Math.round((t0 - new Date(dni.at(-1).dzien + 'T12:00')) / 864e5) + 1 : 1);
    const L = Array.from({ length: n }, (_, i) => { const t = new Date(t0); t.setDate(t.getDate() - i); const k = t.toLocaleDateString('sv-SE'); return { t, osoby: m[k]?.osoby || 0, sekundy: m[k]?.sekundy || 0 }; });
    const max = Math.max(1, ...L.map(x => x.osoby)), w7 = L.slice(0, 7), sr = x => x.osoby ? czas(x.sekundy / x.osoby) : '–', suma = l => l.reduce((a, x) => a + x.sekundy, 0);
    D.innerHTML = `<h2>Kto korzysta ze strony</h2><dl><div><dt>Osoby dziś</dt><dd>${L[0].osoby}</dd></div><div><dt>Średnio dziś</dt><dd>${sr(L[0])}</dd></div><div><dt>Razem, 7 dni</dt><dd>${czas(suma(w7))}</dd></div></dl>
      <div class="przew" tabindex="0"><table><thead><tr><th>Dzień</th><th>Osoby</th><th>Średnio</th><th>Razem</th></tr></thead><tbody>${L.map(x => `<tr><th scope="row">${x.t.toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'short' })}</th><td><i style="width:${x.osoby / max * 60}%"></i>${x.osoby}</td><td>${sr(x)}</td><td>${x.osoby ? czas(x.sekundy) : '–'}</td></tr>`).join('')}</tbody></table></div>
      <p class="drobne">Jedna osoba to jeden telefon lub komputer w danym dniu.</p><button class="btn" data-zam>Zamknij</button>`;
    D.scrollTop = 0; D.querySelector('.btn').focus({ preventScroll: true });
  }
}
