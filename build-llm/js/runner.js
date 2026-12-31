/* Runs Python in a background worker with Pyodide, so a stuck loop never freezes the page.
   NumPy is only downloaded when some code imports it. Printed text arrives while the program runs. */
const PY_BASE = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const Runner = (() => {
  const src = `importScripts("${PY_BASE}pyodide.js");
    const up = loadPyodide({ indexURL: "${PY_BASE}" }).then((p) => { p.runPython(${JSON.stringify(HARNESS)}); return [p, p.globals.get("run_json")]; });
    up.then(() => postMessage({ up: 1 }), (e) => postMessage({ fail: String(e) }));
    const oops = (text, tip) => ({ out: "", tests: [], steps: [], plots: [], error: { text, tip } });
    onmessage = async ({ data: d }) => { try { const [p, f] = await up;
        const all = d.setup + "\\n" + d.code;
        if (/^\\s*(import|from)\\s+numpy/m.test(all)) { try { await p.loadPackage("numpy", { messageCallback() {} }); p.runPython("import numpy"); } catch (e) { postMessage({ id: d.id, res: oops("NumPy couldn't load.", "Check your internet connection and try again.") }); return; } }
        postMessage({ id: d.id, go: 1 });
        postMessage({ id: d.id, res: JSON.parse(f(d.code, d.setup, d.mode, d.tests, (s) => postMessage({ id: d.id, say: s }))) }); } catch (e) { postMessage({ id: d.id, res: oops(String(e), "") }); } };`;
  let worker, ready, job, n = 0;
  const offline = "Python couldn't load. Check your internet connection and try again. Some school and office networks block cdn.jsdelivr.net.";
  function start() {
    if (worker) return ready;
    ready = new Promise((ok, no) => {
      const drop = () => { worker?.terminate(); worker = null; no(new Error(offline)); };
      const slow = setTimeout(drop, 90000);
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      worker.onerror = (e) => { e.preventDefault(); clearTimeout(slow); drop(); };
      worker.onmessage = ({ data }) => {
        if (data.up) { clearTimeout(slow); ok(); } else if (data.fail) { clearTimeout(slow); drop(); }
        else if (job && data.id === job.id) {
          if (data.go) job.t = setTimeout(() => stop(`Stopped after ${job.limit} seconds.`, "This usually means a loop that never ends. Does something inside the loop move it closer to stopping?"), job.limit * 1000);
          else if (data.say) job.say?.(data.say);
          else { clearTimeout(job.t); const j = job; job = null; j.ok(data.res); }
        }
      };
    });
    ready.catch(() => {});
    return ready;
  }
  const fail = (text, tip = "") => ({ out: "", tests: [], steps: [], plots: [], error: { text, tip } });
  function stop(text = "Stopped.", tip = "") { if (!job?.ok) return; const j = job; clearTimeout(j.t); worker.terminate(); worker = null; job = null; start(); j.ok(fail(text, tip)); }
  async function run(code, { setup = "", mode = "run", tests = [], limit = 10, say } = {}) {
    if (job) return fail("Something is still running. Wait a moment, or press Stop there.");
    const me = (job = { id: ++n, limit, say });
    try { await start(); } catch (e) { job = null; return fail(e.message); }
    return new Promise((ok) => { me.ok = ok; worker.postMessage({ id: me.id, code, setup, mode, tests: JSON.stringify(tests) }); });
  }
  let loaded = false;
  return { start, run, stop: () => stop(), isUp: () => loaded, watch: () => start().then(() => { loaded = true; }, () => {}) };
})();
