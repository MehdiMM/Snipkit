const Host=(()=>{
  const cep=window.__adobe_cep__;
  if(!cep)return null;
  const req=window.cep_node&&window.cep_node.require?window.cep_node.require:window.require;
  const fs=req('fs'),path=req('path'),os=req('os');
  const env=req('process').env;
  const call=(name,...args)=>new Promise((resolve,reject)=>{
    const code='$._snipkit.run("'+name+'",'+JSON.stringify(args).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+')';
    cep.evalScript(code,answer=>{
      if(answer&&answer.startsWith('ok:'))resolve(answer.slice(3));
      else reject(Error(answer&&answer.startsWith('err:')?answer.slice(4):'bridgeError'));
    });
  });
  async function info(){
    const key=await call('info');
    const [name,id,duration,fps,app,project]=key.split('|');
    return {key,name:decodeURIComponent(name),id,duration:+duration,fps:+fps,app:decodeURIComponent(app),project:decodeURIComponent(project),size:await call("size",key)};
  }
  function wavPreset(appPath){
    if(localStorage.wave && fs.existsSync(localStorage.wave))return localStorage.wave;
    const roots=[];
    if(appPath && path.isAbsolute(appPath)){
      const base=/\.exe$/i.test(appPath)?path.dirname(appPath):appPath;
      roots.push(base,path.dirname(base));
    }
    for(const dir of new Set([env.ProgramW6432,env.ProgramFiles,'C:\\Program Files'].filter(Boolean))){
      const adobe=path.join(dir,'Adobe');
      try{
        for(const entry of fs.readdirSync(adobe).sort().reverse()){
          if(/^Adobe (Premiere|Media Encoder)/i.test(entry))roots.push(path.join(adobe,entry));
        }
      }catch(_){}
    }
    const matches=[];
    function walk(dir,depth){
      if(!depth)return;
      try{
        for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
          let f=path.join(dir,entry.name);
          if(entry.isDirectory())walk(f,depth-1);
          else if(/\.epr$/i.test(f)&&/57415645|waveform audio|\bWAV\b/i.test(f))matches.push(f);
        }
      }catch(_){}
    }
    for(const base of new Set(roots)){
      for(const folder of ['MediaIO/systempresets','MediaIO','Presets','Settings/EncoderPresets'])walk(path.join(base,folder),6);

      if(matches.length)break;
    }
    if(!matches.length)throw Error('presetError');
    const score=f=>(/48/.test(path.basename(f))?2:0)+(/stereo/i.test(f)?4:0)+(/16.bit/i.test(f)?1:0);
    return matches.sort((a,b)=>score(b)-score(a))[0];
  }
  async function audio(seq,progress,processAudio,manual){

    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'snipkit-'));
    const wav=path.join(dir,'sequence.wav');
    try{
      if(!manual)await call('audio',seq.key,wav,wavPreset(seq.app));
      progress('decoding');
      let samples;
      try{
        const buf=await fs.promises.readFile(manual||wav);
        samples=await decodeAudio(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
      }catch(_){throw Error('exportError')}
      if(Math.abs(samples.length/16-seq.duration)>250)throw Error('lengthError');
      return await processAudio(samples);
    }finally{try{fs.unlinkSync(wav)}catch(_){}try{fs.rmdirSync(dir)}catch(_){}}
  }
  function pick(types){
    const res=window.cep.fs.showOpenDialogEx(false,false,'Snipkit','',types);
    if(res.err)throw Error('readError');
    return res.data&&res.data[0];
  }
  async function captions(seq,text){
    const folder=path.join(seq.project?path.dirname(seq.project):path.join(os.homedir(),'Documents'),'Snipkit Captions');
    const file=path.join(folder,'Snipkit-'+Date.now()+'.srt');
    try{
      await fs.promises.mkdir(folder,{recursive:true});
      await fs.promises.writeFile(file,'\ufeff'+text,{encoding:'utf8',flag:'wx'});
      await call('captions',seq.key,file);
    }catch(e){if(e.message==='changed')throw e;throw Error('captionError')}
  }
  const sizeKey=seq=>'original-size-'+seq.id;
  function same(a,b){
    return a.split('|').slice(0,2).join('|')===b.split('|').slice(0,2).join('|');
  }
  function original(seq){
    const value=localStorage.getItem(sizeKey(seq));
    // A previous failed resize or Premiere undo can leave a stale saved size.
    return value&&!same(value,seq.size)?value:null;
  }
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function resize(seq,restore){
    const key=sizeKey(seq),current=await call('size',seq.key);
    if(!same(current,seq.size)){seq.size=current;throw Error('sizeChanged')}
    seq.size=current;
    const saved=original(seq);
    if(restore&&!saved)throw Error('sizeError');
    const target=restore?saved:'1080|1920';
    // v1.4 stored a pixel aspect string as field three. Never write it back.
    const fields=target.split('|').map(Number);
    const [w,h]=fields;
    const [oldW,oldH,oldPW,oldPH]=current.split('|').map(Number);
    if(!restore)localStorage.setItem(key,current);
    const preview=restore&&fields.length===4?fields.slice(2):[0,0];
    const attempts=[preview];
    if(oldPW>0&&oldPH>0){
      const scale=Math.min(1,oldPW/oldW,oldPH/oldH);
      const fit=[Math.max(2,2*Math.round(w*scale/2)),Math.max(2,2*Math.round(h*scale/2))];
      if(!preview[0]&&(oldPW!==fit[0]||oldPH!==fit[1]))attempts.push(fit);
      else if(preview[0])attempts.push([0,0]);
    }
    const responses=[];
    for(const [pw,ph] of attempts){
      const before=await call('size',seq.key);
      if(same(before,target)){seq.size=before;if(restore)localStorage.removeItem(key);return}
      if(!same(before,current)){seq.size=before;throw Error('sizeChanged')}
      responses.push(await call('resize',seq.key,before,w,h,pw,ph));
      for(const delay of [60,120,240,400,700]){
        await pause(delay);
        seq.size=await call('size',seq.key);
        if(same(seq.size,target)){
          if(restore)localStorage.removeItem(key);
          return;
        }
      }
      if(!same(seq.size,current))break;
    }
    const error=Error('sizeError');
    error.detail=seq.size.split('|').slice(0,2).join(' × ')+' → '+w+' × '+h+' · '+responses.join(' / ');
    throw error;
  }
  return {info,audio,pick,captions,resize,original,open:async url=>window.cep.util.openURLInDefaultBrowser(url),seek:(seq,t)=>call('seek',seq.key,t),
    markers:(seq,parts)=>call('markers',seq.key,parts.map(p=>[p.a,p.b,p.title]))};
})();
