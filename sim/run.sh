#!/bin/bash
# LAB: a diary goes from one iPhone to another. A sends (a link and the diary itself), B is handed the link.
( sleep 1500; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
A=$U; PA="$PUB"; n=0
B=$(xcrun simctl create rwb "$DT" "$RT"); PF=~/Library/Developer/CoreSimulator/Devices/$B/data/Library/Preferences; mkdir -p "$PF"
/usr/libexec/PlistBuddy -c "Add :com.apple.CoreSimulator.CoreSimulatorBridge--\>chaekilgi string app.readwood.ios" "$PF/com.apple.launchservices.schemeapproval.plist" >/dev/null
xcrun simctl boot $B; xcrun simctl bootstatus $B -b >/dev/null 2>&1; xcrun simctl install $B "$APP"; PB="$(xcrun simctl get_app_container $B app.readwood.ios app)/public"; echo "" > "$PB/step.txt"
xcrun simctl spawn $B defaults write com.apple.launchservices.schemeapproval "com.apple.CoreSimulator.CoreSimulatorBridge-->chaekilgi" -string app.readwood.ios
say "two phones"
go(){ SIMCTL_CHILD_RWJS="$(cat lab/sim/first.js)" xcrun simctl launch --terminate-running-process --console-pty $1 app.readwood.ios >> $OUT/$2.txt 2>&1 & }
at(){ printf '//STEP %s\n%s\n' "$2" "$3" > "$1/step.tmp" && mv "$1/step.tmp" "$1/step.txt"; sleep ${4:-1.6}; }
ready(){ for i in $(seq 60); do sleep 2; n=$((n+1)); at "$1" "ready$n" "window.RWREADY===true&&!window.__old" 1; grep -q "ready$n true" $OUT/$2.txt && break; done; sleep 2; say "$2 ready"; }
pic(){ xcrun simctl io $1 screenshot --type=jpeg "$OUT/$2.jpg" >/dev/null 2>&1; }
PRE="(()=>{const L=localStorage;L.setItem('sai-lang','ko');L.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4'])L.setItem(k,'1');L.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));L.setItem('rw-theme','light');window.__old=1;return 1})()"
go $A A; go $B B; ready "$PA" A; ready "$PB" B; at "$PA" pre "$PRE" 1.5; at "$PB" pre "$PRE" 1.5; sleep 8; xcrun simctl terminate $A app.readwood.ios; xcrun simctl terminate $B app.readwood.ios; sleep 2; go $A A; go $B B; ready "$PA" A; ready "$PB" B
cp lab/sim/rain.saidiary "$PA/rain.json"; cp lab/sim/summer.saidiary "$PA/summer.json"
hear(){ at "$1" "hear$2" "(()=>{const f=window.RWDROP;window.RWDROP=m=>{console.log('EV$2 '+new Date().toISOString().slice(14,23)+' '+JSON.stringify(m));return f&&f(m)};return Capacitor.nativePromise('BookScan','drop',{op:'state'})})()" 1.2; }
hear "$PA" A; hear "$PB" B; at "$PA" kept "[localStorage.getItem('sai-consent')!==null,document.getElementById('ob')?.hidden]" .8; at "$PB" kept "[localStorage.getItem('sai-consent')!==null,document.getElementById('ob')?.hidden]" .8
link(){ for i in $(seq 40); do [ $(grep -c 'DROP chaekilgi' $OUT/A.txt) -gt $L0 ] && break; sleep .5; done; LINK=$(grep -o 'DROP chaekilgi://[^ ]*' $OUT/A.txt | tail -1 | cut -c6- | tr -d '\r'); say "link $LINK"; }
have(){ at "$PB" "have$1" "[liveBooks().map(b=>b.title),!document.getElementById('dropCard').hidden]//$1" 1; }
at "$PA" make "$(cat lab/sim/make.js)" 1; at "$PA" name "localStorage.setItem('sai-myname','민지');1" .5; at "$PA" m1 "__make('비 오는 날',['오늘은 종일 비가 왔다.','창가에 앉아 책을 읽었다.'])" 2.5; at "$PA" m2 "__make('여름 방학',['바다에 갔다.'],'#35607a')" 2.5
# 1: through the page's own sheet; the app is open on B; both on film
film(){ xcrun simctl io $1 recordVideo --codec h264 --force $OUT/$2.mp4 >/dev/null 2>&1 & echo $!; }
at "$PA" sh1 "__sheet('비 오는 날')" 1.6; pic $A a0; FA=$(film $A fa); FB=$(film $B fb); sleep 2.5; L0=$(grep -c 'DROP chaekilgi' $OUT/A.txt); at "$PA" go1 "document.getElementById('ssGo').click();1" 1; link; sleep 2.5; xcrun simctl openurl $B "$LINK"; sleep 7; kill -INT $FA $FB; sleep 4; pic $A a3; pic $B b3; have 1
# 2: the app is not running on B
xcrun simctl terminate $B app.readwood.ios; sleep 1; at "$PA" sh2 "__sheet('여름 방학')" 1.4; L0=$(grep -c 'DROP chaekilgi' $OUT/A.txt); at "$PA" go2 "document.getElementById('ssGo').click();1" 1; link; sleep 1; pic $A a1; xcrun simctl openurl $B "$LINK"; sleep 1; pic $B c1; pic $B c2; sleep 2; pic $B c3; sleep 5; pic $B c4; pic $A a4
xcrun simctl terminate $B app.readwood.ios; go $B B; ready "$PB" B; hear "$PB" B; have 2
# 3: a long one (14 MB), handed to the native side directly
at "$PA" write3 "fetch('/rain.json').then(r=>r.text()).then(t=>{const o=JSON.parse(t);o.pad='A'.repeat(14000000);t=JSON.stringify(o);const go=i=>Capacitor.nativePromise('BookScan','drop',{op:'write',first:!i,text:t.slice(i,i+1048576)}).then(()=>i+1048576<t.length?go(i+1048576):t.length);return go(0)})" 6
L0=$(grep -c 'DROP chaekilgi' $OUT/A.txt); at "$PA" send3 "Capacitor.nativePromise('BookScan','drop',{op:'send',title:'긴 일기장',from:'민지'})" 1; link; xcrun simctl openurl $B "$LINK"; sleep 9; have 3
# 4: nobody there
at "$PA" stop "Capacitor.nativePromise('BookScan','drop',{op:'stop'})" 1; xcrun simctl openurl $B "chaekilgi://diary/abcdefgh12345678?k=$(head -c 32 /dev/urandom | base64 | tr '+/' '-_' | tr -d '=')"; sleep 44; have 4; pic $B d1
xcrun simctl terminate $A app.readwood.ios; xcrun simctl terminate $B app.readwood.ios; say done
