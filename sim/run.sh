#!/bin/bash
# LAB: v151 — three rows to begin with, and plus on the plinth
( sleep 1100; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
start
step pre "(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');return 1})()" 1.5
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_0.mp4 >/dev/null 2>&1 & VP=$!; sleep 1.5
start; shot s_light; kill -INT $VP; sleep 2
WH="(()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]};return {ih:innerHeight,crown:q('.lib-crown'),rows:RWSHELF.rows,H:lib.H,plinth:q('.lib-plinth'),more:q('#shelfMore'),nav:q('.app-nav'),end:q('.shelf-end'),page:document.documentElement.scrollHeight,y:Math.round(scrollY)}})()"
step w0 "$WH" 1
step gapfn "(()=>{let l=performance.now(),m=0;setInterval(()=>{const n=performance.now();m=Math.max(m,n-l);l=n},30);window.__gap=()=>{const v=Math.round(m);m=0;return v};return 1})()" 1.5
film(){ xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 1.5; }; cutf(){ kill -INT $VP; sleep 2; }
P="\$('shelfMore').click()"; M="\$('shelfLess').click()"
film v_1; step m1 "$P;__gap()" 1.5; step m2 "$P;__gap()" 1.5; step m3 "$P;setTimeout(()=>$P,220);__gap()" 1.8; step g1 "[RWSHELF.rows,__gap()]" .6; cutf; shot s_more; step w1 "$WH" 1
film v_2; step l1 "$M;__gap()" 1.5; step l2 "$M;__gap()" 1.5; step l3 "$M;setTimeout(()=>$M,220);__gap()" 1.8; step g2 "[RWSHELF.rows,rowsEl.children.length,__gap()]" .6; cutf; shot s_less; step w2 "$WH" 1
step g3 "(setGrid(3),1)" 2.5; shot s_3; step w3 "$WH" 1; step g4 "(setGrid(4),1)" 2.5; shot s_4; step w4 "$WH" 1; step g5 "(setGrid(2),1)" 2
step th "(localStorage.setItem('rw-theme','dark'),1)" 1.5; start; shot s_dark; step w5 "$WH" 1
step th2 "(localStorage.setItem('rw-theme','brown'),1)" 1.5; start; shot s_brown
step en "(localStorage.setItem('sai-lang','en'),1)" 1.5; start; step p1 "($P,1)" 1.5; shot s_en
xcrun simctl terminate $U app.readwood.ios; say done
