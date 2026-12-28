// "Insulation seen but not measured" on flat roofs and roofs insulated at the rafters. node t143-roof-seen.js new.html old.html
const {chromium}=require('/opt/node-tools/node_modules/playwright');const V='/home/user/fabric-survey/app/vendor/';
(async()=>{const b=await chromium.launch();let fail=0;const errs=[],ck=(n,a,e)=>{const ok=JSON.stringify(a)===JSON.stringify(e);if(!ok)fail++;console.log(ok?'ok  ':'FAIL',n,JSON.stringify(a),ok?'':'expected '+JSON.stringify(e))};
const open=async f=>{const p=await b.newPage({viewport:{width:900,height:1300}});p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:/,r=>/polygon-clipping/.test(r.request().url())?r.fulfill({path:V+'polygon-clipping.umd.min.js'}):r.abort());await p.goto('file://'+f);await p.waitForFunction(()=>!!window.polygonClipping);
 await p.evaluate(()=>{$('#welcome').classList.remove('on');newA({...blank(),year:'1965',floors:[{name:'Ground floor',h:2.4}],exts:[{id:'x1',name:'Ext',year:'1990'}],rooms:[{fl:0,name:'Kitchen',h:2.4,pts:[[0,0],[4,0],[4,4],[0,4]],ex:[true,true,true,true],ops:[]}],items:[{kind:'croof',fl:0,name:'CR',secs:[{id:'a',sh:'rect',L:'4',W:'3',face:'H'}]}]});show('edit')});return p};
const p=await open(process.argv[2]),o=await open(process.argv[3]);
// every combination without the box is unchanged
const G=()=>{const O=[];for(const type of RFT)for(const ins of RINS.map(x=>x[0]))for(const yr of ['1950','1977','1978','1995','2012'])for(const q of [{},{it:'100'},{it:'100',uc:false},{it:'100',uc:true,jd:'150'},{u:'0.3'}])O.push(roofU({type,ins,yr,...q}).U);return O};
const A=await o.evaluate(G),B=await p.evaluate(G);ck('unticked: '+A.length+' U-values unchanged',JSON.stringify(A)===JSON.stringify(B),true);
const u=x=>p.evaluate(x=>roofU({type:'Flat',seen:true,...x}).U,x);
ck('1965',await u({yr:'1965'}),.49);ck('1977',await u({yr:'1977'}),.49);ck('uses survey year 1965',await u({}),.49);
ck('1978',await u({yr:'1978'}),.49);ck('1995',await u({yr:'1995'}),.4);ck('2012',await u({yr:'2012'}),.22);ck('1990 extension on 1965 house',await p.evaluate(()=>roofU({type:'Flat',seen:true,xe:'x1'}).how),'No thickness entered, so the DEAP Table S5 default for age band G (year 1990) applies. Insulation was seen, but from 1978 onwards Table S3c keeps the age band default.');
ck('none wins',await u({yr:'1965',ins:'None'}),2.3);ck('certified wins',await u({yr:'1965',u:'0.2'}),.2);ck('calculated wins',await u({yr:'1965',it:'100',ins:'PIR / PUR board'}),await p.evaluate(()=>roofU({type:'Flat',yr:'1965',it:'100',ins:'PIR / PUR board'}).U));
ck('rafters 1965',await u({yr:'1965',type:'Pitched, insulated at rafters'}),.49);ck('rafters 1995',await u({yr:'1995',type:'Pitched, insulated at rafters'}),.4);ck('vaulted 1965',await u({yr:'1965',type:'Vaulted ceiling'}),.49);ck('ceiling level ignores it',await u({yr:'1965',type:'Pitched, insulated at ceiling'}),2.3);
ck('no year',await p.evaluate(()=>{const y=S.year;S.year='';const r=roofU({type:'Flat',seen:true});S.year=y;return[r.U,r.how]}),[.49,'Insulation seen on site and no year entered, so a pre-1978 roof is assumed: DEAP Table S3c gives 0.49. Enter the year it was built. Keep a photo as evidence.']);
// roof dialog
const q=k=>`#rdB [data-rd=${k}]`,U=()=>p.textContent('#rdU b');
await p.evaluate(()=>openRoof([[0,0],[4,0],[4,4],[0,4]]));ck('box not on pitched',await p.locator(q('seen')).count(),0);
await p.selectOption(q('type'),'Pitched, insulated at rafters');await p.check(q('seen'));ck('rafters in dialog',await U(),'0.49 W/m²K');await p.uncheck(q('seen'));await p.selectOption(q('type'),'Flat');ck('before',await U(),'2.30 W/m²K');await p.check(q('seen'));ck('ticked',await U(),'0.49 W/m²K');await p.screenshot({path:'/tmp/w/s1.png'});
await p.selectOption(q('ins'),'None');ck('box hidden for None',await p.locator(q('seen')).count(),0);await p.selectOption(q('ins'),'Mineral wool');ck('still ticked',await p.isChecked(q('seen')),true);
await p.uncheck(q('seen'));ck('unticked',await U(),'2.30 W/m²K');await p.check(q('seen'));await p.fill(q('name'),'Flat1');await p.click('#rdOk');
const row=()=>p.evaluate(()=>tables().Roofs.filter(x=>x[1]==='Flat1').map(x=>x.slice(11,13)));ck('table',await row(),[[.49,'DEAP default (insulation seen)']]);
ck('saved and reopened',await p.evaluate(()=>{openRoofEdit(IT().findIndex(x=>x.name==='Flat1'));const c=$('#rdB [data-rd=seen]').checked;$('#rdOk').click();return c}),true);
// custom roof section
await p.evaluate(()=>openCr(0));const c=`#crB [data-cs=seen]`;ck('custom before',await p.textContent('#crU b'),'2.30 W/m²K');await p.check(c);ck('custom ticked',await p.textContent('#crU b'),'0.49 W/m²K');await p.screenshot({path:'/tmp/w/s2.png'});await p.click('#crOk');
ck('custom saved',await p.evaluate(()=>[crSecs(IT()[0])[0].ru.U,IT()[0].secs[0].seen]),[.49,true]);
const rep=await p.evaluate(()=>{const h=report({});return[h.includes('DEAP default (insulation seen)'),JSON.stringify(deapCheck()).includes('Table S3c default (0.49)')]});ck('PDF and check screen',rep,[true,true]);
// crawl space at the rafters and sun room roof
const cw=await p.evaluate(()=>{S.floors.push({name:'First floor',h:2.4});S.rooms.push({fl:1,name:'Bed',h:2.4,pts:[[0,1],[4,1],[4,3],[0,3]],ex:[true,true,true,true],ops:[]});IT().push({kind:'roof',fl:1,name:'RIR',type:RFT[4],rir:true,rira:true,uc:false,cruc:false,crp:'raf',poly:[[0,1],[4,1],[4,3],[0,3]],plan:8,area:8,vault:{sh:'sym',v:{wL:'1.2',aL:'40',W:'2',len:'4'}}});openRoofEdit(IT().length-1);return crawl(RD.it).ru.U});ck('crawl before',cw,2.3);
await p.check('#rdB [data-rd=crseen]');ck('crawl ticked',await p.evaluate(()=>crawl(RD.it).ru.U),.49);console.log(await p.textContent('#crw'));await p.screenshot({path:'/tmp/w/s3.png'});await p.selectOption('#rdB [data-rd=crp]','');ck('crawl box not at ceiling',[await p.locator('#rdB [data-rd=crseen]').count(),await p.evaluate(()=>crawl(RD.it).ru.U)],[0,2.3]);await p.evaluate(()=>$('#roD').close());
ck('sun room',await p.evaluate(()=>[csRoofU({mode:'sun',yr:'1970',seen:true}).U,csRoofU({mode:'sun',yr:'1970'}).U]),[.49,2.3]);
console.log('errors',errs,'fails',fail);await b.close();process.exit(fail||errs.length?1:0)})();
