/* DEAP energy calculation, following SEAI's DEAP 4.3 workbook v1.1 step by step.
   Pure: takes a plain object of inputs, returns every intermediate result. Tested in golden.js against a DEAP 4.3 report. */
const BERK={
 days:[31,28,31,30,31,30,31,31,30,31,30,31],htg:[0,1,2,3,4,9,10,11],hs:243,
 te:[5.8,6,6.8,8.4,11.5,13.7,16.2,15.8,14.3,11.8,8.5,6.6], // Table 1a
 sol:{N:[0.23207,0.49939,0.75251,1.2497,1.8865,1.8039,1.7364,1.4099,1.0277,0.60872,0.29477,0.206],
  NE:[0.24668,0.56559,0.90302,1.5313,2.3059,2.196,2.1185,1.7284,1.2476,0.70548,0.31902,0.21433],
  E:[0.4291,0.9443,1.3756,2.0729,2.8465,2.6083,2.5655,2.2578,1.8246,1.1477,0.55029,0.37559],
  SE:[0.80108,1.5323,1.8525,2.3782,2.9883,2.6602,2.6533,2.4946,2.3089,1.7498,0.9903,0.73097],
  S:[1.017,1.8689,2.1008,2.4613,2.8778,2.4874,2.5177,2.5107,2.5375,2.0888,1.2453,0.93743],
  H:[0.56893,1.3301,2.0925,3.3748,4.8388,4.5076,4.3975,3.7404,2.8479,1.6592,0.74154,0.48873]}, // Table 1b, DEAP 4.3 workbook v1.1, kWh/m2 a day (columns are months)
 mass:{Low:[.07,.07],'Medium-low':[.14,.09],Medium:[.2,.11],'Medium-high':[.32,.15],High:[.5,.2]},
 rest:{1:1.2,2:.5,3:0},pefE:1.5,pefX:1,led:85,
 // From 24 May 2026. A0 also needs the zero emission building rules, so it is never claimed here.
 bands:[['A',75],['B',150],['C',225],['D',275],['E',325],['F',375],['G',Infinity]]};
const berOcc=A=>A<=13.9?1:1+1.76*(1-Math.exp(-.000349*(A-13.9)**2))+.0013*(A-13.9);
function berCalc(I){
 const K=BERK,A=I.tfa,N=berOcc(A),H=I.hlc,sum=(a,f)=>a.reduce((t,x)=>t+f(x),0),o={N,A,H};
 // lighting (Appendix L). Lamp details are not in the survey, so the "bulb type only" route applies
 const GL=sum(I.win,w=>.9*w.a*w.gl*w.ff*w.zl)/A,cd=GL>.095?.96:52.2*GL*GL-9.94*GL+1.433,base=59.73*(A*N)**.4714,L=11.2*base*cd;
 o.light=L*2/3/K.led+L/3/21.3;const gLight=o.light*.85*.9*1000/(24*K.hs);
 // hot water (Section 4, SAP 10)
 const w=I.dhw,ns=w.showers.length,nEl=w.showers.filter(s=>s.el).length,Nsh=ns?(w.bath?.45*N+.65:.58*N+.83):0,fs=(41-12.786849)/(52-12.786849),fb=(42-12.786849)/(52-12.786849);
 const vSh=sum(w.showers,s=>s.el?0:s.flow*6*Nsh/ns*fs),vBa=(ns?(w.bath?.13*N+.19:0):.35*N+.5)*73*fb;
 o.Vd=vSh+vBa+9.8*N+14;o.elSh=ns?Nsh/ns*nEl*.93*365:0;
 const E=4.18*o.Vd*365*37/3600;o.taps=.85*E;o.dist=w.point?0:.15*E;
 let st=0;if(w.tank){const t=w.tank;st=(t.decl?t.decl*365:t.V*(t.jacket?.005+1.76/(t.t+12.8):.005+.55/(t.t+4))*Math.cbrt(120/t.V)*365)*t.f;if(t.ded)st*=Math.max(0,t.V-t.ded)/t.V}
 o.store=st;o.prim=(w.prim||0)/2*(1+N/4);o.combi=w.combi?600*Math.min(1,o.Vd/100):0;
 // solar water heating (SWH sheet) and the split between the main heater and a summer immersion (June to September), month by month
 const sumM=i=>w.summer&&i>4&&i<9,V=w.solar,SF=V&&(()=>{const p=V.a1n;return(p<20?.87-.034*p+.0006*p*p:.604-.0087*p)*(V.veff>0?1+.2*Math.log(V.veff/o.Vd):0)*(V.stat?1:.9)})();
 o.solM=K.days.map((d,i)=>V&&V.m[i]>0?V.m[i]*(1-Math.exp(-E*d/365/V.m[i]))*SF:0);o.solar=sum(o.solM,x=>x);const load=o.taps+o.dist+st+o.prim+o.combi,wM=K.days.map((d,i)=>Math.max(0,load*d/365-o.solM[i]));
 o.dhwMain=sum(K.days.map((d,i)=>sumM(i)?0:wM[i]),x=>x);o.dhwSup=sum(K.days.map((d,i)=>sumM(i)?wM[i]:0),x=>x);
 const gW=(.8*(w.tank&&w.tank.out?0:st)+.8*(o.dist+o.prim)+.25*(o.taps+o.combi+o.elSh))/8.76;
 o.gains={light:gLight,water:gW,people:50*N,appl:37+1.2*A+19*N,fans:I.fanGain||0,cold:-(14+9*N)};o.gInt=sum(Object.values(o.gains),x=>x);
 // space heat demand, month by month (Sections 7 and 8)
 const m=K.mass[I.mass]||K.mass.Medium,fl=I.liv/A,Ti=21*fl+18*(1-fl),tu=m[0]*A*1e6/3600/H,ti=m[1]*A*1e6/3600/H,z=(112*ti/8*(1-Math.exp(-8/ti))+56)/168,a=1+tu/15;
 o.sol=K.days.map((d,i)=>I.solW?I.solW[i]:sum(I.win,q=>.9*q.a*q.g*q.ff*q.z*(K.sol[q.o]||K.sol.E)[i])*1000/24);
 o.mon=K.te.map((te,i)=>{const T=te+z*(Ti-te),Q=Math.max(0,H*(T-te)),G=o.gInt+o.sol[i],r=Q>0?Math.max(1e-9,G/Q):0,u=Q>0?(Math.abs(r-1)<1e-9?a/(a+1):(1-r**a)/(1-r**(a+1))):0;return{T,Q,u,kWh:(Q-u*G)*.024*K.days[i]}});
 o.use=sum(K.htg,i=>o.mon[i].kWh);
 // heating controls and responsiveness (Section 9, workbook sheet SH)
 const avg=f=>sum(K.htg,f)/8,Tem=avg(i=>K.te[i]),Th=fl*(21+I.adj)+(1-fl)*(18+K.rest[I.cat]+I.adj),Tb=Tem+(Th-Tem)*(I.resp-1)*.25,Tm=Tb+z*(Th-Tb),T0=Tem+z*(Ti-Tem);
 o.extra=(Tm-T0)*H*24*K.hs/1000;o.gross=o.use+o.extra;o.req=o.gross-(I.pumpGain||0)/1000*24*K.hs*avg(i=>o.mon[i].u);
 if(I.ufh)o.req*=1+.12*I.ufh.U*I.ufh.f;
 // delivered and primary energy (Section 10)
 const M=I.main,S2=I.sec,W=I.wh;
 o.d={main:(1-S2.f)*o.req/(M.eff/100),sec:S2.f?S2.f*o.gross/(S2.eff/100):0,water:o.dhwMain/(W.eff/100),sup:o.dhwSup,pumps:I.pumps+o.elSh,light:o.light};
 if(I.group)o.d.pumps+=.01*(o.d.main*M.eff+o.d.water*W.eff)/100;
 o.p={main:o.d.main*M.pef,sec:S2.f?o.d.sec*S2.pef:0,water:o.d.water*W.pef,sup:o.d.sup*K.pefE,pumps:o.d.pumps*K.pefE,light:o.d.light*K.pefE};
 // solar PV (OnSiteGen sheet): what is used in the home counts at the electricity factor, what is exported at pefX
 o.pv=0;if(I.pv){const b=Math.min(15,I.pv.bat||0),c1=1.61-.0973*b,c2=.415-.00776*b,c3=.511+.0866*b,ap=207.8*(A*N)**.4714,ck=138+28*N,cos=(i,s)=>Math.cos(2*Math.PI*(i+1-s)/12),
   ht=(M.pef===K.pefE&&!I.offpeak?o.d.main:0)+(S2.f&&S2.pef===K.pefE?o.d.sec:0);
  o.pvIn=sum(K.days.map((d,i)=>{const g=I.pv.m[i],D=(o.d.pumps+o.light*(1+.5*cos(i,.2))+ap*(1+.157*cos(i,1.78))+ck)*d/365+ht*(K.htg.includes(i)?o.mon[i].kWh/o.use:0)+(W.pef===K.pefE&&!sumM(i)?wM[i]/(W.eff/100):0)+(sumM(i)?wM[i]:0);return g>0?Math.min(g*Math.exp(-c1*(c2*g/D)**c3),D):0}),x=>x);
  o.pvTot=sum(I.pv.m,x=>x);o.pvOut=o.pvTot-o.pvIn;o.pv=o.pvIn*K.pefE+o.pvOut*K.pefX;o.p.pv=-o.pv}
 o.total=sum(Object.values(o.p),x=>x);o.kwh=o.total/A;o.band=(K.bands.find(b=>o.kwh<=b[1])||[''])[0];return o}
if(typeof module!=='undefined')module.exports={BERK,berCalc,berOcc};
