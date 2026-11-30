/* Werwolf an einem Gerät (ohne Spielleiter) */
const {mk,sleep,ok,done}=require("./harness");
(async()=>{const H=mk("h");await sleep(50);const D=H.document;
const txt=()=>D.getElementById("wwBody").textContent,btns=()=>[...D.querySelectorAll("#wwBody button")];
const click=re=>{const b=btns().find(x=>re.test(x.textContent));if(!b)throw new Error("Kein Knopf "+re+" in: "+txt());b.click()};
const has=re=>btns().some(x=>re.test(x.textContent));
const setRoles=rs=>H.eval("W.p.forEach((p,i)=>p.r="+JSON.stringify(rs)+"[i])");
const passAll=(names,check)=>{for(const n of names){ok(new RegExp("Gib das Gerät an "+n).test(txt()),"Weitergeben an "+n);click(new RegExp("Ich bin "+n));check&&check(n,txt());click(/^Verbergen/)}};
const ROLES=/Werwolf|Seherin|Hexe|Mädchen|Dorfbewohner|Urwolf|Amor/;

console.log("Start und Einstellungen");
H.eval("go('hub')");const card=[...D.querySelectorAll("#hub .gcard")].find(c=>/Werwolf/.test(c.textContent));
ok(!!card&&/An einem Gerät/.test(card.closest(".hubg").previousElementSibling.textContent),"Werwolf-Karte unter „An einem Gerät“");
card.click();ok(!D.getElementById("ww").hidden&&/Werwolf an einem Gerät/.test(txt())&&D.getElementById("wwNew").hidden,"Einstellungsseite offen, Lobby-Knopf versteckt");
const ta=D.querySelector("#wwBody textarea");ta.value="Ana\nBen\nCem";ta.dispatchEvent(new H.Event("input"));click(/Spiel starten/);
ok(H.eval("W===null")&&/Werwolf an einem Gerät/.test(txt()),"Mit 3 Spielern startet nichts");
ta.value="Ana\nBen\nana\nCem";ta.dispatchEvent(new H.Event("input"));click(/Spiel starten/);ok(H.eval("W===null"),"Doppelte Namen werden abgelehnt");
H.eval("Store.lsSet('-wwloc',{names:'Ana\\nBen\\nCem\\nDia\\nEli',cnt:{Werwolf:1,Urwolf:0,Seherin:1,Hexe:1,Jäger:0,Amor:0,Beschützer:0,Mädchen:1,Bürgermeister:0,Dieb:0},disc:0,tts:true})");
H.eval("wlDraw()");ok(/5 Spieler · 4 Sonderrollen · 1 Dorfbewohner/.test(txt()),"Zähler zeigt Spieler und Rollen");
click(/Spiel starten/);ok(H.eval("W&&W.loc&&W.started&&!W.room&&W.p.length===5"),"Spiel gestartet, ohne Lobby");
ok(H.eval("W.p.map(p=>p.r).sort().join()")==="Dorfbewohner,Hexe,Mädchen,Seherin,Werwolf","Rollen nach Einstellung verteilt");
setRoles(["Werwolf","Seherin","Hexe","Mädchen","Dorfbewohner"]);

console.log("Rollen verteilen");
ok(!ROLES.test(txt().replace("Rollen verteilen","")),"Übergabebildschirm verrät keine Rolle");
ok(!has(/Rollen zeigen|Spielleiter/)&&!D.querySelector("#wwBody details"),"Keine Spielleiter-Werkzeuge und kein Protokoll");
passAll(["Ana","Ben","Cem","Dia","Eli"],(n,t)=>{if(n==="Ana")ok(/du bist: 🐺 Werwolf/.test(t)&&/Rudel: du bist allein/.test(t),"Ana sieht Werwolf und Rudel");if(n==="Ben")ok(/du bist: 🔮 Seherin/.test(t)&&!/Rudel/.test(t),"Ben sieht Seherin")});
ok(/Bereit/.test(txt()),"Danach: Bereit-Bildschirm");click(/erste Nacht/);

console.log("Nacht 1");
ok(D.body.classList.contains("wnight")&&/Alle schließen die Augen/.test(txt()),"Nacht-Einleitung");click(/Augen zu – los/);
ok(/Seherin, wach auf und nimm das Gerät/.test(txt())&&!has(/^(Ana|Cem|Dia|Eli)$/),"Seherin wird aufgerufen, noch keine Auswahl sichtbar");
click(/Ich bin wach/);click(/^Ana$/);ok(/Ana ist: Werwolf\./.test(txt())&&!/Daumen/.test(txt()),"Seherin sieht das Ergebnis selbst");
click(/schläft ein/);ok(/Lege das Gerät zurück/.test(txt()),"Gerät zurücklegen");click(/Augen zu – weiter/);
ok(/Werwölfe, wacht auf/.test(txt()),"Werwölfe werden aufgerufen");click(/Ich bin wach/);click(/^Eli$/);
ok(/Lege das Gerät zurück/.test(txt()),"Nach dem Opfer: zurücklegen");click(/Augen zu – weiter/);
ok(/Hexe, wach auf/.test(txt())&&!/Eli/.test(txt().split("Lebend")[0]+D.querySelector("#wwBody .panel").textContent),"Hexe aufgerufen, Opfer erst nach dem Aufwachen sichtbar");
click(/Ich bin wach/);ok(/Opfer der Wölfe: Eli/.test(txt()),"Hexe sieht das Opfer");click(/^Fertig$/);click(/Augen zu – weiter/);

console.log("Morgen: Geheimpost");
ok(/Geheimpost/.test(txt())&&!D.body.classList.contains("wnight"),"Geheimpost-Runde, weil das Mädchen mitspielt");click(/Geheimpost starten/);
passAll(["Ana","Ben","Cem","Dia","Eli"],(n,t)=>{if(n==="Dia")ok(/Du spähst durch einen Spalt/.test(t),"Mädchen bekommt den Hinweis");if(n==="Cem"||n==="Eli")ok(/Nichts Neues/.test(t),n+": nichts Neues");if(n==="Ben")ok(/Ana ist: Werwolf/.test(t),"Seherin bekommt ihr Ergebnis noch einmal")});
ok(/Diese Nacht gestorben: Eli \(Dorfbewohner\)/.test(txt()),"Tod wird angesagt");
console.log("Tag");
click(/Rolle nachsehen/);click(/^Dia$/);click(/Ich bin Dia/);ok(/du bist: 👧 Mädchen/.test(txt())&&/Notizen:[\s\S]*spähst/.test(txt()),"Rolle nachsehen mit Notizen");click(/^Verbergen/);
ok(/Diese Nacht gestorben/.test(txt()),"Zurück zum Tag");click(/^Weiter$/);
ok(/Tippt gemeinsam/.test(txt())&&!has(/^Eli$/),"Abstimmung ohne Tote");click(/^Ana$/);ok(/Ana \(Werwolf\) stirbt/.test(txt()),"Ana wird gehenkt");click(/^Weiter$/);
ok(/Das Dorf gewinnt!/.test(txt())&&/Ana: Werwolf †/.test(txt())&&has(/Neue Runde/)&&has(/Menü/),"Ende: Dorf gewinnt, Rollen aufgedeckt");
ok(H.eval("JSON.stringify(Store.lsGet('-wwsave',{}))")==="{}","Kein Online-Spielstand angelegt");
click(/Neue Runde/);ok(H.eval("W.loc&&W.started&&!W.over&&W.night===1"),"Neue Runde mit gleichen Spielern");

console.log("Urwolf und Amor");
H.eval("Store.lsSet('-wwloc',{names:'Ana,Ben,Cem,Dia,Eli,Fin,Gus',cnt:{Werwolf:1,Urwolf:1,Seherin:0,Hexe:0,Jäger:0,Amor:1,Beschützer:0,Mädchen:0,Bürgermeister:1,Dieb:0},disc:60,tts:false})");H.eval("wlDraw()");click(/Spiel starten/);
setRoles(["Werwolf","Urwolf","Amor","Bürgermeister","Dorfbewohner","Dorfbewohner","Dorfbewohner"]);
passAll(["Ana","Ben","Cem","Dia","Eli","Fin","Gus"],(n,t)=>{if(n==="Ben")ok(/Rudel: Ana/.test(t),"Urwolf kennt sein Rudel")});
ok(/Dia ist Bürgermeister/.test(txt()),"Bürgermeister wird öffentlich angesagt");click(/^Weiter$/);click(/erste Nacht/);click(/Augen zu – los/);
ok(/Amor, wach auf/.test(txt()),"Amor wird aufgerufen");click(/Ich bin wach/);click(/^Eli$/);click(/^Fin$/);ok(/Geheimpost/.test(txt())&&!/erkennen sich/.test(txt()),"Amor-Text für ein Gerät");click(/^Weiter$/);click(/Augen zu – weiter/);
click(/Ich bin wach/);click(/^Fin$/);click(/Augen zu – weiter/);
ok(/Urwolf, wach auf/.test(txt()),"Urwolf wird aufgerufen");click(/Ich bin wach/);click(/^Infizieren/);click(/Augen zu – weiter/);
click(/Geheimpost starten/);
passAll(["Ana","Ben","Cem","Dia","Eli","Fin","Gus"],(n,t)=>{if(n==="Fin")ok(/infiziert/.test(t)&&/verliebt in Eli/.test(t)&&/Rudel: Ana, Ben/.test(t),"Fin: infiziert, verliebt, kennt das Rudel");if(n==="Eli")ok(/verliebt in Fin/.test(t),"Eli erfährt die Liebe");if(n==="Ana")ok(/Nichts Neues/.test(t),"Ana: nichts Neues")});
ok(/niemand gestorben/.test(txt())&&H.eval("W.p[5].alive&&W.p[5].inf"),"Infizierte Person lebt und ist Werwolf");
click(/^Weiter$/);ok(/Dia \(Bürgermeister\) zählt doppelt/.test(txt())&&H.eval("W.until>Date.now()"),"Abstimmung nennt Bürgermeister, Timer läuft");
click(/Spiel abbrechen/);await sleep(20);ok(/Spiel abgebrochen/.test(txt())&&/Fin: Dorfbewohner \(infiziert\)/.test(txt()),"Abbrechen deckt alles auf");
click(/Menü/);ok(!D.getElementById("hub").hidden&&H.eval("W===null"),"Zurück zum Menü");

console.log("Online-Runde bleibt unberührt");
await H.eval('admCreate("ww",8)');const code=H.eval("Object.keys(LOBS)[0]");
H.eval("W={p:[{n:'X',alive:true,r:'Werwolf'}],room:true,started:true,code:'"+code+"',last:{title:'Tag 1',text:''},lov:[],h:[],dev:{},log:[]}");
H.eval("go('hub')");[...D.querySelectorAll("#hub .gcard")].find(c=>/Werwolf/.test(c.textContent)).click();
ok(H.eval("W&&W.room===true"),"Werwolf-Karte beendet keine laufende Online-Runde");
done()})();
