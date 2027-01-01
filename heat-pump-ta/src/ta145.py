# Heat pump technical assessment. python3 ta145.py in.html out.html  (ta-block.js, ta-form.js and SEAI form sit beside this file)
import sys,os,base64
D=os.path.dirname(os.path.abspath(__file__));s=open(sys.argv[1]).read()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# an upgraded version on screen is a temporary copy: never saved, never in the undo list
R("const persist=()=>{if(!ID)return;try{","const persist=()=>{if(!ID||window.TAV)return;try{")
R("function track(){const j=ser(S)","function track(){if(window.TAV)return;if(S.ta&&window.taStamp)taStamp(S);const j=ser(S)")
R("function applyHist(j){S=des(j);","function applyHist(j){const ta0=S.ta;S=des(j);if(ta0)S.ta=ta0;")
R("const t0=e.target.dataset||{};\n if(tool==='select'&&t0.rc!=null)","const t0=window.TAV?{}:e.target.dataset||{};\n if(tool==='select'&&t0.rc!=null)")
# which survey element each table row came from
R("r2=v=>Math.round(v*100)/100;let fa=0,en=0,wa=0,da=0;","r2=v=>Math.round(v*100)/100;let fa=0,en=0,wa=0,da=0;if(window.taRefs)taRefs(T);")
R(":['','',''])])})})});\n IT().forEach(it=>{const fn=S.floors[it.fl||0]?.name||'',yr=",":['','',''])]);T.Openings[T.Openings.length-1].ref='o|'+(r.rid||'')+'|'+(o.oid||'')})})});\n IT().forEach(it=>{T.cur=it;T.rwn=0;const fn=S.floors[it.fl||0]?.name||'',yr=")
R(" SYS().forEach(x=>T.Systems.push(x));"," delete T.cur;delete T.rwn;SYS().forEach(x=>T.Systems.push(x));")
R("a:+r[8]||0,u:r[10],cur:","ref:r.ref,a:+r[8]||0,u:r[10],cur:")
R("a:+r[8]||0,u:r[11],attic:","ref:r.ref,a:+r[8]||0,u:r[11],attic:")
R("+(w.ins&&w.ins!=='None'?', '+w.ins:'')+')',fl:w.fl,a:","+(w.ins&&w.ins!=='None'?', '+w.ins:'')+')',ref:'w|'+((S.rooms[w.ri]||{}).rid||'')+'|'+w.wi,fl:w.fl,a:")
# crawl space U-value and floor U-values set by an upgrade
R("return{fl,b,below,cov,oth,on:OR.names,a,ru,raf,","if(+it.cruo>0){ru.U=+it.cruo;ru.cert=true;ru.calc=false;ru.bu=null}return{fl,b,below,cov,oth,on:OR.names,a,ru,raf,")
R("L[0][6],L[0][7],L[0][8]])})}","L[0][6],L[0][7],L[0][8]])});if(S.taF)FE.forEach(r=>{const u=S.taF[[r[0],r[2],r[5]].join('|')];if(u>0)r[8]=(+u).toFixed(2)})}")
R("let fAU=0,fA=0,fBuN=0;const FE=","let fAU=0,fA=0,fBuN=0;const fR=[];const FE=")
R("if(/^Exposed \\/ semi/.test(ty)){fAU+=(bu??T214[bandOf(r[5])||'A']??1.2)*a;","const fk={k:[r[0],r[2],r[5]].join('|'),n:r[0],part:r[1],t:ty,a,u:bu,def:bu==null};fR.push(fk);if(/^Exposed \\/ semi/.test(ty)){fk.u=bu??T214[bandOf(r[5])||'A']??1.2;fAU+=fk.u*a;")
R("bandOf(r[5]));fAU+=u*a;A+=a;fA+=a});","bandOf(r[5]));fk.u=u;fAU+=u*a;A+=a;fA+=a});")
# whole-house extract, supply and balanced ventilation (DEAP 4.3 workbook, Vent tab H54 to H59); only used by an upgraded version
R("neff=vm==='Balanced MVHR'?","neff=S.taV?({nat:x>1?x:.5+.5*x*x,loft:(x>1?x:.5+.5*x*x)+20/V,out:Math.max(.5,x+.25),ext:Math.max(.5,x+.25),bal:x+.5,mvhr:x+.5*(1-eta)})[S.taV]:vm==='Balanced MVHR'?")
R("return{hli:HLC/TFA,HLC,AU,fAU,","return{fR,hli:HLC/TFA,HLC,AU,fAU,")
# grants screen: button and shared figures
R("  ${sel.length?'<h2>Road map</h2><div id=\"wiM\">'","  ${window.taAddHtml&&sel.length?taAddHtml(sel):''}\n  ${sel.length?'<h2>Road map</h2><div id=\"wiM\">'")
R(" window.grWhatIf=()=>whatIfRatings(gpSel());"," window.grWhatIf=()=>whatIfRatings(gpSel());window.grTA=()=>{const sel=gpSel();return{sel,g:whatIf(sel).g,bad:(S.gw||{})}};window.taGr={ratings,grants,BANDS,BC,bandOf,GR,eur,htype,yearBuilt,UP};")
form=base64.b64encode(open(D+'/../SEAI-Technical-Assessment-Form-V0.9-blank.xlsx','rb').read()).decode()
blk='<script id="heat-pump-ta">\n'+open(D+'/ta-block.js').read()+'\n'+open(D+'/ta-form.js').read().replace('%%FORM%%',form)+'\n</script>\n'
m='<script id="uv-ui">';assert s.count(m)==1;s=s.replace(m,blk+m)
open(sys.argv[2],'w').write(s);print('ok',len(s))
