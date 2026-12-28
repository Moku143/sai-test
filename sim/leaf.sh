#!/bin/bash
# LAB: what a leaf that turns by hand costs, and which part of it
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"
PRE="$(grep '^PRE=' lab/sim/run.sh | sed 's/^PRE="//;s/"$//')"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
start; step pre "$PRE" 8; quit
cp lab/sim/vars.json "$PUB/vars.json"
K=0; for P in $(cat lab/sim/leafpages); do K=$((K+1)); cp lab/sim/pages/$P.html "$PUB/index.html"; start
  step books$K "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'none',n:6,paper:'pink',xs:['오늘은 비가 왔다','책을 읽었다','바다에 갔다','눈이 온다']})}).then(()=>console.log('BOOKS $K there')),1)" 1; hear "BOOKS $K there" 120; say "$K $P books there"
  step leaf$K "(fetch('/vars.json').then(r=>r.text()).then(v=>__scen({only:'leaf',tag:'$P ',vars:JSON.stringify(JSON.parse(v)['$P']||[['그대로','']])})).then(()=>console.log('LEAF $K over')),1)" 1; hear "LEAF $K over" 150; say "$K $P leaf over"
  if [ $K = 1 ]; then xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_hand.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
   step hand$K "(__scen({only:'hand',tag:'$P '}).then(()=>console.log('HAND $K over')),1)" 1; hear "HAND $K over" 100; kill -INT $VP; sleep 2; fi; quit; done
grep -E "PERF|HITCH" $OUT/console.txt > $OUT/perf.txt
say done
