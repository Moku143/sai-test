# LAB helpers: build once, then drive the page by files the page reads
OUT=$PWD/out; mkdir -p $OUT; say(){ echo "$(date +%T) $*" | tee -a $OUT/info.txt; }
setup(){
X=$(ls -d /Applications/Xcode_26*.app | sort -V | tail -1); sudo xcode-select -s "$X"; xcodebuild -version | tee -a $OUT/info.txt
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x.get('isAvailable') and x['platform']=='iOS'];r.sort(key=lambda x:[int(v) for v in x['version'].split('.')]);print(r[-1]['identifier'])")
DT=$(xcrun simctl list devicetypes -j | python3 -c "import json,sys;d=[x['identifier'] for x in json.load(sys.stdin)['devicetypes']];w=['iPhone-17-Pro','iPhone-17','iPhone-16-Pro','iPhone-16','iPhone-15'];print(next('com.apple.CoreSimulator.SimDeviceType.'+n for n in w if 'com.apple.CoreSimulator.SimDeviceType.'+n in d))")
say "runtime $RT device $DT"
U=$(xcrun simctl create rw "$DT" "$RT") || exit 1; (xcrun simctl boot $U; xcrun simctl bootstatus $U -b >/dev/null 2>&1
if [ -n "$KOREAN" ]; then G="xcrun simctl spawn $U defaults write"; $G .GlobalPreferences AppleLanguages -array ko-KR en-US; $G .GlobalPreferences AppleLocale ko_KR; $G .GlobalPreferences AppleKeyboards -array "ko_KR@sw=Korean;hw=Automatic" "en_US@sw=QWERTY;hw=Automatic"; $G com.apple.keyboard.preferences DidShowContinuousPathIntroduction -bool true; $G com.apple.keyboard.preferences DidShowGestureKeyboardIntroduction -bool true
xcrun simctl shutdown $U; sleep 2; xcrun simctl boot $U; xcrun simctl bootstatus $U -b >/dev/null 2>&1; fi
echo booted > $OUT/booted.txt) &
cp -R lab/sim/overlay/. proj/
(cd proj/app && npm ci --no-audit --no-fund && npm run www && npx cap sync ios) > $OUT/sync.log 2>&1 || { tail -20 $OUT/sync.log; exit 1; }
say "building"
xcodebuild -project proj/app/ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination "id=$U" -derivedDataPath dd CODE_SIGNING_ALLOWED=NO build > $OUT/build.log 2>&1; st=$?
grep -E "error:|warning: .*(SceneDelegate|BookScan)" $OUT/build.log | sort -u | head -20 | tee -a $OUT/info.txt; [ $st -eq 0 ] || { tail -30 $OUT/build.log; exit 1; }
APP=$(find dd/Build/Products -maxdepth 2 -name App.app | head -1); say "built $APP"
for i in $(seq 90); do [ -f $OUT/booted.txt ] && break; sleep 2; done; say "simulator up"
xcrun simctl install $U "$APP" && say installed
PUB="$(xcrun simctl get_app_container $U app.readwood.ios app)/public"; echo "" > "$PUB/step.txt"
}
start(){ SIMCTL_CHILD_RWJS="$(cat lab/sim/first.js)" xcrun simctl launch --terminate-running-process --console-pty $U app.readwood.ios >> $OUT/console.txt 2>&1 &
for i in $(seq 60); do sleep 2; n=$((n+1)); step "ready$n" "window.RWREADY===true" 1; grep -q "ready$n true" $OUT/console.txt && break; done; sleep 3; say "page ready"; }
shot(){ xcrun simctl io $U screenshot --type=jpeg "$OUT/$1.jpg" >/dev/null 2>&1; }
# step name code [seconds]: runs code in the page
step(){ printf '//STEP %s\n%s\n' "$1" "$2" > "$PUB/step.tmp" && mv "$PUB/step.tmp" "$PUB/step.txt"; sleep ${3:-1.6}; }
