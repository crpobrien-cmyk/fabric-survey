# U-value calculator in the app (not live yet)
Puts Colin's stand-alone U-value calculator inside BER Work Book as a full-screen pop-up. Goes on top of my-boilers/ and boiler-list/.
1. `mb140.py`, then `bl141.py` (see boiler-list/README.md), then `python3 -I uv142.py b.html c.html`
2. `python3 ../boiler-list/build_pwa.py c.html outdir`, then copy index.html and sw.js into app/

Files: `lib/` the calculator's engine, window, data and draw files (engine.js has one addition: a floor size "from the plan"), `uv-ui.js` and `uv.css` the pop-up (shadow root), `uv-app.js` the survey side: where records are kept, the panels, and the PDF pages.
Where records are kept: wall `d.bu`+`d.wu`, roof `it.bu`+`it.u`, window/door `o.bu`+`o.u`, whole floors `S.floors[i].bu = {w,g,x}` by part (main dwelling, each extension). Typing another U-value over one switches its record off.
Own materials and build-ups are kept in localStorage (`fs:uv:materials`, `fs:uv:buildups`), per device, not synced.
Not brought over: specification documents.
Test: `node t142-uvalue.mjs app/index.html [shotdir]`

Where it opens from: "Wall U-values" and "Floor U-values" buttons beside Property details and Heating (`data-uvp`, dialog `#uvP`, every storey); the roof, wall, window and door panels; and on its own from the Welcome and assessments screens (`data-uva`, `uvAlone()`).
On its own it is not tied to a survey: all element types, the last calculation is kept in `fs:uv:alone`, and "Print or PDF" uses the report preview with `uvReport()`.
