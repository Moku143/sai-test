#!/bin/bash
# LAB: v168 — what a real finger does to a glass button of the phone, to a row in a group and to a wide button: does anything jump?
# after 24 minutes whatever there is goes up: everything this script began is ended, so that the step ends and the files are sent
( sleep 1440; echo "WATCHDOG"; pkill -f recordVideo; pkill -f "simctl launch"; pkill -f xcodebuild; sleep 1; kill -9 $$ ) &
. lab/sim/lib.sh
setup
H="-project lab/sim/hands/Hands.xcodeproj -scheme Hands -derivedDataPath ddh"
xcodebuild build-for-testing $H -destination "id=$U" > $OUT/hands_build.log 2>&1 || { say "hands not built"; grep -E "error:" $OUT/hands_build.log | head | tee -a $OUT/info.txt; }; say "hands built"
N=0; hands(){ N=$((N+1)); TEST_RUNNER_OUT="$OUT" TEST_RUNNER_DO="$1" xcodebuild test-without-building $H -destination "id=$U" -only-testing:Hands/Hands/testDo > $OUT/hands_$N.log 2>&1; say "hands $N $(grep -cE 'HANDS did' $OUT/hands_$N.log) done, $(grep -oE 'Executed [0-9]+ test.*' $OUT/hands_$N.log | tail -1)"; }
# pt code: the code gives an element, the answer is the middle of it as "x y"
pt(){ K=$((${K:-0}+1)); step "pt$K" "(()=>{const e=$1;if(!e)return 'none';const r=e.getBoundingClientRect();return Math.round(r.left+r.width/2)+' '+Math.round(r.top+r.height/2)})()" .7 >/dev/null; grep "STEP //STEP pt$K " $OUT/console.txt | tail -1 | sed 's/.* "\(.*\)".*/\1/'; }
C="$(cat lab/sim/page.js)"; ID=app.readwood.ios
VP=''; film(){ [ -z "$VP" ] || { kill -INT $VP; sleep 2; }; VP=''; [ -z "$1" ] || { xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; }
start; step used "(()=>{const s=localStorage;s.setItem('sai-lang','ko');s.setItem('sai-consent','{\"v\":4}');for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4','rw-shelf149'])s.setItem(k,'1');s.setItem('rw-theme','light');s.setItem('sai-myname','하늘');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1
echo "" > "$PUB/step.txt"; xcrun simctl terminate $U $ID; sleep 2; start
step ver "[SAI_VER,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),getComputedStyle(document.documentElement).getPropertyValue('--x')]" 1
SAMP(){ step "$1" "(window.__s=[],clearInterval(window.__t),window.__t=setInterval(()=>{__s.push([Math.round(performance.now())].concat([$2].map(i=>{const e=document.getElementById(i);if(!e)return 'x';const r=e.getBoundingClientRect();return r.width.toFixed(1)+(e.matches(':active')?'A':'')+(e.classList.contains('rw-ng')?'n':'')})))},40),1)" .6; }
READ(){ step "$1" "(clearInterval(window.__t),JSON.stringify(__s.filter((x,i,a)=>!i||x.slice(1).join()!==a[i-1].slice(1).join())).slice(0,520))" 1; }
# 1. the two glass buttons at the top of the shelf, each held for more than a second
G=$(pt "document.getElementById('gridBtn')"); S2=$(pt "document.getElementById('setBtn')"); say "grid $G gear $S2"; shot g_rest
SAMP s1 "'gridBtn','setBtn'"; film g_press; hands "wait .6;hold $G 1.3;wait 1.4;snap g_after"; film; READ r1
step gp "(document.getElementById('gridPop').hidden=true,document.body.click(),1)" 1.5
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-700 > $OUT/look.txt
# 2. the add sheet: a row in a group held, then the wide button held
step add "(document.getElementById('navAdd').click(),1)" 2.5; R=$(pt "document.getElementById('addDiary')"); B=$(pt "document.getElementById('addBarcode')"); say "row $R button $B"
SAMP s2 "'addDiary','addBarcode'"; film r_press; hands "wait .5;hold $R 1.3;wait .9;snap r_row;hold $B 1.3;wait .9;snap r_after"; film; READ r2
step fin "[document.getElementById('addMenu').hidden,getComputedStyle(document.getElementById('addDiary')).transform,document.getElementById('addBarcode').style.getPropertyValue('--give')]" 1
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-700 > $OUT/look.txt; cat $OUT/look.txt; say done
pkill -f recordVideo; pkill -f "simctl launch"; exit 0
