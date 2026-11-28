# Recenzja 64 — spec 58 (fokus w przypiętych scenach), niezależny recenzent 28.11 ~19:40
1. Kod: PASS. Handler tylko przy przypięciu i dla elementu spoza kroków; element w oknie → bez przewinięcia. Chipy #integrations (data-sp-step) przy Tab zmieniają krok; klik bez zmian.
   Ważne (poprawione przed commitem): klik myszą w częściowo widoczny link też przewijał → warunek `:focus-visible`.
   Drobne: element nad oknem też skacze na koniec toru — właściwe (sticky).
2. Bramka: PASS. Nowy build 390/1440: 127 fokusów, 0 FAIL. Stary build 390: 1 FAIL dokładnie na „Ask which apps…” (y=1060..1099, okno 0..766) — kontrola pozytywna działa.
   Drobne: reguła dla elementów wyższych niż okno luźna (ucięty obrys wysokiego panelu nie zostanie złapany).
3. Zrzut 390 po Tab z „Custom store”: fokus na linku y=687..726, obrys widoczny na obu liniach, pasek cookies nie zasłania — `agencja/podglad/p58-int-focus-390.png`.
