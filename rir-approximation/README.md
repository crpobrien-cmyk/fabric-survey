# Room in roof approximation fix (live)
- `fs.html`: finished source = live version of 1 Jan 2027 (heat-pump-ta/fs.html) + `python3 rir146.py in.html out.html`. Run the patch on a later live version if it has moved on.
- The HLI, ratings, BER estimate, heat loss survey and heat pump assessment always use the full measurements (`rirFull`); PDF, Excel and DEAP entries follow the tick box.
- `testcopy.py` marks a build as the test copy.
- `tests/t146.js before.html after.html survey.json`: SEAI case study 6.2.4 and a real survey (upload e38d4876). lib.js expects vendor files in /tmp/fabric-survey/app/vendor.
