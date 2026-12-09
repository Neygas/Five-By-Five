#!/usr/bin/env python3
"""Merges shard results into levels.json (list of "WWWWW/bbbbb" for the prototype)
and levels_detail.json (each level with its recorded winning game vs Hard).
Order: rough difficulty, easiest first: starts that the first white strategy
(depth 5, no noise) beats come first, then by length of the winning game."""
import json, sys, glob
rows = []
for f in sorted(glob.glob(sys.argv[1] + "/shard*.json")):
    rows += json.load(open(f))
beat = [r for r in rows if r["beatable_vs_hard"]]
beat.sort(key=lambda r: (r["try_index"] > 0, r["plies"]))
for i, r in enumerate(beat): r["level"] = i + 1
out = sys.argv[2]
json.dump([r["code"] for r in beat], open(out + "/levels.json", "w"), indent=0)
json.dump(beat, open(out + "/levels_detail.json", "w"), indent=1)
json.dump(sorted(r["code"] for r in rows if not r["beatable_vs_hard"]), open(out + "/rejected.json", "w"), indent=0)
print("tested", len(rows), "beatable", len(beat), "rejected", len(rows) - len(beat))
