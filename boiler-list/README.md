# Big boiler list (not live yet)
5,857 gas, LPG and oil boilers from Colin's irish-market-boilers.csv, in app/data/boilers.js, with a "Find a boiler" search. Goes on top of my-boilers/.
1. `python3 -I mkdata.py irish-market-boilers.csv app/data/boilers.js` (only when the CSV changes)
2. `python3 ../my-boilers/mb140.py fabric-survey.html a.html`, then `python3 bl141.py a.html b.html` (needs bl-block.js beside it)
3. `python3 build_pwa.py b.html outdir` (this copy keeps data/boilers.js for offline use), then copy index.html and sw.js into app/
Tests: `node t141-boiler-list.mjs app/index.html shotdir` and `my-boilers/t140-my-boilers.mjs`.
On deploy, app/ (with app/data/) and netlify/functions/sync.mjs go live together.
