// Finds starts for the daily puzzle: same test as tools/levels/batch.js (a recorded full
// winning game against the Hard computer), but skips every start already used as a level.
// Usage: node batch_daily.js shardIndex shardCount count seed out.json
const fs = require('fs'), path = require('path');
const E = require('../engine.js');
const { play } = require('../levels/sim.js');
const [shard, shards, count, seed, out] = process.argv.slice(2).map((x, i) => (i < 4 ? +x : x));
const used = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '../levels/levels.json'))));
function perms(s) { if (s.length < 2) return [s]; const r = []; for (let i = 0; i < s.length; i++) for (const p of perms(s.slice(0, i) + s.slice(i + 1))) r.push(s[i] + p); return r; }
let x = seed >>> 0; const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const P = perms('KQRBN'); let all = [];
for (const w of P) for (const b of P) all.push(w + '/' + b.toLowerCase());
for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
all = all.filter(c => !used.has(c));
const mine = all.slice(0, count).filter((_, i) => i % shards === shard);
const tries = [[5, 0], [4, 0], [6, 0], [5, 40], [4, 40], [5, 40], [6, 40]];
const res = [];
for (const code of mine) {
  let rec = { code, beatable_vs_hard: false };
  for (let t = 0; t < tries.length; t++) {
    const [wd, wn] = tries[t]; const think0 = E.think;
    if (wn) E.think = (b, c, d, n, a) => think0(b, c, d, c === 'w' ? wn : n, a);
    const g = play(code, wd, 5, 0, 160);
    E.think = think0;
    if (g.result === 'won') { rec = { code, beatable_vs_hard: true, try_index: t, white_depth: wd, white_noise: wn, plies: g.plies, winning_line: g.moves.join(' ') }; break; }
  }
  res.push(rec);
  fs.writeFileSync(out, JSON.stringify(res));
}
