/* Visualizers. Each entry in VIZ has a title, inputs, and run(values) that returns a list of frames.
   A frame may hold: note, arr (rows of cells), box (stack, queue, map), g (nodes and edges), grid, iv (intervals).
   Cell states: on = looking at it now, in = inside the range, ok = finished or found, no = ruled out. */
const VIZ = {};
{
  const nums = (s, max = 12) => (String(s).match(/-?\d+/g) || []).slice(0, max).map(Number);
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const span = (a, b, c) => Object.fromEntries(Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => [a + i, c]));
  const film = () => { const F = []; return [F, (o) => F.push(JSON.parse(JSON.stringify(o)))]; };

  /* Tree layout. A node is {v, k: [children]}; a missing left child is null. */
  const layout = (root, H = 62) => {
    const list = []; let leaf = 0;
    const walk = (n, d) => {
      const kids = n.k || [], two = n.bin; n.d = d; list.push(n);
      if (two) { if (kids[0]) walk(kids[0], d + 1); n.x = leaf++; if (kids[1]) walk(kids[1], d + 1); }
      else if (!kids.length) n.x = leaf++;
      else { kids.forEach((c) => walk(c, d + 1)); n.x = (kids[0].x + kids[kids.length - 1].x) / 2; }
    };
    if (root) walk(root, 0);
    const w = Math.min(560, leaf * 64), pad = (600 - w) / 2;
    list.forEach((n) => { n.px = leaf < 2 ? 300 : pad + 30 + n.x * (w - 60) / (leaf - 1); n.py = 28 + n.d * H; });
    return list;
  };
  const treeG = (root, st = {}, lab = {}) => {
    const l = layout(root); l.forEach((n, i) => { n.i = n.id ?? i; });
    return { h: 56 + Math.max(0, ...l.map((n) => n.d)) * 62, n: l.map((n) => ({ id: n.i, x: n.px, y: n.py, t: n.v, s: st[n.i], u: lab[n.i] })),
      e: l.flatMap((n) => (n.k || []).filter(Boolean).map((c) => ({ a: n.i, b: c.i, t: c.e }))) };
  };
  const bin = (v, l, r, id) => ({ v, id: id ?? v, bin: 1, k: [l || null, r || null] });
  const sample = () => bin(8, bin(3, bin(1), bin(6)), bin(10, null, bin(14)));

  VIZ.insert = { title: "Insert into an array", ins: [["a", "List", "4 8 15 16 23"], ["i", "At index", "1"], ["v", "Value", "7"]], run(p) {
    const a = nums(p.a, 10), i = nums(p.i)[0], v = nums(p.v)[0], [F, f] = film();
    need(a.length, "Type some numbers."); need(i >= 0 && i <= a.length, `Index must be 0 to ${a.length}.`); need(v !== undefined, "Type a value.");
    const c = [...a, ""];
    f({ arr: [{ cells: c, st: { [i]: "on" }, ptr: { [i]: "here" } }], note: `We want ${v} at index ${i}. Everything from there on must move right first.` });
    for (let j = a.length; j > i; j--) { c[j] = c[j - 1]; c[j - 1] = ""; f({ arr: [{ cells: c, st: { [j]: "on", ...span(j + 1, a.length, "in") } }], note: `Move ${c[j]} from index ${j - 1} to ${j}.` }); }
    c[i] = v; f({ arr: [{ cells: c, st: { ...span(i + 1, a.length, "in"), [i]: "ok" } }], note: `Done after ${a.length - i} moves. Inserting at the front would need ${a.length}, at the end 0.` });
    return F; } };

  VIZ.twosum = { title: "Find two numbers that add up to the target", ins: [["a", "List", "4 11 2 7 15"], ["t", "Target", "9"]], run(p) {
    const a = nums(p.a, 10), t = nums(p.t)[0], [F, f] = film(), m = {}; need(a.length > 1 && t !== undefined, "Type at least two numbers and a target.");
    const box = () => [{ name: "Seen so far (value: index)", items: Object.entries(m).sort((x, y) => x[1] - y[1]).map(([k, v]) => `${k}: ${v}`) }];
    for (let i = 0; i < a.length; i++) {
      const w = t - a[i], hit = m[w] !== undefined;
      f({ arr: [{ cells: a, st: { ...span(0, i - 1, "in"), [i]: "on" }, ptr: { [i]: "i" } }], box: box(), note: `At ${a[i]}. The partner must be ${t} - ${a[i]} = ${w}. ${hit ? "It's in the dictionary!" : "Not seen yet, so store " + a[i] + "."}` });
      if (hit) { f({ arr: [{ cells: a, st: { [m[w]]: "ok", [i]: "ok" } }], box: box(), note: `Found: indexes ${m[w]} and ${i}. One pass, no inner loop.` }); return F; }
      m[a[i]] = i;
    }
    f({ arr: [{ cells: a, st: span(0, a.length, "no") }], box: box(), note: "No pair adds up to the target." }); return F; } };

  VIZ.prefix = { title: "Build a prefix array, then answer a range", ins: [["a", "List", "3 1 4 1 5"], ["l", "From index", "1"], ["r", "To index", "3"]], run(p) {
    const a = nums(p.a, 9), l = nums(p.l)[0], r = nums(p.r)[0], [F, f] = film(), q = [0];
    need(a.length, "Type some numbers."); need(l >= 0 && r >= l && r < a.length, `Use 0 ≤ from ≤ to ≤ ${a.length - 1}.`);
    f({ arr: [{ name: "nums", cells: a }, { name: "prefix", cells: q }], note: "Start with 0: the sum of no numbers." });
    a.forEach((x, i) => { q.push(q[i] + x); f({ arr: [{ name: "nums", cells: a, st: { [i]: "on" } }, { name: "prefix", cells: q, st: { [i]: "in", [i + 1]: "on" } }], note: `${q[i]} + ${x} = ${q[i + 1]}` }); });
    f({ arr: [{ name: "nums", cells: a, st: span(l, r, "ok") }, { name: "prefix", cells: q, st: { [l]: "on", [r + 1]: "on" } }], note: `Sum of indexes ${l} to ${r} = prefix[${r + 1}] - prefix[${l}] = ${q[r + 1]} - ${q[l]} = ${q[r + 1] - q[l]}. One subtraction.` }); return F; } };

  VIZ.sort = { title: "Sort the bars", ins: [["a", "List", "5 2 9 1 6 3"], ["how", "Method", "Insertion sort", ["Insertion sort", "Merge sort"]]], run(p) {
    const a = nums(p.a, 10).map(Math.abs), [F, f] = film(); need(a.length > 1, "Type at least two numbers."); const L = a.length; let moves = 0;
    if (p.how === "Insertion sort") {
      f({ arr: [{ bars: 1, cells: a, st: { 0: "in" } }], note: "The first card alone is already sorted." });
      for (let i = 1; i < L; i++) { let j = i; f({ arr: [{ bars: 1, cells: a, st: { ...span(0, i - 1, "in"), [i]: "on" } }], note: `Take ${a[i]} and slide it left to its place.` });
        while (j > 0 && a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; j--; moves++; f({ arr: [{ bars: 1, cells: a, st: { ...span(0, i, "in"), [j]: "on" } }], note: `${a[j + 1]} is larger than ${a[j]}, so they swap.` }); } }
      f({ arr: [{ bars: 1, cells: a, st: span(0, L - 1, "ok") }], note: `Sorted with ${moves} swaps. In the worst case that grows like n².` });
    } else {
      const go = (lo, hi) => { if (hi - lo < 1) return; const m = (lo + hi) >> 1;
        f({ arr: [{ bars: 1, cells: a, st: { ...span(lo, m, "in"), ...span(m + 1, hi, "on") } }], note: `Split indexes ${lo} to ${hi} into two halves.` }); go(lo, m); go(m + 1, hi);
        const x = a.slice(lo, m + 1), y = a.slice(m + 1, hi + 1), out = []; while (x.length && y.length) out.push(x[0] <= y[0] ? x.shift() : y.shift());
        out.push(...x, ...y); out.forEach((v, i) => { a[lo + i] = v; }); f({ arr: [{ bars: 1, cells: a, st: span(lo, hi, "ok") }], note: `Merge the two halves: ${out.join(", ")}` }); };
      f({ arr: [{ bars: 1, cells: a }], note: "Keep splitting in half until single items remain, then merge back." }); go(0, L - 1);
    } return F; } };

  VIZ.twoptr = { title: "Close in on a pair", ins: [["a", "List", "1 3 5 9 12 15"], ["t", "Target", "14"]], run(p) {
    const a = nums(p.a, 11).sort((x, y) => x - y), t = nums(p.t)[0], [F, f] = film(); need(a.length > 1 && t !== undefined, "Type at least two numbers and a target.");
    let l = 0, r = a.length - 1; while (l < r) { const s = a[l] + a[r], st = { ...span(0, l - 1, "no"), ...span(r + 1, a.length - 1, "no"), [l]: "on", [r]: "on" }, ptr = { [l]: "left", [r]: "right" };
      if (s === t) { f({ arr: [{ cells: a, st: { ...st, [l]: "ok", [r]: "ok" }, ptr }], note: `${a[l]} + ${a[r]} = ${t}. Found it.` }); return F; }
      f({ arr: [{ cells: a, st, ptr }], note: `${a[l]} + ${a[r]} = ${s}, too ${s < t ? "small" : "big"}. ` + (s < t ? `${a[l]} can't work with anything smaller than ${a[r]} either, so move left.` : `${a[r]} can't work with anything bigger than ${a[l]} either, so move right.`) }); s < t ? l++ : r--; }
    f({ arr: [{ cells: a, st: span(0, a.length, "no") }], note: "The pointers met. No pair exists." }); return F; } };

  VIZ.window = { title: "Longest stretch without repeats", ins: [["s", "Text", "abcacdb"]], run(p) {
    const s = p.s.trim().slice(0, 12), [F, f] = film(); need(s, "Type some letters."); const set = new Set(); let l = 0, best = 0, at = 0;
    const show = (r, note, hot) => f({ arr: [{ cells: [...s], st: { ...span(0, l - 1, "no"), ...span(l, r, "in"), ...hot }, ptr: l === r ? { [l]: "l, r" } : { [l]: "left", [r]: "right" } }], box: [{ name: "Inside the window", items: [...set] }, { name: "Best", items: [String(best)] }], note });
    for (let r = 0; r < s.length; r++) { while (set.has(s[r])) { show(r, `"${s[r]}" is already inside. Drop "${s[l]}" and move left.`, { [r]: "on" }); set.delete(s[l]); l++; }
      set.add(s[r]); if (r - l + 1 > best) { best = r - l + 1; at = l; } show(r, `"${s[r]}" fits. The window has length ${r - l + 1}.`, { [r]: "on" }); }
    f({ arr: [{ cells: [...s], st: span(at, at + best - 1, "ok") }], box: [{ name: "Best", items: [String(best)] }], note: `The answer is "${s.slice(at, at + best)}" with length ${best}.` }); return F; } };

  VIZ.bsearch = { title: "Halve the list each time", ins: [["a", "List", "2 5 8 12 16 23 38 56 72 91"], ["t", "Target", "23"]], run(p) {
    const a = nums(p.a, 12).sort((x, y) => x - y), t = nums(p.t)[0], [F, f] = film(); need(a.length && t !== undefined, "Type a list and a target.");
    let lo = 0, hi = a.length - 1, n = 0; while (lo <= hi) { const m = (lo + hi) >> 1, L = {}; n++; for (const [i, w] of [[lo, "lo"], [m, "mid"], [hi, "hi"]]) L[i] = L[i] ? L[i] + " " + w : w;
      const st = { ...span(0, a.length - 1, "no"), ...span(lo, hi, "in"), [m]: a[m] === t ? "ok" : "on" };
      f({ arr: [{ cells: a, st, ptr: L }], note: a[m] === t ? `${a[m]} is the target. Found after ${n} look${n > 1 ? "s" : ""}.` : `${a[m]} is too ${a[m] < t ? "small, so drop it and everything left of it" : "big, so drop it and everything right of it"}.` });
      if (a[m] === t) return F; a[m] < t ? lo = m + 1 : hi = m - 1; }
    f({ arr: [{ cells: a, st: span(0, a.length - 1, "no") }], note: `lo passed hi, so ${t} isn't here. Only ${n} looks were needed.` }); return F; } };

  VIZ.koko = { title: "Find the slowest speed that works", ins: [["a", "Jobs (pages)", "3 6 7 11"], ["h", "Hours", "8"]], run(p) {
    const a = nums(p.a, 8).filter((x) => x > 0), h = nums(p.h)[0], [F, f] = film(), mx = Math.max(...a); need(a.length, "Type some jobs."); need(h >= a.length, `Needs at least ${a.length} hours, one per job.`); need(mx <= 16, "Use jobs of at most 16 pages so the speeds fit on screen.");
    let lo = 1, hi = mx; const sp = Array.from({ length: mx }, (_, i) => i + 1), st = {};
    while (lo < hi) { const m = (lo + hi) >> 1, need_ = a.map((x) => Math.ceil(x / m)), tot = need_.reduce((x, y) => x + y), ok = tot <= h;
      f({ arr: [{ name: "Possible speeds", cells: sp, st: { ...st, ...span(lo - 1, hi - 1, "in"), [m - 1]: "on" } }, { name: `Hours per job at speed ${m}`, cells: need_ }], note: `Speed ${m} needs ${need_.join(" + ")} = ${tot} hours. ${ok ? "Works. Try slower." : "Too slow. Go faster."}` });
      if (ok) { for (let i = m + 1; i <= hi; i++) st[i - 1] = "no"; hi = m; } else { for (let i = lo; i <= m; i++) st[i - 1] = "no"; lo = m + 1; } }
    f({ arr: [{ name: "Possible speeds", cells: sp, st: { ...span(0, mx - 1, "no"), [lo - 1]: "ok" } }], note: `Speed ${lo} is the first that works.` }); return F; } };

  VIZ.brackets = { title: "Match the brackets", ins: [["s", "Brackets", "{[()]}"]], run(p) {
    const s = [...p.s].filter((c) => "()[]{}".includes(c)).slice(0, 14), [F, f] = film(), k = [], P = { ")": "(", "]": "[", "}": "{" }; need(s.length, "Type brackets such as ([]).");
    for (let i = 0; i < s.length; i++) { const c = s[i], arr = (x) => [{ cells: s, st: { ...span(0, i - 1, "in"), [i]: x } }];
      if (!P[c]) { k.push(c); f({ arr: arr("on"), box: [{ name: "Stack (top on the right)", items: k, hot: k.length - 1 }], note: `${c} opens. Push it.` }); }
      else if (k[k.length - 1] === P[c]) { f({ arr: arr("on"), box: [{ name: "Stack (top on the right)", items: k, hot: k.length - 1 }], note: `${c} closes ${P[c]}, which is on top. Pop it.` }); k.pop(); }
      else { f({ arr: arr("on"), box: [{ name: "Stack (top on the right)", items: k }], note: `${c} needs ${P[c]} on top, but ${k.length ? "it's " + k[k.length - 1] : "the stack is empty"}. Not balanced.` }); return F; } }
    f({ arr: [{ cells: s, st: k.length ? {} : span(0, s.length - 1, "ok") }], box: [{ name: "Stack", items: k }], note: k.length ? "Something is still open. Not balanced." : "The stack is empty. Balanced." }); return F; } };

  VIZ.temps = { title: "Days until it gets warmer", ins: [["a", "Temperatures", "30 28 27 29 33 31"]], run(p) {
    const a = nums(p.a, 10), [F, f] = film(), k = [], r = a.map(() => 0); need(a.length && Math.min(...a) >= 0, "Type temperatures of 0 or more.");
    const show = (i, note, x = {}) => f({ arr: [{ bars: 1, name: "Temperature", cells: a, st: { ...Object.fromEntries(k.map((d) => [d, "in"])), [i]: "on", ...x } }, { name: "Answer", cells: r }], box: [{ name: "Waiting (day numbers)", items: k.map(String) }], note });
    a.forEach((t, i) => { while (k.length && a[k[k.length - 1]] < t) { const d = k[k.length - 1]; r[d] = i - d; show(i, `Day ${i} (${t}°) is warmer than day ${d} (${a[d]}°). Day ${d} waited ${i - d}.`, { [d]: "ok" }); k.pop(); }
      k.push(i); show(i, `Day ${i} starts waiting.`); });
    f({ arr: [{ bars: 1, name: "Temperature", cells: a }, { name: "Answer", cells: r, st: span(0, a.length - 1, "ok") }], box: [{ name: "Still waiting", items: k.map(String) }], note: "Days that are still waiting never get a warmer day, so they stay 0." }); return F; } };

  VIZ.queue = { title: "Queue against stack", ins: [["s", "Joins (names), - means leave", "Asha Ben Chen - Dev - -"]], run(p) {
    const o = p.s.trim().split(/\s+/).slice(0, 14), [F, f] = film(), q = [], k = []; need(o[0], "Type names and dashes."); let a = "", b = "";
    const box = () => [{ name: "Queue: leaves from the left", items: q }, { name: "Stack: leaves from the right", items: k }];
    f({ box: box(), note: "The same operations on both. Watch who leaves first." });
    for (const x of o) { if (x === "-") { if (!q.length) { f({ box: box(), note: "Empty. Nobody can leave." }); continue; } a = q.shift(); b = k.pop(); f({ box: box(), note: `Leave: the queue lets ${a} go (first in), the stack lets ${b} go (last in).` }); }
      else { q.push(x.slice(0, 8)); k.push(x.slice(0, 8)); f({ box: box().map((y) => ({ ...y, hot: q.length - 1 })), note: `${x.slice(0, 8)} joins both.` }); } } return F; } };

  VIZ.reverse = { title: "Reverse the arrows", ins: [["a", "Values", "1 2 3 4"]], run(p) {
    const a = nums(p.a, 6), [F, f] = film(), n = a.length; need(n, "Type some numbers."); const nx = a.map((_, i) => (i + 1 < n ? i + 1 : null)), gap = Math.min(110, 500 / Math.max(1, n - 1));
    const draw = (prev, cur, note, extra = {}) => f({ g: { h: 110, n: a.map((v, i) => ({ id: i, x: 300 - gap * (n - 1) / 2 + i * gap, y: 45, t: v, s: extra[i] || (i === cur ? "on" : i === prev ? "in" : undefined), u: [i === prev && "prev", i === cur && "node"].filter(Boolean).join(" ") })), e: nx.flatMap((b, i) => (b === null ? [] : [{ a: i, b, dir: 1 }])) }, note });
    let prev = null, cur = 0; draw(null, 0, "Start at the head. prev is None.");
    while (cur !== null) { const after = nx[cur]; nx[cur] = prev; draw(prev, cur, `Save the next node${after === null ? " (None)" : " (" + a[after] + ")"}, then point ${a[cur]} at ${prev === null ? "None" : a[prev]}.`); prev = cur; cur = after; draw(prev, cur, cur === null ? "node is None, so we're done." : "Step both names forward."); }
    draw(prev, null, `prev is the new head: ${a[prev]}.`, Object.fromEntries(a.map((_, i) => [i, "ok"]))); return F; } };

  VIZ.cycle = { title: "Do they meet?", ins: [["n", "Nodes (3 to 9)", "7"], ["c", "Last node points to (0 = nowhere)", "3"]], run(p) {
    const n = nums(p.n)[0], c = nums(p.c)[0], [F, f] = film(); need(n >= 3 && n <= 9, "Use 3 to 9 nodes."); need(c >= 0 && c <= n, `Use 0 to ${n}.`);
    const nx = (i) => (i === null ? null : i < n ? i + 1 : c || null), loop = c ? n - c + 1 : 0, pos = {};
    for (let i = 1; i <= n; i++) { if (!c) pos[i] = [40 + (i - 1) * 520 / (n - 1), 100]; else if (i < c) pos[i] = [40 + (i - 1) * 62, 110]; else { const R = loop < 2 ? 0 : 78, cx = Math.max(40 + (c - 1) * 62 + R, 200), t = Math.PI + (i - c) * 2 * Math.PI / loop; pos[i] = [cx + R * 1.5 * Math.cos(t) + R * .5, 110 + R * Math.sin(t)]; } }
    const draw = (s, q, note, ok) => f({ g: { h: 225, n: Object.entries(pos).map(([i, [x, y]]) => ({ id: +i, x, y, t: i, s: +i === s && s === q ? (ok ? "ok" : "on") : +i === s ? "in" : +i === q ? "on" : undefined, u: [+i === s && "slow", +i === q && "fast"].filter(Boolean).join(" + ") })), e: Object.keys(pos).flatMap((i) => (nx(+i) && nx(+i) !== +i ? [{ a: +i, b: nx(+i), dir: 1 }] : [])) }, note });
    let s = 1, q = 1; draw(1, 1, "Both start at the head."); for (let k = 0; k < 30; k++) { const m = nx(q); if (m === null || nx(m) === null) { draw(s, m ?? q, "fast has run out of nodes. No loop."); return F; } s = nx(s); q = nx(m); if (s === q) { draw(s, q, `They meet at node ${s}, so there is a loop.`, 1); return F; } draw(s, q, `slow is on ${s}, fast is on ${q}.`); } return F; } };

  VIZ.factorial = { title: "Calls pile up, then finish", ins: [["n", "factorial of (1 to 7)", "4"]], run(p) {
    const n = nums(p.n)[0], [F, f] = film(), k = []; need(n >= 1 && n <= 7, "Use 1 to 7."); const box = (hot) => [{ col: 1, name: "Call stack (newest on top)", items: k, hot }];
    for (let i = n; i >= 1; i--) { k.push(`factorial(${i})` + (i > 1 ? ` = ${i} × ?` : "")); f({ box: box(k.length - 1), note: i > 1 ? `factorial(${i}) needs factorial(${i - 1}), so it waits.` : "Base case: factorial(1) is 1. No more calls." }); }
    let v = 1; for (let i = 1; i <= n; i++) { v *= i; k[k.length - 1] = `factorial(${i}) = ${v}`; f({ box: box(k.length - 1), note: i === 1 ? "It returns 1 to the call below." : `Now ${i} × ${v / i} = ${v}. Return it.` }); k.pop(); }
    f({ box: [{ name: "Result", items: [String(v)], hot: 0 }], note: "The stack is empty and the answer is complete." }); return F; } };

  VIZ.treedfs = { title: "Three depth-first orders", ins: [["o", "Order", "Preorder", ["Preorder", "Inorder", "Postorder"]]], run(p) {
    const [F, f] = film(), st = {}, out = []; const snap = (note) => f({ g: treeG(sample(), st), box: [{ name: "Output", items: out.map(String), hot: out.length - 1 }], note });
    snap(`${p.o}: ${{ Preorder: "node, then left, then right", Inorder: "left, then node, then right", Postorder: "left, then right, then node" }[p.o]}.`);
    const go = (n) => { if (!n) return; const say = () => { out.push(n.v); st[n.id] = "on"; snap(`Output ${n.v}.`); st[n.id] = "ok"; }; if (st[n.id] !== "in") { st[n.id] = "in"; if (p.o !== "Preorder") snap(`Arrive at ${n.v}. ${p.o === "Inorder" ? "Left side first." : "Children first."}`); }
      if (p.o === "Preorder") say(); go(n.k[0]); if (p.o === "Inorder") say(); go(n.k[1]); if (p.o === "Postorder") say(); }; go(sample()); snap("Every node has been output once."); return F; } };

  VIZ.treebfs = { title: "One level per round", ins: [], run() {
    const [F, f] = film(), st = {}, rows = []; let q = [sample()]; const snap = (note, extra = []) => f({ g: treeG(sample(), st), box: [{ name: "Queue", items: [...q, ...extra].map((n) => String(n.v)) }, { name: "Levels", items: rows.map((r) => "[" + r.join(", ") + "]") }], note });
    while (q.length) { q.forEach((n) => { st[n.id] = "in"; }); snap(`A new round. The queue holds ${q.length} node${q.length > 1 ? "s" : ""}: exactly one level.`); const nxt = [], row = [];
      while (q.length) { const n = q.shift(); row.push(n.v); st[n.id] = "on"; const kids = n.k.filter(Boolean); nxt.push(...kids); snap(`Take ${n.v}. ${kids.length ? "Add " + kids.map((c) => c.v).join(" and ") + " at the back." : "It has no children."}`, nxt); st[n.id] = "ok"; } rows.push(row); q = nxt; }
    snap("The queue is empty. Done."); return F; } };

  VIZ.bst = { title: "Insert into a search tree", ins: [["a", "Insert in this order", "8 3 10 1 6 14"]], run(p) {
    const a = [...new Set(nums(p.a, 9))], [F, f] = film(); need(a.length, "Type some numbers."); let root = null;
    for (const v of a) { if (!root) { root = bin(v); f({ g: treeG(root, { [v]: "ok" }), note: `${v} becomes the root.` }); continue; }
      let n = root; for (;;) { const s = v < n.v ? 0 : 1; f({ g: treeG(root, { [n.id]: "on" }), note: `Insert ${v}: ${v < n.v ? "smaller" : "larger"} than ${n.v}, go ${s ? "right" : "left"}.` }); if (!n.k[s]) { n.k[s] = bin(v); break; } n = n.k[s]; }
      f({ g: treeG(root, { [v]: "ok" }), note: `An empty spot. ${v} goes here.` }); } return F; } };

  VIZ.heap = { title: "Push, then pop the smallest", ins: [["a", "Push these", "7 4 9 2 5"]], run(p) {
    const a = nums(p.a, 9), [F, f] = film(), h = []; need(a.length, "Type some numbers."); const T = (i) => (i < h.length ? bin(h[i], T(2 * i + 1), T(2 * i + 2), i) : null), snap = (st, note) => f({ g: h.length ? treeG(T(0), st) : { h: 60, n: [], e: [] }, arr: [{ name: "The same heap as a list", cells: h, st }], note }), sw = (i, j) => { [h[i], h[j]] = [h[j], h[i]]; };
    for (const v of a) { h.push(v); let i = h.length - 1; snap({ [i]: "on" }, `Push ${v} at the end.`); while (i && h[(i - 1) >> 1] > h[i]) { const q = (i - 1) >> 1; sw(i, q); i = q; snap({ [i]: "on" }, `${h[i]} is smaller than its parent. Bubble up.`); } }
    snap({ 0: "ok" }, `All pushed. The smallest, ${h[0]}, is on top. Now pop it.`); if (h.length < 2) return F; const top = h[0]; h[0] = h.pop(); let i = 0; snap({ 0: "on" }, `${top} leaves. The last item, ${h[0]}, moves to the top.`);
    for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c] < h[m]) m = c; if (m === i) break; sw(i, m); i = m; snap({ [i]: "on" }, `Sink: swap with the smaller child, ${h[(i - 1) >> 1]}.`); } snap({ 0: "ok" }, `The rule holds again. The new smallest is ${h[0]}.`); return F; } };

  VIZ.trie = { title: "Words that share a path", ins: [["w", "Words", "car card care dog"]], run(p) {
    const w = (p.w.toLowerCase().match(/[a-z]+/g) || []).slice(0, 6).map((x) => x.slice(0, 6)), [F, f] = film(); need(w.length, "Type some words."); const root = { v: "•", id: "", k: [] }, end = {};
    for (const x of w) { let n = root, made = 0; const st = { "": "in" }; for (const c of x) { let m = n.k.find((y) => y.v === c); if (!m) { m = { v: c, id: n.id + c, k: [] }; n.k.push(m); made++; } n = m; st[n.id] = "in"; } end[n.id] = "word"; st[n.id] = "ok"; f({ g: treeG(root, st, end), note: `Insert "${x}": ${made} new node${made === 1 ? "" : "s"}, ${x.length - made} shared. Mark the end of the word.` }); }
    return F; } };

  VIZ.subsets = { title: "Take it or leave it", ins: [["a", "Items (up to 3)", "1 2 3"]], run(p) {
    const a = (p.a.match(/[^\s,]+/g) || []).slice(0, 3).map((x) => x.slice(0, 2)), [F, f] = film(), out = [], st = {}; need(a.length, "Type up to three items.");
    const mk = (i, path, id, e) => ({ v: path.length ? path.join("") : "∅", id, e, path, k: i < a.length ? [mk(i + 1, [...path, a[i]], id + "1", "take " + a[i]), mk(i + 1, path, id + "0", "skip")] : [] }), root = mk(0, [], "r");
    const snap = (note) => f({ g: treeG(root, st), box: [{ name: "Saved", items: out }], note }); const go = (n, i) => { st[n.id] = "on"; if (i === a.length) { out.push("[" + n.path.join(", ") + "]"); snap("All items decided. Save a copy."); st[n.id] = "ok"; return; } snap(`Decide about ${a[i]}: first take it, later come back and skip it.`); st[n.id] = "in"; go(n.k[0], i + 1); go(n.k[1], i + 1); st[n.id] = "ok"; };
    go(root, 0); snap(`${out.length} subsets, 2 to the power ${a.length}.`); return F; } };

  const land = ["11000", "11001", "00100", "00011"];
  VIZ.islands = { title: "Count the islands", ins: [], run() {
    const [F, f] = film(), st = {}, R = 4, C = 5; let k = 0; const snap = (note) => f({ grid: { cells: land.map((r) => [...r].map((c) => (c === "1" ? "land" : "")).map((x) => x && "■")), st }, box: [{ name: "Islands", items: [String(k)] }], note });
    const go = (r, c) => { if (r < 0 || c < 0 || r >= R || c >= C || land[r][c] !== "1" || st[r + "," + c]) return; st[r + "," + c] = "on"; snap(`Visit row ${r}, column ${c}, then its neighbours.`); st[r + "," + c] = "ok"; go(r + 1, c); go(r - 1, c); go(r, c + 1); go(r, c - 1); };
    snap("Scan the grid cell by cell until you meet unvisited land."); for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (land[r][c] === "1" && !st[r + "," + c]) { k++; go(r, c); snap(`Island ${k} is fully explored. Continue scanning.`); } snap(`Done: ${k} islands.`); return F; } };

  const maze = ["....#", ".##..", "....#", "#.#..", "....."];
  VIZ.bfsgrid = { title: "Ripples through a maze", ins: [], run() {
    const [F, f] = film(), d = { "0,0": 0 }, from = {}, cells = maze.map((r) => [...r].map((c) => (c === "#" ? "#" : ""))); let q = [[0, 0]], k = 0; cells[0][0] = 0; const goal = "4,4";
    const st = (x) => ({ ...Object.fromEntries(maze.flatMap((r, i) => [...r].flatMap((c, j) => (c === "#" ? [[i + "," + j, "wall"]] : [])))), ...Object.fromEntries(Object.keys(d).map((c) => [c, "in"])), ...Object.fromEntries(q.map((c) => [c.join(), "on"])), ...x });
    f({ grid: { cells, st: st() }, note: "Start in the top left corner at distance 0. The goal is bottom right." });
    while (q.length && d[goal] === undefined) { const n = []; k++; for (const [r, c] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = r + a, x = c + b, id = y + "," + x; if (maze[y]?.[x] !== "." || d[id] !== undefined) continue; d[id] = k; from[id] = r + "," + c; cells[y][x] = k; n.push([y, x]); } q = n; f({ grid: { cells, st: st() }, note: `Everything ${k} step${k > 1 ? "s" : ""} away: ${n.length} cell${n.length === 1 ? "" : "s"}.` }); }
    const path = {}; for (let c = goal; c; c = from[c]) path[c] = "ok"; q = []; f({ grid: { cells, st: st(path) }, note: `The goal is reached after ${d[goal]} steps. No shorter path exists.` }); return F; } };

  VIZ.topo = { title: "Which task is ready?", ins: [], run() {
    const N = { wake: [60, 90, "wake up"], socks: [190, 35, "socks"], shirt: [190, 145, "shirt"], shoes: [340, 35, "shoes"], tie: [340, 145, "tie"], go: [500, 90, "leave"] }, E = [["wake", "socks"], ["wake", "shirt"], ["socks", "shoes"], ["shirt", "tie"], ["shoes", "go"], ["tie", "go"]], [F, f] = film(), deg = {}, st = {}, out = [];
    Object.keys(N).forEach((k) => { deg[k] = E.filter((e) => e[1] === k).length; }); const snap = (note, q) => f({ g: { h: 200, wide: 1, n: Object.entries(N).map(([id, [x, y, t]]) => ({ id, x, y, t, s: st[id], u: "waits for " + deg[id] })), e: E.map(([a, b]) => ({ a, b, dir: 1, s: st[a] === "ok" ? "no" : undefined })) }, box: [{ name: "Ready", items: q.map((k) => N[k][2]) }, { name: "Order", items: out }], note });
    let q = ["wake"]; st.wake = "in"; snap("Only “wake up” waits for nothing.", q); while (q.length) { const t = q.shift(); st[t] = "on"; out.push(N[t][2]); const nw = []; for (const [a, b] of E) if (a === t && --deg[b] === 0) nw.push(b); q.push(...nw); nw.forEach((k) => { st[k] = "in"; }); snap(`Do “${N[t][2]}”. ${nw.length ? "Now ready: " + nw.map((k) => N[k][2]).join(", ") + "." : "Nothing new becomes ready."}`, q); st[t] = "ok"; } snap("Every task is done, so there was no cycle.", []); return F; } };

  VIZ.dsu = { title: "Merge the groups", ins: [["e", "Connect (pairs of 0 to 6)", "0-1 2-3 1-3 5-6 0-2 6-3"]], run(p) {
    const pr = (p.e.match(/\d+\s*-\s*\d+/g) || []).slice(0, 9).map((s) => s.split("-").map(Number)), n = 7, [F, f] = film(), up = Array.from({ length: n }, (_, i) => i), sz = up.map(() => 1); need(pr.length && pr.every((e) => e.every((x) => x < n)), "Type pairs such as 0-1, using 0 to 6.");
    const find = (x) => { while (up[x] !== x) x = up[x]; return x; }, snap = (st, note) => { const mk = (i) => ({ v: i, id: i, k: up.flatMap((u, j) => (u === i && j !== i ? [mk(j)] : [])) }), g = treeG({ v: "", id: "x", k: up.flatMap((u, i) => (u === i ? [mk(i)] : [])) }, st); g.n = g.n.filter((x) => x.id !== "x").map((x) => ({ ...x, y: x.y - 62 })); g.e = g.e.filter((e) => e.a !== "x"); g.h -= 62; f({ g, box: [{ name: "Groups", items: [String(up.filter((u, i) => u === i).length)] }], note }); };
    snap({}, "Seven items, each leading its own group. The top of each tree is the leader."); for (const [x, y] of pr) { let a = find(x), b = find(y); if (a === b) { snap({ [x]: "on", [y]: "on", [a]: "ok" }, `${x} and ${y} already share the leader ${a}. This edge would close a loop.`); continue; } if (sz[a] < sz[b]) [a, b] = [b, a]; up[b] = a; sz[a] += sz[b]; snap({ [x]: "on", [y]: "on", [a]: "ok" }, `Connect ${x} and ${y}: leader ${b} now reports to ${a}.`); } return F; } };

  VIZ.dijkstra = { title: "Always continue from the cheapest place", ins: [], run() {
    const N = { A: [50, 112], B: [220, 50], C: [220, 175], D: [390, 50], E: [390, 175], F: [550, 112] }, E = [["A", "B", 4], ["A", "C", 1], ["C", "B", 2], ["B", "D", 5], ["C", "E", 8], ["D", "E", 1], ["D", "F", 6], ["E", "F", 2]], [F, f] = film(), best = { A: 0 }, st = {}; let h = [[0, "A"]];
    const snap = (note) => f({ g: { h: 222, n: Object.entries(N).map(([id, [x, y]]) => ({ id, x, y, t: id, s: st[id], up: y < 60, u: best[id] === undefined ? "?" : String(best[id]) })), e: E.map(([a, b, w]) => ({ a, b, t: w })) }, box: [{ name: "Heap (cost, place)", items: h.map((x) => `${x[0]} ${x[1]}`) }], note });
    snap("Start at A with cost 0. Everything else is unknown."); while (h.length) { h.sort((a, b) => a[0] - b[0]); const [c, x] = h.shift(); if (c > best[x]) { snap(`${x} with cost ${c} is an old entry. Skip it.`); continue; } st[x] = "on"; const up = []; for (const [a, b, w] of E) { const o = a === x ? b : b === x ? a : null; if (o && c + w < (best[o] ?? 1e9)) { best[o] = c + w; h.push([c + w, o]); up.push(`${o} = ${c + w}`); } } h.sort((a, b) => a[0] - b[0]); snap(`${x} is cheapest, so cost ${c} is final. ${up.length ? "Better now: " + up.join(", ") + "." : "Nothing improves."}`); st[x] = "ok"; } snap("Every cost is final."); return F; } };

  VIZ.robber = { title: "Skip it or take it", ins: [["a", "Money in each house", "2 7 9 3 1"]], run(p) {
    const a = nums(p.a, 9), [F, f] = film(), b = []; need(a.length && Math.min(...a) >= 0, "Type amounts of 0 or more."); a.forEach((m, i) => { const skip = b[i - 1] ?? 0, take = (b[i - 2] ?? 0) + m; b.push(Math.max(skip, take)); f({ arr: [{ name: "Money", cells: a, st: { [i]: "on" } }, { name: "Best up to here", cells: a.map((_, j) => b[j] ?? ""), st: { ...(i > 0 && { [i - 1]: "in" }), ...(i > 1 && { [i - 2]: "in" }), [i]: "on" } }], note: `House ${i}: skip it and keep ${skip}, or take ${m} + ${take - m} = ${take}. Best is ${b[i]}.` }); });
    const got = {}; for (let i = a.length - 1; i >= 0;) { if (b[i] === (b[i - 1] ?? 0)) i--; else { got[i] = "ok"; i -= 2; } } f({ arr: [{ name: "Money", cells: a, st: got }, { name: "Best up to here", cells: b, st: { [b.length - 1]: "ok" } }], note: `The most you can take is ${b[b.length - 1]}, from the marked houses.` }); return F; } };

  VIZ.coins = { title: "Fewest coins for each amount", ins: [["c", "Coins", "1 3 4"], ["t", "Amount (up to 12)", "6"]], run(p) {
    const c = [...new Set(nums(p.c, 4))].filter((x) => x > 0), t = nums(p.t)[0], [F, f] = film(), b = [0], from = {}; need(c.length && t > 0 && t <= 12, "Type coins above 0 and an amount from 1 to 12."); const am = Array.from({ length: t + 1 }, (_, i) => i), show = (st, s2, note) => f({ arr: [{ name: "Amount", cells: am, st }, { name: "Fewest coins", cells: am.map((i) => (b[i] === undefined ? "" : b[i] === Infinity ? "∞" : b[i])), st: s2 }], note });
    show({ 0: "ok" }, { 0: "ok" }, "Amount 0 needs 0 coins."); for (let a = 1; a <= t; a++) { b[a] = Infinity; const o = {}, say = []; for (const x of c) if (x <= a) { o[a - x] = "in"; say.push(`coin ${x} leaves ${a - x}`); if (b[a - x] + 1 < b[a]) { b[a] = b[a - x] + 1; from[a] = x; } } show({ [a]: "on" }, { ...o, [a]: "on" }, say.length ? `Amount ${a}: ${say.join(", ")}. The best of those plus one is ${b[a] === Infinity ? "impossible" : b[a]}.` : `Amount ${a}: every coin is too big.`); }
    const use = []; for (let a = t; from[a]; a -= from[a]) use.push(from[a]); show({ [t]: "ok" }, { [t]: "ok" }, b[t] === Infinity ? `${t} can't be made.` : `${t} = ${use.join(" + ")}, which is ${b[t]} coin${b[t] === 1 ? "" : "s"}.`); return F; } };

  VIZ.lcs = { title: "Longest common subsequence", ins: [["a", "First word", "cart"], ["b", "Second word", "chat"]], run(p) {
    const a = p.a.trim().slice(0, 6), b = p.b.trim().slice(0, 6), [F, f] = film(); need(a && b, "Type two words."); const T = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i && j ? "" : 0))), snap = (st, note) => f({ grid: { cells: T, st, rows: ["", ...a], cols: ["", ...b] }, note }); snap({}, "The first row and column stand for an empty word, so they are 0.");
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { const same = a[i - 1] === b[j - 1]; T[i][j] = same ? T[i - 1][j - 1] + 1 : Math.max(T[i - 1][j], T[i][j - 1]); snap({ ...(same ? { [`${i - 1},${j - 1}`]: "in" } : { [`${i - 1},${j}`]: "in", [`${i},${j - 1}`]: "in" }), [`${i},${j}`]: "on" }, same ? `Both end in “${a[i - 1]}”. Diagonal ${T[i - 1][j - 1]} + 1 = ${T[i][j]}.` : `“${a[i - 1]}” and “${b[j - 1]}” differ. Take the larger of above and left: ${T[i][j]}.`); }
    const st = {}; let w = "", i = a.length, j = b.length; while (i && j) { if (a[i - 1] === b[j - 1]) { st[`${i},${j}`] = "ok"; w = a[i - 1] + w; i--; j--; } else T[i - 1][j] >= T[i][j - 1] ? i-- : j--; } snap({ ...st, [`${a.length},${b.length}`]: "ok" }, `The answer is ${T[a.length][b.length]}${w ? `: “${w}”` : ""}.`); return F; } };

  VIZ.jump = { title: "How far can you get?", ins: [["a", "Longest jump from each spot", "2 3 1 1 4"]], run(p) {
    const a = nums(p.a, 12).map(Math.abs), [F, f] = film(); need(a.length, "Type some numbers."); let far = 0; for (let i = 0; i < a.length; i++) { if (i > far) { f({ arr: [{ cells: a, st: { ...span(0, far, "in"), [i]: "no" }, ptr: { [far]: "farthest" } }], note: `Spot ${i} is beyond the farthest reach, ${far}. You're stuck.` }); return F; } const o = far; far = Math.max(far, i + a[i]); const e = Math.min(far, a.length - 1); f({ arr: [{ cells: a, st: { ...span(0, e, "in"), [i]: "on" }, ptr: e === i ? { [i]: "you, farthest" } : { [i]: "you", [e]: "farthest" } }], note: `From ${i} you can reach ${i + a[i]}. ${far > o ? "The farthest is now " + far + "." : "The farthest stays " + far + "."}` }); }
    f({ arr: [{ cells: a, st: span(0, a.length - 1, "ok") }], note: "Every spot is reachable, including the last." }); return F; } };

  VIZ.merge = { title: "Merge the overlaps", ins: [["a", "Intervals (0 to 20)", "8-10 1-3 2-6 15-18 17-20"]], run(p) {
    const v = (p.a.match(/\d+\s*-\s*\d+/g) || []).slice(0, 7).map((s) => s.split("-").map(Number)), [F, f] = film(), out = []; need(v.length && v.every(([a, b]) => a < b && b <= 20), "Type intervals such as 1-3, with start before end, up to 20."); const show = (l, i, note) => f({ iv: [{ name: "Input", list: l.map((x, j) => [...x, j === i ? "on" : j < i ? "no" : ""]) }, { name: "Merged", list: out.map((x, j) => [...x, j === out.length - 1 && i < l.length ? "in" : "ok"]) }], note });
    show(v, -1, "The input, in any order."); v.sort((a, b) => a[0] - b[0] || a[1] - b[1]); show(v, -1, "Sort by start. Now overlaps are next to each other."); v.forEach(([a, b], i) => { const l = out[out.length - 1]; if (l && a <= l[1]) { const o = l[1]; l[1] = Math.max(o, b); show(v, i, `${a}-${b} starts before the group ends at ${o}. The group now ends at ${l[1]}.`); } else { out.push([a, b]); show(v, i, l ? `${a} is after ${l[1]}, so a new group starts.` : `The first group: ${a}-${b}.`); } }); show(v, v.length, `${v.length} intervals became ${out.length}.`); return F; } };

  VIZ.xor = { title: "Pairs cancel out", ins: [["a", "Numbers (0 to 31)", "4 1 2 1 2"]], run(p) {
    const a = nums(p.a, 9), [F, f] = film(); need(a.length && a.every((x) => x >= 0 && x < 32), "Use numbers from 0 to 31."); let r = 0; const B = (x) => [...x.toString(2).padStart(5, "0")], one = (x) => Object.fromEntries(B(x).map((c, i) => [i, c === "1" ? "in" : ""])); f({ arr: [{ cells: a }, { name: "Result = 0", cells: B(0), plain: 1 }], note: "Start with 0. Each number flips the switches where it has a 1." });
    a.forEach((x, i) => { const o = r; r ^= x; f({ arr: [{ cells: a, st: { ...span(0, i - 1, "no"), [i]: "on" } }, { name: `${x} in binary`, cells: B(x), st: one(x), plain: 1 }, { name: `Result = ${r}`, cells: B(r), st: one(r), plain: 1 }], note: `${o} ^ ${x} = ${r}` }); }); f({ arr: [{ cells: a, st: Object.fromEntries(a.flatMap((x, i) => (x === r ? [[i, "ok"]] : []))) }], note: `The result is ${r}.` + (a.filter((x) => x === r).length === 1 ? " Every other number cancelled itself." : "") }); return F; } };

  /* ---------- drawing ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const row = (r) => { const top = Math.max(1, ...(r.bars ? r.cells : [1]));
    return `<div class="vrow">${r.name ? `<b>${esc(r.name)}</b>` : ""}<div class="cells${r.bars ? " bars" : ""}">${r.cells.map((c, i) => `<span class="cell ${r.st?.[i] || ""}">${r.bars ? `<i style="height:${8 + 72 * c / top}px"></i>` : ""}<em>${esc(c)}</em>${r.plain ? "" : `<small>${i}</small>`}${r.ptr?.[i] ? `<u>${esc(r.ptr[i])}</u>` : ""}</span>`).join("")}</div></div>`; };
  const box = (b) => `<div class="vbox${b.col ? " col" : ""}"><b>${esc(b.name)}</b><div>${b.items.length ? b.items.map((x, i) => `<span class="${i === b.hot ? "on" : ""}">${esc(x)}</span>`).join("") : "<i>empty</i>"}</div></div>`;
  const graph = (g) => { const at = Object.fromEntries(g.n.map((n) => [n.id, n])), R = 19, half = (n) => (g.wide ? 14 + String(n.t).length * 4.6 : R);
    const edges = g.e.map((e) => { const a = at[e.a], b = at[e.b]; if (!a || !b) return ""; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ra = g.wide ? half(a) : R, rb = g.wide ? half(b) + 5 : R + 5, x1 = a.x + ux * ra, y1 = a.y + uy * (g.wide ? 17 : R), x2 = b.x - ux * (e.dir ? rb : R), y2 = b.y - uy * (e.dir ? (g.wide ? 20 : rb) : R);
      return `<line class="edge ${e.s || ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${e.dir ? ' marker-end="url(#tip)"' : ""}/>` + (e.t !== undefined ? `<text class="w" x="${(a.x + b.x) / 2 + (typeof e.t === "number" ? 0 : dx > 0 ? 6 : -6)}" y="${(a.y + b.y) / 2 + 5}" text-anchor="${typeof e.t === "number" ? "middle" : dx > 0 ? "start" : "end"}">${esc(e.t)}</text>` : ""); }).join("");
    const nodes = g.n.map((n) => `<g class="node ${n.s || ""}">${g.wide ? `<rect x="${n.x - half(n)}" y="${n.y - 17}" width="${2 * half(n)}" height="34" rx="17"/>` : `<circle cx="${n.x}" cy="${n.y}" r="${R}"/>`}<text x="${n.x}" y="${n.y + 5}" text-anchor="middle">${esc(n.t)}</text></g>${n.u ? `<text class="u" x="${n.x}" y="${n.up ? n.y - 27 : n.y + 34}" text-anchor="middle">${esc(n.u)}</text>` : ""}`).join("");
    return `<svg viewBox="0 0 600 ${g.h + 12}" role="img" aria-label="Diagram"><defs><marker id="tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z"/></marker></defs>${edges}${nodes}</svg>`; };
  const table = (t) => `<table class="vgrid">${t.cols ? `<tr><th></th>${t.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>` : ""}${t.cells.map((r, i) => `<tr>${t.rows ? `<th>${esc(t.rows[i])}</th>` : ""}${r.map((c, j) => `<td class="${t.st?.[i + "," + j] || ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
  const ivs = (g) => `<div class="iv"><b>${esc(g.name)}</b>${g.list.map(([a, b, s]) => `<div><span class="${s}" style="margin-left:${a * 5}%;width:${(b - a) * 5}%">${a}-${b}</span></div>`).join("") || "<div></div>"}</div>`;
  const draw = (f) => (f.g ? graph(f.g) : "") + (f.arr || []).map(row).join("") + (f.grid ? table(f.grid) : "") + (f.iv || []).map(ivs).join("") + (f.box ? `<div class="vboxes">${f.box.map(box).join("")}</div>` : "");

  /* Big O has its own slider instead of steps. */
  const bigO = (el) => {
    const F = [["O(1)", () => 1], ["O(log n)", (n) => Math.max(1, Math.log2(n))], ["O(n)", (n) => n], ["O(n log n)", (n) => n * Math.max(1, Math.log2(n))], ["O(n²)", (n) => n * n], ["O(2ⁿ)", (n) => 2 ** n]], S = [5, 10, 20, 50, 100, 1000, 10000, 100000, 1000000];
    const time = (s) => (s < 1e-6 ? "under a microsecond" : s < 1e-3 ? "microseconds" : s < 1 ? `${Math.max(1, Math.round(s * 1e3))} ms` : s < 100 ? `${s < 10 ? s.toFixed(1) : Math.round(s)} s` : s < 7200 ? `${Math.round(s / 60)} minutes` : s < 172800 ? `${Math.round(s / 3600)} hours` : s < 3.2e7 ? `${Math.round(s / 86400)} days` : s < 3.2e10 ? `${Math.round(s / 3.15e7).toLocaleString("en")} years` : "longer than you'll live");
    el.innerHTML = `<header><h3>Slide n and watch the work grow</h3></header><label class="slide" for="bigo-n">n = <output id="bigo-out"></output><input id="bigo-n" type="range" min="0" max="${S.length - 1}" value="2"></label><div class="grow"></div><p class="note">Bars use a compressed (logarithmic) scale. Times assume about 10 million simple Python steps per second.</p>`;
    const go = () => { const n = S[el.querySelector("input").value]; el.querySelector("output").textContent = n.toLocaleString("en"); el.querySelector(".grow").innerHTML = F.map(([k, g]) => { const v = g(n), lg = Math.min(1, Math.log10(v + 1) / 13); return `<div><b>${k}</b><span><i class="${v > 1e9 ? "bad" : v > 1e7 ? "warn" : ""}" style="width:${Math.max(1, lg * 100)}%"></i></span><em>${v > 1e15 ? "too many" : Math.round(v).toLocaleString("en")} step${v === 1 ? "" : "s"}, ${time(v / 1e7)}</em></div>`; }).join(""); };
    el.oninput = go; go();
  };

  let timer;
  VIZ.mount = (el, name) => {
    clearInterval(timer); if (name === "bigo") return bigO(el);
    const V = VIZ[name]; let F = [], i = 0;
    el.innerHTML = `<header><h3>${V.title}</h3>${V.ins.length ? `<form>${V.ins.map(([k, l, d, o]) => `<label for="v-${k}">${l}${o ? `<select id="v-${k}">${o.map((x) => `<option>${x}</option>`).join("")}</select>` : `<input id="v-${k}" value="${esc(d)}" size="${Math.max(3, d.length + 1)}" autocomplete="off" spellcheck="false">`}</label>`).join("")}</form>` : ""}</header><div class="stage"></div><p class="note" aria-live="polite"></p><div class="ctl"><button type="button" data-a="prev">Back</button><button type="button" data-a="play" class="main">Play</button><button type="button" data-a="next">Next step</button><input type="range" min="0" value="0" id="v-pos" aria-label="Step"><span></span></div>`;
    const $ = (s) => el.querySelector(s), play = $("[data-a=play]"), pos = $("#v-pos"), stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; };
    const show = (k) => { i = Math.max(0, Math.min(F.length - 1, k)); $(".stage").innerHTML = draw(F[i]); $(".note").textContent = F[i].note; pos.value = i; $(".ctl span").textContent = `${i + 1} of ${F.length}`; if (i === F.length - 1) stop(); };
    const load = () => { stop(); try { F = V.run(Object.fromEntries(V.ins.map(([k]) => [k, $("#v-" + k).value]))); pos.max = F.length - 1; show(0); } catch (e) { F = []; $(".stage").innerHTML = ""; $(".note").textContent = e.message; $(".ctl span").textContent = ""; } };
    el.querySelector("form")?.addEventListener("submit", (e) => { e.preventDefault(); load(); }); el.querySelector("form")?.addEventListener("input", load);
    pos.oninput = () => { stop(); if (F.length) show(+pos.value); };
    el.querySelector(".ctl").onclick = (e) => { const a = e.target.dataset.a; if (!a || !F.length) return; if (a === "play") { if (timer) return stop(); if (i === F.length - 1) show(0); play.textContent = "Pause"; timer = setInterval(() => (el.isConnected ? show(i + 1) : clearInterval(timer)), 1300); } else { stop(); show(i + (a === "next" ? 1 : -1)); } };
    load();
  };
  VIZ.draw = draw;
}
if (typeof module !== "undefined") module.exports = { VIZ };
