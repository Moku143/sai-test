#!/bin/bash
# LAB: a sheet held still in several ways of building it, photographed
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"; cp lab/sim/pose.js "$PUB/pose.js"
PRE="$(grep '^PRE=' lab/sim/run.sh | sed 's/^PRE="//;s/"$//')"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
start; step pre "$PRE" 8; echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2
cp lab/sim/pages/labpose.html "$PUB/index.html"; start
step books "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return fetch('/pose.js')}).then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'none',n:2,paper:'pink',xs:['오늘은 비가 왔다','책을 읽었다','바다에 갔다','눈이 온다']})}).then(()=>{bookButtons[liveBooks()[liveBooks().length-1].id].click();setTimeout(()=>console.log('BOOKS there'),4500)}),1)" 1; hear "BOOKS there" 120; say "books there"
n=0; while read -r v d p x; do n=$((n+1)); [ "$v" = "-" ] && w="" || w=$v; step p$n "(__pose('$w',$d,$p,$x).then(r=>console.log('POSE $n '+r)),1)" .3; hear "POSE $n " 14; sleep .5; xcrun simctl io $U screenshot --type=png "$OUT/p_${v}_${d}_${p}_${x}.png" >/dev/null 2>&1; done < lab/sim/poses.txt
grep -E "POSE|sheet|error" $OUT/console.txt > $OUT/perf.txt; say done
