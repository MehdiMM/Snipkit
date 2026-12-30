function voiceWorker(){
  const rev=new Uint16Array(512),cos=[],sin=[],windowFn=[],bank=[];
  for(let i=0;i<512;i++){
    let j=i;for(let k=0;k<9;k++){rev[i]=2*rev[i]+(j&1);j>>=1}
    cos.push(Math.cos(Math.PI*i/256));sin.push(-Math.sin(Math.PI*i/256));
    windowFn.push((.5-.5*Math.cos(2*Math.PI*i/399))**.85);
  }
  const mel=x=>Math.log(1+x/700);
  for(let i=1;i<256;i++){
    const p=(mel(i*16000/512)-mel(20))*81/(mel(8000)-mel(20))-1;
    bank.push([Math.floor(p),p-Math.floor(p)]);
  }
  // 25 ms Povey window, 10 ms hop, 80 mean-normalized log Mel bins.
  function features(samples){
    const n=Math.max(1,Math.floor((samples.length-400)/160)+1);
    const out=new Float32Array(n*80),mean=new Float64Array(80);
    const r=new Float64Array(512),im=new Float64Array(512);
    for(let frame=0;frame<n;frame++){
      const offset=160*frame,base=80*frame;
      let dc=0;for(let i=0;i<400;i++)dc+=samples[offset+i]||0;
      dc/=400;r.fill(0);im.fill(0);
      let prev=samples[offset]-dc;
      for(let i=0;i<400;i++){
        const v=(samples[offset+i]||0)-dc;
        r[rev[i]]=(v-.97*prev)*windowFn[i];prev=v;
      }
      for(let half=1;half<512;half*=2){
        for(let start=0;start<512;start+=2*half)for(let k=0;k<half;k++){
          const a=start+k,b=a+half,l=256*k/half;
          const x=r[b]*cos[l]-im[b]*sin[l],y=r[b]*sin[l]+im[b]*cos[l];
          r[b]=r[a]-x;im[b]=im[a]-y;r[a]+=x;im[a]+=y;
        }
      }
      for(let i=1;i<256;i++){
        const [bin,w]=bank[i-1],power=r[i]*r[i]+im[i]*im[i];
        if(bin>=0&&bin<80)out[base+bin]+=power*(1-w);
        if(bin>=-1&&bin<79)out[base+bin+1]+=power*w;
      }
      for(let i=0;i<80;i++)mean[i]+=(out[base+i]=Math.log(Math.max(1.192e-7,out[base+i])))/n;
    }
    for(let i=0;i<out.length;i++)out[i]-=mean[i%80];
    return out;
  }
  function unit(v){let norm=0;for(const x of v)norm+=x*x;norm=Math.sqrt(norm)||1;return v.map(x=>x/norm)}
  function dot(a,b){let d=0;for(let i=0;i<a.length;i++)d+=a[i]*b[i];return d}
  function group(vectors,count){
    const centers=[vectors[0]],labels=new Int32Array(vectors.length);
    // Farthest-first spherical k-means. Auto adds a center only for distinct voices.
    while(centers.length<Math.min(count||12,vectors.length)){
      let worst=Infinity,index=0;
      for(let i=0;i<vectors.length;i++){
        const sim=Math.max(...centers.map(c=>dot(c,vectors[i])));
        if(sim<worst){worst=sim;index=i}
      }
      if(worst>.99999||(!count&&worst>.24))break;
      centers.push(vectors[index]);
    }
    for(let iteration=0;iteration<15;iteration++){
      const sums=centers.map(c=>new Float32Array(c.length)),sizes=centers.map(()=>0);
      let changes=0;
      vectors.forEach((v,i)=>{
        const scores=centers.map(c=>dot(v,c)),best=scores.indexOf(Math.max(...scores));
        if(labels[i]!==best)changes++;
        labels[i]=best;sizes[best]++;
        for(let j=0;j<v.length;j++)sums[best][j]+=v[j];
      });
      sums.forEach((v,i)=>{if(sizes[i])centers[i]=unit(v)});
      if(!changes)break;
    }
    return labels;
  }
  self.onmessage=async({data:{samples,words,count,wasm,model}})=>{
    try{
      ort.env.wasm.numThreads=1;
      ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':'data:application/octet-stream;base64,'+wasm};
      const session=await ort.InferenceSession.create(Uint8Array.from(atob(model),c=>c.charCodeAt(0)),{executionProviders:['wasm']});
      const ranges=[];
      for(let i=0;i<words.length;i++){
        const w=words[i],prev=words[i-1],last=ranges[ranges.length-1];
        if(!last||w.start-prev.end>.38||w.end-last[0]>2.5||(w.start-last[0]>1&&/[.!?؟]$/.test(prev.text)))ranges.push([w.start,w.end]);
        else last[1]=Math.max(last[1],w.end);
      }
      const vectors=[];
      for(let i=0;i<ranges.length;i++){
        const [start,end]=ranges[i],length=Math.max(1.15,end-start+.12);
        const first=Math.max(0,Math.min(samples.length-Math.round(16000*length),Math.round((start+end-length)*8000)));
        const input=features(samples.subarray(first,first+Math.round(length*16000)));
        const result=await session.run({x:new ort.Tensor('float32',input,[1,input.length/80,80])});
        vectors.push(unit(result.embedding.data));
        self.postMessage({progress:Math.round(100*(i+1)/ranges.length)});
      }
      const labels=group(vectors,count);
      self.postMessage({turns:ranges.map(([a,b],i)=>[a,b,labels[i]])});
    }catch(error){self.postMessage({error:String(error)})}
  };
}
async function localTurns(samples,words,count,progress){
  if(!window.voiceBank)await new Promise((ok,fail)=>{
    const el=document.createElement('script');el.onload=ok;el.onerror=fail;el.src='engine/voices.js';document.head.appendChild(el);
  });
  const [runtime,wasm,model]=window.voiceBank;
  const url=URL.createObjectURL(new Blob([runtime,'\n;('+voiceWorker.toString()+')();'],{type:'text/javascript'}));
  const worker=new Worker(url);
  try{
    return await new Promise((resolve,reject)=>{
      worker.onerror=e=>reject(Error(e.message));
      worker.onmessage=({data})=>{
        if(data.error)reject(Error(data.error));
        else if(data.turns)resolve(data.turns);
        else progress(data.progress);
      };
      worker.postMessage({samples,words,count,wasm,model},[samples.buffer]);
    });
  }finally{worker.terminate();URL.revokeObjectURL(url)}
}
