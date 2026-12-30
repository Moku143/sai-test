#!/bin/bash
# LAB: v173 — nothing can be marked as text; a tap that takes a little longer still opens the book (filmed), a leaning book opens upright; then the carrying of v172 again (filmed)
( sleep 1200; echo "WATCHDOG"; pkill -f recordVideo; pkill -f "simctl launch"; sleep 1; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/lean.js "$PUB/lean.js"; cp lab/sim/tap.js "$PUB/tap.js"; cp lab/sim/art.js "$PUB/art.js"
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','brown');L.setItem('rw-shelf149','1');L.setItem('sai-grid','2');return 1})()"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
png(){ xcrun simctl io $U screenshot --type=png "$OUT/$1.png" >/dev/null 2>&1; }
look(){ grep -E "STEPERR|//STEP|LEAN|TAP|SEL" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-900 > $OUT/look.txt; }
start; step pre "$PRE" 8; quit; start
step ver "[SAI_VER,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),document.documentElement.dataset.theme,typeof Intl.DisplayNames,typeof RWTHROW,typeof RWPUT,typeof RWLAND]" 1
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_tap.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
step tap "(Promise.all(['/art.js','/tap.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{for(const t of T)(0,eval)(t);await __tap();console.log('TAP over')}).catch(e=>console.log('TAP over ERR '+e)),1)" 1; hear "TAP over" 150; kill -INT $VP; sleep 4
look; png shelf0; quit; start; step pre2 "$PRE" 6; quit; start
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_lean.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
step lean "(Promise.all(['/art.js','/lean.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{for(const t of T)(0,eval)(t);await __lean();console.log('LEAN over')}).catch(e=>console.log('LEAN over ERR '+e)),1)" 1; hear "LEAN over" 150; kill -INT $VP; sleep 3
look; png shelf
# where one writes, one can still mark: the field of a piece of reading notes
step rev "(document.getElementById('navShelf').click(),(()=>{const b=liveBooks().find(b=>!b.diary);b.diary=null;openJournal(b)})(),1)" 4.5; step two "(document.querySelector('#dvSeg [data-m=two]').click(),1)" 2.5
step wr "(document.querySelector('#dvBook .dy-next .dy-put').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0})),1)" 2.5
step field "(()=>{const x=document.getElementById('deText'),c=getComputedStyle(x),h=document.querySelector('#diaryEdit h2,#diaryEdit .de-head,#deInfo'),hc=h&&getComputedStyle(h);return {field:x.tagName+' '+(x.getAttribute('contenteditable')||''),fieldSelect:c.webkitUserSelect||c.userSelect,fieldCallout:c.webkitTouchCallout,aroundSelect:hc&&(hc.webkitUserSelect||hc.userSelect)}})()" 1.5; png field
look; cat $OUT/look.txt; say done
pkill -f recordVideo; pkill -f "simctl launch"; exit 0
