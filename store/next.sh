#!/bin/bash
# Run when the next version is open for editing (or review has sent this one back). In the 44 languages of store/next.json the 8th picture
# becomes the photograph picture (shots_next/<lang>/8.jpg) and two lines of the description change. Korean, Japanese and English stay as they are.
# To start it: make store/run.sh say `bash store/next.sh` and push. Afterwards copy shots_next/*/8.jpg over shots/*/8.jpg in the repository too.
set -e
node store/next8.mjs check | tee /tmp/next_check.txt
grep -q '^open:' /tmp/next_check.txt || { echo "stopped: nothing is open for editing"; exit 0; }
for d in shots_next/*/; do l=$(basename "$d"); cp "$d/8.jpg" "shots/$l/8.jpg"; done
ONLY=$(node -e 'console.log(Object.keys(JSON.parse(require("fs").readFileSync("store/next.json","utf8"))).join(","))') node store/shots.mjs
node store/next8.mjs
