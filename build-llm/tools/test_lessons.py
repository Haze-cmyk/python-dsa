"""Check every lesson: examples run, solutions pass, starters don't pass yet. Needs NumPy.
Run: python3 tools/test_lessons.py        Add -v to see what each example prints, or a lesson id to check only that one."""
import json, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).parent
args = [a for a in sys.argv[1:] if a != "-v"]
loud = "-v" in sys.argv

def load():
    return json.loads(subprocess.check_output(["node", str(HERE / "dump.js")]))

def check(l, setups, harness):
    box, bad, log = {}, [], []
    exec(harness, box)
    run, where = box["run"], l["id"]
    for q in l["quiz"]:
        if not 0 <= q["a"] < len(q["o"]): bad.append((where, "quiz answer index"))
    for c in l["code"]:
        if c.get("where"):
            if c.get("python", True):
                try: compile(c["c"], c["t"], "exec")
                except SyntaxError as e: bad.append((where, c["t"], str(e)))
            continue
        t0 = time.time()
        for mode in ("run",) if c.get("slow") else ("run", "trace"):
            r = run(c["c"], setups[c.get("pre", "")], mode, [])
            if r["error"] or not r["out"] and mode == "run": bad.append((where, c["t"], mode, r["error"]))
            if mode == "trace" and not r["steps"]: bad.append((where, c["t"], "no steps"))
            if mode == "run": log.append(f"== {where}: {c['t']} ({time.time() - t0:.1f} s, {len(r['plots'])} charts)\n{r['out']}")
    for e in [{**l["ex"], "id": where + " exercise"}, *l["do"]]:
        setup = setups[e.get("pre", "")] + e.get("setup", "")
        good = run(e["sol"], setup, "run", e["tests"])
        if good["error"] or not all(t["ok"] for t in good["tests"]):
            bad.append((e["id"], "solution fails", good["error"], [t for t in good["tests"] if not t["ok"]]))
        start = run(e["starter"], setup, "run", e["tests"])
        if start["error"]: bad.append((e["id"], "starter crashes", start["error"]))
        elif all(t["ok"] for t in start["tests"]): bad.append((e["id"], "starter already passes"))
    return bad, log

if __name__ == "__main__":
    data = load()
    L = [l for l in data["LESSONS"] if not args or l["id"] in args]
    ids = [x for l in data["LESSONS"] for x in [l["id"], *(d["id"] for d in l["do"])]]
    bad = [(i, "id used twice") for i in set(ids) if ids.count(i) > 1]
    with ProcessPoolExecutor(4) as pool:
        for b, log in pool.map(check, L, [data["SETUP"]] * len(L), [data["HARNESS"]] * len(L)):
            bad += b
            if loud: print("".join(log), end="")
    print(len(L), "lessons and", sum(len(l["do"]) for l in L), "tasks checked,", len(bad), "problems")
    for b in bad: print(" -", *b)
    sys.exit(bool(bad))
