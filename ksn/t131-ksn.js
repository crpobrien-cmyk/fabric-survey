// KSN tick boxes and quantities PDF. node t131-ksn.js fsk.html vendorDir outDir
const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');const [,,SRC,V,OUT]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;
const ck=(n,a,e)=>{const ok=typeof e==='number'?Math.abs(a-e)<.006:JSON.stringify(a)===JSON.stringify(e);if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,JSON.stringify(a),ok?'':'expected '+JSON.stringify(e))};
await p.route(/^https?:/,r=>{const u=r.request().url();return /polygon-clipping/.test(u)?r.fulfill({path:V+'/polygon-clipping.umd.min.js'}):/paged/.test(u)?r.fulfill({path:V+'/paged.polyfill.min.js',contentType:'text/javascript'}):r.abort()});
await p.goto('file://'+SRC);await p.waitForFunction(()=>!!window.polygonClipping);
const mk=(rooms,x={})=>p.evaluate(([rooms,x])=>{$('#welcome')&&$('#welcome').classList.remove('on');document.querySelectorAll('dialog[open]').forEach(d=>d.close());newA({...blank(),name:'12 Test Road',addr:'Dublin',year:1975,rooms:rooms.map(r=>({fl:0,h:2.5,ex:r.pts.map(()=>true),ops:[],...r})),...x});show('edit')},[rooms,x]);
const sq=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],D=()=>p.evaluate(()=>ksnData()),S=(L,k)=>L.reduce((t,x)=>t+x[k],0);
const FL=wi=>({floors:[{name:'Ground floor',h:2.5,wi,ksn:'cie'}]});
// ---- outside lengths against hand geometry (external 0.3 m, internal 0.1 m)
await mk([{name:'A',pts:sq(0,0,10,8)}],FL('External (EWI)'));ck('one box: outside perimeter 2 x (10.6 + 8.6)',S((await D()).ewi,'ol'),38.4);ck('area = perimeter x 2.5',S((await D()).ewi,'a'),96);
await mk([{name:'A',pts:sq(0,0,10,8).reverse()}],FL('External (EWI)'));ck('same, drawn the other way round',S((await D()).ewi,'ol'),38.4);
await mk([{name:'A',pts:sq(0,0,5,8)},{name:'B',pts:sq(5,0,10,8)}],FL('External (EWI)'));ck('two rooms in line: 2 x (10.7 + 8.6)',S((await D()).ewi,'ol'),38.6);
await mk([{name:'A',pts:sq(0,0,5,8)},{name:'B',pts:sq(5,-2,10,8)}],FL('External (EWI)'));ck('L shape from two rooms: 2 x (10.7 + 10.6)',S((await D()).ewi,'ol'),42.6);
await mk([{name:'A',pts:[[0,0],[6,0],[6,3],[10,3],[10,8],[0,8]]}],FL('External (EWI)'));ck('one L shaped room: 2 x (10.6 + 8.6)',S((await D()).ewi,'ol'),38.4);
await mk([{name:'A',pts:[[0,0],[3,0],[3.5,-.5],[5,-.5],[5.5,0],[10,0],[10,8],[0,8]]}],FL('External (EWI)'));
{const t=.3,k=Math.tan(Math.PI/8)*t,e=[3+t-k,Math.SQRT1_2*1+0,1.5+2*k,Math.SQRT1_2,4.5+t-k,8.6,10.6,8.6];ck('bay with 45 degree sides',S((await D()).ewi,'ol'),e.reduce((a,b)=>a+b,0))}
await mk([{name:'A',pts:sq(0,0,10,8),ex:[true,false,true,true]}],FL('External (EWI)'));ck('semi-d: stops half way through the party wall',S((await D()).ewi,'ol'),10.45*2+8.6);
// ---- all three wall types with openings
const ops=[{type:'window',wall:0,pos:2,w:1.2,h:1.2},{type:'window',wall:0,pos:4,w:1,h:1},{type:'door',wall:2,pos:2.5,w:.9,h:2.1}];
await mk([{name:'A',pts:sq(0,0,5,8),ops},{name:'B',pts:sq(5,0,10,8)}],FL('Cavity fill + internal'));let d=await D();
ck('internal: per room, openings not taken off',[S(d.iwi.filter(x=>x.room==='A'),'a'),S(d.iwi.filter(x=>x.room==='B'),'a')],[45,45]);ck('cavity: + 2 x 0.1 m behind the internal wall',S(d.cwi,'a'),(36+.2)*2.5);ck('no EWI, no windows ticked',[d.ewi.length,d.win.length,d.door.length],[0,0,0]);
// garage wall is semi-exposed: floor tick leaves it out and says so, its own tick counts it
await mk([{name:'A',pts:sq(0,0,5,8)},{name:'Garage',pts:sq(5,0,8,8),uh:1}],FL('Internal (drylining)'));d=await D();ck('garage: only the 3 outside walls',S(d.iwi,'a'),18*2.5);ck('garage: left out list',d.left.length>0,true);
await p.evaluate(()=>{S.rooms[0].wd=[undefined,{wi:'Internal (drylining)',wit:'50',ksn:'i'}]});ck('garage: ticked on the wall itself',S((await D()).iwi,'a'),26*2.5);
// ---- everything through the real screens
await mk([{name:'Kitchen',pts:sq(0,0,5,8),ops,rf:{type:'Kitchen',extr:true,vent:true}},{name:'Bathroom',pts:sq(5,0,10,8),rf:{type:'Bathroom',extr:true},ops:[{type:'door',dk:'french',wall:2,pos:2.5,w:1.5,h:2.1}]}],
 {items:[{kind:'roof',fl:0,name:'Attic',type:'Pitched, insulated at ceiling',ins:'Mineral wool',it:'100',jd:'100',ito:'200',poly:sq(0,0,10,8),plan:80,area:80,rw:[{sec:'C',n:2,w:.78,h:.98}],pv:[{sl:'A',type:'PV',n:8,wp:440,pw:1.13,ph:1.72}],bat:'1',batkwh:'5'},
  {kind:'croof',fl:0,name:'Flat bit',rw:[],secs:[{id:'s1',nm:'Rear',n:1,sh:'rect',L:'3',W:'2',type:'Flat',ins:'PIR / PUR board',it:'120',uc:false}]}]});
const before=await p.evaluate(()=>report({}).replace(/\d\d:\d\d/g,''));
await p.evaluate(()=>{sel=null;all()});const q=s=>p.locator(s);
ck('no KSN on walls until insulation is ticked',await q('#edSide .ksnk').count(),0);
await q('#edSide [data-ins="k:e"]').check();await q('#edSide [data-ins="ks:e"]').check();await q('#edSide [data-ins="t:e"]').fill('100');await p.locator('#edSide .insb').scrollIntoViewIfNeeded();await p.screenshot({path:OUT+'/floor.png'});
ck('floor saved',await p.evaluate(()=>[S.floors[0].wi,S.floors[0].ksn,S.floors[0].wit]),['External (EWI)','e',100]);
// one wall opts out through the wall dialog
await p.evaluate(()=>openWD(1,1));ck('wall dialog shows the floor tick, locked',[await q('#wdIns [data-ins="ks:e"]').isChecked(),await q('#wdIns [data-ins="ks:e"]').isDisabled()],[true,true]);
await q('#wdIns [data-ins=same]').uncheck();await q('#wdIns [data-ins="ks:e"]').uncheck();await p.click('#wdS');ck('wall saved without KSN',await p.evaluate(()=>[S.rooms[1].wd[1].wi,S.rooms[1].wd[1].ksn]),['External (EWI)',null]);d=await D();ck('EWI now without that 8.6 m wall',S(d.ewi,'a'),(38.6-8.6)*2.5);
await p.evaluate(()=>openWD(1,1));await q('#wdIns [data-ins=same]').check();await p.click('#wdS');ck('back to the floor setting',S((await D()).ewi,'a'),38.6*2.5);
// window, then the rest with Select several
await p.evaluate(()=>{sel={r:0,o:0};all()});await q('#sel [data-f=oksn]').check();await p.screenshot({path:OUT+'/window.png'});d=await D();ck('one window',S(d.win,'a'),1.44);
await p.evaluate(()=>{tool='msel';sel=null;all()});await p.click('[data-a=moall][data-k=window]');await p.click('[data-a=moall][data-k=door]');await p.selectOption('#mbksn','y');await p.click('[data-a=moset]');d=await D();ck('all windows and doors',[+S(d.win,'a').toFixed(2),+S(d.door,'a').toFixed(2)],[2.44,5.04]);
// extractors and vents
await p.evaluate(()=>{tool='select';openRF(0)});await q('#rfB [data-rf=kextr]').check();await q('#rfB [data-rf=kvent]').check();await p.selectOption('#rfB [data-rf=nkvent]','2');await q('#rfB [data-rf=kvent]').scrollIntoViewIfNeeded();await p.screenshot({path:OUT+'/room.png'});await p.evaluate(()=>{$('#rfD').close();openRF(1)});await q('#rfB [data-rf=kextr]').check();await p.evaluate(()=>$('#rfD').close());d=await D();ck('extractors, vents',[S(d.ext,'n'),S(d.vent,'n')],[2,2]);
// roof
await p.evaluate(()=>openRoofEdit(0));for(const s of['[data-rd=ksn]','[data-rw=ksn]','[data-pv=ksn]','[data-rd=batksn]'])await q('#rdB '+s).check();await q('#rdB [data-rd=ksn]').scrollIntoViewIfNeeded();await p.screenshot({path:OUT+'/roof.png'});await p.click('#rdOk');
await p.evaluate(()=>openCr(1));await q('#crB [data-cs=ksn]').check();await p.click('#crOk');d=await D();
ck('roof areas',d.roof.map(x=>[x.nm,x.a,x.mm]),[['Attic',80,'100 mm + 200 mm above'],['Flat bit',6,'120 mm']]);ck('roof windows',S(d.win,'a'),2.44+2*.78*.98);ck('solar',[d.pv[0].n,+d.pv[0].kwp.toFixed(2),d.bat[0].kwh],[8,3.52,5]);
await p.evaluate(()=>openRoofEdit(0));ck('roof ticks kept',await q('#rdB .ksnk input:checked').count(),4);await p.evaluate(()=>$('#roD').close());
// PDF, and the fabric report stays free of KSN
await p.click('#bKsn');await p.waitForFunction(()=>/page/.test($('#pvSt').textContent)&&!/Laying/.test($('#pvSt').textContent),null,{timeout:20000});console.log(await p.textContent('#pvSt'));await p.waitForTimeout(400);await p.screenshot({path:OUT+'/preview.png'});await p.click('#pvX');await p.waitForTimeout(200);
const rep=await p.evaluate(()=>report({}));ck('fabric report has no KSN',/KSN/.test(rep),false);
fs.writeFileSync(OUT+'/ksn.html',await p.evaluate(()=>ksnReport({})));
// saved and reopened
const id=await p.evaluate(()=>ID);await p.evaluate(()=>flushBody());await p.evaluate(id=>openA(id),id);await p.waitForTimeout(300);const d2=await D();ck('same after saving and reopening',JSON.stringify(d2)===JSON.stringify(await D())&&S(d2.win,'a')>3&&S(d2.ewi,'a')>96,true);
// conservatory: ticks on its windows survive a save
await p.evaluate(()=>{F=0;openCs([[2,8],[6,8],[6,11],[2,11]])});await p.click('#csOk');await p.evaluate(()=>{const r=S.rooms.find(r=>r.cs);r.ops.forEach(o=>o.ksn=true);openCsEdit(r.cs)});await p.click('#csOk');ck('conservatory ticks kept',await p.evaluate(()=>{const r=S.rooms.find(r=>r.cs);return r.ops.length>1&&r.ops.every(o=>o.ksn)}),true);
await mk([{name:'A',pts:sq(0,0,10,8)}]);ck('nothing ticked message',/Nothing is ticked as KSN/.test(await p.evaluate(()=>ksnReport({}))),true);
// sample PDF: a two-storey semi-detached house with everything ticked
const K={ksn:true},w=(wall,pos,w,h,x)=>({type:'window',wall,pos,w,h,...K,...x}),up=(o)=>({fl:1,h:2.65,...o});
await mk([{name:'Living room',pts:sq(0,0,4,7),ex:[true,true,true,false],ops:[w(0,2,1.8,1.3)],rf:{type:'Living room',vent:true,kvent:true}},{name:'Hall',pts:sq(4,0,6,7),ops:[{type:'door',wall:0,pos:1,w:.95,h:2.1,...K}],rf:{type:'Hall'}},{name:'Kitchen',pts:sq(0,7,6,10.5),ex:[true,true,true,false],ops:[w(2,1.5,1.2,1.1),{type:'door',dk:'french',wall:2,pos:4.2,w:1.6,h:2.1,...K}],rf:{type:'Kitchen',extr:true,kextr:true,vent:true,kvent:true}},
 up({name:'Bedroom 1',pts:sq(0,0,6,4),ex:[true,true,true,false],ops:[w(0,2,1.5,1.2),w(0,4.6,.9,1.2)],rf:{type:'Bedroom',vent:true,kvent:true}}),up({name:'Bedroom 2',pts:sq(0,4,3.6,10.5),ex:[true,true,true,false],ops:[w(2,1.8,1.5,1.2)],rf:{type:'Bedroom',vent:true,kvent:true}}),up({name:'Bathroom',pts:sq(3.6,4,6,10.5),ops:[w(2,1.2,.6,.9)],rf:{type:'Bathroom',extr:true,kextr:true}})],
 {name:'Sample house',addr:'Example only',floors:[{name:'Ground floor',h:2.5,wi:'External (EWI)',wit:100,ksn:'e'},{name:'First floor',h:2.65,wi:'External (EWI)',wit:100,ksn:'e'}],
 items:[{kind:'roof',fl:1,name:'Attic',type:'Pitched, insulated at ceiling',ins:'Mineral wool',it:'100',jd:'100',ito:'200',ksn:true,poly:sq(0,0,6,10.5),plan:63,area:63,pv:[{sl:'B',type:'PV',n:6,wp:440,pw:1.13,ph:1.72,...K}],bat:'1',batkwh:'5',batksn:true}]});
d=await D();ck('sample semi-d, two floors: (6.55 + 6.45 + 11.2) x 2',+S(d.ewi,'ol').toFixed(2),2*((6+.1+.3+.15)+(6+.3+.15)+(7+.1+3.5+.6)));
await p.evaluate(()=>document.querySelector('#bKsn').click());await p.waitForFunction(()=>/^\d+ page/.test($('#pvSt').textContent),null,{timeout:20000});await p.waitForTimeout(300);await p.screenshot({path:OUT+'/preview.png'});
fs.writeFileSync(OUT+'/paged.html',await p.evaluate(()=>report({paged:true})));const n=await b.newPage();await n.route(/^https?:/,r=>r.fulfill({path:V+'/paged.polyfill.min.js',contentType:'text/javascript'}));await n.goto('file://'+OUT+'/paged.html');await n.waitForSelector('.pagedjs_page');await n.waitForTimeout(1500);await n.pdf({path:OUT+'/sample-ksn-quantities.pdf',preferCSSPageSize:true,printBackground:true});
console.log('errors',errs,'fails',bad);await b.close();process.exit(bad||errs.length?1:0)})();
