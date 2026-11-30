/* ===== Higher or Lower als Zahlenstrahl: Karten richtig einsortieren, 3 Leben pro Team ===== */
const HL_BUILTIN={
 "Städte (Einwohner)":{unit:"Einwohner",items:[["Berlin",3750000],["Hamburg",1890000],["München",1510000],["Köln",1020000],["Frankfurt am Main",770000],["Stuttgart",630000],["Leipzig",620000],["Dresden",560000],["Wien",2000000],["Zürich",440000],["Paris",2100000],["London",8800000],["Madrid",3300000],["Rom",2800000],["New York",8300000],["Tokio",14000000],["Istanbul",15500000]]},
 "Berge (Höhe in m)":{unit:"m",items:[["Brocken",1141],["Großer Arber",1456],["Feldberg (Schwarzwald)",1493],["Watzmann",2713],["Zugspitze",2962],["Mount Fuji",3776],["Großglockner",3798],["Matterhorn",4478],["Mont Blanc",4806],["Elbrus",5642],["Kilimandscharo",5895],["Denali",6190],["Aconcagua",6961],["Mount Everest",8849]]},
 "Länder (Fläche in km²)":{unit:"km²",items:[["Schweiz",41300],["Österreich",83900],["Island",103000],["Italien",301300],["Deutschland",357600],["Spanien",506000],["Frankreich",551700],["Indien",3287000],["Australien",7692000],["Brasilien",8516000],["China",9597000],["USA",9834000],["Kanada",9985000],["Russland",17098000]]},
 "Flüsse (Länge in km)":{unit:"km",items:[["Themse",346],["Neckar",362],["Inn",517],["Mosel",545],["Weser",452],["Main",524],["Seine",777],["Oder",854],["Elbe",1094],["Rhein",1230],["Donau",2850],["Wolga",3530],["Jangtse",6300],["Mekong",4350],["Nil",6650]]},
 "Tiere (Höchstgeschwindigkeit, ca. km/h)":{unit:"km/h",items:[["Elefant",40],["Feldhase",72],["Pferd (Quarter Horse, Sprint)",88],["Usain Bolt",44],["Hauskatze",48],["Giraffe",55],["Grizzlybär",56],["Strauß",70],["Löwe",80],["Gepard",110],["Wanderfalke (Sturzflug)",320]]}
};
const HLSETS=()=>Object.assign({},HL_BUILTIN,Store.lsGet("-hlsets",{}));
const LIVES=3,hearts=n=>"❤️".repeat(Math.max(0,n))+"🖤".repeat(Math.max(0,LIVES-n));
let HL=null;
const hlFmt=(v,u)=>Number(v).toLocaleString("de-DE")+(u?" "+u:"");
const hlMenu=()=>{if(HL&&HL.mode==="solo")HL=null;go("hub")};
$("hlMenu").onclick=hlMenu;$("hlLobby").onclick=()=>admOpen(HL?HL.code:null);
const hlPick=(sel,l)=>Object.keys(HLSETS()).filter(n=>(sel||[]).includes(n));
/* ---- Engine (läuft im Spielleiter-Browser bzw. auf dem Einzelgerät) ---- */
function zsInit(o){HL={mode:o.mode,code:o.code,sets:o.sets,base:o.base,teams:o.teams.map(t=>Object.assign({lives:LIVES,alive:true,ok:0,okAll:0,score:0},t)),strahl:0,rid:0,eid:"h"+Date.now()};zsStrahl()}
function zsStrahl(){HL.strahl++;HL.set=HL.sets[HL.strahl-1];const S=HLSETS()[HL.set];HL.unit=S.unit;const items=shuffle(S.items.map(x=>({n:x[0],v:+x[1]})));
  items.sort((a,b)=>a.v-b.v);const mid=items.splice(Math.floor(items.length/2),1)[0];mid.s=1;shuffle(items);
  HL.axis=[mid];HL.deck=items;HL.teams.forEach(t=>{t.lives=LIVES;t.alive=true;t.ok=0});HL.sres=null;HL.turn=(HL.strahl-1)%HL.teams.length;zsAsk()}
function zsAsk(){HL.rid++;HL.phase="place";HL.last=null;zsPush()}
function zsDisp(){const ax=HL.axis.map(x=>({n:x.n,v:x.v,s:x.s}));if(HL.phase!=="rev"||!HL.last||!HL.last.ok)return{list:ax,idx:-1};const idx=HL.last.slot;ax[idx].f="ok";return{list:ax,idx}}
function zsPlace(slot,name){if(!HL||HL.phase!=="place")return;const t=HL.teams[HL.turn],ax=HL.axis,di=HL.deck.findIndex(x=>x.n===name),c=HL.deck[di];let ok=false;
  if(c)ok=Number.isInteger(slot)&&slot>=0&&slot<=ax.length&&(slot===0||ax[slot-1].v<=c.v)&&(slot===ax.length||c.v<=ax[slot].v);
  HL.last={ok,slot,card:{n:c?c.n:"–",v:ok?c.v:null},by:t.n};t.total=(t.total||0)+1;
  if(ok){HL.deck.splice(di,1);ax.splice(slot,0,{n:c.n,v:c.v});t.ok++;t.okAll++}else{t.lives--;if(t.lives<=0){t.lives=0;t.alive=false}}
  HL.phase="rev";zsPush();sfx(ok?"ok":"bad");clearTimeout(HL.tm);if(HL.mode==="room")zsRevTimer()}
function zsAdvance(){if(!HL||HL.phase!=="rev")return;clearTimeout(HL.tm);const al=HL.teams.filter(t=>t.alive).length,multi=HL.teams.length>1;
  if((multi?al<=1:al===0)||HL.deck.length===0)return zsStrahlEnd();let i=HL.turn;do{i=(i+1)%HL.teams.length}while(!HL.teams[i].alive);HL.turn=i;zsAsk()}
function zsStrahlEnd(){clearTimeout(HL.tm);const T=HL.teams,al=T.filter(t=>t.alive),pts=HL.base*HL.strahl;let win=[],aw=pts;
  if(T.length===1){const t=T[0];win=t.lives>0?[t]:[];aw=Math.round(pts*t.lives/LIVES);t.score+=aw}
  else{if(al.length===1)win=al;else if(al.length){const m=Math.max(...al.map(t=>t.lives)),c=al.filter(t=>t.lives===m),o=Math.max(...c.map(t=>t.ok));win=c.filter(t=>t.ok===o)}win.forEach(t=>t.score+=pts)}
  HL.sres={win:win.map(t=>t.n),pts:aw};HL.phase="sEnd";zsPush();if(win.length)sfx("fan")}
function zsNext(){if(!HL||HL.phase!=="sEnd")return;HL.strahl<HL.sets.length?zsStrahl():zsFinish()}
function zsFinish(){if(!HL)return;clearTimeout(HL.tm);HL.phase="end";const r=[...HL.teams].sort((a,b)=>b.score-a.score),top=r[0].score,win=r.filter(t=>t.score===top&&top>0);HL.rank=r;HL.winners=win;
  if(HL.mode==="room")HL.teams.forEach(t=>{const w=win.includes(t),ach=t.okAll>=10?["orakel"]:[];t.me={id:HL.eid,game:"hl",win:w,pts:t.score,info:"Platz "+(r.indexOf(t)+1)+" von "+r.length+" · "+t.score+" Punkte",ach}});
  zsPush();if(HL.mode==="room")setStatus(HL.code,"open");if(win.length)confetti(2500)}
function zsPayload(t){const d=zsDisp(),L=HL.last,T=HL.teams[HL.turn];
  const p={ph:HL.phase,rid:HL.rid,strahl:{i:HL.strahl,of:HL.sets.length,set:HL.set,unit:HL.unit,pts:HL.base*HL.strahl},axis:d.list,idx:d.idx,pool:HL.phase==="place"?HL.deck.map(x=>x.n).sort((a,b)=>a.localeCompare(b,"de")):[],turn:T.n,myTurn:HL.phase==="place"&&T===t,
    teams:HL.teams.map(x=>({n:x.n,lives:x.lives,score:x.score,alive:x.alive})),me:{lives:t.lives,alive:t.alive,score:t.score}};
  if(HL.phase==="rev"&&L)p.last=L.ok?{ok:true,by:L.by,card:L.card,left:(d.list[d.idx-1]||{}).n,right:(d.list[d.idx+1]||{}).n}:{ok:false,by:L.by,card:{n:L.card.n}};
  if(HL.phase==="sEnd")p.sres=HL.sres;if(HL.phase==="end"){p.ranking=HL.rank.map((x,i)=>(i+1)+". "+x.n+" – "+x.score+" Punkte");p.win=HL.winners.includes(t);p.me2=t.me}return p}
function zsPush(){if(HL.mode==="room"){zsSave();HL.teams.forEach(t=>ibSet(t.uid,{hl:zsPayload(t)}))}hlDraw()}
/* ---- Spielstand sichern (nur Online-Lobby): nach Neuladen des Spielleiters geht es an derselben Stelle weiter ---- */
function zsSave(){if(HL.phase==="end")return gDrop(HL.code);const o=Object.assign({},HL);delete o.tm;delete o.rank;delete o.winners;gSave(HL.code,"hl",o)}
const zsValid=o=>o.mode==="room"&&Array.isArray(o.teams)&&o.teams.length>0&&o.teams.every(t=>t&&typeof t.uid==="string")&&Array.isArray(o.axis)&&o.axis.length>0&&Array.isArray(o.deck)&&Array.isArray(o.sets)&&["place","rev","sEnd"].includes(o.phase)&&Number.isInteger(o.turn)&&o.turn>=0&&o.turn<o.teams.length&&(o.phase!=="rev"||!!o.last)&&(o.phase!=="sEnd"||!!o.sres);
function zsResume(o){HL=Object.assign({},o,{tm:null});HL.rid=(HL.rid|0)+1;if(HL.phase==="rev")zsRevTimer();zsPush()}
function zsRevTimer(){clearTimeout(HL.tm);const rid=HL.rid;HL.tm=setTimeout(()=>{if(HL&&HL.phase==="rev"&&HL.rid===rid)zsAdvance()},4500)}
/* ---- Lobby-Anbindung ---- */
function hlStart(c){const L=LOBS[c],uids=Object.keys(L.members||{});if(!uids.length)return ask("Es sind noch keine Spieler in der Lobby.",{alert:1});
  const sets=hlPick(L.settings.hsets);if(!sets.length)return ask("Wähle mindestens eine Kategorie.",{alert:1});
  zsInit({mode:"room",code:c,sets,base:L.settings.hbase||100,teams:uids.map(u=>({uid:u,n:L.members[u].n,av:L.members[u].av}))});
  uids.forEach(u=>{IBX[u]=Object.assign({lob:baseOf(c)},{hl:zsPayload(HL.teams.find(t=>t.uid===u))})});setStatus(c,"running");go("hl")}
function hlAct(uid,code,d){if(!HL||HL.mode!=="room"||HL.code!==code||HL.phase!=="place"||d.rid!==HL.rid||!Number.isInteger(d.slot)||typeof d.name!=="string"||d.name.length>200)return;if(HL.teams[HL.turn].uid!==uid)return;zsPlace(d.slot,d.name)}
function hlDrop(u){if(!HL||HL.mode!=="room")return;const t=HL.teams.find(x=>x.uid===u);if(!t||!t.alive)return;if(HL.phase==="place"&&HL.teams[HL.turn]===t){t.lives=1;zsPlace(-1,null)}else{t.lives=0;t.alive=false;zsPush()}}
function hlSettings(sp,c,L,run){const sel=L.settings.hsets||[],box=h("div",{});
  Object.keys(HLSETS()).forEach(n=>{const cb=h("input",{type:"checkbox",checked:sel.includes(n),disabled:run});cb.setAttribute("aria-label",n);cb.onchange=()=>lbUpd(c,x=>{const s=new Set(x.settings.hsets||[]);cb.checked?s.add(n):s.delete(n);x.settings.hsets=[...s]});box.append(h("label",{className:"wrow"},cb,h("span",{textContent:" "+n})))});
  const bp=h("input",{type:"number",min:10,step:10,value:L.settings.hbase||100,className:"cname",disabled:run});bp.setAttribute("aria-label","Basispunkte");bp.onchange=()=>lbUpd(c,x=>{x.settings.hbase=Math.max(10,parseInt(bp.value,10)||100)});
  sp.append(h("p",{className:"wtxt",textContent:"Kategorien (jede ist ein Zahlenstrahl, in dieser Reihenfolge):"}),box,h("p",{className:"wtxt",textContent:"Punkte für den 1. Zahlenstrahl (der n-te gibt n-mal so viele):"}),bp,
    h("p",{className:"wtxt",textContent:"Jeder Spieler ist ein Team mit 3 Leben. Reihum sortiert jeder eine Karte auf dem Strahl ein. Falsch = 1 Leben weniger. Wer zuletzt steht oder die meisten Leben hat, bekommt die Punkte."}))}
/* ---- Darstellung ---- */
function hlDraw(){const b=$("hlBody");b.innerHTML="";$("hlLobby").hidden=!(HL&&HL.mode==="room");if(!HL)return hlSetupUI(b);zsView(b,HL.mode==="solo")}
const zsTeams=(T,turn,mark)=>h("div",{className:"zteams"},...T.map((t,i)=>h("div",{className:"zt"+(mark&&i===turn?" on":"")+(t.alive?"":" dead"),textContent:t.n+"\n"+hearts(t.lives)+"\n"+t.score+" P"})));
function zsAxis(list,unit,onSlot){const w=h("div",{className:"axis"}),row=h("div",{className:"arow"});
  w.append(h("div",{className:"alabel"},h("span",{textContent:"◀ niedrig"}),h("span",{textContent:"hoch ▶"})));
  for(let i=0;i<=list.length;i++){if(onSlot){const s=h("div",{className:"slot",textContent:"▾"});s.__cb=nm=>onSlot(i,nm);row.append(s)}else row.append(h("span",{className:"gap"}));
    if(i<list.length){const x=list[i],c=h("div",{className:"zc"+(x.f?" "+x.f:"")+(x.s?" start":"")},x.s?h("small",{textContent:"★ Start · Mittelwert"}):"",h("b",{textContent:x.n}),h("span",{textContent:hlFmt(x.v,unit)}));row.append(c)}}
  w.append(row);const ctr=()=>{const e=row.querySelector(".zc.start");if(e&&w.isConnected)w.scrollLeft=e.offsetLeft-(w.clientWidth-e.offsetWidth)/2};setTimeout(ctr,0);setTimeout(ctr,120);return w}
function zsDrag(card,nm){card.classList.add("drag");card.style.touchAction="none";card.style.cursor="grab";
  card.addEventListener("pointerdown",e=>{if(e.button>0)return;e.preventDefault();const g=card.cloneNode(true);g.classList.add("ghost");document.body.append(g);
    const mv=ev=>{g.style.left=ev.clientX+"px";g.style.top=ev.clientY+"px";g.style.display="none";const el=document.elementFromPoint(ev.clientX,ev.clientY);g.style.display="";
      document.querySelectorAll(".slot.hot").forEach(x=>x.classList.remove("hot"));const sl=el&&el.closest&&el.closest(".slot");if(sl)sl.classList.add("hot");return sl};
    const up=ev=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",cn);const sl=mv(ev);g.remove();document.querySelectorAll(".slot.hot").forEach(x=>x.classList.remove("hot"));if(sl&&sl.__cb)sl.__cb(nm)};
    const cn=()=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",cn);g.remove()};
    window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",cn);mv(e)})}
function zsPool(names,can,onDrop){const w=h("div",{className:"pool"});w.append(h("p",{className:"hint",textContent:can?"Wähle ein Wort und ziehe es per Drag & Drop auf die Achse:":"Noch nicht einsortiert ("+names.length+"):"}));
  const r=h("div",{className:"chips"});names.forEach(n=>{const c=h("div",{className:"chip",textContent:n});if(can)zsDrag(c,n);r.append(c)});w.append(r);return w}
function zsView(b,solo){const t=HL.teams[HL.turn],u=HL.unit,d=zsDisp();
  b.append(h("p",{className:"hint",textContent:"Zahlenstrahl "+HL.strahl+"/"+HL.sets.length+" · "+HL.set+" · "+HL.base*HL.strahl+" Punkte"}));
  if(HL.phase==="end"){b.append(h("div",{className:"panel"},h("h2",{textContent:"🏆 "+(HL.winners.length?HL.winners.map(x=>x.n).join(" & ")+" gewinnt!":"Kein Sieger")}),h("p",{className:"wtxt",textContent:HL.rank.map((x,i)=>(i+1)+". "+x.n+" – "+x.score+" Punkte").join("\n")}),
    h("div",{className:"picks"},solo?h("button",{className:"good",textContent:"🔁 Nochmal",onclick:()=>{HL=null;hlDraw()}}):h("button",{className:"good",textContent:"🔁 Neue Runde",onclick:()=>hlStart(HL.code)}),solo?h("button",{textContent:"🏠 Menü",onclick:hlMenu}):h("button",{textContent:"Zur Lobby",onclick:()=>{const c=HL.code;HL=null;admOpen(c)}}))));return}
  b.append(zsTeams(HL.teams,HL.turn,HL.phase==="place"||HL.phase==="rev"));
  if(HL.phase==="sEnd"){const s=HL.sres,last=HL.strahl>=HL.sets.length;b.append(zsAxis(d.list,u),h("div",{className:"panel",style:"margin-top:12px"},h("h2",{textContent:"Zahlenstrahl geschafft"}),h("p",{className:"wtxt",textContent:(s.win.length?"🏅 "+s.win.join(" & ")+" bekommt"+(s.win.length>1?"en":"")+" "+s.pts+" Punkte.":"Niemand bekommt Punkte.")}),
    h("button",{className:"good",textContent:last?"Zum Endergebnis":"▶ Nächster Zahlenstrahl",onclick:zsNext})));return}
  if(HL.phase==="place"){const names=HL.deck.map(x=>x.n).sort((a,b)=>a.localeCompare(b,"de"));
    b.append(h("p",{className:"hint",textContent:solo?t.n+" ist dran – wähle ein Wort und ziehe es auf die richtige Stelle der Achse.":"⏳ "+t.n+" ist dran …"}),zsAxis(d.list,u,solo?(sl,nm)=>zsPlace(sl,nm):null),zsPool(names,solo));
    if(!solo)b.append(h("div",{className:"picks"},h("button",{textContent:"⏭ Zug überspringen (−1 Leben)",onclick:()=>zsPlace(-1,null)}),h("button",{className:"danger",textContent:"Spiel beenden",onclick:zsFinish})));
    else b.append(h("div",{className:"picks"},h("button",{className:"danger",textContent:"Spiel beenden",onclick:async()=>{if(await ask("Spiel beenden?"))zsFinish()}})))}
  else{const L=HL.last;b.append(zsAxis(d.list,u),h("div",{className:"panel",style:"margin-top:12px"},h("h2",{textContent:L.ok?"✅ Richtig!":"❌ Falsch – "+L.by+" verliert ein Leben"}),
    h("p",{className:"wtxt",textContent:L.ok?"„"+L.card.n+"“ ("+hlFmt(L.card.v,u)+") liegt jetzt auf der Achse.":"„"+L.card.n+"“ liegt dort nicht richtig und bleibt im Deck."}),h("button",{textContent:"Weiter",onclick:zsAdvance})))}}
function hlSetupUI(b){const sets=HLSETS(),names=Object.keys(sets);hlSetupUI.sel=hlSetupUI.sel||names.slice(0,3);
  const box=h("div",{});names.forEach(n=>{const cb=h("input",{type:"checkbox",checked:hlSetupUI.sel.includes(n)});cb.setAttribute("aria-label",n);cb.onchange=()=>{hlSetupUI.sel=names.filter(k=>k===n?cb.checked:hlSetupUI.sel.includes(k))};box.append(h("label",{className:"wrow"},cb,h("span",{textContent:" "+n})))});
  const pi=h("input",{className:"cname",value:hlSetupUI.p||"Team 1, Team 2",placeholder:"Teamnamen, mit Komma getrennt"});pi.setAttribute("aria-label","Teamnamen");
  const bp=h("input",{type:"number",min:10,step:10,className:"cname",value:hlSetupUI.b||100});bp.setAttribute("aria-label","Basispunkte");
  b.append(h("div",{className:"panel"},h("h2",{textContent:"📈 Higher or Lower – Zahlenstrahl"}),h("p",{className:"wtxt",textContent:"Auf der Achse liegt eine Karte mit Wert. Reihum sortiert jedes Team eine neue Karte ein (höher oder niedriger als die bekannten). Falsch = 1 von 3 Leben weg. Wer zuletzt steht oder die meisten Leben hat, bekommt die Punkte des Zahlenstrahls, dann folgt der nächste.\nOnline mit eigenen Handys: Hub → Spiel leiten → Higher-or-Lower-Lobby."}),
    h("p",{className:"wtxt",textContent:"Kategorien (Reihenfolge der Zahlenstrahlen):"}),box,h("p",{className:"wtxt",textContent:"Teams (Komma getrennt):"}),pi,h("p",{className:"wtxt",textContent:"Punkte für den 1. Zahlenstrahl (der n-te gibt n-mal so viele):"}),bp,
    h("button",{className:"good",textContent:"▶ Starten",onclick:()=>{hlSetupUI.p=pi.value;hlSetupUI.b=bp.value;const nm=pi.value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,6),sl=hlPick(hlSetupUI.sel);if(!nm.length||!sl.length)return ask("Mindestens ein Team und eine Kategorie wählen.",{alert:1});
      zsInit({mode:"solo",sets:sl,base:Math.max(10,parseInt(bp.value,10)||100),teams:nm.map(n=>({n}))});}})));
  const nm=h("input",{className:"cname",placeholder:"Name der Liste, z. B. Filme (Einnahmen)"}),un=h("input",{className:"cname",placeholder:"Einheit, z. B. Mio. $"}),ta=h("textarea",{className:"cname",rows:5,placeholder:"Pro Zeile: Name; Zahl\nBeispiel:\nTitanic; 2264"});
  [nm,un,ta].forEach((e,i)=>e.setAttribute("aria-label",["Listenname","Einheit","Einträge"][i]));
  const d=h("details",{className:"panel",style:"margin-top:16px"},h("summary",{textContent:"✏️ Eigene Liste anlegen"}),nm,un,ta,h("button",{textContent:"Liste speichern",onclick:()=>{const items=ta.value.split("\n").slice(0,500).map(l=>l.split(/;|\t/)).map(x=>[clean(x[0]||"",80),parseFloat(String(x[1]||"").replace(",","."))]).filter(x=>x[0]&&isFinite(x[1])&&Math.abs(x[1])<=1e15);
      const n=clean(nm.value,40);if(!n||items.length<5)return ask("Name und mindestens 5 Zeilen im Format „Name; Zahl“ nötig.",{alert:1});if(HL_BUILTIN[n])return ask("Dieser Name ist schon vergeben.",{alert:1});
      const o=Store.lsGet("-hlsets",{});o[n]={unit:clean(un.value,20),items};Store.lsSet("-hlsets",o);toast("Liste gespeichert");hlSetupUI.sel=[...(hlSetupUI.sel||[]),n];hlDraw()}}));
  const mine=Object.keys(Store.lsGet("-hlsets",{}));if(mine.length)d.append(h("p",{className:"wtxt",textContent:"Eigene Listen: "+mine.join(", ")}),h("button",{className:"danger",textContent:"Alle eigenen Listen löschen",onclick:async()=>{if(await ask("Alle eigenen Listen löschen?")){Store.lsSet("-hlsets",{});hlSetupUI.sel=null;hlDraw()}}}));
  b.append(d)}
/* ---- Spieleransicht ---- */
function plHL(b){const x=IBV&&IBV.hl;if(!x)return;const c=h("div",{className:"panel",style:"margin-top:16px"});
  c.append(h("h2",{textContent:"Zahlenstrahl "+x.strahl.i+"/"+x.strahl.of+" · "+x.strahl.set}),h("p",{className:"wtxt",textContent:"Punkte für diesen Strahl: "+x.strahl.pts}),
    h("div",{className:"zteams"},...x.teams.map(t=>h("div",{className:"zt"+(t.n===x.turn&&x.ph==="place"?" on":"")+(t.alive?"":" dead"),textContent:t.n+"\n"+hearts(t.lives)+"\n"+t.score+" P"}))));
  if(x.ph==="end"){c.append(h("h2",{textContent:x.win?"🏆 Du hast gewonnen!":"Spiel beendet"}),h("p",{className:"wtxt",textContent:(x.ranking||[]).join("\n")}))}
  else{if(x.ph==="rev"&&PM.hlsfx!==x.rid){PM.hlsfx=x.rid;sfx(x.last&&x.last.ok?"ok":"bad")}
    const can=x.ph==="place"&&x.myTurn&&PM.hlp!==x.rid;
    if(x.ph==="place")c.append(h("p",{className:"wtxt",textContent:!x.me.alive?"💀 Du bist in diesem Zahlenstrahl ausgeschieden.":x.myTurn?(can?"Du bist dran!":"✔ Gesendet …"):"Warte auf "+x.turn+" …"}));
    c.append(zsAxis(x.axis,x.strahl.unit,can?(i,nm)=>{PM.hlp=x.rid;plAct({k:"hl",rid:x.rid,slot:i,name:nm});plDraw()}:null));
    if(x.ph==="place")c.append(zsPool(x.pool,can));
    if(x.ph==="rev"&&x.last)c.append(h("p",{className:"wtxt",textContent:x.last.ok?"✅ "+x.last.by+" lag richtig: „"+x.last.card.n+"“ ("+hlFmt(x.last.card.v,x.strahl.unit)+")":"❌ "+x.last.by+" lag falsch und verliert ein Leben. „"+x.last.card.n+"“ bleibt im Deck."}));
    if(x.ph==="sEnd"&&x.sres)c.append(h("p",{className:"wtxt",textContent:(x.sres.win.length?"🏅 "+x.sres.win.join(" & ")+" bekommt "+x.sres.pts+" Punkte.":"Niemand bekommt Punkte.")+"\nGleich geht es weiter …"}))}
  b.append(c)}
