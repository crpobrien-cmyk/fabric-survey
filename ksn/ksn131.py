# Adds the KSN tick boxes and the KSN quantities PDF. usage: python3 ksn131.py in.html out.html
# NOT cleared for the live app (Colin, 22 Dec 2026). Every replacement must match exactly once, so it fails loudly if the app has moved on.
import sys, os
s=open(sys.argv[1]).read(); assert 'ksn-quantities' not in s, 'already patched'
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# --- shared bits: the tick box itself, and which wall layers are KSN
R("const IKS=['c','i','e'],","const ksnCk=(attr,on,txt,dis)=>`<label class=\"ck ksnk\"><input type=\"checkbox\" ${attr}${on?' checked':''}${dis||''}><b>KSN</b>${txt?' '+txt:''}</label>`,ksnWall=(r,i)=>{const d=(r.wd||[])[i]||{};return(d.wi!=null&&d.wi!==''?d.ksn:(S.floors[r.fl||0]||{}).ksn)||''};\nconst IKS=['c','i','e'],")
R(".insb label.insk input{width:auto}",".insb label.insk input{width:auto}label.ksnk,.insb label.ksnk,#rfD label.ksnk,#roD label.ksnk{display:inline-flex;grid-template-columns:none;align-items:center;gap:6px;width:fit-content;justify-self:start;padding:3px 10px 3px 8px;margin:4px 0;border:1px solid #1e4d3b;border-radius:999px;background:rgba(30,77,59,.09);color:var(--ink);font-size:13px}label.ksnk input{width:auto;margin:0}.ksnn{display:flex;align-items:center;gap:10px;margin:0 0 6px}.ksnn select{width:auto}.insf .ksnk{grid-column:1/-1;justify-self:start}")
# --- walls: one tick per insulation type, on the floor and on a single wall
R('''placeholder="blank = ${WLAM}"${dis}></label></div>`:''}`}).join('')}</div>`}''','''placeholder="blank = ${WLAM}"${dis}></label>${ksnCk(`data-ins="ks:${k}"`,String(v.ksn||'').includes(k),'',dis)}</div>`:''}`}).join('')}</div>`}''')
R("const wi=insName(ks),o={same:!!(sm&&sm.checked),wi};","const wi=insName(ks),o={same:!!(sm&&sm.checked),wi,ksn:IKS.filter(k=>q('ks:'+k)&&q('ks:'+k).checked).join('')};")
R("if(o.same){delete T.wi;K.forEach(k=>delete T[k]);return}T.wi=o.wi;","if(o.same){delete T.wi;delete T.ksn;K.forEach(k=>delete T[k]);return}T.wi=o.wi;if(o.ksn)T.ksn=o.ksn;else delete T.ksn;")
R("insSt=(wi,v)=>({wi,","insSt=(wi,v)=>({wi,ksn:v.ksn||'',")
R("wu0:+f.wu0>0?+f.wu0:0}},wcOf","wu0:+f.wu0>0?+f.wu0:0,ksn:f.ksn||''}},wcOf")
# --- roofs: main insulation, crawl space, custom sections, sun room roof
R(" return (ins==='None'?'':`<label>${N} thickness"," return ksnCk(`${d}=\"${F.ksn}\"`,it[F.ksn],'insulation')+(ins==='None'?'':`<label>${N} thickness")
R("wl:'wbl',uc:'uc'}","wl:'wbl',uc:'uc',ksn:'ksn'}")
R("wl:'crwbl',uc:'cruc'}","wl:'crwbl',uc:'cruc',ksn:'crksn'}")
R("if(k==='uc'){s.uc=t.checked;crRefresh();return}","if(k==='uc'){s.uc=t.checked;crRefresh();return}if(k==='ksn'){s.ksn=t.checked||undefined;return}")
R('''${opts(RINS.map(x=>x[0]),it.ins||'Unknown')}</select></label>${row('jd','Rafter thickness','mm','optional')}''','''${opts(RINS.map(x=>x[0]),it.ins||'Unknown')}</select></label>${ksnCk('data-cs="ksn"',it.ksn,'roof insulation')}${row('jd','Rafter thickness','mm','optional')}''')
# --- roof windows (both roof dialogs)
R('<p class="mut" id="rwu${i}" style="margin:2px 0 4px">','${ksnCk(`data-rw="ksn" data-ri="${i}"`,w.ksn,\'roof window\')}<p class="mut" id="rwu${i}" style="margin:2px 0 4px">')
R("w=RD.it.rw[j];if(!w)return;w[k]=e.target.value;","w=RD.it.rw[j];if(!w)return;if(k==='ksn'){w.ksn=e.target.checked||undefined;return}w[k]=e.target.value;")
R('<p class="mut" id="crwu${i}" style="margin:2px 0 8px">','${ksnCk(`data-cw="ksn" data-ri="${i}"`,w.ksn,\'roof window\')}<p class="mut" id="crwu${i}" style="margin:2px 0 8px">')
R("const w=it.rw[+d.ri];if(!w)return;w[d.cw]=v===''?undefined:v;","const w=it.rw[+d.ri];if(!w)return;if(d.cw==='ksn'){w.ksn=t.checked||undefined;return}w[d.cw]=v===''?undefined:v;")
# --- solar arrays and battery
R('''<p class="mut" style="margin:4px 0 0" id="pvs${i}">''','''${ksnCk(`data-pv="ksn" data-pi="${i}"`,a.ksn,'solar')}<p class="mut" style="margin:4px 0 0" id="pvs${i}">''')
R("const a=RD.it.pv[+e.target.dataset.pi];if(!a)return;a[k]=e.target.value;","const a=RD.it.pv[+e.target.dataset.pi];if(!a)return;if(k==='ksn'){a.ksn=e.target.checked||undefined;return}a[k]=e.target.value;")
R("placeholder=\"e.g. 5\"></label>${xph(()=>RD.it,'batph'","placeholder=\"e.g. 5\"></label>${ksnCk('data-rd=\"batksn\"',it.batksn,'battery')}${xph(()=>RD.it,'batph'")
# --- windows and doors: one at a time, or many with Select several
R("  ${opForm(o,r)}${o.type==='door'?abvHtml(r,o):''}","  ${ksnCk('data-f=\"oksn\"',o.ksn,o.type)}${opForm(o,r)}${o.type==='door'?abvHtml(r,o):''}")
R("else if(f==='odp')o.dp=","else if(f==='oksn')o.ksn=e.target.checked||undefined;else if(f==='odp')o.dp=")
R("${sl('mbdp','Draught sealed (all openings)'","${sl('mbksn','KSN',[['y','Yes'],['n','No']])}${sl('mbdp','Draught sealed (all openings)'")
R("if(dp)set('dp',dp==='n'?false:undefined);","if(dp)set('dp',dp==='n'?false:undefined);if(ks)set('ksn',ks==='y'?true:undefined);")
R("dp=g('mbdp'),","dp=g('mbdp'),ks=g('mbksn'),")
# saving a conservatory redraws its windows and door, so carry their ticks over (nth window/door of the same wall)
R("const keep=(r.ops||[]).filter(o=>o.type==='window');Object.assign(r,","const keep=(r.ops||[]).filter(o=>o.type==='window'),ko=(L,o)=>L.filter(q=>q.wall===o.wall&&q.type===o.type),was=(r.ops||[]).slice(),wasK=new Map(was.map(o=>[o,o.ksn]));Object.assign(r,")
R("['se','cv','wd','lk','ua'].forEach(k=>delete r[k]);","r.ops.forEach(o=>{const m=ko(was,o)[ko(r.ops,o).indexOf(o)];if(m&&wasK.get(m))o.ksn=true});['se','cv','wd','lk','ua'].forEach(k=>delete r[k]);")
# --- extractors and room vents
R("function rfUI(){","const ksnRf=(f,k,t)=>f[k]?`<div class=\"ksnn\">${ksnCk(`data-rf=\"k${k}\"`,f['k'+k],t)}${f['k'+k]?`<small>NUMBER</small>${nsel('nk'+k,+f['nk'+k])}`:''}</div>`:'';\nfunction rfUI(){")
R("${['extr','vent','bath'].map(k=>rfx(r,k)).join('')}","${ksnRf(f,'extr','extractor')}${ksnRf(f,'vent','room vent')}${['extr','vent','bath'].map(k=>rfx(r,k)).join('')}")
R("${FEAT.map(([k])=>rfx(r,k)).join('')}","${ksnRf(f,'extr','extractor')}${ksnRf(f,'vent','room vent')}${FEAT.map(([k])=>rfx(r,k)).join('')}")
# --- the quantities and the PDF
i=s.rfind('</body>'); s=s[:i]+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ksn-block.html')).read()+s[i:]
open(sys.argv[2],'w').write(s); print('ok',len(s))
