// Replays each recorded winning game: white plays the recorded moves, black's move is
// recomputed with the game's Hard setting (think depth 5, no noise) and must match the
// record. The game must end in checkmate of black under the game's end rules.
// Usage: node verify.js levels_detail.json
const E = require('../engine.js');
const { start } = require('./sim.js');
const key = (bd, c) => bd.join() + c;
const sqi = s => (+s[1] - 1) * 5 + 'abcde'.indexOf(s[0]);
function over(b, c, reps) {
  const st = E.status(b, c);
  if (st === 'mate') return c === 'b' ? 'won' : 'lost';
  if (st === 'stalemate') return c === 'b' ? 'won' : 'lost'; // stalemated black = player win
  if ((reps[key(b, c)] || 0) >= 3) return 'lost';
  const wm = b.filter(p => p && p !== 'K' && p === p.toUpperCase()), bm = b.filter(p => p && p !== 'k' && p === p.toLowerCase());
  if (!wm.length || (wm.length === 1 && 'BN'.includes(wm[0]) && !bm.length)) return 'lost';
  return null;
}
const data = JSON.parse(require('fs').readFileSync(process.argv[2]));
let ok = 0, bad = [];
for (const L of data) {
  let b = start(L.code); const reps = {}; reps[key(b, 'w')] = 1; let res = null, err = null;
  const mv = L.winning_line.split(' ');
  for (let i = 0; i < mv.length && !res; i++) {
    const c = i % 2 ? 'b' : 'w', o = c === 'w' ? 'b' : 'w';
    let m;
    if (c === 'w') {
      m = E.legal(b, 'w').find(x => x.from === sqi(mv[i].slice(0, 2)) && x.to === sqi(mv[i].slice(2)));
      if (!m) { err = 'illegal white move ' + mv[i]; break; }
    } else {
      m = E.think(b, 'b', 5, 0, nb => (reps[key(nb, 'w')] >= 2 ? 'win' : null));
      const s = 'abcde'[m.from % 5] + ((m.from / 5 | 0) + 1) + 'abcde'[m.to % 5] + ((m.to / 5 | 0) + 1);
      if (s !== mv[i]) { err = 'black deviates at ply ' + (i + 1); break; }
    }
    b = E.apply(b, m); reps[key(b, o)] = (reps[key(b, o)] || 0) + 1; res = over(b, o, reps);
  }
  if (!err && res === 'won') ok++; else bad.push([L.code, err || res]);
}
console.log(JSON.stringify({ checked: data.length, verified_wins: ok, failed: bad }));
