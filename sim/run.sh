#!/bin/bash
# LAB: builds the app for the iPhone simulator, opens it, and sends it a diary the way another phone would
OUT=$PWD/out; mkdir -p $OUT; say(){ echo "$(date +%T) $*" | tee -a $OUT/info.txt; }
X=$(ls -d /Applications/Xcode_26*.app | sort -V | tail -1); sudo xcode-select -s "$X"; xcodebuild -version | tee -a $OUT/info.txt
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x.get('isAvailable') and x['platform']=='iOS'];r.sort(key=lambda x:[int(v) for v in x['version'].split('.')]);print(r[-1]['identifier'])")
DT=$(xcrun simctl list devicetypes -j | python3 -c "import json,sys;d=[x['identifier'] for x in json.load(sys.stdin)['devicetypes']];w=['iPhone-17-Pro','iPhone-17','iPhone-16-Pro','iPhone-16','iPhone-15'];print(next('com.apple.CoreSimulator.SimDeviceType.'+n for n in w if 'com.apple.CoreSimulator.SimDeviceType.'+n in d))")
say "runtime $RT device $DT"
U=$(xcrun simctl create rw "$DT" "$RT") || exit 1; (xcrun simctl boot $U; xcrun simctl bootstatus $U -b >/dev/null 2>&1; echo booted > $OUT/booted.txt) &
cp -R lab/sim/overlay/. proj/
(cd proj/app && npm ci --no-audit --no-fund && npm run www && npx cap sync ios) > $OUT/sync.log 2>&1 || { tail -20 $OUT/sync.log; exit 1; }
say "building"
xcodebuild -project proj/app/ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination "id=$U" -derivedDataPath dd CODE_SIGNING_ALLOWED=NO build > $OUT/build.log 2>&1; st=$?
grep -E "error:|warning: .*(SceneDelegate|BookScan)" $OUT/build.log | sort -u | head -20 | tee -a $OUT/info.txt; [ $st -eq 0 ] || { tail -30 $OUT/build.log; exit 1; }
APP=$(find dd/Build/Products -maxdepth 2 -name App.app | head -1); say "built $APP"
for i in $(seq 90); do [ -f $OUT/booted.txt ] && break; sleep 2; done; say "simulator up"
xcrun simctl install $U "$APP" && say installed
shot(){ xcrun simctl io $U screenshot "$OUT/$1.png" >/dev/null 2>&1; }
box(){ D=$(xcrun simctl get_app_container $U app.readwood.ios data); ls -la "$D/Library/Application Support/DiaryMail" "$D/Documents" "$D/Documents/Inbox" 2>&1 | sed "s#$D##" ; }
SIMCTL_CHILD_RWJS="$(cat lab/sim/first.js)" xcrun simctl launch --console-pty $U app.readwood.ios > $OUT/console.txt 2>&1 &
sleep 25; shot 1_first
xcrun simctl terminate $U app.readwood.ios; sleep 2
say "closed app, file arrives"; xcrun simctl openurl $U "file://$PWD/lab/sim/rain.saidiary" 2>&1 | tee -a $OUT/info.txt
for i in 2 4 6 9 14; do sleep $([ $i -gt 6 ] && echo 4 || echo 2); shot 2_cold_$i; done; box | tee $OUT/box_cold.txt
say "open app, file arrives"; xcrun simctl openurl $U "file://$PWD/lab/sim/summer.saidiary" 2>&1 | tee -a $OUT/info.txt
for i in 1 2 3 5 8; do sleep $([ $i -gt 3 ] && echo 2.5 || echo 1); shot 3_warm_$i; done; box | tee $OUT/box_warm.txt
xcrun simctl listapps $U | plutil -extract "app\.readwood\.ios" json -o - - 2>/dev/null | head -c 1500 >> $OUT/info.txt
xcrun simctl spawn $U log show --last 4m --style compact --predicate 'process == "App" OR eventMessage CONTAINS "saidiary"' 2>/dev/null | tail -400 > $OUT/log.txt
# fallback: a file already waiting in the app's own folder
xcrun simctl terminate $U app.readwood.ios; D=$(xcrun simctl get_app_container $U app.readwood.ios data); mkdir -p "$D/Library/Application Support/DiaryMail"; cp lab/sim/summer.saidiary "$D/Library/Application Support/DiaryMail/t1.saidiary"; cp lab/sim/rain.saidiary "$D/Library/Application Support/DiaryMail/t2.saidiary"
xcrun simctl launch $U app.readwood.ios; sleep 12; shot 4_waiting; box | tee $OUT/box_waiting.txt; say done
