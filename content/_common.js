// Wspólne pomocniki treści kursów stron WWW (ładowane przez tools/build.js w kontekście vm).
// Teksty: T('po polsku', 'in English'). W kodzie: «pl|en»; słowa z DICT są tłumaczone w wersji EN.
// Pliki zadania: napis (= jeden plik, domyślnie index.html / style.css / script.js zależnie od kursu) albo obiekt { 'index.html': '…', 'style.css': '…' }.
// Kod ucznia w zadaniach „napisz”: fragment ⟦…⟧ (w kodzie startowym zastępuje go komentarz TODO);
// pliki bez ⟦…⟧ są tylko do odczytu (chyba że o.edit je wymienia).
// Luki w zadaniach „uzupełnij”: __{odpowiedź}__ (alternatywy: __{a|||b}__).
// Sprawdzanie (o.probes): 'text', 'dom', 'tags', 'head', 'css:SEL{prop,…}', 'rule:SEL{prop}', 'layout:SEL', 'vis:SEL', 'attr:SEL{a,…}', 'count:SEL',
//   'value:SEL', 'console', 'log', 'submit', 'store', 'js:WYRAŻENIE'; o.steps: [{click:'#b'}, {type:['#x','5']}, {wait:1000} …]; o.widths: [375, 1200];
//   o.valid: true – dokument musi przejść walidator; o.prompts: odpowiedzi dla prompt().
var T = (pl, en) => ({ pl, en: en === undefined ? pl : en });
var COURSE = [];
var CUR = null;
function CH(o) { COURSE.push(o); return o; }
function LES(id, title, o) { return Object.assign({ id, title }, o); }
var DICT = {};
// tłumaczenia fraz «…» (bez |) używanych w kodzie i treściach: PH_ADD({ 'Sprawa otwarta': 'Case opened' })
var PH = {};
function PH_ADD(o) { Object.assign(PH, o); }
function DICT_ADD(o) { Object.assign(DICT, o); }

// przykład z podglądem: files – napis albo obiekt plików
function EX(title, files, o) { return Object.assign({ title, files }, o || {}); }
// quiz: pierwsza opcja poprawna; o.files – kod do pokazania
function QZ(l, q, opts, why, o) { return Object.assign({ t: 'quiz', l, q, opts, why }, o || {}); }
// „Co pokaże strona?” – poprawna odpowiedź z uruchomienia; o.read – sonda (domyślnie 'text'), o.steps – kroki przed odczytem
function OUT(l, q, files, wrong, why, o) { return Object.assign({ t: 'quiz', kind: 'out', l, q, files, wrong, why }, o || {}); }
// „Uzupełnij lukę”
function FILL(l, q, files, why, o) { return Object.assign({ t: 'fill', l, q, files, why }, o || {}); }
// „Znajdź błąd”: bug – [fragment poprawny, fragment z błędem] w jednej linii pliku o.file
function BUG(l, q, files, bug, why, o) { return Object.assign({ t: 'bug', l, q, files, bug, why }, o || {}); }
// „Napisz kod”: files – rozwiązanie z ⟦…⟧; o: { probes, steps, widths, valid, must, mustNot, hint, edit, start }
function CODE(l, q, files, o) { return Object.assign({ t: 'code', l, q, files }, o || {}); }
// akapity teorii
var KEY = (t) => `<div class="key">🔑 ${t}</div>`;
var TIP = (t) => `<div class="tip">💡 ${t}</div>`;
var WARN = (t) => `<div class="warn">⚠️ ${t}</div>`;
var EXAM = (t) => `<div class="exam">🎓 ${t}</div>`;
function TABLE(head, rows) { return `<table class="tt"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
var C = s => `<code>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;
// fragment kodu w teorii; o: { lang: 'html'|'css'|'js', title, run: true (przycisk ▶ podglądu), files: {…} (pliki do podglądu) }
var SN = [];
function SNIP(code, o) { SN.push(Object.assign({ code }, o || {})); return `@@S${SN.length - 1}@@`; }
// szkielet dokumentu HTML5 (do przykładów i zadań)
function DOC(body, o) {
  o = o || {};
  return `<!DOCTYPE html>\n<html lang="${o.lang || '«pl|en»'}">\n<head>\n  <meta charset="utf-8">\n  <title>${o.title || 'Kapi'}</title>${o.head ? '\n' + o.head.replace(/^/gm, '  ') : ''}\n</head>\n<body>\n${String(body).replace(/^(?=.)/gm, '  ')}\n</body>\n</html>`;
}
