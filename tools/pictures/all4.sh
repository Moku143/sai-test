#!/bin/bash
# pictures 5, 6, 7, 10 in every language, two at a time
cd /home/claude/v90/store2; LS=$(python3 -c "import json;print(' '.join(json.load(open('text.json')).keys()))")
echo $LS | tr ' ' '\n' | xargs -P 2 -I{} sh -c 'node posters.js {} 5,6,7,10 out/new > out/new_{}.log 2>&1 || node posters.js {} 5,6,7,10 out/new > out/new_{}.log 2>&1 || echo "FAIL {}"'; echo "ALL $(ls out/new/*/10.jpg | wc -l)"
