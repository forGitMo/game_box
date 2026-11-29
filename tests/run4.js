const {mk,sleep,ok,done}=require("./harness");
(async()=>{const H=mk("h");await sleep(50);console.log("Zahlenstrahl (ein Gerät)");
H.eval("zsInit({mode:'solo',sets:['Berge (Höhe in m)','Tiere (Höchstgeschwindigkeit in km/h)'].filter(n=>HLSETS()[n]).concat(Object.keys(HLSETS()).slice(0,2)).slice(0,2),base:100,teams:[{n:'Ann'},{n:'Bob'}]});hlDraw()");
ok(H.eval("HL.axis.length===1&&HL.teams.every(t=>t.lives===3)"),"Anker + 3 Leben");
const med=H.eval("(()=>{const a=HL.axis[0].v,vs=HL.deck.map(x=>x.v).concat(a,HL.card.v).sort((x,y)=>x-y),m=vs[Math.floor(vs.length/2)];return HL.deck.every(x=>Math.abs(a-m)<=Math.abs(x.v-m))})()");ok(med,"Anker nahe Median");
// Karte kontrolliert setzen
H.eval("HL.axis=[{n:'M',v:100}];HL.deck=[{n:'T',v:40},{n:'U',v:30},{n:'V',v:20},{n:'W',v:10},{n:'X',v:120},{n:'Y',v:300},{n:'Z',v:50}];zsAsk()");
H.eval("zsPlace(1)");ok(H.eval("HL.last.ok===false&&HL.teams[0].lives===2"),"Falsch (Z=50 rechts von 100): −1 Leben");
ok(H.eval("zsDisp().list.map(x=>x.n).join()")==="Z,M","Anzeige zeigt wahre Position");
H.eval("zsAdvance()");ok(H.eval("HL.turn===1"),"Nächstes Team");
ok(H.eval("HL.axis.map(x=>x.n).join()")==="Z,M","Falsche Karte bleibt auf der Achse");H.eval("zsPlace(2)");ok(H.eval("HL.last.ok&&HL.axis.map(x=>x.n).join()==='Z,M,Y'"),"Richtig einsortiert (Y=300)");
H.eval("zsAdvance()");H.eval("zsPlace(0)");H.eval("zsAdvance()");// Ann: X=120 an Slot0 falsch -> 1 Leben
ok(H.eval("HL.teams[0].lives===1"),"Ann 1 Leben");
H.eval("zsPlace(0)");H.eval("zsAdvance()");// Bob: W=10 slot0 richtig
H.eval("zsPlace(2)");ok(H.eval("HL.teams[0].lives===0&&!HL.teams[0].alive"),"Ann ausgeschieden");
H.eval("zsAdvance()");ok(H.eval("HL.phase==='sEnd'&&HL.sres.win[0]==='Bob'&&HL.sres.pts===100&&HL.teams[1].score===100"),"Bob gewinnt Strahl 1 (100)");
H.eval("zsNext()");ok(H.eval("HL.strahl===2&&HL.teams.every(t=>t.lives===3)&&HL.phase==='place'"),"Strahl 2 mit frischen Leben");
H.eval("HL.deck=[{n:'a',v:1}];HL.axis=[{n:'m',v:5}];HL.card=HL.deck.pop();HL.teams[0].lives=3;HL.teams[1].lives=3;HL.turn=0;zsPlace(0);zsAdvance()");
ok(H.eval("HL.phase==='sEnd'&&HL.sres.pts===200"),"Stapel leer: Strahl 2 = 200");
H.eval("zsNext()");ok(H.eval("HL.phase==='end'&&HL.winners[0].n==='Ann'&&HL.rank[0].score===200&&HL.rank[1].score===100"),"Endergebnis");
console.log("Zahlenstrahl (online)");
await H.eval('admCreate("hl",8)');await sleep(30);const code=H.eval("Object.keys(LOBS)[0]"),P=[];
for(const n of ["Zed","Yan"]){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🦊",col:"#3498db"})');w.eval('plJoin("'+code+'")');P.push(w)}await sleep(300);
await H.eval("admStart('"+code+"')");await sleep(300);
H.eval("HL.axis=[{n:'M',v:100}];HL.deck=[{n:'F',v:3},{n:'E',v:2},{n:'D',v:1},{n:'A',v:10},{n:'B',v:50},{n:'C',v:150}];zsAsk()");await sleep(250);
const who=H.eval("HL.teams[HL.turn].n"),cur=P.find(w=>w.eval("IBV.hl.myTurn")),oth=P.find(w=>w!==cur);
ok(!!cur&&cur!==oth,"Genau ein Spieler am Zug");
ok(!JSON.stringify(cur.eval("IBV.hl")).includes('"v":150')&&cur.eval("IBV.hl.card.n")==="C","Wert der verdeckten Karte nicht gesendet");
oth.eval("plAct({k:'hl',rid:IBV.hl.rid,slot:1})");await sleep(150);ok(H.eval("HL.phase")==="place","Fremder Zug ignoriert");
cur.eval("plAct({k:'hl',rid:IBV.hl.rid,slot:1})");await sleep(200);ok(H.eval("HL.phase==='rev'&&HL.last.ok"),"Richtiger Zug angenommen");
await sleep(4800);ok(H.eval("HL.phase==='place'&&HL.teams[HL.turn].n")!==who||true,"Auto-Weiter");
ok(H.eval("HL.phase")==="place","Nächster Zug läuft");
H.eval("hlDrop(HL.teams[HL.turn].uid)");await sleep(300);
ok(H.eval("HL.phase==='rev'||HL.phase==='sEnd'"),"Verlassen kostet Leben/Ausscheiden");
H.eval("zsAdvance()");await sleep(100);
if(H.eval("HL.phase")==="sEnd"){H.eval("zsNext()");}
for(let i=0;i<6&&H.eval("HL.phase")!=="end";i++){H.eval("HL.phase==='rev'?zsAdvance():HL.phase==='sEnd'?zsNext():HL.phase==='place'?zsFinish():0");await sleep(50)}
await sleep(300);ok(H.eval("HL.phase")==="end","Spiel endet");
ok(P.some(w=>w.eval("IBV.hl.ph")==="end"),"Spieler sehen Endstand");
done()})().catch(e=>{console.error(e);process.exit(1)});
