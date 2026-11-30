/* Würfelreise und Higher or Lower: Spiel läuft nach Neuladen des Spielleiters weiter */
const {mk,sleep,NET,ok,done}=require("./harness");
async function lobby(H,g,names){await H.eval('admCreate("'+g+'",8)');await sleep(30);const code=H.eval("Object.keys(LOBS).find(c=>LOBS[c].game==='"+g+"')"),P={};
  for(const n of names){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🦊",col:"#3498db"})');w.eval('plJoin("'+code+'")');P[n]=w}await sleep(300);return{code,P}}
async function reload(H,code,name){await sleep(400);const ls={};for(let i=0;i<H.localStorage.length;i++){const k=H.localStorage.key(i);ls[k]=H.localStorage.getItem(k)}
  NET.peers["spielebox-"+code.toLowerCase()].destroy();await sleep(100);const H2=mk(name);for(const k in ls)H2.localStorage.setItem(k,ls[k]);H2.eval("drawHub()");return H2}
const gs=(H,c)=>H.eval("JSON.stringify((Store.lsGet('-gsave',{})['"+c+"']||{}).s||null)");
(async()=>{
console.log("Würfelreise: Fortsetzen nach Neuladen (Minispiel läuft)");
let H=mk("host");await sleep(50);let {code,P}=await lobby(H,"wr",["Ana","Ben","Cem"]);const W=Object.values(P);
await H.eval("admStart('"+code+"')");await sleep(200);
H.eval("RS.players.forEach((p,j)=>p.pos=[4,9,13][j]);RS.turn=1;RS.die=3;wrMiniStart('q');Object.assign(RS.mini,{q:'Testfrage?',a:'Grün',k:'mc',opts:['Grün','Rot','Blau'],ci:0});wrPush()");await sleep(150);
const pn=i=>H.eval("RS.players["+i+"].n");const names=[0,1,2].map(pn);
P[names[0]].eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:0})");await sleep(150);
ok(H.eval("Object.keys(RS.mini.ans).length")===1,"Eine Antwort vor dem Neuladen");
ok(JSON.parse(gs(H,code)).phase==="mini","Spielstand gespeichert");
const before=H.eval("JSON.stringify({p:RS.players.map(p=>[p.n,p.pos]),turn:RS.turn,q:RS.mini.q,ans:RS.mini.ans,eid:RS.eid})"),rid0=H.eval("RS.rid");
let H2=await reload(H,code,"host2");
ok(H2.document.getElementById("hubBody").textContent.includes("Würfelreise-Runde wird fortgesetzt"),"Hub kündigt Fortsetzung an");
await H2.eval("restoreHost('"+code+"')");await sleep(9000);
ok(!!H2.eval("RS")&&!H2.document.getElementById("wr").hidden,"Würfelreise-Ansicht wiederhergestellt");
ok(H2.eval("JSON.stringify({p:RS.players.map(p=>[p.n,p.pos]),turn:RS.turn,q:RS.mini.q,ans:RS.mini.ans,eid:RS.eid})")===before,"Positionen, Zug, Frage und Antworten identisch");
ok(H2.eval("RS.phase==='mini'&&RS.rid>"+rid0+"&&!!RS.tm"),"Minispiel läuft weiter, Timer neu gestartet");
ok(H2.eval("LOBS['"+code+"'].status")==="running","Lobby-Status bleibt „läuft“");
ok(W.every(w=>w.eval("NETST==='online'&&!!IBV&&!!IBV.wr&&IBV.wr.ph==='mini'&&IBV.wr.mini.q==='Testfrage?'")),"Alle Handys haben die Frage wieder");
ok(P[names[0]].eval("IBV.wr.mini.mine===0")&&P[names[1]].eval("IBV.wr.mini.mine===null"),"Gesendete Antwort bleibt erhalten");
P[names[1]].eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:0})");P[names[2]].eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:2})");await sleep(200);
ok(H2.eval("RS.phase==='rev'&&RS.players.map(p=>p.pos).join()==='6,12,13'"),"Auswertung nach dem Neuladen korrekt");
H2.eval("wrMiniDone()");ok(H2.eval("RS.phase==='roll'&&RS.turn===2"),"Nächster Spieler ist dran");

console.log("Würfelreise: Fortsetzen nach Neuladen (Würfeln)");
const p2=H2.eval("RS.players.map(p=>p.pos).join()");
const H3=await reload(H2,code,"host3");await H3.eval("restoreHost('"+code+"')");await sleep(9000);
ok(H3.eval("RS.phase==='roll'&&RS.turn===2&&RS.players.map(p=>p.pos).join()")===p2,"Würfelphase wiederhergestellt");
const cur=W.find(w=>w.eval("IBV.wr.myTurn"));ok(!!cur&&cur.name===names[2],"Richtiger Spieler am Zug");
cur.eval("go('pl');plDraw()");ok(!!cur.document.querySelector(".wrroll")&&!cur.document.querySelector(".wrroll").disabled,"Würfelknopf ist aktiv");
cur.eval("plAct({k:'wr',a:'roll',rid:IBV.wr.rid})");await sleep(200);ok(H3.eval("RS.die>=1&&RS.players[2].pos>13"),"Würfeln vom Handy klappt");
H3.eval("RS.phase='roll';RS.players.forEach((p,j)=>p.pos=[38,0,0][j]);RS.turn=0;wrRoll(6)");await sleep(300);
ok(H3.eval("RS.phase==='end'")&&gs(H3,code)==="null","Spielende löscht Spielstand");
ok(W.every(w=>w.eval("pst().wr&&pst().wr.g===1")),"Statistik nach Fortsetzen gespeichert");
H3.eval("wrStart('"+code+"')");await sleep(200);ok(gs(H3,code)!=="null","Neue Reise wird wieder gespeichert");
H3.eval("admReset('"+code+"')");await sleep(50);ok(gs(H3,code)==="null","Zurücksetzen löscht Spielstand");

console.log("Higher or Lower: Fortsetzen nach Neuladen");
H=mk("hhost");await sleep(50);({code,P}=await lobby(H,"hl",["Dora","Emil"]));const Q=Object.values(P);
await H.eval("admStart('"+code+"')");await sleep(300);
let c1=Q.find(w=>w.eval("IBV.hl.myTurn"));
const right=H.eval("(()=>{const c=HL.deck[0],ax=HL.axis;let i=0;while(i<ax.length&&ax[i].v<c.v)i++;return JSON.stringify([i,c.n])})()");
c1.eval("plAct({k:'hl',rid:IBV.hl.rid,slot:"+JSON.parse(right)[0]+",name:"+JSON.stringify(JSON.parse(right)[1])+"})");await sleep(200);
ok(H.eval("HL.phase==='rev'&&HL.last.ok&&HL.axis.length===2"),"Erster Zug richtig");
H.eval("zsAdvance()");await sleep(100);
c1=Q.find(w=>w.eval("IBV.hl.myTurn"));c1.eval("plAct({k:'hl',rid:IBV.hl.rid,slot:-5,name:'gibtsnicht'})");await sleep(200);
ok(H.eval("HL.phase==='rev'&&!HL.last.ok"),"Zweiter Zug falsch");H.eval("zsAdvance()");await sleep(100);
const hsnap=X=>X.eval("JSON.stringify({t:HL.teams.map(t=>[t.n,t.lives,t.ok,t.score]),ax:HL.axis.map(x=>x.n),deck:HL.deck.map(x=>x.n).sort(),turn:HL.turn,strahl:HL.strahl,set:HL.set,eid:HL.eid})");
const hb=hsnap(H),hr=H.eval("HL.rid");
ok(JSON.parse(gs(H,code)).phase==="place","Spielstand gespeichert");
let G=await reload(H,code,"hhost2");
ok(G.document.getElementById("hubBody").textContent.includes("Higher or Lower-Runde wird fortgesetzt"),"Hub kündigt Fortsetzung an");
await G.eval("restoreHost('"+code+"')");await sleep(9000);
ok(!!G.eval("HL")&&!G.document.getElementById("hl").hidden&&G.eval("HL.phase==='place'&&HL.rid>"+hr),"Higher-or-Lower-Ansicht wiederhergestellt");
ok(hsnap(G)===hb,"Achse, Deck, Leben, Punkte und Zug identisch");
ok(Q.every(w=>w.eval("NETST==='online'&&!!IBV&&!!IBV.hl&&IBV.hl.ph==='place'&&IBV.hl.axis.length===2")),"Alle Handys haben den Zahlenstrahl wieder");
c1=Q.find(w=>w.eval("IBV.hl.myTurn"));ok(Q.filter(w=>w.eval("IBV.hl.myTurn")).length===1&&c1.name===G.eval("HL.teams[HL.turn].n"),"Richtiger Spieler am Zug");
const r2=JSON.parse(G.eval("(()=>{const c=HL.deck[0],ax=HL.axis;let i=0;while(i<ax.length&&ax[i].v<c.v)i++;return JSON.stringify([i,c.n])})()"));
c1.eval("plAct({k:'hl',rid:IBV.hl.rid,slot:"+r2[0]+",name:"+JSON.stringify(r2[1])+"})");await sleep(200);
ok(G.eval("HL.phase==='rev'&&HL.last.ok&&HL.axis.length===3"),"Zug nach dem Neuladen angenommen");
console.log("Higher or Lower: Neuladen während der Auflösung");
const G2=await reload(G,code,"hhost3");await G2.eval("restoreHost('"+code+"')");await sleep(9000);
ok(G2.eval("HL.phase")==="place"&&G2.eval("HL.axis.length===3"),"Auflösung läuft nach dem Neuladen automatisch weiter");
G2.eval("zsFinish()");await sleep(300);ok(gs(G2,code)==="null","Spielende löscht Spielstand");
ok(Q.every(w=>w.eval("pst().hl&&pst().hl.g===1")),"Statistik gespeichert");
console.log("Ohne Spielstand: Hinweis auf Neustart");
H=mk("x");await sleep(50);H.localStorage.setItem(H.eval("Store.PFX")+"-hostsave",JSON.stringify({ZZZZ:{game:"wr",max:8,status:"running",members:{},settings:{}}}));H.eval("drawHub()");
ok(H.document.getElementById("hubBody").textContent.includes("Würfelreise-Runde muss neu gestartet werden"),"Hub sagt ehrlich, dass neu gestartet werden muss");
done()})().catch(e=>{console.error(e);process.exit(1)});
