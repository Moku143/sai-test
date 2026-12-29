#!/bin/bash
# LAB: v166 under real fingers: pages turned one at a time, writing with the phone's Korean keyboard, answers, pictures carried, the phone's own colour board
( sleep 1700; echo "WATCHDOG"; kill -9 $$ ) &
KOREAN=1; . lab/sim/lib.sh
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
setup
H="-project lab/sim/hands/Hands.xcodeproj -scheme Hands -derivedDataPath ddh"
xcodebuild build-for-testing $H -destination "id=$U" > $OUT/hands_build.log 2>&1 || { say "hands not built"; grep -E "error:" $OUT/hands_build.log | head | tee -a $OUT/info.txt; }; say "hands built"
N=0; hands(){ N=$((N+1)); TEST_RUNNER_OUT="$OUT" TEST_RUNNER_DO="$1" xcodebuild test-without-building $H -destination "id=$U" -only-testing:Hands/Hands/testDo > $OUT/hands_$N.log 2>&1; say "hands $N $(grep -cE 'HANDS did' $OUT/hands_$N.log) done, $(grep -oE 'Executed [0-9]+ test.*' $OUT/hands_$N.log | tail -1)"; }
# where something stands on the screen
xy(){ K=$((${K:-0}+1)); step "xy$K" "(()=>{const e=[...document.querySelectorAll('$1')].filter(e=>e.getClientRects().length).pop();if(!e)return 'none';const r=e.getBoundingClientRect();return Math.round(r.left+r.width/2)+' '+Math.round(r.top+r.height/2)})()" .7 >/dev/null; grep "STEP //STEP xy$K " $OUT/console.txt | tail -1 | sed 's/.* "\(.*\)".*/\1/'; }
C="$(cat lab/sim/page.js)"; ID=app.readwood.ios
VP=''; film(){ [ -z "$VP" ] || { kill -INT $VP; sleep 2; }; VP=''; [ -z "$1" ] || { xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; }
VAL="[document.getElementById('deText').value,(()=>{const s=getSelection();return s.focusNode?[s.focusOffset,(s.focusNode.data||'').slice(Math.max(0,s.focusOffset-6),s.focusOffset)]:null})(),__ed().bad,__kb()]"
KB="window.__kb=()=>{const R=s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.top,r.bottom].map(Math.round)};const s=getSelection(),r=document.createRange();let q=null;if(s.focusNode){r.setStart(s.focusNode,s.focusOffset);r.collapse(true);q=[...r.getClientRects()].pop()}const st=document.documentElement.style;return {bar:R('#diaryEdit .dy-top'),room:R('#diaryEdit .de-scroll'),tools:R('#diaryEdit .de-tools'),caret:q?[q.top,q.bottom].map(Math.round):null,lift:st.getPropertyValue('--kb-lift'),pan:Math.round(visualViewport.offsetTop),y:Math.round(scrollY)}},1"
start; step used "(()=>{const s=localStorage;s.setItem('sai-lang','ko');s.setItem('sai-consent','{\"v\":4}');for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4','rw-shelf149'])s.setItem(k,'1');s.setItem('rw-theme','light');s.setItem('sai-myname','하늘');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1
echo "" > "$PUB/step.txt"; xcrun simctl terminate $U $ID; sleep 2; start; step ver "[SAI_VER,SAI_APP,innerWidth,innerHeight]" 1; step js "$C" 1; step kb "$KB" 1; step make "__make()" 9
step go2 "(RWDATED.goDay('2027-01-02'),1)" 4
ST="[DV.vi,DV.turning,!!RWAP.page.T,DV.pages[DV.views[DV.vi][0]].day||DV.pages[DV.views[DV.vi][0]].e?.day]"
film turn; hands "wait 1;drag 370 430 60 430 900 0;wait 2.6;drag 370 430 60 430 900 0;wait 2.6;drag 40 430 350 430 900 0;wait 1.8;drag 360 430 170 430 220 0.6;wait 1.6;drag 60 430 240 430 220 0.6;wait 1.6"; film; step st1 "$ST" 1
A=$(xy "#dvStyle"); M=$(xy "#dvMore"); film press; hands "wait .5;hold $A 0.9;wait 1.2;snap aa;tap 200 500;wait 1;hold $M 0.9;wait 1.2;snap more;tap 200 600;wait 1"; film
# an entry of two pages: a tap in its words, the Korean keyboard, a word in the middle, a word somewhere else, more at the end
step ed "(RWDATED.goDay('2027-01-03'),openEditor(DV.b.diary.entries[1]),1)" 3; step v0 "$VAL" 1
film write; hands "wait 1;tap 150 640;wait 2;snap w1;labels;keys ㅎㅏㄴㄱㅡㄹ;wait .8;snap w2"; step v1 "$VAL" 1; hands "tap 120 200;wait 1;keys ㄴㅜㄴ;wait .6;snap w3"; step v2 "$VAL" 1
step end "(()=>{const t=document.getElementById('deText'),r=document.createRange();r.selectNodeContents(t);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r);return 1})()" .6
hands "keys /ㅅㅐ_ㅈㅜㄹ/ㅇㅗㄴㅡㄹ_ㅇㅣㄹㄱㅣ<<ㄱㅣ;wait .8;snap w4"; step v3 "$VAL" 1; film; step bl "(document.activeElement.blur(),1)" 1.5; shot w5
# a picture carried by a finger
step top "(document.querySelector('#diaryEdit .de-scroll').scrollTop=0,1)" 1; P=$(xy "#deStk .dy-stk"); film carry; hands "wait .5;drag $P 280 560 260 0.8;wait 1.2;snap c1"; film; step edl "__ed()" 1
step shut "(document.getElementById('diaryEdit').hidden=true,RWDATED.goDay('2027-01-06'),1)" 3
# a new entry, by the button; saved
W=$(xy "#dvWrite"); hands "tap $W;wait 2.2;snap n1;keys ㅈㅏㄹ_ㅈㅏㅆㄷㅏ;wait .6;snap n2"; step v4 "$VAL" 1; S=$(xy "#deSave"); hands "tap $S;wait 3;snap n3"
# an answer
step go3 "(RWDATED.goDay('2027-01-02'),1)" 4; Q=$(xy ".dy-ans"); hands "tap $Q;wait 2.2;snap a1;keys ㅈㅗㅎㅇㅏ;wait .6;snap a2"; step v5 "$VAL" 1; S=$(xy "#deSave"); hands "tap $S;wait 2.5;snap a3"
# the phone's own colour board
step cal "(document.querySelector('.dv-mo').click(),1)" 2; T=$(xy ".wc-me"); hands "tap $T;wait 1.2;snap m1"; T=$(xy ".wc-any"); film colour; hands "tap $T;wait 2.5;snap m2;seen;tap 260 560;wait 1.2;snap m3"; step hue "[DV.b.diary.hue,RWWE.folk(DV.b).map(p=>p.c),[visualViewport.offsetTop,scrollY]]" 1; film; shot m4
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | cut -c1-1200 > $OUT/look.txt; cat $OUT/look.txt; say done
