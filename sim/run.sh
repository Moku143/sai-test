#!/bin/bash
# LAB: a book carried about on the shelf, filmed on the virtual iPhone
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/carry.js "$PUB/carry.js"; cp lab/sim/art.js "$PUB/art.js"
PRE="$(grep '^PRE=' lab/sim/run_scen.sh | sed 's/^PRE="//;s/"$//')"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
start; step pre "$PRE" 8; quit; start
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_carry.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
step carry "(Promise.all(['/art.js','/carry.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{for(const t of T)(0,eval)(t);await __carry();console.log('CARRY over')}).catch(e=>console.log('CARRY over ERR '+e)),1)" 1; hear "CARRY over" 120; kill -INT $VP; sleep 3
grep -E "CARRY|ERR" $OUT/console.txt > $OUT/carry.txt; cat $OUT/carry.txt; shot end
say done
