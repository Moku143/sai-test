#!/bin/bash
# LAB: every screen held still and photographed, light and dark, for the pages named in stills.txt
( sleep 1600; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"; cp lab/sim/stills.js "$PUB/stills.js"
PRE="$(grep '^PRE=' lab/sim/run.sh | sed 's/^PRE="//;s/"$//')"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
start; step pre "$PRE" 8; echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2
while read -r P THEMES; do [ -n "$P" ] || continue; cp lab/sim/pages/$P.html "$PUB/index.html"; start
step books$P "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return fetch('/stills.js')}).then(r=>r.text()).then(t=>{(0,eval)(t);return __scen({only:'none',n:7})}).then(()=>console.log('BOOKS $P there '+__stills.join(' '))),1)" 1; hear "BOOKS $P there" 150; say "$P books there"
for th in $THEMES; do step th$P$th "console.log('THEME $P '+__theme('$th'))" 2
for s in $(grep -oE '[0-9]{2}[a-z0-9]+' <<< "$(grep "BOOKS $P there" $OUT/console.txt | tail -1 | sed 's/.*there //')"); do step s$P$th$s "(__still('$s').then(r=>console.log('STILL $P $th $s '+r)),1)" .2; hear "STILL $P $th $s " 16; sleep .5; xcrun simctl io $U screenshot --type=png "$OUT/${P}_${th}_$s.png" >/dev/null 2>&1; done; done
echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; done < lab/sim/stills.txt
grep -E "STILL|THEME|NOT THERE|rror" $OUT/console.txt > $OUT/perf.txt; say done
