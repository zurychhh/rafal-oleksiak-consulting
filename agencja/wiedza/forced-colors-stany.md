# Spis stanów „wł./wył.” w trybie wysokiego kontrastu (wsad do B18 + B17)

Stan: 27.12.2026 00:37, przebieg krótki (brak zatwierdzonej pracy). **Nic tu nie jest zbudowane** — to gotowy wsad, żeby po zgodzie doradcy zbudować B17+B18 jednym kawałkiem.
Źródło spisu: kod gałęzi `agencja/strona` (9276471), grep po `aria-selected|aria-current|aria-pressed|:checked|.is-on|.ga-on`. Potwierdzone pomiarem na buildzie wcześniej: wiersze oznaczone **[zmierzone]** (zrzuty `agencja/zrzuty/fc-143/`, `fc-146/`, `fc-148/`). Pozostałe: wniosek z kodu wg R157 (stan niesiony WYŁĄCZNIE tłem/cieniem/kolorem tekstu = domyślnie znika).

Zasada poprawki (wzór systemowy, jak przeglądarki dla `<meter>`/zaznaczenia): stan „wł.” = `Highlight` (tło) + `HighlightText` (tekst); stan „wył.” = obramowanie `CanvasText`; elementy czysto graficzne (kropka, tor, gałka) z `forced-color-adjust: none` TYLKO na tym elemencie, nie na sekcji. Otwarte do pomiaru (pkt 150): czy samo `background: Highlight` w `@media (forced-colors: active)` przetrwa bez `forced-color-adjust:none` w Chromium — jeśli tak, `none` jest zbędne.

| # | Trasa | Selektor stanu | Czym niesiony dziś | Znika? | Proponowana reguła w `@media (forced-colors: active)` |
|---|---|---|---|---|---|
| 1 | /nawyko | `.nk-ck-tab[aria-selected=true]` (kokpit) | tło `--brand` + cień inset | **[zmierzone] tak** | `background:Highlight;color:HighlightText;forced-color-adjust:none` (+ `.nk-ck-n` `color:HighlightText`) |
| 2 | /nawyko | `.nk-htabs .is-on` (zakładki telefonu) | kolor tekstu + cień inset 2px | **[zmierzone] tak** | `box-shadow:none;border-top:2px solid Highlight` (border przetrwa) |
| 3 | /nawyko | `.nk-tabs span.is-on` (pasek w makiecie) | kolor + `::before` tłem | tak (kod) | `::before{background:Highlight;forced-color-adjust:none}` |
| 4 | /nawyko | `.nk-sw[aria-pressed=true]` (styl strony, prywatność ×3 warianty) | odwrócone tło/tekst | tak (kod) | `background:Highlight;color:HighlightText;forced-color-adjust:none` |
| 5 | /nawyko | `.nk-store-chip[aria-pressed=true]`, `[aria-current]` w step-pin ×2 | odwrócone tło/tekst | tak (kod) | jak 4 |
| 6 | /nawyko | `.nk-qa-chip[aria-pressed=true]` (FAQ-chipy) | odwrócone tło/tekst | tak (kod) | jak 4 |
| 7 | /nawyko | `.nk-tseg button[aria-pressed=true]` | tło + kolor | tak (kod) | jak 4 |
| 8 | /nawyko | `.nk-sp-steps button[aria-current]` (step-pin ×2) | tło + `border-color` | częściowo: ramka zostaje, ale ta sama u niewybranych | jak 4 |
| 9 | /nawyko | `.nk-acts button[aria-current]` | kolor + `border-bottom` | nie: dolna ramka tylko u wybranego — OK | bez zmian (kontrola w pomiarze) |
| 10 | /nawyko | `.nk-fz-dots button[aria-pressed=true] i` (kropki finału) | tło `currentColor` | tak (kod) | `i{background:Highlight;forced-color-adjust:none}`; niewybrane `border:1px solid CanvasText` |
| 11 | /nawyko | `.nk-ch-ticks li.is-on` (paski przerywnika) | samo tło `--brand` | tak (kod) | `li{border:1px solid CanvasText}` `li.is-on{background:Highlight;forced-color-adjust:none}` |
| 12 | /nawyko | `.nk-lgift.is-on`, `.nk-ledger.is-on`, `.nk-src.is-on` (makiety nagród/apteki) | samo tło `--brand` | tak (kod) | jak 4 (to obraz ekranu aplikacji — rozważyć `forced-color-adjust:none` na całym telefonie-makiecie, decyzja doradcy) |
| 13 | /nawyko | `.nk-gift.is-on`, `.nk-fz-code.is-on` | ramka + tło | nie: ramka/`border-style:solid` odróżnia — OK | bez zmian |
| 14 | /nawyko, /tools | `.sn-nav a[aria-current=page]` | kolor dolnej ramki (niewybrane mają przezroczystą) | **[zmierzone] tak** — wszystkie podkreślone | niewybrane `border-bottom-color:Canvas`; bieżący `border-bottom-color:Highlight` (albo `border-bottom-width:3px`) |
| 15 | /nawyko | `.cb-links a[aria-current]`, `.cb-list a[aria-current]` (pasek rozdziałów) | kolor ramki / tekstu | tak (kod; ten sam wzór co 14) | jak 14; w `.cb-list` dodać `text-decoration:underline` dla bieżącego |
| 16 | /work/genactiv | `.ga-sw input:checked + span` (próbki koloru) | tło próbki + cień | **[zmierzone] tak** — wszystkie białe | `span{forced-color-adjust:none}` (próbka MA pokazywać kolor) + wybrana `outline:3px solid Highlight` |
| 17 | /work/genactiv | `.ga-toggle.ga-on` (+ `::after` gałka) | samo tło toru i gałki | **[zmierzone] tak** — przełącznik znika | tor `border:1px solid CanvasText`; `.ga-on{background:Highlight;forced-color-adjust:none}`; gałka `background:CanvasText` / na `.ga-on` `HighlightText` |
| 18 | /work/genactiv | `.ga-gates li.ga-on` (kropka `i`, oś `::before`) | tło + cień inset | **[zmierzone] tak** — zapalony = niezapalony | `i{border:2px solid CanvasText}` `li.ga-on i, li.ga-on::before{background:Highlight;forced-color-adjust:none}` |
| 19 | /work/genactiv | `.ga-nav a[aria-current=page]` | cień inset | martwy CSS (R156: `.ga-nav` nie istnieje w DOM) | usunąć regułę przy okazji |

Poza zakresem (to animacje/widoczność, nie stan wyboru — tryb kontrastu ich nie dotyczy): `.nk-view.is-on`, `.nk-ok.is-on`, `.nk-late.is-on`, `.nk-fz-list li.is-on`, `.nk-step.is-on`, `.ga-stamp.ga-on`, paski postępu `.nk-ck-prog/.nk-sp-prog .is-on b` (ten ostatni — tło `b`, zniknie; dopisać do 11, jeśli doradca chce postęp w trybie kontrastu).

Wielkość kawałka po zgodzie: ~19 reguł w jednym bloku `@media (forced-colors: active)` na plik (`nawyko.css`, `step-pin.css`, `site-nav.css`, `genactiv.css`), zero zmian w zwykłym trybie; bramka: rozszerzyć `forced-colors-check.js`/`-states.js`/`-gates.js` o porównanie stylu „wł.” vs „wył.” dla każdego wiersza (FAIL gdy identyczne).

Źródła (WebSearch, same tytuły i adresy): MDN „forced-color-adjust” https://developer.mozilla.org/docs/Web/CSS/forced-color-adjust · Adrian Roselli „WHCM and System Colors” https://adrianroselli.com/2021/02/whcm-and-system-colors.html · FAST „High Contrast in FAST” https://fast.design/docs/design-systems/high-contrast · Firefox „High Contrast Mode (HCM) Media Queries” https://firefox-source-docs.mozilla.org/accessible/HCMMediaQueries.html · wcześniej: MDN „<system-color>”, Mozilla Bug 1698336.


## Pomiar pkt 150 (27.12.2026 02:37) — upraszcza wszystkie reguły powyżej

Chromium, emulacja `forcedColors:'active'` (potwierdzona `matchMedia`), strona syntetyczna z kopią reguł `.ga-toggle` (skrypt `agencja/narzedzia/forced-colors-highlight.js`, zrzut `agencja/zrzuty/fc-150/fc150-active.png`). Kolor systemowy podany wprost (`background: Highlight`) **przetrwa bez `forced-color-adjust: none`** — wariant A i B dają ten sam `rgba(5,0,73,.8)` i ten sam obraz. Przeglądarka nadpisuje tylko kolory autorskie; systemowe zostawia. Za to stan „wył.” bez ramki znika całkiem (tor i gałka białe na białym — wariant A/B). **Wniosek dla wsadu B17+B18:** w wierszach 1–18 skreślić `forced-color-adjust:none` (wyjątek: wiersz 16, próbki koloru — tam autorski kolor MA zostać); zamiast tego każdy element stanu dostaje ramkę `CanvasText`, stan „wł.” `Highlight` + `HighlightText`, gałka/kropka `CanvasText`/`HighlightText` (wariant C na zrzucie). Mniej ryzyka: `none` wyłącza też dostosowanie tekstu w środku elementu. Ograniczenie: tylko Chromium; Firefox i prawdziwy Windows nie sprawdzone (pkt 151). Źródła (WebSearch): WPT „forced-colors-mode-03” https://chromium.googlesource.com/external/w3c/web-platform-tests/+/refs/tags/merge_pr_40291/forced-colors-mode/forced-colors-mode-03.html · Adrian Roselli „WHCM and System Colors” https://adrianroselli.com/2021/02/whcm-and-system-colors.html · MDN „forced-color-adjust” https://developer.mozilla.org/docs/Web/CSS/forced-color-adjust

## Zakres ważności (27.12.2026 04:37, pkt 151)

Wynik pkt 150 zmierzony **tylko w Chromium** (emulacja). Firefox: **nie sprawdzone** — przeglądarki nie ma w środowisku, pobieranie zablokowane. Warunek bramki dla wsadu B17+B18 po zgodzie: w opisie kawałka napisać „sprawdzone w Chromium”; jeśli dostępny drugi silnik z trybem kontrastu, zmierzyć te same pary „wł./wył.” przed commitem, a przy innym wyniku dodać `forced-color-adjust:none` do reguł z `Highlight` (R161). Źródła (WebSearch, same tytuły): https://firefox-source-docs.mozilla.org/accessible/HCMMediaQueries.html · https://firefox-source-docs.mozilla.org/accessible/HCMCSSChecklist.html

## Zależność od pkt 150 i warianty zapasowe (27.12.2026 06:37, pkt 152, bez buildu)

Które wiersze opierają się WYŁĄCZNIE na wyniku pkt 150 (kolor systemowy podany wprost przetrwa bez `forced-color-adjust:none`; zmierzone tylko w Chromium):
- **Tło `Highlight` (zależne):** 1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 17, 18 — 12 wierszy. Wariant zapasowy (gdy drugi silnik nadpisze `Highlight`): dopisać `forced-color-adjust:none` TYLKO na elemencie stanu i wtedy ustawić wprost także tekst i ramkę (`color:HighlightText; border-color:Highlight`), bo `none` wyłącza dostosowanie całego elementu z tekstem w środku. Dla kropek/torów/gałek (3, 10, 11, 17, 18) `none` jest bezpieczne — brak tekstu.
- **Ramka `Highlight`/`Canvas` (zależne w ten sam sposób):** 2, 14, 15. Wariant zapasowy NIE przez `none` (to linki i zakładki z tekstem), tylko sygnał niezależny od koloru: bieżący `border-bottom-width:3px` + `text-decoration:underline`, niewybrane `border-bottom-width:0`. Zalecenie: użyć tego wariantu od razu — działa w każdym silniku, więc zależność od pkt 150 znika.
- **Niezależne:** 9, 13 (rozróżnia grubość/styl ramki), 16 (już ma `none`, bo próbka MA pokazać kolor autorski), 19 (usunięcie martwego CSS).

Wniosek dla wsadu B17+B18: tam, gdzie stan da się nieść kształtem (grubość ramki, podkreślenie, wypełnienie vs obrys), wybieramy kształt — wtedy wynik w drugim silniku nie zmienia kodu. Kolor `Highlight` zostaje jako dodatek. Źródła (WebSearch, same tytuły): Firefox „HCM CSS Self-Check Guide” https://firefox-source-docs.mozilla.org/accessible/HCMCSSChecklist.html · Firefox „Colors and High Contrast Mode” https://firefox-source-docs.mozilla.org/accessible/ColorsAndHighContrastMode.html · Adrian Roselli „WHCM and System Colors” https://adrianroselli.com/2021/02/whcm-and-system-colors.html
