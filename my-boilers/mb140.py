# My boilers: python3 mb140.py in.html out.html
import sys,os
s=open(sys.argv[1]).read();B=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'my-block.js')).read()
def R(a,b):
  global s
  assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# saved boilers join the product list; their efficiency comes through effMem with its source
R("PROD=(window.PROD0||[]).concat(L);return PROD}","PROD=(window.PROD0||[]).concat(L);PROD=PROD.concat(myList().filter(x=>!inList(PROD,x)).map(x=>({...x,my:1})));return PROD}")
R("const HARPURL=",B+"const HARPURL=")
R("return Object.assign({},EFM0,m)}","const my={};myList().forEach(x=>{if(x.eff)my[effKey(x)]=Object.assign({e:x.eff,s:x.s},x.harp?{h:x.harp}:{})});return Object.assign({},EFM0,m,my)}")
R("const P=prodAll().filter(p=>l(p.md)","const P=prodAll().filter(p=>!p.my&&l(p.md)")
# qualifier list: same code in other capitals only once
R(".map(q=>q[0].toUpperCase()+q.slice(1))))].map(","  .map(q=>q[0].toUpperCase()+q.slice(1))))].filter((x,i,a)=>a.findIndex(y=>lcT(y)===lcT(x))===i).map(".replace("  .map","."+"map",1))
# picking a model
R("{const Q=pQuals(h[p+'mk'],h[p+'md']);h[p+'q']=Q.length===1?Q[0]:Q.includes(h[p+'q'])?h[p+'q']:''}if(p===''){const old=h.hsa||[],nw=[];[['kw','kw'],['harp','harp']].forEach(([f,k])=>{if(x[k]!=null&&x[k]!==''){h[f]=String(x[k]);nw.push(f)}else if(old.includes(f))h[f]=''});h.hsa=nw.concat(old.filter(f=>f==='eff'));effAuto('md')}",
  "{const Q=pQuals(h[p+'mk'],h[p+'md']),M=prodAll().filter(y=>lcT(y.md)===lcT(h[p+'md'])&&lcT(y.mk)===lcT(h[p+'mk'])),own=M.some(y=>!y.q)&&M.every(y=>!y.q||y.my);h[p+'q']=Q.length===1&&!own?Q[0]:Q.includes(h[p+'q'])?h[p+'q']:''}if(p===''){hsFill(x);effAuto('md')}")
R("function hsPick(p){","""// details that belong to the chosen model; hsa keeps track of the boxes filled here
function hsFill(x){const h=S.heat,y=prodAll().find(p=>lcT(p.mk)===lcT(h.mk)&&lcT(p.md)===lcT(h.md)&&lcT(p.q)===lcT(h.q))||(x&&x.my&&x.q?null:x)||{},old=h.hsa||[],nw=lcT(h.q)?['q']:[];MYF.forEach(f=>{if(y[f]!=null&&y[f]!==''){h[f]=String(y[f]);nw.push(f)}else if(old.includes(f))h[f]=''});h.hsa=nw.concat(old.filter(f=>f==='eff'))}
function hsPick(p){""")
# buttons and note
R("""${n?`<span class="mut" style="align-self:center">${n} products in list</span>`:''}</div>""","""${gasOil()?`<button type="button" id="myB" data-hsa="my">My boilers (${myList().length})</button>`:''}${n?`<span class="mut" style="align-self:center">${n} products in list</span>`:''}</div>""")
R("""${h.mk&&h.md&&!pFind(h.mk,h.md)&&n?'<p class="mut" style="margin:-4px 0 6px">Not in the product list. Check the figures on HARP.</p>':''}""","""<p class="mut" id="myN" role="status" style="margin:-4px 0 6px">${esc(myNote())}</p>""")
R("function setYear(v){S.year=v;","""// My boilers: runs after the listeners above
const MYW=['sys','mk','md','q','kw','harp','eff','effs','cond','comb','flue'];
$('#forms').addEventListener('input',e=>{const k=e.target.dataset.hk,h=S.heat;if(!MYW.includes(k)||!h)return;if(k!=='eff'&&h.hsa)h.hsa=h.hsa.filter(f=>f!==k);if(e.target.tagName==='SELECT'){mySave(k);myShow()}});
$('#forms').addEventListener('change',e=>{const k=e.target.dataset.hk,h=S.heat;if(!MYW.includes(k)||!h||e.target.tagName==='SELECT')return;
 if(/^(mk|md|q)$/.test(k)){const y=prodAll().find(p=>lcT(p.mk)===lcT(h.mk)&&lcT(p.md)===lcT(h.md)&&lcT(p.q)===lcT(h.q)),had=(h.hsa||[]).some(f=>f!=='eff');
  // another boiler: what was filled in for the last one goes; a saved size brings its own details
  if(k!=='q'&&!pFind(h.mk,h.md)&&had){if(h.hsa.includes('q'))h.q='';hsFill(null);effAuto(k);heatRender();refresh()}else if(k==='q'&&(y&&y.my||had)){hsFill(y&&y.my?y:null);effAuto(k);heatRender();refresh()}}
 mySave(k);myShow()});
$('#forms').addEventListener('click',e=>{if(e.target.dataset.hsa==='my')myDlg()});
function setYear(v){S.year=v;""")
R("hist.last=null;S=d;effLearn();","hist.last=null;S=d;effLearn();MYCUR=null;mySave();")
R("  syIdxSet(L2);const c=syCfg();c.last","  let bl='';try{await syBoilers()}catch(_){bl=' My boilers could not be synced.'}\n  syIdxSet(L2);const c=syCfg();c.last")
R("${del?', '+del+' removed':''}.`);if(!quiet","${del?', '+del+' removed':''}.${bl}`);if(!quiet")
open(sys.argv[2],'w').write(s)
