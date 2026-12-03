(()=>{
const WEB='https://stefys92.github.io/hades/';
const RELEASE='https://api.github.com/repos/stefys92/hades/releases/latest';
const native=!!window.Capacitor?.isNativePlatform?.();
const current=document.querySelector('meta[name="hades-version"]')?.content||'0.4.0';
const box=document.getElementById('updateStatus'),btn=document.getElementById('applyUpdate'),check=document.getElementById('checkUpdate');
const newer=(a,b)=>{const x=a.replace(/^v/,'').split('.').map(Number),y=b.replace(/^v/,'').split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false};
let waiting=null,download=null,busy=false,reloading=false;
function status(s){box.textContent=s}
function offer(s,fn){status(s);btn.hidden=false;btn.onclick=fn}
async function inspect(){
if(busy)return;busy=true;
try{
if(!navigator.onLine){status('Offline • versione '+current+' disponibile sul dispositivo');return}
if(native){
const response=await fetch(RELEASE,{cache:'no-store',signal:AbortSignal.timeout(10000)});
if(response.status===404){status('Versione '+current+' • nessun APK aggiornato pubblicato');return}
if(!response.ok)throw Error('HTTP '+response.status);
const release=await response.json();const asset=release.assets?.find(a=>a.name==='HADES.apk');
if(asset&&newer(release.tag_name,current)&&asset.browser_download_url.startsWith('https://github.com/stefys92/hades/releases/download/')){
download=asset.browser_download_url;offer('Nuovo APK '+release.tag_name+' disponibile. Aggiornare?',()=>{if(confirm('Scaricare il nuovo APK? Installa sopra la versione corrente per mantenere i dati.'))location.href=download;});
}else{btn.hidden=true;status('APK '+current+' • nessun aggiornamento disponibile');}
}else if('serviceWorker' in navigator){
const reg=await navigator.serviceWorker.getRegistration();if(!reg){status('Versione '+current+' • cache offline non ancora disponibile');return}
function ready(){if(reg.waiting){waiting=reg.waiting;offer('Nuova versione web pronta. Aggiornare?',()=>{if(confirm('Aggiornare HADES ora? La chat salvata rimane.')){reloading=true;waiting.postMessage({type:'HADES_ACTIVATE'});}});}}
reg.addEventListener('updatefound',()=>{reg.installing?.addEventListener('statechange',ready)});await reg.update();ready();if(!reg.waiting){status('Versione web '+current+' • controllo completato');}
}
}catch(e){status('Versione '+current+' • controllo non riuscito, riprova online');}finally{busy=false}
}
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)location.reload()});
check.onclick=inspect;window.addEventListener('online',inspect);document.addEventListener('visibilitychange',()=>{if(!document.hidden)inspect()});setTimeout(inspect,2000);setInterval(()=>{if(!document.hidden)inspect()},300000);
})();