/* ===== U-value build-ups: the U-value calculator inside the survey =====
   A record is {c: the build-up, U: rounded U-value, Uo: the same without the unheated space}.
   One wall: d.bu with the value in d.wu. Roof: it.bu with it.u. Window or door: o.bu with o.u. A record only counts while the stored
   U-value is still the one it gave, so typing another value over it switches it off.
   Whole floors: S.floors[i].bu = {w: walls, g: ground floor, x: floor over an unheated space}, each keyed by part (partOf). */
function buOn(x,k){return x&&x.bu&&x.bu.c&&Math.abs(parseFloat(x[k])-x.bu.U)<.0005?x.bu:null}
function fBu(fl,kind,pk){const b=((S.floors[fl]||{}).bu||{})[kind];return b&&b[pk]||null}
function fBuSet(fl,kind,pk,rec){const f=S.floors[fl];if(!f)return;f.bu=f.bu||{};const o=f.bu[kind]=f.bu[kind]||{};if(rec)o[pk]=rec;else delete o[pk];if(!Object.keys(o).length)delete f.bu[kind];if(!Object.keys(f.bu).length)delete f.bu}
const buName=b=>b.c.name||b.c.buildName||(UEngine.TYPES[b.c.type]||{}).name||'Build-up';
// which build-up a wall uses: its own, or the floor's when the wall has no construction, insulation, U-value or year of its own
function wallBu(r,i){const d=(r.wd||[])[i]||{};if(parseFloat(d.wu)>0){const b=buOn(d,'wu');return b?{b,own:true}:null}
 const f=S.floors[r.fl||0];if(!f||!f.bu||!f.bu.w||d.wc||(d.wi!=null&&d.wi!=='')||(d.wit!=null&&d.wit!=='')||parseFloat(d.wu0)>0||d.yr)return null;const b=fBu(r.fl||0,'w',partOf(r).k);return b?{b,own:false}:null}
const buMas=L=>{const m=UData.MATERIALS.find(x=>x.id===L.matId);return(m?m.cat==='Masonry':/^(block|brick|stone)$/.test(L.tex||''))&&!L.ins},buLay=c=>(c.layers||[]).filter(L=>!L.off);
// cavity wall: two masonry leaves with an air space or insulation between them. fill: insulation between the leaves
function buCav(c){const L=buLay(c),a=L.findIndex(buMas);let z=-1;L.forEach((x,i)=>{if(buMas(x))z=i});if(a<0||z<=a)return{cav:false,fill:false};const M=L.slice(a+1,z);return{cav:M.some(x=>x.kind==='air'||x.ins),fill:M.some(x=>x.ins)}}
const buIns=c=>c.win?'':buLay(c).filter(L=>L.ins).map(L=>L.name+' '+(+L.t||0)+(L.kind==='taper'?' to '+(+L.t2||0):'')+' mm').join(' + ')||'None';
// construction and insulation of a wall as text for tables: the build-up when there is one
function wcBu(r,i){const K=wcOf(r,i),B=wallBu(r,i);if(!B)return K;const n=buName(B.b),V=buCav(B.b.c);return{...K,wc:n+(V.cav&&!/cavity/i.test(n)?' (cavity wall)':''),wi:buIns(B.b.c),witTxt:'',bu:B.b,fill:V.fill}}
const rfInsT=x=>{const b=buOn(x,'u');return b?buIns(b.c):insNm(x.ins,x.ito,x.inso,x.wb,x.wbt)},rfMmV=x=>buOn(x,'u')?'':insMm(x.it,x.ito,x.wb),rfMmT=x=>buOn(x,'u')?'':insMmT(x.it,x.ito,x.wb);
/* Ground floors */
function gfParts(D){// ground floor areas entered as heat loss floors: [{fl,k,n,y,a,e}], one for the main dwelling and one for each extension
 if(!S.rooms.length)return[];D=D||deapData();const bs=hasBs(),out=[];
 if(!(bs&&D.BI&&D.BI.gr)){const M=new Map();D.FL.filter(g=>g.fl===0).forEach(g=>{const a=g.a-D.RM.filter(r=>r.apx&&r.fi===0&&r.part===g.part).reduce((t,r)=>t+r.a+(r.ia||0),0);if(a<=.001)return;const x=M.get(g.k)||{fl:0,k:g.k,n:g.part,y:g.y,a:0,e:null};x.a+=a;if(g.e!=null)x.e=(x.e||0)+g.e;M.set(g.k,x)});out.push(...M.values())}
 if(bs)(bsGround()||[]).forEach(x=>out.push({fl:1,k:x.k,n:x.n,y:x.y,a:x.a,e:x.e}));return out}
function xfParts(){const M=new Map();uhFloors().forEach(x=>{const k=x.fl+'|'+x.pk,g=M.get(k)||{fl:x.fl,k:x.pk,n:x.part,y:x.y,a:0,over:[]};g.a+=x.a;g.over.push(...x.over);M.set(k,g)});return[...M.values()]}
// worked out again from the plan each time, so the U-value follows the area and exposed perimeter
function gfCalc(fl,pk,a,e){const b=fBu(fl,'g',pk);if(!b)return null;const c=cl(b.c);if(c.ground&&c.ground.geo==='plan'){c.ground.A=a;if(e!=null)c.ground.P=e}const r=UEngine.calculate(c);return isFinite(r.U)?{U:+r.show,c,b,r}:null}
const gfUse=x=>x?gfCalc(x.fl,x.k,x.a,x.e):null,gfRoomU=(r,P)=>gfUse(P.find(x=>x.fl===(r.fl||0)&&x.k===partOf(r).k));
/* Panels */
const uvRow=(kind,k,n,b,txt,fl)=>`<div class="uvr"><div><b>${esc(n)}</b><small>${txt}</small></div><button data-uv="${kind}" data-k="${esc(k)}" data-uf="${fl}">${b?'Edit':'Calculate'}</button>${b?`<button data-uvx="${kind}" data-k="${esc(k)}" data-uf="${fl}" aria-label="Remove the build-up of ${esc(n)}">Remove</button>`:''}</div>`;
const uvTxt=(U,b)=>`<b>${U.toFixed(2)} W/m²K</b>, ${esc(buName(b))}`;
// the pop-ups behind the "Wall U-values" and "Floor U-values" buttons: every storey, one row for the main dwelling and one per extension
function wallUList(){const C=calc();return S.floors.map((f,fl)=>{const W=new Map();S.rooms.forEach((r,ri)=>{if((r.fl||0)!==fl||csIso(r)||uhOf(r)||!C[ri].walls.some(w=>w.ext||w.semi))return;const p=partOf(r);if(!W.has(p.k))W.set(p.k,p.n)});
 return W.size?`<h3 class="uvh">${esc(f.name)}</h3>${[...W].map(([k,n])=>{const b=fBu(fl,'w',k);return uvRow('w',k,n,b,b?uvTxt(b.U,b):'From the construction and insulation set for the floor',fl)}).join('')}`:''}).join('')}
function floorUList(){const G=gfParts(),X=xfParts();return S.floors.map((f,fl)=>{const g=G.filter(x=>x.fl===fl),x=X.filter(q=>q.fl===fl);
 return(g.length?`<h3 class="uvh">${esc(f.name)}, on the ground</h3>${g.map(x=>{const u=gfUse(x);return uvRow('g',x.k,x.n,u,u?uvTxt(u.U,u.b):'DEAP default from the area, perimeter and year',fl)}).join('')}`:'')
  +(x.length?`<h3 class="uvh">${esc(f.name)}, over an unheated space</h3>${x.map(x=>{const b=fBu(fl,'x',x.k);return uvRow('x',x.k,x.n+', over '+[...new Set(x.over)].join(', '),b,b?uvTxt(b.U,b):'DEAP default from the year',fl)}).join('')}`:'')}).join('')}
let UVPK=null;
function uvPopBody(){const w=UVPK==='w',h=w?wallUList():floorUList();$('#uvPT').textContent=w?'Wall U-values':'Floor U-values';
 $('#uvPB').innerHTML=h?h+`<p class="mut" style="margin:8px 0 0">${w?'A build-up here is used on every exposed and semi-exposed wall of that floor, in place of the construction and insulation. Walls with their own settings keep them. For one wall only, tap the wall on the plan.':'A ground floor build-up is worked out from the area and exposed perimeter on the plan, and follows them if the plan changes.'}</p>`:`<p class="mut">${w?'There are no outside walls yet. Draw a room first.':'There are no heat loss floors yet. Draw a room first.'}</p>`}
function uvPop(k){UVPK=k;uvPopBody();$('#uvP').showModal()}
// the floor panel only says that a build-up is in charge of the wall settings shown there
function floorUNote(){const o=((S.floors[F]||{}).bu||{}).w;return o&&S.rooms.some(r=>(r.fl||0)===F&&o[partOf(r).k])?`<p class="mut">A wall build-up is set for this floor, so it is used in place of the construction and insulation above. <button data-uvp="w">Wall U-values</button></p>`:''}
/* The calculator on its own, from the Welcome and assessments screens */
let UVC=null;
function uvAlone(){uvOpen({alone:true,onPrint:c=>{UVC=c;$('#pvD h2').textContent='U-value calculation';openPreview()}})}
function uvReport(o,h){// h: the survey report with every section off, used for its page setup and styles
 const c=UVC,r=UEngine.calculate(c),t=buName({c}),T=esc(t),el=esc(r.type.name),d=new Date().toLocaleDateString('en-IE',{day:'numeric',month:'long',year:'numeric'});
 const body=`<div class="cov"><img class="logo" src="${GALOGO}" alt="Green Assessment, BER and Part L compliance"></div><h1>U-value calculation</h1><p class="sub">${T}${t===r.type.name?'':'<br>'+el}<br>${d}</p><h2>U = ${esc(r.show)} W/m\u00b2K</h2><p class="note">${r.win?'Worked out to EN ISO 10077-1.':'Worked out to I.S. EN ISO 6946'+(r.ground?' and ISO 13370':'')+'.'}</p>${buFull(c)}`;
 return h.replace(/<title>[^<]*<\/title>/,()=>`<title>U-value, ${T}</title>`).replace(/@top-left\{content:"[^"]*"/,()=>`@top-left{content:"${T.replace(/["\\]/g,'')}"`).replace('content:"DEAP survey"','content:"U-value calculation"').replace(/<body>[\s\S]*<\/body>/,()=>`<body>${body}</body>`)}
const uvBtns=(kind,b,none)=>`<div class="row" style="margin-top:4px"><button data-uv="${kind}">${b?'Edit the build-up':none||'Calculate from a build-up'}</button>${b?`<button data-uvx="${kind}">Remove the build-up</button>`:''}</div>`;
function wallUvHtml(r,i){const B=wallBu(r,i);return(B?`<p class="mut" style="margin:4px 0 0">${B.own?'This wall has its own build-up':'Using the build-up set for this floor'}: ${esc(buName(B.b))}.</p>`:'')+uvBtns('wall',B&&B.own?B.b:null,B?'Use a different build-up for this wall':'')}
const opUvOK=(r,o)=>o.type==='window'||(o.type==='door'&&((o.gz||[]).some(g=>+g.w>0&&+g.h>0)||dAsWin(o,doorU(r,o))));
const opUvHtml=(r,o)=>opUvOK(r,o)?uvBtns('op',buOn(o,'u'),'Calculate from the glass and frame'):'';
/* Opening the calculator */
function buUsed(){const M=new Map(),add=b=>{if(b&&b.c){const k=JSON.stringify(b.c);if(!M.has(k))M.set(k,{c:b.c,t:buName(b)+', '+b.U.toFixed(2)})}};S.floors.forEach(f=>Object.values(f.bu||{}).forEach(o=>Object.values(o).forEach(add)));
 S.rooms.forEach(r=>{(r.wd||[]).forEach(d=>add(buOn(d,'wu')));(r.ops||[]).forEach(o=>add(buOn(o,'u')))});IT().forEach(it=>{add(buOn(it,'u'));(it.secs||[]).forEach(s=>add(buOn(s,'u')))});return[...M.values()]}
const RUV={0:'roofceil',1:'roofrafter',2:'roofflat',3:'roofrafter',4:'roofrafter'};
function uvGo(kind,k,fl){const used=buUsed(),fin=()=>{all();if($('#uvP').open)uvPopBody()};let o=null;const nm=p=>p&&p.n!=='Main dwelling'?', '+p.n:'',FN=(S.floors[fl]||{}).name||'';
 if(kind==='g'){const x=gfParts().find(q=>q.fl===fl&&q.k===k);if(!x)return;const b=fBu(fl,'g',k);o={title:'Ground floor U-value'+nm(x),types:['slab','susp'],type:gfSusp()?'susp':'slab',calc:b&&b.c,plan:x.e!=null?{A:x.a,P:x.e}:null,init:{ground:{w:+(S.floors[fl].wte??WTE)||350,...(x.e==null?{geo:'ap',A:Math.round(x.a*100)/100,P:''}:{})}},onUse:v=>{fBuSet(fl,'g',k,v);fin()}}}
 else if(kind==='x'){const x=xfParts().find(q=>q.fl===fl&&q.k===k);if(!x)return;const b=fBu(fl,'x',k);o={title:'Floor over '+[...new Set(x.over)].join(', '),types:['exposed'],k:1,semi:true,calc:b&&b.c,onUse:v=>{fBuSet(fl,'x',k,v);fin()}}}
 else if(kind==='w'){const b=fBu(fl,'w',k),r=S.rooms.find(q=>(q.fl||0)===fl&&partOf(q).k===k);o={title:'External walls, '+FN+nm(r&&partOf(r)),types:['wall'],calc:b&&b.c,onUse:v=>{fBuSet(fl,'w',k,v);fin()}}}
 else if(kind==='wall'){if(!sel||sel.w==null)return;const r=S.rooms[sel.r],i=sel.w,B=wallBu(r,i);o={title:r.name+', wall '+(i+1),types:['wall'],calc:B&&B.b.c,onUse:v=>{r.wd=r.wd||[];const d=r.wd[i]=r.wd[i]||{};d.bu=v;d.wu=String(v.U);fin()}}}
 else if(kind==='wd'){const{ri,wi}=WDI,r=S.rooms[ri],b=WDI.bu;o={title:r.name+', wall '+(wi+1),types:['wall'],calc:b||(wallBu(r,wi)||{b:{}}).b.c,onUse:v=>{WDI.bu=v;wdUUpd(r,wi)}};if(b)o.calc=b.c}
 else if(kind==='op'){if(!sel||sel.o==null)return;const r=S.rooms[sel.r],p=r.ops[sel.o],b=buOn(p,'u'),dr=p.type==='door',g=(dr?p.gt:p.g)||'Double',m=/^Alum|^Metal/.test((dr?p.dfr:p.fr)||''),y=dYear(r,p),t=dr?'gdoor':'window';
  o={title:(dr?'Door':'Window')+' in '+r.name,types:[t],k:dr?(p.dk==='slide'||p.dk==='french'?3:(p.gz||[]).length&&!dAsWin(p,doorU(r,p))?2:1):g==='Single'?6:g==='Triple'?(/^Timber/.test(p.fr||'')?3:2):m?4:g==='Double low-e'||y>=2004?1:5,calc:b&&b.c,init:{win:{W:Math.round(p.w*1000),H:Math.round(p.h*1000)}},onUse:v=>{p.bu=v;p.u=String(v.U);fin()}}}
 else if(kind==='roof'||kind==='cr'){const cr=kind==='cr',it=cr?(CR&&CR.it.secs[CR.s]):(RD&&RD.it);if(!it)return;const b=buOn(it,'u'),pt=parseFloat(it.pitch);o={title:(cr?'Roof section':it.name||'Roof')+' U-value',types:['roofceil','roofrafter','roofrafterflat','roofflat'],type:RUV[RFT.indexOf(it.type||(cr?RFT[2]:RFT[0]))]||'roofceil',semi:true,calc:b&&b.c,init:pt>0?{pitch:pt}:{},onUse:v=>{it.bu=v;it.u=String(v.U);cr?crBody():rdBody()}}}
 if(o){o.used=used;uvOpen(o)}}
function uvDrop(kind,k,fl){if(/^[gwx]$/.test(kind)){fBuSet(fl,kind,k,null);uvPopBody()}
 else if(kind==='wall'&&sel&&sel.w!=null){const d=(S.rooms[sel.r].wd||[])[sel.w];if(d){delete d.bu;delete d.wu}}
 else if(kind==='op'&&sel&&sel.o!=null){const o=S.rooms[sel.r].ops[sel.o];delete o.bu;delete o.u}
 else if(kind==='roof'){delete RD.it.bu;delete RD.it.u;return rdBody()}else if(kind==='cr'){const s=CR.it.secs[CR.s];delete s.bu;delete s.u;return crBody()}
 else if(kind==='wd'){WDI.bu=null;return wdUUpd(S.rooms[WDI.ri],WDI.wi)}
 all()}
/* Working, for the panels and the PDF */
const buRich=s=>esc(s).replace(/_\{([^}]*)\}/g,'<sub>$1</sub>').replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>');
function buStep(s){return`<div class="bus"><h5 class="buh">${esc(s.title)}</h5>${s.note?`<p class="note mut" style="margin:2px 0">${buRich(s.note)}</p>`:''}${s.table?`<table class="wuc"><tr>${s.table.head.map((h,j)=>`<th${j?' style="text-align:right"':''}>${esc(h)}</th>`).join('')}</tr>${s.table.rows.map(r=>`<tr>${r.map((d,j)=>`<td${j?' style="text-align:right"':''}>${!j&&/^ /.test(d)?'&nbsp;&nbsp;':''}${esc(d.trim())}</td>`).join('')}</tr>`).join('')}</table>`:''}${s.rows.length?`<table class="wuc"><tr><th>Item</th><th>Working</th><th style="text-align:right">Value</th></tr>${s.rows.map(r=>`<tr><td>${buRich(r.sym)}</td><td>${buRich(r.expr)}${r.sub?'<br>= '+buRich(r.sub):''}</td><td style="white-space:nowrap">${esc(r.val)} ${esc(r.unit)}</td></tr>`).join('')}</table>`:''}</div>`}
function buShort(b,c){const r=UEngine.calculate(c||b.c),t=r.steps.find(s=>s.title==='Resistance of each layer');return(t?buStep({...t,note:''}):'')+`<p class="mut" style="margin:2px 0">${r.win?'From the glass, frame and edge values (EN ISO 10077-1).':'Total resistance '+r.RT.toFixed(2)+' m²K/W. I.S. EN ISO 6946'+(r.ground?' and ISO 13370':'')+'.'} The full working is in the PDF, section 7.</p>`}
function buFull(c){const r=UEngine.calculate(c);return`<div class="budr">${UDraw.svg(UDraw.scene(c,{w:760,h:360,labels:'full',fs:12.5}),'Drawing of the build-up')}</div>${r.warn.length?`<p class="note"><b>To check:</b> ${r.warn.map(esc).join(' ')}</p>`:''}${r.steps.map(buStep).join('')}`}
const buHow=b=>`From the build-up "${buName(b)}"${b.c.win?'':' ('+(UEngine.TYPES[b.c.type]||{name:''}).name.toLowerCase()+')'}.`;
function buCalcHtml(){// section 7: floors, roofs, windows and doors with a build-up (walls are with the wall calculations)
 const G=new Map(),FLn=i=>(S.floors[i]||{}).name||'Floor '+(i+1),add=(t,l,U,c)=>{const k=JSON.stringify([t,c]),g=G.get(k)||{t,U,c,L:[]};g.L.push(l);G.set(k,g)};
 gfParts().forEach(x=>{const u=gfUse(x);if(u)add('Ground floor',FLn(x.fl)+', '+x.n+' ('+f2(x.a)+' m²)',u.U,u.c)});xfParts().forEach(x=>{const b=fBu(x.fl,'x',x.k);if(b)add('Floor over an unheated space',FLn(x.fl)+', '+x.n+' ('+f2(x.a)+' m²)',b.U,b.c)});
 IT().forEach(it=>{const b=it.kind==='roof'&&buOn(it,'u');if(b)add('Roof',FLn(it.fl||0)+' '+(it.name||'Roof'),b.U,b.c);if(it.kind==='croof')crSecs(it).forEach(x=>{const q=buOn(x.s,'u');if(q)add('Roof',FLn(it.fl||0)+' '+(it.name||'Custom roof')+', '+x.lbl,q.U,q.c)})});
 S.rooms.forEach(r=>{if(!csIso(r))(r.ops||[]).forEach(o=>{const b=buOn(o,'u');if(b)add(o.type==='door'?'Door':'Window',FLn(r.fl||0)+' '+r.name+' W'+(o.wall+1),b.U,b.c)})});
 if(!G.size)return'';return`<div class="brk"><h3>Floor, roof, window and door U-value calculations</h3><p class="note">Worked out layer by layer to I.S. EN ISO 6946, ISO 13370 for ground floors and EN ISO 10077-1 for windows. Ground floors use the area and exposed perimeter from the plan unless other figures are shown.</p>${[...G.values()].map((g,j)=>`<div class="wug bug"><h4>${j+1}. ${esc(g.t)}: ${esc(buName(g))} \u2014 U = ${esc(g.U.toFixed(2))} W/m²K</h4><p class="note">Applies to: ${esc(g.L.join(', '))}</p>${buFull(g.c)}</div>`).join('')}</div>`}
const gfURows=()=>gfParts().map(x=>{const u=gfUse(x);return[(S.floors[x.fl]||{}).name||'',x.n==='Main dwelling'?'Original dwelling':x.n,f2(x.a),x.e==null?'':f2(x.e),u?u.U.toFixed(2):'',u?buName(u.b)+' (calculated)':'DEAP default']});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-uv],[data-uvx],[data-uvp],[data-uva]');if(!t)return;const d=t.dataset,fl=+d.uf;d.uvp?uvPop(d.uvp):d.uva!=null?uvAlone():d.uvx?uvDrop(d.uvx,d.k,fl):uvGo(d.uv,d.k,fl)});
