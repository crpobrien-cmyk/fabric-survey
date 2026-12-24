# Estimated BER and solar output (test copy only, not cleared for live)
Build: `sol135.py in out` (solar output, dialog/PDF/Excel/DEAP entries), then `ber136.py in out` (adds the ber-estimate block from ber-core.js + ber-app.js), then `testcopy.py in out`.
Checks: `golden.js` (engine vs a DEAP 4.3 report, 164.20 C), `t135-solar-output.js`, `t136-ber.js`, `var.js` (every heating type). `mkapp.py` swaps CDN scripts for local ones for testing.
Method and tables: SEAI DEAP 4.3 workbook v1.1 (June 2026).
