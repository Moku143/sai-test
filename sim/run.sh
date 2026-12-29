#!/bin/bash
# LAB: v170 — a see-through lens (the brown look) with no words twice under it, on the phone's own letters; and the date of a dark paper
# after 24 minutes whatever there is goes up: everything this script began is ended, so that the step ends and the files are sent
( sleep 1260; echo "WATCHDOG"; pkill -f recordVideo; pkill -f "simctl launch"; pkill -f xcodebuild; sleep 1; kill -9 $$ ) &
. lab/sim/lib.sh
setup
H="-project lab/sim/hands/Hands.xcodeproj -scheme Hands -derivedDataPath ddh"
xcodebuild build-for-testing $H -destination "id=$U" > $OUT/hands_build.log 2>&1 || { say "hands not built"; grep -E "error:" $OUT/hands_build.log | head | tee -a $OUT/info.txt; }; say "hands built"
N=0; hands(){ N=$((N+1)); TEST_RUNNER_OUT="$OUT" TEST_RUNNER_DO="$1" xcodebuild test-without-building $H -destination "id=$U" -only-testing:Hands/Hands/testDo > $OUT/hands_$N.log 2>&1; say "hands $N $(grep -cE 'HANDS did' $OUT/hands_$N.log) done, $(grep -oE 'Executed [0-9]+ test.*' $OUT/hands_$N.log | tail -1)"; }
# pt code: the code gives an element, the answer is the middle of it as "x y"
pt(){ K=$((${K:-0}+1)); step "pt$K" "(()=>{const e=$1;if(!e)return 'none';const r=e.getBoundingClientRect();return Math.round(r.left+r.width/2)+' '+Math.round(r.top+r.height/2)})()" .7 >/dev/null; grep "STEP //STEP pt$K " $OUT/console.txt | tail -1 | sed 's/.* "\(.*\)".*/\1/'; }
C="$(cat lab/sim/page.js)"; ID=app.readwood.ios
VP=''; film(){ [ -z "$VP" ] || { kill -INT $VP; sleep 2; }; VP=''; [ -z "$1" ] || { xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; }
start; step used "(()=>{const s=localStorage;s.setItem('sai-lang','ko');s.setItem('sai-consent','{\"v\":4}');for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4','rw-shelf149'])s.setItem(k,'1');s.setItem('rw-theme','brown');s.setItem('sai-myname','하늘');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1
echo "" > "$PUB/step.txt"; xcrun simctl terminate $U $ID; sleep 2; start
cp lab/sim/night.js "$PUB/night.js"
png(){ xcrun simctl io $U screenshot --type=png "$OUT/$1.png" >/dev/null 2>&1; }
OLD="(()=>{const s=document.createElement('style');s.id='lgold';s.textContent='.lg>button{opacity:1!important}';document.head.append(s);return 1})()"; NEW="(document.getElementById('lgold').remove(),1)"
INFO="(s=>({see:getComputedStyle(document.querySelector(s.split(',')[0]+' .lg-ref')).backgroundColor,op:[...document.querySelectorAll(s.split(',').map(x=>x+'>button').join())].map(b=>getComputedStyle(b).opacity),at:[...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round)})}))"
step ver "[SAI_VER,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),!!window.RWGLASS&&RWGLASS.ready(),document.documentElement.dataset.theme,document.querySelectorAll('svg filter').length]" 1
# 1. the bookcase in the brown look: as it is now — and with each button's own words put back under the lens, which is what 1.0 (343) drew
step sty "(document.getElementById('navStyle').click(),1)" 4; step part "(document.querySelectorAll('#tintParts button')[1].click(),1)" 1.6; step scr "(document.getElementById('tintParts').scrollIntoView({block:'center'}),1)" 1.4; png k_new
step kinfo "$INFO('#tintParts,#styleGroups')" 1
step kold "$OLD" 1.2; png k_old; step knew "$NEW" .8; step styx "(document.getElementById('styleClose').click(),1)" 2
# 2. the settings in the brown look, the same two pictures; then a finger holds the lens, carries it to the next choice and taps back
step set "(document.querySelector('.set-btn').click(),1)" 2.5; png s_new; step sinfo "$INFO('.set-seg')" 1; step sold "$OLD" 1.2; png s_old; step snew "$NEW" .8
ON="[...document.querySelectorAll('.set-seg')[0].children].filter(b=>b.tagName==='BUTTON').find(b=>b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-checked')==='true')"
L1=$(pt "$ON"); L2=$(pt "$ON.previousElementSibling"); say "chosen $L1 / before it $L2"
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-700 > $OUT/look.txt
film s_seg; hands "wait .4;hold $L1 1.0;wait .6;drag $L1 $L2 70 1.2;wait 1.6;snap s_carried;tap $L1;wait 1.6;snap s_back"; film; png s_after
step th1 "[localStorage.getItem('rw-theme'),document.documentElement.dataset.theme,document.querySelector('.set-seg').__lg.state]" 1
step setx "(document.querySelector('#settings .set-x').click(),1)" 2.5
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-700 > $OUT/look.txt
# 3. a diary with a page a day on the paper 밤: an empty day (its date, its "쓰기"), then two pages side by side as in the user's picture
step night "(fetch('/night.js').then(r=>r.text()).then(t=>(0,eval)(t)))" 7; step d5 "(RWDATED.goDay('2027-01-05'),1)" 3.5; png d_empty
step dinfo "[...document.querySelectorAll('#dvBook .dy-slot .dy-pg .dy-date,#dvBook .dy-slot .dy-pg .dy-put')].filter(e=>e.getClientRects().length).map(e=>[e.className,getComputedStyle(e).color])" 1
step two "(document.querySelector('#dvSeg [data-m=two]').click(),1)" 2.5; step d2 "(RWDATED.goDay('2027-01-02'),1)" 4; png d_two
step dinfo2 "({seg:$INFO('#dvSeg'),ink:[...document.querySelectorAll('#dvBook .dy-slot .dy-pg .dy-date,#dvBook .dy-slot .dy-pg .dy-put')].filter(e=>e.getClientRects().length).map(e=>[e.className,getComputedStyle(e).color])})" 1
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-900 > $OUT/look.txt; cat $OUT/look.txt; say done
pkill -f recordVideo; pkill -f "simctl launch"; exit 0
