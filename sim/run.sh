#!/bin/bash
# LAB: v151 — the start of the app on film, in the three looks; plus once more, and in English
( sleep 1100; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
start
step pre "(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');return 1})()" 8
film(){ xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; cutf(){ kill -INT $VP; sleep 2; }
WH="(()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]};return {ih:innerHeight,crown:q('.lib-crown'),rows:RWSHELF.rows,H:lib.H,plinth:q('.lib-plinth'),more:q('#shelfMore'),nav:q('.app-nav'),page:document.documentElement.scrollHeight,y:Math.round(scrollY),up:Math.round(performance.now())}})()"
run(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; film v_$1; (SIMCTL_CHILD_RWJS="$(cat lab/sim/first.js)" xcrun simctl launch --console-pty $U app.readwood.ios >> $OUT/console.txt 2>&1 &); sleep 10; cutf; shot s_$1; step w_$1 "$WH" 1.2; say "$1"; }
run warmup
run light
P="\$('shelfMore').click()"
step th "(localStorage.setItem('rw-theme','dark'),1)" 8; run dark
# what Safari says: the page that opens a diary, with 책일기 on the phone and without it
L="https://moku143.github.io/sai-test/open/#abcdefgh01234567.$(printf 'A%.0s' $(seq 43))"; D="chaekilgi://diary/abcdefgh01234567?k=$(printf 'A%.0s' $(seq 43))"
xcrun simctl terminate $U app.readwood.ios; saf(){ xcrun simctl terminate $U com.apple.mobilesafari 2>/dev/null; xcrun simctl launch $U com.apple.mobilesafari -AppleLanguages "(ko)" -AppleLocale ko_KR; sleep 6; }
saf; shot x0; xcrun simctl openurl $U "$L"; sleep 9; shot x_app; say "page, with the app"
xcrun simctl terminate $U com.apple.mobilesafari; xcrun simctl openurl $U "$D"; say "direct link, with the app: $?"; sleep 5; shot x_app2
xcrun simctl terminate $U app.readwood.ios; xcrun simctl uninstall $U app.readwood.ios; sleep 2
xcrun simctl openurl $U "$D" >> $OUT/info.txt 2>&1; say "direct link, without the app: $?"; sleep 4; shot x_none2
saf; xcrun simctl openurl $U "$L"; sleep 9; shot x_none; say "page, without the app"; sleep 2; shot x_none3; say done
