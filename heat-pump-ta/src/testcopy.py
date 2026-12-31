# Marks a build as the test copy: python3 testcopy.py in.html out.html
import sys
s=open(sys.argv[1]).read()
for a,b in [('<title>BER Work Book by Green Assessment</title>','<title>BER Work Book TEST COPY: heat pump assessment</title><meta name="claude:search" content="Test copy of a BER survey app for drawing house plans and recording walls, roofs and windows, with a heat pump technical assessment section that compares the original house with upgraded options and fills in the SEAI form.">'),('<strong>BER Work Book</strong><small class="by">by Green Assessment</small>','<strong>BER Work Book</strong><small class="by">Test copy: heat pump technical assessment</small>')]:
  assert s.count(a)==1;s=s.replace(a,b)
open(sys.argv[2],'w').write(s)
