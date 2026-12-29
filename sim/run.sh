#!/bin/bash
# LAB: v172 — the handling of a book as before 29 December (filmed: let go at rest, moving right, moving left, onto a row); the other four things of v171 as they were
( sleep 1200; echo "WATCHDOG"; pkill -f recordVideo; pkill -f "simctl launch"; sleep 1; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/lean.js "$PUB/lean.js"; cp lab/sim/art.js "$PUB/art.js"
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','brown');L.setItem('rw-shelf149','1');L.setItem('sai-grid','2');return 1})()"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
png(){ xcrun simctl io $U screenshot --type=png "$OUT/$1.png" >/dev/null 2>&1; }
look(){ grep -E "STEPERR|//STEP|LEAN" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-900 > $OUT/look.txt; }
start; step pre "$PRE" 8; quit; start
step ver "[SAI_VER,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),document.documentElement.dataset.theme,typeof Intl.DisplayNames,typeof RWTHROW,typeof RWPUT,typeof RWLAND]" 1
xcrun simctl io $U recordVideo --codec h264 --force $OUT/v_lean.mp4 >/dev/null 2>&1 & VP=$!; sleep 2
step lean "(Promise.all(['/art.js','/lean.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{for(const t of T)(0,eval)(t);await __lean();console.log('LEAN over')}).catch(e=>console.log('LEAN over ERR '+e)),1)" 1; hear "LEAN over" 150; kill -INT $VP; sleep 3
look; png shelf
# 기록: 전체, 책, 일기장
step notes "(document.getElementById('navNotes').click(),1)" 2.5; png notes; step chips "[...document.querySelectorAll('.nt-chips button')].map(b=>b.textContent.trim())" 1
# a book of reading notes, two pages: the empty side says 쓰기; one piece written and opened: 독후감 삭제
step rev "(document.getElementById('navShelf').click(),(()=>{const b=liveBooks().find(b=>!b.diary);b.diary=null;openJournal(b)})(),1)" 4.5; step two "(document.querySelector('#dvSeg [data-m=two]').click(),1)" 2.5; png review
step rinfo "(()=>{const e=document.querySelector('#dvBook .dy-slot .dy-next .dy-put'),r=e&&e.getBoundingClientRect();return {put:!!e,text:e&&e.textContent,at:r&&[r.left,r.top,r.width,r.height].map(Math.round),label:document.getElementById('dvPage').textContent}})()" 1
step wr "(document.querySelector('#dvBook .dy-next .dy-put').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:0})),1)" 2; step txt "(()=>{const x=document.getElementById('deText');x.value='첫 장부터 바다 냄새가 났다.';x.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('deSave').click();return 1})()" 4
step ed "(openEditor(DV.b.diary.entries[0]),1)" 2; step blur "(document.activeElement&&document.activeElement.blur(),document.getElementById('deDelete').textContent)" 1.5; png review_edit
step edx "(document.getElementById('diaryEdit').hidden=true,document.getElementById('dvClose').click(),1)" 2.5
look
# the languages: a field above the list; names in other languages find them (the phone's own Intl.DisplayNames)
step set "(document.querySelector('.set-btn').click(),1)" 2.5; step lang "(document.getElementById('setLang').click(),1)" 2.5; png lang
step find "['일본','japan','日本','japon','яп','독일','alem','한구','중국','عرب','हिन्','qqq'].map(q=>q+' → '+(RWLANGFIND(q)||[]).join(','))" 1.5
step q "(()=>{const q=document.getElementById('lgQ');q.value='일본';q.dispatchEvent(new Event('input',{bubbles:true}));return [...document.querySelectorAll('.obp-langs button[data-c]')].filter(b=>!b.hidden).map(b=>b.dataset.c)})()" 1.5; png lang_q
look; cat $OUT/look.txt; say done
pkill -f recordVideo; pkill -f "simctl launch"; exit 0
