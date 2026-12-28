#!/bin/bash
# LAB: where the time of the very first opening of a book goes, and the start of the app on film
( sleep 1300; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');L.setItem('rw-shelf149','1');L.setItem('sai-grid','3');return 1})()"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
start; step pre "$PRE" 8; quit
for K in 1 2; do start
  step x$K "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'open',xray:1,tag:'x$K '})}).then(()=>console.log('SCEN $K over')),1)" 1; hear "SCEN $K over" 120; quit; say "x-ray $K"
  xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_start$K.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; start; sleep 3; kill -INT $VP; sleep 2; quit; say "start $K filmed"; done
grep -E "PERF|HITCH" $OUT/console.txt > $OUT/perf.txt; say done
