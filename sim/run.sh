#!/bin/bash
# LAB: how long the page and the app stand still after each press, with a shelf like a real one
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"
start
step pre "(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');L.setItem('rw-shelf149','1');L.setItem('sai-grid','3');return 1})()" 8
echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; start
hear(){ for i in $(seq ${2:-100}); do sleep 2; grep -q "$1" $OUT/console.txt && break; done; }
step books "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'none'})}).then(()=>console.log('BOOKS there')),1)" 2; hear "BOOKS there" 120; shot b0; say "books there"
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_all.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
step scen "(window.__rows=[],__scen({}).then(()=>console.log('SCEN over')),1)" 2; hear "SCEN over" 80; kill -INT $VP; sleep 3; say "scenario over"
grep -E "PERF|HITCH" $OUT/console.txt > $OUT/perf.txt; xcrun simctl terminate $U app.readwood.ios; say done
