const {mk,sleep,ok,done}=require("./harness");
(async()=>{const H=mk("h");await sleep(50);console.log("Würfelreise: Brett");
ok(H.eval("WR_LAYOUT.length===42&&WR_LAYOUT[0]==='S'&&WR_LAYOUT[WR_GOAL]==='Z'"),"42 Felder, Start und Ziel");
ok(H.eval("Object.entries(WR_PORT).every(([a,b])=>WR_LAYOUT[a]==='p'&&b>a&&b<WR_GOAL)&&[...WR_LAYOUT].filter(c=>c==='p').length===Object.keys(WR_PORT).length"),"Jede Abkürzung führt vorwärts");
ok(H.eval("[...WR_LAYOUT].every(c=>WR_F[c])"),"Alle Feldtypen bekannt");
ok(H.eval("(()=>{const p=wrPool(curName);return p.length>=30&&p.some(x=>x.k==='mc'&&Number.isInteger(x.ci))&&p.some(x=>x.k==='est'&&isFinite(x.v))&&p.every(x=>x.q&&x.a)})()"),"Fragenpool mit Multiple Choice und Schätzfragen");
ok(H.eval("(()=>{sets.T={rows:1,step:100,cats:[{n:'K',q:[['Bildfrage','A','img1','',''],['Textfrage','B','','','']]}]};const p=wrPool('T');delete sets.T;return p.some(x=>x.q==='Textfrage')&&!p.some(x=>x.q==='Bildfrage')})()"),"Bild-/Audiofragen werden übersprungen");

console.log("Würfelreise: online");
await H.eval('admCreate("wr",8)');await sleep(30);const code=H.eval("Object.keys(LOBS)[0]"),P={};
ok(H.eval("LOBS['"+code+"'].game==='wr'&&LOBS['"+code+"'].settings.set===curName"),"Würfelreise-Lobby erstellt");
for(const n of ["Ana","Ben","Cem"]){const w=mk(n);w.eval('Store.lsSet("-profile",{name:"'+n+'",av:"🦊",col:"#3498db"})');w.eval('plJoin("'+code+'")');P[n]=w}await sleep(300);

await H.eval("admStart('"+code+"')");await sleep(300);
ok(H.eval("RS&&RS.players.length===3&&RS.phase==='roll'&&RS.players.every(p=>p.pos===0)"),"Spiel startet mit 3 Spielern auf Start");
ok(!H.document.getElementById("wr").hidden&&H.document.querySelectorAll("#wrBody .wrc").length===42,"Spielleiter sieht das Brett");
const W=Object.values(P),cur=()=>W.find(w=>w.eval("IBV.wr&&IBV.wr.myTurn")),nm=w=>w.name;
ok(W.filter(w=>w.eval("IBV.wr.myTurn")).length===1,"Genau ein Spieler am Zug");
W.forEach(w=>{w.eval("go('pl')");w.eval("plDraw()")});
ok(cur().document.querySelector(".wrroll")&&W.filter(w=>w!==cur()).every(w=>!w.document.querySelector(".wrroll")),"Nur der Spieler am Zug hat den Würfelknopf");
ok(W.every(w=>w.document.querySelectorAll("#plBody .wrc").length===42),"Alle Spieler sehen das Brett");
const oth=W.find(w=>w!==cur());oth.eval("plAct({k:'wr',a:'roll',rid:IBV.wr.rid})");await sleep(150);ok(H.eval("RS.die")===0,"Fremdes Würfeln ignoriert");
const c0=cur(),t0=H.eval("RS.turn");c0.eval("plAct({k:'wr',a:'roll',rid:IBV.wr.rid})");await sleep(150);
ok(H.eval("RS.die>=1&&RS.die<=6"),"Würfeln vom Handy angenommen");
c0.eval("plAct({k:'wr',a:'roll',rid:IBV.wr.rid-1})");await sleep(100);ok(H.eval("RS.log.filter(l=>/würfelt [0-9]/.test(l)).length")===1,"Doppeltes Würfeln ignoriert");
/* Feldwirkungen mit festen Würfen */
const S=(i,pos,turn)=>H.eval("RS.mini=null;clearTimeout(RS.tm);RS.phase='roll';RS.players.forEach((p,j)=>p.pos="+JSON.stringify(pos)+"[j]);RS.turn="+turn);
S(0,[0,0,0],0);H.eval("wrRoll(1)");ok(H.eval("RS.players[0].pos===1&&RS.turn===1"),"Leeres Feld: nächster Spieler");
S(0,[3,0,0],0);H.eval("wrRoll(4)");ok(H.eval("RS.players[0].pos===10&&WR_LAYOUT[7]==='f'"),"⏩ Rückenwind: 7 → 10");
S(0,[14,0,0],0);H.eval("wrRoll(4)");ok(H.eval("RS.players[0].pos===15"),"⏪ Steinschlag: 18 → 15");
S(0,[10,0,0],0);H.eval("wrRoll(5)");ok(H.eval("RS.players[0].pos===22&&RS.turn===1"),"🌀 Abkürzung 15 → 22");
S(0,[10,0,0],0);H.eval("wrRoll(2)");ok(H.eval("RS.phase==='roll'&&RS.turn===0"),"🎲 Nochmal würfeln: derselbe Spieler");
/* Wolf */
S(0,[5,20,12],0);H.eval("wrRoll(4)");await sleep(150);ok(H.eval("RS.phase==='wolf'"),"🐺 Wolfsfeld");
const lander=W.find(w=>w.eval("IBV.wr.wolf!=null"));ok(!!lander&&lander.name===H.eval("RS.players[0].n")&&W.filter(w=>w.eval("IBV.wr.wolf!=null")).length===1,"Nur der Spieler am Feld wählt");
lander.eval("plAct({k:'wr',a:'wolf',rid:IBV.wr.rid,i:0})");await sleep(120);ok(H.eval("RS.phase==='wolf'"),"Sich selbst wählen geht nicht");
lander.eval("plAct({k:'wr',a:'wolf',rid:IBV.wr.rid,i:2})");await sleep(120);ok(H.eval("RS.players[2].pos===9&&RS.players[1].pos===20&&RS.phase==='roll'"),"Gewählter Spieler 3 Felder zurück");
S(0,[5,20,12],0);H.eval("wrRoll(4);wrWolf(null)");ok(H.eval("RS.players[1].pos===17"),"Automatische Wahl trifft den Führenden");
/* Quiz: Multiple Choice */
S(0,[0,0,0],0);H.eval("wrRoll(3)");await sleep(10);ok(H.eval("RS.phase==='mini'&&RS.mini.f==='q'"),"🎯 Quizfeld startet Minispiel");
H.eval("Object.assign(RS.mini,{q:'Testfrage?',a:'Grün',k:'mc',opts:['Grün','Rot','Blau'],ci:0});wrPush()");await sleep(150);
ok(W.every(w=>w.eval("IBV.wr.mini&&IBV.wr.mini.q==='Testfrage?'&&IBV.wr.mini.a===undefined&&!('ci' in IBV.wr.mini)")),"Alle bekommen die Frage, aber nicht die Lösung");
W.forEach(w=>w.eval("plDraw()"));ok(W.every(w=>w.document.querySelectorAll("#plBody .picks button").length>=3),"Antwortknöpfe auf jedem Handy");
const pn=i=>H.eval("RS.players["+i+"].n"),PW=i=>P[pn(i)];
PW(0).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:0})");PW(1).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:1})");await sleep(120);
ok(H.eval("RS.phase==='mini'&&Object.keys(RS.mini.ans).length===2"),"Wartet auf alle Antworten");
PW(1).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:0})");await sleep(80);ok(H.eval("RS.mini.ans[RS.players[1].uid]===1"),"Antwort kann nicht geändert werden");
PW(2).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:0})");await sleep(150);
ok(H.eval("RS.phase==='rev'&&RS.players.map(p=>p.pos).join()==='6,0,2'"),"Richtig +2, Spieler auf dem Feld +3, falsch bleibt stehen");
ok(PW(0).eval("IBV.wr.mini.ok===true&&IBV.wr.mini.a==='Grün'")&&PW(1).eval("IBV.wr.mini.ok===false"),"Auflösung auf den Handys");
H.eval("wrMiniDone()");ok(H.eval("RS.phase==='roll'&&RS.turn===1&&!RS.mini"),"Danach ist der Nächste dran");
/* Zahlenstrahl */
S(0,[0,0,0],0);H.eval("wrRoll(5)");ok(H.eval("RS.phase==='mini'&&RS.mini.f==='h'&&RS.mini.av!==RS.mini.bv"),"📈 Zahlenstrahl-Feld");
H.eval("Object.assign(RS.mini,{an:'A',av:10,bn:'B',bv:99});wrPush()");await sleep(150);
ok(W.every(w=>w.eval("IBV.wr.mini.bv===undefined&&IBV.wr.mini.av===10")),"Wert der neuen Karte wird nicht vorab gesendet");
PW(0).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:'lo'})");PW(1).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:'hi'})");PW(2).eval("plAct({k:'wr',a:'ans',rid:IBV.wr.rid,v:'sideways'})");await sleep(150);
ok(H.eval("RS.phase==='mini'&&!(RS.players[2].uid in RS.mini.ans)"),"Ungültige Antwort ignoriert");
H.eval("wrMiniEnd()");await sleep(120);ok(H.eval("RS.players.map(p=>p.pos).join()==='5,2,0'")&&PW(1).eval("IBV.wr.mini.bv===99"),"Höher richtig: +2, Wert danach sichtbar");
/* Schätzfrage */
S(0,[0,0,0],0);H.eval("wrMiniStart('q');Object.assign(RS.mini,{q:'Wie viele?',a:'100',k:'est',v:100});RS.mini.ans={};");
H.eval("wrAnswer(RS.players[0].uid,'80');wrAnswer(RS.players[1].uid,'110,5');wrAnswer(RS.players[2].uid,'120')");
ok(H.eval("RS.phase==='rev'&&RS.players.map(p=>p.pos).join()==='0,2,0'"),"Schätzfrage: wer am nächsten liegt, zieht vor");
/* Freie Antwort: Spielleiter bewertet */
S(0,[0,0,0],0);H.eval("wrMiniStart('q');Object.assign(RS.mini,{q:'Hauptstadt?',a:'Paris',k:''});RS.mini.ans={};");
H.eval("wrAnswer(RS.players[0].uid,'paris');wrAnswer(RS.players[1].uid,'Lyon');wrAnswer(RS.players[2].uid,'Paris')");
ok(H.eval("RS.phase==='judge'"),"Freie Antwort: Spielleiter bewertet");H.eval("wrDraw()");ok(H.document.querySelectorAll("#wrBody .wrside .wrow").length===3,"Bewertungsknöpfe für jeden Spieler");
H.eval("wrJudge(RS.players[0].uid,true);wrJudge(RS.players[2].uid,true);wrMiniPay()");ok(H.eval("RS.players.map(p=>p.pos).join()==='3,0,2'"),"Bewertete Spieler ziehen vor");
/* Ziel */
S(0,[38,0,40],0);H.eval("wrRoll(6)");await sleep(250);
ok(H.eval("RS.phase==='end'&&RS.winners.length===1&&RS.winners[0]===RS.players[0].uid&&LOBS['"+code+"'].status==='open'"),"Wer das Ziel erreicht, gewinnt");
ok(PW(0).eval("IBV.wr.end.win===true")&&PW(1).eval("IBV.wr.end.win===false&&IBV.wr.end.names[0]==="+JSON.stringify(pn(0))),"Alle sehen den Sieger");
ok(PW(0).eval("pst().wr.g===1&&pst().wr.w===1&&pst().ach.reise===1")&&PW(1).eval("pst().wr.g===1&&pst().wr.w===0"),"Statistik und Erfolg gespeichert");
/* Minispiel bringt mehrere ins Ziel */
H.eval("RS.phase='roll'");S(0,[40,40,10],0);H.eval("wrMiniStart('h');Object.assign(RS.mini,{av:1,bv:2});RS.mini.ans={};wrAnswer(RS.players[0].uid,'hi');wrAnswer(RS.players[1].uid,'hi');wrAnswer(RS.players[2].uid,'lo')");
ok(H.eval("RS.phase==='end'&&RS.winners.length===2"),"Mehrere gleichzeitig im Ziel teilen sich den Sieg");
/* Neue Runde und Spieler verlässt das Spiel */
H.eval("wrStart('"+code+"')");await sleep(200);ok(H.eval("RS.phase==='roll'&&RS.players.every(p=>p.pos===0)"),"Neue Reise mit denselben Spielern");
const leaver=H.eval("RS.players[RS.turn].n");P[leaver].eval("plSend({t:'leave'})");await sleep(250);
ok(H.eval("RS.players.length===2&&!RS.players.some(p=>p.n==="+JSON.stringify(leaver)+")&&RS.phase==='roll'"),"Wer geht, wird entfernt, der Nächste ist dran");
ok(W.filter(w=>w.name!==leaver).filter(w=>w.eval("IBV.wr.myTurn")).length===1,"Wieder genau einer am Zug");
H.eval("admReset('"+code+"')");await sleep(50);ok(H.eval("RS===null"),"Zurücksetzen beendet die Reise");
/* Animationen: Bewegungs-Ereignisse */
console.log("Würfelreise: Animationen");
{const A=mk("anim");await sleep(50);
A.eval("wrInit({code:'Z',qset:curName,players:[{uid:'a',n:'Ana',av:'🦊',col:'#e74c3c'},{uid:'b',n:'Ben',av:'🐸',col:'#3498db'}]});go('wr')");
ok(A.eval("RS.ev&&RS.ev.id===1&&RS.ev.st.length===0"),"Start-Ereignis ohne Bewegung");
A.eval("RS.players[0].pos=3;wrRoll(4)");
ok(A.eval("JSON.stringify(RS.ev.st)")==='[["Ana",3,7,"walk"],["Ana",7,10,"f"]]'&&A.eval("RS.ev.die===4&&RS.ev.fx==='f'"),"Wurf + Rückenwind als Schritte");
ok(A.eval("JSON.stringify(wrPayload(RS.players[1]).ev)===JSON.stringify(RS.ev)"),"Ereignis geht an die Handys");
A.eval("RS.phase='roll';RS.turn=0;RS.players[0].pos=10;wrRoll(5)");ok(A.eval("RS.ev.st[1][3]==='p'&&RS.ev.st[1][2]===22"),"Abkürzung als Sprung");
ok(A.document.querySelectorAll("#wrBody .wrtk").length===2&&A.document.querySelectorAll("#wrBody .wrc.nR,#wrBody .wrc.nL,#wrBody .wrc.nU").length===41,"Figuren und Pfadstücke gezeichnet");
const tk=A.eval("(()=>{const t=WRV.h.tk.Ana;return[t.style.left,t.style.top]})()"),xy=A.eval("wrXY(22)");
ok(Math.abs(parseFloat(tk[0])-(xy[0]+.5)/7*100)<.01,"Figur steht auf ihrem Feld (ohne Animation bei reduzierter Bewegung)");
A.eval("RS.phase='roll';RS.turn=0;RS.players[0].pos=39;wrRoll(2)");await sleep(20);ok(A.document.querySelector("#wrBody .wrwin")&&A.document.querySelectorAll("#wrBody .wrps").length===2,"Siegerpodest");
A.document.querySelector("#wrBody .wrwin").click();ok(!A.document.querySelector("#wrBody .wrwin"),"Podest lässt sich wegtippen");
/* Party-Regeln: Taler, Spezialwürfel, Runden-Minispiel */
console.log("Würfelreise: Taler und Runden");
A.eval("wrInit({code:'Z',qset:curName,players:[{uid:'a',n:'Ana'},{uid:'b',n:'Ben'},{uid:'c',n:'Cem'}]})");
A.eval("wrRoll(1)");ok(A.eval("RS.players[0].coins===WR_COIN&&RS.ev.c[0][1]===WR_COIN"),"Talerfeld gibt Taler");
A.eval("RS.players[1].coins=2;RS.players[1].pos=0;wrRoll(undefined,'dd')");ok(A.eval("RS.players[1].coins>=2&&RS.dice.length===1"),"Doppelwürfel ohne genug Taler = normaler Wurf");
A.eval("RS.turn=1;RS.phase='roll';RS.players[1].coins=9;RS.players[1].pos=0;wrRoll(undefined,'dd')");ok(A.eval("RS.dice.length===2&&RS.players[1].coins<=9-WR_DD+WR_COIN&&RS.die===RS.dice[0]+RS.dice[1]"),"Doppelwürfel kostet Taler und würfelt zweimal");
A.eval("RS.turn=1;RS.phase='roll';RS.players[1].coins=3;RS.players[1].pos=0;wrRoll(undefined,'lk')");ok(A.eval("RS.die>=4&&RS.die<=6"),"Glückswürfel 4–6");
A.eval("RS.turn=2;RS.phase='roll';RS.players[2].pos=0;wrRoll(1)");ok(A.eval("RS.phase==='game'&&!!RS.game&&WR_GAMES[RS.game.k]"),"Nach der Runde startet ein Minispiel für alle");
const pay=A.eval("wrPayload(RS.players[0])");ok(pay.game&&pay.game.res===null&&pay.game.mine===null&&pay.round===1,"Handys bekommen das Minispiel");
A.eval("RS.game.k='re';RS.game.m='ffa';RS.players.forEach(p=>p.coins=0);wrGameAns('a',250);wrGameAns('b',9999);wrGameAns('a',100)");ok(A.eval("RS.game.ans.a===250&&RS.phase==='game'"),"Antwort nur einmal");
A.eval("wrGameAns('c',180)");ok(A.eval("RS.phase==='grev'&&RS.players[2].coins===6&&RS.players[0].coins===3&&RS.players[1].coins===0"),"Reaktion: Schnellste gewinnt, zu früh geht leer aus");
ok(A.eval("RS.ev.md.Cem==='cheer'&&RS.ev.md.Ben==='sad'"),"Jubel und Trauer für die Figuren");
ok(A.eval("wrValid(JSON.parse(JSON.stringify(RS)))"),"Runden-Minispiel lässt sich sichern");
A.eval("wrGameDone()");ok(A.eval("RS.phase==='roll'&&RS.turn===0&&RS.round===2&&RS.game===null"),"Nächste Runde beginnt");
A.eval("RS.turn=2;RS.phase='roll';RS.players[2].pos=0;wrRoll(1);RS.game.k='tap';RS.game.m='ffa';wrGameAns('a',30);wrGameAns('b',30);wrGameAns('c',0)");
ok(A.eval("RS.game.res.filter(r=>r.pl).length===2&&RS.game.res.filter(r=>r.pl).every(r=>r.pl===1&&r.c===6)"),"Tipp-Rennen: Gleichstand teilt Platz 1");
A.eval("wrGameDone();Store.lsSet('-profile',{name:'Ana'});IBV={wr:wrPayload(RS.players[0])};go('pl');const b=$('plBody');b.innerHTML='';plWR(b)");
ok(A.document.querySelector("#plBody .wrroll")&&A.document.querySelectorAll("#plBody .wrspecial button").length===2,"Handy zeigt Würfel und Spezialwürfel");
console.log("Würfelreise: Minispiel-Sammlung");
ok(A.eval("Object.keys(WR_GAMES).length>=8&&Object.keys(WR_GAMES).every(k=>typeof WRP[k]==='function'&&WR_GAMES[k].n&&WR_GAMES[k].r)"),"8 Minispiele, jedes spielbar");
ok(A.eval("(()=>{let bad=[];Object.keys(WRP).forEach(k=>{try{const S=document.createElement('div'),i=document.createElement('p');WRP[k](S,{k,d:2000,s:7},()=>{},wrRng(7),i);if(!S.children.length)bad.push(k)}catch(e){bad.push(k+':'+e.message)}});return bad.join()})()")==="","Alle Minispiele bauen ihre Bühne auf");
ok(A.eval("(()=>{const a=wrRng(42),b=wrRng(42);return [1,2,3].every(()=>a()===b())})()"),"Gleicher Startwert = gleiches Rätsel für alle");
A.eval("RS.players.push({uid:'d',n:'Dia',pos:0,coins:0});RS.phase='roll';RS.turn=3;wrGameStart('tap','team');RS.players.forEach(p=>p.coins=0)");
ok(A.eval("Object.values(RS.game.tm).filter(t=>t==='A').length===2&&Object.values(RS.game.tm).filter(t=>t==='B').length===2"),"Teams 2 gegen 2");
A.eval("const T=RS.game.tm,us=Object.keys(T);us.forEach(u=>wrGameAns(u,T[u]==='A'?40:20))");
ok(A.eval("RS.phase==='grev'&&RS.game.wt==='A'&&RS.players.every(p=>p.coins===(RS.game.tm[p.uid]==='A'?5:0))"),"Siegerteam bekommt Taler");
A.eval("wrGameDone();RS.turn=3;wrGameStart('stop','one');RS.players.forEach(p=>p.coins=0);const s=RS.game.solo;RS.players.forEach(p=>wrGameAns(p.uid,p.uid===s?50:400))");
ok(A.eval("RS.game.sw===true&&RS.players.find(p=>p.uid===RS.game.solo).coins===8"),"Einer gegen alle: Solo gewinnt");
A.eval("wrGameDone();RS.turn=3;wrGameStart('stop','one');RS.players.forEach(p=>p.coins=0);const s=RS.game.solo;RS.players.forEach(p=>wrGameAns(p.uid,p.uid===s?9999:400))");
ok(A.eval("RS.game.sw===false&&RS.players.every(p=>p.coins===(p.uid===RS.game.solo?0:3))"),"Einer gegen alle: sonst gewinnen die anderen");
ok(A.eval("(()=>{const v=wrPayload(RS.players[0]).game;return v.res.length===4&&v.soloN&&v.m==='one'})()"),"Handys sehen die Wertung");
A.eval("wrGameDone();RS.turn=3;wrGameStart('mem','ffa');IBV={wr:wrPayload(RS.players[0])};const b=$('plBody');b.innerHTML='';plWR(b)");
ok(!!A.document.querySelector("#plBody .wrgm .wrstage")&&A.document.querySelector("#plBody .wrmode").textContent==="Jeder gegen jeden","Handy zeigt das Minispiel");
}

/* Hub */
H.eval("go('hub')");ok(H.document.getElementById("hubBody").textContent.includes("Würfelreise"),"Hub zeigt die Würfelreise");
done()})().catch(e=>{console.error(e);process.exit(1)});
