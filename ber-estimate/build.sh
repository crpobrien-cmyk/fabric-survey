#!/bin/sh
# Builds the test copy: sh build.sh source.html outdir   (run in the folder with the patches)
set -e; S=$1; O=$2; T=$(mktemp -d); H=$(cd "$(dirname "$0")" && pwd)
python3 $H/sol135.py $S $T/1.html; python3 $H/eff138.py $T/1.html $T/2.html; python3 $H/semi139.py $T/2.html $T/3.html; python3 $H/ber136.py $T/3.html $T/4.html; mkdir -p $O; python3 $H/testcopy.py $T/4.html $O/index.html
