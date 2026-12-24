# Estimated BER and solar output (test copy only, not cleared for live)
Build: `sol135.py in out` (solar output, dialog/PDF/Excel/DEAP entries), then `ber136.py in out` (adds the ber-estimate block from ber-core.js + ber-app.js), then `testcopy.py in out`.
Checks: `golden.js` (engine vs a DEAP 4.3 report, 164.20 C), `t135-solar-output.js`, `t136-ber.js`, `var.js` (every heating type). `mkapp.py` swaps CDN scripts for local ones for testing.
Method and tables: SEAI DEAP 4.3 workbook v1.1 (June 2026).

## Added 24 Dec 2026 (afternoon)
Build everything with `sh build.sh ../fabric-survey.html outdir`: sol135, eff138, semi139, ber136, testcopy, in that order. ber-app.js needs effDef()/effKnown() from eff138.
- `eff138.py`: heating efficiency fills in (product list or remembered figure, else DEAP Table 4b/4a). Typed figures are never replaced by a default. Remembered figures: localStorage `fs:effm`. Test `t138-eff.js app shotdir`.
- `semi139.py`: semi-exposed wall U = 1/(1/Uo + Ru), Ru 0.25 house, 0.4 apartment, or typed per wall (`wd[i].ru`). Working in PDF section 7. The room heat loss survey keeps Uo because it uses the unheated space's own temperature. Test `t139-semi.js app shotdir [survey.json]`.

**DEPLOYED 24 Dec 2026, 22:01 (main 07a79e3).** fabric-survey.html now includes sol135, eff138, semi139 and ber136, so do not apply them again.
