# HomeTraining

Strona z planem treningów domowych dla młodych piłkarzy (Orlik Starszy, U-11): trzy treningi, rozgrzewki, rozciąganie, stoper i postępy.

## Uruchomienie

Strona nie wymaga budowania. Uruchom serwer w tym folderze i otwórz http://localhost:8000:

```
python3 -m http.server 8000
```

## Pliki

| Plik | Zawartość |
|---|---|
| `dane.js` | treść planu: ćwiczenia, czasy, przerwy, wskazówki |
| `figurka.js` | rysowana postać i pozy ćwiczeń |
| `widok3d.js` | obracany podgląd 3D (three.js z folderu `lib`) |
| `app.js` | widoki, stoper, prowadzony trening, profile |
| `3d/lista.js` | lista animacji 3D; model to `3d/zawodnik.glb` (jeszcze nie dodany) |
| `filmy/lista.js` | lista filmów |

## Dane graczy

Profile i postępy są zapisane tylko w przeglądarce gracza. Strona niczego nie wysyła na serwer.
