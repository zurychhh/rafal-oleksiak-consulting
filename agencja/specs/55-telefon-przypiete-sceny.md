# Spec 55 — PILNE TERAZ 3: „Cashback…” i „Any store engine…” przypięte na telefonie + bramka pin-every-section

Źródło: doradca 28.11.2026 13:36 (Rafał 12:47: „strona na mobile ma tylko fixed scroll w drugiej sekcji”). Termin: 14:40.

## Co
- `useStepPin` (app/nawyko/step-pin.ts) ma tryb wąski: `(max-width:899.98px) and (min-height:560px)` bez ograniczenia ruchu.
  Przypięta jest scena od licznika kroków (`[data-sp-anchor]`) do końca kafla/schematu (`[data-sp-end]`); nagłówek sekcji
  przewija się normalnie przed nią — sticky z ujemnym `top` (`--sp-top`), tor `--sp-h` = padding + scena + n × 60svh.
  Nic nie znika z DOM (Z-05). Za wysoka scena → `zoom` samej sceny (`[data-sp-zoom]`) najniżej 0,86 (najmniejszy tekst ≥ 10 px).
- #loyalty: kafle w jednej komórce siatki, widoczny bieżący (wcześniejsze odjeżdżają w górę, późniejsze czekają niżej);
  pigułki kroków w osobnym rzędzie, licznik + podziałka. #integrations: licznik nad pigułkami silników, zwarty schemat.
- Układ od pierwszej klatki: PIN_JS ustawia `data-nk-pin-n` (ten sam warunek) — rezerwa toru i jeden kafel przed hydratacją,
  wejście z kotwicą `#levels`/`#cashback` bez skoku (CLS 0; bez tego 1,0).
- Geometria stała przy pasku adresu (Safari zmienia `innerHeight` przy przewijaniu): odstęp z `padding-top`, odcinek z `60svh`
  (próbka) liczony raz na szerokość (web.dev „The large, small, and dynamic viewport units”).
- `?pin=1` tylko na localhost: przypięcie mimo `navigator.webdriver` (bramka WebKit).

## Bramki
- `step-pin-check.mjs` + 360×740, 375×667, 390×540: licznik z przewijania, licznik przyklejony (top 0–30), scena nad paskiem
  cookies, najmniejszy tekst ≥ 10 px, `resize` w środku toru nie zmienia kroku, jeden widoczny kafel, kotwice.
- `pin-every-section.mjs` (Chromium) i `pin-every-section-webkit.py` (WebKit, `?pin=1`), 390 i 1440: spis sekcji z ≥ 2
  opcjami; PASS = scena faktycznie przyklejona (prostokąt na wysokości `top`, ≥ 2 próbki) i ≥ (opcje − 1) zmian z przewijania.
  Stan 14:20: #loyalty, #integrations, #finale PASS na 390 i 1440; #cockpit FAIL na 390 (na 1440 PASS); #faq FAIL na obu —
  to pkt 3 PILNE TERAZ 3 (termin 15:40).

## Poza zakresem
Kokpit „For you” i FAQ na telefonie (pkt 3); kokpit i finał w WebKit pod `?pin=1` (własne straże webdriver) — bramka WebKit
wypisuje je jako NIEZNANE-WD, nie PASS.
