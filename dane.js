// Treść planu przepisana z kartki. nazwa/czas/przerwa/tip to tekst z planu, sek/serie/strony sterują minutnikiem.
const TRENINGI = [
  { id: 'trening-1', nr: 1, kolor: 'c1', tytul: 'Zwierzaki i stabilizacja nóg (równowaga, kolana, kostki)', krotko: 'Zwierzaki i stabilizacja nóg',
    kol: ['Ćwiczenie', 'Serie / Czas', 'Przerwa', 'Wskazówka techniczna'], przerwa: 25, dluga: 75, serie: [3], po: 'serii',
    rozgrzewka: 'krążenia bioder i kostek, „spacer po linie” (10 kroków), 8 przysiadów z rękami w przód, 20 s wspięć na palce.',
    kroki: [['biodra', 'Krążenia bioder'], ['kostki', 'Krążenia kostek'], ['linia', '„Spacer po linie”: 10 kroków'], ['przysiad', '8 przysiadów z rękami w przód'], ['wspiecia', '20 s wspięć na palce']],
    cw: [
      { id: 'krzeselko', nazwa: 'Przysiad „krzesełko” (przy ścianie lub z pauzą 1 s)', k: 'Krzesełko', rys: ['krzeselko', 'krzeselko-sciana'], czas: '3 × 25 s', przerwa: '25 s (75 s po serii)', tip: 'Kolana patrzą na wprost, plecy proste', sek: [25] },
      { id: 'wykroki', nazwa: 'Wykroki do tyłu (mały krok)', k: 'Wykroki do tyłu', czas: '3 × 25 s', przerwa: '25 s', tip: 'Stabilny tułów, bez uderzania kolanem', sek: [25] },
      { id: 'mostek', nazwa: 'Mostek biodrowy (Glute Bridge) obunóż / przejście do 1 nogi', k: 'Mostek biodrowy', czas: '3 × 30 s', przerwa: '25 s', tip: 'Mocny brzuch i pośladek na górze', sek: [30] },
      { id: 'pingwin', nazwa: '„Pingwin” – chód na piętach / „czapla” (stanie na 1 nodze)', k: 'Pingwin / czapla', czas: '3 × 30 s (15 s/strona)', przerwa: '25 s', tip: 'Wzrok w jednym punkcie, miękkie kolano', sek: [30], pol: 1, rys: ['pingwin', 'czapla'] },
      { id: 'wspiecia', nazwa: 'Wspięcia na palce obunóż (wolne opuszczanie)', k: 'Wspięcia na palce', czas: '3 × 30 s', przerwa: '25 s', tip: 'Nie opadaj gwałtownie na pięty', sek: [30] }] },
  { id: 'trening-2', nr: 2, kolor: 'c2', tytul: 'Core i góra ciała w formie zabawy', krotko: 'Core i góra ciała',
    kol: ['Ćwiczenie', 'Serie / Czas', 'Przerwa', 'Wskazówka techniczna'], przerwa: 30, dluga: 75, serie: [3], po: 'serii',
    rozgrzewka: '„kot-grzbiet” (8×), młynki ramionami, pajacyki (20 s).',
    kroki: [['kot', '„Kot-grzbiet”: 8 razy'], ['mlynki', 'Młynki ramionami'], ['pajacyki', 'Pajacyki: 20 s']],
    cw: [
      { id: 'deska', nazwa: 'Deska przodem (podpór przodem)', k: 'Deska przodem', czas: '3 × 25 s', przerwa: '30 s (75 s po serii)', tip: 'Ciało w jednej linii, łokcie lekko w tył', sek: [25] },
      { id: 'zolw', nazwa: '„Żółw” (deska na przedramionach)', k: 'Żółw', czas: '3 × 20–25 s', przerwa: '30 s', tip: 'Brak „domku” z pupy i zapadania lędźwi', sek: [20, 25] },
      { id: 'robak', nazwa: '„Martwy robak” (Dead Bug – wolno)', k: 'Martwy robak', rys: ['robak-rece', 'robak-nogi', 'robak'], czas: '3 × 25 s', przerwa: '30 s', tip: 'Najpierw ruch ręki, potem (gdy łatwo) nogi', sek: [25] },
      { id: 'superman', nazwa: '„Superman” (pływanie na brzuchu)', k: 'Superman', rys: ['superman', 'superman-plywanie'], czas: '3 × 25 s', przerwa: '30 s', tip: 'Mały zakres, bez zadzierania głowy', sek: [25] },
      { id: 'deska-bok', nazwa: 'Deska bokiem z kolanem na podłodze', k: 'Deska bokiem', czas: '3 × 25 s (zmiana w połowie)', przerwa: '30 s', tip: 'Biodra uniesione nad podłogą', sek: [25], pol: 1 }] },
  { id: 'trening-3', nr: 3, kolor: 'c3', tytul: 'Zwinność, refleks i wytrzymałość', krotko: 'Zwinność, refleks i wytrzymałość',
    kol: ['Ćwiczenie', 'Czas / Rundy', 'Przerwa', 'Wskazówka techniczna'], przerwa: 30, dluga: 90, serie: [3, 4], po: 'rundzie',
    rozgrzewka: 'trucht w miejscu, krążenia ramion, 5 przysiadów z klaśnięciem pod kolanami.',
    kroki: [['trucht', 'Trucht w miejscu'], ['mlynki', 'Krążenia ramion'], ['klasniecie', '5 przysiadów z klaśnięciem pod kolanami']],
    cw: [
      { id: 'climbers', nazwa: 'Mountain Climbers (tempo kontrolowane)', k: 'Mountain Climbers', czas: '3–4 rundy × 25 s', przerwa: '30 s (90 s po rundzie)', tip: 'Równy oddech, dłonie pod barkami', sek: [25] },
      { id: 'skoki', nazwa: 'Skoki obunóż w bok (nad „linią” z taśmy/kapcia)', k: 'Skoki obunóż w bok', czas: '3–4 rundy × 25 s', przerwa: '30 s', tip: 'Miękkie lądowanie na śródstopiu', sek: [25] },
      { id: 'krab', nazwa: '„Krab” (odwrócony podpór – marsz w miejscu)', k: 'Krab', czas: '3–4 rundy × 25 s', przerwa: '30 s', tip: 'Biodra lekko w górze, barki aktywne', sek: [25] },
      { id: 'niedzwiedz', nazwa: '„Niedźwiedź” (Bear Crawl – mały krok)', k: 'Niedźwiedź', czas: '3–4 rundy × 25 s', przerwa: '30 s', tip: 'Kolana tuż nad podłogą, brak „podskoków”', sek: [25] },
      { id: 'polprzysiad', nazwa: 'Pół-przysiad + szybkie wstawanie na palce (bez skoku)', k: 'Pół-przysiad i na palce', czas: '3–4 rundy × 25 s', przerwa: '30 s', tip: 'Płynność i równowaga po zatrzymaniu', sek: [25] }] }];
const ROZCIAGANIE = { id: 'rozciaganie', kolor: 'c4', tytul: 'Zestaw ćwiczeń na rozciąganie (po treningu – ok. 5–7 min)', krotko: 'Rozciąganie',
  kol: ['Ćwiczenie', 'Czas / Powtórzenia', '', 'Jak wykonać (bez szarpania)'],
  cw: [
    { id: 'czworoglowy', partia: 'Czworogłowy uda', nazwa: 'Przyciąganie pięty do pośladka (z oparciem o ścianę)', k: 'Pięta do pośladka', czas: '2 × 20–30 s / noga', tip: 'Uda blisko siebie, nie wyginaj pleców', sek: [20, 30], strony: ['prawa noga', 'lewa noga'] },
    { id: 'dwuglowy', partia: 'Dwugłowy uda', nazwa: 'Skłon do jednej nogi (na krześle lub w siadzie)', k: 'Skłon do jednej nogi', czas: '2 × 20–30 s / noga', tip: 'Sięgaj dłońmi tam, gdzie wygodnie', sek: [20, 30], strony: ['prawa noga', 'lewa noga'] },
    { id: 'figura4', partia: 'Pośladki / biodra', nazwa: '„Figura 4” (kostka na kolanie w leżeniu na plecach)', k: 'Figura 4', czas: '2 × 25 s / strona', tip: 'Spokojny wydech, barki na podłodze', sek: [25], strony: ['prawa strona', 'lewa strona'] },
    { id: 'motyl', partia: 'Przywodziciele', nazwa: '„Motyl” (stopy złączone w siadzie)', k: 'Motyl', czas: '2 × 25–30 s', tip: 'Delikatny nacisk, bez „trzepotania” na siłę', sek: [25, 30] },
    { id: 'lydki', partia: 'Łydki / Achilles', nazwa: 'Wykrok przy ścianie (proste kolano z tyłu)', k: 'Wykrok przy ścianie', czas: '2 × 25 s / noga', tip: 'Cała stopa zakroczna na podłodze', sek: [25], strony: ['prawa noga', 'lewa noga'] },
    { id: 'klatka', partia: 'Klatka piersiowa i barki', nazwa: 'Splatanie dłoni za plecami + delikatne uniesienie', k: 'Dłonie za plecami', czas: '2 × 20–25 s', tip: 'Proste plecy, brak garbienia', sek: [20, 25] },
    { id: 'dziecko', partia: 'Plecy / odcinek lędźwiowy', nazwa: '„Pozycja dziecka” (siad na piętach, ręce w przód)', k: 'Pozycja dziecka', czas: '2 × 30 s', tip: 'Luźny kark i głębokie oddechy', sek: [30] }] };
const WSKAZOWKI = [
  ['Częstotliwość', '2–3× w tygodniu w dni bez treningu klubowego, z zachowaniem pełnej radości z ruchu.'],
  ['Jakość ponad ilość', 'lepiej zakończyć ćwiczenie 5 sekund wcześniej przy poprawnej postawie niż powtarzać z krzywymi plecami.'],
  ['Bezpieczeństwo', 'ćwiczenia wykonujemy na dywanie lub macie, w skarpetkach antypoślizgowych albo butach sportowych.']];
const ODZNAKI = [
  { rys: 'krzeselko', n: 'Pierwszy trening', o: 'Ukończ dowolny trening', f: s => [s.tren, 1] },
  { rys: 'krab', n: 'Całe zoo', o: 'Pingwin, żółw, robak, krab i niedźwiedź', f: s => [['pingwin', 'zolw', 'robak', 'krab', 'niedzwiedz'].filter(i => s.ile[i]).length, 5] },
  { rys: 'pajacyki', n: 'Hat-trick', o: 'Zrób trening 1, 2 i 3', f: s => [s.rozne, 3] },
  { rys: 'motyl', n: 'Gumowy zawodnik', o: 'Rozciągnij się po 5 treningach', f: s => [s.rozc, 5] },
  { rys: 'superman', n: 'Superbohater', o: 'Ukończ 6 treningów', f: s => [s.tren, 6] },
  { rys: 'skoki', n: 'Mistrz ferii', o: 'Zbierz 100 gwiazdek', f: s => [s.gw, 100] }];
