// Big boiler list. Usage: node t141-boiler-list.mjs app/index.html shotdir (app/data/boilers.js beside it)
import {createRequire} from 'module';const require=createRequire(import.meta.url);
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const [,,app,out]=process.argv;let bad=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x));if(!c)bad++};
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),c=await b.newContext({viewport:{width:1100,height:1000}}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
const start=async()=>{await p.goto('file://'+app);await p.waitForFunction(()=>!!window.polygonClipping);await p.waitForFunction(()=>!BLW);await p.evaluate(()=>$('#welcome').classList.remove('on'))};
const fresh=()=>p.evaluate(()=>{newA();show('dash');heatRender();let e=$('#heatF');while(e){if(e.tagName==='DETAILS')e.open=true;if(getComputedStyle(e).display==='none')e.style.display='block';e=e.parentElement}});
const set=(k,v)=>p.evaluate(([k,v])=>{const e=document.querySelector(`#forms [data-hk="${k}"]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));if(e.isConnected)e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);
const rows=()=>p.$$eval('#blL [data-blp]',a=>a.map(x=>x.innerText.replace(/\s+/g,' ')));
const h=()=>p.evaluate(()=>({...S.heat})),find=async(q,f)=>{await p.click('[data-hsa="find"]');if(f!=null)await p.click(`[data-blf="${f}"]`);await p.fill('#blQ',q);await p.waitForTimeout(170);return rows()};const close=()=>p.click('[data-blx]');let r;
await start();ok('list loaded',await p.evaluate(()=>BL.length)===5857);
await fresh();r=await find('');ok('opens on gas',/^3,\d\d\d boilers, showing the first 40/.test(await p.textContent('#blN')),await p.textContent('#blN'));
const t=await p.evaluate(()=>{const a=performance.now();for(const q of['g','greenstar','30cdi','grant vortex 26'])blFind(q,'');return(performance.now()-a)/4});ok('search takes '+t.toFixed(1)+' ms',t<60);
await close();r=await find('worcester bosch greenstar 30cdi');ok('finds Greenstar 30CDi',r.length>0&&r.every(x=>/greenstar/i.test(x)),r);await p.screenshot({path:out+'/find.png'});await close();
r=await find('grant vortex');ok('oil boiler under gas: hint',!r.length&&/under All/.test(await p.textContent('#blN')),await p.textContent('#blN'));await p.click('[data-blf=""]');ok('then shown under All',(await rows()).length>0);await close();
await find('qqzz');ok('no match message',/type the make and model/.test(await p.textContent('#blN')));await close();
// choose by index number
const row=await p.evaluate(()=>BL.find(x=>x.c==='oil'&&x.cond==='No'&&x.comb==='Yes'&&x.eff&&/^\d+$/.test(x.kw)&&x.q));
r=await find(row.harp,'');ok('index number finds one',r.length===1,r);await p.click('#blL [data-blp]');r=await h();
ok('choosing sets everything',r.sys==='Oil boiler'&&r.fuel==='Heating oil'&&r.mk===row.mk&&r.md===row.md&&r.q===row.q&&r.kw===row.kw&&r.harp===row.harp&&r.cond==='No'&&r.comb==='Yes'&&+r.eff===row.eff&&r.effs==='UK boiler list 2012, check on HARP',[row,r]);
ok('told to check HARP',/Check it on HARP/.test(await p.textContent('#effN')));await p.evaluate(()=>$('#effN').scrollIntoView({block:'end'}));await p.screenshot({path:out+'/chosen.png'});
ok('DEAP check mentions it',await p.evaluate(()=>JSON.stringify(deapCheck()).includes('2012 UK boiler list')));
await set('effs','HARP database');r=await h();ok('confirming on HARP keeps the figure',+r.eff===row.eff&&r.effs==='HARP database',r);
await set('eff','77.7');ok('typed figure kept for this index number',await p.evaluate(k=>myAll()['#'+k].eff===77.7&&!myList().length,row.harp));
await fresh();r=await find(row.harp,'');ok('search shows my figure',/77\.7%.*your figure/.test(r[0]),r);await p.click('#blL [data-blp]');r=await h();ok('my figure used next time',r.eff==='77.7'&&r.effs==='HARP database',r);
// no figure, and switching boiler
const nf=await p.evaluate(()=>BL.find(x=>x.c==='gas'&&!x.eff&&!x.kw));await find(nf.harp,'');await p.click('#blL [data-blp]');r=await h();ok('no figure: DEAP default, last boiler details gone',r.sys==='Gas boiler'&&r.fuel==='Mains gas'&&r.effs==='DEAP default'&&r.eff==='83'&&!r.kw&&r.harp===nf.harp,r);
await set('eff','90.4');r=await p.evaluate(k=>myAll()['#'+k],nf.harp);ok('typed one kept',r&&r.eff===90.4&&r.s==='HARP database',r);
// typing in the boxes
await fresh();const g=await p.evaluate(()=>{const n={};BL.filter(x=>x.c==='gas'&&x.md==='Greenstar').forEach(x=>(n[x.mk]=n[x.mk]||[]).push(x));return Object.values(n).sort((a,b)=>b.length-a.length)[0]});
await set('mk',g[0].mk);await set('md','Greenstar');r=await h();ok('many sizes: nothing guessed',!r.q&&!r.kw&&!r.harp&&r.effs==='DEAP default',r);
const v=g.find(x=>x.q&&x.kw&&x.eff);await set('q',v.q);r=await h();ok('choosing the size fills in',r.kw===v.kw&&r.harp===v.harp&&+r.eff===v.eff,[v,r]);ok('listed boiler not in My boilers',!(await p.evaluate(()=>myList().length)));
await set('q','Zed 99');r=await h();ok('a new size: old details go, saved to My boilers',!r.kw&&!r.harp&&r.effs==='DEAP default'&&await p.evaluate(()=>myList().length===1&&myList()[0].q==='Zed 99'&&!myList()[0].kw),r);
await fresh();r=await find('zed 99');ok('My boilers come up in the search',r.length===1&&/My boilers/.test(r[0]),r);await close();
await fresh();await set('mk',row.mk);await set('md',row.md);await set('q',row.q);await set('sys','Oil boiler');r=await h();ok('system chosen last fills it in',r.kw===row.kw&&r.eff==='77.7'&&!(await p.evaluate(m=>myList().some(x=>x.md===m),row.md)),r);
// same name, gas and LPG
const tw=await p.evaluate(()=>{const m={};for(const x of BL){const k=x.mk+'|'+x.md+'|'+x.q;(m[k]=m[k]||{})[x.c]=x}return Object.values(m).find(x=>x.gas&&x.lpg&&x.gas.eff&&x.lpg.eff&&x.gas.eff!==x.lpg.eff)});
if(tw){await fresh();await set('mk',tw.gas.mk);await set('md',tw.gas.md);await set('q',tw.gas.q);r=await h();const e1=+r.eff;await set('sys','LPG boiler');r=await h();ok('gas and LPG versions kept apart',e1===tw.gas.eff&&+r.eff===tw.lpg.eff&&r.harp===tw.lpg.harp,[tw,e1,r])}else console.log('--   no gas/LPG pair with different figures');
// an old survey, heat pumps
await p.evaluate(()=>newA({...blank(),heat:{sys:'Oil boiler',mk:'Acme',md:'Old one',eff:'81',effs:'HARP database'}}));r=await h();ok('old survey unchanged',r.eff==='81'&&r.effs==='HARP database',r);
await fresh();await set('sys','Air-to-water heat pump');ok('heat pump lists have no boilers',!await p.$('[data-hsa="find"]')&&!(await p.$$eval('#dl_mk option',a=>a.map(o=>o.value))).includes('Trianco'));
// phone-sized screen
await p.setViewportSize({width:380,height:760});await fresh();await find('vaillant ecotec');ok('fits a phone',await p.evaluate(()=>$('#blD').getBoundingClientRect().right<=380&&$('#blL').scrollWidth<=$('#blL').clientWidth+1));await p.screenshot({path:out+'/phone.png'});await close();
// list missing
await p.route('**/data/boilers.js',r=>r.abort());await start();await fresh();r=await find('grant vortex','');ok('list missing: short list and a note',r.length>0&&/could not be loaded/.test(await p.textContent('#blN')),r);
ok('no page errors',!errs.length,errs);console.log(bad?bad+' FAILED':'ALL PASS');await b.close();process.exit(bad?1:0);
