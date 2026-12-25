# Big boiler list: python3 bl141.py in.html out.html (in.html already has mb140.py applied)
import sys,os
s=open(sys.argv[1]).read();B=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bl-block.js')).read()
def R(a,b):
  global s
  assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
R("const HARPURL=",B+"const HARPURL=")
# one product list
R("PROD=(window.PROD0||[]).concat(L);","PROD=(window.PROD0||[]).concat(L,BL);")
R("if(!c)return prodAll();const L=prodAll().filter(x=>!x.c||c.includes(x.c));return L.length?L:prodAll()};","if(!c)return pUse().filter(x=>!x.bl);const L=pUse().filter(x=>x.bl||!x.c||c.includes(x.c));return L.length?L:pUse()};")
R("return L.length||!m?L:prodAll().filter(x=>String(x.mk).toLowerCase()===m)};","return L.length||!m?L:pUse().filter(x=>String(x.mk).toLowerCase()===m)};")
R("if(!b)return null;return prodAll().find(","if(!b)return null;return pUse().find(")
R("return[...new Set(prodAll().filter(x=>String(x.md).toLowerCase()===b","return[...new Set(pUse().filter(x=>String(x.md).toLowerCase()===b")
R("${pModels(mk,p).slice(0,400)","${pModels(mk,p).filter((x,i,a)=>!x.bl||a.findIndex(y=>y.md===x.md)===i).slice(0,400)")
R("${esc([x.mk,x.q,x.fuel,x.kw?x.kw+' kW':'',x.eff?x.eff+'%':'']","${esc((x.bl?[x.mk]:[x.mk,x.q,x.fuel,x.kw?x.kw+' kW':'',x.eff?x.eff+'%':''])")
R("M=prodAll().filter(y=>lcT(y.md)===lcT(h[p+'md'])","M=pUse().filter(y=>lcT(y.md)===lcT(h[p+'md'])")
R("M.every(y=>!y.q||y.my)","M.every(y=>!y.q||y.my||y.bl)")
# fill: only what every matching product agrees on, so an unchosen size fills nothing wrong
R("function hsFill(x){const h=S.heat,y=prodAll().find(p=>lcT(p.mk)===lcT(h.mk)&&lcT(p.md)===lcT(h.md)&&lcT(p.q)===lcT(h.q))||(x&&x.my&&x.q?null:x)||{},old=","function hsFill(){const h=S.heat,C=pHit(h),ex=C.length&&lcT(C[0].q)===lcT(h.q),y={},old=")
R("nw=lcT(h.q)?['q']:[];MYF.forEach(f=>{","nw=lcT(h.q)?['q']:[];MYF.forEach(f=>{const V=[...new Set(C.map(p=>String(p[f]??'')).filter(v=>v||!ex))];if(V.length===1)y[f]=V[0];")
R("hsFill(x);effAuto('md')}","hsFill();effAuto('md')}")
R("const y=prodAll().find(p=>lcT(p.mk)===lcT(h.mk)&&lcT(p.md)===lcT(h.md)&&lcT(p.q)===lcT(h.q)),had=","const y=pHit(h).some(p=>p.my||p.bl),had=")
R("hsFill(null);effAuto(k);heatRender();refresh()}else if(k==='q'&&(y&&y.my||had)){hsFill(y&&y.my?y:null);","hsFill();effAuto(k);heatRender();refresh()}else if(k==='q'&&(y||had)){hsFill();")
R("if(e.target.tagName==='SELECT'){mySave(k);myShow()}","if(e.target.tagName==='SELECT'){if(k==='sys'&&pHit(h).some(p=>p.bl)){hsFill();effAuto(k);heatRender();refresh()}mySave(k);myShow()}")
# saved boilers
R("const myList=()=>Object.values(myAll()).filter(x=>!x.del)","const myList=()=>Object.values(myAll()).filter(x=>!x.del&&!x.lst)")
R("function mySave(k){const h=S.heat||{}","function mySave(k){if(BLW)return;const h=S.heat||{}")
R("hist.last=null;S=d;effLearn();","hist.last=null;S=d;if(!BLW)effLearn(1);")
R("hv('effs')!=='DEAP default'){o.eff=e;","hv('effs')!=='DEAP default'&&hv('effs')!==BLS){o.eff=e;")
# efficiency: imported list, then a figure typed for this boiler, then the big list
R("function effLearn(){","function effLearn(load){")
R("||hv('effs')==='DEAP default')return;const m=","||hv('effs')==='DEAP default')return;const bx=blHit();if(bx)return blLearn(bx,e,load);if(hv('effs')===BLS)return;const m=")
R("const P=prodAll().filter(p=>!p.my&&l(p.md)","const P=prodAll().filter(p=>!p.my&&!p.bl&&l(p.md)")
R("const m=isBoiler()?effMem()[effKey(h)]:null;return m?{v:m.e,src:m.s,harp:m.h,why:'figure entered before for this boiler'}:null}",
  "const bx=blHit(),bm=bx&&blMine(bx);if(bm)return{v:bm.eff,src:bm.s,harp:bx.harp,why:'figure entered before for this boiler'};const m=isBoiler()?effMem()[effKey(h)]:null;if(m)return{v:m.e,src:m.s,harp:m.h,why:'figure entered before for this boiler'};\n const H=pHit(h).filter(p=>p.bl);return H.length&&H[0].eff&&H.every(p=>p.eff===H[0].eff)?{v:H[0].eff,src:H[0].src,harp:bx?bx.harp:'',bl:1,why:H[0].src===BLS?'figure from the UK boiler list of December 2012':'HARP figure from the boiler list'}:null}")
R("if(k==='effs'){","if(k==='effs'&&auto&&!blank&&h.effs!=='DEAP default'&&h.effs!==BLS){const kn=effKnown();if(kn&&kn.bl&&kn.v===parseFloat(h.eff)){h.hsa=h.hsa.filter(f=>f!=='eff');effLearn();return}}\n if(k==='effs'){")
R("else if(hv('effs')==='DEAP default')h.effs='HARP database'}effLearn()}","else if(hv('effs')==='DEAP default'||hv('effs')===BLS)h.effs='HARP database'}effLearn()}")
R(":`Filled in: ${esc(kn?kn.why:'figure for this model')}.`",":hv('effs')===BLS?'Filled in from the UK boiler list of December 2012. Check it on HARP, then change the source above to HARP database.':`Filled in: ${esc(kn?kn.why:'figure for this model')}.`")
R("['DEAP default','HARP database','Manufacturer declared']","['DEAP default','HARP database','Manufacturer declared'].concat(hv('effs')===BLS?[BLS]:[])")
R("if(es==='HARP database'&&!has(h.harp))","if(es===BLS)add(G4,K,'Boiler efficiency is from the 2012 UK boiler list',{k:'heat'},h.eff+'% is being used. Check it on HARP, then change the source to HARP database');if(es==='HARP database'&&!has(h.harp))")
# button and wording
R("<b style=\"display:block;margin:6px 0 2px\">Heat source details</b>","<b style=\"display:block;margin:6px 0 2px\">Heat source details</b>${gasOil()?'<button type=\"button\" class=\"on\" data-hsa=\"find\" style=\"width:100%;margin:2px 0 6px\">Find a boiler</button>':''}")
R("function hsDetails(g){const n=prodAll().length","function hsDetails(g){const n=pUse().length")
R("if(e.target.dataset.hsa==='my')myDlg()","if(e.target.dataset.hsa==='my')myDlg();if(e.target.dataset.hsa==='find')blOpen()")
R("that are not in the built-in list.","that are not in the main list.")
i=s.rfind('</body>');s=s[:i]+"<script>blLoad()</script>\n"+s[i:]
open(sys.argv[2],'w').write(s)
