#!/bin/bash
# LAB: gentpan/liquidglass (MIT) tried on two of our controls, under real fingers, in the phone's own WebKit: first the page as it is, then the same page with the glass
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh
setup
H="-project lab/sim/hands/Hands.xcodeproj -scheme Hands -derivedDataPath ddh"
xcodebuild build-for-testing $H -destination "id=$U" > $OUT/hands_build.log 2>&1 || { say "hands not built"; grep -E "error:" $OUT/hands_build.log | head | tee -a $OUT/info.txt; }; say "hands built"
N=0; hands(){ N=$((N+1)); TEST_RUNNER_OUT="$OUT" TEST_RUNNER_DO="$1" xcodebuild test-without-building $H -destination "id=$U" -only-testing:Hands/Hands/testDo > $OUT/hands_$N.log 2>&1; say "hands $N $(grep -cE 'HANDS did' $OUT/hands_$N.log) done, $(grep -oE 'Executed [0-9]+ test.*' $OUT/hands_$N.log | tail -1)"; }
xy(){ K=$((${K:-0}+1)); step "xy$K" "(()=>{const e=[...document.querySelectorAll('$1')].filter(e=>e.getClientRects().length).pop();if(!e)return 'none';const r=e.getBoundingClientRect();return Math.round(r.left+r.width/2)+' '+Math.round(r.top+r.height/2)})()" .7 >/dev/null; grep "STEP //STEP xy$K " $OUT/console.txt | tail -1 | sed 's/.* "\(.*\)".*/\1/'; }
C="$(cat lab/sim/page.js)"; ID=app.readwood.ios
VP=''; film(){ [ -z "$VP" ] || { kill -INT $VP; sleep 2; }; VP=''; [ -z "$1" ] || { xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; }
start; step used "(()=>{const s=localStorage;s.setItem('sai-lang','ko');s.setItem('sai-consent','{\"v\":4}');for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4','rw-shelf149'])s.setItem(k,'1');s.setItem('rw-theme','${THEME:-light}');s.setItem('sai-myname','하늘');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1
for T in a b; do echo "" > "$PUB/step.txt"; xcrun simctl terminate $U $ID; sleep 2; [ $T = b ] && cp lab/sim/glass.html "$PUB/index.html"; start
 step ver$T "[SAI_VER,!!document.getElementById('lgxLab'),!!document.querySelector('.lgx')]" 1; step js$T "$C" 1; [ $T = a ] && step make "__make()" 9 || step open "(async()=>{const b=liveBooks().filter(b=>isDiary(b)).pop();await openDiary(b);return DV.mode})()" 5
 step go$T "(RWDATED.goDay('2027-01-02'),typeof __lgx==='function'&&__lgx(),1)" 4; shot ${T}_rest
 A=$(xy "#dvSeg [data-m=one]"); Q=$(xy "#dvSeg [data-m=two]"); AX=${A% *}; Y=${A#* }; QX=${Q% *}; MX=$(( (AX+QX)/2 )); say "$T seg $A / $Q / $MX"
 film ${T}_seg; hands "wait .6;hold $AX $Y 1.4;wait 1;drag $AX $Y $MX $Y 70 1.4;wait 1.6;snap ${T}_after"; film; step mode$T "[DV.mode,(document.querySelector('#lgxCss')||{}).id||'']" 1
 step one$T "(document.querySelector('#dvSeg [data-m=one]').click(),1)" 2; step aa$T "(document.getElementById('dvStyle').click(),1)" 2; S=$(xy "#dvLine"); shot ${T}_sheet
 film ${T}_sw; hands "wait .5;hold $S 1.3;wait 1.2;snap ${T}_sw_on;tap $S;wait 1.2"; film
 step dark$T "(localStorage.setItem('rw-theme','dark'),RWTHEME.apply(),document.getElementById('dvStyle').click(),1)" 2.5; shot ${T}_dark; A=$(xy "#dvSeg [data-m=one]"); film ${T}_segd; hands "wait .5;hold ${A% *} ${A#* } 1.3;wait .8;drag ${A% *} ${A#* } $MX ${A#* } 70 1.3;wait 1.5"; film
 step light$T "(localStorage.setItem('rw-theme','light'),RWTHEME.apply(),1)" 1.5
done
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | cut -c1-600 > $OUT/look.txt; cat $OUT/look.txt; say done
