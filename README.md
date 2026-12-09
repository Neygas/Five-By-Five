# Five by Five

A 5x5 chess game against the computer. Every level starts with pawns on ranks 2 and 4 and the
king, queen, rook, bishop and knight shuffled on ranks 1 and 5 (each side shuffled separately).
You play White and move first.

## Rules
- Pawns move one square, no castling, no en passant, promotion is always to a queen.
- You win by checkmating Black, or when Black has no legal move (stalemate).
- You lose if you are checkmated, if you have no legal move, if the same position appears three
  times, or if you can no longer give mate (only your king left, or a lone bishop or knight
  against a bare king).

## Files
- `index.html`: the whole game (rules engine, computer opponent, levels, interface) in one file.
- `manifest.webmanifest`, `sw.js`, `icons/`: make it installable to a phone home screen and
  playable offline. Needs to be served over https.
- `tools/engine.js`: the same rules engine and computer opponent as a Node module, for level
  generation and testing.

## Run locally
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8000`.

## Computer strength
Alpha beta search: Easy 2 plies with randomness, Normal 3 plies with a little randomness,
Hard 5 plies, no randomness.
