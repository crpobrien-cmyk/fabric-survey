/* Window U-value: EN ISO 10077-1 (whole window) and EN 673 (centre of glass). Pure functions. */
(function (root) {
const n = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; }, has = v => v !== null && v !== undefined && v !== '' && isFinite(parseFloat(v));
const f = (v, d = 3) => (isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d) : '–');
/* gas at 10 °C, EN 673 Table 1: density, viscosity, conductivity, specific heat */
const GAS = { air: ['Air', 1.232, 1.761e-5, 2.496e-2, 1008], argon: ['Argon', 1.699, 2.164e-5, 1.684e-2, 519], krypton: ['Krypton', 3.560, 2.400e-5, 0.900e-2, 245] };
const ECORR = [[.03, 1.22], [.05, 1.18], [.1, 1.14], [.2, 1.10], [.3, 1.06], [.4, 1.03], [.5, 1.0], [.6, .98], [.7, .96], [.8, .95], [.89, .94]];
function corrE(en) { if (en <= .03) return en * 1.22; if (en >= .89) return en * .94; const i = ECORR.findIndex(r => r[0] >= en), [a, x] = ECORR[i - 1], [b, y] = ECORR[i]; return en * (x + (y - x) * (en - a) / (b - a)); }
/* Nusselt constants by slope from horizontal, heat flow upwards; between the listed angles EN 673 interpolates */
function nus(gp, deg) { const at = (A, k) => Math.max(1, A * gp ** k), v = at(.035, .38), m = at(.10, .31), h = at(.16, .28); if (deg >= 90) return v; return deg >= 45 ? m + (v - m) * (deg - 45) / 45 : h + (m - h) * deg / 45; }

/* glass: { panes:[{t}], gaps:[{w, gas, fill, e1, e2}] } */
function glazing(g, deg = 90) {
  const T = 283, hr0 = 4 * 5.67e-8 * T ** 3, panes = g.panes || [], gaps = (g.gaps || []).slice(0, Math.max(panes.length - 1, 0));
  const G = gaps.map(x => { const p = Math.min(Math.max(has(x.fill) ? n(x.fill) : 100, 0), 100) / 100, a = GAS[x.gas] || GAS.air, mix = k => p * a[k] + (1 - p) * GAS.air[k], e1 = corrE(has(x.e1) ? n(x.e1) : .89), e2 = corrE(has(x.e2) ? n(x.e2) : .89), s = Math.max(n(x.w), .1) / 1000;
    return { x, s, rho: mix(1), mu: mix(2), lam: mix(3), c: mix(4), e1, e2, hr: hr0 / (1 / e1 + 1 / e2 - 1), dT: 15 / gaps.length, name: a[0], p }; });
  const run = q => { q.Gr = 9.81 * q.s ** 3 * q.dT * q.rho ** 2 / (T * q.mu ** 2); q.Pr = q.mu * q.c / q.lam; q.Nu = nus(q.Gr * q.Pr, deg); q.hg = q.Nu * q.lam / q.s; q.hs = q.hr + q.hg; };
  G.forEach(run); let it = 0;
  if (G.length > 1) for (; it < 60; it++) { const S = G.reduce((s, q) => s + 1 / q.hs, 0); let d = 0; G.forEach(q => { const t = 15 / q.hs / S; d = Math.max(d, Math.abs(t - q.dT)); q.dT = t; }); G.forEach(run); if (d < 1e-6) break; }
  const Rg = panes.reduce((s, p) => s + n(p.t) / 1000, 0), Rs = G.reduce((s, q) => s + 1 / q.hs, 0), R = .04 + .13 + Rg + Rs;
  return { U: 1 / R, R, Rg, Rs, G, it, hr0 };
}

/* EN ISO 10077-1 tabulated edge values, W/mK: [no low-e coating, low-e coating] */
const PSI = { wood: { name: 'Timber or PVC frame', alu: [.06, .08], warm: [.05, .06] }, metal: { name: 'Metal frame with thermal break', alu: [.08, .11], warm: [.06, .08] }, solid: { name: 'Metal frame, no thermal break', alu: [.02, .05], warm: [.01, .04] } };
/* bars inside the cavity, BF-Information 007/2017 after EN ISO 10077-1: [no low-e, low-e] */
const BARS = [['m2', 'Metal bar, 2 mm or more clear of the glass', { 2: [.03, .07], 3: [.03, .03], 33: [.05, .05] }], ['m4', 'Metal bar, 4 mm or more clear', { 2: [.01, .04], 3: [.01, .01], 33: [.02, .02] }], ['p2', 'Plastic bar, 2 mm or more clear', { 2: [0, .04], 3: [.02, .02], 33: [.03, .03] }], ['p4', 'Plastic bar, 4 mm or more clear', { 2: [0, .02], 3: [.01, .01], 33: [.02, .02] }]];
const FRAMES = [['uPVC, multi-chamber', 1.3, 110, 'wood'], ['uPVC, high performance', 1.0, 115, 'wood'], ['uPVC, older three-chamber', 2.0, 110, 'wood'], ['Softwood, about 70 mm deep', 1.6, 100, 'wood'], ['Timber, about 90 mm deep', 1.2, 110, 'wood'], ['Timber with aluminium cladding', 1.3, 110, 'wood'], ['Aluminium, high-performance thermal break', 1.6, 90, 'metal'], ['Aluminium, standard thermal break', 3.2, 80, 'metal'], ['Aluminium or steel, no thermal break', 7.0, 60, 'solid']];
const coated = w => w.glass.mode === 'calc' ? (w.glass.gaps || []).slice(0, (w.glass.panes || []).length - 1).some(g => Math.min(has(g.e1) ? n(g.e1) : .89, has(g.e2) ? n(g.e2) : .89) < .4) : w.glass.lowe !== false;
const paneCount = w => w.glass.mode === 'calc' ? (w.glass.panes || []).length : n(w.glass.count) || 2;

function geometry(w) {
  const W = n(w.W), H = n(w.H), F = w.frame, side = n(F.side), top = has(F.top) ? n(F.top) : side, bot = has(F.bot) ? n(F.bot) : side, mull = has(F.mull) ? n(F.mull) : side, tr = has(F.trans) ? n(F.trans) : mull;
  const cols = Math.min(Math.max(Math.round(n(w.cols)) || 1, 1), 8), rows = Math.min(Math.max(Math.round(n(w.rows)) || 1, 1), 8), pn = w.panel && w.panel.on, ph = pn ? n(w.panel.h) : 0;
  const lw = (W - 2 * side - (cols - 1) * mull) / cols, hh = H - top - bot - (pn ? ph + tr : 0), lh = (hh - (rows - 1) * tr) / rows;
  const Aw = W * H / 1e6, Ag = cols * rows * lw * lh / 1e6, lg = cols * rows * 2 * (lw + lh) / 1000, Ap = pn ? cols * lw * ph / 1e6 : 0, lp = pn ? cols * 2 * (lw + ph) / 1000 : 0;
  const bv = Math.max(Math.round(n(w.bars.v)), 0), bh = Math.max(Math.round(n(w.bars.h)), 0), lgb = w.bars.on ? cols * rows * (bv * lh + bh * lw) / 1000 : 0;
  // frame by member, so each can have its own Uf. Jambs run full height; head, sill and transoms fit between them
  const mem = [['Jambs', 2 * side * H / 1e6, F.uSide], ['Head', (W - 2 * side) * top / 1e6, F.uTop], ['Sill', (W - 2 * side) * bot / 1e6, F.uBot]];
  if (cols > 1) mem.push(['Mullions', (cols - 1) * mull * (H - top - bot) / 1e6, F.uMull]);
  const nt = rows - 1 + (pn ? 1 : 0); if (nt) mem.push(['Transoms', nt * tr * (W - 2 * side - (cols - 1) * mull) / 1e6, F.uTrans]);
  return { W, H, side, top, bot, mull, tr, cols, rows, pn, ph, lw, lh, Aw, Ag, lg, Ap, lp, lgb, bv, bh, mem: mem.map(m => ({ name: m[0], A: m[1], U: F.each && has(m[2]) ? n(m[2]) : n(F.Uf) })), Af: mem.reduce((s, m) => s + m[1], 0) };
}

function windowU(c, add, row, warn) {
  const w = c.win, roof = c.type === 'roofwin', deg = roof && w.atPitch ? Math.min(Math.max(n(c.pitch), 0), 90) : 90, np = paneCount(w), low = coated(w);
  let Ug = n(w.glass.Ug), glass = null;
  if (w.glass.mode === 'calc') {
    glass = glazing(w.glass, deg); Ug = glass.U;
    if (!glass.G.length) { add('Glass U-value', 'EN 673, single glass.', [row('U_{g}', '1 / (R_{se} + Σd/λ + R_{si})', `1 / (0.040 + ${f(glass.Rg, 4)} + 0.130)`, Ug, 'W/m²K')]); }
    else {
      const rows = glass.G.flatMap((q, i) => { const k = glass.G.length > 1 ? `Gap ${i + 1}: ` : ''; return [
        row('ε', `${k}corrected emissivity of the two faces (from ε_{n} ${f(has(q.x.e1) ? n(q.x.e1) : .89, 2)} and ${f(has(q.x.e2) ? n(q.x.e2) : .89, 2)})`, '', `${f(q.e1)}, ${f(q.e2)}`, ''),
        row('h_{r}', `${k}4σT_{m}³ / (1/ε_{1} + 1/ε_{2} − 1)`, `${f(glass.hr0)} / (1/${f(q.e1)} + 1/${f(q.e2)} − 1)`, q.hr, 'W/m²K'),
        ...(q.name === 'Air' ? [] : [row('λ', `${k}conductivity of the gas mix, by volume share. Density, viscosity and heat capacity are mixed the same way`, `${f(q.p, 2)} × ${f(GAS[q.x.gas][3], 5)} + ${f(1 - q.p, 2)} × ${f(GAS.air[3], 5)}`, q.lam, 'W/mK', 5)]),
        row('Gr', `${k}9.81 s³ ΔT ρ² / (T_{m} μ²), ${q.name.toLowerCase()}${q.name === 'Air' ? '' : ` ${f(q.p * 100, 0)}%, rest air`}`, `9.81 × ${f(q.s, 4)}³ × ${f(q.dT, 2)} × ${f(q.rho)}² / (283 × (${f(q.mu * 1e5)}×10^{−5})²)`, q.Gr, '', 0),
        row('Pr', `${k}μ c / λ`, `${f(q.mu * 1e5)}×10^{−5} × ${f(q.c, 0)} / ${f(q.lam, 5)}`, q.Pr, ''),
        row('Nu', `${k}${deg >= 90 ? 'max(1 ; 0.035 (Gr Pr)^{0.38})' : `max(1 ; A (Gr Pr)^{n}) at ${f(deg, 0)}°, between the EN 673 values for 0°, 45° and 90°`}`, deg >= 90 ? `max(1 ; 0.035 × (${f(q.Gr, 0)} × ${f(q.Pr)})^{0.38})` : `Gr Pr = ${f(q.Gr * q.Pr, 0)}`, q.Nu, ''),
        row('h_{s}', `${k}h_{r} + Nu λ / s`, `${f(q.hr)} + ${f(q.Nu)} × ${f(q.lam, 5)} / ${f(q.s, 4)}`, q.hs, 'W/m²K')]; });
      rows.push(row('R', 'Σ d/λ of the glass, λ = 1.0 W/mK', '', glass.Rg, 'm²K/W', 4), row('U_{g}', '1 / (R_{se} + Σ1/h_{s} + Σd/λ + R_{si})', `1 / (0.040 + ${f(glass.Rs)} + ${f(glass.Rg, 4)} + 0.130)`, Ug, 'W/m²K'));
      add('Glass U-value', `EN 673, centre of the glass, ${deg >= 90 ? 'vertical' : `at ${f(deg, 0)}° pitch`}, mean gas temperature 283 K. ` + (glass.G.length > 1 ? 'The 15 K across the unit is shared between the gaps by iteration.' : 'Temperature difference across the gap 15 K.'), rows);
    }
    (w.glass.gaps || []).forEach(x => { if (x.gas === 'krypton' && n(x.w) > 16) warn.push('Krypton gaps over 16 mm are unusual. Check the glass specification.'); });
  } else if (!(Ug > 0)) warn.push('Enter the glass U-value Ug, or build the glass up from its panes.');

  const psiT = PSI[w.frame.cls] || PSI.wood, tab = psiT[w.psi.spacer === 'warm' ? 'warm' : 'alu'][low ? 1 : 0], psi = np < 2 ? 0 : w.psi.mode === 'user' ? n(w.psi.val) : tab;
  const srcPsi = np < 2 ? 'single glass has no spacer' : w.psi.mode === 'user' ? 'entered from the product data' : `ISO 10077-1 table: ${psiT.name[0].toLowerCase() + psiT.name.slice(1)}, ${w.psi.spacer === 'warm' ? 'thermally improved' : 'aluminium or steel'} spacer, ${low ? 'low-e' : 'uncoated'} glass`;
  let g, frameSum, Af;
  if (w.size === 'enter') {
    g = { Aw: n(w.Ag) + n(w.Af), Ag: n(w.Ag), Af: n(w.Af), lg: n(w.lg), Ap: 0, lp: 0, lgb: w.bars.on ? n(w.lgb) : 0, entered: true }; Af = g.Af; frameSum = Af * n(w.frame.Uf);
    add('Areas and lengths', 'Entered from the product data.', [row('A_{g}', 'glass area', '', g.Ag, 'm²'), row('A_{f}', 'frame area', '', Af, 'm²'), row('l_{g}', 'visible glass perimeter', '', g.lg, 'm')]);
  } else {
    g = geometry(w); Af = g.Af; frameSum = g.mem.reduce((s, m) => s + m.A * m.U, 0);
    if (!(g.lw > 0 && g.lh > 0)) { warn.push('The frame members leave no room for glass. Check the sizes.'); }
    const rows = [row('A_{w}', 'W × H, whole window', `${f(g.W / 1000)} × ${f(g.H / 1000)}`, g.Aw, 'm²'), row('', 'one pane, visible width × height', `${f(g.lw / 1000)} × ${f(g.lh / 1000)}`, g.lw * g.lh / 1e6, 'm²'), row('A_{g}', `glass area, ${g.cols * g.rows} pane${g.cols * g.rows > 1 ? 's' : ''}`, `${g.cols * g.rows} × ${f(g.lw * g.lh / 1e6, 4)}`, g.Ag, 'm²'), row('l_{g}', 'visible glass perimeter, 2 (w + h) for each pane', `${g.cols * g.rows} × 2 × (${f(g.lw / 1000)} + ${f(g.lh / 1000)})`, g.lg, 'm')];
    if (g.pn) rows.push(row('A_{p}', 'solid panel area', `${g.cols} × ${f(g.lw / 1000)} × ${f(g.ph / 1000)}`, g.Ap, 'm²'), row('l_{p}', 'panel perimeter', '', g.lp, 'm'));
    if (g.lgb) rows.push(row('l_{gb}', 'length of glazing bars', '', g.lgb, 'm'));
    rows.push(row('A_{f}', 'A_{w} − A_{g}' + (g.pn ? ' − A_{p}' : '') + ', frame area', `${f(g.Aw)} − ${f(g.Ag)}` + (g.pn ? ` − ${f(g.Ap)}` : ''), Af, 'm²'));
    add('Areas and lengths', 'EN ISO 10077-1 clause 6. Where inside and outside faces differ, the glass area is the smaller visible area, the perimeter the larger, and the frame the larger projected area.', rows);
  }
  const terms = [`${f(g.Ag)} × ${f(Ug)}`, g.entered ? `${f(Af)} × ${f(n(w.frame.Uf), 2)}` : f(frameSum), `${f(g.lg)} × ${f(psi)}`], ex = ['A_{g}U_{g}', 'ΣA_{f}U_{f}', 'l_{g}Ψ_{g}'];
  let H = g.Ag * Ug + frameSum + g.lg * psi; const rows = [];
  if (!(n(w.frame.Uf) > 0)) warn.push('Enter the frame U-value Uf.');
  if (g.entered) rows.push(row('', 'frame, A_{f} U_{f}', `${f(Af)} × ${f(n(w.frame.Uf), 2)}`, frameSum, 'W/K'));
  else { rows.push(...g.mem.map(m => row('', `${m.name}, A_{f} U_{f}`, `${f(m.A, 4)} × ${f(m.U, 2)}`, m.A * m.U, 'W/K')), row('', 'frame, ΣA_{f} U_{f}', '', frameSum, 'W/K')); }
  rows.unshift(row('', 'glass, A_{g} U_{g}', `${f(g.Ag)} × ${f(Ug)}`, g.Ag * Ug, 'W/K'));
  rows.push(row('Ψ_{g}', srcPsi, '', psi, 'W/mK'), row('', 'glass edge, l_{g} Ψ_{g}', `${f(g.lg)} × ${f(psi)}`, g.lg * psi, 'W/K'));
  let pb = 0; if (g.lgb) { const b = BARS.find(x => x[0] === w.bars.kind), key = np >= 3 ? (w.bars.both ? 33 : 3) : 2; pb = w.bars.kind === 'user' ? n(w.bars.psi) : b ? b[2][key][low ? 1 : 0] : 0; H += g.lgb * pb; ex.push('l_{gb}Ψ_{gb}'); terms.push(`${f(g.lgb)} × ${f(pb)}`); rows.push(row('', `glazing bars, l_{gb} Ψ_{gb} (${b ? b[1].toLowerCase() : 'entered'})`, `${f(g.lgb)} × ${f(pb)}`, g.lgb * pb, 'W/K')); }
  if (g.Ap) { const Up = n(w.panel.U), pp = n(w.panel.psi); H += g.Ap * Up + g.lp * pp; ex.push('A_{p}U_{p}', 'l_{p}Ψ_{p}'); terms.push(`${f(g.Ap)} × ${f(Up, 2)}`, `${f(g.lp)} × ${f(pp)}`); rows.push(row('', 'solid panel, A_{p} U_{p} + l_{p} Ψ_{p}', `${f(g.Ap)} × ${f(Up, 2)} + ${f(g.lp)} × ${f(pp)}`, g.Ap * Up + g.lp * pp, 'W/K')); if (!(Up > 0)) warn.push('Enter the panel U-value.'); }
  add('Heat loss through each part', 'EN ISO 10077-1. Ψ is the extra heat loss along the glass edge, caused by the spacer.', rows);
  let U = H / g.Aw;
  add('Whole-window U-value', '', [row('U_{w}', `(${ex.join(' + ')}) / A_{w}`, `(${terms.join(' + ')}) / ${f(g.Aw)}`, U, 'W/m²K')]);
  if (roof && !w.atPitch && n(w.adj)) { const a = n(w.adj); add('Roof window adjustment', 'DEAP Table 6a notes 1 and 4: glass and window values are declared for the vertical position, and heat loss is higher when sloped.', [row('U', 'U_{w} + ΔU', `${f(U)} + ${f(a, 2)}`, U + a, 'W/m²K')]); U += a; }
  if (roof && w.atPitch && w.glass.mode !== 'calc') warn.push('To allow for the pitch in the glass itself, build the glass up from its panes. The entered Ug is used unchanged.');
  if (roof && w.atPitch) warn.push('The glass is calculated at the roof pitch, so the DEAP roof window adjustment is not added as well.');
  return { U, Ug, psi, g, Uf: Af ? frameSum / Af : 0, glass, np, low };
}
const PLAIN = .89, unit = k => ({ panes: Array.from({ length: k }, () => ({ t: 4 })), gaps: Array.from({ length: k - 1 }, (_, i) => ({ w: 16, gas: 'argon', fill: 90, e1: k > 2 && !i ? .03 : PLAIN, e2: k > 2 && !i ? PLAIN : .03 })) });
const ADJ = [[.2, '+0.2: timber or PVC, double or triple glazed'], [.3, '+0.3: timber or PVC single glazed, or metal with 4 mm break'], [.7, '+0.7: metal, no thermal break'], ['0.20', '+0.2: metal with 8 mm break'], [.1, '+0.1: metal with 12 mm break'], [0, '0: metal with 20 mm break, or declared as a roof window'], [-.1, '−0.1: metal with 32 mm break']];
const merge = (a, b = {}) => { const o = { ...a, ...b }; for (const k of ['frame', 'glass', 'psi', 'bars', 'panel']) o[k] = { ...a[k], ...(b[k] || {}) }; return JSON.parse(JSON.stringify(o)); };
const WDEF = { size: 'calc', W: 1230, H: 1480, cols: 1, rows: 1, Ag: '', Af: '', lg: '', lgb: '', frame: { name: 'uPVC, multi-chamber', Uf: 1.3, side: 110, top: '', bot: '', mull: '', trans: '', cls: 'wood', specs: [] }, glass: { name: '', mode: 'known', Ug: 1.1, count: 2, lowe: true, panes: [{ t: 4 }, { t: 4 }], gaps: [{ w: 16, gas: 'argon', fill: 90, e1: .89, e2: .03 }], specs: [] }, psi: { mode: 'table', spacer: 'warm', val: '' }, bars: { on: false, v: 1, h: 1, kind: 'm4', both: false, psi: '' }, panel: { on: false, h: 500, U: 1.2, psi: .05 }, adj: .2, atPitch: false };
const W3 = { mode: 'calc', count: 3, lowe: true, panes: [{ t: 4 }, { t: 4 }, { t: 4 }], gaps: [{ w: 16, gas: 'argon', fill: 90, e1: .03, e2: .89 }, { w: 16, gas: 'argon', fill: 90, e1: .89, e2: .03 }] }, W2 = { mode: 'calc' };
const fr = i => ({ name: FRAMES[i][0], Uf: FRAMES[i][1], side: FRAMES[i][2], cls: FRAMES[i][3] });
const PRESETS = [['My own glass and frame values', {}], ['uPVC, double glazed, argon, low-e', { frame: fr(0), glass: W2 }], ['uPVC, triple glazed, argon, low-e', { frame: fr(1), glass: W3 }], ['Timber and aluminium, triple glazed', { frame: fr(5), glass: W3 }], ['Aluminium with thermal break, double glazed', { frame: fr(6), glass: W2 }], ['Older double glazing, air filled, uncoated', { frame: fr(2), glass: { mode: 'calc', lowe: false, gaps: [{ w: 12, gas: 'air', fill: 100, e1: .89, e2: .89 }] }, psi: { mode: 'table', spacer: 'alu', val: '' } }], ['Single glazed timber sash', { frame: { name: 'Softwood sash', Uf: 2.0, side: 90, cls: 'wood' }, glass: { mode: 'calc', count: 1, lowe: false, panes: [{ t: 4 }], gaps: [] }, cols: 1, rows: 2 }]];
const DOORS = [['My own glass and frame values', { W: 980, H: 2150 }], ['Fully glazed door, double glazed', { W: 980, H: 2150, frame: fr(0), glass: W2 }], ['Glazed door with solid lower panel', { W: 980, H: 2150, frame: fr(0), glass: W2, panel: { on: true, h: 600, U: 1.2, psi: .05 } }], ['Sliding or French doors, two leaves, triple glazed', { W: 2400, H: 2150, cols: 2, frame: { ...fr(6), mull: 130 }, glass: W3 }]];
root.UWindow = { merge, unit, ADJ, coated, paneCount, windowU, geometry, glazing, corrE, GAS, PSI, BARS, FRAMES, WDEF, PRESETS, DOORS };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.UWindow;
