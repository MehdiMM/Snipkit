#!/bin/bash
set -eu
dir=dist/Snipkit-darwin-universal
app="$dir/Snipkit.app"
cp "$dir/LICENSE" "$app/Contents/Resources/Electron-LICENSE.txt"
cp "$dir/LICENSES.chromium.html" "$app/Contents/Resources/"
codesign --force --deep --sign - "$app"
codesign --verify --deep --strict --verbose=2 "$app"
mkdir -p portable
ditto "$app" portable/Snipkit.app
echo 'temporary session' >portable/Snipkit.app/Contents/Resources/portable.flag
codesign --force --sign - portable/Snipkit.app
codesign --verify --deep --strict portable/Snipkit.app
ditto -c -k --sequesterRsrc --keepParent portable/Snipkit.app Snipkit-Desktop-macOS-Portable.zip
