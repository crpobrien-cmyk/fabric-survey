#!/usr/bin/env python3
# Puts the U-value calculator inside BER Work Book. Run after mb140.py and bl141.py.
#   python3 -I uv142.py in.html out.html
import sys, json, os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(D, p), encoding='utf-8').read()
s = open(sys.argv[1], encoding='utf-8').read()
assert 'function wallBu(' not in s, 'already applied'

def R(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:140])
    s = s.replace(a, b)

# ---- libraries, pop-up and code
libs = ''.join(rd('lib/' + f + '.js').rstrip() + '\n' for f in ('engine', 'window', 'data', 'draw'))
shell = '<style>' + rd('uv.css') + '</style><div id="app"><header><b id="ttl"></b><button id="undo" data-a="undo">Undo</button><button data-a="fresh" data-in="alone">Start again</button><button data-a="cancel">Cancel</button><button class="main" data-a="print" data-in="alone">Print or PDF</button><button class="main" data-a="use" data-in="survey">Use this U-value</button></header><div id="wrap"><main id="edit"><div id="form"></div><div id="out"><div id="fig"></div><div id="calc"></div></div></main></div><dialog id="dlg"></dialog><div id="toast" role="status" hidden></div></div>'
ui = 'window.UV_HTML=' + json.dumps(shell, ensure_ascii=False).replace('</', '<\\/') + ';\n' + rd('uv-ui.js')
for t in (libs, rd('uv-ui.js'), rd('uv-app.js')): assert '</script' not in t.lower()
i = s.index('<script>\n'); s = s[:i] + '<script id="uv-lib">\n' + libs + '</script>\n' + s[i:]
R('<script>blLoad()</script>', '<script id="uv-ui">\n' + ui + '</script>\n<script>blLoad()</script>')
R('<dialog id="wdD">', '<dialog id="uvD" aria-label="U-value calculator"><div id="uvH"></div></dialog>\n<dialog id="uvP" aria-labelledby="uvPT"><div class="rfh"><h2 id="uvPT">U-values</h2><button id="uvPX" aria-label="Close">&times;</button></div><div id="uvPB"></div></dialog>\n<dialog id="wdD">')
R('function wallU(r,i){const K=wcOf(r,i)', rd('uv-app.js').rstrip() + '\nfunction wallU(r,i){const K=wcOf(r,i)')
R('.wuc{border-collapse:collapse;', '#uvD{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;overflow:hidden;--b0:var(--card);--slab:var(--bg);--soft:var(--mut);--rule:var(--line);--field:var(--paper);--ok:var(--wn)}#uvH{height:100%}.uvr{display:flex;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}.uvr>div{flex:1 1 130px;min-width:0}#uvP{width:min(620px,95vw);max-height:92vh}.uvh{margin:12px 0 0;font-size:15px}.uvr small{display:block;color:var(--mut);font-size:12.5px}.buh{margin:10px 0 2px;font-size:13px}\n.wuc{border-collapse:collapse;')
s_css = '.wug{break-inside:avoid;margin:0 0 10px}'
R(s_css, s_css + '.budr{max-width:${P?\'150mm\':\'760px\'};margin:4px 0}.budr svg{width:100%;height:auto;font-family:Arial,sans-serif}.buh{margin:8px 0 2px;font-size:${P?9.5:13}px;break-after:avoid}.wug.bug{break-inside:auto}.bus,.budr{break-inside:avoid}')

# ---- number keypad inside the pop-up
R("document.addEventListener('pointerdown',e=>{const t=e.target;if(!kpOK(t)", "document.addEventListener('pointerdown',e=>{const t=e.composedPath()[0]||e.target;if(!kpOK(t)")
R("t.closest('dialog[open]:not(#kpD),#sel,#forms,#edSide')||document,", "t.closest('dialog[open]:not(#kpD),#sel,#forms,#edSide')||t.getRootNode(),")
R("const t=KP.el;if(!t||!document.contains(t))return;const ns", "const t=KP.el;if(!t||!t.isConnected)return;const ns")
R("if(v==='OK'){kpApply();kpClose()}else if(v==='N'){const ns=kpApply();setTimeout(()=>{let n=null;try{n=ns&&document.querySelector(ns)}", "if(v==='OK'){kpApply();kpClose()}else if(v==='N'){const kr=KP.next?KP.next.getRootNode():document,ns=kpApply();setTimeout(()=>{let n=null;try{n=ns&&kr.querySelector(ns)}")
R("kpClose();if(t&&document.contains(t)){KP.skip=t", "kpClose();if(t&&t.isConnected){KP.skip=t")
R("if(KP.skip&&e.target===KP.skip)KP.skip=null", "if(KP.skip&&(e.composedPath()[0]||e.target)===KP.skip)KP.skip=null")

# ---- walls
R(" if(parseFloat(d.wu)>0){o.calcU=o.U;o.U=+d.wu;", " const B=wallBu(r,i);if(B){o.calcU=o.U;o.U=B.b.U;o.src='bu';o.bu=B.b;o.layers=null;o.steps=[['U-value','Worked out from the build-up \"'+buName(B.b)+'\"'+(B.own?'':', set for this floor')+' (I.S. EN ISO 6946)',o.U.toFixed(2)+' W/m²K']];o.notes=[]}\n else if(parseFloat(d.wu)>0){o.calcU=o.U;o.U=+d.wu;")
R("entered:'U-value entered'}[o.src]", "entered:'U-value entered',bu:'worked out from the build-up'}[o.src]")
R("o.src==='orig'?' (original, entered)':' (calculated)')", "o.src==='orig'?' (original, entered)':o.src==='bu'?' (calculated build-up)':' (calculated)')")
R("function wallUHtml(r,i){const o=wallU(r,i);if(o.layers)", "function wallUHtml(r,i){const o=wallU(r,i);if(o.bu)return buShort(o.bu);if(o.layers)")
R('placeholder="W/m²K, optional" value="${d.wu??\'\'}"></label>', 'placeholder="W/m²K, optional" value="${d.wu??\'\'}"></label>${wallUvHtml(r,i)}')
R("function openWD(ri,wi){WDI={ri,wi};", "function openWD(ri,wi){WDI={ri,wi,bu:buOn((S.rooms[ri].wd||[])[wi],'wu')};")
R('<div id="wdUc" style="margin:4px 0 8px"></div>', '<div id="wdUc" style="margin:4px 0 8px"></div><div id="wdBu"></div>')
R("if(ru>0)tmp.ru=String(ru);else delete tmp.ru;const w=", "if(ru>0)tmp.ru=String(ru);else delete tmp.ru;wdBuPut(tmp);$('#wdBu').innerHTML=uvBtns('wd',WDI.bu);const w=")
R("if(ru>0)d.ru=String(ru);else delete d.ru;const bx=$('#wdIns .insb');if(bx)insPut(d,insRead(bx),false)}", "if(ru>0)d.ru=String(ru);else delete d.ru;wdBuPut(d);const bx=$('#wdIns .insb');if(bx)insPut(d,insRead(bx),false)}")
R("function wdUUpd(r,wi){", "function wdBuPut(d){if(WDI.bu){d.bu=WDI.bu;d.wu=String(WDI.bu.U)}else if(buOn(d,'wu')){delete d.bu;delete d.wu}}\nfunction wdUUpd(r,wi){")

# ---- toolbar, Welcome and assessments screens
R('<button data-pf="heat">Heating</button>', '<button data-pf="heat">Heating</button><button data-uvp="w">Wall U-values</button><button data-uvp="f">Floor U-values</button>')
R("$('#pfX').onclick=()=>$('#pfD').close();", "$('#uvPX').onclick=()=>$('#uvP').close();$('#pfX').onclick=()=>$('#pfD').close();")
R('<small>Choose a saved survey file</small></span></button>', '<small>Choose a saved survey file</small></span></button><button data-uva class="big"><b>U</b><span>U-value calculator<small>Work out a wall, roof, floor or window without a survey</small></span></button>')
R('<button id="hNew" class="on">', '<button data-uva>U-value calculator</button><button id="hNew" class="on">')
# printing from the calculator on its own: same preview window, its own page
i = s.rindex('</body>')
s = s[:i] + """<script>
{const rep=report,pvb=pvBody;
report=function(o){return UVC?uvReport(o||{},rep({...o,sec:Object.fromEntries(RSEC.map(([k])=>[k,false]))})):rep.apply(this,arguments)};
pvBody=function(){if(!UVC)return pvb.apply(this,arguments);$('#pvO').innerHTML='<p class="mut" style="font-size:12px">The drawing and full working of this U-value.</p>'};
$('#pvD').addEventListener('close',()=>{if(UVC){UVC=null;$('#pvD h2').textContent='Report preview'}})}
</script>
""" + s[i:]
R("const fname=ext=>((S.name||'survey')", "const fname=ext=>((UVC?'U-value '+buName({c:UVC}):S.name||'survey')")

# ---- floor panel
R("""plan to override one wall.</p>""", """plan to override one wall.</p>${floorUNote()}""")

# ---- construction and insulation text for walls
R("wcOf(r,i).wc,wtOf(r,i,w),wcOf(r,i).wi,wcOf(r,i).witTxt,", "wcBu(r,i).wc,wtOf(r,i,w),wcBu(r,i).wi,wcBu(r,i).witTxt,")
R("key=(()=>{const K=wcOf(r,i);return K.wc+", "key=(()=>{const K=wcBu(r,i);return K.wc+")
R("const K=wcOf(r,i),con=K.wc,ins=K.wi,im=K.witTxt,", "const K=wcBu(r,i),con=K.wc,ins=K.wi,im=K.witTxt,")
R("WL.push({ri,wi:i,", "WL.push({ri,wi:i,bf:K.bu?K.fill:null,")
R("!/filled/i.test(w.con||'')&&!/Cavity fill|Partial fill/.test(w.ins||'')", "(w.bf!=null?!w.bf:!/filled/i.test(w.con||'')&&!/Cavity fill|Partial fill/.test(w.ins||''))", 2)

# ---- roofs
R("cu=parseFloat(it.u),cert=cu>0,ins=it.ins||'Unknown',t=parseFloat(it.it)||0", "cu=parseFloat(it.u),cert=cu>0,bu=cert?buOn(it,'u'):null,ins=it.ins||'Unknown',t=parseFloat(it.it)||0")
R(" if(cert)steps.push(['Certified U-value','Entered value replaces the default above',f2(cu)+W]);\n return{U:cert?cu:Uc,Uc,cert,how,", " if(cert)steps.push(bu?['Calculated build-up','\"'+buName(bu)+'\" replaces the value above',f2(cu)+W]:['Certified U-value','Entered value replaces the default above',f2(cu)+W]);if(bu)how=buHow(bu);\n return{U:cert?cu:Uc,Uc,cert,bu,how,")
R("const ruSrc=ru=>ru.cert?'Certified'", "const ruSrc=ru=>ru.bu?'Calculated build-up':ru.cert?'Certified'")
R("${ru.cert?'Certified U-value':ru.calc", "${ru.bu?'Calculated build-up':ru.cert?'Certified U-value':ru.calc", 2)
R("uc:s.uc,u:s.u,yr:s.yr||it.yr", "uc:s.uc,u:s.u,bu:s.bu,yr:s.yr||it.yr")
R("""value="${it.u??''}" placeholder="Blank = default"></label>${xph(()=>RD.it""", """value="${it.u??''}" placeholder="Blank = default"></label>${uvBtns('roof',ru.bu)}${xph(()=>RD.it""")
R("""<div id="crU">${crU(it,s)}</div>""", """<div id="crU">${crU(it,s)}</div>${uvBtns('cr',buOn(s,'u'))}""")
R("insNm(it.ins,it.ito,it.inso,it.wb,it.wbt),insMm(it.it,it.ito,it.wb),r2(ru.U),ruSrc(ru)", "rfInsT(it),rfMmV(it),r2(ru.U),ruSrc(ru)", 2)
R("insulation ${insNm(it.ins,it.ito,it.inso,it.wb,it.wbt)}${insMmT(it.it,it.ito,it.wb)}, U ${f2(ru.U)}", "insulation ${rfInsT(it)}${rfMmT(it)}, U ${f2(ru.U)}")
R("s.ins||'Unknown',+s.it||'',r2(x.ru.U)", "buOn(s,'u')?rfInsT(s):s.ins||'Unknown',buOn(s,'u')?'':+s.it||'',r2(x.ru.U)")
R("insNm(s.ins,s.ito,s.inso,s.wb,s.wbt)}${insMmT(s.it,s.ito,s.wb)}", "rfInsT(s)}${rfMmT(s)}")
R("add=(lbl,ru,ttl)=>{if(!ru||!ru.calc)return;", "add=(lbl,ru,ttl)=>{if(!ru||!ru.calc||ru.bu)return;")

# ---- windows and doors
R("U:cert?cu:Uc,pct:A?Ag/A*100:0", "bu:cert?buOn(o,'u'):null,U:cert?cu:Uc,pct:A?Ag/A*100:0")
R("return{Uc,y,cert,U:cert?cu:Uc,t,lo", "return{Uc,y,cert,bu:cert?buOn(o,'u'):null,U:cert?cu:Uc,t,lo")
R("th:o.gth,yr:o.yr,u:o.u})", "th:o.gth,yr:o.yr,u:o.u,bu:o.bu})")
R("<span>${d.cert?'Certified U-value':'Default U-value'}</span>", "<span>${d.bu?'Calculated U-value':d.cert?'Certified U-value':'Default U-value'}</span>")
R("""margin:4px 0 0">${d.gb!=null?`From""", """margin:4px 0 0">${d.bu?`${esc(buHow(d.bu))} Without it: `:''}${d.gb!=null?`From""")
R("${w.cert?'certified':'default'}", "${w.bu?'calculated':w.cert?'certified':'default'}", 2)
R("<span>${d.cert?'Certified U-value':'Calculated U-value'}</span>", "<span>${d.bu?'Calculated build-up':d.cert?'Certified U-value':'Calculated U-value'}</span>")
R("du?(du.cert?'Certified':", "du?(du.bu?'Calculated build-up':du.cert?'Certified':")
R(":(wu.cert?'Certified':dw", ":(wu.bu?'Calculated build-up':wu.cert?'Certified':dw")
R("${du.cert?'certified':'weighted'} U", "${du.bu?'calculated':du.cert?'certified':'weighted'} U")
R("""placeholder="Blank = calculated" value="${o.u??''}"></label>`}""", """placeholder="Blank = calculated" value="${o.u??''}"></label>${opUvHtml(r,o)}`}""")
R("""<label>Certified U-value (W/m²K)<input data-f="ou" type="number" step="0.01" min="0" placeholder="Blank = default" value="${o.u??''}"></label>""", """<label>Certified U-value (W/m²K)<input data-f="ou" type="number" step="0.01" min="0" placeholder="Blank = default" value="${o.u??''}"></label>${opUvHtml(r,o)}""")
R("(u.cert?'Certified U':'')", "(u.bu?'Calculated build-up':u.cert?'Certified U':'')")

# ---- ground floors: areas by part, DEAP entries
R("G.set(k,g={fl,part:pt.n,y:pt.y,main:pt.k==='m',", "G.set(k,g={fl,k:pt.k,part:pt.n,y:pt.y,main:pt.k==='m',")
R("G.set(fl+'|i'+it.id,{fl,part:", "G.set(fl+'|i'+it.id,{fl,k:'i'+it.id,part:")
R("x=G.get(k)||{n:pt.n,y:pt.y,a:0,ov:0", "x=G.get(k)||{k:pt.k,n:pt.n,y:pt.y,a:0,ov:0")
R("s.P.map(x=>({n:x.n,y:x.y,a:x.no-(x.uo||0),e:x.e}))", "s.P.map(x=>({k:x.k,n:x.n,y:x.y,a:x.no-(x.uo||0),e:x.e}))")
R("out.push({ri,room:r.name,fl,part:pt.n,y:pt.y,a,over:nm,bs})", "out.push({ri,room:r.name,fl,pk:pt.k,part:pt.n,y:pt.y,a,over:nm,bs})")
R("{n:PN(g.part)+(g.y&&!g.main&&", "{k:g.k,n:PN(g.part)+(g.y&&!g.main&&")
R("const gft=susp?'Suspended timber ('+pr.susp.slice(5)+')':'Solid ground floor ('+gfCon().toLowerCase()+')';if(si===0)P2.forEach(x=>FE.push([",
  "const gft0=susp?'Suspended timber ('+pr.susp.slice(5)+')':'Solid ground floor ('+gfCon().toLowerCase()+')',gfB=(fl,x)=>gfCalc(fl,x.k,x.a,x.e),gfT=u=>!u||(u.c.type==='susp')===susp?gft0:u.c.type==='susp'?'Suspended ground floor':'Solid ground floor';if(si===0)P2.forEach(x=>{const gr=B&&BI&&BI.gr,u=gr?null:gfB(0,x),gft=gfT(u);FE.push([")
R("r2(x.a),r2(x.e),x.y||d0('prop','age'),ufh,'No']));if(B&&si===1)(bsGround()||[]).forEach(x=>FE.push([", "r2(x.a),r2(x.e),x.y||d0('prop','age'),ufh,'No',u?u.U.toFixed(2):''])});if(B&&si===1)(bsGround()||[]).forEach(x=>{const u=gfB(1,x),gft=gfT(u);FE.push([")
R("r2(x.a),r2(x.e),x.y||d0('prop','age'),ufh,'No']))});", "r2(x.a),r2(x.e),x.y||d0('prop','age'),ufh,'No',u?u.U.toFixed(2):''])})});")
R("||{si,part:x.part,y:x.y,bs:x.bs,a:0,ri:[]}", "||{si,fl:x.fl,pk:x.pk,part:x.part,y:x.y,bs:x.bs,a:0,ri:[]}")
R("r2(g.a),'',g.y||d0('prop','age'),ufh,'No'])});", "r2(g.a),'',g.y||d0('prop','age'),ufh,'No',(b=>b?b.U.toFixed(2):'')(fBu(g.fl,'x',g.pk))])});")
R("const k=[r[2],bk(r[5]),r[6],r[7]].join('|')", "const k=[r[2],bk(r[5]),r[6],r[7],r[8]].join('|')")
R("L[0][6],L[0][7]])})}", "L[0][6],L[0][7],L[0][8]])})}")
R("'Underfloor heating','Room in roof'],FE.concat(", "'Underfloor heating','Room in roof','U-value (blank = DEAP default)'],FE.concat(")
R("r2(rA),'','','No','Yes']]:[])", "r2(rA),'','','No','Yes','']]:[])")
R("r2(sm(FE,x=>x[4])),'','','']:null)", "r2(sm(FE,x=>x[4])),'','','','']:null)")
R("TOT.push(['Floors (heat loss)','',sm(FE,x=>x[3]),null,'Worked out in DEAP']);", "{const all=FE.length&&FE.every(x=>x[8]!=='');TOT.push(['Floors (heat loss)','',sm(FE,x=>x[3]),all?sm(FE,x=>x[3]*x[8]):null,all?undefined:'Worked out in DEAP'])}")
R("r2(sm(ua,x=>x[3]))+' (excl. floors)'", "r2(sm(ua,x=>x[3]))+(T2.some(x=>x[4])?' (excl. floors)':'')")
R("their U-value is worked out in DEAP.')", "their U-value is worked out in DEAP unless a calculated U-value is given in the floor entries.')")
R("note('Ground floor U-values are worked out in DEAP from the area, exposed perimeter and floor type. ", "note((FE.some(x=>x[8])?'Where the floor entries give a U-value, it was calculated from the floor build-up (working in the PDF report, section 7): enter it in DEAP in place of the default. Other ground':'Ground')+' floor U-values are worked out in DEAP from the area, exposed perimeter and floor type. ")

# ---- HLI, heat loss, grants, BER estimate
R("if(/^Exposed \\/ semi/.test(ty)){fAU+=(T214[bandOf(r[5])||'A']??1.2)*a;", "const bu=num(r[8]);if(bu!=null)fBuN++;if(/^Exposed \\/ semi/.test(ty)){fAU+=(bu??T214[bandOf(r[5])||'A']??1.2)*a;")
R("const u=floorU(/^Suspended/.test(ty)?'susp':/above unheated basement/.test(ty)?'ub':'solid',p/a,bandOf(r[5]));", "const u=bu??floorU(/^Suspended/.test(ty)?'susp':/above unheated basement/.test(ty)?'ub':'solid',p/a,bandOf(r[5]));")
R("let fAU=0,fA=0;const FE=", "let fAU=0,fA=0,fBuN=0;const FE=")
i = s.index('window.hliCalc=function'); j = s.index(' return{', i); k = s.index('fA,', j)
assert k - j < 400, 'hliCalc result'
s = s[:k] + 'fBuN,' + s[k:]
R("G=gfPA(),susp=gfSusp(),bs=hasBs(),y=yOf();", "G=gfPA(),GP=gfParts(),susp=gfSusp(),bs=hasBs(),y=yOf();")
R("// floor\n   if(fl===0){if(bs&&BU){", "// floor\n   const gu=fl===0&&!(bs&&BU&&BU.b.gr)||bs&&fl===1?gfRoomU(r,GP):null,guN='Calculated build-up (ISO 13370)';\n   if(fl===0){if(bs&&BU){")
R("gr?BU.U:floorU('solid',BU.pa,band),K.to,gr?'Heated basement default (DEAP Table 2.13)':gNote(BU.pa),1)", "gr?BU.U:gu?gu.U:floorU('solid',BU.pa,band),K.to,gr?'Heated basement default (DEAP Table 2.13)':gu?guN:gNote(BU.pa),1)")
R("add('f',gName,'',c.area,floorU(susp?'susp':'solid',pa,band),K.to,gNote(pa),1)", "add('f',gName,'',c.area,gu?gu.U:floorU(susp?'susp':'solid',pa,band),K.to,gu?guN:gNote(pa),1)")
R("rb,floorU(susp?'susp':'solid',pa,band),K.to,gNote(pa),1)", "rb,gu?gu.U:floorU(susp?'susp':'solid',pa,band),K.to,gu?guN:gNote(pa),1)")
R("'',a,T214[band||'A'],Tun(Ti),'DEAP Table 2.14 exposed / semi-exposed floor'+(band?', age band '+band:', no year so age band A'),1)", "'',a,(xb=>xb?xb.Uo:T214[band||'A'])(fBu(fl,'x',partOf(r).k)),Tun(Ti),fBu(fl,'x',partOf(r).k)?'Calculated build-up':'DEAP Table 2.14 exposed / semi-exposed floor'+(band?', age band '+band:', no year so age band A'),1)")
R(" and age band. Ground floor loss is taken", " and age band, unless a floor build-up was entered. Ground floor loss is taken")
R("note:'DEAP default floor U-values (Table 2.13) from area, exposed perimeter and age band'}", "note:H.fBuN?'Calculated floor build-ups where entered, otherwise the DEAP default':'DEAP default floor U-values (Table 2.13) from area, exposed perimeter and age band'}")
R("add('Ground floor U-values','DEAP defaults');", "add('Ground floor U-values',H.fBuN?'calculated build-ups where entered, otherwise DEAP defaults':'DEAP defaults');")

# ---- check before DEAP
R("fl=r.fl||0,d=(r.wd||[])[wi]||{},f=S.floors[fl]||{},x=ex.get(fl)", "if(wallBu(r,wi))return;const fl=r.fl||0,d=(r.wd||[])[wi]||{},f=S.floors[fl]||{},x=ex.get(fl)") if s.count("const fl=r.fl||0,d=(r.wd||[])[wi]||{},f=S.floors[fl]||{},x=ex.get(fl)") == 0 else R("const fl=r.fl||0,d=(r.wd||[])[wi]||{},f=S.floors[fl]||{},x=ex.get(fl)", "if(wallBu(r,wi))return;const fl=r.fl||0,d=(r.wd||[])[wi]||{},f=S.floors[fl]||{},x=ex.get(fl)")
R("if(!(S.tm&&S.tm.gf)&&!has(p.susp))add(", "const GB=gfParts().map(gfUse);if(!gfSusp()&&GB.some(u=>u&&u.c.type==='susp'&&/^soft$/.test((u.c.layers[0]||{}).matId)))add(G2,K,'Suspended timber floor build-up, but Property details says no suspended wooden ground floor',{k:'prop'},'It changes the infiltration in DEAP');if(GB.some(u=>u&&u.r.warn.length))add(G2,K,'Ground floor build-up: '+GB.find(u=>u&&u.r.warn.length).r.warn[0],{fl:hasBs()?1:0});\n if(!(S.tm&&S.tm.gf)&&!has(p.susp)&&!(GB.length&&GB.every(Boolean)))add(")

# ---- PDF report
R('.map((g,j)=>`<div class="wug"><h4>${j+1}. ${esc([...g.P]', '.map((g,j)=>`<div class="wug${g.o.bu?\' bug\':\'\'}"><h4>${j+1}. ${esc([...g.P]')
R("const k=JSON.stringify([o.steps,o.notes]);", "const k=JSON.stringify([o.steps,o.notes,o.bu?o.bu.c:0]);")
R("${wallUHtml(S.rooms[g.w.ri],g.w.wi)}</div>`).join('')}</div>`+semiCalcHtml", "${g.o.bu?buFull(g.o.bu.c):wallUHtml(S.rooms[g.w.ri],g.w.wi)}</div>`).join('')}</div>`+semiCalcHtml")
R("+wuCalcHtml(D)+bsCalcHtml(tb)", "+wuCalcHtml(D)+buCalcHtml()+bsCalcHtml(tb)")
R("+kv([['Ground floor construction',gfCon()]])", "+kv([['Ground floor construction',gfCon()]])+(GR=>GR.some(r=>r[4])?h3('Ground floor U-values')+tb(['Floor','Part','Area m\\u00b2','Exposed perimeter m','U-value','Source'],GR)+'<p class=\"note\">Working is in section 7.</p>':'')(gfURows())")
R("return[(S.floors[x.fl]||{}).name||'',x.room,x.over.join(', '),f2(x.a),'Exposed / semi exposed',b?", "const q=fBu(x.fl,'x',x.pk);return[(S.floors[x.fl]||{}).name||'',x.room,x.over.join(', '),f2(x.a),'Exposed / semi exposed',q?q.U.toFixed(2)+' (calculated build-up)':b?")
R("(DEAP Table 2.14 U-value by age band)", "(DEAP Table 2.14 U-value by age band, unless a build-up was entered)")
R("['Semi-exposed wall net m2',", "...gfURows().filter(r=>r[4]).map(r=>['Ground floor U-value, '+r[1],+r[4]]),['Semi-exposed wall net m2',")
open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('ok', len(s))
