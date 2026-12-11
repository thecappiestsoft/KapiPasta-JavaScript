/* ===== KapiWeb – uruchamianie stron (HTML, CSS, JavaScript) w prawdziwej przeglądarce =====
   Strona ucznia działa w ramce <iframe sandbox> bez dostępu do aplikacji (osobne „pochodzenie”).
   Do ramki wstrzykujemy dwa skrypty:
   - HOOK (na początku <head>): przechwytuje console, błędy, alert/prompt/confirm, formularze, linki,
     localStorage (w pamięci), fetch plików projektu; przy sprawdzaniu: stały zegar (15.06.2026 10:00),
     wirtualne timery i powtarzalne Math.random,
   - RUNNER (na końcu <body>): po załadowaniu wykonuje kroki (kliknięcia, wpisywanie…) i sondy
     (tekst, struktura DOM, style obliczone, układ…) i odsyła wynik przez postMessage.
   Te same funkcje działają w aplikacji i w tools/verify.html (build sprawdza zadania w Chrome). */
(function (G) {
'use strict';
const KWEB = G.KWEB = G.KWEB || {};
const VENDOR = KWEB.VENDOR = KWEB.VENDOR || {};   // { bootstrapCss, bootstrapJs } – ładowane z js/web/vendor.js

/* ---------- składanie dokumentu ---------- */
const escScript = s => String(s).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const lc = s => String(s || '').toLowerCase();
const baseName = p => String(p || '').replace(/^\.?\//, '').replace(/[?#].*$/, '');
let BASE = '';   // katalog pliku, względem którego liczymy ścieżki (strona główna albo plik CSS)
const dirOf = p => { const i = String(p).lastIndexOf('/'); return i < 0 ? '' : String(p).slice(0, i + 1); };
function resolvePath(href, base) {
  let h = String(href || '').replace(/[?#].*$/, '');
  if (/^[a-z][\w+.-]*:|^\/\//i.test(h)) return null;      // adres bezwzględny (https:, data:, //host)
  const parts = (h.startsWith('/') ? h.slice(1) : base + h).split('/'); const out = [];
  for (const x of parts) { if (x === '' || x === '.') continue; if (x === '..') { if (!out.length) return null; out.pop(); } else out.push(x); }
  return out.join('/');
}
function fileOf(files, href, base) {
  const p = resolvePath(href, base === undefined ? BASE : base); if (p === null) return null;
  if (files[p] !== undefined) return p;
  const k = Object.keys(files).find(f => lc(f) === lc(p)); if (k) return k;
  // projekt bez folderów: wystarczy sama nazwa pliku (zgodność ze starszymi zadaniami)
  if (!Object.keys(files).some(f => f.includes('/'))) { const n = baseName(href).split('/').pop(); return Object.keys(files).find(f => lc(f) === lc(n)) || null; }
  return null;
}
KWEB.resolvePath = resolvePath;
// zamienia <link href="style.css"> i <script src="app.js"> na treść plików projektu; Bootstrap z CDN → kopia lokalna
let DEFERRED = [];
function inlineAssets(html, files) {
  DEFERRED = []; const STY = [];
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) return tag;
    const m = /href\s*=\s*["']([^"']+)["']|href\s*=\s*([^\s>]+)/i.exec(tag); if (!m) return tag;
    const href = m[1] || m[2];
    // element <link> zostaje (dla sond i podglądu struktury), ale z pustym adresem; treść pliku trafia do <style>
    const keep = tag.replace(/\shref\s*=\s*(["'])[^"']*\1|\shref\s*=\s*[^\s>]+/i, ` href="data:text/css," data-kw-href="${href.replace(/"/g, '&quot;')}"`);
    if (/bootstrap(\.min)?\.css/i.test(href)) return VENDOR.bootstrapCss ? `${keep}<style data-file="bootstrap.min.css">${VENDOR.bootstrapCss}</style>` : tag;
    const f = fileOf(files, href); if (!f) return keep + `<script>console.error("GET ${href.replace(/["\\<]/g, '')} net::ERR_FILE_NOT_FOUND")</script>`;
    const media = (/media\s*=\s*["']([^"']+)["']/i.exec(tag) || [])[1];
    const b0 = BASE; BASE = dirOf(f); const css = withData(String(files[f]), files).replace(/\r?\n/g, ' '); BASE = b0;
    STY.push(`<style data-file="${f}"${media ? ` media="${media}"` : ''}>${css}</style>`); return `${keep}\u0001S${STY.length - 1}\u0001`;
  });
  html = html.replace(/<script\b([^>]*)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (all, a, src, b) => {
    if (/bootstrap(\.bundle)?(\.min)?\.js/i.test(src)) return VENDOR.bootstrapJs ? `<script data-file="bootstrap.bundle.min.js">${escScript(VENDOR.bootstrapJs)}</script>` : '';
    const f = fileOf(files, src); if (!f) return `<script>console.error("GET ${src} net::ERR_FILE_NOT_FOUND")</script>`;
    const attrs = (a + ' ' + b).replace(/\s+/g, ' ').trim();
    const defer = /\bdefer\b/i.test(attrs), mod = /type\s*=\s*["']?module/i.test(attrs);
    const body = escScript(files[f]) + `\n//# sourceURL=${f}`;
    if (defer && !mod) { DEFERRED.push(`<script data-file="${f}">${body}</script>`); return ''; }
    return `<script data-file="${f}"${mod ? ' type="module"' : ''}>${body}</script>`;
  });
  return withData(html, files).replace(/\u0001S(\d+)\u0001/g, (m, i) => STY[+i]);
}
// obrazy, dźwięki i inne pliki projektu zapisane jako data:… – podmieniamy ścieżki w atrybutach i w url(…)
function withData(text, files) {
  const data = Object.keys(files).filter(f => /^data:/.test(String(files[f])));
  if (!data.length) return text;
  return String(text).replace(/\b(src|href|poster|srcset|data)\s*=\s*(["'])([^"']+)\2/gi, (m, at, q, v) => { const f = fileOf(files, v); return f && data.includes(f) ? `${at}=${q}${String(files[f]).trim()}${q}` : m; })
    .replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (m, q, v) => { const f = fileOf(files, v); return f && data.includes(f) ? `url("${String(files[f]).trim()}")` : m; });
}
KWEB.withData = withData;
function insertAfterHeadOpen(html, s) {
  if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, m => m + s);
  if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, m => m + '<head>' + s + '</head>');
  if (/<!doctype[^>]*>/i.test(html)) return html.replace(/<!doctype[^>]*>/i, m => m + s);
  return s + html;
}
function insertBeforeBodyEnd(html, s) {
  const i = html.search(/<\/body\s*>/i); if (i >= 0) return html.slice(0, i) + s + html.slice(i);
  const j = html.search(/<\/html\s*>/i); if (j >= 0) return html.slice(0, j) + s + html.slice(j);
  return html + s;
}

/* ---------- skrypt HOOK (działa w ramce) ---------- */
function HOOK(cfg) {
  const W = window, P = W.parent;
  const send = m => { try { m.kw = cfg.id; P.postMessage(m, '*'); } catch (e) { } };
  const LOG = W.__kwLog = []; const ERR = W.__kwErrs = []; const SUBMITS = W.__kwSubmits = []; const NAV = W.__kwNav = [];
  /* formatowanie jak w konsoli przeglądarki */
  const fmt = (v, d) => {
    d = d || 0;
    if (typeof v === 'string') return d ? "'" + v + "'" : v;
    if (v === null) return 'null'; if (v === undefined) return 'undefined';
    if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (typeof v === 'bigint') return v + 'n';
    if (typeof v === 'boolean' || typeof v === 'symbol') return String(v);
    if (typeof v === 'function') return d ? 'ƒ' : 'ƒ ' + (v.name || '') + '()';
    if (d > 2) return Array.isArray(v) ? '[…]' : '{…}';
    if (v instanceof Error) return (v.name || 'Error') + ': ' + v.message;
    if (W.Element && v instanceof W.Element) return '<' + v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + (v.className && typeof v.className === 'string' ? '.' + v.className.trim().split(/\s+/).join('.') : '') + '>';
    if (v instanceof Date) return v.toString();
    if (Array.isArray(v)) return '[' + v.map(x => fmt(x, d + 1)).join(', ') + ']';
    if (v instanceof Map) return 'Map(' + v.size + ') {' + [...v].map(([k, x]) => fmt(k, d + 1) + ' => ' + fmt(x, d + 1)).join(', ') + '}';
    if (v instanceof Set) return 'Set(' + v.size + ') {' + [...v].map(x => fmt(x, d + 1)).join(', ') + '}';
    try { const ks = Object.keys(v); const cn = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + ' ' : ''; return cn + '{' + ks.map(k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'") + ': ' + fmt(v[k], d + 1)).join(', ') + '}'; } catch (e) { return String(v); }
  };
  const fmtArgs = a => { if (typeof a[0] === 'string' && /%[sdifoOc]/.test(a[0])) { let i = 1; const s = a[0].replace(/%([sdifoOc])/g, (m, c) => { if (i >= a.length) return m; const x = a[i++]; if (c === 'c') return ''; if (c === 'd' || c === 'i') return String(parseInt(x, 10)); if (c === 'f') return String(parseFloat(x)); return c === 's' ? String(x) : fmt(x, 1); }); return [s].concat(a.slice(i).map(x => fmt(x))).join(' '); } return a.map(x => fmt(x)).join(' '); };
  const C = W.console; const orig = {};
  ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach(k => {
    orig[k] = C[k] ? C[k].bind(C) : () => { };
    C[k] = function (...a) {
      let s;
      if (k === 'table' && a[0] && typeof a[0] === 'object') { const rows = Array.isArray(a[0]) ? a[0] : Object.values(a[0]); const keys = Object.keys(a[0]); s = rows.map((r, i) => keys[i] + ': ' + fmt(r, 1)).join('\n'); }
      else s = fmtArgs(a);
      const e = { k: k === 'info' || k === 'debug' || k === 'table' ? 'log' : k, s }; LOG.push(e); if (LOG.length > 500) LOG.shift();
      send({ type: 'log', e }); try { orig[k](...a); } catch (x) { }
    };
  });
  C.clear = () => { LOG.length = 0; send({ type: 'clear' }); };
  const onErr = (e, where) => { const name = (e && e.name) || 'Error'; const msg = (e && e.message) || String(e); const line = e && e.__line; ERR.push({ name, msg, line }); const ent = { k: 'error', s: 'Uncaught ' + name + ': ' + msg + (line ? ' (' + (e.__file || 'index.html') + ':' + line + ')' : ''), err: name }; LOG.push(ent); send({ type: 'log', e: ent }); };
  W.__kwErr = onErr;
  /* fokus zapamiętujemy też sami – Chromium headless w ukrytej ramce nie zawsze ustawia activeElement */
  W.__kwFoc = null;
  try { const HP = W.HTMLElement.prototype, of = HP.focus, ob = HP.blur; HP.focus = function () { W.__kwFoc = this; return of.apply(this, arguments); }; HP.blur = function () { if (W.__kwFoc === this) W.__kwFoc = null; return ob.apply(this, arguments); }; } catch (x) { }
  W.document.addEventListener('focusin', e => { W.__kwFoc = e.target; }, true);
  W.addEventListener('error', ev => { if (ev.error || ev.message) { const e = ev.error || { name: 'Error', message: ev.message }; try { let ln = ev.lineno, f = (ev.filename || '').replace(/^.*\//, '') || null; const L = W.__kwLines || {}; if (f && L[f] && ln > L[f][1]) ln = ln - L[f][0] + 1; else if (!f || /srcdoc/.test(f)) { for (const k in L) if (ln >= L[k][0] && ln < L[k][0] + L[k][1]) { f = k; ln = ln - L[k][0] + 1; } } e.__line = ln; e.__file = f; } catch (x) { } onErr(e); } ev.preventDefault(); });
  W.addEventListener('unhandledrejection', ev => { onErr(ev.reason instanceof Error ? ev.reason : { name: 'Error', message: String(ev.reason) }); ev.preventDefault(); });
  /* okna dialogowe */
  const prompts = (cfg.prompts || []).slice();
  if (cfg.check) {
    W.alert = m => { const e = { k: 'log', s: '[alert] ' + (m === undefined ? '' : String(m)) }; LOG.push(e); };
    W.confirm = m => { LOG.push({ k: 'log', s: '[confirm] ' + (m === undefined ? '' : String(m)) }); return cfg.confirm !== false; };
    W.prompt = (m, d) => { LOG.push({ k: 'log', s: '[prompt] ' + (m === undefined ? '' : String(m)) }); return prompts.length ? String(prompts.shift()) : (d !== undefined ? String(d) : null); };
  } else {
    const oa = W.alert, oc = W.confirm, op = W.prompt;
    W.alert = m => { send({ type: 'log', e: { k: 'log', s: '[alert] ' + (m === undefined ? '' : String(m)) } }); try { oa.call(W, m); } catch (e) { } };
    W.confirm = m => { try { return oc.call(W, m); } catch (e) { return true; } };
    W.prompt = (m, d) => { try { return op.call(W, m, d); } catch (e) { return d === undefined ? null : String(d); } };
  }
  /* localStorage / sessionStorage w pamięci (ramka nie ma własnego miejsca na dane) */
  const mkStore = init => { const m = new Map(Object.entries(init || {})); const st = { getItem: k => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, __all: () => Object.fromEntries(m) }; return new Proxy(st, { get(t, k) { if (k in t) return t[k]; return m.has(String(k)) ? m.get(String(k)) : undefined; }, set(t, k, v) { m.set(String(k), String(v)); return true; }, deleteProperty(t, k) { m.delete(String(k)); return true; }, ownKeys() { return [...m.keys()]; }, getOwnPropertyDescriptor(t, k) { return m.has(String(k)) ? { value: m.get(String(k)), enumerable: true, configurable: true } : undefined; } }); };
  try { Object.defineProperty(W, 'localStorage', { value: mkStore(cfg.storage), configurable: true }); } catch (e) { }
  try { Object.defineProperty(W, 'sessionStorage', { value: mkStore({}), configurable: true }); } catch (e) { }
  /* pliki projektu przez fetch */
  const FILES = cfg.files || {};
  W.__kwPend = 0;
  W.fetch = (url, o) => new Promise((res, rej) => {
    const n = String(url).replace(/^\.?\//, '').replace(/[?#].*$/, '');
    W.__kwPend++; W.__kwNet = (W.__kwNet || 0) + 1;
    const later = f => (W.__kwReal ? W.__kwReal.setTimeout : setTimeout)(() => { W.__kwPend--; f(); }, 1);
    if (FILES[n] === undefined) { later(() => rej(new TypeError('Failed to fetch'))); LOG.push({ k: 'error', s: 'GET ' + url + ' 404 (Not Found)' }); return; }
    const type = /\.json$/i.test(n) ? 'application/json' : /\.html?$/i.test(n) ? 'text/html' : 'text/plain';
    later(() => res(new Response(FILES[n], { status: 200, headers: { 'Content-Type': type } })));
  });
  /* zegar, timery i losowość przy sprawdzaniu */
  if (cfg.check) {
    const RD = Date, real = { setTimeout: W.setTimeout.bind(W), clearTimeout: W.clearTimeout.bind(W) }; W.__kwReal = real;
    const base = new RD(2026, 5, 15, 10, 0, 0).getTime(); let now = 0;
    function VD(...a) { if (!new.target) return new RD(base + now).toString(); return a.length ? new RD(...a) : new RD(base + now); }
    VD.prototype = RD.prototype; VD.now = () => base + now; VD.UTC = RD.UTC; VD.parse = RD.parse; W.Date = VD;
    try { W.performance.now = () => now; } catch (e) { }
    let seq = 0; const Q = [];
    const add = (fn, ms, args, rep) => { const id = ++seq; Q.push({ id, at: now + Math.max(0, +ms || 0), fn, args, rep: rep ? Math.max(1, +ms || 0) : 0, n: seq }); return id; };
    W.setTimeout = (fn, ms, ...args) => add(fn, ms, args, false);
    W.setInterval = (fn, ms, ...args) => add(fn, ms, args, true);
    W.clearTimeout = W.clearInterval = id => { const i = Q.findIndex(x => x.id === id); if (i >= 0) Q.splice(i, 1); };
    W.requestAnimationFrame = fn => add(() => fn(now), 16, [], false); W.cancelAnimationFrame = W.clearTimeout;
    W.__kwAdvance = ms => { const end = now + ms; let guard = 0; for (;;) { Q.sort((a, b) => a.at - b.at || a.n - b.n); const t = Q[0]; if (!t || t.at > end || ++guard > 5000) break; now = t.at; if (t.rep) t.at += t.rep; else Q.shift(); try { typeof t.fn === 'function' ? t.fn(...t.args) : (0, eval)(String(t.fn)); } catch (e) { onErr(e); } } now = Math.max(now, end); };
    let s = 42 >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /* formularze i linki */
  const formData = f => { const out = []; try { const fd = new FormData(f); for (const [k, v] of fd) out.push([k, typeof v === 'string' ? v : (v && v.name) || '']); } catch (e) { } return out; };
  const setTimeout2 = f => (W.__kwReal ? W.__kwReal.setTimeout : setTimeout)(f, 0);
  // nasłuch na window (faza bąbelkowania) działa po obsłudze ucznia: jeśli uczeń nie zatrzymał wysłania, zapisujemy je zamiast przeładowania
  W.addEventListener('submit', ev => {
    if (ev.defaultPrevented) return; ev.preventDefault();
    const f = ev.target; const data = formData(f); const method = String(f.getAttribute('method') || 'get').toUpperCase(); const action = f.getAttribute('action') || '';
    const q = data.map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v).replace(/%20/g, '+')).join('&');
    const rec = { method, action, data, q }; SUBMITS.push(rec); send({ type: 'submit', rec });
  });
  W.addEventListener('click', ev => {
    const a = ev.target && ev.target.closest && ev.target.closest('a[href]'); if (!a || ev.defaultPrevented) return;
    const href = a.getAttribute('href'); if (!href || href[0] === '#') return;
    ev.preventDefault(); NAV.push(href); send({ type: 'nav', href, target: a.getAttribute('target') || '' });
  });
}

/* ---------- skrypt RUNNER (działa w ramce, po załadowaniu strony) ---------- */
function RUNNER(cfg) {
  const W = window, D = document;
  const send = m => { try { m.kw = cfg.id; W.parent.postMessage(m, '*'); } catch (e) { } };
  const wait = ms => new Promise(r => (W.__kwReal ? W.__kwReal.setTimeout : W.setTimeout)(r, ms));
  const adv = ms => { if (W.__kwAdvance) W.__kwAdvance(ms); };
  const q = s => { try { return D.querySelector(s); } catch (e) { return null; } };
  const qa = s => { try { return [...D.querySelectorAll(s)]; } catch (e) { return []; } };
  const nrm = s => String(s == null ? '' : s).replace(/\r/g, '').replace(/ /g, ' ').split('\n').map(l => l.replace(/\t/g, ' | ').replace(/[ ]+/g, ' ').replace(/^ \| | \| $/g, '').trim()).filter(Boolean).join('\n');
  const fire = (el, type, o) => { const E = /^key/.test(type) ? KeyboardEvent : /^(mouse|click|dblclick)/.test(type) ? MouseEvent : /^(input|change|submit|focus|blur)$/.test(type) ? Event : Event; el.dispatchEvent(new E(type, Object.assign({ bubbles: type !== 'focus' && type !== 'blur' && type !== 'mouseenter' && type !== 'mouseleave', cancelable: true }, o || {}))); };
  async function step(s) {
    const [k] = Object.keys(s); const v = s[k];
    const el = typeof v === 'string' ? q(v) : Array.isArray(v) ? q(v[0]) : null;
    const miss = sel => { W.__kwLog.push({ k: 'error', s: '[test] brak elementu: ' + sel }); };
    switch (k) {
      case 'click': { if (!el) return miss(v); el.click(); const lb = el.closest && el.closest('label'); const c = lb && lb.control; if (c && D.activeElement !== c && !c.disabled) try { c.focus(); } catch (e) { } break; }   // kliknięcie etykiety ustawia fokus na polu (headless nie zawsze to robi)
      case 'dblclick': if (!el) return miss(v); fire(el, 'dblclick'); break;
      case 'hover': if (!el) return miss(v); fire(el, 'mouseover'); fire(el, 'mouseenter'); break;
      case 'leave': if (!el) return miss(v); fire(el, 'mouseout'); fire(el, 'mouseleave'); break;
      case 'focus': if (!el) return miss(v); el.focus(); fire(el, 'focus'); fire(el, 'focusin'); break;
      case 'blur': if (!el) return miss(v); el.blur(); fire(el, 'blur'); fire(el, 'focusout'); break;
      case 'type': if (!el) return miss(v[0]); el.focus && el.focus(); el.value = v[1]; fire(el, 'input'); fire(el, 'change'); break;
      case 'select': if (!el) return miss(v[0]); el.value = v[1]; fire(el, 'input'); fire(el, 'change'); break;
      case 'check': if (!el) return miss(v); if (!el.checked) el.click(); break;
      case 'uncheck': if (!el) return miss(v); if (el.checked) el.click(); break;
      case 'key': { const t = v.length > 2 ? q(v[0]) : (q(v[0]) || D.activeElement || D.body); const key = v[v.length > 2 ? 1 : 1]; if (!t) return miss(v[0]); fire(t, 'keydown', { key, code: key.length === 1 ? 'Key' + key.toUpperCase() : key }); fire(t, 'keyup', { key }); break; }
      case 'submit': { const f = el && (el.tagName === 'FORM' ? el : el.form); if (!f) return miss(v); if (f.requestSubmit) f.requestSubmit(); else fire(f, 'submit'); break; }
      case 'wait': adv(+v || 0); break;
      case 'scroll': W.scrollTo(0, +v || 0); fire(W, 'scroll'); break;
      case 'resize': fire(W, 'resize'); break;
      case 'eval': try { (0, eval)(v); } catch (e) { W.__kwErr(e); } break;
    }
    adv(0); await wait(0); adv(0);
  }
  const shape = (root, withText) => {
    const KEEP = ['id', 'class', 'type', 'name', 'href', 'src', 'alt', 'for', 'colspan', 'rowspan', 'method', 'action', 'placeholder', 'required', 'checked', 'selected', 'disabled', 'value', 'min', 'max', 'step', 'lang', 'target', 'rel', 'title', 'controls', 'autoplay', 'loop', 'muted', 'width', 'height', 'multiple', 'readonly', 'maxlength', 'pattern', 'start', 'reversed', 'scope', 'datetime', 'cite', 'download', 'role', 'loading', 'srcset', 'sizes', 'media', 'data-bs-toggle', 'data-bs-target', 'aria-label', 'contenteditable', 'hidden', 'list', 'autocomplete', 'novalidate', 'enctype', 'label'];
    const out = [];
    const walk = (el, d) => {
      for (const n of el.childNodes) {
        if (n.nodeType === 3) { if (withText) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t) out.push('  '.repeat(d) + '"' + t + '"'); } continue; }
        if (n.nodeType !== 1) continue;
        const tag = n.tagName.toLowerCase(); if (tag === 'script' || tag === 'style' || (n.hasAttribute('data-kw'))) continue;
        const at = [...n.attributes].filter(a => KEEP.includes(a.name) || /^aria-|^data-/.test(a.name)).filter(a => !/^data-file/.test(a.name)).map(a => a.name === 'class' ? 'class=' + a.value.trim().split(/\s+/).filter(Boolean).sort().join(' ') : a.value === '' ? a.name : a.name + '=' + a.value.trim()).sort();
        out.push('  '.repeat(d) + tag + (at.length ? '[' + at.join('|') + ']' : ''));
        if (tag !== 'svg') walk(n, d + 1);
      }
    };
    walk(root, 0); return out.join('\n');
  };
  const parseSel = p => { const m = /^([^{]+)\{([^}]*)\}$/.exec(p); return m ? [m[1].trim(), m[2].split(',').map(x => x.trim()).filter(Boolean)] : [p, []]; };
  const cssVal = v => String(v).replace(/\s+/g, ' ').trim();
  const visible = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden';
  function rules(sheetList, out) { for (const sh of sheetList) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } if (rs) walkRules(rs, out, ''); } return out; }
  function walkRules(rs, out, media) { for (const r of rs) { if (r.selectorText !== undefined) out.push({ sel: r.selectorText, style: r.style, media }); else if (r.cssRules) walkRules(r.cssRules, out, (media ? media + ' & ' : '') + (r.conditionText || (r.media && r.media.mediaText) || '')); } }
  const normSel = s => String(s).replace(/\s*([>+~,])\s*/g, '$1').replace(/\s+/g, ' ').replace(/::?(before|after)/g, '::$1').trim().toLowerCase();
  function probe(p) {
    const [kind, rest] = p.includes(':') ? [p.slice(0, p.indexOf(':')), p.slice(p.indexOf(':') + 1)] : [p, ''];
    switch (kind) {
      case 'text': return nrm(rest ? qa(rest).map(e => e.innerText).join('\n') : (D.body ? D.body.innerText : ''));
      case 'dom': return shape(rest ? (q(rest) || D.createElement('x')) : D.body || D.documentElement, true);
      case 'tags': return shape(rest ? (q(rest) || D.createElement('x')) : D.body || D.documentElement, false);
      case 'head': { const h = D.head; if (!h) return ''; return [...h.children].filter(e => !/^(script|style)$/i.test(e.tagName) && !e.hasAttribute('data-kw')).map(e => e.tagName.toLowerCase() + [...e.attributes].filter(a => a.name !== 'data-file' && !(a.name === 'href' && e.hasAttribute('data-kw-href'))).map(a => ' ' + (a.name === 'data-kw-href' ? 'href' : a.name) + '=' + lc3(a.value)).sort().join('') + (e.tagName === 'TITLE' ? ' "' + e.textContent.trim() + '"' : '')).join('\n') + '\nlang=' + (D.documentElement.getAttribute('lang') || '') + '\ndoctype=' + (D.doctype ? D.doctype.name : ''); }
      case 'title': return D.title;
      case 'count': return String(qa(rest).length);
      case 'css': { const [sel, props] = parseSel(rest); return qa(sel).map(e => { const cs = getComputedStyle(e); return props.map(pr => pr + '=' + cssVal(cs.getPropertyValue(pr))).join(';'); }).join('\n') || '(brak)'; }
      case 'pseudo': { const m = /^(.*?)(::?(?:before|after|marker|placeholder|first-letter|first-line))\{([^}]*)\}$/.exec(rest); if (!m) return '?'; return qa(m[1]).map(e => { const cs = getComputedStyle(e, m[2].replace(/^:?/, ':').replace(/^:([^:])/, '::$1')); return m[3].split(',').map(x => x.trim()).map(pr => pr + '=' + cssVal(cs.getPropertyValue(pr))).join(';'); }).join('\n'); }
      case 'rule': { const [sel, props] = parseSel(rest); const all = rules(D.styleSheets, []).filter(r => normSel(r.sel) === normSel(sel)); return props.map(pr => { const vals = all.map(r => r.style.getPropertyValue(pr)).filter(Boolean); return pr + '=' + (vals.length ? cssVal(vals[vals.length - 1]) : ''); }).join(';'); }
      case 'media': { return rules(D.styleSheets, []).filter(r => r.media).map(r => r.media.replace(/\s+/g, ' ') + ' ' + normSel(r.sel)).sort().join('\n'); }
      case 'vis': return qa(rest).map(e => (visible(e) ? 1 : 0)).join('');
      case 'layout': { // rzędy elementów i ich szerokości względem rodzica
        const els = qa(rest).filter(visible); if (!els.length) return '(brak)';
        const rows = []; for (const e of els) { const r = e.getBoundingClientRect(); const pw = (e.parentElement || D.body).getBoundingClientRect().width || 1; const it = { top: Math.round(r.top), left: r.left, w: Math.round(r.width / pw * 20) / 20 }; const row = rows.find(x => Math.abs(x.top - it.top) <= 3); if (row) row.items.push(it); else rows.push({ top: it.top, items: [it] }); }
        rows.sort((a, b) => a.top - b.top); return rows.map(r => r.items.sort((a, b) => a.left - b.left).map(i => i.w).join(' ')).join(' | ');
      }
      case 'order': { const els = qa(rest).filter(visible); return els.map(e => ({ e, r: e.getBoundingClientRect() })).sort((a, b) => (Math.abs(a.r.top - b.r.top) > 3 ? a.r.top - b.r.top : a.r.left - b.r.left)).map(x => (x.e.id || nrm(x.e.innerText).slice(0, 20))).join(','); }
      case 'attr': { const [sel, props] = parseSel(rest); return qa(sel).map(e => props.map(a => a + '=' + (e.getAttribute(a) ?? '∅')).join(';')).join('\n'); }
      case 'prop': { const [sel, props] = parseSel(rest); return qa(sel).map(e => props.map(a => a + '=' + JSON.stringify(e[a])).join(';')).join('\n'); }
      case 'value': return qa(rest).map(e => (e.type === 'checkbox' || e.type === 'radio' ? (e.checked ? '☑' : '☐') : e.value)).join('|');
      case 'class': return qa(rest).map(e => [...e.classList].sort().join(' ')).join('\n');
      case 'html': return qa(rest).map(e => e.outerHTML.replace(/\s+/g, ' ').trim()).join('\n');
      case 'console': return W.__kwLog.filter(e => !/^\[test\]/.test(e.s)).map(e => (e.k === 'error' && e.s.startsWith('Uncaught') ? 'Uncaught ' + (e.s.match(/^Uncaught (\w+)/) || [])[1] : e.s)).join('\n');
      case 'log': return W.__kwLog.filter(e => e.k === 'log').map(e => e.s).join('\n');
      case 'errors': return W.__kwErrs.map(e => e.name).join(',');
      case 'submit': return W.__kwSubmits.map(s => s.method + ' ' + (s.action || '(ta strona)') + '?' + s.q).join('\n');
      case 'nav': return W.__kwNav.join('\n');
      case 'paths': return (cfg.refs || []).join('\n');
      case 'store': { const a = W.localStorage.__all ? W.localStorage.__all() : {}; return Object.keys(a).sort().map(k => k + '=' + a[k]).join('\n'); }
      case 'js': try { const v = (0, eval)(rest); return typeof v === 'string' ? v : JSON.stringify(v); } catch (e) { return 'ERR ' + e.name; }
      case 'focus': { let a = D.activeElement; if ((!a || a === D.body) && W.__kwFoc && W.__kwFoc.isConnected) a = W.__kwFoc; return a && a !== D.body ? (a.id || a.name || a.tagName.toLowerCase()) : ''; }
      case 'scroll': return String(Math.round(W.scrollY));
    }
    return '?' + p;
  }
  function lc3(s) { return String(s).trim().toLowerCase(); }
  async function go() {
    if (!cfg.check) { send({ type: 'ready', title: D.title }); return; }
    // czekamy, aż ramka zostanie wyrenderowana (inaczej innerText działa jak textContent)
    for (let i = 0; i < 60 && D.body && !D.body.getClientRects().length; i++) await wait(16);
    for (let i = 0; i < 60 && [...D.images].some(im => !im.complete); i++) await wait(16);   // obrazy (data:) muszą się wczytać przed pomiarem układu
    adv(0); await wait(0); adv(0);
    // zapytania fetch (pliki projektu) kończą się w prawdziwym czasie – czekamy na nie po starcie i po każdym kroku
    const net = async () => { for (let i = 0; i < 200 && W.__kwPend > 0; i++) await wait(10); if (W.__kwNet) { await wait(25); adv(0); await wait(5); adv(0); } };
    await net();
    for (const s of cfg.steps || []) { await step(s); await net(); }
    if (cfg.settle) adv(cfg.settle);
    await wait(0); await net();
    const probes = cfg.probes || ['text'];
    const out = {}; for (const p of probes) { try { out[p] = probe(p); } catch (e) { out[p] = 'ERR ' + e.name; } }
    send({ type: 'result', out, log: W.__kwLog.slice(-200), errs: W.__kwErrs, text: nrm(D.body ? D.body.innerText : ''), title: D.title });
  }
  if (D.readyState === 'complete') go(); else W.addEventListener('load', () => go());
}

/* ---------- dokument dla ramki ---------- */
let SEQ = 0;
KWEB.compose = function (files, o = {}) {
  const main = o.main && files[o.main] !== undefined ? o.main : (files['index.html'] !== undefined ? 'index.html' : Object.keys(files).find(f => /\.html?$/i.test(f)));
  let html = main ? String(files[main]) : '';
  if (!main) { // sam CSS albo sam JS: prosta strona-pojemnik
    const css = Object.keys(files).filter(f => /\.css$/i.test(f)).map(f => `<link rel="stylesheet" href="${f}">`).join('');
    const js = Object.keys(files).filter(f => /\.js$/i.test(f)).map(f => `<script src="${f}"></script>`).join('');
    html = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8">${css}</head><body>${o.body || ''}${js}</body></html>`;
  }
  const id = o.id || ('kw' + (++SEQ));
  const cfg = { id, check: !!o.check, steps: o.steps || [], probes: o.probes || ['text'], prompts: o.prompts || [], confirm: o.confirm, storage: o.storage || {}, files: Object.fromEntries(Object.entries(files).filter(([f]) => !/\.(html?|css|js)$/i.test(f))), settle: o.settle || 0 };
  // skrypty w jednej linii (eval napisu), żeby numery linii w błędach zgadzały się z plikiem ucznia
  const oneLine = (fn, c) => `<script data-kw="1">(0,eval)(${escScript(JSON.stringify('(' + fn.toString() + ')(' + JSON.stringify(c) + ')'))})</script>`;
  const hook = oneLine(HOOK, cfg);
  const refs = []; if ((o.probes || []).includes('paths')) { const b = main ? dirOf(main) : ''; String(html).replace(/<(a|img|link|script|source|video|audio|iframe)\b[^>]*?\s(href|src)\s*=\s*["']([^"']*)["']/gi, (m, t, at, v) => { if (/^(#|mailto:|tel:|javascript:)/i.test(v) || v === '') return m; const r = resolvePath(v, b); refs.push(t.toLowerCase() + ' ' + v + ' → ' + (r === null ? (/^[a-z]+:|^\/\//i.test(v) ? 'url' : 'poza witryną') : (() => { const f = fileOf(files, v, b); return !f || f.toLowerCase() !== r.toLowerCase() ? 'brak pliku' : f !== r ? 'inna wielkość liter: ' + f : r; })())); return m; }); }
  const runner = oneLine(RUNNER, { id, check: cfg.check, steps: cfg.steps, probes: cfg.probes, settle: cfg.settle, refs });
  const base = o.css0 ? `<style data-kw="1">${o.css0}</style>` : '';
  BASE = main ? dirOf(main) : ''; html = inlineAssets(html, files); BASE = '';
  html = insertAfterHeadOpen(html, hook + base);
  html = insertBeforeBodyEnd(html, DEFERRED.join('') + runner);
  // początki skryptów uczniów w dokumencie – do przeliczania numerów linii w błędach (Chrome czasem podaje linię dokumentu)
  const LN = {}; html.replace(/<script data-file="([^"]+)"[^>]*>/g, (m, f, at) => { const pre = html.slice(0, at + m.length); LN[f] = [pre.split('\n').length, String(files[f] || '').split('\n').length]; return m; });
  html = html.replace(hook, () => hook + `<script data-kw="1">window.__kwLines=${JSON.stringify(LN).replace(/</g, '\\u003c')}</script>`);
  return { html, id, main };
};

/* ---------- uruchomienie w ukrytej ramce (sprawdzanie) ---------- */
let HOST = null; // ramki trzymamy na ekranie (przezroczyste): ramek poza ekranem Chrome nie renderuje i innerText działa wtedy inaczej
function host() { if (HOST && document.body.contains(HOST)) return HOST; HOST = document.createElement('div'); HOST.setAttribute('aria-hidden', 'true'); HOST.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:hidden;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(HOST); return HOST; }
KWEB.run = function (files, o = {}) {
  return new Promise(resolve => {
    const c = KWEB.compose(files, Object.assign({}, o, { check: true }));
    const fr = document.createElement('iframe');
    fr.setAttribute('sandbox', 'allow-scripts allow-forms');
    fr.style.cssText = `position:absolute;left:0;top:0;width:${o.width || 1024}px;height:${o.height || 768}px;border:0;background:#fff`;
    let done = false;
    const fin = r => { if (done) return; done = true; window.removeEventListener('message', on); clearTimeout(tm); setTimeout(() => fr.remove(), 0); resolve(r); };
    const on = ev => { const m = ev.data; if (!m || m.kw !== c.id || ev.source !== fr.contentWindow) return; if (m.type === 'result') fin({ ok: true, out: m.out, log: m.log, errs: m.errs, text: m.text, title: m.title }); };
    window.addEventListener('message', on);
    const tm = setTimeout(() => fin({ ok: false, timeout: true, out: {}, log: [], errs: [{ name: 'Timeout', msg: 'timeout' }] }), o.timeout || 6000);
    host().appendChild(fr);
    fr.srcdoc = c.html;
  });
};
// sondy przy kilku szerokościach okna; klucz = połączone wyniki
KWEB.check = async function (files, o = {}) {
  const widths = o.widths && o.widths.length ? o.widths : [o.width || 1024];
  const parts = []; let last = null; const per = {};
  for (const w of widths) {
    const r = await KWEB.run(files, Object.assign({}, o, { width: w }));
    last = r; per[w] = r;
    if (!r.ok) return { ok: false, key: null, timeout: r.timeout, res: r, per };
    parts.push((widths.length > 1 ? '@' + w + '\n' : '') + (o.probes || ['text']).map(p => p + ' ⇒ ' + r.out[p]).join('\n'));
  }
  const errs = (last && last.errs) || [];
  return { ok: true, key: parts.join('\n'), res: last, per, errs };
};

/* ---------- prosty walidator HTML (jak validator.w3.org, najczęstsze błędy) ---------- */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const AUTOCLOSE = { p: /^(address|article|aside|blockquote|details|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|hr|main|menu|nav|ol|p|pre|section|table|ul)$/, li: /^li$/, dt: /^(dt|dd)$/, dd: /^(dt|dd)$/, option: /^(option|optgroup)$/, tr: /^tr$/, td: /^(td|th|tr)$/, th: /^(td|th|tr)$/, thead: /^(tbody|tfoot)$/, tbody: /^(tbody|tfoot)$/ };
const OPT_END = new Set(['p', 'li', 'dt', 'dd', 'option', 'tr', 'td', 'th', 'thead', 'tbody', 'tfoot', 'colgroup', 'html', 'head', 'body', 'optgroup', 'caption']);
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'kbd', 'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'label', 'button']);
const BLOCK = new Set(['address', 'article', 'aside', 'blockquote', 'div', 'dl', 'fieldset', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
const OBSOLETE = new Set(['center', 'font', 'marquee', 'big', 'strike', 'tt', 'acronym', 'frame', 'frameset', 'applet', 'basefont', 'blink', 'dir']);
const OBS_ATTR = ['align', 'bgcolor', 'valign', 'border', 'cellpadding', 'cellspacing', 'background', 'color', 'face'];
KWEB.validate = function (src, lg) {
  const PL = lg !== 'en'; const errs = []; const add = (code, line, pl, en) => errs.push({ code, line, msg: PL ? pl : en });
  const s = String(src); const lineAt = i => s.slice(0, i).split('\n').length;
  if (!/^\s*<!doctype html>/i.test(s)) add('doctype', 1, 'Brak deklaracji <!DOCTYPE html> na początku dokumentu.', 'Missing <!DOCTYPE html> at the start of the document.');
  const stack = []; const ids = {}; let hasTitle = false, hasCharset = false, htmlLang = null, sawHtml = false;
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?([a-zA-Z][\w-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/gi;
  let m; let raw = null;
  while ((m = re.exec(s))) {
    if (raw) { if (new RegExp('^</' + raw + '\\s*>$', 'i').test(m[0])) { raw = null; stack.pop(); } continue; }
    if (m[0].startsWith('<!')) continue;
    const name = m[1].toLowerCase(); const close = m[0][1] === '/'; const ln = lineAt(m.index);
    if (!close) {
      const attrs = {}; const ar = /([^\s"'>\/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g; let a;
      while ((a = ar.exec(m[2] || ''))) { const an = a[1].toLowerCase(); if (an in attrs) add('dupattr', ln, `Atrybut „${an}” powtórzony w <${name}>.`, `Duplicate attribute “${an}” on <${name}>.`); attrs[an] = a[2] === undefined ? '' : a[2].replace(/^["']|["']$/g, ''); }
      if (attrs.id !== undefined) { if (ids[attrs.id]) add('dupid', ln, `Powtórzony identyfikator id="${attrs.id}" (id musi być unikalne).`, `Duplicate id="${attrs.id}" (ids must be unique).`); ids[attrs.id] = 1; }
      if (name === 'img' && attrs.alt === undefined) add('alt', ln, 'Element <img> musi mieć atrybut alt.', 'An <img> element must have an alt attribute.');
      if (name === 'img' && attrs.src === undefined) add('src', ln, 'Element <img> musi mieć atrybut src.', 'An <img> element must have a src attribute.');
      if (name === 'a' && attrs.href === undefined && attrs.name === undefined && attrs.id === undefined) { /* dozwolone: kotwica bez href */ }
      if (OBSOLETE.has(name)) add('obsolete', ln, `Element <${name}> jest przestarzały (nie istnieje w HTML5) – użyj CSS.`, `The <${name}> element is obsolete in HTML5 – use CSS.`);
      for (const an of OBS_ATTR) if (attrs[an] !== undefined && !(an === 'border' && name === 'table' && /^(1|)$/.test(attrs[an]))) add('obsattr', ln, `Atrybut „${an}” w <${name}> jest przestarzały – użyj CSS.`, `The “${an}” attribute on <${name}> is obsolete – use CSS.`);
      if (name === 'a' && stack.some(x => x.n === 'a')) add('nest', ln, 'Odnośnik <a> nie może być wewnątrz innego <a>.', 'An <a> cannot be inside another <a>.');
      if (name === 'title') hasTitle = true;
      if (name === 'meta' && (attrs.charset !== undefined || /charset=/i.test(attrs.content || ''))) hasCharset = true;
      if (name === 'html') { sawHtml = true; htmlLang = attrs.lang === undefined ? null : attrs.lang; }
      if (name === 'label' && attrs.for !== undefined) { /* sprawdzane po przejściu */ (KWEB.__labels = KWEB.__labels || []).push([attrs.for, ln]); }
      if (VOID.has(name)) continue;
      if (m[3] === '/') { add('selfclose', ln, `Znacznik <${name}/> nie jest pustym elementem – trzeba go zamknąć </${name}>.`, `<${name}/> is not a void element – close it with </${name}>.`); }
      const top = stack[stack.length - 1];
      if (top && AUTOCLOSE[top.n] && AUTOCLOSE[top.n].test(name)) stack.pop();
      const top2 = stack[stack.length - 1];
      if (top2 && INLINE.has(top2.n) && BLOCK.has(name) && top2.n !== 'a' && top2.n !== 'button' && top2.n !== 'label') add('nest', ln, `Element blokowy <${name}> nie może być wewnątrz <${top2.n}>.`, `Block element <${name}> is not allowed inside <${top2.n}>.`);
      if (top2 && top2.n === 'p' && BLOCK.has(name)) { /* zamyka p automatycznie */ }
      if (name === 'li' && top2 && !/^(ul|ol|menu|li)$/.test(top2.n)) add('li', ln, 'Element <li> musi być wewnątrz <ul> albo <ol>.', 'An <li> must be inside <ul> or <ol>.');
      stack.push({ n: name, ln });
      if (name === 'script' || name === 'style' || name === 'textarea' || name === 'title') raw = name;
    } else {
      if (VOID.has(name)) { add('voidend', ln, `Zbędny znacznik zamykający </${name}> (to element pusty).`, `Stray end tag </${name}> (it is a void element).`); continue; }
      const idx = stack.map(x => x.n).lastIndexOf(name);
      if (idx < 0) { add('stray', ln, `Znacznik zamykający </${name}> bez otwarcia.`, `End tag </${name}> without a matching start tag.`); continue; }
      for (let i = stack.length - 1; i > idx; i--) { const o = stack[i]; if (!OPT_END.has(o.n)) add('unclosed', o.ln, `Niezamknięty element <${o.n}> (zamknięto najpierw </${name}>).`, `Unclosed element <${o.n}> (</${name}> came first).`); }
      stack.length = idx;
    }
  }
  for (const o of stack) if (!OPT_END.has(o.n)) add('unclosed', o.ln, `Niezamknięty element <${o.n}>.`, `Unclosed element <${o.n}>.`);
  if (!hasTitle) add('title', 1, 'Brak elementu <title> w <head>.', 'Missing <title> in <head>.');
  if (!hasCharset) add('charset', 1, 'Brak kodowania znaków (<meta charset="utf-8">).', 'Missing character encoding (<meta charset="utf-8">).');
  if (!sawHtml || htmlLang === null || htmlLang === '') add('lang', 1, 'Element <html> powinien mieć atrybut lang (np. lang="pl").', 'The <html> element should have a lang attribute.');
  for (const [f, ln] of KWEB.__labels || []) if (!ids[f]) add('for', ln, `Atrybut for="${f}" wskazuje nieistniejący id.`, `for="${f}" points to a missing id.`);
  KWEB.__labels = [];
  return errs;
};
KWEB.validKey = (src) => KWEB.validate(src, 'pl').map(e => e.code).sort().join(',') || 'ok';

/* ---------- podgląd na żywo (aplikacja): ramka z konsolą, linkami i formularzami ---------- */
KWEB.live = function (frame, files, o = {}) {
  const c = KWEB.compose(files, Object.assign({}, o, { check: false }));
  frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
  frame.srcdoc = c.html;
  return c.id;
};
})(typeof window !== 'undefined' ? window : globalThis);
