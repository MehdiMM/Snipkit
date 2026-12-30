/* Worker lifetime owns all WASM allocations. Never send recordings to a server. */
function speechWorker(){
  self.onmessage=({data:{bank,samples,lang}})=>{
    try{
      const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
      const api=new WebAssembly.Instance(new WebAssembly.Module(decode(bank[0])),{env:{now:()=>performance.now()/1000}}).exports;
      const bytes=()=>new Uint8Array(api.memory.buffer);
      function store(v){const ptr=api.tinyasr_alloc(v.length);bytes().set(v,ptr);return [ptr,v.length]}
      function read(ptr){const b=bytes();return new TextDecoder().decode(b.subarray(ptr,b.indexOf(0,ptr)))}
      const err=api.tinyasr_alloc(512);
      const model=api.tinyasr_load(...store(decode(bank[1])),...store(decode(bank[2])),err,512);
      if(!model)throw Error(read(err));
      const stream=api.tinyasr_file_new(model,store(new TextEncoder().encode(lang+'\0'))[0],4,err,512);
      if(!stream)throw Error(read(err));
      const words=[],ptr=api.tinyasr_alloc(80000*4);
      function pull(){
        let next;
        while((next=api.tinyasr_file_next(stream)))words.push(...JSON.parse(read(next)));
      }
      for(let pos=0;pos<samples.length;pos+=80000){
        const part=samples.subarray(pos,pos+80000);
        new Float32Array(api.memory.buffer,ptr,part.length).set(part);
        api.tinyasr_file_push(stream,ptr,part.length);pull();
        self.postMessage({percent:Math.round((pos+part.length)*100/samples.length)});
      }
      api.tinyasr_file_finish(stream);pull();
      self.postMessage({words});
    }catch(e){self.postMessage({error:e.message||String(e)})}
  };
}
async function recognize(samples,lang,progress){
  if(!window.modelBank)await new Promise((ok,fail)=>{
    const el=document.createElement('script');el.onload=ok;el.onerror=()=>fail(Error('models'));el.src='engine/models.js';document.head.appendChild(el);
  });
  const url=URL.createObjectURL(new Blob(['('+speechWorker.toString()+')()'],{type:'text/javascript'}));
  const worker=new Worker(url);
  try{
    return await new Promise((resolve,reject)=>{
      worker.onerror=e=>reject(Error(e.message||'models'));
      worker.onmessage=({data})=>{
        if(data.error)reject(Error(data.error));
        else if(data.words)resolve(data.words);
        else progress(data.percent);
      };
      worker.postMessage({bank:window.modelBank,samples,lang},[samples.buffer]);
    });
  }finally{worker.terminate();URL.revokeObjectURL(url)}
}
async function decodeAudio(buffer){
  const audio=await new OfflineAudioContext(1,1,16000).decodeAudioData(buffer);
  const samples=new Float32Array(audio.length);
  for(let ch=0;ch<audio.numberOfChannels;ch++){
    const values=audio.getChannelData(ch);
    for(let i=0;i<values.length;i++)samples[i]+=values[i]/audio.numberOfChannels;
  }
  return samples;
}
function peaksOf(samples){
  const step=Math.ceil(samples.length/180);
  return Array.from({length:180},(_,j)=>{
    let max=0;
    for(let i=j*step;i<Math.min(samples.length,(j+1)*step);i+=4)max=Math.max(max,Math.abs(samples[i]));
    return Math.sqrt(max);
  });
}
