// 5x5 chess engine. Board: array of 25, index = r*5+f, r=0 is rank 1 (white side).
// Uppercase = white (player), lowercase = black. No castling, no en passant, no double pawn step.
const E = (() => {
  const isW = p => p && p === p.toUpperCase();
  const side = p => (p ? (isW(p) ? 'w' : 'b') : null);
  const inB = (f, r) => f >= 0 && f < 5 && r >= 0 && r < 5;
  const DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]], ORTH = [[1,0],[-1,0],[0,1],[0,-1]];
  const KN = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  const ALL = DIAG.concat(ORTH);

  function pseudo(b, c) {
    const out = [];
    for (let s = 0; s < 25; s++) {
      const p = b[s]; if (!p || side(p) !== c) continue;
      const f = s % 5, r = (s / 5) | 0, t = p.toUpperCase();
      const add = (tf, tr) => {
        const d = tr * 5 + tf, q = b[d];
        if (q && side(q) === c) return false;
        out.push({ from: s, to: d, promo: t === 'P' && (tr === 4 || tr === 0) ? (c === 'w' ? 'Q' : 'q') : null });
        return !q;
      };
      if (t === 'P') {
        const dir = c === 'w' ? 1 : -1, nr = r + dir;
        if (inB(f, nr) && !b[nr * 5 + f]) add(f, nr);
        for (const df of [-1, 1]) if (inB(f + df, nr)) { const q = b[nr * 5 + f + df]; if (q && side(q) !== c) add(f + df, nr); }
      } else if (t === 'N' || t === 'K') {
        for (const [df, dr] of t === 'N' ? KN : ALL) if (inB(f + df, r + dr)) add(f + df, r + dr);
      } else {
        const dirs = t === 'B' ? DIAG : t === 'R' ? ORTH : ALL;
        for (const [df, dr] of dirs) { let nf = f + df, nr = r + dr; while (inB(nf, nr) && add(nf, nr)) { nf += df; nr += dr; } }
      }
    }
    return out;
  }
  function apply(b, m) { const n = b.slice(); n[m.to] = m.promo || n[m.from]; n[m.from] = ''; return n; }
  function kingSq(b, c) { return b.indexOf(c === 'w' ? 'K' : 'k'); }
  function attacked(b, s, by) { return pseudo(b, by).some(m => m.to === s); }
  function inCheck(b, c) { const k = kingSq(b, c); return k >= 0 && attacked(b, k, c === 'w' ? 'b' : 'w'); }
  function legal(b, c) { return pseudo(b, c).filter(m => !inCheck(apply(b, m), c)); }
  function status(b, c) { // for side to move c
    if (legal(b, c).length) return 'play';
    return inCheck(b, c) ? 'mate' : 'stalemate';
  }
  // Can white (to move) force mate within n white moves?
  function mateIn(b, n) {
    if (n <= 0) return false;
    for (const m of legal(b, 'w')) if (forced(apply(b, m), n - 1)) return true;
    return false;
  }
  // Black to move; does white still force mate with n more white moves?
  function forced(b, n) {
    const rs = legal(b, 'b');
    if (!rs.length) return inCheck(b, 'b');
    if (n <= 0) return false;
    return rs.every(r => mateIn(apply(b, r), n));
  }
  // Fewest white moves to mate (<= max) or Infinity
  function dist(b, max) { for (let n = 1; n <= max; n++) if (mateIn(b, n)) return n; return Infinity; }
  // Black's best defence: the reply that delays mate longest (within cap)
  function bestReply(b, cap) {
    const rs = legal(b, 'b'); let best = null, bd = -1;
    for (const r of rs) { const d = dist(apply(b, r), cap); const v = d === Infinity ? 99 : d; if (v > bd) { bd = v; best = r; } }
    return best;
  }
  function keys(b, n) { return legal(b, 'w').filter(m => forced(apply(b, m), n - 1)); }

  const VAL = { P: 100, N: 300, B: 320, R: 500, Q: 900, K: 0 };
  const CENTER = [0,1,2,1,0, 1,3,4,3,1, 2,4,6,4,2, 1,3,4,3,1, 0,1,2,1,0];
  function evalW(b) { // score from white's view
    let v = 0;
    for (let s = 0; s < 25; s++) { const p = b[s]; if (!p) continue;
      const t = p.toUpperCase(), w = p === t, r = (s / 5) | 0;
      let x = VAL[t] + (t === 'K' ? 0 : CENTER[s] * 3);
      if (t === 'P') x += (w ? r - 1 : 3 - r) * 12;
      v += w ? x : -x; }
    return v;
  }
  function order(b, ms) { return ms.map(m => [m, (b[m.to] ? VAL[b[m.to].toUpperCase()] * 10 - VAL[b[m.from].toUpperCase()] : 0) + (m.promo ? 800 : 0)]).sort((a, c) => c[1] - a[1]).map(a => a[0]); }
  function nega(b, c, d, a, be, ply, stats) {
    stats.n++;
    const ms = legal(b, c);
    if (!ms.length) return -100000 + ply; // no legal moves loses: checkmate or stalemate, for either side
    if (d <= 0) { const e = evalW(b); return c === 'w' ? e : -e; }
    const o = c === 'w' ? 'b' : 'w';
    let best = -Infinity;
    for (const m of order(b, ms)) {
      const v = -nega(apply(b, m), o, d - 1, -be, -a, ply + 1, stats);
      if (v > best) best = v; if (v > a) a = v; if (a >= be) break;
    }
    return best;
  }
  // Pick a move for side c. depth in plies; noise adds randomness for easy play.
  function think(b, c, depth, noise, avoid) {
    const o = c === 'w' ? 'b' : 'w', stats = { n: 0 };
    let scored = order(b, legal(b, c)).map(m => {
      const nb = apply(b, m);
      let v = -nega(nb, o, depth - 1, -Infinity, Infinity, 1, stats);
      if (avoid) { const a = avoid(nb); if (a === 'loss') v = -99999; else if (a === 'win') v = 99999; }
      return { m, v: v + (noise ? Math.random() * noise : 0) };
    });
    scored.sort((x, y) => y.v - x.v);
    return scored.length ? scored[0].m : null;
  }
  return { think, evalW, legal, apply, inCheck, status, mateIn, forced, dist, bestReply, keys, side };
})();
if (typeof module !== 'undefined') module.exports = E;
