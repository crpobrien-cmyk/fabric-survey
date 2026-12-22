# KSN quantities (not cleared for the live app)

Colin asked on 22 Dec 2026 for this to stay out of the main app until he says so.

- `ksn131.py in.html out.html` adds the KSN tick boxes and the PDF to the app source (the un-built `fabric-survey.html`). It stops with an error if the app has changed under one of its edits.
- `ksn-block.html` is the self-contained quantities and PDF block that the script inserts.
- `t131-ksn.js` is the test: `node t131-ksn.js out.html app/vendor outdir`.

To release: run the script on the latest source, run the test, then build and deploy as usual.
