// Plays the prototype's own engine against itself to test whether a start is beatable.
// White = strong searcher, Black = the game's computer at a given level (same think() call as index.html).
// Usage: node sim.js WWWWW/bbbbb whiteDepth blackDepth blackNoise [maxPlies]
const E = require('../engine.js');
const key = (bd, c) => bd.join() + c;
function start(code) {
  const [pw, pb] = code.split('/'); const b = Array(25).fill('');
  for (let f = 0; f < 5; f++) { b[f] = pw[f]; b[5 + f] = 'P'; b[15 + f] = 'p'; b[20 + f] = pb[f]; }
  return b;
}
// Same end rules as index.html over(): returns 'won', 'lost' or null
function over(b, c, reps) {
  const st = E.status(b, c);
  if (st === 'mate') return c === 'b' ? 'won' : 'lost';
  if (st === 'stalemate') return c === 'b' ? 'won' : 'lost'; // stalemated black = player win
  if ((reps[key(b, c)] || 0) >= 3) return 'lost';
  const wm = b.filter(p => p && p !== 'K' && p === p.toUpperCase()), bm = b.filter(p => p && p !== 'k' && p === p.toLowerCase());
  if (!wm.length || (wm.length === 1 && 'BN'.includes(wm[0]) && !bm.length)) return 'lost';
  return null;
}
function play(code, wd, bd, bn, maxPlies = 160) {
  let b = start(code); const reps = {}; reps[key(b, 'w')] = 1; const moves = [];
  const sq = s => 'abcde'[s % 5] + (((s / 5) | 0) + 1);
  for (let ply = 0; ply < maxPlies; ply++) {
    const c = ply % 2 ? 'b' : 'w', o = c === 'w' ? 'b' : 'w';
    const m = c === 'w'
      ? E.think(b, 'w', wd, 0, nb => (reps[key(nb, 'b')] >= 2 ? 'loss' : null))
      : E.think(b, 'b', bd, bn, nb => (reps[key(nb, 'w')] >= 2 ? 'win' : null));
    moves.push(sq(m.from) + sq(m.to));
    b = E.apply(b, m); reps[key(b, o)] = (reps[key(b, o)] || 0) + 1;
    const r = over(b, o, reps); if (r) return { result: r, plies: ply + 1, moves };
  }
  return { result: 'timeout', plies: maxPlies, moves };
}
module.exports = { play, start };
if (require.main === module) {
  const [code, wd, bd, bn, mp] = process.argv.slice(2);
  const t = Date.now(); const r = play(code, +wd, +bd, +bn, mp ? +mp : 160);
  console.log(JSON.stringify({ code, ...r, moves: r.moves.join(' '), secs: (Date.now() - t) / 1000 }));
}
