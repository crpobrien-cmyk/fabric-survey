/* ---------- 6. What still needs confirming ----------
   Worked out fresh each time, so an item goes as soon as it is answered. {id, g: group, lvl: 'must'|'chk', t, why, ui, go} */
function provIssues() {
  const P = PV0(), out = [], add = (g, lvl, id, t, why, x) => out.push({ g, lvl, id, t, why: why || '', ...(x || {}) }), p = S.prop || {}, h = S.heat || {}, E = provEls(), D = 'Drawing', M = 'Make-ups', J = 'Project', V = 'Heating and ventilation';
  (P.notes || []).forEach(n => { if (/^h\d+$/.test(n.id)) { const f = S.floors[+n.id.slice(1)]; if (!f || Math.abs((+f.h || 0) - 2.4) > .001) return; add(D, n.lvl, n.id, n.t, n.why, { ui: 'h', fl: +n.id.slice(1) }); return; }
    if (n.id === 'liv' && !S.rooms.some(r => r.rf && r.rf.living)) return; add(D, n.lvl, n.id, n.t, n.why, n.id === 'scale' || /^(sc|sz)/.test(n.id) ? { ui: 'scale' } : n.id === 'front' ? { ui: 'front' } : {}); });
  const nh = { window: [], door: [] }; S.rooms.forEach(r => (r.ops || []).forEach(o => { if (o.noh) nh[o.type].push([r, o]); }));
  for (const k of ['window', 'door']) if (nh[k].length) add(D, 'must', 'ht' + k, `${nh[k].length} ${k}${nh[k].length === 1 ? ' has' : 's have'} no height on the drawings (${[...new Set(nh[k].map(([r]) => r.name))].slice(0, 6).join(', ')}).`, `${k === 'window' ? '1.20' : '2.10'} m is used. Type a height to set them all, or set each one on the plan.`, { ui: 'oph', k });
  if (S.rooms.length && !S.rooms.some(r => r.rf && r.rf.living)) add(D, 'must', 'living', 'No living area is marked.', 'DEAP needs the area of the main living room.', { ui: 'living' });
  if (S.rooms.length && !P.north) add(D, 'must', 'north', 'Which way does the front of the house face?', 'No north point was read. Solar gains depend on it.', { ui: 'north' });
  E.forEach(e => {
    const s = e.c && e.c.psrc, T = tgFor(e.type), bad = isFinite(e.U) && !meets(e.U, e.type);
    if (!isFinite(e.U)) { add(M, 'must', 'nou' + e.key, e.n + ': no U-value yet.', 'Choose a make-up.', { go: 'el' }); return; }
    if (bad) add(M, 'must', 'bad' + e.key + e.U, `${e.n}: U-value ${e.U.toFixed(2)} does not meet the target of ${T.avg.toFixed(2)} W/m²K.`, 'Change the make-up, or keep it if the average of all such elements still meets it.', { ui: e.c && !e.c.win ? 'fit' : '', key: e.key });
    if (s === 'typical') add(M, 'must', 'typ' + e.key + JSON.stringify(e.c.buildName), `${e.n}: the make-up was not on the drawings.`, `A typical one is used, sized to the target: ${e.c.buildName || 'see the table'}. Confirm it or choose another.`, { go: 'el' });
    if (s === 'ustated') add(M, 'must', 'ust' + e.key, `${e.n}: the drawings give U ${(+e.c.pu).toFixed(2)} but not the make-up.`, 'A typical make-up with that U-value is used.', { go: 'el' });
    (e.c && e.c.pbad || []).forEach((t, i) => add(M, 'must', 'lam' + e.key + i, e.n + '. ' + t + '.', 'Get the product data sheet.', { go: 'el' })); if (e.c && e.c.pnoins) add(M, 'must', 'noi' + e.key, e.n + ': no insulation was read in this make-up.', 'Check the specification.', { go: 'el' });
    if (e.decl) { const q = (P.src || {})[e.kind] || '', t = q === 'drawings'; add(M, t || q === 'user' ? 'chk' : 'must', 'dec' + e.key + e.U, `${e.n}: U-value ${e.U.toFixed(2)} ${t ? 'is from the drawings' : q === 'user' ? 'was entered by hand' : 'is assumed from the target'}.`, 'The final BER needs the supplier’s certified U-value' + (e.kind === 'window' ? ' and g-value.' : '.'), {}); }
  });
  if (!String(S.addr || '').trim()) add(J, 'must', 'addr', 'Address of the house or site.', '', { ui: 'txt', f: 'addr' });
  if (!p.type) add(J, 'must', 'htype', 'House type.', '', { go: 'prop' }); if (!p.shel) add(J, 'chk', 'shel', 'Number of sheltered sides is not set (0 is used).', '', { go: 'prop' });
  if (!h.sys) add(V, 'must', 'sys', 'Heating system, hot water and controls.', 'Nothing is entered yet, so the estimate uses the app’s defaults. Model, output and efficiency are needed for the BER.' + ((P.serv || {}).heating ? ' The drawings say: ' + P.serv.heating + '.' : ''), { go: 'heat' });
  if (!h.vent) add(V, 'must', 'vent', 'Ventilation method.', 'Natural ventilation is used until it is set.' + ((P.serv || {}).ventilation ? ' The drawings say: ' + P.serv.ventilation + '.' : ''), { go: 'heat' });
  if (!(parseFloat(p.apt) >= 0)) add(V, 'must', 'apt', 'Air tightness target for the design.', 'The limit for a new home in TGD L 2022 is 5 m³/(h.m²).' + ((P.serv || {}).airtightness ? ' The drawings say: ' + P.serv.airtightness + '.' : ''), { go: 'prop' });
  out.forEach(x => x.done = !!(P.ok || {})[x.id]); return out;
}
const FINAL = [['Insulation', 'Make, thickness and declared λ of every insulation, with certificates, and photos of it being fitted'], ['Windows and doors', 'Certified whole-window U-value, g-value and frame factor for each type'], ['Air tightness', 'Test certificate for the finished house'], ['Junctions', 'Signed sheets for Acceptable Construction Details, or calculated thermal bridging'], ['Heating and hot water', 'Make, model and efficiency, heat pump design, cylinder data and the commissioning certificate'], ['Ventilation', 'Make and model, and the validation certificate of the installed system'], ['Renewables', 'Solar panel size, direction, slope and the installer’s declaration']];
