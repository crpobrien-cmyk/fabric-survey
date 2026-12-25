/* ===== Big boiler list (Colin 2026-12-25) =====
   About 5,900 gas, LPG and oil boilers in their own file, data/boilers.js, loaded once the app is up and kept offline by sw.js.
   They join prodAll() with bl:1 and only show for their own fuel. Most figures are from the December 2012 UK list, so their source says to check HARP.
   A figure typed for one of them is kept in fs:myb under '#index number' (lst:1), beats the list from then on, and syncs. */
const BLS='UK boiler list 2012, check on HARP',BLFU={gas:['Gas boiler','Mains gas',/^mains gas/i],lpg:['LPG boiler','Bulk LPG',/LPG/i],oil:['Oil boiler','Heating oil',/oil/i]};let BL=[],BLW=true,PUSE={};
const blFuel=()=>({'Gas boiler':'gas','LPG boiler':'lpg','Oil boiler':'oil'})[hv('sys')]||'';
// the products that fit the chosen system: everything, less listed boilers for another fuel
function pUse(){const f=blFuel(),P=prodAll();if(PUSE.P!==P)PUSE={P};return PUSE[f]=PUSE[f]||P.filter(x=>!x.bl||x.c===f)}
// products matching what is in the make, model and qualifier boxes
function pHit(h){if(!lcT(h.md))return[];const L=pUse().filter(p=>lcT(p.md)===lcT(h.md)&&(!lcT(h.mk)||lcT(p.mk)===lcT(h.mk))),E=L.filter(p=>lcT(p.q)===lcT(h.q));return E.length||lcT(h.q)?E:L}
const blHit=()=>{const L=pHit(S.heat||{}).filter(p=>p.bl);return L.length===1?L[0]:null},blMine=x=>{const m=myAll()['#'+x.harp];return m&&!m.del&&m.eff?m:null};
function blLearn(x,e,load){const m=myAll(),k='#'+x.harp,o=m[k],s=hv('effs');if(o&&(load||o.eff===e&&o.s===s)||s===BLS||load&&e===x.eff)return;m[k]={lst:1,mk:x.mk,md:x.md,q:x.q,c:x.c,harp:x.harp,eff:e,s,t:Date.now()};myPut(m);sySoon()}
function blReady(){const B=window.BOILERS;BLW=false;if(B){BL=B.rows.map(([mk,mf,md,q,harp,id,c,ty,cd,kw,eff,made,hz,old])=>({mk,mf:B.mf[mf],md,q,harp,id,c,kw,eff,made,hz,bl:1,ty:ty==='c'?'Combi':ty==='r'?'Regular':ty,comb:ty==='c'?'Yes':ty==='r'?'No':'',cond:cd===1?'Yes':cd===0?'No':'',src:old?BLS:'HARP database'}));delete window.BOILERS}
 PROD=null;if(typeof S!=='undefined'&&S&&S.heat){effLearn(1);mySave()}if($('#heatF')&&!$('#heatF').contains(document.activeElement))heatRender();if($('#blD')&&$('#blD').open)blList()}
function blLoad(){const s=document.createElement('script');s.src='data/boilers.js';s.onload=s.onerror=blReady;document.head.append(s)}
// ---- search ----
const blNorm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u2122\u00ae]/g,''),blTight=s=>s.replace(/[^a-z0-9.]/g,'');let BLQ={f:'',n:40,P:null,L:[]};
function blIndex(){const P=prodAll();if(BLQ.P===P)return BLQ.L;const L=P.filter(x=>x.my||x.bl||['gas','oil'].includes(x.c)||!x.c).map(x=>{const F=[x.mk,x.mf,/^worcester/i.test(x.mk)?'bosch':'',x.md+' '+(x.q||''),x.harp,x.id].map(blNorm);return{x,h:F.join(' '),t:F.map(blTight).join(' '),s:blNorm(x.mk+' '+x.md+' '+(x.q||''))}});L.sort((a,b)=>(b.x.my||0)-(a.x.my||0)||a.s.localeCompare(b.s,'en',{numeric:true}));BLQ.P=P;BLQ.L=L;return L}
function blFind(q,f){const W=blNorm(q).split(/\s+/).filter(Boolean);return blIndex().filter(o=>(!f||!o.x.c||o.x.c===f||f==='lpg'&&o.x.c==='gas'&&!o.x.bl)&&W.every(w=>o.h.includes(w)||blTight(w)&&o.t.includes(blTight(w)))).map(o=>o.x)}
const kwT=v=>v?(/kw/i.test(v)?v:v+' kW').replace(/(\d)-(\d)/,'$1\u2013$2'):'';
function blRow(x,i){const m=x.bl&&blMine(x),e=m?m.eff:x.eff,d=[{gas:x.bl?'Gas':'Gas or LPG',lpg:'LPG',oil:'Oil'}[x.c],x.ty,x.cond==='Yes'?'condensing':x.cond==='No'?'non-condensing':'',kwT(x.kw),x.made&&('made '+x.made).replace(/(\d)-(\d)/,'$1\u2013$2'),x.bl?'no. '+x.harp:'',x.hz===2?'make not on HARP':''].filter(Boolean).join(' \u00b7 ');
 return`<button type="button" data-blp="${i}" style="display:flex;width:100%;gap:12px;justify-content:space-between;align-items:center;text-align:left;margin:0 0 6px;padding:8px 12px;min-height:48px"><span><b>${esc(x.mk+' '+x.md)}</b>${x.q?' '+esc(x.q):''}${x.my?' <small>(My boilers)</small>':''}<br><span class="mut" style="font-size:13px">${esc(d)}</span></span><span style="white-space:nowrap;text-align:right">${e?`<b>${e}%</b>${m?'<br><small class="mut">your figure</small>':''}`:'<small class="mut">no figure</small>'}</span></button>`}
function blList(){const q=$('#blQ').value,f=BLQ.f,R=blFind(q,f);BLQ.R=R;document.querySelectorAll('#blF button').forEach(b=>{const on=b.dataset.blf===f;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 const all=!R.length&&f?blFind(q,'').length:0;$('#blN').textContent=BLW?'Loading the boiler list\u2026':R.length?`${R.length.toLocaleString('en-IE')} boiler${R.length===1?'':'s'}${R.length>BLQ.n?`, showing the first ${BLQ.n}. Type more to narrow it down.`:''}`:all?`None for this fuel, but ${all} under All.`:'No match. Close this and type the make and model in, and the app keeps it for next time.';
 if(!BLW&&!BL.length)$('#blN').textContent+=' The full boiler list could not be loaded, so only the short list is here.';
 $('#blL').innerHTML=R.slice(0,BLQ.n).map(blRow).join('')+(R.length>BLQ.n?'<button type="button" data-blm="1">Show more</button>':'')}
function blOpen(){let d=$('#blD');if(!d){d=document.createElement('dialog');d.id='blD';d.setAttribute('aria-labelledby','blT');d.style.width='min(680px,94vw)';d.innerHTML=`<div class="rfh"><h2 id="blT">Find a boiler</h2><button type="button" data-blx aria-label="Close">&times;</button></div><input id="blQ" type="search" autocomplete="off" aria-label="Make, model, size or index number" placeholder="Make, model, size, e.g. greenstar 30cdi" style="width:100%;margin:6px 0"><div class="row" id="blF">${[['','All'],['gas','Gas'],['lpg','LPG'],['oil','Oil']].map(([k,t])=>`<button type="button" data-blf="${k}">${t}</button>`).join('')}</div><p class="mut" id="blN" role="status" style="margin:6px 0"></p><div id="blL" style="height:52vh;overflow:auto"></div>`;document.body.append(d);let T=0;
  $('#blQ').addEventListener('input',()=>{clearTimeout(T);T=setTimeout(()=>{BLQ.n=40;blList();$('#blL').scrollTop=0},120)});
  d.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.blx!=null)d.close();else if(t.dataset.blf!=null){BLQ.f=t.dataset.blf;BLQ.n=40;blList()}else if(t.dataset.blm){BLQ.n+=100;blList()}else if(t.dataset.blp!=null){d.close();blPick(BLQ.R[+t.dataset.blp])}})}
 BLQ.f=blFuel();BLQ.n=40;$('#blQ').value='';blList();d.showModal();$('#blQ').focus()}
// choosing one: the system and fuel follow the boiler, and the last boiler's figures go
function blPick(x){const h=S.heat=S.heat||{},F=BLFU[x.c],same=effKey(h)===effKey(x);
 if(F&&!(x.c==='gas'&&!x.bl&&blFuel()==='lpg')){h.sys=F[0];h.fuel=F[2].test(hv('fuel'))?hv('fuel'):F[1]}
 h.mk=x.mk;h.md=x.md;h.q=x.q||'';if(!same){['eff','effs','kw','harp','cond','comb','flue','ser'].forEach(f=>h[f]='');h.hsa=[]}
 hsFill();effAuto('md');mySave('md');heatRender();refresh();toast(`${x.mk} ${x.md}${x.q?' '+x.q:''} chosen.${effKnown()?'':' It has no efficiency in the list, so look it up on HARP.'}`)}
