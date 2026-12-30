import {packager} from '@electron/packager';
import path from 'node:path';
const win=process.argv[2]==='win32';
await packager({
  dir:path.resolve('staged'),out:path.resolve('dist'),icon:path.resolve('icons/Snipkit'),
  platform:win?'win32':'darwin',arch:win?'x64':'universal',name:'Snipkit',executableName:'Snipkit',
  appBundleId:'studio.snipkit.desktop',appCategoryType:'public.app-category.video',appVersion:'1.0.0',buildVersion:'1.0.0',
  overwrite:true,prune:false,asar:true,electronVersion:'45.8.3',electronZipDir:process.env.ELECTRON_ZIPS,
  win32metadata:{CompanyName:'MehdiMM',FileDescription:'Snipkit Desktop',ProductName:'Snipkit'}
});
