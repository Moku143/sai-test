#!/bin/bash
# LAB: v167 — the glass controls of the whole app (src/v117.js on gentpan's engine) under real fingers, in the phone's own WebKit
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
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
step ver "[SAI_VER,!!window.RWGLASS,window.RWGLASS&&RWGLASS.live.size,matchMedia('(prefers-reduced-transparency: reduce)').matches,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),window.RWGLASS&&RWGLASS.ready()]" 1; step js "$C" 1; step make "__make()" 9
step go "(RWDATED.goDay('2027-01-02'),1)" 4; shot d_rest
# 1. one page or two: held, carried to the other, let go
A=$(pt "document.querySelector('#dvSeg [data-m=one]')"); Q=$(pt "document.querySelector('#dvSeg [data-m=two]')"); AX=${A% *}; Y=${A#* }; QX=${Q% *}; say "seg $A / $Q"
step seg0 "[DV.mode,document.getElementById('dvSeg').__lg.state,document.querySelectorAll('svg filter[id^=lg]').length]" 1
film d_seg; hands "wait .6;hold $AX $Y 1.2;wait 1;drag $AX $Y $QX $Y 70 1.2;wait 1.6;snap d_two"; film; step seg1 "[DV.mode,document.getElementById('dvSeg').__lg.state]" 1
hands "tap $AX $Y;wait 1.4"; step seg2 "[DV.mode,document.getElementById('dvSeg').__lg.state]" 1
# 2. a switch: held (that is a tap as well), then tapped
step aa "(document.getElementById('dvStyle').click(),1)" 2; S=$(pt "document.getElementById('dvLine')"); shot d_sheet; say "switch $S"
film d_sw; hands "wait .5;hold $S 1.3;wait 1.2;snap d_sw_on"; step sw1 "[document.getElementById('dvLine').checked,DV.b.diary.style.line,document.getElementById('dvLine').__lg.state]" 1; hands "tap $S;wait 1.2"; film; step sw2 "[document.getElementById('dvLine').checked,DV.b.diary.style.line||0]" 1
step shut "(document.getElementById('dvStyle').click(),1)" 1.5; step out "(document.getElementById('dvClose').click(),1)" 3
# 3. the settings: the colour of the screen, carried from light to dark; a switch tapped
step set "(document.querySelector('.set-btn').click(),1)" 2.5; shot s_rest
L1=$(pt "document.querySelectorAll('.set-seg')[0].children[1]"); L2=$(pt "document.querySelectorAll('.set-seg')[0].children[2]"); say "theme $L1 / $L2"
film s_seg; hands "wait .5;hold $L1 1.1;wait .8;drag $L1 $L2 70 1.1;wait 1.8;snap s_dark"; film; step th1 "[localStorage.getItem('rw-theme'),document.documentElement.dataset.theme,document.querySelector('.set-seg').__lg.state]" 1
hands "tap $L1;wait 1.5;snap s_light"; step th2 "[localStorage.getItem('rw-theme'),document.documentElement.dataset.theme]" 1
F=$(pt "document.getElementById('setFx')"); step fx0 "[document.getElementById('setFx').checked]" 1; hands "tap $F;wait 1.2;snap s_fx"; step fx1 "[document.getElementById('setFx').checked,document.getElementById('setFx').__lg.state]" 1; hands "tap $F;wait 1"; step fx2 "[document.getElementById('setFx').checked]" 1
step setx "(document.querySelector('#settings .set-x').click(),1)" 2
# 4. the bookcase: a part chosen by a tap, a slider of colour carried
step sty "(document.getElementById('navStyle').click(),1)" 4; step scr "(document.getElementById('ink-m').scrollIntoView({block:'center'}),1)" 1.2; shot k_rest
P=$(pt "document.querySelectorAll('#tintParts button')[1]"); hands "tap $P;wait 1.2"; step part "[[...document.querySelectorAll('#tintParts button')].findIndex(b=>b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'),document.getElementById('tintParts').__lg.state]" 1
step scr2 "(document.getElementById('ink-m').scrollIntoView({block:'center'}),1)" 1.2
T=$(step ink0 "(()=>{const i=document.getElementById('ink-m'),r=i.getBoundingClientRect();return [i.value,Math.round(r.left+18+(+i.value)/100*(r.width-36))+' '+Math.round(r.top+r.height/2),Math.round(r.width)]})()" 1; grep "STEP //STEP ink0 " $OUT/console.txt | tail -1 | sed 's/.*,"\([0-9]* [0-9]*\)",.*/\1/'); TX=${T% *}; TY=${T#* }; say "ink thumb $T"
film k_ink; hands "wait .5;drag $TX $TY $((TX+90)) $TY 60 .9;wait 1.4;snap k_ink"; film; step ink1 "[document.getElementById('ink-m').value,(document.getElementById('inkv-m')||{}).textContent,document.getElementById('ink-m').__lg.state]" 1
step fin "[RWGLASS.live.size,document.querySelectorAll('svg filter[id^=lg]').length]" 1
grep -E "STEPERR|//STEP" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-600 > $OUT/look.txt; cat $OUT/look.txt; say done
