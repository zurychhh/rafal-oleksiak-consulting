# Spec 57 — PILNE TERAZ 3, resztka (a)+(b): aktywna zakładka kokpitu nie pod „›” na telefonie; test resize #cockpit/#faq

Źródło: PILNE TERAZ 3 (doradca 28.11 13:36, Rafał 12:47) — „Czego jeszcze nie ma” w „Dla Rafała” przebiegu 14:38; poprawka błędu w zatwierdzonej pracy, nie nowy pomysł.

## Zakres
- `app/nawyko/NawykoClient.tsx` — `revealTab`: pozycje z prostokątów (nie `offsetLeft`: offsetParent to `.nk-ck-rowwrap`, nie rząd), prawa granica = lewa krawędź `.nk-ck-more` − 12 px, lewa = maska 40 px (bez maski przy scrollLeft 0); cel przewinięcia = początek zakładki − 44 px.
- `app/nawyko/nawyko.css` — `.nk-ck-tabs{scroll-padding-left:44px}`: cel jest punktem przyciągania, więc `scroll-snap` (proximity) nie cofa przewinięcia skryptem (W3C CSS Scroll Snap 1: przewinięcia programowe też są przyciągane).
- `scripts/step-pin-check.mjs` — na telefonie (wantPin && W < 900) dla #cockpit i #faq: przewijanie przez tor, zmiany kroku z `PES.sig`; #cockpit w dół i w górę (do zakładki 1): aktywna zakładka w rzędzie, nie pod „›”, nie w masce lewej krawędzi; prawdziwy `setViewportSize` W→W−30→W w środku drugiego kroku nie zmienia kroku.

## Kryteria akceptacji
1. 390/360/375/320: w każdym kroku kokpitu (w dół i w górę, klik, strzałki, Home/End, „›”, reduced motion) aktywna zakładka w całości widoczna, 0 px pod „›”.
2. scrollLeft po 800 ms bez zmian (przyciąganie nie cofa).
3. Desktop 1440 bez zmian (rząd nie przewija się).
4. Kontrola negatywna: nowy blok `step-pin-check` daje FAIL na buildzie sprzed zmiany.
5. Zero nowych tekstów widocznych dla odwiedzającego.
6. Pełne `gates.sh /nawyko` jak zawsze.

## Wynik
- Pomiar przed: 390 — zakładka 2 i 5 pod „›” (o 47 i 35 px); 360 — zakładka 3 (25 px). Po: 0 we wszystkich krokach na 390/360/375/320.
- Kontrola negatywna na starym buildzie (port 3001): `FAIL 390x844 #cockpit zakladka 5 (w dol): 35 px pod przyciskiem`, `FAIL 360x740 … zakladka 3: 25 px`.
- Recenzja 63 (niezależna): FAIL 1 — powrót do zakładki 1 (w górę, ArrowLeft, Home) zostawiał rząd na scrollLeft 128 (zakładka 1 poza rzędem, l = −122) — regresja mojej pierwszej wersji, test jej nie widział (pomijał zakładkę 1 w drodze w górę i nie sprawdzał maski). Poprawione i rozszerzony test; ponowna recenzja PASS (828 pomiarów, 0 błędów).
