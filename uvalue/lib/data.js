/* Materials and starting build-ups. Layers run from inside to outside.
   Material fields: id, name, cat, t (usual thickness mm), lambda or R, tex (drawing texture), src */
(function (root) {
const A1 = 'TGD L Table A1', B4 = 'BR 443', TY = 'Typical value, check the product data sheet', IS = 'EN ISO 10456, typical';
const CATS = ['Insulation', 'Masonry', 'Concrete and screed', 'Boards and linings', 'Plaster and render', 'Timber', 'Roof coverings', 'Floor finishes', 'Membranes', 'Metal', 'Stone and ground', 'Air spaces'];
const m = (id, name, cat, t, lambda, tex, src, x) => ({ id, name, cat, t, lambda, tex, src, ...x });
const ins = (id, name, t, l, tex = 'board', src = TY) => m(id, name, 'Insulation', t, l, tex, src, { ins: true, gap: 0 });
const MATERIALS = [
  ins('pir', 'PIR board, foil faced', 100, .022), ins('pirg', 'PIR board, glass-tissue faced (flat roof)', 120, .025), ins('phen', 'Phenolic board', 100, .020), ins('phencav', 'Phenolic full-fill cavity board', 100, .019),
  ins('pircav', 'PIR full-fill cavity board', 110, .021), ins('eps', 'EPS, white (EPS 70)', 100, .038), ins('eps100', 'EPS, white (EPS 100, floors)', 100, .036), ins('epsg', 'EPS, graphite (grey)', 100, .031),
  ins('bead', 'Bonded EPS bead, pumped cavity', 100, .033, 'bead'), ins('xps', 'XPS, extruded polystyrene', 100, .034), ins('mw44', 'Mineral wool quilt, 0.044', 100, .044, 'wool'), ins('mw40', 'Mineral wool quilt, 0.040', 100, .040, 'wool'),
  ins('mw35', 'Mineral wool batt, 0.035', 140, .035, 'wool'), ins('mw32', 'Mineral wool batt, 0.032', 140, .032, 'wool'), ins('rw37', 'Stone wool slab, 0.037', 100, .037, 'wool'), ins('rwext', 'Stone wool external wall slab', 150, .036, 'wool'),
  ins('cell', 'Cellulose, blown', 200, .039, 'bead'), ins('wfb', 'Wood fibre board, rigid', 60, .044, 'wool'), ins('wff', 'Wood fibre batt, flexible', 140, .038, 'wool'), ins('hemp', 'Hemp batt', 140, .040, 'wool'), ins('hempc', 'Hemp-lime', 300, .070, 'conc'),
  ins('sheep', 'Sheep\u2019s wool', 100, .038, 'wool'), ins('cork', 'Cork board', 50, .040), ins('sprayo', 'Spray foam, open cell', 150, .038, 'bead'), ins('sprayc', 'Spray foam, closed cell', 100, .026, 'bead'), ins('aero', 'Aerogel blanket', 20, .015), ins('calsil', 'Calcium silicate board', 50, .060),
  ins('fglass', 'Cellular glass', 100, .041), ins('vip', 'Vacuum insulated panel', 30, .008), m('wws', 'Wood wool slab', 'Insulation', 50, .10, 'wool', A1, { ins: true, gap: 0 }),
  m('brick', 'Clay brick, outer leaf', 'Masonry', 102.5, .77, 'brick', A1), m('bricki', 'Clay brick, inner leaf', 'Masonry', 102.5, .56, 'brick', A1), m('blockh', 'Concrete block, heavyweight', 'Masonry', 100, 1.33, 'block', A1), m('blockm', 'Concrete block, medium weight', 'Masonry', 100, .57, 'block', A1),
  m('aac7', 'Aerated concrete block, 700 kg/m³', 'Masonry', 100, .20, 'block', A1), m('aac5', 'Aerated concrete block, 500 kg/m³', 'Masonry', 100, .15, 'block', A1), m('hollow', 'Hollow concrete block', 'Masonry', 215, .835, 'block', A1), m('blockf', 'Concrete block on flat, 215 mm', 'Masonry', 215, 1.33, 'block', A1),
  m('lime', 'Limestone wall', 'Masonry', 500, 1.40, 'stone', B4), m('sand', 'Sandstone or granite wall', 'Masonry', 500, 2.30, 'stone', B4), m('artst', 'Artificial stone', 'Masonry', 100, 1.30, 'stone', B4), m('mortp', 'Mortar, protected', 'Masonry', 100, .88, 'conc', A1), m('morte', 'Mortar, exposed', 'Masonry', 100, .94, 'conc', A1),
  m('conch', 'Cast concrete, high density', 'Concrete and screed', 150, 2.0, 'conc', A1), m('concm', 'Cast concrete, medium density', 'Concrete and screed', 150, 1.15, 'conc', A1), m('rc1', 'Reinforced concrete, 1% steel', 'Concrete and screed', 200, 2.3, 'conc', A1), m('rc2', 'Reinforced concrete, 2% steel', 'Concrete and screed', 200, 2.5, 'conc', A1),
  m('aacsl', 'Aerated concrete slab', 'Concrete and screed', 150, .16, 'conc', A1), m('screed', 'Concrete screed, 1,200 kg/m³', 'Concrete and screed', 65, .41, 'conc', A1), m('screedd', 'Sand and cement screed, dense', 'Concrete and screed', 65, 1.15, 'conc', B4), m('lwscr', 'Screed to falls, dense', 'Concrete and screed', 50, 1.15, 'conc', B4), m('infill', 'Concrete infill block (beam and block)', 'Concrete and screed', 100, .57, 'conc', A1), m('hcs', 'Hollowcore slab (enter the maker\u2019s R)', 'Concrete and screed', 200, 1.2, 'conc', TY),
  m('pb', 'Plasterboard', 'Boards and linings', 12.5, .25, 'plain', A1), m('pb21', 'Plasterboard, standard density', 'Boards and linings', 12.5, .21, 'plain', B4), m('osb', 'OSB', 'Boards and linings', 11, .13, 'osb', B4), m('ply', 'Plywood', 'Boards and linings', 18, .13, 'osb', A1), m('chip', 'Chipboard or particleboard', 'Boards and linings', 22, .14, 'osb', B4),
  m('cpb', 'Cement particle board', 'Boards and linings', 12, .23, 'plain', IS), m('fcb', 'Fibre cement board', 'Boards and linings', 10, .45, 'plain', A1), m('mgo', 'Magnesium oxide board', 'Boards and linings', 12, .20, 'plain', TY), m('gfb', 'Gypsum fibre board', 'Boards and linings', 12.5, .32, 'plain', TY),
  m('skim', 'Gypsum skim', 'Plaster and render', 3, .43, 'plain', A1), m('plgyp', 'Gypsum plaster', 'Plaster and render', 13, .43, 'plain', A1), m('pllw', 'Lightweight gypsum plaster', 'Plaster and render', 13, .18, 'plain', A1), m('scp', 'Sand and cement plaster', 'Plaster and render', 15, 1.0, 'plain', A1), m('rend', 'Sand and cement render', 'Plaster and render', 19, 1.0, 'render', A1), m('limepl', 'Lime plaster or render', 'Plaster and render', 20, .80, 'render', IS), m('thinr', 'Thin-coat render on mesh', 'Plaster and render', 8, .70, 'render', TY),
  m('soft', 'Softwood', 'Timber', 20, .13, 'wood', A1), m('hard', 'Hardwood', 'Timber', 20, .18, 'wood', A1), m('clt', 'Cross-laminated timber', 'Timber', 100, .13, 'wood', A1), m('clad', 'Timber cladding', 'Timber', 20, .13, 'clad', A1),
  m('slate', 'Natural slate', 'Roof coverings', 6, 2.2, 'slate', A1), m('fcs', 'Fibre cement slate', 'Roof coverings', 6, .45, 'slate', A1), m('ctile', 'Concrete tile', 'Roof coverings', 15, 1.5, 'tile', A1), m('cltile', 'Clay tile', 'Roof coverings', 12, 1.0, 'tile', A1), m('asph', 'Asphalt', 'Roof coverings', 20, .70, 'memb', A1), m('felt', 'Bitumen felt layers', 'Roof coverings', 6, .23, 'memb', A1), m('sply', 'Single-ply membrane', 'Roof coverings', 1.5, .20, 'memb', IS), m('zinc', 'Standing-seam metal roof', 'Roof coverings', 1, 110, 'metal', IS), m('ballast', 'Gravel ballast', 'Roof coverings', 50, 2.0, 'gravel', IS), m('sedum', 'Green roof substrate (no resistance claimed)', 'Roof coverings', 80, null, 'gravel', 'BR 443: left out', { R: 0 }),
  m('ceram', 'Ceramic or porcelain tiles', 'Floor finishes', 10, 1.3, 'ftile', A1), m('vinyl', 'Vinyl or plastic tiles', 'Floor finishes', 3, .20, 'ftile', A1), m('wfloor', 'Engineered timber floor', 'Floor finishes', 15, .18, 'wood', A1), m('carpet', 'Carpet', 'Floor finishes', 10, .06, 'plain', IS),
  m('vcl', 'Vapour control layer', 'Membranes', .3, null, 'memb', 'No resistance claimed', { R: 0 }), m('breather', 'Breather membrane', 'Membranes', .5, null, 'memb', 'No resistance claimed', { R: 0 }), m('dpm', 'Damp-proof or radon membrane', 'Membranes', .5, null, 'memb', 'No resistance claimed', { R: 0 }), m('foil3', 'Multi-foil with its airspaces (BR 443 default)', 'Membranes', 30, null, 'metal', 'BR 443 clause 3.10', { R: 1.7 }),
  m('steel', 'Mild steel', 'Metal', 1, 50, 'metal', A1), m('stain', 'Stainless steel', 'Metal', 1, 17, 'metal', A1), m('alu', 'Aluminium', 'Metal', 1, 160, 'metal', B4),
  m('hard1', 'Hardcore', 'Stone and ground', 150, 2.0, 'gravel', 'Same as ground (ISO 13370)', { off: true }), m('sandb', 'Sand blinding', 'Stone and ground', 50, 2.0, 'gravel', IS, { off: true }), m('foamgl', 'Foamed glass gravel', 'Stone and ground', 200, .08, 'gravel', TY),
  m('cav', 'Cavity, unventilated', 'Air spaces', 50, null, 'air', 'ISO 6946 Annex D', { kind: 'air', vent: 'un', e1: .9, e2: .9 }), m('cavlow', 'Cavity, low-emissivity face', 'Air spaces', 40, null, 'air', 'ISO 6946 Annex D', { kind: 'air', vent: 'un', e1: .2, e2: .9 }), m('cavsl', 'Cavity, slightly ventilated', 'Air spaces', 50, null, 'air', 'ISO 6946 clause 6.9.3', { kind: 'air', vent: 'slight', Av: 1000, e1: .9, e2: .9 }), m('cavw', 'Cavity, well ventilated', 'Air spaces', 50, null, 'air', 'ISO 6946 clause 6.9.4', { kind: 'air', vent: 'well', e1: .9, e2: .9 }),
  m('serv', 'Service cavity', 'Air spaces', 35, null, 'air', 'ISO 6946 Annex D', { kind: 'air', vent: 'un', e1: .9, e2: .9 }), m('dabs', 'Airspace on plaster dabs', 'Air spaces', 15, null, 'air', 'BR 443', { kind: 'air', vent: 'un', e1: .9, e2: .9, bridge: { name: 'plaster dabs', lambda: .43, mode: 'pct', pct: 20, dir: 'v', tex: 'plain' } }),
  m('loft1', 'Loft space: tiled roof, no felt or boards', 'Air spaces', 0, null, 'loft', 'ISO 6946 roof space table', { kind: 'loft', R: .06 }), m('loft2', 'Loft space: sheeted, or tiles with felt or boards', 'Air spaces', 0, null, 'loft', 'ISO 6946 roof space table', { kind: 'loft', R: .20 }), m('loft3', 'Loft space: as above with low-emissivity underside', 'Air spaces', 0, null, 'loft', 'ISO 6946 roof space table', { kind: 'loft', R: .30 }), m('loft4', 'Loft space: lined with boards and felt', 'Air spaces', 0, null, 'loft', 'ISO 6946 roof space table', { kind: 'loft', R: .30 }),
  m('taper', 'Tapered insulation, PIR to falls', 'Insulation', 80, .025, 'board', TY, { kind: 'taper', ins: true, gap: 0, t2: 180, pRect: 100, pMax: 0, pMin: 0 }),
];
const stud = (w = 38, s = 600, lambda = .12, extra = 0) => ({ name: 'timber studs', lambda, mode: 'calc', w, s, extra, dir: 'u', tex: 'wood' });
const studT = { name: 'timber studs', lambda: .12, mode: 'pct', pct: 15, w: 38, s: 400, dir: 'u', tex: 'wood' };
const joist = (w = 44, s = 400, x = {}) => ({ name: 'timber joists', lambda: .13, mode: 'calc', w, s, extra: 0, dir: 'u', tex: 'wood', ...x });
const joist9 = { name: 'timber joists', lambda: .13, mode: 'pct', pct: 9, w: 44, s: 400, dir: 'u', tex: 'wood' };
const rafter = { name: 'timber rafters', lambda: .13, mode: 'pct', pct: 8, w: 44, s: 400, dir: 'u', tex: 'wood' };
const batten = (w = 47, s = 600, dir = 'v') => ({ name: 'battens', lambda: .13, mode: 'calc', w, s, extra: 0, dir, tex: 'wood' });
const steel = { name: 'light steel studs', lambda: 50, mode: 'calc', w: 1.2, s: 600, extra: 0, dir: 'u', tex: 'metal', steel: true, flange: 40 };
const tie = (o = {}) => ({ name: 'Stainless wall ties', n: 2.5, dia: 4, lambda: 17, ...o });
const mfix = (n, o = {}) => ({ name: 'Mechanical fixings', n, dia: 4.8, lambda: 50, ...o });
const L = (id, t, x) => [id, t, x];
const BUILDUPS = {
  wall: [
    ['Block cavity wall, partial fill', [L('pllw', 13), L('blockh', 100), L('phen', 100, { fix: [tie()] }), L('cav', 40), L('blockh', 100), L('rend', 19)]],
    ['Block cavity wall, full-fill bead', [L('pllw', 13), L('blockh', 100), L('bead', 150, { fix: [tie()] }), L('blockh', 100), L('rend', 19)]],
    ['Brick and block cavity wall, full-fill board', [L('pllw', 13), L('blockm', 100), L('phencav', 110, { fix: [tie()] }), L('cav', 10), L('brick', 102.5)]],
    ['Cavity wall with insulated dry lining', [L('pb', 12.5), L('phen', 50, { fix: [mfix(6)] }), L('blockh', 100), L('eps', 60, { fix: [tie()] }), L('cav', 40), L('blockh', 100), L('rend', 19)]],
    ['Timber frame, brick outer leaf', [L('pb', 12.5), L('serv', 35, { bridge: batten(38, 600) }), L('pir', 50), L('vcl'), L('mw35', 140, { bridge: studT, gap: 1 }), L('osb', 11), L('breather'), L('cav', 50), L('brick', 102.5)]],
    ['Timber frame, ventilated timber cladding', [L('pb', 12.5), L('serv', 35, { bridge: batten(38, 600) }), L('vcl'), L('mw32', 140, { bridge: studT, gap: 1 }), L('osb', 11), L('wfb', 60), L('breather'), L('cavw', 38), L('clad', 20)]],
    ['Solid block on flat, external insulation', [L('pllw', 13), L('blockf', 215), L('epsg', 180, { fix: [{ name: 'Insulation fixings', n: 6, dia: 4, lambda: 17 }] }), L('thinr', 8)]],
    ['Hollow block, external insulation', [L('pllw', 13), L('hollow', 215), L('epsg', 150, { fix: [{ name: 'Insulation fixings', n: 6, dia: 4, lambda: 17 }] }), L('thinr', 8)]],
    ['Hollow block, internal insulation', [L('pb', 12.5), L('phen', 80, { fix: [mfix(6)] }), L('hollow', 215), L('rend', 19)]],
    ['Stone wall, internal wood fibre', [L('limepl', 10), L('wfb', 60), L('limepl', 15), L('lime', 500), L('limepl', 20)]],
    ['Light steel frame, insulated sheathing', [L('pb', 12.5), L('vcl'), L('mw35', 100, { bridge: steel }), L('cpb', 12), L('pir', 100, { fix: [{ name: 'Brick tie channels fixings', n: 5, dia: 5.5, lambda: 17 }] }), L('cavlow', 50), L('brick', 102.5)]],
    ['Knee wall of a room in roof', [L('pb', 12.5), L('vcl'), L('pir', 60), L('pir', 90, { bridge: { ...stud(44, 400), pct: 11 }, gap: 1 })], { semi: { on: true, mode: 'table', key: 'r1' } }],
    ['Uninsulated 215 mm block wall', [L('pllw', 13), L('blockf', 215), L('rend', 19)]],
  ],
  basewall: [['Concrete basement wall, external XPS', [L('pllw', 13), L('rc1', 250), L('dpm'), L('xps', 120)]], ['Block basement wall, internal lining', [L('pb', 12.5), L('phen', 80), L('dpm'), L('blockf', 215)]]],
  roofceil: [
    ['Mineral wool between and over joists', [L('pb', 12.5), L('vcl'), L('mw40', 100, { bridge: joist9 }), L('mw40', 200), L('loft2')]],
    ['Blown cellulose between and over joists', [L('pb', 12.5), L('vcl'), L('cell', 100, { bridge: joist9 }), L('cell', 200), L('loft2')]],
    ['PIR below joists, mineral wool between', [L('pb', 12.5), L('pir', 50), L('mw40', 150, { bridge: joist9, gap: 0 }), L('loft2')]],
    ['Ceiling of the room below a room in roof', [L('pb', 12.5), L('mw35', 200, { bridge: joist9, gap: 1 }), L('mw35', 100)], { semi: { on: true, mode: 'table', key: 'r2' } }],
  ],
  roofrafter: [
    ['PIR between and below rafters', [L('pb', 12.5), L('vcl'), L('pir', 60), L('pir', 120, { bridge: rafter, gap: 0 }), L('cavw', 50, { bridge: rafter }), L('breather'), L('slate', 6)]],
    ['Warm roof, wood fibre over rafters', [L('pb', 12.5), L('serv', 35, { bridge: batten(47, 400) }), L('vcl'), L('wff', 200, { bridge: rafter, gap: 0 }), L('wfb', 80), L('breather'), L('cavw', 50), L('slate', 6)]],
    ['PIR sarking over rafters', [L('pb', 12.5), L('serv', 150, { bridge: rafter }), L('vcl'), L('pir', 150, { fix: [mfix(6)] }), L('breather'), L('cavw', 50), L('ctile', 15)]],
  ],
  roofflat: [
    ['Warm deck, timber joists, single ply', [L('pb', 12.5), L('serv', 200, { bridge: joist() }), L('ply', 18), L('vcl'), L('pirg', 150, { fix: [mfix(6)] }), L('sply', 1.5)]],
    ['Warm deck, concrete, bitumen felt', [L('pllw', 13), L('rc1', 200), L('lwscr', 50), L('vcl'), L('pirg', 150), L('felt', 8)]],
    ['Inverted roof, XPS and ballast', [L('pllw', 13), L('rc1', 200), L('lwscr', 50), L('asph', 20, { membrane: true }), L('xps', 200), L('breather'), L('ballast', 50, { off: true })], { corr: { inv: true, p: 2.5, fx: .03 } }],
    ['Warm deck, tapered insulation', [L('pllw', 13), L('rc1', 200), L('vcl'), L('taper', 80), L('felt', 8)]],
    ['Cold deck, ventilated above insulation', [L('pb', 12.5), L('vcl'), L('pir', 60), L('pir', 125, { bridge: joist(), gap: 0 }), L('cavw', 50, { bridge: joist() }), L('ply', 18), L('felt', 8)]],
  ],
  slab: [
    ['Insulation under screed', [L('screedd', 65), L('pir', 120), L('dpm'), L('conch', 150), L('hard1', 200)]],
    ['Insulation under slab', [L('conch', 150), L('dpm'), L('eps100', 200), L('hard1', 200)]],
    ['Passive raft on EPS', [L('ceram', 10), L('conch', 100), L('eps100', 300), L('dpm'), L('hard1', 200)]],
    ['Uninsulated slab', [L('conch', 150), L('hard1', 200)]],
  ],
  susp: [
    ['Suspended timber floor, insulated between joists', [L('soft', 20), L('mw35', 175, { bridge: joist(), gap: 0 }), L('breather')]],
    ['Beam and block floor', [L('screedd', 65), L('pir', 120), L('dpm'), L('infill', 100, { bridge: { name: 'concrete beams', lambda: 2.3, mode: 'pct', pct: 15, w: 100, s: 540, dir: 'u', tex: 'conc' } })]],
    ['Hollowcore slab', [L('screedd', 75), L('pir', 120), L('dpm'), L('hcs', 200)]],
  ],
  exposed: [
    ['Timber floor over outside air', [L('chip', 22), L('mw35', 225, { bridge: joist(), gap: 0 }), L('pir', 50), L('fcb', 10)]],
    ['Timber floor over a garage', [L('chip', 22), L('mw35', 225, { bridge: joist(), gap: 0 }), L('pir', 40), L('pb', 15)], { semi: { on: true, mode: 'table', key: 'g2' } }],
    ['Concrete floor, insulated soffit', [L('screedd', 65), L('rc1', 200), L('rw37', 200, { fix: [mfix(5)] })]],
  ],
  basefloor: [['Basement slab, insulation under screed', [L('screedd', 65), L('pir', 100), L('dpm'), L('rc1', 250), L('hard1', 150)]]],
  overbase: [['Concrete floor, insulated soffit', [L('screedd', 65), L('rc1', 200), L('rw37', 150, { fix: [mfix(5)] })]], ['Timber floor, insulated between joists', [L('soft', 20), L('mw35', 200, { bridge: joist(), gap: 0 }), L('pb', 12.5)]]],
};
BUILDUPS.roofrafterflat = BUILDUPS.roofrafter;
const GROUND = [['Clay or silt', 1.5], ['Sand or gravel (default)', 2.0], ['Homogeneous rock', 3.5]];
root.UData = { CATS, MATERIALS, BUILDUPS, GROUND };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.UData;
