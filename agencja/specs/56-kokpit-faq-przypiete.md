# Spec 56 — PILNE TERAZ 3 pkt 3: kokpit „Now the same app from your side” na telefonie i FAQ przypięte

Źródło: doradca 28.11.2026 13:36 (pkt 3, termin 15:40), Rafał 11:33 / 12:47 (każda sekcja z opcjami = przypięta scena, także telefon).

## Co
- **#faq** (desktop ≥ 900×600 i telefon < 900 px, wysokość ≥ 560): `useStepPin(6)`; pytanie wybiera przewijanie (6 kroków),
  chip = skrót (`go`, płynny skok z blokadą — bez podmieniania odpowiedzi po drodze), licznik „n of 6” z podziałką nad chipami
  (`aria-hidden`, stan niesie `aria-pressed`). Bez przypięcia (reduced-motion, niskie okno, bez JS) — jak dotąd: chipy na klik.
  Pełna lista pytań w `.nk-qa-sr` bez zmian (Z-05, JSON-LD).
- **#cockpit na telefonie**: panel ma 927–1431 px przy scenie ~650 px, więc „licznik + panel w jednej komórce” z `zoom` ≥ 0,86
  się nie mieści. Zamiast tego: przypięty rząd zakładek + podziałka (nagłówek odjeżdża w górę: sticky z ujemnym `top`), panel
  przesuwa się WEWNĄTRZ przypiętej sceny 1:1 z przewijaniem strony (`translate3d`), po jego końcu przychodzi następna zakładka.
  Odcinek zakładki = nadmiar panelu + postój 35svh (25 % przed przewinięciem treści, 75 % po). Cała treść każdego panelu
  przejeżdża przez widoczną część sceny. Klik zakładki = skok na początek jej odcinka; fokus z klawiatury na elemencie poza
  widoczną częścią sceny przewija stronę do niego. Telefon nie używa `zoom` paneli (tylko desktop).
- `?pin=1` (tylko localhost) także w kokpicie (desktop i telefon) — bramka WebKit mierzy kokpit zamiast „NIEZNANE-WD”.
- Recenzja 62: F1 tor kokpitu przeliczany po pojawieniu się paska cookies; F2 zmiana szerokości w środku toru zostaje na tym samym
  kroku (krok i „w torze” z ostatniego ticku — w chwili zdarzenia `resize` układ jest już przeliczony; tick ze starą geometrią
  wstrzymany do dopasowania); F3 blokada kroku przy płynnym skoku (FAQ).

## Kryteria
- `pin-every-section` Chromium 390×844, 360×740, 375×667, 1440×900: #loyalty, #cockpit, #integrations, #faq, #finale PASS.
- `pin-every-section-webkit.py` 390 i 1440 (WebKit, `?pin=1`): wszystkie 5 PASS (kokpit mierzony, nie NIEZNANE-WD).
- `step-pin-check` bez regresji; CLS 390/1440 = 0; qa.js 9/9; scroll-perf ≤ 100 ms interakcji.
- Zmiana 390→360→390 w środku toru FAQ i kokpitu: ten sam krok / zakładka.

## Poza zakresem / znane
- Przejście telefon ↔ desktop (zmiana trybu) w środku toru nie odtwarza kroku (rzadkie: obrót telefonu daje okno < 560 px, czyli
  bez przypięcia).
- Aktywna zakładka kokpitu na 390 częściowo pod przyciskiem „›” (było przed zmianą; uwaga recenzji 62) — propozycja w „Czeka na Rafała”
  nie jest potrzebna, to poprawka błędu: następny przebieg (`revealTab` z szerokością przycisku).
