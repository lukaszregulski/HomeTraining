// Licznik użycia strony. Zapisuje tylko: dzień, losowy numer telefonu ważny jeden dzień i liczbę sekund.
// Hasło do panelu jest w sekrecie HASLO na Cloudflare, nigdy w tym repozytorium.
const DOBA = 4 * 3600, LIMIT_TELEFONOW = 3000, PROBY = 3, BLOKADA = 600;
const dzis = (t = Date.now()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(t);
const skrot = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
// W IPv6 jeden dom dostaje cały blok adresów, więc liczymy próby na blok, a nie na pojedynczy adres
const siec = ip => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;

let gotowe;
const baza = db => gotowe ||= db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS uzycie (dzien TEXT, numer TEXT, sekundy INTEGER, PRIMARY KEY (dzien, numer)) WITHOUT ROWID'),
  db.prepare('CREATE TABLE IF NOT EXISTS proby (kto TEXT PRIMARY KEY, ile INTEGER, do INTEGER)')
]).catch(e => { gotowe = null; throw e; });

async function licz(db, dane) {
  const s = Math.floor(dane.s);
  if (!/^[a-z0-9]{16}$/.test(dane.id) || !(s >= 0)) return 400;
  await db.prepare(`INSERT INTO uzycie SELECT ?1, ?2, ?3
    WHERE EXISTS (SELECT 1 FROM uzycie WHERE dzien = ?1 AND numer = ?2) OR (SELECT COUNT(*) FROM uzycie WHERE dzien = ?1) < ?4
    ON CONFLICT DO UPDATE SET sekundy = MAX(sekundy, excluded.sekundy)`).bind(dzis(), dane.id, Math.min(s, DOBA), LIMIT_TELEFONOW).run();
  return 204;
}

async function panel(db, dane, haslo, ip) {
  if (!haslo) return [500, { blad: 'brak hasła na serwerze' }];
  const t = Math.floor(Date.now() / 1000), kto = await skrot(siec(ip) + haslo);
  await db.prepare('DELETE FROM proby WHERE do <= ?').bind(t).run();
  // Najpierw zajmujemy próbę, potem sprawdzamy hasło. Dzięki temu wiele zapytań naraz nie ominie limitu.
  const p = await db.prepare(`INSERT INTO proby VALUES (?1, 1, ?2) ON CONFLICT DO UPDATE SET ile = ile + 1,
    do = CASE WHEN ile < ?3 THEN excluded.do ELSE do END RETURNING ile, do`).bind(kto, t + BLOKADA, PROBY).first();
  if (p.ile > PROBY) return [429, { blokada: p.do - t }];
  if (await skrot(String(dane.haslo) + kto) !== await skrot(haslo + kto)) return p.ile === PROBY ? [429, { blokada: p.do - t }] : [401, { zostalo: PROBY - p.ile }];
  await db.prepare('DELETE FROM proby WHERE kto = ?').bind(kto).run();
  const { results } = await db.prepare('SELECT dzien, COUNT(*) AS osoby, SUM(sekundy) AS sekundy FROM uzycie GROUP BY dzien ORDER BY dzien DESC LIMIT 366').all();
  return [200, { dzis: dzis(), dni: results }];
}

export default {
  async fetch(zad, env) {
    const skad = zad.headers.get('Origin'), adres = new URL(zad.url).pathname;
    const nagl = { 'Access-Control-Allow-Origin': env.STRONA, 'Vary': 'Origin', 'Cache-Control': 'no-store' };
    if (zad.method !== 'POST') return new Response('Licznik działa.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (skad !== env.STRONA) return new Response(null, { status: 403 });
    let dane; try { const t = await zad.text(); if (t.length > 500) throw 0; dane = Object(JSON.parse(t)); } catch { return new Response(null, { status: 400, headers: nagl }); }
    await baza(env.DB);
    if (adres === '/licz') return new Response(null, { status: await licz(env.DB, dane), headers: nagl });
    if (adres === '/panel') { const [status, o] = await panel(env.DB, dane, env.HASLO, zad.headers.get('CF-Connecting-IP') || '?'); return Response.json(o, { status, headers: nagl }); }
    return new Response(null, { status: 404, headers: nagl });
  }
};
