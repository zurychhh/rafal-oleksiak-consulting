# Rubryka tekstów strony (bramka; wprowadzona 22.11.2026 po uwadze Rafała)

**Skąd:** nagłówek „Your name on it, not mine.” przeszedł budowę, dwie recenzje i przegląd doradcy, a Rafał w sekundę ocenił go
jako „super głupie i egocentryczne”. Powód: recenzje sprawdzały formę (kicz, płynność, dostępność, źródła liczb), a nikt nie
czytał tekstów oczami kupującego. Ta rubryka to naprawia. Niespełniony punkt = tekst do przepisania przed commitem.

## Zasady (każdy nagłówek, podtytuł, przycisk, etykieta i komunikat)
1. **Bohaterem jest marka klienta i jej klient, nigdy autor strony.** Żadnego „I / me / my / mine / we / our” w nagłówkach,
   podtytułach i przyciskach scen produktu i narzędzi. Pierwsza osoba tylko tam, gdzie mówi człowiek do człowieka:
   formularz, zgody, stopka, potwierdzenie wysyłki.
2. **Jasność przed błyskotliwością.** Nagłówek mówi, co odwiedzający dostaje albo co widzi. Żadnych gier słów, kontrastów
   dla efektu („X, not Y”), żartów ani haseł, których nie da się powiedzieć klientowi na głos w rozmowie bez zażenowania.
3. **Test bez kontekstu.** Każdy nagłówek musi być zrozumiały sam, wyrwany ze strony. Jeśli wymaga sceny obok, jest za słaby.
4. **Konkret zamiast przymiotnika.** Liczba, dzień, czynność, rzecz na ekranie. Żadnych „seamless, powerful, effortless,
   unlock, supercharge, game-changing” i podobnych.
   Źródło (dodane 29.11): Morkes i Nielsen, „Concise, SCANNABLE, and Objective: How to Write for the Web”, NN/g 1997
   (https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/): tekst obiektywny
   zamiast promocyjnego +27% użyteczności, zwięzły +58%, łatwy do przeglądania +47%, razem +124%. Dlatego zasada
   obejmuje też tekst ciągły (akapity scen, FAQ), nie tylko nagłówki: czytelnik-kupujący oznacza przymiotnik bez
   dowodu w akapicie jako „puste”. Stan 29.11: 0 słów z listy `BANNED` w `app/nawyko` i `app/components` (grep).
5. **Jedna myśl.** Nagłówek do ok. 8 słów; scena do ok. 12 słów plus jedno zdanie.
6. **Ton: rzeczowy doradca, nie sprzedawca i nie kumpel.** Bez wykrzykników, bez emoji, bez przechwałek o autorze.
8. **Pierwsze dwa słowa niosą treść** (źródło: NN/g, H. Loranger, „Headings Are Pick-Up Lines”, 09.08.2015,
   https://www.nngroup.com/articles/headings-pickup-lines/: „Moving the keywords to the front makes the heading more scannable”,
   „Don't count on people reading the end of sentences”). Nagłówek, wynik i porada zaczynają się od słowa, które mówi, o co chodzi
   („Too early: …”, „Day 25 of the pack”), nie od wstępu („Earlier, …”, „If you…”). Dwa przeciwne stany — dwie symetryczne etykiety.
   Pytanie jako nagłówek („What is…”) też łamie zasadę: najpierw słowo z treścią (NN/g, layer-cake, 04.08.2019: „Information-bearing words give people the main point of the subheading right away”). Stan 21.12 (kod): `/calculator` H1 i H2 niezgodne; `/` zgodne z wyjątkiem H1 będącego decyzją Rafała.
7. **Prawda.** Nic, czego produkt dziś nie robi; nic o zdrowiu poza zatwierdzonymi oświadczeniami; żadnych liczb bez źródła.
9. **Stan awarii = co się stało + jedno działanie + wyjście** (źródło: NN/g, „Error-Message Guidelines”,
   https://www.nngroup.com/articles/error-message-guidelines/ — komunikat ma być czytelny dla człowieka, opisywać problem
   precyzyjnie i dawać konstruktywną radę). Bez żargonu („did not load”, „error 500”), stan po stronie strony, nie winy
   odwiedzającego; zawsze link wyjścia (np. „Home page”). Wzór: `/blog` przy awarii backendu (26.11).

10. **Przycisk mówi, co się stanie po kliknięciu** (źródło: NN/g, „Get Started Stops Users”,
   https://www.nngroup.com/articles/get-started/ — ogólna etykieta nie daje „zapachu informacji”, użytkownik nie wie,
   co dostanie, i się waha). Etykieta przycisku i wezwania = czasownik + rzecz, którą odwiedzający dostaje
   („Send me the analysis”, „Remove me”), nie samo „Send / Submit / Get started / Learn more”. Dodane 29.11.2026;
   dziś na stronie ogólne „Send” stoi w obu formularzach `/nawyko` (`Enquiry.tsx`) i w archiwalnym `AuditClient.tsx` —
   zmiana tekstu tylko w zatwierdzonej rundzie z tekstami (teksty-do-akceptacji).
   **Dotyczy też linków** (18.12.2026, R72; NN/g „Better Link Labels: 4Ss”, K. Moran, 24.03.2019: „Imagine your users might
   read only the link label, and none of the surrounding text.”; NN/g „Learn More Links”, K. Sherwin, 13.12.2015: samodzielne
   „Learn More” to „a serious problem for accessibility”, a gdy nagłówek obok jest linkiem, drugi link jest zbędny).
   Etykieta linku ma sens bez otoczenia; „Read more / See how it works” tylko z dopowiedzeniem, co się zobaczy.
   Stan 18.12 (grep po `app/`): `/blog` karta „Read more →” (`app/blog/page.tsx` l. 68, cała karta jest linkiem, więc nazwa
   linku dla czytnika ekranu = tytuł + zajawka + data + „Read more →”), `/lab/home` „See how it works” (`HomeLab.tsx` l. 142);
   reszta tras bez ogólnych etykiet. Bez zmiany tekstu teraz — przy najbliższej zatwierdzonej rundzie z tekstami.
   **Karta-link** (19.12.2026, R74): gdy cała karta jest jednym `<a>`, nazwą linku dla czytnika jest CAŁY tekst karty,
   czytany przy każdym Tab (Chrome „Build a Card”, akt. 20.10.2026, https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/card:
   pełne owinięcie tylko bez innych elementów interaktywnych i z krótką treścią; A. Roselli, akt. 29.09.2025,
   https://adrianroselli.com/2020/02/block-links-cards-clickable-regions-etc.html: „Perhaps the worst thing you can do for a
   block link is to wrap everything in the `<a href>`”). Wzorzec: link tylko na nagłówku karty, obszar kliknięcia całej karty
   przez `::after{position:absolute;inset:0}` na karcie z `position:relative`; dodatkowe „Read more” albo usunięte, albo z ukrytym
   dopowiedzeniem (`Read more<span class="sr-only"> about …</span>`). Koszt (Roselli): tekstu karty nie da się zaznaczyć.
   Dotyczy dziś tylko `/blog` (`app/blog/page.tsx` l. 49–69). Bez budowy teraz.

11. **Liczby cyframi w nagrodach i danych; w nagłówkach i prozie małe liczby słownie** (zawężone 17.12.2026, R59: Google
   developer style guide każe pisać 0–9 i początek zdania słownie, NHS dopuszcza cyfry; czytelnik-kupujący wolał słowa w nagłówkach
   4 na 4, cyfry w nagrodach 2 na 2; ta sama nagroda ma wszędzie ten sam zapis). Pierwotna wersja (źródło: NN/g, „Show Numbers as Numerals When Writing for Online Readers”,
   https://www.nngroup.com/articles/web-writing-show-numbers-as-numerals/ — cyfry przyciągają wzrok skanującego
   czytelnika, słowne liczebniki giną w tekście). W nagrodach, progach i liczbach dni piszemy cyfry
   („24 of 30 days”), także na początku zdania. Wyjątki: liczebnik w roli słowa,
   nie liczby („one morning”, „the same app”). Dodane 30.11.2026; dziś na `/nawyko` słownie stoją m.in. nagroda
   „Twenty-four of thirty days…” (`NawykoClient.tsx` 33) i „six days of slack built in” (294) —
   zmiana tylko w zatwierdzonej rundzie z tekstami (propozycja B2); nagłówki „Four steps…”, „FAQ: six answers…” zostają.
   **11a (20.12.2026, R85; źródło: ONS Service manual „Writing numbers”, https://service-manual.ons.gov.uk/content/numbers/writing-numbers):**
   dwie liczby w jednej frazie mają ten sam zapis, a o zapisie decyduje większa („6th out of 12”, u nas „2 of 3”, nie „two of 3”);
   zakres zawsze przez „to”, nigdy łącznikiem ani półpauzą w prozie dla klienta („9 to 12”). Pomiar 20.12 04:44 na `/nawyko`: zgodne
   (jedyne pary to etykiety ekranu „1 of 3”/„2 of 3”, `NawykoClient.tsx` 3175; zero zakresów z łącznikiem w tekstach).

## Jak to sprawdzamy (trzy warstwy, wszystkie obowiązkowe)
- **Automat:** `node scripts/copy-voice.test.mjs` — pierwsza osoba i zakazane słowa w nagłówkach, podtytułach i przyciskach
  tras pisanych ręcznie. Czerwony = brak commita.
- **Czytelnik-kupujący (osobny subagent, który nie widział budowy):** dostaje SAMĄ listę tekstów, bez strony, w roli
  założyciela marki FMCG, który widzi stronę pierwszy raz. Przy każdym tekście jedna ocena: w porządku / niejasne /
  żenujące / egocentryczne / puste, z jednym zdaniem dlaczego. Cokolwiek poza „w porządku” = przepisać i sprawdzić ponownie.
  Wynik do `agencja/recenzje/`.
- **Rafał:** plik `agencja/teksty-do-akceptacji.md` — wszystkie nagłówki, podtytuły i przyciski każdej trasy w jednej
  tabeli (trasa · miejsce · tekst · status: nowy / zmieniony / zaakceptowany). Aktualizowany w każdym przebiegu, który
  rusza teksty; w „Dla Rafała” jedno zdanie: ile nowych tekstów czeka. Odrzucony tekst trafia do sekcji „Odrzucone
  i dlaczego” na dole tego pliku — to jest pamięć gustu Rafała; czytaj ją przed pisaniem nowych tekstów.

- **Recenzja pod zapytania (R45.1 + R47, NN/g „B2B Website Usability”: wiarygodność przed prośbą o kontakt):** każde zlecenie
  recenzenta strony z formularzem pyta o (1) liczbę ekranów do formularza na telefonie, (2) czy pada forma rozliczenia,
  (3) ile ekranów dzieli formularz od najbliższego dowodu wiarygodności (realizacja, metoda, osoba za usługą).

## Odrzucone i dlaczego (pamięć gustu)
- 24.11 „Stored — Nothing yet.” / „A date. Nothing else.” (`/nawyko` Privacy) — czytelnik: „yet” zapowiada zapis później, „Nothing else” jest fałszywe w szerokim odczycie (aplikacja ma konto i zakupy). Przy danych zdrowotnych bez „yet” i bez absolutów bez zakresu. Zamiast: „Nothing.” / „Tick date only.”
- 24.11 „The Nawyko app” (link w nagłówku `/`) — czytelnik-kupujący: „obcy wyraz, nie mówi, co dostaje marka, brzmi jak aplikacja do pobrania dla mnie”. Zamiast: „Nawyko reorder app”. Nazwa własna w nawigacji zawsze z jednym zwykłym słowem opisu (NN/g „Category Names Suck”).
- 24.11 „Claim: supports immunity” (przełącznik zakazanej funkcji na `/nawyko`) — na stronie o suplementach treść oświadczenia zdrowotnego, nawet jako zakazany przykład, na zrzucie czyta się jak oświadczenie samej strony. Zamiast: „Add a health claim to a card”. Nigdy nie cytujemy treści oświadczeń zdrowotnych.
- 22.11 „Your name on it, not mine.” — egocentryczne i przemądrzałe; autor strony w roli bohatera. Zamiast: „Your brand. Your colours. Your app.”
- 22.11 kalkulator w pierwszej wersji — „zajebiście przegadane”: raport zamiast narzędzia. Zasada 5.
- 22.11 `/nawyko` poniżej sceny w pierwszej wersji — „nudno, statycznie, nikt tego nie przeczyta”: listy zamiast scen.

**13. Formularz: oznacz i wymagane, i opcjonalne (24.11 R4 p10).** Każde pole i każda zgoda ma przy etykiecie „(required)” albo „(optional)” — nie samą gwiazdkę i nie tylko jedno z dwóch. Źródło: Baymard Institute, „Mark both required and optional fields” (https://baymard.com/blog/required-optional-form-fields). `Enquiry` spełnia (stan 24.11).

**14. Jedno działanie = jedna etykieta (01.01.2027 R225, z R179, R224 i pkt 214 kolejki).** Każde wezwanie prowadzące do tego samego celu (formularz, kotwica) ma na danej trasie to samo brzmienie we wszystkich miejscach: przycisk hero, pasek, link w treści, nagłówek formularza. Skrót (np. w wąskim pasku) tylko z komentarzem w kodzie, który podaje powód. Przy kilku formularzach pod jedną etykietą — tabela etykieta → cel → pola → zgody (R224). Źródło: WCAG 3.2.4 „Consistent Identification” w ujęciu OGCIO (https://www.ogcio.gov.hk/en/community/web_mobileapp_accessibility/promulgating_resources/maahandbook/best_practices/maa_best_practices_3-3.htm, wynik WebSearch 01.01.2027, tytuł). Stan 01.01: `/nawyko` spełnia, `/work/genactiv` nie (B61).
