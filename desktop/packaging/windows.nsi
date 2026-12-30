Unicode True
!include "MUI2.nsh"
!include "x64.nsh"
Name "Snipkit Desktop"
OutFile "Snipkit-Desktop-Windows-x64-Setup.exe"
Icon "icons/Snipkit.ico"
!define MUI_ICON "icons/Snipkit.ico"
!define MUI_UNICON "icons/Snipkit.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Snipkit.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Snipkit"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Snipkit Desktop"
SetCompressor zlib
BrandingText "Snipkit Desktop 1.0"
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "Snipkit Desktop"
VIAddVersionKey "FileDescription" "Snipkit Desktop installer"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "LegalCopyright" "MehdiMM"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Function .onInit
 ${IfNot} ${RunningX64}
   MessageBox MB_OK "Snipkit needs 64-bit Windows."
   Abort
 ${EndIf}
FunctionEnd
Section
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File /r "dist\Snipkit-win32-x64\*.*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\Snipkit Desktop.lnk" "$INSTDIR\Snipkit.exe"
 CreateShortcut "$DESKTOP\Snipkit Desktop.lnk" "$INSTDIR\Snipkit.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SnipkitDesktop" "DisplayName" "Snipkit Desktop"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SnipkitDesktop" "DisplayVersion" "1.0.0"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SnipkitDesktop" "DisplayIcon" "$INSTDIR\Snipkit.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SnipkitDesktop" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 Delete "$DESKTOP\Snipkit Desktop.lnk"
 Delete "$SMPROGRAMS\Snipkit Desktop.lnk"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SnipkitDesktop"
 !include "installed-files.nsh"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd
