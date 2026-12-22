# HomeTraining

Strona z planem treningów domowych dla młodych piłkarzy (Orlik Starszy, U-11): trzy treningi, rozgrzewki, rozciąganie, stoper, kalendarz i postępy.

## Uruchomienie

Strona nie wymaga budowania. Uruchom serwer w tym folderze i otwórz http://localhost:8000:

```
python3 -m http.server 8000
```

## Pliki

| Plik | Zawartość |
|---|---|
| `dane.js` | treść planu: ćwiczenia, czasy, przerwy, wskazówki |
| `figurka.js` | rysowana postać w profilu gracza |
| `widok3d.js` | obracany podgląd 3D (three.js z folderu `lib`) |
| `app.js` | widoki, stoper, kalendarz, prowadzony trening, profile |
| `jak.js` | opisy „jak się ustawić” i „jak ćwiczyć” |
| `3d/` | model zawodnika z animacjami (`zawodnik-*.glb`) i ich lista (`lista.js`) |
| `mini/`, `tlo.webp` | obrazki ćwiczeń i tło strony startowej |
| `filmy/lista.js` | lista filmów |

## Dane graczy

Profile i postępy są zapisane tylko w przeglądarce gracza. Strona niczego nie wysyła na serwer.
