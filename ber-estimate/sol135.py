# Solar PV: yearly output by the DEAP method (direction, pitch, overshading), shown next to the system size.
# usage: python3 sol135.py in.html out.html   (un-built source). Every replacement must match exactly once.
import sys
s=open(sys.argv[1]).read(); assert 'function pvGen(' not in s,'already patched'
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("function pvSum(it,a){","""/* Solar output (Colin 2026-12-24), DEAP 4.3 workbook v1.1, OnSiteGen sheet: kWh = 0.8 x kWp x S x Zpv, month by month.
   S = radiation on the array = horizontal radiation x transposition factor for its tilt and direction. */
const PVGH=[17.6369, 37.2441, 64.8661, 101.2437, 150.0022, 135.2292, 136.321, 115.9529, 85.4366, 51.4344, 22.2462, 15.1505],PVDEC=[-20.6,-12.6,-1.5,10,19,23.1,21,13.4,2.6,-9,-18.5,-23],
 PVK={S:[-.66,-.106,2.93,3.63,-.374,-7.4,-2.71,-.991,4.59],SE:[-2.95,2.89,1.17,5.67,-3.54,-4.28,-2.72,-.25,3.07],E:[1.44,-2.36,1.07,-.514,1.89,-1.64,-.542,-.757,.604],NE:[.165,-3.68,3,6.38,-4.53,-.405,-4.38,4.89,-1.99],N:[26.3,-38.5,14.8,-16.5,27.3,-11.9,-1.06,.0872,-.191]},
 PVZ={'None or very little':1,Modest:.8,Significant:.5,Heavy:.35,Severe:.2},PVZT={'None or very little':1,Modest:.8,Significant:.65,Heavy:.5}; // PVZT: solar water heating, SWH sheet
function pvRad(face,tilt){const d=trueDir(face)||'S',k=PVK[d==='SW'?'SE':d==='W'?'E':d==='NW'?'NE':d]||PVK.S,q=Math.sin(Math.min(90,Math.max(0,+tilt||0))*Math.PI/360),P=i=>k[i]*q**3+k[i+1]*q*q+k[i+2]*q,A=P(0),B=P(3),C=P(6)+1,m=PVGH.map((g,i)=>{const c=Math.cos((53.4-PVDEC[i])*Math.PI/180);return g*(A*c*c+B*c+C)});return{S:m.reduce((t,x)=>t+x,0),m}}
function pvGen(it,a){const L=pvLayout(it,a),n=parseInt(a.n)||0,wp=parseFloat(a.wp)||0,kwp=n*wp/1000;if(!L.s||!(kwp>0))return null;const r=pvRad(L.s.face,L.tilt),z=PVZ[a.shade||PVSH[0]]??1;return{kwp,S:r.S,tilt:+L.tilt||0,z,kWh:.8*kwp*r.S*z,m:r.m.map(x=>.8*kwp*x*z)}}
const pvK=x=>Math.round(x).toLocaleString('en-IE');
function pvSum(it,a){""")
R("panel area ${f2(ar)} m²`}. Facing ${FACET(L.s.face)}, tilt ${f2(L.tilt)}°.","panel area ${f2(ar)} m²`}. Facing ${FACET(L.s.face)}, tilt ${f2(L.tilt)}°.${(g=>g?` <b>Estimated output ${pvK(g.kWh)} kWh a year</b> (0.8 × ${f2(g.kwp)} kWp × ${pvK(g.S)} kWh/m² × ${g.z} overshading).`:'')(a.type==='Thermal'?null:pvGen(it,a))}")
# Items sheet
R("' Wp each = '+f2(n*(+a.wp||0)/1000)+' kWp'}","' Wp each = '+f2(n*(+a.wp||0)/1000)+' kWp'+(g=>g?', estimated output '+pvK(g.kWh)+' kWh a year':'')(pvGen(it,a))}")
# PDF section 6
R("a.shade||PVSH[0],th?(a.ct||'Flat plate')+","a.shade||PVSH[0],(g=>g?pvK(g.kWh):th?'':'Not enough entered')(th?null:pvGen(it,a)),th?(a.ct||'Flat plate')+")
R("const PVA=[],BAT=[];","const PVA=[],BAT=[],PVG=[];")
R("if(it.bat&&(it.pv||[]).some(a=>a.type!=='Thermal'))BAT.push([FLn","(it.pv||[]).forEach((a,i)=>{const g=a.type==='Thermal'?null:pvGen(it,a);if(g){const L=pvLayout(it,a);PVG.push([(it.name||'Roof')+', array '+(i+1),f2(g.kwp),FACET(L.s.face)+', '+f2(g.tilt)+'°',pvK(g.S),g.z.toFixed(2),pvK(g.kWh),g])}});if(it.bat&&(it.pv||[]).some(a=>a.type!=='Thermal'))BAT.push([FLn")
R("""tb(['Floor','Roof','Array','Type','Panels','Wp each','kWp','Facing','Tilt \\u00b0','Overshading','Collector type','Solar storage L'],PVA)+(PVA.length>1?kv([['Total PV kWp',f2(PVA.filter(r=>r[3]==='Solar PV').reduce((t,r)=>t+(+r[6]||0),0))]]):'')""",
"""(TH=>tb(['Floor','Roof','Array','Type','Panels','Wp each','System size kWp','Facing','Tilt \\u00b0','Overshading','Output kWh a year',...(TH?['Collector type','Solar storage L']:[])],TH?PVA:PVA.map(r=>r.slice(0,11))))(PVA.some(r=>r[3]==='Solar thermal'))+(PVA.some(r=>r[3]==='Solar PV')?kv([['Total PV system size',f2(PVA.filter(r=>r[3]==='Solar PV').reduce((t,r)=>t+(+r[6]||0),0))+' kWp'],['Total estimated PV output',PVG.length?pvK(PVG.reduce((t,r)=>t+Math.round(r[6].kWh),0))+' kWh a year':'']]):'')+(PVG.length?h3('How the solar output is worked out')+`<p class="note">DEAP method: output = 0.8 \\u00d7 system size \\u00d7 yearly solar radiation \\u00d7 overshading factor. The radiation is what falls on the panels in a year at their direction and tilt, from the DEAP 4.3 climate data.</p>`+tb(['Array','System size kWp','Direction and tilt','Solar radiation kWh/m\\u00b2 a year','Overshading factor','Output kWh a year'],PVG.map(r=>r.slice(0,6))):'')""")
# DEAP entries
R("L.s?r2(L.tilt||0):'',a.shade||PVSH[0]])});if(q.bat","L.s?r2(L.tilt||0):'',a.shade||PVSH[0],(g=>g?Math.round(g.kWh):'Not enough entered')(pvGen(q,a))])});if(q.bat")
R("'Peak power kWp','Orientation','Tilt °','Overshading'],Pv),...B,note('DEAP works out the annual generation from these.')]","'Peak power kWp','Orientation','Tilt °','Overshading','Output kWh a year'],Pv),kv('Total PV output (0.8 × kWp × solar radiation × overshading)',Pv.reduce((t,r)=>t+(+r[6]||0),0)||'','kWh a year'),...B,note('Output follows the DEAP 4.3 workbook (v1.1). Check it against the figure DEAP gives from the same entries.')]")
# DEAP 4.3 has a fifth PV overshading step, Severe
R("${opts(PVSH,a.shade||PVSH[0])}","${opts(a.type==='Thermal'?PVSH:PVSH.concat('Severe'),a.shade||PVSH[0])}")
open(sys.argv[2],'w').write(s);print('ok',len(s))
