#!/bin/bash
# LAB: the first pages and 꾸미기 with the real old books, filmed on the virtual iPhone
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
up(){ SIMCTL_CHILD_RWJS="$(cat lab/sim/first.js)" xcrun simctl launch --terminate-running-process --console-pty $U app.readwood.ios >> $OUT/console.txt 2>&1 &
for i in $(seq 60); do sleep 2; n=$((n+1)); step "up$n" "!!document.querySelector('.obp-start .obp-go')" 1; grep -q "up$n true" $OUT/console.txt && break; done; sleep 3; say "first page"; }
# how evenly the pictures come while a page moves: frames in four seconds, the longest, those over 34 ms
FT="(window.__ft=n=>new Promise(r=>{const L=[];let t0=0;const f=t=>{if(t0)L.push(t-t0);t0=t;L.reduce((a,b)=>a+b,0)<4000?requestAnimationFrame(f):r('FRAMES '+n+' '+L.length+' longest '+Math.round(Math.max(...L))+' over34 '+L.filter(v=>v>34).length)};requestAnimationFrame(f)}),1)"
NEXT="(document.querySelector('.obp-go').click(),1)"
up; shot en1; step ko "(localStorage.setItem('sai-lang','ko'),localStorage.setItem('rw-theme','light'),1)" 1; echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; up
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_first.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
step ft "$FT" 1; shot p1; step f1 "__ft('start')" 5
for k in 2 3 4 5; do step "n$k" "$NEXT" 1.2; shot "p$k"; step "f$k" "__ft('page$k')" 5; shot "p${k}b"; done
step n6 "$NEXT" 3; shot p6; step n7 "$NEXT" 4; shot p7
step deco "(document.getElementById('navDeco')||[...document.querySelectorAll('.app-nav button')].pop()).click(),1" 3; shot d1; step fd "__ft('deco')" 5; shot d2
kill -INT $VP; sleep 3
grep -E "FRAMES|ERR|JS Eval" $OUT/console.txt > $OUT/first.txt; cat $OUT/first.txt; say done
