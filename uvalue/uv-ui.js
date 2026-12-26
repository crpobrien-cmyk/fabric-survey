/* U-value calculator pop-up. Adapted from the stand-alone U-value calculator so it runs inside the survey app.
   window.uvOpen({title, types, type, calc, init, plan, semi, used, onUse}) opens it; onUse gets {c, U, Uo}.
   uvOpen({alone: true, onPrint}) opens it on its own, not tied to a survey. It picks up where it was left on this device.
   It lives in a shadow root, so its styles and the app's styles do not touch each other. */
(function () {
const E = window.UEngine, D = window.UData, W = window.UDraw, esc = W.esc, box = document.getElementById('uvD'), root = document.getElementById('uvH').attachShadow({ mode: 'open' }), $ = s => root.querySelector(s), n = E.n, has = E.has;
const X = window.UWindow; Object.assign(D.BUILDUPS, { window: X.PRESETS, roofwin: X.PRESETS, gdoor: X.DOORS }); root.innerHTML = window.UV_HTML; delete window.UV_HTML; const isWin = c => !!(E.TYPES[c.type] || {}).win;
const clone = o => JSON.parse(JSON.stringify(o)), uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const builtin = new Map(D.MATERIALS.map(m => [m.id, m]));
const S = { calc: null, dirty: false, open: {}, sec: {}, undo: [], o: {} };
const store = { mats: new Map(), builds: new Map() };
let result = null;

/* ---------- own materials and build-ups: kept on this device ---------- */
const LS = 'fs:uv:', SETS = { mats: 'materials', builds: 'buildups' };
const local = { get(k) { try { return JSON.parse(localStorage.getItem(LS + k) || 'null'); } catch { return null; } }, set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); return true; } catch { return false; } } };
for (const k in SETS) store[k] = new Map(Object.entries(local.get(SETS[k]) || {}));
function put(kind, id, data) { store[kind].set(id, clone(data)); if (!local.set(SETS[kind], Object.fromEntries(store[kind]))) throw new Error('This device did not allow saving.'); }
function del(kind, id) { store[kind].delete(id); local.set(SETS[kind], Object.fromEntries(store[kind])); }

/* ---------- model ---------- */
const mat = id => store.mats.get(id) || builtin.get(id);
function fromMat(m, over = {}) {
  const L = { matId: m.id, name: m.name, kind: m.kind || 'solid', t: m.t ?? 0, lambda: m.lambda ?? '', R: m.R ?? '', tex: m.tex || 'plain', ins: !!m.ins, off: !!m.off, src: m.src || '' };
  for (const k of ['vent', 'e1', 'e2', 'Av', 't2', 'pRect', 'pMax', 'pMin', 'bridge']) if (m[k] !== undefined) L[k] = clone(m[k]);
  if (m.ins) L.gap = m.gap ?? 0; return Object.assign(L, clone(over));
}
const buildLayers = b => b[1].map(([id, t, x]) => fromMat(mat(id), { ...(t != null ? { t } : {}), ...x }));
const GDEF = { geo: 'rect', L: 10, W: 8, sides: [1, 1, 1, 1], A: 80, P: 36, lam: 2, w: 350, edge: 'none', eD: 600, et: 50, el: .034, h: .225, zv: .3, Uw: 1.7, vent: 1500, wind: 5, fw: .05, Rg: 0, Rwu: .2, z: 2.4, otherR: 3, ach: .3, V: '' };
function blank(type = 'wall', k = 0) {
  const c = { id: uid(), type, name: '', pitch: 35, ceilR: .05, ground: clone(GDEF), surf: { mode: 'std' }, semi: { on: false, mode: 'table', key: 'g1', n: 3, V: 40, Ai: 15, els: [{ name: 'External walls', A: 25, U: 2 }, { name: 'Roof', A: 18, U: 2 }] }, corr: { inv: false, p: 2.5, fx: .04 }, target: { set: local.get('target') || 'new' } };
  useBuild(c, k); return c;
}
function useWin(c, k, fresh) {
  const L = D.BUILDUPS[c.type], b = L[k] || L[0], o = !fresh && c.win; c.win = X.merge({ ...X.WDEF, ...(o ? { W: o.W, H: o.H, cols: o.cols, rows: o.rows, adj: o.adj, atPitch: o.atPitch } : {}) }, b[1]);
  c.layers = []; c.build = String(L.indexOf(b)); c.buildName = L.indexOf(b) ? b[0] : ''; if (fresh) c.semi = { ...c.semi, on: false };
}
function useBuild(c, k, fresh) {
  const s = String(k); let b;
  if (s.startsWith('use:')) { const u = S.o.used[+s.slice(4)]; if (!u) return; const g = c.ground; Object.assign(c, clone(u.c)); if (c.ground && g) for (const x of ['geo', 'A', 'P']) c.ground[x] = g[x]; if (!c.ground) c.ground = g; c.build = s; return; } if (isWin(c) && !s.startsWith('my:')) return useWin(c, k, fresh);
  if (s.startsWith('my:')) { const m = store.builds.get(s.slice(3)); if (!m) return; c.layers = clone(m.layers); if (m.win) c.win = X.merge(X.WDEF, m.win); c.build = s; c.buildName = m.name; if (m.semi) c.semi = { ...c.semi, ...clone(m.semi) }; if (m.corr) c.corr = { ...c.corr, ...clone(m.corr) }; return; }
  b = D.BUILDUPS[c.type][k] || D.BUILDUPS[c.type][0]; c.layers = buildLayers(b); c.build = String(D.BUILDUPS[c.type].indexOf(b)); c.buildName = b[0]; c.corr = { ...c.corr, inv: false, ...((b[2] || {}).corr || {}) };
  c.semi = { ...c.semi, on: false, ...((b[2] || {}).semi || {}) };
}
const at = (o, p) => p.split('.').reduce((x, k) => x == null ? undefined : x[k], o);
function setAt(o, p, v) { const k = p.split('.'), l = k.pop(); let x = o; for (const q of k) { if (x[q] == null) x[q] = {}; x = x[q]; } x[l] = v; }
function mark() { S.undo.push(JSON.stringify(S.calc)); if (S.undo.length > 60) S.undo.shift(); }
function touch() { S.dirty = true; }

/* ---------- form pieces ---------- */
const opt = (v, t, cur) => `<option value="${esc(v)}"${String(cur ?? '') === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
const num = (p, label, cls = 'h', x = '') => `<label class="${cls}">${label}<input id="i-${p.replace(/\./g, '-')}" inputmode="decimal" autocomplete="off" data-p="${p}" data-n value="${esc(at(S.calc, p) ?? '')}" ${x}></label>`;
const txt = (p, label, cls = 'h', x = '') => `<label class="${cls}">${label}<input id="i-${p.replace(/\./g, '-')}" data-p="${p}" value="${esc(at(S.calc, p) ?? '')}" ${x}></label>`;
const sel = (p, label, opts, cls = '', r = 1) => `<label class="${cls}">${label}<select id="i-${p.replace(/\./g, '-')}" data-p="${p}"${r ? ' data-r' : ''}>${opts.map(o => opt(o[0], o[1], at(S.calc, p))).join('')}</select></label>`;
const chk = (p, label, r = 1) => `<label class="chk"><input type="checkbox" id="i-${p.replace(/\./g, '-')}" data-p="${p}"${r ? ' data-r' : ''}${at(S.calc, p) ? ' checked' : ''}><span>${label}</span></label>`;
const sect = (k, title, note, body) => `<details class="s" data-sec="${k}"${S.sec[k] ? ' open' : ''}><summary><span>${title}${note ? `<br><small>${note}</small>` : ''}</span></summary><div>${body}</div></details>`;

const WK = { glass: 'Glass', frame: 'Window frames' };
function matOptions(cur) {
  const own = [...store.mats.values()].filter(m => !WK[m.kind]).sort((a, b) => a.name.localeCompare(b.name)); let h = '<option value="+">Add a new material…</option>';
  if (own.length) h += `<optgroup label="My materials">${own.map(m => opt(m.id, m.name, cur)).join('')}</optgroup>`;
  D.CATS.forEach(c => { h += `<optgroup label="${esc(c)}">${D.MATERIALS.filter(m => m.cat === c).map(m => opt(m.id, m.name, cur)).join('')}</optgroup>`; });
  return h;
}
function layerHtml(L, i) {
  const q = `layers.${i}`, loft = L.kind === 'loft', air = L.kind === 'air', m = mat(L.matId), all = S.calc.layers, b = L.bridge, more = S.open[i];
  const row = result && result.main.rows.find(r => r.L === L), calcR = row ? E.f(row.frac > 0 ? row.Req : row.R) : L.off ? 'not counted' : 'outside air gap';
  const lamNow = m && has(m.lambda) && has(L.lambda) && n(m.lambda) !== n(L.lambda);
  const tl = [b && E.bridgeFrac(b) > 0 ? `${esc(b.name || 'Bridged')}, ${(E.bridgeFrac(b) * 100).toFixed(1)}% of the area` : '', (L.fix || []).length ? 'metal fixings' : '', L.off ? 'not counted in the calculation' : '', lamNow ? `λ changed from ${m.lambda}` : ''].filter(Boolean).join(' · ');
  let h = `<div class="layer${L.off ? ' off' : ''}"><div class="hd"><span class="no">${i + 1}</span><select id="m-${i}" data-mat="${i}" aria-label="Material of layer ${i + 1}">${m ? '' : `<option selected value="${esc(L.matId)}">${esc(L.name)}</option>`}${matOptions(L.matId)}</select></div><div class="nums">`;
  h += loft ? `<span></span><span></span>` : num(q + '.t', L.kind === 'taper' ? 'Min. mm' : 'Thickness mm', '');
  if (!loft) h += air ? '<span></span>' : num(q + '.lambda', 'λ W/mK', '');
  h += `<label>R m²K/W<input id="i-layers-${i}-R" inputmode="decimal" autocomplete="off" data-p="${q}.R" data-n value="${esc(L.R ?? '')}" placeholder="${calcR}" data-calcr="${i}"></label></div>`;
  h += tl ? `<p class="tagline">${tl}</p>` : '';
  h += `<div class="bar"><button data-a="more" data-i="${i}" aria-expanded="${!!more}">${more ? 'Less' : 'Details'}</button><button data-a="up" data-i="${i}"${i ? '' : ' disabled'} aria-label="Move layer ${i + 1} up">↑</button><button data-a="down" data-i="${i}"${i < all.length - 1 ? '' : ' disabled'} aria-label="Move layer ${i + 1} down">↓</button><button data-a="ins" data-i="${i}" aria-label="Add a layer after layer ${i + 1}">Add</button><button data-a="rm" data-i="${i}" aria-label="Remove layer ${i + 1}">Remove</button></div>`;
  if (!more) return h + '</div>';
  h += `<div class="more"><div class="f">${txt(q + '.name', 'Name on the drawing and report', '')}</div><p class="soft">${esc(L.src || '')}${has(L.R) && L.R !== '' && !loft ? ' The entered R is used in place of thickness ÷ λ. Clear it to go back.' : ''}</p>`;
  if (air) h += `<div class="f">${sel(q + '.vent', 'Ventilation of this air layer', [['un', 'Unventilated (openings up to 500 mm²/m)'], ['slight', 'Slightly ventilated (500 to 1,500 mm²/m)'], ['well', 'Well ventilated (1,500 mm²/m or more)']])}${L.vent === 'slight' ? num(q + '.Av', 'Openings, mm² per m', '') : ''}${num(q + '.e1', 'Emissivity, face 1')}${num(q + '.e2', 'Emissivity, face 2')}${num(q + '.tm', 'Mean temp. °C', 't', 'placeholder="10"')}${num(q + '.dT', 'Temp. diff. K', 't', 'placeholder="5"')}${num(q + '.airW', 'Width mm if divided', 't', 'placeholder="wide"')}</div><p class="soft">Ordinary surfaces 0.9, bright foil 0.05 to 0.2.</p>`;
  if (L.kind === 'taper') h += `<div class="f">${num(q + '.t2', 'Maximum thickness mm', '')}${num(q + '.pRect', 'Rectangles %', 't')}${num(q + '.pMax', 'Triangles, thick apex %', 't')}${num(q + '.pMin', 'Triangles, thin apex %', 't')}</div>`;
  if (!loft && !air) h += `<div class="f">${sel(q + '.gap', 'Air gaps in the insulation (ISO 6946 Annex F.2)', [['', 'Not insulation, no correction'], [0, 'Level 0: no gaps, or two layers with staggered joints'], [1, 'Level 1: gaps bridge between hot and cold side'], [2, 'Level 2: gaps, with air moving behind the insulation']])}</div>`;
  if (!loft) {
    h += `<div class="sub">${chk(q + '.hasBridge', 'Repeating bridge in this layer (studs, joists, rafters, battens, mortar)')}</div>`;
    if (b) h += `<div class="f">${txt(q + '.bridge.name', 'Bridge')}${num(q + '.bridge.lambda', 'λ W/mK')}${sel(q + '.bridge.mode', 'Bridged fraction', [['calc', 'From width and spacing'], ['pct', 'Enter a percentage']])}${b.mode === 'pct' ? num(q + '.bridge.pct', '% of area') + num(q + '.bridge.s', 'Spacing drawn mm') : num(q + '.bridge.w', 'Width mm', 't') + num(q + '.bridge.s', 'Centres mm', 't') + num(q + '.bridge.extra', 'Noggings %', 't')}${sel(q + '.bridge.dir', 'Direction', [['u', 'Upright, or along the span'], ['v', 'Across']])}${b.steel ? num(q + '.bridge.flange', 'Flange width mm', '') : ''}</div>${chk(q + '.bridge.aligned', 'Lines up with the previous bridge')}${chk(q + '.bridge.steel', 'Light steel frame (BRE Digest 465)')}<p class="soft">Usual fractions: timber frame wall 15%, ceiling joists 9%, rafters 8%, suspended timber floor about 11 to 12%, dry-lining battens 12%, mortar joints in 440 × 215 blocks 6.7%.</p>`;
  }
  if (!loft && !air) {
    h += `<div class="sub"><p>Metal fixings or wall ties through this layer</p></div>${(L.fix || []).map((x, k) => `<div class="fixrow"><div class="f">${txt(`${q}.fix.${k}.name`, 'Name')}${num(`${q}.fix.${k}.n`, 'Number per m²')}${num(`${q}.fix.${k}.dia`, 'Diameter mm', 't')}${num(`${q}.fix.${k}.area`, 'or area mm²', 't')}${num(`${q}.fix.${k}.lambda`, 'λ W/mK', 't')}${num(`${q}.fix.${k}.d1`, 'Metal depth in insulation mm', 'h', 'placeholder="full depth"')}${num(`${q}.fix.${k}.chi`, 'or tested χ W/K', 'h', 'placeholder="not used"')}</div><button class="lite" data-a="rmfix" data-i="${i}" data-k="${k}">Remove fixing</button></div>`).join('')}<div class="row" style="margin-top:4px"><button data-a="addfix" data-i="${i}" data-k="tie">Add wall ties</button><button data-a="addfix" data-i="${i}" data-k="fix">Add fixings</button></div><p class="soft">Stainless steel 17, galvanised steel 50. Ties below 1 W/mK need no correction.</p>`;
  }
  h += `<div class="sub">${chk(q + '.off', 'Draw this layer but leave it out of the calculation')}${S.calc.type === 'roofflat' ? chk(q + '.membrane', 'This is the waterproof membrane') : ''}</div>`;
  h += `<div class="sub"><div class="row" style="margin-top:4px"><button data-a="savemat" data-i="${i}">${store.mats.has(L.matId) ? 'Edit my material' : 'Save as my material'}</button></div></div></div>`;
  return h + '</div>';
}

const ownWin = kind => [...store.mats.entries()].filter(m => m[1].kind === kind).sort((a, b) => a[1].name.localeCompare(b[1].name));
const docs = (x, kind) => `<div class="row" style="margin-top:10px"><button data-a="savewin" data-kind="${kind}">${store.mats.has(x.matId) ? `Update my ${kind}` : `Save as my ${kind}`}</button></div>`;
function winHtml(c, T) {
  const w = c.win, g = w.glass, F = w.frame, calc = g.mode === 'calc', np = X.paneCount(w), own = ownWin('glass'), ownF = ownWin('frame'), fk = X.FRAMES.findIndex(f => f[0] === F.name);
  let h = `<section class="s"><h2>Size</h2><div class="f">${sel('win.size', 'Areas', [['calc', 'Work out from the window size'], ['enter', 'Enter areas from the product data']])}`;
  h += w.size === 'enter' ? num('win.Ag', 'Glass area A<sub>g</sub> m²') + num('win.Af', 'Frame area A<sub>f</sub> m²') + num('win.lg', 'Visible glass perimeter l<sub>g</sub> m', '') : num('win.W', 'Overall width mm') + num('win.H', 'Overall height mm') + num('win.cols', 'Panes across') + num('win.rows', 'Panes up');
  h += '</div>'; if (w.size !== 'enter') h += `<div class="row" style="margin-top:10px"><button data-a="stdsize">Use standard size, ${T.name === 'Glazed door' ? '1230 × 2180' : '1230 × 1480'}</button></div><p class="soft">The size comes from the plan. Use the standard size to compare with a product’s declared value.</p>`;
  h += `</section><section class="s"><h2>1. Glass</h2><div class="f">${own.length ? `<label>My glass<select id="i-myglass" data-mywin="glass"><option value="">Not from my list</option>${own.map(m => opt(m[0], m[1].name, g.matId)).join('')}</select></label>` : ''}${txt('win.glass.name', 'Glass name, for the drawing and report', '')}${sel('win.glass.mode', 'Glass U-value', [['known', 'I know Ug'], ['calc', 'Calculate it from the panes and gas (EN 673)']])}<label${calc ? '' : ' class="h"'}>Panes<select id="i-panes" data-panes>${[1, 2, 3].map(k => opt(k, ['', 'Single', 'Double', 'Triple'][k], np)).join('')}</select></label>${calc ? '' : num('win.glass.Ug', 'U<sub>g</sub> W/m²K')}</div>`;
  if (!calc) h += `${np > 1 ? chk('win.glass.lowe', 'Has a low-e coating or gas fill (sets the glass edge value)', 0) : ''}<p class="soft">U<sub>g</sub> is the centre-of-glass value to EN 673, not the whole-window value.</p>`;
  else h += `<p class="inout">Inside</p>${g.panes.map((p, i) => `<div class="f">${num(`win.glass.panes.${i}.t`, `Pane ${i + 1} mm`, '')}</div>${g.gaps[i] && i < np - 1 ? `<div class="fixrow"><div class="f">${num(`win.glass.gaps.${i}.w`, `Gap ${i + 1} mm`, 't')}${sel(`win.glass.gaps.${i}.gas`, 'Gas', Object.entries(X.GAS).map(q => [q[0], q[1][0]]), 't')}${g.gaps[i].gas === 'air' ? '' : num(`win.glass.gaps.${i}.fill`, 'Fill %', 't')}${num(`win.glass.gaps.${i}.e1`, 'Emissivity ε<sub>n</sub>, inner face')}${num(`win.glass.gaps.${i}.e2`, 'Emissivity ε<sub>n</sub>, outer face')}</div></div>` : ''}`).join('')}<p class="inout">Outside</p><p class="soft">Plain glass 0.89. Soft low-e coating 0.02 to 0.05, hard coating about 0.15. The glass data sheet gives the normal emissivity.</p>`;
  h += docs(g, 'glass') + `</section><section class="s"><h2>2. Frame</h2><div class="f"><label>Frame<select id="i-frame" data-frame>${ownF.length ? `<optgroup label="My frames">${ownF.map(m => opt('my:' + m[0], m[1].name, F.matId ? 'my:' + F.matId : '')).join('')}</optgroup>` : ''}<optgroup label="Typical values">${X.FRAMES.map((f, k) => opt(k, `${f[0]}, Uf ${f[1].toFixed(1)}`, F.matId ? '' : fk)).join('')}</optgroup>${!F.matId && fk < 0 ? opt('x', 'Entered below', 'x') : ''}</select></label>${txt('win.frame.name', 'Frame name, for the drawing and report', '')}${num('win.frame.Uf', 'Frame U<sub>f</sub> W/m²K')}${sel('win.frame.cls', 'Type for the edge value', Object.entries(X.PSI).map(q => [q[0], q[1].name]), 'h', 0)}`;
  if (w.size !== 'enter') { const ph = `placeholder="${esc(F.side)}"`; h += num('win.frame.side', 'Visible width, sides mm') + num('win.frame.top', 'Head mm', 'h', ph) + num('win.frame.bot', 'Sill mm', 'h', ph) + (n(w.cols) > 1 ? num('win.frame.mull', 'Mullion mm', 'h', ph) : '') + (n(w.rows) > 1 || w.panel.on ? num('win.frame.trans', 'Transom mm', 'h', ph) : ''); }
  h += `</div><p class="soft">Width is frame and sash together, seen from the face that shows more frame. Typical U<sub>f</sub> and widths are a starting point; use the maker’s figures.</p>`;
  if (w.size !== 'enter') h += chk('win.frame.each', 'Different U<sub>f</sub> for each part') + (F.each ? `<div class="f">${[['uSide', 'Sides'], ['uTop', 'Head'], ['uBot', 'Sill'], ...(n(w.cols) > 1 ? [['uMull', 'Mullions']] : []), ...(n(w.rows) > 1 || w.panel.on ? [['uTrans', 'Transoms']] : [])].map(q => num('win.frame.' + q[0], q[1] + ' U<sub>f</sub>', 't', `placeholder="${esc(F.Uf)}"`)).join('')}</div>` : '');
  h += docs(F, 'frame') + '</section>';
  if (np > 1) h += `<section class="s"><h2>3. Glass edge</h2><div class="f">${sel('win.psi.mode', 'Edge heat loss Ψ<sub>g</sub>', [['table', 'ISO 10077-1 table, from the spacer and frame'], ['user', 'Enter Ψg from the product data']])}${w.psi.mode === 'user' ? num('win.psi.val', 'Ψ<sub>g</sub> W/mK', '') : sel('win.psi.spacer', 'Spacer between the panes', [['warm', 'Thermally improved (warm edge)'], ['alu', 'Aluminium or steel']], '', 0)}</div></section>`;
  h += `<section class="s"><h2>4. Glazing bars</h2>${chk('win.bars.on', 'Bars inside the glass unit')}${w.bars.on ? `<div class="f">${w.size === 'enter' ? num('win.lgb', 'Total length of bars m', '') : num('win.bars.v', 'Upright bars per pane') + num('win.bars.h', 'Level bars per pane')}${sel('win.bars.kind', 'Type of bar', [...X.BARS.map(b => [b[0], b[1]]), ['user', 'Enter Ψgb']])}${w.bars.kind === 'user' ? num('win.bars.psi', 'Ψ<sub>gb</sub> W/mK', '') : ''}</div>${np > 2 && w.bars.kind !== 'user' ? chk('win.bars.both', 'Bars in both gaps', 0) : ''}` : '<p class="soft">Bars stuck to the face of the glass add nothing. For bars that divide the glass, set the panes across and up.</p>'}</section>`;
  if (w.size !== 'enter') h += `<section class="s"><h2>5. Solid panel</h2>${chk('win.panel.on', 'Solid panel at the bottom')}${w.panel.on ? `<div class="f">${num('win.panel.h', 'Height mm', 't')}${num('win.panel.U', 'U<sub>p</sub> W/m²K', 't')}${num('win.panel.psi', 'Edge Ψ<sub>p</sub> W/mK', 't')}</div>` : ''}</section>`;
  if (c.type === 'roofwin') h += `<section class="s"><h2>Roof window</h2>${chk('win.atPitch', 'Calculate the glass at the roof pitch')}${w.atPitch ? '<p class="soft">BR 443 and DEAP quote the vertical position. Use this for the real heat loss at the pitch, not for DEAP entry.</p>' : `<div class="f">${sel('win.adj', 'DEAP adjustment for the slope W/m²K', X.ADJ, '', 0)}</div>`}</section>`;
  return h;
}

function semiHtml(c) {
  const s = c.semi; let h = chk('semi.on', 'This element faces an unheated space');
  if (!s.on) return h + '<p class="soft">Garage, stairwell, corridor, conservatory, loft beside a room in roof, or partly heated premises.</p>';
  h += `<div class="f">${sel('semi.mode', 'How the space is allowed for', [['table', 'Typical space, TGD L and DEAP values'], ['calc', 'Calculate Ru for this space (BR 443, DEAP)'], ['user', 'Enter Ru directly'], ['half', 'Partially heated premises (DEAP, half U)']])}`;
  if (s.mode === 'table') h += `<label>Unheated space<select id="i-semi-key" data-p="semi.key" data-r>${E.RU.map(([g, a]) => `<optgroup label="${esc(g)}">${a.map(r => opt(r[0], `${r[1]} (${r[2].toFixed(2)})`, s.key)).join('')}</optgroup>`).join('')}</select></label>`;
  if (s.mode === 'user') h += txt('semi.name', 'Name of the space') + num('semi.ru', 'R<sub>u</sub> m²K/W');
  if (s.mode === 'calc') h += txt('semi.name', 'Name of the space', '') + num('semi.Ai', 'Area to the dwelling m²') + num('semi.V', 'Volume of space m³') + sel('semi.n', 'Air changes per hour', E.ACH.map(a => [a[0], `${a[0]}: ${a[1]}`]), '', 0) + (s.els || []).map((e, k) => txt(`semi.els.${k}.name`, 'Outside element', 't') + num(`semi.els.${k}.A`, 'Area m²', 't') + num(`semi.els.${k}.U`, 'U W/m²K', 't')).join('');
  h += '</div>'; if (s.mode === 'calc') h += '<div class="row"><button data-a="addel">Add outside element</button><button class="lite" data-a="rmel">Remove last</button></div>';
  const r = s.mode === 'table' && E.ruFind(s.key); if (r) h += `<p class="soft" style="margin-top:8px">R<sub>u</sub> = ${r.ru.toFixed(2)} m²K/W, ${esc(r.src)}. “Fully integral” values assume the garage sits outside the insulated envelope unless the group says inside.</p>`;
  return h;
}
function groundHtml(c, T) {
  const g = c.ground, G = T.ground, gl = D.GROUND.some(x => x[1] === n(g.lam)) ? n(g.lam) : 'x';
  let h = `<div class="f">${sel('ground.geo', 'Floor size', [...(S.o.plan ? [['plan', 'From the plan']] : []), ['rect', 'Rectangle, choose exposed sides'], ['ap', 'Enter area and exposed perimeter']])}`;
  h += g.geo === 'plan' ? `<p class="soft">Area ${E.f(n(g.A), 2)} m², exposed perimeter ${E.f(n(g.P), 2)} m. The U-value follows the plan if the floor changes.</p>` : g.geo === 'ap' ? num('ground.A', 'Area m²') + num('ground.P', 'Exposed perimeter m') : num('ground.L', 'Length m') + num('ground.W', 'Width m');
  h += '</div>'; if (g.geo === 'rect') h += `<p class="soft" style="margin-top:10px">Exposed sides</p><div class="f">${['Front, length', 'Right, width', 'Back, length', 'Left, width'].map((s, k) => `<div class="h">${chk('ground.sides.' + k, s, 0)}</div>`).join('')}</div>`;
  h += `<div class="f" style="margin-top:10px"><label>Ground<select id="g-lam" data-ground>${D.GROUND.map(x => opt(x[1], `${x[0]}, ${x[1].toFixed(1)} W/mK`, gl)).join('')}${gl === 'x' ? opt('x', 'Entered below', gl) : ''}</select></label>${num('ground.lam', 'Ground λ W/mK')}${num('ground.w', 'Wall thickness mm')}`;
  if (G === 'slab') { h += sel('ground.edge', 'Edge insulation', [['none', 'None'], ['v', 'Vertical'], ['h', 'Horizontal']]); if (g.edge !== 'none') h += num('ground.eD', g.edge === 'v' ? 'Depth mm' : 'Width mm', 't') + num('ground.et', 'Thickness mm', 't') + num('ground.el', 'λ W/mK', 't'); }
  if (G === 'susp') h += num('ground.h', 'Floor above ground m') + num('ground.zv', 'Void depth below ground m') + num('ground.Uw', 'Void wall U W/m²K') + num('ground.vent', 'Vent openings mm² per m') + num('ground.wind', 'Wind speed m/s') + sel('ground.fw', 'Wind shielding', [[.02, 'Sheltered (city), 0.02'], [.05, 'Average (suburban), 0.05'], [.1, 'Exposed (rural), 0.10']], 'h', 0) + num('ground.Rg', 'Insulation on void floor R', '') + (n(g.zv) > .5 ? num('ground.Rwu', 'Void wall below ground R', '') : '');
  if (G === 'basefloor' || G === 'basewall') h += num('ground.z', 'Floor depth below ground m') + num('ground.otherR', G === 'basefloor' ? 'Basement wall R m²K/W' : 'Basement floor R m²K/W');
  if (G === 'overbase') h += num('ground.z', 'Basement depth below ground m') + num('ground.h', 'Floor above ground m') + num('ground.Rg', 'Basement floor R m²K/W') + num('ground.Rwu', 'Basement wall R m²K/W') + num('ground.Uw', 'Wall above ground U') + num('ground.ach', 'Air changes per hour') + num('ground.V', 'Basement volume m³', '', 'placeholder="from the sizes above"');
  return h + '</div>';
}
function renderForm() {
  const c = S.calc, T = E.TYPES[c.type], grp = {}; Object.entries(E.TYPES).filter(x => S.o.types.includes(x[0])).forEach(([k, t]) => (grp[t.group] = grp[t.group] || []).push([k, t.name]));
  const mine = [...store.builds.entries()].filter(b => b[1].type === c.type), sc = $('#form').scrollTop, tk = c.target || {}, roof = T.group === 'Roofs';
  const used = (S.o.used || []).map((u, k) => [k, u]).filter(u => u[1].c.type === c.type), types = S.o.types;
  let h = `<section class="s"><div class="f">${types.length > 1 ? `<label>Element<select id="i-type" data-type>${Object.entries(grp).map(([g, a]) => `<optgroup label="${g}">${a.map(o => opt(o[0], o[1], c.type)).join('')}</optgroup>`).join('')}</select></label>` : ''}<label>${T.win ? 'Start from' : 'Build-up'}<select id="i-build" data-build>${used.length ? `<optgroup label="Used in this survey">${used.map(u => opt('use:' + u[0], u[1].t, c.build)).join('')}</optgroup>` : ''}${mine.length ? `<optgroup label="My build-ups">${mine.map(b => opt('my:' + b[0], b[1].name, c.build)).join('')}</optgroup>` : ''}<optgroup label="${T.win ? 'Typical windows' : 'Standard build-ups'}">${D.BUILDUPS[c.type].map((b, k) => opt(k, b[0], c.build)).join('')}</optgroup></select></label>${T.axis === 'pitch' || c.type === 'roofceil' ? num('pitch', 'Roof pitch °') : ''}${c.type === 'roofrafterflat' ? num('ceilR', 'Flat ceiling lining R m²K/W') : ''}${txt('name', 'Name, for the survey and report', '', `placeholder="${esc(c.buildName || T.name)}"`)}</div>${String(c.build).startsWith('my:') ? '<button class="lite" data-a="delbuild">Delete this from my build-ups</button>' : ''}</section>`;
  if (T.win) h += winHtml(c, T);
  else h += `<section class="s"><h2>Layers</h2><p class="inout">Inside</p>${c.layers.map(layerHtml).join('')}<p class="inout">${T.ground ? 'Ground side' : c.semi.on ? 'Unheated space' : 'Outside'}</p><div class="row" style="margin-top:6px"><button data-a="add">Add layer</button><button data-a="flip">Reverse order</button><button data-a="savebuild">Save as my build-up</button></div></section>`;
  if (T.win) h += '<section class="s"><div class="row"><button data-a="savebuild">Save as my window</button></div></section>';
  if (T.ground) h += `<section class="s"><h2>Ground and floor size</h2>${groundHtml(c, T)}</section>`; else if (S.o.semi && !T.win) h += `<section class="s"><h2>Semi-exposed</h2>${semiHtml(c)}</section>`;
  const co = c.corr, corr = (c.type === 'roofflat' ? chk('corr.inv', 'Inverted roof: insulation above the membrane') + (co.inv ? `<div class="f">${num('corr.p', 'Rain, mm per day, Oct to May')}${sel('corr.fx', 'Joints and covering, f·x', [[.04, 'Butt joints, open covering, 0.04'], [.03, 'Rebated joints, open covering, 0.03'], [.02, 'Green roof or cast paving, 0.02'], [.001, 'Water-reducing layer tested as nil, 0.001']], '', 0)}</div><p class="soft">Rain is October to May rainfall from the nearest Met Éireann station, divided by 243 days. 2.5 is a starting figure only; the west is far wetter.</p>` : '') : '') + `<div class="f">${roof ? sel('corr.hatch', 'Loft hatch', [['', 'None'], [.015, 'Uninsulated, 0.015'], [.006, '25 mm insulation, 0.006'], [.003, '50 mm insulation, 0.003']], '', 0) + num('corr.lights', 'Ceiling area cleared of insulation for recessed lights %', '', 'placeholder="0"') : ''}${txt('corr.otherName', 'Other correction')}${num('corr.other', 'ΔU W/m²K')}</div>${chk('corr.skip3', 'Leave corrections out when they total under 3% (allowed by ISO 6946)', 0)}<p class="soft">Air-gap levels and fixings are set in each layer’s details.</p>`;
  if (!T.win) h += sect('corr', 'Corrections', 'Air gaps, fixings, inverted roof, hatches, lights', corr);
  const sf = c.surf; if (!T.win) h += sect('surf', 'Surface resistances', sf.mode === 'std' ? 'Standard values' : sf.mode === 'calc' ? 'Calculated' : 'Entered', `<div class="f">${sel('surf.mode', 'Source', [['std', 'ISO 6946 standard values'], ['calc', 'Calculate, ISO 6946 Annex C'], ['manual', 'Enter values']])}${sf.mode === 'manual' ? num('surf.rsi', 'Inside R<sub>si</sub>') + num('surf.rse', 'Outside R<sub>se</sub>') : ''}${sf.mode === 'calc' ? num('surf.ei', 'Inside emissivity', 'h', 'placeholder="0.9"') + num('surf.ee', 'Outside emissivity', 'h', 'placeholder="0.9"') + num('surf.ti', 'Inside °C', 't', 'placeholder="20"') + num('surf.te', 'Outside °C', 't', 'placeholder="10"') + num('surf.v', 'Wind m/s', 't', 'placeholder="4"') : ''}</div>`);
  h += sect('target', 'Target U-value', '', `<div class="f">${sel('target.set', 'Compare with', [...Object.entries(E.TARGETS).map(([k, t]) => [k, t.name]), ['custom', 'My own target'], ['none', 'No target']])}${tk.set === 'custom' ? num('target.val', 'Target W/m²K', '') : ''}</div>${tk.set === 'exist' && T.target === 'wall' ? chk('target.cavity', 'Cavity wall suitable for cavity fill', 0) : ''}${T.target === 'ground' && E.TARGETS[tk.set] ? chk('target.ufh', 'Underfloor heating', 0) : ''}`);
  $('#undo').disabled = !S.undo.length;
  $('#form').innerHTML = h; $('#form').scrollTop = sc;
}

/* ---------- live output ---------- */
const richHtml = s => esc(s).replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');
function drawFig() {
  const w = $('#out').clientWidth || $('#fig').clientWidth || innerWidth, targetText = t => { const v = t.avg.toFixed(2); return t.pass ? `Meets ${v} W/m²K: ${t.name}.` : t.within ? `Above the ${v} W/m²K area-weighted average but within the ${t.max.toFixed(2)} limit for a single element: ${t.name}.` : `Does not meet ${v} W/m²K: ${t.name}.`; }, phone = innerWidth < 1000, W0 = Math.max(phone ? innerWidth : w, 320), full = W0 > 620, H = phone ? Math.min(Math.max(innerHeight * .29, 180), 260) : Math.min(innerHeight * .56, 620);
  const r = result, sc = W.scene(S.calc, { w: W0, h: H, labels: full ? 'full' : 'num', fs: full ? 13.5 : 12 }), t = r.target;
  $('#fig').innerHTML = `<div class="sheet">${W.svg(sc, 'Isometric drawing of ' + r.type.name)}</div><div id="res"><div class="k">${r.show} <span>W/m²K</span></div><div class="t">${t ? `<span class="${t.pass ? 'pass' : 'fail'}">${esc(targetText(t).split(':')[0])}</span><span class="x">${esc(':' + targetText(t).split(':').slice(1).join(':'))}</span><br>` : ''}${r.win ? `${E.f(r.U)} before rounding, glass is ${E.f(r.win.g.Ag / r.win.g.Aw * 100, 0)}% of the window` : `${+r.thickness.toFixed(1)} mm thick, R = ${E.f(r.RT, 2)} m²K/W`}${r.semi ? r.semi.half ? '. Semi-exposed, half U' : `. Semi-exposed, R<sub>u</sub> ${E.f(r.semi.ru, 2)}` : ''}</div></div>`;
}
function live() {
  if (!S.calc) return; result = E.calculate(S.calc); drawFig();
  $('#calc').innerHTML = `<h2>Calculation</h2>${result.warn.length ? `<div class="warn" style="margin-top:14px">${result.warn.map(w => `<p>${esc(w)}</p>`).join('')}</div>` : ''}` + result.steps.map((s, i) => `<h3>${i + 1}. ${esc(s.title)}</h3>${s.note ? `<p class="soft">${richHtml(s.note)}</p>` : ''}${s.table ? `<div class="scroll"><table><thead><tr>${s.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map(r => `<tr>${r.map((d, j) => `<td${!j && /^ /.test(d) ? ' class="br"' : ''}>${esc(d.trim())}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}${s.rows.map(r => `<div class="eq"><b>${richHtml(r.sym)}</b><span>${richHtml(r.expr)}</span><span class="v">${esc(r.val)} <span>${esc(r.unit)}</span></span>${r.sub ? `<i>= ${richHtml(r.sub)}</i>` : ''}</div>`).join('')}`).join('');
  root.querySelectorAll('[data-calcr]').forEach(i => { const L = S.calc.layers[i.dataset.calcr], r = result.main.rows.find(x => x.L === L); i.placeholder = r ? E.f(r.frac > 0 ? r.Req : r.R) : L && L.off ? 'not counted' : 'beyond vent'; });
}
function full() { result = E.calculate(S.calc); renderForm(); live(); }

/* ---------- dialogs ---------- */
const dlg = $('#dlg'); let dlgDone = null;
function ask(title, body, yes, act) { dlg.innerHTML = `<h2>${esc(title)}</h2><div>${body}</div><p class="fail" id="dlg-err" role="alert"></p><div class="row"><button class="main" id="dlg-ok">${esc(yes)}</button><button id="dlg-no">Cancel</button></div>`; dlgDone = act; dlg.showModal(); }
dlg.addEventListener('click', async e => {
  if (e.target.id === 'dlg-no') { dlg.close(); return; }
  if (e.target.id === 'dlg-ok') { const b = e.target, t = b.textContent; b.disabled = true; b.textContent = 'Working…'; try { await dlgDone(); dlg.close(); } catch (x) { $('#dlg-err').textContent = x.message; b.disabled = false; b.textContent = t; } }
});
let ed = null;
function matDialog(m, layer) {
  ed = clone(m); const v = k => esc(ed[k] ?? '');
  ask(store.mats.has(ed.id) ? 'Edit material' : 'Save as my material', `<div class="f"><label>Name<input id="d-name" value="${v('name')}" placeholder="Maker and product"></label><label>Group<select id="d-cat">${D.CATS.map(c => opt(c, c, ed.cat || 'Insulation')).join('')}</select></label><label class="t">Thickness mm<input id="d-t" inputmode="decimal" value="${v('t')}"></label><label class="t">λ W/mK<input id="d-lambda" inputmode="decimal" value="${v('lambda')}"></label><label class="t">or R m²K/W<input id="d-R" inputmode="decimal" value="${v('R')}"></label><label>Source, such as a certificate number<input id="d-src" value="${v('src')}"></label></div>${store.mats.has(ed.id) ? '<button class="lite" data-dm>Delete from my materials</button>' : ''}<p class="soft" style="margin-top:10px">Your own materials are kept on this device.</p>`, 'Save material', async () => {
    const g = k => $('#d-' + k).value.trim().replace(',', k === 'name' || k === 'src' ? ',' : '.'), name = g('name'); if (!name) throw new Error('Give the material a name.');
    if (!(ed.kind === 'air' || ed.kind === 'loft') && !(n(g('lambda')) > 0) && !has(g('R'))) throw new Error('Enter λ or R.');
    const id = store.mats.has(ed.id) ? ed.id : 'm' + uid(), cat = $('#d-cat').value, isIns = cat === 'Insulation';
    const o = { ...ed, id, name, cat, t: g('t') === '' ? 0 : n(g('t')), lambda: g('lambda') === '' ? '' : n(g('lambda')), R: g('R') === '' ? '' : n(g('R')), src: g('src') || 'My material', ins: isIns, tex: ed.tex && ed.cat === cat ? ed.tex : { Insulation: 'board', Masonry: 'block', 'Concrete and screed': 'conc', Timber: 'wood', 'Roof coverings': 'slate', Membranes: 'memb', Metal: 'metal', 'Stone and ground': 'gravel', 'Floor finishes': 'ftile' }[cat] || 'plain' };
    if (isIns && o.gap === undefined) o.gap = 0; if (cat === 'Air spaces' && !o.kind) { o.kind = has(o.R) ? 'loft' : 'air'; o.vent = 'un'; }
    await put('mats', id, o);
    if (layer != null && S.calc) { mark(); const L = S.calc.layers[layer], keep = {}; for (const k of ['bridge', 'fix', 'gap', 'off', 'membrane', 'vent', 'e1', 'e2', 'Av', 'hasBridge', 't2', 'pRect', 'pMax', 'pMin']) if (L && L[k] !== undefined) keep[k] = L[k]; S.calc.layers[layer] = fromMat(o, keep); touch(); full(); }
    toast('Material saved');
  });
}
/* glass and frames kept for reuse. sync puts the saved item into the open window */
function winDialog(kind, m, sync) {
  ed = clone(m); const w = ed.win, g = kind === 'glass', q = (id, l, v) => `<label class="h">${l}<input id="d-${id}" inputmode="decimal" value="${esc(v ?? '')}"></label>`;
  ask(store.mats.has(ed.id) ? `Edit ${g ? 'glass' : 'frame'}` : `Save as my ${kind}`, `<div class="f"><label>Name<input id="d-name" value="${esc(ed.name || '')}" placeholder="Maker and product"></label>${!g ? q('Uf', 'Frame U<sub>f</sub> W/m²K', w.Uf) + q('side', 'Visible width mm', w.side) + `<label>Type<select id="d-cls">${Object.entries(X.PSI).map(o => opt(o[0], o[1].name, w.cls)).join('')}</select></label>` : w.mode === 'calc' ? `<p class="soft">Kept with its ${w.panes.length} panes and gas gaps. U<sub>g</sub> works out at ${X.glazing(w).U.toFixed(2)} W/m²K.</p>` : q('Ug', 'U<sub>g</sub> W/m²K', w.Ug) + `<label class="h">Panes<select id="d-count">${[1, 2, 3].map(k => opt(k, ['', 'Single', 'Double', 'Triple'][k], w.count)).join('')}</select></label><label class="chk"><input type="checkbox" id="d-lowe"${w.lowe !== false ? ' checked' : ''}><span>Low-e coating or gas fill</span></label>`}<label>Source, such as a certificate number<input id="d-src" value="${esc(ed.src || '')}"></label></div>${store.mats.has(ed.id) ? `<button class="lite" data-dm>Delete from my list</button>` : ''}<p class="soft" style="margin-top:10px">Kept on this device.</p>`, `Save ${kind}`, async () => {
    const v = k => { const e = $('#d-' + k); return e ? e.value.trim().replace(',', '.') : undefined; }, name = $('#d-name').value.trim(); if (!name) throw new Error(`Give the ${kind} a name.`);
    if (!g) { if (!(n(v('Uf')) > 0)) throw new Error('Enter the frame Uf.'); w.Uf = n(v('Uf')); w.side = n(v('side')) || w.side; w.cls = v('cls'); } else if (w.mode !== 'calc') { if (!(n(v('Ug')) > 0)) throw new Error('Enter the glass Ug.'); w.Ug = n(v('Ug')); if (n(v('count')) !== n(w.count)) Object.assign(w, X.unit(n(v('count')))); w.count = n(v('count')); w.lowe = $('#d-lowe').checked; }
    const id = store.mats.has(ed.id) ? ed.id : 'm' + uid(); delete w.matId; w.name = name; const o = { id, kind, cat: WK[kind], name, src: $('#d-src').value.trim() || 'My ' + kind, win: w };
    await put('mats', id, o); if (sync && S.calc) edit(() => putWin(kind, id)); toast(g ? 'Glass saved' : 'Frame saved');
  });
}
function putWin(kind, id) { const m = store.mats.get(id); if (m) S.calc.win[kind] = { ...clone(X.WDEF[kind]), ...clone(m.win), name: m.name, matId: id }; }
dlg.addEventListener('click', e => { if (e.target.dataset.dm === undefined) return; del('mats', ed.id); dlg.close(); renderForm(); toast('Removed from your list. This build-up keeps its own copy.'); });
let tt; function toast(s) { const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 3500); }

/* ---------- open, use and cancel ---------- */
const slim = c => { const o = clone(c); delete o.id; if (!isWin(o)) delete o.win; else { delete o.layers; } if (!(E.TYPES[o.type] || {}).ground) delete o.ground; if (!o.semi.on) o.semi = { on: false }; if (String(o.build).startsWith('use:') || String(o.build).startsWith('my:')) o.build = ''; return o; };
function load(c) { const b = blank(c.type); S.calc = { ...b, ...clone(c), layers: clone(c.layers || []), ground: { ...GDEF, ...(c.ground || {}) }, semi: { ...b.semi, ...(c.semi || {}) } }; if (isWin(S.calc)) S.calc.win = X.merge(X.WDEF, S.calc.win); }
window.uvOpen = o => {
  if (o.alone) o = { title: 'U-value calculator', types: Object.keys(E.TYPES), semi: true, calc: lastAlone(), ...o };
  S.o = { types: ['wall'], used: [], ...o }; S.undo = []; S.open = {}; S.sec = {}; S.dirty = false;
  if (o.calc) load(o.calc); else { S.calc = blank(o.type || S.o.types[0], o.k || 0); const i = o.init || {}; for (const k in i) S.calc[k] = i[k] && typeof i[k] === 'object' ? { ...S.calc[k], ...clone(i[k]) } : i[k]; }
  if (!S.o.semi) S.calc.semi.on = false;
  if (o.plan) { if (!o.calc) S.calc.ground.geo = 'plan'; if (S.calc.ground.geo === 'plan') Object.assign(S.calc.ground, { A: o.plan.A, P: o.plan.P }); }
  for (const b of root.querySelectorAll('header [data-in]')) b.hidden = (b.dataset.in === 'alone') !== !!o.alone;
  $('header [data-a=cancel]').textContent = o.alone ? 'Close' : 'Cancel';
  $('#ttl').textContent = o.title || 'U-value'; box.showModal(); $('#wrap').scrollTop = 0; full(); $('#form').scrollTop = $('#out').scrollTop = 0;
};
/* the values the app stores: U is what goes into DEAP, Uo is the same without the unheated space */
window.uvRecord = c => { const r = E.calculate(c), rec = { c: slim(c), U: +r.show, Uo: +r.show }; if (r.semi) rec.Uo = +E.calculate({ ...c, semi: { ...c.semi, on: false } }).show; return rec; };
function use() { const rec = window.uvRecord(S.calc); if (!isFinite(rec.U) || (!(rec.U > 0) && !(S.calc.ground && S.calc.ground.geo === 'plan'))) { toast('There is no U-value yet. Check the notes above the calculation.'); return; } local.set('target', (S.calc.target || {}).set || 'new'); box.close(); S.o.onUse(rec); }
/* on its own there is nothing to hand back, so the calculation is kept for next time instead */
function lastAlone() { const c = local.get('alone'); return c && E.TYPES[c.type] ? c : null; }
function keepAlone() { if (S.o.alone && S.calc) local.set('alone', slim(S.calc)); }
addEventListener('visibilitychange', () => { if (document.hidden && box.open) keepAlone(); });
function print() { const r = E.calculate(S.calc); if (!(r.U > 0)) { toast('There is no U-value yet. Check the notes above the calculation.'); return; } keepAlone(); S.o.onPrint(slim(S.calc)); }
function cancel() { if (S.o.alone) { keepAlone(); box.close(); return; } if (!S.dirty) { box.close(); return; } ask('Leave without using this U-value?', '<p>The changes to this build-up will be lost.</p>', 'Leave', () => { box.close(); }); }
const A = {
  use, cancel, print,
  fresh: () => edit(c => { const t = c.type; for (const k in c) delete c[k]; Object.assign(c, blank(t)); S.open = {}; }),
  undo: () => { const s = S.undo.pop(); if (s) { S.calc = JSON.parse(s); touch(); full(); } },
  more: d => { S.open[d.i] = !S.open[d.i]; renderForm(); },
  up: d => move(+d.i, -1), down: d => move(+d.i, 1), rm: d => edit(c => { c.layers.splice(d.i, 1); S.open = {}; }),
  add: () => edit(c => { c.layers.push(fromMat(mat('pir'))); S.open = {}; }), ins: d => edit(c => { c.layers.splice(+d.i + 1, 0, fromMat(mat('pir'))); S.open = {}; }), flip: () => edit(c => { c.layers.reverse(); S.open = {}; }),
  addfix: d => edit(c => { const L = c.layers[d.i]; (L.fix = L.fix || []).push(d.k === 'tie' ? { name: 'Stainless wall ties', n: 2.5, dia: 4, lambda: 17 } : { name: 'Mechanical fixings', n: 6, dia: 4.8, lambda: 50 }); }), rmfix: d => edit(c => c.layers[d.i].fix.splice(d.k, 1)),
  addel: () => edit(c => c.semi.els.push({ name: '', A: '', U: '' })), rmel: () => edit(c => c.semi.els.pop()),
  savemat: d => { const L = S.calc.layers[d.i], m = mat(L.matId) || {}; matDialog({ ...m, ...(store.mats.has(L.matId) ? {} : { id: '' }), name: L.name, cat: m.cat || 'Insulation', t: L.t, lambda: L.lambda, R: L.R, tex: L.tex, src: store.mats.has(L.matId) ? L.src : '', ...(L.kind !== 'solid' ? { kind: L.kind } : {}) }, d.i); },
  savewin: d => { const x = S.calc.win[d.kind], own = store.mats.get(x.matId); winDialog(d.kind, { id: own ? own.id : '', name: x.name, src: own ? own.src : '', win: x }, true); },
  stdsize: () => edit(c => { c.win.W = 1230; c.win.H = c.type === 'gdoor' ? 2180 : 1480; }),
  delbuild: () => { const id = S.calc.build.slice(3); ask('Delete this from your build-ups?', '<p>Anywhere it is already used keeps its own copy.</p>', 'Delete', () => { del('builds', id); S.calc.build = ''; renderForm(); }); },
  savebuild: () => ask(isWin(S.calc) ? 'Save as my window' : 'Save as my build-up', `<label>Name<input id="b-name" value="${esc(S.calc.name || S.calc.buildName || '')}"></label><p class="soft" style="margin-top:10px">It will appear in the starting list for this element type, in every survey on this device.</p>`, 'Save build-up', async () => { const name = $('#b-name').value.trim(); if (!name) throw new Error('Give it a name.'); const id = 'b' + uid(), c = S.calc; await put('builds', id, { name, type: c.type, layers: c.layers, ...(isWin(c) ? { win: c.win } : {}), semi: c.semi, corr: c.corr }); c.build = 'my:' + id; c.buildName = name; renderForm(); toast('Build-up saved'); }),
};
function edit(f) { mark(); f(S.calc); touch(); full(); }
function move(i, k) { edit(c => { const [x] = c.layers.splice(i, 1); c.layers.splice(i + k, 0, x); const o = S.open[i]; S.open[i] = S.open[i + k]; S.open[i + k] = o; }); }
root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset, b); });
root.addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.p && S.calc) S.before = JSON.stringify(S.calc); });
root.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.sec) S.sec[e.target.dataset.sec] = e.target.open; }, true);
function field(e, final) {
  const el = e.target, d = el.dataset; if (!d.p || !S.calc) return false;
  let v = el.type === 'checkbox' ? el.checked : el.value; if (d.n !== undefined) v = v.replace(',', '.').trim();
  if (d.p.endsWith('.gap')) v = v === '' ? '' : +v;
  if (!S.before && root.activeElement !== el) S.before = JSON.stringify(S.calc); // set from the number keypad, so there was no focus
  if (S.before) { S.undo.push(S.before); if (S.undo.length > 60) S.undo.shift(); S.before = null; const u = $('#undo'); if (u) u.disabled = false; }
  const hb = /^layers\.(\d+)\.hasBridge$/.exec(d.p);
  if (hb) { const L = S.calc.layers[hb[1]]; L.hasBridge = v; if (v) L.bridge = L.bridge || { name: 'timber studs', lambda: .13, mode: 'calc', w: 44, s: 400, extra: 0, dir: 'u', tex: 'wood' }; else delete L.bridge; }
  else setAt(S.calc, d.p, v);
  const st = /^layers\.(\d+)\.bridge\.steel$/.exec(d.p); if (st) Object.assign(S.calc.layers[st[1]].bridge, v ? { name: 'light steel studs', lambda: 50, mode: 'calc', w: 1.2, s: 600, flange: 40, tex: 'metal' } : { name: 'timber studs', lambda: .13, w: 44, s: 400, tex: 'wood' });
  touch(); return true;
}
let raf; const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(live); };
root.addEventListener('input', e => {
  if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') return; if (field(e)) soon();
});
root.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.type !== undefined) { edit(c => { const keep = isWin(c) && c.type !== 'gdoor' && t.value !== 'gdoor' && E.TYPES[t.value].win; if (c.name === c.buildName || c.name === E.TYPES[c.type].name) c.name = ''; c.type = t.value; if (E.TYPES[c.type].win || E.TYPES[c.type].ground) c.semi.on = false; if (!keep) useBuild(c, 0, true); S.open = {}; }); return; }
  if (d.panes !== undefined) { edit(c => { const k = +t.value, g = c.win.glass, u = X.unit(k); g.count = k; g.panes = u.panes.map((p, i) => g.panes[i] || p); g.gaps = k - 1 === g.gaps.length ? g.gaps : u.gaps; }); return; }
  if (d.mywin !== undefined) { edit(c => { if (t.value) putWin('glass', t.value); else delete c.win.glass.matId; }); return; }
  if (d.frame !== undefined) { if (t.value === 'x') return; edit(c => { if (t.value.startsWith('my:')) return putWin('frame', t.value.slice(3)); const f = X.FRAMES[t.value]; c.win.frame = { ...clone(X.WDEF.frame), name: f[0], Uf: f[1], side: f[2], cls: f[3] }; }); return; }
  if (d.build !== undefined) { edit(c => { useBuild(c, t.value); S.open = {}; }); return; }
  if (d.ground !== undefined) { edit(c => { c.ground.lam = +t.value; }); return; }
  if (d.mat !== undefined) { const i = +d.mat; if (t.value === '+') { t.value = S.calc.layers[i].matId; matDialog({ cat: 'Insulation' }, i); return; } edit(c => { const o = c.layers[i], m = mat(t.value), same = m.cat === (mat(o.matId) || {}).cat, keep = {}; if (same && n(o.t) > 0) keep.t = o.t; if (!m.kind || m.kind === 'air') { if (o.bridge) { keep.bridge = o.bridge; } } if (!m.kind && m.ins && o.fix) keep.fix = o.fix; if (same && o.gap !== undefined && m.ins) keep.gap = o.gap; c.layers[i] = fromMat(m, keep); }); return; }
  if (t.tagName === 'SELECT' || t.type === 'checkbox') { S.before = S.before || JSON.stringify(S.calc); if (field(e)) { if (d.r !== undefined) full(); else live(); } }
});
addEventListener('resize', () => { if (box.open && S.calc) { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => drawFig()); } });
/* the app has its own keyboard shortcuts on the page: keep typing in here away from them */
for (const t of ['keydown', 'keyup', 'paste']) root.addEventListener(t, e => e.stopPropagation());
box.addEventListener('cancel', e => { if (e.target !== box) return; e.preventDefault(); cancel(); });
})();
