#!/bin/bash
# LAB: the glass as it will ship, and the trial as iOS draws it
( sleep 1560; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup; start
DARK='(()=>{const h=document.scrollingElement;scrollTo(0,h.scrollHeight);return [scrollY,h.scrollHeight]})()'
theme(){ step "th$1$2" "localStorage.setItem('rw-theme','$1');RWTHEME.apply();document.documentElement.dataset.theme//$2" 1.5; }
theme light a; step d1 "$DARK" 2.4; shot g_light; theme dark a; shot g_dark; theme light b
step book "$(cat lab/sim/book.js)" 2; step mk "__book()" 2.5; say "book made"
step gapfn "(()=>{let l=performance.now(),m=0;const L=[];setInterval(()=>{const n=performance.now();m=Math.max(m,n-l);l=n},30);window.__gap=()=>{const v=Math.round(m);m=0;return v};return 1})()" .6
for ap in 1; do
 step "ap$ap" "RWAP.on" 1; step "sc$ap" "bookButtons[BK.id].scrollIntoView({block:'center'});1//$ap" .8
 xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_$ap.mp4 >/dev/null 2>&1 & VP=$!; sleep 1.5
 step "op$ap" "openBook(BK,bookButtons[BK.id]);__gap()//$ap" 2.2; step "mk$ap" "JSON.stringify(window.__marks||[])//$ap" .8; step "x0$ap" "\$('close').click();__gap()//$ap" 1.6; step "op2$ap" "openBook(BK,bookButtons[BK.id]);__gap()//$ap" 1.6
 step "rd$ap" "openDiary(BK);__gap()//$ap" 3.2
 step "sw$ap" "(async()=>{const r=\$('dvBook').getBoundingClientRect(),R=r.left+r.width*.88,L=r.left+r.width*.12,Y=r.top+r.height*.6,o=[];o.push(await __finger(R,Y,L,Y,1100));await __nap(900);for(let i=0;i<3;i++){o.push(await __finger(R,Y,R-130,Y,110));await __nap(110)}await __nap(900);o.push(DV.vi);o.push('gap '+__gap());return o})()//$ap" 6
 shot s_${ap}_read; step "cl$ap" "closeDiary();__gap()//$ap" .8; shot s_${ap}_book; step "x$ap" "\$('close').click();__gap()//$ap" 1.6
 step "ad$ap" "\$('navAdd').click();__gap()//$ap" 1.6; shot s_${ap}_add; step "pl$ap" "(async()=>{const r=\$('addMenu').getBoundingClientRect();await __finger(195,r.top+26,200,r.top+230,320);return [\$('addMenu').hidden,__gap()]})()//$ap" 2; step "ax$ap" "\$('addMenu').hidden=true;__gap()//$ap" .8
 step "gm$ap" "\$('gridBtn').click();__gap()//$ap" 1.2; shot s_${ap}_menu; step "gx$ap" "\$('gridPop').hidden=true;__gap()//$ap" .8
 kill -INT $VP; sleep 2; say "film $ap"
 for t in navCal navNotes navStyle; do step "$t$ap" "\$('$t').click();1//$ap" 1.8; shot s_${ap}_$t; done; step "sh$ap" "\$('styleClose').click();\$('navShelf').click();\$('setBtn').click();1//$ap" 1.6; shot s_${ap}_set; step "sx$ap" "document.querySelector('.set-x').click();1//$ap" 1
 step ask "askConfirm('이 문장을 지울까요?','지우기');1" 1.2; shot s_ask; step askx "\$('askNo').click();1" .8
 step mkr "\$('addDiary').click();1" 2.4; shot s_maker; step mkx "\$('dmClose').click();\$('ask').hidden||\$('askYes').click();1" 1.2
 theme dark c; for t in navCal navNotes navShelf; do step "k$t" "\$('$t').click();1" 1.6; shot s_dark_$t; done
 say "screens $ap"
done
for v in 1; do ffmpeg -v error -y -i $OUT/v_$v.mp4 -vf scale=603:-2 -r 60 -crf 26 $OUT/w_$v.mp4 2>/dev/null && rm $OUT/v_$v.mp4; done
xcrun simctl terminate $U app.readwood.ios; say done
