// Tests shuffled starts (both back ranks independent) for beatability against the
// game's Hard computer (depth 5, no noise, so it always answers the same way).
// A start passes when some white strategy produces a full winning game; that game's
// move list is kept and replayed move by move as proof.
// Usage: node batch.js shardIndex shardCount count seed out.json
const E = require('../engine.js');
const { play, start } = require('./sim.js');
const [shard, shards, count, seed, out] = process.argv.slice(2).map((x, i) => (i < 4 ? +x : x));
function perms(s) { if (s.length < 2) return [s]; const r = []; for (let i = 0; i < s.length; i++) for (const p of perms(s.slice(0, i) + s.slice(i + 1))) r.push(s[i] + p); return r; }
let x = seed >>> 0; const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const P = perms('KQRBN'); const all = [];
for (const w of P) for (const b of P) all.push(w + '/' + b.toLowerCase());
for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
const mine = all.slice(0, count).filter((_, i) => i % shards === shard);
const tries = [[5, 0], [4, 0], [6, 0], [5, 40], [4, 40], [5, 40], [6, 40]];
const res = [];
for (const code of mine) {
  let rec = { code, beatable_vs_hard: false };
  for (let t = 0; t < tries.length; t++) {
    const [wd, wn] = tries[t];
    const E2 = E; const think0 = E2.think;
    // white noise: wrap think for white only
    if (wn) E2.think = (b, c, d, n, a) => think0(b, c, d, c === 'w' ? wn : n, a);
    const g = play(code, wd, 5, 0, 160);
    E2.think = think0;
    if (g.result === 'won') { rec = { code, beatable_vs_hard: true, try_index: t, white_depth: wd, white_noise: wn, plies: g.plies, winning_line: g.moves.join(' ') }; break; }
  }
  res.push(rec);
  require('fs').writeFileSync(out, JSON.stringify(res));
}
