'use strict';
const $=s=>document.querySelector(s),esc=SK.escape;
let fa=localStorage.ui13!=='en',seconds=+localStorage.duration||30,lang=localStorage.voice13||'fa',count=1,styled=localStorage.style!=='off';
let topic='';
let seq=null,cues=[],picks=[],peaks=[],tab='text',sample=false,busy=false,search=false,position=0,audio=null,replacing=false,toastTimer,focusBack;
const providers=[
 ['ChatGPT','openai','https://chatgpt.com/'],['Claude','claude-color','https://claude.ai/new'],['Gemini','gemini-color','https://gemini.google.com/app'],
 ['Grok','grok','https://grok.com/'],['DeepSeek','deepseek-color','https://chat.deepseek.com/'],['Mistral','mistral-color','https://chat.mistral.ai/']
];
const t=k=>labels[k]?labels[k][fa?1:0]:k;
const icon=(key,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none">'+glyphs[key]+'</svg>';
const btn=(a,html,cl='',attrs='')=>'<button type="button" class="'+cl+'" data-act="'+a+'" '+attrs+'>'+html+'</button>';
const ib=(a,i,title,size=18,cl='')=>btn(a,icon(i,size),'icon '+cl,'title="'+esc(t(title))+'" aria-label="'+esc(t(title))+'"');
const help=k=>ib('help:'+k,'HelpCircle','question',15,'help');
const arrow=()=>icon(fa?'ArrowLeft01':'ArrowRight01',19);
const short=ms=>SK.time(ms).replace(/^00:/,'');
function demo(){
  sample=true;seq={name:'The Creative Habit',duration:69400,fps:30};
  const data=[
    [500,4200,1,'What changed when you stopped chasing the perfect shot?'],
    [4550,8750,2,'I finally started making films that felt like me.'],
    [9030,13200,2,'My first documentary was shot on a borrowed phone.'],
    [13600,17500,1,'And that was the one that got into the festival?'],
    [17900,21800,2,'Yeah. The one I almost deleted.'],
    [22600,26700,2,'I had ten minutes of footage and no budget.'],
    [27100,31100,1,'How did you decide what to keep?'],
    [31800,36900,2,'I turned off the picture and just listened.'],
    [37600,41400,2,'If a voice made me lean in, I kept that bit.'],
    [42300,46700,1,'So sound came before the visuals?'],
    [47200,51200,2,'Every time. A beautiful frame buys you a second.'],
    [52000,55700,2,'A good story buys you the whole film.'],
    [56800,60600,1,'What would you tell someone starting today?'],
    [61300,64900,2,'Pick up whatever camera you have.'],
    [65700,69000,2,'Go find one person worth listening to.']
  ];
  cues=data.map(([start,end,speaker,text])=>({start,end,speaker,text}));
  let seed=42;peaks=Array.from({length:180},(_,i)=>{seed=seed*16807%2147483647;return .15+(seed/2147483647)*.8*Math.abs(Math.cos(i*.13))});
}
function toast(k,error=false){
  const el=$('#message');el.textContent=t(k);el.className=error?'show error':'show';clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.className='',error?7500:4300);
}
function report(err){
  if(err.message==='sizeError'&&err.detail){
    modal('sizeTitle','<p>'+t('sizeError')+'</p><p dir="ltr" class="mono">'+esc(err.detail)+'</p>');
    return;
  }
  toast(labels[err.message]?err.message:'readError',true);
}
function modal(title,body,footer=''){
  focusBack=document.activeElement;
  $('#overlay').innerHTML='<section role="dialog" aria-modal="true" aria-label="'+esc(t(title))+'"><div class="row"><h2>'+t(title)+'</h2>'+ib('close','Cancel01','close')+'</div>'+body+footer+'</section>';
  $('#view').setAttribute('inert','');
  ($('#overlay textarea')||$('#overlay input:not([type=checkbox])')||$('#overlay button')).focus();
}
function closeModal(){$('#overlay').innerHTML='';$('#view').removeAttribute('inert');if(focusBack)focusBack.focus()}
function status(key,suffix=''){if($('#status'))$('#status').textContent=t(key)+' '+suffix}
async function run(key,fn){
  if(busy)return;
  busy=true;$('#message').className='';$('#view').setAttribute('inert','');
  $('#overlay').innerHTML='<section class="progress"><div class="spinner"></div><strong id="status"></strong></section>';status(key);
  let failure;try{await fn()}catch(err){failure=err}finally{busy=false;closeModal();render()}if(failure)report(failure)
}
function header(){
  return '<header><div class="brand"><img src="assets/bunny.png" alt="">Snipkit</div><div class="actions">'+btn('locale',icon('LanguageCircle',17)+(fa?'EN':'فارسی'),'locale')+'<i class="divider"></i>'+ib('settings','Settings02','settings',20)+'</div></header>'+
  '<nav>'+btn('text',icon('Subtitle')+t('transcript'),tab==='text'?'active':'')+btn('ai',icon('AiMagic')+t('highlights'),tab==='ai'?'active':'',!cues.length?'disabled':'')+'</nav>';
}
function ratioBar(){
  if(!Host||!seq)return '';
  const saved=Host.original(seq),[w,h]=seq.size.split('|');
  const story=w==='1080'&&h==='1920';
  return '<div class="row ratio"><span class="mono" dir="ltr">'+esc(w)+' × '+esc(h)+'</span><div class="actions">'+
    (saved?btn('restore',icon('Refresh',14)+t('restore'),'small'):btn('story','<i class="phone"></i>'+t('story'),'small',story?'disabled':''))+help('ratioHelp')+'</div></div>';
}
function source(){
  let action=Host?ib('refresh','Refresh','refresh',17):btn('media',icon('Folder01',16)+t('open'),'small');
  return '<div class="source"><div class="row"><div class="name"><span class="dot"></span><bdi>'+esc(seq?seq.name:t('none'))+'</bdi></div>'+action+'</div>'+
    (seq&&cues.length?'<div class="waveRow">'+(audio?ib('play',audio.paused?'Play':'Pause',audio.paused?'play':'pause',16):'')+'<div class="wave" data-act="seek" dir="ltr"></div></div><div class="row meta"><span>'+t(sample?'sample':Host?'sequence':'local')+' · '+cues.length+' '+t('captions')+'</span><span class="mono" dir="ltr">'+short(position)+' / '+short(seq.duration)+'</span></div>':(!seq&&Host?'<p>'+t('noSeq')+'</p>':''))+ratioBar()+'</div>';
}
function wave(){
  const el=$('.wave');if(!el||!seq)return;
  const n=Math.floor(el.clientWidth/3.6)||90,used=picks.length&&tab==='ai';
  let html='',j=0;
  for(let i=0;i<n;i++){
    const ms=(i+.5)*seq.duration/n;
    while(j<cues.length&&cues[j].end<=ms)j++;
    const c=cues[j],p=used&&picks.find(x=>ms>=x.start&&ms<x.end);
    const color=used?(p?p.color:'#505159'):c&&c.start<=ms?SK.colors[(c.speaker-1)%12]:'#53545a';
    const value=peaks.length?peaks[Math.floor(i*peaks.length/n)]:.42;
    html+='<i style="height:'+Math.max(3,Math.round(42*value))+'px;background:'+color+'"></i>';
  }
  el.innerHTML=html+'<b style="left:'+Math.min(100,position/seq.duration*100)+'%"></b>';
}
function newText(){
  return '<div class="pad form">'+(Host?source():'')+
    '<div class="welcome"><div class="audioArt">'+Array.from({length:51},(_,i)=>'<i style="height:'+Math.round(5+Math.pow(Math.sin(i/50*Math.PI),2)*60*(.23+.77*Math.abs(Math.cos(i*1.77)*Math.sin(i*.27))))+'px"></i>').join('')+'</div><h1>'+t('intro')+'</h1><p>'+t(Host?'introText':'introWeb')+'</p></div>'+
    '<div class="field"><label for="lang">'+icon('Globe02',17)+t('language')+help('helpLang')+'</label><div class="select"><select id="lang"><option value="en">English</option><option value="fa" '+(lang==='fa'?'selected':'')+'>فارسی</option></select>'+icon('ArrowDown01',15)+'</div></div>'+
    '<div class="field"><label for="number">'+icon('UserMultiple',17)+t('speakers')+help('helpSpeaker')+'</label><div class="step" dir="ltr">'+ib('minus','MinusSign','less',16)+'<input id="number" inputmode="numeric" aria-label="'+t('speakers')+'" value="'+(count||t('auto'))+'">'+ib('plus','Add01','more',16)+'</div></div>'+
    (count!==1?'<p class="privacy">'+icon('UserMultiple',15)+t('offline')+'</p>':'')+
    '<div class="stack">'+btn('generate',icon('AudioWave01',20)+t(Host?'generate':'open'),'primary',Host&&!seq?'disabled':'')+
    btn('srt',icon('Upload04')+t('importSrt'),'secondary',Host&&!seq?'disabled':'')+
    (Host&&seq?btn('manual',t('manual'),'link'):'')+(replacing?btn('cancelNew',t('cancel'),'link'):'')+'</div><p class="privacy">'+icon('SecurityLock',15)+t('privacy')+'</p></div>';
}
function cueList(){
  return cues.map((c,i)=>'<div class="cue" data-index="'+i+'" style="--speaker:'+SK.colors[(c.speaker-1)%12]+'">'+
    btn('jump:'+i,'<span class="row"><span class="who"><i></i>'+t('speaker')+' '+c.speaker+'</span><span class="mono" dir="ltr">'+short(c.start)+'</span></span><span dir="auto" class="caption">'+esc(c.text)+'</span>','cueBody')+
    ib('edit:'+i,'Edit02','editCue',15,'edit')+'</div>').join('');
}
function transcript(){
  return '<div class="pad top">'+source()+'<div class="row subhead">'+(search?'<input type="search" id="query" placeholder="'+t('search')+'">'+ib('search','Cancel01','close'):'<h2>'+t('transcript')+'</h2><div class="actions">'+ib('search','Search01','search')+ib('srt','FileImport','importSrt')+ib('new','Add01','again')+'</div>')+'</div></div>'+
  '<div class="scroll list">'+cueList()+'<p class="empty" hidden>'+t('noMatch')+'</p></div><footer class="transcriptFoot">'+(Host?btn('captionTrack',icon('ClosedCaption',18)+t('captionTrack'),'secondary track'):'' )+btn('export',icon('Download04')+t('exportSrt'),'secondary')+btn('ai',t('find')+arrow(),'primary')+'</footer>';
}
function aiView(){
  return '<div class="scroll pad ai">'+source()+
  '<div class="block"><h2>'+t('target')+help('durationTip')+'</h2><div class="length" dir="ltr">'+[15,30,45,60].map(n=>btn('length:'+n,n+'s',seconds===n?'chosen':'')).join('')+'<label><input id="seconds" type="number" min="5" max="600" step="1" value="'+seconds+'" aria-label="'+t('target')+'"><span>'+t('sec')+'</span></label></div>'+
  '<div class="topicTitle"><label for="topic">'+t('topic')+' <span>'+t('optional')+'</span></label>'+help('topicHelp')+'</div>'+
  '<textarea id="topic" rows="2" dir="auto" placeholder="'+esc(t('topicHint'))+'">'+esc(topic)+'</textarea></div>'+
  '<div class="block"><div class="row"><h2>'+t('ai')+help('aiHelp')+'</h2><div class="actions">'+ib('savePrompt','Download04','download',17)+btn('copy',icon('Copy01',15)+t('copy'),'small')+'</div></div><p>'+t('aiText')+'</p>'+
  '<div class="providers">'+providers.map(([name,file],i)=>btn('aiProvider:'+i,'<img alt="" class="'+(!file.includes('color')?'white':'')+'" src="assets/'+file+'.svg">'+name)).join('')+'</div></div>'+
  '<div class="block"><div class="row"><h2>'+t('importXml')+help('xmlHelp')+'</h2>'+btn('paste',icon('FileScript',16)+t('paste'),'small')+'</div>'+
  btn('xml',icon('Upload04',23)+t('drop'),'drop')+'</div></div>';
}
function review(){
  const sum=picks.reduce((v,p)=>v+p.end-p.start,0);
  return '<div class="scroll pad ai">'+source()+'<div class="row heading"><h2>'+t('cuts')+'</h2>'+btn('replace',t('replace'),'small')+'</div>'+
    '<div class="summary"><span>'+t('total')+' <b dir="ltr">'+(sum/1000).toFixed(1)+' / '+seconds+'s</b></span><span class="muted"><i></i>'+t('unused')+'</span></div>'+
    picks.map((p,i)=>'<div class="pick" style="--pick:'+p.color+'"><strong>'+String(i+1).padStart(2,'0')+'</strong>'+
    btn('pick:'+i,'<bdi>'+esc(p.title)+'</bdi><span class="mono" dir="ltr">'+short(p.start)+' – '+short(p.end)+' · '+((p.end-p.start)/1000).toFixed(1)+'s</span>','pickName')+
    '<div class="actions">'+ib('remove:'+i,'Cancel01','remove',15)+'</div></div>').join('')+
    '<p>'+t(Host?'order':'previewOnly')+'</p><div class="tools">'+btn('planSave',icon('Download04',16)+t('planSave'),'small')+'</div></div>'+
    (Host?'<footer>'+btn('apply',icon('Add01',19)+t('apply'),'primary')+'</footer>':'');
}
function render(){
  document.documentElement.lang=fa?'fa':'en';document.documentElement.dir=fa?'rtl':'ltr';
  $('#view').innerHTML=header()+(!cues.length||replacing?'<div class="scroll">'+newText()+'</div>':tab==='text'?transcript():picks.length?review():aiView());
  wave();if($('#query'))$('#query').focus();
}
function settings(){
  modal('settings','<div class="setting"><label><input id="style" type="checkbox" '+(styled?'checked':'')+'>'+t('style')+'</label><p>'+t('styleTip')+'</p></div>'+
    (Host?
    '<div class="setting row"><b>'+t('preset')+'</b>'+btn('preset',localStorage.wave?esc(localStorage.wave.split('/').pop()):t('browse'),'small')+'</div>':'')+
    btn('saveSettings',t('done'),'primary wide'));

}
function choose(accept,callback){
  const el=document.createElement('input');el.type='file';el.accept=accept;
  el.onchange=async()=>{if(el.files[0])try{await callback(el.files[0])}catch(e){report(e)}};
  el.click();
}
function save(ext,text,base='snipkit'){
  const name=base+'-'+SK.id(cues)+'.'+ext;
  if(Host){
    const c=window.cep.fs,result=c.showSaveDialogEx('Snipkit','',[ext],name);
    if(result.err||!result.data)return;
    const dest=result.data.toLowerCase().endsWith('.'+ext)?result.data:result.data+'.'+ext;
    if(c.writeFile(dest,text).err)throw Error('readError');
  }else{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
}
function copyPrompt(idx){
  const text=SK.prompt(cues,seconds,topic),el=document.createElement('textarea');
  el.value=text;el.style.cssText='position:fixed;top:-10000px;';document.body.appendChild(el);el.select();
  const ok=document.execCommand('copy');el.remove();
  if(!ok)throw Error('copyError');
  if(idx!==undefined)openUrl(providers[idx][2]);
  toast('copied');
}
function openUrl(url){
  if(Host)Host.open(url).catch(report);
  else window.open(url,'_blank','noopener,noreferrer');
}
function stop(){if(audio){audio.pause();URL.revokeObjectURL(audio.src);audio=null}}
function replace(data,source,values=[],media=null){
  topic='';stop();cues=data;seq=source;peaks=values;sample=false;picks=[];tab='text';replacing=search=false;position=0;
  if(media){
    audio=new Audio(URL.createObjectURL(media));
    audio.ontimeupdate=()=>{if(audio){position=Math.floor(audio.currentTime*1000);updateCursor()}};
    audio.onended=()=>render();
  }
  render();
}
async function refresh(){
  try{const source=await Host.info();if(!seq||seq.key!==source.key)replace([],source);else{seq=source;replacing=false;render()}}
  catch(e){if(!seq)render();report(e)}
}
function updateCursor(){
  const line=$('.wave b');if(line)line.style.left=Math.min(position/seq.duration*100,100)+'%';
  const display=$('.meta .mono');if(display)display.textContent=short(position)+' / '+short(seq.duration);
  const old=$('.cue.current');if(old)old.classList.remove('current');
  const i=cues.findIndex(c=>c.start<=position&&c.end>position);
  const current=$('.cue[data-index="'+i+'"]');if(current)current.classList.add('current');
}
function jump(ms){
  position=ms;if(Host)Host.seek(seq,ms).catch(report);
  if(audio)audio.currentTime=ms/1000;updateCursor();
}
async function transcribe(file){
  await run(Host&&!file?'exporting':'decoding',async()=>{
    async function speech(samples){
      const values=peaksOf(samples),duration=Math.round(samples.length/16);
      status('recognizing');
      const words=await recognize(count===1?samples:samples.slice(),lang,p=>status('recognizing',p+'%'));
      if(!words.length)throw Error('empty');
      const output={words,values,duration};
      if(count!==1){
        status('diarizing');
        try{output.turns=await localTurns(samples,words,count,p=>status('diarizing',p+'%'))}
        catch(_){output.speakerError=true}
      }
      return output;
    }
    const result=Host?await Host.audio(seq,status,speech,file&&file.path):await speech(await decodeAudio(await file.arrayBuffer()));
    const next=Host?seq:{name:file.name,duration:result.duration,fps:30};
    const data=SK.segment(result.words,result.turns,next.duration);
    if(!data.length)throw Error('empty');
    replace(data,next,result.values,Host?null:file);
    if(result.speakerError)toast('accessError',true);
  });
}
async function loadSrt(file){
  if(file.size>15e6)throw Error('srtError');
  const data=SK.parseSrt(await file.text()),duration=data[data.length-1].end;
  if(Host&&(!seq||duration>seq.duration+1))throw Error('lengthError');
  replace(data,Host?seq:{name:file.name,duration,fps:30});
}
function importXml(raw){
  const data=SK.parsePlan(raw,cues);SK.timeline(data,seq.duration,seq.fps);
  picks=data;tab='ai';closeModal();render();
}
function getXml(file){
  if(file.size>1e5)throw Error('xmlError');
  return file.text().then(importXml);
}
function setSeconds(n){
  if(!Number.isInteger(n)||n<5||n>600)throw Error('invalidTime');
  seconds=n;localStorage.duration=n;
}
function numeric(str){return +str.replace(/[۰-۹]/g,x=>String(x.charCodeAt(0)-1776))}
function action(raw,e,button){
  let [a,index]=raw.split(':'),i=+index;
  if(a==='close'){closeModal();return}
  if(a==='confirmNew'){closeModal();replacing=true;search=false;render();return}
  if(a==='help'){modal('question','<p>'+t(index)+'</p>');return}
  if(a==='locale'){fa=!fa;localStorage.ui13=fa?'fa':'en'}
  else if(a==='settings'){settings();return}
  else if(a==='saveSettings'){
    styled=$('#style').checked;localStorage.style=styled?'on':'off';
    closeModal();
  }
  else if(a==='preset'){const file=Host.pick(['epr']);if(file){localStorage.wave=file;button.textContent=file.split('/').pop()}return}
  else if(a==='refresh'){if(cues.length){modal('refresh','<p>'+t('discard')+'</p>'+btn('confirmRefresh',t('continue'),'primary wide'));return}refresh();return}
  else if(a==='confirmRefresh'){closeModal();refresh();return}
  else if(a==='search')search=!search;
  else if(a==='ai'||a==='text'){tab=a;search=replacing=false}
  else if(a==='new'){if(!sample){modal('again','<p>'+t('discard')+'</p>'+btn('confirmNew',t('continue'),'primary wide'));return}replacing=true;search=false}
  else if(a==='cancelNew')replacing=false;
  else if(a==='plus'||a==='minus'){count=Math.min(12,Math.max(0,count+(a==='plus'?1:-1)))}
  else if(a==='generate'||a==='manual'||a==='media'){
    if(a==='media'&&!replacing){replacing=true;render();return}
    if(Host){
      if(a==='generate')transcribe();
      else{const path=Host.pick(['wav','aiff','aif','m4a','mp3']);if(path)transcribe({path})}
    }else choose('audio/*,video/*,.wav,.mp4,.mov',transcribe);
    return;
  }
  else if(a==='srt'){choose('.srt',loadSrt);return}
  else if(a==='captionTrack'&&Host){
    run('addingCaptions',async()=>{await Host.captions(seq,SK.srt(cues,styled));toast('captionDone')});return;
  }
  else if((a==='story'||a==='restore')&&Host){
    run('resizing',async()=>{await Host.resize(seq,a==='restore');toast(a==='restore'?'restored':'storyDone')});return;
  }
  else if(a==='export'){save('srt',SK.srt(cues,styled));return}
  else if(a==='play'){if(audio.paused)audio.play().catch(report);else audio.pause()}
  else if(a==='seek'){const r=button.getBoundingClientRect();jump(Math.round(seq.duration*(e.clientX-r.left)/r.width));return}
  else if(a==='jump'||a==='pick'){jump((a==='jump'?cues:picks)[i].start);return}
  else if(a==='edit'){
    const c=cues[i];
    modal('editCue','<textarea id="caption" dir="auto" maxlength="1600">'+esc(c.text)+'</textarea><div class="row"><label for="speaker">'+t('speaker')+'</label><select id="speaker">'+Array.from({length:Math.max(c.speaker,12)},(_,j)=>'<option '+(c.speaker===j+1?'selected':'')+'>'+(j+1)+'</option>').join('')+'</select></div>'+btn('saveCue:'+i,t('save'),'primary wide'));return;
  }
  else if(a==='saveCue'){
    const value=$('#caption').value.trim().replace(/\s*\n\s*/g,' ');if(!value)return;
    if(cues[i].text!==value||cues[i].speaker!==+$('#speaker').value)picks=[];
    cues[i].text=value;cues[i].speaker=+$('#speaker').value;closeModal();
  }
  else if(a==='length')setSeconds(i);
  else if(a==='aiProvider'||a==='copy'||a==='savePrompt'){
    setSeconds(+$('#seconds').value);
    if(a==='savePrompt')save('txt',SK.prompt(cues,seconds,topic));else copyPrompt(a==='copy'?undefined:i);return;
  }
  else if(a==='xml'){choose('.xml',getXml);return}
  else if(a==='paste'){modal('paste','<textarea dir="ltr" id="xml" placeholder="&lt;snipkit …&gt;"></textarea>'+btn('load',t('load'),'primary wide'));return}
  else if(a==='load'){importXml($('#xml').value);return}
  else if(a==='replace')picks=[];
  else if(a==='remove')picks.splice(i,1);
  else if(a==='planSave'){save('xml',SK.xml(picks,cues));return}
  else if(a==='apply'&&Host){
    const parts=SK.timeline(picks,seq.duration,seq.fps);
    run('building',async()=>{const n=await Host.markers(seq,parts);toast(+n?'created':'duplicates')});return;
  }
  const old=$('.scroll'),y=old?old.scrollTop:0;
  render();if(['down','up','remove','length','locale','saveCue','saveSettings','play','plus','minus'].includes(a)&&$('.scroll'))$('.scroll').scrollTop=y;
}
document.addEventListener('click',e=>{
  if(busy)return;
  const b=e.target.closest('[data-act]');
  if(e.target.id==='overlay')closeModal();
  if(b&&!b.disabled)try{action(b.dataset.act,e,b)}catch(err){report(err)}
});
document.addEventListener('input',e=>{
  if(e.target.id==='topic')topic=e.target.value;
  if(e.target.id==='seconds'){
    const v=+e.target.value;
    if(v>=5&&v<=600&&Number.isInteger(v))setSeconds(v);
    document.querySelectorAll('.length button').forEach(b=>b.classList.toggle('chosen',parseInt(b.textContent)===v));
  }
  if(e.target.id==='query'){
    const term=e.target.value.toLowerCase();let shown=0;
    document.querySelectorAll('.cue').forEach((el,i)=>{el.hidden=!cues[i].text.toLowerCase().includes(term);if(!el.hidden)shown++});
    $('.empty').hidden=!!shown;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='lang'){lang=el.value;localStorage.voice13=lang}
  if(el.id==='number'){
    count=Math.min(12,Math.max(0,Math.floor(numeric(el.value))||0));el.value=count||t('auto');
  }
});
document.addEventListener('keydown',e=>{if(!busy&&e.key==='Escape'){if($('#overlay section'))closeModal();else if(search){search=false;render()}}});
document.addEventListener('dragover',e=>{e.preventDefault();if($('.drop'))$('.drop').classList.add('over')});
document.addEventListener('dragleave',()=>{if($('.drop'))$('.drop').classList.remove('over')});
document.addEventListener('drop',async e=>{
  e.preventDefault();if($('.drop'))$('.drop').classList.remove('over');
  const file=e.dataTransfer.files[0];if(!file||busy||$('#overlay section'))return;
  try{
    if(/\.xml$/i.test(file.name)&&cues.length){replacing=false;await getXml(file)}
    else if(/\.srt$/i.test(file.name))await loadSrt(file);
    else throw Error('readError');
  }catch(err){report(err)}
});
window.addEventListener('resize',wave);
if(Host){
  render();refresh();
  window.addEventListener('focus',()=>{if(!cues.length&&!busy&&!$('#overlay section'))Host.info().then(s=>{if(!seq||s.key!==seq.key)replace([],s)}).catch(()=>{})});
}else{document.body.classList.add('preview');demo();render()}
$('#message').onclick=()=>$('#message').className='';
