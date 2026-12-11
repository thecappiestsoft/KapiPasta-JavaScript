#!/usr/bin/env node
/* ===== KapiPasta – kursy stron WWW: budowanie kursu =====
   1) wczytuje js/config.js i treść: content/_common.js + content/NN_*.js (jeden kurs) albo content/<kurs>/NN_*.js (kilka kursów),
   2) tworzy wersje PL i EN (teksty T(), «pl|en», słownik DICT, fragmenty ⟦…⟧ i luki __{…}__),
   3) sprawdza wszystko w prawdziwej przeglądarce (tools/verify.py → Chrome bez okna → tools/verify.html, js/web/kweb.js):
      przykłady działają bez błędów, odpowiedzi „Co pokaże strona?” są liczone z uruchomienia, rozwiązania dają wzorcowy wynik,
      kod startowy i wersje z błędem – nie,
   4) zapisuje js/data/course.js (odpowiedzi jako skróty i zaplombowane teksty – js/seal.js).
   Opcje: --only=NN (działy), --course=ID, --fast (tylko PL), --check (bez zapisu), --force (zapis mimo problemów) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..');
const Seal = require('../js/seal.js');
global.window = global; require('../js/web/kweb.js'); const KWEB = global.KWEB;
const ARGS = process.argv.slice(2);
const opt = k => { const a = ARGS.find(x => x === '--' + k || x.startsWith('--' + k + '=')); return a ? (a.includes('=') ? a.split('=')[1] : true) : null; };
const ONLY = opt('only'), FAST = !!opt('fast'), CHECKONLY = !!opt('check'), ONLYC = opt('course');
const LGS = FAST ? ['pl'] : ['pl', 'en'];
const problems = []; const P = (w, m) => problems.push(`${w}: ${m}`);
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js', 'config.js'), 'utf8'));
const CFG = global.APPCFG; const CIDS = Object.keys(CFG.courses);

/* ---------- wczytanie treści ---------- */
const contentDir = path.join(ROOT, 'content');
const multi = CIDS.length > 1 || CIDS.some(c => fs.existsSync(path.join(contentDir, c)));
function load(cid) {
  const ctx = vm.createContext({ console, CID: cid });
  vm.runInContext(fs.readFileSync(path.join(contentDir, '_common.js'), 'utf8'), ctx, { filename: '_common.js' });
  const dir = multi ? path.join(contentDir, cid) : contentDir;
  if (!fs.existsSync(dir)) return ctx;
  for (const f of fs.readdirSync(dir).filter(f => /^_.*\.js$/.test(f) && f !== '_common.js').sort()) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  for (const f of fs.readdirSync(dir).filter(f => /^\d+.*\.js$/.test(f)).sort()) {
    vm.runInContext(`CUR=${JSON.stringify(f)};`, ctx);
    vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: cid + '/' + f });
    if (ONLY && !ONLY.split(',').some(n => f.startsWith(n.padStart(2, '0')))) ctx.COURSE[ctx.COURSE.length - 1].__skip = true;
  }
  return ctx;
}

/* ---------- tłumaczenie ---------- */
const pickT = (x, lg) => (x && typeof x === 'object' && !Array.isArray(x) && ('pl' in x) ? x[lg] : x);
const MISSING = new Set();
function mkTx(DICT, PH) {
  let DRE = null; PH = PH || {};
  return function tx(s, lg) {
    if (s == null) return s;
    s = String(s).replace(/«([^«»|]*)\|([^«»]*)»/g, (m, a, b) => (lg === 'en' ? b : a));
    // «tekst» bez | – tłumaczenie z PH (PH_ADD w treści); brak tłumaczenia zgłaszamy jako problem
    s = s.replace(/«([^«»|]*)»/g, (m, a) => { if (lg !== 'en') return a; if (PH[a] === undefined) { MISSING.add(a); return a; } return PH[a]; });
    if (lg === 'en' && Object.keys(DICT).length) {
      if (!DRE) DRE = new RegExp('(?<![\\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ-])(' + Object.keys(DICT).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ-])', 'g');
      s = s.replace(DRE, m => DICT[m]);
    }
    return s;
  };
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MARK_RE = /⟦([\s\S]*?)⟧/g;
const solOf = c => c.replace(MARK_RE, '$1').replace(/__\{([^}]*)\}__/g, (m, a) => a.split('|||')[0]);
const commentFor = f => (/\.css$/i.test(f) ? '/* TODO */' : /\.js$/i.test(f) ? '// TODO' : '<!-- TODO -->');
function startOf(c, f) { if (!/⟦/.test(c)) return c; return c.replace(MARK_RE, (m, inner) => { const indent = (/^\n?([ \t]*)/.exec(inner) || [])[1] || ''; return (/^\n/.test(inner) ? '\n' : '') + indent + commentFor(f); }); }
function shuffleSeeded(a, seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } const r = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const norm = s => String(s == null ? '' : s).replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').trim();

/* ---------- zadania do sprawdzenia w przeglądarce ---------- */
const JOBS = []; const AFTER = [];
const job = (files, o) => { JOBS.push({ files, o }); return JOBS.length - 1; };

(async () => {
  const OUT = {};
  let ntask = 0, nex = 0;
  for (const cid of CIDS) {
    if (ONLYC && ONLYC !== cid) continue;
    const ctx = load(cid); const COURSE = ctx.COURSE, SN = ctx.SN; const tx = mkTx(ctx.DICT, ctx.PH);
    const info = CFG.courses[cid]; const LANG = info.lang || 'html';
    const defFile = LANG === 'css' ? 'style.css' : LANG === 'js' ? 'script.js' : 'index.html';
    const defProbes = LANG === 'js' ? ['console', 'dom'] : ['dom'];
    // pliki: napis → jeden plik; w kursie JS / CSS dokładamy prostą stronę index.html, jeśli jej brak
    const filesOf = (x, o, lg) => {
      let f = typeof x === 'string' || (x && x.pl !== undefined) ? { [o.file || defFile]: pickT(x, lg) } : Object.assign({}, x);
      for (const k of Object.keys(f)) f[k] = tx(pickT(f[k], lg), lg).replace(/^\n+/, '').replace(/\s+$/, '') + '\n';
      if (!Object.keys(f).some(n => /\.html?$/i.test(n)) && (LANG === 'js' || LANG === 'css' || o.html)) {
        const body = tx(pickT(o.html || '', lg), lg);
        const css = Object.keys(f).filter(n => /\.css$/i.test(n)).map(n => `\n  <link rel="stylesheet" href="${n}">`).join('');
        const js = Object.keys(f).filter(n => /\.js$/i.test(n)).map(n => `\n  <script src="${n}"></script>`).join('');
        f['index.html'] = `<!DOCTYPE html>\n<html lang="${lg}">\n<head>\n  <meta charset="utf-8">\n  <title>Kapi</title>${css}\n</head>\n<body>\n${String(body).replace(/^\n+|\s+$/g, '').replace(/^(?=.)/gm, '  ')}${js}\n</body>\n</html>\n`;
      }
      return f;
    };
    const ckOf = (t, lg) => {
      const ck = { probes: (t.probes || defProbes).map(p => tx(p, lg)) };
      if (t.steps) ck.steps = JSON.parse(tx(JSON.stringify(t.steps), lg));
      for (const k of ['widths', 'settle', 'timeout', 'confirm']) if (t[k] !== undefined) ck[k] = t[k];
      if (t.prompts) ck.prompts = t.prompts.map(p => tx(pickT(p, lg), lg));
      if (t.storage) ck.storage = JSON.parse(tx(JSON.stringify(t.storage), lg));
      if (t.valid) ck.valid = true;
      if (t.main) ck.main = t.main;
      return ck;
    };
    const mainOf = f => (f['index.html'] !== undefined ? 'index.html' : Object.keys(f).find(n => /\.html?$/i.test(n)));
    const resolveHtml = (html, lg) => String(html || '').replace(/@@S(\d+)@@/g, (m, n) => {
      const s = SN[+n]; const code = tx(pickT(s.code, lg), lg).replace(/^\n+|\s+$/g, ''); const lang = s.lang || LANG;
      let files = null;
      if (s.run || s.files) {
        files = s.files ? filesOf(s.files, s, lg) : filesOf({ [lang === 'css' ? 'style.css' : lang === 'js' ? 'script.js' : 'index.html']: code }, s, lg);
        if (lg === LGS[0]) { const j = job(files, { probes: ['errors'] }); AFTER.push(() => { const r = RES[j]; if (!r.ok) P(`${cid}/snippet#${n}`, 'snippet does not run'); else if (r.out.errors && !s.err) P(`${cid}/snippet#${n}`, 'snippet error: ' + r.out.errors + ' ' + (r.log || []).join(' | ').slice(0, 200)); }); }
      }
      return `<pre class="snip" data-lang="${lang}"${files ? ` data-files="${esc(JSON.stringify(files))}"` : ''}${s.title ? ` data-title="${esc(tx(pickT(s.title, lg), lg))}"` : ''}${s.run || s.files ? ' data-run="1"' : ''}>${esc(code)}</pre>`;
    });
    const TT = (x, lg) => resolveHtml(tx(pickT(x, lg), lg), lg);
    OUT[cid] = {};
    for (const lg of LGS) {
      const out = OUT[cid][lg] = [];
      for (let ci = 0; ci < COURSE.length; ci++) {
        const ch = COURSE[ci];
        const CHo = { id: ch.id, icon: ch.icon, name: Object.fromEntries(Object.entries(ch.name).map(([k, v]) => [k, tx(pickT(v, lg), lg)])), topic: tx(pickT(ch.topic, lg), lg), ek: ch.ek || [], lessons: [] };
        out.push(CHo);
        if (ch.__skip) { CHo.__skip = true; continue; }
        for (const L of ch.lessons) {
          const LL = { id: L.id, title: tx(pickT(L.title, lg), lg), theory: TT(L.theory, lg), ex: [], tasks: [] };
          if (L.more) LL.more = TT(L.more, lg);
          CHo.lessons.push(LL);
          for (const [k, ex] of (L.ex || []).entries()) {
            const w = `${cid}/${ch.id}/${L.id}/ex${k}/${lg}`;
            const E = { title: tx(pickT(ex.title, lg), lg), files: filesOf(ex.files, ex, lg) };
            E.main = mainOf(E.files);
            for (const kk of ['height']) if (ex[kk]) E[kk] = ex[kk];
            if (ex.prompts) E.prompts = ex.prompts.map(p => tx(pickT(p, lg), lg)); if (ex.storage) E.storage = ex.storage;
            if (ex.cap) E.cap = TT(ex.cap, lg);
            LL.ex.push(E); if (lg === LGS[0]) nex++;
            const j = job(E.files, { probes: ['errors'], prompts: E.prompts });
            AFTER.push(() => { const r = RES[j]; if (!r.ok) P(w, 'example does not run' + (r.timeout ? ' (timeout)' : '')); else if (r.out.errors && !ex.err) P(w, 'example error: ' + r.out.errors + ' ' + (r.log || []).join(' | ').slice(0, 200)); });
          }
          for (const [k, t] of L.tasks.entries()) {
            const id = `${L.id}.${k + 1}`; const w = `${cid}/${ch.id}/${id}/${lg}`; const tid = cid + ':' + id;
            if (![1, 2, 3].includes(t.l)) P(w, 'bad level ' + t.l);
            const o = { id, t: t.t, l: t.l }; if (t.kind) o.kind = t.kind; if (t.lang) o.lang = t.lang;
            o.q = TT(t.q, lg);
            const sec = {};
            if (t.why) sec.why = TT(t.why, lg); else if (t.t !== 'code') P(w, 'missing why');
            if (t.hint) o.hint = TT(t.hint, lg);
            if (t.svg) o.svg = t.svg;
            if (lg === LGS[0]) ntask++;
            LL.tasks.push(o);
            const seal = () => { o.x = Seal.seal(tid + '/' + lg, sec); };
            try {
              switch (t.t) {
                case 'quiz': {
                  if (t.kind === 'out') {
                    const files = filesOf(t.files, t, lg); for (const f in files) files[f] = solOf(files[f]);
                    o.files = files; o.main = t.main || mainOf(files);
                    const ck = ckOf(t, lg); const read = t.read || (LANG === 'js' ? 'console' : 'text'); ck.probes = [read];
                    if (t.steps || t.prompts || t.storage || t.confirm !== undefined) o.ck = Object.assign({}, ck);
                    const j = job(files, ck);
                    AFTER.push(() => {
                      const r = RES[j]; if (!r.ok) { P(w, 'out: page does not run'); seal(); return; }
                      let shown = norm(String(r.out[read] == null ? '' : r.out[read]).replace(/^\[(prompt|confirm)\].*(\n|$)/gm, ''));
                      if (t.map) shown = norm(t.map(shown));
                      if (process.env.SHOWOUT) console.log('  [' + lg + '] ' + String(pickT(t.q, lg)).replace(/<[^>]+>/g, '').slice(0, 40) + ' => ' + JSON.stringify(shown));
                      if (!shown) P(w, 'out: empty value');
                      const wrong = (t.wrong || []).map(x => norm(tx(pickT(x, lg), lg)));
                      const opts = [shown].concat(wrong);
                      if (new Set(opts).size !== opts.length) P(w, 'out: a wrong option equals the right one / duplicates: ' + JSON.stringify(opts));
                      o.opts = shuffleSeeded(opts, id); o.ah = Seal.h(tid, shown); seal();
                    });
                    continue;
                  }
                  const opts = t.opts.map(x => tx(pickT(x, lg), lg));
                  if (new Set(opts).size !== opts.length) P(w, 'duplicate opts');
                  if (t.files) { o.files = filesOf(t.files, t, lg); o.main = mainOf(o.files); }
                  o.opts = shuffleSeeded(opts, id); o.ah = Seal.h(tid, opts[0]);
                  break;
                }
                case 'fill': {
                  const files = filesOf(t.files, t, lg);
                  const bfile = Object.keys(files).find(f => /__\{/.test(files[f]));
                  if (!bfile) { P(w, 'fill: no blanks'); break; }
                  const blanks = []; const shown = files[bfile].replace(/__\{([^}]*)\}__/g, (m, a) => { blanks.push(a.split('|||')); return '___'; }).replace(/\s+$/, '');
                  o.code = shown; o.bfile = bfile; o.n = blanks.length;
                  const others = Object.assign({}, files); for (const f in others) others[f] = solOf(others[f]); others[bfile] = shown;
                  o.files = others; o.main = mainOf(files);
                  o.ansh = blanks.map((alts, i) => alts.map(x => Seal.h(tid + '#' + i, Seal.nrm(x))));
                  sec.sol = blanks.map(a => a[0]);
                  if (!t.static) {
                    const sol = Object.assign({}, others, { [bfile]: solOf(files[bfile]) });
                    const ck = ckOf(t, lg); o.ck = ck;
                    const j = job(sol, ck);
                    AFTER.push(() => { const r = RES[j]; if (!r.ok) P(w, 'fill: solution does not run'); else { let key = r.key; if (ck.valid) key += '\nvalid ⇒ ' + KWEB.validKey(sol[o.main] || ''); o.kh = Seal.h(tid, key); } seal(); });
                    continue;
                  }
                  break;
                }
                case 'bug': {
                  const files = filesOf(t.files, t, lg); for (const f in files) files[f] = solOf(files[f]);
                  const bfile = t.file ? tx(t.file, lg) : (Object.keys(files).find(f => files[f].includes(tx(t.bug[0], lg))) || defFile);
                  const [good, bad] = t.bug.map(x => tx(x, lg));
                  const lines = (files[bfile] || '').replace(/\s+$/, '').split('\n'); const ln = lines.findIndex(l => l.includes(good));
                  if (ln < 0) { P(w, 'bug: fragment not found: ' + good); break; }
                  if (lines.filter(l => l.includes(good)).length !== 1) P(w, 'bug: fragment not unique: ' + good);
                  if (good === bad) P(w, 'bug: good == bad');
                  const buggy = lines.slice(); buggy[ln] = buggy[ln].replace(good, bad);
                  const bfiles = Object.assign({}, files, { [bfile]: buggy.join('\n') + '\n' });
                  o.files = bfiles; o.bfile = bfile; o.main = mainOf(files); o.lh = Seal.h(tid, ln + 1);
                  sec.fix = lines[ln].trim(); sec.line = ln + 1;
                  if (!t.static) {
                    const ck = ckOf(t, lg); o.ck = ck;
                    const ja = job(files, ck), jb = job(bfiles, ck);
                    AFTER.push(() => {
                      const a = RES[ja], b = RES[jb];
                      if (!a.ok) P(w, 'bug: correct version does not run');
                      let ka = a.key, kb = b.key; if (ck.valid) { ka += KWEB.validKey(files[o.main] || ''); kb += KWEB.validKey(bfiles[o.main] || ''); }
                      if (a.ok && b.ok && ka === kb) P(w, 'bug: buggy version gives the same result');
                      seal();
                    });
                    continue;
                  }
                  break;
                }
                case 'code': {
                  const raw = filesOf(t.files, t, lg);
                  const sol = {}, start = {}; const edit = [];
                  for (const f in raw) { sol[f] = solOf(raw[f]); start[f] = startOf(raw[f], f); if (/⟦/.test(raw[f])) edit.push(f); }
                  if (t.start) for (const [f, c] of Object.entries(typeof t.start === 'string' || t.start.pl !== undefined ? { [edit[0] || defFile]: t.start } : t.start)) start[f] = tx(pickT(c, lg), lg).replace(/^\n+/, '');
                  o.edit = t.edit || (edit.length ? edit : Object.keys(raw));
                  o.files = start; o.main = mainOf(sol);
                  const ck = ckOf(t, lg); o.ck = ck;
                  if (t.must) o.must = t.must.map(x => tx(x, lg)); if (t.mustNot) o.mustNot = t.mustNot.map(x => tx(x, lg));
                  const mine = o.edit.map(f => sol[f] || '').join('\n');
                  for (const re of o.must || []) if (!new RegExp(re, 'i').test(mine)) P(w, 'code: solution misses must ' + re);
                  for (const re of o.mustNot || []) if (new RegExp(re, 'i').test(mine)) P(w, 'code: solution has mustNot ' + re);
                  if (ck.valid) { const ve = KWEB.validate(sol[o.main] || '', 'pl'); if (ve.length) P(w, 'code: solution not valid: ' + ve.map(e => e.msg).join('; ')); }
                  sec.sol = Object.fromEntries(o.edit.map(f => [f, sol[f]]));
                  const ja = job(sol, ck), jb = job(start, ck);
                  AFTER.push(() => {
                    const a = RES[ja], b = RES[jb];
                    if (!a.ok) { P(w, 'code: solution does not run' + (a.timeout ? ' (timeout)' : '')); seal(); return; }
                    if (a.errs && a.errs.length && !t.allowErr) P(w, 'code: solution throws ' + a.errs.map(e => e.name + ': ' + e.msg).join('; '));
                    let ka = a.key, kb = b.key; if (ck.valid) { ka += '\nvalid ⇒ ' + KWEB.validKey(sol[o.main] || ''); kb += '\nvalid ⇒ ' + KWEB.validKey(start[o.main] || ''); }
                    o.kh = Seal.h(tid, ka);
                    if (process.env.SHOWKEY) console.log('  [' + lg + '] ' + w + '\n' + ka.split('\n').map(l => '      ' + l).join('\n'));
                    if (b.ok && ka === kb && !(o.must || []).some(re => !new RegExp(re, 'i').test(o.edit.map(f => start[f] || '').join('\n')))) P(w, 'code: starter already passes');
                    seal();
                  });
                  continue;
                }
                default: P(w, 'unknown type ' + t.t);
              }
            } catch (e) { P(w, 'crash: ' + (e.stack || e)); }
            seal();
          }
        }
      }
    }
    COURSE.forEach((ch, ci) => { if (ch.__skip) return; const n = ch.lessons.reduce((a, L) => a + L.tasks.length, 0); const lv = [1, 2, 3].map(l => ch.lessons.reduce((a, L) => a + L.tasks.filter(t => t.l === l).length, 0)); console.log(`${cid.padEnd(9)} ${String(ci + 1).padStart(2)} ${ch.id.padEnd(14)} ${String(n).padStart(3)} zadań (poziomy ${lv.join('/')})`); if (n < 30) P(cid + '/' + ch.id, `only ${n} tasks (< 30)`); });
  }
  /* ---------- przeglądarka ---------- */
  var RES = [];
  if (JOBS.length) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kweb-')); const jin = path.join(tmp, 'jobs.json'), jout = path.join(tmp, 'res.json');
    fs.writeFileSync(jin, JSON.stringify(JOBS)); if (process.env.DUMPJOBS) fs.copyFileSync(jin, process.env.DUMPJOBS);
    const r = cp.spawnSync(process.env.PYTHON || 'python3', [path.join(__dirname, 'verify.py'), jin, jout], { stdio: ['ignore', 'inherit', 'inherit'] });
    if (r.status !== 0) { console.error('verify.py failed'); process.exit(2); }
    RES = JSON.parse(fs.readFileSync(jout, 'utf8'));
  }
  global.RES = RES;
  for (const f of AFTER) { try { f(); } catch (e) { problems.push('after: ' + (e.stack || e)); } }
  console.log(`${ntask} zadań · ${nex} przykładów · ${JOBS.length} uruchomień w przeglądarce`);
  if (MISSING.size) P("EN", "brak tłumaczenia «…»: " + [...MISSING].map(x => JSON.stringify(x)).join(", "));
  if (problems.length) { console.log('\nPROBLEMY (' + problems.length + '):'); problems.slice(0, 150).forEach(p => console.log(' - ' + p)); if (!opt('force')) process.exit(1); }
  if (CHECKONLY || ONLY || FAST || ONLYC) { console.log('OK (nothing written)'); process.exit(0); }
  fs.mkdirSync(path.join(ROOT, 'js', 'data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'js', 'data', 'course.js'), '/* Wygenerowane przez tools/build.js – nie edytuj ręcznie */\nwindow.COURSE = ' + JSON.stringify(OUT) + ';\n');
  console.log('written js/data/course.js ' + Math.round(fs.statSync(path.join(ROOT, 'js', 'data', 'course.js')).size / 1024) + ' KB');
})().catch(e => { console.error(e); process.exit(2); });
