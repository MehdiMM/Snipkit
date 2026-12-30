# Snipkit Desktop

The Electron shell shares the panel's transcript engine, bilingual controls and XML format. The desktop workspace adds local playback and video export. It has no Premiere dependency.

## Rebuild on macOS

Use Node.js 22.12+ or 24+, npm, Python 3, dmgbuild and NSIS. From this directory run the following.

```sh
npm install --ignore-scripts
node stage.mjs
mkdir -p icons
cp packaging/Snipkit.icns packaging/Snipkit.ico icons/
node packaging/bundle.mjs darwin
node packaging/bundle.mjs win32
bash packaging/sign-mac.sh
cp packaging/dmg*.png .
dmgbuild -s packaging/dmg.py Snipkit Snipkit-Desktop-macOS.dmg
python3 packaging/windows.py
cp packaging/windows.nsi .
makensis windows.nsi
```

The build uses Electron 45.8.3. Set ELECTRON_ZIPS to a directory of verified official release archives to build with a local cache. The staging script copies shared assets and leaves out the Premiere boot sequence. Mediabunny 1.66.8 is bundled unmodified under the MPL 2.0. Its source URL and license are included with the app.

The Mac script creates a universal, ad-hoc signed app and a separate portable copy. Windows Setup installs under the current user's LocalAppData and adds an uninstall entry. Both portable variants have a resources/portable.flag file that selects a temporary session directory. Portable builds can still leave normal OS metadata or temporary files after a crash.

## Quick checks

Open a recording with two voices. Select its language and two speakers. Generate the transcript, click a cue to seek and check that SRT export contains just the dialogue. Try the sample files in ../examples together. Verify that every highlighted range seeks to the expected position. Compare Original and Story previews, export with captions enabled and inspect audio, orientation and subtitle timing. Verify that quitting a portable build resets its preferences.
