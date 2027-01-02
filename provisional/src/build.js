/* ---------- 2. From a reading of the drawings to an assessment ---------- */
const PRT = [...MPT, [/hot ?press|store|storage|cupboard|cloaks|pantry|wardrobe|dressing|plant/i, 'Other'], [/family|playroom|snug|\btv\b|den\b/i, 'Living room']];
const roomType = n => { const t = String(n || ''); const m = PRT.find(q => q[0].test(t)); return m ? m[1] : 'Other'; };
const sideTurn = { top: 0, right: 3, bottom: 2, left: 1 }; // quarter turns that bring that side of the sheet to the top
const nice = s => { const t = String(s || '').trim().replace(/\s+/g, ' '); return t && t === t.toUpperCase() && t.length > 3 ? t.charAt(0) + t.slice(1).toLowerCase() : t; };

/* rd = {plans:[…], project, front, north, roofs, heights, openings, party}. inks: one {w,h,d} per plan or null.
   Returns {d: assessment, notes: [{id,t,why,lvl}]}, nothing is stored here */
function provBuild(rd, inks, opt = {}) {
  const notes = [], note = (id, t, why, lvl = 'chk') => { if (!notes.some(n => n.id === id)) notes.push({ id, t, why: why || '', lvl }); };
  const PL = (rd.plans || []).map((p, i) => ({ ...p, ink: inks && inks[i] })).filter(p => (p.rooms || []).some(r => G2.clean(r.poly).length > 2)).sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
  if (!PL.length) throw new Error('No floor plan with rooms was found in these drawings.');
  const d = { ...blank(), name: (rd.project || {}).name || opt.name || 'Provisional BER', floors: [], items: [], rooms: [] };
  // levels: one per plan, no repeats
  const used = new Set(); PL.forEach(p => { let l = Math.max(-1, Math.min(5, Math.round(+p.level || 0))); if (used.has(l)) { note('lv' + l, 'Two drawings were both read as ' + LVN[l] + '. Check the floor levels.', '', 'must'); while (used.has(l)) l++; } used.add(l); p.lv = l; });
  // scale of each plan; a plan with nothing to go on takes the scale of the others when they are on the same kind of sheet
  PL.forEach(p => p.sc = G2.scaleOf(p)); const ref = PL.map(p => p.sc).find(Boolean);
  if (!ref) note('scale', 'No scale or printed sizes could be read. The sizes are a guess.', 'Enter one known length on the drawing, or a room size, to set the scale.', 'must');
  PL.forEach(p => {
    const nm = LVN[p.lv];
    if (!p.sc) { const B = PL.find(q => q.sc && q.page === p.page); p.m = B ? B.sc.m : ref ? ref.m : (() => { const v = p.rooms.flatMap(r => G2.clean(r.poly)), xs = v.map(q => q[0]); return 10 / Math.max(1, Math.max(...xs) - Math.min(...xs)); })(); if (ref) note('sc' + p.lv, nm + ': no scale was found, so the scale of another floor was used.', 'Check one room size on this floor.', 'must'); }
    else { p.m = p.sc.m; if (p.sc.odd) note('sc' + p.lv, `${nm}: the drawing disagrees with itself on scale. Sized from ${p.sc.by}; ${p.sc.odd.t} would make it ${Math.abs(p.sc.odd.pc)}% ${p.sc.odd.pc > 0 ? 'bigger' : 'smaller'}.`, 'The sheet may not be printed at its stated scale. Check one overall dimension.', 'must'); else if (!p.sc.agree && p.sc.k !== 'units') note('sc' + p.lv, `${nm}: sized from ${p.sc.by} only, with nothing else to check it against.`, 'Check one overall dimension.'); }
  });
  const k = sideTurn[rd.front] ?? 2; if (!(rd.front in sideTurn)) note('front', 'The front of the house could not be told from the drawings. The bottom of the sheet was taken as the front.', 'The plan is drawn with the front at the top. Turn it below if this is wrong.', 'must');
  d.front = rd.north != null && isFinite(+rd.north) ? ((Math.round(+rd.north) + [0, 270, 180, 90][k]) % 360 + 360) % 360 : 0;
  // rd.north: compass bearing that the top of the sheet points to. After the quarter turns the top of the plan is the front side.
  const H = rd.heights || {}, FR = [];
  PL.forEach((p, fi) => {
    const T = q => { const t = G2.turn(q, k); return [t[0] * p.m, t[1] * p.m]; }; p.T = T;
    const inkOK = p.ink && p.ink.w; let hits = 0, walls = 0, R = [];
    p.rooms.forEach(r => {
      let P = G2.square(r.poly, .2 / p.m); if (P.length < 3) return;
      if (inkOK) { const q = G2.toInk(P, p.ink, Math.round(Math.max(2, Math.min(.16 / p.m, 40))), p.m); P = G2.square(q.P, .2 / p.m); hits += q.hit; } walls += P.length;
      const a = Math.abs(G2.area2(P)) / 2 * p.m * p.m; if (a < .25) return; R.push({ r, P: P.map(T), a });
    });
    // the same room listed twice, or a label inside another room
    R = R.filter((x, i) => !R.some((y, j) => j !== i && (y.a > x.a || (y.a === x.a && j < i)) && pip(...x.P.reduce((t, q) => [t[0] + q[0] / x.P.length, t[1] + q[1] / x.P.length], [0, 0]), y.P) && x.P.every(q => pip(q[0] + (y.P[0][0] - q[0]) * 1e-4, q[1] + (y.P[0][1] - q[1]) * 1e-4, y.P))));
    R.forEach(x => { const w = G2.num(x.r.w_mm) / 1000, l = G2.num(x.r.l_mm) / 1000, xs = x.P.map(q => q[0]), ys = x.P.map(q => q[1]), a = Math.max(...xs) - Math.min(...xs), b = Math.max(...ys) - Math.min(...ys); if (w > .5 && l > .5 && x.P.length === 4) { const [s, g] = [Math.min(w, l), Math.max(w, l)], [s2, g2] = [Math.min(a, b), Math.max(a, b)]; if (Math.abs(s / s2 - 1) < .06 && Math.abs(g / g2 - 1) < .06) { const sx = (a >= b ? g : s) / a, sy = (a >= b ? s : g) / b, cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2; x.P = x.P.map(q => [cx + (q[0] - cx) * sx, cy + (q[1] - cy) * sy]); } else note('sz' + fi + '_' + x.r.name, `${nice(x.r.name) || 'A room'}: drawn as ${g2.toFixed(2)} × ${s2.toFixed(2)} m, but the printed size is ${g.toFixed(2)} × ${s.toFixed(2)} m.`, 'The drawn size was used.', 'must'); } });
    p.raw = R.map(x => x.P);
    const C = G2.close(p.raw); let Q = C.out || p.raw; if (C.fail) note('cl' + fi, LVN[p.lv] + ': the rooms could not be closed up, so there are gaps the thickness of the walls.', 'Open the plan and drag the walls together.', 'must');
    C.moved.forEach(([i, w]) => note('mv' + fi + '_' + i, `${nice(R[i].r.name) || 'A room'}: a wall was moved by ${Math.round(w * 100)} cm so the rooms fit together.`, 'Check its size against the drawing.'));
    FR.push({ p, R, Q }); p.hit = walls ? hits / walls : 0;
  });
  // floors over each other
  FR.forEach((f, i) => { if (!i) { f.off = [0, 0]; return; } const L = FR[i - 1], S0 = s => s && s.length === 4 ? G2.pt([+s[0] + s[2] / 2, +s[1] + s[3] / 2]) : null, a = S0(f.p.stairs), b = S0(L.p.stairs), off = G2.align(f.Q, L.Q, a && b && f.p.T(a), a && b && L.p.T(b)); f.Q = f.Q.map(P => P.map(q => [q[0] + off[0], q[1] + off[1]])); f.off = off; });
  const all = FR.flatMap(f => f.Q.flat()), X0 = Math.min(...all.map(q => q[0])), Y0 = Math.min(...all.map(q => q[1]));
  const cnt = {}, map = [];
  FR.forEach((f, fi) => {
    const lv = f.p.lv, h0 = +H[lv] || +H[String(lv)], h = h0 > 1.8 && h0 < 6 ? h0 : 2.4; if (!(h0 > 1.8 && h0 < 6)) note('h' + fi, `${LVN[lv]}: no ceiling height was found, so 2.40 m is used.`, 'Floor to ceiling, from a section or the builder.', 'must');
    const th = G2.num((f.p.wall_mm || {}).ext), ti = G2.num((f.p.wall_mm || {}).int);
    d.floors.push({ name: LVN[lv], lv, h, ...(th >= 150 && th <= 900 ? { wte: Math.round(th) } : {}), ...(ti >= 50 && ti <= 400 ? { wti: Math.round(ti) } : {}) });
    f.R.forEach((x, i) => {
      const n0 = nice(x.r.name) || 'Room', type = roomType(x.r.name), n = (cnt[fi + n0] = (cnt[fi + n0] || 0) + 1), r = { fl: fi, name: n > 1 ? n0 + ' ' + n : n0, h, pts: f.Q[i].map(q => [G2.r3(q[0] - X0), G2.r3(q[1] - Y0)]), ex: f.Q[i].map(() => true), ops: [], rf: { type } };
      const unh = x.r.heated === false || type === 'Garage'; if (unh) { r.uh = 1; note('uh' + fi + '_' + i, r.name + ' is taken as an unheated space.', 'It is left out of the floor area, and walls beside it are semi-exposed.'); }
      map.push({ f, i, raw: f.p.raw[i], r }); d.rooms.push(r);
    });
  });
  // living area: one room, the largest living room, else a kitchen with living space
  { const L = d.rooms.filter(r => !r.uh && (r.rf.type === 'Living room' || /living|lounge|sitting/i.test(r.name))), a = r => Math.abs(G2.area2(r.pts)); if (L.length) { const b = L.sort((x, y) => a(y) - a(x))[0]; b.rf.living = true; if (L.length > 1) note('liv', `${b.name} is marked as the living area for DEAP.`, 'DEAP wants the main living room, not every one.'); } }
  const keep = { S, ID, F }; let C; S = d; try { C = calc(); gaps(d, C, map, note); parties(d, rd, FR, map, note); C = calc(); openings(d, C, rd, map, note); roofs(d, rd, FR, note); } finally { S = keep.S; }
  (rd.unsure || []).slice(0, 25).forEach((t, i) => { t = String(t && t.t || t || '').trim(); if (t) note('u' + i, t, 'From reading the drawings.'); });
  return { d, notes, X0, Y0, FR };
}

/* a wall with another room a little further out is not an outside wall: a duct, a hot press or a thick wall sits between */
function gaps(d, C, map, note) {
  d.rooms.forEach((r, ri) => C[ri].walls.forEach((w, i) => {
    if (w.shared || w.len < .25) return;
    // only the end of an inside wall is left over where three rooms meet: not an outside wall
    { const cov = sharedIv(ri, i, w.p, w.q, w.len, false).reduce((t, v) => t + v[1] - v[0], 0); if (cov > w.len * .5 && w.len - cov < .36) { r.ex[i] = false; r.wd = r.wd || []; r.wd[i] = { ...(r.wd[i] || {}), iw: 1 }; return; } }
    let hit = 0, who = null; const N = 9;
    for (let j = 0; j < N; j++) { const s = (j + .5) / N, x = w.p[0] + (w.q[0] - w.p[0]) * s, y = w.p[1] + (w.q[1] - w.p[1]) * s; for (let z = .32; z <= 1.25; z += .15) { const o = d.rooms.find((q, k) => k !== ri && q.fl === r.fl && pip(x + w.on[0] * z, y + w.on[1] * z, q.pts)); if (o) { hit++; who = o; break; } } }
    if (hit >= 6) { r.ex[i] = false; r.wd = r.wd || []; r.wd[i] = { ...(r.wd[i] || {}), iw: 1 }; note('gap' + ri + '_' + i, `There is a gap between ${r.name} and ${who.name}, so that wall is taken as internal.`, 'If there is a store or a duct there, add it on the plan so its floor area counts.'); }
  }));
}
function parties(d, rd, FR, map, note) {
  let n = 0; map.forEach(({ f, raw, r }) => (f.p.party || []).forEach(s => { const a = G2.pt(s && s[0]), b = G2.pt(s && s[1]); if (!a || !b) return; const A = f.p.T(a), B = f.p.T(b); raw.forEach((_, i) => { const e = G2.edge(raw, i), di = q => Math.abs((q[0] - e.p[0]) * e.u[1] - (q[1] - e.p[1]) * e.u[0]), t = q => (q[0] - e.p[0]) * e.u[0] + (q[1] - e.p[1]) * e.u[1]; if (di(A) > .5 || di(B) > .5) return; const ov = Math.min(e.l, Math.max(t(A), t(B))) - Math.max(0, Math.min(t(A), t(B))); if (ov > e.l * .6) { r.ex[i] = false; n++; } }); }));
  const ty = String((rd.project || {}).type || ''), att = /semi|terrace|apartment|maisonette/i.test(ty);
  if (n) note('party', n + ' wall' + (n === 1 ? ' is' : 's are') + ' taken as a party wall with the house next door (no heat loss).', 'Party walls are green on the plan.'); else if (att) note('party', `The house is ${ty.toLowerCase()}, but no party wall was found. Every outside wall is counted as exposed.`, 'Open the plan and set the party walls to Not exposed.', 'must');
}
/* windows and doors go on the nearest outside wall. Sizes: schedule or elevation first, then the opening as drawn */
function openings(d, C, rd, map, note) {
  const det = new Map((rd.openings || []).map(o => [String(o.id), o])), noH = [], lost = []; let inside = 0;
  const FS = [...new Set(map.map(m => m.f))];
  FS.forEach((f, fi) => (f.p.openings || []).forEach((o, oi) => {
    const a = G2.pt(o.a), b = G2.pt(o.b); if (!a || !b) return; const id = o.id || fi + '.' + oi, x = det.get(String(id)) || {}, door = /door/i.test(o.kind || ''), A = f.p.T(a), B = f.p.T(b), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = Math.hypot(A[0] - B[0], A[1] - B[1]);
    if (door && o.inside) { inside++; return; } let best = null;
    map.filter(m => m.f === f).forEach(m => m.raw.forEach((_, i) => {
      const e = G2.edge(m.raw, i), di = Math.abs((M[0] - e.p[0]) * e.u[1] - (M[1] - e.p[1]) * e.u[0]), t = (M[0] - e.p[0]) * e.u[0] + (M[1] - e.p[1]) * e.u[1], par = L > .2 ? Math.abs((B[0] - A[0]) * e.u[0] + (B[1] - A[1]) * e.u[1]) / L : 1; if (di > .75 || t < -.15 || t > e.l + .15 || par < .7) return;
      const ri = d.rooms.indexOf(m.r), w = C[ri].walls[i]; if (!w) return; const sh = w.shared || m.r.ex[i] === false, v = di + (sh ? 1.5 : 0) + (m.r.uh ? .3 : 0); if (!best || v < best.v) best = { v, m, i, t, l: e.l, sh, w };
    }));
    const nm = (o.ref ? o.ref + ' ' : '') + (door ? 'door' : 'window');
    if (!best) { lost.push((o.ref || (door ? 'a door' : 'a window'))); return; } if (best.sh) { if (door) inside++; else lost.push(o.ref || 'a window in ' + best.m.r.name); return; }
    const W = [x.w_mm, o.w_mm].map(G2.num).find(v => v >= 250 && v <= 9000), Hh = [x.h_mm, o.h_mm].map(G2.num).find(v => v >= 200 && v <= 4000); let w = W ? W / 1000 : Math.round(L * 100) / 100; if (!(w > .2)) w = door ? .9 : 1.2; w = Math.min(w, best.w.len - .02);
    const kind = String(x.door || o.door || ''), glass = /french|slid|bifold|bi-fold|patio|glaz/i.test(kind + ' ' + (o.kind || '')), h = Hh ? Hh / 1000 : door ? 2.1 : 1.2; if (!Hh) noH.push([best.m.r, o.ref, door, W || w * 1000]);
    const pos = Math.max(w / 2, Math.min(best.w.len - w / 2, best.t * best.w.len / best.l));
    const op = { wall: best.i, type: door ? 'door' : 'window', w: G2.r3(w), h: G2.r3(h), pos: G2.r3(pos), ...(o.ref ? { nt: 'Drawing ref. ' + o.ref } : {}) };
    if (door) { op.dk = glass ? (/slid|patio|bifold|bi-fold/i.test(kind) ? 'slide' : 'french') : 'ext'; if (glass) op.gt = 'Double'; } else { op.g = 'Double low-e'; op.fr = 'PVC'; }
    if (!Hh) op.noh = 1; best.m.r.ops.push(op);
  }));
  if (lost.length) note('lost', `${lost.length} opening${lost.length === 1 ? '' : 's'} could not be placed on an outside wall: ${lost.slice(0, 6).join(', ')}${lost.length > 6 ? ' and more' : ''}.`, 'Compare the windows and doors with the drawing and add any that are missing.', 'must');
  const nW = d.rooms.reduce((t, r) => t + r.ops.length, 0); if (!nW) note('noop', 'No windows or outside doors were found.', 'Add them on the plan.', 'must'); else if (!d.rooms.some(r => r.ops.some(o => o.type === 'door'))) note('nodoor', 'No outside door was found.', 'Add it on the plan.', 'must');
}
function roofs(d, rd, FR, note) {
  const pc = window.polygonClipping, info = (rd.roofs || []), top = d.floors.length - 1; let n = 0;
  d.floors.forEach((f, fi) => {
    const here = d.rooms.filter(r => r.fl === fi).map(r => r.pts), up = d.rooms.filter(r => r.fl === fi + 1).map(r => r.pts); let P = []; try { P = G2.roofOver(here, up, pc); } catch (e) { note('rf' + fi, 'The roof over the ' + f.name.toLowerCase() + ' could not be drawn.', 'Add it on the plan.', 'must'); }
    P.forEach(poly => {
      const q = info.filter(x => (x.level == null ? top : +x.level) === f.lv), x = q.length === 1 ? q[0] : q.find(y => /main/i.test(y.name || '')) || q[0], K = String((x || {}).type || ''), low = fi < top;
      const type = /flat/i.test(K) ? RFT[2] : /vault/i.test(K) ? RFT[1] : /rafter|slope|room in/i.test(K) ? RFT[1] : RFT[0], a = Math.abs(G2.area2(poly)) / 2; n++;
      const pitch = G2.num((x || {}).pitch), nm = low ? (type === RFT[2] ? 'Flat roof' : 'Lower roof') : type === RFT[2] ? 'Flat roof' : 'Main roof', k = d.items.filter(i => i.name.replace(/ \d+$/, '') === nm).length, sl = type === RFT[1] && pitch > 5 && pitch < 70 ? 1 / Math.cos(pitch * Math.PI / 180) : 1;
      const plan = Math.round(a * 100) / 100; d.items.push({ kind: 'roof', fl: fi, name: k ? nm + ' ' + (k + 1) : nm, type, ins: 'Unknown', uc: false, cruc: false, poly, plan, area: Math.round(plan * sl * 100) / 100, ...(pitch > 0 && pitch < 80 ? { pitch: Math.round(pitch) } : {}) });
      if (!x) note('rt' + n, `${d.items[d.items.length - 1].name} over the ${f.name.toLowerCase()} (${plan} m²): taken as pitched with the insulation at ceiling level.`, 'Choose flat or insulated at the rafters below if that is wrong.', 'must');
      else if (/vault/i.test(K)) note('rt' + n, `${d.items[d.items.length - 1].name}: a vaulted ceiling was read.`, 'Its area follows the pitch. Open the roof on the plan and enter the vault measurements to get the room volume right.', 'must');
      else if (/room in|attic/i.test(K)) note('rt' + n, 'A room in the roof was read.', 'Enter its slopes, flat ceiling and side walls in the roof pop-up on the plan.', 'must');
    });
    if (fi) try { const over = up.length || 1, B = d.rooms.filter(r => r.fl === fi - 1).map(r => r.pts), O = B.length ? G2.roofOver(here, B, pc) : []; const a = O.reduce((t, p) => t + Math.abs(G2.area2(p)) / 2, 0); if (over && a > 1) note('ov' + fi, `About ${a.toFixed(1)} m² of the ${f.name.toLowerCase()} has no room under it.`, 'If it is over a porch, car port or open air, draw that space on the floor below and mark it unheated so the floor counts as exposed.', 'must'); } catch (e) { }
  });
}
