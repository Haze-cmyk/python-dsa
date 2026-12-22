/* The Python side: runs learner code inside Pyodide, checks tests, records steps. */
const HARNESS = String.raw`
import sys, io, json, builtins, linecache
from collections import deque

FILE = "your code"
MAX_STEPS = 400

class Out(io.StringIO):
    def write(self, s):
        if self.tell() > 60000:
            raise RuntimeError("Too much output. Is a loop printing forever?")
        return super().write(s)

def no_input(*_):
    raise RuntimeError("input() isn't available here. Put the value in a variable, for example name = 'Asha'.")
builtins.input = no_input

def show(v, deep=0):
    """Short, readable text for any value."""
    try:
        if isinstance(v, (int, float, str, bool, type(None))):
            r = repr(v)
        elif hasattr(v, "val") and hasattr(v, "next"):
            parts, seen = [], set()
            while v is not None and len(parts) < 8:
                if id(v) in seen:
                    parts.append("(loops back to %s)" % v.val); break
                seen.add(id(v)); parts.append(str(v.val)); v = v.next
            r = " \u2192 ".join(parts)
        elif hasattr(v, "val") and hasattr(v, "left"):
            r = "node %s" % (v.val,)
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

def run(code, setup, mode, tests):
    out, old = Out(), sys.stdout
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
                got = eval(expr, ns)
                target = eval(want, {})
                t["ok"] = bool(got == target) and type(got) is type(target)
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
    return res

def run_json(code, setup, mode, tests):
    return json.dumps(run(code, setup, mode, json.loads(tests)))
`;
if (typeof module !== "undefined") module.exports = { HARNESS };
