'use strict';
const desktop=window.snipDesktop,film=$('#film'),sharedAction=action,sharedUpdate=updateCursor;
let file=null,story=false,cc=true,portable=false,dirty=false,waiting=null;
Object.assign(labels,{
  privacy:['Audio stays on this device','پردازش صدا روی همین دستگاه'],
  video:['Export video','خروجی ویدیو'],localFile:['Local media','رسانهٔ محلی'],
  free:['Drop a video or recording here','ویدیو یا فایل صوتی را اینجا رها کنید'],
  chooseFile:['Choose file','انتخاب فایل'],transport:['Preview','پیش‌نمایش'],
  viewText:['Read a transcript','مشاهدهٔ زیرنویس'],
  phase:['Choose the language you hear. Set a speaker count, or use Auto for a conversation.','زبان گفتار و تعداد گوینده‌ها را انتخاب کنید. برای تشخیص تعداد، از حالت خودکار استفاده کنید.'],
  previewOnly:['Click a title to jump to its marker. Save XML to reopen these ranges in Snipkit.','برای رفتن به نشانگر روی عنوان بزنید. بازه‌ها را می‌توانید به صورت XML ذخیره کنید.'],
  story:['Story 9:16','استوری ۹:۱۶'],original:['Original','اصلی'],
  burn:['Show captions in preview and video export','نمایش زیرنویس در پیش‌نمایش و خروجی ویدیو'],
  captionsOn:['Captions on','زیرنویس روشن'],captionsOff:['Captions off','زیرنویس خاموش'],
  encoding:['Exporting video…','در حال ذخیرهٔ ویدیو…'],saved:['Saved','ذخیره شد'],
  codec:['This file cannot be decoded. Try an H.264 MP4, WAV or MP3.','فایل خوانده نشد. MP4 با کدک H.264 یا فایل WAV یا MP3 را امتحان کنید.'],
  videoFail:['Video export failed. Check available space and codec support.','خروجی ویدیو ناموفق بود. فضای آزاد و پشتیبانی از کدک را بررسی کنید.'],
  uploadSrt:['Import subtitles to review, edit or pair with media.','زیرنویس را برای بازبینی، ویرایش یا پخش با ویدیو وارد کنید.'],
  syncError:['This recording ends before the last caption. Choose the matching file.','زمان این فایل از آخرین زیرنویس کوتاه‌تر است. فایل مربوط به همین زیرنویس را انتخاب کنید.'],
  exported:['Includes visible captions. Story uses a centered crop.','زیرنویس‌های فعال در خروجی نمایش داده می‌شوند. استوری از وسط تصویر برش می‌خورد.'],
  mediaMissing:['Open a recording to start','برای شروع فایل را باز کنید'],previewHelp:['Press Space to play or pause. Use the arrow keys to seek five seconds.','برای پخش یا توقف کلید فاصله را بزنید. با کلیدهای جهت‌دار پنج ثانیه جابه‌جا شوید.'],
  playhead:['Playhead','زمان پخش'], clearFile:['Close file','بستن فایل'], newFile:['New file','فایل جدید'],
  replaceText:['Replace this transcript? Save any changes before continuing.','این رونوشت جایگزین شود؟ پیش از ادامه تغییرات را ذخیره کنید.'],
  actionHint:['Open an audio or video file. You can also start with an SRT.','یک فایل صوتی یا ویدیو باز کنید. می‌توانید با فایل SRT هم شروع کنید.']
});
const picker='audio/*,video/*,.mp4,.mov,.webm,.m4a,.mp3,.wav,.mkv,.flac';
const glyph=(name)=>icon(name,17);
const mediaPick=()=>choose(picker,useMedia);
const jumpCue=ms=>{jump(ms);updateCursor()};
const subColor=c=>styled&&cues.some(q=>q.speaker!==1)?SK.colors[(c.speaker-1)%12]:'#ffffff';
const tabs=()=>'<nav>'+btn('text',glyph('Subtitle')+t('transcript'),tab==='text'?'active':'')+btn('ai',glyph('AiMagic')+t('highlights'),tab==='ai'?'active':'',!cues.length?'disabled':'')+'</nav>';
const videoReady=()=>!!(file&&film.videoWidth);
const ratio=()=>story?9/16:film.videoWidth/film.videoHeight;
source=()=>'';
function fitFrame(){
  if(!videoReady())return;
  const stage=$('#stage'),box=$('#frame'),aspect=ratio();
  const width=Math.min(stage.clientWidth,stage.clientHeight*aspect);
  box.style.width=width+'px';box.style.height=width/aspect+'px';
  box.style.fontSize=Math.max(14,Math.min(width*.064,width/aspect*.047))+'px';
}
function transport(){
  const time=seq?short(seq.duration):'00:00';
  $('#bottom').innerHTML='<div class="deck" dir="ltr"><div class="waveRow"><div class="wave" data-act="seek"></div></div>'+
    '<input aria-label="'+t('playhead')+'" id="scrub" type="range" min="0" max="'+(seq?seq.duration:1)+'" step="1" value="'+position+'" '+(seq?'':'disabled')+'>'+
    '<div class="row"><span id="clock" class="mono">'+short(position)+' / '+time+'</span>'+
    '<div class="actions player">'+btn('back','−5','skip',file?'':'disabled')+btn('toggle',icon(film.paused?'Play':'Pause',20),'round',file?'':'disabled')+btn('forward','+5','skip',file?'':'disabled')+'</div>'+
    '<div class="actions">'+ib('cc','ClosedCaption','burn',21,cc?'lit':'')+help('previewHelp')+'</div></div></div>';
  if(seq)wave();
}
function updatePlayer(){
  const b=$('[data-act="toggle"]');
  if(b){b.innerHTML=icon(film.paused?'Play':'Pause',20);b.title=t(film.paused?'play':'pause')}
}
function syncCaption(){
  let lo=0,hi=cues.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(cues[mid].start<=position)lo=mid+1;else hi=mid}
  const cue=cues[lo-1],s=$('#spoken'),active=cue&&cue.end>position;
  s.textContent=cc&&active?cue.text:'';
  if(active)s.style.color=subColor(cue);
  $('#clock').textContent=short(position)+' / '+short(seq?seq.duration:0);
  $('#scrub').value=position;
}
updateCursor=()=>{
  if(!seq)return;
  sharedUpdate();syncCaption();
  if(!film.paused&&!search&&$('.cue.current')&&!$('.list:hover'))$('.cue.current').scrollIntoView({block:'nearest'});
};
function audioArt(){
 return '<div class="tracks" aria-hidden="true">'+Array.from({length:89},(_,i)=>'<i style="height:'+(4+92*Math.pow(Math.sin(Math.PI*i/88),1.2)*(.16+.84*Math.abs(Math.sin(i*.62)*Math.cos(i*.17))))+'px"></i>').join('')+'</div>';
}
render=()=>{
 document.documentElement.lang=fa?'fa':'en';document.documentElement.dir=fa?'rtl':'ltr';
 $('#bar').innerHTML='<div class="brand"><img src="assets/bunny.png" alt="">Snipkit'+(portable?'<small>PORTABLE</small>':'')+'</div><div class="actions">'+btn('locale',glyph('LanguageCircle')+(fa?'EN':'فارسی'),'locale')+ib('settings','Settings02','settings',20)+'<i class="divider"></i>'+btn('openMedia',glyph('Folder01')+t('open'),'secondary')+btn('video',glyph('Download04')+t('video'),'primary',videoReady()?'':'disabled')+'</div>';
 $('#transport').innerHTML='<div class="name">'+(seq?'<span class="dot"></span>':'')+'<bdi>'+esc(seq?seq.name:t('transport'))+'</bdi></div><div class="actions">'+
  (videoReady()?'<div class="ratios">'+btn('original',t('original'),!story?'selected':'')+btn('portrait',t('story'),story?'selected':'')+'</div>':'')+(seq?ib('clear','Cancel01','clearFile',16):'')+'</div>';
 $('#stage').classList.toggle('hasVideo',videoReady());$('#stage').classList.toggle('hasFile',!!file);
 $('#empty').innerHTML=videoReady()?'':file?audioArt()+'<bdi>'+esc(file.name)+'</bdi>':audioArt()+'<h1>'+t('free')+'</h1><p>MP4 · MOV · WebM · WAV · MP3 · SRT</p>'+btn('openMedia',glyph('Folder01')+t('chooseFile'),'secondary');
 const form=newText().replace(t('introWeb'),t(file?'phase':'actionHint')).replace(t('open')+'</button>',t('generate')+'</button>');
 $('#view').innerHTML=tabs()+(!cues.length||replacing?'<div class="scroll">'+form+'</div>':tab==='text'?transcript():picks.length?review():aiView());
 const generate=$('[data-act="generate"]');if(generate)generate.disabled=!file;
 if(!cues.length&&file&&generate)generate.innerHTML=icon('AudioWave01',20)+t('generate');
 if(!file&&cues.length){const again=$('[data-act="new"]');if(again)again.hidden=true}
 if($('#query'))$('#query').focus();
 transport();fitFrame();if(seq)updateCursor();else $('#spoken').textContent='';
};
const sharedWave=wave;
wave=()=>{if(seq&&$('.wave')){const old=tab;if(picks.length)tab='ai';sharedWave();tab=old}};
function clearSession(){
 stop();film.removeAttribute('src');film.load();seq=null;file=null;story=false;cues=[];peaks=[];picks=[];topic='';position=0;search=replacing=dirty=false;tab='text';render();
}
function confirmSwap(callback){
 if(!cues.length&&!picks.length)return callback();
 waiting=callback;modal('newFile','<p>'+t('replaceText')+'</p>'+btn('accept',t('continue'),'primary wide'));
}
async function useMedia(next){
 if(/\.srt$/i.test(next.name))return loadSrt(next);
 const replaceFile=async()=>{
  film.pause();
  await run('loading',async()=>{
   const preview=document.createElement('video'),src=URL.createObjectURL(next);
   try{
    await new Promise((ok,fail)=>{preview.onloadedmetadata=ok;preview.onerror=()=>fail(Error('codec'));preview.preload='metadata';preview.src=src});
    const duration=Math.round(preview.duration*1000);
    if(!Number.isFinite(duration)||duration<1)throw Error('codec');
    if(!file&&cues.length&&cues[cues.length-1].end>duration+100)throw Error('syncError');
    if(file)clearSession();
    file=next;seq={name:next.name,duration,fps:30};position=0;audio=film;film.src=src;
    preview.removeAttribute('src');preview.load();
   }catch(e){URL.revokeObjectURL(src);throw e}
  });
 };
 if(file)confirmSwap(replaceFile);else await replaceFile();
}
loadSrt=async next=>{
 if(next.size>15e6)throw Error('srtError');
 const imported=SK.parseSrt(await next.text()),duration=imported.at(-1).end;
 if(file&&duration>seq.duration+100)throw Error('syncError');
 confirmSwap(()=>{
   if(!file)seq={name:next.name,duration,fps:30};
   cues=imported;dirty=false;tab='text';topic='';picks=[];position=0;search=replacing=false;
   if(file)film.currentTime=0;render();
 });
};
async function readSamples(){
 const m=await import('./media.mjs');
 const input=new m.Input({formats:m.ALL_FORMATS,source:new m.BlobSource(file)});
 try{
   const target=new m.BufferTarget();
   const conversion=await m.Conversion.init({input,output:new m.Output({target,format:new m.WavOutputFormat()}),tracks:'primary',video:{discard:true},audio:{sampleRate:16000,numberOfChannels:1,codec:'pcm-s16'}});
   if(!conversion.isValid)throw Error('codec');
   conversion.onProgress=p=>status('decoding',Math.round(p*100)+'%');
   await conversion.execute();return await decodeAudio(target.buffer);
 }catch(e){
   if(file.size>500000000)throw Error('codec');
   try{return await decodeAudio(await file.arrayBuffer())}catch{throw Error('codec')}
 }finally{input.dispose()}
}
async function generateText(){
 if(!file)return;
 film.pause();
 await run('decoding',async()=>{
   const samples=await readSamples();peaks=peaksOf(samples);const speakers=count;
   status('recognizing');
   const words=await recognize(speakers===1?samples:samples.slice(),lang,p=>status('recognizing',p+'%'));
   if(!words.length)throw Error('empty');
   let turns=[];
   if(speakers!==1){
    status('diarizing');
    try{turns=await localTurns(samples,words,speakers,p=>status('diarizing',p+'%'))}catch{toast('accessError',true)}
   }
   const data=SK.segment(words,turns,seq.duration);
   if(!data.length)throw Error('empty');
   cues=data;picks=[];topic='';search=replacing=false;tab='text';dirty=true;
 });
}
save=(ext,text)=>{desktop.save(ext,text).then(ok=>{if(ok){toast('saved');if(ext==='srt')dirty=false}}).catch(report)};
function jumpBy(ms){if(file)jumpCue(Math.max(0,Math.min(seq.duration,position+ms)))}
function toggle(){if(file){if(film.paused)film.play().catch(()=>toast('codec',true));else film.pause()}}
action=(raw,e,b)=>{
 if(raw==='accept'){const fn=waiting;waiting=null;closeModal();fn?.();return}
 if(raw==='clear'){confirmSwap(clearSession);return}
 if(raw==='openMedia'){mediaPick();return}
 if(raw==='generate'){generateText();return}
 if(raw==='toggle'){toggle();return}
 if(raw==='back'||raw==='forward'){jumpBy(raw==='back'?-5000:5000);return}
 if(raw==='seek'&&!seq)return;
 if(raw==='original'||raw==='portrait'){story=raw==='portrait';render();return}
 if(raw==='cc'){cc=!cc;transport();syncCaption();toast(cc?'captionsOn':'captionsOff');return}
 if(raw==='video'){film.pause();modal('video','<p>'+t('exported')+'</p><div class="setting"><label><input id="include" type="checkbox" '+(cc?'checked':'')+'>'+t('burn')+'</label></div>'+btn('encode',t('video'),'primary wide'));return}
 if(raw==='encode'){cc=$('#include').checked;closeModal();exportVideo();return}
 if(raw.startsWith('saveCue:'))dirty=true;
 if(raw.startsWith('pick:')||raw.startsWith('edit:'))film.pause();
 sharedAction(raw,e,b);
};
document.addEventListener('drop',e=>{
 e.preventDefault();e.stopImmediatePropagation();document.body.classList.remove('dragging');
 if(busy||$('#overlay section'))return;
 const dropped=e.dataTransfer.files[0];if(!dropped)return;
 if(/\.xml$/i.test(dropped.name)){if(!cues.length)toast('xmlError',true);else getXml(dropped).catch(report)}
 else useMedia(dropped).catch(report);
},true);
document.addEventListener('dragover',()=>document.body.classList.add('dragging'));
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('dragging')});
document.addEventListener('input',e=>{if(e.target.id==='scrub'&&seq)jumpCue(+e.target.value)});
document.addEventListener('keydown',e=>{
 if(busy||$('#overlay section')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft')jumpBy(e.code==='ArrowRight'?5000:-5000);
});
film.onloadedmetadata=()=>{if(file)render()};
film.ontimeupdate=()=>{if(file){position=Math.round(film.currentTime*1000);updateCursor()}};
film.onplay=film.onpause=updatePlayer;film.onclick=toggle;
$('#message').onclick=()=>$('#message').className='';
window.addEventListener('beforeunload',event=>{
 if((dirty||busy)&&!window.confirm(fa?'تغییرات ذخیره‌نشده از دست می‌رود. خارج می‌شوید؟':'Leave Snipkit and discard unsaved changes?')){
   event.preventDefault();event.returnValue=false;
 }
});
window.addEventListener('resize',fitFrame);
desktop.portable().then(v=>{portable=v;render()});
render();
function captionCanvas(ctx,c,w,h){
 const size=Math.max(12,Math.round(Math.min(w*.064,h*.047)));
 ctx.font='650 '+size+'px Inter, Vazir, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.direction=/[\u0600-\u06FF]/.test(c.text)?'rtl':'ltr';
 const lines=[];let line='';
 for(const word of c.text.split(/\s+/)){
   const next=line?line+' '+word:word;
   if(line&&ctx.measureText(next).width>w*.84){lines.push(line);line=word}else line=next;
 }
 if(line)lines.push(line);
 const lh=size*1.35,width=Math.min(w*.94,Math.max(...lines.map(s=>ctx.measureText(s).width))+size);
 const y=h*.89-lines.length*lh;
 ctx.fillStyle='rgba(8,9,12,.78)';ctx.beginPath();ctx.roundRect((w-width)/2,y-size*.25,width,lines.length*lh+size*.5,size*.27);ctx.fill();
 ctx.fillStyle=subColor(c);lines.forEach((s,i)=>ctx.fillText(s,w/2,y+lh*(i+.5),w*.88));
}
async function exportVideo(){
 await run('encoding',async()=>{
   let input,started=false;
   try{
    const m=await import('./media.mjs');
    const w=story?1080:film.videoWidth&~1,h=story?1920:film.videoHeight&~1;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{alpha:false});
    input=new m.Input({source:new m.BlobSource(file),formats:m.ALL_FORMATS});
    const sound=await input.getPrimaryAudioTrack();
    const mp4=await m.canEncodeVideo('avc',{width:w,height:h})&&(!sound||await sound.getCodec()==='aac'||await m.canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000}));
    const target=new m.StreamTarget(new WritableStream({write:chunk=>desktop.chunk(chunk.position,chunk.data)}),{chunked:true,chunkSize:1024*1024});
    const output=new m.Output({target,format:mp4?new m.Mp4OutputFormat({fastStart:false}):new m.WebMOutputFormat()});
    const video={codec:mp4?'avc':'vp9',width:w,height:h,fit:'cover',bitrate:m.QUALITY_HIGH,allowTransformationMetadata:false};
    let index=0;
    if(cc&&cues.length)video.process=sample=>{
      const ms=sample.timestamp*1000;
      while(index<cues.length&&cues[index].end<=ms)index++;
      const c=cues[index];
      sample.draw(ctx,0,0,w,h);
      if(c&&c.start<=ms)captionCanvas(ctx,c,w,h);
      return canvas;
    };
    const convert=await m.Conversion.init({input,output,tracks:'primary',video,audio:{codec:mp4?'aac':'opus'}});
    if(!convert.isValid||!convert.utilizedTracks.some(t=>t.isVideoTrack())||(sound&&!convert.utilizedTracks.some(t=>t.isAudioTrack())))throw Error('videoFail');
    if(!await desktop.begin(mp4?'mp4':'webm'))return;
    started=true;convert.onProgress=p=>status('encoding',Math.round(100*p)+'%');
    await convert.execute();await desktop.finish(true);started=false;toast('saved');
   }catch(e){if(started)await desktop.finish(false);console.warn(String(e));throw Error('videoFail')}
   finally{input?.dispose()}
 });
}
