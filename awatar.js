// Portret gracza: głowa i koszulka w stylu zawodnika 3D. Kolory i fryzury z WYGLAD (figurka.js).
let nrAwatara = 0;
function awatar(l) {
  const n = 'aw' + ++nrAwatara, sk = WYGLAD.skora[l.skora], wl = WYGLAD.kolor[l.kolor], ko = WYGLAD.koszulka[l.koszulka], styl = WYGLAD.wlosy[l.wlosy], u = x => `url(#${n}${x})`;
  const mix = (k, z, ile) => { const a = parseInt(k.slice(1), 16), b = parseInt(z.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((a >> s & 255) * (1 - ile) + (b >> s & 255) * ile).toString(16).padStart(2, '0')).join(''); };
  const jas = (k, i) => mix(k, '#ffffff', i), cie = (k, i) => mix(k, '#2a0f2e', i);
  const kula = (id, k, a, b, x = .4, y = .3, r = .75) => `<radialGradient id="${n}${id}" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${jas(k, a)}"/><stop offset=".5" stop-color="${k}"/><stop offset="1" stop-color="${cie(k, b)}"/></radialGradient>`;
  const H = `fill="${u('h')}"`, pasmo = d => `<path d="${d}" fill="none" stroke="${jas(wl, .32)}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  const loki = p => p.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${H}/>`).join('');
  const W = {
    krotkie: ['', `<path d="M52 92C42 40 78 20 108 22C142 20 162 50 149 92C146 80 143 72 137 66C128 68 122 64 118 57C110 67 92 70 80 63C74 72 58 74 52 92Z" ${H}/><path d="M88 28C96 12 114 8 128 14C121 17 120 22 124 30C112 36 98 35 88 28Z" ${H}/>` + pasmo('M68 52C76 38 90 32 104 33')],
    kucyk: [`<path d="M140 46C176 34 190 66 180 96C176 114 168 124 158 128C166 106 160 84 142 72Z" ${H}/>`, `<path d="M51 98C40 46 74 22 102 22C134 22 160 46 149 98C147 80 140 66 124 56C108 74 72 74 58 78C54 84 52 90 51 98Z" ${H}/><circle cx="148" cy="54" r="8" fill="${ko}" stroke="#fff" stroke-width="3"/>` + pasmo('M66 54C76 38 92 33 108 35')],
    loki: [loki([[50, 84, 16], [150, 84, 16], [52, 104, 12], [148, 104, 12]]), loki([[56, 64, 17], [144, 64, 17], [68, 44, 18], [132, 44, 18], [88, 32, 18], [112, 32, 18], [100, 44, 20], [78, 58, 13], [122, 58, 13], [100, 60, 12]]) + [[64, 40], [88, 27], [114, 27], [52, 62]].map(([x, y]) => pasmo(`M${x - 6} ${y + 3}q5 -8 12 -4`)).join('')],
    czapka: ['', `<path d="M51 96C49 86 50 76 53 68L147 68C150 76 151 86 149 96C145 88 141 82 137 80L63 80C59 82 55 88 51 96Z" ${H}/><path d="M48 72C46 34 74 18 100 18C126 18 154 34 152 72C120 62 80 62 48 72Z" fill="${u('k')}"/><path d="M46 60C78 50 122 50 154 60C157 66 157 74 154 78C122 68 78 68 46 78C43 74 43 66 46 60Z" fill="#fff"/><circle cx="100" cy="17" r="11" fill="#fff"/><path d="M78 26L74 50M100 24V48M122 26L126 50" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`]
  };
  const [tyl, przod] = W[styl] || W[Object.keys(W)[l.wlosy]];
  const oko = x => `<ellipse cx="${x}" cy="96" rx="11.5" ry="13.5" fill="#fff"/><circle cx="${x + (x < 100 ? 1.5 : -1.5)}" cy="97.500" r="8" fill="${u('o')}"/><circle cx="${x + (x < 100 ? 1.5 : -1.5)}" cy="97.500" r="4.200" fill="#1c1030"/><circle cx="${x + 4}" cy="93" r="2.800" fill="#fff"/><path d="M${x - 12} 92Q${x} 77 ${x + 12} 92" fill="none" stroke="#3a1f1a" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>${kula('s', sk, .22, .2)}${kula('h', wl, .22, .35, .35, .2, .9)}${kula('k', ko, .18, .32, .35, .15, 1)}<radialGradient id="${n}o" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#8fd46a"/><stop offset="1" stop-color="#2f7d3b"/></radialGradient></defs>
  ${tyl}<path d="M22 204C22 172 48 158 80 152L120 152C152 158 178 172 178 204Z" fill="${u('k')}"/><path d="M44 204C44 190 46 182 50 174M156 204C156 190 154 182 150 174" stroke="${cie(ko, .4)}" stroke-width="3" fill="none" opacity=".5"/>
  <path d="M82 134H118V154C112 168 88 168 82 154Z" fill="${cie(sk, .22)}"/><path d="M76 151C82 172 118 172 124 151L131 154C124 182 76 182 69 154Z" fill="#fff"/><path d="M128 178h18v9c0 7-5 10-9 12c-4-2-9-5-9-12z" fill="#fff"/><path d="M132 183h10v4c0 4-3 6-5 7c-2-1-5-3-5-7z" fill="#2a6df4"/>
  <circle cx="48" cy="102" r="12" fill="${u('s')}"/><circle cx="152" cy="102" r="12" fill="${u('s')}"/><circle cx="49" cy="103" r="6" fill="${cie(sk, .25)}" opacity=".6"/><circle cx="151" cy="103" r="6" fill="${cie(sk, .25)}" opacity=".6"/>
  <path d="M51 88C51 50 74 36 100 36C126 36 149 50 149 88C149 124 128 146 100 146C72 146 51 124 51 88Z" fill="${u('s')}"/>
  <ellipse cx="66" cy="116" rx="10" ry="7" fill="#ff5a4d" opacity=".28"/><ellipse cx="134" cy="116" rx="10" ry="7" fill="#ff5a4d" opacity=".28"/>
  ${oko(79)}${oko(121)}<path d="M66 77Q78 70 89 76M111 76Q122 70 134 77" fill="none" stroke="${cie(wl, .25)}" stroke-width="5" stroke-linecap="round"/>
  <path d="M94 109Q100 115 106 109" fill="none" stroke="${cie(sk, .4)}" stroke-width="3.500" stroke-linecap="round"/><path d="M82 121Q100 128 118 121Q114 138 100 138Q86 138 82 121Z" fill="#8c1f2f"/><path d="M85 122.500Q100 128 115 122.500L113 127Q100 131 87 127Z" fill="#fff"/>${przod}</svg>`;
}
