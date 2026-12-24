// Solar output from direction, pitch and overshading. Usage: node t135-solar-output.js app/index.html shotdir
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const [,,app,out]=process.argv;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;const T=(n,a,e)=>{const ok=JSON.stringify(a)===JSON.stringify(e);if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,JSON.stringify(a),ok?'':'expected '+JSON.stringify(e))};
await p.goto('file://'+app);await p.waitForFunction(()=>!!window.polygonClipping);
await p.evaluate(()=>{$('#welcome').classList.remove('on');newA({...blank(),year:'1995',front:0,floors:[{name:'Ground floor',h:2.4}],rooms:[{fl:0,name:'Living',h:2.4,pts:[[0,0],[8,0],[8,5],[0,5]],ex:[true,true,true,true],ops:[],rf:{type:'Living room',living:true}}],
 items:[{kind:'roof',fl:0,name:'Main roof',type:RFT[4],poly:[[0,0],[8,0],[8,5],[0,5]],plan:40,area:40,vault:{sh:'symtop',v:{wL:'2.4',aL:'35',t:'2.6',W:'5',len:'8'}},pv:[{type:'PV',n:10,wp:400,sl:'A',shade:'Modest'},{type:'PV',n:4,wp:425,sl:'B'}]}]});F=0;show('edit');fit();all()});
const g=()=>p.evaluate(()=>{const it=IT()[0];return it.pv.map(a=>{const L=pvLayout(it,a),x=pvGen(it,a);return[trueDir(L.s.face),Math.round(L.tilt),x&&[+x.kwp.toFixed(3),Math.round(x.S),x.z,Math.round(x.kWh)]]})});
let r=await g();console.log(JSON.stringify(r));
// totals saved in SEAI's DEAP 4.3 workbook v1.1: OnSiteGen (South, 1 degree) and SWH (SE, 15 degrees)
T('radiation matches the DEAP 4.3 workbook',await p.evaluate(()=>[pvRad('S',1).S.toFixed(4),pvRad('SE',15).S.toFixed(4),pvRad('N',0).S.toFixed(4)]),['939.9289','991.9756','932.7638']);
T('overshading and size applied',await p.evaluate(()=>IT()[0].pv.map(a=>{const x=pvGen(IT()[0],a);return Math.round(x.kWh)===Math.round(.8*x.kwp*pvRad(pvLayout(IT()[0],a).s.face,35).S*({Modest:.8}[a.shade]||1))})),[true,true]);
await p.evaluate(()=>{S.front=180});const r2=await g();T('turning the house 180° swaps the directions',[r2[0][0],r2[1][0]],[r[1][0],r[0][0]]);await p.evaluate(()=>{S.front=0});
T('no panel size gives no output',await p.evaluate(()=>{const it=IT()[0];return pvGen(it,{...it.pv[0],wp:''})}),null);
console.log(await p.evaluate(()=>{const e=deapEntries().find(s=>s.t==='8. Renewables');return JSON.stringify(e.items)}));
console.log(await p.evaluate(()=>IT()[0].pv.map(a=>pvSum(IT()[0],a).replace(/<[^>]+>/g,' ')).join('\n')));
await p.evaluate(()=>openRoofEdit(0));await p.locator('#pvs0').scrollIntoViewIfNeeded();await p.screenshot({path:out+'/pvdlg.png'});await p.click('#rdC');
await p.evaluate(()=>{const h=report({});const w=document.createElement('iframe');w.id='rp';w.style.cssText='position:fixed;inset:0;width:794px;height:1123px;z-index:99999;background:#fff';document.body.appendChild(w);w.srcdoc=h});await p.waitForTimeout(1500);
const f=p.frameLocator('#rp');console.log((await f.locator('body').innerText()).split('\n').filter(l=>/kWh|kWp|output/i.test(l)).join('\n'));
const html=await p.evaluate(()=>report({}));require('fs').writeFileSync(out+'/rep.html',html);const q=await b.newPage();await q.setContent(html);await q.waitForTimeout(800);await q.pdf({path:out+'/rep.pdf',format:'A4',preferCSSPageSize:true,printBackground:true});
T('page errors',errs,[]);console.log(bad?'FAILED '+bad:'ALL PASS');await b.close();process.exit(bad?1:0)})();
