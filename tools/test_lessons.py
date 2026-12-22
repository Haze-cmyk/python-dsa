"""Check every lesson: examples run, solutions pass, starters don't pass yet.
Run: python3 tools/test_lessons.py        Add -v to see what each example prints."""
import json, subprocess, sys
from pathlib import Path

data = json.loads(subprocess.check_output(["node", str(Path(__file__).with_name("dump.js"))]))
box = {}
exec(data["HARNESS"], box)
run, bad, ids = box["run"], [], set()
for l in data["LESSONS"]:
    where = l["id"]
    if where in ids: bad.append((where, "id used twice"))
    ids.add(where)
    for q in l["quiz"]:
        if not 0 <= q["a"] < len(q["o"]): bad.append((where, "quiz answer index"))
    for c in l["code"]:
        for mode in ("run", "trace"):
            r = run(c["c"], data["HELPERS"].get(c.get("pre"), ""), mode, [])
            if r["error"] or not r["out"] and mode == "run": bad.append((where, c["t"], mode, r["error"]))
            if mode == "trace" and not r["steps"]: bad.append((where, c["t"], "no steps"))
            if "-v" in sys.argv and mode == "run": print(f"== {where}: {c['t']}\n{r['out']}", end="")
            if mode == "trace" and r.get("cut"): print("long trace, cut:", where, c["t"])
    ex = l["ex"]
    setup = data["HELPERS"].get(ex.get("pre"), "") + ex.get("setup", "")
    good = run(ex["sol"], setup, "run", ex["tests"])
    if good["error"] or not all(t["ok"] for t in good["tests"]):
        bad.append((where, "solution fails", good["error"], [t for t in good["tests"] if not t["ok"]]))
    start = run(ex["starter"], setup, "run", ex["tests"])
    if start["error"]: bad.append((where, "starter crashes", start["error"]))
    elif all(t["ok"] for t in start["tests"]): bad.append((where, "starter already passes"))
print(len(ids), "lessons checked,", len(bad), "problems")
for b in bad: print(" -", *b)
sys.exit(bool(bad))
