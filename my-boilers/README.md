# My boilers (not live yet)
Gas, LPG and oil boilers typed in that are not in the product list are kept (localStorage `fs:myb`), offered in the make, model and qualifier lists, and shared through sync (function op `boilers`, blob `_boilers`).
Build: `python3 mb140.py fabric-survey.html out.html` (needs my-block.js beside it), then build_pwa.py. Test: `node t140-my-boilers.mjs app/index.html sync.mjs shotdir`.
On deploy, app/ and netlify/functions/sync.mjs must go live together.
