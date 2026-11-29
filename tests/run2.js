const {mk,sleep,NET,ok,done}=require("./harness");
async function lobby(H,game,names,setup){await H.eval('admCreate("'+game+'",12)');await sleep(30);const code=H.eval("Object.keys(LOBS)[0]"),P=[];
  for(const n of names){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🦊",col:"#3498db"})');w.eval('plJoin("'+code+'")');P.push(w)}await sleep(300);if(setup)setup(code);return{code,P}}
async function play(H,P,names,max=300){let steps=0;while(!H.eval("W.over")&&steps++<max){
  if(H.eval("!!W.aw")){let did=false;for(let i=0;i<P.length;i++){const a=P[i].eval("IBV&&IBV.ask&&!(IBV.stat&&!IBV.stat.alive.includes(IBV.role.n))?IBV.ask:null");if(a){const k=Math.floor(Math.random()*a.opts.length);P[i].eval("plAct({k:'act',id:"+a.id+",i:"+k+"})");did=true;await sleep(50)}}
    if(!did){H.eval("W.aw.opts[0].cb()");await sleep(30)}}else{H.eval("(()=>{const b=(W.last.btns||[])[0];b&&b.cb()})()");await sleep(25)}await sleep(30)}
  return H.eval("!!W.over")}
(async()=>{
const H=mk("host");await sleep(50);
console.log("Neue Rollen");
const names=["A1","B2","C3","D4","E5","F6"];
let {code,P}=await lobby(H,"ww",names,c=>H.eval("LOBS['"+c+"'].settings.cnt={Werwolf:1,Urwolf:1,Seherin:1,Hexe:0,Jäger:0,Amor:0,Beschützer:1,Mädchen:1,Bürgermeister:1,Dieb:0};LOBS['"+c+"'].settings.disc=60"));
await H.eval("admStart('"+code+"')");await sleep(300);
const roles=H.eval("W.p.map(p=>p.r)").sort().join(",");ok(roles==="Beschützer,Bürgermeister,Mädchen,Seherin,Urwolf,Werwolf","Rollen wie konfiguriert: "+roles);
ok(P.every(w=>!!w.eval("IBV.role.role")),"Alle haben eine Rolle");
const wolves=H.eval("W.p.filter(isWolf).map(p=>p.n)");ok(wolves.length===2&&P.filter(w=>wolves.includes(w.name)).every(w=>w.eval("IBV.role.mates").length===1),"Werwolf und Urwolf kennen sich");
ok(await play(H,P,names),"Spiel mit Urwolf/Beschützer/Mädchen/Bürgermeister läuft bis zum Ende: "+H.eval("W.last.title"));
await sleep(300);ok(P.every(w=>w.eval("!!(IBV&&IBV.end)")),"Alle erhalten Ende");
// neue Runde
await H.eval("W.last.btns[0].cb()");await sleep(400);ok(H.eval("W&&W.started&&!W.over")&&P.every(w=>!!w.eval("IBV.role&&!IBV.end")),"Neue Runde mit gleichen Spielern");
// Spielleiterwerkzeuge
const v=H.eval("W.p.find(p=>p.alive).n");H.eval("wsKill(W.p.find(p=>p.n==='"+v+"'))");await sleep(200);ok(!H.eval("W.p.find(p=>p.n==='"+v+"').alive")||H.eval("W.over"),"Spielleiter kann töten");
if(!H.eval("W.over")){H.eval("wsRevive(W.p.find(p=>p.n==='"+v+"'))");ok(H.eval("W.p.find(p=>p.n==='"+v+"').alive"),"Spielleiter kann wiederbeleben");
 H.eval("wsRole(W.p[0],'Dorfbewohner')");ok(H.eval("W.p[0].r")==="Dorfbewohner","Rolle ändern");
 H.eval("W.paused=true;paint(W.last)");await sleep(200);ok(P.some(w=>w.eval("IBV.stat&&IBV.stat.paused")),"Pause erreicht Spieler");
 H.eval("W.paused=false;paint(W.last)")}
P.forEach(w=>w.eval("leaveNet(false)"));H.eval("admClose('"+code+"')");await sleep(100);

console.log("Dieb");
({code,P}=await lobby(H,"ww",["T1","T2","T3","T4","T5"],c=>H.eval("LOBS['"+c+"'].settings.cnt={Werwolf:1,Urwolf:0,Seherin:1,Hexe:0,Jäger:0,Amor:0,Beschützer:0,Mädchen:0,Bürgermeister:0,Dieb:1}")));
await H.eval("admStart('"+code+"')");await sleep(300);
ok(H.eval("W.center.length")===2&&H.eval("W.p.filter(p=>p.r==='Dieb').length")===1,"Dieb + 2 Mittelkarten");
ok(await play(H,P,["T1","T2","T3","T4","T5"]),"Spiel mit Dieb endet");
P.forEach(w=>w.eval("leaveNet(false)"));H.eval("admClose('"+code+"')");await sleep(100);

console.log("Jeopardy Fragetypen");
({code,P}=await lobby(H,"jeo",["Jo","Kim"]));
H.eval("cfg.cats[0].q[0][4]='mc:1|Rot|Blau|Grün';cfg.cats[0].q[0][1]='Blau';cfg.cats[0].q[1][4]='est';cfg.cats[0].q[1][1]='100';save()");
await H.eval("admStart('"+code+"')");await sleep(300);
await H.eval("openClue(0,0)");await sleep(250);
ok(P.every(w=>w.eval("IBV.jeo.ty=='mc'&&IBV.jeo.opts.length===3")),"MC-Optionen bei Spielern");
ok(!P[0].eval("JSON.stringify(IBV.jeo)").includes('"ok"'),"Richtige Option nicht vorab gesendet");
P[0].eval("plAct({k:'pick',cid:IBV.jeo.cid,i:1})");P[1].eval("plAct({k:'pick',cid:IBV.jeo.cid,i:0})");await sleep(250);
H.eval("document.getElementById('show').click()");await sleep(250);
ok(P[0].eval("IBV.jeo.mine.ok")===true&&P[1].eval("IBV.jeo.mine.ok")===false,"MC wird pro Spieler ausgewertet");
ok(H.eval("jRes().win.size")===1,"Auto-Wertung findet 1 Siegerteam");
H.eval("document.getElementById('award').querySelector('.good').click()");await sleep(100);ok(H.eval("teams.reduce((s,t)=>s+t.score,0)")===100,"Auto-Wertung vergibt Punkte");
await H.eval("openClue(0,1)");await sleep(250);
P[0].eval("plAct({k:'est',cid:IBV.jeo.cid,v:90})");P[1].eval("plAct({k:'est',cid:IBV.jeo.cid,v:130})");await sleep(250);
H.eval("document.getElementById('show').click()");await sleep(200);
ok(H.eval("jRes().lines[1]").includes(H.eval("(LOBS['"+code+"'].members[Object.keys(LOBS['"+code+"'].members)[0]]).n")),"Schätzfrage: nächster Tipp zuerst");
P.forEach(w=>w.eval("leaveNet(false)"));

console.log("Bedienung");
ok(H.eval("normCode('https://x.github.io/game_box/#j-abc234')")==="ABC234"&&H.eval("normCode(' ab c-d2 ')")==="ABCD2","Code-Eingabe normalisiert Link/Text");
await H.eval("admClose('"+code+"')");
({code,P}=await lobby(H,"ww",["R1","R2","R3","R4"]));H.eval("admOpen('"+code+"')");await sleep(50);
ok(!!H.document.querySelector("#admBody .qr svg"),"QR-Code in der Lobby");ok(H.document.querySelector("#admBody").textContent.includes("Vermittler erreichbar"),"Verbindungsstatus für Spielleiter");
console.log("Host-Wiederherstellung");
await sleep(500);const ls={};for(let i=0;i<H.localStorage.length;i++){const k=H.localStorage.key(i);ls[k]=H.localStorage.getItem(k)}
NET.peers["spielebox-"+code.toLowerCase()].destroy();await sleep(100);
const H2=mk("host2");for(const k in ls)H2.localStorage.setItem(k,ls[k]);H2.eval("drawHub()");
ok(H2.document.getElementById("hubBody").textContent.includes("wiederherstellen"),"Hub bietet Wiederherstellung an");
await H2.eval("restoreHost('"+code+"')");await sleep(9000);
ok(H2.eval("Object.keys(LOBS['"+code+"'].members).length")===4,"Lobby mit 4 Spielern wiederhergestellt");
ok(P.every(w=>w.eval("NETST==='online'&&!!IBV&&!!IBV.lob")),"Spieler verbinden sich automatisch neu");
done()})().catch(e=>{console.error(e);process.exit(1)});
