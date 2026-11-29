const {mk,sleep,NET,ok,done}=require("./harness");
(async()=>{
const H=mk("host");await sleep(50);
console.log("Start & Persistenz");
ok(H.eval("typeof Store==='object'&&typeof Net==='object'"),"Module geladen");
ok(!H.document.getElementById("hub").hidden,"Hub sichtbar");
H.eval('Store.lsSet("-probe",{a:1})');ok(H.eval('Store.lsGet("-probe").a')===1,"localStorage-Wrapper");
await H.eval('Store.mediaPut("t1","data:text/plain;base64,YWJj")');ok((await H.eval('Store.mediaGet("t1")'))!=null,"IndexedDB Medien");
const ex=await H.eval("Store.exportAll(true)");ok(ex.app==="spielebox"&&ex.media.t1,"Export enthält Medien");
await H.eval("Store.resetAll()");ok(H.eval('Store.lsGet("-probe",null)')===null,"Reset löscht");
await H.eval("(o=>Store.importAll(o))("+JSON.stringify(ex)+")");ok(H.eval('Store.lsGet("-probe").a')===1&&!!(await H.eval('Store.mediaGet("t1")')),"Import stellt wieder her");

console.log("Werwolf-Lobby");
await H.eval('admCreate("ww",8)');await sleep(30);
const code=H.eval("Object.keys(LOBS)[0]");ok(/^[A-Z2-9]{6}$/.test(code),"Lobby-Code "+code);
const names=["Anna","Ben","Cleo","Dan","Eva"],P=[];
for(const n of names){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🦊",col:"#3498db"})');w.eval("go('pl')");w.eval('plJoin("'+code+'")');P.push(w)}
await sleep(300);
ok(H.eval("Object.keys(LOBS['"+code+"'].members).length")===5,"5 Spieler in Lobby");
ok(P.every(w=>w.eval("IBV&&IBV.lob&&IBV.lob.members.length")===5),"Alle sehen 5 Mitglieder");
// doppelter Name
const d=mk("Anna2");d.eval('Store.lsSet("-profile",{name:"Anna",av:"🦊",col:"#3498db"})');d.eval('plJoin("'+code+'")');await sleep(250);
ok(H.eval("Object.values(LOBS['"+code+"'].members).map(m=>m.n).includes('Anna 2')"),"Doppelter Name wird eindeutig");
// kick + ban
const duid=d.eval("GID");H.eval("removeMember('"+code+"','"+duid+"','kick')");await sleep(900);
ok(!H.eval("'"+duid+"' in LOBS['"+code+"'].members"),"Spieler entfernt");
d.eval('plJoin("'+code+'")');await sleep(1800);
ok(!H.eval("'"+duid+"' in LOBS['"+code+"'].members"),"Gesperrter kann nicht erneut beitreten");
d.eval("leaveNet(false)");
H.eval("LOBS['"+code+"'].settings.cnt={Werwolf:2,Seherin:1,Hexe:1,Jäger:0,Amor:0}");
await H.eval("admStart('"+code+"')");await sleep(300);
const roles=H.eval("W.p.map(p=>[p.n,p.r])");
ok(P.every((w,i)=>{const r=roles.find(x=>x[0]===names[i])[1];return w.eval("IBV.role.role")===r}),"Jeder Spieler sieht seine eigene Rolle");
let leak=false;P.forEach((w,i)=>{const j=JSON.stringify(w.eval("IBV"));const me=roles.find(x=>x[0]===names[i])[1];
  roles.forEach(([n,r])=>{if(n!==names[i]&&j.includes('"'+n+': '+r))leak=true});
  // Rollen anderer dürfen nicht als Rolle auftauchen; Mitwölfe nur Namen
  if(me!=="Werwolf"&&(w.eval("IBV.role.mates")||[]).length)leak=true});
ok(!leak,"Keine fremden Rollen im Spielerzustand");
const wolves=roles.filter(r=>r[1]==="Werwolf").map(r=>r[0]);
ok(P.every((w,i)=>wolves.includes(names[i])?(w.eval("IBV.role.mates").length===wolves.length-1):true),"Werwölfe kennen sich");
// Spiel durchspielen
let steps=0;
while(!H.eval("W.over")&&steps++<200){
  const aw=H.eval("!!W.aw");
  if(aw){let did=false;for(let i=0;i<P.length;i++){const a=P[i].eval("IBV&&IBV.ask&&!(IBV.stat&&!IBV.stat.alive.includes(IBV.role.n))?IBV.ask:null");if(a){P[i].eval("plAct({k:'act',id:"+a.id+",i:0})");did=true;await sleep(60)}}
    if(!did){ // Spielleiter klickt ersatzweise
      H.eval("(()=>{const a=W.aw;a.opts[0].cb()})()");await sleep(30)}}
  else{H.eval("(()=>{const b=(W.last.btns||[])[0];b&&b.cb()})()");await sleep(30)}
  await sleep(40)}
ok(H.eval("W.over"),"Spiel endet mit Ergebnis: "+H.eval("W.last.title"));
await sleep(400);
ok(P.every(w=>w.eval("!!(IBV&&IBV.end)")),"Alle erhalten Spielende");
ok(P.every(w=>w.eval("pst().ww.g")===1),"Statistik lokal gespeichert (1 Spiel)");
const wins=P.map(w=>w.eval("pst().ww.w"));ok(wins.some(x=>x===1)&&wins.some(x=>x===0),"Sieger/Verlierer unterschiedlich: "+wins.join(","));
// Wiederverbinden
console.log("Verbindung");
const pid=P[0].eval("GID");NET.drop("spielebox-"+code.toLowerCase());await sleep(100);
ok(H.eval("OFF.has('"+pid+"')"),"Host erkennt Offline-Spieler");
await sleep(3500);
ok(!H.eval("OFF.has('"+pid+"')")&&P[0].eval("NETST")==="online","Spieler verbindet sich automatisch neu");
P.forEach(w=>w.eval("leaveNet(false)"));H.eval("admClose('"+code+"')");await sleep(50);

console.log("Jeopardy-Lobby");
await H.eval('admCreate("jeo",8)');await sleep(30);const c2=H.eval("Object.keys(LOBS)[0]");
const J=[];for(const n of ["Jo","Kim"]){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🐸",col:"#e74c3c"})');w.eval('plJoin("'+c2+'")');J.push(w)}
await sleep(300);await H.eval("admStart('"+c2+"')");await sleep(200);
ok(H.eval("JL&&teams.length")===2,"Teams aus Spielern erzeugt");
await H.eval("openClue(0,0)");await sleep(250);
ok(J.every(w=>w.eval("IBV.jeo.ph")==="q"),"Frage erscheint bei Spielern");
ok(!J[0].eval("JSON.stringify(IBV.jeo)").includes(H.eval("cfg.cats[0].q[0][1]")),"Antwort nicht vor Aufdeckung gesendet");
J[1].eval("plAct({k:'buzz',cid:IBV.jeo.cid})");J[0].eval("plAct({k:'buzz',cid:IBV.jeo.cid})");await sleep(250);
ok(H.eval("JL.buzz.length")===2&&H.eval("active")===H.eval("JL.teamOf[JL.buzz[0]]"),"Erster Buzzer gewinnt");
ok(H.eval("document.getElementById('buzzMsg').textContent").includes("zuerst"),"Buzzer-Anzeige");
H.eval("document.getElementById('show').click()");await sleep(200);
ok(J[0].eval("IBV.jeo.ph")==="rev","Antwort wird aufgedeckt");
H.eval("teams[0].score=2100;jScored(teams[0],false);drawTeams()");
await H.eval("document.getElementById('win').onclick()");await sleep(300);
ok(J[0].eval("pst().jeo.g")===1&&J[1].eval("pst().jeo.g")===1,"Jeopardy-Ergebnis lokal gespeichert");
ok(J.some(w=>w.eval("pst().ach.god")),"Erfolg Quiz-Gott vergeben");
console.log("Offline-Lobby");
const O=mk("off");ok(await O.eval("(async()=>{const h=await Net.host('ZZZZZZ',{onMsg(){},onStatus(){}},{offline:true});h.close();return true})()"),"Host ohne Vermittler startet");
done()})().catch(e=>{console.error(e);process.exit(1)});
