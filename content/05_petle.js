// Dział 5: Pętle – for, while, do…while, break, continue, pętle zagnieżdżone, sumy i liczniki, for…of
CH({
  id: 'petle', icon: { neutral: '🔁', detektyw: '👣', dziennikarz: '🖨️', lesnik: '🌳' },
  name: { neutral: T('Pętle', 'Loops'), detektyw: T('Obchód dzielnicy', 'Walking the beat'), dziennikarz: T('Drukarnia', 'The printing press'), lesnik: T('Liczenie drzew', 'Counting trees') },
  topic: T('Pętla for (licznik, warunek, krok), while, do…while, break i continue, sumowanie i zliczanie w pętli, pętle zagnieżdżone (tabliczka, wzory), pętla for…of po napisie i tablicy, unikanie pętli nieskończonej', 'for, while, do…while, break and continue, sums and counters, nested loops, for…of, avoiding infinite loops'),
  ek: ['1.2'],
  lessons: [
    LES('pe1', T('Pętla for', 'The for loop'), {
      theory: T(`
${SNIP('for (let i = 1; i <= 5; i++) {\n  console.log("Rząd drzew nr " + i);\n}', { lang: 'js', run: true })}
<p>Nagłówek <code>for (start; warunek; krok)</code>: <b>start</b> wykonuje się raz, <b>warunek</b> sprawdzany jest przed każdym obrotem, <b>krok</b> – po każdym obrocie.</p>
${SNIP('let suma = 0;\nfor (let i = 1; i <= 10; i++) {\n  suma += i;          // dodajemy kolejne liczby\n}\nconsole.log(suma);   // 55\n\nfor (let i = 10; i >= 0; i -= 2) {\n  console.log(i);     // 10 8 6 4 2 0\n}', { lang: 'js', run: true, title: 'suma i krok co 2 w dół' })}
${TABLE(['Wzorzec', 'Kod'], [['suma', '<code>let s = 0; … s += x;</code>'], ['licznik', '<code>let ile = 0; … if (warunek) ile++;</code>'], ['iloczyn', '<code>let p = 1; … p *= x;</code>'], ['maksimum', '<code>let max = -Infinity; … if (x &gt; max) max = x;</code>']])}
${EXAM('Egzaminowe zadania często wymagają pętli, która wypisuje na stronie np. liczby od 1 do n albo tworzy wiersze tabeli – zawsze sprawdź, czy granica ma być „&lt;” czy „&lt;=”.')}`,
      `${SNIP('for (let i = 1; i <= 5; i++) {\n  console.log("Tree row no. " + i);\n}', { lang: 'js', run: true })}
<p>The header <code>for (start; condition; step)</code>: <b>start</b> runs once, the <b>condition</b> is checked before each pass, the <b>step</b> – after each pass.</p>
${SNIP('let sum = 0;\nfor (let i = 1; i <= 10; i++) {\n  sum += i;          // add the next number\n}\nconsole.log(sum);   // 55\n\nfor (let i = 10; i >= 0; i -= 2) {\n  console.log(i);     // 10 8 6 4 2 0\n}', { lang: 'js', run: true, title: 'a sum and a step of 2 down' })}
${TABLE(['Pattern', 'Code'], [['sum', '<code>let s = 0; … s += x;</code>'], ['counter', '<code>let n = 0; … if (cond) n++;</code>'], ['product', '<code>let p = 1; … p *= x;</code>'], ['maximum', '<code>let max = -Infinity; … if (x &gt; max) max = x;</code>']])}
${EXAM('Exam tasks often need a loop that prints 1 to n or builds table rows – check whether the limit is “&lt;” or “&lt;=”.')}`),
      tasks: [
        QZ(1, T('Ile razy wykona się <code>for (let i = 0; i < 5; i++)</code>?', 'How many passes: <code>for (let i = 0; i < 5; i++)</code>?'), ['5', '4', '6', T('nieskończenie', 'forever')], T('i = 0, 1, 2, 3, 4.', '0–4.')),
        QZ(1, T('Kiedy wykonuje się trzecia część nagłówka for (<code>i++</code>)?', 'When does the third part (<code>i++</code>) run?'), [T('po każdym obrocie', 'after each pass'), T('raz na początku', 'once at the start'), T('przed każdym obrotem', 'before each pass'), T('raz na końcu', 'once at the end')], T('Krok – po wykonaniu ciała pętli.', 'After the body.')),
        QZ(2, T('Od jakiej wartości zaczynamy zmienną na sumę?', 'What does a sum variable start at?'), ['0', '1', 'null', '""'], T('Iloczyn – od 1.', 'A product starts at 1.')),
        QZ(2, T('Która pętla wypisze 2, 4, 6, 8, 10?', 'Which loop prints 2, 4, 6, 8, 10?'), ['for (let i = 2; i <= 10; i += 2)', 'for (let i = 2; i < 10; i += 2)', 'for (let i = 0; i <= 10; i++)', 'for (let i = 2; i <= 10; i * 2)'], T('Start 2, do 10 włącznie, co 2.', 'From 2 to 10, step 2.')),
        QZ(3, T('Co jest błędem w <code>for (let i = 0; i < 10; i--)</code>?', 'What is wrong with <code>for (let i = 0; i < 10; i--)</code>?'), [T('pętla nieskończona – i maleje', 'an infinite loop'), T('nic', 'nothing'), T('wykona się 10 razy', 'it runs 10 times'), T('zła składnia', 'bad syntax')], T('Warunek zawsze prawdziwy.', 'The condition stays true.')),
        OUT(1, T('Co wypisze konsola?', 'What will the console print?'), 'for (let i = 1; i <= 3; i++) {\n  console.log("«Ślad|Track»", i);\n}', ['«Ślad|Track» 0\n«Ślad|Track» 1\n«Ślad|Track» 2', '«Ślad|Track» 3', '«Ślad|Track» 1\n«Ślad|Track» 2'], T('1, 2, 3.', '1, 2, 3.')),
        OUT(1, T('Co wypisze konsola?', 'What will the console print?'), 'let s = 0;\nfor (let i = 1; i <= 4; i++) {\n  s += i;\n}\nconsole.log(s);', ['4', '15', '1234'], T('1+2+3+4 = 10.', '10.')),
        OUT(2, T('Co wypisze konsola?', 'What will the console print?'), 'let linia = "";\nfor (let i = 5; i > 0; i -= 2) {\n  linia += i + " ";\n}\nconsole.log(linia);', ['5 4 3 2 1', '5 3 1 -1', '1 3 5'], T('5, 3, 1.', '5, 3, 1.')),
        OUT(2, T('Co wypisze konsola?', 'What will the console print?'), 'let ile = 0;\nfor (let i = 1; i <= 20; i++) {\n  if (i % 3 === 0) ile++;\n}\nconsole.log(ile);', ['7', '20', '3'], T('3, 6, 9, 12, 15, 18 – 6 liczb.', '6 numbers.')),
        OUT(3, T('Co wypisze konsola?', 'What will the console print?'), 'let p = 1;\nfor (let i = 1; i <= 5; i++) p *= i;\nconsole.log(p);', ['15', '5', '0'], T('5! = 120.', '5! = 120.')),
        CODE(1, T('Wypisz w konsoli liczby od 1 do 6, każdą w osobnej linii.', 'Print 1 to 6.'), '⟦for (let i = 1; i <= 6; i++) {\n  console.log(i);\n}⟧', { must: ['for'] }),
        CODE(2, T('Policz sumę liczb parzystych od 2 do 100 i wypisz ją.', 'Sum the even numbers 2–100.'), '⟦let suma = 0;\nfor (let i = 2; i <= 100; i += 2) {\n  suma += i;\n}\nconsole.log(suma);⟧', { must: ['for'], mustNot: ['2550'] }),
        CODE(2, T('Odliczanie przed drukiem: wypisz 10, 9, … 1, a na końcu <code>«Drukujemy!|Print!»</code>.', 'Countdown 10 to 1, then Print!'), '⟦for (let i = 10; i >= 1; i--) {\n  console.log(i);\n}\nconsole.log("«Drukujemy!|Print!»");⟧', { must: ['for'] }),
        CODE(3, T('Wypisz w jednej linii (jeden console.log) kwadraty liczb 1–8 oddzielone przecinkiem i spacją: <code>1, 4, 9, …, 64</code>.', 'Print the squares 1–8 on one line.'), '⟦let wynik = "";\nfor (let i = 1; i <= 8; i++) {\n  wynik += i * i;\n  if (i < 8) wynik += ", ";\n}\nconsole.log(wynik);⟧', { must: ['for'] }),
        FILL(1, T('Uzupełnij pętlę wypisującą 0, 1, 2, 3.', 'Fill in the loop that prints 0–3.'), 'for (let i = __{0}__; i __{<}__ 4; i__{++}__) {\n  console.log(i);\n}', T('Start 0, warunek < 4, krok ++.', '0, < 4, ++.')),
        BUG(2, T('Pętla ma wypisać 1–5, a wypisuje 1–4. Kliknij linię z błędem.', 'Should print 1–5 but prints 1–4. Click the wrong line.'), 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}', ['for (let i = 1; i <= 5; i++) {', 'for (let i = 1; i < 5; i++) {'], T('Potrzebne <=.', '<= needed.')),
        BUG(3, T('Suma zawsze wychodzi 10. Kliknij linię z błędem.', 'The sum is always 10. Click the wrong line.'), 'let s = 0;\nfor (let i = 1; i <= 10; i++) {\n  s += i;\n}\nconsole.log(s);', ['  s += i;', '  s = i;'], T('Trzeba dodawać, nie nadpisywać.', 'Add, do not overwrite.')),
      ],
    }),
    LES('pe2', T('while, break, continue i pętle zagnieżdżone', 'while, break, continue and nested loops'), {
      theory: T(`
${SNIP('let pieniadze = 100;\nlet dni = 0;\nwhile (pieniadze >= 15) {   // dopóki warunek prawdziwy\n  pieniadze -= 15;\n  dni++;\n}\nconsole.log(dni, pieniadze);', { lang: 'js', run: true, title: 'while – gdy nie wiemy, ile obrotów' })}
${SNIP('let n = 0;\ndo {\n  n++;              // wykona się co najmniej raz\n} while (n < 0);\nconsole.log(n);\n\nfor (let i = 1; i <= 10; i++) {\n  if (i % 2 === 0) continue;   // pomiń resztę obrotu\n  if (i > 7) break;            // przerwij pętlę\n  console.log(i);              // 1 3 5 7\n}', { lang: 'js', run: true, title: 'do…while, continue, break' })}
${SNIP('for (let w = 1; w <= 3; w++) {\n  let linia = "";\n  for (let k = 1; k <= 3; k++) {\n    linia += (w * k) + "\\t";\n  }\n  console.log(linia);\n}', { lang: 'js', run: true, title: 'pętla w pętli – tabliczka mnożenia' })}
${SNIP('for (const litera of "KAPI") console.log(litera);', { lang: 'js', run: true, title: 'for…of – po kolejnych elementach napisu lub tablicy' })}
${WARN('Pętla <code>while</code> musi zmieniać coś w warunku – inaczej będzie nieskończona i zawiesi kartę przeglądarki.')}`,
      `${SNIP('let money = 100;\nlet days = 0;\nwhile (money >= 15) {   // while the condition holds\n  money -= 15;\n  days++;\n}\nconsole.log(days, money);', { lang: 'js', run: true, title: 'while – when the number of passes is unknown' })}
${SNIP('let n = 0;\ndo {\n  n++;              // runs at least once\n} while (n < 0);\nconsole.log(n);\n\nfor (let i = 1; i <= 10; i++) {\n  if (i % 2 === 0) continue;   // skip the rest of this pass\n  if (i > 7) break;            // stop the loop\n  console.log(i);              // 1 3 5 7\n}', { lang: 'js', run: true, title: 'do…while, continue, break' })}
${SNIP('for (let r = 1; r <= 3; r++) {\n  let line = "";\n  for (let c = 1; c <= 3; c++) {\n    line += (r * c) + "\\t";\n  }\n  console.log(line);\n}', { lang: 'js', run: true, title: 'a loop in a loop – times table' })}
${SNIP('for (const letter of "KAPI") console.log(letter);', { lang: 'js', run: true, title: 'for…of – over the items of a string or array' })}
${WARN('A <code>while</code> loop must change something in its condition – otherwise it never ends and freezes the tab.')}`),
      tasks: [
        QZ(1, T('Kiedy używamy pętli while zamiast for?', 'When is while better than for?'), [T('gdy nie wiemy z góry, ile będzie obrotów', 'when the number of passes is unknown'), T('zawsze', 'always'), T('tylko dla napisów', 'only for strings'), T('nigdy', 'never')], T('np. dopóki są pieniądze.', 'e.g. while there is money.')),
        QZ(1, T('Co robi <code>break</code> w pętli?', 'What does <code>break</code> do?'), [T('przerywa całą pętlę', 'stops the whole loop'), T('pomija jeden obrót', 'skips one pass'), T('restartuje pętlę', 'restarts it'), T('nic', 'nothing')], T('continue pomija obrót.', 'continue skips a pass.')),
        QZ(2, T('Czym różni się do…while od while?', 'How does do…while differ from while?'), [T('wykona się co najmniej raz', 'it runs at least once'), T('jest szybsza', 'it is faster'), T('nie ma warunku', 'it has no condition'), T('działa tylko na liczbach', 'numbers only')], T('Warunek sprawdzany na końcu.', 'The condition is at the end.')),
        QZ(2, T('Ile razy wykona się wnętrze pętli wewnętrznej: <code>for (i&lt;4) for (j&lt;5)</code> (od 0)?', 'How many inner passes: i<4, j<5?'), ['20', '9', '5', '4'], T('4 · 5.', '4 × 5.')),
        QZ(3, T('Co wypisze <code>for (const z of "las") console.log(z)</code>?', 'What prints?'), [T('l, a, s w osobnych liniach', 'l, a, s on separate lines'), 'las', '0 1 2', T('błąd', 'an error')], T('for…of przechodzi po znakach.', 'for…of walks the characters.')),
        OUT(1, T('Co wypisze konsola?', 'What will the console print?'), 'let i = 1;\nwhile (i < 20) {\n  i *= 3;\n}\nconsole.log(i);', ['9', '20', '18'], T('1 → 3 → 9 → 27.', '27.')),
        OUT(2, T('Co wypisze konsola?', 'What will the console print?'), 'for (let i = 1; i <= 6; i++) {\n  if (i === 4) break;\n  console.log(i);\n}', ['1\n2\n3\n4', '4', '1\n2\n3\n5\n6'], T('Przerwanie przy 4.', 'Stops at 4.')),
        OUT(2, T('Co wypisze konsola?', 'What will the console print?'), 'for (let i = 1; i <= 6; i++) {\n  if (i === 4) continue;\n  console.log(i);\n}', ['1\n2\n3', '4', '1\n2\n3\n4\n5\n6'], T('4 pominięte.', '4 is skipped.')),
        OUT(2, T('Co wypisze konsola?', 'What will the console print?'), 'let n = 10;\ndo {\n  console.log("«obrót|pass»", n);\n  n++;\n} while (n < 5);', [T('nic', 'nothing'), '«obrót|pass» 10\n«obrót|pass» 11', '«obrót|pass» 5'], T('do…while – raz zawsze.', 'Once always.')),
        OUT(3, T('Co wypisze konsola?', 'What will the console print?'), 'for (let w = 1; w <= 3; w++) {\n  console.log("*".repeat(w));\n}', ['***\n***\n***', '*\n*\n*', '***\n**\n*'], T('repeat(w) – w gwiazdek.', 'w stars.')),
        CODE(1, T('Pętlą while podwajaj liczbę <code>x</code> (od 1), dopóki jest mniejsza od 1000. Wypisz wynik.', 'Double x while it is < 1000.'), 'let x = 1;\n⟦while (x < 1000) {\n  x *= 2;\n}⟧\nconsole.log(x);', { must: ['while'] }),
        CODE(2, T('Znajdź pierwszą liczbę od 1 w górę podzielną jednocześnie przez 7 i 9, wypisz ją i przerwij pętlę (break).', 'Find the first number divisible by 7 and 9, use break.'), '⟦for (let i = 1; i <= 1000; i++) {\n  if (i % 7 === 0 && i % 9 === 0) {\n    console.log(i);\n    break;\n  }\n}⟧', { must: ['break'] }),
        CODE(2, T('Wypisz liczby od 1 do 15 oprócz podzielnych przez 5 (użyj continue).', 'Print 1–15 except multiples of 5 (continue).'), '⟦for (let i = 1; i <= 15; i++) {\n  if (i % 5 === 0) continue;\n  console.log(i);\n}⟧', { must: ['continue'] }),
        CODE(3, T('Wypisz „choinkę” z gwiazdek o wysokości 4 (pętlą zagnieżdżoną budującą każdą linię): <code>*</code>, <code>**</code>, <code>***</code>, <code>****</code>.', 'Print a star triangle of height 4 with nested loops.'), '⟦for (let w = 1; w <= 4; w++) {\n  let linia = "";\n  for (let k = 1; k <= w; k++) {\n    linia += "*";\n  }\n  console.log(linia);\n}⟧', { must: ['for[\\s\\S]*for'] }),
        CODE(3, T('Policz pętlą for…of, ile razy w napisie <code>t</code> występuje litera <code>a</code>. Wypisz wynik.', 'Count the letter a with for…of.'), 'const t = "«nad lasem latała sowa|a lark sang above a calm lake»";\n⟦let ile = 0;\nfor (const z of t) {\n  if (z === "a") ile++;\n}\nconsole.log(ile);⟧', { must: ['of'] }),
        FILL(2, T('Uzupełnij pętlę while.', 'Fill in the while loop.'), 'let paliwo = 50;\n__{while}__ (paliwo __{>}__ 0) {\n  paliwo -= 20;\n}\nconsole.log(paliwo);', T('while (paliwo > 0).', 'while (fuel > 0).')),
        BUG(3, T('Karta przeglądarki się zawiesza (pętla nieskończona). Kliknij linię z błędem.', 'The tab freezes. Click the wrong line.'), 'let k = 0;\nwhile (k < 5) {\n  console.log(k);\n  k++;\n}', ['  k++;', '  k + 1;'], T('k + 1 nie zmienia k.', 'k + 1 does not change k.'), { static: true }),
      ],
    }),
  ],
});
