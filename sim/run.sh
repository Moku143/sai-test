#!/bin/bash
# LAB: how the glass reads over the shelf, drawn several ways; the two versions as iOS draws them; pages turning on film
( sleep 1020; echo "WATCHDOG"; kill -9 $$ ) & 
. lab/sim/lib.sh; setup; start; shot 00_ready
DARK='(()=>{const h=document.scrollingElement;scrollTo(0,h.scrollHeight);return [scrollY,h.scrollHeight]})()'
BRIGHT='(()=>{const w=[...document.querySelectorAll(".book-slot")].filter(e=>e.getClientRects().length);const e=w.find(x=>/MODERN CHAIRS/.test(x.textContent))||w[8];const r=e.getBoundingClientRect();scrollBy(0,r.top-innerHeight+210);return [scrollY,e.textContent]})()'
lab(){ step "$1" "Capacitor.nativePromise('BookScan','lab',{mode:$2})//$1" ${3:-1.1}; }
theme(){ step "th$1$2" "localStorage.setItem('rw-theme','$1');RWTHEME.apply();document.documentElement.dataset.theme//$2" 1.5; }
for th in light dark; do theme $th a
 for m in 0 1 2 3 4; do lab "a$th$m" $m .5; step "d$th$m" "$DARK;//$m" 1.6; lab "b$th$m" $m 1.2; shot g_${th}_${m}_dark; step "e$th$m" "$BRIGHT;//$m" 1.6; lab "c$th$m" $m 1.2; shot g_${th}_${m}_bright; done; lab "z$th" 0 .4
 say "glass $th"
done
theme light b; cp lab/sim/book.js /tmp/b.js; step book "$(cat lab/sim/book.js)" 2; step mk "__book()" 2.5
for ap in 0 1; do
 step "ap$ap" "RWAP.set(!!$ap);RWAP.on" 1
 step "sc$ap" "bookButtons[BK.id].scrollIntoView({block:'center'});1//$ap" .8
 step "op$ap" "openBook(BK,bookButtons[BK.id]);1//$ap" 3; shot s_${ap}_book
 xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_$ap.mp4 >/dev/null 2>&1 & VP=$!; sleep 1.5
 step "rd$ap" "openDiary(BK);1//$ap" 3.4
 step "sw$ap" "(async()=>{const r=\$('dvBook').getBoundingClientRect(),R=r.left+r.width*.88,L=r.left+r.width*.12,Y=r.top+r.height*.6,o=[];o.push(await __finger(R,Y,L,Y,1100));await __nap(900);for(let i=0;i<3;i++){o.push(await __finger(R,Y,R-130,Y,110));await __nap(110)}await __nap(900);o.push(DV.vi);let n=0,t0=performance.now();await new Promise(d=>{const f=()=>{n++;performance.now()-t0<1000?requestAnimationFrame(f):d()};f()});o.push('fps '+n);return o})()//$ap" 6.5
 step "cl$ap" "closeDiary();1//$ap" 1; step "x$ap" "\$('close').click();1//$ap" 2
 step "ad$ap" "\$('navAdd').click();1//$ap" 1.8; shot s_${ap}_add; step "ax$ap" "\$('addMenu').hidden=true;1//$ap" 1.2
 kill -INT $VP; sleep 3
 step "rd2$ap" "openBook(BK,bookButtons[BK.id]);setTimeout(()=>openDiary(BK),900);1//$ap" 5; shot s_${ap}_read; step "c2$ap" "closeDiary();\$('close').click();1//$ap" 1.6
 for t in navCal navNotes navStyle; do step "$t$ap" "\$('$t').click();1//$ap" 2; shot s_${ap}_$t; done; step "sh$ap" "\$('navShelf').click();\$('setBtn').click();1//$ap" 1.6; shot s_${ap}_set; step "sx$ap" "document.querySelector('.set-x').click();1//$ap" 1
 say "screens $ap"
done
xcrun simctl terminate $U app.readwood.ios; say done
