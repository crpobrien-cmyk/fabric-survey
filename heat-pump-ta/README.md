# Heat pump technical assessment (test copy, NOT live)
- `fs.html`: finished source. Built from `src/base.html` (latest not-live source: roof-seen + glazing/French doors, plus the live door colour fix) with `python3 src/ta145.py src/base.html fs.html`. Start the next app change from `fs.html`.
- `src/ta-block.js`: the whole feature. `TA_ON` is the switch; per device `localStorage['fs:feat']='{"hpta":false}'` turns it off.
- `src/ta-form.js`: fills SEAI's V0.9 Excel form (embedded). `src/ta145.py`: small hooks in the app + inserts the block.
- `src/testcopy.py`: marks a build as the test copy.
- `tests/`: t1 original unchanged, t2 adding from the Upgrade path and view-only, t3 full option + form + homeowner report, t4 undo/reload/separate file/delete/switch off, t5 ventilation, stale paperwork, 2.30 stop. They expect the build at /tmp/w/new.html, the survey at /tmp/w/h.json (upload e38d4876-9a5f-4b33-b5a3-18f51f582222) and the repo at /tmp/fabric-survey.
