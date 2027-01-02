# Adds the provisional BER page to the app source.  python3 patch.py fabric-survey.html out.html
import sys, os
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src'); rd = lambda n: open(os.path.join(H, n)).read()
s = open(sys.argv[1]).read()
def R(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
R('<button id="wOpen" class="big">', '<button id="wProv" class="big"><b>P</b><span>Provisional BER<small>Upload the drawings of a new house and have it drawn for you</small></span></button><button id="wOpen" class="big">')
R('<button id="hNew" class="on">+ New assessment</button>', '<button id="hNew" class="on">+ New assessment</button><button id="hProv">Provisional BER</button>')
R('<section id="dash" class="scr">', rd('page.html').strip() + '\n<section id="dash" class="scr">')
R('<h3>${esc(x.name||\'Untitled\')}</h3><div class="mut">${esc(x.addr', '<h3>${esc(x.name||\'Untitled\')}${x.pv?\'<span class="prvtag">Provisional</span>\':\'\'}</h3><div class="mut">${esc(x.addr')
R('window.uvRecord = c =>', 'window.uvBlank = blank; window.uvFromMat = fromMat;\nwindow.uvRecord = c =>')
R('area:Math.round(calc().reduce((s,c)=>s+c.area,0)*10)/10,t:Date.now()};e?Object', 'area:Math.round(calc().reduce((s,c)=>s+c.area,0)*10)/10,pv:S.prov?1:0,t:Date.now()};e?Object')
R('rooms:e.rooms,area:e.area,t:e.t};', 'rooms:e.rooms,area:e.area,pv:e.pv,t:e.t};')
i = s.index('</style>'); s = s[:i] + '\n/* provisional BER */\n' + rd('prov.css') + s[i:]
js = '\n'.join(rd(n) for n in ['geom.js', 'build.js', 'files.js', 'read.js', 'specs.js', 'issues.js', 'ui.js', 'report.js'])
blk = '<script id="provisional-ber">\n/* ===== Provisional BER from drawings =====\n   Self-contained add-on. Source: provisional/ in the repository, put in by patch.py. */\n(function(){\n' + js + "\nwire();window.PROV={build:provBuild,apply:provApply,els:provEls,issues:provIssues,G2,dxfParse,filePages,readAll,ui:provUI,start:provNew};\n})();\n</script>\n"
i = s.rindex('</body>'); s = s[:i] + blk + s[i:]
open(sys.argv[2], 'w').write(s); print('ok', len(s))
