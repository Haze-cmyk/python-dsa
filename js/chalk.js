/* Hand-drawn lines, and the roadmap: each stage is drawn as the data structure it teaches. */
const CHALK = (() => {
  let s = 7;
  const seed = (n) => { s = n; }, rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  const f = (n) => n.toFixed(1), path = (d, c = "") => `<path class="ck ${c}" d="${d}"/>`;
  const seg = (x1, y1, x2, y2, w = 2.6) => { const j = () => rnd() * w; return `M${f(x1 + j())} ${f(y1 + j())}Q${f((x1 + x2) / 2 + j() * 1.4)} ${f((y1 + y2) / 2 + j() * 1.4)} ${f(x2 + j())} ${f(y2 + j())}`; };
  const line = (a, b, c, d, k) => path(seg(a, b, c, d), k);
  const box = (x, y, w, h, k) => path(seg(x - 2, y, x + w + 2, y) + seg(x + w, y - 2, x + w, y + h + 2) + seg(x + w + 2, y + h, x - 2, y + h) + seg(x, y + h + 2, x, y - 2), k);
  const oval = (cx, cy, rx, ry, k) => { const n = 12, P = []; for (let i = 0; i <= n + 1; i++) { const a = -2 + (i / n) * 2 * Math.PI, g = 1 + rnd() * 0.05; P.push([cx + rx * g * Math.cos(a), cy + ry * g * Math.sin(a)]); }
    let d = `M${f(P[0][0])} ${f(P[0][1])}`; for (let i = 1; i < P.length - 1; i++) d += `Q${f(P[i][0])} ${f(P[i][1])} ${f((P[i][0] + P[i + 1][0]) / 2)} ${f((P[i][1] + P[i + 1][1]) / 2)}`; return path(d, k); };
  const arrow = (a, b, c, d, k) => { const t = Math.atan2(d - b, c - a), h = (q) => seg(c, d, c - 9 * Math.cos(t + q), d - 9 * Math.sin(t + q), 1); return path(seg(a, b, c, d) + h(0.5) + h(-0.5), k); };
  const words = (t, max) => t.split(" ").reduce((r, w) => { const k = r.length - 1; if (r[k] && (r[k] + " " + w).length > max) r.push(w); else r[k] = (r[k] + " " + w).trim(); return r; }, [""]);
  const text = (x, y, t, w, size = 17) => { const R = words(t, Math.max(4, Math.floor(w / (size * 0.49)))), lh = size * 1.12; return `<text text-anchor="middle" font-size="${size}">${R.map((r, i) => `<tspan x="${f(x)}" y="${f(y + size * 0.34 + (i - (R.length - 1) / 2) * lh)}">${r.replace(/&/g, "&amp;")}</tspan>`).join("")}</text>`; };
  const note = (x, y, t, a = "middle") => `<text class="nt" x="${f(x)}" y="${f(y)}" text-anchor="${a}" font-size="16">${t}</text>`;

  /* L: the lessons of stage i, W: width in pixels, info(l): { n, cls, label } */
  function road(i, L, W, info) {
    seed(11 + i * 97); const slim = W < 560; let H = 0, under = "", out = "";
    const link = (l, x, y, w, h, shape, tx = x + w / 2, tw = w - 10, ty = y + h / 2, size = 17) => { const { n, cls, label } = info(l), round = shape === "oval";
      out += `<a href="#${l.id}" data-id="${l.id}" class="nd ${cls}" aria-label="${label}">${round ? `<ellipse class="fl" cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" rx="${w / 2}" ry="${h / 2}"/>${oval(x + w / 2, y + h / 2, w / 2, h / 2)}` : `<rect class="fl" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>${box(x, y, w, h)}`}${text(tx, ty, `${n}. ${l.title}`, tw, size)}${cls.includes("done") ? path(`M${f(x + w - 19)} ${f(y + 9)}l5 6l10 -15`, "tick") : ""}</a>`; };
    if (i === 0) { const c = slim ? 3 : 6, w = (W - 8) / c, h = 88, p = h + 38; L.forEach((l, k) => { const x = 4 + (k % c) * w, y = 6 + Math.floor(k / c) * p; link(l, x, y, w, h); under += note(x + w / 2, y + h + 22, k); }); H = Math.ceil(L.length / c) * p; }
    if (i === 1) { const rows = [[0], [1, 2], [], [3], [4]], w = slim ? (W - 92) / 2 : Math.min(300, (W - 92) / 2), h = 58, p = 68; rows.forEach((r, k) => { const y = 5 + k * p; under += box(4, y, 38, h) + note(23, y + 35, k); let x = 42; r.forEach((q) => { under += arrow(x + 3, y + h / 2, x + 20, y + h / 2); link(L[q], x + 23, y, w, h, 0, undefined, undefined, undefined, slim ? 15 : 17); x += 23 + w; }); }); H = rows.length * p; }
    if (i === 2) { const p = (W - 8) / 5, base = 226; L.forEach((l, k) => { const h = 98 + k * 29, w = p - 8; link(l, 8 + k * p, base - h, w, h, 0, undefined, w - 2, base - 49, slim ? 14 : 17); }); const a = 8 + p / 2 - 4, b = 8 + 4 * p + p / 2 - 4; under += note(a, base + 26, "left") + arrow(a + 24, base + 21, a + 56, base + 21) + note(b, base + 26, "right") + arrow(b - 28, base + 21, b - 60, base + 21); H = base + 38; }
    if (i === 3) { if (slim) { const w = 236, x = (W - w) / 2, p = 78; L.forEach((l, k) => { const y = 5 + k * p; link(l, x, y, w, 48, 0, x + (w - 30) / 2, w - 40); out += line(x + w - 30, y, x + w - 30, y + 48) + arrow(x + w - 15, y + 24, x + w - 15, y + p - 4); }); out += note(x + w - 15, 5 + 5 * p + 14, "None"); H = 5 * p + 30; }
      else { const p = (W - 50) / 5, w = p - 28, h = 88; L.forEach((l, k) => { const x = 4 + k * p; link(l, x, 24, w, h, 0, x + (w - 22) / 2, w - 26, undefined, 16.5); out += line(x + w - 22, 24, x + w - 22, 24 + h) + arrow(x + w - 11, 24 + h / 2, x + p - 4, 24 + h / 2); }); out += note(4 + 5 * p, 24 + h / 2 + 6, "None", "start"); H = 132; } }
    if (i === 4 || i === 5) { const rx = slim ? 55 : 84, ry = slim ? 38 : 36, z = slim ? 14.5 : 17;
      const P = i === 4 ? (slim ? [[0.5, 42], [0.27, 148], [0.77, 148], [0.17, 256], [0.5, 256], [0.83, 256]] : [[0.5, 42], [0.27, 144], [0.76, 144], [0.13, 248], [0.41, 248], [0.76, 248]]) : slim ? [[0.24, 44], [0.76, 44], [0.76, 152], [0.24, 260], [0.24, 152], [0.76, 260]] : [[0.12, 52], [0.4, 60], [0.68, 44], [0.55, 196], [0.22, 186], [0.88, 150]];
      const E = i === 4 ? [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]] : [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5]], X = P.map(([a, y]) => [a * W, y]);
      E.forEach(([a, b]) => { if (i === 4) { under += line(...X[a], ...X[b]); return; } const dx = X[b][0] - X[a][0], dy = X[b][1] - X[a][1], t = 1 / Math.hypot(dx / (rx + 6), dy / (ry + 6)); under += arrow(X[a][0], X[a][1], X[b][0] - dx * t, X[b][1] - dy * t); });
      L.forEach((l, k) => link(l, X[k][0] - rx, X[k][1] - ry, 2 * rx, 2 * ry, "oval", undefined, rx * 1.62, undefined, z)); H = Math.max(...P.map((q) => q[1])) + ry + 10; }
    if (i === 6) { const c = slim ? 2 : 4, w = (W - 8) / c, h = 78; L.forEach((l, k) => link(l, 4 + (k % c) * w, 5 + Math.floor(k / c) * h, w, h)); const x = 4 + (c - 1) * w, y = 5 + (8 / c - 1) * h; out += box(x, y, w, h) + note(x + w / 2, y + h / 2 + 6, "the end") + arrow(x - 13, y + h - 14, x + 15, y + h - 14, "gold") + arrow(x + w - 22, y - 13, x + w - 22, y + 15, "gold"); H = (8 / c) * h + 14; }
    return `<svg width="${W}" height="${f(H)}" viewBox="0 0 ${W} ${f(H)}">${under}${out}</svg>`;
  }
  return { seed, line, box, oval, arrow, text, note, path, road };
})();
