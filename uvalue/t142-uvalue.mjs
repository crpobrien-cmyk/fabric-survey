// U-value calculator inside the app. Run: node t142-uvalue.mjs /path/to/index.html [screenshot folder]
import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright-core');
const app = process.argv[2], shots = process.argv[3];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
let bad = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
const ok = (n, c, x = '') => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n + (x !== '' ? '  [' + x + ']' : '')); };
await p.goto('file://' + app); await p.waitForFunction(() => window.polygonClipping && window.uvOpen && (typeof BLW === 'undefined' || !BLW));
await p.waitForTimeout(500);
await p.evaluate(() => {
  document.getElementById('welcome')?.classList.remove('on');
  const rm = (name, x, y, w, h, o = {}) => ({ name, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], h: 2.4, ops: [], fl: 0, ex: [], ...o });
  newA({ ...blank(), rooms: [rm('Living', 0, 0, 5, 4), rm('Kitchen', 5, 0, 4, 4)] }); S.year = '1985'; show('edit'); F = 0; sel = null; fit(); all();
});
const U = f => p.evaluate(f), row = k => ({ click: async () => { if (!await p.evaluate(() => document.getElementById('uvP').open)) await p.click(`#floors [data-uvp=${k === 'w' ? 'w' : 'f'}]`); await p.locator(`#uvP [data-uv=${k}]`).first().click(); } });
const shut = () => p.click('#uvPX');
const uh = p.locator('#uvH'), inn = s => uh.locator(s);
const base = await U(() => ({ fe: deapEntries().find(s => s.t === '2.1 Floors').items.find(i => /^Floor entries/.test(i.t || '')).rows, hli: hliCalc().hli, hl: hlCalc() && 1 }));
ok('no build-up: floor entry keeps the DEAP default', base.fe.length === 1 && base.fe[0][8] === '', base.fe[0].join(' | '));

// the two buttons
ok('buttons beside Property details and Heating', (await p.locator('#floors button').allTextContents()).join('|').includes('Property details|Heating|Wall U-values|Floor U-values'));
ok('nothing left in the floor panel', await p.locator('#edSide [data-uv]').count() === 0);
await p.click('#floors [data-uvp=w]'); ok('walls only', await p.locator('#uvP [data-uv=w]').count() === 1 && await p.locator('#uvP [data-uv=g]').count() === 0); await shut();
await p.click('#floors [data-uvp=f]'); ok('floors only', await p.locator('#uvP [data-uv=g]').count() === 1 && await p.locator('#uvP [data-uv=w]').count() === 0); await shut();

// ground floor
await row('g').click(); ok('calculator opens', await p.evaluate(() => document.getElementById('uvD').open));
ok('ground floor types only', (await inn('#i-type option').allTextContents()).join('|') === 'Ground floor, slab on ground|Ground floor, suspended');
const geo = await inn('#i-ground-geo').inputValue(); ok('uses the plan', geo === 'plan', await inn('section.s:has(#i-ground-geo) p.soft').first().textContent());
if (shots) await p.screenshot({ path: shots + '/1-ground.png' });
const u0 = await inn('#res .k').textContent();
// number keypad on a layer thickness
await inn('#i-layers-1-t').click(); ok('app keypad opens', await p.evaluate(() => document.getElementById('kpD').open));
for (const k of '150') await p.click(`#kpD [data-kp="${k}"]`); await p.click('#kpD [data-kp=OK]');
ok('keypad value goes in', await inn('#i-layers-1-t').inputValue() === '150'); await p.waitForTimeout(80);
const u1 = await inn('#res .k').textContent(); ok('U-value changes', parseFloat(u1) < parseFloat(u0), u0 + ' to ' + u1);
await inn('#undo').click(); ok('undo', await inn('#i-layers-1-t').inputValue() === '120');
await inn('#i-layers-1-t').click(); await p.click('#kpD [data-kp="1"]'); await p.click('#kpD [data-kp=N]'); await p.waitForTimeout(120);
ok('keypad Next moves on', (await p.textContent('#kpT')).startsWith('λ'), await p.textContent('#kpT')); await p.keyboard.press('Escape');
await inn('#undo').click();
// typing with the keyboard must not reach the plan
await U(() => { sel = { r: 0, w: 0 } }); await inn('#i-name').click(); await p.keyboard.type('Kitchen floor x'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace');
ok('Backspace does not delete from the plan', await U(() => S.rooms.length) === 2 && await inn('#i-name').inputValue() === 'Kitchen floor'); await U(() => { sel = null });
await inn('[data-a=use]').click();
const g = await U(() => { const q = gfParts()[0], u = gfUse(q); return { a: q.a, e: q.e, U: u.U, raw: u.r.U, fe: deapEntries().find(s => s.t === '2.1 Floors').items.find(i => /^Floor entries/.test(i.t || '')).rows, hli: hliCalc(), hl: hlCalc(), txt: document.querySelector('#uvPB').textContent } });
ok('floor pop-up shows it', /Kitchen floor/.test(g.txt) && g.txt.includes(g.U.toFixed(2)));
ok('DEAP floor entry has the U-value', g.fe[0][8] === g.U.toFixed(2), g.fe[0].join(' | '));
ok('HLI changes', g.hli.hli < base.hli && g.hli.fBuN === 1, base.hli.toFixed(3) + ' to ' + g.hli.hli.toFixed(3));
ok('room heat loss uses it', JSON.stringify(g.hl).includes('Calculated build-up (ISO 13370)'));
// ISO 13370 check by hand
const hand = await U(() => { const q = gfParts()[0], R = .065 / 1.15 + .12 / .022 + .15 / 2, dt = .3 * 0 + (+(S.floors[0].wte ?? WTE)) / 1000 + 2 * (.17 + R + .04), B = q.a / (.5 * q.e); return dt >= B ? 2 / (.457 * B + dt) : 4 / (Math.PI * B + dt) * Math.log(Math.PI * B / dt + 1) });
ok('matches ISO 13370 by hand', Math.abs(hand - g.U) < .006, hand.toFixed(4) + ' v ' + g.U);
await U(() => { S.rooms[1].pts = [[5, 0], [15, 0], [15, 4], [5, 4]]; refresh() });
ok('follows the plan', Math.abs(await U(() => gfUse(gfParts()[0]).r.U) - g.raw) > .001, g.raw.toFixed(4) + ' to ' + await U(() => gfUse(gfParts()[0]).r.U.toFixed(4)));

// walls for the floor
await U(() => all()); await shut(); await row('w').click(); await inn('#i-build').selectOption({ label: 'Hollow block, internal insulation' }); await inn('[data-a=use]').click(); if (shots) await p.screenshot({ path: shots + '/8-wall-list.png' }); await shut();
ok('floor panel says a build-up is in charge', /wall build-up is set for this floor/.test(await p.textContent('#edSide')));
let w = await U(() => ({ a: wallU(S.rooms[0], 0), t: tables().Walls[1], wt: deapData().WT, bu: S.floors[0].bu.w.m.U, chk: deapCheck().map(x => x.t).join(' / ') }));
ok('every wall takes the floor build-up', w.a.U === w.bu && w.a.src === 'bu' && w.wt.length === 1, w.wt[0].con + ' | ' + w.wt[0].ins + ' | ' + w.wt[0].u);
ok('no "construction not set" check', !/wall construction not set/.test(w.chk));
// one wall
await U(() => { sel = { r: 0, w: 0 }; all() }); await p.locator('#sel [data-uv=wall]').click(); await inn('#i-build').selectOption({ label: 'Block cavity wall, full-fill bead' }); await inn('[data-a=use]').click();
w = await U(() => ({ a: wallU(S.rooms[0], 0), b: wallU(S.rooms[0], 1), c: wallU(S.rooms[1], 0), d: S.rooms[0].wd[0].wu, bf: deapData().WL.map(x => x.bf), s: semiU(S.rooms[0], 0, null, true) }));
ok('one wall has its own', w.a.U !== w.c.U && String(w.a.U) === w.d, w.a.U + ' / ' + w.c.U); ok('filled cavity is known', w.bf[0] === true && w.bf[1] === false);
ok('semi-exposed still adds the unheated space', w.s.U < w.a.U && !w.s.final, w.a.U + ' to ' + w.s.U);
if (shots) await p.screenshot({ path: shots + '/2-wall.png' });
await p.locator('#sel [data-f=wu]').fill('0.5'); ok('typing over it switches it off', await U(() => wallU(S.rooms[0], 0).src) === 'entered');
await U(() => { delete S.rooms[0].wd[0].wu; delete S.rooms[0].wd[0].bu; all() }); ok('back to the floor build-up', await U(() => wallU(S.rooms[0], 0).bu != null));
// wall pop-up
await U(() => openWD(0, 1)); await p.locator('#wdD [data-uv=wd]').click(); ok('wall pop-up starts from the floor build-up', (await inn('#i-name').getAttribute('placeholder')) === 'Hollow block, internal insulation');
ok('build-ups already used are offered', (await inn('#i-build optgroup').first().getAttribute('label')) === 'Used in this survey');
await inn('#i-layers-1-t').fill('100'); await inn('[data-a=use]').click(); ok('wall pop-up shows it', /calculated build-up/.test(await p.textContent('#wdUc'))); await p.click('#wdS');
ok('wall pop-up saves it', await U(() => S.rooms[0].wd[1].bu && wallU(S.rooms[0], 1).U < wallU(S.rooms[1], 0).U));
// window and doors
await U(() => { S.rooms[0].ops.push({ type: 'window', wall: 0, pos: 2, w: 1.5, h: 1.2 }, { type: 'door', wall: 3, pos: 2, w: .9, h: 2.1 }); sel = { r: 0, o: 0 }; all() });
await p.locator('[data-uv=op]:visible').first().click(); ok('window size from the plan', await inn('#i-win-W').inputValue() === '1500' && await inn('#i-win-H').inputValue() === '1200');
if (shots) await p.screenshot({ path: shots + '/3-window.png' });
await inn('[data-a=use]').click(); const o = await U(() => ({ u: opU(S.rooms[0], S.rooms[0].ops[0]), t: tables().Openings[1] })); ok('window takes it', o.u.bu && o.t[11] === 'Calculated build-up', o.t[10]);
await U(() => { sel = { r: 0, o: 1 }; all() }); ok('no button for a solid door', await p.locator('[data-uv=op]:visible').count() === 0);
// roof
await U(() => { sel = null; openRoof([[0, 0], [15, 0], [15, 4], [0, 4]]) }); await p.locator('#roD [data-uv=roof]').click(); await inn('[data-a=use]').click();
ok('roof pop-up shows it', /Calculated build-up/.test(await p.textContent('#rdU'))); await p.click('#rdOk');
const rf = await U(() => ({ t: tables().Roofs[1], chk: deapCheck().map(x => x.t).join(' / ') })); ok('roof takes it', rf.t[12] === 'Calculated build-up' && /Mineral wool/.test(rf.t[9]), rf.t.join(' | '));
// extension has its own row; floor over a garage
await U(() => { S.exts = [{ id: 'e1', name: 'Rear extension', year: '2015' }]; S.rooms.push({ name: 'Sun', pts: [[0, 4], [5, 4], [5, 7], [0, 7]], h: 2.4, ops: [], fl: 0, ex: [], xe: 'e1' }); F = 0; sel = null; all() });
await p.click('#floors [data-uvp=w]'); const nw = await p.locator('#uvP [data-uv=w]').count(); await shut(); await p.click('#floors [data-uvp=f]'); const ng = await p.locator('#uvP [data-uv=g]').count(); await shut(); ok('extension has its own floor and wall rows', ng === 2 && nw === 2);
// a storey that is not the one on screen
await U(() => { window.__s = JSON.stringify(S); S.floors.push({ name: 'First floor', h: 2.4 }); S.rooms.push({ name: 'Bed', pts: [[0, 0], [5, 0], [5, 4], [0, 4]], h: 2.4, ops: [], fl: 1, ex: [] }); F = 0; all() });
await p.click('#floors [data-uvp=w]'); await p.locator('#uvP [data-uv=w][data-uf="1"]').click(); ok('title names the storey', /First floor/.test(await inn('#ttl').textContent())); await inn('[data-a=use]').click(); await shut();
ok('goes to that storey only', await U(() => !!S.floors[1].bu.w.m && wallU(S.rooms[S.rooms.length - 1], 0).src === 'bu' && F === 0)); await U(() => { S = JSON.parse(window.__s); all() });
const fe = await U(() => deapEntries().find(s => s.t === '2.1 Floors').items.find(i => /^Floor entries/.test(i.t || '')).rows); ok('parts stay separate in DEAP', fe.length === 2 && fe.filter(r => r[8]).length === 1);
// totals, grants, BER, PDF, undo, save and reload
const z = await U(() => { const R = grRatings(); return { fl: R.floor, cav: R.cav.a, oth: R.oth.a, ber: berEst().as } }).catch(e => ({ err: e.message })); ok('ratings run', z.fl && /Calculated floor/.test(z.fl.note), JSON.stringify(z).slice(0, 160));
const html = await U(() => { const f = [window.report, window.reportHTML, typeof report === 'function' ? report : null, typeof _rep === 'function' ? _rep : null].find(Boolean); return f ? f({ paged: false }) : '' }).catch(e => 'ERR ' + e.message);
const rep = typeof html === 'string' ? html : ''; ok('report has the workings', /Floor, roof, window and door U-value calculations/.test(rep) && /Slab on ground/.test(rep) && (rep.match(/class="budr"/g) || []).length >= 4 && /Ground floor U-values/.test(rep), rep.length);
if (shots) { const q = await b.newPage({ viewport: { width: 900, height: 1200 } }); await q.setContent(rep); const h = q.locator('h3', { hasText: 'Wall U-value calculations' }).first(); await h.scrollIntoViewIfNeeded(); await q.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(x => /^Wall U-value/.test(x.textContent)); h.scrollIntoView() }); await q.screenshot({ path: shots + '/4-report.png' }); await q.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(x => /^Floor, roof/.test(x.textContent)); h.scrollIntoView() }); await q.screenshot({ path: shots + '/5-report.png' }); }
ok('record survives a save', await U(() => { const c = JSON.parse(JSON.stringify(S)); return !!c.floors[0].bu.g.m.c.layers.length && JSON.stringify(c.floors[0].bu).length }) > 100, await U(() => JSON.stringify(S.floors[0].bu).length + ' characters'));
await U(() => { F = 0; sel = null; all() }); await p.click('#floors [data-uvp=f]'); await p.locator('#uvP [data-uvx=g]').first().click(); ok('remove goes back to the default', await U(() => gfUse(gfParts()[0])) === null);
// cancel asks when something changed
await row('g').click(); await inn('[data-a=cancel]').click(); ok('cancel closes', !await p.evaluate(() => document.getElementById('uvD').open));
await row('g').click(); await inn('[data-a=add]').click(); await p.keyboard.press('Escape'); ok('Escape asks first', await p.evaluate(() => document.getElementById('uvD').open) && await inn('#dlg').isVisible()); await inn('#dlg-ok').click(); await p.waitForTimeout(50); ok('then leaves', !await p.evaluate(() => document.getElementById('uvD').open));
// own material
await row('g').click(); await inn('[data-a=more]').nth(1).click(); await inn('[data-a=savemat]').click(); await inn('#d-name').fill('My board'); await inn('#dlg-ok').click(); ok('own material kept on the device', /My board/.test(await U(() => localStorage.getItem('fs:uv:materials')))); 
await inn('[data-a=cancel]').click(); if (await inn('#dlg').isVisible()) await inn('#dlg-ok').click(); await shut();
// on its own, from the assessments and Welcome screens
const sv = await U(() => { persist(); show('home'); return JSON.stringify(S) }); ok('button beside New assessment', await p.locator('#home [data-uva] + #hNew').count() === 1); if (shots) await p.screenshot({ path: shots + '/9-home.png' });
await p.click('#home [data-uva]'); ok('every element type', await inn('#i-type option').count() === 14); ok('no "Use this U-value"', !await inn('[data-a=use]').isVisible() && await inn('[data-a=print]').isVisible() && await inn('header [data-a=cancel]').textContent() === 'Close');
for (const t of ['basewall', 'roofrafter', 'roofflat', 'slab', 'susp', 'exposed', 'basefloor', 'overbase', 'window', 'roofwin', 'gdoor']) { await inn('#i-type').selectOption(t); const u = parseFloat(await inn('#res .k').textContent()); ok('  ' + t, u > 0, u); }
ok('no survey plan offered for floors', (await inn('#i-type').selectOption('slab'), await inn('#i-ground-geo option').count()) === 2);
await inn('#i-type').selectOption('roofceil'); await inn('#i-name').fill('Test roof'); const ru = await inn('#res .k').textContent(); if (shots) await p.screenshot({ path: shots + '/10-alone.png' });
await inn('[data-a=print]').click(); const pv = () => p.evaluate(() => document.getElementById('pvF').srcdoc); await p.waitForTimeout(300); let h1 = await pv();
ok('prints its own page', /<h1>U-value calculation/.test(h1) && /Test roof/.test(h1) && /budr/.test(h1) && !/DEAP survey/.test(h1) && !/Kitchen/.test(h1.split('</style>')[1]), h1.length); ok('file name', await U(() => fname('html')) === 'U-value-Test-roof.html');
if (shots) { const q = await b.newPage({ viewport: { width: 900, height: 1200 } }); await q.setContent(await U(() => report({ paged: false }))); await q.screenshot({ path: shots + '/11-alone-print.png', fullPage: true }); await q.close(); }
await p.click('#pvX'); await p.waitForTimeout(50); ok('survey report is back to normal', await U(() => UVC === null && /DEAP survey report/.test(report({}))) && await p.textContent('#pvD h2') === 'Report preview');
await inn('header [data-a=cancel]').click(); ok('Close closes', !await p.evaluate(() => document.getElementById('uvD').open)); ok('survey untouched', await U(() => JSON.stringify(S)) === sv);
await p.click('#hWel'); if (shots) { await p.waitForTimeout(100); await p.screenshot({ path: shots + '/12-welcome.png' }); } await p.click('#welcome [data-uva]'); ok('opens from Welcome where it was left', await inn('#i-name').inputValue() === 'Test roof' && await inn('#res .k').textContent() === ru);
await inn('[data-a=fresh]').click(); ok('Start again clears it', await inn('#i-name').inputValue() === ''); await inn('#undo').click(); ok('and Undo brings it back', await inn('#i-name').inputValue() === 'Test roof'); await p.keyboard.press('Escape'); ok('Escape closes', !await p.evaluate(() => document.getElementById('uvD').open));
await U(() => { document.getElementById('welcome').classList.remove('on'); show('edit') }); await row('g').click(); ok('survey mode is back', await inn('[data-a=use]').isVisible() && !await inn('[data-a=print]').isVisible() && !await inn('[data-a=fresh]').isVisible());
await p.setViewportSize({ width: 820, height: 1180 }); await p.waitForTimeout(100); if (shots) await p.screenshot({ path: shots + '/6-tablet.png' });
await p.emulateMedia({ colorScheme: 'dark' }); await p.setViewportSize({ width: 1360, height: 900 }); await p.waitForTimeout(100); if (shots) await p.screenshot({ path: shots + '/7-dark.png' });
ok('no page errors', !errs.length, errs.join('; ')); await b.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
