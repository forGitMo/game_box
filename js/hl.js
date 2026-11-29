/* ===== Higher or Lower: ein Gerät (Reihum) oder Online-Lobby (alle gleichzeitig) ===== */
const HL_BUILTIN={
 "Städte (Einwohner)":{unit:"Einwohner",items:[["Berlin",3750000],["Hamburg",1890000],["München",1510000],["Köln",1090000],["Frankfurt am Main",770000],["Stuttgart",630000],["Leipzig",620000],["Dresden",560000],["Wien",2000000],["Zürich",440000],["Paris",2100000],["London",8800000],["Madrid",3300000],["Rom",2800000],["New York",8300000],["Tokio",14000000],["Istanbul",15500000]]},
 "Berge (Höhe in m)":{unit:"m",items:[["Brocken",1141],["Großer Arber",1456],["Feldberg (Schwarzwald)",1493],["Watzmann",2713],["Zugspitze",2962],["Mount Fuji",3776],["Großglockner",3798],["Matterhorn",4478],["Mont Blanc",4806],["Elbrus",5642],["Kilimandscharo",5895],["Denali",6190],["Aconcagua",6961],["Mount Everest",8849]]},
 "Länder (Fläche in km²)":{unit:"km²",items:[["Schweiz",41300],["Österreich",83900],["Island",103000],["Italien",301300],["Deutschland",357600],["Spanien",506000],["Frankreich",551700],["Indien",3287000],["Australien",7692000],["Brasilien",8516000],["China",9597000],["USA",9834000],["Kanada",9985000],["Russland",17098000]]},
 "Flüsse (Länge in km)":{unit:"km",items:[["Themse",346],["Weser",452],["Main",524],["Seine",777],["Oder",854],["Elbe",1094],["Rhein",1230],["Donau",2850],["Wolga",3530],["Jangtse",6300],["Amazonas",6400],["Nil",6650]]},
 "Tiere (Höchstgeschwindigkeit, ca. km/h)":{unit:"km/h",items:[["Elefant",40],["Usain Bolt",44],["Hauskatze",48],["Giraffe",55],["Grizzlybär",56],["Strauß",70],["Löwe",80],["Gepard",110],["Wanderfalke (Sturzflug)",320]]}
};
const HLSETS=()=>Object.assign({},HL_BUILTIN,Store.lsGet("-hlsets",{}));
let HL=null;
const hlFmt=(v,u)=>Number(v).toLocaleString("de-DE")+(u?" "+u:"");
const hlSeq=n=>{const s=HLSETS()[n];return s?shuffle(s.items.map(x=>({n:x[0],v:+x[1]}))):[]};
const hlOk=(g,a,b)=>b.v===a.v||(g==="h"?b.v>a.v:b.v<a.v);
const hlMenu=()=>{if(HL&&HL.mode==="room")go("hub");else{HL=null;go("hub")}};
$("hlMenu").onclick=hlMenu;$("hlLobby").onclick=()=>admOpen(HL?HL.code:null);

function hlDraw(){const b=$("hlBody");b.innerHTML="";$("hlLobby").hidden=!(HL&&HL.mode==="room");
  if(!HL)return hlSetupUI(b);HL.mode==="room"?hlHostUI(b):hlSoloUI(b)}
function hlSettings(sp,c,L,run){const sel=h("select",{disabled:run});sel.setAttribute("aria-label","Kategorie");Object.keys(HLSETS()).forEach(n=>sel.append(h("option",{value:n,textContent:n,selected:n===L.settings.hset})));
  sel.onchange=()=>lbUpd(c,x=>{x.settings.hset=sel.value});sp.append(h("p",{className:"wtxt",textContent:"Kategorie:"}),sel,h("p",{className:"wtxt",textContent:"Alle spielen gleichzeitig. Wer falsch liegt, scheidet aus. Gewinner: der Letzte oder die längste Serie."}))}
function hlSetupUI(b){const sets=HLSETS(),sel=h("select",{});sel.setAttribute("aria-label","Kategorie");Object.keys(sets).forEach(n=>sel.append(h("option",{value:n,textContent:n,selected:n===(hlSetupUI.s||""),})));
  const pi=h("input",{className:"cname",value:hlSetupUI.p||"Spieler 1",placeholder:"Namen, mit Komma getrennt"});pi.setAttribute("aria-label","Spielernamen");
  b.append(h("div",{className:"panel"},h("h2",{textContent:"📈 Higher or Lower"}),h("p",{className:"wtxt",textContent:"Ist der Wert der nächsten Karte höher oder niedriger? Reihum spielt jeder eine Serie, bis er falsch liegt. Die längste Serie gewinnt.\nOnline mit eigenen Handys: Hub → Spiel leiten → Higher-or-Lower-Lobby."}),
    h("p",{className:"wtxt",textContent:"Kategorie:"}),sel,h("p",{className:"wtxt",textContent:"Spieler (Komma getrennt):"}),pi,
    h("button",{className:"good",textContent:"▶ Starten",onclick:()=>{hlSetupUI.s=sel.value;hlSetupUI.p=pi.value;const nm=pi.value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,8);if(!nm.length)return;if(hlSeq(sel.value).length<3)return ask("Diese Liste braucht mindestens 3 Einträge.",{alert:1});
      HL={mode:"solo",set:sel.value,pl:nm.map(n=>({n,streak:0,done:false})),turn:0,phase:"q",i:0};HL.seq=hlSeq(HL.set);hlDraw()}})));
  const nm=h("input",{className:"cname",placeholder:"Name der Liste, z. B. Filme (Einnahmen)"}),un=h("input",{className:"cname",placeholder:"Einheit, z. B. Mio. $"}),ta=h("textarea",{className:"cname",rows:5,placeholder:"Pro Zeile: Name; Zahl\\nBeispiel:\\nTitanic; 2264"});
  [nm,un,ta].forEach((e,i)=>e.setAttribute("aria-label",["Listenname","Einheit","Einträge"][i]));
  const d=h("details",{className:"panel",style:"margin-top:16px"},h("summary",{textContent:"✏️ Eigene Liste anlegen"}),nm,un,ta,h("button",{textContent:"Liste speichern",onclick:()=>{const items=ta.value.split("\n").map(l=>l.split(/;|\t/)).map(x=>[(x[0]||"").trim(),parseFloat(String(x[1]||"").replace(",","."))]).filter(x=>x[0]&&isFinite(x[1]));
      const n=nm.value.trim();if(!n||items.length<3)return ask("Name und mindestens 3 Zeilen im Format „Name; Zahl“ nötig.",{alert:1});if(HL_BUILTIN[n])return ask("Dieser Name ist schon vergeben.",{alert:1});
      const o=Store.lsGet("-hlsets",{});o[n]={unit:un.value.trim(),items};Store.lsSet("-hlsets",o);toast("Liste gespeichert");hlSetupUI.s=n;hlDraw()}}));
  const mine=Object.keys(Store.lsGet("-hlsets",{}));if(mine.length)d.append(h("p",{className:"wtxt",textContent:"Eigene Listen: "+mine.join(", ")}),h("button",{className:"danger",textContent:"Alle eigenen Listen löschen",onclick:async()=>{if(await ask("Alle eigenen Listen löschen?")){Store.lsSet("-hlsets",{});hlDraw()}}}));
  b.append(d)}
const hlCard=(t,n,v,u,hide)=>{const c=h("div",{className:"hlcard"},h("small",{textContent:t}),h("b",{textContent:n}),h("span",{textContent:hide?"?":hlFmt(v,u)}));return c};
function hlSoloUI(b){const u=HLSETS()[HL.set].unit,P=HL.pl[HL.turn];
  if(HL.phase==="end"){const r=[...HL.pl].sort((a,c)=>c.streak-a.streak),top=r[0].streak;sfx("fan");
    b.append(h("div",{className:"panel"},h("h2",{textContent:"🏆 Ergebnis"}),h("p",{className:"wtxt",textContent:r.map((p,i)=>(i+1)+". "+p.n+" – Serie "+p.streak+(p.streak===top&&top>0?" 👑":"")).join("\n")}),h("div",{className:"picks"},h("button",{className:"good",textContent:"🔁 Nochmal",onclick:()=>{HL=null;hlDraw()}}),h("button",{textContent:"🏠 Menü",onclick:hlMenu}))));return}
  const a=HL.seq[HL.i],nx=HL.seq[HL.i+1],rev=HL.phase==="rev";
  b.append(h("p",{className:"hint",textContent:"Am Zug: "+P.n+" · Serie: "+P.streak+(HL.pl.length>1?" · "+HL.pl.map(p=>p.n+": "+p.streak+(p.done?" ✔":"")).join(" | "):"")}));
  b.append(h("div",{className:"hlrow"},hlCard("Aktuell",a.n,a.v,u),h("div",{className:"hlvs",textContent:"vs"}),hlCard("Nächste Karte",nx.n,nx.v,u,!rev)));
  if(!rev){b.append(h("div",{className:"picks"},h("button",{className:"good",textContent:"⬆ Höher",onclick:()=>hlSolo("h")}),h("button",{className:"danger",textContent:"⬇ Niedriger",onclick:()=>hlSolo("l")})))}
  else{const ok=HL.res;b.append(h("div",{className:"panel"},h("h2",{textContent:ok?"✅ Richtig!":"❌ Leider falsch"}),h("p",{className:"wtxt",textContent:ok?"Serie: "+P.streak:P.n+" beendet die Serie bei "+P.streak+"."}),h("button",{textContent:"Weiter",onclick:hlSoloNext})));sfx(ok?"ok":"bad")}}
function hlSolo(g){const a=HL.seq[HL.i],nx=HL.seq[HL.i+1],P=HL.pl[HL.turn];HL.res=hlOk(g,a,nx);if(HL.res)P.streak++;HL.phase="rev";hlDraw()}
function hlSoloNext(){const P=HL.pl[HL.turn];HL.phase="q";
  if(HL.res&&HL.i+2<HL.seq.length){HL.i++;return hlDraw()}
  P.done=true;const nx=HL.pl.findIndex(p=>!p.done);if(nx<0){HL.phase="end";return hlDraw()}HL.turn=nx;HL.seq=hlSeq(HL.set);HL.i=0;hlDraw()}
/* ---- Online-Lobby ---- */
const hlAlive=()=>HL.pl.filter(p=>p.alive);
function hlStart(c){const L=LOBS[c],uids=Object.keys(L.members||{});if(!uids.length)return ask("Es sind noch keine Spieler in der Lobby.",{alert:1});
  const set=HLSETS()[L.settings.hset]?L.settings.hset:Object.keys(HLSETS())[0];
  HL={mode:"room",code:c,set,unit:HLSETS()[set].unit,pl:uids.map(u=>({uid:u,n:L.members[u].n,av:L.members[u].av,alive:true,streak:0})),seq:hlSeq(set),i:0,rid:0,phase:"q",ans:{},eid:"h"+Date.now()};
  uids.forEach(u=>{IBX[u]={lob:baseOf(c)}});setStatus(c,"running");go("hl");hlAsk()}
function hlPlayers(){return HL.pl.map(p=>({n:p.n,streak:p.streak,alive:p.alive}))}
function hlAsk(){HL.rid++;HL.phase="q";HL.ans={};const a=HL.seq[HL.i],nx=HL.seq[HL.i+1];
  HL.pl.forEach(p=>ibSet(p.uid,{hl:{ph:p.alive?"q":"out",rid:HL.rid,a:{n:a.n,v:a.v},b:{n:nx.n},unit:HL.unit,streak:p.streak,alive:p.alive,round:HL.rid,players:hlPlayers()}}));hlDraw()}
function hlAct(uid,code,d){if(!HL||HL.mode!=="room"||HL.code!==code||HL.phase!=="q"||d.rid!==HL.rid||(d.g!=="h"&&d.g!=="l"))return;const p=HL.pl.find(x=>x.uid===uid);if(!p||!p.alive)return;HL.ans[uid]=d.g;
  if(hlAlive().every(x=>HL.ans[x.uid]))hlReveal();else hlDraw()}
function hlDrop(u){if(!HL||HL.mode!=="room")return;const p=HL.pl.find(x=>x.uid===u);if(p){p.alive=false;delete HL.ans[u];if(HL.phase==="q"&&hlAlive().length&&hlAlive().every(x=>HL.ans[x.uid]))hlReveal();else hlDraw()}}
function hlReveal(){if(HL.phase!=="q")return;HL.phase="rev";const a=HL.seq[HL.i],nx=HL.seq[HL.i+1],res={};
  hlAlive().forEach(p=>{const ok=HL.ans[p.uid]?hlOk(HL.ans[p.uid],a,nx):false;res[p.uid]=ok;if(ok)p.streak++;else p.alive=false});
  HL.res=res;HL.pl.forEach(p=>ibSet(p.uid,{hl:{ph:"rev",rid:HL.rid,a:{n:a.n,v:a.v},b:{n:nx.n,v:nx.v},unit:HL.unit,ok:res[p.uid],answered:!!HL.ans[p.uid],streak:p.streak,alive:p.alive,players:hlPlayers()}}));
  hlDraw()}
function hlNext(){const left=hlAlive().length,multi=HL.pl.length>1,last=HL.i+2>=HL.seq.length;
  if(left===0||(multi&&left<=1)||last){return hlEnd(last&&left>0?"cards":"")}HL.i++;hlAsk()}
function hlEnd(why){HL.phase="end";const r=[...HL.pl].sort((a,b)=>b.streak-a.streak||(b.alive-a.alive)),top=Math.max(...HL.pl.map(p=>p.streak)),al=hlAlive();
  const winners=al.length===1&&HL.pl.length>1?[al[0]]:HL.pl.filter(p=>p.streak===top&&top>0);HL.winners=winners;HL.rank=r;
  const rk=r.map((p,i)=>(i+1)+". "+p.n+" – Serie "+p.streak);
  HL.pl.forEach(p=>{const win=winners.includes(p),ach=p.streak>=10?["orakel"]:[];ibSet(p.uid,{hl:{ph:"end",ranking:rk,win,streak:p.streak,me:{id:HL.eid,game:"hl",win,pts:p.streak,info:"Serie "+p.streak+" · "+HL.set,ach}}})});
  setStatus(HL.code,"open");hlDraw()}
function hlHostUI(b){const a=HL.seq[HL.i],nx=HL.seq[HL.i+1];
  if(HL.phase==="end"){b.append(h("div",{className:"panel"},h("h2",{textContent:"🏆 "+(HL.winners.length?HL.winners.map(p=>p.n).join(" & ")+" gewinnt!":"Kein Sieger")}),h("p",{className:"wtxt",textContent:HL.rank.map((p,i)=>(i+1)+". "+p.n+" – Serie "+p.streak).join("\n")}),
    h("div",{className:"picks"},h("button",{className:"good",textContent:"🔁 Neue Runde",onclick:()=>hlStart(HL.code)}),h("button",{textContent:"Zur Lobby",onclick:()=>{const c=HL.code;HL=null;admOpen(c)}}))));return}
  const rev=HL.phase==="rev";b.append(h("p",{className:"hint",textContent:"Runde "+HL.rid+" · "+HL.set}));
  b.append(h("div",{className:"hlrow"},hlCard("Aktuell",a.n,a.v,HL.unit),h("div",{className:"hlvs",textContent:"vs"}),hlCard("Nächste Karte",nx.n,nx.v,HL.unit,!rev)));
  b.append(h("div",{className:"panel",style:"margin-top:14px"},h("h2",{textContent:"Spieler"}),h("p",{className:"wtxt",textContent:HL.pl.map(p=>(p.alive?(rev?(HL.res[p.uid]?"✅":"❌"):(HL.ans[p.uid]?"✔":"⏳")):"💀")+" "+p.av+" "+p.n+" – Serie "+p.streak+(rev&&HL.ans[p.uid]?" (tippte "+(HL.ans[p.uid]==="h"?"höher":"niedriger")+")":"")+(OFF.has(p.uid)?" 📴":"")).join("\n")}),
    h("div",{className:"picks"},rev?h("button",{className:"good",textContent:"Nächste Runde",onclick:hlNext}):h("button",{textContent:"Jetzt auswerten (Fehlende = falsch)",onclick:hlReveal}),h("button",{className:"danger",textContent:"Spiel beenden",onclick:()=>hlEnd("")}))))}
/* ---- Spieleransicht ---- */
function plHL(b){const x=IBV&&IBV.hl;if(!x)return;const c=h("div",{className:"panel",style:"margin-top:16px"});
  if(x.ph==="end"){c.append(h("h2",{textContent:x.win?"🏆 Du hast gewonnen!":"Spiel beendet"}),h("p",{className:"wtxt",textContent:(x.ranking||[]).join("\n")}))}
  else{c.append(h("h2",{textContent:"Runde "+(x.round||"")+" · Serie "+(x.streak||0)}));
    if(x.ph==="out")c.append(h("p",{className:"wtxt",textContent:"💀 Du bist ausgeschieden. Schau zu, bis das Spiel endet."}));
    c.append(h("div",{className:"hlrow"},hlCard("Aktuell",x.a.n,x.a.v,x.unit),h("div",{className:"hlvs",textContent:"vs"}),hlCard("Nächste Karte",x.b.n,x.b.v,x.unit,x.ph!=="rev")));
    if(x.ph==="q"){const done=PM.hl===x.rid;c.append(h("div",{className:"picks"},h("button",{className:"good",disabled:done,textContent:"⬆ Höher",onclick:()=>{PM.hl=x.rid;plAct({k:"hl",rid:x.rid,g:"h"});plDraw()}}),h("button",{className:"danger",disabled:done,textContent:"⬇ Niedriger",onclick:()=>{PM.hl=x.rid;plAct({k:"hl",rid:x.rid,g:"l"});plDraw()}})),done?h("p",{className:"wtxt",textContent:"✔ Antwort gesendet – warte auf die anderen …"}):"")}
    else if(x.ph==="rev"){c.append(h("p",{className:"wtxt",textContent:x.alive===false&&!x.ok?(x.answered?"❌ Leider falsch.":"❌ Keine Antwort."):x.ok?"✅ Richtig!":"Runde vorbei."}))}}
  if(x.players&&x.ph!=="end")c.append(h("p",{className:"wtxt",textContent:x.players.map(p=>(p.alive?"🟢 ":"💀 ")+p.n+" ("+p.streak+")").join("\n")}));b.append(c)}
