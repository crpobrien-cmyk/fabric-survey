# Insulation seen but not measured
Tick box on flat roofs and roofs insulated at the rafters (also vaulted ceilings, custom roof sections, sun room roofs, crawl spaces at the rafters). DEAP Table S3c: pre-1978 = 0.49; 1978 onwards stays on Table S5.
1. `python3 roofseen143.py fabric-survey.html out.html` (source as of main ac3aac5)
2. `build_pwa.py out.html outdir`, then copy index.html and sw.js into app/

Fields: `it.seen` (roof, custom section, sun room), `it.crseen` (crawl space). Test: `node t143-roof-seen.js out.html old.html`
