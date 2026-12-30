const {app,BrowserWindow,dialog,ipcMain,Menu,shell,session}=require('electron');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),crypto=require('node:crypto');
const portable=fs.existsSync(path.join(process.resourcesPath,'portable.flag'));
let profile;
if(portable){
  profile=fs.mkdtempSync(path.join(os.tmpdir(),'Snipkit-'));
  app.setPath('userData',profile);
  app.setPath('sessionData',profile);
  app.setPath('crashDumps',profile);
  app.setAppLogsPath(profile);
  app.on('quit',()=>{try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3})}catch{}})
}
let windowRef,exportJob;
const allowed=new Set(['chatgpt.com','claude.ai','gemini.google.com','grok.com','chat.deepseek.com','chat.mistral.ai']);
function abort(){
 if(!exportJob)return;
 try{fs.closeSync(exportJob.fd)}catch{}
 try{fs.unlinkSync(exportJob.tmp)}catch{}
 exportJob=null;
}
app.on('before-quit',abort);
function create(){
 const w=new BrowserWindow({title:'Snipkit',width:1160,height:800,minWidth:880,minHeight:620,backgroundColor:'#17181b',show:false,
   webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webviewTag:false,backgroundThrottling:false,spellcheck:false}});
 windowRef=w;
 w.webContents.setWindowOpenHandler(({url})=>{
   const u=new URL(url);
   if(u.protocol==='https:'&&allowed.has(u.hostname))shell.openExternal(u.href);
   return {action:'deny'};
 });
 w.webContents.on('will-navigate',e=>e.preventDefault());
 w.once('ready-to-show',()=>w.show());
 w.on('closed',()=>{abort();windowRef=null});
 w.loadFile('index.html');
}
const invoke=(name,fn)=>ipcMain.handle(name,async(e,...args)=>{
 if(!windowRef||e.senderFrame!==windowRef.webContents.mainFrame)throw Error('Invalid sender');
 return fn(...args);
});
async function destination(ext){
 if(!['mp4','webm','xml','txt','srt'].includes(ext))throw Error('Invalid extension');
 const choice=await dialog.showSaveDialog(windowRef,{defaultPath:'Snipkit.'+ext,filters:[{name:ext.toUpperCase(),extensions:[ext]}]});
 if(choice.canceled)return null;
 if(path.extname(choice.filePath).toLowerCase()!=='.'+ext)throw Error('Invalid extension');
 return choice.filePath;
}
invoke('save-text',async(ext,text)=>{
 if(!['srt','xml','txt'].includes(ext))throw Error();
 const dest=await destination(ext);if(!dest)return false;
 await fs.promises.writeFile(dest,text,'utf8');return true;
});
invoke('begin-video',async ext=>{
 if(exportJob||!['mp4','webm'].includes(ext))throw Error();
 const dest=await destination(ext);if(!dest)return false;
 const tmp=dest+'.'+crypto.randomUUID()+'.part';
 exportJob={dest,tmp,fd:fs.openSync(tmp,'wx')};return true;
});
invoke('chunk',(offset,data)=>{
 if(!exportJob||!Number.isSafeInteger(offset)||offset<0||!(data instanceof Uint8Array))throw Error();
 for(let i=0;i<data.length;){
  const n=fs.writeSync(exportJob.fd,data,i,data.length-i,offset+i);
  if(!n)throw Error('Save failed');i+=n;
 }
});
invoke('finish',success=>{
 if(!success)return abort();
 if(!exportJob)throw Error();
 fs.closeSync(exportJob.fd);exportJob.fd=-1;
 fs.renameSync(exportJob.tmp,exportJob.dest);exportJob=null;
});
invoke('portable',()=>portable);
app.whenReady().then(()=>{
 session.defaultSession.setPermissionRequestHandler((web,permission,done)=>done(false));
 const mac=process.platform==='darwin';
 Menu.setApplicationMenu(mac?Menu.buildFromTemplate([{role:'appMenu'},{role:'editMenu'},{role:'viewMenu',submenu:[{role:'togglefullscreen'}]},{role:'windowMenu'}]):null);
 create();
 app.on('activate',()=>{if(!windowRef)create()});
});
app.on('window-all-closed',()=>app.quit());
