// options keep to the original through edits, undo, reload, separate file, delete; tablet view; switch off
const open=require('./lib.js'),fs=require('fs');(async()=>{const d=fs.readFileSync('/tmp/w/h.json','utf8'),{b,p}=await open('/tmp/w/new.html',{width:1100,height:760});let f=0;const ok=(n,c,x)=>{if(!c)f++;console.log(c?'ok  ':'FAIL',n,x??'')};
await p.evaluate(d=>{document.querySelector('#welcome').classList.remove('on');newA(JSON.parse(d));persist();show('ta')},d);await p.click('[data-tnew]');await p.click('[data-tadd=wall]');
await p.locator('#taS details summary').first().click().catch(()=>{});if(!await p.locator('#taS [data-tel]').first().isVisible())await p.locator('#taS details summary').first().click();
await p.locator('#taS [data-tel]').nth(0).click();await p.locator('#taS [data-tel]').nth(3).click();
await p.evaluate(()=>{for(const[k,v]of[['o.up.0.mm','100'],['o.up.0.lam','0.03'],['o.up.0.loc','External'],['o.name','walls'],['o.v.ch','0']]){const e=document.querySelector(`[data-tf="${k}"]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}});await p.waitForTimeout(600);
let r=await p.evaluate(()=>{const C=taCalc();return{u:S.ta.opts[0].up[0],h:[C.F.hli,C.O[0].F.hli],V:C.O[0].V.ch,txt:document.querySelector('#taU0').innerText}});ok('typed group works out U',/after \(worked out/.test(r.txt)&&r.u.els.length===2,r.txt);ok('chimney goes to 0',r.V===0);ok('HLI drops',r.h[1]<r.h[0],r.h.map(x=>x.toFixed(3)).join(' > '));await p.screenshot({path:'/tmp/w/s-tab.png'});
// edit original with an option present: undo keeps options
await p.click('#taS [data-tav=""]');await p.evaluate(()=>show('edit'));const h1=await p.evaluate(()=>{const u=S.rooms[0];return hliCalc().hli});
await p.evaluate(()=>{S.rooms[0].name='Renamed';persist();refresh()});await p.waitForTimeout(400);ok('correction reaches the option',await p.evaluate(()=>{const X=taBuild(S.ta.opts[0]).X;return X.rooms[0].name==='Renamed'}));
await p.evaluate(()=>document.querySelector('#tools [data-t=undo]').click());await p.waitForTimeout(300);ok('undo keeps the option',await p.evaluate(()=>S.ta&&S.ta.opts.length===1),await p.evaluate(()=>S.rooms[0].name));
ok('undo right after starting keeps the ids',await p.evaluate(()=>S.rooms.every(r=>r.rid)&&taBuild(S.ta.opts[0]).lost.length===0));
// lost element
ok('deleted wall is reported',await p.evaluate(()=>{const id=S.ta.opts[0].up[0].els[0].split('|')[1],s=S.rooms;S.rooms=s.filter(r=>r.rid!==id);const n=taBuild(S.ta.opts[0]).lost.length;S.rooms=s;return n>0}));
// reload from saved text
ok('option survives save and reload',await p.evaluate(()=>{persist();const j=LJ[ID],i=ID;taGo(S.ta.opts[0].id,'edit');load(JSON.parse(j),i);show('edit');return !window.TAV&&S.ta.opts.length===1&&S.ta.opts[0].name==='walls'}));
await p.evaluate(()=>taGo(S.ta.opts[0].id,'dash'));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/w/s-dash.png'});ok('DEAP entries open in option',await p.evaluate(()=>{openDE();const o=!!document.querySelector('dialog[open]');document.querySelectorAll('dialog[open]').forEach(d=>d.close());return o}));
ok('home returns to original',await p.evaluate(()=>{show('home');return !window.TAV&&!/Upgraded/.test(S.name)}));await p.evaluate(()=>show('ta'));
const n0=await p.evaluate(()=>[Object.keys(LJ).length,ID]);await p.click('[data-tsep]');await p.waitForTimeout(500);const n1=await p.evaluate(()=>[Object.keys(LJ).length,ID,S.name,!!S.ta,hliCalc().hli]);ok('separate file',n1[1]!==n0[1]&&/Upgraded/.test(n1[2])&&Math.abs(n1[4]-r.h[1])<1e-6,JSON.stringify([n0,n1]));
ok('original kept beside it',await p.evaluate(i=>{const o=JSON.parse(LJ[i]);return o.ta.opts.length===1&&!/Upgraded/.test(o.name)},n0[1]));
await p.evaluate(i=>{load(JSON.parse(LJ[i]),i);show('ta')},n0[1]);await p.click('[data-tdel]');await p.click('[data-tdel]');ok('delete option',await p.evaluate(()=>S.ta.opts.length===0));ok('hli back',Math.abs(await p.evaluate(()=>hliCalc().hli)-r.h[0])<1e-9);
ok('no errors',p.errs.filter(e=>!/ERR_FILE/.test(e)).length===0,p.errs.join('|'));
await p.evaluate(()=>localStorage.setItem('fs:feat','{"hpta":false}'));await p.reload();await p.waitForFunction(()=>!!window.polygonClipping);await p.waitForTimeout(500);ok('switched off: nothing shows',await p.evaluate(()=>!document.querySelector('#taS')&&!document.querySelector('#dTa')));
ok('switched off: grants tab works',await p.evaluate(d=>{document.querySelector('#welcome').classList.remove('on');newA(JSON.parse(d));show('grants');document.querySelector('#grT3').click();return !document.querySelector('.taadd')&&/What the client wants/i.test(document.querySelector('#grB').innerText)},d));ok('no errors when off',p.errs.filter(e=>!/ERR_FILE/.test(e)).length===0,p.errs.join('|'));
console.log(f,'failed');await b.close()})();
