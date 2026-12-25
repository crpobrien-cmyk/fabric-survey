# CSV to the app's boiler list: python3 -I mkdata.py irish-market-boilers.csv data/boilers.js
import csv,sys,json,re
r=[{k:re.sub(r'\s+',' ',v or '').strip() for k,v in x.items()} for x in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig'))]
SP={'Viesmann':'Viessmann','Viessman':'Viessmann','Glow Worm':'Glow-worm','Glow worm':'Glow-worm','BIASI':'Biasi','Atag':'ATAG','Firebird Boilers':'Firebird','Mistral Boilers':'Mistral','HRM Boilers':'HRM','Sarigas':'SARIgas','ELCO':'Elco'}
def num(v):
  try:return float(v)
  except ValueError:return None
g=lambda v:int(v) if v==int(v) else v
MF,seen,rows,ren={},set(),[],[]
for x in r:
  b=SP.get(x['brand'],x['brand']);q=x['model_qualifier'];idx=x['index_number'];f={'Gas':'gas','LPG':'lpg','Oil':'oil'}[x['fuel']]
  k=lambda:(b.lower(),x['model'].lower(),q.lower(),f)
  if k() in seen:q=(q+' (no. '+idx+')').strip();ren.append((b,x['model'],q))
  assert k() not in seen;seen.add(k())
  lo,hi=num(x['output_min_kw']),num(x['output_max_kw'])
  if lo and hi and lo>hi:print('output left out',idx,b,x['model'],lo,hi);lo=hi=None
  kw='over 70' if x['output_max_kw'].startswith('>') else '' if not hi else str(g(hi)) if not lo or lo==hi else f'{g(lo)}-{g(hi)}'
  a,z=x['first_made'],x['last_made'];z=z if re.fullmatch(r'\d{4}',z) else ''
  made=a if a and a==z else f'{a}-{z}' if a and z else f'from {a}' if a else f'to {z}' if z else ''
  e=num(x['seasonal_efficiency_pct']);assert e is None or 40<=e<=120
  hz=1 if x['source'].endswith('SEAI HARP') else 2 if x['brand_on_harp']=='No' else 0
  mf=x['manufacturer'];mi=MF.setdefault(mf,len(MF))
  rows.append([b,mi,x['model'],q,idx,x['gc_or_other_id'],f,{'Combi':'c','Regular':'r'}.get(x['type'],x['type']),{'Yes':1,'No':0}.get(x['condensing'],''),kw,g(e) if e else '',made,hz,1 if x['source'].startswith('UK PCDB, 21 Dec 2012') else 0])
s='// Gas, LPG and oil boilers from Colin\'s irish-market-boilers.csv (25 Dec 2026). Built by boiler-list/mkdata.py, do not edit by hand.\n// brand, maker, model, qualifier, index number, other id, fuel, type, condensing, kW, seasonal efficiency %, made, 1 = on HARP / 2 = brand not on HARP, 1 = figure from the Dec 2012 UK list\nwindow.BOILERS={mf:'+json.dumps(list(MF),ensure_ascii=False)+',rows:[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in rows)+'\n]};\n'
open(sys.argv[2],'w').write(s);print(len(rows),'boilers',len({x[0] for x in rows}),'makes',len(s)//1024,'KB; renamed',ren)
