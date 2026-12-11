/* ===== KapiPasta – kursy stron WWW: lekcje, zadania, podgląd strony, plac zabaw =====
   Nadpisuje ogólne widoki z js/app.js. Strony działają w ramce <iframe sandbox> (js/web/kweb.js),
   sprawdzanie zadań porównuje wyniki sond z wzorcem (te same funkcje co w tools/verify.html). */
const COURSE_LANG = () => CINFO[S.course].lang || 'html';
const DEF_MAIN = () => CINFO[S.course].main || 'index.html';
const PL = () => S.lang === 'pl';
const unescH = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const cssId = k => String(k).replace(/[^\w-]/g, '_');

/* ---------- podświetlanie składni: HTML (z CSS i JS w środku), CSS, JavaScript ---------- */
const JS_KW = new Set('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new of return static super switch this throw try typeof var void while with yield async await'.split(' '));
const JS_LIT = new Set('true false null undefined NaN Infinity'.split(' '));
function hlJs(code) {
  return String(code).replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(\s*\()?|([\s\S])/g, (m, cm, st, num, id, call, ch) => {
    if (cm) return `<span class="c">${esc(cm)}</span>`;
    if (st) return `<span class="s">${esc(st)}</span>`;
    if (num) return `<span class="n">${num}</span>`;
    if (id) { if (JS_KW.has(id)) return `<span class="k">${id}</span>${call ? esc(call) : ''}`; if (JS_LIT.has(id)) return `<span class="n">${id}</span>${call ? esc(call) : ''}`; if (call) return `<span class="f">${id}</span>${esc(call)}`; if (/^(document|window|console|Math|JSON|localStorage|Array|Object|String|Number|Date)$/.test(id)) return `<span class="d">${id}</span>`; return id; }
    return esc(ch);
  });
};
function hlCss(code) {
  return String(code).replace(/(\/\*[\s\S]*?\*\/)|(@[\w-]+)|([^{}\n;]+)(?=\s*\{)|([\w-]+)(\s*:)([^;\n{}]*)|([\s\S])/g, (m, cm, at, sel, prop, colon, val, ch) => {
    if (cm) return `<span class="c">${esc(cm)}</span>`;
    if (at) return `<span class="k">${esc(at)}</span>`;
    if (sel) return `<span class="f">${esc(sel)}</span>`;
    if (prop) return `<span class="d">${esc(prop)}</span>${esc(colon)}<span class="s">${esc(val).replace(/(#[0-9a-fA-F]{3,8}\b)/g, '<span class="n">$1</span>')}</span>`;
    return esc(ch);
  });
};
function hlHtml(code) {
  let out = ''; const s = String(code); const re = /(<!--[\s\S]*?-->)|(<!DOCTYPE[^>]*>)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<\/?)([\w-]+)([^>]*?)(\/?>)/gi; let last = 0, m;
  const tag = (lt, name, attrs, gt) => `${esc(lt)}<span class="k">${esc(name)}</span>${String(attrs).replace(/([^\s=]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+)?|([^\s=]+)/g, (x, an, eq, av, lone) => (lone ? `<span class="f">${esc(lone)}</span>` : `<span class="f">${esc(an)}</span>${esc(eq)}${av ? `<span class="s">${esc(av)}</span>` : ''}`)).replace(/^(\s*)/, '$1')}${esc(gt)}`;
  const openTag = t => { const mm = /^<([\w-]+)([\s\S]*?)(\/?>)$/.exec(t); return mm ? tag('<', mm[1], mm[2], mm[3]) : esc(t); };
  while ((m = re.exec(s))) {
    out += esc(s.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="d">${esc(m[2])}</span>`;
    else if (m[3]) out += openTag(m[3]) + hlCss(m[4]) + tag('</', 'style', '', '>');
    else if (m[6]) out += openTag(m[6]) + hlJs(m[7]) + tag('</', 'script', '', '>');
    else out += tag(m[9], m[10], m[11], m[12]);
  }
  return out + esc(s.slice(last));
}
const langOfFile = n => { const e = (String(n).match(/\.(\w+)$/) || [])[1] || ''; return { html: 'html', htm: 'html', css: 'css', js: 'js', json: 'json', txt: 'text', csv: 'text', md: 'text', svg: 'html' }[e.toLowerCase()] || 'text'; };
langOf = function (name) { return langOfFile(name); };
hl = function (code, lang) { if (lang === 'html') return hlHtml(code); if (lang === 'css') return hlCss(code); if (lang === 'js' || lang === 'json') return hlJs(code); return esc(code); };
fileIco = function (name) {
  const n = String(name);
  if (/\.html?$/i.test(n)) return '<span class="fi html">&lt;/&gt;</span>'; if (/\.css$/i.test(n)) return '<span class="fi css">#</span>'; if (/\.js$/i.test(n)) return '<span class="fi js">JS</span>';
  if (/\.json$/i.test(n)) return '<span class="fi js">{}</span>'; if (/\.(png|jpe?g|gif|svg|webp)$/i.test(n)) return '<span class="fi txt">🖼</span>'; return '<span class="fi txt">≡</span>';
};
keysBar = function (lang) {
  const k = lang === 'css' ? ['⇥', '{', '}', ':', ';', '#', '.', '(', ')', '%', 'px', 'rem', '!important'] : lang === 'js' ? ['⇥', '{', '}', '(', ')', ';', '[', ']', '=', '"', "'", '`', '.', '=>', '===', 'console.log('] : ['⇥', '<', '>', '/', '=', '"', '<!-- -->', '&nbsp;', '&lt;', '&gt;', 'class=""', 'id=""'];
  return `<div class="keys">${k.map(x => `<button data-key="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
};
const fileSort = names => names.slice().sort((a, b) => { const r = f => /\.html?$/i.test(f) ? 0 : /\.css$/i.test(f) ? 1 : /\.js$/i.test(f) ? 2 : 3; return r(a) - r(b) || a.localeCompare(b); });

/* ---------- podgląd strony na żywo ---------- */
const PV = {};          // key -> { files, o, kw, log[], events[], w }
const KW2PV = {};       // id ramki -> key
const WIDTHS = [['📱', 375], ['📲', 768], ['💻', 1200]];
function pvBox(key, files, o = {}) {
  const P = PV[key] = Object.assign(PV[key] || {}, { files, o, log: [], events: [] });
  if (!P.w) P.w = o.width || 0;
  const valid = o.valid !== false && files[o.main || 'index.html'] !== undefined && COURSE_LANG() === 'html' || o.valid === true;
  const errs = valid ? KWEB.validate(files[o.main || 'index.html'] || '', S.lang) : [];
  P.validN = errs.length;
  const wbtns = `<span class="pv-ws">${WIDTHS.map(([ic, w]) => `<button class="btn sm ${P.w === w ? 'on' : 'ghost'}" data-act="pvw" data-a="${esc(key)}|${w}" title="${w}px">${ic}</button>`).join('')}<button class="btn sm ${!P.w ? 'on' : 'ghost'}" data-act="pvw" data-a="${esc(key)}|0" title="100%">↔</button></span>`;
  return `<div class="pv" id="pvb-${cssId(key)}"><div class="pv-bar"><span class="pv-dots"><i></i><i></i><i></i></span><span class="pv-url">🌐 127.0.0.1:5500/${esc(o.main || 'index.html')}</span><span class="sp"></span>${wbtns}<button class="btn sm ghost" data-act="pvreload" data-a="${esc(key)}" title="${tr('pvReload')}">↻</button></div>
<div class="pv-stage" style="${P.w ? `max-width:${P.w}px` : ''}"><iframe class="pv-frame" id="pvf-${cssId(key)}" title="${esc(tr('pvTitle'))}" style="height:${o.height || 320}px"></iframe></div>
<div class="pv-ev" id="pve-${cssId(key)}"></div>
<details class="pv-con" data-con="1" ${o.conOpen ? 'open' : ''}><summary>🧰 ${tr('pvConsole')} <span class="muted" id="pvn-${cssId(key)}"></span></summary><pre id="pvc-${cssId(key)}"></pre></details>
${valid ? `<details class="pv-val" ${errs.length ? 'open' : ''}><summary>${errs.length ? '⚠️' : '✅'} ${tr('pvValid')}: ${errs.length ? errs.length : 'OK'}</summary>${errs.length ? `<ol class="verrs">${errs.map(e => `<li><b>${PL() ? 'linia' : 'line'} ${e.line}:</b> ${esc(e.msg)}</li>`).join('')}</ol>` : `<div class="muted">${tr('pvValidOk')}</div>`}</details>` : ''}</div>`;
}
function mountPreviews() {
  for (const key of Object.keys(PV)) {
    const fr = document.getElementById('pvf-' + cssId(key)); if (!fr) { delete PV[key]; continue; }
    if (fr.dataset.on) continue; fr.dataset.on = '1';
    const P = PV[key]; P.log = []; P.events = [];
    if (P.kw) delete KW2PV[P.kw];
    P.kw = KWEB.live(fr, P.files, Object.assign({}, P.o, { storage: P.o.storage }));
    KW2PV[P.kw] = key; paintPv(key);
  }
}
function paintPv(key) {
  const P = PV[key]; if (!P) return;
  const c = document.getElementById('pvc-' + cssId(key)); if (c) { c.innerHTML = P.log.map(e => `<div class="cl ${e.k}">${e.k === 'error' ? '⛔ ' : e.k === 'warn' ? '⚠️ ' : ''}${esc(e.s)}</div>`).join('') || `<span class="muted">—</span>`; c.scrollTop = c.scrollHeight; }
  const n = document.getElementById('pvn-' + cssId(key)); if (n) { const er = P.log.filter(e => e.k === 'error').length; n.innerHTML = P.log.length ? `(${P.log.length}${er ? `, <span style="color:var(--bad)">${er} ⛔</span>` : ''})` : ''; }
  const ev = document.getElementById('pve-' + cssId(key)); if (ev) ev.innerHTML = P.events.slice(-3).map(x => `<div class="pv-evi">${x}</div>`).join('');
}
window.addEventListener('message', e => {
  const m = e.data; if (!m || !m.kw || !KW2PV[m.kw]) return; const key = KW2PV[m.kw]; const P = PV[key]; if (!P) return;
  if (m.type === 'log') { P.log.push(m.e); if (P.log.length > 300) P.log.shift(); }
  else if (m.type === 'clear') P.log = [];
  else if (m.type === 'submit') { const r = m.rec; P.events.push(`📨 ${tr('pvSubmit')}: <code>${esc(r.method)} ${esc(r.action || (PL() ? '(ta strona)' : '(this page)'))}</code>${r.data.length ? '<table class="pv-fd">' + r.data.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('') + '</table>' : ` <span class="muted">${PL() ? '(brak pól z atrybutem name)' : '(no fields with a name)'}</span>`}`); }
  else if (m.type === 'nav') {
    const cur = (P.o && P.o.main) || 'index.html'; const rp = KWEB.resolvePath(m.href, cur.includes('/') ? cur.slice(0, cur.lastIndexOf('/') + 1) : '');
    const f = rp === null ? null : Object.keys(P.files).find(x => x.toLowerCase() === rp.toLowerCase());
    if (f && /\.html?$/i.test(f)) { P.o = Object.assign({}, P.o, { main: f }); const fr = document.getElementById('pvf-' + cssId(key)); if (fr) { delete fr.dataset.on; const box = document.getElementById('pvb-' + cssId(key)); if (box) { box.outerHTML = pvBox(key, P.files, P.o); mountPreviews(); } } return; }
    P.events.push(`🔗 ${tr('pvNav')}: <code>${esc(m.href)}</code>${/^https?:/.test(m.href) ? (PL() ? ' – w podglądzie strony zewnętrzne się nie otwierają' : ' – external pages do not open in the preview') : (PL() ? ' – tego pliku nie ma w projekcie' : ' – this file is not in the project')}`);
  }
  paintPv(key);
});
document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.con && d.open) { S.conViews = (S.conViews || 0) + 1; checkBadges(); saveSoon(); } }, true);
const _afterRender0 = afterRender;
afterRender = function () { _afterRender0(); mountPreviews(); };

/* ---------- bloki kodu z kartami plików ---------- */
const isData = v => /^data:/.test(String(v || ''));
function dataBlock(name, v, o = {}) { const img = /^data:image/.test(v); return `<div class="code"><div class="code-head">${fileIco(name)} <span>${esc(name)}</span><span class="sp"></span>${o.right || ''}</div><div class="data-file">${img ? `<img src="${esc(v)}" alt="${esc(name)}">` : `<span class="muted">${PL() ? 'plik binarny' : 'binary file'}</span>`}</div></div>`; }
function filesView(key, files, o = {}) {
  const names = fileSort(Object.keys(files)); if (!names.length) return '';
  const cur = V.ftab[key] && files[V.ftab[key]] !== undefined ? V.ftab[key] : (o.cur && files[o.cur] !== undefined ? o.cur : names[0]);
  const blk = isData(files[cur]) ? dataBlock(cur, files[cur], o) : codeBlock(String(files[cur]).replace(/\s+$/, ''), Object.assign({ title: cur, lang: langOfFile(cur) }, o));
  return names.length > 1 ? `<div class="code-files"><div class="ftabs">${names.map(f => `<button class="ftab ${f === cur ? 'on' : ''}" data-act="ftab" data-a="${esc(key)}|${esc(f)}">${fileIco(f)} ${esc(f)}</button>`).join('')}</div>${blk}</div>` : blk;
}

/* ---------- lekcja: teoria (fragmenty z podglądem) i przykłady ---------- */
V.snipOpen = V.snipOpen || {};
function snips(html, key) {
  let n = 0;
  return String(html || '').replace(/<pre class="snip" data-lang="(\w+)"(?: data-files="([^"]*)")?(?: data-title="([^"]*)")?(?: data-run="1")?>([\s\S]*?)<\/pre>/g, (m, lg, fj, title, code) => {
    const k = key + ':' + (n++); const c = unescH(code); const run = /data-run="1"/.test(m);
    let files = null; if (fj) { try { files = JSON.parse(unescH(fj)); } catch (e) { } }
    V.snipSrc = V.snipSrc || {}; if (run) V.snipSrc[k] = files || { [lg === 'css' ? 'style.css' : lg === 'js' ? 'script.js' : 'index.html']: c };
    const right = run ? `<button class="btn sm" data-act="snippv" data-a="${esc(k)}" style="color:var(--ok)">${V.snipOpen[k] ? '▾' : '▶'} ${tr('run')}</button><button class="btn sm ghost" data-act="trysnip" data-a="${esc(k)}" title="${esc(tr('tryIt'))}">✏️</button>` : '';
    return codeBlock(c, { title: title ? unescH(title) : (lg === 'css' ? 'style.css' : lg === 'js' ? 'script.js' : lg === 'html' ? 'index.html' : lg), lang: lg, right }) + (run && V.snipOpen[k] ? pvBox('sn' + k, V.snipSrc[k], { height: 180, valid: false }) : '');
  });
}
lessonView = function () {
  const C = course(), ch = C[V.ci], L = ch && ch.lessons[V.li]; if (!L) { V.view = 'welcome'; return welcomeView(); }
  const ts = stageTasks(L), lp = lessonProg(L);
  const head = `<div class="crumb">// ${esc(chName(ch))} › ${esc(fname(V.ci, V.li, L))}</div><h1>${chIcon(ch)} ${W().les} ${V.ci + 1}.${V.li + 1}: ${esc(L.title)}</h1>
<div class="lesson-nav"><button class="${V.phase === 'theory' ? 'on' : ''}" data-act="phase" data-a="theory">📖 ${tr('theory')}</button><button class="${V.phase !== 'theory' ? 'on' : ''}" data-act="phase" data-a="tasks">🧩 ${tr('tasks')} (${lp.d}/${lp.n})</button></div>`;
  if (V.phase === 'theory') {
    let h = `<div class="readme">${snips(L.theory, 'th' + L.id)}</div>`;
    if (L.more) h += S.stage >= 2 ? `<div class="readme more"><b>${tr('more')}</b>${snips(L.more, 'mo' + L.id)}</div>` : `<details class="readme more"><summary>${tr('more')}</summary>${snips(L.more, 'mo' + L.id)}</details>`;
    (L.ex || []).forEach((ex, i) => {
      h += `<h3>🧪 ${tr('exTitle')} ${i + 1}${ex.title ? ': ' + esc(ex.title) : ''}</h3>`;
      if (ex.cap) h += `<div class="excap">${capy({ size: 54 })}<div class="bubble">${ex.cap}</div></div>`;
      h += filesView('ex' + i, ex.files, { right: `<button class="btn sm ghost" data-act="tryex" data-a="${i}" title="${esc(tr('tryIt'))}">✏️</button><button class="btn sm" data-act="runex" data-a="${i}" style="color:var(--ok)">${V.exrun['ex' + i] ? '▾' : '▶'} ${tr('runPage')}</button>` });
      if (V.exrun['ex' + i]) h += pvBox('ex' + L.id + i, ex.files, { main: ex.main, height: ex.height || 260, prompts: ex.prompts, storage: ex.storage, valid: false });
    });
    h += `<div class="row-btns"><button class="btn pri" data-act="phase" data-a="tasks">${tr('toTasks', { n: ts.length })}</button></div>`;
    return `<div class="doc">${head}${h}</div>`;
  }
  if (V.phase === 'done') return `<div class="doc">${head}${doneView(L)}</div>`;
  if (!ts.length) return `<div class="doc">${head}<p class="muted">—</p></div>`;
  if (V.ti >= ts.length || V.ti < 0) V.ti = 0;
  const t = ts[V.ti];
  const dots = ts.map((x, i) => { const d = S.done[x.id]; return `<i class="${d && d.ok ? 'ok' : d && d.tries ? 'fail' : ''} ${i === V.ti ? 'cur' : ''}" data-act="gotask" data-a="${i}" title="${i + 1}"></i>`; }).join('');
  return `<div class="doc">${head}<div class="tprog">${dots}</div>${taskView(t, ts)}</div>`;
};

/* ---------- zadania ---------- */
const TICO2 = t => ({ quiz: t.kind === 'out' ? '🔮' : '❓', fill: '✍️', bug: '🐞', code: '🛠️' }[t.t]);
typeChip = function (t) { const lg = t.lang || COURSE_LANG(); const k = t.t === 'quiz' ? (t.kind === 'out' ? (lg === 'html' ? 't_out' : 't_out' + lg) : 't_quiz') : t.t === 'code' ? 't_code' + lg : 't_' + t.t; return `<span class="chip acc">${TICO2(t)} ${tr(k)}</span>`; };
function stepText(s) {
  const [k] = Object.keys(s); const v = s[k]; const x = Array.isArray(v) ? v[0] : v; const val = Array.isArray(v) ? v[1] : v;
  const key = { click: 'stepClick', dblclick: 'stepClick', type: 'stepType', wait: 'stepWait', select: 'stepSelect', check: 'stepCheck', submit: 'stepSubmit', key: 'stepKey', hover: 'stepHover' }[k];
  return key ? tr(key, { x: `<code>${esc(x)}</code>`, v: esc(val) }) : esc(k);
}
function ckInfo(ck) {
  if (!ck) return '';
  const L = [];
  if (ck.steps && ck.steps.length) L.push('🧪 ' + tr('testSteps', { s: ck.steps.map(stepText).join(' → ') }));
  if (ck.confirm === false) L.push('💬 ' + tr('confirmNo'));
  if (ck.prompts && ck.prompts.length) L.push('💬 ' + tr('prompts', { p: ck.prompts.map(p => `<code>${esc(p)}</code>`).join(', ') }));
  if (ck.widths && ck.widths.length > 1) L.push('📐 ' + tr('widths', { w: ck.widths.map(w => w + ' px').join(', ') }));
  if (ck.storage && Object.keys(ck.storage).length) L.push('💾 localStorage: <code>' + esc(JSON.stringify(ck.storage)) + '</code>');
  return L.length ? `<div class="php-ctx">${L.map(x => `<div>${x}</div>`).join('')}</div>` : '';
}
// pliki zadania „napisz”: szkic ucznia (obiekt plików) albo pliki startowe
curSrc = function (t) { const d = S.drafts[t.id]; const base = Object.assign({}, t.files || {}); if (d && typeof d === 'object') return Object.assign(base, d); if (typeof d === 'string' && t.edit && t.edit.length === 1) base[t.edit[0]] = d; return base; };
const editable = t => t.edit && t.edit.length ? t.edit : Object.keys(t.files || {});
taskView = function (t, ts) {
  const A = V.ans[t.id] || (V.ans[t.id] = {});
  const done = S.done[t.id] && S.done[t.id].ok;
  let h = `<div class="task"><div class="qh">${typeChip(t)}<span class="chip">${tr('q', { i: V.ti + 1, n: ts.length })}</span><span class="chip">${'●'.repeat(t.l)}${'○'.repeat(3 - t.l)}</span>${done ? `<span class="chip" style="color:var(--ok)">✔</span>${taskSec(t.id) ? `<span class="chip" title="${esc(tr('timeSpent'))}">⏱ ${fmtDur(taskSec(t.id))}</span>` : ''}` : `<span class="chip ttimer" id="ttimer" data-id="${t.id}" title="${esc(tr('timeLive'))}">⏱ ${fmtDur(liveSec(t.id))}</span>`}</div>`;
  h += `<div class="qtext">${snips(t.q, 'q' + t.id)}</div>`;
  if (t.svg) h += `<div class="er-box">${t.svg}</div>`;
  const lock = A.right;
  if (t.t === 'quiz') {
    if (t.files) h += filesView(t.id, t.files, { cur: t.main });
    if (t.kind === 'out') h += ckInfo(t.ck);
    const rnd = seeded(t.id), order = t.opts.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const multi = t.kind === 'out' || t.opts.some(o => String(o).includes('\n') || /^[<.#a-z-]+[{\s]/i.test(String(o)));
    h += `<div class="opts ${multi ? 'mono' : ''}">${order.map((oi, k) => { const cls = (A.right || done) && isRightOpt(t, oi) ? 'right' : (A.wrong || []).includes(oi) ? 'wrong' : '';
      return `<button class="opt ${cls}" data-act="quiz" data-a="${oi}" ${lock ? 'disabled' : ''}><span class="lt">${'ABCDEF'[k]}</span><span class="ot">${multi ? `<pre class="optpre">${esc(t.opts[oi])}</pre>` : esc(t.opts[oi])}</span></button>`; }).join('')}</div>`;
    if (t.files && (A.right || done)) h += `<div class="row-btns"><button class="btn" style="color:var(--ok)" data-act="runout">${A.pv ? '▾' : '▶'} ${tr('runPage')}</button></div>${A.pv ? pvBox('t' + t.id, t.files, { main: t.main, prompts: (t.ck || {}).prompts, storage: (t.ck || {}).storage }) : ''}`;
  } else if (t.t === 'fill') {
    const others = Object.assign({}, t.files); delete others[t.bfile];
    const parts = String(t.code).split('___'); let html = '';
    parts.forEach((part, i) => { html += hl(part, langOfFile(t.bfile)); if (i < parts.length - 1) { const v = A.vals ? A.vals[i] : ''; html += `<input class="blank ${A.res ? (A.res[i] ? 'okb' : 'badb') : ''}" data-blank="${i}" style="width:${Math.max(4, (v || '').length + 2)}ch" value="${esc(v || '')}" autocapitalize="off" autocomplete="off" spellcheck="false" ${A.right ? 'disabled' : ''}>`; } });
    const lines = html.split('\n');
    if (Object.keys(others).length) h += `<details class="others"><summary>📁 ${tr('otherFiles')}: ${Object.keys(others).map(esc).join(', ')}</summary>${filesView(t.id + 'o', others)}</details>`;
    h += `<div class="code"><div class="code-head">${fileIco(t.bfile)} <span>${esc(t.bfile)}</span></div><div class="code-body"><div class="gutter">${lines.map((_, i) => `<div>${i + 1}</div>`).join('')}</div><div class="lines">${lines.map(l => `<div class="ln">${l || ' '}</div>`).join('')}</div></div></div>`;
    h += ckInfo(t.ck);
    if (!A.right) h += `<div class="row-btns"><button class="btn pri" data-act="checkfill">${tr('check')}</button>${(S.done[t.id] && S.done[t.id].tries >= 2) ? `<button class="btn ghost" data-act="revealfill">${tr('showAns')}</button>` : ''}</div>`;
    else h += `<div class="row-btns"><button class="btn" style="color:var(--ok)" data-act="runfill">${A.pv ? '▾' : '▶'} ${tr('runPage')}</button></div>${A.pv ? pvBox('t' + t.id, fillFiles(t, (sec(t).sol || [])), { main: t.main, prompts: (t.ck || {}).prompts, storage: (t.ck || {}).storage }) : ''}`;
  } else if (t.t === 'bug') {
    const others = Object.assign({}, t.files); delete others[t.bfile];
    h += `<div class="muted" style="font-size:13px;margin-top:4px">${tr('clickLine', { f: esc(t.bfile) })}</div>`;
    if (Object.keys(others).length) h += `<details class="others"><summary>📁 ${tr('otherFiles')}: ${Object.keys(others).map(esc).join(', ')}</summary>${filesView(t.id + 'o', others)}</details>`;
    h += codeBlock(t.files[t.bfile], { title: t.bfile, lang: langOfFile(t.bfile), cls: 'bug' }).replace(/<div class="ln" data-ln="(\d+)">/g, (m, n) => { const ln = +n + 1; const right = (A.right || done) && Seal.h(t.id, ln) === t.lh; return `<div class="ln ${right ? 'right' : (A.wrong || []).includes(ln) ? 'wrong' : ''}" data-ln="${n}" data-act="${A.right ? '' : 'bugline'}" data-a="${ln}">`; });
    if (t.ck) h += ckInfo(t.ck) + `<div class="row-btns"><button class="btn" style="color:var(--ok)" data-act="runbug">${A.pv ? '▾' : '▶'} ${tr('runBuggy')}</button></div>${A.pv ? pvBox('t' + t.id, t.files, { main: t.main, prompts: t.ck.prompts, storage: t.ck.storage }) : ''}`;
  } else if (t.t === 'code') {
    const files = curSrc(t); const eds = editable(t); const names = fileSort(Object.keys(files));
    const cur = V.ftab[t.id] && files[V.ftab[t.id]] !== undefined ? V.ftab[t.id] : (eds[0] || names[0]);
    const canEdit = eds.includes(cur);
    h += ckInfo(t.ck);
    h += `<div class="code-files">${names.length > 1 ? `<div class="ftabs">${names.map(f => `<button class="ftab ${f === cur ? 'on' : ''}" data-act="ftab" data-a="${esc(t.id)}|${esc(f)}">${fileIco(f)} ${esc(f)}${eds.includes(f) ? ' ✏️' : ' 🔒'}</button>`).join('')}</div>` : ''}`;
    if (canEdit) h += `<div class="code"><div class="code-head">${fileIco(cur)} <span>${esc(cur)}</span><span class="chip acc">✏️ ${tr('yourFile')}</span><span class="sp"></span><button class="btn sm ghost" data-act="resetcode">${tr('reset')}</button></div>${editorHtml('ed', files[cur], 10, langOfFile(cur))}</div>`;
    else h += isData(files[cur]) ? dataBlock(cur, files[cur]) : codeBlock(String(files[cur]).replace(/\s+$/, ''), { title: cur + (PL() ? ' (tylko do odczytu)' : ' (read-only)'), lang: langOfFile(cur) });
    h += `</div>`;
    h += `<div class="row-btns"><button class="btn" data-act="runcode" style="color:var(--ok)" ${A.busy ? 'disabled' : ''}>▶ ${tr('runPage')}</button><button class="btn pri" data-act="checkcode" ${A.busy ? 'disabled' : ''}>${A.busy ? '⏳ ' + tr('checking') : tr('check')}</button>${t.hint ? `<button class="btn ghost" data-act="hint">${tr('hint')}</button>` : ''}${((S.done[t.id] && S.done[t.id].tries >= 2) || done) ? `<button class="btn ghost" data-act="showsol">${tr('showSol')}</button>` : ''}</div>`;
    if (A.hint) h += `<div class="pybox l">💡 ${t.hint}</div>`;
    if (A.chk) h += `<div class="tests">${A.chk.msgs.map(m => `<div class="trow ${A.chk.ok ? 'okt' : 'badt'}">${A.chk.ok ? '✅' : '❌'} ${m}</div>`).join('')}</div>`;
    if (A.pv) h += pvBox('t' + t.id, files, { main: t.main, prompts: (t.ck || {}).prompts, storage: (t.ck || {}).storage, width: (t.ck && t.ck.widths && t.ck.widths[0] < 700) ? t.ck.widths[0] : 0 });
    if (A.sol) { const sol = sec(t).sol || {}; h += `<h3>${tr('solution')}</h3>` + filesView(t.id + 's', sol); }
  }
  if (A.right || (done && A.showDone)) h += feedback(t, A);
  else if (A.badMsg) h += `<div class="fb badf"><div class="big">🙈 ${A.badMsg}</div>${tr('retry')}</div>`;
  if (done && !A.right) h += `<div class="row-btns"><button class="btn pri" data-act="nexttask">${V.ti === ts.length - 1 ? tr('finish') : tr('next')}</button></div>`;
  return h + '</div>';
};
function fillFiles(t, vals) { let i = 0; const f = Object.assign({}, t.files); f[t.bfile] = String(t.code).replace(/___/g, () => vals[i++] || ''); return f; }

/* ---------- sprawdzanie ---------- */
async function keyFor(t, files) {
  const ck = t.ck || {};
  const r = await KWEB.check(files, ck);
  if (!r.ok) return { err: r.timeout ? tr('pvTimeout') : 'error', key: null };
  let key = r.key;
  if (ck.valid) key += '\nvalid ⇒ ' + KWEB.validKey(files[t.main || DEF_MAIN()] || '');
  return { key, res: r.res };
}
window.dbVerify = async function (t, src) {
  if (!t.ck || !t.kh) return false;
  let files = src; if (typeof src === 'string') { try { files = JSON.parse(src); } catch (e) { files = { [editable(t)[0] || DEF_MAIN()]: src }; } }
  const k = await keyFor(t, Object.assign({}, t.files || {}, files)); return !k.err && Seal.h(t.id, k.key) === t.kh;
};
codeRun = async function () {
  const t = curTask(); if (!t || t.t !== 'code') return; const A = V.ans[t.id];
  syncEditor(); A.pv = true; S.codeRuns = (S.codeRuns || 0) + 1; saveSoon();
  const key = 't' + t.id; if (PV[key]) { const fr = document.getElementById('pvf-' + cssId(key)); if (fr) delete fr.dataset.on; }
  renderMain();
};
codeCheck = async function () {
  const t = curTask(); if (!t) return; const A = V.ans[t.id];
  syncEditor(); const files = curSrc(t);
  const mine = editable(t).map(f => files[f] || '').join('\n');
  if (!mine.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').trim()) { bad(t, A, tr('notSql')); renderMain(); return; }
  A.busy = true; A.chk = null; renderMain();
  const msgs = []; let ok = false;
  try {
    for (const re of t.must || []) if (!new RegExp(re, 'i').test(mine)) msgs.push(tr('mustMiss', { w: `<code>${esc(re.replace(/\\s\*|\\s\+/g, ' ').replace(/\\b|\\/g, ''))}</code>` }));
    for (const re of t.mustNot || []) if (new RegExp(re, 'i').test(mine)) msgs.push(tr('mustNot', { w: `<code>${esc(re.replace(/\\s\*|\\s\+/g, ' ').replace(/\\b|\\/g, ''))}</code>` }));
    if ((t.ck || {}).valid) { const errs = KWEB.validate(files[t.main || DEF_MAIN()] || '', S.lang); if (errs.length) msgs.push(tr('validErr', { n: errs.length }) + ': ' + errs.slice(0, 3).map(e => esc(e.msg)).join(' · ')); }
    const k = await keyFor(t, files);
    if (k.err) msgs.unshift(esc(k.err));
    else if (Seal.h(t.id, k.key) !== t.kh && !msgs.length) msgs.push(tr('wrongResult'));
    ok = !msgs.length;
  } catch (e) { msgs.push(esc(String(e.message || e))); }
  A.busy = false; A.chk = { ok, msgs: ok ? [tr('allOk')] : msgs }; A.pv = true;
  if (ok) { A.badMsg = null; S.proofs = S.proofs || {}; S.proofs[t.id] = JSON.stringify(Object.fromEntries(editable(t).map(f => [f, files[f]]))); good(t, A); }
  else bad(t, A, msgs[0] && msgs[0].replace(/<[^>]+>/g, ''));
  const key = 't' + t.id; const fr = document.getElementById('pvf-' + cssId(key)); if (fr) delete fr.dataset.on;
  renderMain();
};
// luka: zgodna z jedną z odpowiedzi albo strona zachowuje się jak wzorcowa
fillCheck = async function () {
  const t = curTask(); if (!t) return; const A = V.ans[t.id];
  const vals = [...document.querySelectorAll('input.blank')].map(i => i.value); A.vals = vals;
  const res = vals.map((v, i) => t.ansh[i].includes(Seal.h(t.id + '#' + i, Seal.nrm(v))));
  let ok = res.every(Boolean);
  if (!ok && t.ck && t.kh && vals.every(v => v.trim())) { try { const k = await keyFor(t, fillFiles(t, vals)); if (!k.err && Seal.h(t.id, k.key) === t.kh) ok = true; } catch (e) { } }
  A.res = ok ? vals.map(() => true) : res;
  if (ok) good(t, A); else bad(t, A);
  renderMain();
};
syncEditor = function () {
  const ed = document.getElementById('ed'); if (!ed) return;
  if (V.view === 'sandbox') { SBX.files[SBX.cur] = ed.value; saveSoon(); return; }
  const t = curTask(); if (!t || t.t !== 'code') return;
  const files = curSrc(t); const eds = editable(t); const cur = V.ftab[t.id] && files[V.ftab[t.id]] !== undefined ? V.ftab[t.id] : (eds[0] || Object.keys(files)[0]);
  if (!eds.includes(cur)) return;
  const d = (S.drafts[t.id] && typeof S.drafts[t.id] === 'object') ? S.drafts[t.id] : {}; d[cur] = ed.value; S.drafts[t.id] = d; saveSoon();
};

/* ---------- plac zabaw: własna strona (HTML + CSS + JS) ---------- */
const SBX = { files: null, cur: 'index.html', w: 0 };
function sbDefaults() {
  const pl = PL();
  return {
    'index.html': `<!DOCTYPE html>\n<html lang="${pl ? 'pl' : 'en'}">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${pl ? 'Moja strona' : 'My page'}</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>${pl ? 'Witaj, świecie!' : 'Hello, world!'}</h1>\n  <p>${pl ? 'To jest moja pierwsza strona.' : 'This is my first page.'}</p>\n  <button id="przycisk">${pl ? 'Kliknij mnie' : 'Click me'}</button>\n  <script src="script.js"></script>\n</body>\n</html>\n`,
    'style.css': `body {\n  font-family: Arial, sans-serif;\n  margin: 20px;\n}\nh1 {\n  color: #2e7d32;\n}\n`,
    'script.js': `document.getElementById('przycisk').addEventListener('click', () => {\n  console.log('${pl ? 'Kliknięto!' : 'Clicked!'}');\n  document.querySelector('p').textContent = '${pl ? 'Kapi mówi: cześć!' : 'Kapi says: hi!'}';\n});\n`,
  };
}
sandboxView = function () {
  if (!SBX.files) { const saved = S.sbFiles && typeof S.sbFiles === 'object' ? S.sbFiles : null; SBX.files = saved ? Object.assign({}, saved) : sbDefaults(); }
  const names = fileSort(Object.keys(SBX.files)); if (!SBX.files[SBX.cur]) SBX.cur = names[0];
  return `<div class="doc"><h1>🏖️ ${tr('sandbox')}</h1><p class="muted">${tr('sbDescA')}</p>
<div class="code-files"><div class="ftabs">${names.map(f => `<button class="ftab ${f === SBX.cur ? 'on' : ''}" data-act="sbtab" data-a="${esc(f)}">${fileIco(f)} ${esc(f)}</button>`).join('')}<button class="ftab" data-act="sbadd" title="${esc(tr('addFile'))}">＋</button></div>
<div class="code"><div class="code-head">${fileIco(SBX.cur)} <span>${esc(SBX.cur)}</span><span class="sp"></span>${!/^(index\.html|style\.css|script\.js)$/.test(SBX.cur) ? `<button class="btn sm ghost" data-act="sbdel">🗑</button>` : ''}</div>${editorHtml('ed', SBX.files[SBX.cur], 12, langOfFile(SBX.cur))}</div></div>
<div class="row-btns"><button class="btn pri" data-act="sbrun">▶ ${tr('runPage')}</button><button class="btn ghost" data-act="sbnew">📄 ${tr('sbNew')}</button></div>
${SBX.run ? pvBox('sb', SBX.files, { height: 420, valid: true, conOpen: true }) : ''}</div>`;
};
sbRun = function () {
  syncEditor(); S.sbFiles = Object.assign({}, SBX.files); S.sbRuns = (S.sbRuns || 0) + 1;
  if (!KWEB.validate(SBX.files['index.html'] || '', S.lang).length && SBX.files['index.html']) S.validOk = (S.validOk || 0) + 1;
  checkBadges(); save(); SBX.run = true; const fr = document.getElementById('pvf-sb'); if (fr) delete fr.dataset.on; renderMain();
};
window.sbTests = () => sbRun();

/* ---------- zdarzenia (przed ogólną obsługą z app.js) ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, a = el.dataset.a;
  const own = ['runex', 'runcur', 'tryex', 'snippv', 'trysnip', 'runout', 'runfill', 'runbug', 'runcode', 'checkcode', 'checkfill', 'sbrun', 'sbnew', 'sbtab', 'sbadd', 'sbdel', 'resetcode', 'revealfill', 'pvw', 'pvreload', 'ftab'];
  if (!own.includes(act)) return;
  e.stopImmediatePropagation();
  const C = course(); const L = V.view === 'lesson' && C[V.ci] ? C[V.ci].lessons[V.li] : null;
  const t = V.view === 'lesson' && V.phase === 'tasks' ? curTask() : null; const A = t ? (V.ans[t.id] || (V.ans[t.id] = {})) : null;
  switch (act) {
    case 'ftab': { const [key, f] = a.split('|'); syncEditor(); V.ftab[key] = f; renderMain(); return; }
    case 'runcur':
      if (V.view === 'sandbox') return sbRun();
      if (t && t.t === 'code') return codeRun();
      if (V.view === 'lesson' && L && L.ex && L.ex[0]) { V.exrun.ex0 = true; renderMain(); return; }
      go('sandbox'); return;
    case 'runex': V.exrun['ex' + a] = !V.exrun['ex' + a]; S.codeRuns = (S.codeRuns || 0) + 1; saveSoon(); renderMain(); return;
    case 'snippv': V.snipOpen[a] = !V.snipOpen[a]; renderMain(); return;
    case 'tryex': case 'trysnip': { const files = act === 'tryex' ? (L && L.ex[+a] && L.ex[+a].files) : V.snipSrc && V.snipSrc[a]; if (!files) return; const f = Object.assign({}, files); if (!f['index.html']) { const d = sbDefaults(); if (f['style.css'] && !f['index.html']) f['index.html'] = d['index.html']; else if (f['script.js']) f['index.html'] = d['index.html'].replace(/\s*<h1>[\s\S]*<\/button>/, ''); else f['index.html'] = d['index.html']; } SBX.files = f; SBX.cur = fileSort(Object.keys(files))[0]; SBX.run = true; go('sandbox'); return; }
    case 'runout': case 'runfill': case 'runbug': if (!A) return; A.pv = !A.pv; renderMain(); return;
    case 'runcode': return codeRun();
    case 'checkcode': return codeCheck();
    case 'checkfill': return fillCheck();
    case 'sbrun': return sbRun();
    case 'sbnew': SBX.files = sbDefaults(); SBX.cur = 'index.html'; SBX.run = false; S.sbFiles = null; save(); renderMain(); return;
    case 'sbtab': syncEditor(); SBX.cur = a; renderMain(); return;
    case 'sbadd': { syncEditor(); const n = prompt(PL() ? 'Nazwa nowego pliku (np. kontakt.html, dane.json):' : 'New file name (e.g. contact.html, data.json):'); if (!n || !/^[\w.-]+\.\w+$/.test(n.trim())) return; const f = n.trim(); if (SBX.files[f] === undefined) SBX.files[f] = /\.html?$/i.test(f) ? `<!DOCTYPE html>\n<html lang="pl">\n<head>\n  <meta charset="utf-8">\n  <title>${f}</title>\n</head>\n<body>\n\n</body>\n</html>\n` : ''; SBX.cur = f; renderMain(); return; }
    case 'sbdel': delete SBX.files[SBX.cur]; SBX.cur = 'index.html'; renderMain(); return;
    case 'pvw': { const [key, w] = a.split('|'); if (PV[key]) { PV[key].w = +w; const box = document.getElementById('pvb-' + cssId(key)); if (box) { box.outerHTML = pvBox(key, PV[key].files, PV[key].o); mountPreviews(); } } return; }
    case 'pvreload': { const fr = document.getElementById('pvf-' + cssId(a)); if (fr) { delete fr.dataset.on; mountPreviews(); } return; }
    case 'resetcode': { if (!t) return; delete S.drafts[t.id]; if (A) { A.chk = null; A.pv = false; } save(); renderMain(); return; }
    case 'revealfill': { reveal(t); A.vals = (sec(t).sol || []).slice(); A.res = null; renderMain(); return; }
  }
}, true);
window.ENG = window.ENG || {}; COURSE_IDS.forEach(c => { ENG[c] = { label: 'Chrome · KapiWeb', state: 'ready', onState() { return () => { }; } }; });
