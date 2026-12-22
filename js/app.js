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
  const line = (s) => `--line:var(--l${s})`;
  const count = () => [LESSONS.filter((l) => S.done[l.id]).length, ALL.filter((p) => S.solved[p.n]).length];
  function header() { const [a, b] = count(); $("#tally").textContent = `${a}/${LESSONS.length} lessons, ${b}/${ALL.length} problems`; }

  /* ---------- the map ---------- */
  function drawMap(el) {
    const W = el.clientWidth, cur = nextUp().id; if (!W) return;
    let y = 0, out = "", lines = "", prev = null;
    const stop = (l, x, y0, label) => { const n = LESSONS.indexOf(l) + 1, ok = S.done[l.id];
      return `<a href="#${l.id}" class="stop${ok ? " ok" : ""}" style="${line(l.stage)}" aria-label="Lesson ${n}: ${esc(l.title)}${ok ? ", done" : l.id === cur ? ", up next" : ""}">${l.id === cur ? `<circle class="now" cx="${x}" cy="${y0}" r="23"/>` : ""}<circle class="dot" cx="${x}" cy="${y0}" r="14"/><text class="num" x="${x}" y="${y0 + 5}" text-anchor="middle">${ok ? "✓" : n}</text>${label}</a>`; };
    if (W < 700) {
      STAGES.forEach((s, i) => { const L = LESSONS.filter((l) => l.stage === i), top = y + 36; out += `<text class="sname" style="${line(i)}" x="58" y="${top}">${s.name}</text>`; y = top + 34;
        const y0 = y; L.forEach((l) => { out += stop(l, 28, y, `<text class="name" x="58" y="${y + 6}">${esc(l.title)}</text>`); y += 48; }); y -= 48; lines += `<path style="${line(i)}" d="M28 ${prev ?? y0}V${y}"/>`; prev = y; y += 24; });
      y += 10;
    } else {
      const m = 88, H = 128;
      STAGES.forEach((s, i) => { const L = LESSONS.filter((l) => l.stage === i), yy = 62 + i * H, back = i % 2, X = (k) => { const p = m + k * (W - 2 * m) / (L.length - 1); return back ? W - p : p; }, a = X(0), b = X(L.length - 1);
        if (i) { const o = back ? 94 : -94; lines += `<path style="${line(i)}" d="M${a} ${yy - H}C${a + o} ${yy - H} ${a + o} ${yy} ${a} ${yy}"/>`; }
        lines += `<path style="${line(i)}" d="M${a} ${yy}H${b}"/>`;
        out += `<text class="sname" style="${line(i)}" x="${back ? a + 14 : a - 14}" y="${yy - 31}" text-anchor="${back ? "end" : "start"}">${s.name}</text>`;
        L.forEach((l, k) => { const words = l.title.split(" "), rows = [""]; words.forEach((w) => { const r = rows.length - 1; if ((rows[r] + " " + w).trim().length <= 14) rows[r] = (rows[r] + " " + w).trim(); else rows.push(w); });
          out += stop(l, X(k), yy, `<text class="name" text-anchor="middle">${rows.filter(Boolean).map((r, j) => `<tspan x="${X(k)}" y="${yy + 34 + j * 15}">${esc(r)}</tspan>`).join("")}</text>`); });
        y = yy + 78; });
    }
    el.innerHTML = `<svg width="${W}" height="${y}" viewBox="0 0 ${W} ${y}"><g class="rail">${lines}</g>${out}</svg>`;
  }

  /* ---------- pages ---------- */
  let mapWatch;
  function home() {
    const [a, b] = count(), n = nextUp(), all = a === LESSONS.length;
    main.innerHTML = `<section class="hero"><div class="wrap"><div><h1>Learn DSA in Python, starting from zero</h1>
      <p>Data structures and algorithms in one place. Each lesson explains one idea, shows it moving, lets you run the code here, then sends you to the right LeetCode problems.</p>
      <p class="go"><a class="btn dark" href="#${n.id}">${all ? "Review the last lesson" : a ? "Continue: " + esc(n.title) : "Start with lesson 1"}</a><a class="btn line" href="#problems">See all ${ALL.length} problems</a></p></div>
      <dl><div><dt>Lessons</dt><dd>${a}<small> / ${LESSONS.length}</small></dd></div><div><dt>LeetCode solved</dt><dd>${b}<small> / ${ALL.length}</small></dd></div></dl></div></section>
    <section class="wrap"><nav id="map" aria-label="Roadmap of all lessons"></nav></section>
    <section class="tint"><div class="wrap two"><div><h2>What happens in a lesson</h2><ol class="how">
      <li><b>Read</b> a short explanation in plain words.</li><li><b>Watch</b> it move, and change the numbers yourself.</li><li><b>Run</b> the code, or step through it line by line.</li>
      <li><b>Check</b> yourself with a quiz and a small exercise that's tested for you.</li><li><b>Solve</b> the LeetCode problems, from easy to hard. You don't need all of them on the first round: two or three per lesson is enough to move on.</li></ol></div>
      <div><h2>How long will it take?</h2><label for="pace">I can practise</label> <select id="pace"><option value="30">30 minutes a day</option><option value="60" selected>1 hour a day</option><option value="90">1.5 hours a day</option><option value="120">2 hours a day</option></select>
      <p class="big" id="weeks"></p><p id="weeks-note"></p></div></div></section>
    <section class="wrap"><h2>Keep your progress</h2><p class="narrow">Your ticks and code are saved in this browser only. There's no account. To move to another device, copy your progress code and paste it there.</p>
      <p class="go"><button type="button" class="btn line" id="copy-save">Copy progress code</button></p>
      <form id="restore" class="inline"><label for="code-in">Paste a progress code</label><input id="code-in" autocomplete="off"><button class="btn line">Restore</button></form><p id="save-note" role="status"></p></section>`;
    const map = $("#map"); mapWatch?.disconnect(); let w = 0; mapWatch = new ResizeObserver(() => { if (map.clientWidth !== w) { w = map.clientWidth; drawMap(map); } }); mapWatch.observe(map); drawMap(map);
    const pace = () => { const mins = LESSONS.filter((l) => !S.done[l.id]).reduce((t, l) => t + l.mins * 1.5, 0), cost = { Easy: 20, Medium: 35, Hard: 50 }; const part = LESSONS.flatMap((l) => l.lc.slice(0, 3)).filter(([k]) => !S.solved[k]).reduce((t, [k]) => t + cost[PROBLEMS[k][2]], 0), full = ALL.filter((p) => !S.solved[p.n]).reduce((t, p) => t + cost[p.level], 0);
      const per = +$("#pace").value * 6, wk = (t) => Math.max(1, Math.ceil(t / per)), d = new Date(); d.setDate(d.getDate() + wk(mins + part) * 7);
      $("#weeks").textContent = `About ${wk(mins + part)} week${wk(mins + part) === 1 ? "" : "s"}`; $("#weeks-note").textContent = `That covers what's left of the lessons plus three problems each, six days a week. You'd finish around ${d.toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })}. All ${ALL.length} problems would take about ${wk(mins + full)} weeks. These are rough guesses, so go at your own speed.`; };
    $("#pace").onchange = pace; pace();
    const say = (t) => { $("#save-note").textContent = t; };
    $("#copy-save").onclick = () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); navigator.clipboard?.writeText(c).then(() => say("Copied. Paste it on your other device."), () => { $("#code-in").value = c; say("Copying was blocked, so the code is in the box. Copy it from there."); }) ?? (($("#code-in").value = c), say("Copy the code from the box.")); };
    $("#restore").onsubmit = (e) => { e.preventDefault(); try { load(JSON.parse(decodeURIComponent(escape(atob($("#code-in").value.trim()))))); save(); home(); $("#save-note").textContent = "Progress restored."; } catch { say("That code doesn't look right. Copy the whole thing and try again."); } };
  }

  const problemRow = (p, where) => `<li class="prob" data-n="${p.n}"><input type="checkbox" id="p${p.n}" ${S.solved[p.n] ? "checked" : ""} aria-label="Solved ${esc(p.title)}"><div><a href="${p.url}" target="_blank" rel="noopener">${p.n}. ${esc(p.title)}</a><span>${where ? `<a class="quiet" href="#${p.l.id}">${esc(p.l.title)}</a>` : esc(p.tip)}</span></div><em class="${p.level}">${p.level}</em><button type="button" class="redo" aria-pressed="${!!S.redo[p.n]}">Revisit</button></li>`;
  const wireProblems = (el, after) => { el.onchange = (e) => { const li = e.target.closest(".prob"); if (li) { mark("solved", li.dataset.n, e.target.checked); after?.(); } }; el.onclick = (e) => { if (e.target.className !== "redo") return; const n = e.target.closest(".prob").dataset.n, on = !S.redo[n]; mark("redo", n, on); e.target.setAttribute("aria-pressed", on); }; };

  function problems() {
    main.innerHTML = `<section class="wrap page"><h1>All ${ALL.length} LeetCode problems</h1><p class="narrow">In the order of the roadmap. All of them are free on LeetCode. Tick a problem when you've solved it, and press Revisit if you needed help.</p>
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
    main.innerHTML = `<section class="wrap page"><h1>Cheat sheet</h1><h2>Which pattern is it?</h2><p class="narrow">Find the clue in the problem, then try the pattern next to it.</p><ul class="clues">${CLUES.map(([c, p, id]) => `<li style="${line(LESSONS.find((l) => l.id === id).stage)}"><span>${c}</span><a href="#${id}">${p}</a></li>`).join("")}</ul>
      <h2>How fast must it be?</h2><p class="narrow">Look at the largest n in the constraints. These limits are rough guides.</p><div class="limits">${LIMITS.map(([n, o, h, w]) => `<div><b>n ${n}</b><span><i style="width:${w}%"></i></span><em>${o}. ${h}</em></div>`).join("")}</div>
      <h2>What Python operations cost</h2><div class="scroll"><table class="costs"><thead><tr><th>Type</th><th>Operation</th><th>Time</th></tr></thead><tbody>${COSTS.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <h2>Words you'll meet</h2><dl class="words">${WORDS.map(([w, d]) => `<div><dt>${w}</dt><dd>${d}</dd></div>`).join("")}</dl></section>`;
  }

  function resources() {
    main.innerHTML = `<section class="wrap page"><h1>The best free resources</h1><p class="narrow">Good places to learn DSA, sorted by what they're good at. You don't need them all. Each lesson already links the right page or video from these sites. The links open the owners' own websites, and a few of those also sell paid extras you can ignore.</p>
      ${LIBRARY.map(([g, intro, L], i) => `<div class="lib" style="${line(i)}"><div><h2>${g}</h2><p>${intro}</p></div><ul>${L.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${d}</span></li>`).join("")}</ul></div>`).join("")}</section>`;
  }

  function playground() {
    main.innerHTML = `<section class="wrap page"><h1>Playground</h1><p class="narrow">Write any Python here. Run it, or step through it to see each variable change. Your code stays saved in this browser.</p><div id="play"></div></section>`;
    editor($("#play"), { key: "play", lines: 16, code: `def greet(names):\n    out = []\n    for name in names:\n        out.append("Hello " + name)\n    return out\n\nfor line in greet(["Asha", "Ben"]):\n    print(line)` });
  }

  /* ---------- code editor ---------- */
  let editors = [];
  function editor(el, { code, pre, setup = "", key, ex, title }) {
    const full = (HELPERS[pre] || "") + setup;
    el.classList.add("ed");
    el.innerHTML = `${title ? `<h3>${esc(title)}</h3>` : ""}<textarea spellcheck="false" aria-label="Python code">${esc(S.code[key] ?? code)}</textarea>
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
      if (a === "sol") { out.innerHTML = `<p class="tip">One way to solve it. Read it, reset the editor, and write it again without looking.</p><pre><code>${esc(ex.sol)}</code></pre>`; return; }
      if (a === "reset") { set(code); delete S.code[key]; save(); out.innerHTML = ""; return; }
      const btns = $$(".bar button", el); btns.forEach((b) => { b.disabled = true; }); light(0);
      out.innerHTML = `<p class="wait">${Runner.isUp() ? "Running…" : "Starting Python. The first time takes a few seconds, because your browser downloads it (roughly 10 MB)."}</p>`;
      const r = await Runner.run(get(), full, a === "trace" ? "trace" : "run", a === "check" ? ex.tests : []); Runner.watch(); btns.forEach((b) => { b.disabled = false; });
      if (r.error?.line) light(r.error.line);
      if (a === "trace" && r.steps.length) return stepper(r);
      if (a === "check" && !r.error) { const ok = r.tests.every((x) => x.ok); if (ok) { mark("ex", key, true); }
        out.innerHTML = `<p class="verdict ${ok ? "yes" : ""}">${ok ? "All tests pass. Well done." : `${r.tests.filter((x) => x.ok).length} of ${r.tests.length} tests pass.`}</p><ul class="tests">${r.tests.map((x) => `<li class="${x.ok ? "ok" : ""}"><b>${x.ok ? "Pass" : "Fail"}</b><div><code>${esc(x.expr)}</code>${x.ok ? "" : `<span>expected <code>${esc(x.want)}</code>, ${x.err ? `but it crashed: ${esc(x.err.text)}${x.err.line ? ` (line ${x.err.line})` : ""}` : `got <code>${esc(x.got)}</code>`}</span>`}</div></li>`).join("")}</ul>` + (r.out ? `<p>Printed:</p>${printed(r.out)}` : ""); return; }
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
    const parts = [["idea", "Idea"], l.viz && ["see", "See it"], ["code", "Code"], ["video", "Video"], ["quiz", "Quiz"], ["try", "Your turn"], ["leet", "LeetCode"], ["more", "More"]].filter(Boolean);
    main.innerHTML = `<div class="lesson" style="${line(l.stage)}"><header class="top"><div class="wrap"><p>${STAGES[l.stage].name}, lesson ${i + 1} of ${LESSONS.length}, about ${l.mins} minutes</p><h1>${esc(l.title)}</h1><p class="hook">${inline(l.hook)}</p></div></header>
    <div class="wrap cols"><aside><nav aria-label="Lessons">${STAGES.map((s, k) => `<details style="${line(k)}" ${k === l.stage ? "open" : ""}><summary>${s.name}</summary>${LESSONS.filter((x) => x.stage === k).map((x) => `<a href="#${x.id}" class="${S.done[x.id] ? "ok" : ""}" ${x === l ? 'aria-current="page"' : ""}>${esc(x.title)}</a>`).join("")}</details>`).join("")}</nav></aside>
    <article><nav class="parts" aria-label="Parts of this lesson">${parts.map(([k, t]) => `<button type="button" data-to="${k}">${t}</button>`).join("")}</nav>
      <section id="s-idea"><h2>The idea</h2>${prose(l.body)}</section>
      ${l.viz ? `<section id="s-see"><h2>See it move</h2><div class="viz"></div></section>` : ""}
      <section id="s-code"><h2>Run the code</h2><p>Change anything you like. Breaking it is a good way to learn.</p>${l.code.map((_, k) => `<div data-ed="${k}"></div>`).join("")}</section>
      <section id="s-video"><h2>Watch someone explain it</h2><div class="video"><button type="button" aria-label="Play video: ${esc(vt)}"><img src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt="" loading="lazy"><i></i></button></div><p>${esc(vt)}, by ${esc(vc)}. <a href="${YT + vid}" target="_blank" rel="noopener">Open on YouTube</a></p></section>
      <section>${l.spot ? `<h2>When to use it</h2><ul>${l.spot.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>` : ""}${l.cost ? `<p class="cost"><b>Cost</b> ${inline(l.cost)}</p>` : ""}<h2>Common mistakes</h2><ul>${l.traps.map((x) => `<li>${inline(x)}</li>`).join("")}</ul></section>
      <section id="s-quiz"><h2>Quick check</h2>${l.quiz.map((q, k) => `<fieldset data-q="${k}"><legend>${inline(q.q)}</legend>${q.o.map((o, j) => `<button type="button" data-o="${j}">${inline(o)}</button>`).join("")}<p role="status"></p></fieldset>`).join("")}</section>
      <section id="s-try"><h2>Your turn</h2><p>${inline(l.ex.p)}</p><div id="ex"></div></section>
      <section id="s-leet"><h2>Now solve it on LeetCode</h2><p>Click a problem to open it, then tick it here. Start at the top. Two or three are enough for now, and the rest are good for review.</p><ul class="probs" id="probs">${P.map((p) => problemRow(p)).join("")}</ul></section>
      <section id="s-more"><h2>More free help on this topic</h2><ul class="links">${M.links.map(([k, t, u]) => `<li><b>${k}</b><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>
      <footer class="end"><button type="button" class="btn dark" id="done"></button><p>${prev ? `<a href="#${prev.id}">Back: ${esc(prev.title)}</a>` : ""}${next ? `<a href="#${next.id}">Next: ${esc(next.title)}</a>` : `<a href="#">Back to the roadmap</a>`}</p></footer></article></div></div>`;
    if (l.viz) VIZ.mount($(".viz"), l.viz);
    l.code.forEach((c, k) => editor($(`[data-ed="${k}"]`), { code: c.c, pre: c.pre, title: c.t, key: `${l.id}-${k}` }));
    editor($("#ex"), { code: l.ex.starter, pre: l.ex.pre, setup: l.ex.setup, ex: l.ex, key: `${l.id}-ex` });
    wireProblems($("#probs"));
    $(".parts").onclick = (e) => { const k = e.target.dataset.to; if (k) $("#s-" + k).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
    $(".video button").onclick = () => { $(".video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1" title="${esc(vt)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; };
    $$("fieldset").forEach((f) => { const q = l.quiz[f.dataset.q]; f.onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; const ok = +b.dataset.o === q.a; $$("button", f).forEach((x) => { x.className = ""; }); b.className = ok ? "ok" : "bad"; $("p", f).innerHTML = ok ? `<b>Right.</b> ${inline(q.w)}` : "<b>Not quite.</b> Have another go."; }; });
    const done = $("#done"), label = () => { done.textContent = S.done[l.id] ? "Lesson done. Undo?" : next ? "Mark as done and go on" : "Mark as done"; }; label();
    done.onclick = () => { const was = S.done[l.id]; mark("done", l.id, !was); if (!was) location.hash = next ? next.id : ""; else label(); };
  }

  /* ---------- routing ---------- */
  const PAGES = { "": home, problems, cheatsheet: cheats, resources, playground };
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)), l = LESSONS.find((x) => x.id === h); editors = [];
    if (h === "main") return;
    const name = l ? "" : h in PAGES ? h : "";
    l ? lessonPage(l) : PAGES[name]();
    document.title = (l ? l.title + " | " : { problems: "All problems | ", cheatsheet: "Cheat sheet | ", resources: "Free resources | ", playground: "Playground | " }[name] || "") + "First Stop DSA";
    $$(".site nav a").forEach((a) => a.toggleAttribute("aria-current", !l && a.getAttribute("href") === "#" + name)); scrollTo(0, 0); header();
  }
  addEventListener("hashchange", route); route();
}
