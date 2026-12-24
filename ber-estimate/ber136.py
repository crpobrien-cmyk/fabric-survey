# Adds the estimated BER to a source file: python3 ber136.py in.html out.html [--test-copy]
import sys,os
h=os.path.dirname(os.path.abspath(__file__));s=open(sys.argv[1]).read()
core=open(h+'/ber-core.js').read().split("if(typeof module")[0];app=open(h+'/ber-app.js').read()
assert 'id="ber-estimate"' not in s and '</script' not in core+app
B='''<script id="ber-estimate">
/* ===== Estimated BER (not a BER, does not replace DEAP) =====
   Self-contained add-on. To remove it, delete this whole <script id="ber-estimate"> block. Built by ber136.py from ber-core.js and ber-app.js. */
(function(){
'''+core+app+'''})();
</script>
'''
i=s.rfind('</body>');s=s[:i]+B+s[i:]
open(sys.argv[2],'w').write(s);print('ok',len(s))
