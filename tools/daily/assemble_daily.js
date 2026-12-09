// Merges daily shard results into daily.json (codes in play order, day 1 first),
// daily_detail.json (each start with its recorded winning game vs Hard) and
// writes the list into the DAILY line of index.html.
// Usage: node assemble_daily.js shardDir shardCount
const fs = require('fs'), path = require('path');
const [dir, n] = process.argv.slice(2);
const sh = []; for (let i = 0; i < +n; i++) sh.push(JSON.parse(fs.readFileSync(path.join(dir, `dshard${i}.json`))));
// interleave back into the order batch_daily.js drew them (random order from the seed)
const rows = []; for (let k = 0; ; k++) { const r = sh[k % n] && sh[k % n][Math.floor(k / n)]; if (!r) break; rows.push(r); }
const ok = rows.filter(r => r.beatable_vs_hard).map((r, i) => ({ ...r, day_slot: i + 1 }));
fs.writeFileSync(path.join(__dirname, 'daily.json'), JSON.stringify(ok.map(r => r.code), null, 0));
fs.writeFileSync(path.join(__dirname, 'daily_detail.json'), JSON.stringify(ok, null, 1));
const html = path.join(__dirname, '../../index.html'); let s = fs.readFileSync(html, 'utf8');
const line = 'const DAILY=' + JSON.stringify(ok.map(r => r.code)) + ';';
s = /^const DAILY=.*$/m.test(s) ? s.replace(/^const DAILY=.*$/m, line) : s.replace(/^(const PUZ=.*)$/m, `$1\n${line}`);
fs.writeFileSync(html, s);
console.log('tested', rows.length, 'daily starts', ok.length, 'rejected', rows.length - ok.length);
