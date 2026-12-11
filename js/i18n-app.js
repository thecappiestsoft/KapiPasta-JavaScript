/* ===== KapiPasta - JavaScript: teksty tej aplikacji (przygody, wstęp, wskazówki) ===== */
Object.assign(WORDS, {
  detektyw: { pl: { ch: 'Sprawa', les: 'Trop', lv: ['Lupa', 'Praktykant', 'Tropiciel', 'Śledczy', 'Detektyw', 'Inspektor', 'Mistrz dedukcji', 'Komisarz', 'Legenda Scotland Yardu', 'Złota Lupa JS'] },
              en: { ch: 'Case', les: 'Clue', lv: ['Magnifier', 'Trainee', 'Tracker', 'Investigator', 'Detective', 'Inspector', 'Master of deduction', 'Commissioner', 'Scotland Yard legend', 'Golden Magnifier of JS'] } },
  dziennikarz: { pl: { ch: 'Wydanie', les: 'Artykuł', lv: ['Notes', 'Stażysta', 'Korektor', 'Reporter', 'Dziennikarz', 'Publicysta', 'Korespondent', 'Redaktor działu', 'Redaktor naczelny', 'Złote Pióro JS'] },
                 en: { ch: 'Issue', les: 'Article', lv: ['Notebook', 'Intern', 'Proofreader', 'Reporter', 'Journalist', 'Columnist', 'Correspondent', 'Section editor', 'Editor-in-chief', 'Golden Pen of JS'] } },
  lesnik: { pl: { ch: 'Leśnictwo', les: 'Ścieżka', lv: ['Żołądź', 'Siewka', 'Młody las', 'Podleśniczy', 'Leśnik', 'Strażnik puszczy', 'Leśniczy', 'Nadleśniczy', 'Mistrz kniei', 'Złoty Dąb JS'] },
            en: { ch: 'Forest district', les: 'Trail', lv: ['Acorn', 'Seedling', 'Young forest', 'Assistant ranger', 'Forester', 'Forest guard', 'Ranger', 'Chief ranger', 'Master of the woods', 'Golden Oak of JS'] } },
});
Object.assign(UI.pl, {
  confirmNo: 'w oknie confirm test klika „Anuluj”',
  appShort: 'JS', tagline: 'JavaScript z kapibarą Kapi – od pierwszej zmiennej do egzaminu INF.03',
  intro: 'Jestem Kapi <i class=cpy></i> i nauczę Cię <b>JavaScriptu</b>: od zmiennych, warunków, pętli i funkcji, przez tablice, napisy i obiekty, po obsługę strony (DOM), zdarzenia, sprawdzanie formularzy, localStorage, timery i fetch – wszystko pod egzamin <b>INF.03</b>. Twoje skrypty działają w prawdziwej przeglądarce, a konsola pokazuje wszystko jak w Chrome.',
  th_detektyw: 'Detektyw', th_detektywd: 'Biuro detektywistyczne Kapi – poszlaki, przesłuchania, szyfry i kartoteki podejrzanych',
  th_dziennikarz: 'Dziennikarz', th_dziennikarzd: 'Redakcja „Kapi Express” – artykuły, liczniki znaków, ankiety czytelników i serwis newsów',
  th_lesnik: 'Leśnik', th_lesnikd: 'Leśnictwo Kapi – inwentaryzacja drzew, tropy zwierząt, pogoda i dziennik patrolu',
  badCode: 'To nie jest poprawny plik postępu KapiPasta - JavaScript albo został zmieniony.',
  sandboxD: 'Własne skrypty JavaScript ze stroną HTML i CSS',
  tips: ['Zmienne deklaruj przez let i const – nie przez var.', 'Porównuj przez === (bez zamiany typów).', 'console.log() to najlepszy przyjaciel przy szukaniu błędu.', 'Wartości z pól formularza są napisami – zamień je na liczby: Number(…).', 'document.querySelector() zwraca pierwszy pasujący element albo null.', 'Zdarzenia podpinaj przez addEventListener.', 'W formularzu wywołaj e.preventDefault(), żeby strona się nie przeładowała.', 'Tablice mają length, a indeksy liczymy od 0.', 'localStorage przechowuje tylko napisy – obiekty zapisuj przez JSON.stringify.', 'Czytaj komunikat błędu w konsoli – podaje plik i numer linii.'],
});
Object.assign(UI.en, {
  confirmNo: 'in the confirm dialog the test clicks “Cancel”',
  appShort: 'JS', tagline: 'JavaScript with Kapi the capybara – from the first variable to the INF.03 exam',
  intro: 'I am Kapi <i class=cpy></i> and I will teach you <b>JavaScript</b>: variables, conditions, loops and functions, arrays, strings and objects, then the page (DOM), events, form validation, localStorage, timers and fetch – all for the <b>INF.03</b> exam. Your scripts run in a real browser and the console works like Chrome’s.',
  th_detektyw: 'Detective', th_detektywd: 'Kapi’s detective agency – clues, interviews, ciphers and suspect files',
  th_dziennikarz: 'Journalist', th_dziennikarzd: 'The “Kapi Express” newsroom – articles, character counters, reader polls and a news feed',
  th_lesnik: 'Forester', th_lesnikd: 'Kapi’s forest district – tree inventory, animal tracks, weather and a patrol log',
  badCode: 'This is not a valid KapiPasta - JavaScript progress file or it has been changed.',
  sandboxD: 'Your own JavaScript with an HTML page and CSS',
  tips: ['Declare variables with let and const – not var.', 'Compare with === (no type conversion).', 'console.log() is your best friend when hunting bugs.', 'Form field values are strings – convert them: Number(…).', 'document.querySelector() returns the first match or null.', 'Attach events with addEventListener.', 'In a form call e.preventDefault() so the page does not reload.', 'Arrays have length and indexes start at 0.', 'localStorage keeps strings only – save objects with JSON.stringify.', 'Read the error in the console – it shows the file and line number.'],
});
