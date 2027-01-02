# Build the installable (PWA) version of BER Work Book from /home/user/work/fs.html
import os, shutil, time, json, sys
from PIL import Image, ImageDraw, ImageFont
SRC=sys.argv[1]; OUT=sys.argv[2]
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT+'/vendor'); os.makedirs(OUT+'/icons')
NM='/home/user/scripts/node_modules'
s=open(SRC).read()
def R(a,b):
  global s
  assert s.count(a)==1,a[:80]; s=s.replace(a,b)
R('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','vendor/xlsx.full.min.js')
R('https://cdn.jsdelivr.net/npm/polygon-clipping@0.15.7/dist/polygon-clipping.umd.min.js','vendor/polygon-clipping.umd.min.js')
R('<script src="https://cdn.jsdelivr.net/npm/pagedjs@0.4.3/dist/paged.polyfill.min.js"','<script src="${new URL(\'vendor/paged.polyfill.min.js\',location.href).href}"')
# the PDF reader of the provisional BER page; vendor/pdf.min.js and pdf.worker.min.js are pdfjs-dist 3.11.174, build/
R('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','vendor/pdf.min.js')
R('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js','vendor/pdf.worker.min.js')
ver=time.strftime('%Y%m%d-%H%M%S')
HEAD=f'''<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0e7490"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">'''
R('<meta name="color-scheme" content="light dark">','<meta name="color-scheme" content="light dark">'+HEAD)
REG=f'''<script>
// installable app: offline cache + persistent storage (build {ver})
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){{addEventListener('load',()=>{{navigator.serviceWorker.register('sw.js').then(r=>{{r.addEventListener('updatefound',()=>{{const w=r.installing;w&&w.addEventListener('statechange',()=>{{if(w.state==='installed'&&navigator.serviceWorker.controller){{try{{toast('A new version of BER Work Book is ready. Close and reopen the app to use it.')}}catch(e){{}}}}}})}})}}).catch(()=>{{}})}})}}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{{}});
</script>'''
i=s.rfind('</body>'); assert i>0; s=s[:i]+REG+s[i:]
open(OUT+'/index.html','w').write(s)
man={"name":"BER Work Book by Green Assessment","short_name":"BER Work Book","description":"BER/DEAP fabric survey","start_url":"./","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"any","background_color":"#f1f5f9","theme_color":"#0e7490",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icons/maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
json.dump(man,open(OUT+'/manifest.webmanifest','w'),indent=1)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def icon(n,mask):
  S=n*4; im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
  if mask: d.rectangle([0,0,S,S],fill='#0e7490'); sc=.62
  else: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*.22),fill='#0e7490'); sc=.8
  # simple plan glyph: room outline with an internal wall
  c=S/2; w=S*sc*.62; t=max(4,int(S*.035)); x0,y0,x1,y1=c-w/2,c-w/2+S*.06,c+w/2,c+w/2-S*.04
  d.rectangle([x0,y0,x1,y1],outline='white',width=t); xm=x0+(x1-x0)*.58; d.line([xm,y0,xm,y0+(y1-y0)*.62],fill='white',width=t)
  f=ImageFont.truetype(F,int(S*sc*.2)); d.text((c,y0-S*.02),'BER',font=f,fill='white',anchor='md')
  im.resize((n,n),Image.LANCZOS).save(f'{OUT}/icons/{"maskable" if mask else "icon"}-{n}.png')
icon(192,False); icon(512,False); icon(512,True)
files=['./','index.html','data/boilers.js','manifest.webmanifest','vendor/xlsx.full.min.js','vendor/polygon-clipping.umd.min.js','vendor/paged.polyfill.min.js','vendor/pdf.min.js','vendor/pdf.worker.min.js','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png']
SW=f'''// BER Work Book offline cache, build {ver}
const C='fs-{ver}',FILES={json.dumps(files)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('fs-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('message',e=>{{if(e.data==='skip')self.skipWaiting()}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||new URL(r.url).pathname.startsWith('/.netlify/'))return;
 if(r.mode==='navigate'){{e.respondWith(fetch(r).then(res=>{{const cp=res.clone();caches.open(C).then(c=>c.put('index.html',cp));return res}}).catch(()=>caches.match('index.html',{{ignoreSearch:true}})));return}}
 e.respondWith(caches.match(r,{{ignoreSearch:true}}).then(m=>m||fetch(r).then(res=>{{if(res.ok){{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}}return res}})))}});
'''
open(OUT+'/sw.js','w').write(SW)
open(OUT+'/_headers','w').write('/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n')
print('built',OUT,ver)
