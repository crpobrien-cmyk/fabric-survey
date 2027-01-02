/* ---------- 5. Elements: make-ups, U-values and targets ---------- */
const TGT = { wall: ['wall', 'External walls'], ground: ['ground', 'Ground floor'], pitchceil: ['pitchceil', 'Pitched roof, insulated at ceiling'], pitchslope: ['pitchslope', 'Pitched roof, insulated on the slope'], flat: ['flat', 'Flat roof'], expfloor: ['expfloor', 'Exposed floor'], window: ['window', 'Windows, doors and roof windows'] };
const PV0 = () => S.prov || {}, TG = () => PV0().tg || { set: 'new' };
/* the target of one element type: {avg, max, name} */
function tgFor(type) {
  const t = TG(), k = (UEngine.TYPES[type] || {}).target || 'window', base = UEngine.TARGETS[t.set === 'exist' || (t.set === 'custom' && t.base === 'exist') ? 'exist' : 'new'], c = t.set === 'custom' && G2.num((t.cus || {})[k]), key = base === UEngine.TARGETS.exist && k === 'wall' && t.cavity ? 'cavity' : k, v = base[key] || [NaN, NaN];
  if (c > 0) return { avg: c, max: v[1], name: 'your own target', own: true, k };
  return { avg: k === 'ground' && t.ufh ? Math.min(v[0], base.ufh) : v[0], max: v[1], name: base.name, k };
}
const tgObj = type => { const g = tgFor(type), t = TG(); return g.own ? { set: 'custom', val: g.avg } : { set: t.set === 'exist' || (t.set === 'custom' && t.base === 'exist') ? 'exist' : 'new', ufh: !!t.ufh, cavity: !!t.cavity }; };
const two = v => Math.round(v * 100) / 100, meets = (U, type) => two(U) <= tgFor(type).avg + 1e-9;

/* every element with heat loss. key keeps its place between redraws; get and set go to the same records the rest of the app uses */
function provEls(D) {
  D = D || deapData(); const out = [], split = PV0().split, FN = i => (S.floors[i] || {}).name || 'Floor ' + (i + 1), tail = n => n && n !== 'Main dwelling' ? ', ' + n : '';
  gfParts(D).forEach(x => { const u = gfUse(x), b = fBu(x.fl, 'g', x.k); out.push({ key: 'g|' + x.fl + '|' + x.k, kind: 'ground', n: 'Ground floor' + tail(x.n), types: ['slab', 'susp'], type: b ? b.c.type : gfSusp() ? 'susp' : 'slab', a: x.a, P: x.e, U: u ? u.U : NaN, b, c: u && u.c, plan: x.e != null ? { A: x.a, P: x.e } : null, wte: +(S.floors[x.fl].wte ?? WTE) || 350, set: r => fBuSet(x.fl, 'g', x.k, r) }); });
  xfParts().forEach(x => { const b = fBu(x.fl, 'x', x.k); out.push({ key: 'x|' + x.fl + '|' + x.k, kind: 'exposed floor', n: 'Floor over ' + [...new Set(x.over)].join(', ') + tail(x.n), types: ['exposed'], type: 'exposed', preset: 1, semi: true, a: x.a, U: b ? b.U : NaN, b, c: b && b.c, set: r => fBuSet(x.fl, 'x', x.k, r) }); });
  const W = new Map(); D.WL.forEach(w => { const r = S.rooms[w.ri], p = partOf(r), fl = r.fl || 0, a = (w.en || 0) + (w.sn || 0); if (a < .005) return; const k = fl + '|' + p.k, g = W.get(k) || { fl, k: p.k, n: p.n, a: 0, own: 0 }; g.a += a; if ((wallBu(r, w.wi) || {}).own) g.own += a; W.set(k, g); });
  const G = new Map(); W.forEach(g => { const b = fBu(g.fl, 'w', g.k), k = split ? g.fl + '|' + g.k : g.k + '|' + (b ? JSON.stringify(b.c) : ''), q = G.get(k) || { ...g, a: 0, L: [], b }; q.a += g.a; q.L.push(g); G.set(k, q); });
  const nW = new Map(); G.forEach(g => nW.set(g.k, (nW.get(g.k) || 0) + 1));
  G.forEach(g => out.push({ key: 'w|' + g.L.map(x => x.fl).join('+') + '|' + g.k, kind: 'wall', n: 'External walls' + (split || nW.get(g.k) > 1 ? ', ' + g.L.map(x => FN(x.fl).toLowerCase()).join(' and ') : '') + tail(g.n), types: ['wall'], type: 'wall', preset: 1, a: g.a, U: g.b ? g.b.U : NaN, b: g.b, c: g.b && g.b.c, set: r => g.L.forEach(x => fBuSet(x.fl, 'w', x.k, r && cl(r))) }));
  IT().forEach((it, i) => { if (it.kind !== 'roof') return; const b = buOn(it, 'u'), ty = RUV[RFT.indexOf(it.type || RFT[0])] || 'roofceil', ru = roofU(it); out.push({ key: 'r|' + i, kind: 'roof', roof: i, n: (it.name || 'Roof') + ' over ' + FN(it.fl || 0).toLowerCase(), types: ['roofceil', 'roofrafter', 'roofrafterflat', 'roofflat'], type: b ? b.c.type : ty, semi: true, a: +it.area || 0, U: parseFloat(it.u) > 0 ? parseFloat(it.u) : ru.U, b, c: b && b.c, pitch: +it.pitch || null, set: r => { if (r) { it.bu = r; it.u = String(r.U); const w = { roofceil: 0, roofrafter: 1, roofrafterflat: 1, roofflat: 2 }[r.c.type]; if (it.type !== RFT[4] && it.type !== RFT[3] && RFT[w] !== it.type) { it.type = RFT[w]; const p = parseFloat(it.pitch); if (it.plan != null) it.area = w === 1 && p > 0 && p < 80 ? two(it.plan / Math.cos(p * Math.PI / 180)) : it.plan; } } else { delete it.bu; delete it.u; } } }); });
  const win = [], dor = []; S.rooms.forEach(r => { if (csIso(r) || uhOf(r)) return; const ri = S.rooms.indexOf(r); (r.ops || []).forEach(o => { const w = (D.C[ri].walls || [])[o.wall]; if (!w || (o.type === 'door' && w.shared)) return; (o.type === 'window' || dAsWin(o, doorU(r, o)) ? win : dor).push({ r, o }); }); });
  const grp = (L, key, n, type, preset) => { if (!L.length) return; const M = new Map(); L.forEach(x => { const k = x.o.u || ''; M.set(k, [...(M.get(k) || []), x]); }); let j = 0; M.forEach((q, u) => { const b = buOn(q[0].o, 'u'), U = parseFloat(u) > 0 ? parseFloat(u) : q.reduce((t, x) => t + opA(x.o) * opU(x.r, x.o).U, 0) / q.reduce((t, x) => t + opA(x.o), 0); out.push({ key: key + '|' + j++, kind: key, n: n + (M.size > 1 ? ', ' + [...new Set(q.map(x => x.r.name))].slice(0, 4).join(', ') : ''), cnt: q.length, types: [type], type, preset, a: q.reduce((t, x) => t + opA(x.o), 0), U, b, c: b && b.c, decl: parseFloat(u) > 0 && !b, set: r => q.forEach(x => { if (r) { x.o.bu = cl(r); x.o.u = String(r.U); if (x.o.type === 'window' && r.c.win) { const np = UWindow.paneCount(r.c.win); x.o.g = np > 2 ? 'Triple' : np > 1 ? (r.c.win.glass.lowe === false ? 'Double' : 'Double low-e') : 'Single'; } } else { delete x.o.bu; delete x.o.u; } }), setU: v => q.forEach(x => { delete x.o.bu; x.o.u = String(v); }) }); }); };
  grp(win, 'window', 'Windows and glazed doors', 'window', 1); grp(dor, 'door', 'Outside doors', 'gdoor', 0);
  return out;
}

/* insulation to the next 10 mm that meets the target. Works on the thickest insulation that is not between timbers, else the thickest */
function fitIns(c, goal) {
  const L = (c.layers || []).map((l, i) => [l, i]).filter(([l]) => l.ins && !l.off && l.kind !== 'taper'), free = L.filter(([l]) => !l.bridge), [l] = (free.length ? free : L).sort((a, b) => (+b[0].t || 0) - (+a[0].t || 0))[0] || []; if (!l) return false;
  const t0 = l.t; for (let t = 20; t <= 500; t += 10) { l.t = t; const r = UEngine.calculate(c); if (isFinite(r.U) && +r.show <= goal + 1e-9) return l.t !== t0 ? { from: t0, to: t } : { same: 1 }; } l.t = t0; return false;
}
function ground0(c, e) { if (!c.ground) return; if (e.plan) Object.assign(c.ground, { geo: 'plan', A: e.plan.A, P: e.plan.P, w: e.wte }); else if (e.kind === 'ground') Object.assign(c.ground, { geo: 'ap', A: two(e.a), P: '', w: e.wte }); }
/* a typical make-up, with the insulation sized to the target */
function typical(e, type, k, src) {
  const c = uvBlank(type, k); if (e.pitch) c.pitch = e.pitch; ground0(c, e); c.target = tgObj(type); c.psrc = src || 'typical';
  if (UEngine.TYPES[type].win) { const n = UData.BUILDUPS[type].length, std = q => { Object.assign(q.win, { W: type === 'gdoor' ? 980 : 1230, H: type === 'gdoor' ? 2150 : 1480 }); return q; }; std(c); if (src == null && type === 'window') for (const j of [k, 2]) { const q = std(uvBlank(type, Math.min(j, n - 1))); q.target = c.target; q.psrc = c.psrc; if (meets(+UEngine.calculate(q).show, type)) return q; } return c; }
  const f = fitIns(c, tgFor(type).avg); c.pfit = f ? 1 : 0; return c;
}
/* the make-up written on the drawings, layer by layer */
function fromSpec(s, type, e) {
  const L = (s.layers || []).filter(Boolean), bad = []; if (!L.length) return null; const c = uvBlank(type, 0), M = id => UData.MATERIALS.find(m => m.id === id), wood = type === 'wall' ? .12 : .13;
  c.layers = L.map(q => { const m = M(q.id), t = G2.num(q.t), lam = G2.num(q.lambda), nm = String(q.name || (m || {}).name || 'Layer').slice(0, 80); let l;
    if (m) { l = uvFromMat(m, { ...(t > 0 ? { t } : {}) }); if (q.name) l.name = nm; if (lam > 0 && lam < 5 && !m.kind) { l.lambda = lam; l.src = 'Printed on the drawings'; } else if (m.ins) bad.push(`${nm}: no λ is printed, so ${m.lambda} W/mK (typical) is used`); if (!(t > 0) && m.t && m.kind !== 'loft' && m.lambda) bad.push(`${nm}: no thickness is printed, so ${m.t} mm is used`); }
    else { l = { matId: '', name: nm, kind: 'solid', t: t > 0 ? t : 0, lambda: lam > 0 ? lam : '', R: '', tex: 'plain', ins: false, off: !(lam > 0), src: 'From the drawings' }; if (!(lam > 0)) bad.push(`${nm}: its λ is not known, so it is left out of the calculation`); }
    const w = q.timber && G2.num(q.timber.w), sp = q.timber && G2.num(q.timber.s); if (q.timber && l.kind !== 'loft') l.bridge = { name: type === 'wall' ? 'timber studs' : 'timbers', lambda: wood, mode: type === 'wall' ? 'pct' : 'calc', pct: 15, w: w > 10 ? w : 44, s: sp > 100 ? sp : 400, extra: 0, dir: 'u', tex: 'wood' }; return l; });
  c.build = ''; c.buildName = ''; c.name = ''; if (e.pitch) c.pitch = e.pitch; ground0(c, e); c.target = tgObj(type); c.psrc = 'drawings'; c.ptext = String(s.text || '').slice(0, 300); if (bad.length) c.pbad = bad; if (!c.layers.some(l => l.ins)) c.pnoins = 1;
  const r = UEngine.calculate(c); return isFinite(r.U) && r.U > 0 && r.U < 6 ? c : null;
}
const SPK = { wall: /^wall/i, ground: /ground/i, 'exposed floor': /exposed/i, window: /window|glaz/i, door: /door/i };
function specFor(e, specs) {
  const lv = e.kind === 'roof' ? (S.floors[(IT()[e.roof] || {}).fl || 0] || {}).lv : null, want = e.kind === 'roof' ? { roofceil: /ceiling/i, roofrafter: /rafter/i, roofrafterflat: /rafter/i, roofflat: /flat/i }[e.type] : SPK[e.kind], L = (specs || []).filter(s => want && want.test(s.element || '') && ((s.layers || []).length || G2.num(s.u) > 0));
  const fl = e.key.startsWith('w|') ? e.key.split('|')[1].split('+').map(i => (S.floors[i] || {}).lv) : lv != null ? [lv] : null; return L.find(s => s.level != null && fl && fl.includes(+s.level)) || L.find(s => s.level == null) || L[0] || null;
}
/* first make-ups after a reading: from the drawings where they are written down, else a typical one sized to the target */
function applySpecs(specs) {
  const P = S.prov, set = (e) => {
    const s = specFor(e, specs); let type = e.type, c = null, u = s && G2.num(s.u); if (e.kind === 'ground' && s && (s.suspended || /suspend|beam and block|beam & block|hollow ?core/i.test(s.text || ''))) type = 'susp';
    if (e.kind === 'door' && !(s && s.layers && s.layers.length)) { e.setU(u > 0 && u < 6 ? u : tgFor('gdoor').avg); P.src = { ...(P.src || {}), door: u > 0 ? 'drawings' : 'typical' }; return; }
    if (e.kind === 'window') { if (u > 0 && u < 6) { e.setU(u); P.src = { ...(P.src || {}), window: 'drawings' }; return; } } else if (s) c = fromSpec(s, type, e);
    if (!c) { const sus = { slab: 0, susp: /timber/i.test((s || {}).text || '') ? 0 : 1, wall: 1, exposed: 1 }[type] ?? (type === 'window' ? 1 : 0); c = typical(e, type, sus); if (s && u > 0) { fitIns(c, u); c.psrc = 'ustated'; c.pu = u; c.ptext = String(s.text || '').slice(0, 300); } }
    if (c) e.set(uvRecord(c));
  };
  // walls are written per floor when the drawings give different ones
  const lv = new Set((specs || []).filter(s => /^wall/i.test(s.element || '') && s.level != null).map(s => s.level)); if (lv.size > 1) P.split = 1;
  provEls().forEach(set); const gs = (specs || []).find(s => /ground/i.test(s.element || '')); if (provEls().some(e => e.kind === 'ground' && e.c && e.c.type === 'susp' && (e.c.layers[0] || {}).matId === 'soft')) S.prop.susp = 'Yes, sealed';
}
/* new targets: the saved records are marked against them again; U-values do not change unless the insulation is refitted */
function retarget() { provEls().forEach(e => { if (!e.b) return; const c = cl(e.b.c); c.target = tgObj(c.type); ground0(c, e); e.set(uvRecord(c)); }); }
function refit(e) { if (!e.c || e.c.win) return false; const c = cl(e.b.c); ground0(c, e); const f = fitIns(c, tgFor(c.type).avg); if (!f) return false; c.target = tgObj(c.type); if (c.psrc === 'drawings' && f.to) c.psrc = 'changed'; c.pfit = 1; e.set(uvRecord(c)); return f; }
const mm = l => l.kind === 'loft' ? '' : +l.t >= 1 ? (+(+l.t).toFixed(1)) + (l.kind === 'taper' ? ' to ' + (+l.t2 || 0) : '') + ' mm ' : '';
const layTxt = l => mm(l) + (l.name || '').replace(/, \d+(\.\d+)? mm$/, '') + (l.bridge && UEngine.bridgeFrac(l.bridge) > 0 ? ' between ' + (l.bridge.name || 'timbers') : '');
function makeup(e) { // inside to outside
  if (e.c && e.c.win) { const w = e.c.win, n = UWindow.paneCount(w); return [e.c.buildName || [w.frame.name, ['', 'single', 'double', 'triple'][n] + ' glazed'].filter(Boolean).join(', '), 'Glass Ug ' + (+(w.glass.mode === 'calc' ? UWindow.glazing(w.glass).U : w.glass.Ug)).toFixed(2) + ', frame Uf ' + (+w.frame.Uf).toFixed(2)]; }
  if (e.c) return (e.c.layers || []).map(layTxt); if (e.decl) return ['U-value declared by the supplier, certificate needed']; return ['Not set'];
}
