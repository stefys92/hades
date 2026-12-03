// Local GGUF inference using wllama (MIT), based on llama.cpp.
const CDN='https://cdn.jsdelivr.net/npm/@wllama/wllama@3.5.1/esm/';
const MODEL='https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf';
let engine=null, busy=false;
const progress=text=>self.postMessage({type:'progress',text});
self.onmessage=async({data})=>{
 if(busy)return;busy=true;
 try{
  if(!engine){
   progress('Avvio llama.cpp locale');
   const {Wllama}=await import(CDN+'index.js');
   const instance=new Wllama({default:CDN+'wasm/wllama.wasm'});
   await instance.loadModelFromUrl(MODEL,{n_threads:1,n_gpu_layers:0,n_ctx:768,n_batch:64,progressCallback:({loaded,total})=>progress('Download modello GGUF: '+(total?Math.round(loaded/total*100)+'%':Math.round(loaded/1048576)+' MB'))});
   engine=instance;
  }
  progress('Clippy pensa — llama.cpp locale');
  const history=data.messages.filter(m=>['user','assistant','system'].includes(m.role)).map(m=>({role:m.role,content:String(m.content).slice(0,480)}));
  const result=await engine.createChatCompletion({messages:history,max_tokens:112,temperature:0.65,top_p:0.9,stream:false});
  const answer=result?.choices?.[0]?.message?.content?.trim();
  if(!answer)throw Error('Il modello non ha prodotto testo');
  self.postMessage({type:'answer',text:answer});
 }catch(e){engine=null;self.postMessage({type:'error',text:e?.message||String(e)});}
 finally{busy=false;}
};