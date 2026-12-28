#!/bin/bash
# LAB: what the page, the painter and the app are doing while they stand still: every process is sampled while one thing is done over and over
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');L.setItem('rw-shelf149','1');L.setItem('sai-grid','3');return 1})()"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
start; step pre "$PRE" 8; quit
cp lab/sim/pages/v154.html "$PUB/index.html"; start
step books "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'none'})}).then(()=>console.log('BOOKS there')),1)" 1; hear "BOOKS there" 150; say "books there"
ps -axo pid,pcpu,comm | grep -E "WebContent|WebKit.GPU|backboardd|App.app/App|SpringBoard" | grep -v grep | tee -a $OUT/info.txt
for K in style tab grid book diary idle; do
  step loop$K "(__loop('$K',9000).then(()=>console.log('LOOP $K over')),1)" 1
  for p in $(ps -axo pid,comm | grep -E "WebContent|WebKit.GPU|backboardd|App.app/App" | grep -v grep | awk '{print $1}'); do n=$(ps -o comm= -p $p | sed 's#.*/##' | tr -c 'A-Za-z0-9\n' '_'); sudo sample $p 6 2 -mayDie -file $OUT/s_${K}_${n}_$p.txt >/dev/null 2>&1 & done
  hear "LOOP $K over" 40; wait $(jobs -p | tail -n +2) 2>/dev/null; sleep 1; say "$K"; done
grep -E "PERF|HITCH|LOOP" $OUT/console.txt > $OUT/perf.txt; quit; gzip $OUT/s_*.txt; say done
# (first run: 28 Dec, v154)
