import os from 'node:os';
const GiB=1024**3;
export function profile(total=os.totalmem()/GiB,free=os.freemem()/GiB){const budget=Math.min(total*.55,Math.max(0,free-1.5));const model=budget>=7?'qwen3:8b':budget>=3.8?'qwen3:4b':budget>=2.2?'qwen3:1.7b':budget>=1?'qwen3:0.6b':null;return {total:Math.round(total*10)/10,free:Math.round(free*10)/10,cores:os.cpus().length,model};}
export const base=process.env.OLLAMA_URL||'http://127.0.0.1:11434';
export async function installed(){try{const r=await fetch(base+'/api/tags',{signal:AbortSignal.timeout(2500)});if(!r.ok)return null;return (await r.json()).models.map(m=>m.name)}catch{return null}}
export async function selection(){const p=profile(),list=await installed();const models=['qwen3:0.6b','qwen3:1.7b','qwen3:4b','qwen3:8b'];const available=list&&p.model?models.slice(0,models.indexOf(p.model)+1).reverse().find(m=>list.includes(m)):null;return {...p,available:available||null,ollama:list!==null,cloud:Boolean(process.env.OPENAI_API_KEY)};}
