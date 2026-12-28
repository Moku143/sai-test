#!/bin/bash
# LAB: buying, on the virtual iPhone, against Apple's test store (StoreKitTest); and that every colour of the icon is in the app
( sleep 2000; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh
X=$(ls -d /Applications/Xcode_26*.app | sort -V | tail -1); sudo xcode-select -s "$X"; xcodebuild -version | tee -a $OUT/info.txt
RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x.get('isAvailable') and x['platform']=='iOS'];r.sort(key=lambda x:[int(v) for v in x['version'].split('.')]);print(r[-1]['identifier'])")
U=$(xcrun simctl create rw com.apple.CoreSimulator.SimDeviceType.iPhone-16 "$RT") || exit 1; xcrun simctl boot $U & 
rm -rf proj/app/ios/App; mkdir -p proj/app/ios; cp -R lab/sim/ship/ios proj/app/ios/App; cp lab/sim/ship/index.html proj/index.html
(cd proj/app && npm ci --no-audit --no-fund && npm run www && npx cap sync ios) > $OUT/sync.log 2>&1 || { tail -20 $OUT/sync.log; exit 1; }
gem list xcodeproj | grep -q xcodeproj || sudo gem install xcodeproj --no-document >/dev/null 2>&1
ruby lab/sim/shop/target.rb proj/app/ios/App/App.xcodeproj "$PWD/lab/sim/shop" 2>&1 | tee -a $OUT/info.txt
say testing; xcodebuild test -project proj/app/ios/App/App.xcodeproj -scheme Shop -destination "id=$U" -derivedDataPath dd CODE_SIGN_IDENTITY=- CODE_SIGNING_ALLOWED=YES CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM="" -resultBundlePath $OUT/r.xcresult > $OUT/test.log 2>&1; st=$?
grep -E "error:|SHOP |ICONS|Test Case|passed|failed" $OUT/test.log | cut -c1-900 | sort -u | head -80 | tee -a $OUT/info.txt; say "exit $st"; xcrun simctl io $U screenshot $OUT/end.png; rm -rf $OUT/r.xcresult; exit 0
