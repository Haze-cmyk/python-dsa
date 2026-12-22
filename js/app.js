{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $("main"), KEY = "first-stop-dsa";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  /* tiny markup: ~code~, **bold**, "- " lists, blank line = new paragraph */
  const inline = (s) => esc(s).replace(/~([^~]+)~/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const prose = (s) => s.split("\n\n").map((p) => {
    const lines = p.split("\n"), text = lines.filter((l) => !l.startsWith("- ")), items = lines.filter((l) => l.startsWith("- "));
    return (text.length ? `<p>${inline(text.join(" "))}</p>` : "") + (items.length ? `<ul>${items.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>` : "");
  }).join("");

  /* ---------- saved progress (this browser only) ---------- */
  const blank = { done: {}, solved: {}, redo: {}, ex: {}, code: {} };
  let S = structuredClone(blank);
  const load = (o) => { S = structuredClone(blank); for (const k in blank) if (o && typeof o[k] === "object" && o[k]) Object.assign(S[k], o[k]); };
  try { load(JSON.parse(localStorage.getItem(KEY))); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} header(); };
  const mark = (k, id, on) => { if (on) S[k][id] = 1; else delete S[k][id]; save(); };

  const ALL = LESSONS.flatMap((l) => l.lc.map(([n, tip]) => { const [title, slug, level] = PROBLEMS[n]; return { n, tip, title, level, l, url: `https://leetcode.com/problems/${slug}/` }; }));
  const nextUp = () => LESSONS.find((l) => !S.done[l.id]) || LESSONS[LESSONS.length - 1];
  const count = () => [LESSONS.filter((l) => S.done[l.id]).length, ALL.filter((p) => S.solved[p.n]).length];
  function header() { const [a, b] = count(); $("#tally").textContent = `${a}/${LESSONS.length} lessons, ${b}/${ALL.length} problems`; }

  /* ---------- pages ---------- */
  function home() {
    const [a, b] = count(), n = nextUp(), at = LESSONS.indexOf(n) + 1, all = a === LESSONS.length; let k = 0;
    main.innerHTML = `<div class="wrap home"><h1>Data structures and algorithms in Python</h1>
      <p>This course is for people who are new to DSA. It starts with Python variables and ends with dynamic programming, so it's fine if you've never written code before.</p>
      <p>Each lesson has a short explanation, code you can run and change on the page, and an exercise. After that there's a list of LeetCode problems on the same topic, starting with easier ones.</p>
      <p>If you already know Python, start from <a href="#leetcode-start">lesson 7</a>. You don't have to solve every problem the first time. Two or three per lesson is enough, and at about an hour a day that takes roughly 14 weeks.</p>
      <p><a class="btn dark" href="#${n.id}">${all ? "Open the last lesson" : a ? `Continue with lesson ${at}` : "Start lesson 1"}</a></p>
      ${a || b ? `<p>Done so far: ${a} of ${LESSONS.length} lessons, ${b} of ${ALL.length} problems.</p>` : ""}
      <h2>Lessons</h2><nav aria-label="Lessons">${STAGES.map((s, i) => { const L = LESSONS.filter((l) => l.stage === i), from = k + 1; k += L.length;
        return `<section class="part"><h3>${s.name}</h3><ol start="${from}">${L.map((l) => `<li class="${l === n && !all ? "now" : ""}"><a href="#${l.id}">${esc(l.title)}</a>${S.done[l.id] ? "<span>done</span>" : ""}</li>`).join("")}</ol></section>`; }).join("")}</nav>
      <details class="move"><summary>Move your progress to another device</summary><p>Your progress is saved in this browser. Copy the code below, open this page on the other device, and paste it in.</p>
      <p><button type="button" class="btn" id="copy-save">Copy code</button></p>
      <form id="restore" class="inline"><label for="code-in">Paste code</label><input id="code-in" autocomplete="off"><button class="btn">Restore</button></form><p id="save-note" role="status"></p></details></div>`;
    const say = (t) => { $("#save-note").textContent = t; };
    $("#copy-save").onclick = () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); navigator.clipboard?.writeText(c).then(() => say("Copied."), () => { $("#code-in").value = c; say("Your browser blocked copying. The code is in the box, so copy it from there."); }) ?? (($("#code-in").value = c), say("Copy the code from the box.")); };
    $("#restore").onsubmit = (e) => { e.preventDefault(); try { load(JSON.parse(decodeURIComponent(escape(atob($("#code-in").value.trim()))))); save(); home(); $(".move").open = true; $("#save-note").textContent = "Progress restored."; } catch { say("That code didn't work. Check that you copied all of it."); } };
  }

  const problemRow = (p, where) => `<li class="prob" data-n="${p.n}"><input type="checkbox" id="p${p.n}" ${S.solved[p.n] ? "checked" : ""} aria-label="Solved ${esc(p.title)}"><div><a href="${p.url}" target="_blank" rel="noopener">${p.n}. ${esc(p.title)}</a><span>${where ? `<a class="quiet" href="#${p.l.id}">${esc(p.l.title)}</a>` : esc(p.tip)}</span></div><em class="${p.level}">${p.level}</em><button type="button" class="redo" aria-pressed="${!!S.redo[p.n]}">Revisit</button></li>`;
  const wireProblems = (el, after) => { el.onchange = (e) => { const li = e.target.closest(".prob"); if (li) { mark("solved", li.dataset.n, e.target.checked); after?.(); } }; el.onclick = (e) => { if (e.target.className !== "redo") return; const n = e.target.closest(".prob").dataset.n, on = !S.redo[n]; mark("redo", n, on); e.target.setAttribute("aria-pressed", on); }; };

  function problems() {
    main.innerHTML = `<section class="wrap page"><h1>LeetCode problems</h1><p class="narrow">All ${ALL.length} problems from the lessons, in order. They're all free on LeetCode. Tick the ones you've solved. Press Revisit on any you needed help with.</p>
      <form class="filters"><label for="f-q">Search<input id="f-q" type="search" placeholder="Name, number or lesson"></label>
      <label for="f-s">Stage<select id="f-s"><option value="">All</option>${STAGES.map((s, i) => `<option value="${i}">${s.name}</option>`).join("")}</select></label>
      <label for="f-d">Difficulty<select id="f-d"><option value="">All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
      <label for="f-t">Show<select id="f-t"><option value="">Everything</option><option value="todo">Not solved</option><option value="done">Solved</option><option value="redo">Revisit</option></select></label></form><p id="f-n" role="status"></p><ul class="probs" id="list"></ul></section>`;
    const draw = () => { const q = $("#f-q").value.trim().toLowerCase(), s = $("#f-s").value, d = $("#f-d").value, t = $("#f-t").value;
      const L = ALL.filter((p) => (!q || `${p.n} ${p.title} ${p.l.title}`.toLowerCase().includes(q)) && (s === "" || p.l.stage === +s) && (!d || p.level === d) && (!t || (t === "todo" ? !S.solved[p.n] : t === "done" ? S.solved[p.n] : S.redo[p.n])));
      $("#f-n").textContent = L.length ? `${L.length} problem${L.length === 1 ? "" : "s"}, ${L.filter((p) => S.solved[p.n]).length} solved` : "No problem matches. Try clearing a filter."; $("#list").innerHTML = L.map((p) => problemRow(p, 1)).join(""); };
    $(".filters").oninput = draw; $(".filters").onsubmit = (e) => e.preventDefault(); wireProblems($("#list")); draw();
  }

  function cheats() {
    main.innerHTML = `<section class="wrap page"><h1>Cheat sheet</h1><h2>Which pattern is it?</h2><p class="narrow">Find the clue in the problem, then try the pattern next to it.</p><ul class="clues">${CLUES.map(([c, p, id]) => `<li><span>${c}</span><a href="#${id}">${p}</a></li>`).join("")}</ul>
      <h2>How fast must it be?</h2><p class="narrow">Look at the largest n in the constraints. These limits are rough guides.</p><div class="limits">${LIMITS.map(([n, o, h, w]) => `<div><b>n ${n}</b><span><i style="width:${w}%"></i></span><em>${o}. ${h}</em></div>`).join("")}</div>
      <h2>What Python operations cost</h2><div class="scroll"><table class="costs"><thead><tr><th>Type</th><th>Operation</th><th>Time</th></tr></thead><tbody>${COSTS.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <h2>Words you'll meet</h2><dl class="words">${WORDS.map(([w, d]) => `<div><dt>${w}</dt><dd>${d}</dd></div>`).join("")}</dl></section>`;
  }

  function resources() {
    main.innerHTML = `<section class="wrap page"><h1>Links</h1><p class="narrow">Other free sites that are useful for DSA. The lessons link to specific pages on most of these. Some of them also sell paid courses, which you don't need.</p>
      ${LIBRARY.map(([g, L]) => `<div class="lib"><h2>${g}</h2><ul>${L.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${d}</span></li>`).join("")}</ul></div>`).join("")}</section>`;
  }

  function playground() {
    main.innerHTML = `<section class="wrap page"><h1>Playground</h1><p class="narrow">An empty editor for trying things out. Your code is saved in this browser.</p><div id="play"></div></section>`;
    editor($("#play"), { key: "play", lines: 16, code: `def greet(names):\n    out = []\n    for name in names:\n        out.append("Hello " + name)\n    return out\n\nfor line in greet(["Asha", "Ben"]):\n    print(line)` });
  }

  /* ---------- code editor ---------- */
  let editors = [];
  function editor(el, { code, pre, setup = "", key, ex, title }) {
    const full = (HELPERS[pre] || "") + setup;
    el.classList.add("ed");
    el.innerHTML = `${title ? `<h2>${esc(title)}</h2>` : ""}<textarea spellcheck="false" aria-label="Python code">${esc(S.code[key] ?? code)}</textarea>
      <div class="bar">${ex ? `<button type="button" class="main" data-a="check">Check my answer</button><button type="button" data-a="run">Run</button>` : `<button type="button" class="main" data-a="run">Run</button><button type="button" data-a="trace">Step through</button>`}<button type="button" data-a="reset">Reset</button>${ex ? `<button type="button" data-a="hint">Hint</button><button type="button" data-a="sol">Solution</button>` : ""}</div>
      ${pre ? `<details class="pre"><summary>${pre === "list" ? "ListNode, build() and to_list()" : "TreeNode and tree()"} are already loaded. Show the code</summary><pre><code>${esc(HELPERS[pre])}</code></pre></details>` : ""}<div class="out" role="status" aria-live="polite"></div>`;
    const ta = $("textarea", el), out = $(".out", el); let cm = null, lit = null;
    if (window.CodeMirror) { cm = CodeMirror.fromTextArea(ta, { mode: "python", lineNumbers: true, indentUnit: 4, viewportMargin: Infinity, extraKeys: { Tab: (c) => (c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ")), "Shift-Tab": (c) => c.indentSelection("subtract"), Esc: (c) => c.getInputField().blur(), "Ctrl-Enter": () => act(ex ? "check" : "run"), "Cmd-Enter": () => act(ex ? "check" : "run") } }); cm.getInputField().setAttribute("aria-label", "Python code. Press Escape to leave the editor."); editors.push(cm); }
    else ta.rows = code.split("\n").length + 1;
    const get = () => (cm ? cm.getValue() : ta.value), set = (v) => (cm ? cm.setValue(v) : (ta.value = v)), light = (n) => { if (!cm) return; if (lit !== null) cm.removeLineClass(lit, "background", "lit"); lit = n ? n - 1 : null; if (n) cm.addLineClass(lit, "background", "lit"); };
    let t; const keep = () => { light(0); clearTimeout(t); t = setTimeout(() => { if (get() === code) delete S.code[key]; else S.code[key] = get(); save(); }, 400); };
    cm ? cm.on("change", keep) : (ta.oninput = keep); (cm ? cm.getWrapperElement() : ta).addEventListener("focusin", () => Runner.watch(), { once: true });
    const err = (e) => (e ? `<div class="err"><b>${e.line ? `Line ${e.line}. ` : ""}${esc(e.text)}</b>${e.tip ? `<p>${esc(e.tip)}</p>` : ""}</div>` : "");
    const printed = (s) => (s ? `<pre>${esc(s)}</pre>` : "");
    async function act(a) {
      if (a === "hint") { out.innerHTML = `<p class="tip">${inline(ex.hint)}</p>`; return; }
      if (a === "sol") { out.innerHTML = `<p class="tip">One way to solve it:</p><pre><code>${esc(ex.sol)}</code></pre>`; return; }
      if (a === "reset") { set(code); delete S.code[key]; save(); out.innerHTML = ""; return; }
      const btns = $$(".bar button", el); btns.forEach((b) => { b.disabled = true; }); light(0);
      out.innerHTML = `<p class="wait">${Runner.isUp() ? "Running…" : "Starting Python. The first time takes a few seconds, because your browser downloads it (roughly 10 MB)."}</p>`;
      const r = await Runner.run(get(), full, a === "trace" ? "trace" : "run", a === "check" ? ex.tests : []); Runner.watch(); btns.forEach((b) => { b.disabled = false; });
      if (r.error?.line) light(r.error.line);
      if (a === "trace" && r.steps.length) return stepper(r);
      if (a === "check" && !r.error) { const ok = r.tests.every((x) => x.ok); if (ok) { mark("ex", key, true); }
        out.innerHTML = `<p class="verdict ${ok ? "yes" : ""}">${ok ? "All tests pass." : `${r.tests.filter((x) => x.ok).length} of ${r.tests.length} tests pass.`}</p><ul class="tests">${r.tests.map((x) => `<li class="${x.ok ? "ok" : ""}"><b>${x.ok ? "Pass" : "Fail"}</b><div><code>${esc(x.expr)}</code>${x.ok ? "" : `<span>expected <code>${esc(x.want)}</code>, ${x.err ? `but it crashed: ${esc(x.err.text)}${x.err.line ? ` (line ${x.err.line})` : ""}` : `got <code>${esc(x.got)}</code>`}</span>`}</div></li>`).join("")}</ul>` + (r.out ? `<p>Printed:</p>${printed(r.out)}` : ""); return; }
      out.innerHTML = printed(r.out) + err(r.error) + (!r.out && !r.error ? `<p class="tip">It ran, but printed nothing. Use print() to see a value.</p>` : "");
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

  /* ---------- lesson ---------- */
  function lessonPage(l) {
    const i = LESSONS.indexOf(l), prev = LESSONS[i - 1], next = LESSONS[i + 1], M = MORE[l.id], P = ALL.filter((p) => p.l === l), [vid, vt, vc] = M.v;
    main.innerHTML = `<div class="wrap cols"><aside><nav aria-label="Lessons">${STAGES.map((s, k) => `<details ${k === l.stage ? "open" : ""}><summary>${s.name}</summary>${LESSONS.filter((x) => x.stage === k).map((x) => `<a href="#${x.id}" class="${S.done[x.id] ? "ok" : ""}" ${x === l ? 'aria-current="page"' : ""}>${esc(x.title)}</a>`).join("")}</details>`).join("")}</nav></aside>
    <article><h1>${i + 1}. ${esc(l.title)}</h1><p class="meta">About ${l.mins} minutes. Skip to the <a href="#" data-to="try">exercise</a>, <a href="#" data-to="leet">LeetCode problems</a> or <a href="#" data-to="more">video</a>.</p>
      <section>${prose(l.body)}</section>
      ${l.viz ? `<section><div class="viz"></div></section>` : ""}
      <section>${l.code.map((_, k) => `<div data-ed="${k}"></div>`).join("")}</section>
      <section>${l.spot ? `<h2>When to use it</h2><ul>${l.spot.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>` : ""}${l.cost ? `<p>Cost: ${inline(l.cost)}</p>` : ""}<h2>Common mistakes</h2><ul>${l.traps.map((x) => `<li>${inline(x)}</li>`).join("")}</ul></section>
      <section>${`<h2>${l.quiz.length > 1 ? "Questions" : "Question"}</h2>`}${l.quiz.map((q, k) => `<fieldset data-q="${k}"><legend>${inline(q.q)}</legend>${q.o.map((o, j) => `<button type="button" data-o="${j}">${inline(o)}</button>`).join("")}<p role="status"></p></fieldset>`).join("")}</section>
      <section id="s-try"><h2>Exercise</h2><p>${inline(l.ex.p)}</p><div id="ex"></div></section>
      <section id="s-leet"><h2>LeetCode problems</h2><ul class="probs" id="probs">${P.map((p) => problemRow(p)).join("")}</ul></section>
      <section id="s-more"><h2>Video and further reading</h2><div class="video"><button type="button" aria-label="Play video: ${esc(vt)}"><img src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt="" loading="lazy"><i></i></button></div><p><a href="${YT + vid}" target="_blank" rel="noopener">${esc(vt)}</a> by ${esc(vc)}</p><ul>${M.links.map(([k, t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a> (${esc(k.toLowerCase())})</li>`).join("")}</ul></section>
      <footer class="end"><button type="button" class="btn dark" id="done"></button><p>${prev ? `<a href="#${prev.id}">Previous: ${esc(prev.title)}</a>` : ""}${next ? `<a href="#${next.id}">Next: ${esc(next.title)}</a>` : `<a href="#">All lessons</a>`}</p></footer></article></div>`;
    if (l.viz) VIZ.mount($(".viz"), l.viz);
    l.code.forEach((c, k) => editor($(`[data-ed="${k}"]`), { code: c.c, pre: c.pre, title: c.t, key: `${l.id}-${k}` }));
    editor($("#ex"), { code: l.ex.starter, pre: l.ex.pre, setup: l.ex.setup, ex: l.ex, key: `${l.id}-ex` });
    wireProblems($("#probs"));
    $(".meta").onclick = (e) => { const k = e.target.dataset.to; if (k) { e.preventDefault(); $("#s-" + k).scrollIntoView(); } };
    $(".video button").onclick = () => { $(".video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1" title="${esc(vt)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; };
    $$("fieldset").forEach((f) => { const q = l.quiz[f.dataset.q]; f.onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; const ok = +b.dataset.o === q.a; $$("button", f).forEach((x) => { x.className = ""; }); b.className = ok ? "ok" : "bad"; $("p", f).innerHTML = ok ? `<b>Correct.</b> ${inline(q.w)}` : "No, try another one."; }; });
    const done = $("#done"), label = () => { done.textContent = S.done[l.id] ? "Done. Undo?" : next ? "Mark as done" : "Mark as done"; }; label();
    done.onclick = () => { const was = S.done[l.id]; mark("done", l.id, !was); if (!was) location.hash = next ? next.id : ""; else label(); };
  }

  /* ---------- routing ---------- */
  const PAGES = { "": home, problems, cheatsheet: cheats, resources, playground };
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)), l = LESSONS.find((x) => x.id === h); editors = [];
    if (h === "main") return;
    const name = l ? "" : h in PAGES ? h : "";
    l ? lessonPage(l) : PAGES[name]();
    document.title = (l ? l.title + " | " : { problems: "Problems | ", cheatsheet: "Cheat sheet | ", resources: "Links | ", playground: "Playground | " }[name] || "") + "First Stop DSA";
    $$(".site nav a").forEach((a) => a.toggleAttribute("aria-current", !l && a.getAttribute("href") === "#" + name)); scrollTo(0, 0); header();
  }
  addEventListener("hashchange", route); route();
}
