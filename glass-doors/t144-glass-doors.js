// Solar transmittance by year (DEAP Table S9) and French/sliding doors by glass share (DEAP 6.2). node t144-glass-doors.js new.html old.html
const {chromium}=require('/opt/node-tools/node_modules/playwright');const V='/home/user/fabric-survey/app/vendor/';
(async()=>{const b=await chromium.launch();let fail=0;const errs=[],ck=(n,a,e)=>{const ok=JSON.stringify(a)===JSON.stringify(e);if(!ok)fail++;console.log(ok?'ok  ':'FAIL',n,JSON.stringify(a),ok?'':'expected '+JSON.stringify(e))};
const open=async f=>{const p=await b.newPage({viewport:{width:1300,height:1000},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:/,r=>/polygon-clipping/.test(r.request().url())?r.fulfill({path:V+'polygon-clipping.umd.min.js'}):r.abort());await p.goto('file://'+f);await p.waitForFunction(()=>!!window.polygonClipping);await p.evaluate(()=>$('#welcome').classList.remove('on'));return p};
const p=await open(process.argv[2]),o=await open(process.argv[3]);
const set=(p,ops,yr='2005',items=[])=>p.evaluate(([ops,yr,items])=>{newA({...blank(),year:yr,rooms:[{fl:0,name:'Kitchen',h:2.4,pts:[[0,0],[12,0],[12,8],[0,8]],ex:[true,true,true,true],ops}],items});show('edit');all()},[ops,yr,items]);
const win=p=>p.evaluate(()=>deapEntries().find(x=>/2\.6/.test(x.t)).items[0].rows.filter(x=>x[0]!=='Total').map(x=>[x[0],x[4],x[5]]));
const doors=p=>p.evaluate(()=>{const s=deapEntries().find(x=>/2\.5/.test(x.t));return s?s.items[0].rows.map(x=>x[0]):[]});
const W=(g,yr,x={})=>({type:'window',wall:0,pos:2,w:1.2,h:1.2,g,yr,fr:'PVC',...x});
// U-value and g pairs: manual Table S9 examples (p169-170), then Table 6a/6b by unit thickness (guidance Table 17)
for(const [n,w,u,g] of [['double 2002',W('Double','2002'),3.1,'0.76'],['double 2003',W('Double','2003'),3.1,'0.76'],['double 2004',W('Double','2004'),2.2,'0.72'],['double metal 2011',W('Double','2011',{fr:'Aluminium thermal break'}),2.5,'0.72'],['double 2012',W('Double','2012'),2,'0.72'],['triple 2008',W('Triple','2008'),1.7,'0.64'],['triple 2014',W('Triple','2014'),1.5,'0.64'],['single 2012',W('Single','2012'),4.8,'0.85'],['low-e 2006',W('Double low-e','2006'),2.2,'0.72'],['low-e 2000',W('Double low-e','2000'),3.1,'0.76'],['triple 2000',W('Triple','2000'),2.4,'0.68'],
 ['double 16 mm unit 2006',W('Double','2006',{th:'16'}),3.1,'0.76'],['triple 36 mm unit 2006',W('Triple','2006',{th:'36'}),2.1,'0.68'],['low-e 24 mm unit',W('Double low-e','2000',{th:'24'}),2.1,'0.72'],['survey year 2006',W('Double'),2.2,'0.72']]){await set(p,[w],'2006');const r=(await win(p))[0];ck(n,[+r[1],r[2]],[u,g])}
await set(p,[W('Double')],'');ck('no year',(await win(p))[0].slice(1),['3.10','0.76']);
await set(p,[W('Double','2006'),W('Double','2006',{pos:5,th:'20',u:'2.2'})]);ck('same U, different g: two rows',(await win(p)).length,2);
// roof window with a unit thickness
await set(p,[],'2006',[{kind:'roof',id:'r',fl:0,name:'R',type:'Pitched, insulated at ceiling',area:96,poly:[[0,0],[12,0],[12,8],[0,8]],rw:[{n:1,w:.8,h:1,g:'Double',fr:'PVC'},{n:1,w:.8,h:1,g:'Double',fr:'PVC',th:'16'}]}]);ck('roof windows',(await win(p)).map(x=>[+x[1],x[2]]).sort(),[[2.2,'0.72'],[3.1,'0.76']]);
// doors
const D=(dk,gz,x={})=>({type:'door',wall:0,pos:3,w:1.5,h:2.1,dk,gt:'Double',yr:'2005',gz,...x}),Z=(w,h,n)=>[{w,h,n}];
const info=(p,op)=>set(p,[op]).then(()=>p.evaluate(()=>{const r=S.rooms[0],o=r.ops[0],T=tables().Openings[1];return[T[4],Math.round(opU(r,o).U*100)/100]}));
for(const dk of ['french','slide']){const N=dk==='french'?'french door':'sliding door';
 ck(dk+' 50% glass is a door',await info(p,D(dk,Z(.45,1.75,2))),['door',2.6]);ck(dk+' in 2.5 Doors',(await doors(p))[0],'Glazed door, double glazing, 50% glass');
 ck(dk+' 60% exactly is a door',await info(p,D(dk,Z(.5,1.89,2))),['door',2.52]);ck(dk+' 25% glass is a door',(await info(p,D(dk,Z(.5,.79,2))))[0],'door');
 ck(dk+' 65% glass is a window',await info(p,D(dk,Z(.55,1.87,2))),[N,2.2]);ck(dk+' no glass yet is a window',await info(p,D(dk,[])),[N,2.2]);
 ck(dk+' no glass, same as before',await info(o,D(dk,[])),[N,2.2]);ck(dk+' certified',await info(p,D(dk,Z(.45,1.75,2),{u:'1.4'})),['door',1.4])}
ck('guidance example 2.66',(await info(p,D('ext',Z(1,.8,1),{w:.95,h:2})))[1],2.66);
for(const [n,op] of [['ext solid',D('ext',[],{w:.9})],['ext half',D('ext',Z(.5,1,1),{w:.9})],['ext 70%',D('ext',Z(.7,1.9,1),{w:.9})],['full glass',D('glass',[],{w:.9})]])ck(n+' unchanged',await info(p,op),await info(o,op));
// check screen
await set(p,[D('french',[]),D('slide',[],{pos:7})]);ck('check lists them',await p.evaluate(()=>deapCheck().filter(x=>/Glass size/.test(x.t)).map(x=>x.t)),['Glass size not entered on 2 French or sliding doors']);
await set(p,[D('french',Z(.45,1.75,2))]);ck('check clear',await p.evaluate(()=>deapCheck().filter(x=>/Glass size/.test(x.t)).length),0);
const rep=await p.evaluate(()=>report({paged:false}));ck('PDF working',/Glazed door U-values/.test(rep)&&/French door, double glazed/.test(rep),true);
await p.evaluate(()=>{sel={r:0,o:0};uvGo('op')});ck('U-value calculator opens',await p.evaluate(()=>!!document.querySelector('dialog[open]')),true);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
// through the form
await set(p,[D('french',[],{gz:undefined})]);await p.evaluate(()=>{sel={r:0,o:0};selUI()});const T=()=>p.textContent('#edSide');ck('prompt',/Enter the glass sizes above/.test(await T()),true);
await p.click('#edSide [data-a=gzadd]');ck('two panels',await p.inputValue('#edSide [data-f=gzn]'),'2');await p.fill('#edSide [data-f=gzw]','0.45');await p.fill('#edSide [data-f=gzh]','1.75');await p.keyboard.press('Tab');await p.waitForTimeout(200);
const t=await T();ck('form says door',[/Calculated U-value2\.60/.test(t),/30 to 60% glass, DEAP has this French door entered under Doors, with no solar gain/.test(t)],[true,true]);
await p.locator('#edSide [data-f=gzw]').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/w/french.png'});
await p.selectOption('#edSide [data-f=odk]','slide');await p.waitForTimeout(100);ck('sliding keeps the glass',await p.evaluate(()=>S.rooms[0].ops[0].gz),[{w:.45,h:1.75,n:2}]);
console.log(fail?fail+' FAILED':'all passed','errors',errs);process.exitCode=fail||errs.length?1:0;await b.close()})();
