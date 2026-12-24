import sys,openpyxl
f=openpyxl.load_workbook(sys.argv[1],keep_vba=False);v=openpyxl.load_workbook(sys.argv[1],data_only=True)
for n in f.sheetnames:
  a,b=f[n],v[n];o=open(sys.argv[2]+'/'+n.replace(' ','_').replace('/','_')+'.txt','w')
  if not hasattr(a,'iter_rows'):continue
  for r in a.iter_rows():
    for c in r:
      if c.value is not None:
        x=c.value;x=getattr(x,'text',x);y=b[c.coordinate].value;o.write(f"{c.coordinate}\t{x}"+(f"\t=> {y}" if str(x).startswith('=') else '')+'\n')
