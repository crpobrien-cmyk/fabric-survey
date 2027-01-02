/* ---------- 1. Geometry: from what was read off the drawing to rooms that fit the survey ----------
   Input is in image pixels, output in metres on the inside faces of the rooms, with rooms touching (wall gaps closed),
   the way rooms are drawn in the rest of the app. No DOM in here except the optional ink check. */
const G2 = {};
(function () {
const area2 = P => P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0);
const edge = (P, i) => { const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9; return { p, q, l, u: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; };
const r3 = v => Math.round(v * 1000) / 1000, median = a => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n ? (n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2) : NaN; };
const num = v => { if (v == null || v === '') return NaN; const x = parseFloat(String(v).replace(/[, ](?=\d{3}\b)/g, '').replace(',', '.')); return isFinite(x) ? x : NaN; };
const pt = p => Array.isArray(p) && p.length >= 2 && isFinite(+p[0]) && isFinite(+p[1]) ? [+p[0], +p[1]] : null;
const clean = P => (Array.isArray(P) ? P : []).map(pt).filter(Boolean);

/* metres per pixel. Best evidence first: real units in a DXF, then the printed dimensions, then the stated scale on a PDF page of known size */
function scaleOf(pl) {
  const ev = [], dims = (pl.dims || []).map(d => { const a = pt(d.a), b = pt(d.b), mm = num(d.mm); return a && b && mm > 200 ? { px: Math.hypot(a[0] - b[0], a[1] - b[1]), mm } : null; }).filter(d => d && d.px > 15);
  if (pl.mpp > 0) ev.push({ k: 'units', m: pl.mpp, t: 'the real-world units in the DXF file' });
  if (dims.length) {
    const L = dims.map(d => d.mm / 1000 / d.px), m0 = median(L), good = dims.filter(d => Math.abs(d.mm / 1000 / d.px / m0 - 1) < .04);
    if (good.length >= 2 || dims.length === 1) { const m = good.reduce((t, d) => t + d.mm, 0) / 1000 / good.reduce((t, d) => t + d.px, 0); ev.push({ k: 'dims', m, n: good.length, of: dims.length, t: good.length + ' printed dimension' + (good.length === 1 ? '' : 's') }); }
  }
  if (pl.paper > 0 && pl.scale > 0) ev.push({ k: 'scale', m: pl.paper * pl.scale / 1000, t: 'the stated scale of 1:' + pl.scale });
  const rm = (pl.rooms || []).flatMap(r => { const P = clean(r.poly), w = num(r.w_mm), l = num(r.l_mm); if (P.length < 4 || !(w > 500) || !(l > 500)) return []; const xs = P.map(p => p[0]), ys = P.map(p => p[1]), a = Math.max(...xs) - Math.min(...xs), b = Math.max(...ys) - Math.min(...ys); if (!(a > 5 && b > 5)) return []; const big = Math.max(w, l), sm = Math.min(w, l); return [Math.sqrt(big * sm / 1e6 / (a * b))]; });
  if (rm.length) ev.push({ k: 'rooms', m: median(rm), n: rm.length, t: 'the printed sizes of ' + rm.length + ' room' + (rm.length === 1 ? '' : 's') });
  if (!ev.length) return null;
  // one printed dimension alone is weaker than a stated scale
  const rank = e => e.k === 'units' ? 0 : e.k === 'dims' && e.n >= 2 ? 1 : e.k === 'scale' ? 2 : e.k === 'dims' ? 3 : 4;
  ev.sort((a, b) => rank(a) - rank(b));
  // the stated scale is exact when the dimensions bear it out; where they were read a pixel or two out, it is the better figure
  { const s = ev.find(e => e.k === 'scale'); if (s && ev[0].k === 'dims' && Math.abs(s.m / ev[0].m - 1) < .02) { ev.splice(ev.indexOf(s), 1); ev.unshift(s); } }
  const worst = ev.slice(1).reduce((t, e) => Math.max(t, Math.abs(e.m / ev[0].m - 1)), 0), odd = ev.slice(1).find(e => Math.abs(e.m / ev[0].m - 1) === worst && worst > .03);
  return { m: ev[0].m, by: ev[0].t, k: ev[0].k, agree: ev.length > 1 && !odd, odd: odd ? { t: odd.t, pc: Math.round((odd.m / ev[0].m - 1) * 100) } : null };
}

/* straighten: nearly square walls become square; walls drawn in line share a line; repeated and in-line corners go */
function square(P, dev = 0, tol = .09) {
  P = clean(P); if (P.length < 3) return [];
  for (let k = 0; k < 2; k++) {
    P = P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
    const n = P.length, L = P.map((_, i) => { const e = edge(P, i), q = i => Math.abs(e.u[i]) < tol || (Math.abs(e.u[i]) < .2 && Math.abs(e.u[i]) * e.l < dev), h = q(1), v = q(0); return { ax: h ? 'h' : v ? 'v' : '', c: h ? (e.p[1] + e.q[1]) / 2 : v ? (e.p[0] + e.q[0]) / 2 : 0, e }; });
    P = P.map((p, i) => { const a = L[(i + n - 1) % n], b = L[i]; return [b.ax === 'v' ? (a.ax === 'v' ? (a.c + b.c) / 2 : b.c) : a.ax === 'v' ? a.c : p[0], b.ax === 'h' ? (a.ax === 'h' ? (a.c + b.c) / 2 : b.c) : a.ax === 'h' ? a.c : p[1]]; });
  }
  return thin(P);
}
function thin(P, d = 1e-6) { let ch = true; while (ch && P.length > 3) { ch = false; for (let i = 0; i < P.length; i++) { const n = P.length, a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) <= d || (l > 1e-9 && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l < Math.max(d, 1e-6))) { P = P.filter((_, j) => j !== i); ch = true; break; } } } return P; }

/* ink: {w,h,d} where d is darkness 0..1 per pixel. Each wall is moved to the nearest drawn line, by no more than `reach` pixels */
function toInk(P, ink, reach, mpx = 0) {
  if (!ink || !(reach >= 1)) return { P, hit: 0 };
  const sg = area2(P) < 0 ? -1 : 1, n = P.length; let hit = 0;
  const mv = P.map((_, i) => {
    const e = edge(P, i); if (e.l < reach * 1.2) return 0;
    const out = [e.u[1] * sg, -e.u[0] * sg], N = Math.max(12, Math.min(160, Math.round(e.l / 3))), prof = [];
    const far = mpx ? Math.round(.45 / mpx) : 0; for (let k = -reach - far; k <= reach + far; k++) { let t = 0; for (let j = 0; j < N; j++) { const s = (.08 + .84 * j / (N - 1)) * e.l, x = Math.round(e.p[0] + e.u[0] * s + out[0] * k), y = Math.round(e.p[1] + e.u[1] * s + out[1] * k); if (x >= 0 && y >= 0 && x < ink.w && y < ink.h && ink.d[y * ink.w + x] > .35) t++; } prof.push(t / N); }
    const o0 = reach + far; let best = -1, at = 0; // a wall is a pair of lines: the inside face has the other face of the wall a little further out
    const mate = j => { if (!far) return 0; let m = 0; for (let q = j + Math.max(2, Math.round(.06 / mpx)); q <= j + far && q < prof.length; q++) m = Math.max(m, prof[q]); let i = 0; for (let q = j - Math.max(2, Math.round(.06 / mpx)); q >= j - far && q >= 0; q--) i = Math.max(i, prof[q]); return (m >= .4 ? .45 : 0) - (i >= .8 ? .5 : 0); };
    prof.forEach((f, j) => { const k = j - o0; if (Math.abs(k) > reach) return; const v = f < .45 ? -1 : f - .35 * Math.abs(k) / reach + mate(j); if (f >= .45 && v > best) { best = v; at = k; } });
    if (best < 0) return 0; hit++;
    // step in to the room side of the line, so the line itself is not counted as floor
    let z = at; while (at > -reach && prof[at + o0 - 1] >= .45) at--; while (z + o0 + 1 < prof.length && prof[z + o0 + 1] >= .45) z++;
    return mpx && (z - at + 1) * mpx < .05 ? (at + z) / 2 : at - .5; // the middle of a single drawn line, or the near edge of a solid wall
  });
  const L = P.map((_, i) => { const e = edge(P, i), o = [e.u[1] * sg, -e.u[0] * sg]; return { e, p: [e.p[0] + o[0] * mv[i], e.p[1] + o[1] * mv[i]] }; });
  const Q = P.map((p, i) => { const a = L[(i + n - 1) % n], b = L[i], c = a.e.u[0] * b.e.u[1] - a.e.u[1] * b.e.u[0]; if (Math.abs(c) < .05) return b.p; const t = ((b.p[0] - a.p[0]) * b.e.u[1] - (b.p[1] - a.p[1]) * b.e.u[0]) / c; return [a.p[0] + a.e.u[0] * t, a.p[1] + a.e.u[1] * t]; });
  return Math.abs(area2(Q)) > Math.abs(area2(P)) * .7 && Math.abs(area2(Q)) < Math.abs(area2(P)) * 1.4 ? { P: Q, hit } : { P, hit: 0 };
}

/* Close the wall gaps on one floor. Each room slides as a whole; a wall only moves on its own where the sizes can't all fit.
   Same idea as the magicplan import, but it starts from inside faces that are a wall apart. */
function close(R, maxGap = .55) {
  if (R.length < 2) return { moved: [] };
  const W = [], first = [];
  R.forEach((g, ri) => { first.push(W.length); const n = g.length, s = area2(g) < 0 ? -1 : 1; g.forEach((_, i) => { const E = edge(g, i), h = (i + n - 1) % n, w = { ri, i, h, E, n: [E.u[1] * s, -E.u[0] * s] }; w.c = w.n[0] * E.p[0] + w.n[1] * E.p[1]; w.set = [w]; W.push(w); }); });
  const dot = (a, b) => a.n[0] * b.n[0] + a.n[1] * b.n[1], pairs = [], line = [];
  const lap = (E, b) => { const t = v => (v[0] - E.p[0]) * E.u[0] + (v[1] - E.p[1]) * E.u[1], x = t(b.p), y = t(b.q); return Math.min(E.l, Math.max(x, y)) - Math.max(0, Math.min(x, y)); };
  W.forEach((a, x) => W.forEach((b, y) => {
    if (y <= x || a.ri === b.ri || Math.abs(a.n[0] * b.n[1] - a.n[1] * b.n[0]) > .03) return;
    if (dot(a, b) < 0) { const gap = -(b.c + a.c), ov = lap(a.E, b.E); if (gap > -.15 && gap < maxGap && ov > .12) pairs.push([ov - Math.abs(gap), a, b, ov]); }
    else if (Math.abs(a.c - b.c) < .07) line.push([a, b]);
  }));
  const join = (a, b) => { if (a.set === b.set) return; if (a.set.some(x => b.set.some(y => x.ri === y.ri && x.i !== y.i))) return; const m = a.set.concat(b.set); m.forEach(w => w.set = m); };
  pairs.sort((p, q) => q[0] - p[0]).forEach(([, a, b]) => join(a, b));
  const L = [...new Set(W.map(w => w.set))], nR = R.length * 2, n = nR + L.length, M = Array.from({ length: n }, () => new Float64Array(n + 1));
  const add = (t, rhs, k) => t.forEach(([i, v]) => { t.forEach(([j, z]) => { M[i][j] += k * v * z; }); M[i][n] += k * v * rhs; }), sg = w => dot(w, w.set[0]) < 0 ? -1 : 1, ix = w => nR + L.indexOf(w.set);
  W.forEach(w => add([[ix(w), sg(w)], [w.ri * 2, -w.n[0]], [w.ri * 2 + 1, -w.n[1]]], w.c, 1));
  // outside walls that were in line stay in line where they can, the top and left ones first
  line.forEach(([a, b]) => add([[ix(a), sg(a)], [ix(b), -sg(b)]], 0, a.n[0] < -.5 || a.n[1] < -.5 ? 1e-3 : 1e-5));
  for (let i = 0; i < nR; i++) add([[i, 1]], 0, 1e-8);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-14) return { fail: true, moved: [] }; for (let r = i + 1; r < n; r++) { const k = M[r][i] / M[i][i]; if (k) for (let j = i; j <= n; j++) M[r][j] -= k * M[i][j]; } }
  const X = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let v = M[i][n]; for (let j = i + 1; j < n; j++) v -= M[i][j] * X[j]; X[i] = v / M[i][i]; }
  const res = R.map((g, ri) => { const w = g.map((_, i) => W[first[ri] + i]), c = w.map(q => sg(q) * X[ix(q)]); return g.map((p, i) => { const h = w[i].h, a = w[h].n, b = w[i].n, d = a[0] * b[1] - a[1] * b[0]; if (Math.abs(d) < .02) { const t = [X[ri * 2], X[ri * 2 + 1]], q = [p[0] + t[0], p[1] + t[1]], k = c[i] - (b[0] * q[0] + b[1] * q[1]); return [q[0] + b[0] * k, q[1] + b[1] * k]; } return [(c[h] * b[1] - c[i] * a[1]) / d, (a[0] * c[i] - b[0] * c[h]) / d]; }); });
  if (!X.every(isFinite) || res.some((P, ri) => P.some((p, i) => { const q = P[(i + 1) % P.length], u = W[first[ri] + i].E.u; return (q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1] < .02; }))) return { fail: true, moved: [] };
  const moved = [];
  res.forEach((P, ri) => { let worst = 0; P.forEach((p, i) => { worst = Math.max(worst, Math.abs(edge(P, i).l - edge(R[ri], i).l)); }); if (worst > .1) moved.push([ri, worst]); });
  const x0 = f => Math.min(...f.flat().map(p => p[0])), y0 = f => Math.min(...f.flat().map(p => p[1])), dx = x0(R) - x0(res), dy = y0(R) - y0(res);
  return { moved, out: res.map(P => P.map(p => [p[0] + dx, p[1] + dy])) };
}

/* where the floor above sits on the one below: the stairs give a first guess, lined-up outside walls settle it */
function align(up, low, sUp, sLow) {
  const lines = (R, ax) => { const o = []; R.forEach(P => P.forEach((_, i) => { const e = edge(P, i); if (Math.abs(e.u[1 - ax]) > .999 && e.l > .6) o.push([(e.p[ax] + e.q[ax]) / 2, e.l]); })); return o; };
  const ext = (R, ax) => { const v = R.flat().map(p => p[ax]); return [Math.min(...v), Math.max(...v)]; };
  return [0, 1].map(ax => {
    const A = lines(up, ax), B = lines(low, ax), g = sUp && sLow ? sLow[ax] - sUp[ax] : null, [a0, a1] = ext(up, ax), [b0, b1] = ext(low, ax), cand = [b0 - a0, b1 - a1, (b0 + b1 - a0 - a1) / 2]; if (g != null) cand.push(g); A.forEach(x => B.forEach(y => cand.push(y[0] - x[0])));
    let best = -1e9, at = cand[0];
    cand.forEach(d => { let v = 0; A.forEach(x => { let m = 0; B.forEach(y => { const q = Math.abs(x[0] + d - y[0]); if (q < .06) m = Math.max(m, Math.min(x[1], y[1]) * (1 - q / .12)); }); v += m; }); [[a0, b0], [a1, b1]].forEach(([p, q]) => { if (Math.abs(p + d - q) < .06) v += 4; }); const over = Math.max(0, b0 - (a0 + d)) + Math.max(0, a1 + d - b1); v -= over * 6; if (g != null) v -= Math.max(0, Math.abs(d - g) - .15) * 14; if (v > best) { best = v; at = d; } });
    return at;
  });
}

/* areas with nothing above them, one outline per separate roof */
function roofOver(R, above, pc) {
  if (!R.length || !pc) return [];
  const ring = P => [[...P.map(p => [p[0], p[1]]), [P[0][0], P[0][1]]]];
  const near = (ax) => { const v = [...new Set(R.flat().map(p => r3(p[ax])))]; return x => { let b = x, d = .16; v.forEach(y => { if (Math.abs(y - x) < d) { d = Math.abs(y - x); b = y; } }); return b; }; }, nx = near(0), ny = near(1);
  let M = pc.union(...R.map(ring)); if (above.length) M = pc.difference(M, ...above.map(P => ring(P.map(p => [nx(p[0]), ny(p[1])]))));
  const out = [];
  M.forEach(poly => {
    let P = poly[0].slice(0, -1); poly.slice(1).forEach(h => { // a hole is joined to the outside by a line of no width
      const H = h.slice(0, -1); let b = [1e9]; P.forEach((p, i) => H.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, i, j]; })); const [, i, j] = b; P = [...P.slice(0, i + 1), ...H.slice(j), ...H.slice(0, j + 1), ...P.slice(i)]; });
    P = thin(P, .01); const a = Math.abs(area2(P)) / 2, per = P.reduce((t, _, i) => t + edge(P, i).l, 0); if (P.length > 2 && a > 1 && a / (per / 2) > .35) out.push(P.map(p => [r3(p[0]), r3(p[1])]));
  });
  return out.sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)));
}
const turn = (p, k) => k === 1 ? [-p[1], p[0]] : k === 2 ? [-p[0], -p[1]] : k === 3 ? [p[1], -p[0]] : p; // quarter turns clockwise on the page
Object.assign(G2, { area2, edge, r3, median, num, pt, clean, scaleOf, square, thin, toInk, close, align, roofOver, turn });
})();
