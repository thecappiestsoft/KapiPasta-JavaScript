# KapiPasta - JavaScript

Kurs JavaScriptu z kapibarą Kapi: od pierwszego `console.log` do skryptu z arkusza egzaminacyjnego. Skrypty uczniów działają w przeglądarce, w prawdziwym silniku Chrome/Firefox/Edge. Obok kodu jest podgląd strony i konsola, która pokazuje to samo co konsola w Chrome.

Materiał obejmuje **podstawy i rozszerzenie do egzaminu zawodowego INF.03** (część JavaScript):
- ramki „Na egzaminie INF.03”,
- zadania w stylu arkuszy CKE,
- pytania do części pisemnej,
- arkusz próbny części praktycznej.

## Co jest w środku

- **15 działów, ponad 470 zadań**, na trzech poziomach trudności:
  1. Pierwszy skrypt: `script`, konsola, `alert`, komentarze, komunikaty błędów
  2. Zmienne i typy: `let`, `const`, typy, `typeof`, konwersje, napisy szablonowe
  3. Operatory: działania, `%`, przypisania złożone, porównania, logika, `Math`
  4. Warunki: `if`, `else if`, `switch`, `?:`, `??`, `prompt` i `confirm`
  5. Pętle: `for`, `while`, `do…while`, `break`, `continue`, pętle zagnieżdżone
  6. Funkcje: parametry, `return`, funkcje strzałkowe, zasięg, callback, rekurencja
  7. Tablice: metody, sortowanie, `map`, `filter`, `reduce`, tablice dwuwymiarowe
  8. Napisy: metody napisów, porównywanie, kody znaków, wyrażenia regularne
  9. Obiekty, losowanie i daty: obiekty, JSON, `Math.random`, `Date`
  10. DOM: pobieranie i zmiana elementów, tworzenie list i tabel
  11. Zdarzenia: `onclick`, `addEventListener`, obiekt zdarzenia, klawiatura, delegowanie
  12. Formularze: odczyt pól, kalkulatory, walidacja, `submit` i `preventDefault`
  13. Timery i animacje: `setTimeout`, `setInterval`, zegar, odliczanie, pokaz slajdów
  14. Zapis danych i fetch: `localStorage`, `try…catch`, `fetch`, `async`/`await`
  15. Arkusz INF.03: typowe skrypty z arkuszy i arkusz próbny
- **Typy zadań:**
  - quiz,
  - „co wypisze konsola / co pokaże strona” (odpowiedź z prawdziwego uruchomienia),
  - uzupełnianie luk,
  - wskazywanie błędnej linii,
  - pisanie skryptów.

  Rozwiązanie jest sprawdzane przez uruchomienie i porównanie z wzorcem: konsoli, błędów, stanu strony po kliknięciach i wpisaniu danych, wysłanych formularzy, zawartości `localStorage`. Przy sprawdzaniu zegar jest stały (15.06.2026, 10:00), timery działają w czasie symulowanym, a `Math.random` daje powtarzalną sekwencję.
- **KapiWeb** – uruchamianie stron w odizolowanej ramce (`iframe sandbox`):
  - pliki projektu (HTML, CSS, JS, JSON, obrazy) z folderami i ścieżkami względnymi,
  - konsola jak w Chrome z numerami linii błędów,
  - okna `alert`, `prompt` i `confirm`, `localStorage` i `fetch` plików projektu.
- **Plac zabaw**: własna strona z plikami `index.html`, `style.css`, `script.js` i dowolnymi dodatkowymi.
- **Trzy przygody:** Detektyw, Dziennikarz, Leśnik. Do tego:
  - postęp i odznaki,
  - panel nauczyciela z efektami kształcenia INF.03,
  - odblokowywanie działów,
  - plik postępu ucznia z weryfikacją rozwiązań.

## Uruchomienie

Aplikacja jest statyczna. Wystarczy dowolny serwer HTTP w katalogu repozytorium:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Jest też wersja w jednym pliku: `node tools/bundle.js` tworzy `dist/kapipasta-javascript.html`.

## Budowanie treści

Treść kursu leży w `content/*.js` (po polsku, z angielskim tłumaczeniem w `T('pl', 'en')`, a w kodzie w zapisie `«pl|en»`).

```bash
node tools/build.js            # buduje js/data/course.js (PL i EN)
node tools/build.js --check    # tylko sprawdza, nic nie zapisuje
node tools/build.js --only=10  # tylko wybrane działy
```

Build uruchamia każdy przykład i wzorcowe rozwiązanie w Chrome bez okna (Playwright, `tools/verify.py`). Odpowiedzi do zadań „co wypisze konsola” wylicza z prawdziwego uruchomienia. Zgłasza błędy, gdy:
- coś nie działa,
- błędna opcja jest równa poprawnej,
- kod startowy już spełnia zadanie,
- wersja „z błędem” daje ten sam wynik co poprawna,
- dział ma mniej niż 30 zadań,
- brakuje tłumaczenia.

Wymagania buildu: Node.js 18+, Python 3 z pakietem `playwright` i przeglądarką Chromium (`python3 -m playwright install chromium`).

## Struktura

- `js/web/kweb.js` – KapiWeb: uruchamianie stron, sondy, walidator HTML
- `js/webui.js` – widoki lekcji, zadań, podglądu i placu zabaw
- `js/config.js` – ustawienia aplikacji (kurs, przygody, efekty kształcenia)
- `content/` – treść kursu, `tools/` – build, weryfikacja i bundle

## Licencja

MIT – zobacz plik [LICENSE](LICENSE).
