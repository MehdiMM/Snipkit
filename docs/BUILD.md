# Building Snipkit

The Windows installer embeds a complete, signed CEP panel. Keep signing keys outside the repository. End users only need [Snipkit-Setup.exe](https://github.com/MehdiMM/Snipkit/releases/download/v1.4.2/Snipkit-Setup.exe).

## Panel

Open `panel/index.html` in Chromium for the local demo. The browser has no Premiere timeline. Run `node tests/captions.cjs` from the repository root to test caption text, timing, speaker colors and source IDs.

The two large JavaScript assets in `panel/engine` contain the bundled runtime and model bytes encoded for offline loading. Keep them intact. See [component notices](../panel/licenses/NOTICE.txt).

## Packaging

Use Go 1.24 or newer and Adobe [ZXPSignCmd](https://github.com/Adobe-CEP/CEP-Resources/tree/master/ZXPSignCMD). Provide your own certificate and password. From a POSIX shell in the repository root, with the signing utility on PATH, run the following.

```sh
ZXPSignCmd -sign panel installer/panel.zxp "$P12_FILE" "$P12_PASSWORD"
ZXPSignCmd -verify installer/panel.zxp
cd installer
go test -v
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H=windowsgui" -o ../Snipkit-Setup.exe .
```

The installer tests use temporary directories. They exercise a clean install, upgrades, an interrupted update and preservation of unrelated extensions. CEP package signing and Windows executable signing are separate processes.

Before releasing a build, check it on a Windows machine with Premiere. Use a disposable project for caption placement, marker timing, duplicate detection, Story resizing and Restore. Check both Persian and English.
