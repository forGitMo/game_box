/* Ratelimiting und Eingabeprüfungen */
const {mk,sleep,ok,done}=require("./harness");
(async()=>{
const H=mk("host");await sleep(50);
H.eval("Net.LIM.helloMs=300");
await H.eval('admCreate("jeo",8)');await sleep(30);
const code=H.eval("Object.keys(LOBS)[0]");
H.eval("window.CNT={};const _o=onMsg;onMsg=function(c,p,d){CNT[p]=(CNT[p]||0)+1;return _o(c,p,d)}");
const player=async(n,name)=>{const w=mk(n);w.eval("Store.lsSet('-profile',{name:"+JSON.stringify(name||n)+",av:'🦊',col:'#3498db'})");w.eval("go('pl')");w.eval('plJoin("'+code+'")');await sleep(250);return w};

console.log("Ratelimit im Netz");
const A=await player("Anna"),au=A.eval("GID");await sleep(1200);
H.eval("CNT['"+au+"']=0");
A.eval("for(let i=0;i<300;i++)NETC.send({t:'act',k:'nix'})");await sleep(100);
const got=H.eval("CNT['"+au+"']");
ok(got>=20&&got<=45,"Flut von 300 Nachrichten: nur "+got+" kommen durch");
ok(!H.eval("HOSTS['"+code+"'].online('"+au+"')"),"Dauerhafter Flooder wird getrennt");
await sleep(3500);
ok(H.eval("HOSTS['"+code+"'].online('"+au+"')"),"Getrennter Spieler verbindet sich danach normal neu");

const B=await player("Ben"),bu=B.eval("GID");await sleep(1200);
H.eval("CNT['"+bu+"']=0");
B.eval("NETC.send({t:'act',k:'chat',text:'x'.repeat(20000)})");B.eval("NETC.send([1,2,3])");B.eval("NETC.send({t:5})");await sleep(80);
ok(H.eval("CNT['"+bu+"']")===0,"Zu große, Array- und typlose Nachrichten werden verworfen");
B.eval("NETC.send({t:'act',k:'nix'})");await sleep(80);
ok(H.eval("CNT['"+bu+"']")===1,"Normale Nachricht kommt an");
for(let i=0;i<5;i++){B.eval("NETC.send({t:'act',k:'nix'})");await sleep(60)}
ok(H.eval("CNT['"+bu+"']")===6,"Normales Tempo wird nicht gebremst");

console.log("Anmeldefrist");
const X=mk("stumm");await sleep(30);
X.eval("window.P0=new Peer();setTimeout(()=>{window.C0=P0.connect('spielebox-"+code.toLowerCase()+"')},20)");await sleep(100);
ok(X.eval("C0.open")===true,"Verbindung ohne Anmeldung ist zunächst offen");
await sleep(400);
ok(X.eval("C0.open")===false,"… und wird nach der Frist geschlossen");

console.log("Namen und Chat");
const C=await player("Cleo","‮Evil\u0000<b>Name</b>​ ist sehr sehr lang");
const cn=H.eval("LOBS['"+code+"'].members['"+C.eval("GID")+"'].n");
ok(cn==="Evil<b>Name</b> ist","Steuer-/Bidi-Zeichen entfernt, auf 20 Zeichen gekürzt: "+JSON.stringify(cn));
ok(H.eval("clean('  a\\u0007b  ',10)")==="ab"&&H.eval("clean(5,10)")==="","clean() bereinigt und lehnt Nicht-Text ab");
ok(H.eval("[chatOk('u',0),chatOk('u',500),chatOk('u',1000)].join()")==="true,false,true","Chat: höchstens 1 Nachricht pro Sekunde");
ok(H.eval("[2000,3000,4000,5000].map(t=>chatOk('u',t)).join()")==="true,true,true,false","Chat: höchstens 5 Nachrichten in 10 Sekunden");
ok(H.eval("chatOk('u',20000)")===true,"Chat: danach wieder frei");

console.log("Fragenset-Import");
ok(H.eval("sanitizeSet({rows:1e9,step:100,cats:[{n:'a',q:[]}]})")===null,"rows: 1000000000 wird abgelehnt");
ok(H.eval("sanitizeSet({rows:5,step:100,cats:[]})")===null&&H.eval("sanitizeSet({rows:5,step:100,cats:Array(31).fill({n:'a',q:[]})})")===null,"Keine oder zu viele Kategorien werden abgelehnt");
ok(H.eval("sanitizeSet({rows:5,step:100,cats:[{n:'a',q:['kein Array']}]})")===null,"Kaputte Fragen werden abgelehnt");
const s=H.eval(`sanitizeSet({rows:2,step:100,time:30,cats:[{n:'Kat\\u0000',q:[['F'.repeat(5000),'A','javascript:alert(1)','https://x/y.mp3','mc:1|a|b'],['F2',42,'data:image/png;base64,iVBORw0KGgo=','tts:de-DE|Hallo','est'],['F3','A3','idb:i123','data:audio/webm;codecs=opus;base64,GkXf','<b>']]}],fin:{k:'K',q:7,a:null}})`);
ok(s&&s.cats[0].n==="Kat","Kategoriename bereinigt");
ok(s&&s.cats[0].q[0][0].length===2000,"Lange Texte werden gekürzt");
ok(s&&s.cats[0].q[0][2]===""&&s.cats[0].q[0][3]==="","Fremde Links als Bild/Audio werden entfernt");
ok(s&&s.cats[0].q[1][1]==="42"&&s.cats[0].q[1][2].startsWith("data:image/png")&&s.cats[0].q[1][3]==="tts:de-DE|Hallo","Gültige Bilder, Vorlesetext und Zahlen bleiben");
ok(s&&s.cats[0].q[2][2]==="idb:i123"&&s.cats[0].q[2][3].startsWith("data:audio/webm;codecs=opus")&&s.cats[0].q[2][4]==="","Lokale Medien und Audio mit Codec bleiben, unbekannter Fragetyp wird entfernt");
ok(s&&s.cats[0].q[0][4]==="mc:1|a|b"&&s.cats[0].q[1][4]==="est","Multiple Choice und Schätzfrage bleiben");
ok(s&&s.fin.q==="7"&&s.fin.a===""&&s.time===30,"Finale bereinigt");
const ex=H.eval("JSON.stringify(sanitizeSet(clone(DEF)).cats.map(c=>c.q.length))")===H.eval("JSON.stringify(DEF.cats.map(c=>c.q.slice(0,10).length))");
ok(ex,"Beispielset übersteht die Prüfung unverändert in der Struktur");
H.eval("cfg.rows=1e9;fix()");ok(H.eval("cfg.rows")===10,"Beschädigte Zeilenzahl friert nicht ein, sondern wird begrenzt");
H.eval("document.getElementById('io').value=JSON.stringify({rows:1e9,step:1,cats:[{n:'a',q:[]}]})");H.eval("document.getElementById('in').click()");
ok(H.eval("cfg.rows")===10,"Ungültiger Text-Import ändert das Set nicht");

console.log("Backup-Import");
H.eval("Store.lsSet('-probe',{a:1})");
const bad=async o=>{try{await H.eval("Store.importAll("+JSON.stringify(o)+")");return false}catch(e){return true}};
const P="jeopardy-minecraft-v1";
ok(await bad({app:"spielebox",ls:{[P+"-x"]:{a:1}}}),"Werte, die kein Text sind, werden abgelehnt");
ok(await bad({app:"spielebox",ls:{"fremd":"1"}}),"Sicherung ohne Spielebox-Daten wird abgelehnt");
ok(await bad({app:"spielebox",ls:{[P+"-x"]:"1"},media:{"../böse":"data:x"}}),"Ungültige Medien-Schlüssel werden abgelehnt");
ok(await bad({app:"spielebox",ls:{[P+"-x"]:"1"},media:{"i1":"http://x"}}),"Medien ohne data:-URL werden abgelehnt");
ok(H.eval("Store.lsGet('-probe').a")===1,"Bei abgelehnter Sicherung bleiben die Daten erhalten");

console.log("TURN-Eingabe");
H.eval("Store.lsSet('-turn',{urls:'turn:ok.example:3478'})");
H.eval("document.getElementById('turnUrl').value='javascript:alert(1)';document.getElementById('turnSave').click()");
ok(H.eval("Store.lsGet('-turn').urls")==="turn:ok.example:3478","Ungültige TURN-Adresse wird nicht gespeichert");
H.eval("document.getElementById('turnUrl').value='turns:a.example:443, stun:b.example';document.getElementById('turnSave').click()");
ok(H.eval("Store.lsGet('-turn').urls")==="turns:a.example:443, stun:b.example","Gültige TURN-Adressen werden gespeichert");
done()})();
