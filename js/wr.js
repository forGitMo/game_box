/* ===== Würfelreise: Würfel-Brettspiel (Online-Lobby). Wer zuerst das Ziel erreicht, gewinnt.
   Landet jemand auf 🎯 oder 📈, spielen alle ein kurzes Minispiel; wer richtig liegt, zieht vor. ===== */
/* Brett: 42 Felder (0 = Start, 41 = Ziel), Schlangenpfad 7 Spalten × 6 Reihen von unten nach oben. */
const WR_LAYOUT="S..q.h.f.w"+"q.rh.p.qb."+"h.wq.f.hq."+"b.qh.pw.qh"+".Z";
const WR_GOAL=WR_LAYOUT.length-1,WR_COLS=7,WR_PORT={15:22,35:38},WR_STEP=3,WR_WIN=2,WR_BONUS=1,WR_TIME=25;
const WR_F={".":["","Leeres Feld"],q:["🎯","Quizfeld: alle beantworten eine Frage"],h:["📈","Zahlenstrahl: höher oder niedriger?"],w:["🐺","Wolfsfeld: schicke jemanden 3 Felder zurück"],
  f:["⏩","Rückenwind: 3 Felder vor"],b:["⏪","Steinschlag: 3 Felder zurück"],p:["🌀","Abkürzung"],r:["🎲","Nochmal würfeln"],S:["🏁","Start"],Z:["🏰","Ziel"]};
const WR_AREA=["Wiese","Wald","Höhle","Berg"],wrArea=i=>Math.min(3,Math.floor(i/(WR_LAYOUT.length/4)));
const DIE=["","⚀","⚁","⚂","⚃","⚄","⚅"];
let RS=null;
/* ---- Fragen für das Quizfeld: Fragenpakete + gewähltes Jeopardy-Set, ohne Bild/Audio ---- */
function wrPool(setName){const out=[],seen=new Set(),add=x=>{if(!Array.isArray(x))return;const q=String(x[0]||"").trim(),a=String(x[1]||"").trim();if(!q||!a||x[2]||x[3]||seen.has(q))return;seen.add(q);
    const t=qtype(x);out.push(t.k==="mc"?{q,a,k:"mc",opts:t.opts,ci:t.ok}:t.k==="est"&&isFinite(parseFloat(a.replace(",",".")))?{q,a,k:"est",v:parseFloat(a.replace(",","."))}:{q,a,k:""})};
  const s=sets&&sets[setName];if(s)s.cats.forEach(c=>c.q.forEach(add));Object.values(PACKS).forEach(c=>c.q.forEach(add));return out}
/* ---- Engine (läuft im Spielleiter-Browser) ---- */
function wrInit(o){RS={code:o.code,qset:o.qset,players:o.players.map(p=>Object.assign({pos:0},p)),turn:0,rid:0,die:0,log:["Die Reise beginnt! "+o.players[0].n+" würfelt zuerst."],used:[],eid:"w"+Date.now(),phase:"roll"};wrPush()}
const wrCur=()=>RS.players[RS.turn];
const wrLog=t=>{RS.log.unshift(t);RS.log=RS.log.slice(0,8)};
function wrMove(p,d){p.pos=Math.max(0,Math.min(WR_GOAL,p.pos+d));return p.pos}
function wrRoll(n){if(!RS||RS.phase!=="roll")return;const p=wrCur();n=Number.isInteger(n)&&n>=1&&n<=6?n:1+Math.floor(Math.random()*6);RS.die=n;RS.rid++;
  const from=p.pos;wrMove(p,n);sfx("click");let t=p.n+" würfelt "+n+" → Feld "+p.pos;
  if(p.pos>=WR_GOAL){wrLog(t+" 🏰");return wrFinish([p])}
  const f=WR_LAYOUT[p.pos];
  if(f==="f"){wrMove(p,WR_STEP);wrLog(t+": ⏩ Rückenwind! Weiter auf Feld "+p.pos);if(p.pos>=WR_GOAL)return wrFinish([p]);return wrNext()}
  if(f==="b"){wrMove(p,-WR_STEP);wrLog(t+": ⏪ Steinschlag! Zurück auf Feld "+p.pos);return wrNext()}
  if(f==="p"){p.pos=WR_PORT[p.pos]||p.pos;wrLog(t+": 🌀 Abkürzung bis Feld "+p.pos);return wrNext()}
  if(f==="r"){wrLog(t+": 🎲 Nochmal würfeln!");RS.phase="roll";return wrPush()}
  if(f==="w"&&RS.players.length>1){wrLog(t+": 🐺 Wolfsfeld! "+p.n+" schickt jemanden 3 Felder zurück.");RS.phase="wolf";wrTimer(WR_TIME,()=>wrWolf(null));return wrPush()}
  if(f==="q"||f==="h"){wrLog(t+": "+(f==="q"?"🎯 Quiz":"📈 Zahlenstrahl")+" für alle!");return wrMiniStart(f)}
  wrLog(t+(from===p.pos?"":"."));wrNext()}
function wrNext(){RS.turn=(RS.turn+1)%RS.players.length;RS.phase="roll";RS.rid++;wrPush()}
function wrTimer(sec,fn){clearTimeout(RS.tm);RS.until=Date.now()+sec*1000;const rid=RS.rid;RS.tm=setTimeout(()=>{if(RS&&RS.rid===rid)fn()},sec*1000)}
function wrWolf(uid){if(!RS||RS.phase!=="wolf")return;const me=wrCur(),others=RS.players.filter(x=>x!==me);let t=others.find(x=>x.uid===uid);
  if(!t){const top=Math.max(...others.map(x=>x.pos));t=others.find(x=>x.pos===top)}
  wrMove(t,-WR_STEP);wrLog("🐺 "+me.n+" schickt "+t.n+" zurück auf Feld "+t.pos+".");sfx("bad");clearTimeout(RS.tm);wrNext()}
function wrMiniStart(f){let m;
  if(f==="q"){const pool=wrPool(RS.qset);let fr=pool.filter(x=>!RS.used.includes(x.q));if(!fr.length){RS.used=[];fr=pool}
    const x=fr[Math.floor(Math.random()*fr.length)];RS.used.push(x.q);m=Object.assign({f:"q"},x)}
  else{const S=HLSETS(),ks=Object.keys(S).filter(k=>S[k].items.length>=2),k=ks[Math.floor(Math.random()*ks.length)],it=shuffle(S[k].items.slice());
    const a=it[0],b=it.find(y=>+y[1]!==+a[1])||it[1];m={f:"h",set:k,unit:S[k].unit,an:a[0],av:+a[1],bn:b[0],bv:+b[1]}}
  m.ans={};m.ok={};m.by=wrCur().uid;RS.mini=m;RS.phase="mini";RS.rid++;wrTimer(WR_TIME,wrMiniEnd);sfx("dd");wrPush()}
/* Antwort eines Spielers: q-mc = Index, q-est = Zahl, q (frei) = Text, h = "hi"/"lo" */
function wrAnswer(uid,v){if(!RS||RS.phase!=="mini"||!RS.players.some(p=>p.uid===uid)||uid in RS.mini.ans)return;const m=RS.mini;
  if(m.f==="h"){if(v!=="hi"&&v!=="lo")return}else if(m.k==="mc"){if(!Number.isInteger(v)||v<0||v>=m.opts.length)return}
  else if(m.k==="est"){v=parseFloat(String(v).slice(0,40).replace(",","."));if(!isFinite(v)||Math.abs(v)>1e15)return}else{v=clean(typeof v==="string"?v:"",60);if(!v)return}
  m.ans[uid]=v;const on=RS.players.filter(p=>!OFF.has(p.uid));if(on.every(p=>p.uid in m.ans))wrMiniEnd();else wrPush()}
function wrMiniEnd(){if(!RS||RS.phase!=="mini")return;clearTimeout(RS.tm);const m=RS.mini,A=m.ans;
  if(m.f==="h"){const c=m.bv>m.av?"hi":"lo";RS.players.forEach(p=>m.ok[p.uid]=A[p.uid]===c)}
  else if(m.k==="mc")RS.players.forEach(p=>m.ok[p.uid]=A[p.uid]===m.ci)
  else if(m.k==="est"){const d=RS.players.filter(p=>p.uid in A).map(p=>Math.abs(A[p.uid]-m.v)),best=d.length?Math.min(...d):null;RS.players.forEach(p=>m.ok[p.uid]=p.uid in A&&Math.abs(A[p.uid]-m.v)===best)}
  else{RS.players.forEach(p=>m.ok[p.uid]=false);RS.phase="judge";RS.rid++;return wrPush()}
  wrMiniPay()}
function wrJudge(uid,v){if(!RS||RS.phase!=="judge"||!(uid in RS.mini.ok))return;RS.mini.ok[uid]=!!v;wrPush()}
function wrMiniPay(){const m=RS.mini,win=[],right=[];
  RS.players.forEach(p=>{if(!m.ok[p.uid])return;right.push(p.n);wrMove(p,WR_WIN+(p.uid===m.by?WR_BONUS:0));if(p.pos>=WR_GOAL)win.push(p)});
  m.right=right;wrLog(right.length?"✅ Richtig: "+right.join(", ")+" (+"+WR_WIN+" Felder"+(m.ok[m.by]?", "+wrCur().n+" +"+(WR_WIN+WR_BONUS):"")+")":"❌ Niemand lag richtig.");
  RS.phase="rev";RS.rid++;sfx(right.length?"ok":"bad");wrPush();if(win.length)return wrFinish(win);wrTimer(7,wrMiniDone)}
function wrMiniDone(){if(!RS||RS.phase!=="rev")return;clearTimeout(RS.tm);RS.mini=null;wrNext()}
function wrFinish(win){clearTimeout(RS.tm);RS.phase="end";RS.rid++;RS.winners=win.map(p=>p.uid);const r=[...RS.players].sort((a,b)=>b.pos-a.pos);RS.rank=r;
  wrLog("🏆 "+win.map(p=>p.n).join(" & ")+" "+(win.length>1?"erreichen":"erreicht")+" das Ziel!");
  RS.players.forEach(p=>{const w=RS.winners.includes(p.uid);p.me={id:RS.eid,game:"wr",win:w,pts:p.pos,info:"Platz "+(w?1:r.indexOf(p)+1)+" von "+r.length,ach:w?["reise"]:[]}});
  wrPush();setStatus(RS.code,"open");confetti(2500);sfx("fan")}
function wrDrop(u){if(!RS)return;const i=RS.players.findIndex(p=>p.uid===u);if(i<0)return;const cur=wrCur(),gone=RS.players[i];RS.players.splice(i,1);
  if(!RS.players.length){gDrop(RS.code);RS=null;return}if(RS.phase==="end")return wrPush();
  if(RS.mini){delete RS.mini.ans[u];delete RS.mini.ok[u]}
  if(cur.uid===u){RS.turn=i%RS.players.length;if(RS.phase==="roll"||RS.phase==="wolf"){clearTimeout(RS.tm);RS.phase="roll";RS.rid++}}else RS.turn=RS.players.indexOf(cur);
  wrLog("👋 "+gone.n+" hat das Spiel verlassen.");wrPush()}
/* ---- Senden: jeder bekommt nur, was er sehen darf (Lösung erst nach dem Aufdecken) ---- */
function wrMiniView(m,uid,ph){if(!m)return null;const open=ph==="rev"||ph==="judge",v={f:m.f,n:Object.keys(m.ans).length,mine:uid in m.ans?m.ans[uid]:null,until:Math.max(0,Math.round((RS.until-Date.now())/1000))};
  if(m.f==="h")Object.assign(v,{set:m.set,unit:m.unit,an:m.an,av:m.av,bn:m.bn},open?{bv:m.bv}:{});else Object.assign(v,{q:m.q,k:m.k,opts:m.opts},open?{a:m.a}:{});
  if(open){v.right=m.right||[];v.ok=!!m.ok[uid]}return v}
function wrPayload(p){const c=wrCur();return{ph:RS.phase,rid:RS.rid,die:RS.die,turn:c.n,myTurn:c.uid===p.uid,log:RS.log.slice(0,4),
  players:RS.players.map(x=>({n:x.n,av:x.av,col:x.col,pos:x.pos})),mini:wrMiniView(RS.mini,p.uid,RS.phase),
  wolf:RS.phase==="wolf"&&c.uid===p.uid?RS.players.filter(x=>x!==c).map(x=>({n:x.n,i:RS.players.indexOf(x)})):null,
  end:RS.phase==="end"?{win:RS.winners.includes(p.uid),names:RS.players.filter(x=>RS.winners.includes(x.uid)).map(x=>x.n),me:p.me}:null}}
function wrPush(){if(!RS)return;wrSave();RS.players.forEach(p=>ibSet(p.uid,{wr:wrPayload(p)}));if(!$("wr").hidden)wrDraw()}
/* ---- Spielstand sichern: nach Neuladen des Spielleiters geht die Reise an derselben Stelle weiter ---- */
function wrSave(){if(!RS)return;if(RS.phase==="end")return gDrop(RS.code);const o=Object.assign({},RS);delete o.tm;delete o.rank;gSave(RS.code,"wr",o)}
const wrValid=o=>Array.isArray(o.players)&&o.players.length>0&&o.players.every(p=>p&&typeof p.uid==="string"&&Number.isInteger(p.pos))&&["roll","wolf","mini","judge","rev"].includes(o.phase)&&Number.isInteger(o.turn)&&o.turn>=0&&o.turn<o.players.length&&(!["mini","judge","rev"].includes(o.phase)||!!o.mini);
function wrResume(o){RS=Object.assign({},o,{tm:null,log:Array.isArray(o.log)?o.log:[],used:Array.isArray(o.used)?o.used:[]});RS.rid=(RS.rid|0)+1;
  if(RS.phase==="wolf")wrTimer(WR_TIME,()=>wrWolf(null));else if(RS.phase==="mini")wrTimer(WR_TIME,wrMiniEnd);else if(RS.phase==="rev")wrTimer(7,wrMiniDone);
  wrLog("♻ Spielleiter hat neu geladen – weiter geht's!");wrPush()}
/* ---- Lobby-Anbindung ---- */
function wrStart(c){const L=LOBS[c],uids=Object.keys(L.members||{});if(uids.length<2)return ask("Es braucht mindestens 2 Spieler.",{alert:1});
  uids.forEach(u=>{IBX[u]={lob:baseOf(c)}});wrInit({code:c,qset:L.settings.set,players:shuffle(uids.map(u=>({uid:u,n:L.members[u].n,av:L.members[u].av,col:L.members[u].col})))});setStatus(c,"running");go("wr")}
function wrAct(uid,code,d){if(!RS||RS.code!==code||d.rid!==RS.rid)return;const me=wrCur().uid===uid;
  if(d.a==="roll"&&me)wrRoll();else if(d.a==="ans")wrAnswer(uid,d.v);else if(d.a==="wolf"&&me&&RS.phase==="wolf"){const t=RS.players[d.i];if(t&&t.uid!==uid)wrWolf(t.uid)}}
function wrSettings(sp,c,L,run){const sel=h("select",{disabled:run});Object.keys(sets).forEach(n=>sel.append(h("option",{textContent:n,value:n,selected:n===L.settings.set})));sel.onchange=()=>lbUpd(c,x=>{x.settings.set=sel.value});sel.setAttribute("aria-label","Fragenset");
  sp.append(h("p",{className:"wtxt",textContent:"Fragen für die 🎯 Quizfelder: dieses Jeopardy-Set plus alle Fragenpakete (ohne Bild-/Audiofragen):"}),sel,
    h("p",{className:"wtxt",textContent:"Ablauf: Reihum würfelt jeder auf seinem Handy. Wer zuerst 🏰 erreicht, gewinnt. Auf 🎯 und 📈 spielen alle ein Minispiel: richtig = "+WR_WIN+" Felder vor (wer auf dem Feld steht: +"+WR_BONUS+" extra). 2 bis 8 Spieler empfohlen."}))}
/* ---- Darstellung: Brett ---- */
function wrBoard(players,hi){const g=h("div",{className:"wrb",role:"img"}),rows=Math.ceil(WR_LAYOUT.length/WR_COLS);g.setAttribute("aria-label","Spielbrett der Würfelreise");
  for(let i=0;i<WR_LAYOUT.length;i++){const f=WR_LAYOUT[i],r=Math.floor(i/WR_COLS),cc=i%WR_COLS,col=r%2?WR_COLS-1-cc:cc,ic=WR_F[f][0];
    const cell=h("div",{className:"wrc a"+wrArea(i)+(f==="."?"":" t-"+f)+(i===hi?" hi":""),title:i+": "+WR_F[f][1]+(f==="p"?" bis Feld "+WR_PORT[i]:"")});
    cell.style.gridRow=String(rows-r);cell.style.gridColumn=String(col+1);
    cell.append(h("span",{className:"wrn",textContent:i}),h("span",{className:"wri",textContent:ic}));
    const here=(players||[]).filter(p=>p.pos===i);if(here.length)cell.append(h("span",{className:"wrt"},...here.map(p=>{const t=h("span",{className:"wrp",textContent:p.av||"🙂",title:p.n});t.style.setProperty("--c",/^#[0-9a-f]{6}$/i.test(p.col||"")?p.col:"#000");return t})));
    g.append(cell)}return g}
const wrLegend=()=>h("p",{className:"wrleg",textContent:"🎯 Quiz · 📈 Zahlenstrahl · 🐺 Wolf · ⏩ +3 · ⏪ −3 · 🌀 Abkürzung · 🎲 nochmal · 🏰 Ziel"});
const wrRank=ps=>h("div",{className:"zteams"},...[...ps].sort((a,b)=>b.pos-a.pos).map(p=>{const e=h("div",{className:"zt",textContent:(p.av||"")+" "+p.n+"\nFeld "+p.pos+(p.pos>=WR_GOAL?" 🏰":"")});e.style.boxShadow="0 0 0 3px "+(p.col||"#000");return e}));
function wrMiniText(m){if(!m)return"";if(m.f==="h")return"📈 "+m.set+"\n„"+m.an+"“ = "+hlFmt(m.av,m.unit)+"\nIst „"+m.bn+"“ höher oder niedriger?"+(m.bv!=null?"\n→ "+hlFmt(m.bv,m.unit)+" ("+(m.bv>m.av?"höher":"niedriger")+")":"");
  return"🎯 "+m.q+(m.k==="mc"?"\n"+m.opts.map((o,i)=>String.fromCharCode(65+i)+") "+o).join("\n"):m.k==="est"?"\n(Schätzfrage: wer am nächsten liegt, gewinnt)":"")+(m.a!=null?"\n→ Antwort: "+m.a:"")}
/* Spielleiter-Bildschirm */
function wrDraw(){const b=$("wrBody");if(!b)return;b.innerHTML="";if(!RS){b.append(h("div",{className:"panel"},h("p",{className:"wtxt",textContent:"Keine laufende Würfelreise. Erstelle im Spielleiterbereich eine Würfelreise-Lobby."}),h("button",{textContent:"🛠 Spiel leiten",onclick:()=>admOpen(null)})));return}
  const c=wrCur(),side=h("div",{className:"panel wrside"});
  side.append(h("h2",{textContent:RS.phase==="end"?"🏆 Spiel beendet":"Am Zug: "+(c.av||"")+" "+c.n}),h("div",{className:"wrdie",textContent:RS.die?DIE[RS.die]:"🎲"}));
  if(RS.phase==="roll")side.append(h("p",{className:"wtxt",textContent:c.n+" würfelt auf dem Handy."+(OFF.has(c.uid)?" (offline)":"")}),h("button",{textContent:"🎲 Für "+c.n+" würfeln",onclick:()=>wrRoll()}));
  if(RS.phase==="wolf")side.append(h("p",{className:"wtxt",textContent:c.n+" wählt auf dem Handy, wen der Wolf zurückschickt."}),h("button",{textContent:"🐺 Automatisch wählen (Führender)",onclick:()=>wrWolf(null)}));
  if(RS.mini){const m=RS.mini;side.append(h("p",{className:"wtxt wrq",textContent:wrMiniText(wrMiniView(m,"",RS.phase))}));
    if(RS.phase==="mini")side.append(h("p",{className:"wtxt",textContent:"Antworten: "+Object.keys(m.ans).length+"/"+RS.players.length}),h("button",{textContent:"⏹ Aufdecken",onclick:wrMiniEnd}));
    if(RS.phase==="judge"){side.append(h("p",{className:"wtxt",textContent:"Freie Antworten – tippe an, wer richtig lag:"}));
      RS.players.forEach(p=>side.append(h("div",{className:"wrow"},h("span",{textContent:p.n+": "+(p.uid in m.ans?"„"+m.ans[p.uid]+"“":"–")}),h("button",{className:m.ok[p.uid]?"good":"",textContent:m.ok[p.uid]?"✔ richtig":"✘ falsch",onclick:()=>wrJudge(p.uid,!m.ok[p.uid])}))));
      side.append(h("button",{className:"good",textContent:"✔ Wertung fertig",onclick:wrMiniPay}))}
    if(RS.phase==="rev"){side.append(h("p",{className:"wtxt",textContent:RS.players.filter(p=>p.uid in m.ans).map(p=>(m.ok[p.uid]?"✅ ":"❌ ")+p.n+": "+wrAnsTxt(m,m.ans[p.uid])).join("\n")||"Niemand hat geantwortet."}),h("button",{textContent:"▶ Weiter",onclick:wrMiniDone}))}}
  if(RS.phase==="end")side.append(h("p",{className:"wtxt",textContent:"Gewonnen: "+RS.players.filter(p=>RS.winners.includes(p.uid)).map(p=>p.n).join(" & ")}),h("button",{className:"good",textContent:"🔄 Neue Reise mit denselben Spielern",onclick:()=>{const L=LOBS[RS.code];if(L)wrStart(RS.code)}}));
  side.append(h("p",{className:"wtxt wrlog",textContent:RS.log.slice(0,5).join("\n")}));
  b.append(h("div",{className:"wrgrid"},h("div",{},wrBoard(RS.players,c.pos),wrLegend()),side),wrRank(RS.players))}
const wrAnsTxt=(m,v)=>m.f==="h"?(v==="hi"?"höher":"niedriger"):m.k==="mc"?String.fromCharCode(65+v)+") "+m.opts[v]:String(v);
/* Spieler-Handy */
function plWR(b){const x=IBV&&IBV.wr;if(!x)return;const c=h("div",{className:"panel",style:"margin-top:16px"}),me=PRF()||{};
  if(x.ph==="mini"&&x.mini&&PM.wrs!==x.rid){PM.wrs=x.rid;sfx("dd")}
  c.append(h("h2",{textContent:x.ph==="end"?(x.end.win?"🏆 Du hast gewonnen!":"🏁 "+x.end.names.join(" & ")+" "+(x.end.names.length>1?"haben":"hat")+" gewonnen"):x.myTurn&&x.ph==="roll"?"🎲 Du bist dran!":"Am Zug: "+x.turn}));
  if(x.ph==="roll"&&x.myTurn)c.append(h("button",{className:"good wrroll",textContent:PM.wrr===x.rid?"…":"🎲 Würfeln",disabled:PM.wrr===x.rid,onclick:()=>{PM.wrr=x.rid;plAct({k:"wr",a:"roll",rid:x.rid});plDraw()}}));
  if(x.ph==="wolf"&&x.wolf)c.append(h("p",{className:"wtxt",textContent:"🐺 Wen schickt der Wolf 3 Felder zurück?"}),h("div",{className:"picks"},...x.wolf.map(t=>h("button",{textContent:t.n+" (Feld "+(x.players[t.i]||{}).pos+")",disabled:PM.wrw===x.rid,onclick:()=>{PM.wrw=x.rid;plAct({k:"wr",a:"wolf",rid:x.rid,i:t.i});plDraw()}}))));
  const m=x.mini;if(m){c.append(h("p",{className:"wtxt wrq",textContent:wrMiniText(m)}));
    if(x.ph==="mini"){const sent=m.mine!=null||PM.wra===x.rid,send=v=>{PM.wra=x.rid;plAct({k:"wr",a:"ans",rid:x.rid,v});plDraw()};
      if(sent)c.append(h("p",{className:"wtxt",textContent:"✔ Antwort gesendet. Warte auf die anderen …"}));
      else if(m.f==="h")c.append(h("div",{className:"picks"},h("button",{className:"good",textContent:"⬆ Höher",onclick:()=>send("hi")}),h("button",{className:"danger",textContent:"⬇ Niedriger",onclick:()=>send("lo")})));
      else if(m.k==="mc")c.append(h("div",{className:"picks"},...m.opts.map((o,i)=>h("button",{textContent:String.fromCharCode(65+i)+") "+o,onclick:()=>send(i)}))));
      else{const inp=h("input",{className:"cname",maxLength:60,inputMode:m.k==="est"?"decimal":"text",placeholder:m.k==="est"?"Deine Schätzung (Zahl)":"Deine Antwort",value:PM.wrt&&PM.wrt[0]===x.rid?PM.wrt[1]:""});inp.setAttribute("aria-label","Antwort");inp.oninput=()=>{PM.wrt=[x.rid,inp.value]};
        c.append(inp,h("button",{className:"good",textContent:"Senden",onclick:()=>{if(inp.value.trim())send(m.k==="est"?inp.value.replace(",","."):inp.value)}}))}}
    if(x.ph==="judge")c.append(h("p",{className:"wtxt",textContent:"Der Spielleiter bewertet die Antworten …"}));
    if(x.ph==="rev")c.append(h("p",{className:"wtxt",textContent:(x.mini.ok?"✅ Richtig! Du ziehst vor.":"❌ Diesmal nicht.")+(m.right.length?"\nRichtig: "+m.right.join(", "):"")}))}
  c.append(h("div",{className:"wrdie small",textContent:x.die?DIE[x.die]:""}),h("p",{className:"wtxt wrlog",textContent:(x.log||[]).join("\n")}));
  b.append(c,h("div",{className:"panel",style:"margin-top:16px"},wrBoard(x.players,(x.players.find(p=>p.n===me.name)||{}).pos),wrLegend(),wrRank(x.players)))}
$("wrLobby").onclick=()=>admOpen(RS?RS.code:null);
$("wrMenu").onclick=()=>go("hub");
