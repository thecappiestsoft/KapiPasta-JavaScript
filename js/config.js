/* ===== KapiPasta - JavaScript: ustawienia aplikacji (reszta kodu jest wspólna dla kursów stron WWW) ===== */
window.APPCFG = {
  app: 'kapijs', ls: 'kapijs-v1', lst: 'kapijs-teacher-v1', pfx: 'KAPIJS1', short: 'JS',
  courses: {
    js: { name: 'JavaScript', ide: 'pma', ext: 'js', logo: 'JS', fw: 'ES2022 · Chrome', main: 'index.html', lang: 'js', clet: 'J', bar: ['🌐 Live Server: 127.0.0.1:5500', '📁 kapi-js'] },
  },
  themes: ['detektyw', 'dziennikarz', 'lesnik'],
  thico: { detektyw: '🕵️', dziennikarz: '📰', lesnik: '🌲' },
  dir: 'C:\\Users\\Kapi\\Documents\\kapi-js',
  // ikona: żółty kwadrat JS z kapibarą
  logo: '<svg viewBox="0 0 100 100" width="22" height="22" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="20" fill="#1f2937"/><rect x="14" y="14" width="50" height="50" rx="7" fill="#f7df1e"/><text x="59" y="57" text-anchor="end" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="25" fill="#222">JS</text><ellipse cx="72" cy="78" rx="16" ry="11" fill="#8d6e63"/><circle cx="82" cy="73" r="7" fill="#a1887f"/><circle cx="84" cy="71" r="1.4" fill="#1f2937"/><ellipse cx="88.5" cy="74.5" rx="1.6" ry="1.2" fill="#5d4037"/></svg>',
  // efekty kształcenia INF.03.5 Programowanie aplikacji internetowych – część JavaScript (panel nauczyciela)
  ek: [
    ['1', { pl: 'stosuje podstawy języka JavaScript', en: 'uses JavaScript basics' }, true],
    ['1.1', { pl: 'stosuje zmienne, typy danych i operatory', en: 'uses variables, data types and operators' }],
    ['1.2', { pl: 'stosuje instrukcje warunkowe i pętle', en: 'uses conditionals and loops' }],
    ['1.3', { pl: 'tworzy funkcje', en: 'writes functions' }],
    ['1.4', { pl: 'przetwarza tablice, napisy i obiekty', en: 'processes arrays, strings and objects' }],
    ['2', { pl: 'obsługuje dokument strony (DOM)', en: 'works with the page document (DOM)' }, true],
    ['2.1', { pl: 'pobiera i zmienia elementy, treść, atrybuty i style', en: 'selects and changes elements, content, attributes and styles' }],
    ['2.2', { pl: 'tworzy i usuwa elementy', en: 'creates and removes elements' }],
    ['3', { pl: 'obsługuje zdarzenia', en: 'handles events' }, true],
    ['3.1', { pl: 'obsługuje zdarzenia myszy, klawiatury i formularzy', en: 'handles mouse, keyboard and form events' }],
    ['3.2', { pl: 'sprawdza poprawność danych z formularza', en: 'validates form data' }],
    ['6', { pl: 'stosuje mechanizmy przeglądarki', en: 'uses browser mechanisms' }, true],
    ['6.1', { pl: 'stosuje obiekty Math, Date, timery', en: 'uses Math, Date and timers' }],
    ['6.2', { pl: 'zapisuje dane w localStorage, pobiera dane (fetch, JSON)', en: 'stores data in localStorage, fetches data (fetch, JSON)' }],
    ['7', { pl: 'testuje i debuguje skrypty', en: 'tests and debugs scripts' }, true],
    ['7.1', { pl: 'korzysta z konsoli i komunikatów błędów', en: 'uses the console and error messages' }],
  ],
};
