/* U-value calculation engine.
   EN ISO 6946:2017 (combined method, Annexes C to F), EN ISO 13370:2017 (ground), BR 443:2019 conventions,
   TGD L / DEAP unheated-space resistance. Pure functions: no page access.
   Text markup used in step strings: _{sub} and ^{sup}. */
(function (root) {
const SIGMA = 5.67e-8;
const n = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; };
const has = v => v !== null && v !== undefined && v !== '' && isFinite(parseFloat(v));
const f = (v, d = 3) => (isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d) : '–');

const TYPES = {
  wall:        { name: 'External wall', group: 'Walls', flow: 'h', axis: 'wall', target: 'wall' },
  basewall:    { name: 'Basement wall (heated basement)', group: 'Walls', flow: 'h', axis: 'wall', ground: 'basewall', target: 'wall' },
  roofceil:    { name: 'Pitched roof, insulated at ceiling', group: 'Roofs', flow: 'u', axis: 'flat', target: 'pitchceil' },
  roofrafter:  { name: 'Pitched roof, insulated at rafter', group: 'Roofs', flow: 'u', axis: 'pitch', target: 'pitchslope' },
  roofrafterflat: { name: 'Pitched roof, insulated at rafter, flat ceiling below', group: 'Roofs', flow: 'u', axis: 'pitch', target: 'pitchslope' },
  roofflat:    { name: 'Flat roof', group: 'Roofs', flow: 'u', axis: 'flat', target: 'flat' },
  slab:        { name: 'Ground floor, slab on ground', group: 'Floors', flow: 'd', axis: 'floor', ground: 'slab', target: 'ground' },
  susp:        { name: 'Ground floor, suspended', group: 'Floors', flow: 'd', axis: 'floor', ground: 'susp', target: 'ground' },
  exposed:     { name: 'Exposed floor (outside air or unheated space below)', group: 'Floors', flow: 'd', axis: 'floor', target: 'expfloor' },
  basefloor:   { name: 'Basement floor (heated basement)', group: 'Floors', flow: 'd', axis: 'floor', ground: 'basefloor', target: 'ground' },
  window:      { name: 'Window', group: 'Windows and glazed doors', flow: 'h', axis: 'wall', win: true, target: 'window' },
  roofwin:     { name: 'Roof window', group: 'Windows and glazed doors', flow: 'h', axis: 'pitch', win: true, target: 'window' },
  gdoor:       { name: 'Glazed door', group: 'Windows and glazed doors', flow: 'h', axis: 'wall', win: true, target: 'window' },
  overbase:    { name: 'Floor over unheated basement', group: 'Floors', flow: 'd', axis: 'floor', ground: 'overbase', target: 'ground' },
};

const RSI = { h: 0.13, u: 0.10, d: 0.17 }, RSE = 0.04;
const FLOW = { h: 'horizontal', u: 'upwards', d: 'downwards' };

/* Semi-exposed: effective resistance of common unheated spaces */
const RU = [
  ['Garage', [
    ['g1', 'Single garage, fully integral: side wall, end wall and floor', 0.33, 'TGD L App. A / SAP Table 3.1'],
    ['g2', 'Single garage, fully integral: one wall and floor', 0.25, 'TGD L App. A / SAP Table 3.1'],
    ['g3', 'Single garage, partly integral, displaced forward: side wall, end wall and floor', 0.26, 'TGD L App. A / SAP Table 3.1'],
    ['g4', 'Single garage, adjacent: one wall', 0.09, 'TGD L App. A'],
    ['g5', 'Double garage, fully integral: side wall, end wall and floor', 0.28, 'SAP Table 3.2'],
  ]],
  ['Garage inside the insulated envelope', [
    ['h1', 'Single garage, fully integral: side wall, end wall and floor', 0.68, 'SAP Table 3.1'],
    ['h2', 'Single garage, fully integral: one wall and floor', 0.54, 'SAP Table 3.1'],
    ['h3', 'Single garage, partly integral, displaced forward: side wall, end wall and floor', 0.56, 'SAP Table 3.1'],
    ['h4', 'Double garage, fully integral: side wall, end wall and floor', 0.59, 'SAP Table 3.2'],
    ['h5', 'Double garage, half integral: side wall, halves of end wall and floor', 0.34, 'SAP Table 3.2'],
    ['h6', 'Double garage, partly integral, displaced forward: part of side wall, end wall and some floor', 0.28, 'SAP Table 3.2'],
  ]],
  ['Stairwell in flats', [
    ['s1', 'Stairwell, facing wall exposed', 0.82, 'TGD L App. A'],
    ['s2', 'Stairwell, facing wall not exposed', 0.90, 'TGD L App. A'],
  ]],
  ['Access corridor in flats', [
    ['c1', 'Corridor, facing wall exposed, corridor above or below', 0.31, 'TGD L App. A'],
    ['c2', 'Corridor, facing wall exposed, corridors above and below', 0.23, 'TGD L App. A'],
    ['c3', 'Corridor, facing wall not exposed, corridor above or below', 0.43, 'TGD L App. A'],
    ['c4', 'Corridor, facing wall not exposed, corridors above and below', 0.40, 'SAP Table 3.3'],
  ]],
  ['Conservatory (thermally separated)', [
    ['v1', 'Conservatory or sunroom, one shared wall', 0.06, 'TGD L App. A'],
    ['v2', 'Conservatory in the angle of the dwelling, two shared walls', 0.14, 'TGD L App. A'],
    ['v3', 'Conservatory in a recess, three shared walls', 0.25, 'TGD L App. A'],
  ]],
  ['Room in roof', [
    ['r1', 'Insulated knee (stud) wall of room in roof to loft', 0.50, 'DEAP Table 3.3'],
    ['r2', 'Insulated ceiling of the room below to loft', 0.50, 'DEAP Table 3.3'],
  ]],
];
const ruFind = k => { for (const [g, a] of RU) for (const r of a) if (r[0] === k) return { group: g, name: r[1], ru: r[2], src: r[3] }; return null; };
const ACH = [[0.1, 'No doors or windows, joints sealed, no vents'], [0.5, 'Joints well sealed, no vents'], [1, 'Joints well sealed, small vents'], [3, 'Some open joints or permanent vents (default)'], [10, 'Many open joints or large vents']];

/* Maximum U-values: [area-weighted average, individual element] */
const TARGETS = {
  new:   { name: 'New dwelling (TGD L 2022, Table 1)', pitchceil: [.16, .3], pitchslope: [.16, .3], flat: [.20, .3], wall: [.18, .6], ground: [.18, .6], expfloor: [.18, .6], window: [1.4, 3], ufh: .15 },
  exist: { name: 'Existing dwelling, material alteration or change of use (TGD L 2022, Table 5)', pitchceil: [.16, .35], pitchslope: [.25, .35], flat: [.25, .35], wall: [.35, .6], cavity: [.55, .6], ground: [.45, null], expfloor: [.25, .6], window: [1.4, 3], ufh: .15 },
  nonres:{ name: 'New building other than a dwelling (TGD L 2021, Table 1)', pitchceil: [.16, .3], pitchslope: [.16, .3], flat: [.20, .3], wall: [.21, .6], ground: [.21, .6], expfloor: [.21, .6], window: [1.65, 3], ufh: .15 },
};

/* ---------- air spaces: ISO 6946 Annex D ---------- */
function airSpace(L, flow) {
  const d = Math.max(n(L.t), 0.1) / 1000, e1 = n(L.e1) || 0.9, e2 = n(L.e2) || 0.9, tm = has(L.tm) ? n(L.tm) : 10, dT = has(L.dT) ? n(L.dT) : 5;
  const hr0 = 4 * SIGMA * (273.15 + tm) ** 3;
  let ha, haTxt;
  const still = 0.025 / d;
  if (dT <= 5) {
    const conv = flow === 'h' ? 1.25 : flow === 'u' ? 1.95 : 0.12 * d ** -0.44;
    ha = Math.max(conv, still);
    haTxt = `max(${flow === 'd' ? `0.12 × ${f(d)}^{−0.44}` : f(conv, 2)} ; 0.025/${f(d)})`;
  } else {
    const conv = flow === 'h' ? 0.73 * dT ** (1 / 3) : flow === 'u' ? 1.14 * dT ** (1 / 3) : 0.09 * dT ** 0.187 * d ** -0.44;
    ha = Math.max(conv, still);
    haTxt = `max(${f(conv, 2)} for ΔT = ${f(dT, 0)} K ; 0.025/${f(d)})`;
  }
  const b = n(L.airW) / 1000, small = b > 0 && b < 10 * d;
  let E, ETxt;
  if (small) {
    E = 1 / (1 / e1 + 1 / e2 - 2 + 2 / (1 + Math.sqrt(1 + (d * d) / (b * b)) - d / b));
    ETxt = 'divided airspace, 1 / [1/ε_{1} + 1/ε_{2} − 2 + 2/(1 + √(1 + d²/b²) − d/b)]';
  } else { E = 1 / (1 / e1 + 1 / e2 - 1); ETxt = `1 / (1/${f(e1, 2)} + 1/${f(e2, 2)} − 1)`; }
  const hr = E * hr0;
  return { R: 1 / (ha + hr), ha, hr, hr0, E, ETxt, haTxt, d, tm, over: d > 0.3 };
}

/* ---------- one layer ---------- */
function layerR(L, flow) {
  if (L.kind === 'air') {
    const a = airSpace(L, flow);
    if (has(L.R)) return { R: n(L.R), how: 'R entered directly' };
    return { R: a.R, air: a, how: 'ISO 6946 Annex D' };
  }
  if (L.kind === 'loft') return { R: n(L.R), how: L.loftNote || 'ISO 6946 roof space table' };
  if (has(L.R)) return { R: n(L.R), how: 'R entered directly' };
  const lam = n(L.lambda);
  return { R: lam > 0 ? n(L.t) / 1000 / lam : 0, how: lam > 0 ? `${f(n(L.t) / 1000, 4)} / ${f(lam)}` : 'no thickness or λ', bad: !(lam > 0) && n(L.t) > 0 };
}
function bridgeFrac(b) {
  if (!b) return 0;
  if (b.mode === 'pct') return Math.min(Math.max(n(b.pct) / 100, 0), 1);
  const s = n(b.s), w = n(b.w); if (!(s > 0)) return 0;
  return Math.min(w / s + n(b.extra) / 100, 1);
}

/* ---------- combined method, ISO 6946 clause 6.7 ---------- */
function combined(layers, flow, rsi, rse, opt = {}) {
  const rows = layers.map(L => {
    const m = layerR(L, flow), row = { L, R: m.R, how: m.how, air: m.air, bad: m.bad, frac: 0 };
    if (L.bridge && L.kind !== 'loft') {
      row.frac = bridgeFrac(L.bridge);
      row.Rb = n(L.bridge.lambda) > 0 ? n(L.t) / 1000 / n(L.bridge.lambda) : 0;
    }
    if (L.kind === 'taper') { row.R = n(L.lambda) > 0 ? n(L.t) / 1000 / n(L.lambda) : 0; row.how = 'at minimum thickness'; }
    return row;
  });
  // bridges: independent unless marked as lined up with the bridge before it
  const groups = [];
  rows.forEach(r => {
    if (!(r.frac > 0)) return;
    if (r.L.bridge.aligned && groups.length) { const g = groups[groups.length - 1]; g.rows.push(r); r.g = groups.length - 1; if (Math.abs(g.frac - r.frac) > 1e-4) r.misaligned = true; }
    else { groups.push({ frac: r.frac, rows: [r] }); r.g = groups.length - 1; }
  });
  const sections = [];
  const N = 1 << Math.min(groups.length, 8);
  for (let k = 0; k < N; k++) {
    let frac = 1, R = rsi + rse; const parts = [], via = [];
    groups.forEach((g, i) => { const on = !!(k & (1 << i)); frac *= on ? g.frac : 1 - g.frac; if (on) via.push(g.rows[0].L.bridge.name || 'bridge'); });
    rows.forEach(r => { const v = r.frac > 0 && (k & (1 << r.g)) ? r.Rb : r.R; parts.push(v); R += v; });
    sections.push({ frac, R, parts, via });
  }
  const upper = 1 / sections.reduce((s, x) => s + x.frac / x.R, 0);
  let lower = rsi + rse;
  rows.forEach(r => { r.Req = r.frac > 0 ? 1 / ((1 - r.frac) / r.R + r.frac / r.Rb) : r.R; lower += r.Req; });
  // light steel frame: BRE Digest 465 weighting in place of the mean
  let RT = (upper + lower) / 2, steel = null;
  const sr = rows.find(r => r.frac > 0 && r.L.bridge.steel);
  if (sr) {
    const b = sr.L.bridge, w = n(b.flange) || 40, s = n(b.s) || 600, d = n(sr.L.t) || 100;
    const p = 0.8 * (lower / upper) + 0.44 - 0.1 * (w / 40) - 0.2 * (600 / s) - 0.04 * (d / 100);
    steel = { p, w, s, d }; RT = p * upper + (1 - p) * lower;
  }
  const RTh = rsi + rse + rows.reduce((s, r) => s + r.R, 0); // ignoring bridging, for the corrections
  return { rows, groups, sections, upper, lower, RT, RTh, steel, err: 100 * (upper - lower) / (2 * RT), rsi, rse };
}

/* ---------- surface resistances: ISO 6946 clause 6.8 / Annex C ---------- */
function surfaces(c, T, flow) {
  const s = c.surf || {}, out = { rsi: RSI[flow], rse: RSE, how: `Table values, heat flow ${FLOW[flow]}` };
  if (T.ground === 'susp' || T.ground === 'overbase') { out.rse = 0.17; out.how = 'Table values, heat flow downwards; 0.17 on both faces because the lower face looks into an enclosed space'; }
  if (T.ground === 'basewall') out.how = 'Table values, horizontal heat flow inside';
  if (s.mode === 'manual') { out.rsi = has(s.rsi) ? n(s.rsi) : out.rsi; out.rse = has(s.rse) ? n(s.rse) : out.rse; out.how = 'Entered by the user'; }
  if (s.mode === 'calc') {
    const ei = n(s.ei) || 0.9, ee = n(s.ee) || 0.9, ti = has(s.ti) ? n(s.ti) : 20, te = has(s.te) ? n(s.te) : 10, v = has(s.v) ? n(s.v) : 4;
    const hri = ei * 4 * SIGMA * (273.15 + ti) ** 3, hci = { h: 2.5, u: 5, d: 0.7 }[flow];
    out.rsi = 1 / (hri + hci);
    out.detail = [['Inside', '1 / (h_{ci} + ε · 4σT³)', `1 / (${f(hci, 2)} + ${f(hri, 2)})`, out.rsi]];
    if (!(T.ground === 'susp' || T.ground === 'overbase')) {
      const hre = ee * 4 * SIGMA * (273.15 + te) ** 3, hce = 4 + 4 * v;
      out.rse = 1 / (hre + hce); out.detail.push(['Outside', '1 / (4 + 4v + ε · 4σT³)', `1 / (${f(hce, 2)} + ${f(hre, 2)})`, out.rse]);
    } else { out.rse = out.rsi; }
    out.how = 'ISO 6946 Annex C, from emissivity, temperature and wind speed';
  }
  return out;
}

const taperU = {
  rect: (R0, R2) => Math.log(1 + R2 / R0) / R2,
  tmax: (R0, R2) => 2 / R2 * ((1 + R0 / R2) * Math.log(1 + R2 / R0) - 1),
  tmin: (R0, R2) => 2 / R2 * (1 - R0 / R2 * Math.log(1 + R2 / R0)),
};

function groundGeom(g) {
  if (g.geo === 'ap' || g.geo === 'plan') return { A: n(g.A), P: n(g.P) };
  const L = n(g.L), W = n(g.W), s = g.sides || [1, 1, 1, 1];
  return { A: L * W, P: (s[0] ? L : 0) + (s[1] ? W : 0) + (s[2] ? L : 0) + (s[3] ? W : 0) };
}

/* semi-exposed elements */
function semiStep(c, U, G, add, row, warn) {
  const se = c.semi || {}; let semi = null;
  if (se.on && !G) {
    const Uo = U;
    if (se.mode === 'half') {
      U = Uo / 2; semi = { label: 'Partially heated adjoining premises', half: true };
      add('Semi-exposed element', 'DEAP: next to premises heated to a lesser extent or for less time, half the U-value is used.', [row('U', 'U_{o} / 2', `${f(Uo, 4)} / 2`, U, 'W/m²K', 4)]);
    } else {
      let ru = 0, label = '', rows = [];
      if (se.mode === 'calc') {
        const els = (se.els || []).filter(e => n(e.A) > 0), H = els.reduce((s, e) => s + n(e.A) * n(e.U), 0), v = 0.33 * n(se.n) * n(se.V);
        ru = H + v > 0 ? n(se.Ai) / (H + v) : 0; label = se.name || 'Unheated space';
        els.forEach(e => rows.push(row('A_{e}U_{e}', e.name || 'External element', `${f(n(e.A), 2)} × ${f(n(e.U), 2)}`, n(e.A) * n(e.U), 'W/K', 2)));
        rows.push(row('H_{v}', '0.33 n V', `0.33 × ${f(n(se.n), 1)} × ${f(n(se.V), 1)}`, v, 'W/K', 2));
        rows.push(row('R_{u}', 'A_{i} / [Σ(A_{e}U_{e}) + 0.33 n V]', `${f(n(se.Ai), 2)} / (${f(H, 2)} + ${f(v, 2)})`, ru, 'm²K/W'));
        if (!(n(se.Ai) > 0)) warn.push('Unheated space: enter the area between the dwelling and the space.');
      } else if (se.mode === 'user') { ru = n(se.ru); label = se.name || 'Unheated space'; rows.push(row('R_{u}', 'entered by the user', '', ru, 'm²K/W')); }
      else { const r = ruFind(se.key); if (r) { ru = r.ru; label = r.name; rows.push(row('R_{u}', `${r.name} (${r.src})`, '', ru, 'm²K/W', 2)); } }
      U = 1 / (1 / Uo + ru); semi = { ru, label };
      rows.push(row('U', '1 / (1/U_{o} + R_{u})', `1 / (1/${f(Uo, 4)} + ${f(ru)})`, U, 'W/m²K', 4));
      add('Semi-exposed element', 'U_{o} is the U-value as if the unheated space were not there. The space then adds the resistance R_{u}.', rows);
    }
  }
  return { U, semi };
}

function target(c, T, Ur) {
  let tgt = null; const tk = c.target || {};
  if (tk.set === 'custom') tgt = has(tk.val) ? { name: 'Project target', avg: n(tk.val) } : null;
  else if (TARGETS[tk.set]) {
    const S = TARGETS[tk.set], key = tk.set === 'exist' && T.target === 'wall' && tk.cavity ? 'cavity' : T.target, v = S[key];
    tgt = { name: S.name, avg: T.target === 'ground' && tk.ufh ? S.ufh : v[0], max: v[1] };
  }
  if (tgt) { tgt.pass = Ur <= tgt.avg + 1e-9; tgt.within = tgt.max != null && Ur <= tgt.max; }
  return tgt;
}

/* ================= main ================= */
function calculate(c) {
  const T = TYPES[c.type] || TYPES.wall, warn = [], steps = [];
  const add = (title, note, rows, table) => steps.push({ title, note, rows: rows || [], table });
  const row = (sym, expr, sub, val, unit, d = 3) => ({ sym, expr, sub, val: typeof val === 'string' ? val : f(val, d), unit });
  if (T.win) {
    const w = root.UWindow.windowU(c, add, row, warn), sx = semiStep(c, w.U, null, add, row, warn), U = sx.U, two = U < 1 ? Math.round((U + 1e-9) * 100) / 100 : Math.round((U + 1e-9) * 10) / 10;
    add('Result', 'EN ISO 10077-1 and BR 443 give window U-values to two significant figures. That figure is compared with the limit.', [row('U', T.name + ', two significant figures', `${f(U, 4)}`, isFinite(two) ? two.toFixed(U < 1 ? 2 : 1) : '–', 'W/m²K')]);
    return { U, Ur: two, show: isFinite(two) ? two.toFixed(U < 1 ? 2 : 1) : '–', RT: 1 / U, Ubase: w.U, dU: 0, parts: {}, steps, warn, main: { rows: [] }, semi: sx.semi, target: target(c, T, two), ground: null, thickness: 0, type: T, flow: 'h', win: w };
  }
  let flow = T.flow; const pitch = n(c.pitch);
  if (T.axis === 'pitch' && pitch > 60) flow = 'h';
  const g = c.ground || {}, G = T.ground;
  const all = (c.layers || []).filter(L => !L.off);
  const surf = surfaces(c, T, flow);

  /* 1. what counts: ventilated air layers */
  let layers = all, vent = null;
  const wellAt = all.findIndex(L => L.kind === 'air' && L.vent === 'well');
  let rse = surf.rse;
  if (wellAt >= 0) { layers = all.slice(0, wellAt); if (!G && (c.surf || {}).mode !== 'manual') rse = surf.rsi; }
  const slight = layers.findIndex(L => L.kind === 'air' && L.vent === 'slight');
  if (layers.filter(L => L.kind === 'air' && L.vent === 'slight').length > 1) warn.push('More than one slightly ventilated air layer. The interpolation is applied to the innermost one only.');

  const slab = G === 'slab' || G === 'basefloor' || G === 'basewall';
  let main = combined(layers, flow, surf.rsi, rse);
  let RT = main.RT;

  /* 2. surfaces */
  const sRows = [];
  if (surf.detail) surf.detail.forEach(d => sRows.push(row(d[0] === 'Inside' ? 'R_{si}' : 'R_{se}', d[1], d[2], d[3], 'm²K/W')));
  else { sRows.push(row('R_{si}', 'inside surface', '', surf.rsi, 'm²K/W', 2)); sRows.push(row('R_{se}', 'outside surface', '', surf.rse, 'm²K/W', 2)); }
  add('Surface resistances', surf.how + (T.axis === 'pitch' ? `. Pitch ${f(pitch, 1)}°: heat flow taken as ${FLOW[flow]} (BR 443: horizontal only above 60°)` : '') + '.', sRows);
  if (wellAt >= 0) add('Well-ventilated air layer', `The air layer at position ${wellAt + 1} has openings above 1,500 mm² per metre. ISO 6946 clause 6.9.4: it and every layer outside it are left out, and the outside surface resistance becomes the inside value for still air.`, [row('R_{se}', '= R_{si}', '', rse, 'm²K/W', 2)]);

  /* 3. layers */
  const airs = main.rows.filter(r => r.air);
  const tbl = { head: ['Layer', 'd (mm)', 'λ (W/mK)', 'Fraction', 'R (m²K/W)'], align: 'lrrrr', rows: [] };
  tbl.rows.push(['Inside surface', '', '', '', f(surf.rsi)]);
  main.rows.forEach(r => {
    const L = r.L, br = r.frac > 0;
    tbl.rows.push([L.name, L.kind === 'loft' ? '' : f(n(L.t), n(L.t) % 1 ? 1 : 0), L.kind === 'air' || L.kind === 'loft' || has(L.R) ? '' : f(n(L.lambda)), br ? f(1 - r.frac) : '1.000', f(r.R)]);
    if (br) tbl.rows.push(['   bridged by ' + (L.bridge.name || 'bridge'), f(n(L.t), n(L.t) % 1 ? 1 : 0), f(n(L.bridge.lambda)), f(r.frac), f(r.Rb)]);
    if (r.bad) warn.push(`${L.name}: enter a thermal conductivity or a resistance.`);
    if (br && n(L.bridge.lambda) >= 1 && !L.bridge.steel && n(L.bridge.lambda) > 5) warn.push(`${L.name} is bridged by metal. The ISO 6946 combined method does not apply; switch the bridge to light steel frame, or use a numerical calculation.`);
    if (r.misaligned) warn.push(`${L.name}: its bridge is set to line up with the one before it but the fractions differ. The first fraction is used for the upper limit.`);
  });
  tbl.rows.push([wellAt >= 0 ? 'Surface facing the ventilated layer' : slab ? 'Outside surface (used in the ground formula)' : 'Outside surface', '', '', '', f(rse)]);
  add('Resistance of each layer', 'R = d / λ, with d in metres.', [], tbl);
  main.rows.forEach(r => { if (r.frac > 0 && r.L.bridge.mode !== 'pct') steps[steps.length - 1].rows.push(row('f', `${r.L.bridge.name || 'bridge'}: w / s` + (n(r.L.bridge.extra) ? ' + noggings' : ''), `${f(n(r.L.bridge.w), 1)} / ${f(n(r.L.bridge.s), 0)}` + (n(r.L.bridge.extra) ? ` + ${f(n(r.L.bridge.extra) / 100)}` : ''), r.frac, '')); });

  if (airs.length) add('Air spaces', 'ISO 6946 Annex D: R = 1 / (h_{a} + h_{r}), where h_{r} = E · 4σT_{m}³.', airs.flatMap(r => {
    const a = r.air; if (a.over) warn.push(`${r.L.name}: over 300 mm thick. ISO 6946 Annex D covers air layers up to 300 mm.`);
    return [row('E', r.L.name + ', ' + a.ETxt, '', a.E, ''), row('h_{r}', 'E × 4σT_{m}³', `${f(a.E)} × ${f(a.hr0, 2)}`, a.hr, 'W/m²K'), row('h_{a}', a.haTxt, '', a.ha, 'W/m²K'), row('R', '1 / (h_{a} + h_{r})', `1 / (${f(a.ha)} + ${f(a.hr)})`, a.R, 'm²K/W')];
  }));

  /* 4. upper, lower, total */
  const bridged = main.groups.length > 0;
  const limits = (M, tag) => {
    const rows = [], t = M.sections.length > 1 ? { head: ['Heat-flow path', 'Fraction', 'R total (m²K/W)', 'Fraction / R'], align: 'lrrr', rows: M.sections.map((s, i) => [`${i + 1}. ` + (s.via.length ? 'through ' + s.via.join(' and ') : 'clear of all bridges'), f(s.frac, 4), f(s.R), f(s.frac / s.R, 4)]) } : null;
    if (bridged) {
      rows.push(row('R_{T}″', '1 / Σ(f / R)  upper limit', `1 / ${f(M.sections.reduce((s, x) => s + x.frac / x.R, 0), 5)}`, M.upper, 'm²K/W'));
      M.rows.filter(r => r.frac > 0).forEach(r => rows.push(row('R_{j}', `${r.L.name}: 1 / (f_{a}/R_{a} + f_{b}/R_{b})`, `1 / (${f(1 - r.frac)}/${f(r.R)} + ${f(r.frac)}/${f(r.Rb)})`, r.Req, 'm²K/W')));
      rows.push(row('R_{T}′', 'R_{si} + ΣR_{j} + R_{se}  lower limit', [M.rsi, ...M.rows.map(r => r.Req), M.rse].map(x => f(x)).join(' + '), M.lower, 'm²K/W'));
      if (M.steel) {
        rows.push(row('p', '0.8 R_{T}′/R_{T}″ + 0.44 − 0.1(w/40) − 0.2(600/s) − 0.04(d/100)', `0.8 × ${f(M.lower / M.upper)} + 0.44 − 0.1 × ${f(M.steel.w / 40, 2)} − 0.2 × ${f(600 / M.steel.s, 2)} − 0.04 × ${f(M.steel.d / 100, 2)}`, M.steel.p, ''));
        rows.push(row('R_{T}', 'p R_{T}″ + (1 − p) R_{T}′', `${f(M.steel.p)} × ${f(M.upper)} + ${f(1 - M.steel.p)} × ${f(M.lower)}`, M.RT, 'm²K/W'));
      } else {
        rows.push(row('R_{T}', '(R_{T}″ + R_{T}′) / 2', `(${f(M.upper)} + ${f(M.lower)}) / 2`, M.RT, 'm²K/W'));
        rows.push(row('e', '(R_{T}″ − R_{T}′) / 2R_{T} × 100  maximum relative error', `(${f(M.upper)} − ${f(M.lower)}) / (2 × ${f(M.RT)}) × 100`, M.err, '%', 1));
      }
    } else rows.push(row('R_{T}', 'R_{si} + ΣR + R_{se}', [M.rsi, ...M.rows.map(r => r.R), M.rse].map(x => f(x)).join(' + '), M.RT, 'm²K/W'));
    add('Total thermal resistance' + tag, bridged ? (M.steel ? 'Upper and lower limits by ISO 6946 clause 6.7.2, weighted for light steel frame by BRE Digest 465.' : 'ISO 6946 clause 6.7.2 combined method: the mean of the upper limit (separate heat-flow paths) and the lower limit (isothermal planes).') : 'All layers are continuous, ISO 6946 clause 6.7.1.', rows, t);
    if (!M.steel && M.lower > 0 && M.upper / M.lower > 1.5) warn.push(`Upper limit is ${f(M.upper / M.lower, 2)} times the lower limit. ISO 6946 does not allow the combined method above 1.5; use a numerical calculation.`);
  };
  limits(main, '');
  if (slight >= 0 && !G) {
    const Av = Math.min(Math.max(n(layers[slight].Av), 500), 1500);
    const V = combined(layers.slice(0, slight), flow, surf.rsi, (c.surf || {}).mode === 'manual' ? surf.rse : surf.rsi);
    const RTu = RT; RT = (1500 - Av) / 1000 * RTu + (Av - 500) / 1000 * V.RT;
    add('Slightly ventilated air layer', `ISO 6946 clause 6.9.3. Openings A_{v} = ${f(Av, 0)} mm² per metre, between 500 and 1,500.`, [
      row('R_{T,u}', 'air layer unventilated', '', RTu, 'm²K/W'), row('R_{T,v}', 'air layer well ventilated: only the layers inside it, with still-air surfaces', '', V.RT, 'm²K/W'),
      row('R_{T}', '(1500 − A_{v})/1000 · R_{T,u} + (A_{v} − 500)/1000 · R_{T,v}', `${f((1500 - Av) / 1000)} × ${f(RTu)} + ${f((Av - 500) / 1000)} × ${f(V.RT)}`, RT, 'm²K/W')]);
    if (n(layers[slight].Av) < 500 || n(layers[slight].Av) > 1500) warn.push('Openings for a slightly ventilated layer must be between 500 and 1,500 mm² per metre.');
    vent = V;
  }

  /* flat ceiling below an insulated rafter roof: BR 443 section 8 */
  if (c.type === 'roofrafterflat') {
    const cos = Math.cos(pitch * Math.PI / 180), rc = n(c.ceilR), core = RT - surf.rsi - rse;
    const RTn = surf.rsi + rc + 0.16 + core * cos + rse;
    add('Flat ceiling below the insulated slope', 'BR 443 section 8: the slope resistance is multiplied by the cosine of the pitch and the void counts as 0.16 m²K/W. The result applies to the flat ceiling area.', [
      row('R_{slope}', 'R_{T} − R_{si} − R_{se}', `${f(RT)} − ${f(surf.rsi)} − ${f(rse)}`, core, 'm²K/W'),
      row('R_{T}', 'R_{si} + R_{ceiling} + 0.16 + R_{slope} · cos θ + R_{se}', `${f(surf.rsi)} + ${f(rc)} + 0.160 + ${f(core)} × ${f(cos)} + ${f(rse)}`, RTn, 'm²K/W')]);
    main.RTh = main.RTh - core + core * cos + rc + 0.16; // keeps the correction ratio on the same basis
    RT = RTn;
  }

  /* 5. tapered insulation: ISO 6946 Annex E */
  let U = 1 / RT;
  const tp = main.rows.find(r => r.L.kind === 'taper' && n(r.L.t2) > n(r.L.t));
  if (main.rows.filter(r => r.L.kind === 'taper').length > 1) warn.push('Only the first tapered layer is integrated. Use one tapered layer.');
  if (tp && !G) {
    const L = tp.L, R0 = RT, R2 = (n(L.t2) - n(L.t)) / 1000 / n(L.lambda), sh = [['rect', 'Rectangular areas', n(L.pRect)], ['tmax', 'Triangles, thickest at the apex', n(L.pMax)], ['tmin', 'Triangles, thinnest at the apex', n(L.pMin)]].filter(s => s[2] > 0);
    const sum = sh.reduce((s, x) => s + x[2], 0) || 1; if (Math.abs(sum - 100) > .01) warn.push('Tapered insulation areas do not add up to 100%. They have been scaled.');
    const ex = { rect: '(1/R_{2}) ln(1 + R_{2}/R_{0})', tmax: '(2/R_{2}) [(1 + R_{0}/R_{2}) ln(1 + R_{2}/R_{0}) − 1]', tmin: '(2/R_{2}) [1 − (R_{0}/R_{2}) ln(1 + R_{2}/R_{0})]' };
    U = sh.reduce((s, x) => s + x[2] / sum * taperU[x[0]](R0, R2), 0);
    add('Tapered insulation', `ISO 6946 Annex E. The fall is integrated over the roof from ${f(n(L.t), 0)} to ${f(n(L.t2), 0)} mm.`, [
      row('R_{0}', 'total resistance at the minimum thickness', '', R0, 'm²K/W'), row('R_{2}', '(d_{max} − d_{min}) / λ', `${f((n(L.t2) - n(L.t)) / 1000, 4)} / ${f(n(L.lambda))}`, R2, 'm²K/W'),
      ...sh.map(x => row('U', `${x[1]} (${f(100 * x[2] / sum, 0)}%): ${ex[x[0]]}`, '', taperU[x[0]](R0, R2), 'W/m²K')), row('U', 'area-weighted', '', U, 'W/m²K')]);
    if (R2 / R0 > 0 && n(L.fall) > 5) warn.push('Annex E applies to falls up to 5%.');
    RT = 1 / U; main.RTh += R2 / 2;
  }

  /* 7. corrections: ISO 6946 Annex F, BR 443 */
  const cr = c.corr || {}, parts = {}; let dU = 0;
  const correct = Ubase => {
  const cRows = [];
  if (!slab) {
    const RTh = main.RTh;
    let dg = 0, df = 0;
    main.rows.forEach(r => {
      const L = r.L; if (!(L.ins || has(L.gap))) return;
      const lvl = n(L.gap), dd = [0, 0.01, 0.04][lvl] || 0;
      const x = dd * (r.R / RTh) ** 2; dg += x;
      cRows.push(row('ΔU_{g}', `${L.name}, air gaps level ${lvl}: ΔU″ (R_{1} / R_{T,h})²`, `${f(dd, 2)} × (${f(r.R)} / ${f(RTh)})²`, x, 'W/m²K', 4));
    });
    main.rows.forEach(r => (r.L.fix || []).forEach(x => {
      const L = r.L, nn = n(x.n), lam = n(x.lambda), A = x.area ? n(x.area) : Math.PI * n(x.dia) ** 2 / 4, d0 = n(L.t);
      if (!(nn > 0)) return;
      const nm = `${x.name || 'Fixings'} through ${L.name}`;
      if (has(x.chi)) { const v = nn * n(x.chi); df += v; cRows.push(row('ΔU_{f}', `${nm}: n_{f} · χ`, `${f(nn, 1)} × ${f(n(x.chi), 4)}`, v, 'W/m²K', 4)); return; }
      if (lam < 1) { cRows.push(row('ΔU_{f}', `${nm}: λ_{f} below 1 W/mK, no correction`, '', 0, 'W/m²K', 4)); return; }
      const d1 = has(x.d1) && n(x.d1) > 0 ? Math.min(n(x.d1), d0) : d0, al = 0.8 * d1 / d0, R1 = r.R * d1 / d0;
      const v = al * lam * A * 1e-6 * nn / (d0 / 1000) * (R1 / RTh) ** 2; df += v;
      cRows.push(row('ΔU_{f}', `${nm}: α λ_{f} A_{f} n_{f} / d_{0} · (R_{1} / R_{T,h})²` + (d1 < d0 ? ', recessed: α = 0.8 d_{1}/d_{0}' : ''), `${f(al, 2)} × ${f(lam, 1)} × ${f(A, 2)}×10^{−6} × ${f(nn, 1)} / ${f(d0 / 1000)} × (${f(R1)} / ${f(RTh)})²`, v, 'W/m²K', 4));
    }));
    parts.dg = dg; parts.df = df; dU += dg + df;
    if (c.type === 'roofflat' && cr.inv) {
      const mi = main.rows.findIndex(r => r.L.membrane), above = mi >= 0 ? main.rows.slice(mi + 1) : [];
      if (mi < 0) warn.push('Inverted roof is on, but no layer is marked as the waterproof membrane.');
      const R1 = above.filter(r => r.L.ins).reduce((s, r) => s + r.R, 0), v = n(cr.p) * n(cr.fx) * (R1 / RT) ** 2;
      parts.dr = v; dU += v;
      cRows.push(row('ΔU_{r}', 'inverted roof, rain cooling: p · f·x · (R_{1} / R_{T})²', `${f(n(cr.p), 2)} × ${f(n(cr.fx), 3)} × (${f(R1)} / ${f(RT)})²`, v, 'W/m²K', 4));
    }
    if (T.group === 'Roofs' && n(cr.hatch) > 0) { dU += n(cr.hatch); cRows.push(row('ΔU', 'loft hatch, BR 443 clause 4.8.7', '', n(cr.hatch), 'W/m²K', 4)); }
    if (T.group === 'Roofs' && n(cr.lights) > 0) { const v = n(cr.lights) / 100 * (2 - Ubase); dU += v; cRows.push(row('ΔU', 'recessed lights: f (2.0 − U)', `${f(n(cr.lights) / 100, 4)} × (2.0 − ${f(Ubase)})`, v, 'W/m²K', 4)); }
  }
  if (n(cr.other) !== 0) { dU += n(cr.other); cRows.push(row('ΔU', (cr.otherName || 'Other correction') + ' (entered)', '', n(cr.other), 'W/m²K', 4)); }
  if (cRows.length) {
    let used = dU, note = 'ISO 6946 Annex F. R_{T,h} is the total resistance ignoring bridging.';
    if (G && !slab) note += ' They apply to the floor itself, U_{f}, before the void and ground are added.';
    if (cr.skip3 && dU < 0.03 * Ubase) { used = 0; note += ` The total is below 3% of U, so it is left out as clause 7 allows.`; }
    cRows.push(row('ΔU', 'total', cr.skip3 && !used && dU ? 'below 3%, not applied' : '', dU, 'W/m²K', 4));
    const U = Ubase + used; dU = used;
    cRows.push(row('U_{c}', 'U + ΔU', `${f(Ubase, 4)} + ${f(used, 4)}`, U, 'W/m²K', 4));
    add('Corrections', note, cRows);
    return U;
  }
  return Ubase;
  };

  /* 6. ground, with the corrections in their right place */
  let gOut = null, Ubase;
  if (G && !slab) { Ubase = 1 / RT; const Uf = correct(Ubase); gOut = ground(c, T, main, surf, RT, add, row, warn, Uf); U = gOut.U; }
  else {
    if (G) { gOut = ground(c, T, main, surf, RT, add, row, warn); U = gOut.U; }
    else if (!tp) add('U-value before corrections', '', [row('U', '1 / R_{T}', `1 / ${f(RT)}`, U, 'W/m²K')]);
    Ubase = U; U = correct(Ubase);
  }

  const sx = semiStep(c, U, G, add, row, warn), semi = sx.semi; U = sx.U;

  const Ur = roundU(U);
  add('Result', 'Rounded to two decimal places, as BR 443 section 2.', [row('U', T.name, '', isFinite(Ur) ? Ur.toFixed(2) : '–', 'W/m²K')]);

  const tgt = target(c, T, Ur);
  if (!all.length) warn.push('Add at least one layer.');
  return { U, Ur, show: isFinite(Ur) ? Ur.toFixed(2) : '–', RT, Ubase, dU, parts, steps, warn, main, vent, semi, target: tgt, ground: gOut, thickness: all.reduce((s, L) => s + (L.kind === 'loft' ? 0 : n(L.t)), 0), type: T, flow };
}
function roundU(U) { return Math.round((U + 1e-9) * 100) / 100; }

/* ---------- ISO 13370 ---------- */
function ground(c, T, M, surf, RT, add, row, warn, Ufc) {
  const g = c.ground || {}, { A, P } = groundGeom(g), lam = n(g.lam) || 2, w = n(g.w) / 1000, G = T.ground, pi = Math.PI, ln = Math.log;
  const Rse = 0.04, Rcon = RT - surf.rsi - M.rse;
  const bad = { U: NaN };
  if (!(A > 0)) { warn.push('Enter the floor area.'); return bad; }
  if (!(P > 0)) { warn.push('No exposed perimeter: a floor with no exposed edge has no ground heat loss under ISO 13370.'); return { U: 0, A, P }; }
  const B = A / (0.5 * P);
  const base = [row('A', g.geo === 'rect' ? 'L × W' : g.geo === 'plan' ? 'floor area, from the plan' : 'floor area', g.geo !== 'rect' ? '' : `${f(n(g.L), 2)} × ${f(n(g.W), 2)}`, A, 'm²', 2), row('P', g.geo === 'plan' ? 'exposed perimeter, from the plan' : 'exposed perimeter', '', P, 'm', 2), row('B′', 'A / (0.5 P)', `${f(A, 2)} / (0.5 × ${f(P, 2)})`, B, 'm'), row('λ_{g}', 'ground conductivity', '', lam, 'W/mK', 2)];
  add('Floor geometry', 'ISO 13370 clause 6. The exposed perimeter includes edges next to outside air or an unheated space.', base);
  const slabU = (dt, rows, sym) => {
    const well = dt >= B, U = well ? lam / (0.457 * B + dt) : 2 * lam / (pi * B + dt) * ln(pi * B / dt + 1);
    rows.push(row(sym, well ? 'd_{t} ≥ B′, well insulated: λ_{g} / (0.457 B′ + d_{t})' : 'd_{t} < B′: 2λ_{g} / (πB′ + d_{t}) · ln(πB′/d_{t} + 1)', well ? `${f(lam, 2)} / (0.457 × ${f(B)} + ${f(dt)})` : `2 × ${f(lam, 2)} / (π × ${f(B)} + ${f(dt)}) × ln(π × ${f(B)} / ${f(dt)} + 1)`, U, 'W/m²K', 4));
    return U;
  };
  if (G === 'slab') {
    const rows = [], dt = w + lam * (surf.rsi + Rcon + Rse);
    rows.push(row('R_{f}', 'floor construction between its surfaces', '', Rcon, 'm²K/W'), row('d_{t}', 'w + λ_{g} (R_{si} + R_{f} + R_{se})', `${f(w)} + ${f(lam, 2)} × (${f(surf.rsi, 2)} + ${f(Rcon)} + ${f(Rse, 2)})`, dt, 'm'));
    let U = slabU(dt, rows, 'U');
    add('Slab on ground', 'ISO 13370 clause 7.1.', rows);
    if (g.edge && g.edge !== 'none') {
      const D = n(g.eD) / 1000, dn = n(g.et) / 1000, ln_ = n(g.el), Rn = ln_ > 0 ? dn / ln_ : 0, R1 = Rn - dn / lam, d1 = R1 * lam, k = g.edge === 'v' ? 2 : 1;
      const psi = -lam / pi * (ln(k * D / dt + 1) - ln(k * D / (dt + d1) + 1)), Un = U + 2 * psi / B;
      add('Edge insulation, ' + (g.edge === 'v' ? 'vertical' : 'horizontal'), 'ISO 13370 Annex B.', [
        row('R′', 'd_{n}/λ_{n} − d_{n}/λ_{g}', `${f(dn)}/${f(ln_)} − ${f(dn)}/${f(lam, 2)}`, R1, 'm²K/W'), row('d′', 'R′ λ_{g}', `${f(R1)} × ${f(lam, 2)}`, d1, 'm'),
        row('Ψ_{g,ed}', `−(λ_{g}/π) [ln(${k > 1 ? '2' : ''}D/d_{t} + 1) − ln(${k > 1 ? '2' : ''}D/(d_{t} + d′) + 1)]`, `D = ${f(D, 2)} m`, psi, 'W/mK', 4), row('U', 'U_{0} + 2Ψ_{g,ed} / B′', `${f(U, 4)} + 2 × ${f(psi, 4)} / ${f(B)}`, Un, 'W/m²K', 4)]);
      U = Un;
    }
    return { U, A, P, B, dt };
  }
  const baseFloor = (Rf, z, rows) => {
    const df = w + lam * (0.17 + Rf + Rse), deep = df + 0.5 * z, well = deep >= B;
    rows.push(row('d_{f}', 'w + λ_{g} (R_{si} + R_{f} + R_{se})', `${f(w)} + ${f(lam, 2)} × (0.17 + ${f(Rf)} + ${f(Rse, 2)})`, df, 'm'));
    const U = well ? lam / (0.457 * B + deep) : 2 * lam / (pi * B + deep) * ln(pi * B / deep + 1);
    rows.push(row('U_{bf}', well ? 'λ_{g} / (0.457 B′ + d_{f} + 0.5z)' : '2λ_{g} / (πB′ + d_{f} + 0.5z) · ln(πB′/(d_{f} + 0.5z) + 1)', `z = ${f(z, 2)} m`, U, 'W/m²K', 4));
    return { U, df };
  };
  const baseWall = (Rw, z, df, rows) => {
    const dw = lam * (0.13 + Rw + Rse), d = dw < df ? dw : df;
    rows.push(row('d_{w}', 'λ_{g} (R_{si} + R_{w} + R_{se})', `${f(lam, 2)} × (0.13 + ${f(Rw)} + ${f(Rse, 2)})`, dw, 'm'));
    if (!(z > 0)) return 0;
    const U = 2 * lam / (pi * z) * (1 + 0.5 * d / (d + z)) * ln(z / dw + 1);
    rows.push(row('U_{bw}', `2λ_{g}/(πz) · (1 + 0.5${dw < df ? 'd_{w}/(d_{w} + z)' : 'd_{f}/(d_{f} + z)'}) · ln(z/d_{w} + 1)`, `z = ${f(z, 2)} m`, U, 'W/m²K', 4));
    return U;
  };
  const z = n(g.z);
  if (G === 'basefloor' || G === 'basewall') {
    if (!(z > 0)) warn.push('Enter the depth of the basement floor below ground.');
    const rows = [], isF = G === 'basefloor', F = baseFloor(isF ? Rcon : n(g.otherR), z, rows), Uw = baseWall(isF ? n(g.otherR) : Rcon, z, F.df, rows);
    add('Heated basement', `ISO 13370 clause 7.3. This element is the ${isF ? 'floor' : 'wall'}; the ${isF ? 'wall' : 'floor'} resistance of ${f(n(g.otherR))} m²K/W is as entered.`, rows);
    const U = isF ? F.U : Uw, eff = (A * F.U + z * P * Uw) / (A + z * P);
    add('Whole basement, for information', '', [row('U′', '(A U_{bf} + zP U_{bw}) / (A + zP)', `(${f(A, 1)} × ${f(F.U, 3)} + ${f(z * P, 1)} × ${f(Uw, 3)}) / ${f(A + z * P, 1)}`, eff, 'W/m²K', 4)]);
    return { U, A, P, B };
  }
  const Uf = Ufc || 1 / RT, adj = Uf - 1 / RT > 1e-9, fx = adj ? '1 / R_{T} + ΔU, floor between inside and the ' : '1 / R_{T}, floor between inside and the ', fs = `1 / ${f(RT)}` + (adj ? ` + ${f(Uf - 1 / RT, 4)}` : '');
  if (G === 'susp') {
    const rows = [row('U_{f}', fx + 'void', fs, Uf, 'W/m²K', 4)], h = n(g.h), Rg = n(g.Rg), zv = n(g.zv), eps = n(g.vent) / 1e6, v = has(g.wind) ? n(g.wind) : 5, fw = n(g.fw) || 0.05, Uw = n(g.Uw);
    let Ug;
    if (zv > 0.5) {
      const F = baseFloor(Rg, zv, rows), W = baseWall(n(g.Rwu), zv, F.df, rows); Ug = F.U + zv * P * W / A;
      rows.push(row('U_{g}', 'void deeper than 0.5 m: U_{bf} + zP U_{bw} / A', '', Ug, 'W/m²K', 4));
    } else {
      const dg = w + lam * (0.17 + Rg + Rse); Ug = 2 * lam / (pi * B + dg) * ln(pi * B / dg + 1);
      rows.push(row('d_{g}', 'w + λ_{g} (R_{si} + R_{g} + R_{se})', `${f(w)} + ${f(lam, 2)} × (0.17 + ${f(Rg)} + ${f(Rse, 2)})`, dg, 'm'), row('U_{g}', '2λ_{g} / (πB′ + d_{g}) · ln(πB′/d_{g} + 1)', `2 × ${f(lam, 2)} / (π × ${f(B)} + ${f(dg)}) × ln(π × ${f(B)} / ${f(dg)} + 1)`, Ug, 'W/m²K', 4));
    }
    const Ux = 2 * h * Uw / B + 1450 * eps * v * fw / B, U = 1 / (1 / Uf + 1 / (Ug + Ux));
    rows.push(row('U_{x}', '2h U_{w}/B′ + 1450 ε v f_{w}/B′', `2 × ${f(h)} × ${f(Uw, 2)} / ${f(B)} + 1450 × ${f(eps, 4)} × ${f(v, 1)} × ${f(fw, 2)} / ${f(B)}`, Ux, 'W/m²K', 4), row('U', '1 / [1/U_{f} + 1/(U_{g} + U_{x})]', `1 / [1/${f(Uf, 4)} + 1/(${f(Ug, 4)} + ${f(Ux, 4)})]`, U, 'W/m²K', 4));
    add('Suspended floor', 'ISO 13370 clause 7.2: heat passes through the floor to the void, then to the ground and out through the void walls and vents.', rows);
    return { U, A, P, B, Uf, Ug, Ux };
  }
  // floor over unheated basement
  const rows = [row('U_{f}', fx + 'basement', fs, Uf, 'W/m²K', 4)], h = n(g.h), nn = has(g.ach) ? n(g.ach) : 0.3, V = has(g.V) && n(g.V) > 0 ? n(g.V) : A * (z + h), Uw = n(g.Uw);
  const F = baseFloor(n(g.Rg), z, rows), W = baseWall(n(g.Rwu), z, F.df, rows), H = A * F.U + z * P * W + h * P * Uw + 0.33 * nn * V, U = 1 / (1 / Uf + A / H);
  rows.push(row('H', 'A U_{bf} + zP U_{bw} + hP U_{w} + 0.33 n V', `${f(A * F.U, 2)} + ${f(z * P * W, 2)} + ${f(h * P * Uw, 2)} + ${f(0.33 * nn * V, 2)}`, H, 'W/K', 2), row('U', '1 / [1/U_{f} + A/H]', `1 / [1/${f(Uf, 4)} + ${f(A, 2)}/${f(H, 2)}]`, U, 'W/m²K', 4));
  add('Unheated basement below', 'ISO 13370 clause 7.4.', rows);
  return { U, A, P, B };
}

root.UEngine = { calculate, TYPES, RU, ruFind, ACH, TARGETS, layerR, bridgeFrac, airSpace, combined, taperU, groundGeom, n, has, f, RSI };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.UEngine;
