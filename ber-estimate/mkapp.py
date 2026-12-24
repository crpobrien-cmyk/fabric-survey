import sys;s=open(sys.argv[1]).read()
for a,b in [('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','vendor/xlsx.full.min.js'),('https://cdn.jsdelivr.net/npm/polygon-clipping@0.15.7/dist/polygon-clipping.umd.min.js','vendor/polygon-clipping.umd.min.js'),('<script src="https://cdn.jsdelivr.net/npm/pagedjs@0.4.3/dist/paged.polyfill.min.js"','<script src="${new URL(\'vendor/paged.polyfill.min.js\',location.href).href}"')]:
  assert s.count(a)==1;s=s.replace(a,b)
open('/tmp/w/app/index.html','w').write(s)
