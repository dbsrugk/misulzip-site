#!/usr/bin/env node
/* index.html is put together from the pieces in src/ (listed in src/parts.json, in order). Nothing is changed on the way: the pieces are simply joined.
   Edit the pieces, then run `node build.js`. `node build.js --check` tells whether index.html matches the pieces (used by the tests).
   The script pieces in src/js/ are consecutive stretches of ONE function, so they share all their variables and cannot be run on their own. */
const fs = require('fs'), path = require('path'), ROOT = __dirname, SRC = path.join(ROOT, 'src');
const parts = JSON.parse(fs.readFileSync(path.join(SRC, 'parts.json'), 'utf8'));
const out = parts.map(p => fs.readFileSync(path.join(SRC, p), 'utf8')).join('');
const file = path.join(ROOT, 'index.html'), cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
if (process.argv.includes('--check')) {
  if (cur === out) { console.log('index.html matches src/ (' + parts.length + ' pieces)'); process.exit(0); }
  console.log('index.html does NOT match src/: edit the pieces in src/ and run `node build.js` (do not edit index.html by hand)'); process.exit(1);
}
if (cur === out) console.log('index.html already up to date'); else { fs.writeFileSync(file, out); console.log('index.html written from ' + parts.length + ' pieces (' + out.length + ' characters)'); }
