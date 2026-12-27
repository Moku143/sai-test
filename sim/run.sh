#!/bin/bash
# LAB: v151 — the start of the app on film, in the three looks; plus once more, and in English
( sleep 1100; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
start
step pre "(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');return 1})()" 8
film(){ xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; cutf(){ kill -INT $VP; sleep 2; }
WH="(()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]};return {ih:innerHeight,crown:q('.lib-crown'),rows:RWSHELF.rows,H:lib.H,plinth:q('.lib-plinth'),more:q('#shelfMore'),nav:q('.app-nav'),page:document.documentElement.scrollHeight,y:Math.round(scrollY),up:Math.round(performance.now())}})()"
run(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; film v_$1; (SIMCTL_CHILD_RWJS="$(cat lab/sim/first.js)" xcrun simctl launch --console-pty $U app.readwood.ios >> $OUT/console.txt 2>&1 &); sleep 10; cutf; shot s_$1; step w_$1 "$WH" 1.2; say "$1"; }
run light
P="\$('shelfMore').click()"
film v_plus; step m1 "($P,1)" 1.5; step m2 "($P,1)" 1.5; for i in 1 2 3; do step k$i "($P,1)" .8; done; step m3 "(\$('shelfLess').click(),1)" 1.5; for i in 4 5 6; do step k$i "(\$('shelfLess').click(),1)" .8; done; step m4 "(\$('shelfLess').click(),1)" 1.5; cutf; step w_p "$WH" 1.2
film v_scroll; for i in 1 2 3 4 5; do step p$i "($P,1)" .7; done; step up "(scrollTo({top:0,behavior:'smooth'}),1)" 1.6; step dn "(scrollTo({top:9999,behavior:'smooth'}),1)" 1.6; step up2 "(scrollTo(0,0),1)" 1; step dn2 "(scrollTo(0,9999),1)" 1; cutf; for i in 1 2 3 4 5; do step q$i "(\$('shelfLess').click(),1)" .6; done
step th "(localStorage.setItem('rw-theme','dark'),1)" 8; run dark
step th2 "(localStorage.setItem('rw-theme','brown'),1)" 8; run brown
step en "(localStorage.setItem('sai-lang','en'),localStorage.setItem('rw-theme','light'),1)" 8; run en; step p1 "($P,1)" 1.5; shot s_en2
xcrun simctl terminate $U app.readwood.ios; say done
