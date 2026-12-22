/* Runs Python in a background worker with Pyodide, so a stuck loop never freezes the page. */
const PY_BASE = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const Runner = (() => {
  const src = `importScripts("${PY_BASE}pyodide.js");
    const up = loadPyodide({ indexURL: "${PY_BASE}" }).then((p) => { p.runPython(${JSON.stringify(HARNESS)}); return p.globals.get("run_json"); });
    up.then(() => postMessage({ up: 1 }), (e) => postMessage({ fail: String(e) }));
    onmessage = async ({ data: d }) => { try { const f = await up; postMessage({ id: d.id, res: JSON.parse(f(d.code, d.setup, d.mode, d.tests)) }); } catch (e) { postMessage({ id: d.id, res: { out: "", tests: [], steps: [], error: { text: String(e), tip: "" } } }); } };`;
  const LIMIT = 8000;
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
        if (data.up) { clearTimeout(slow); ok(); } else if (data.fail) { clearTimeout(slow); drop(); } else if (job && data.id === job.id) { clearTimeout(job.t); const j = job; job = null; j.ok(data.res); }
      };
    });
    ready.catch(() => {});
    return ready;
  }
  const fail = (text, tip = "") => ({ out: "", tests: [], steps: [], error: { text, tip } });
  async function run(code, setup = "", mode = "run", tests = []) {
    if (job) return fail("Something is still running. Wait a moment.");
    const me = (job = { id: ++n });
    try { await start(); } catch (e) { job = null; return fail(e.message); }
    return new Promise((ok) => {
      me.ok = ok;
      me.t = setTimeout(() => { worker.terminate(); worker = null; job = null; start(); ok(fail("Stopped after 8 seconds.", "This usually means a loop that never ends. Does something inside the loop move it closer to stopping?")); }, LIMIT);
      worker.postMessage({ id: me.id, code, setup, mode, tests: JSON.stringify(tests) });
    });
  }
  let loaded = false;
  return { start, run, isUp: () => loaded, watch: () => start().then(() => { loaded = true; }, () => {}) };
})();
