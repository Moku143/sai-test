#!/bin/bash
# LAB: how long the page and the app stand still after each press, with a shelf like a real one: the released page beside the new one
[ -f lab/sim/shop.txt ] && exec bash lab/sim/shop.sh   # (buying)
[ -f lab/sim/keys.txt ] && exec bash lab/sim/keys.sh   # (the keyboard)
[ -f lab/sim/stills.txt ] && exec bash lab/sim/stills.sh   # (every screen, held still)
[ -f lab/sim/poses.txt ] && exec bash lab/sim/pose.sh   # (only stills)
[ -f lab/sim/leafpages ] && exec bash lab/sim/leaf.sh   # (only the cost of a leaf)
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');L.setItem('rw-shelf149','1');L.setItem('sai-grid','3');return 1})()"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
start; step pre "$PRE" 8; quit
# the released page and the new one, one after the other on the same phone, each with the same books
PP="v159"   # (side by side: PP="v155 v156")
K=0; for P in $PP; do K=$((K+1)); cp lab/sim/pages/$P.html "$PUB/index.html"; start
  step books$K "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'none'})}).then(()=>console.log('BOOKS $K there')),1)" 1; hear "BOOKS $K there" 150; say "$K $P books there"; shot b$K
  xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_${K}_$P.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
  step scen$K "(window.__rows=[],__scen({tag:'$K $P '}).then(()=>console.log('SCEN $K over')),1)" 1; hear "SCEN $K over" 160; kill -INT $VP; sleep 2; say "$K $P scenario over"; quit; done
# where the time of the first opening goes
[ -z "$XRAY" ] || { start; step books9 "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'open,style',xray:1,tag:'x '})}).then(()=>console.log('SCEN 9 over')),1)" 1; hear "SCEN 9 over" 120; quit; }
grep -E "PERF|HITCH" $OUT/console.txt > $OUT/perf.txt
# the start of the app, filmed
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_start.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; start; sleep 3; kill -INT $VP; sleep 2; quit
say done
