# Marks a build as the test copy: python3 testcopy.py in.html out.html
import sys
s=open(sys.argv[1]).read()
for a,b in [('<title>BER Work Book by Green Assessment</title>','<title>BER Work Book TEST COPY: estimated BER</title>'),('<strong>BER Work Book</strong><small class="by">by Green Assessment</small>','<strong>BER Work Book</strong><small class="by">Test copy: estimated BER and solar output</small>')]:
  assert s.count(a)==1;s=s.replace(a,b)
open(sys.argv[2],'w').write(s)
