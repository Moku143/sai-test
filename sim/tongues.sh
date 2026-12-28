#!/bin/bash
# LAB: every screen in every language on the virtual iPhone. SHARD of SHARDS says which languages this machine takes.
( sleep 2900; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh
X=$(ls -d /Applications/Xcode_26*.app | sort -V | tail -1); sudo xcode-select -s "$X"; xcodebuild -version | tee -a $OUT/info.txt
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x.get('isAvailable') and x['platform']=='iOS'];r.sort(key=lambda x:[int(v) for v in x['version'].split('.')]);print('all',[x['version'] for x in r],file=sys.stderr);old='$SHARD'=='0';print(r[0 if old else -1]['identifier'])" 2>>$OUT/info.txt)
echo "runtime $RT" | tee -a $OUT/info.txt
U=$(xcrun simctl create rw com.apple.CoreSimulator.SimDeviceType.iPhone-16 "$RT") || exit 1; xcrun simctl boot $U &
rm -rf proj/app/ios/App; mkdir -p proj/app/ios; cp -R lab/sim/ship/ios proj/app/ios/App; cp lab/sim/ship/index.html proj/index.html
(cd proj/app && npm ci --no-audit --no-fund && npm run www && npx cap sync ios) > $OUT/sync.log 2>&1 || { tail -20 $OUT/sync.log; exit 1; }
gem list xcodeproj | grep -q xcodeproj || sudo gem install xcodeproj --no-document >/dev/null 2>&1
[ -f lab/sim/whole ] || [ "$SHARD" = 0 ] && sed -i '' 's/^window.__few=1;$//' lab/sim/tour/tour.js; cp lab/sim/scen.js lab/sim/tour/scen.js; if [ "$SHARD" = 0 ]; then cat lab/sim/tongues.txt; else cat lab/sim/tongues.txt; fi | tr -s ' \n' '\n' | awk NF > lab/sim/tour/tongues.txt; say "languages: $(paste -sd' ' lab/sim/tour/tongues.txt)"
ruby lab/sim/tour/target.rb proj/app/ios/App/App.xcodeproj "$PWD/lab/sim/tour" 2>&1 | tee -a $OUT/info.txt
( while sleep 25; do xcrun simctl io $U screenshot --type=jpeg $OUT/live-$(date +%H%M%S).jpg >/dev/null 2>&1; done ) & L=$!
say building; xcodebuild test -project proj/app/ios/App/App.xcodeproj -scheme Tongues -destination "id=$U" -derivedDataPath dd CODE_SIGN_IDENTITY=- CODE_SIGNING_ALLOWED=YES CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM="" > $OUT/test.log 2>&1; st=$?; kill $L
grep -E "error:|Test Case|passed|failed" $OUT/test.log | cut -c1-600 | sort -u | head -60 | tee -a $OUT/info.txt; grep -h "TOUR " $OUT/test.log | sed 's/^.*TOUR /TOUR /' > $OUT/tour.txt; wc -l $OUT/tour.txt; say "exit $st"
D=$(xcrun simctl get_app_container $U app.readwood.ios data) && cp -R "$D/Documents/tour" $OUT/ 2>/dev/null; APP=$(find dd/Build/Products -maxdepth 2 -name App.app | head -1); ls "$APP" | grep lproj | wc -l | tee -a $OUT/info.txt; plutil -p "$APP/de.lproj/InfoPlist.strings" 2>/dev/null | head -4 | tee -a $OUT/info.txt; gzip -f $OUT/test.log; exit 0
