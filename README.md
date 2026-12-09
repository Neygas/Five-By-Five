# Five by Five

A 5x5 chess game against the computer. Every level starts with pawns on ranks 2 and 4 and the
king, queen, rook, bishop and knight shuffled on ranks 1 and 5 (each side shuffled separately).
You play White and move first.

## Screens
- Home: Play (shows Continue when a level was left mid game), Daily puzzle, Level select, Customize (colour themes and piece sets, saved on the device),
  how to play (top left) and settings with difficulty (top right).
- Level select: beaten levels have a gold outline, the current level a red one, later levels are locked.
- Game: only the board with Hint, Undo and Restart, plus a home button. A win shows confetti and
  Home or Next level; a loss offers Undo or Try again.

- Daily puzzle: one start per local calendar day, the same for every player (day 1 is 9 December 2026).
  Starts come from `tools/daily/daily.json`, separate from the levels. Solved days and the streak are saved on the device.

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
- `tools/levels/`: the 365 levels, the recorded winning game for each against the Hard
  computer, and the scripts that made and verify them (`node tools/levels/verify.js tools/levels/levels_detail.json`).
  If the engine or end rules change, rerun the batch and verify.
- `tools/daily/`: the daily starts, each with a recorded winning game against the Hard computer
  (`node tools/levels/verify.js tools/daily/daily_detail.json`). `batch_daily.js` tests new starts (skipping
  the levels), `assemble_daily.js` merges them and updates the DAILY list in `index.html`. The list is append only:
  day N always uses entry N, so never reorder or remove entries.
- `tools/engine.js`: the same rules engine and computer opponent as a Node module, for level
  generation and testing.

## Run locally
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8000`.

## Computer strength
Alpha beta search: Easy 2 plies with randomness, Normal 3 plies with a little randomness,
Hard 5 plies, no randomness.

## Updates
The installed app checks GitHub for a new version each time it opens with internet, and uses
the saved copy when offline. Keep `tools/engine.js` identical to the engine inside `index.html`.
