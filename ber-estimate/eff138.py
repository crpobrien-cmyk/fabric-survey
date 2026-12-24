# Boiler efficiency fills in by itself (Colin 2026-12-24): product list or remembered figure first, then the DEAP default (Table 4b / 4a).
# usage: python3 eff138.py in.html out.html   (un-built source, before ber136.py). Every replacement must match exactly once.
import sys
s=open(sys.argv[1]).read(); assert 'function effDef(' not in s,'already patched'
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("/* ===== Heat source make / model (product list) ===== */","""/* ===== Efficiency fills in by itself (Colin 2026-12-24) =====
   Order as in DEAP: a figure for the exact model (product list, or one typed before for the same boiler), then the DEAP default.
   S.heat.hsa lists the boxes the app filled; 'eff' in it means the figure may be replaced. A typed figure is never replaced by a default. */
const EFK=['sys','fuel','cond','comb','flue','yr','emit','mk','md','q'],EFM0={'grant|euroflame boiler house|condensing boilerhouse 90-120':{e:92.1,s:'HARP database'}};
const effKey=h=>[h.mk,h.md,h.q].map(x=>String(x||'').trim().toLowerCase()).join('|');
function effMem(){let m={};try{m=JSON.parse(localStorage.getItem('fs:effm'))||{}}catch(e){}return Object.assign({},EFM0,m)}
function effLearn(){try{const h=S.heat||{},e=parseFloat(h.eff);if(!isBoiler()||!String(h.md||'').trim()||!(e>=40&&e<=120)||(h.hsa||[]).includes('eff')||hv('effs')==='DEAP default')return;const m=JSON.parse(localStorage.getItem('fs:effm')||'{}');m[effKey(h)]=Object.assign({e,s:hv('effs')},h.harp?{h:h.harp}:{});localStorage.setItem('fs:effm',JSON.stringify(m))}catch(e){}}
function effKnown(){const h=S.heat||{},l=x=>String(x||'').trim().toLowerCase();if(!l(h.md))return null;
 const P=prodAll().filter(p=>l(p.md)===l(h.md)&&(!l(h.mk)||l(p.mk)===l(h.mk))&&parseFloat(p.eff)>0),x=P.find(p=>l(p.q)===l(h.q))||P.find(p=>!p.q)||(!l(h.q)&&new Set(P.map(p=>+p.eff)).size===1?P[0]:null);
 if(x)return{v:parseFloat(x.eff),src:x.harp?'HARP database':'Manufacturer declared',harp:x.harp,why:'product list figure for this model'};
 const m=isBoiler()?effMem()[effKey(h)]:null;return m?{v:m.e,src:m.s,harp:m.h,why:'figure entered before for this boiler'}:null}
/* DEAP defaults: Table 4b (gas, LPG and oil boilers), Table 4a (the rest). No year = the oldest group, as DEAP says when the date is uncertain. */
function effDef(){const sys=hv('sys'),g=hGrp(),fuel=hv('fuel'),em=hv('emit'),y=parseInt((S.heat||{}).yr)||0,cb=hv('comb')==='Yes',cond=isBoiler()&&hv('cond')==='Yes',gas=/gas|LPG/i.test(fuel),oil=/oil/i.test(fuel),sE=g===2||/^Electric/.test(sys)||fuel==='Electricity';
 const age=y>=1998?'1998 or later':y?'before 1998':'year not entered, so the oldest group',bn=k=>`${cond?'condensing':'non-condensing'} ${k}${cb?' combi':''} boiler`,o=(v,why,t)=>({v,why:(t||'DEAP Table 4a')+': '+why});
 if(sys==='Gas boiler'||sys==='LPG boiler'){const k=sys==='LPG boiler'?'LPG':'gas',fan=/Room sealed/.test(hv('flue'));return cond?o(83,bn(k),'DEAP Table 4b'):y>=1998?o(73,bn(k)+', '+age,'DEAP Table 4b'):y&&fan?o(cb?70:68,bn(k)+', room sealed, '+age,'DEAP Table 4b'):o(65,bn(k)+', '+age,'DEAP Table 4b')}
 if(sys==='Oil boiler')return cond?o(cb?81:83,bn('oil'),'DEAP Table 4b'):cb?o(y>=1998?76:70,bn('oil')+', '+age,'DEAP Table 4b'):o(y>=1998?79:y>=1985?70:65,bn('oil')+', '+(y&&y<1998?(y>=1985?'1985 to 1997':'before 1985'):age),'DEAP Table 4b');
 if(sys==='Solid fuel boiler')return/pellet|chip/i.test(fuel)?o(65,'wood pellet or chip boiler'):o(60,'solid fuel boiler');
 if(g===2){const ufh=/^Underfloor/.test(em),k=ufh?1:/Fan coil/.test(em)?.85:.7,b=sys==='Ground-source heat pump'?320:250;return o(Math.round(b*k),`${sys.toLowerCase()}, ${b}%${k===1?'':' × '+k} for ${em.toLowerCase()}`)}
 if(g===3)return o(75,'group heating boilers');if(sE)return o(100,'electric');
 if(g===6)return gas?o(63,'gas room heaters'):oil?o(55,'oil room heaters'):o(60,'solid fuel room heaters');
 return gas||oil?o(70,'general figure','Assumed'):o(60,'general figure','Assumed')}
function effPut(x,src){const h=S.heat;h.eff=String(x.v);h.effs=src;h.hsa=[...new Set([...(h.hsa||[]),'eff'])];if(x.harp){h.harp=String(x.harp);if(!h.hsa.includes('harp'))h.hsa.push('harp')}}
function effAuto(k){const h=S.heat;if(!h)return;const auto=(h.hsa||[]).includes('eff'),blank=!(parseFloat(h.eff)>0),off=()=>{h.eff='';h.hsa=(h.hsa||[]).filter(f=>f!=='eff')};
 if(k==='effs'){if(h.effs==='DEAP default'){if(blank||auto)effPut(effDef(),h.effs)}else if(blank||auto){const kn=effKnown();if(kn&&kn.src===h.effs)effPut(kn,kn.src);else off()}return}
 if(!EFK.includes(k))return;const kn=effKnown();
 if(kn&&(blank||auto||/^(mk|md|q)$/.test(k)))return effPut(kn,kn.src);
 if(blank&&!auto&&h.effs&&h.effs!=='DEAP default')return;
 if(blank||auto)effPut(effDef(),'DEAP default')}
function effTyped(){const h=S.heat,v=parseFloat(h.eff);h.hsa=(h.hsa||[]).filter(f=>f!=='eff');if(v>0){if(v===effDef().v&&!effKnown())h.effs='DEAP default';else if(hv('effs')==='DEAP default')h.effs='HARP database'}effLearn()}
function effNote(){const h=S.heat||{},v=parseFloat(h.eff),kn=effKnown(),d=effDef(),x=kn||d;
 if(!(v>0))return`${esc(kn?x.why[0].toUpperCase()+x.why.slice(1):x.why)}: ${x.v}%. <button type="button" data-hsa="eff">Use ${x.v}%</button>`;
 if((h.hsa||[]).includes('eff'))return hv('effs')==='DEAP default'?`Filled in from ${esc(d.why)}. If the ${isBoiler()?'boiler':'product'} is on HARP, type its figure over this one.`:`Filled in: ${esc(kn?kn.why:'figure for this model')}.`;
 return hv('effs')==='DEAP default'?'':`Typed in, source: ${esc(hv('effs'))}. Change the source above if it came from somewhere else.${isBoiler()&&h.md?' It will fill in the next time you choose this boiler.':''}`}
function effShow(){const q=k=>document.querySelector(`#forms [data-hk="${k}"]`),h=S.heat||{},a=q('eff'),b=q('effs'),n=$('#effN'),p=q('harp');if(a&&document.activeElement!==a)a.value=h.eff??'';if(b)b.value=hv('effs');if(p&&document.activeElement!==p)p.value=h.harp??'';if(n)n.innerHTML=effNote()}

/* ===== Heat source make / model (product list) ===== */""")
# choosing a model
R("[['kw','kw'],['harp','harp'],['eff','eff']].forEach","[['kw','kw'],['harp','harp']].forEach")
R("if(x.eff)h.effs=x.harp?'HARP database':'Manufacturer declared';h.hsa=nw}","h.hsa=nw.concat(old.filter(f=>f==='eff'));effAuto('md')}")
# qualifiers with a remembered efficiency are offered too
R("""<datalist id="dl_${p}q">${pQuals(mk,(S.heat||{})[p+'md']).map(""","""<datalist id="dl_${p}q">${[...new Set(pQuals(mk,(S.heat||{})[p+'md']).concat(p?[]:Object.keys(effMem()).filter(k=>k.startsWith(effKey({mk,md:(S.heat||{}).md}))).map(k=>k.split('|')[2]).filter(Boolean).map(q=>q[0].toUpperCase()+q.slice(1))))].map(""")
# heating form
R("num('eff',g===2?'Efficiency or SPF (%)':'Seasonal efficiency (%)')","num('eff',g===2?'Efficiency or SPF (%)':'Seasonal efficiency (%)')+`<p class=\"mut\" id=\"effN\" style=\"margin:-2px 0 6px\">${effNote()}</p>`")
R("S.heat[t.hk]=e.target.value;if(t.hs){refresh();return}if(e.target.tagName==='SELECT')heatRender();else{","S.heat[t.hk]=e.target.value;if(t.hs){if(t.hk==='harp')effLearn();refresh();return}if(t.hk==='eff')effTyped();else if(t.hk!=='yr'||/^(\\d{4})?$/.test(e.target.value))effAuto(t.hk);if(e.target.tagName==='SELECT')heatRender();else{effShow();")
R("if(/md$/.test(k)){if(hsPick(p)){heatRender();refresh();return}}","if(/md$/.test(k)){if(hsPick(p)){heatRender();refresh();return}}if(/^(mk|md|q)$/.test(k)){effAuto(k);effShow();refresh()}")
R("if(e.target.dataset.hsa==='imp'){const f=$('#hsF');if(f)f.click()}","if(e.target.dataset.hsa==='imp'){const f=$('#hsF');if(f)f.click()}if(e.target.dataset.hsa==='eff'){S.heat=S.heat||{};const kn=effKnown();effPut(kn||effDef(),kn?kn.src:'DEAP default');effShow();refresh()}")
# learn from figures in assessments that are opened
R("function load(d,id){hist.u=[];hist.r=[];hist.last=null;S=d;","function load(d,id){hist.u=[];hist.r=[];hist.last=null;S=d;effLearn();")
# PDF and DEAP check say where a default comes from
R("['Efficiency source',hv('effs'),'']","['Efficiency source',hv('effs')+(hv('effs')==='DEAP default'&&parseFloat(h.eff)===effDef().v?' ('+effDef().why.replace(/^DEAP /,'')+')':''),'']")
R("if(es==='HARP database'&&!has(h.harp))","if(es==='DEAP default'&&isBoiler()&&has(h.eff)&&has(h.md))add(G4,K,'Boiler efficiency is a DEAP default',{k:'heat'},h.eff+'% is being used. Look the boiler up on HARP for its own figure');if(es==='HARP database'&&!has(h.harp))")
open(sys.argv[2],'w').write(s);print('ok',len(s))
