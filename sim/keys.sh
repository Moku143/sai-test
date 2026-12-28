#!/bin/bash
# LAB: every place that takes words, with the keyboard up, filmed and photographed, for the pages named in keys.txt
( sleep 2000; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/scen.js "$PUB/scen.js"; cp lab/sim/keys.js "$PUB/keys.js"
PRE="$(grep '^PRE=' lab/sim/run.sh | sed 's/^PRE="//;s/"$//')"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
# (the keyboard on the screen, not the Mac's own)
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
start; step pre "$PRE" 8; echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2
while read -r P TH; do [ -n "$P" ] || continue; cp lab/sim/pages/$P.html "$PUB/index.html"; start
step books$P "(fetch('/scen.js').then(r=>r.text()).then(t=>{(0,eval)(t);return fetch('/keys.js')}).then(r=>r.text()).then(t=>{(0,eval)(t);localStorage.setItem('rw-theme','$TH');RWTHEME.apply();return __scen({only:'none',n:5})}).then(()=>console.log('BOOKS $P there '+__keys.join(' '))),1)" 1; hear "BOOKS $P there" 150; say "$P books there"
N=0; VP=''; film(){ [ -z "$VP" ] || { kill -INT $VP; sleep 2; }; VP=''; [ -z "$1" ] || { xcrun simctl io $U recordVideo --codec h264 --force $OUT/k_${P}_$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; }
for s in $(grep -oE '[0-9]{2}[a-z0-9]+' <<< "$(grep "BOOKS $P there" $OUT/console.txt | tail -1 | sed 's/.*there //')"); do [ $((N%5)) -eq 0 ] && film f$((N/5)); N=$((N+1)); step k$P$s "(__key('$s').then(r=>console.log('KEY $P $s '+r)).catch(e=>console.log('KEY $P $s error '+e)),1)" .2; hear "KEY $P $s " 18; sleep .4; xcrun simctl io $U screenshot --type=png "$OUT/k_${P}_$s.png" >/dev/null 2>&1; done
film; echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; done < lab/sim/keys.txt
grep -E "KEY |NOT THERE|rror" $OUT/console.txt > $OUT/perf.txt; say done
