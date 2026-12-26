/* Isometric drawing. scene(calc, opts) returns plain shapes, so the screen (SVG) and the PDF draw the same thing. */
(function (root) {
const E = root.UEngine, n = E.n, C30 = Math.cos(Math.PI / 6), S30 = 0.5, INK = '#1b1e21';
const COL = { board: '#ffd43b', wool: '#fbd35c', bead: '#ffe07a', conc: '#c9c9c4', block: '#bfc0bb', brick: '#c9775b', stone: '#bdb4a3', plain: '#f3f2ee', render: '#e3dfd4', wood: '#dbb07a', osb: '#d8bb8c', clad: '#c89a63', slate: '#626b76', tile: '#b9694d', memb: '#30353b', metal: '#a9b3ba', gravel: '#b3ada1', ftile: '#dbe2e1', soil: '#a08a6d', grass: '#8fa86a' };
const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

/* texture lines for one face, in mm. face: n (seen flat), v and u (cut sections) */
function texture(k, a, b, face, seed) {
  const o = [], R = rnd(seed * 97 + 13), seg = (x1, y1, x2, y2) => o.push([x1, y1, x2, y2]);
  const courses = (h, w, brk = true) => { let i = 0; for (let y = 0; y < b; y += h, i++) { if (y > 0) seg(0, y, a, y); if (brk) for (let x = i % 2 ? w / 2 : w; x < a; x += w) seg(x, y, x, Math.min(y + h, b)); } };
  if (k === 'brick' || k === 'block') {
    const h = k === 'brick' ? 75 : 225, w = k === 'brick' ? 225 : 450;
    if (face === 'n') courses(h, w); else if (face === 'u') for (let x = h; x < a; x += h) seg(x, 0, x, b); else for (let x = w; x < a; x += w) seg(x, 0, x, b);
  } else if (k === 'stone') {
    if (face === 'n') { let y = 0; while (y < b) { const h = 110 + R() * 90; if (y) seg(0, y, a, y); let x = R() * 200; while (x < a) { seg(x, y, x, Math.min(y + h, b)); x += 140 + R() * 260; } y += h; } }
    else for (let i = 0; i < a * b / 16000; i++) { const x = R() * a * .92, y = R() * b * .9; seg(x, y, x + a * .06, y + b * .08); }
  } else if (k === 'board') {
    if (face === 'n') { for (let y = 600; y < b; y += 600) seg(0, y, a, y); for (let x = 1200; x < a; x += 1200) seg(x, 0, x, b); }
    else if (b > 14) { const s = Math.max(b, 28); for (let x = 0; x < a; x += s) { const e = Math.min(x + s / 2, a), g = Math.min(x + s, a); seg(x, 0, e, b * (e - x) / (s / 2)); if (g > e) seg(e, b, g, b - b * (g - e) / (s / 2)); } }
  } else if (k === 'wool') {
    if (face === 'n') for (let i = 0; i < a * b / 9000; i++) { const x = R() * a, y = R() * b, l = 18 + R() * 26, t = R() * 3; const x2 = x + l * Math.cos(t), y2 = y + l * Math.sin(t); if (x2 > 0 && x2 < a && y2 < b) seg(x, y, x2, y2); }
    else if (b > 14) { const s = Math.max(b * .55, 20), N = 6; let px = 0, py = b / 2; for (let x = 0; x < a; x += s / N) { const y = b / 2 + b * .42 * Math.sin(x / s * 2 * Math.PI); if (x) seg(px, py, x, y); px = x; py = y; } }
  } else if (k === 'bead' || k === 'gravel' || k === 'conc') {
    const den = k === 'conc' ? 5200 : k === 'gravel' ? 2000 : 2600, m = Math.min(a * b / den, 260), s = k === 'gravel' ? 13 : k === 'bead' ? 7 : 6;
    for (let i = 0; i < m; i++) { const x = R() * (a - s), y = R() * (b - s); if (b < s * 1.6 || a < s * 1.6) break; if (k === 'conc' && i % 3) { seg(x, y, x + 3, y + 1); continue; } seg(x, y, x + s, y + s * .2); seg(x + s, y + s * .2, x + s * .5, y + s); seg(x + s * .5, y + s, x, y); }
  } else if (k === 'wood') {
    const long = face === 'n' ? b > a : false;
    if (face === 'n') { const w = long ? a : b, g = Math.max(12, w / 4); for (let q = g; q < w - 2; q += g) long ? seg(q, 0, q, b) : seg(0, q, a, q); }
    else if (Math.min(a, b) > 15 && a < 260) { seg(0, 0, a, b); seg(0, b, a, 0); } else for (let y = 14; y < b; y += 14) seg(0, y, a, y);
  } else if (k === 'osb') { if (face === 'n') for (let i = 0; i < a * b / 5200; i++) { const x = R() * a, y = R() * b, t = R() * 3; const x2 = x + 34 * Math.cos(t), y2 = y + 34 * Math.sin(t); if (x2 > 0 && x2 < a && y2 < b) seg(x, y, x2, y2); } }
  else if (k === 'clad') { if (face === 'n') for (let y = 140; y < b; y += 140) seg(0, y, a, y); }
  else if (k === 'slate' || k === 'tile') { if (face === 'n') courses(k === 'slate' ? 200 : 320, k === 'slate' ? 300 : 330); }
  else if (k === 'metal') { if (face === 'n') for (let x = 300; x < a; x += 300) seg(x, 0, x, b); }
  else if (k === 'ftile') { if (face === 'n') { for (let y = 300; y < b; y += 300) seg(0, y, a, y); for (let x = 300; x < a; x += 300) seg(x, 0, x, b); } }
  else if (k === 'render') { if (face === 'n') for (let i = 0; i < a * b / 7000; i++) { const x = R() * a, y = R() * b; seg(x, y, Math.min(a, x + 5), y); } }
  else if (k === 'soil') { if (face !== 'n') for (let x = -b; x < a; x += 70) { const x1 = Math.max(x, 0), x2 = Math.min(x + b, a); if (x2 > x1) seg(x1, x1 - x, x2, x2 - x); } }
  return o;
}

function layerNote(L) {
  if (L.kind === 'loft') return L.name;
  let s = L.name + (n(L.t) >= 1 ? `, ${+n(L.t).toFixed(1)}${L.kind === 'taper' ? '–' + n(L.t2) : ''}\u00a0mm` : '');
  if (L.bridge) s += `, with ${L.bridge.name || 'bridging'}` + (L.bridge.mode === 'pct' ? ` (${+n(L.bridge.pct).toFixed(1)}%)` : ` at ${n(L.bridge.s)} mm`);
  return s;
}

const ring = (out, text, a) => { out.push({ t: 'dot', x: a.q[0], y: a.q[1], r: 9.5, fill: '#fff', stroke: INK }); text(a.q[0], a.q[1] + 4, String(a.i + 1), 11.5, { anchor: 'middle', bold: true }); };
/* numbered notes in a column on the right, with leader lines */
function column(out, text, A, W, H, fs) {
  const lx = W * .665, max = Math.floor((W - lx - 24) / (fs * .53));
  A.sort((a, b) => a.q[1] - b.q[1]);
  A.forEach(a => { const ws = a.note.split(' '); a.ls = ['']; ws.forEach(w => { const j = a.ls.length - 1; if ((a.ls[j] + ' ' + w).trim().length > max) a.ls.push(w); else a.ls[j] = (a.ls[j] + ' ' + w).trim(); }); a.h = a.ls.length * fs * 1.22 + 7; });
  let y = 10; A.forEach(a => { a.y = Math.max(a.q[1] - fs * .6, y); y = a.y + a.h; });
  let lim = H - 6; for (let j = A.length - 1; j >= 0; j--) { if (A[j].y + A[j].h > lim) A[j].y = lim - A[j].h; lim = A[j].y; }
  A.forEach(a => { const yy = a.y + fs * .62; if (a.pin) ring(out, text, a); else out.push({ t: 'line', p: [a.q, [lx - 26, yy], [lx - 6, yy]], stroke: INK, sw: .8 }, { t: 'dot', x: a.q[0], y: a.q[1], r: 2.6, fill: INK, stroke: '#fff' }); text(lx, a.y + fs, String(a.i + 1), fs, { bold: true }); a.ls.forEach((s, j) => text(lx + fs * 1.6, a.y + fs + j * fs * 1.22, s, fs)); });
}

/* a whole window beside an enlarged cut corner of its glass and frame */
const FRAMECOL = { wood: '#e9e4da', metal: '#a9b3ba', solid: '#8f9aa2' }, GLASS = '#cfe4ea', COAT = '#d97a00';
function winScene(c, o = {}) {
  const W = o.w || 900, H = o.h || 560, full = o.labels === 'full', plain = o.labels === 'none', X = root.UWindow, w = c.win, roof = c.type === 'roofwin', p = (roof ? Math.min(Math.max(n(c.pitch), 5), 90) : 90) * Math.PI / 180;
  let g = X.geometry(w); const ent = w.size === 'enter';
  if (ent) { const s = Math.sqrt(Math.max(n(w.Ag) + n(w.Af), .01)) * 1000, f = (s - Math.sqrt(Math.max(n(w.Ag), 0)) * 1000) / 2; g = { ...g, W: s, H: s, side: f, top: f, bot: f, mull: 0, tr: 0, cols: 1, rows: 1, pn: false, ph: 0, lw: s - 2 * f, lh: s - 2 * f }; }
  const lw = Math.max(g.lw, 1), lh = Math.max(g.lh, 1), np = Math.max(X.paneCount(w), 1), fc = /timber|wood|oak|pine/i.test(w.frame.name || '') ? COL.wood : FRAMECOL[w.frame.cls] || FRAMECOL.wood;
  const panes = w.glass.mode === 'calc' && w.glass.panes.length ? w.glass.panes.map(x => Math.max(n(x.t), 1)) : Array(np).fill(4), gaps = w.glass.mode === 'calc' ? w.glass.gaps.map(x => Math.max(n(x.w), 1)) : Array(np - 1).fill(16);
  /* one view: shapes in their own coordinates, u along, v up the window, z towards the outside */
  const view = ang => {
    const cs = Math.cos(ang), sn = Math.sin(ang), P = (u, v, z) => { const y = -v * cs + z * sn, h = v * sn + z * cs; return [(u - y) * C30, (u + y) * S30 - h]; }, items = [], up = sn >= cs;
    const poly = (q, col, k, x) => items.push({ t: 'poly', p: q, fill: shade(col, k), stroke: INK, sw: .7, ...x });
    const box = (u0, u1, v0, v1, z0, z1, col) => { poly([P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)], col, .84); const v = up ? v1 : v0; poly([P(u0, v, z0), P(u1, v, z0), P(u1, v, z1), P(u0, v, z1)], col, up ? 1.03 : .9); poly([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], col, .95); };
    return { P, items, box, up, poly };
  };
  const A = view(p), D = 70, zg = 38, { P } = A, cuts = [];
  const cx = i => g.side + i * (lw + g.mull), y0 = g.bot + (g.pn ? g.ph + g.tr : 0), ry = j => y0 + j * (lh + g.tr), topY = ry(g.rows - 1) + lh;
  const barsOn = w.bars.on && !ent;
  const pane = (x, y) => { A.box(x, x + lw, y, y + lh, zg - 24, zg, GLASS); if (o.detail !== false) { const q = (s, t) => P(x + lw * s, y + lh * t, zg); [[.12, .55, .45, .9], [.2, .5, .5, .82]].forEach(s => A.items.push({ t: 'line', p: [q(s[0], s[1]), q(s[2], s[3])], stroke: '#ffffff', sw: 1.6 })); }
    if (barsOn) { const bw = 11; for (let k = 1; k <= g.bv; k++) { const u = x + lw * k / (g.bv + 1); A.poly([P(u - bw, y, zg), P(u + bw, y, zg), P(u + bw, y + lh, zg), P(u - bw, y + lh, zg)], fc, 1); } for (let k = 1; k <= g.bh; k++) { const v = y + lh * k / (g.bh + 1); A.poly([P(x, v - bw, zg), P(x + lw, v - bw, zg), P(x + lw, v + bw, zg), P(x, v + bw, zg)], fc, 1); } } };
  const sill = () => A.box(g.side, g.W - g.side, 0, g.bot, 0, D, fc), head = () => A.box(g.side, g.W - g.side, topY, g.H, 0, D, fc);
  A.box(0, g.side, 0, g.H, 0, D, fc); (A.up ? sill : head)();
  for (let i = 0; i < g.cols; i++) {
    const seq = []; if (g.pn) seq.push(() => A.box(cx(i), cx(i) + lw, g.bot, g.bot + g.ph, 14, zg + 8, fc), () => A.box(cx(i), cx(i) + lw, g.bot + g.ph, g.bot + g.ph + g.tr, 0, D, fc));
    for (let j = 0; j < g.rows; j++) { seq.push(() => pane(cx(i), ry(j))); if (j < g.rows - 1) seq.push(() => A.box(cx(i), cx(i) + lw, ry(j) + lh, ry(j + 1), 0, D, fc)); }
    (A.up ? seq : seq.reverse()).forEach(f => f()); if (i < g.cols - 1) A.box(cx(i) + lw, cx(i + 1), g.bot, topY, 0, D, fc);
  }
  (A.up ? head : sill)(); A.box(g.W - g.side, g.W, 0, g.H, 0, D, fc);
  const fit = (items, x0, y0, x1, y1) => { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; items.forEach(i => i.p.forEach(([x, y]) => { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); })); const k = Math.min((x1 - x0) / (e - a), (y1 - y0) / (f - b)), ox = x0 + (x1 - x0 - k * (e - a)) / 2 - k * a, oy = y0 + (y1 - y0 - k * (f - b)) / 2 - k * b; return ([x, y]) => [ox + k * x, oy + k * y]; };
  const out = [], put = (items, M) => items.forEach(i => out.push({ ...i, p: i.p.map(M) })), text = (x, y, s, size, z = {}) => out.push({ t: 'text', x, y, s, size, fill: INK, anchor: 'start', ...z });
  if (plain) { put(A.items, fit(A.items, 4, 4, W - 4, H - 4)); return { w: W, h: H, items: out }; }

  const fs = o.fs || 13, aw = full ? W * .62 : W, MA = fit(A.items, 26, 34, aw * .5 - 6, H - 44); put(A.items, MA);
  /* cut corner: panes step down towards the outside so each one shows */
  const B = view(Math.PI / 2), U = 150, Q = B.P, tot = panes.reduce((s, x) => s + x, 0) + gaps.reduce((s, x) => s + x, 0), marks = {}, h0 = 215, step = Math.min(46, 120 / np), z0 = -16, z1 = tot + 16;
  B.box(0, U, -62, 0, z0, z1, fc); B.box(0, U, 0, 16, z0, 0, fc);
  let z = 0; panes.forEach((t, i) => {
    const hh = h0 - i * step; B.box(0, U, 0, hh, z, z + t, GLASS); if (i === (np > 1 ? np - 1 : 0)) marks.glass = Q(U * .5, hh * .72, z + t);
    const gp = w.glass.gaps[i], G = w.glass.mode === 'calc' && gp; if (G && n(gp.e1) < .4 && String(gp.e1) !== '' && i < np - 1) cuts.push([Q(U, 0, z + t), Q(U, hh, z + t), Q(0, hh, z + t)]);
    z += t; if (i < np - 1) { B.box(0, U, 3, 13, z, z + gaps[i], w.psi.spacer === 'warm' && w.psi.mode !== 'user' ? '#4a4f55' : '#c3cad0'); marks.edge = Q(U, 8, z + gaps[i] / 2); z += gaps[i]; if (G && String(gp.e2) !== '' && n(gp.e2) < .4) cuts.push([Q(U, 0, z), Q(U, h0 - (i + 1) * step, z), Q(0, h0 - (i + 1) * step, z)]); }
  });
  B.box(0, U, 0, 16, tot, z1, fc); cuts.forEach(q => B.items.push({ t: 'line', p: q, stroke: COAT, sw: 2 }));
  marks.frame = Q(U * .72, -34, z1); const MB = fit(B.items, aw * .55, 44, aw - 22, H - 44); put(B.items, MB);

  const wid = s => s.length * fs * .53, tag = (s, x, y, dark) => { const b = wid(s) + 12; x = Math.min(Math.max(x - b / 2, 2), aw - b - 2); out.push({ t: 'poly', p: [[x, y - fs * .8], [x + b, y - fs * .8], [x + b, y + fs * .65], [x, y + fs * .65]], fill: dark ? INK : '#ffffff', stroke: INK, sw: .8 }); text(x + b / 2, y + fs * .3, s, fs, { anchor: 'middle', fill: dark ? '#ffffff' : INK }); };
  tag(c.semi && c.semi.on ? 'Unheated space side' : 'Outside face', aw * .25, 14, true); tag('Cut through the glass edge', aw * .77, 14);
  if (!ent) { const b = MA(P(g.W / 2, 0, D)), l = MA(P(0, g.H / 2, D)), r = MA(P(g.W, g.H * .5, 0)); tag(`${+g.W.toFixed(0)} mm`, b[0] - 4, Math.min(b[1] + 20, H - 14)); tag(`${+g.H.toFixed(0)} mm`, l[0], l[1]); } else tag('Shape not to scale', aw * .25, H - 14);
  if (cuts.length) { const y = H - 14, s = 'Low-e coating', x = aw * .77 - wid(s) / 2; out.push({ t: 'line', p: [[x - 24, y], [x - 6, y]], stroke: COAT, sw: 2.4 }); text(x, y + fs * .3, s, fs); }

  const note = [], Fm = v => +n(v).toFixed(3), wd = X.windowU(c, () => {}, () => ({}), []);
  const gl = w.glass.mode === 'calc' ? panes.map((t, i) => `${t} mm glass` + (i < np - 1 ? `, ${gaps[i]} mm ${X.GAS[w.glass.gaps[i].gas][0].toLowerCase()}` : '')).join(', ') : `${w.glass.name || ['', 'Single', 'Double', 'Triple', 'Quadruple'][np] + ' glazing'}`;
  note.push({ i: 0, q: MB(marks.glass), note: `${w.glass.mode === 'calc' && w.glass.name ? w.glass.name + ': ' : ''}${gl}. Ug\u00a0${wd.Ug.toFixed(2)}` }, { i: 1, q: MB(marks.frame), note: `${w.frame.name || 'Frame'}. Uf\u00a0${wd.Uf.toFixed(2)}` });
  if (marks.edge) note.push({ i: 2, q: MB(marks.edge), note: `Glass edge and spacer. Ψg\u00a0${Fm(wd.psi)}` });
  if (barsOn && wd.g.lgb) note.push({ i: 3, pin: 1, q: MA(g.bv ? P(cx(0) + lw / (g.bv + 1), ry(0) + lh * .3, zg) : P(cx(0) + lw * .3, ry(0) + lh / (g.bh + 1), zg)), note: `Glazing bars, ${wd.g.lgb.toFixed(2)} m` });
  if (g.pn) note.push({ i: 4, pin: 1, q: MA(P(cx(0) + lw * .7, g.bot + g.ph * .5, zg + 8)), note: `Solid panel. Up\u00a0${n(w.panel.U).toFixed(2)}` });
  if (full) column(out, text, note, W, H, fs); else note.forEach(a => ring(out, text, a));
  return { w: W, h: H, items: out };
}

function scene(c, o = {}) {
  if ((E.TYPES[c.type] || {}).win) return winScene(c, o);
  const W = o.w || 900, H = o.h || 560, full = o.labels === 'full', plain = o.labels === 'none', T = E.TYPES[c.type] || E.TYPES.wall, G = T.ground;
  const U = 1100, V = 1050, p = T.axis === 'pitch' ? Math.min(Math.max(n(c.pitch), 5), 80) * Math.PI / 180 : 0;
  const world = T.axis === 'wall' ? (u, v, z) => [u, z, v] : p ? (u, v, z) => [u, v * Math.cos(p) + z * Math.sin(p), -v * Math.sin(p) + z * Math.cos(p)] : (u, v, z) => [u, v, z];
  const iso = (x, y, z) => [(x - y) * C30, (x + y) * S30 - z];
  let shear = 0; const P = (u, v, z, s = 0) => iso(...world(u, v, z + s * shear * u / U));
  const items = []; let seed = 3;
  const src = (c.layers || []).map((L, i) => ({ L, i })), st = T.axis === 'floor' ? src.slice().reverse() : src;
  const face = (q, a, b, col, k, kind, op) => {
    items.push({ t: 'poly', p: q, fill: shade(col, k), stroke: INK, sw: .7, op });
    if (o.detail === false || op) return;
    const m = (x, y) => { const s = x / a, r = y / b; return [0, 1].map(j => (1 - s) * (1 - r) * q[0][j] + s * (1 - r) * q[1][j] + s * r * q[2][j] + (1 - s) * r * q[3][j]); };
    const tx = texture(kind[0], a, b, kind[1], ++seed); if (tx.length) items.push({ t: 'segs', p: tx.map(s => [...m(s[0], s[1]), ...m(s[2], s[3])]), stroke: kind[0] === 'memb' || kind[0] === 'slate' ? '#c9cfd6' : INK, sw: kind[0] === 'brick' || kind[0] === 'block' ? .55 : .45, op: .55 });
  };
  const box = (u0, u1, v0, v1, z0, z1, tex, s0 = 0, s1 = 0, op) => {
    const col = COL[tex] || '#dddddd';
    face([P(u1, v0, z0, s0), P(u1, v1, z0, s0), P(u1, v1, z1, s1), P(u1, v0, z1, s1)], v1 - v0, z1 - z0, col, .84, [tex, 'u'], op);
    face([P(u0, v1, z0, s0), P(u1, v1, z0, s0), P(u1, v1, z1, s1), P(u0, v1, z1, s1)], u1 - u0, z1 - z0, col, T.axis === 'wall' ? 1.02 : .92, [tex, 'v'], op);
    face([P(u0, v0, z1, s1), P(u1, v0, z1, s1), P(u1, v1, z1, s1), P(u0, v1, z1, s1)], u1 - u0, v1 - v0, col, T.axis === 'wall' ? .94 : 1.02, [tex, 'n'], op);
  };
  const dash = pts => items.push({ t: 'line', p: pts, stroke: '#6b7076', sw: 1.1, dash: [5, 4] });
  const vis = L => L.kind === 'loft' ? 0 : L.kind === 'air' ? Math.max(n(L.t), 8) : Math.max(n(L.t), 4);
  const total = st.reduce((s, x) => s + vis(x.L), 0);

  /* ground and void under floors */
  const g = c.ground || {}, tags = [];
  if (G && T.axis === 'floor') {
    const gap = G === 'susp' ? 330 : G === 'overbase' ? 520 : 0, wt = 110;
    box(-60, U + 60, -60, V + 60, -gap - 190, -gap, 'soil');
    if (gap) { box(-60, wt - 60, -60, V + 60, -gap, 0, 'block'); box(wt - 60, U + 60, -60, wt - 60, -gap, 0, 'block');
      if (G === 'susp') for (const u of [330, 800]) { const a = -gap * .72, b = -gap * .5, v = wt - 60; items.push({ t: 'poly', p: [P(u, v, a), P(u + 120, v, a), P(u + 120, v, b), P(u, v, b)], fill: '#2b2f33', stroke: INK, sw: .6 }); }
      box(U * .52, U * .52 + 100, V * .5, V * .5 + 100, -gap, 0, 'block'); }
    tags.push(['Ground', P(U + 60, V * .55, -gap - 95), 'g']); if (gap) tags.push([G === 'susp' ? 'Ventilated void' : 'Unheated basement', P(U * .32, V, -gap * .5), 'c']);
  }

  /* layers */
  const solids = st.filter(x => !['air', 'loft'].includes(x.L.kind)).length || 1, strip = Math.min(170, .74 * V / solids);
  let z = 0, i = 0, ss = 0, vPrev = V; const anchors = [];
  shear = Math.max(0, ...st.map(x => x.L.kind === 'taper' ? n(x.L.t2) - n(x.L.t) : 0));
  for (const { L, i: idx } of st) {
    const t = vis(L), z1 = z + t; if (L.kind === 'loft') { anchors.push({ i: idx, L, loft: true }); continue; }
    const b = L.bridge && E.bridgeFrac(L.bridge) > 0 ? L.bridge : null, air = L.kind === 'air';
    const vi = air ? Math.max(vPrev - (b ? strip * .5 : 0), 60) : Math.max(V - i * strip, 60), s1 = L.kind === 'taper' ? 1 : ss, tex = air ? null : L.tex || 'plain';
    const pieces = [];
    if (b) {
      const along = b.dir === 'v', len = along ? vi : U, fr = E.bridgeFrac(b), sp = Math.min(Math.max(n(b.s) || 400, 200), 700), w = Math.max(b.steel ? 6 : b.mode === 'pct' ? Math.min(Math.max(n(b.w) || sp * fr, 14), sp * .6) : n(b.w), 6);
      let x = 0; for (let q = sp * .35; q < len; q += sp) { const e = Math.min(q + w, len); pieces.push([x, q, 0], [q, e, 1]); x = e; } pieces.push([x, len, 0]);
      for (const [q, e, on] of pieces) { if (e - q < 1) continue; const tx = on ? b.tex || 'wood' : tex; if (!tx) continue; along ? box(0, U, q, e, z, z1, tx, ss, s1) : box(q, e, 0, vi, z, z1, tx, ss, s1); }
    } else if (!air) box(0, U, 0, vi, z, z1, tex, ss, s1);
    if (!air && (L.fix || []).some(f => n(f.n) > 0) && o.detail !== false) for (let k = 0; k < 4; k++) for (const v of [vi - strip * .5]) { const q = P(120 + k * 250, v, z1, s1); items.push({ t: 'dot', x: q[0], y: q[1], r: 9, fill: '#fff', stroke: INK }); }
    if (air) { const a = P(U, vi, z), d = P(U, vi, z1); anchors.push({ i: idx, L, p: P(U, Math.max(vi - 12, 0), (z + z1) / 2, ss), air: true }); if (!b) dash([a, d]); }
    else { const last = i === solids - 1; anchors.push({ i: idx, L, p: P(U * .93, last ? vi * .5 : vi - strip * .5, z1, s1) }); vPrev = vi; i++; }
    z = z1; ss = s1;
  }
  /* edge insulation */
  if (G === 'slab' && g.edge && g.edge !== 'none') {
    const D = n(g.eD), t = Math.max(n(g.et), 20), zt = total; if (g.edge === 'v') box(0, U, V, V + t, zt - D, zt, 'board', 0, 0, .55); else box(0, U, V, V + D, 0, t, 'board', 0, 0, .7);
    tags.push(['Edge insulation', P(U * .35, V + (g.edge === 'v' ? t : D * .6), g.edge === 'v' ? zt - D * .5 : t), 'c']);
  }
  /* loft outline, unheated space outline */
  if (c.type === 'roofceil') {
    const h = V / 2 * Math.tan(Math.min(Math.max(n(c.pitch) || 35, 10), 60) * Math.PI / 180), a = u => P(u, 0, total), r = u => P(u, V / 2, total + h), e = u => P(u, V, total);
    for (const u of [0, U]) dash([a(u), r(u), e(u)]); dash([r(0), r(U)]); for (const u of [U * .33, U * .66]) dash([r(u), e(u)]); dash([e(0), e(U)]);
    const q = P(U, V / 2, total + h * .45); anchors.filter(x => x.loft).forEach(x => { x.p = q; });
  }
  if (c.type === 'roofrafterflat') { const y = V * Math.cos(p), zb = -V * Math.sin(p); const q = (x, a, b) => iso(x, a, b); dash([q(U, 0, zb + 40), q(U, y, zb + 40), q(0, y, zb + 40)]); tags.push(['Flat ceiling', q(U * .5, y, zb + 40), 'c']); }
  const sm = c.semi && c.semi.on && !G;
  if (sm && c.type !== 'roofceil') {
    const d = 420, z0 = T.axis === 'floor' ? -d : z, z1 = T.axis === 'floor' ? 0 : z + d, q = (u, v, w) => P(u, v, w);
    dash([q(U, V, z0), q(U, V, z1), q(0, V, z1), q(0, V, z0)]); dash([q(U, V, z0), q(U, 0, z0), q(U, 0, z1), q(U, V, z1)]); if (T.axis === 'floor') dash([q(0, V, z0), q(U, V, z0)]); else dash([q(0, V, z1), q(0, 0, z1), q(U, 0, z1)]);
    tags.push(['Unheated space', T.axis === 'floor' ? q(U * .5, V, z0 / 2) : q(U * .4, V * .1, z1), 'c']);
  }
  anchors.forEach(a => { if (!a.p) a.p = P(U * .9, 60, z); });

  /* fit */
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const see = ([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  items.forEach(it => { if (it.t === 'poly' || it.t === 'line') it.p.forEach(see); }); if (x0 > x1) { x0 = y0 = 0; x1 = y1 = 1; }
  const pad = plain ? 4 : 14, top = plain ? 4 : 30, aw = full ? W * .6 : W, k = Math.min((aw - 2 * pad) / (x1 - x0), (H - top - pad) / (y1 - y0));
  const ox = pad + ((aw - 2 * pad) - k * (x1 - x0)) / 2 - k * x0, oy = top + ((H - top - pad) - k * (y1 - y0)) / 2 - k * y0, X = ([x, y]) => [ox + k * x, oy + k * y];
  const out = items.map(it => it.t === 'segs' ? { ...it, p: it.p.map(s => [...X([s[0], s[1]]), ...X([s[2], s[3]])]) } : it.t === 'dot' ? { ...it, x: X([it.x, it.y])[0], y: X([it.x, it.y])[1], r: Math.max(it.r * k, 1.4) } : { ...it, p: it.p.map(X) });
  const text = (x, y, s, size, x_ = {}) => out.push({ t: 'text', x, y, s, size, fill: INK, anchor: 'start', ...x_ });
  if (!plain) {
    const fs = o.fs || 13, wid = s => s.length * fs * .53;
    const tag = (s, q, dark) => { const w = wid(s) + 12; let x = Math.min(Math.max(q[0] - w / 2, 2), aw - w - 2), y = q[1]; out.push({ t: 'poly', p: [[x, y - fs * .8], [x + w, y - fs * .8], [x + w, y + fs * .65], [x, y + fs * .65]], fill: dark ? INK : '#ffffff', stroke: INK, sw: .8 }); text(x + w / 2, y + fs * .3, s, fs, { anchor: 'middle', fill: dark ? '#ffffff' : INK }); };
    tags.forEach(t => tag(t[0], X(t[1])));
    const wall = T.axis === 'wall', far = wall ? 'Inside' : T.axis === 'floor' ? 'Inside' : sm ? 'Unheated space' : 'Outside', near = wall ? (G ? 'Ground' : sm ? null : 'Outside') : T.axis === 'floor' ? null : 'Inside';
    if (wall) { tag(far, [aw - 40, top - 8], true); if (near) tag(near, [40, H - 16], true); }
    else { tag(far + (T.axis === 'floor' ? ', above' : ''), [aw * .16, 16], true); if (near) tag(near + ', below', [aw * .16, H - 16], true); else if (c.type === 'exposed' && !sm) tag('Outside air, below', [aw * .16, H - 16], true); }
    const A = anchors.map(a => ({ ...a, q: X(a.p) }));
    if (full) {
      A.forEach(a => { a.note = layerNote(a.L); }); column(out, text, A, W, H, fs);
    } else {
      const used = []; A.forEach(a => { let [x, y] = a.q; x = Math.min(x, W - 12); while (used.some(u => Math.hypot(u[0] - x, u[1] - y) < 19)) { x += x > W - 34 ? -20 : 0; y += x > W - 34 ? 0 : 6; if (x <= W - 34) x += 14; if (x > W - 12) { x = W - 12; y += 19; } } used.push([x, y]);
        if (Math.hypot(x - a.q[0], y - a.q[1]) > 3) out.push({ t: 'line', p: [a.q, [x, y]], stroke: INK, sw: .8 }); out.push({ t: 'dot', x, y, r: 9.5, fill: '#fff', stroke: INK }); text(x, y + 4, String(a.i + 1), 11.5, { anchor: 'middle', bold: true }); });
    }
  }
  return { w: W, h: H, items: out };
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function svg(s, label) {
  const r = v => v.toFixed(1), path = p => 'M' + p.map(q => r(q[0]) + ' ' + r(q[1])).join('L');
  return `<svg viewBox="0 0 ${s.w} ${s.h}" role="img" aria-label="${esc(label || 'Isometric drawing of the element')}">` + s.items.map(i => {
    const op = i.op ? ` opacity="${i.op}"` : '';
    if (i.t === 'poly') return `<path d="${path(i.p)}Z" fill="${i.fill}" stroke="${i.stroke}" stroke-width="${i.sw}" stroke-linejoin="round"${op}/>`;
    if (i.t === 'line') return `<path d="${path(i.p)}" fill="none" stroke="${i.stroke}" stroke-width="${i.sw}"${i.dash ? ` stroke-dasharray="${i.dash}"` : ''}/>`;
    if (i.t === 'segs') return `<path d="${i.p.map(q => `M${r(q[0])} ${r(q[1])}L${r(q[2])} ${r(q[3])}`).join('')}" fill="none" stroke="${i.stroke}" stroke-width="${i.sw}"${op}/>`;
    if (i.t === 'dot') return `<circle cx="${r(i.x)}" cy="${r(i.y)}" r="${i.r}" fill="${i.fill}" stroke="${i.stroke}" stroke-width=".9"/>`;
    return `<text x="${r(i.x)}" y="${r(i.y)}" font-size="${i.size}" fill="${i.fill}" text-anchor="${i.anchor}"${i.bold ? ' font-weight="600"' : ''}>${esc(i.s)}</text>`;
  }).join('') + '</svg>';
}
root.UDraw = { scene, svg, layerNote, esc };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.UDraw;
