const CDN='https://cdn.jsdelivr.net/npm/@wllama/wllama@3.5.1/esm/';
const LITE='https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const BETTER='https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf';
const MODEL=(navigator.deviceMemory>=8&&!/Android|iPhone|iPad/i.test(navigator.userAgent))?BETTER:LITE;
let engine, pending, busy=false;
export async function replyLocal(messages,progress=()=>{}){
 if(busy)throw Error('Generazione precedente ancora in corso');busy=true;
 try{
 if(!engine){
 progress('Inizializzazione llama.cpp locale');
 pending=(async()=>{const {Wllama}=await import(CDN+'index.js');const instance=new Wllama({default:CDN+'wasm/wllama.wasm'});try{await instance.loadModelFromUrl(MODEL,{n_threads:1,n_gpu_layers:0,n_ctx:1024,n_batch:64,jinja:true,progressCallback:({loaded,total})=>progress('Download modello GGUF: '+(total?Math.round(loaded/total*100)+'%':Math.round(loaded/1048576)+' MB'))});return instance;}catch(e){try{await instance.exit()}catch{}throw e;}})();
 engine=await pending;
 }
 progress('Clippy pensa — IA locale');
 const result=await engine.createChatCompletion({messages:messages.map(m=>({role:m.role,content:String(m.content).slice(0,480)})),max_tokens:160,temperature:.25,top_p:.9,stream:false});
 const answer=typeof result==='string'?result:result?.choices?.[0]?.message?.content;
 if(!answer?.trim())throw Error('Il modello non ha prodotto testo');
 return answer.trim();
 }catch(e){if(engine){try{await engine.exit()}catch{}}engine=null;pending=null;throw e;}finally{busy=false;}
}