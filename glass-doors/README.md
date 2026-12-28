# Solar transmittance by year, and French/sliding doors by glass share
- Solar transmittance follows DEAP Table S9 by year (double 0.76 before 2004, 0.72 from 2004; triple 0.68 / 0.64), or Table 6b where a unit thickness is entered.
- French and sliding doors follow their glass sizes (DEAP 6.2): over 60% glass is a window; 60% or less is a door with an area-weighted U-value. With no glass entered they stay as windows and "Check before DEAP" lists them.

1. Start from the source with roof-seen/roofseen143.py applied, then `python3 gfd144.py in.html out.html`
2. Test: `node t144-glass-doors.js out.html in.html` (full paths)
