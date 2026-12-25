// My boilers. Usage: node t140-my-boilers.mjs app/index.html sync.mjs shotdir
import {createRequire} from 'module';const require=createRequire(import.meta.url);
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const [,,app,fnp,out]=process.argv;
const stores={};globalThis.__fsGetStore=({name})=>{const s=stores[name]||(stores[name]=new Map());return{get:async(k,o)=>{const v=s.get(k);return v==null?null:o&&o.type==='json'?JSON.parse(v):v},set:async(k,v)=>{s.set(k,v)},setJSON:async(k,v)=>{s.set(k,JSON.stringify(v))},delete:async k=>{s.delete(k)},getMetadata:async k=>s.has(k)?{metadata:{}}:null}};
process.env.SYNC_KEY='k';const fn=(await import(fnp)).default;
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});let bad=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x));if(!c)bad++};
async function dev(){const c=await b.newContext({viewport:{width:1100,height:1000}}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.route('https://fake.netlify.app/**',async r=>{const q=r.request(),res=await fn(new Request(q.url(),{method:q.method(),headers:q.headers(),body:/GET|HEAD|OPTIONS/.test(q.method())?undefined:q.postData()}));const h={};res.headers.forEach((v,k)=>h[k]=v);await r.fulfill({status:res.status,headers:h,body:await res.text()})});
 await p.goto('file://'+app);await p.waitForFunction(()=>!!window.polygonClipping);
 await p.evaluate(()=>{$('#welcome').classList.remove('on');localStorage.setItem('fs:sync',JSON.stringify({url:'https://fake.netlify.app',key:'k'}))});
 p.fresh=()=>p.evaluate(()=>{newA();show('dash');heatRender();let e=$('#heatF');while(e){if(e.tagName==='DETAILS')e.open=true;if(getComputedStyle(e).display==='none')e.style.display='block';e=e.parentElement}});
 p.set=(k,v)=>p.evaluate(([k,v])=>{const e=document.querySelector(`#forms [data-hk="${k}"]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));if(e.isConnected)e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);
 p.mine=()=>p.evaluate(()=>myList());p.h=()=>p.evaluate(()=>({...S.heat}));p.opts=l=>p.evaluate(l=>[...document.querySelectorAll('#dl_'+l+' option')].map(o=>o.value),l);return p}
const p=await dev();let r,h;
await p.fresh();ok('hint when blank',/keeps it for next time/.test(await p.textContent('#myN')));
await p.set('sys','Oil boiler');await p.set('mk','Trianco');r=await p.mine();ok('make alone not saved',!r.length,r);
await p.set('md','Euro');await p.set('md','Eurostar 100');r=await p.mine();ok('finishing the name replaces it',r.length===1&&r[0].md==='Eurostar 100'&&r[0].c==='oil',r);
await p.set('q','WH90');await p.set('kw','26');await p.set('eff','85.4');await p.set('harp','H77');await p.set('cond','No');await p.set('comb','Yes');
r=await p.mine();ok('one entry with all details',r.length===1&&r[0].q==='WH90'&&r[0].kw==='26'&&r[0].eff===85.4&&r[0].s==='HARP database'&&r[0].harp==='H77'&&r[0].cond==='No'&&r[0].comb==='Yes',r);
ok('note and count',/Saved in My boilers/.test(await p.textContent('#myN'))&&/\(1\)/.test(await p.textContent('#myB')));
await p.evaluate(()=>$('#myB').scrollIntoView({block:'center'}));await p.screenshot({path:out+'/saved.png'});
await p.reload();await p.waitForFunction(()=>!!window.polygonClipping);await p.evaluate(()=>$('#welcome').classList.remove('on'));
await p.fresh();ok('not offered for gas',!(await p.opts('mk')).includes('Trianco'));
await p.set('sys','Oil boiler');ok('make offered for oil after a restart',(await p.opts('mk')).includes('Trianco'));
await p.set('mk','Trianco');ok('model offered',(await p.opts('md')).join()==='Eurostar 100',await p.opts('md'));
await p.set('md','Eurostar 100');h=await p.h();ok('details fill in',h.q==='WH90'&&h.kw==='26'&&h.eff==='85.4'&&h.effs==='HARP database'&&h.harp==='H77'&&h.cond==='No'&&h.comb==='Yes',h);
r=await p.mine();ok('picking adds nothing',r.length===1,r);
await p.set('md','Contractor 50');h=await p.h();ok('another boiler: old details cleared',!h.kw&&!h.harp&&!h.q&&!h.cond&&h.effs==='DEAP default',h);
r=await p.mine();ok('second boiler saved without the first one\'s details',r.length===2&&r.some(x=>x.md==='Contractor 50'&&!x.kw&&!x.eff&&!x.q)&&r.some(x=>x.md==='Eurostar 100'&&x.kw==='26'),r);
await p.set('md','Redfyre 70');r=await p.mine();ok('a different model does not replace the last',r.length===3,r);
// corrected figure
await p.fresh();await p.set('sys','Oil boiler');await p.set('mk','trianco');await p.set('md','eurostar 100');await p.set('eff','86');r=await p.mine();ok('newer figure kept, still one entry',r.length===3&&r.find(x=>/eurostar/i.test(x.md)).eff===86,r);
// built-in list
await p.fresh();const n0=(await p.mine()).length;await p.set('mk','Ideal');await p.set('md','Logic+');await p.set('eff','89');r=await p.mine();ok('listed boiler not saved again',r.length===n0,r);
await p.set('q','C24');r=await p.mine();ok('new size of a listed boiler saved',r.length===n0+1&&r.some(x=>x.q==='C24'),r);
await p.fresh();await p.set('mk','Ideal');await p.set('md','Logic+');h=await p.h();ok('new size offered, not forced',!h.q&&(await p.opts('q')).includes('C24'),h);await p.set('q','C24');h=await p.h();ok('size brings its efficiency',h.eff==='89',h);
// other systems
await p.fresh();const n1=(await p.mine()).length;await p.set('sys','Air-to-water heat pump');await p.set('mk','Acme');await p.set('md','HP9');ok('heat pump not saved, no button',(await p.mine()).length===n1&&!await p.$('#myB')&&/Not in the product list/.test(await p.textContent('#myN')));
await p.set('sys','Gas boiler');ok('switching system does not save it',(await p.mine()).length===n1);
await p.fresh();await p.set('mk','Acme');await p.set('md','Oily');await p.set('sys','Oil boiler');r=await p.mine();ok('system chosen last: moves to oil',r.find(x=>x.md==='Oily').c==='oil',r);await p.set('sys','Air-to-water heat pump');ok('or drops out',!(await p.mine()).some(x=>x.md==='Oily'));
// opened assessment
await p.evaluate(()=>newA({...blank(),heat:{sys:'Gas boiler',mk:'Potterton',md:'Profile 60',kw:'17'}}));r=await p.mine();ok('learnt from an opened assessment',r.some(x=>x.md==='Profile 60'&&x.kw==='17'),r);
// sync
const q=await dev();await p.evaluate(()=>syncAll(true));await q.evaluate(()=>syncAll(true));r=await q.mine();const pm=await p.mine();ok('second device gets them',r.length===pm.length&&r.length>3,r);
ok('not listed as an assessment',!(await q.evaluate(()=>idx().some(e=>/boiler/.test(e.id)))));
await q.fresh();await q.set('sys','Oil boiler');await q.set('mk','Trianco');await q.set('md','Eurostar 100');h=await q.h();ok('details fill in on the second device',h.kw==='26'&&h.eff==='86',h);
await q.evaluate(()=>{$('#myB').scrollIntoView({block:'center'});myDlg()});await q.screenshot({path:out+'/list.png'});
const n2=r.length;await q.click('#myD [data-myr*="contractor"]');ok('remove',(await q.mine()).length===n2-1);await q.click('#myD [data-myx]');
await q.evaluate(()=>syncAll(true));await p.evaluate(()=>syncAll(true));ok('removed on the first device too',!(await p.mine()).some(x=>x.md==='Contractor 50'));
await p.evaluate(()=>newA({...blank(),heat:{sys:'Oil boiler',mk:'Trianco',md:'Contractor 50'}}));ok('opening an old survey does not bring it back',!(await p.mine()).some(x=>x.md==='Contractor 50'));
await p.fresh();await p.set('sys','Oil boiler');await p.set('mk','Trianco');await p.set('md','Contractor 50');ok('typing it again does',(await p.mine()).some(x=>x.md==='Contractor 50'));
await p.route('https://fake.netlify.app/**op=boilers**',r=>r.fulfill({status:400,headers:{'access-control-allow-origin':'*'},body:'{"error":"unknown request"}'}));await p.evaluate(()=>{show('home');return syncAll(true)});ok('assessments still sync if the boilers fail',/Synced .*My boilers could not/.test(await p.textContent('#hsy')),await p.textContent('#hsy'));
ok('no page errors',!p.errs.length&&!q.errs.length,[p.errs,q.errs]);console.log(bad?bad+' FAILED':'ALL PASS');await b.close();process.exit(bad?1:0);
