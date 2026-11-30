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
/* Bewegungs-Ereignis für die Animationen: st = [[Name, von, nach, Art]], Art walk/f/b/p/w/q; fx = Feldtyp, auf dem gelandet wurde */
const wrEv=d=>{RS.ev={g:RS.eid,id:(RS.ev?RS.ev.id:0)+1,die:d||0,st:[],fx:""}},wrSt=(p,a,k)=>{if(RS.ev&&a!==p.pos)RS.ev.st.push([p.n,a,p.pos,k])};
/* ---- Fragen für das Quizfeld: Fragenpakete + gewähltes Jeopardy-Set, ohne Bild/Audio ---- */
function wrPool(setName){const out=[],seen=new Set(),add=x=>{if(!Array.isArray(x))return;const q=String(x[0]||"").trim(),a=String(x[1]||"").trim();if(!q||!a||x[2]||x[3]||seen.has(q))return;seen.add(q);
    const t=qtype(x);out.push(t.k==="mc"?{q,a,k:"mc",opts:t.opts,ci:t.ok}:t.k==="est"&&isFinite(parseFloat(a.replace(",",".")))?{q,a,k:"est",v:parseFloat(a.replace(",","."))}:{q,a,k:""})};
  const s=sets&&sets[setName];if(s)s.cats.forEach(c=>c.q.forEach(add));Object.values(PACKS).forEach(c=>c.q.forEach(add));return out}
/* ---- Engine (läuft im Spielleiter-Browser) ---- */
function wrInit(o){RS={code:o.code,qset:o.qset,players:o.players.map(p=>Object.assign({pos:0},p)),turn:0,rid:0,die:0,log:["Die Reise beginnt! "+o.players[0].n+" würfelt zuerst."],used:[],eid:"w"+Date.now(),phase:"roll"};wrEv(0);wrPush()}
const wrCur=()=>RS.players[RS.turn];
const wrLog=t=>{RS.log.unshift(t);RS.log=RS.log.slice(0,8)};
function wrMove(p,d){p.pos=Math.max(0,Math.min(WR_GOAL,p.pos+d));return p.pos}
function wrRoll(n){if(!RS||RS.phase!=="roll")return;const p=wrCur();n=Number.isInteger(n)&&n>=1&&n<=6?n:1+Math.floor(Math.random()*6);RS.die=n;RS.rid++;
  wrEv(n);const from=p.pos;wrMove(p,n);wrSt(p,from,"walk");sfx("click");let t=p.n+" würfelt "+n+" → Feld "+p.pos;
  if(p.pos>=WR_GOAL){wrLog(t+" 🏰");return wrFinish([p])}
  const f=WR_LAYOUT[p.pos],a=p.pos;RS.ev.fx=f;
  if(f==="f"){wrMove(p,WR_STEP);wrSt(p,a,"f");wrLog(t+": ⏩ Rückenwind! Weiter auf Feld "+p.pos);if(p.pos>=WR_GOAL)return wrFinish([p]);return wrNext()}
  if(f==="b"){wrMove(p,-WR_STEP);wrSt(p,a,"b");wrLog(t+": ⏪ Steinschlag! Zurück auf Feld "+p.pos);return wrNext()}
  if(f==="p"){p.pos=WR_PORT[p.pos]||p.pos;wrSt(p,a,"p");wrLog(t+": 🌀 Abkürzung bis Feld "+p.pos);return wrNext()}
  if(f==="r"){wrLog(t+": 🎲 Nochmal würfeln!");RS.phase="roll";return wrPush()}
  if(f==="w"&&RS.players.length>1){wrLog(t+": 🐺 Wolfsfeld! "+p.n+" schickt jemanden 3 Felder zurück.");RS.phase="wolf";wrTimer(WR_TIME,()=>wrWolf(null));return wrPush()}
  if(f==="q"||f==="h"){wrLog(t+": "+(f==="q"?"🎯 Quiz":"📈 Zahlenstrahl")+" für alle!");return wrMiniStart(f)}
  wrLog(t+(from===p.pos?"":"."));wrNext()}
function wrNext(){RS.turn=(RS.turn+1)%RS.players.length;RS.phase="roll";RS.rid++;wrPush()}
function wrTimer(sec,fn){clearTimeout(RS.tm);RS.until=Date.now()+sec*1000;const rid=RS.rid;RS.tm=setTimeout(()=>{if(RS&&RS.rid===rid)fn()},sec*1000)}
function wrWolf(uid){if(!RS||RS.phase!=="wolf")return;const me=wrCur(),others=RS.players.filter(x=>x!==me);let t=others.find(x=>x.uid===uid);
  if(!t){const top=Math.max(...others.map(x=>x.pos));t=others.find(x=>x.pos===top)}
  wrEv(0);const a=t.pos;wrMove(t,-WR_STEP);wrSt(t,a,"w");wrLog("🐺 "+me.n+" schickt "+t.n+" zurück auf Feld "+t.pos+".");sfx("bad");clearTimeout(RS.tm);wrNext()}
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
function wrMiniPay(){const m=RS.mini,win=[],right=[];wrEv(0);
  RS.players.forEach(p=>{if(!m.ok[p.uid])return;right.push(p.n);const a=p.pos;wrMove(p,WR_WIN+(p.uid===m.by?WR_BONUS:0));wrSt(p,a,"q");if(p.pos>=WR_GOAL)win.push(p)});
  m.right=right;wrLog(right.length?"✅ Richtig: "+right.join(", ")+" (+"+WR_WIN+" Felder"+(m.ok[m.by]?", "+wrCur().n+" +"+(WR_WIN+WR_BONUS):"")+")":"❌ Niemand lag richtig.");
  RS.phase="rev";RS.rid++;sfx(right.length?"ok":"bad");wrPush();if(win.length)return wrFinish(win);wrTimer(7,wrMiniDone)}
function wrMiniDone(){if(!RS||RS.phase!=="rev")return;clearTimeout(RS.tm);RS.mini=null;wrNext()}
function wrFinish(win){clearTimeout(RS.tm);RS.phase="end";RS.rid++;RS.winners=win.map(p=>p.uid);const r=[...RS.players].sort((a,b)=>b.pos-a.pos);RS.rank=r;
  wrLog("🏆 "+win.map(p=>p.n).join(" & ")+" "+(win.length>1?"erreichen":"erreicht")+" das Ziel!");
  RS.players.forEach(p=>{const w=RS.winners.includes(p.uid);p.me={id:RS.eid,game:"wr",win:w,pts:p.pos,info:"Platz "+(w?1:r.indexOf(p)+1)+" von "+r.length,ach:w?["reise"]:[]}});
  wrPush();setStatus(RS.code,"open");wrAfter(wrView("h"),()=>{confetti(2500);sfx("fan")})}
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
  players:RS.players.map(x=>({n:x.n,av:x.av,col:x.col,pos:x.pos})),ev:RS.ev,mini:wrMiniView(RS.mini,p.uid,RS.phase),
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
/* ---- Darstellung: Brett mit Pfad, Figuren und Animationen ----
   Das Brett wird bei jedem Update neu gebaut; die Figuren-Ebene (WRV[key].layer) und der Würfel bleiben erhalten,
   damit Bewegungen weiterlaufen. Ereignisse (RS.ev) werden Schritt für Schritt nachgespielt. */
const WR_ROWS=Math.ceil(WR_LAYOUT.length/WR_COLS),WRV={};
const WRM=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){return true}};
const wrWait=ms=>new Promise(r=>setTimeout(r,ms));
/* Feld i → [Spalte, Reihe von oben] */
const wrXY=i=>{const r=Math.floor(i/WR_COLS),cc=i%WR_COLS;return[r%2?WR_COLS-1-cc:cc,WR_ROWS-1-r]};
const wrDir=i=>{if(i>=WR_GOAL)return"";const[a,b]=wrXY(i),[c,d]=wrXY(i+1);return c>a?" nR":c<a?" nL":d<b?" nU":""};
const wrCol=c=>/^#[0-9a-f]{6}$/i.test(c||"")?c:"#000";
const WR_PIPS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
function wrView(key){return WRV[key]||(WRV[key]={key,layer:h("div",{className:"wrl"}),tk:{},at:{},q:[],busy:0,ev:null,g:null,then:[],
  die:h("div",{className:"wrd blank"},...Array.from({length:9},()=>h("i"))),dv:0})}
function wrFace(V,n){V.dv=n;[...V.die.children].forEach((p,i)=>p.className=WR_PIPS[n]&&WR_PIPS[n].includes(i)?"on":"");V.die.classList.toggle("blank",!n)}
function wrBoard(players,cur,key,ev){const g=h("div",{className:"wrb",role:"img"});g.setAttribute("aria-label","Spielbrett der Würfelreise");
  for(let i=0;i<WR_LAYOUT.length;i++){const f=WR_LAYOUT[i],[col,row]=wrXY(i),ic=WR_F[f][0];
    const cell=h("div",{className:"wrc a"+wrArea(i)+(f==="."?"":" t-"+f)+wrDir(i)+(i===cur?" hi":""),title:i+": "+WR_F[f][1]+(f==="p"?" bis Feld "+WR_PORT[i]:"")});
    cell.style.gridRow=String(row+1);cell.style.gridColumn=String(col+1);
    cell.append(h("span",{className:"wrn",textContent:i}));if(ic)cell.append(h("span",{className:"wri"},h("i",{textContent:ic})));
    g.append(cell)}
  const V=wrView(key||"x");g.append(V.layer);wrSync(V,players||[],ev,cur);return g}
/* Figuren anlegen/entfernen, neue Ereignisse einreihen */
function wrSync(V,ps,ev,cur){V.ps=ps;const names=new Set(ps.map(p=>p.n));
  for(const n in V.tk)if(!names.has(n)){V.tk[n].remove();delete V.tk[n];delete V.at[n]}
  ps.forEach(p=>{let t=V.tk[p.n];if(!t){t=V.tk[p.n]=h("div",{className:"wrtk",title:p.n},h("span",{className:"wrj"},h("b",{textContent:p.av||"🙂"})));V.layer.append(t);V.at[p.n]=p.pos}
    t.style.setProperty("--c",wrCol(p.col));t.classList.toggle("cur",!!p.cur)});
  if(ev&&V.g!==ev.g){V.g=ev.g;V.ev=ev.id;V.q=[];ps.forEach(p=>V.at[p.n]=p.pos);if(ev.die)wrFace(V,ev.die)}
  else if(ev&&ev.id!==V.ev){V.ev=ev.id;V.q.push(ev)}
  if(!V.busy){if(V.q.length)wrPlay(V);else ps.forEach(p=>V.at[p.n]=p.pos)}
  wrPlace(V)}
/* Figuren auf ihre Felder setzen; mehrere auf einem Feld rücken zusammen */
function wrPlace(V){const by={};for(const n in V.tk)(by[V.at[n]]=by[V.at[n]]||[]).push(n);
  for(const pos in by){const L=by[pos],m=L.length,cols=m>4?3:m>1?2:1,rows=Math.ceil(m/cols),[c,r]=wrXY(+pos),s=m>4?.62:m>1?.78:1;
    L.forEach((n,k)=>{const t=V.tk[n],dx=cols>1?(k%cols-(cols-1)/2)*.34:0,dy=rows>1?(Math.floor(k/cols)-(rows-1)/2)*.3:0;
      t.style.left=((c+.5+dx)/WR_COLS*100)+"%";t.style.top=((r+.62+dy)/WR_ROWS*100)+"%";t.style.setProperty("--s",s);t.style.zIndex=String(r*10+Math.floor(k/cols)+(t.classList.contains("cur")?5:0))})}}
const wrRe=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
/* kurzer Text, der über einem Feld aufsteigt */
function wrPop(V,pos,txt,cls){const[c,r]=wrXY(pos),e=h("div",{className:"wrpop "+(cls||""),textContent:txt});e.style.left=((c+.5)/WR_COLS*100)+"%";e.style.top=((r+.2)/WR_ROWS*100)+"%";V.layer.append(e);setTimeout(()=>e.remove(),1500)}
function wrRing(V,pos,cls){const[c,r]=wrXY(pos),e=h("div",{className:"wrring "+(cls||"")});e.style.left=(c/WR_COLS*100)+"%";e.style.top=(r/WR_ROWS*100)+"%";V.layer.append(e);setTimeout(()=>e.remove(),800)}
const WR_POPS={f:["⏩ Rückenwind!","g"],b:["⏪ Steinschlag!","r"],p:["🌀 Abkürzung!","c"],w:["🐺 Zurück!","r"],r:["🎲 Nochmal!","c"]};
async function wrAnim(V,[n,a,b,k]){const t=V.tk[n];if(!t){V.at[n]=b;return}
  if(WR_POPS[k])wrPop(V,a,WR_POPS[k][0],WR_POPS[k][1]);
  if(k==="p"){sfx("warp");t.classList.add("nt");wrRe(t,"wout");await wrWait(380);V.at[n]=b;wrPlace(V);t.classList.remove("wout");wrRe(t,"win");wrRing(V,b,"c");await wrWait(420);t.classList.remove("win","nt");return}
  if(k==="q")wrPop(V,a,"✅ +"+(b-a),"g");
  const dir=b>a?1:-1,ms=k==="walk"?230:k==="f"?140:k==="q"?200:170;if(dir<0)wrRe(t,"knock");
  for(let i=a;i!==b;){i+=dir;V.at[n]=i;wrPlace(V);wrRe(t,dir<0?"hopb":"hop");sfx("step");await wrWait(ms)}
  t.classList.remove("hop","hopb","knock");wrRing(V,b,k==="b"||k==="w"?"r":"")}
async function wrPlay(V){if(WRM()){V.q.forEach(ev=>{if(ev.die)wrFace(V,ev.die)});V.q=[];V.ps.forEach(p=>V.at[p.n]=p.pos);wrPlace(V);V.then.splice(0).forEach(f=>f());return}
  V.busy=1;try{while(V.q.length){const ev=V.q.shift();
    if(ev.die){V.die.classList.add("roll");sfx("roll");for(let i=0;i<8;i++){wrFace(V,1+(ev.die+i*5)%6);await wrWait(75)}V.die.classList.remove("roll");wrFace(V,ev.die);wrRe(V.die,"land");await wrWait(260)}
    let st=ev.st.slice();
    while(st.length){if(st[0][3]==="q"){const grp=st.filter(x=>x[3]==="q");st=st.filter(x=>x[3]!=="q");await Promise.all(grp.map(x=>wrAnim(V,x)))}else await wrAnim(V,st.shift())}
    const last=ev.st.length?ev.st[ev.st.length-1]:null;if(last&&(ev.fx==="r"||ev.fx==="w"))wrPop(V,last[2],ev.fx==="r"?"🎲 Nochmal!":"🐺 Wolfsfeld!",ev.fx==="r"?"c":"r")}
  }finally{V.busy=0;(V.ps||[]).forEach(p=>V.at[p.n]=p.pos);wrPlace(V);V.then.splice(0).forEach(f=>{try{f()}catch(e){}})}}
const wrAfter=(V,f)=>{if(V.busy&&!WRM())V.then.push(f);else f()};
/* großes Banner, wenn ein Minispiel beginnt */
function wrSplash(m){if(WRM()||!m)return;const q=m.f==="h",e=h("div",{className:"wrsplash"+(q?" h":"")},h("div",{},h("b",{textContent:q?"📈 Zahlenstrahl":"🎯 Quiz-Zeit"}),h("small",{textContent:"Alle spielen mit!"})));document.body.append(e);setTimeout(()=>e.remove(),1900)}
/* ablaufender Zeitbalken; end = Zeitpunkt in ms */
function wrTime(end){const left=Math.max(0,end-Date.now()),i=h("i"),e=h("div",{className:"wrtime"},i);i.style.width=Math.min(100,left/(WR_TIME*10))+"%";if(left<6000)e.classList.add("low");
  if(!WRM()&&left>0)requestAnimationFrame(()=>requestAnimationFrame(()=>{i.style.transition="width "+left+"ms linear";i.style.width="0%";setTimeout(()=>e.classList.add("low"),Math.max(0,left-6000))}));return e}
const wrLegend=()=>h("div",{className:"wrleg"},...[["q","Quiz"],["h","Zahlenstrahl"],["w","Wolf"],["f","+3"],["b","−3"],["p","Abkürzung"],["r","nochmal"],["Z","Ziel"]].map(([f,t])=>h("span",{className:"t-"+f},h("i",{textContent:WR_F[f][0]}),t)));
const wrRank=ps=>{const top=Math.max(...ps.map(p=>p.pos));return h("div",{className:"wrrank"},...[...ps].sort((a,b)=>b.pos-a.pos).map(p=>{const e=h("div",{className:"wrrk"+(p.cur?" cur":"")},
  h("span",{className:"wrav",textContent:p.av||"🙂"}),h("span",{className:"wrnm",textContent:(p.pos===top&&top>0?"👑 ":"")+p.n}),h("small",{textContent:"Feld "+p.pos+(p.pos>=WR_GOAL?" 🏰":"")}),h("span",{className:"wrbar"},h("i",{style:"width:"+Math.round(p.pos/WR_GOAL*100)+"%"})));e.style.setProperty("--c",wrCol(p.col));return e}))};
/* Siegerpodest */
function wrPodium(ps,wins,onclose){const r=[...ps].sort((a,b)=>b.pos-a.pos).slice(0,3),ord=[r[1],r[0],r[2]],e=h("div",{className:"wrwin",onclick:onclose},
  h("div",{className:"wrwt",textContent:"🏆 "+wins.join(" & ")+(wins.length>1?" gewinnen!":" gewinnt!")}),
  h("div",{className:"wrpod"},...ord.map((p,i)=>{if(!p)return h("span");const pl=i===1?1:i===0?2:3,c=h("div",{className:"wrps p"+pl},h("span",{className:"wrav",textContent:(pl===1?"👑\n":"")+(p.av||"🙂")}),h("b",{textContent:p.n}),h("div",{className:"wrblk",textContent:pl}));c.style.setProperty("--c",wrCol(p.col));return c})),
  h("small",{textContent:"Tippen, um das Brett zu sehen"}));return e}
function wrMiniText(m){if(!m)return"";if(m.f==="h")return"📈 "+m.set+"\n„"+m.an+"“ = "+hlFmt(m.av,m.unit)+"\nIst „"+m.bn+"“ höher oder niedriger?"+(m.bv!=null?"\n→ "+hlFmt(m.bv,m.unit)+" ("+(m.bv>m.av?"höher":"niedriger")+")":"");
  return"🎯 "+m.q+(m.k==="mc"?"\n"+m.opts.map((o,i)=>String.fromCharCode(65+i)+") "+o).join("\n"):m.k==="est"?"\n(Schätzfrage: wer am nächsten liegt, gewinnt)":"")+(m.a!=null?"\n→ Antwort: "+m.a:"")}
/* Spielleiter-Bildschirm */
/* Spielleiter-Bildschirm */
function wrDraw(){const b=$("wrBody");if(!b)return;b.innerHTML="";if(!RS){b.append(h("div",{className:"panel"},h("p",{className:"wtxt",textContent:"Keine laufende Würfelreise. Erstelle im Spielleiterbereich eine Würfelreise-Lobby."}),h("button",{textContent:"🛠 Spiel leiten",onclick:()=>admOpen(null)})));return}
  const c=wrCur(),V=wrView("h"),side=h("div",{className:"panel wrside"}),ps=RS.players.map(p=>({n:p.n,av:p.av,col:p.col,pos:p.pos,cur:p===c&&RS.phase!=="end"}));
  const bw=h("div",{className:"wrbw"},wrBoard(ps,RS.phase==="end"?-1:c.pos,"h",RS.ev));
  side.append(h("h2",{textContent:RS.phase==="end"?"🏆 Spiel beendet":"Am Zug: "+(c.av||"")+" "+c.n}),h("div",{className:"wrdbox"},V.die));
  if(!V.busy&&RS.ev&&V.ev===RS.ev.id&&RS.die&&V.dv!==RS.die)wrFace(V,RS.die);
  if(RS.phase==="roll")side.append(h("p",{className:"wtxt",textContent:c.n+" würfelt auf dem Handy."+(OFF.has(c.uid)?" (offline)":"")}),h("button",{textContent:"🎲 Für "+c.n+" würfeln",onclick:()=>wrRoll()}));
  if(RS.phase==="wolf")side.append(h("p",{className:"wtxt",textContent:c.n+" wählt auf dem Handy, wen der Wolf zurückschickt."}),h("button",{textContent:"🐺 Automatisch wählen (Führender)",onclick:()=>wrWolf(null)}));
  if(RS.mini){const m=RS.mini;side.append(h("p",{className:"wtxt wrq",textContent:wrMiniText(wrMiniView(m,"",RS.phase))}));
    if(RS.phase==="mini"){if(V.ms!==RS.rid){V.ms=RS.rid;wrAfter(V,()=>wrSplash(m))}side.append(wrTime(RS.until),h("p",{className:"wtxt",textContent:"Antworten: "+Object.keys(m.ans).length+"/"+RS.players.length}),h("button",{textContent:"⏹ Aufdecken",onclick:wrMiniEnd}))}
    if(RS.phase==="judge"){side.append(h("p",{className:"wtxt",textContent:"Freie Antworten – tippe an, wer richtig lag:"}));
      RS.players.forEach(p=>side.append(h("div",{className:"wrow"},h("span",{textContent:p.n+": "+(p.uid in m.ans?"„"+m.ans[p.uid]+"“":"–")}),h("button",{className:m.ok[p.uid]?"good":"",textContent:m.ok[p.uid]?"✔ richtig":"✘ falsch",onclick:()=>wrJudge(p.uid,!m.ok[p.uid])}))));
      side.append(h("button",{className:"good",textContent:"✔ Wertung fertig",onclick:wrMiniPay}))}
    if(RS.phase==="rev"){const rows=RS.players.filter(p=>p.uid in m.ans);
      side.append(rows.length?h("div",{className:"wrres"},...rows.map((p,i)=>h("div",{className:m.ok[p.uid]?"ok":"no",style:"animation-delay:"+(i*.12)+"s",textContent:(m.ok[p.uid]?"✅ ":"❌ ")+p.n+": "+wrAnsTxt(m,m.ans[p.uid])}))):h("p",{className:"wtxt",textContent:"Niemand hat geantwortet."}),h("button",{textContent:"▶ Weiter",onclick:wrMiniDone}))}}
  if(RS.phase==="end")side.append(h("p",{className:"wtxt",textContent:"Gewonnen: "+RS.players.filter(p=>RS.winners.includes(p.uid)).map(p=>p.n).join(" & ")}),h("button",{className:"good",textContent:"🔄 Neue Reise mit denselben Spielern",onclick:()=>{const L=LOBS[RS.code];if(L)wrStart(RS.code)}}));
  side.append(h("p",{className:"wtxt wrlog",textContent:RS.log.slice(0,5).join("\n")}));
  if(RS.phase==="end"&&V.wh!==RS.eid){const w=wrPodium(ps,RS.players.filter(p=>RS.winners.includes(p.uid)).map(p=>p.n),()=>{V.wh=RS.eid;w.remove()});if(V.busy&&!WRM()){w.hidden=true;wrAfter(V,()=>{w.hidden=false})}bw.append(w)}
  b.append(h("div",{className:"wrgrid"},h("div",{},bw,wrLegend()),side),wrRank(ps))}
const wrAnsTxt=(m,v)=>m.f==="h"?(v==="hi"?"höher":"niedriger"):m.k==="mc"?String.fromCharCode(65+v)+") "+m.opts[v]:String(v);
/* Spieler-Handy */
function plWR(b){const x=IBV&&IBV.wr;if(!x)return;const c=h("div",{className:"panel wrphone",style:"margin-top:16px"}),me=PRF()||{},V=wrView("p"),mine=x.players.find(p=>p.n===me.name);
  const ps=x.players.map(p=>Object.assign({},p,{cur:p.n===x.turn&&x.ph!=="end"})),turnPos=(ps.find(p=>p.cur)||{}).pos;
  const board=h("div",{className:"panel",style:"margin-top:16px"},h("div",{className:"wrbw"},wrBoard(ps,x.ph==="end"?-1:turnPos,"p",x.ev)),wrLegend(),wrRank(ps));
  if(x.ph==="mini"&&x.mini&&PM.wrs!==x.rid){PM.wrs=x.rid;PM.wrU=Date.now()+x.mini.until*1000;wrAfter(V,()=>{sfx("dd");wrSplash(x.mini)})}
  if(x.ph==="roll"&&x.myTurn&&PM.wrv!==x.rid){PM.wrv=x.rid;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
  if(!V.busy&&x.ev&&V.ev===x.ev.id&&x.die&&V.dv!==x.die)wrFace(V,x.die);
  c.append(h("h2",{className:x.myTurn&&x.ph==="roll"?"wrme":"",textContent:x.ph==="end"?(x.end.win?"🏆 Du hast gewonnen!":"🏁 "+x.end.names.join(" & ")+" "+(x.end.names.length>1?"haben":"hat")+" gewonnen"):x.myTurn&&x.ph==="roll"?"🎲 Du bist dran!":"Am Zug: "+x.turn}));
  if(x.ph==="end"){const e=h("div",{className:"wrend"+(x.end.win?" win":"")},h("span",{textContent:x.end.win?"🏆":(mine&&mine.av)||"🏁"}),h("b",{textContent:x.end.me&&x.end.me.info||""}));c.append(e);
    if(x.end.win&&PM.wrc!==x.rid){PM.wrc=x.rid;wrAfter(V,()=>{confetti(2500);sfx("fan")})}}
  c.append(h("div",{className:"wrdbox small"},V.die));
  if(x.ph==="roll"&&x.myTurn)c.append(h("button",{className:"good wrroll"+(PM.wrr===x.rid?"":" go"),textContent:PM.wrr===x.rid?"…":"🎲 Würfeln",disabled:PM.wrr===x.rid,onclick:()=>{PM.wrr=x.rid;plAct({k:"wr",a:"roll",rid:x.rid});plDraw()}}));
  if(x.ph==="wolf"&&x.wolf)c.append(h("p",{className:"wtxt",textContent:"🐺 Wen schickt der Wolf 3 Felder zurück?"}),h("div",{className:"picks"},...x.wolf.map(t=>h("button",{textContent:t.n+" (Feld "+(x.players[t.i]||{}).pos+")",disabled:PM.wrw===x.rid,onclick:()=>{PM.wrw=x.rid;plAct({k:"wr",a:"wolf",rid:x.rid,i:t.i});plDraw()}}))));
  const m=x.mini;if(m){c.append(h("p",{className:"wtxt wrq",textContent:wrMiniText(m)}));
    if(x.ph==="mini"){const sent=m.mine!=null||PM.wra===x.rid,send=v=>{PM.wra=x.rid;plAct({k:"wr",a:"ans",rid:x.rid,v});plDraw()};
      c.append(wrTime(PM.wrs===x.rid&&PM.wrU?PM.wrU:Date.now()+m.until*1000));
      if(sent)c.append(h("p",{className:"wtxt wrsent",textContent:"✔ Antwort gesendet. Warte auf die anderen …"}));
      else if(m.f==="h")c.append(h("div",{className:"picks wrpick"},h("button",{className:"good",textContent:"⬆ Höher",onclick:()=>send("hi")}),h("button",{className:"danger",textContent:"⬇ Niedriger",onclick:()=>send("lo")})));
      else if(m.k==="mc")c.append(h("div",{className:"picks wrpick"},...m.opts.map((o,i)=>h("button",{textContent:String.fromCharCode(65+i)+") "+o,onclick:()=>send(i)}))));
      else{const inp=h("input",{className:"cname",maxLength:60,inputMode:m.k==="est"?"decimal":"text",placeholder:m.k==="est"?"Deine Schätzung (Zahl)":"Deine Antwort",value:PM.wrt&&PM.wrt[0]===x.rid?PM.wrt[1]:""});inp.setAttribute("aria-label","Antwort");inp.oninput=()=>{PM.wrt=[x.rid,inp.value]};
        c.append(inp,h("button",{className:"good",textContent:"Senden",onclick:()=>{if(inp.value.trim())send(m.k==="est"?inp.value.replace(",","."):inp.value)}}))}}
    if(x.ph==="judge")c.append(h("p",{className:"wtxt",textContent:"Der Spielleiter bewertet die Antworten …"}));
    if(x.ph==="rev"){const r=h("p",{className:"wtxt wrverd "+(x.mini.ok?"ok":"no"),textContent:(x.mini.ok?"✅ Richtig! Du ziehst vor.":"❌ Diesmal nicht.")+(m.right.length?"\nRichtig: "+m.right.join(", "):"")});
      if(PM.wrrv!==x.rid){PM.wrrv=x.rid;if(!x.mini.ok&&!WRM())r.classList.add("shake")}else r.style.animation="none";c.append(r)}}
  c.append(h("p",{className:"wtxt wrlog",textContent:(x.log||[]).join("\n")}));
  b.append(c,board)}
$("wrLobby").onclick=()=>admOpen(RS?RS.code:null);
$("wrMenu").onclick=()=>go("hub");
