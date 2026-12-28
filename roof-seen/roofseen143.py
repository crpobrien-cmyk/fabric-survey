# "Insulation seen but not measured" tick box on flat roofs and roofs insulated at the rafters (DEAP Table S3c). python3 roofseen143.py in.html out.html
import sys
s=open(sys.argv[1]).read()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# U-value
R("""const roofYear=it=>""","""// Flat roof or insulated at the rafters, insulation seen on site but not measured: DEAP Table S3c gives 0.49 for a pre-1978 building or extension; from 1978 it keeps Table S5.
const S3CF=.49,seenF=(k,it,ty,f='seen',i='ins')=>rfKind(ty)!=='ceil'&&(it[i]||'Unknown')!=='None'?`<label class="ck" style="grid-column:1/-1"><input type="checkbox" data-${k}="${f}"${it[f]?' checked':''}>Insulation seen but not measured</label>`:'';
const roofYear=it=>""")
R(" else if(y==null){Uc=2.3;how=off&&rec?",""" else if(it.seen&&rfKind(ty)!=='ceil'&&(y==null||y<1978)){Uc=S3CF;var seen=true;how=(off&&rec?`Not calculated (${recT}). `:'')+(y==null?'Insulation seen on site and no year entered, so a pre-1978 roof is assumed: DEAP Table S3c gives 0.49. Enter the year it was built.':`Insulation seen on site in a pre-1978 ${ty===RFT[2]?'flat roof':'roof insulated at the rafters'} (built ${y}), so DEAP Table S3c gives 0.49.`)+' Keep a photo as evidence.';steps=[['Insulation','Seen on site, '+(off&&rec?recT+', U-value not calculated':'thickness not measured'),''],['Year',y==null?'Not entered, so pre-1978 is assumed':`Built ${y}`,'Pre-1978'],['U-value','DEAP Table S3c, rafter / flat roof',f2(Uc)+W]]}
 else if(y==null){Uc=2.3;how=off&&rec?""")
R("(year ${y}) applies.`;steps=","(year ${y}) applies.`+(it.seen&&rfKind(ty)!=='ceil'?' Insulation was seen, but from 1978 onwards Table S3c keeps the age band default.':'');steps=")
R("calc,layers:layers||null,lk}}","calc,seen:!!seen,layers:layers||null,lk}}")
R("ru.calc?'Calculated':'DEAP default';","ru.calc?'Calculated':ru.seen?'DEAP default (insulation seen)':'DEAP default';")
# dialogs
R("${opts(RINS.map(q=>q[0]),ins)}</select></label>${insLayF('rd',","${opts(RINS.map(q=>q[0]),ins)}</select></label>${seenF('rd',it,ty)}${insLayF('rd',")
R("${opts(RINS.map(q=>q[0]),ins)}</select></label>${insLayF('cs',","${opts(RINS.map(q=>q[0]),ins)}</select></label>${seenF('cs',s,s.type||RFT[2])}${insLayF('cs',")
R("if(k==='uc'){s.uc=t.checked;crRefresh();return}","if(k==='uc'){s.uc=t.checked;crRefresh();return}if(k==='seen'){s.seen=t.checked||undefined;crRefresh();return}")
R("crPs=(it,s)=>({type:s.type||RFT[2],","crPs=(it,s)=>({type:s.type||RFT[2],seen:s.seen,")
# crawl space at rafters, sun room roof
R("RINS.map(x=>x[0]),it.cri||'Unknown')}</select></label>${insLayF(","RINS.map(x=>x[0]),it.cri||'Unknown')}</select></label>${it.crp==='raf'?seenF('rd',it,RFT[1],'crseen','cri'):''}${insLayF(")
R("type:raf?RFT[1]:RFT[0],ins:it.cri||'Unknown',uc:false,","type:raf?RFT[1]:RFT[0],seen:it.crseen,ins:it.cri||'Unknown',uc:false,")
R(":', no thickness entered'}, insulated ${c.raf",":', no thickness entered'}${c.ru.seen?', insulation seen on site, DEAP Table S3c':''}, insulated ${c.raf")
R("RINS.map(x=>x[0]),it.ins||'Unknown')}</select></label>${row('jd'","RINS.map(x=>x[0]),it.ins||'Unknown')}</select></label>${seenF('cs',it,RFT[1])}${row('jd'")
R("roofU({type:RFT[1],ins:it.ins||'Unknown',","roofU({type:RFT[1],seen:it.seen,ins:it.ins||'Unknown',",2)
# check screen and PDF note
R("{roof:i},'DEAP default for the age band is being used')","{roof:i},roofU(it).seen?'Insulation seen, so the DEAP Table S3c default (0.49) is being used':'DEAP default for the age band is being used')")
R("(Table 2.16 or S5)","(Table 2.16, S5 or S3c)")
open(sys.argv[2],'w').write(s)
