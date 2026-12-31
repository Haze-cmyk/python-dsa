{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $("main"), KEY = "first-stop-llm", THEME = "first-stop-dsa-theme"; // the theme is shared with the DSA course
  STAGES.length = Math.max(...LESSONS.map((l) => l.stage)) + 1; // hide stages without lessons
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  /* tiny markup: ~code~, *italic*, "- " lists, blank line = new paragraph */
  const inline = (s) => esc(s).split("~").map((t, i) => (i % 2 ? `<code>${t}</code>` : t.replace(/\*([^*]+)\*/g, "<i>$1</i>"))).join("");
  const prose = (s) => s.split("\n\n").map((p) => {
    const lines = p.split("\n"), text = lines.filter((l) => !l.startsWith("- ")), items = lines.filter((l) => l.startsWith("- "));
    return (text.length ? `<p>${inline(text.join(" "))}</p>` : "") + (items.length ? `<ul>${items.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>` : "");
  }).join("");

  /* ---------- saved progress (this browser only) ---------- */
  const blank = { done: {}, doing: {}, solved: {}, ex: {}, code: {} };
  let S = structuredClone(blank);
  const load = (o) => { S = structuredClone(blank); for (const k in blank) if (o && typeof o[k] === "object" && o[k]) Object.assign(S[k], o[k]); };
  try { load(JSON.parse(localStorage.getItem(KEY))); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} header(); };
  const mark = (k, id, on) => { if (on) S[k][id] = 1; else delete S[k][id]; save(); };

  const ALL = LESSONS.flatMap((l) => l.do.map((x) => ({ n: x.id, title: x.t, level: x.d, l, x, url: "#do-" + x.id })));
  const nextUp = () => LESSONS.find((l) => !S.done[l.id]) || LESSONS[LESSONS.length - 1];
  const count = () => [LESSONS.filter((l) => S.done[l.id]).length, ALL.filter((p) => S.solved[p.n]).length];
  function header() { $$("aside a[data-id]").forEach((a) => { a.className = state(a.dataset.id); }); }
  const state = (id) => (S.done[id] ? "done" : S.doing[id] ? "doing" : "");
  const setState = (id, v) => { delete S.done[id]; delete S.doing[id]; if (v) S[v][id] = 1; save(); };
  const started = (id) => { if (!state(id)) setState(id, "doing"); };
  const probsOf = (L) => ALL.filter((p) => L.includes(p.l)), solvedOf = (P) => P.filter((p) => S.solved[p.n]).length;
  const meter = (a, b, c = 0) => `<i class="meter"><b style="width:${(100 * a) / b}%"></b><b class="mid" style="width:${(100 * c) / b}%"></b></i>`;
  const small = (P) => `<span class="small">${meter(solvedOf(P), P.length)} ${solvedOf(P)}/${P.length}</span>`;

  /* ---------- pages ---------- */
  function home() {
    const [a, b] = count(), n = nextUp(), all = a === LESSONS.length, doing = LESSONS.filter((l) => S.doing[l.id]).length;
    const LAST = LESSONS.length; 
    main.innerHTML = `<section class="wrap intro"><h1>Build your own LLM</h1>
      <p>In this course you build a small language model yourself, the same kind that's behind ChatGPT. You start by turning letters into numbers and end up training your own GPT, and nearly all the code runs right here on the page. You need basic Python. If you don't know any yet, do the first six lessons of <a href="https://haze-cmyk.github.io/python-dsa/">First Stop DSA</a> before you start.</p>
      <p class="go"><a class="btn dark" href="#${n.id}">${all ? "Open the last lesson" : a || doing ? `Continue: ${esc(n.title)}` : "Start lesson 1"}</a></p>
      <p class="far">${meter(a, LAST, doing)} ${a} of ${LAST} lessons done, ${b} of ${ALL.length} tasks solved</p></section>
      <div class="wrap views"><h2>Lessons</h2></div>
      <div class="wrap">${STAGES.map((s, i) => { const L = LESSONS.filter((l) => l.stage === i), k = L.filter((l) => S.done[l.id]).length;
        return `<details class="part" id="stage-${i + 1}" ${L.includes(n) ? "open" : ""}><summary>${s.name}<span class="small">${meter(k, L.length)} ${k} of ${L.length} done</span></summary><ol>${L.map((l) => `<li><a href="#${l.id}" class="${state(l.id)}"><i class="st"></i><span>${LESSONS.indexOf(l) + 1}</span><b>${esc(l.title)}</b><em>${l.mins} min</em><p>${esc(l.about)}</p></a></li>`).join("")}</ol></details>`; }).join("")}</div>
      <div class="wrap"><details class="move"><summary>Move your progress to another device</summary><p>Your progress is saved in this browser. Copy the code below, open this page on the other device, and paste it in.</p>
      <p><button type="button" class="btn" id="copy-save">Copy code</button></p>
      <form id="restore" class="inline"><label for="code-in">Paste code</label><input id="code-in" autocomplete="off"><button class="btn">Restore</button></form><p id="save-note" role="status"></p></details></div>`;
    const say = (t) => { $("#save-note").textContent = t; };
    $("#copy-save").onclick = () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); navigator.clipboard?.writeText(c).then(() => say("Copied."), () => { $("#code-in").value = c; say("Your browser blocked copying. The code is in the box, so copy it from there."); }) ?? (($("#code-in").value = c), say("Copy the code from the box.")); };
    $("#restore").onsubmit = (e) => { e.preventDefault(); try { load(JSON.parse(decodeURIComponent(escape(atob($("#code-in").value.trim()))))); save(); home(); $(".move").open = true; $("#save-note").textContent = "Progress restored."; } catch { say("That code didn't work. Check that you copied all of it."); } };
  }

  const problemRow = (p, where) => `<li class="row" data-n="${p.n}"><input type="checkbox" id="p${p.n}" ${S.solved[p.n] ? "checked" : ""} aria-label="Solved ${esc(p.title)}"><a href="${p.url}">${esc(p.title)}</a><em class="${p.level}">${p.level}</em><span>${where ? `<a href="#${p.l.id}">${esc(p.l.title)}</a>` : S.solved[p.n] ? "Solved" : ""}</span></li>`;
  const probHead = (last) => `<div class="row head"><span>Done</span><span>Task</span><span>Difficulty</span><span>${last}</span></div>`;
  const wireProblems = (el, after) => { el.onchange = (e) => { const li = e.target.closest(".row"); if (!li) return; mark("solved", li.dataset.n, e.target.checked); if (e.target.checked) started(ALL.find((p) => p.n === li.dataset.n).l.id); after?.(); }; };

  function problems() {
    main.innerHTML = `<section class="wrap page"><h1>Practice</h1><p class="narrow">All ${ALL.length} tasks from the lessons, in order. Each one is checked on the page, and gets a tick when your code passes.</p>
      <form class="filters"><label for="f-q">Search<input id="f-q" type="search" placeholder="Task or lesson"></label>
      <label for="f-s">Stage<select id="f-s"><option value="">All</option>${STAGES.map((s, i) => `<option value="${i}">${s.name}</option>`).join("")}</select></label>
      <label for="f-d">Difficulty<select id="f-d"><option value="">All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
      <label for="f-t">Show<select id="f-t"><option value="">Everything</option><option value="todo">Not solved</option><option value="done">Solved</option></select></label></form><p id="f-n" role="status"></p><div class="table">${probHead("Lesson")}<ul id="list"></ul></div></section>`;
    const draw = () => { const q = $("#f-q").value.trim().toLowerCase(), s = $("#f-s").value, d = $("#f-d").value, t = $("#f-t").value;
      const L = ALL.filter((p) => (!q || `${p.n} ${p.title} ${p.l.title}`.toLowerCase().includes(q)) && (s === "" || p.l.stage === +s) && (!d || p.level === d) && (!t || (t === "todo" ? !S.solved[p.n] : S.solved[p.n])));
      $("#f-n").textContent = L.length ? `${L.length} task${L.length === 1 ? "" : "s"}, ${L.filter((p) => S.solved[p.n]).length} solved` : "No task matches. Try clearing a filter."; $("#list").innerHTML = L.map((p) => problemRow(p, 1)).join(""); };
    $(".filters").oninput = draw; $(".filters").onsubmit = (e) => e.preventDefault(); wireProblems($("#list")); draw();
  }

  function resources() {
    main.innerHTML = `<section class="wrap page"><h1>Links</h1><p class="narrow">Other free sites that are useful for learning about language models. The lessons link to specific pages on most of these. Some of them also sell paid courses, which you don't need.</p>
      ${LIBRARY.map(([g, L]) => `<div class="table res"><h2>${g}</h2><ul>${L.map(([n, u, d]) => `<li class="row"><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${d}</span></li>`).join("")}</ul></div>`).join("")}</section>`;
  }

  function playground() {
    main.innerHTML = `<section class="wrap page"><h1>Playground</h1><p class="narrow">Write any Python you like and run it. Your code is saved in this browser.</p><div id="play"></div></section>`;
    editor($("#play"), { key: "play", lines: 16, code: 'print("hello")' });
  }

  /* ---------- code editor ---------- */
  let editors = [];
  function editor(el, { code, pre, setup = "", key, ex, title, slow, limit = 10, solved }) {
    const full = helperCode(pre) + setup, parts = (pre || "").split(" ").filter(Boolean).map((k) => HELPERS[k]);
    el.classList.add("ed");
    el.innerHTML = `${title ? `<h2>${esc(title)}</h2>` : ""}<textarea spellcheck="false" aria-label="Python code">${esc(S.code[key] ?? code)}</textarea>
      <div class="bar">${ex ? `<button type="button" class="main" data-a="check">Check my answer</button><button type="button" data-a="run">Run</button>` : `<button type="button" class="main" data-a="run">Run</button>${slow ? "" : `<button type="button" data-a="trace">Step through</button>`}`}<button type="button" data-a="stop" hidden>Stop</button><button type="button" data-a="reset">Reset</button>${ex ? `<button type="button" data-a="hint">Hint</button><button type="button" data-a="sol">Solution</button>` : ""}</div>
      ${parts.length ? `<details class="pre"><summary>Already loaded: ${esc(parts.map((p) => p.what).join("; "))}. Show the code</summary><pre><code>${esc(parts.map((p) => p.show || p.code).join("\n"))}</code></pre></details>` : ""}<div class="out" role="status" aria-live="polite"></div>`;
    const ta = $("textarea", el), out = $(".out", el); let cm = null, lit = null;
    if (window.CodeMirror) { cm = CodeMirror.fromTextArea(ta, { mode: "python", lineNumbers: true, indentUnit: 4, viewportMargin: Infinity, extraKeys: { Tab: (c) => (c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ")), "Shift-Tab": (c) => c.indentSelection("subtract"), Esc: (c) => c.getInputField().blur(), "Ctrl-Enter": () => act(ex ? "check" : "run"), "Cmd-Enter": () => act(ex ? "check" : "run") } }); cm.getInputField().setAttribute("aria-label", "Python code. Press Escape to leave the editor."); editors.push(cm); }
    else ta.rows = code.split("\n").length + 1;
    const get = () => (cm ? cm.getValue() : ta.value), set = (v) => (cm ? cm.setValue(v) : (ta.value = v)), light = (n) => { if (!cm) return; if (lit !== null) cm.removeLineClass(lit, "background", "lit"); lit = n ? n - 1 : null; if (n) cm.addLineClass(lit, "background", "lit"); };
    let t; const keep = () => { light(0); clearTimeout(t); t = setTimeout(() => { if (get() === code) delete S.code[key]; else S.code[key] = get(); save(); }, 400); };
    cm ? cm.on("change", keep) : (ta.oninput = keep); (cm ? cm.getWrapperElement() : ta).addEventListener("focusin", () => Runner.watch(), { once: true });
    const err = (e) => (e ? `<div class="err"><b>${e.line ? `Line ${e.line}. ` : ""}${esc(e.text)}</b>${e.tip ? `<p>${esc(e.tip)}</p>` : ""}</div>` : "");
    const printed = (s) => (s ? `<pre>${esc(s)}</pre>` : "");
    const COL = ["var(--deep)", "var(--mid)", "var(--good)"];
    const chart = (p) => { const all = p.lines.flat().filter(Number.isFinite), lo = Math.min(...all), hi = Math.max(...all), y = (v) => 150 - 135 * (v - lo) / (hi - lo || 1);
      return all.length ? `<svg class="plot" viewBox="0 0 600 170" role="img" aria-label="Chart from ${lo.toFixed(2)} to ${hi.toFixed(2)}"><path d="M44 8V152H596" class="ax"/><text x="38" y="19" text-anchor="end">${hi.toFixed(2)}</text><text x="38" y="153" text-anchor="end">${lo.toFixed(2)}</text>${p.lines.map((L, i) => `<polyline style="stroke:${COL[i % 3]}" points="${L.map((v, k) => (Number.isFinite(v) ? `${(46 + 548 * k / Math.max(1, L.length - 1)).toFixed(1)},${y(v).toFixed(1)}` : "")).join(" ")}"/>`).join("")}</svg><p class="key">${p.labels.map((t, i) => `<span><i style="background:${COL[i % 3]}"></i>${esc(t)}</span>`).join("")}</p>` : ""; };
    const charts = (r) => (r.plots || []).map(chart).join("");
    async function act(a) {
      if (a === "stop") { Runner.stop(); return; }
      if (a === "hint") { out.innerHTML = `<p class="tip">${inline(ex.hint)}</p>`; return; }
      if (a === "sol") { out.innerHTML = `<p class="tip">One way to solve it:</p><pre><code>${esc(ex.sol)}</code></pre>`; return; }
      if (a === "reset") { set(code); delete S.code[key]; save(); out.innerHTML = ""; return; }
      const btns = $$(".bar button:not([data-a=stop])", el), halt = $("[data-a=stop]", el); btns.forEach((b) => { b.disabled = true; }); halt.hidden = false; light(0); let live = "";
      out.innerHTML = `<p class="wait">${Runner.isUp() ? "Running…" : "Starting Python. The first time takes a few seconds, because your browser downloads it (roughly 10 MB)."}</p>`;
      const r = await Runner.run(get(), { setup: full, mode: a === "trace" ? "trace" : "run", tests: a === "check" ? ex.tests : [], limit, say: a === "trace" ? null : (s) => { live += s; out.innerHTML = `<pre>${esc(live)}</pre><p class="wait">Running…</p>`; } }); Runner.watch(); halt.hidden = true; btns.forEach((b) => { b.disabled = false; });
      if (r.error?.line) light(r.error.line);
      if (a === "trace" && r.steps.length) return stepper(r);
      if (a === "check" && !r.error) { const ok = r.tests.every((x) => x.ok); if (ok && solved) solved(); else if (ok) { mark("ex", key, true); started(key.replace(/-ex$/, "")); const sel = $("#state"); if (sel) sel.value = state(key.replace(/-ex$/, "")); }
        out.innerHTML = `<p class="verdict ${ok ? "yes" : ""}">${ok ? "All tests pass." : `${r.tests.filter((x) => x.ok).length} of ${r.tests.length} tests pass.`}</p><ul class="tests">${r.tests.map((x) => `<li class="${x.ok ? "ok" : ""}"><b>${x.ok ? "Pass" : "Fail"}</b><div><code>${esc(x.expr)}</code>${x.ok ? "" : `<span>expected <code>${esc(x.want)}</code>, ${x.err ? `but it crashed: ${esc(x.err.text)}${x.err.line ? ` (line ${x.err.line})` : ""}` : `got <code>${esc(x.got)}</code>`}</span>`}</div></li>`).join("")}</ul>` + (r.out ? `<p>Printed:</p>${printed(r.out)}` : "") + charts(r); return; }
      out.innerHTML = printed(r.out) + charts(r) + err(r.error) + (!r.out && !r.error && !r.plots?.length ? `<p class="tip">It ran, but printed nothing. Use print() to see a value.</p>` : "");
    }
    function stepper(r) {
      let i = 0; const N = r.steps.length;
      out.innerHTML = `<div class="ctl"><button type="button" data-s="-1">Back</button><button type="button" class="main" data-s="1">Next step</button><input type="range" min="0" max="${N - 1}" value="0" aria-label="Step"><span></span></div><p class="note"></p><div class="vars"></div><div class="sofar"></div>${r.cut ? `<p class="tip">This program is long, so only the first ${N} steps are shown.</p>` : ""}`;
      const show = (k) => { i = Math.max(0, Math.min(N - 1, k)); const s = r.steps[i], old = new Map(r.steps[i - 1]?.vars || []); light(s.line); $("input", out).value = i; $(".ctl span", out).textContent = `${i + 1} of ${N}`;
        $(".note", out).innerHTML = (s.ret !== undefined ? `Line ${s.line} finished. <code>${esc(s.stack[s.stack.length - 1])}</code> returns <code>${esc(s.ret)}</code>.` : i === N - 1 && !r.cut ? "The program is finished." : `About to run line ${s.line}.`) + (s.stack.length > 1 ? ` <small>Inside: ${s.stack.map(esc).join(" → ")}</small>` : "");
        $(".vars", out).innerHTML = s.vars.length ? s.vars.map(([k2, v]) => `<div class="${old.get(k2) !== v ? "new" : ""}"><b>${esc(k2)}</b><span>${esc(v)}</span></div>`).join("") : "<i>No variables yet.</i>"; $(".sofar", out).innerHTML = printed(r.out.slice(0, s.out)) + (i === N - 1 ? err(r.error) : ""); };
      $(".ctl", out).onclick = (e) => { if (e.target.dataset.s) show(i + +e.target.dataset.s); }; $("input", out).oninput = (e) => show(+e.target.value); show(0);
    }
    $(".bar", el).onclick = (e) => { if (e.target.dataset.a) act(e.target.dataset.a); };
  }

  /* code that can't run on the page, such as PyTorch or terminal commands */
  function listing(el, c) {
    el.className = "ed";
    el.innerHTML = `<h2>${esc(c.t)}</h2><p class="where">Run this in ${esc(c.where)}. It can't run on this page.</p><pre class="cm-s-default"><code></code></pre><div class="bar"><button type="button" class="main">Copy</button></div><p class="tip" role="status"></p>`;
    const box = $("code", el), note = $(".tip", el); box.textContent = c.c;
    if (window.CodeMirror?.runMode && c.python !== false) CodeMirror.runMode(c.c, "python", box);
    $("button", el).onclick = () => { const pick = () => { getSelection().selectAllChildren(box); note.textContent = "Your browser blocked copying, so the code is selected. Copy it from there."; };
      navigator.clipboard ? navigator.clipboard.writeText(c.c).then(() => { note.textContent = "Copied."; }, pick) : pick(); };
  }

  /* ---------- lesson ---------- */
  let spy;
  function lessonPage(l) {
    const i = LESSONS.indexOf(l), prev = LESSONS[i - 1], next = LESSONS[i + 1], M = MORE[l.id], P = ALL.filter((p) => p.l === l), [vid, vt, vc] = M.v;
    const toc = [["idea", "Explanation"], ["code", l.code.length > 1 ? "Code examples" : "Code example"], l.spot && ["use", "When to use it"], ["traps", "Common mistakes"], ["quiz", l.quiz.length > 1 ? "Questions" : "Question"], ["try", "Exercise"], ["leet", "Practice"], ["more", "Resources"]].filter(Boolean);
    const h = (k) => `<h2 id="s-${k}">${esc(toc.find((t) => t[0] === k)[1])}</h2>`;
    main.innerHTML = `<div class="cols"><aside><button type="button" class="shut">Close</button><nav aria-label="Lessons">${STAGES.map((s, k) => `<details ${k === l.stage ? "open" : ""}><summary>${s.name}</summary><ol>${LESSONS.filter((x) => x.stage === k).map((x) => `<li><a data-id="${x.id}" href="#${x.id}" class="${state(x.id)}" ${x === l ? 'aria-current="page"' : ""}>${esc(x.title)}</a></li>`).join("")}</ol></details>`).join("")}</nav></aside>
    <article><button type="button" class="shut">All lessons</button><nav class="crumbs" aria-label="Breadcrumb"><span>${prev ? `<a href="#${prev.id}">‹ Prev</a>` : ""}</span><span><a href="#">Home</a> › <a href="#stage-${l.stage + 1}">${STAGES[l.stage].name}</a> <span class="last">› ${esc(l.title)}</span></span><span>${next ? `<a href="#${next.id}">Next ›</a>` : ""}</span></nav>
      <header class="title"><div><p class="count">Lesson ${i + 1} of ${LESSONS.length}, about ${l.mins} minutes</p><h1>${esc(l.title)}</h1></div><div class="stat"><span id="sm">${small(P)}</span><select id="state" aria-label="Lesson status"><option value="">Not started</option><option value="doing">In progress</option><option value="done">Completed</option></select></div></header>
      <p class="about">${esc(l.about)}</p>
      <nav class="toc" aria-label="On this page"><h2>On this page</h2><ul>${toc.map(([k, t]) => `<li><a href="#${l.id}" data-to="${k}">${esc(t)}</a></li>`).join("")}</ul></nav>
      <section>${h("idea")}${prose(l.body)}</section>
      <section>${h("code")}${l.code.map((_, k) => `<div data-ed="${k}"></div>`).join("")}</section>
      ${l.spot ? `<section>${h("use")}<ul>${l.spot.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>${l.cost ? `<p>Cost: ${inline(l.cost)}</p>` : ""}</section>` : ""}
      <section>${h("traps")}<ul>${l.traps.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>${!l.spot && l.cost ? `<p>Cost: ${inline(l.cost)}</p>` : ""}</section>
      <section>${h("quiz")}${l.quiz.map((q, k) => `<fieldset data-q="${k}"><legend>${inline(q.q)}</legend>${q.o.map((o, j) => `<button type="button" data-o="${j}">${inline(o)}</button>`).join("")}<p role="status"></p></fieldset>`).join("")}</section>
      <section>${h("try")}<div class="focus"><p>${inline(l.ex.p)}</p><div id="ex"></div></div></section>
      <section>${h("leet")}<div class="table">${probHead("")}<ul id="probs">${P.map((p) => problemRow(p)).join("")}</ul></div></section>
      <section>${h("more")}<div class="table res"><ul>${[["Video", `${vt} (${vc})`, YT + vid], ...M.links].map(([k, t, u]) => `<li class="row"><span>${esc(k)}</span><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></div>
      <div class="video"><button type="button" aria-label="Play video: ${esc(vt)}"><img src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt="" loading="lazy"><i></i></button></div></section>
      <footer class="end"><button type="button" class="btn dark" id="done"></button><p>${prev ? `<a href="#${prev.id}">‹ ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a href="#${next.id}">Next: ${esc(next.title)} ›</a>` : `<a href="#">All lessons</a>`}</p></footer></article></div>`;
    l.code.forEach((c, k) => c.where ? listing($(`[data-ed="${k}"]`), c) : editor($(`[data-ed="${k}"]`), { code: c.c, pre: c.pre, title: c.t, key: `${l.id}-${k}`, slow: c.slow, limit: c.limit }));
    editor($("#ex"), { code: l.ex.starter, pre: l.ex.pre, setup: l.ex.setup, ex: l.ex, key: `${l.id}-ex` });
    wireProblems($("#probs"), () => { $("#sm").innerHTML = small(P); sel.value = state(l.id); });
    const sel = $("#state"); sel.value = state(l.id); sel.onchange = () => { setState(l.id, sel.value); label(); };
    $$(".shut").forEach((b) => { b.onclick = () => document.body.classList.toggle("nav-open"); });
    spy?.disconnect(); spy = new IntersectionObserver((E) => { const on = E.filter((e) => e.isIntersecting)[0]; if (on) $$(".toc a").forEach((a) => a.classList.toggle("at", "s-" + a.dataset.to === on.target.querySelector("h2").id)); }, { rootMargin: "-90px 0px -65% 0px" }); $$("article>section").forEach((x) => spy.observe(x));
    $(".toc").onclick = (e) => { const k = e.target.dataset.to; if (k) { e.preventDefault(); $("#s-" + k).scrollIntoView(); } };
    $(".video button").onclick = () => { $(".video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1" title="${esc(vt)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; };
    $$("fieldset").forEach((f) => { const q = l.quiz[f.dataset.q]; f.onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; const ok = +b.dataset.o === q.a; $$("button", f).forEach((x) => { x.className = ""; }); b.className = ok ? "ok" : "bad"; $("p", f).innerHTML = ok ? `<b>Correct.</b> ${inline(q.w)}` : "No, try another one."; }; });
    const done = $("#done"), label = () => { done.textContent = S.done[l.id] ? "Completed. Undo?" : "Mark as completed"; }; label();
    done.onclick = () => { const was = S.done[l.id]; setState(l.id, was ? "" : "done"); if (!was) location.hash = next ? next.id : ""; else { label(); sel.value = ""; } };
  }

  /* ---------- one practice task ---------- */
  function taskPage(p) {
    const i = ALL.indexOf(p), prev = ALL[i - 1], next = ALL[i + 1];
    main.innerHTML = `<article class="task"><nav class="crumbs" aria-label="Breadcrumb"><span>${prev ? `<a href="${prev.url}">‹ Prev</a>` : ""}</span><span><a href="#practice">Practice</a> › <a href="#${p.l.id}">${esc(p.l.title)}</a></span><span>${next ? `<a href="${next.url}">Next ›</a>` : ""}</span></nav>
      <p class="count"><span class="${p.level}">${p.level}</span>${S.solved[p.n] ? ", solved" : ""}</p><h1>${esc(p.title)}</h1><p>${inline(p.x.p)}</p><div id="task"></div>
      <footer class="end"><p><a href="#${p.l.id}">‹ Back to ${esc(p.l.title)}</a>${next ? `<a href="${next.url}">Next: ${esc(next.title)} ›</a>` : `<a href="#practice">All tasks</a>`}</p></footer></article>`;
    editor($("#task"), { code: p.x.starter, pre: p.x.pre, setup: p.x.setup, ex: p.x, key: "do-" + p.n, solved: () => { mark("solved", p.n, true); started(p.l.id); $(".task .count").innerHTML = `<span class="${p.level}">${p.level}</span>, solved`; } });
  }

  /* ---------- routing ---------- */
  const PAGES = { "": home, practice: problems, resources, playground };
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)), l = LESSONS.find((x) => x.id === h), task = h.startsWith("do-") && ALL.find((p) => "do-" + p.n === h); editors = [];
    if (h === "main") return; const jump = /^stage-[1-7]$/.test(h) && h; $(".menu").open = false; document.body.className = "";
    const name = l ? "" : h in PAGES ? h : "";
    l ? lessonPage(l) : task ? taskPage(task) : PAGES[name]();
    document.title = (l ? l.title + " | " : task ? task.title + " | " : { practice: "Practice | ", resources: "Links | ", playground: "Playground | " }[name] || "") + "First Stop LLM";
    $$(".site nav a").forEach((a) => a.toggleAttribute("aria-current", !l && !task && a.getAttribute("href") === "#" + name)); scrollTo(0, 0); header(); if (jump) { const j = $("#" + jump); if (j.tagName === "DETAILS") j.open = true; j.scrollIntoView(); }
  }
  /* ---------- themes ---------- */
  const THEMES = [["light", "Light", "#fff"], ["dark", "Dark", "#17191d"], ["nord", "Nord", "#2e3440"], ["board", "Blackboard", "#23463b"]], root = document.documentElement;
  const showTheme = () => { $$(".theme button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === root.dataset.theme)); };
  if (!THEMES.some((t) => t[0] === root.dataset.theme)) root.dataset.theme = "light";
  $(".theme div").innerHTML = THEMES.map(([k, t, c]) => `<button type="button" data-t="${k}"><i style="background:${c}"></i>${t}</button>`).join("");
  $(".theme div").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; root.dataset.theme = b.dataset.t; try { localStorage.setItem(THEME, b.dataset.t); } catch {} showTheme(); $(".theme").open = false; };
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => { let t; try { t = localStorage.getItem(THEME); } catch {} if (!t) { root.dataset.theme = e.matches ? "dark" : "light"; showTheme(); } });
  document.addEventListener("click", (e) => { const m = $(".menu"); if (m.open && !m.contains(e.target)) m.open = false; });

  /* ---------- search ---------- */
  const box = $("dialog"), q = $("dialog input"), res = $("dialog ul"); let at = 0;
  const POOL = [...LESSONS.map((l, i) => ({ t: l.title, k: `${i + 1} ${l.title} ${l.about}`, s: `Lesson ${i + 1}`, u: "#" + l.id })), ...[["Practice", "practice"], ["Links", "resources"], ["Playground", "playground"]].map(([t, u]) => ({ t, k: t, s: "Page", u: "#" + u })), ...ALL.map((p) => ({ t: p.title, k: `${p.title} ${p.l.title}`, s: `Task, ${p.level}`, u: p.url }))];
  const hunt = () => { const w = q.value.toLowerCase().split(/\s+/).filter(Boolean), whole = w.join(" "), rank = (x) => (x.t.toLowerCase().startsWith(whole) ? 0 : x.t.toLowerCase().includes(whole) ? 1 : 2);
    const L = w.length ? POOL.filter((x) => w.every((y) => x.k.toLowerCase().includes(y))).sort((x, y) => rank(x) - rank(y)).slice(0, 20) : POOL.slice(0, LESSONS.length); at = 0;
    res.innerHTML = L.length ? L.map((x, i) => `<li><a href="${x.u}" class="${i ? "" : "at"}" ${x.out ? 'target="_blank" rel="noopener"' : ""}>${esc(x.t)}<span>${esc(x.s)}</span></a></li>`).join("") : "<p>Nothing found. Try a shorter word.</p>"; };
  const openSearch = () => { if (box.open) return; q.value = ""; hunt(); box.showModal(); q.focus(); };
  $(".find").onclick = openSearch; q.oninput = hunt; box.onclick = (e) => { if (e.target === box || e.target.closest("li a")) box.close(); };
  q.onkeydown = (e) => { const A = $$("a", res); if (e.key === "Enter") { e.preventDefault(); A[at]?.click(); } if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!A.length) return; A[at].classList.remove("at"); at = (at + (e.key === "ArrowDown" ? 1 : A.length - 1)) % A.length; A[at].classList.add("at"); A[at].scrollIntoView({ block: "nearest" }); } };
  addEventListener("keydown", (e) => { const typing = e.target.closest?.("input,textarea,select,.CodeMirror"); if ((e.key === "/" && !typing) || (e.key === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); } if (e.key === "Escape") document.body.classList.remove("nav-open"); });
  showTheme();
  addEventListener("hashchange", route); route();
}
