# Room in roof approximation: DEAP heat loss area in the roofs, HLI and working; warning for the ceiling beside an unticked room in roof.
# python3 rir146.py in.html out.html   (in = heat-pump-ta/fs.html or later)
import sys
s=open(sys.argv[1],encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# 1 area formula, DEAP Manual Appendix S: Arr = Frr + 11 x sqrt(Frr/1.5), Frr = total floor area entered in DEAP as room in roof
rep("function crawl(it){if(","""// Room in roof approximation (DEAP Manual Appendix S): heat loss area of all walls and roof = Frr + 11 x sqrt(Frr / 1.5), on the total room in roof floor area as entered in DEAP.
// Roof windows and other openings are not taken off. With more than one ticked roof the total is shared by floor area.
function rirArr(C){C=C||calc();const L=IT().filter(it=>it.kind==='roof'&&it.type===RFT[4]&&it.rir&&it.rira).map(it=>({it,F:0}));
 S.rooms.forEach((r,ri)=>{if(csIso(r))return;const x=L.find(x=>x.it===C[ri].roof);if(x)x.F+=C[ri].area+iwAllow(r,ri,C[ri]).a});
 L.forEach(x=>{if(!(x.F>0))x.F=x.it.plan!=null?+x.it.plan:+x.it.area||0});const F=L.reduce((t,x)=>t+x.F,0),A=F>0?F+11*Math.sqrt(F/1.5):0;L.forEach(x=>{x.A=F>0?A*x.F/F:0});return{L,F,A}}
const rirA1=(it,C)=>(rirArr(C).L.find(x=>x.it===it)||{}).A||0;
// Ceiling of the floor below beside an unticked room in roof, with no room or roof over it: [{b,a}]
function rirGap(){const pc=window.polygonClipping,out=[];if(!pc)return out;const I=IT().filter(it=>it.kind==='roof'&&it.type===RFT[4]&&it.rir&&it.poly&&it.poly.length>2&&(it.fl||0)>0);
 [...new Set(I.map(it=>it.fl||0))].forEach(f=>{const b=f-1,here=I.filter(it=>(it.fl||0)===f);if(here.some(it=>it.rira))return;if(IT().some(x=>x.kind==='croof'&&!x.poly&&(x.fl||0)===b))return;
  const ok=p=>p&&p.length>2,R=S.rooms.filter(r=>(r.fl||0)===b&&!csIso(r)&&!r.cs&&ok(r.pts)&&S.rooms.concat(here.map(h=>({fl:f,pts:h.poly}))).some(q=>(q.fl||0)===f&&ok(q.pts)&&areaMP(pc.intersection([ringOf(r.pts)],[ringOf(q.pts)]))>.05)),
   top=S.rooms.filter(r=>(r.fl||0)===f&&ok(r.pts)).map(r=>r.pts).concat(here.map(h=>h.poly),IT().filter(x=>(x.kind==='roof'||x.kind==='croof')&&ok(x.poly)&&(x.fl||0)===b).map(x=>x.poly));
  if(!R.length)return;try{const a=areaMP(pc.difference(pc.union(...R.map(r=>[ringOf(r.pts)])),pc.union(...top.map(p=>[ringOf(p)]))));if(a>2)out.push({b,f,a})}catch(e){}});return out}
function crawl(it){if(""")
# 2 roofs table (feeds the PDF, Excel, DEAP entries, HLI, ratings, heat pump options)
rep("'Room in roof (approximation)','Floor area covered','','',r2(it.plan!=null?it.plan:+it.area||0),'','',","'Room in roof (approximation)','Walls and roof (DEAP formula)','','',r2(rirA1(it,C)),'',r2(rirA1(it,C)),")
# 3 HLI: the room in roof row of the floor entries is not a heat loss floor
rep("ty=String(r[2]);if(!a)return;\n   if(/Heated basement/","ty=String(r[2]);if(!a||ty==='Room in roof')return;\n   if(/Heated basement/")
# 4 DEAP entries note
rep("rows,rows.length?['Total','',r2(ra),'','','']:null)])}","rows,rows.length?['Total','',r2(ra),'','','']:null),...(x=>x.F>0?[note('Room in roof (approximation): DEAP works out this area itself from the room in roof floor area in 2.1 Floors, '+r2(x.F)+' + 11 \\u00d7 \\u221a('+r2(x.F)+' \\u00f7 1.5) = '+r2(x.A)+' m\\u00b2. It covers all the walls and roof of the room in roof, with no windows taken off. Choose \"Room in roof insulated on side\".')]:[])(rirArr())])}")
# 5 roof pop-up text
rep("Exports show only the floor area this roof covers. The walls and roof sections of the rooms under it are left out.</p>'","Heat loss area by the DEAP formula: '+(x=>{const F=x?x.F:it.plan!=null?+it.plan:+it.area||0,A=x?x.A:F+11*Math.sqrt(F/1.5);return f2(F)+' m\\u00b2 of floor gives '+f2(A)+' m\\u00b2 of walls and roof'})(RD.i!=null?rirArr().L.find(q=>q.it===IT()[RD.i]):null)+'. It is used in the HLI and the exports in place of the measured walls and roof sections. Windows are still counted.</p>'")
# 6 working in section 7 of the PDF
rep("if(!G.size&&!CW.length)return'';let n=0;const W=' W/m\\u00b2K';","const RA=rirArr();if(!G.size&&!CW.length&&!(RA.F>0))return'';let n=0;const W=' W/m\\u00b2K';\n const raH=RA.F>0?(n++,`<div class=\"wug\"><h4>${n}. Room in roof (approximation): heat loss area ${esc(f2(RA.A))} m\\u00b2</h4><p class=\"note\">DEAP Manual Appendix S. The area stands for all the walls and roof of the room in roof; openings are not taken off.</p>${ruStepT([['Room in roof floor area (Frr)',RA.L.map(x=>FLn(x.it.fl||0)+' '+(x.it.name||'Roof')+(RA.L.length>1?' '+f2(x.F)+' m\\u00b2':'')).join(' + '),f2(RA.F)+' m\\u00b2'],['Heat loss area (Arr)',`Frr + 11 \\u00d7 \\u221a(Frr \\u00f7 1.5) = ${f2(RA.F)} + 11 \\u00d7 \\u221a(${f2(RA.F)} \\u00f7 1.5)`,f2(RA.A)+' m\\u00b2'],...(RA.L.length>1?RA.L.map(x=>['Share of '+(x.it.name||'Roof'),`${f2(RA.A)} \\u00d7 ${f2(x.F)} \\u00f7 ${f2(RA.F)}`,f2(x.A)+' m\\u00b2']):[])])}</div>`):'';")
rep("${cwH}${rH}</div>`}","${raH}${cwH}${rH}</div>`}")
# 7 Check before DEAP
rep("'Top-floor rooms and single-storey parts need a roof drawn over them');","'Top-floor rooms and single-storey parts need a roof drawn over them');\n  rirGap().forEach(g=>add(G2,M,FN(g.b)+': about '+f2(g.a)+' m\\u00b2 of ceiling beside the room in roof has no roof over it',{fl:g.b},'Its heat loss is left out, so the HLI is too low. Draw a roof over it on this floor'));")
open(sys.argv[2],'w',encoding='utf8').write(s)
# 8 several rooms in roof on one floor: the crawl space leaves out all of them, and is shared between the ticked ones instead of counted once for each
rep("OR=crOther(b),oth=OR.a,a=Math.max(0,below-cov-oth),","OR=crOther(b),OI=IT().filter(x=>x.kind==='roof'&&x.type===RFT[4]&&x.rir&&(x.fl||0)===fl&&(it.id!=null&&x.id!=null?x.id!==it.id:x!==it&&JSON.stringify(x.poly)!==JSON.stringify(it.poly))),pa=x=>x.plan!=null?+x.plan:+x.area||0,oth=OR.a+OI.reduce((t,x)=>t+pa(x),0),shr=OI.filter(x=>x.rira&&!x.crx).reduce((t,x)=>t+pa(x),0),sh=!it.crx&&shr>0&&cov>0?cov/(cov+shr):1,a=Math.max(0,below-cov-oth)*sh,")
rep("return{fl,b,below,cov,oth,on:OR.names,a,","return{fl,b,below,cov,oth,sh,on:OR.names.concat(OI.map(x=>x.name||'Room in roof')),a,")
rep("` − other roofs on the ${c.bn.toLowerCase()} ${f2(c.oth)} m² (${esc(c.on.join(', '))})`:''} = ${f2(c.a)} m²","` − other roofs ${f2(c.oth)} m² (${esc(c.on.join(', '))})`:''}${c.sh<1?`, shared with the other rooms in roof by floor area (${Math.round(c.sh*1000)/10}%)`:''} = ${f2(c.a)} m²")
rep("`Drawn over the ${c.bn.toLowerCase()} (${c.on.join(', ')})`","c.on.join(', ')")
rep("${c.below<c.cov+c.oth?' (below zero, so 0)':''}`,f2(c.a)+","${c.below<c.cov+c.oth?' (below zero, so 0)':''}${c.sh<1?`, \\u00d7 ${Math.round(c.sh*1000)/10}% (shared with the other rooms in roof by floor area)`:''}`,f2(c.a)+")
open(sys.argv[2],'w',encoding='utf8').write(s)
# 9 Colin 2027-01-01: the HLI, and everything worked out from it or from the roof measurements, always uses the full room in roof measurements.
#   Only the survey PDF, Excel and the DEAP entries follow the approximation tick box. rirFull(fn) runs fn with full measurements.
rep("function rirArr(C){","""var RIRF=false;function rirFull(fn){const p=RIRF;RIRF=true;try{return fn()}finally{RIRF=p}}
const rirMeas=it=>{try{return!!(it.vault&&vSolve(it.vault.sh,it.vault.v).ok)}catch(e){return false}};
// is the approximation used for this roof right now? In full mode only when there are no vault measurements to use instead
const rirAp=it=>!!(it&&it.type===RFT[4]&&it.rir&&it.rira&&!(RIRF&&rirMeas(it)));
function rirArr(C){""")
rep("filter(it=>it.kind==='roof'&&it.type===RFT[4]&&it.rir&&it.rira).map(it=>({it,F:0}))","filter(it=>it.kind==='roof'&&rirAp(it)).map(it=>({it,F:0}))")
rep("apx=!!(rf&&rf.type===RFT[4]&&rf.rir&&rf.rira),kg=rf&&rf.type===RFT[4]&&rf.rir&&!rf.rira&&rf.vault?","apx=rirAp(rf),kg=rf&&rf.type===RFT[4]&&rf.rir&&!apx&&rf.vault?")
rep("const rApx=c=>{const rf=c.roof;return!!(rf&&rf.type===RFT[4]&&rf.rir&&rf.rira)};","const rApx=c=>rirAp(c.roof);")
# roofs table: measured sections in full mode, and the crawl space ceiling in both
rep("if(it.type===RFT[4]&&it.rir&&it.rira){T.Roofs.push([fn,it.name||'Roof','Room in roof (approximation)'","const ap=rirAp(it);if(ap)T.Roofs.push([fn,it.name||'Roof','Room in roof (approximation)'")
rep("r2(ru.U),ruSrc(ru),yr]);const cw=crawl(it);if(cw&&!cw.none&&!cw.off)T.Roofs.push(","r2(ru.U),ruSrc(ru),yr]);if(it.type===RFT[4]&&it.rir&&it.rira){const cw=crawl(it);if(cw&&!cw.none&&!cw.off)T.Roofs.push(")
rep("r2(cw.ru.U),ruSrc(cw.ru),yr])}else roofSections(it).forEach(x=>T.Roofs.push(","r2(cw.ru.U),ruSrc(cw.ru),yr])}if(!ap)roofSections(it).forEach(x=>T.Roofs.push(")
# who uses the full measurements
def wrapfn(head,name,args=''):
    rep(head,head.replace('function '+name+'(','function '+name+'(',1).replace('{','{if(!RIRF)return rirFull(()=>'+name+'('+args+'));',1))
wrapfn(" function ratings(){","ratings")
wrapfn(" function wiItems(){","wiItems")
wrapfn("function elements(){","elements")
wrapfn("function berInputs(){","berInputs")
rep("window.hliCalc=function(){","window.hliCalc=function(){if(!RIRF)return rirFull(()=>hliCalc());")
rep("window.hlCalc=function(){","window.hlCalc=function(){if(!RIRF)return rirFull(()=>hlCalc());")
rep("if(it.type===RFT[4]&&it.rir&&it.rira){add('f','Roof: '+nm+' (room in roof)'","if(rirAp(it)){add('f','Roof: '+nm+' (room in roof)'")
# the warning also covers a ticked roof whose crawl space is set to "leave out"
rep("if(here.some(it=>it.rira))return;","if(here.some(it=>it.rira&&!it.crx))return;")
rep("  rirGap().forEach(","  IT().forEach((it,i)=>{if(it.kind==='roof'&&it.type===RFT[4]&&it.rir&&it.rira&&!rirMeas(it))add(G2,M,(it.name||'Roof')+': room in roof has no vault measurements',{roof:i},'The HLI uses the DEAP approximation for this roof until they are entered')});\n  rirGap().forEach(")
# pop-up text
rep("It is used in the HLI and the exports in place of the measured walls and roof sections. Windows are still counted.</p>'","The DEAP entries, PDF and Excel use this in place of the measured walls and roof sections. '+(rirMeas(it)?'The HLI, ratings, BER estimate and heat loss always use the full measurements.':'Enter the vault measurements so the HLI, ratings, BER estimate and heat loss can use the full measurements. Until then they use the approximation too.')+'</p>'")
open(sys.argv[2],'w',encoding='utf8').write(s)
# 10 Colin 2027-01-01: small warning beside the HLI when a room in roof is set to the approximation, as DEAP's HLI then uses the approximation
rep("${o.miss.length?' · '+o.miss.join(', '):''}</small>`;","${o.miss.length?' · '+o.miss.join(', '):''}</small>${rirW?'<small class=\"rw\">\\u26a0 May differ from DEAP (room in roof)</small>':''}`;")
rep("const v=o.hli;el.className=","const rirW=IT().some(it=>it.kind==='roof'&&rirAp(it)&&rirMeas(it));const v=o.hli;el.className=")
rep("+'\\nHeat pump grant limits: 2.0, or 2.3 with conditions'","+'\\nHeat pump grant limits: 2.0, or 2.3 with conditions'+(rirW?'\\nRoom in roof: this HLI uses the full measurements. DEAP uses the room in roof approximation, so its HLI may differ.':'')")
rep("#hli small{font-weight:400;opacity:.9}","#hli small{font-weight:400;opacity:.9}#hli small.rw{opacity:1;border-left:1px solid rgba(255,255,255,.5);padding-left:6px}")
open(sys.argv[2],'w',encoding='utf8').write(s)
