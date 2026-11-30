/* ===== Würfelreise: Würfel-Brettspiel (Online-Lobby). Wer zuerst das Ziel erreicht, gewinnt.
   Landet jemand auf 🎯 oder 📈, spielen alle ein kurzes Minispiel; wer richtig liegt, zieht vor. ===== */
/* Brett: 42 Felder (0 = Start, 41 = Ziel), Schlangenpfad 7 Spalten × 6 Reihen von unten nach oben. */
const WR_LAYOUT="S..q.h.f.w"+"q.rh.p.qb."+"h.wq.f.hq."+"b.qh.pw.qh"+".Z";
const WR_GOAL=WR_LAYOUT.length-1,WR_COLS=7,WR_PORT={15:22,35:38},WR_STEP=3,WR_WIN=2,WR_BONUS=1,WR_TIME=25;
/* Taler: leere Felder +2, Minispiel richtig +2, Runden-Minispiel 6/3/1. Spezialwürfel kosten Taler. */
const WR_COIN=2,WR_DD=5,WR_LK=3,WR_GT=28,WR_PRIZE=[6,3,1];
const WR_F={".":["","Leeres Feld"],q:["🎯","Quizfeld: alle beantworten eine Frage"],h:["📈","Zahlenstrahl: höher oder niedriger?"],w:["🐺","Wolfsfeld: schicke jemanden 3 Felder zurück"],
  f:["⏩","Rückenwind: 3 Felder vor"],b:["⏪","Steinschlag: 3 Felder zurück"],p:["🌀","Abkürzung"],r:["🎲","Nochmal würfeln"],S:["🏁","Start"],Z:["🏰","Ziel"]};
const WR_AREA=["Wiese","Wald","Höhle","Berg"],wrArea=i=>Math.min(3,Math.floor(i/(WR_LAYOUT.length/4)));
const DIE=["","⚀","⚁","⚂","⚃","⚄","⚅"];
let RS=null;
/* Bewegungs-Ereignis für die Animationen: st = [[Name, von, nach, Art]], Art walk/f/b/p/w/q; fx = Feldtyp, auf dem gelandet wurde */
const wrEv=(d,dice)=>{RS.ev={g:RS.eid,id:(RS.ev?RS.ev.id:0)+1,die:d||0,dice:dice||(d?[d]:[]),st:[],fx:"",c:[],md:{}}},
  wrCoin=(p,d)=>{const o=p.coins|0;p.coins=Math.max(0,o+d);if(RS.ev&&p.coins!==o)RS.ev.c.push([p.n,p.coins-o])},wrSt=(p,a,k)=>{if(RS.ev&&a!==p.pos)RS.ev.st.push([p.n,a,p.pos,k])};
/* ---- Fragen für das Quizfeld: Fragenpakete + gewähltes Jeopardy-Set, ohne Bild/Audio ---- */
function wrPool(setName){const out=[],seen=new Set(),add=x=>{if(!Array.isArray(x))return;const q=String(x[0]||"").trim(),a=String(x[1]||"").trim();if(!q||!a||x[2]||x[3]||seen.has(q))return;seen.add(q);
    const t=qtype(x);out.push(t.k==="mc"?{q,a,k:"mc",opts:t.opts,ci:t.ok}:t.k==="est"&&isFinite(parseFloat(a.replace(",",".")))?{q,a,k:"est",v:parseFloat(a.replace(",","."))}:{q,a,k:""})};
  const s=sets&&sets[setName];if(s)s.cats.forEach(c=>c.q.forEach(add));Object.values(PACKS).forEach(c=>c.q.forEach(add));return out}
/* ---- Engine (läuft im Spielleiter-Browser) ---- */
function wrInit(o){RS={code:o.code,qset:o.qset,players:o.players.map(p=>Object.assign({pos:0,coins:0},p)),turn:0,round:1,rid:0,die:0,log:["Die Reise beginnt! "+o.players[0].n+" würfelt zuerst."],used:[],eid:"w"+Date.now(),phase:"roll"};wrEv(0);wrPush()}
const wrCur=()=>RS.players[RS.turn];
const wrLog=t=>{RS.log.unshift(t);RS.log=RS.log.slice(0,8)};
function wrMove(p,d){p.pos=Math.max(0,Math.min(WR_GOAL,p.pos+d));return p.pos}
function wrRoll(n,x){if(!RS||RS.phase!=="roll")return;const p=wrCur(),r6=()=>1+Math.floor(Math.random()*6);let dice,sp="";
  if(x==="dd"&&(p.coins|0)>=WR_DD){p.coins-=WR_DD;dice=[r6(),r6()];sp=" mit dem Doppelwürfel"}
  else if(x==="lk"&&(p.coins|0)>=WR_LK){p.coins-=WR_LK;dice=[4+Math.floor(Math.random()*3)];sp=" mit dem Glückswürfel"}
  else dice=[Number.isInteger(n)&&n>=1&&n<=6?n:r6()];
  n=dice.reduce((a,b)=>a+b,0);RS.die=n;RS.dice=dice;RS.rid++;
  wrEv(n,dice);const from=p.pos;wrMove(p,n);wrSt(p,from,"walk");sfx("click");let t=p.n+" würfelt "+n+sp+" → Feld "+p.pos;
  if(p.pos>=WR_GOAL){wrLog(t+" 🏰");return wrFinish([p])}
  const f=WR_LAYOUT[p.pos],a=p.pos;RS.ev.fx=f;
  if(f==="f"){wrMove(p,WR_STEP);wrSt(p,a,"f");wrLog(t+": ⏩ Rückenwind! Weiter auf Feld "+p.pos);if(p.pos>=WR_GOAL)return wrFinish([p]);return wrNext()}
  if(f==="b"){wrMove(p,-WR_STEP);wrSt(p,a,"b");wrLog(t+": ⏪ Steinschlag! Zurück auf Feld "+p.pos);return wrNext()}
  if(f==="p"){p.pos=WR_PORT[p.pos]||p.pos;wrSt(p,a,"p");wrLog(t+": 🌀 Abkürzung bis Feld "+p.pos);return wrNext()}
  if(f==="r"){wrLog(t+": 🎲 Nochmal würfeln!");RS.phase="roll";return wrPush()}
  if(f==="w"&&RS.players.length>1){wrLog(t+": 🐺 Wolfsfeld! "+p.n+" schickt jemanden 3 Felder zurück.");RS.phase="wolf";wrTimer(WR_TIME,()=>wrWolf(null));return wrPush()}
  if(f==="q"||f==="h"){wrLog(t+": "+(f==="q"?"🎯 Quiz":"📈 Zahlenstrahl")+" für alle!");return wrMiniStart(f)}
  if(f===".")wrCoin(p,WR_COIN);
  wrLog(t+(f==="."?": +"+WR_COIN+" 🪙":"."));wrNext()}
function wrNext(){RS.turn=(RS.turn+1)%RS.players.length;if(RS.turn===0&&RS.players.length>1)return wrGameStart();RS.phase="roll";RS.rid++;wrPush()}
/* ---- Runden-Minispiele: nach jeder Runde spielen alle auf dem Handy; jedes Handy misst selbst und schickt eine Zahl ----
   n = Name, r = Regeln, dir = 1 (mehr ist besser) / -1 (weniger ist besser), max = größter erlaubter Wert, ok = zählt der Wert?, f = Anzeige */
const WR_GAMES={
  re:{n:"⚡ Blitzstart",r:"Tippe, sobald das Feld grün wird. Wer am schnellsten ist, gewinnt. Zu früh = raus!",dir:-1,max:9999,ok:v=>v<3000,f:v=>v>=9999?"zu früh":v>=3000?"zu langsam":v+" ms"},
  tap:{n:"👆 Tipp-Sturm",r:"Tippe 5 Sekunden lang so oft du kannst!",dir:1,max:150,ok:v=>v>0,f:v=>v+" Tipps"},
  stop:{n:"⏱ Stoppuhr",r:"Halte die Uhr bei genau 3,00 Sekunden an. Nach einer Sekunde wird sie unsichtbar!",dir:-1,max:9999,ok:v=>v<2000,f:v=>v>=9999?"verpasst":"±"+(v/1000).toFixed(2).replace(".",",")+" s"},
  mem:{n:"🧠 Merkreihe",r:"Merk dir, in welcher Reihenfolge die Felder aufleuchten, und tippe sie nach.",dir:1,max:9999,ok:v=>v>=1000,f:v=>Math.floor(v/1000)+" richtig"},
  cnt:{n:"🍎 Apfelzählen",r:"Zähle die roten Äpfel. Das Bild verschwindet nach 3 Sekunden!",dir:1,max:6000,ok:v=>v>0,f:v=>v>0?"richtig ("+((6000-v)/1000).toFixed(1).replace(".",",")+" s)":"falsch"},
  aim:{n:"🎯 Zielwurf",r:"Stoppe den Pfeil dreimal möglichst genau in der Mitte.",dir:1,max:300,ok:v=>v>0,f:v=>v+" Punkte"},
  col:{n:"🎨 Farbchaos",r:"Tippe die Farbe, in der das Wort geschrieben ist – nicht das, was dasteht! 8 Sekunden.",dir:1,max:99,ok:v=>v>0,f:v=>v+" Punkte"},
  bal:{n:"⚖ Wackelbrücke",r:"Halte die Kugel 6 Sekunden lang im grünen Bereich. Drück ◀ oder ▶ gegen den Wind.",dir:1,max:100,ok:v=>v>0,f:v=>v+" %"}};
const WR_MODES={ffa:"Jeder gegen jeden",team:"2 Teams: Rot gegen Blau",one:"Einer gegen alle"};
function wrGameStart(k,m){const ks=Object.keys(WR_GAMES).filter(x=>x!==RS.lastg);k=WR_GAMES[k]?k:ks[Math.floor(Math.random()*ks.length)];RS.lastg=k;
  const n=RS.players.length,D=WR_GAMES[k],ms=["ffa","ffa"];if(n>=4&&D.dir>0)ms.push("team");if(n>=3)ms.push("one");m=WR_MODES[m]?m:ms[Math.floor(Math.random()*ms.length)];
  const g={k,m,d:1500+Math.floor(Math.random()*2500),s:1+Math.floor(Math.random()*1e9),ans:{}};
  if(m==="team"){g.tm={};shuffle(RS.players.map(p=>p.uid)).forEach((u,i)=>g.tm[u]=i%2?"B":"A")}
  if(m==="one")g.solo=RS.players[Math.floor(Math.random()*n)].uid;
  RS.game=g;RS.phase="game";RS.rid++;wrLog("🎮 Runde "+(RS.round|0)+" ist vorbei: "+D.n+" ("+WR_MODES[m]+")!");wrTimer(WR_GT,wrGameEnd);sfx("dd");wrPush()}
function wrGameAns(uid,v){if(!RS||RS.phase!=="game"||!RS.players.some(p=>p.uid===uid)||uid in RS.game.ans)return;v=Math.round(Number(v));if(!isFinite(v)||v<0)return;
  RS.game.ans[uid]=Math.min(v,WR_GAMES[RS.game.k].max);const on=RS.players.filter(p=>!OFF.has(p.uid));if(on.every(p=>p.uid in RS.game.ans))wrGameEnd();else wrPush()}
/* Wertung: jeder gegen jeden 6/3/1 Taler; Teams: Siegerteam je 5 (Gleichstand je 2); einer gegen alle: Solo 8 oder alle anderen je 3 */
function wrGameEnd(){if(!RS||RS.phase!=="game")return;clearTimeout(RS.tm);const g=RS.game,D=WR_GAMES[g.k],A=g.ans,
    val=p=>p.uid in A&&D.ok(A[p.uid])?A[p.uid]:null,worst=D.dir>0?0:D.max,num=p=>{const v=val(p);return v==null?worst:v},
    better=(a,b)=>D.dir>0?a>b:a<b,avg=L=>L.length?L.reduce((s,p)=>s+num(p),0)/L.length:worst;
  wrEv(0);g.res=[];const win=new Set(),pay=(p,c)=>{if(c)wrCoin(p,c)};
  if(g.m==="team"){const T={A:RS.players.filter(p=>g.tm[p.uid]==="A"),B:RS.players.filter(p=>g.tm[p.uid]==="B")},a=avg(T.A),b=avg(T.B),wt=a===b?"":better(a,b)?"A":"B";
    g.ta=[Math.round(a),Math.round(b)];g.wt=wt;RS.players.forEach(p=>{const t=g.tm[p.uid],c=!wt?2:t===wt?5:0;if(t===wt)win.add(p);pay(p,c);g.res.push({n:p.n,v:A[p.uid],t,c,pl:t===wt?1:2})})}
  else if(g.m==="one"){const s=RS.players.find(p=>p.uid===g.solo),others=RS.players.filter(p=>p!==s);
    if(s){const sv=num(s),ov=avg(others),sw=val(s)!=null&&better(sv,ov);g.ta=[Math.round(sv),Math.round(ov)];g.sw=sw;
      RS.players.forEach(p=>{const me=p===s,c=me?(sw?8:0):(sw?0:3);if(me===sw)win.add(p);pay(p,c);g.res.push({n:p.n,v:A[p.uid],solo:me,c,pl:me===sw?1:2})})}}
  else{const ord=RS.players.filter(p=>val(p)!=null).sort((a,b)=>D.dir*(val(b)-val(a)));let pl=0,last=null;
    ord.forEach((p,i)=>{if(val(p)!==last){pl=i;last=val(p)}const c=WR_PRIZE[pl]||0;pay(p,c);if(pl===0)win.add(p);g.res.push({n:p.n,v:A[p.uid],pl:pl+1,c})});
    RS.players.filter(p=>val(p)==null).forEach(p=>g.res.push({n:p.n,v:A[p.uid],pl:0,c:0}))}
  RS.players.forEach(p=>RS.ev.md[p.n]=win.has(p)?"cheer":"sad");
  const paid=g.res.filter(r=>r.c);wrLog(paid.length?"🎮 "+D.n+": "+paid.map(r=>r.n+" +"+r.c+" 🪙").join(", "):"🎮 "+D.n+": niemand hat gepunktet.");
  RS.phase="grev";RS.rid++;sfx(paid.length?"ok":"bad");wrTimer(9,wrGameDone);wrPush()}
function wrGameDone(){if(!RS||RS.phase!=="grev")return;clearTimeout(RS.tm);RS.game=null;RS.round=(RS.round|0)+1;RS.turn=0;RS.phase="roll";RS.rid++;wrLog("🔔 Runde "+RS.round+" beginnt. "+wrCur().n+" würfelt.");wrPush()}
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
  RS.players.forEach(p=>{RS.ev.md[p.n]=m.ok[p.uid]?"cheer":"sad";if(!m.ok[p.uid])return;right.push(p.n);const a=p.pos;wrMove(p,WR_WIN+(p.uid===m.by?WR_BONUS:0));wrSt(p,a,"q");wrCoin(p,WR_COIN);if(p.pos>=WR_GOAL)win.push(p)});
  m.right=right;wrLog(right.length?"✅ Richtig: "+right.join(", ")+" (+"+WR_WIN+" Felder"+(m.ok[m.by]?", "+wrCur().n+" +"+(WR_WIN+WR_BONUS):"")+")":"❌ Niemand lag richtig.");
  RS.phase="rev";RS.rid++;sfx(right.length?"ok":"bad");wrPush();if(win.length)return wrFinish(win);wrTimer(7,wrMiniDone)}
function wrMiniDone(){if(!RS||RS.phase!=="rev")return;clearTimeout(RS.tm);RS.mini=null;wrNext()}
function wrFinish(win){clearTimeout(RS.tm);RS.phase="end";RS.rid++;RS.winners=win.map(p=>p.uid);const r=[...RS.players].sort((a,b)=>b.pos-a.pos||(b.coins|0)-(a.coins|0));RS.rank=r;RS.ev.md={};win.forEach(p=>RS.ev.md[p.n]="cheer");
  wrLog("🏆 "+win.map(p=>p.n).join(" & ")+" "+(win.length>1?"erreichen":"erreicht")+" das Ziel!");
  RS.players.forEach(p=>{const w=RS.winners.includes(p.uid);p.me={id:RS.eid,game:"wr",win:w,pts:p.pos,info:"Platz "+(w?1:r.indexOf(p)+1)+" von "+r.length+" · "+(p.coins|0)+" Taler",ach:w?["reise"]:[]}});
  wrPush();setStatus(RS.code,"open");wrAfter(wrView("h"),()=>{confetti(2500);sfx("fan")})}
function wrDrop(u){if(!RS)return;const i=RS.players.findIndex(p=>p.uid===u);if(i<0)return;const cur=wrCur(),gone=RS.players[i];RS.players.splice(i,1);
  if(!RS.players.length){gDrop(RS.code);RS=null;return}if(RS.phase==="end")return wrPush();
  if(RS.mini){delete RS.mini.ans[u];delete RS.mini.ok[u]}if(RS.game)delete RS.game.ans[u];
  if(cur.uid===u){RS.turn=i%RS.players.length;if(RS.phase==="roll"||RS.phase==="wolf"){clearTimeout(RS.tm);RS.phase="roll";RS.rid++}}else RS.turn=RS.players.indexOf(cur);
  wrLog("👋 "+gone.n+" hat das Spiel verlassen.");wrPush()}
/* ---- Senden: jeder bekommt nur, was er sehen darf (Lösung erst nach dem Aufdecken) ---- */
function wrMiniView(m,uid,ph){if(!m)return null;const open=ph==="rev"||ph==="judge",v={f:m.f,n:Object.keys(m.ans).length,mine:uid in m.ans?m.ans[uid]:null,until:Math.max(0,Math.round((RS.until-Date.now())/1000))};
  if(m.f==="h")Object.assign(v,{set:m.set,unit:m.unit,an:m.an,av:m.av,bn:m.bn},open?{bv:m.bv}:{});else Object.assign(v,{q:m.q,k:m.k,opts:m.opts},open?{a:m.a}:{});
  if(open){v.right=m.right||[];v.ok=!!m.ok[uid]}return v}
function wrGameView(g,uid,ph){if(!g)return null;const nm=u=>(RS.players.find(p=>p.uid===u)||{}).n;
  return{k:g.k,m:g.m,d:g.d,s:g.s,n:Object.keys(g.ans).length,mine:uid in g.ans?g.ans[uid]:null,until:Math.max(0,Math.round((RS.until-Date.now())/1000)),
    team:g.tm?g.tm[uid]||null:null,teams:g.tm?{A:RS.players.filter(p=>g.tm[p.uid]==="A").map(p=>p.n),B:RS.players.filter(p=>g.tm[p.uid]==="B").map(p=>p.n)}:null,
    solo:g.solo===uid,soloN:g.solo?nm(g.solo):null,res:ph==="grev"?g.res:null,ta:g.ta||null,wt:g.wt,sw:g.sw}}
function wrPayload(p){const c=wrCur();return{ph:RS.phase,rid:RS.rid,die:RS.die,dice:RS.dice||[],round:RS.round|0,turn:c.n,myTurn:c.uid===p.uid,log:RS.log.slice(0,4),
  players:RS.players.map(x=>({n:x.n,av:x.av,col:x.col,pos:x.pos,coins:x.coins|0,win:RS.phase==="end"&&RS.winners.includes(x.uid)})),ev:RS.ev,mini:wrMiniView(RS.mini,p.uid,RS.phase),game:wrGameView(RS.game,p.uid,RS.phase),
  wolf:RS.phase==="wolf"&&c.uid===p.uid?RS.players.filter(x=>x!==c).map(x=>({n:x.n,i:RS.players.indexOf(x)})):null,
  end:RS.phase==="end"?{win:RS.winners.includes(p.uid),names:RS.players.filter(x=>RS.winners.includes(x.uid)).map(x=>x.n),me:p.me}:null}}
function wrPush(){if(!RS)return;wrSave();RS.players.forEach(p=>ibSet(p.uid,{wr:wrPayload(p)}));if(!$("wr").hidden)wrDraw()}
/* ---- Spielstand sichern: nach Neuladen des Spielleiters geht die Reise an derselben Stelle weiter ---- */
function wrSave(){if(!RS)return;if(RS.phase==="end")return gDrop(RS.code);const o=Object.assign({},RS);delete o.tm;delete o.rank;gSave(RS.code,"wr",o)}
const wrValid=o=>Array.isArray(o.players)&&o.players.length>0&&o.players.every(p=>p&&typeof p.uid==="string"&&Number.isInteger(p.pos))&&["roll","wolf","mini","judge","rev","game","grev"].includes(o.phase)&&Number.isInteger(o.turn)&&o.turn>=0&&o.turn<o.players.length&&(!["mini","judge","rev"].includes(o.phase)||!!o.mini)&&(!["game","grev"].includes(o.phase)||!!o.game);
function wrResume(o){RS=Object.assign({},o,{tm:null,log:Array.isArray(o.log)?o.log:[],used:Array.isArray(o.used)?o.used:[]});RS.rid=(RS.rid|0)+1;
  if(RS.phase==="wolf")wrTimer(WR_TIME,()=>wrWolf(null));else if(RS.phase==="mini")wrTimer(WR_TIME,wrMiniEnd);else if(RS.phase==="rev")wrTimer(7,wrMiniDone);else if(RS.phase==="game")wrTimer(WR_GT,wrGameEnd);else if(RS.phase==="grev")wrTimer(9,wrGameDone);
  wrLog("♻ Spielleiter hat neu geladen – weiter geht's!");wrPush()}
/* ---- Lobby-Anbindung ---- */
function wrStart(c){const L=LOBS[c],uids=Object.keys(L.members||{});if(uids.length<2)return ask("Es braucht mindestens 2 Spieler.",{alert:1});
  uids.forEach(u=>{IBX[u]={lob:baseOf(c)}});wrInit({code:c,qset:L.settings.set,players:shuffle(uids.map(u=>({uid:u,n:L.members[u].n,av:L.members[u].av,col:L.members[u].col})))});setStatus(c,"running");go("wr")}
function wrAct(uid,code,d){if(!RS||RS.code!==code||d.rid!==RS.rid)return;const me=wrCur().uid===uid;
  if(d.a==="roll"&&me)wrRoll(undefined,d.x);else if(d.a==="ans"){if(RS.phase==="game")wrGameAns(uid,d.v);else wrAnswer(uid,d.v)}else if(d.a==="wolf"&&me&&RS.phase==="wolf"){const t=RS.players[d.i];if(t&&t.uid!==uid)wrWolf(t.uid)}}
function wrSettings(sp,c,L,run){const sel=h("select",{disabled:run});Object.keys(sets).forEach(n=>sel.append(h("option",{textContent:n,value:n,selected:n===L.settings.set})));sel.onchange=()=>lbUpd(c,x=>{x.settings.set=sel.value});sel.setAttribute("aria-label","Fragenset");
  sp.append(h("p",{className:"wtxt",textContent:"Fragen für die 🎯 Quizfelder: dieses Jeopardy-Set plus alle Fragenpakete (ohne Bild-/Audiofragen):"}),sel,
    h("p",{className:"wtxt",textContent:"Ablauf: Reihum würfelt jeder auf seinem Handy. Wer zuerst 🏰 erreicht, gewinnt. Auf 🎯 und 📈 spielen alle ein Minispiel: richtig = "+WR_WIN+" Felder vor (wer auf dem Feld steht: +"+WR_BONUS+" extra) und +"+WR_COIN+" Taler. Leere Felder geben +"+WR_COIN+" Taler. Nach jeder Runde gibt es ein Action-Minispiel (Reaktion oder Tipp-Rennen) um Taler. Mit Talern kauft man Spezialwürfel: Doppelwürfel ("+WR_DD+" 🪙) oder Glückswürfel 4–6 ("+WR_LK+" 🪙). 2 bis 8 Spieler empfohlen."}))}
/* ---- Darstellung: Brett, Kamera, Pixel-Figuren und Animationen ----
   Pro Ansicht (h = Spielleiter, p = Handy) bleiben Brett, Figuren und Würfel erhalten (WRV[key]),
   damit Animationen über Neuzeichnungen hinweg weiterlaufen. Ereignisse (RS.ev) werden Schritt für Schritt nachgespielt. */
const WR_ROWS=Math.ceil(WR_LAYOUT.length/WR_COLS),WRV={};
const WRM=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){return true}};
const wrWait=ms=>new Promise(r=>setTimeout(r,ms));
/* Feld i → [Spalte, Reihe von oben] */
const wrXY=i=>{const r=Math.floor(i/WR_COLS),cc=i%WR_COLS;return[r%2?WR_COLS-1-cc:cc,WR_ROWS-1-r]};
const wrDir=i=>{if(i>=WR_GOAL)return"";const[a,b]=wrXY(i),[c,d]=wrXY(i+1);return c>a?" nR":c<a?" nL":d<b?" nU":""};
const wrCol=c=>/^#[0-9a-f]{6}$/i.test(c||"")?c:"#888888";
const WR_PIPS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
/* 3D-Würfel: sechs Seiten, das Ergebnis wird durch die Drehung gezeigt; spin = zusätzliche ganze Umdrehungen */
const WR_ROT={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
const wrCube=cls=>{const c=h("div",{className:"wrcube"},...[1,6,2,5,3,4].map(n=>h("div",{className:"f f"+n},...Array.from({length:9},(_,i)=>h("i",{className:WR_PIPS[n].includes(i)?"on":""})))));return h("div",{className:"wr3d "+(cls||"")},c)};
function wrCubeSet(el,n,spin){const R=WR_ROT[n]||[-28,38],s=(spin|0)*360;el.firstChild.style.transform="rotateX(-20deg) rotateY(24deg) rotateX("+(R[0]-s)+"deg) rotateY("+(R[1]+s*2)+"deg)"+(n?"":" rotateZ(8deg)")}
function wrFace(V,dice,spin){V.dv=dice.join(",");const L=dice.length?dice:[0];while(V.dice.children.length>L.length)V.dice.lastChild.remove();while(V.dice.children.length<L.length)V.dice.append(wrCube());
  V.spin=(V.spin|0)+(spin?2:0);[...V.dice.children].forEach((d,i)=>{d.classList.toggle("spin",!!spin);wrCubeSet(d,L[i],V.spin+i)})}
/* eigene Pixel-Figur: Kopf = Emoji des Spielers, Körper in der Spielerfarbe; Arme/Beine als Bild-Phasen */
const wrBody=c=>'<svg viewBox="0 -2 10 9" shape-rendering="crispEdges" aria-hidden="true"><g class="au"><rect x="1" y="-2" width="1" height="3"/><rect x="8" y="-2" width="1" height="3"/></g><g class="ad"><rect x="1" y="1" width="1" height="3"/><rect x="8" y="1" width="1" height="3"/></g>'+
  '<rect x="2" y="0" width="6" height="5"/><rect x="3" y="0" width="4" height="4" fill="'+c+'"/><rect x="3" y="0" width="1" height="3" fill="#fff" opacity=".35"/><rect x="3" y="3" width="4" height="1" fill="#000" opacity=".3"/><rect x="6" y="0" width="1" height="4" fill="#000" opacity=".25"/>'+
  '<g class="la"><rect x="3" y="5" width="1" height="2"/><rect x="6" y="5" width="1" height="2"/></g><g class="lb"><rect x="2" y="5" width="1" height="2"/><rect x="4" y="5" width="1" height="1"/><rect x="6" y="5" width="1" height="1"/><rect x="7" y="5" width="1" height="2"/></g></svg>';
function wrView(key){if(WRV[key])return WRV[key];const grid=h("div",{className:"wrb",role:"img"}),layer=h("div",{className:"wrl"}),cells=[];grid.setAttribute("aria-label","Spielbrett der Würfelreise");
  for(let i=0;i<WR_LAYOUT.length;i++){const f=WR_LAYOUT[i],[col,row]=wrXY(i),ic=WR_F[f][0];
    const cell=h("div",{className:"wrc a"+wrArea(i)+(f==="."?" t-c":" t-"+f)+wrDir(i),title:i+": "+(f==="."?"Talerfeld: +"+WR_COIN+" Taler":WR_F[f][1])+(f==="p"?" bis Feld "+WR_PORT[i]:"")});
    cell.style.gridRow=String(row+1);cell.style.gridColumn=String(col+1);
    cell.append(h("span",{className:"wrn",textContent:i}));if(ic)cell.append(h("span",{className:"wri"},h("i",{textContent:ic})));
    grid.append(cell);cells.push(cell)}
  grid.append(layer);[0,1].forEach(i=>layer.append(h("i",{className:"wrcs c"+i})));
  const scn=h("div",{className:"wrscn"},h("i",{className:"sky"}),h("i",{className:"sun"}),h("i",{className:"mt2"}),h("i",{className:"mt1"}),h("i",{className:"cl c1"}),h("i",{className:"cl c2"}),h("i",{className:"cl c3"})),
    tilt=h("div",{className:"wrtilt"},grid),cam=h("div",{className:"wrcam"},scn,tilt);
  const V=WRV[key]={key,cam,tilt,grid,layer,cells,tk:{},at:{},q:[],busy:0,ev:null,g:null,then:[],dice:h("div",{className:"wrdice"}),dv:"",full:key!=="p",focus:null};
  wrFace(V,[]);if(key==="p")cam.onclick=()=>{V.full=!V.full;wrCam(V)};return V}
function wrBoard(players,cur,key,ev){const V=wrView(key||"x");V.cells.forEach((c,i)=>c.classList.toggle("hi",i===cur));V.cur=players.find(p=>p.cur);wrSync(V,players,ev);
  requestAnimationFrame(()=>wrCam(V));return V.cam}
/* Kamera: folgt beim Laufen der aktiven Figur; auf dem Handy immer (Tippen = ganzes Brett) */
function wrCam(V){const g=V.grid,c=V.cam,follow=V.key==="p"?!V.full:V.busy&&!WRM(),z=follow?(V.key==="p"?2.2:1.6):1;c.classList.toggle("follow",V.key==="p"&&!V.full);
  const n=V.focus||(V.cur&&V.cur.n)||V.me,pos=n!=null&&V.at[n]!=null?V.at[n]:0,[cx,cy]=wrXY(pos),W=g.offsetWidth,H=g.offsetHeight,Wc=c.clientWidth||W,Hc=c.clientHeight||H;
  if(V.tilt)V.tilt.style.transformOrigin="50% "+Math.round(Hc/2)+"px";
  if(z===1||!W){g.style.transform="";c.style.setProperty("--cx","0px");c.style.setProperty("--cy","0px");return}
  const cl=(v,lo,m)=>Math.max(lo-m,Math.min(m,v)),tx=cl(Wc/2-(cx+.5)/WR_COLS*W*z,Wc-W*z,Wc*.12),ty=cl(Hc/2-(cy+.55)/WR_ROWS*H*z,Hc-H*z,Hc*.12);
  g.style.transform="translate("+tx.toFixed(1)+"px,"+ty.toFixed(1)+"px) scale("+z+")";c.style.setProperty("--cx",tx.toFixed(0)+"px");c.style.setProperty("--cy",ty.toFixed(0)+"px")}
addEventListener("resize",()=>Object.values(WRV).forEach(wrCam));
/* Figuren anlegen/entfernen, neue Ereignisse einreihen */
function wrSync(V,ps,ev){V.ps=ps;const names=new Set(ps.map(p=>p.n));
  for(const n in V.tk)if(!names.has(n)){V.tk[n].remove();delete V.tk[n];delete V.at[n]}
  ps.forEach(p=>{let t=V.tk[p.n];if(!t){t=V.tk[p.n]=h("div",{className:"wrtk",title:p.n},h("span",{className:"wrj"},h("span",{className:"wrfig"},h("b",{textContent:p.av||"🙂"}),h("span",{className:"wrbd"}))));
      t.querySelector(".wrbd").innerHTML=wrBody(wrCol(p.col));V.layer.append(t);V.at[p.n]=p.pos}
    t.classList.toggle("cur",!!p.cur);t.classList.toggle("won",!!p.win)});
  if(ev&&V.g!==ev.g){V.g=ev.g;V.ev=ev.id;V.q=[];ps.forEach(p=>V.at[p.n]=p.pos);if(ev.dice&&ev.dice.length)wrFace(V,ev.dice)}
  else if(ev&&ev.id!==V.ev){V.ev=ev.id;V.q.push(ev)}
  if(!V.busy){if(V.q.length)wrPlay(V);else ps.forEach(p=>V.at[p.n]=p.pos)}
  wrPlace(V)}
/* Figuren auf ihre Felder setzen; mehrere auf einem Feld rücken zusammen */
function wrPlace(V){const by={};for(const n in V.tk)(by[V.at[n]]=by[V.at[n]]||[]).push(n);
  for(const pos in by){const L=by[pos],m=L.length,cols=m>4?3:m>1?2:1,rows=Math.ceil(m/cols),[c,r]=wrXY(+pos),s=m>4?.6:m>1?.75:1;
    L.forEach((n,k)=>{const t=V.tk[n],dx=cols>1?(k%cols-(cols-1)/2)*.34:0,dy=rows>1?(Math.floor(k/cols)-(rows-1)/2)*.3:0;
      t.style.left=((c+.5+dx)/WR_COLS*100)+"%";t.style.top=((r+.86+dy)/WR_ROWS*100)+"%";t.style.setProperty("--s",s);t.style.zIndex=String(r*10+Math.floor(k/cols)+(t.classList.contains("cur")?5:0))})}
  if(V.focus||V.key==="p")wrCam(V)}
const wrRe=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const wrAt=(V,pos,cls,txt,ms,dy)=>{const[c,r]=wrXY(pos),e=h("div",{className:cls,textContent:txt||""});e.style.left=((c+.5)/WR_COLS*100)+"%";e.style.top=((r+(dy==null?.2:dy))/WR_ROWS*100)+"%";V.layer.append(e);setTimeout(()=>e.remove(),ms||1500);return e};
const wrPop=(V,pos,txt,cls)=>wrAt(V,pos,"wrpop "+(cls||""),txt);
function wrRing(V,pos,cls){const[c,r]=wrXY(pos),e=h("div",{className:"wrring "+(cls||"")});e.style.left=(c/WR_COLS*100)+"%";e.style.top=(r/WR_ROWS*100)+"%";V.layer.append(e);setTimeout(()=>e.remove(),800)}
/* Taler: Zahl steigt auf, Münzen springen aus der Figur */
function wrCoins(V,n,d){const pos=V.at[n];if(pos==null)return;wrPop(V,pos,(d>0?"+":"−")+Math.abs(d)+" 🪙",d>0?"y":"r");if(d>0){sfx("coin");for(let i=0;i<Math.min(5,d);i++){const e=wrAt(V,pos,"wrcoin","",900,.55);e.style.setProperty("--dx",((i-(Math.min(5,d)-1)/2)*60)+"%");e.style.animationDelay=(i*.06)+"s"}}}
const wrMood=(V,n,m,ms)=>{const t=V.tk[n];if(!t||!m)return;t.classList.remove("cheer","sad");wrRe(t,m);setTimeout(()=>t.classList.remove(m),ms||1800)};
const WR_POPS={f:["⏩ Rückenwind!","g"],b:["⏪ Steinschlag!","r"],p:["🌀 Abkürzung!","c"],w:["🐺 Zurück!","r"]};
async function wrAnim(V,[n,a,b,k]){const t=V.tk[n];if(!t){V.at[n]=b;return}V.focus=n;
  if(WR_POPS[k])wrPop(V,a,WR_POPS[k][0],WR_POPS[k][1]);
  if(k==="p"){sfx("warp");t.classList.add("nt");wrRe(t,"wout");await wrWait(380);V.at[n]=b;wrPlace(V);t.classList.remove("wout");wrRe(t,"win");wrRing(V,b,"c");await wrWait(420);t.classList.remove("win","nt");return}
  if(k==="q")wrPop(V,a,"✅ +"+(b-a),"g");
  const dir=b>a?1:-1,ms=k==="walk"?260:k==="f"?150:k==="q"?210:170,cnt=k==="walk"?h("span",{className:"wrcnt"}):null;if(cnt)t.append(cnt);
  t.classList.add(dir<0?"back":"walk");
  for(let i=a;i!==b;){i+=dir;V.at[n]=i;wrPlace(V);if(V.cells[i])wrRe(V.cells[i],"step");if(cnt)cnt.textContent=String(Math.abs(b-i)||"");wrRe(t,dir<0?"hopb":"hop");sfx("step");await wrWait(ms)}
  if(cnt)cnt.remove();t.classList.remove("hop","hopb","walk","back");wrRing(V,b,k==="b"||k==="w"?"r":"")}
/* Würfelwurf: Würfel fallen über der Figur aufs Brett, springen und zeigen die Zahl */
/* Würfelwurf mit Physik: Würfel fliegen schräg herein, prallen mehrmals ab (Schatten, Staub, Wackeln),
   rollen aus und landen genau auf der gewürfelten Zahl; dann leuchtet das Ergebnis auf. */
const wrEase=t=>1-Math.pow(1-t,3);
function wrTumble(el,n,ms,spin,onFrame,base){base=base||"rotateX(-20deg) rotateY(24deg) ";return new Promise(res=>{const R=WR_ROT[n]||[0,0],cube=el.firstChild,t0=performance.now();cube.style.transition="none";
  const f=now=>{const t=Math.min(1,(now-t0)/ms),k=1-wrEase(t);
    cube.style.transform=base+"rotateX("+(R[0]-spin*360*k).toFixed(1)+"deg) rotateY("+(R[1]+spin*540*k).toFixed(1)+"deg) rotateZ("+(spin*160*k).toFixed(1)+"deg)";
    if(onFrame)onFrame(t,now-t0);if(t<1)requestAnimationFrame(f);else{cube.style.transition="";res()}};requestAnimationFrame(f)})}
function wrDust(V,o,dx,dy,big){for(let k=0;k<(big?9:5);k++){const a=k/(big?9:5)*Math.PI*2+Math.random()*.5,r=(big?1.4:.9)*(.7+Math.random()*.5),e=h("i",{className:"wrdust"});
  e.style.left=o.d.style.left;e.style.top=o.d.style.top;e.style.setProperty("--bx",dx.toFixed(0)+"px");e.style.setProperty("--by",dy.toFixed(0)+"px");
  e.style.setProperty("--mx",(Math.cos(a)*r*o.c).toFixed(0)+"px");e.style.setProperty("--my",(Math.sin(a)*r*o.c*.6).toFixed(0)+"px");V.layer.append(e);setTimeout(()=>e.remove(),700)}}
async function wrThrow(V,ev){const c=ev.st[0],n=c?c[0]:V.cur&&V.cur.n,pos=c?c[1]:V.at[n];V.focus=n||null;wrPlace(V);await wrWait(60);
  const[x,y]=wrXY(pos==null?0:pos),cell=(V.layer.clientWidth||280)/WR_COLS,T=1450;
  const drops=ev.dice.map((v,i)=>{const d=wrCube("wrdrop phys"),sh=h("i",{className:"wrdsh"});d.style.left=sh.style.left=((x+.5)/WR_COLS*100+(ev.dice.length>1?(i?9:-9):-7))+"%";d.style.top=sh.style.top=((y+.5)/WR_ROWS*100)+"%";
    d.firstChild.style.transform="rotateX(40deg) rotateY(30deg)";d.style.transform="translate(-50%,-50%) translate3d(0,0,"+(cell*4)+"px)";V.layer.append(sh,d);return{d,sh,v,i,c:cell}});
  sfx("roll");wrFace(V,ev.dice);[...V.dice.children].forEach((d,j)=>{wrRe(d,"bnc");wrTumble(d,ev.dice[j],T-150,2+j)});
  let quake=false;
  await Promise.all(drops.map(o=>wrWait(o.i*130).then(()=>{let hh=cell*3.4,v=0,b=0,last=0;const sx=-(1.4+o.i*.4)*cell,sy=-(1+o.i*.2)*cell;
    return wrTumble(o.d,o.v,T,3+o.i,(t,ms)=>{const dt=Math.min(.05,(ms-last)/1000);last=ms;const e=wrEase(Math.min(1,t*1.3)),dx=sx*(1-e),dy=sy*(1-e);
      if(b<9){v-=cell*32*dt;hh+=v*dt;if(hh<=0){hh=0;if(-v<cell*1.6){b=9;v=0;sfx("thud")}else{wrDust(V,o,dx,dy,!b);sfx("thud");if(!quake){quake=true;wrRe(V.cam,"quake")}v=-v*.45;b++}}}
      o.d.style.transform="translate(-50%,-50%) translate3d("+dx.toFixed(1)+"px,"+dy.toFixed(1)+"px,"+(hh+cell*.18).toFixed(1)+"px)";
      const s=Math.max(.3,1-hh/(cell*4));o.sh.style.transform="translate(-50%,-50%) translate("+dx.toFixed(1)+"px,"+dy.toFixed(1)+"px) scale("+s.toFixed(2)+")";o.sh.style.opacity=(.15+.55*s).toFixed(2)},"rotateZ("+(o.i?-24:16)+"deg) ")})));
  drops.forEach(o=>o.d.classList.add("shine"));sfx("ok");
  if(pos!=null){wrAt(V,pos,"wrburst","",1300,-.1);wrAt(V,pos,"wrnum",String(ev.die),1300,-.15);wrRing(V,pos,"")}
  await wrWait(800);drops.forEach(o=>{o.d.classList.add("gone");o.sh.classList.add("gone")});await wrWait(260);drops.forEach(o=>{o.d.remove();o.sh.remove()})}
async function wrPlay(V){if(WRM()){V.q.forEach(ev=>{if(ev.dice&&ev.dice.length)wrFace(V,ev.dice)});V.q=[];V.ps.forEach(p=>V.at[p.n]=p.pos);wrPlace(V);V.then.splice(0).forEach(f=>f());return}
  V.busy=1;wrCam(V);try{while(V.q.length){const ev=V.q.shift();
    if(ev.die&&ev.dice&&ev.dice.length)await wrThrow(V,ev);
    let st=ev.st.slice();
    while(st.length){if(st[0][3]==="q"){const grp=st.filter(x=>x[3]==="q");st=st.filter(x=>x[3]!=="q");V.focus=grp.length===1?grp[0][0]:null;await Promise.all(grp.map(x=>wrAnim(V,x)))}else await wrAnim(V,st.shift())}
    const last=ev.st.length?ev.st[ev.st.length-1]:null;if(last&&(ev.fx==="r"||ev.fx==="w"))wrPop(V,last[2],ev.fx==="r"?"🎲 Nochmal!":"🐺 Wolfsfeld!",ev.fx==="r"?"c":"r");
    (ev.c||[]).forEach(([n,d])=>wrCoins(V,n,d));for(const n in ev.md||{})wrMood(V,n,ev.md[n]);
    if((ev.c||[]).length||Object.keys(ev.md||{}).length)await wrWait(900)}
  }finally{V.busy=0;V.focus=null;(V.ps||[]).forEach(p=>V.at[p.n]=p.pos);wrPlace(V);wrCam(V);V.then.splice(0).forEach(f=>{try{f()}catch(e){}})}}
const wrAfter=(V,f)=>{if(V.busy&&!WRM())V.then.push(f);else f()};
/* großes Banner (Minispiel, neue Runde) */
function wrSplash(t,sub,cls){if(WRM())return;const e=h("div",{className:"wrsplash "+(cls||"")},h("div",{},h("b",{textContent:t}),h("small",{textContent:sub||""})));document.body.append(e);setTimeout(()=>e.remove(),1900)}
const wrMiniSplash=m=>m&&wrSplash(m.f==="h"?"📈 Zahlenstrahl":"🎯 Quiz-Zeit","Alle spielen mit!",m.f==="h"?"h":"");
/* Banner für neue Runde / Runden-Minispiel einmal pro Ansicht zeigen */
function wrBanners(V,x){if(V.rd==null)V.rd=x.round;else if(x.round>V.rd){V.rd=x.round;wrAfter(V,()=>wrSplash("Runde "+x.round,"Alle würfeln reihum","rd"))}
  if(x.ph==="game"&&x.game&&V.gs!==x.rid){V.gs=x.rid;wrAfter(V,()=>wrSplash(WR_GAMES[x.game.k].n,WR_MODES[x.game.m]+" – aufs Handy schauen!","gm"))}
  if(x.ph==="mini"&&x.mini&&V.ms!==x.rid){V.ms=x.rid;wrAfter(V,()=>{if(V.key==="p")sfx("dd");wrMiniSplash(x.mini)})}}
/* ablaufender Zeitbalken; end = Zeitpunkt in ms, tot = Gesamtdauer in s */
function wrTime(end,tot){const left=Math.max(0,end-Date.now()),i=h("i"),e=h("div",{className:"wrtime"},i);i.style.width=Math.min(100,left/((tot||WR_TIME)*10))+"%";if(left<6000)e.classList.add("low");
  if(!WRM()&&left>0)requestAnimationFrame(()=>requestAnimationFrame(()=>{i.style.transition="width "+left+"ms linear";i.style.width="0%";setTimeout(()=>e.classList.add("low"),Math.max(0,left-6000))}));return e}
const wrLegend=()=>h("div",{className:"wrleg"},h("span",{className:"t-c"},h("i"),"+"+WR_COIN+" Taler"),...[["q","Quiz"],["h","Zahlenstrahl"],["w","Wolf"],["f","+3"],["b","−3"],["p","Abkürzung"],["r","nochmal"],["Z","Ziel"]].map(([f,t])=>h("span",{className:"t-"+f},h("i",{textContent:WR_F[f][0]}),t)));
const wrRank=ps=>{const top=Math.max(...ps.map(p=>p.pos));return h("div",{className:"wrrank"},...[...ps].sort((a,b)=>b.pos-a.pos||(b.coins|0)-(a.coins|0)).map(p=>{const e=h("div",{className:"wrrk"+(p.cur?" cur":"")},
  h("span",{className:"wrav",textContent:p.av||"🙂"}),h("span",{className:"wrnm",textContent:(p.pos===top&&top>0?"👑 ":"")+p.n}),h("small",{textContent:"Feld "+p.pos+(p.pos>=WR_GOAL?" 🏰":"")+" · "+(p.coins|0)+" 🪙"}),h("span",{className:"wrbar"},h("i",{style:"width:"+Math.round(p.pos/WR_GOAL*100)+"%"})));e.style.setProperty("--c",wrCol(p.col));return e}))};
/* Siegerpodest */
function wrPodium(ps,wins,onclose){const r=[...ps].sort((a,b)=>b.pos-a.pos||(b.coins|0)-(a.coins|0)).slice(0,3),ord=[r[1],r[0],r[2]],e=h("div",{className:"wrwin",onclick:onclose},
  h("div",{className:"wrwt",textContent:"🏆 "+wins.join(" & ")+(wins.length>1?" gewinnen!":" gewinnt!")}),
  h("div",{className:"wrpod"},...ord.map((p,i)=>{if(!p)return h("span");const pl=i===1?1:i===0?2:3,c=h("div",{className:"wrps p"+pl},h("span",{className:"wrav",textContent:(pl===1?"👑\n":"")+(p.av||"🙂")}),h("b",{textContent:p.n}),h("small",{textContent:(p.coins|0)+" 🪙"}),h("div",{className:"wrblk",textContent:pl}));c.style.setProperty("--c",wrCol(p.col));return c})),
  h("small",{textContent:"Tippen, um das Brett zu sehen"}));return e}
const wrModeTxt=g=>g.m==="team"?(g.team?"Du spielst für Team "+(g.team==="A"?"🟥 Rot":"🟦 Blau"):"🟥 "+g.teams.A.join(", ")+"  gegen  🟦 "+g.teams.B.join(", ")):g.m==="one"?(g.solo?"🦸 Du spielst allein gegen alle!":"🦸 "+g.soloN+" spielt allein gegen alle"):"Jeder gegen jeden";
function wrGameRes(g){const D=WR_GAMES[g.k],R=g.res||[];if(!R.length)return h("p",{className:"wtxt",textContent:"Niemand hat gepunktet."});
  const head=g.m==="team"?(g.wt?"Team "+(g.wt==="A"?"🟥 Rot":"🟦 Blau")+" gewinnt!":"Gleichstand!")+"  (Ø "+g.ta[0]+" : "+g.ta[1]+")":g.m==="one"?"🦸 "+((R.find(r=>r.solo)||{}).n||"")+(g.sw?" gewinnt allein!":" verliert – alle anderen gewinnen!"):"";
  const rows=[...R].sort((a,b)=>(a.pl||9)-(b.pl||9));
  return h("div",{className:"wrres"},...(head?[h("div",{className:"head",textContent:head})]:[]),...rows.map((r,i)=>h("div",{className:r.pl===1?"ok":r.c?"":"no",style:"animation-delay:"+(i*.15)+"s",
    textContent:(g.m==="team"?(r.t==="A"?"🟥 ":"🟦 "):g.m==="one"?(r.solo?"🦸 ":"👥 "):(["🥇","🥈","🥉"][r.pl-1]||"▫ "))+" "+r.n+": "+(r.v==null?"–":D.f(r.v))+(r.c?"  +"+r.c+" 🪙":"")})))}
function wrMiniText(m){if(!m)return"";if(m.f==="h")return"📈 "+m.set+"\n„"+m.an+"“ = "+hlFmt(m.av,m.unit)+"\nIst „"+m.bn+"“ höher oder niedriger?"+(m.bv!=null?"\n→ "+hlFmt(m.bv,m.unit)+" ("+(m.bv>m.av?"höher":"niedriger")+")":"");
  return"🎯 "+m.q+(m.k==="mc"?"\n"+m.opts.map((o,i)=>String.fromCharCode(65+i)+") "+o).join("\n"):m.k==="est"?"\n(Schätzfrage: wer am nächsten liegt, gewinnt)":"")+(m.a!=null?"\n→ Antwort: "+m.a:"")}
/* Spielleiter-Bildschirm */
/* Spielleiter-Bildschirm */
function wrDraw(){const b=$("wrBody");if(!b)return;b.innerHTML="";if(!RS){b.append(h("div",{className:"panel"},h("p",{className:"wtxt",textContent:"Keine laufende Würfelreise. Erstelle im Spielleiterbereich eine Würfelreise-Lobby."}),h("button",{textContent:"🛠 Spiel leiten",onclick:()=>admOpen(null)})));return}
  const c=wrCur(),V=wrView("h"),end=RS.phase==="end",ps=RS.players.map(p=>({n:p.n,av:p.av,col:p.col,pos:p.pos,coins:p.coins|0,cur:p===c&&!end&&RS.phase!=="game"&&RS.phase!=="grev",win:end&&RS.winners.includes(p.uid)}));
  const bw=h("div",{className:"wrbw"},wrBoard(ps,end||RS.phase==="game"||RS.phase==="grev"?-1:c.pos,"h",RS.ev)),side=h("div",{className:"panel wrside"});
  wrBanners(V,{round:RS.round|0,ph:RS.phase,rid:RS.rid,game:RS.game,mini:RS.mini});
  if(!V.busy&&RS.ev&&V.ev===RS.ev.id&&RS.dice&&RS.dice.length&&V.dv!==RS.dice.join(","))wrFace(V,RS.dice);
  side.append(h("div",{className:"wrround",textContent:"Runde "+(RS.round|0)}),h("h2",{textContent:end?"🏆 Spiel beendet":RS.phase==="game"||RS.phase==="grev"?"🎮 Runden-Minispiel":"Am Zug: "+(c.av||"")+" "+c.n}),h("div",{className:"wrdbox"},V.dice));
  if(RS.phase==="roll")side.append(h("p",{className:"wtxt",textContent:c.n+" würfelt auf dem Handy."+(OFF.has(c.uid)?" (offline)":"")}),h("button",{textContent:"🎲 Für "+c.n+" würfeln",onclick:()=>wrRoll()}));
  if(RS.phase==="wolf")side.append(h("p",{className:"wtxt",textContent:c.n+" wählt auf dem Handy, wen der Wolf zurückschickt."}),h("button",{textContent:"🐺 Automatisch wählen (Führender)",onclick:()=>wrWolf(null)}));
  if(RS.game){const g=RS.game;side.append(h("p",{className:"wtxt wrq",textContent:WR_GAMES[g.k].n+"\n"+WR_GAMES[g.k].r+"\n"+wrModeTxt(wrGameView(g,"",RS.phase))}));
    if(RS.phase==="game")side.append(wrTime(RS.until,WR_GT),h("p",{className:"wtxt",textContent:"Ergebnisse: "+Object.keys(g.ans).length+"/"+RS.players.length}),h("button",{textContent:"⏹ Auswerten",onclick:wrGameEnd}));
    else side.append(wrGameRes(g),h("button",{textContent:"▶ Nächste Runde",onclick:wrGameDone}))}
  if(RS.mini){const m=RS.mini;side.append(h("p",{className:"wtxt wrq",textContent:wrMiniText(wrMiniView(m,"",RS.phase))}));
    if(RS.phase==="mini")side.append(wrTime(RS.until),h("p",{className:"wtxt",textContent:"Antworten: "+Object.keys(m.ans).length+"/"+RS.players.length}),h("button",{textContent:"⏹ Aufdecken",onclick:wrMiniEnd}));
    if(RS.phase==="judge"){side.append(h("p",{className:"wtxt",textContent:"Freie Antworten – tippe an, wer richtig lag:"}));
      RS.players.forEach(p=>side.append(h("div",{className:"wrow"},h("span",{textContent:p.n+": "+(p.uid in m.ans?"„"+m.ans[p.uid]+"“":"–")}),h("button",{className:m.ok[p.uid]?"good":"",textContent:m.ok[p.uid]?"✔ richtig":"✘ falsch",onclick:()=>wrJudge(p.uid,!m.ok[p.uid])}))));
      side.append(h("button",{className:"good",textContent:"✔ Wertung fertig",onclick:wrMiniPay}))}
    if(RS.phase==="rev"){const rows=RS.players.filter(p=>p.uid in m.ans);
      side.append(rows.length?h("div",{className:"wrres"},...rows.map((p,i)=>h("div",{className:m.ok[p.uid]?"ok":"no",style:"animation-delay:"+(i*.12)+"s",textContent:(m.ok[p.uid]?"✅ ":"❌ ")+p.n+": "+wrAnsTxt(m,m.ans[p.uid])}))):h("p",{className:"wtxt",textContent:"Niemand hat geantwortet."}),h("button",{textContent:"▶ Weiter",onclick:wrMiniDone}))}}
  if(end)side.append(h("p",{className:"wtxt",textContent:"Gewonnen: "+RS.players.filter(p=>RS.winners.includes(p.uid)).map(p=>p.n).join(" & ")}),h("button",{className:"good",textContent:"🔄 Neue Reise mit denselben Spielern",onclick:()=>{const L=LOBS[RS.code];if(L)wrStart(RS.code)}}));
  side.append(h("p",{className:"wtxt wrlog",textContent:RS.log.slice(0,5).join("\n")}));
  if(end&&V.wh!==RS.eid){const w=wrPodium(ps,RS.players.filter(p=>RS.winners.includes(p.uid)).map(p=>p.n),()=>{V.wh=RS.eid;w.remove()});if(V.busy&&!WRM()){w.hidden=true;wrAfter(V,()=>{w.hidden=false})}bw.append(w)}
  b.append(h("div",{className:"wrgrid"},h("div",{},bw,wrLegend()),side),wrRank(ps))}
const wrAnsTxt=(m,v)=>m.f==="h"?(v==="hi"?"höher":"niedriger"):m.k==="mc"?String.fromCharCode(65+v)+") "+m.opts[v]:String(v);
/* ---- Runden-Minispiele auf dem Handy ----
   Das Element bleibt über Neuzeichnungen erhalten (PM.wge). Jedes Spiel bekommt eine Bühne, den Startwert (gleich für alle) und send(Zahl). */
const wrRng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const wrNow=()=>performance.now();
const wrPress=(el,f)=>{el.onpointerdown=e=>{e.preventDefault();f(e)};el.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();f(e)}}};
const WRP={
  re(S,g,send){const b=h("button",{className:"wrgb wait",textContent:"Warten …"});S.append(b);let st="wait",t0=0;
    wrPress(b,()=>{if(st==="wait"){st="x";b.className="wrgb bad";b.textContent="Zu früh! 😬";sfx("bad");send(9999)}else if(st==="go"){st="x";const ms=Math.round(wrNow()-t0);b.className="wrgb done";b.textContent=ms+" ms";send(ms)}});
    setTimeout(()=>{if(st!=="wait")return;st="go";t0=wrNow();b.className="wrgb go";b.textContent="JETZT!";sfx("ok");setTimeout(()=>{if(st==="go"){st="x";b.className="wrgb done";b.textContent="Zu langsam!";send(3000)}},3000)},g.d)},
  tap(S,g,send,R,info){const b=h("button",{className:"wrgb go",textContent:"TIPP! 0"});S.append(b);let n=0,on=true;const t0=Date.now();
    wrPress(b,()=>{if(!on)return;n++;b.textContent="TIPP! "+n;wrRe(b,"hit");sfx("tick")});
    const tick=()=>{if(!on)return;const l=5000-(Date.now()-t0);if(l<=0){on=false;b.className="wrgb done";b.textContent=n+" Tipps!";send(n);return}info.textContent="Noch "+Math.ceil(l/1000)+" Sekunden!";setTimeout(tick,100)};tick()},
  stop(S,g,send){const d=h("div",{className:"wrclock",textContent:"0,00"}),b=h("button",{className:"wrgb go",textContent:"STOPP!"});S.append(d,b);const t0=wrNow();let on=true;
    const tick=()=>{if(!on)return;const t=(wrNow()-t0)/1000;d.textContent=t<1?t.toFixed(2).replace(".",","):"?,??";d.classList.toggle("hid",t>=1);if(t>6){on=false;b.className="wrgb done";b.textContent="Verpasst!";send(9999);return}requestAnimationFrame(tick)};tick();
    wrPress(b,()=>{if(!on)return;on=false;const ms=Math.round(wrNow()-t0),df=Math.abs(ms-3000);d.classList.remove("hid");d.textContent=(ms/1000).toFixed(2).replace(".",",");wrRe(d,"hit");b.className="wrgb done";b.textContent=(df<100?"🎯 ":"")+"±"+(df/1000).toFixed(2).replace(".",",")+" s";sfx(df<200?"ok":"click");send(df)})},
  mem(S,g,send,R,info){const C=["#e74c3c","#3498db","#2ecc71","#f1c40f"],seq=Array.from({length:6},()=>Math.floor(R()*4)),grid=h("div",{className:"wrpads"}),pads=C.map((c,i)=>{const p=h("button",{className:"wrpad",disabled:true});p.setAttribute("aria-label","Feld "+(i+1));p.style.setProperty("--c",c);grid.append(p);return p});S.append(grid);
    let i=0,t0=0,on=false;const fin=ok=>{on=false;pads.forEach(p=>p.disabled=true);const sc=i*1000+Math.max(0,999-Math.floor((wrNow()-t0)/20));info.textContent=ok?"Alles richtig! 🎉":"Falsch! "+i+" richtig.";if(!ok)wrRe(grid,"shake");sfx(ok?"ok":"bad");send(i?sc:0)};
    pads.forEach((p,k)=>wrPress(p,()=>{if(!on)return;wrRe(p,"lit");if(k!==seq[i])return fin(false);i++;sfx("tick");if(i===seq.length)fin(true)}));
    info.textContent="Gut aufpassen …";(async()=>{await wrWait(500);for(const k of seq){pads[k].classList.add("lit");sfx("click");await wrWait(450);pads[k].classList.remove("lit");await wrWait(160)}
      info.textContent="Jetzt du! Tippe die Reihe nach.";pads.forEach(p=>p.disabled=false);on=true;t0=wrNow();setTimeout(()=>{if(on)fin(false)},10000)})()},
  cnt(S,g,send,R,info){const n=5+Math.floor(R()*8),cells=Array.from({length:30},(_,i)=>i<n?"🍎":R()<.5?"🍏":"🍐");for(let i=cells.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
    const f=h("div",{className:"wrfruit"},...cells.map((c,i)=>h("span",{textContent:c,style:"animation-delay:"+(i*.02)+"s"})));S.append(f);
    setTimeout(()=>{f.classList.add("gone");info.textContent="Wie viele rote Äpfel waren es?";const opts=[];for(let d=-3;d<=3;d++)if(n+d>0)opts.push(n+d);const t0=wrNow(),row=h("div",{className:"picks wrnums"});let on=true;
      opts.sort(()=>R()-.5).forEach(v=>{const b=h("button",{textContent:String(v)});wrPress(b,()=>{if(!on)return;on=false;const ok=v===n;b.className=ok?"good":"danger";info.textContent=ok?"Richtig! 🍎 × "+n:"Falsch – es waren "+n+".";sfx(ok?"ok":"bad");send(ok?Math.max(1,6000-Math.round(wrNow()-t0)):0)});row.append(b)});
      S.append(row);setTimeout(()=>{if(on){on=false;send(0);info.textContent="Zeit um – es waren "+n+"."}},8000)},3000)},
  aim(S,g,send,R,info){const bar=h("div",{className:"wraim"},h("i",{className:"z"}),h("b")),b=h("button",{className:"wrgb go",textContent:"STOPP! (1/3)"});S.append(bar,b);const arrow=bar.querySelector("b");
    let pos=0,dir=1,try_=0,sum=0,on=true,last=wrNow();const sp=[70,95,125];
    const tick=t=>{if(!on)return;const dt=Math.min(50,(t||wrNow())-last);last=t||wrNow();pos+=dir*sp[try_]*dt/1000;if(pos>100){pos=200-pos;dir=-1}if(pos<0){pos=-pos;dir=1}arrow.style.left=pos+"%";requestAnimationFrame(tick)};requestAnimationFrame(tick);
    wrPress(b,()=>{if(!on)return;const acc=Math.max(0,Math.round(100-Math.abs(pos-50)*4));sum+=acc;const m=h("i",{className:"hit",style:"left:"+pos+"%"});bar.append(m);wrPop2(bar,acc?"+"+acc:"daneben");sfx(acc>70?"ok":"click");try_++;
      if(try_>=3){on=false;b.className="wrgb done";b.textContent=sum+" Punkte";send(sum)}else b.textContent="STOPP! ("+(try_+1)+"/3)"});
    setTimeout(()=>{if(on){on=false;b.className="wrgb done";b.textContent=sum+" Punkte";send(sum)}},12000)},
  col(S,g,send,R,info){const C=[["ROT","#e03c3c"],["BLAU","#2f6fe0"],["GRÜN","#25a244"],["GELB","#e8c100"]],w=h("div",{className:"wrword"}),row=h("div",{className:"wrcols"});S.append(w,row);
    let ink=0,ok=0,bad=0,on=true;const next=()=>{const t=Math.floor(R()*4);ink=(t+1+Math.floor(R()*3))%4;w.textContent=C[t][0];w.style.color=C[ink][1];wrRe(w,"hit")};
    C.forEach(([nm,c],i)=>{const b=h("button",{textContent:nm});b.style.background=c;wrPress(b,()=>{if(!on)return;if(i===ink){ok++;sfx("tick")}else{bad++;sfx("bad");wrRe(w,"shake")}info.textContent="✔ "+ok+"   ✘ "+bad;next()});row.append(b)});
    next();setTimeout(()=>{on=false;const s=Math.max(0,ok-bad);w.textContent=s+" Punkte";w.style.color="";send(s)},8000)},
  bal(S,g,send,R,info){const bar=h("div",{className:"wrbal"},h("i",{className:"z"}),h("b")),ball=bar.querySelector("b"),L=h("button",{textContent:"◀"}),Rb=h("button",{textContent:"▶"}),row=h("div",{className:"picks wrbalb"},L,Rb);S.append(bar,row);
    let x=50,v=0,wind=0,push=0,inn=0,all=0,on=true,t0=wrNow(),last=t0,nw=t0;const hold=(b,d)=>{b.onpointerdown=e=>{e.preventDefault();push=d};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(push===d)push=0};b.onkeydown=e=>{if(e.key===" "||e.key==="Enter")push=d};b.onkeyup=()=>{push=0}};hold(L,-1);hold(Rb,1);
    const tick=t=>{if(!on)return;t=t||wrNow();const dt=Math.min(50,t-last)/1000;last=t;if(t>nw){wind=(R()-.5)*90;nw=t+600+R()*900}v+=(wind+push*120)*dt;v*=.97;x=Math.max(0,Math.min(100,x+v*dt));if(x===0||x===100)v=0;
      ball.style.left=x+"%";const ok=x>=35&&x<=65;ball.classList.toggle("out",!ok);all++;if(ok)inn++;const l=6000-(t-t0);info.textContent="Noch "+Math.max(0,Math.ceil(l/1000))+" Sekunden · "+Math.round(inn/all*100)+" % im Grünen";
      if(l<=0){on=false;const s=Math.round(inn/all*100);info.textContent=s+" % im grünen Bereich!";sfx(s>60?"ok":"click");send(s);return}requestAnimationFrame(tick)};requestAnimationFrame(tick)}};
const wrPop2=(el,t)=>{const e=h("span",{className:"wrpop2",textContent:t});el.append(e);setTimeout(()=>e.remove(),900)};
function wrGameUI(x,V){const g=x.game,D=WR_GAMES[g.k];if(PM.wgr===x.rid&&PM.wge)return PM.wge;PM.wgr=x.rid;
  const info=h("p",{className:"wtxt",textContent:D.r}),S=h("div",{className:"wrstage"}),cdb=h("div",{className:"wrcd",textContent:"Gleich geht's los …"}),box=h("div",{className:"wrgm "+g.k},h("div",{className:"wrmode "+(g.team||""),textContent:wrModeTxt(g)}),info,S);PM.wge=box;S.append(cdb);
  const rid=x.rid;let sent=false;const send=v=>{if(sent)return;sent=true;plAct({k:"wr",a:"ans",rid,v})};
  if(g.mine!=null){cdb.textContent="Ergebnis: "+D.f(g.mine);sent=true;return box}
  const cd=n=>{if(PM.wgr!==rid)return;if(n>0){cdb.textContent=String(n);wrRe(cdb,"hit");sfx("tick");setTimeout(()=>cd(n-1),900);return}
    S.innerHTML="";try{WRP[g.k](S,g,send,wrRng(g.s),info)}catch(e){send(0)}};
  wrAfter(V,()=>setTimeout(()=>cd(3),WRM()?0:1700));return box}
/* Spieler-Handy: oben die Kamera aufs Brett, darunter die Steuerung */
function plWR(b){const x=IBV&&IBV.wr;if(!x)return;const me=PRF()||{},V=wrView("p"),mine=x.players.find(p=>p.n===me.name)||{},end=x.ph==="end",rg=x.ph==="game"||x.ph==="grev";
  const ps=x.players.map(p=>Object.assign({},p,{cur:p.n===x.turn&&!end&&!rg})),turnPos=(ps.find(p=>p.cur)||{}).pos;
  V.me=mine.n;const cam=wrBoard(ps,end||rg?-1:turnPos,"p",x.ev);wrBanners(V,x);
  if(x.ph==="roll"&&x.myTurn&&PM.wrv!==x.rid){PM.wrv=x.rid;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
  if(!V.busy&&x.ev&&V.ev===x.ev.id&&x.dice&&x.dice.length&&V.dv!==x.dice.join(","))wrFace(V,x.dice);
  const c=h("div",{className:"panel wrphone",style:"margin-top:16px"});
  c.append(h("div",{className:"wrtop"},h("span",{className:"wrround",textContent:"Runde "+x.round}),h("span",{className:"wrmy",textContent:(mine.av||"")+" "+(mine.coins|0)+" 🪙 · Feld "+(mine.pos|0)})),
    h("h2",{className:x.myTurn&&x.ph==="roll"?"wrme":"",textContent:end?(x.end.win?"🏆 Du hast gewonnen!":"🏁 "+x.end.names.join(" & ")+" "+(x.end.names.length>1?"haben":"hat")+" gewonnen"):rg?"🎮 "+WR_GAMES[x.game.k].n:x.myTurn&&x.ph==="roll"?"🎲 Du bist dran!":"Am Zug: "+x.turn}),
    h("div",{className:"wrcamw"},cam,h("small",{className:"wrhint",textContent:"Tippen: Kamera ↔ ganzes Brett"})));
  if(end){c.append(h("div",{className:"wrend"+(x.end.win?" win":"")},h("span",{textContent:x.end.win?"🏆":mine.av||"🏁"}),h("b",{textContent:x.end.me&&x.end.me.info||""})));
    if(x.end.win&&PM.wrc!==x.rid){PM.wrc=x.rid;wrAfter(V,()=>{confetti(2500);sfx("fan")})}}
  if(!rg)c.append(h("div",{className:"wrdbox small"},V.dice));
  if(x.ph==="roll"&&x.myTurn){const coins=mine.coins|0,dis=PM.wrr===x.rid,roll=k=>{PM.wrr=x.rid;plAct({k:"wr",a:"roll",rid:x.rid,x:k});plDraw()};
    c.append(h("button",{className:"good wrroll"+(dis?"":" go"),textContent:dis?"…":"🎲 Würfeln",disabled:dis,onclick:()=>roll("")}),
      h("div",{className:"picks wrspecial"},h("button",{textContent:"🎲🎲 Doppelwürfel · "+WR_DD+" 🪙",disabled:dis||coins<WR_DD,onclick:()=>roll("dd")}),h("button",{textContent:"🍀 Glückswürfel 4–6 · "+WR_LK+" 🪙",disabled:dis||coins<WR_LK,onclick:()=>roll("lk")})))}
  if(x.ph==="wolf"&&x.wolf)c.append(h("p",{className:"wtxt",textContent:"🐺 Wen schickt der Wolf 3 Felder zurück?"}),h("div",{className:"picks"},...x.wolf.map(t=>h("button",{textContent:t.n+" (Feld "+(x.players[t.i]||{}).pos+")",disabled:PM.wrw===x.rid,onclick:()=>{PM.wrw=x.rid;plAct({k:"wr",a:"wolf",rid:x.rid,i:t.i});plDraw()}}))));
  if(x.ph==="game"&&x.game)c.append(wrGameUI(x,V),wrTime(PM.wrgu&&PM.wrgu[0]===x.rid?PM.wrgu[1]:(PM.wrgu=[x.rid,Date.now()+x.game.until*1000])[1],WR_GT));
  if(x.ph==="grev"&&x.game)c.append(wrGameRes(x.game));
  const m=x.mini;if(m){c.append(h("p",{className:"wtxt wrq",textContent:wrMiniText(m)}));
    if(x.ph==="mini"){const sent=m.mine!=null||PM.wra===x.rid,send=v=>{PM.wra=x.rid;plAct({k:"wr",a:"ans",rid:x.rid,v});plDraw()};
      if(PM.wrs!==x.rid){PM.wrs=x.rid;PM.wrU=Date.now()+m.until*1000}c.append(wrTime(PM.wrU));
      if(sent)c.append(h("p",{className:"wtxt wrsent",textContent:"✔ Antwort gesendet. Warte auf die anderen …"}));
      else if(m.f==="h")c.append(h("div",{className:"picks wrpick"},h("button",{className:"good",textContent:"⬆ Höher",onclick:()=>send("hi")}),h("button",{className:"danger",textContent:"⬇ Niedriger",onclick:()=>send("lo")})));
      else if(m.k==="mc")c.append(h("div",{className:"picks wrpick"},...m.opts.map((o,i)=>h("button",{textContent:String.fromCharCode(65+i)+") "+o,onclick:()=>send(i)}))));
      else{const inp=h("input",{className:"cname",maxLength:60,inputMode:m.k==="est"?"decimal":"text",placeholder:m.k==="est"?"Deine Schätzung (Zahl)":"Deine Antwort",value:PM.wrt&&PM.wrt[0]===x.rid?PM.wrt[1]:""});inp.setAttribute("aria-label","Antwort");inp.oninput=()=>{PM.wrt=[x.rid,inp.value]};
        c.append(inp,h("button",{className:"good",textContent:"Senden",onclick:()=>{if(inp.value.trim())send(m.k==="est"?inp.value.replace(",","."):inp.value)}}))}}
    if(x.ph==="judge")c.append(h("p",{className:"wtxt",textContent:"Der Spielleiter bewertet die Antworten …"}));
    if(x.ph==="rev"){const r=h("p",{className:"wtxt wrverd "+(x.mini.ok?"ok":"no"),textContent:(x.mini.ok?"✅ Richtig! Du ziehst vor und bekommst +"+WR_COIN+" 🪙.":"❌ Diesmal nicht.")+(m.right.length?"\nRichtig: "+m.right.join(", "):"")});
      if(PM.wrrv!==x.rid){PM.wrrv=x.rid;if(!x.mini.ok&&!WRM())r.classList.add("shake")}else r.style.animation="none";c.append(r)}}
  c.append(h("p",{className:"wtxt wrlog",textContent:(x.log||[]).join("\n")}));
  b.append(c,h("div",{className:"panel",style:"margin-top:16px"},wrRank(ps),wrLegend()))}
$("wrLobby").onclick=()=>admOpen(RS?RS.code:null);
$("wrMenu").onclick=()=>go("hub");
