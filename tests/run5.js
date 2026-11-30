const {mk,sleep,NET,ok,done}=require("./harness");
async function lobby(H,names,setup){await H.eval('admCreate("ww",12)');await sleep(30);const code=H.eval("Object.keys(LOBS)[0]"),P=[];
  for(const n of names){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🦊",col:"#3498db"})');w.eval('plJoin("'+code+'")');P.push(w)}await sleep(300);if(setup)setup(code);return{code,P}}
async function play(H,P,max=300){let steps=0;while(!H.eval("W.over")&&steps++<max){
  if(H.eval("!!W.aw")){let did=false;for(let i=0;i<P.length;i++){const a=P[i].eval("IBV&&IBV.ask&&!(IBV.stat&&!IBV.stat.alive.includes(IBV.role.n))?IBV.ask:null");if(a){const k=Math.floor(Math.random()*a.opts.length);P[i].eval("plAct({k:'act',id:"+a.id+",i:"+k+"})");did=true;await sleep(50)}}
    if(!did){H.eval("W.aw.opts[0].cb()");await sleep(30)}}else{H.eval("(()=>{const b=(W.last.btns||[])[0];b&&b.cb()})()");await sleep(25)}await sleep(30)}
  return H.eval("!!W.over")}
async function reload(H,code,name){await sleep(400);const ls={};for(let i=0;i<H.localStorage.length;i++){const k=H.localStorage.key(i);ls[k]=H.localStorage.getItem(k)}
  NET.peers["spielebox-"+code.toLowerCase()].destroy();await sleep(100);const H2=mk(name);for(const k in ls)H2.localStorage.setItem(k,ls[k]);H2.eval("drawHub()");return H2}
const snap=H=>H.eval("JSON.stringify({p:W.p.map(p=>[p.n,p.r,p.alive,!!p.inf]),night:W.night,heal:W.heal,poison:W.poison,lov:W.lov.map(x=>x.n),v:W.v&&W.v.n})");
(async()=>{
const H=mk("host");await sleep(50);
console.log("Werwolf: Fortsetzen nach Neuladen (Nacht)");
const names=["N1","N2","N3","N4","N5","N6"];
let {code,P}=await lobby(H,names,c=>H.eval("LOBS['"+c+"'].settings.cnt={Werwolf:1,Urwolf:0,Seherin:1,Hexe:1,Jäger:1,Amor:1,Beschützer:0,Mädchen:0,Bürgermeister:0,Dieb:0}"));
await H.eval("admStart('"+code+"')");await sleep(300);
// Amor erledigen, dann bis zum Werwolf-Schritt
while(H.eval("W.ck&&W.ck.ph==='night'&&W.steps[W.s]!=='Werwolf'")){H.eval("W.aw?W.aw.opts[0].cb():(W.last.btns||[])[0].cb()");await sleep(30)}
ok(H.eval("W.steps[W.s]")==="Werwolf"&&H.eval("W.lov.length")===2,"Nacht 1 beim Werwolf-Schritt, Liebespaar gesetzt");
ok(!!H.eval("Store.lsGet('-wwsave',{})['"+code+"']"),"Rundenstand gespeichert");
const before=snap(H);
const H2=await reload(H,code,"host2");
ok(H2.document.getElementById("hubBody").textContent.includes("wird fortgesetzt"),"Hub kündigt Fortsetzung an");
await H2.eval("restoreHost('"+code+"')");await sleep(9000);
ok(!!H2.eval("W&&W.started")&&!H2.document.getElementById("ww").hidden,"Werwolf-Ansicht wiederhergestellt");
ok(snap(H2)===before,"Rollen, Leben, Tränke und Liebespaar identisch");
ok(H2.eval("LOBS['"+code+"'].status")==="running","Lobby-Status bleibt „läuft“");
ok(P.every(w=>w.eval("NETST==='online'&&!!IBV&&!!IBV.role")&&w.eval("IBV.role.role")===H2.eval("W.p.find(p=>p.n==='"+w.name+"').r")),"Spieler haben ihre Rolle wieder");
H2.eval("W.last.btns[0].cb()");await sleep(300);
ok(H2.eval("W.steps[W.s]")==="Werwolf"&&H2.eval("!!W.aw"),"Weiter beim Werwolf-Schritt");
const wolf=P.find(w=>w.name===H2.eval("W.p.find(isWolf).n"));ok(!!wolf.eval("IBV.ask"),"Werwolf bekommt die Frage erneut");
console.log("Werwolf: Fortsetzen nach Neuladen (Abstimmung)");
let g=0;while(!H2.eval("W.over")&&!(H2.eval("W.ck.ph")==="vote")&&g++<200){H2.eval("W.aw?W.aw.opts[0].cb():(W.last.btns||[])[0].cb()");await sleep(30)}
if(H2.eval("W.over"))ok(!H2.eval("Store.lsGet('-wwsave',{})['"+code+"']"),"Spielende löscht Rundenstand");
else{const b2=snap(H2);const H3=await reload(H2,code,"host3");await H3.eval("restoreHost('"+code+"')");await sleep(9000);
  ok(snap(H3)===b2&&H3.eval("W.ck.ph")==="vote","Abstimmung wiederhergestellt");
  H3.eval("W.last.btns[0].cb()");await sleep(300);ok(P.filter(w=>w.eval("IBV.stat&&IBV.stat.alive.includes(IBV.role.n)")).every(w=>!!w.eval("IBV.ask")),"Lebende Spieler können wieder abstimmen");
  ok(await play(H3,P),"Runde läuft bis zum Ende");ok(!H3.eval("Store.lsGet('-wwsave',{})['"+code+"']"),"Spielende löscht Rundenstand");
  await sleep(300);ok(P.every(w=>w.eval("pst().ww.g")===1),"Statistik nach Fortsetzen gespeichert")}
done()})().catch(e=>{console.error(e);process.exit(1)});
