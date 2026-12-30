from pathlib import Path
import zipfile
base=Path('dist/Snipkit-win32-x64')
files=[p for p in base.rglob('*') if p.is_file()]
def win(p):return str(p.relative_to(base)).replace('/',chr(92))
with open('installed-files.nsh','w') as f:
 for p in files:print('Delete "$INSTDIR\\'+win(p)+'"',file=f)
 for p in sorted(base.rglob('*'),reverse=True):
  if p.is_dir():print('RMDir "$INSTDIR\\'+win(p)+'"',file=f)
with zipfile.ZipFile('Snipkit-Desktop-Windows-x64-Portable.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in files:z.write(p,'Snipkit/'+p.relative_to(base).as_posix())
 z.writestr('Snipkit/resources/portable.flag','temporary session')
