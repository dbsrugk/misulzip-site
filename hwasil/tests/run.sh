#!/bin/bash
# Usage (from the repo root): bash hwasil/tests/run.sh   -- takes about 5 minutes (software rendering is slow)
set -u
export NODE_PATH="$(npm root -g)"
cd "$(dirname "$0")/../.."
rc=0
node hwasil/build.js --check || { echo 'run: node hwasil/build.js'; exit 1; }   # index.html is put together from hwasil/src/
for t in fun event nature smoke two zoom hub models artview sit walkout react tour merge fame pen places extras scenewalk walkpath install sound feel; do echo "=== $t ==="; case $t in smoke|two|pen|extras|scenewalk|walkpath|install|sound|feel) export HW_LO=1;; *) unset HW_LO;; esac; timeout 1500 node hwasil/tests/$t.js || rc=1; done
echo; [ $rc = 0 ] && echo "ALL TESTS PASSED" || echo "SOME TESTS FAILED"; exit $rc
