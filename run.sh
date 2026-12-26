# can the app's build turn the layered icon into what an iPhone needs (new glass, and a flat picture for older systems)?
O=$1; W=$(mktemp -d); I=$(ls -d icons/*.icon | head -1); [ -d icons/pamber-2.icon ] && I=icons/pamber-2.icon
cp -R "$I" "$W/AppIcon.icon"; mkdir "$W/out"; xcodebuild -version
xcrun actool "$W/AppIcon.icon" --compile "$W/out" --platform iphoneos --minimum-deployment-target 15.0 --app-icon AppIcon --output-partial-info-plist "$W/partial.plist" --target-device iphone --output-format human-readable-text --warnings --errors --notices
echo "--- made"; ls -la "$W/out"; echo "--- plist"; plutil -p "$W/partial.plist"
echo "--- in the catalog"; xcrun assetutil --info "$W/out/Assets.car" | grep -E '"(AssetType|Name|Appearance|PixelWidth|RenditionName)"' | sort | uniq -c | sort -rn | head -40
cp "$W"/out/*.png "$O"/ 2>/dev/null; true
