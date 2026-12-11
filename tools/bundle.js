#!/usr/bin/env node
/* Bundle the course into ONE self-contained HTML file: dist/kapipasta-javascript.html
   (handy for sharing as a single file or hosting where only one file is allowed).
   All scripts and styles from index.html are inlined: the KapiWeb page runner
   and the course data.
   Usage: node tools/build.js && node tools/bundle.js                                              */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const inline = f => '<script>\n' + read(f).replace(/<\/script/gi, '<\\/script') + '\n</script>';
let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="(?!https?:)([^"?]+)(?:\?[^"]*)?">/g, (_, f) => '<style>\n' + read(f) + '\n</style>');
html = html.replace(/<script src="(?!https?:)([^"?]+)(?:\?[^"]*)?"><\/script>/g, (_, f) => inline(f));
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const out = path.join(ROOT, 'dist', 'kapipasta-javascript.html');
if (fs.existsSync(path.join(ROOT, "icon.svg"))) html = html.replace(/<link rel="icon" href="icon.svg"[^>]*>/, () => `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, "icon.svg")).toString("base64")}">`);
fs.writeFileSync(out, html);
console.log('written', path.relative(ROOT, out), Math.round(html.length / 1024) + ' KB');
