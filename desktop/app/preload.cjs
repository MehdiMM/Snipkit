const {contextBridge,ipcRenderer}=require('electron');
const command=key=>(...args)=>ipcRenderer.invoke(key,...args);
contextBridge.exposeInMainWorld('snipDesktop',{
 save:command('save-text'),portable:command('portable'),begin:command('begin-video'),chunk:command('chunk'),finish:command('finish')
});
