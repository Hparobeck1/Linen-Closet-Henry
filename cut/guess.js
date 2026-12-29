// Works out what a piece of clothing is and its color. Runs on this device; the photo is never sent anywhere.
let run;
self.onmessage=async({data:m})=>{try{
  run??=(async()=>{importScripts(m.dir+'ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=m.dir;return ort.InferenceSession.create(m.net,{executionProviders:['wasm'],enableCpuMemArena:false,enableMemPattern:false})})();
  const s=await run,out=[];for(const v of m.views){const r=await s.run({x:new ort.Tensor('float32',v,[1,3,224,224])});out.push(r.e.data.slice())}
  postMessage({id:m.id,ok:1,out})}catch(e){postMessage({id:m.id,err:String(e?.message||e)})}};
