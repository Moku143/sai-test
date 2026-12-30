#!/bin/bash
# LAB: v175 — "쿠폰 입력": the row in the settings, and Apple's sheet for offer codes opened from the page (the two Swift files of v175 are laid over the project); then v174's hand, v173's taps and v172's carrying as logs
( sleep 1200; echo "WATCHDOG"; pkill -f recordVideo; pkill -f "simctl launch"; sleep 1; kill -9 $$ ) &
. lab/sim/lib.sh; setup
cp lab/sim/lean.js "$PUB/lean.js"; cp lab/sim/tap.js "$PUB/tap.js"; cp lab/sim/hand.js "$PUB/hand.js"; cp lab/sim/art.js "$PUB/art.js"
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','brown');L.setItem('rw-shelf149','1');L.setItem('sai-grid','2');return 1})()"
hear(){ for i in $(seq ${2:-100}); do sleep 1; grep -q "$1" $OUT/console.txt && break; done; }
quit(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; }
png(){ xcrun simctl io $U screenshot --type=png "$OUT/$1.png" >/dev/null 2>&1; }
look(){ grep -E "STEPERR|//STEP|LEAN|TAP|SEL|HAND|COUPON" $OUT/console.txt | grep -v CHHaptic | grep -v "//STEP ready" | cut -c1-900 > $OUT/look.txt; }
start; step pre "$PRE" 8; quit; start
step ver "[SAI_VER,Capacitor.isNativePlatform(),document.documentElement.classList.contains('native-nav'),document.documentElement.dataset.theme,typeof Intl.DisplayNames,typeof RWTHROW,typeof RWPUT,typeof RWLAND]" 1
step set "(document.querySelector('.set-btn').click(),1)" 2.5; step row "(()=>{const r=document.getElementById('setCoupon');r.scrollIntoView({block:'center'});return 'COUPON row: '+r.textContent.trim()+' after '+r.previousElementSibling.id})()" 1.5; png settings
step coupon "(Capacitor.nativePromise('BookScan','shop',{op:'redeem'}).then(r=>console.log('COUPON answered '+JSON.stringify(r))).catch(e=>console.log('COUPON error '+e)),console.log('COUPON asked'),1)" 7; png coupon; sleep 6; png coupon2; look
quit; start; step pre0 "$PRE" 6; quit; start
step hand "(Promise.all(['/art.js','/hand.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{for(const t of T)(0,eval)(t);await __hand();console.log('HAND over')}).catch(e=>console.log('HAND over ERR '+e)),1)" 1; hear "HAND over" 200
look; png hand0; quit; start; step pre1 "$PRE" 6; quit; start
step tap "(Promise.all(['/art.js','/tap.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{for(const t of T)(0,eval)(t);await __tap();console.log('TAP over')}).catch(e=>console.log('TAP over ERR '+e)),1)" 1; hear "TAP over" 150
look; png shelf0; quit; start; step pre2 "$PRE" 6; quit; start
step lean "(Promise.all(['/art.js','/lean.js'].map(f=>fetch(f).then(r=>r.text()))).then(async T=>{RWHAND.off=true;for(const t of T)(0,eval)(t);await __lean();console.log('LEAN over')}).catch(e=>console.log('LEAN over ERR '+e)),1)" 1; hear "LEAN over" 150
look; png shelf
look; cat $OUT/look.txt; say done
pkill -f recordVideo; pkill -f "simctl launch"; exit 0
