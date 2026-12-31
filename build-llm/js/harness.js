/* The Python side: runs learner code inside Pyodide, checks tests, records steps. */
const HARNESS = String.raw`
import sys, io, json, math, builtins, linecache
from collections import deque

FILE = "your code"
MAX_STEPS = 400

class Out(io.StringIO):
    emit = None
    def write(self, s):
        if self.tell() > 60000:
            raise RuntimeError("Too much output. Is a loop printing forever?")
        if self.emit:
            self.emit(s)
        return super().write(s)

PLOTS = []
def plot(*lines, labels=()):
    """Draw one or more lists of numbers as lines under the code."""
    rows = [[float(v) for v in line] for line in lines]
    PLOTS.append({"lines": rows, "labels": [str(x) for x in labels]})
builtins.plot = plot

def plain(v):
    """Turn NumPy values into ordinary Python ones."""
    if type(v).__module__.split(".")[0] == "numpy" and hasattr(v, "tolist"):
        return v.tolist()
    if isinstance(v, (list, tuple)):
        return type(v)(plain(x) for x in v)
    if isinstance(v, dict):
        return {plain(k): plain(x) for k, x in v.items()}
    return v

def same(a, b):
    """Equal, with a little room for rounding in decimals."""
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) is type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a == b or math.isclose(a, b, rel_tol=1e-4, abs_tol=1e-4) and isinstance(b, float)
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return type(a) is type(b) and len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    return type(a) is type(b) and a == b

def no_input(*_):
    raise RuntimeError("input() isn't available here. Put the value in a variable, for example name = 'Asha'.")
builtins.input = no_input

def show(v, deep=0):
    """Short, readable text for any value."""
    try:
        shape = getattr(v, "shape", None)
        if deep == 0 and shape:
            inner = v if hasattr(v, "tolist") else v.data
            return "%s %s" % (" \u00d7 ".join(map(str, shape)), show(inner.tolist(), 1))
        v = plain(v)
        if isinstance(v, float):
            r = "%.4g" % v if not math.isfinite(v) or v != int(v) else repr(v)
        elif isinstance(v, (int, str, bool, type(None))):
            r = repr(v)
        elif deep > 3:
            r = "..."
        elif isinstance(v, (list, tuple, deque, set, frozenset)):
            a, b = {list: "[]", tuple: "()", deque: "[]"}.get(type(v), "{}")
            items = [show(x, deep + 1) for x in list(v)[:14]]
            if len(v) > 14: items.append("...")
            r = a + ", ".join(items) + ("," if type(v) is tuple and len(v) == 1 else "") + b
            if type(v) is set and not v: r = "set()"
        elif isinstance(v, dict):
            items = ["%s: %s" % (show(k, deep + 1), show(x, deep + 1)) for k, x in list(v.items())[:12]]
            r = "{" + ", ".join(items) + (", ..." if len(v) > 12 else "") + "}"
        elif type(v).__repr__ is object.__repr__:
            r = type(v).__name__ + "(" + ", ".join("%s=%s" % (k, show(x, deep + 2)) for k, x in list(vars(v).items())[:5]) + ")"
        else:
            r = repr(v)
    except Exception:
        r = "?"
    return r if len(r) <= 160 else r[:157] + "..."

TIPS = {
    "NameError": "Python doesn't know this name. Check the spelling, and that you set it before this line.",
    "IndexError": "You asked for a position that doesn't exist. The last index is len(list) - 1.",
    "KeyError": "That key isn't in the dictionary. Try .get(key, 0) or check with 'in' first.",
    "IndentationError": "The spaces at the start of a line don't line up. Use 4 spaces per level.",
    "TabError": "Tabs and spaces are mixed. Use 4 spaces per level.",
    "SyntaxError": "Python can't read this line. Look for a missing colon, bracket or quote, here or just above.",
    "RecursionError": "The function keeps calling itself. Check that the base case is reached.",
    "ValueError": "Two shapes or values don't fit together. Print the .shape of each array just before this line.",
    "ZeroDivisionError": "You divided by zero.",
    "UnboundLocalError": "This name is set later in the function, so it isn't ready here. Set it first.",
}

def explain(e):
    kind, line = type(e).__name__, None
    if isinstance(e, SyntaxError) and e.filename == FILE:
        line, msg = e.lineno, e.msg
    else:
        msg, tb = str(e), e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == FILE:
                line = tb.tb_lineno
            tb = tb.tb_next
    tip = TIPS.get(kind, "")
    if kind in ("AttributeError", "TypeError") and "NoneType" in msg:
        tip = "Something here is None. Did a function forget to return, or did you walk past the end?"
    return {"line": line, "text": "%s: %s" % (kind, msg), "tip": tip}

def hidden(k, v):
    return k.startswith("_") or type(v).__name__ in ("module", "function", "type", "_lru_cache_wrapper", "builtin_function_or_method")

def run(code, setup, mode, tests, emit=None):
    PLOTS.clear()
    out, old = Out(), sys.stdout
    out.emit = emit
    ns = {"__name__": "__main__"}
    res = {"out": "", "error": None, "tests": [], "steps": []}
    steps = res["steps"]
    sys.stdout = out
    try:
        if setup:
            exec(compile(setup, "helpers", "exec"), ns)
        base = set(ns)
        prog = compile(code, FILE, "exec")
        if mode == "trace":
            def snap(frame, event, arg):
                names, f = [], frame
                while f:
                    if f.f_code.co_filename == FILE:
                        names.append(f.f_code.co_name)
                    f = f.f_back
                names = ["main" if n == "<module>" else n for n in reversed(names)]
                top = frame.f_code.co_name == "<module>"
                vs = [[k, show(v)] for k, v in list(frame.f_locals.items())
                      if not hidden(k, v) and not (top and k in base)]
                step = {"line": frame.f_lineno, "vars": vs, "stack": names, "out": out.tell()}
                if event == "return" and not top:
                    step["ret"] = show(arg)
                steps.append(step)
                if len(steps) >= MAX_STEPS:
                    raise StopIteration("limit")
            def tracer(frame, event, arg):
                c = frame.f_code
                if c.co_filename != FILE or not (c.co_name == "<module>" or (c.co_flags & 1 and not c.co_name.startswith("<"))):
                    return None
                if event in ("line", "return"):
                    snap(frame, event, arg)
                return tracer
            sys.settrace(tracer)
            try:
                exec(prog, ns)
            except BaseException:
                if len(steps) < MAX_STEPS:
                    raise
                res["cut"] = True
            finally:
                sys.settrace(None)
        else:
            exec(prog, ns)
        for expr, want in tests or []:
            t = {"expr": expr, "want": want, "ok": False, "got": ""}
            try:
                got = plain(eval(expr, ns))
                target = eval(want, {"math": math})
                t["ok"] = same(got, target)
                t["got"], t["want"] = show(got), show(target)
            except BaseException as e:
                t["err"] = explain(e)
            res["tests"].append(t)
    except BaseException as e:
        sys.settrace(None)
        res["error"] = explain(e)
    finally:
        sys.stdout = old
    res["out"] = out.getvalue()
    res["plots"] = list(PLOTS)
    return res

def run_json(code, setup, mode, tests, emit=None):
    return json.dumps(run(code, setup, mode, json.loads(tests), emit))
`;
if (typeof module !== "undefined") module.exports = { HARNESS };
