# Solar transmittance by year (DEAP Table S9) and French and sliding doors by glass share (DEAP 6.2). python3 gfd144.py in.html out.html
import sys
s=open(sys.argv[1],encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# --- solar transmittance: Table S9 row by year, or Table 6b uncoated/low-e where a unit thickness is entered
R("const thkNote=","""// default solar transmittance, matched to the row the U-value comes from: Table S9 by year (low-E hard coat from 2004), or Table 6b where a unit thickness is entered (uncoated unless Double low-e)
const glG=(g,y,th)=>{if(/^Single/.test(g))return .85;const tr=/^Triple/.test(g),yy=parseInt(y),lo=parseFloat(th)>0?g==='Double low-e':yy>=2004;return tr?(lo?.64:.68):lo?.72:.76};
const thkNote=""")
R("const GV={Single:'0.85',Double:'0.76','Double low-e':'0.72',Triple:'0.68'},G=new Map();","const G=new Map();")
R("yy=r[12]||S.year||'',f=r[4]","yy=r[12]||S.year||'',gv=gl0?glG(gl0,yy,(/([\\d.]+) mm unit/.exec(r[5])||[])[1]).toFixed(2):isD?'0.76 (assumed double)':'',f=r[4]")
R("k=[yy,gl,f,r[15]||'',r[10]].join('|')","k=[yy,gl,f,r[15]||'',r[10],gv].join('|')")
R("g:GV[gl0]||(isD?'0.76 (assumed double)':''),","g:gv,")
R("(single 0.85, double 0.76, double low-e 0.72, triple 0.68).","and year (Table S9): single 0.85; double 0.76 before 2004, 0.72 from 2004; triple 0.68 before 2004, 0.64 from 2004. Where a unit thickness is entered it is Table 6b: double 0.76, double low-e 0.72, triple 0.68. A certified U-value needs the certified solar transmittance too.")
R("(w.g||'Double')+', '+(w.fr||FR[0]),+w.w||0","(w.g||'Double')+', '+(w.fr||FR[0])+(parseFloat(w.th)>0?', '+w.th+' mm unit':''),+w.w||0")
# --- French and sliding doors: the glass share decides, once glass is entered
R("// DEAP: French and sliding doors, and doors more than 60% glazed, are entered as windows (window default U for the glazing)","// DEAP 6.2: doors more than 60% glass are entered as windows (window default U), 60% or less as doors (area-weighted U, no solar gain).\n// French and sliding doors follow their glass sizes; with none entered yet they stay as windows. Full glass doors are always windows\nconst dLeaf=o=>o.dk==='french'||o.dk==='slide';")
R("(o.dk==='french'||o.dk==='slide'||o.dk==='glass'||(du||{pct:0}).pct>60)","(o.dk==='glass'||(dLeaf(o)&&!(du&&du.Ag>0))||(du||{pct:0}).pct>60)")
R("A full glass door is counted as a window, like a French door: it uses","A full glass door is more than 60% glass, so it is counted as a window: it uses")
R("DEAP treats ${o.dk==='french'?'French doors':o.dk==='slide'?'sliding doors':'doors more than 60% glazed'} as windows, so this uses","${dLeaf(o)&&!d.Ag?`<b>Enter the glass sizes above.</b> Until then this ${o.dk==='french'?'French':'sliding'} door is counted as a window. At 60% glass or less DEAP has it entered as a door${o.dk==='french'?', and French doors are often about half frame':''}. For now this uses`:'DEAP treats doors more than 60% glazed as windows, so this uses'}")
R(", weighted by area.`:d.se?",", weighted by area.${dLeaf(o)?` At ${d.pct<30?'under 30':'30 to 60'}% glass, DEAP has this ${o.dk==='french'?'French':'sliding'} door entered under Doors, with no solar gain.`:''}`:d.se?")
R("""'<p class="mut" style="margin:0">No glazing yet, so the door is treated as solid.</p>'""","""`<p class="mut" style="margin:0">${dLeaf(o)?'Add the glass in each door panel: the glass only, without the frame or solid panels.':'No glazing yet, so the door is treated as solid.'}</p>`""")
R("if(a==='gzadd')o.gz.push({w:'',h:'',n:1})","if(a==='gzadd')o.gz.push({w:'',h:'',n:dLeaf(o)&&!o.gz.length?2:1})")
R("k:dr?(p.dk==='slide'||p.dk==='french'?3:","k:dr?(dLeaf(p)&&dAsWin(p,doorU(r,p))?3:")
# --- Check before DEAP
R("{const W=[],D=[],G=[],Z=[];RR.forEach","{const W=[],D=[],G=[],Z=[],FD=[];RR.forEach")
R("if(o.type==='door')return;if(!has(o.g))G.push({ri,oi,L})}));","if(o.type==='door'){if(dLeaf(o)&&!(doorU(r,o).Ag>0))FD.push({ri,oi,L:dkName(o)+' in '+r.name});return}if(!has(o.g))G.push({ri,oi,L})}));\n  if(FD.length)add(G2,K,'Glass size not entered on '+pl(FD.length,'French or sliding door'),{ri:FD[0].ri,oi:FD[0].oi},'Counted as a window for now. At 60% glass or less it goes under Doors in DEAP ('+nm(FD.map(z=>z.L))+')');")
open(sys.argv[2],'w',encoding='utf-8').write(s)
