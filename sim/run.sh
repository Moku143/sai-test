#!/bin/bash
# LAB: the first start in Korean on an empty shelf; ＋ under the case; the first books
( sleep 1560; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
xcrun simctl spawn $U defaults write "Apple Global Domain" AppleLanguages -array ko-KR en-US; xcrun simctl spawn $U defaults write "Apple Global Domain" AppleLocale -string ko_KR
xcrun simctl shutdown $U; xcrun simctl boot $U; xcrun simctl bootstatus $U -b >/dev/null 2>&1; say "in Korean"
start; step inst "(()=>{const r=window.RWERR;window.RWERR=(w,e)=>{console.log('RWERR '+w+' '+(e&&e.name)+' '+(e&&e.message)+' @ '+String(e&&e.stack).split('\\n').slice(0,9).join(' < '));return r&&r(w,e)};const P=CanvasRenderingContext2D.prototype;for(const k of ['createPattern','drawImage']){const f=P[k];P[k]=function(x){try{return f.apply(this,arguments)}catch(e){console.log('CV '+k+' '+(x&&x.constructor&&x.constructor.name)+' '+(x&&x.naturalWidth)+'x'+(x&&x.naturalHeight)+' '+(x&&x.width)+' '+(x&&x.complete)+' '+String(x&&x.src).slice(0,60)+' len '+String(x&&x.src).length);throw e}}}return 1})()" .8
step go0 "document.querySelector('.obp-go').click();1" 2; shot k1
for i in 2 3 4 5 6 7; do step "go$i" "(()=>{const o=document.getElementById('ob');if(!o||o.hidden)return 'done';for(const x of o.querySelectorAll('input[type=checkbox]'))if(!x.checked)x.click();const w=o.querySelector('.fw-opt,.obp-wood,[role=radio]');if(w)w.click();const g=o.querySelector('.obp-go');g&&g.click();return o.innerText.slice(0,60)})()//$i" 2; [ $i -le 3 ] && shot k$i; done
sleep 2; shot e0; step st0 "[RWSHELF.rows,document.querySelectorAll('.shelf-bay').length,liveBooks().length,SAI_GRID]" 1
step gapfn "(()=>{let l=performance.now(),m=0;setInterval(()=>{const n=performance.now();m=Math.max(m,n-l);l=n},30);window.__gap=()=>{const v=Math.round(m);m=0;return v};return 1})()" .6
film(){ xcrun simctl io $U recordVideo --codec h264 --force $OUT/$1.mp4 >/dev/null 2>&1 & VP=$!; sleep 1.5; }; cutf(){ kill -INT $VP; sleep 2; }
step wood "rowTiles.has(rowsEl.children.length)" .5
film v_1; step m1 "\$('shelfMore').click();__gap()" 1.6; step g1 "__gap()" .5; shot e1; step m2 "\$('shelfMore').click();__gap()" 1.6; step g2 "__gap()" .5; step m3 "\$('shelfMore').click();__gap()" 1.6; step g3 "__gap()" .5; shot e2; cutf
film v_2; step l1 "\$('shelfLess').click();__gap()" 1.6; step g4 "__gap()" .5; step l2 "\$('shelfLess').click();setTimeout(()=>\$('shelfLess').click(),180);__gap()" 1.8; step st1 "[RWSHELF.rows,rowsEl.children.length,__gap()]" .8; cutf
step typed "\$('navAdd').click();1" 1.4; shot a0; step ty1 "\$('addTyped').click();1" 1.6; step ty2 "\$('bcT').value='메밀꽃 필 무렵';\$('bcA').value='이효석';\$('bcP').value='220';\$('bcNext').click();1" 2.2; shot a1; step ty3 "\$('bcAdd').click();1" 3.4; shot a2; step st2 "[liveBooks().length,RWSHELF.rows]" .8
step book "$(cat lab/sim/book.js)" 2; step mk "__book()" 2.5; step top "scrollTo(0,0);1" 1; shot b1
theme(){ step "th$1" "localStorage.setItem('rw-theme','$1');RWTHEME.apply();document.documentElement.dataset.theme//$2" 1.8; }
theme dark a; shot b_dark; theme brown b; shot b_brown; theme light c; step g4 "setGrid(4);1" 1.6; shot b_4; step g2 "setGrid(2);1" 1.4
step sty "\$('navStyle').click();1" .7; shot s0; sleep 1.5; shot s1; step sx "\$('styleClose').click();\$('navShelf').click();1" 1; step nn "\$('navNotes').click();1" 1.5; shot n1; step ns "\$('navShelf').click();\$('setBtn').click();1" 1.8; shot set1
xcrun simctl terminate $U app.readwood.ios; say done
