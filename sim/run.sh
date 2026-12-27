#!/bin/bash
# LAB: how the glass reads over the shelf, drawn four ways; and the main screens as iOS draws them
. lab/sim/lib.sh; setup; start; shot 00_ready
DARK='(()=>{const h=document.scrollingElement;scrollTo(0,h.scrollHeight);return [scrollY,h.scrollHeight]})()'
BRIGHT='(()=>{const w=[...document.querySelectorAll(".book-slot")].filter(e=>e.getClientRects().length);const e=w.find(x=>/MODERN CHAIRS/.test(x.textContent))||w[8];const r=e.getBoundingClientRect();scrollBy(0,r.top-innerHeight+210);return [scrollY,e.textContent]})()'
for th in light dark; do
 step "theme$th" "localStorage.setItem('rw-theme','$th');document.querySelector('#setBtn').click();const b_$th=document.querySelector('#setTheme button[data-v=\"$th\"]');b_$th&&b_$th.click();document.querySelector('.set-x').click();document.documentElement.dataset.theme" 2
 for m in 0 1 2 3 4; do
  step "m$th$m" "Capacitor.nativePromise('BookScan','lab',{mode:$m})" 0.8
  step "d$th$m" "$DARK;//$m" 2.4; step "s$th$m" "Capacitor.nativePromise('BookScan','lab',{mode:$m})" 1.2; shot g_${th}_${m}_dark
  step "b$th$m" "$BRIGHT;//$m" 2.4; step "t$th$m" "Capacitor.nativePromise('BookScan','lab',{mode:$m})" 1.2; shot g_${th}_${m}_bright
 done
 step "z$th" "Capacitor.nativePromise('BookScan','lab',{mode:0})" .6
 step "book$th" "(()=>{const b=books.find(x=>x.title==='THE SEA')||books[3];const e=bookButtons[b.id];e.scrollIntoView({block:'center'});setTimeout(()=>openBook(b,e),300);return b.title})()" 3.4; shot s_${th}_book
 step "read$th" "(()=>{openDiary(current);return 1})()" 4; shot s_${th}_read
 step "rclose$th" "closeDiary();\$('close').click();1" 1
 for t in navNotes navCal navStyle navAdd; do step "$t$th" "\$('$t').click();1" 2.2; shot s_${th}_$t; done
 step "adx$th" "\$('addMenu').hidden=true;\$('navShelf').click();\$('setBtn').click();1" 1.6; shot s_${th}_settings
 step "sx$th" "document.querySelector('.set-x').click();1" 1
done
say done
