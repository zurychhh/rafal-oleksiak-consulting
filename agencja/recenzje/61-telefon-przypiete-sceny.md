# Recenzja 61 — spec 55 (niezależny recenzent-subagent, sesja bez budowy), 28.11 ~14:05

Werdykt pierwszej wersji: FAIL. Znalezione i poprawione:
- I1 geometria liczona z prostokątów w trakcie przypięcia → każdy `resize` (pasek adresu, cookies) cofał krok do 1 (2488→3241 px). Poprawka: odstęp z `padding-top`, odcinek `60svh` raz na szerokość; test `resize` w środku toru w `step-pin-check`.
- I2 wejście z kotwicą na 390: CLS 1,57 / 0,53 / 0,88 (sekcja zmieniała wysokość po hydratacji). Poprawka: `data-nk-pin-n` w PIN_JS + rezerwa toru. Po poprawce: CLS 0,000 (skrypt recenzenta t4).
- I3 kotwica ustawiona, gdy geometria jeszcze nieznana → licznik zostawał „1 of 3”. Poprawka: kotwica czeka na dopasowanie, po dopasowaniu zdarzenie scroll. Po: „3 of 3” 5/5, „2 of 3” 4/4.
- I4 zoom do 0,62 → 7,7 px tekstu na 375×667. Poprawka: zwarte kafle/schemat na telefonie, zoom ≥ 0,86, bramka „najmniejszy tekst ≥ 10 px”.
- I5 `pin-every-section` uznawała `position:sticky` w CSS za przypięcie. Poprawka: „przyklejona” = prostokąt na wysokości `top` w ≥ 2 próbkach.
PASS: brak przechwytywania kółka (120 px na ruch, zero preventDefault, bez scroll-snap), klik pigułki, Tab, reduced-motion, 390×540, 844×390, desktop bez regresji.
Zostaje (drobne): akceptacja cookies w środku #integrations zmienia zoom sceny (CLS 0,315 w teście programowym; prawdziwe kliknięcie jest wejściem użytkownika — wyłączone z CLS); zmiana silnika przesuwa schemat o ~4 px (0,002).
