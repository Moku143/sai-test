#!/bin/bash
# the photograph picture (8b) in every language that gets it, two at a time
cd /home/claude/v90/store2; LS=$(python3 -c "import json;print(' '.join(k for k,v in json.load(open('text.json')).items() if 'h8b' in v))")
echo $LS | tr ' ' '\n' | xargs -P 2 -I{} sh -c 'node posters.js {} 8b out/n8 > out/n8_{}.log 2>&1 || node posters.js {} 8b out/n8 > out/n8_{}.log 2>&1 || echo "FAIL {}"'; echo "ALL $(ls out/n8/*/8b.jpg | wc -l)"
