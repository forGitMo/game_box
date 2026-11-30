/* Lokale Speicherung: localStorage (klein) + IndexedDB (Medien). Keine Server. */
const Store=(()=>{
  const PFX="jeopardy-minecraft-v1";           // gleiche Schlüssel wie bisher, damit alte Daten kompatibel bleiben
  const DBN="ww-audio",ST="a";                 // bestehende Medien-DB (Audio) wird auch für Bilder genutzt
  let dbp=null,lastOk=true,onStatus=()=>{};
  const idb=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error)}}));
  const tx=async(mode,fn)=>{const d=await idb();return new Promise((res,rej)=>{const t=d.transaction(ST,mode),s=t.objectStore(ST),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
  const mediaPut=(id,blob)=>tx("readwrite",s=>s.put(blob,id));
  const mediaGet=id=>tx("readonly",s=>s.get(id));
  const mediaDel=id=>tx("readwrite",s=>s.delete(id));
  const mediaKeys=()=>tx("readonly",s=>s.getAllKeys());
  const mediaClear=()=>tx("readwrite",s=>s.clear());
  const lsKeys=()=>{const k=[];for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(n&&n.startsWith(PFX))k.push(n)}return k};
  const lsGet=(k,def)=>{try{const v=localStorage.getItem(PFX+k);return v==null?def:JSON.parse(v)}catch(e){return def}};
  const lsSet=(k,v)=>{try{localStorage.setItem(PFX+k,JSON.stringify(v));lastOk=true;onStatus(true);return true}catch(e){lastOk=false;onStatus(false);return false}};
  const toB64=b=>typeof b==="string"?Promise.resolve(b):new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
  const fromB64=async u=>{const m=/^data:([^;,]*)(;base64)?,(.*)$/s.exec(u);if(!m)throw new Error("bad data url");const bin=m[2]?atob(m[3]):decodeURIComponent(m[3]),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m[1]||"application/octet-stream"})};
  async function exportAll(withMedia=true){const ls={};lsKeys().forEach(k=>ls[k]=localStorage.getItem(k));const media={};
    if(withMedia){try{for(const k of await mediaKeys()){const b=await mediaGet(k);if(b)media[k]=await toB64(b)}}catch(e){}}
    return {app:"spielebox",format:1,exported:new Date().toISOString(),ls,media}}
  /* Sicherung vor dem Einlesen prüfen: nur Text-Werte unter eigenem Präfix, Medien nur als data:-URL mit harmlosem Schlüssel */
  const okBackup=o=>!!o&&typeof o==="object"&&o.app==="spielebox"&&!!o.ls&&typeof o.ls==="object"&&!Array.isArray(o.ls)&&Object.keys(o.ls).some(k=>k.startsWith(PFX))&&Object.entries(o.ls).every(([k,v])=>!k.startsWith(PFX)||typeof v==="string")
    &&(o.media==null||(typeof o.media==="object"&&Object.entries(o.media).every(([k,v])=>/^[\w-]{1,64}$/.test(k)&&typeof v==="string"&&v.startsWith("data:"))));
  async function importAll(o){if(!okBackup(o))throw new Error("Keine gültige Spielebox-Sicherung.");
    lsKeys().forEach(k=>localStorage.removeItem(k));Object.entries(o.ls).forEach(([k,v])=>{if(k.startsWith(PFX)&&typeof v==="string")localStorage.setItem(k,v)});
    if(o.media){for(const [k,v] of Object.entries(o.media)){try{await mediaPut(k,await fromB64(v))}catch(e){}}}}
  async function resetAll(){lsKeys().forEach(k=>localStorage.removeItem(k));try{await mediaClear()}catch(e){}}
  async function status(){const o={persistent:null,usage:null,quota:null,ok:lastOk};try{if(navigator.storage){if(navigator.storage.persisted)o.persistent=await navigator.storage.persisted();if(navigator.storage.estimate){const e=await navigator.storage.estimate();o.usage=e.usage;o.quota=e.quota}}}catch(e){}return o}
  async function persist(){try{return navigator.storage&&navigator.storage.persist?await navigator.storage.persist():false}catch(e){return false}}
  return {lsOk:v=>{lastOk=v;onStatus(v)},PFX,lsGet,lsSet,mediaPut,mediaGet,mediaDel,mediaKeys,exportAll,importAll,resetAll,status,persist,toB64,setStatusHandler:f=>{onStatus=f}};
})();
