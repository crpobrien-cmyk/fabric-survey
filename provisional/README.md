# Provisional BER from drawings
An add-on to the app source, like `uvalue/`. Nothing else in the app knows about it: a provisional job is an ordinary assessment with an extra `S.prov`.

- `python3 patch.py fabric-survey.html out.html` puts `src/` into the app. Then run `build_pwa.py` and copy `index.html` and `sw.js` into `app/`.
- `src/geom.js` rooms from traced outlines: scale, squaring, moving walls onto the drawn lines, closing wall gaps, stacking floors, roof outlines
- `src/build.js` a reading of the drawings to an assessment, with notes on what was unclear
- `src/files.js` PDF, pictures and DXF; `src/read.js` the three questions put to Claude; `src/specs.js` make-ups, targets and insulation sizing
- `src/issues.js` the list to confirm; `src/ui.js` the page; `src/report.js` the front pages of the PDF
- `netlify/functions/drawings.mjs` and `drawings-background.mjs` do the reading on the live site

Tests: `node tests/t-prov.mjs /path/to/app.html [screenshot folder]` draws a made-up house as PDF, DXF and PNG and answers in Claude's place, so it does not test how well real drawings are read.
`tests/t-drawings.mjs` tests the server part with a pretend store (run it beside copies of the two functions).
U-value targets: TGD L 2022, Table 1 (new) and Table 5 (existing).
