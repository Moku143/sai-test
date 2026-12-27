#!/bin/bash
# LAB: only the rows that come and go, on film
( sleep 1100; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
start
step pre "(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');return 1})()" 1.5
start; shot e0
step gapfn "(()=>{let l=performance.now(),m=0;setInterval(()=>{const n=performance.now();m=Math.max(m,n-l);l=n},30);window.__gap=()=>{const v=Math.round(m);m=0;return v};return 1})()" 1.5
film(){ xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 1.5; }; cutf(){ kill -INT $VP; sleep 2; }
P="\$('shelfMore').click()"; M="\$('shelfLess').click()"
film v_1; step m1 "$P;__gap()" 1.5; step m2 "$P;__gap()" 1.5; step m3 "$P;__gap()" 1.5; step m4 "$P;setTimeout(()=>$P,220);__gap()" 1.8; step g1 "[RWSHELF.rows,__gap()]" .6; cutf
film v_2; step l1 "$M;__gap()" 1.5; step l2 "$M;__gap()" 1.5; step l3 "$M;setTimeout(()=>$M,220);__gap()" 1.8; step l4 "$M;__gap()" 1.5; step g2 "[RWSHELF.rows,rowsEl.children.length,__gap()]" .6; cutf
xcrun simctl terminate $U app.readwood.ios; say done
