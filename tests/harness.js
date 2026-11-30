const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path");
const {indexedDB:FIDB,IDBKeyRange}=require("fake-indexeddb");const _F=require("fake-indexeddb/lib/FDBFactory");const FDBFactory=_F.default||_F;
const SITE=fs.existsSync(path.join(__dirname,"..","index.html"))?path.join(__dirname,".."):path.join(__dirname,"..","site");
const NET={peers:{},drop(id){const p=NET.peers[id];if(p)p.conns.slice().forEach(c=>c.close())}};
let rnd=0;
class Conn{constructor(peer){this.peer=peer;this.L={};this.open=false;this.other=null;peer.conns.push(this)}
  on(e,f){(this.L[e]=this.L[e]||[]).push(f)}emit(e,a){(this.L[e]||[]).slice().forEach(f=>f(a))}
  send(x){if(!this.open)throw new Error("closed");const o=this.other,d=JSON.parse(JSON.stringify(x));setTimeout(()=>{if(o&&o.open)o.emit("data",d)},0)}
  close(){if(!this.open)return;this.open=false;const o=this.other;this.emit("close");if(o&&o.open){o.open=false;setTimeout(()=>o.emit("close"),0)}}}
class Peer{constructor(id){this.id=id||"anon"+(++rnd);this.L={};this.open=false;this.destroyed=false;this.conns=[];
  setTimeout(()=>{if(NET.peers[this.id]){this.emit("error",{type:"unavailable-id"});return}NET.peers[this.id]=this;this.open=true;this.emit("open",this.id)},0)}
  on(e,f){(this.L[e]=this.L[e]||[]).push(f)}emit(e,a){(this.L[e]||[]).slice().forEach(f=>f(a))}
  connect(id){const a=new Conn(this),t=NET.peers[id];if(!t){setTimeout(()=>this.emit("error",{type:"peer-unavailable"}),0);return a}
    const b=new Conn(t);a.other=b;b.other=a;setTimeout(()=>{a.open=b.open=true;t.emit("connection",b);a.emit("open");b.emit("open")},0);return a}
  destroy(){this.destroyed=true;this.conns.slice().forEach(c=>c.close());delete NET.peers[this.id];this.open=false}reconnect(){}}
function mk(name){const dom=new JSDOM(fs.readFileSync(path.join(SITE,"index.html"),"utf8").replace(/<script src[^>]*><\/script>/g,"").replace(/<link rel="preload"[^>]*>/,"").replace(/<link rel="stylesheet"[^>]*>/,""),{runScripts:"dangerously",url:"http://localhost/",pretendToBeVisual:true});
  const w=dom.window;w.indexedDB=new FDBFactory();w.IDBKeyRange=IDBKeyRange;w.Peer=Peer;w.scrollTo=()=>{};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.onclose&&this.onclose()};
  w.HTMLElement.prototype.showPopover=function(){};w.HTMLElement.prototype.hidePopover=function(){};
  w.matchMedia=()=>({matches:true});w.speechSynthesis={speak(){},getVoices:()=>[]};w.SpeechSynthesisUtterance=function(){};w.URL.createObjectURL=()=>"blob:x";
  w.addEventListener("error",e=>{console.log("["+name+"] ERR",e.message)});
  for(const f of ["js/vendor/qrcode.js","js/storage.js","js/net.js","js/app.js","js/hl.js","js/wr.js","js/wl.js"]){const sc=w.document.createElement("script");sc.textContent=fs.readFileSync(path.join(SITE,f),"utf8");w.document.body.append(sc)}
  w.eval("ask=async()=>true");w.name=name;return w}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{console.log((c?"  ✔ ":"  ✘ ")+m);if(!c)fails++};
module.exports={mk,sleep,NET,ok,done:()=>{console.log(fails?"\n"+fails+" FEHLER":"\nALLE TESTS BESTANDEN");process.exit(fails?1:0)}};
