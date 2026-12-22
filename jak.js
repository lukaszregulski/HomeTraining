// Dwa kroki do każdego ćwiczenia: [jak się ustawić, jak ćwiczyć]. Uzupełnienie kartki, do sprawdzenia przez trenera.
const JAK = {
  krzeselko: ['Stań prosto, stopy na szerokość bioder, palce stóp do przodu. Ręce wyciągnij przed siebie. Przy ścianie: oprzyj o nią plecy, a stopy postaw kawałek przed sobą.', 'Cofnij biodra i zejdź w dół tak, jakby za tobą stało krzesło. Zatrzymaj się na 1 sekundę i wróć do góry. Kolana nie uciekają do środka. Przy ścianie zsuń się, aż uda będą poziomo (nie niżej), i trzymaj.'],
  wykroki: ['Stań prosto, stopy na szerokość bioder, ręce ugięte jak w biegu.', 'Zrób mały krok do tyłu i ugnij oba kolana. Tylne kolano zbliż do podłogi, ale jej nie uderzaj. Przednie kolano zostaje nad stopą i nie ucieka do środka. Wróć i zmień nogę.'],
  mostek: ['Połóż się na plecach i ugnij kolana. Całe stopy stoją na podłodze blisko pośladków, ręce leżą wzdłuż ciała.', 'Napnij pośladki i unieś biodra, aż kolana, biodra i barki będą w jednej linii. Nie wyginaj pleców. Gdy to łatwe, wyprostuj na górze jedną nogę. Wolno opuść biodra.'],
  pingwin: ['Pingwin: stań prosto na piętach, palce w górze. Czapla: stań na jednej nodze, drugie kolano unieś na wysokość biodra.', 'Jako pingwin idź małymi krokami na piętach. Jako czapla stój spokojnie, lekko ugnij kolano nogi, na której stoisz, i patrz w jeden punkt. W połowie czasu zmień nogę.'],
  wspiecia: ['Stań prosto, stopy na szerokość bioder. Możesz lekko oprzeć dłoń o ścianę.', 'Wejdź wysoko na palce obu stóp. Potem bardzo wolno opuść pięty na podłogę.'],
  deska: ['Uklęknij i postaw dłonie pod barkami. Wyprostuj nogi do tyłu i oprzyj się na palcach stóp.', 'Trzymaj głowę, plecy i nogi w jednej linii. Pupa nie idzie do góry, a brzuch nie opada. Napnij brzuch i spokojnie oddychaj.'],
  zolw: ['Połóż się na brzuchu. Oprzyj się na przedramionach, łokcie są pod barkami. Wyprostuj nogi i stań na palcach stóp.', 'Unieś biodra tak, żeby całe ciało było proste. Napnij brzuch i spokojnie oddychaj.'],
  robak: ['Połóż się na plecach. Wyciągnij ręce prosto do sufitu. Unieś nogi i zegnij biodra i kolana pod kątem 90 stopni.', 'Cały czas dociskaj dół pleców do podłogi. Najpierw ruszaj samymi rękami: wolno opuść jedną za głowę, wróć i zmień. Potem same nogi: ręce trzymaj za głową, a pięty na zmianę opuszczaj lekko do maty. Na koniec razem: ręka i przeciwna noga. Gdy plecy się odrywają, opuszczaj nogę mniej.'],
  superman: ['Połóż się na brzuchu. Wyciągnij ręce prosto przed siebie i wyprostuj nogi. Patrz w podłogę.', 'Napnij brzuch i pośladki. Z wydechem unieś trochę ręce, klatkę piersiową i nogi, wszystko naraz. Trzymaj 2–3 sekundy i wolno opuść. W wersji „pływanie” unoś na zmianę rękę i przeciwną nogę.'],
  'deska-bok': ['Połóż się na boku i oprzyj na przedramieniu, łokieć jest pod barkiem. Dolne kolano zegnij pod kątem 90 stopni i zostaw na podłodze. Górną nogę wyprostuj.', 'Unieś biodra wysoko nad podłogę i wyciągnij górną rękę do sufitu. Trzymaj ciało w jednej linii i nie daj biodrom opaść. W połowie czasu zmień stronę.'],
  climbers: ['Ustaw się jak do deski: dłonie pod barkami, nogi proste, ciało w jednej linii.', 'Przyciągnij jedno kolano pod brzuch, cofnij nogę i zmień. Rób to równo, bez pośpiechu, a biodra trzymaj nisko, w linii z plecami.'],
  skoki: ['Stań obok linii z taśmy albo kapcia. Stopy trzymaj razem, kolana lekko ugnij.', 'Przed skokiem zejdź trochę niżej i zamachnij się rękami. Przeskakuj obunóż na drugą stronę linii i z powrotem. Ląduj cicho, na ugiętych kolanach, które nie schodzą się do środka.'],
  krab: ['Usiądź i postaw dłonie za sobą, a stopy przed sobą. Kolana są ugięte. Unieś biodra nad podłogę.', 'Maszeruj w miejscu: odrywaj na zmianę rękę i przeciwną nogę. Biodra cały czas trzymaj w górze.'],
  niedzwiedz: ['Stań na czworakach: dłonie pod barkami, kolana pod biodrami. Unieś kolana trochę nad podłogę.', 'Idź małymi krokami. Przesuwaj razem rękę i przeciwną nogę. Plecy trzymaj płasko jak stół, a kolana tuż nad podłogą.'],
  polprzysiad: ['Stań prosto, stopy na szerokość bioder.', 'Zejdź do połowy przysiadu z prostymi plecami i kolanami nad stopami, a potem szybko wstań i wejdź na palce. Zatrzymaj się na chwilę i powtórz. Nie skacz.'],
  czworoglowy: ['Stań bokiem do ściany i oprzyj o nią dłoń. Zegnij nogę i drugą ręką złap palcami za przód stopy.', 'Dociągnij całą stopę pod pośladek i trzymaj. Kolana są blisko siebie, a plecy proste. Potem zmień nogę.'],
  dwuglowy: ['Usiądź. Jedną nogę wyprostuj przed sobą, a drugą zegnij i połóż jej stopę przy udzie prostej nogi.', 'Pochyl się do prostej nogi i sięgnij w stronę stopy. Plecy trzymaj długie, nie garb się. Trzymaj bez szarpania, potem zmień nogę.'],
  figura4: ['Połóż się na plecach. Stopę jednej nogi oprzyj bokiem na kolanie drugiej, tak żeby powstała cyfra 4. Palce tej stopy zadrzyj do góry.', 'Złap za udo dolnej nogi i przyciągnij je do siebie. Głowa i barki leżą na podłodze. Trzymaj, a potem zmień stronę.'],
  motyl: ['Usiądź prosto. Złącz podeszwy stóp i pozwól kolanom opaść na boki. Złap stopy dłońmi.', 'Łokciami delikatnie dociskaj kolana w dół i trzymaj. Nie machaj kolanami i nie rób tego na siłę.'],
  lydki: ['Stań przodem do ściany i oprzyj o nią dłonie. Jedną nogę postaw daleko z tyłu, palce do przodu.', 'Ugnij przednie kolano i pochyl się do ściany. Tylne kolano jest proste, a pięta zostaje na podłodze. Potem zmień nogę.'],
  klatka: ['Stań prosto. Spleć dłonie za plecami, na wysokości pośladków.', 'Wyprostuj łokcie i delikatnie unieś dłonie w górę. Trzymaj, nie pochylaj się.'],
  dziecko: ['Uklęknij i usiądź na piętach. Kolana mogą być trochę rozsunięte.', 'Pochyl się do przodu, połóż czoło blisko podłogi i wyciągnij ręce daleko przed siebie. Oddychaj głęboko.']
};
// Rozgrzewka: jak wykonać każdy krok
const JAK_ROZG = {
  biodra: 'Stań prosto, stopy na szerokość bioder, dłonie oprzyj na biodrach. Rób biodrami duże, wolne kółka. Po kilku kółkach zmień kierunek.',
  kostki: 'Stań prosto i oprzyj palce jednej stopy o podłogę. Rób kostką wolne kółka w obie strony. Potem zmień nogę.',
  linia: 'Wyobraź sobie linię na podłodze. Idź po niej powoli i stawiaj piętę tuż przed palcami drugiej stopy. Ręce trzymaj na boki i patrz przed siebie.',
  przysiad: 'Stań prosto, stopy na szerokość bioder, ręce wyciągnij przed siebie. Cofnij biodra i zejdź w dół jak na krzesło, a potem wstań. Pięty zostają na podłodze, a kolana patrzą tam, gdzie palce stóp.',
  wspiecia: 'Stań prosto, stopy na szerokość bioder. Wejdź wysoko na palce i powoli opuść pięty.',
  kot: 'Uklęknij i oprzyj dłonie o podłogę pod barkami. Wygnij plecy w górę jak kot i opuść głowę. Potem wolno wróć i lekko unieś głowę.',
  mlynki: 'Stań prosto i wyciągnij ręce. Rób ramionami duże kółka, najpierw w przód, potem w tył. Barki trzymaj nisko.',
  pajacyki: 'Skocz do rozkroku i unieś ręce na boki w górę. Potem skocz z powrotem, nogi razem, ręce w dół. Ląduj miękko, na lekko ugiętych kolanach.',
  trucht: 'Biegnij w miejscu lekko i cicho. Unoś kolana i pracuj ugiętymi rękami jak przy bieganiu.',
  klasniecie: 'Zrób przysiad z prostymi plecami i klaśnij w dłonie pod kolanami. Potem wstań do końca.'
};
