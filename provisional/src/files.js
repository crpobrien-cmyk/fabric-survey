/* ---------- 3. Files: PDF, pictures and DXF become pages that can be drawn at any size ----------
   page = {name, w, h (own units), paper: mm of paper per unit (PDF), mpp: metres per unit (DXF), draw(box, px) -> canvas, texts(box)} */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', PDFWK = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const paper = c => { const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return x; };
let PDFL = null;
function pdfLib() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return PDFL = PDFL || new Promise((ok, no) => { const s = document.createElement('script'); s.src = PDFJS; s.onload = () => { if (!window.pdfjsLib) return no(new Error('The PDF reader did not load.')); pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(PDFWK, location.href).href; ok(window.pdfjsLib); }; s.onerror = () => { PDFL = null; no(new Error('The PDF reader could not be loaded. Check the internet connection and try again.')); }; document.head.appendChild(s); });
}
async function pdfPages(f) {
  const L = await pdfLib(); let doc; try { doc = await L.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; } catch (e) { throw new Error(/password/i.test(e && (e.name + e.message)) ? f.name + ' is locked with a password.' : f.name + ' could not be opened as a PDF.'); }
  const out = [], N = Math.min(doc.numPages, 30);
  for (let i = 1; i <= N; i++) {
    const pg = await doc.getPage(i), v = pg.getViewport({ scale: 1 }); let T = [];
    try { const t = await pg.getTextContent(); T = t.items.filter(q => q.str && q.str.trim()).map(q => { const m = L.Util.transform(v.transform, q.transform); return { s: q.str.trim(), x: m[4] + (q.width || 0) / 2 * (Math.abs(m[0]) >= Math.abs(m[1]) ? 1 : 0), y: m[5] - (Math.abs(m[0]) >= Math.abs(m[1]) ? Math.abs(m[3]) / 2 : (q.width || 0) / 2 * Math.sign(-m[1] || 1)) }; }); } catch (e) { }
    out.push({ name: f.name + (doc.numPages > 1 ? ', page ' + i : ''), w: v.width, h: v.height, paper: 25.4 / 72, T,
      async draw(b, px) { const k = Math.min(px / Math.max(b[2], b[3]), 12), c = canvas(b[2] * k, b[3] * k), x = paper(c); await pg.render({ canvasContext: x, viewport: pg.getViewport({ scale: k, offsetX: -b[0] * k, offsetY: -b[1] * k }) }).promise; return c; } });
  }
  if (doc.numPages > N) out.cut = `${f.name} has ${doc.numPages} pages. Only the first ${N} were taken.`; return out;
}
async function imgPage(f) {
  let im; const u = URL.createObjectURL(f);
  try { im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); if (!(im.naturalWidth > 0)) throw 0; }
  catch (e) { URL.revokeObjectURL(u); throw new Error(/\.(heic|heif|tiff?)$/i.test(f.name) ? f.name + ': this browser cannot open that picture type. Save it as JPG, PNG or PDF and add it again.' : f.name + ' could not be opened as a picture.'); }
  const k = /svg/i.test(f.type + f.name) ? Math.max(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)) : Math.min(1, 7000 / Math.max(im.naturalWidth, im.naturalHeight)), c = canvas(im.naturalWidth * k, im.naturalHeight * k); paper(c).drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  return [{ name: f.name, w: c.width, h: c.height, T: [], async draw(b, px) { const s = Math.min(px / Math.max(b[2], b[3]), 2), o = canvas(b[2] * s, b[3] * s), x = paper(o); x.imageSmoothingQuality = 'high'; x.drawImage(c, b[0], b[1], b[2], b[3], 0, 0, o.width, o.height); return o; } }];
}

/* DXF: the drawing exchange file every CAD program can save. Lines, polylines, arcs, circles, solids, text, dimensions and blocks */
function dxfParse(txt) {
  const L = txt.split(/\r\n|\r|\n/), G = []; for (let i = 0; i + 1 < L.length; i += 2) { const c = parseInt(L[i]); if (!isNaN(c)) G.push([c, L[i + 1]]); }
  if (!G.some(g => g[0] === 2 && g[1].trim() === 'ENTITIES')) throw new Error('no entities');
  let units = 0; const off = new Set(), blocks = {}, ents = []; let sec = '', i = 0, blk = null;
  const body = () => { const o = []; i++; while (i < G.length && G[i][0] !== 0) o.push(G[i++]); return o; };
  const val = (b, c, d) => { const g = b.find(q => q[0] === c); return g ? (c < 10 || c === 100 ? g[1].trim() : parseFloat(g[1])) : d; };
  while (i < G.length) {
    const [c, v0] = G[i], v = v0.trim();
    if (c === 0 && v === 'SECTION') { sec = (G[i + 1] || [0, ''])[1].trim(); i += 2; continue; }
    if (c === 0 && v === 'ENDSEC') { sec = ''; i++; continue; }
    if (sec === 'HEADER') { if (c === 9 && v === '$INSUNITS') units = parseInt((G[i + 1] || [0, 0])[1]) || 0; i++; continue; }
    if (c !== 0) { i++; continue; }
    if (sec === 'TABLES' && v === 'LAYER') { const b = body(), fl = val(b, 70, 0); if (val(b, 62, 7) < 0 || (fl & 1)) off.add(val(b, 2, '')); continue; }
    if (sec === 'BLOCKS' && v === 'BLOCK') { const b = body(); blk = { n: val(b, 2, ''), x: val(b, 10, 0), y: val(b, 20, 0), E: [] }; blocks[blk.n] = blk; continue; }
    if (sec === 'BLOCKS' && v === 'ENDBLK') { body(); blk = null; continue; }
    if (sec === 'ENTITIES' || (sec === 'BLOCKS' && blk)) {
      const b = body(), e = { t: v, ly: val(b, 8, '0'), b }, put = sec === 'ENTITIES' ? ents : blk.E;
      if (v === 'POLYLINE') { e.V = []; while (i < G.length && G[i][0] === 0 && G[i][1].trim() === 'VERTEX') { const q = body(); e.V.push([val(q, 10, 0), val(q, 20, 0), val(q, 42, 0)]); } if (i < G.length && G[i][1].trim() === 'SEQEND') body(); }
      if (v === 'LWPOLYLINE') { e.V = []; b.forEach(g => { if (g[0] === 10) e.V.push([parseFloat(g[1]), 0, 0]); else if (g[0] === 20 && e.V.length) e.V[e.V.length - 1][1] = parseFloat(g[1]); else if (g[0] === 42 && e.V.length) e.V[e.V.length - 1][2] = parseFloat(g[1]); }); }
      if (val(b, 67, 0) !== 1 && val(b, 60, 0) !== 1) put.push(e); continue;
    }
    i++;
  }
  // flatten to plain lines and texts in drawing units
  const lines = [], texts = [], I = [1, 0, 0, 1, 0, 0], mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]], P = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const seg = (m, pts) => { if (pts.length > 1 && lines.length < 400000) lines.push(pts.map(p => P(m, p[0], p[1]))); }, arc = (cx, cy, r, a, b) => { if (b <= a) b += 2 * Math.PI; const n = Math.max(6, Math.ceil((b - a) / .17)), o = []; for (let k = 0; k <= n; k++) { const t = a + (b - a) * k / n; o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return o; };
  const plain = s => s.replace(/\\P/g, ' ').replace(/\\[A-Za-z][^;\\{}]*;/g, '').replace(/[{}]/g, '').replace(/%%[cC]/g, 'Ø').replace(/%%[dD]/g, '°').replace(/%%[pP]/g, '±').replace(/%%[uUoO]/g, '').replace(/\\U\+([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).trim();
  const walk = (E, m, d) => E.forEach(e => {
    if (off.has(e.ly) || d > 8) return; const b = e.b, g = (c, x) => val(b, c, x), R = Math.PI / 180;
    if (e.t === 'LINE') seg(m, [[g(10, 0), g(20, 0)], [g(11, 0), g(21, 0)]]);
    else if (e.V) { const V = e.V, n = V.length, cl = (g(70, 0) & 1) === 1, o = []; for (let k = 0; k < n; k++) { const p = V[k], q = V[(k + 1) % n]; o.push(p); if ((k < n - 1 || cl) && p[2]) { const c = Math.hypot(q[0] - p[0], q[1] - p[1]), th = 4 * Math.atan(p[2]), r = c / 2 / Math.sin(th / 2), a0 = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2 - th / 2, cx = p[0] + r * Math.cos(a0), cy = p[1] + r * Math.sin(a0), s = Math.atan2(p[1] - cy, p[0] - cx), N = Math.max(3, Math.ceil(Math.abs(th) / .2)); for (let j = 1; j < N; j++) o.push([cx + Math.abs(r) * Math.cos(s + th * j / N), cy + Math.abs(r) * Math.sin(s + th * j / N)]); } } if (cl && n) o.push(V[0]); seg(m, o); }
    else if (e.t === 'ARC') seg(m, arc(g(10, 0), g(20, 0), g(40, 0), g(50, 0) * R, g(51, 360) * R)); else if (e.t === 'CIRCLE') seg(m, arc(g(10, 0), g(20, 0), g(40, 0), 0, 2 * Math.PI));
    else if (e.t === 'ELLIPSE') { const ax = g(11, 0), ay = g(21, 0), k = g(40, 1), a = g(41, 0); let z = g(42, 2 * Math.PI); if (z <= a) z += 2 * Math.PI; const o = []; for (let j = 0; j <= 32; j++) { const t = a + (z - a) * j / 32; o.push([g(10, 0) + ax * Math.cos(t) - ay * k * Math.sin(t), g(20, 0) + ay * Math.cos(t) + ax * k * Math.sin(t)]); } seg(m, o); }
    else if (e.t === 'SPLINE') { const o = []; let x = null; const fit = b.some(q => q[0] === 11); b.forEach(q => { if (q[0] === (fit ? 11 : 10)) x = parseFloat(q[1]); else if (q[0] === (fit ? 21 : 20) && x != null) { o.push([x, parseFloat(q[1])]); x = null; } }); seg(m, o); }
    else if (e.t === 'SOLID' || e.t === '3DFACE') { const p = [0, 1, 3, 2].map(k => [g(10 + k, NaN), g(20 + k, NaN)]).filter(q => isFinite(q[0]) && isFinite(q[1])); if (p.length > 2) seg(m, [...p, p[0]]); }
    else if (e.t === 'TEXT' || e.t === 'MTEXT' || e.t === 'ATTRIB') { const s = plain(b.filter(q => q[0] === 3 || q[0] === 1).map(q => q[1]).join('')), al = e.t === 'TEXT' && g(72, 0) > 0, p = P(m, al ? g(11, g(10, 0)) : g(10, 0), al ? g(21, g(20, 0)) : g(20, 0)), h = g(40, 0) * Math.hypot(m[0], m[1]); if (s) texts.push({ s, x: p[0], y: p[1], h, r: (e.t === 'MTEXT' && b.some(q => q[0] === 11) ? Math.atan2(g(21, 0), g(11, 1)) : g(50, 0) * R) + Math.atan2(m[1], m[0]), mid: al, top: e.t === 'MTEXT' ? g(71, 1) : 0 }); }
    else if (e.t === 'DIMENSION') { const k = blocks[g(2, '')]; if (k) walk(k.E, mul(m, [1, 0, 0, 1, 0, 0]), d + 1); }
    else if (e.t === 'INSERT') { const k = blocks[g(2, '')]; if (!k) return; const a = g(50, 0) * R, sx = g(41, 1) || 1, sy = g(42, 1) || 1, nc = Math.min(50, g(70, 1) || 1), nr = Math.min(50, g(71, 1) || 1); for (let c = 0; c < nc; c++) for (let r = 0; r < nr; r++) { const ox = c * g(44, 0), oy = r * g(45, 0), T = [Math.cos(a) * sx, Math.sin(a) * sx, -Math.sin(a) * sy, Math.cos(a) * sy, g(10, 0) + ox * Math.cos(a) - oy * Math.sin(a), g(20, 0) + ox * Math.sin(a) + oy * Math.cos(a)]; walk(k.E, mul(m, mul(T, [1, 0, 0, 1, -k.x, -k.y])), d + 1); } }
  });
  walk(ents, I, 0); return { units, lines, texts };
}
async function dxfPage(f) {
  const buf = new Uint8Array(await f.arrayBuffer()); if (/^AutoCAD Binary DXF/.test(String.fromCharCode(...buf.slice(0, 20)))) throw new Error(f.name + ' is a binary DXF. Save it as an ordinary (ASCII) DXF or as PDF.');
  let t = new TextDecoder('utf-8').decode(buf); if (/\uFFFD/.test(t)) t = new TextDecoder('windows-1252').decode(buf); let D; try { D = dxfParse(t); } catch (e) { throw new Error(f.name + ' could not be read as a DXF drawing.'); }
  const X = D.lines.flatMap(l => l.map(p => p[0])).filter(isFinite).sort((a, b) => a - b), Y = D.lines.flatMap(l => l.map(p => p[1])).filter(isFinite).sort((a, b) => a - b); if (X.length < 8) throw new Error(f.name + ' has no lines in it that this app can read.');
  // stray points far from the drawing are ignored
  const lim = A => { const n = A.length, a = A[Math.floor(n * .002)], b = A[Math.min(n - 1, Math.ceil(n * .998))], s = (b - a) || 1; return [Math.max(A[0], a - s * .15), Math.min(A[n - 1], b + s * .15)]; }, [x0, x1] = lim(X), [y0, y1] = lim(Y), pad = Math.max(x1 - x0, y1 - y0) * .02, W = x1 - x0 + 2 * pad, H = y1 - y0 + 2 * pad, ox = x0 - pad, oy = y1 + pad;
  const size = Math.max(W, H), U = { 1: .0254, 2: .3048, 4: .001, 5: .01, 6: 1, 14: .1 }[D.units], ok = u => size * u > 4 && size * u < 2000, mpp = U && ok(U) ? U : size > 1500 ? .001 : size < 400 ? 1 : .001;
  const lines = D.lines.map(l => l.map(p => [p[0] - ox, oy - p[1]])), T = D.texts.map(q => ({ ...q, x: q.x - ox, y: oy - q.y }));
  return [{ name: f.name, w: W, h: H, mpp, guess: !(U && ok(U)), T,
    async draw(b, px) { const k = px / Math.max(b[2], b[3]), c = canvas(b[2] * k, b[3] * k), x = paper(c); x.strokeStyle = '#000'; x.fillStyle = '#000'; x.lineWidth = Math.max(1, px / 1400); x.beginPath(); lines.forEach(l => l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p[0] - b[0]) * k, (p[1] - b[1]) * k))); x.stroke(); T.forEach(q => { const h = q.h * k; if (h < 3) return; x.save(); x.translate((q.x - b[0]) * k, (q.y - b[1]) * k); x.rotate(-q.r); x.font = h * 1.25 + 'px Arial'; x.textAlign = q.mid || [2, 5, 8].includes(q.top) ? 'center' : 'left'; x.textBaseline = q.top > 0 && q.top < 4 ? 'top' : q.top > 3 && q.top < 7 ? 'middle' : 'alphabetic'; x.fillText(q.s, 0, 0); x.restore(); }); return c; } }];
}
const KINDS = '.pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.avif,.heic,.heif,.tif,.tiff,.dxf,.dwg,application/pdf,image/*';
async function filePages(f) {
  const e = (/\.([a-z0-9]+)$/i.exec(f.name) || [])[1] || ''; if (/^dwg$/i.test(e)) throw new Error(f.name + ': DWG is a closed format this app cannot open. In the CAD program use Save as and choose DXF or PDF, then add that.');
  if (/^(rvt|ifc|skp|pln)$/i.test(e)) throw new Error(f.name + ': export the drawings from the CAD program as PDF or DXF and add those.');
  if (/^dxf$/i.test(e)) return dxfPage(f); if (/^pdf$/i.test(e) || f.type === 'application/pdf') return pdfPages(f); if (/^image\//.test(f.type) || /^(jpe?g|png|webp|gif|bmp|svg|avif|heic|heif|tiff?)$/i.test(e)) return imgPage(f);
  throw new Error(f.name + ': this file type cannot be read. Use PDF, JPG, PNG or DXF.');
}
const inkOf = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = new Float32Array(c.width * c.height); for (let i = 0, j = 0; j < o.length; i += 4, j++) o[j] = 1 - Math.min(d[i], d[i + 1], d[i + 2]) * .5 / 255 - (d[i] + d[i + 1] + d[i + 2]) / 6 / 255; return { w: c.width, h: c.height, d: o }; };
const blobOf = (c, q = .9) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
const shrink = (c, px) => { const k = Math.min(1, px); if (k >= 1) return c; const o = canvas(c.width * k, c.height * k), x = paper(o); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); return o; };
