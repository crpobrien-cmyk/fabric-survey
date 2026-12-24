const EL=BERK.pefE,PEF={'Manufactured smokeless fuel':1.2,Biodiesel:1.3,Bioethanol:1.34,Electricity:EL},pefOf=f=>PEF[f]||1.1;
const num=v=>{const n=parseFloat(String(v??'').replace(/[^0-9.\-]/g,''));return isNaN(n)?null:n},ent=k=>{const v=(S.heat||{})[k];return v!=null&&v!==''},f0=v=>Math.round(v).toLocaleString('en-IE'),E=v=>esc(String(v));
const ori=t=>{t=String(t||'').toLowerCase().trim();if(/horiz/.test(t))return'H';if(/^[nsew]{1,2}$/.test(t))t=t.replace('n','north').replace('s','south');const n=/north/.test(t),s=/south/.test(t),ew=/east|west|[ew]$/.test(t);return n?(ew?'NE':'N'):s?(ew?'SE':'S'):ew?'E':null};
const SHD=[[/^average/i,.77,.83],[/^more/i,.54,.67],[/^heavy/i,.3,.5]];
/* Reads the survey and works out the inputs for berCalc(). Every figure the survey does not give goes in `as` (shown to the assessor). */
function berInputs(){const H=hliCalc();if(!H)return null;const as=[],add=(t,v)=>as.push([t,v]),DE=deapEntries(),items=t=>(DE.find(s=>s.t===t)||{items:[]}).items,kv=(t,l)=>{const x=items(t).find(i=>i.kv&&i.kv[0]===l);return x?x.kv[1]:null},tbl=(t,n)=>(items(t).find(i=>i.rows&&i.t===n)||{rows:[]}).rows;
 const C=heatCtl(),g=C.g,sys=hv('sys'),band=(/^([A-L])\b/.exec(S.year?ageLbl(S.year):d0('prop','age'))||[])[1]||'A',I={tfa:H.TFA,hlc:H.HLC};
 if(!S.year&&!(S.prop||{}).age)add('Year of construction','not entered, so the oldest age band is used');
 // building
 I.liv=num(kv('2.1 Floors','Living area'));if(!I.liv){I.liv=.15*H.TFA;add('Living area','no room marked, so 15% of the floor area')}
 I.mass=tmDeap().cat;if(!BERK.mass[I.mass]){I.mass='Medium';add('Thermal mass','Medium')}
 I.win=tbl('2.6 Windows','Windows grouped as entered in DEAP').filter(r=>num(r[3])>0).map(r=>{const o=ori(r[1]),z=SHD.find(x=>x[0].test(r[6]))||[0,1,1],T=String(r[0]);if(!o)add('Window direction',T+' not known, so East/West');return{a:num(r[3]),o:o||'E',g:num(r[5])??.76,z:z[1],zl:z[2],ff:.7,gl:/single/i.test(T)?.9:/triple/i.test(T)?.7:.8}});
 if(I.win.length)add('Window frames','timber or PVC frame factor (0.7) and default solar transmittance for every window');else add('Windows','none drawn');
 add('Lighting','LED or CFL bulbs throughout');
 // main heating
 const sysE=g===2||/^Electric/.test(sys),fuel=sysE?'Electricity':sys==='Oil boiler'&&!ent('fuel')?'Heating oil':sys==='LPG boiler'&&!ent('fuel')?'Bulk LPG':sys==='Solid fuel boiler'&&!ent('fuel')?'Solid multi-fuel':hv('fuel'),elec=fuel==='Electricity',gas=/gas|LPG/i.test(fuel),yr=num((S.heat||{}).yr),em=hv('emit'),ufh=/^Underfloor/.test(em),cond=isBoiler()&&hv('cond')==='Yes';
 if(!ent('sys'))add('Heating system',sys+' (nothing chosen yet)');
 let eff=num((S.heat||{}).eff);if(eff&&eff<15)eff*=100;
 if(!eff){let why='';
  if(sys==='Gas boiler'||sys==='LPG boiler'){eff=cond?83:!yr?65:yr>=1998?73:/Room sealed/.test(hv('flue'))?68:65}
  else if(sys==='Oil boiler'){const cb=hv('comb')==='Yes';eff=cond?(cb?81:83):!yr?65:yr>=1998?(cb?76:79):yr>=1985?70:65}
  else if(sys==='Solid fuel boiler')eff=/pellet|chip/i.test(fuel)?65:60;
  else if(g===2){eff=(sys==='Ground-source heat pump'?320:250)*(ufh?1:/Fan coil/.test(em)?.85:.7);why=' (default heat pump, '+em.toLowerCase()+')'}
  else if(g===3)eff=75;else if(sysE||elec)eff=100;
  else if(g===6)eff=gas?63:/oil/i.test(fuel)?55:60;else eff=gas||/oil/i.test(fuel)?70:60;
  if(isBoiler()&&!sysE)why=' ('+(cond?'condensing':'non-condensing')+(!ent('cond')?', assumed':'')+(cond||yr?'':', year not entered')+')';
  add('Main heating efficiency',Math.round(eff)+'%'+why)}
 const raw=eff;let k=1;if(C.ilk===false)k*=.95;if(cond&&hv('comp')!=='None')k*=gas&&!/LPG/.test(fuel)?1.02:1.01;const distG=g===3?1/1.1:1;
 if(g===3)add('Group heating','10% distribution loss, charging linked to use');
 I.main={eff:eff*k*distG,pef:pefOf(fuel),nm:sys+', '+low(fuel)};I.group=g===3;
 I.cat=C.cat;I.adj=C.adj;I.resp=C.resp||(g===4?4:g===6&&!sysE&&!elec&&!gas&&!/oil/i.test(fuel)?3:1);
 if(ufh&&H.fA)I.ufh={U:H.fAU/H.fA,f:S.floors.length<2?1:1/(S.floors.length-.5)};
 // secondary heating
 const sc=hv('sec');I.sec={f:0};if(sc!=='None'){const f=ent('ssh')?num(S.heat.ssh)/100:.1;let e=num((S.heat||{}).seff);const deco=S.rooms.some(r=>gfT(r.rf)===GFT[0]);
   if(!e){e=sc==='Open fire'?30:sc==='Closed stove'?60:/open flue/.test(sc)?(deco?20:63):/room sealed/.test(sc)?58:/Flueless/.test(sc)?90:sc==='Electric heater'?100:60;add('Secondary heater efficiency',e+'% ('+sc.toLowerCase()+(e===20?', open to the chimney':'')+')')}
   const sf=sc==='Electric heater'?'Electricity':!ent('sfuel')&&sc!=='Other'?(/Gas|Flueless/.test(sc)?'Mains gas':'Solid multi-fuel'):hv('sfuel');I.sec={f,eff:e,pef:pefOf(sf),nm:sc+', '+low(sf)};if(!ent('ssh'))add('Secondary heating share','10% of the heat')}
 else if(g===4){I.sec={f:.15,eff:100,pef:EL,nm:'Electric heater'};add('Secondary heating','15% from electric heaters, as DEAP adds with storage heaters')}
 // hot water
 let hw=hv('hw');if(hw==='Solar plus main system')hw='From main system';if(hw==='From main system'&&g>=4){hw='Separate immersion';add('Water heating','electric immersion, because '+sys.toLowerCase()+' cannot heat water')}
 if(!ent('hw')&&g<4)add('Water heating','from the main heating system');
 const W=S.rooms.filter(r=>r.rf&&WET.includes(r.rf.type)&&!csIso(r)),sw=W.flatMap(r=>r.rf.shower?(r.rf.shw||[]):[]).map(x=>{const t=shT(x),d=(SHT.find(q=>q[0]===t)||SHT[0])[1];return t===SHT[0][0]?{el:1}:{flow:x.rst?6:Math.max(6,num(x.fr)||d)}});let bath=W.some(r=>r.rf.bath);
 if(!sw.length&&!bath){sw.push({el:1});bath=true;add('Showers and baths','none recorded, so one bath and one electric shower')}
 const TK=S.rooms.filter(r=>r.rf&&r.rf.hwt&&!csIso(r)).map(r=>r.rf).sort((a,b)=>(tankVol(b).V||0)-(tankVol(a).V||0)),inst=/instantaneous/i.test(hw),main=hw==='From main system',combi=main&&isBoiler()&&hv('comb')==='Yes'&&!TK.length,D=I.dhw={showers:sw,bath,point:/point of use/.test(hw),combi,summer:main&&hv('sumi')==='Yes'};
 const f=TK[0],wet=main&&g<=3,hp=hw==='Heat pump cylinder';
 if(!inst&&!combi){const V=f&&tankVol(f).V||(/Solid/.test(sys)?145:110),x=f||{},bt=band<='G'?0:band==='H'?25:band<='J'?35:50,ti=x.ti||TKI[0],tt=num(x.tt),unk=ti==='Unknown'||(ti!=='None'&&!(tt>0));
   if(!f)add('Hot water cylinder',V+' L, '+(bt?bt+' mm foam':'no insulation')+' (no cylinder recorded; tick it in its room)');else{if(!tankVol(f).V)add('Cylinder volume',V+' L');if(unk&&!x.tl)add('Cylinder insulation',bt?bt+' mm foam for the age band':'none, for the age band')}
   if(TK.length>1)add('Hot water cylinders','only the largest is counted');
   const st=f?(x.tst||'Yes')==='Yes':false,tm=f?(x.ttm||'Yes')==='Yes':false,ins=/All accessible|Fully/.test(x.tpp||'');if(f&&(!x.tst||!x.ttm))add('Cylinder controls',[!x.tst&&'cylinder thermostat fitted',!x.ttm&&'separate hot water timer fitted'].filter(Boolean).join(', '));
   D.tank={V,t:ti==='None'?0:unk?bt:tt,jacket:ti==='Loose jacket',decl:num(x.tl)||0,f:.6*(st?1:1.3)*(tm&&(wet||hp)?.9:1)};D.stat=st;
   D.prim=wet?(g===3?360:st&&ins?360:st||ins?610:1220):0}
 let we,wp=EL,wn='electric immersion';if(main){we=g===2?raw*.7:raw*k*distG;wp=I.main.pef;wn=I.main.nm;if(g===2)add('Heat pump for hot water',Math.round(we)+'% (70% of the heating figure)')}else if(hw==='Instantaneous gas or oil'){const oil=/oil/i.test(fuel);we=oil?70:65;wp=1.1;wn=hw.toLowerCase();add('Water heater efficiency',we+'%')}else if(hp){we=175;wn='heat pump cylinder';add('Heat pump cylinder efficiency','175%')}else{we=100;if(D.point)wn='electric, at the taps';if(hw==='Other')add('Water heating','electric')}
 I.wh={eff:we,pef:wp,nm:wn};
 // solar thermal and PV
 const am=Array(12).fill(0),pm=Array(12).fill(0);let av=0,ded=0,pv=0,bat=0,np=0,miss=0;IT().forEach(it=>{let own=0;(it.pv||[]).forEach(a=>{if(a.type==='Thermal'){const L=pvLayout(it,a),A=(parseInt(a.n)||0)*(+a.pw||0)*(+a.ph||0);if(!L.s||!A)return;const ev=/Evac/.test(a.ct||''),k=A*(ev?.6:.75)*(PVZT[a.shade||PVSH[0]]??1);av+=k;pvRad(L.s.face,L.tilt).m.forEach((x,i)=>{am[i]+=k*x});D.sa=ev?5:8;ded+=num(a.sv)||0}else{own=1;const x=pvGen(it,a);if(x){pv+=x.kWh;x.m.forEach((q,i)=>{pm[i]+=q});np++}else miss++}});if(own&&it.bat)bat+=num(it.batkwh)||0});
 if(av){const V=D.tank?D.tank.V:0;if(!ded){ded=V/3;add('Solar water storage','a third of the cylinder')}ded=Math.min(ded,V||ded);if(D.tank)D.tank.ded=ded;D.solar={m:am,a1n:D.sa,stat:!!D.stat,veff:ded+.3*Math.max(0,V-ded)};add('Solar collectors','default performance for the collector type')}
 if(np){I.pv={kWh:pv,m:pm,bat}}if(miss)add('Solar PV',miss+' array'+(miss>1?'s':'')+' left out (panel size, number or position missing)');
 // pumps and fans
 const noSt=!C.n&&!(isBoiler()&&hv('bem')==='Yes'),n=g===3||(g>3&&g!==5)?0:pumpN(),oil=sys==='Oil boiler',ff=(sys==='Gas boiler'||sys==='LPG boiler')&&/Room sealed|Balanced/.test(hv('flue'))&&/Room sealed/.test(hv('flue')),k3=noSt?1.3:1,mv=hv('vent')==='Balanced MVHR',sfp=mv?(num((S.heat||{}).sfp)||2):0;
 I.pumps=(n*130+(oil?100:0))*k3+(ff?45:0)+(av?75:0)+sfp*1.22*H.V+(g===5?.6*H.V:0);I.pumpGain=n*10+(oil&&!/Outside/.test(hv('oilp'))?10:0);I.fanGain=sfp*.06*H.V;
 if(mv&&!num((S.heat||{}).sfp))add('Ventilation fan power','2.0 W per l/s');if(mv&&!num((S.heat||{}).mvhr))add('Heat recovery','no efficiency entered, so none counted');
 if(!(S.prop||{}).apt)add('Airtightness','DEAP default, no air test');
 add('Ground floor U-values','DEAP defaults');
 return{I,H,as,miss:H.miss}}
window.berEst=function(){const x=berInputs();if(!x)return{miss:['draw rooms to see it']};if(x.miss.length)return{miss:x.miss,as:x.as};const r=berCalc(x.I);return isFinite(r.kwh)?{r,I:x.I,H:x.H,as:x.as,miss:[]}:{miss:['more details needed'],as:x.as}};
const COLR={A:['#15803d','#fff'],B:['#4d7c0f','#fff'],C:['#facc15','#1c1917'],D:['#f59e0b','#1c1917'],E:['#ea580c','#fff'],F:['#dc2626','#fff'],G:['#991b1b','#fff']},bandOf=v=>BERK.bands.find(b=>v<=b[1])[0];
const low=f=>f.toLowerCase().replace('lpg','LPG');
const css=document.createElement('style');css.textContent=`#berE{display:none;align-items:center;gap:6px;padding:3px 12px;min-height:28px;border:0;border-radius:999px;font:600 13px/1.4 system-ui,sans-serif;color:#fff;background:#64748b;cursor:pointer;white-space:nowrap}#berE small{font-weight:400}
body[data-view="edit"] #berE{display:inline-flex}body.fsm #berE{position:fixed;bottom:46px;left:50%;transform:translateX(-50%);z-index:9000;box-shadow:0 1px 4px rgba(0,0,0,.3)}
#berD{max-width:560px;width:calc(100vw - 32px)}#berD h3{margin:16px 0 6px;font-size:15px}#berD table{width:100%;border-collapse:collapse;font-size:14px}#berD td,#berD th{padding:5px 6px;border-bottom:1px solid var(--line,#cbd5e1);text-align:left;vertical-align:top}#berD .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#berD .bh{display:flex;align-items:center;gap:14px;margin:12px 0}#berD .bl{font-size:34px;font-weight:700;line-height:1;padding:12px 18px;border-radius:10px}#berD .bs{display:flex;gap:3px;margin:8px 0 2px}#berD .bs span{flex:1;text-align:center;font-weight:600;font-size:13px;padding:5px 0;border-radius:4px;opacity:.4}#berD .bs span.on{opacity:1;outline:2px solid var(--ink,#0f172a);outline-offset:1px}`;document.head.appendChild(css);
const bt=document.createElement('button');bt.id='berE';bt.type='button';const dlg=document.createElement('dialog');dlg.id='berD';dlg.setAttribute('aria-labelledby','berT');dlg.innerHTML='<div class="rfh"><h2 id="berT">Estimate, not a BER</h2><button id="berX" aria-label="Close">&times;</button></div><div id="berB"></div>';document.body.appendChild(dlg);dlg.querySelector('#berX').onclick=()=>dlg.close();
function body(){let e;try{e=berEst()}catch(x){console.warn('BER estimate',x);e={miss:['the survey could not be read']}}
 const list=a=>a&&a.length?`<h3>Assumed, because the survey does not say</h3><table>${a.map(([t,v])=>`<tr><td>${E(t)}</td><td>${E(v)}</td></tr>`).join('')}</table>`:'';
 if(!e.r)return`<p>No estimate yet. Still needed: ${E(e.miss.join(', '))}.</p>`+list(e.as);
 const r=e.r,I=e.I,lo=bandOf(r.kwh*.9),hi=bandOf(r.kwh*1.1),row=(t,s,d,p)=>`<tr><td>${t}${s?`<br><span class="mut">${E(s)}</span>`:''}</td><td class="n">${d==null?'':f0(d)}</td><td class="n">${f0(p)}</td></tr>`;
 return`<div class="bh"><span class="bl" style="background:${COLR[r.band][0]};color:${COLR[r.band][1]}">${r.band}</span><div><b style="font-size:20px">${f0(r.kwh)} kWh/m² a year</b><br><span class="mut">${lo===hi?`Still ${r.band} if the figure moves 10% either way.`:`Could be ${lo} or ${hi} if the figure moves 10%.`}</span></div></div>
 <div class="bs">${BERK.bands.map(b=>`<span class="${b[0]===r.band?'on':''}" style="background:${COLR[b[0]][0]};color:${COLR[b[0]][1]}">${b[0]}</span>`).join('')}</div>
 <p class="mut" style="margin:6px 0 0">Bands from 24 May 2026: A up to 75, B 150, C 225, D 275, E 325, F 375, then G.${r.band==='A'&&r.kwh<=42?' At 42 or less it may reach A0, which also has zero emission rules that are not checked here.':''} Use DEAP for the published rating.</p>
 <h3>Where the energy goes</h3><table><tr><th>Use</th><th class="n">Delivered kWh</th><th class="n">Primary kWh</th></tr>${row('Main heating',I.main.nm+', '+Math.round(I.main.eff)+'%',r.d.main,r.p.main)}${I.sec.f?row('Secondary heating',I.sec.nm+', '+Math.round(I.sec.eff)+'%',r.d.sec,r.p.sec):''}${row('Hot water',I.wh.nm,r.d.water+r.d.sup,r.p.water+r.p.sup)}${row('Pumps, fans and electric showers','',r.d.pumps,r.p.pumps)}${row('Lighting','',r.d.light,r.p.light)}${r.pv?row('Solar PV',Math.round(r.pvIn/I.pv.kWh*100)+'% used in the home, the rest exported'+(I.pv.bat?', '+I.pv.bat+' kWh battery':''),-I.pv.kWh,-r.pv):''}<tr><th>Total</th><th></th><th class="n">${f0(r.total)}</th></tr></table>
 <p class="mut" style="margin:6px 0 0">Heat loss ${f0(r.H)} W/K, floor area ${I.tfa.toFixed(1)} m², ${r.N.toFixed(1)} occupants (set by floor area).</p>`+list(e.as)}
const open=()=>{dlg.querySelector('#berB').innerHTML=body();dlg.showModal();dlg.scrollTop=0};bt.onclick=open;
const place=()=>{const h=document.getElementById('hli'),pt=document.querySelector('header .pt');if(document.body.classList.contains('fsm')){if(bt.parentNode!==document.body)document.body.appendChild(bt)}else{const a=h&&h.parentNode!==document.body?h:pt;if(a&&bt.previousElementSibling!==a)a.after(bt)}};place();new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']});
let tm=0;function upd(){clearTimeout(tm);tm=setTimeout(()=>{place();if(document.body.dataset.view!=='edit')return;let e=null;try{e=berEst()}catch(x){console.warn('BER estimate',x)}
 if(!e||!e.r){bt.style.background='';bt.style.color='';bt.innerHTML='Est. BER <small>not yet</small>';bt.title=e?'Still needed: '+e.miss.join(', '):'';return}
 const c=COLR[e.r.band];bt.style.background=c[0];bt.style.color=c[1];bt.innerHTML=`Est. BER ${e.r.band} <small>${f0(e.r.kwh)} kWh/m²</small>`;bt.title='Estimate, not a BER. Click for the details and what was assumed.'},700)}
const _r=refresh;refresh=function(){const r=_r.apply(this,arguments);upd();return r};const _s=show;show=function(){const r=_s.apply(this,arguments);upd();return r};
const db=document.createElement('button');db.className='ic';db.id='dBer';db.title='Estimated BER';db.setAttribute('aria-label','Estimated BER');db.textContent='B';db.onclick=open;const dd=document.getElementById('dDeap');if(dd)dd.after(db);
upd();
