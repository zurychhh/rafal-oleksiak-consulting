# Spec 58 — fokus z klawiatury w przypiętych scenach /nawyko (PILNE TERAZ 3 resztka d, c)

Zatwierdzenie: PILNE TERAZ 3 (doradca 28.11 13:36) — resztka (d) z recenzji 62 to poprawka błędu, nie nowy pomysł.

## Błąd (odtworzony 18:55, build c1f61d5)
Na telefonie (390×844, 375×667, z paskiem cookies) w przypiętej scenie „Any store engine…” (#integrations) Tab z ostatniego
chipa silnika przenosi fokus na link „Ask which apps connect to your store →”, który leży pod dolną krawędzią przypiętej
sceny (y = 1060–1099 przy oknie 0–766). Sticky nie przewija się do elementu, więc fokus jest niewidoczny (WCAG 2.2 SC 2.4.11).
Chipy #integrations nie miały też `onFocusCapture` — Tab po chipach nie przewijał do ich kroku (w #loyalty tak).

## Zmiana
1. `useStepPin.onFocusCapture`: fokus na elemencie sceny spoza kroków (`[data-sp-step]`), który jest poza oknem minus pasek
   cookies → przewinięcie na koniec toru (dół sekcji przy dole widocznej części okna) — scena się odpina, element w oknie.
2. `#integrations` dostaje `onFocusCapture={sp.onFocusCapture}` (jak #loyalty): Tab po chipach = krok sceny.
3. Treść, wygląd i zachowanie myszą/przewijaniem bez zmian (Z-05).

## Kryteria
- Nowa stała bramka `scripts/pin-focus-check.mjs` w `gates.sh` (/nawyko): każda przypięta sekcja, Tab od pierwszego
  i Shift+Tab od ostatniego elementu aż do wyjścia z sekcji + 1 krok; każdy fokus w oknie (pod paskiem rozdziałów, nad
  paskiem cookies); element wyższy niż okno (panel kokpitu z tabindex) musi zaczynać się w oknie albo je pokrywać.
  Rozmiary 390×844, 375×667, 360×740, 1440×900, 1100×620. Zero sprawdzonych fokusów = FAIL „NIETESTOWANE”.
- Kontrola pozytywna: na buildzie sprzed zmiany bramka daje FAIL dla linku #integrations na 390 i 375.
- Pełne bramki `/nawyko` (gates-bg) bez nowego FAIL; WebKit 390/1440.
- (c) A/B `scroll-perf` /nawyko: ten build vs build sprzed zmiany, przeplatane, w jednym kontenerze — wynik w STATUS.
