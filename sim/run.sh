#!/bin/bash
# LAB: v169 — no filter any more: the lens, a switch and a slider under a real finger, and every other lens on the screen meanwhile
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
step ver "[SAI_VER,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),!!window.RWGLASS&&RWGLASS.ready(),document.querySelectorAll('svg filter').length]" 1
# 1. the settings: the colour of the screen carried from light to dark and tapped back; a switch tapped
step set "(document.querySelector('.set-btn').click(),1)" 2.5; xcrun simctl io $U screenshot --type=png "$OUT/s_rest.png" >/dev/null 2>&1
L1=$(pt "document.querySelectorAll('.set-seg')[0].children[1]"); L2=$(pt "document.querySelectorAll('.set-seg')[0].children[2]"); F=$(pt "document.getElementById('setFx')"); say "theme $L1 / $L2 switch $F"
film s_seg; hands "wait .4;hold $L1 1.0;wait .6;drag $L1 $L2 70 1.0;wait 1.6;snap s_dark;tap $L1;wait 1.4;tap $F;wait 1.0;snap s_fx"; film; xcrun simctl io $U screenshot --type=png "$OUT/s_after.png" >/dev/null 2>&1
step th1 "[localStorage.getItem('rw-theme'),document.documentElement.dataset.theme,document.querySelector('.set-seg').__lg.state,document.getElementById('setFx').checked,getComputedStyle(document.querySelector('.set-seg .lg-ref')).filter,document.querySelectorAll('svg filter').length]" 1
step setx "(document.querySelector('#settings .set-x').click(),1)" 2.5
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-700 > $OUT/look.txt
# 2. the bookcase: a slider of colour carried while the lens over it is watched; a part chosen by a tap
step sty "(document.getElementById('navStyle').click(),1)" 4; step scr "(document.getElementById('ink-m').scrollIntoView({block:'center'}),1)" 1.2; xcrun simctl io $U screenshot --type=png "$OUT/k_rest.png" >/dev/null 2>&1
P=$(pt "document.querySelectorAll('#tintParts button')[1]"); step ink0 "(()=>{const i=document.getElementById('ink-m'),r=i.getBoundingClientRect();return [i.value,Math.round(r.left+18+(+i.value)/100*(r.width-36))+' '+Math.round(r.top+r.height/2),Math.round(r.width),!!i.__lg]})()" 1
T=$(grep "STEP //STEP ink0 " $OUT/console.txt | tail -1 | sed 's/.*,"\([0-9]* [0-9]*\)",.*/\1/'); TX=${T% *}; TY=${T#* }; say "part $P ink thumb $T"
film k_ink; hands "wait .4;drag $TX $TY $((TX+90)) $TY 40 .8;wait .8;snap k_ink;drag $((TX+90)) $TY $((TX+20)) $TY 40 .6;wait .8;tap $P;wait 1.2;snap k_part"; film
step ink1 "[document.getElementById('ink-m').value,[...document.querySelectorAll('#tintParts button')].findIndex(b=>b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'),document.getElementById('tintParts').__lg.state]" 1
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-700 > $OUT/look.txt; cat $OUT/look.txt; say done
pkill -f recordVideo; pkill -f "simctl launch"; exit 0
