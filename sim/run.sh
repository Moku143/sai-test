#!/bin/bash
# LAB: a phone in Japanese starts the app for the first time; later the language is changed to English in the app
( sleep 1560; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
xcrun simctl spawn $U defaults write "Apple Global Domain" AppleLanguages -array ja-JP en-US; xcrun simctl spawn $U defaults write "Apple Global Domain" AppleLocale -string ja_JP
xcrun simctl shutdown $U; xcrun simctl boot $U; xcrun simctl bootstatus $U -b >/dev/null 2>&1; say "in Japanese"
plutil -p "$APP/ja.lproj/InfoPlist.strings" | tee -a $OUT/info.txt; plutil -p "$APP/Info.plist" | grep -A5 Localizations | tee -a $OUT/info.txt
start; shot j0_lang
step pick "document.querySelector('.obp-langs button[aria-checked=\"true\"]').textContent.trim()+' '+navigator.language" 1
step go0 "document.querySelector('.obp-go').click();1" 1.6; shot j1
for i in 2 3 4 5 6 7; do step "go$i" "(()=>{const o=document.getElementById('ob');if(!o||o.hidden)return 'done';for(const x of o.querySelectorAll('input[type=checkbox]'))if(!x.checked)x.click();const w=o.querySelector('.fw-opt,.obp-wood,[role=radio]');if(w)w.click();const g=o.querySelector('.obp-go');g&&g.click();return o.innerText.slice(0,80)})()//$i" 1.8; shot j$i; done
step end "[!document.getElementById('ob')||document.getElementById('ob').hidden,RWLANG,document.getElementById('navShelf').textContent.trim()]" 1
step book "$(cat lab/sim/book.js)" 2; step mk "__book()" 2.5; say "book made"
screens(){ # prefix
 step "${1}sh" "\$('navShelf').click();1//$1" 1.4; shot ${1}_shelf
 step "${1}op" "openBook(BK,bookButtons[BK.id]);1//$1" 3; shot ${1}_book; step "${1}rd" "openDiary(BK);1//$1" 3.6; shot ${1}_read; step "${1}cl" "closeDiary();1//$1" 1.4; step "${1}x" "\$('close').click();1//$1" 1.8
 for t in navCal navNotes navStyle; do step "$1$t" "\$('$t').click();1//$1" 2; shot ${1}_$t; done; step "${1}sc" "\$('styleClose').click();\$('navShelf').click();1//$1" 1.4
 step "${1}add" "\$('navAdd').click();1//$1" 1.8; shot ${1}_add; step "${1}ax" "\$('addMenu').hidden=true;1//$1" 1
 step "${1}set" "\$('setBtn').click();1//$1" 1.8; shot ${1}_set; }
screens ja
xcrun simctl openurl $U "file://$PWD/lab/sim/summer.saidiary" >/dev/null 2>&1
step lang "\$('setLang').click();1" 1.6; shot x_list
step en "[...document.querySelectorAll('.obp-langs button')].find(b=>/English/.test(b.textContent)).click();document.querySelector('.obp-go').click();1" 9; shot x_after
for i in $(seq 20); do step "back$i" "window.RWREADY===true&&RWLANG" 1.5; grep -q "back$i \"en\"" $OUT/console.txt && break; done; say "back in English"
step bk2 "window.BK=books.filter(b=>b.user).slice(-1)[0];BK.title" 1; screens en
xcrun simctl terminate $U app.readwood.ios; say done
