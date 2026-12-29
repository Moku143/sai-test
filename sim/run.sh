#!/bin/bash
# LAB: v166 on the virtual iPhone: pictures and words, one page at a time, answers, the writing page with its keyboard, the glass that gives way
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
setup
C="$(cat lab/sim/page.js)"; ID=app.readwood.ios
VP=''; film(){ [ -z "$VP" ] || { kill -INT $VP; sleep 2; }; VP=''; [ -z "$1" ] || { xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 2; }; }
start; step used "(()=>{const s=localStorage;s.setItem('sai-lang','ko');s.setItem('sai-consent','{\"v\":4}');for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4','rw-shelf149'])s.setItem(k,'1');s.setItem('rw-theme','light');s.setItem('sai-myname','하늘');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1
echo "" > "$PUB/step.txt"; xcrun simctl terminate $U $ID; sleep 2; start; step ver "[SAI_VER,SAI_APP,CSS.supports('selector(:has(a))')]" 1; step js "$C" 1; step make "__make()" 9; shot title
step go2 "(RWDATED.goDay('2027-01-02'),1)" 4; step un2 "__under()" 1; shot day2
film reveal; step rev "(()=>{DV.typed.clear();const i=DV.pages.findIndex(p=>p.e&&p.e.day==='2027-01-03');return __frames(async()=>{dvShow(viewOfPage(i));return DV.pages[i].parts},3000)})()" 5; film; step un3 "__under()" 1; shot day3
film turn; step turn "__frames(async()=>{dvTurn(1);return 1},2600)" 5; step turn2 "__frames(async()=>{dvTurn(1);return 1},2600)" 5; step turn3 "__frames(async()=>{dvTurn(-1);return 1},2600)" 5; film; step un3b "__under()" 1; shot day3b; step tn "(dvTurn(1),1)" 4; shot day3c; step tn2 "(dvTurn(1),1)" 4; shot day4
film press; for s in "#dvStyle" "#dvClose" "#dvMore"; do step "press${s#\#}" "__press('$s',500)" 2; done; film
step cal "(document.querySelector('.dv-mo').click(),1)" 2; step cal2 "(document.querySelector('.wc-me').click(),1)" 1.5; shot month; step cal3 "(document.getElementById('dyCalDim').click(),1)" 1.5
step send "(openSendSheet(DV.b),1)" 2; shot send; step sendx "(document.getElementById('ssNo').click(),1)" 1.5
step two "(document.querySelector('#dvSeg [data-m=two]').click(),1)" 2; step two2 "(RWDATED.goDay('2027-01-03'),1)" 4; step unt "__under()" 1; shot two; step one "(document.querySelector('#dvSeg [data-m=one]').click(),1)" 2
step ed "(openEditor(DV.b.diary.entries[1]),1)" 2.5; step edl "__ed()" 1; shot editor
film typing; step foc "(()=>{const t=document.getElementById('deText');t.focus();const r=document.createRange();r.selectNodeContents(t);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r);return document.activeElement===t})()" 3; shot keys; step ins "(document.execCommand('insertText',false,' 끝.'),document.execCommand('insertLineBreak'),document.execCommand('insertText',false,'새 줄에 더 쓴다. 한 줄 더 써 본다. 그리고 또 한 줄.'),[document.getElementById('deText').value.slice(-40),document.getElementById('deText').innerHTML.slice(-60)])" 2; step edl2 "__ed()" 1; shot typed; step bl "(document.activeElement.blur(),1)" 2; film
film carry; step carry "__frames(async()=>{const s=RWSTK.list()[0];RWSTK.select(s);for(let i=0;i<60;i++){s.x=80+i*2.2;s.y=230-i*1.1;RWSTK.paint();RWSTK.fit(RWSTK.ED.f);await new Promise(r=>requestAnimationFrame(r))}RWSTK.deFit();return __ed().bad.length},400)" 5; film; shot carried
step x "(document.getElementById('diaryEdit').hidden=true,1)" 1; step ans "(RWWE.answer(DV.b.diary.entries[1]),1)" 3; step edl3 "__ed()" 1; shot answer
grep -E "STEPERR|//STEP" $OUT/console.txt | cut -c1-900 > $OUT/look.txt; cat $OUT/look.txt; say done
