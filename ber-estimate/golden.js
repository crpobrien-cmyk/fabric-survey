// Checks ber-core.js against the figures in Colin's DEAP 4.3 dwelling report (19 Dec 2026). Usage: node golden.js
const {berCalc}=require('./ber-core.js');const V=[0,1,1],W=(a,o,g,z=1,zl=1)=>({a,o,g,z,zl,ff:.7,gl:.7});
const win=[W(14.88,'N',.38),W(2.56,'SE',.38),W(6.84,'S',.38),W(2.53,'SE',.38),W(1.49,'E',.38),W(2.66,'S',.38,.77,.83),W(4.9,'S',.76),W(1.59,'SE',.76),W(1.59,'E',.76),W(2.07,'N',.76),W(3.67,'E',.76),W(.83,'H',.76),W(.37,'N',.76),W(1.93,'E',.76)];
const r=berCalc({tfa:197.72,liv:23.27,hlc:455.51,mass:'Medium-high',win,cat:2,adj:0,resp:1,pumps:230,pumpGain:0,
 dhw:{showers:[{el:1},{el:1}],bath:true,tank:{V:95,t:25,f:.78},prim:1220},main:{eff:87.495,pef:1.1},wh:{eff:87.495,pef:1.1},sec:{f:.1,eff:20,pef:1.1}});
let bad=0;const t=(n,a,b,tol=.002)=>{const f=Math.abs(a-b)<=Math.abs(b)*tol;if(!f)bad++;console.log(f?'ok  ':'FAIL',n.padEnd(26),a.toFixed(2).padStart(10),String(b).padStart(10))};
t('Hot water litres/day',r.Vd,74.92);t('Energy at taps',r.taps,998.65);t('Distribution loss',r.dist,176.23);t('Storage loss',r.store,700.68);t('Primary loss',r.prim,1067.34);t('Output from water heater',r.dhwMain,2942.9);
t('Gains: lighting W',r.gains.light,40.15);t('Gains: water W',r.gains.water,225.43);t('Gains: appliances W',r.gains.appl,331.24);t('Internal gains W',r.gInt,705.78);
[379,745,945,1285,1686,1526,1509,1371,1202,863,471,343].forEach((x,i)=>t('Solar gain month '+(i+1),r.sol[i],x,.003));
t('Heat use Oct-May',r.use,15001.5);t('Control losses',r.extra,1022.05);t('Gross heat',r.gross,16023.55);
t('Main heating delivered',r.d.main,16482.3);t('Secondary delivered',r.d.sec,8011.77);t('Water heating delivered',r.d.water,3363.5);t('Pumps, fans, showers',r.d.pumps,909);t('Lighting',r.d.light,306.07);
t('Primary energy total',r.total,32466);t('kWh/m2 a year',r.kwh,164.2);console.log(r.band==='C'?'ok   band C':'FAIL band '+r.band);process.exit(bad?1:0);
