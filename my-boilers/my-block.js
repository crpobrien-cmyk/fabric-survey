/* ===== My boilers (Colin 2026-12-25) =====
   A gas, LPG or oil boiler that is typed in and is not in the product list is kept in localStorage fs:myb and joins the make, model and qualifier lists.
   {key: {mk,md,q,c,kw,harp,cond,comb,flue,eff,s,t}} or {key: {mk,md,q,del:1,t}} once removed. syBoilers() shares it between devices; the newest t wins.
   MYCUR is the boiler added in the assessment that is open, so finishing off its name replaces it instead of adding a second one. */
const MYK='fs:myb',MYF=['kw','harp','cond','comb','flue'];let MYCUR=null;
const lcT=x=>String(x??'').trim().toLowerCase(),myCat=()=>({'Gas boiler':'gas','LPG boiler':'gas','Oil boiler':'oil'})[hv('sys')];
function myAll(){try{return JSON.parse(localStorage.getItem(MYK))||{}}catch(e){return{}}}
function myPut(m){try{localStorage.setItem(MYK,JSON.stringify(m))}catch(e){toast('This device is out of storage, so the boiler was not saved.')}PROD=null}
const inList=(L,h)=>L.some(p=>lcT(p.mk)===lcT(h.mk)&&lcT(p.md)===lcT(h.md)&&(!lcT(h.q)||lcT(p.q)===lcT(h.q)));
const myList=()=>Object.values(myAll()).filter(x=>!x.del).sort((a,b)=>(a.mk+a.md).localeCompare(b.mk+b.md));
const myOld=x=>({mk:x.mk,md:x.md,q:x.q,del:1,t:Date.now()});
// true when b is a's name being finished or corrected, not another boiler
const mySame=(a,b)=>{const m=lcT(a.md),n=lcT(b.md),mk=lcT(a.mk)===lcT(b.mk);return m===n?(!mk||!lcT(a.q)||lcT(b.q).startsWith(lcT(a.q))):mk&&(n.startsWith(m)||m.startsWith(n))};
// k = the box that changed; none when an assessment is opened (then only boilers not seen before are added)
function mySave(k){const h=S.heat||{},c=myCat(),mk=String(h.mk||'').trim(),md=String(h.md||'').trim(),q=String(h.q||'').trim(),key=effKey(h),m=myAll();let cur=MYCUR&&k&&m[MYCUR]&&!m[MYCUR].del?MYCUR:null;
 if(!c){if(k==='sys'&&cur===key){m[cur]=myOld(m[cur]);MYCUR=null;myPut(m);sySoon()}return}
 if(!mk||!md)return;const drop=cur&&cur!==key&&mySame(m[cur],h);
 if(inList(prodAll().filter(p=>!p.my),h)){if(drop){m[cur]=myOld(m[cur]);MYCUR=null;myPut(m);sySoon()}return}
 const was=m[key],old=was&&!was.del?was:null;if(!k&&was||k==='sys'&&cur!==key||was&&was.del&&!/^(mk|md|q)$/.test(k))return;
 const o={...(old||{}),mk,md,c:old&&cur!==key?old.c:c},hs=h.hsa||[],e=parseFloat(h.eff);if(q)o.q=q;
 MYF.forEach(f=>{const v=String(h[f]??'').trim();if(v&&!hs.includes(f))o[f]=v});
 if(e>=40&&e<=120&&!hs.includes('eff')&&hv('effs')!=='DEAP default'){o.eff=e;o.s=hv('effs')}
 if(old&&!drop&&JSON.stringify(o)===JSON.stringify(old))return;
 if(drop){m[cur]=myOld(m[cur]);MYCUR=null}o.t=Date.now();m[key]=o;if(!old&&k)MYCUR=key;myPut(m);sySoon()}
function myNote(){const h=S.heat||{};if(!gasOil())return h.mk&&h.md&&!pFind(h.mk,h.md)?'Not in the product list. Check the figures on HARP.':'';
 if(!lcT(h.mk)||!lcT(h.md))return'Not in the list? Type the make and model and the app keeps it for next time.';
 const x=myAll()[effKey(h)];return x&&!x.del?'Saved in My boilers, so you can pick it from the list next time. Check the figures on HARP.':''}
function myShow(){const n=$('#myN'),b=$('#myB');if(n)n.textContent=myNote();if(b)b.textContent=`My boilers (${myList().length})`;['','s'].forEach(p=>{const t=document.createElement('div');t.innerHTML=hsLists(p);t.querySelectorAll('datalist').forEach(d=>{const el=document.getElementById(d.id);if(el)el.innerHTML=d.innerHTML})})}
function myDlg(){let d=$('#myD');if(!d){d=document.createElement('dialog');d.id='myD';d.setAttribute('aria-labelledby','myT');document.body.append(d);
  d.addEventListener('click',e=>{const t=e.target;if(t.dataset.myx!=null)d.close();else if(t.dataset.myr!=null){const m=myAll(),x=m[t.dataset.myr];if(!x)return;m[t.dataset.myr]=myOld(x);myPut(m);try{const f=JSON.parse(localStorage.getItem('fs:effm')||'{}');delete f[t.dataset.myr];localStorage.setItem('fs:effm',JSON.stringify(f))}catch(_){}if(MYCUR===t.dataset.myr)MYCUR=null;sySoon();myShow();myDlg()}})}
 const L=myList();d.innerHTML=`<div class="rfh"><h2 id="myT">My boilers</h2><button data-myx aria-label="Close">&times;</button></div><p class="mut" style="margin-top:0">Gas and oil boilers you typed in that are not in the built-in list. Removing one does not change any assessment that uses it.</p><div style="max-height:55vh;overflow:auto">${L.map(x=>`<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding:8px 0"><div><b>${esc(x.mk+' '+x.md)}</b>${x.q?' '+esc(x.q):''}<div class="mut">${esc([x.c==='oil'?'Oil':'Gas or LPG',x.kw?x.kw+(/kw/i.test(x.kw)?'':' kW'):'',x.eff?x.eff+'% ('+x.s+')':'',x.harp?'HARP '+x.harp:''].filter(Boolean).join(' · '))}</div></div><button class="del" data-myr="${esc(effKey(x))}" aria-label="Remove ${esc(x.mk+' '+x.md)}">Remove</button></div>`).join('')||'<p>None yet.</p>'}</div>`;if(!d.open)d.showModal()}
// send this device's boilers and take in the others'
async function syBoilers(){const r=await syApi('boilers',{method:'POST',body:JSON.stringify(myAll())}),m=myAll();let n=0;Object.entries(r).forEach(([k,x])=>{if(x&&x.t&&(!m[k]||x.t>m[k].t)){m[k]=x;n++}});if(n){myPut(m);if($('#heatF'))myShow()}}
