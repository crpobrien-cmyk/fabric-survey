# Semi-exposed walls: U = 1 / (1/Uo + Ru) (Colin 2026-12-24; DEAP Manual 3.3 and S6.1), with the working in PDF section 7.
# usage: python3 semi139.py in.html out.html   (un-built source, before ber136.py). Every replacement must match exactly once.
import sys
s=open(sys.argv[1]).read(); assert 'function semiU(' not in s,'already patched'
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("const wallUTxt=o=>","""/* Semi-exposed walls (to a garage, corridor or other unheated space): U = 1 / (1/Uo + Ru).
   Ru: typed on the wall (TGD L Tables A3 to A5 or calculated), else the DEAP S6.1 default. `tick`: Uo is a Table S3 default and Ru the DEAP default, so DEAP
   applies Ru itself when 'Wall is semi-exposed' is ticked. A final U-value typed on a wall that is only semi-exposed is used as it is. */
function semiU(r,i,o,only){o=o||wallU(r,i);const d=(r.wd||[])[i]||{},own=parseFloat(d.ru)>0,Ru=own?parseFloat(d.ru):dApt()?.4:.25,f3=v=>(Math.round(v*1000)/1000).toFixed(3),x={o,Ru,own,U:null,tick:false,steps:[]};if(o.U==null)return x;
 if(o.src==='entered'&&only){x.U=o.U;x.final=true;x.steps.push(['U-value entered','Entered as the final U-value of this wall, so no resistance is added for the unheated space',o.U.toFixed(2)+' W/m\\u00b2K']);return x}
 const R0=1/o.U;x.U=Math.round(100/(R0+Ru))/100;x.tick=o.src==='default'&&!own;
 x.steps.push(['U-value of the wall itself','Uo, '+({default:'DEAP default, Table 2.21 (S3)',observable:'DEAP Table 2.24 default',orig:'original U-value entered',entered:'U-value entered'}[o.src]||'calculated from the added insulation'),o.U.toFixed(2)+' W/m\\u00b2K'],['Resistance of the wall','R = 1 \\u00f7 '+o.U.toFixed(2),f3(R0)+' m\\u00b2K/W'],
  ['Unheated space','Ru, '+(own?'entered for this wall':'DEAP S6.1 default for '+(dApt()?'an apartment or maisonette':'a house')),f3(Ru)+' m\\u00b2K/W'],['Semi-exposed U-value',`U = 1 \\u00f7 (${f3(R0)} + ${f3(Ru)})`,x.U.toFixed(2)+' W/m\\u00b2K']);return x}
const semiOnly=w=>!((w.ext?w.net:w.upE)>.01),semiDeap=x=>x.tick?`In DEAP: enter ${x.o.U.toFixed(2)} and tick "Wall is semi-exposed". DEAP then adds the Ru itself.`:`In DEAP: enter ${x.U.toFixed(2)} and leave "Wall is semi-exposed" unticked, because the Ru is already in it.`;
const stepTbl=S=>`<table class="wuc"><tr><th>Step</th><th>Working</th><th>Value</th></tr>${S.map(s=>`<tr><td>${esc(s[0])}</td><td>${esc(s[1])}</td><td style="white-space:nowrap">${esc(s[2])}</td></tr>`).join('')}</table>`;
const semiHtml=x=>x.U==null?'':stepTbl(x.steps)+`<p class="mut" style="margin:2px 0">${esc(semiDeap(x))}</p>`;
const semiForm=(r,i,only)=>{const x=semiU(r,i,null,only);return x.U==null?'':`<p style="margin:8px 0 4px"><b>Semi-exposed U-value: ${x.U.toFixed(2)} W/m\\u00b2K</b></p><details><summary>Show working</summary>${semiHtml(x)}</details>`};
const RUL='Resistance of the unheated space, Ru (m\\u00b2K/W)',ruPh=()=>'blank = DEAP default, '+(dApt()?'0.4':'0.25');
const wallUTxt=o=>""")
# wall panel
R("""<details><summary>Show working</summary>${wallUHtml(r,i)}</details>`})()}`}""","""<details><summary>Show working</summary>${wallUHtml(r,i)}</details>${w.semi||w.snet>.01?`<label>${RUL}<input data-f="ru" type="number" step="0.01" min="0" value="${d.ru??''}" placeholder="${ruPh()}"></label><div id="wsU">${semiForm(r,i,semiOnly(w))}</div>`:''}`})()}`}""")
R("|^wu0$|^wi[tl][23]?$/.test(f)&&r)","|^wu0$|^ru$|^wi[tl][23]?$/.test(f)&&r)")
R(" refresh();if(o){const d=$('#dU');"," refresh();if(f==='ru'&&r){const el=$('#wsU');if(el)el.innerHTML=semiForm(r,sel.w,semiOnly(calc()[sel.r].walls[sel.w]))}if(o){const d=$('#dU');")
# wall dialog
R("""<div id="wdUc" style="margin:4px 0 8px"></div>""","""<div id="wdUc" style="margin:4px 0 8px"></div><div id="wdRw" style="display:none"><span class="rl">RESISTANCE OF THE UNHEATED SPACE, Ru (m²K/W)</span><input id="wdRu" type="number" step="0.01" min="0" inputmode="decimal"><div id="wdSu" style="margin:4px 0 8px"></div></div>""")
R("$('#wdU0').value=d.wu0??'';","$('#wdU0').value=d.wu0??'';$('#wdRu').value=d.ru??'';$('#wdRu').placeholder=ruPh();")
R("else delete d.wu0;const bx=$('#wdIns .insb');if(bx)insPut(d,insRead(bx),false)}","else delete d.wu0;const ru=parseFloat($('#wdRu').value);if(ru>0)d.ru=String(ru);else delete d.ru;const bx=$('#wdIns .insb');if(bx)insPut(d,insRead(bx),false)}")
R("else delete tmp.wu0;const bx=","else delete tmp.wu0;const ru=parseFloat($('#wdRu').value);if(ru>0)tmp.ru=String(ru);else delete tmp.ru;const w=calc()[S.rooms.indexOf(r)].walls[wi],ev=$('#wdE').value,sm=ev==='2'||!w.semi&&w.snet>.01&&ev!=='0';let sh='';const bx=")
R("h=wallUHtml(r,wi)}finally","h=wallUHtml(r,wi);if(sm)sh=semiForm(r,wi,ev==='2'||semiOnly(w))}finally")
R("<summary>Show working</summary>${h}</details>`}","<summary>Show working</summary>${h}</details>`;$('#wdRw').style.display=sm?'':'none';$('#wdSu').innerHTML=sh}")
R("$('#wdU0').addEventListener('input',","['wdRu','wdE'].forEach(k=>$('#'+k).addEventListener('input',()=>{if(WDI)wdUUpd(S.rooms[WDI.ri],WDI.wi)}));$('#wdU0').addEventListener('input',")
# Excel
R("'Above neighbour m2','Above neighbour counted as']]","'Above neighbour m2','Above neighbour counted as','Semi-exposed U-value']]")
R("w.up>.01?(w.ua==='1'?'Exposed':w.ua==='2'?'Semi-exposed':'Not exposed'):''])","w.up>.01?(w.ua==='1'?'Exposed':w.ua==='2'?'Semi-exposed':'Not exposed'):'',w.snet>.01?semiU(r,i,null,semiOnly(w)).U??'':''])")
# figures for the PDF and the DEAP entries
R("wt:wtOf(r,i,w),yr:yrWall(r,i),bg});","wt:wtOf(r,i,w),yr:yrWall(r,i),bg,su});")
R("return q!=null?q.toFixed(2):(d.wu||'')})();WL.push(","return q!=null?q.toFixed(2):(d.wu||'')})(),su=sn>.01?semiU(r,i,null,en<.01):null;WL.push(")
R("t.en+=en;t.sn+=sn});","t.en+=en;t.sn+=sn;if(su){t.sg=t.sg||new Map();const k=su.U+'|'+su.tick,q=t.sg.get(k)||{x:su,a:0};q.a+=sn;t.sg.set(k,q)}});")
R("const wtRows=D.WT.map(t=>[t.part,t.con,t.ins+(t.im?' '+t.im+' mm':''),t.u||'',r2(t.en),r2(t.sn)]);","const wtRows=D.WT.flatMap(t=>{const a=[t.part,t.con,t.ins+(t.im?' '+t.im+' mm':'')];return[...(t.en>.005?[[...a,'Exposed',t.u||'',r2(t.en)]]:[]),...(t.sg?[...t.sg.values()].map(q=>[...a,'Semi-exposed',q.x.U==null?'':q.x.U.toFixed(2),r2(q.a)]):[])]});")
R("tb(['Part','Construction','Insulation','U-value','Exposed net m²','Semi-exposed net m²'],wtRows)","tb(['Part','Construction','Insulation','Exposure','U-value','Net area m²'],wtRows)")
R("U-value working is in section 7 (Wall U-value calculations).","Semi-exposed U-values include the resistance of the unheated space. U-value working is in section 7 (Wall U-value calculations).")
R("w.ins+(w.im?' '+w.im+' mm':''),w.u]);","w.ins+(w.im?' '+w.im+' mm':''),w.su&&w.su.U!=null?(w.en>.01?w.u+' / ':'')+w.su.U.toFixed(2)+' semi-exposed':w.u]);")
# section 7
R("${wallUHtml(S.rooms[g.w.ri],g.w.wi)}</div>`).join('')}</div>`}","${wallUHtml(S.rooms[g.w.ri],g.w.wi)}</div>`).join('')}</div>`+semiCalcHtml(D,P2)}\n"
"""function semiCalcHtml(D,P2){const G=new Map();D.WL.forEach(w=>{const x=w.su;if(!x||x.U==null)return;const base=P2.findIndex(g=>g.L.includes(w.fl+' '+w.room+' '+w.wall)),k=[base,x.Ru,x.U,x.final].join('|');let g=G.get(k);if(!g)G.set(k,g={x,w,base,L:[],a:0});g.L.push(w.fl+' '+w.room+' '+w.wall);g.a+=w.sn});if(!G.size)return'';
 return`<div class="brk"><h3>Semi-exposed wall U-value calculations</h3><p class="note">Walls to an unheated space (garage, corridor, unheated room). DEAP Manual 3.3: U = 1 \\u00f7 (1/Uo + Ru), where Uo is the U-value of the wall itself and Ru is the resistance of the unheated space.</p>${[...G.values()].map((g,j)=>`<div class="wug"><h4>${P2.length+j+1}. Semi-exposed: ${esc(g.w.con||'')}${g.w.ins&&g.w.ins!=='None'?', '+esc(g.w.ins):''} \\u2014 U = ${g.x.U.toFixed(2)} W/m\\u00b2K</h4><p class="note">Applies to: ${esc(g.L.join(', '))} (${(Math.round(g.a*100)/100).toFixed(2)} m\\u00b2).${g.base>=0&&!g.x.final?` Uo comes from calculation ${g.base+1} above.`:''}</p>${semiHtml(g.x)}</div>`).join('')}</div>`}""")
# DEAP entries 2.3, and the wall heat loss used by the HLI and the estimate
R("if(t.sn>.005)rows.push([ds,yr,r2(t.sn),t.u,'Yes'])});const wa=","if(t.sg)t.sg.forEach(q=>{const x=q.x,rw=[ds+(x.tick?'':', semi-exposed'),yr,r2(q.a),x.U==null?'':(x.tick?t.u:x.U.toFixed(2)),x.tick?'Yes':'No, Ru already in the U-value'];sU.set(rw,x);rows.push(rw)})});const uE=x=>sU.has(x)?sU.get(x).U:x[3],wa=")
R(" {const rows=[];D.WT.forEach(t=>{const yr="," {const rows=[],sU=new Map();D.WT.forEach(t=>{const yr=")
R("ws=sm(rows.filter(x=>x[4]==='Yes'),x=>x[2]);TOT.push(['Walls','',wa,wu?sm(rows,x=>x[2]*x[3]):null]);sec('2. Building','2.3 Walls',[","ws=sm(rows.filter(x=>sU.has(x)),x=>x[2]);TOT.push(['Walls','',wa,wu?sm(rows,x=>x[2]*uE(x)):null]);const tk=rows.filter(x=>sU.has(x)&&sU.get(x).tick);sec('2. Building','2.3 Walls',[...(tk.length?[kv('Semi-exposed rows marked Yes','tick \"Wall is semi-exposed\"; DEAP then gives U '+[...new Set(tk.map(x=>uE(x).toFixed(2)))].join(', '))]:[]),")
# ratings and grants
R("g.a+=a;g.au+=a*u;\n   const k=[w.part,w.con,w.ins&&w.ins!=='None'?w.ins:'',u.toFixed(2)].join('|');const p=g.parts.get(k)||{n:[w.part,w.con,w.ins&&w.ins!=='None'?w.ins+(w.im?' '+w.im+' mm':''):'no added insulation'].filter(Boolean).join(', '),a:0,u};p.a+=a;g.parts.set(k,p)});",
"g.a+=a;[[+w.en||0,u,''],[+w.sn||0,w.su&&w.su.U!=null?w.su.U:u,'semi-exposed']].forEach(([a,u,sx])=>{if(a<.005)return;g.au+=a*u;\n   const k=[w.part,w.con,w.ins&&w.ins!=='None'?w.ins:'',u.toFixed(2),sx].join('|');const p=g.parts.get(k)||{n:[w.part,w.con,w.ins&&w.ins!=='None'?w.ins+(w.im?' '+w.im+' mm':''):'no added insulation',sx].filter(Boolean).join(', '),a:0,u};p.a+=a;g.parts.set(k,p)})});")
R("a:(+w.en||0)+(+w.sn||0),u:w.u,cav,","a:(+w.en||0)+(+w.sn||0),u:w.su&&w.su.U!=null&&+w.u>0?String(((+w.en||0)*w.u+(+w.sn||0)*w.su.U)/((+w.en||0)+(+w.sn||0))):w.u,cav,")
open(sys.argv[2],'w').write(s);print('ok',len(s))
