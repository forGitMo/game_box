
const KEY="jeopardy-minecraft-v1";
const fl=v=>"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+v+'</svg>');
const FLAGS=[
 fl('5 3"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#d00"/><rect y="2" width="5" height="1" fill="#ffce00"/>'),
 fl('3 2"><rect width="1" height="2" fill="#0055a4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ef4135"/>'),
 fl('3 2"><rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r=".6" fill="#bc002d"/>'),
 fl('16 10"><rect width="16" height="10" fill="#006aa7"/><rect x="5" width="2" height="10" fill="#fecc00"/><rect y="4" width="16" height="2" fill="#fecc00"/>'),
 fl('3 2"><rect width="1" height="2" fill="#169b62"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ff883e"/>')];
const FQ="Zu welchem Land geh\u00f6rt diese Flagge?";
const DEF={rows:5,step:100,cats:[
 {n:"Geographie",q:[["Wie heißt die Hauptstadt von Spanien?","Madrid"],["Welcher Fluss ist der längste Europas?","Die Wolga"],["Welcher See ist der tiefste der Welt?","Der Baikalsee"],["Welche Stadt liegt auf zwei Kontinenten?","Istanbul"],["Welches Land hat wegen seiner Überseegebiete die meisten Zeitzonen?","Frankreich"]]},
 {n:"Wissenschaft",q:[["Wie lautet das chemische Symbol für Gold?","Au"],["Welcher Planet ist der größte im Sonnensystem?","Jupiter"],["Welches Gas macht den größten Teil der Erdatmosphäre aus?","Stickstoff"],["Wie viele Knochen hat ein erwachsener Mensch?","206"],["Welches Element hat die Ordnungszahl 26?","Eisen"]]},
 {n:"Minecraft",q:[["Welches Monster explodiert, wenn es dir zu nahe kommt?","Der Creeper"],["Welches Erz wird für die stärksten normalen Werkzeuge gebraucht?","Diamant"],["Wie heißt die Dimension mit Lava und Netherrack?","Der Nether"],["Wie heißt der Endboss des Spiels?","Der Enderdrache"],["Welche Zutat braucht man für einen Eisenspitzhacken-Stiel?","Stöcke"]]},
 {n:"Deutsche Memes",q:[["Welcher gutmütige Elefant ruft in jeder Folge sein bekanntes „Törööö“?","Benjamin Blümchen"],["Welche schlecht gelaunte KiKA-Figur ist ein beliebtes Internet-Meme?","Bernd das Brot"],["Welcher Trainer wetterte 1998 mit „Ich habe fertig“ gegen seine Spieler?","Giovanni Trapattoni"],["Welcher Satz von Angela Merkel über das Internet wurde 2013 zum Meme?","„Das Internet ist für uns alle Neuland“"],["Welcher spätere Kanzler rüttelte nachts am Zaun des Kanzleramts und rief „Ich will da rein!“?","Gerhard Schröder"]]},
 {n:"Allgemeinwissen",q:[["Wie viele Farben hat ein Regenbogen?","Sieben"],["Wie heißt die Hauptstadt der Schweiz?","Bern"],["Welches ist das schnellste Landtier?","Der Gepard"],["Wie viele Tasten hat ein klassisches Klavier?","88"],["Welches ist das kleinste Land der Welt?","Vatikanstadt"]]},
 {n:"Flaggen",q:[[FQ,"Deutschland",FLAGS[0]],[FQ,"Frankreich",FLAGS[1]],[FQ,"Japan",FLAGS[2]],[FQ,"Schweden",FLAGS[3]],[FQ+" (Tipp: nicht Italien)","Irland",FLAGS[4]]]},
 {n:"Sprachen",q:[["Welche Sprache wird hier gesprochen?","Spanisch","","tts:es-ES|Buenos días, ¿cómo estás?"],["Welche Sprache wird hier gesprochen?","Französisch","","tts:fr-FR|Bonjour, comment allez-vous aujourd'hui ?"],["Welche Sprache wird hier gesprochen?","Italienisch","","tts:it-IT|Buongiorno, come stai oggi?"],["Welche Sprache wird hier gesprochen?","Japanisch","","tts:ja-JP|おはようございます、お元気ですか？"],["Welche Sprache wird hier gesprochen?","Niederländisch","","tts:nl-NL|Goedemorgen, hoe gaat het met je?"]]}
]};
const $=id=>document.getElementById(id);
const h=(t,p={},...k)=>{const e=document.createElement(t);Object.assign(e,p);k.forEach(x=>e.append(x));return e};
const clone=o=>JSON.parse(JSON.stringify(o));
/* Eingabeprüfung: Steuer-, Null-Breiten- und Bidi-Zeichen entfernen, kürzen */
const clean=(s,max)=>typeof s!=="string"?"":s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,"").trim().slice(0,max).trim();
const LIMS={rows:10,cats:30,step:100000,txt:2000,cat:60,file:20*1048576,backup:300*1048576};
/* Fragenset aus fremder Quelle (Datei, Text) prüfen und bereinigen. Gibt null zurück, wenn unbrauchbar. */
function sanitizeSet(s){if(!s||typeof s!=="object"||!Array.isArray(s.cats)||!s.cats.length||s.cats.length>LIMS.cats)return null;
  const rows=Number(s.rows),step=Number(s.step);if(!Number.isInteger(rows)||rows<1||rows>LIMS.rows||!Number.isInteger(step)||step<1||step>LIMS.step)return null;
  const tx=v=>typeof v==="string"?v.slice(0,LIMS.txt):typeof v==="number"&&isFinite(v)?String(v):"";
  const ref=v=>/^idb:[\w-]{1,64}$/.test(v);
  const img=v=>typeof v==="string"&&ref(v)?v:typeof v==="string"&&/^data:image\/(png|jpeg|gif|webp|svg\+xml|avif|bmp)(;[\w.+-]+=[\w.+-]+)*;base64,[A-Za-z0-9+/=\s]+$/.test(v)?v:"";
  const aud=v=>typeof v!=="string"?"":ref(v)?v:/^data:audio\/[\w.+-]+(;[\w.+-]+=[\w.+-]+)*;base64,[A-Za-z0-9+/=\s]+$/.test(v)?v:/^tts:[A-Za-z-]{2,10}\|/.test(v)?v.slice(0,LIMS.txt):"";
  const typ=v=>typeof v!=="string"?"":v==="est"?v:v.startsWith("mc:")?v.slice(0,LIMS.txt):"";
  const cats=[];for(const c of s.cats){if(!c||typeof c!=="object"||typeof c.n!=="string"||!Array.isArray(c.q))return null;
    const q=[];for(const x of c.q.slice(0,LIMS.rows)){if(!Array.isArray(x))return null;q.push([tx(x[0]),tx(x[1]),img(x[2]),aud(x[3]),typ(x[4])])}
    cats.push({n:clean(c.n,LIMS.cat)||"Kategorie",q})}
  const t=Number(s.time),f=s.fin&&typeof s.fin==="object"?s.fin:{};
  return {rows,step,time:Number.isInteger(t)&&t>=5&&t<=600?t:30,cats,fin:{k:tx(f.k),q:tx(f.q),a:tx(f.a)}}}
function valid(s){return s&&s.rows>0&&s.step>0&&Array.isArray(s.cats)&&s.cats.length>0&&s.cats.every(c=>typeof c.n==="string"&&Array.isArray(c.q)&&c.q.every(x=>Array.isArray(x)))}
let sets,curName;
function load(){try{const s=JSON.parse(localStorage.getItem(KEY+"-sets"));if(s&&s.all&&valid(s.all[s.cur])){sets=s.all;curName=s.cur;return sets[curName]}}catch(e){}let old=null;try{old=JSON.parse(localStorage.getItem(KEY))}catch(e){}sets={"Beispiel":valid(old)?old:clone(DEF)};curName="Beispiel";return sets[curName]}
function save(){sets[curName]=cfg;try{localStorage.setItem(KEY+"-sets",JSON.stringify({cur:curName,all:sets}));Store.lsOk(true)}catch(e){Store.lsOk(false);toast("⚠ Speichern fehlgeschlagen – Speicher voll? Exportiere ein Backup (⚙ Einstellungen).")}}
function fix(){cfg.rows=Math.min(LIMS.rows,Math.max(1,Math.floor(cfg.rows)||5));cfg.time=cfg.time>0?cfg.time:30;cfg.fin=cfg.fin||{k:"",q:"",a:""};cfg.cats.forEach(c=>{for(let i=0;i<cfg.rows;i++){const x=c.q[i]||[];c.q[i]=[String(x[0]||""),String(x[1]||""),typeof x[2]==="string"?x[2]:"",typeof x[3]==="string"?x[3]:"",typeof x[4]==="string"?x[4]:""]}})}
let cfg=load(),used=new Set(),cur,active=0,tmr,mute=false,ac;
const SK=KEY+"-state";
function saveState(){try{localStorage.setItem(SK,JSON.stringify({set:curName,used:[...used],teams,active}))}catch(e){}}
function restore(){try{const s=JSON.parse(localStorage.getItem(SK));if(s&&s.set===curName&&Array.isArray(s.teams)&&s.teams.length){used=new Set(s.used);teams=s.teams;active=s.active||0;return true}}catch(e){}return false}
function newRound(){used=new Set();active=0;saveState()}
function sfx(t){if(mute)return;try{ac=ac||new AudioContext();const seq={click:[[440,.05]],ok:[[523,.1],[659,.1],[784,.15]],bad:[[196,.15],[147,.25]],dd:[[392,.1],[523,.1],[392,.1],[659,.2]],fan:[[392,.14],[392,.14],[392,.14],[523,.45],[659,.2],[784,.55]],tick:[[880,.04]],step:[[330,.025]],roll:[[200,.03],[260,.03],[220,.03],[300,.03],[240,.03],[340,.05]],warp:[[300,.05],[450,.05],[600,.05],[900,.1]],coin:[[988,.05],[1319,.1]],thud:[[130,.04],[90,.05]]}[t];let at=ac.currentTime;seq.forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.value=f;g.gain.value=.06;o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+d);at+=d})}catch(e){}}
let tl=0;
function startTimer(){stopTimer();const T=cfg.time,t0=Date.now(),b=$("bar").firstChild;$("bar").hidden=false;b.style.width="100%";tmr=setInterval(()=>{const l=T-(Date.now()-t0)/1000;b.style.width=Math.max(0,l/T*100)+"%";if(l<=5&&l>0){b.classList.add("pulse");const q=Math.ceil(l);if(q!==tl){tl=q;sfx("tick")}}if(l<=0){stopTimer();sfx("bad")}},100)}
function stopTimer(){clearInterval(tmr);const i=$("bar").firstChild;if(i&&i.classList)i.classList.remove("pulse")}
function ask(msg,o={}){return new Promise(res=>{const d=$("mdl"),i=$("mIn");let ok=false;$("mMsg").textContent=msg;i.hidden=!o.input;i.value=o.def!=null?o.def:"";$("mNo").hidden=!!o.alert;
  i.onkeydown=e=>{if(e.key==="Enter")$("mOk").click()};$("mOk").onclick=()=>{ok=true;d.close()};$("mNo").onclick=()=>d.close();
  d.onclose=()=>res(ok?(o.input?i.value:true):(o.input?null:false));d.showModal();if(o.input)i.focus()})}
let teams=[{name:"Team 1",score:0},{name:"Team 2",score:0}];

function view(v){$("game").hidden=v!=="game";$("editor").hidden=v!=="editor";$("toEdit").hidden=v==="editor";$("reset").hidden=$("undo").hidden=$("final").hidden=$("win").hidden=v==="editor";if(v==="editor")drawEditor();else drawBoard();window.scrollTo(0,0)}

function drawBoard(){
  fix();const b=$("board");b.innerHTML="";$("swipe").hidden=cfg.cats.length<4;
  b.style.gridTemplateColumns="repeat("+cfg.cats.length+",minmax(96px,1fr))";
  cfg.cats.forEach(c=>{const d=h("div",{className:"cat",textContent:c.n||"–"});d.setAttribute("role","columnheader");b.append(d)});
  for(let r=0;r<cfg.rows;r++)cfg.cats.forEach((c,ci)=>{
    const empty=!c.q[r][0].trim();
    const t=h("button",{className:"tile",textContent:cfg.step*(r+1),disabled:empty||used.has(ci+"-"+r)});
    t.setAttribute("aria-label",c.n+" für "+cfg.step*(r+1)+" Punkte");
    t.onclick=()=>openClue(ci,r);b.append(t);
  });
}
function drawTeams(){
  const t=$("teams");t.innerHTML="";if(active>=teams.length)active=0;
  teams.forEach(tm=>{
    const inp=h("input",{value:tm.name,maxLength:60});inp.setAttribute("aria-label","Teamname");
    inp.oninput=()=>{tm.name=inp.value;if(!$("award").hidden)drawAward()};
    const del=h("button",{className:"danger",textContent:"X",disabled:teams.length<=1,hidden:!!JL});del.setAttribute("aria-label",(tm.name||"Team")+" entfernen");
    del.onclick=async()=>{if(teams.length>1&&await ask("Team „"+(tm.name||"Team")+"“ entfernen?")){teams.splice(teams.indexOf(tm),1);drawTeams()}};
    const on=h("button",{textContent:"▶",className:"onb"});on.setAttribute("aria-label",(tm.name||"Team")+" ist dran");on.onclick=()=>{active=teams.indexOf(tm);drawTeams()};
    const ch=tm.shown!==undefined&&tm.shown!==tm.score;tm.shown=tm.score;const sc=h("div",{className:"score"+(tm.score<0?" neg":"")+(ch?" pop":""),textContent:tm.score,title:"Klicken zum Ändern"});
    sc.onclick=async()=>{const v=await ask("Neuer Punktestand für "+(tm.name||"Team")+":",{input:1,def:tm.score});if(v!==null&&!isNaN(parseInt(v,10))){tm.score=parseInt(v,10);drawTeams()}};
    t.append(h("div",{className:"team panel"+(teams.indexOf(tm)===active?" on":"")},h("div",{className:"thead"},on,inp,del),sc));saveState();jSync();
  });
}
function drawAward(){
  const a=$("award");a.innerHTML="";const v=cfg.step*(cur.r+1),rls=[];
  teams.forEach(tm=>{
    const w=cur.fin?h("input",{type:"number",min:0,value:0}):null,half=Math.round(v/2),steal=()=>!w&&cur.wrong&&[...cur.wrong].some(t=>t!==tm),V=()=>w?Math.max(0,parseInt(w.value,10)||0):(steal()?half:v),Vm=()=>w?V():half;
    if(w)w.setAttribute("aria-label","Einsatz "+tm.name);
    const p=h("button",{className:"plus",textContent:w?"✓":"+"+V()});rls.push(()=>{if(!w){p.textContent="+"+V();p.title=steal()?"Klauen: halbe Punkte":""}});p.setAttribute("aria-label",tm.name+" richtig");
    const m=h("button",{className:"minus",textContent:w?"✗":"−"+half});m.title=w?"":"Falsche Antwort: halbe Punkte Abzug";m.setAttribute("aria-label",tm.name+" falsch");
    p.onclick=()=>{tm.score+=V();sfx("ok");active=teams.indexOf(tm);jScored(tm,cur.fin);if(cur.fin)confetti(1800);drawTeams();$("dlg").close()};
    m.onclick=()=>{tm.score-=Vm();if(!w){cur.wrong.add(tm);rls.forEach(f=>f())}sfx("bad");const dp=$("dlg").firstElementChild;dp.classList.remove("shake");void dp.offsetWidth;dp.classList.add("shake");drawTeams();m.disabled=true};
    a.append(h("div",{},h("span",{textContent:tm.name||"Team"}),...(w?[w]:[]),p,m));
  });
  const rs=!cur.fin&&JL&&JL.cur&&JL.cur.T&&JL.cur.T.k?jRes():null;if(rs&&rs.win.size){const win=[...rs.win];a.append(h("button",{className:"good",textContent:"🤖 Auto-Wertung: "+win.map(i=>teams[i].name).join(", ")+" (+"+v+")",onclick:()=>{win.forEach(i=>{teams[i].score+=v;jScored(teams[i],false)});sfx("ok");drawTeams();$("dlg").close()}}))}
}
async function openClue(c,r){
  cur={c,r,wrong:new Set()};
  const [q,a,img0,au]=cfg.cats[c].q[r];const img=await imgRef(img0),T=qtype(cfg.cats[c].q[r]);curT=T;
  $("dlgMeta").textContent=cfg.cats[c].n;$("dlgVal").textContent=cfg.step*(r+1)+" Punkte";
  $("dlgQ").textContent=q;showOpts(T,false);const im=$("dlgImg");im.hidden=!img;if(img)im.src=img;curAud=au||"";$("audRow").hidden=!curAud;$("aMsg").textContent="";if(curAud)playAudio(curAud);jOpen(cfg.cats[c].n,cfg.step*(r+1),q,a,img,au,false,T);$("dlgA").textContent=a||"(keine Antwort eingetragen)";
  $("dlgA").hidden=$("award").hidden=true;$("show").hidden=false;$("close").textContent="Zurück (Feld bleibt)";startTimer();sfx("click");$("dlg").showModal();
}
$("show").onclick=()=>{jRev();showOpts(curT,true);stopTimer();if(!cur.fin){used.add(cur.c+"-"+cur.r);drawBoard();saveState()}$("close").textContent="Zurück zum Brett";$("dlgA").hidden=false;$("show").hidden=true;drawAward();$("award").hidden=false};
$("close").onclick=()=>$("dlg").close();
$("undo").onclick=()=>{const l=[...used].pop();if(l){used.delete(l);drawBoard();saveState()}};
let curAud="",curA=null;
const aPut=(id,b)=>Store.mediaPut(id,b),aGet=id=>Store.mediaGet(id);
const blobData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
async function imgRef(ref){if(!ref||!ref.startsWith("idb:"))return ref||"";try{const b=await aGet(ref.slice(4));return b?await blobData(b):""}catch(e){return ""}}
function stopAudio(){try{speechSynthesis.cancel()}catch(e){}if(curA){curA.pause();curA=null}}
async function playAudio(ref){stopAudio();const m=$("aMsg");m.textContent="";
  try{if(ref.startsWith("tts:")){const i=ref.indexOf("|"),lang=ref.slice(4,i),u=new SpeechSynthesisUtterance(ref.slice(i+1));u.lang=lang;
      const v=speechSynthesis.getVoices().find(x=>x.lang.replace("_","-").toLowerCase().startsWith(lang.slice(0,2).toLowerCase()));if(v)u.voice=v;else m.textContent="Auf diesem Ger\u00e4t gibt es evtl. keine passende Stimme.";speechSynthesis.speak(u)}
    else if(ref.startsWith("idb:")){const b=await aGet(ref.slice(4));if(!b)throw 0;curA=new Audio(URL.createObjectURL(b));await curA.play()}}
  catch(e){m.textContent="Der Ton konnte nicht abgespielt werden (Datei fehlt oder wurde nicht gespeichert). Tippe auf Abspielen."}}
$("aPlay").onclick=()=>playAudio(curAud);$("aStop").onclick=stopAudio;
$("dlg").onclose=()=>{stopTimer();stopAudio();jIdle()};
$("fs").onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}};
function shrink(file,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=im.width*k;cv.height=im.height*k;cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL("image/jpeg",.7))};im.src=r.result};r.readAsDataURL(file)}
function openFinal(){const f=cfg.fin;if(!f.q.trim()){ask("Im Editor ist noch keine Finalfrage eingetragen.",{alert:1});return}
  cur={fin:true,r:0};stopTimer();$("bar").hidden=true;$("dlgImg").hidden=true;$("audRow").hidden=true;$("dlgMeta").textContent="FINALE: "+(f.k||"");$("dlgVal").textContent="Erst Einsätze eintragen";$("dlgQ").textContent=f.q;curT=null;$("dlgOpts").hidden=true;jOpen("FINALE","Finale",f.q,f.a,"","",true);$("dlgA").textContent=f.a||"(keine Antwort eingetragen)";$("dlgA").hidden=true;$("show").hidden=false;$("close").textContent="Zurück zum Brett";drawAward();$("award").hidden=false;sfx("fan");$("dlg").showModal()}
$("final").onclick=openFinal;
$("time").onchange=()=>{const v=parseInt($("time").value,10);if(v>0){cfg.time=v;save()}};
[["fk","k"],["fq","q"],["fa","a"]].forEach(([id,k])=>$(id).oninput=()=>{cfg.fin[k]=$(id).value;save()});
function useSet(n){curName=n;cfg=sets[n];fix();save();newRound();drawEditor()}
$("setSel").onchange=()=>useSet($("setSel").value);
$("setNew").onclick=async()=>{const n=((await ask("Name des neuen Sets:",{input:1}))||"").trim();if(!n||sets[n])return;sets[n]={rows:5,step:100,cats:[{n:"Kategorie 1",q:[]}]};useSet(n)};
$("setDel").onclick=async()=>{const k=Object.keys(sets);if(k.length>1&&await ask("Set „"+curName+"“ löschen?")){delete sets[curName];useSet(Object.keys(sets)[0])}};
$("imp").onclick=()=>{const rows=$("paste").value.split("\n").map(l=>l.split(/\t|;/)).filter(x=>x.length>=3&&x[0].trim());if(!rows.length){ask("Keine gültigen Zeilen gefunden (Kategorie, Frage, Antwort).",{alert:1});return}const m=new Map();rows.forEach(([c,q,a])=>{c=c.trim();if(!m.has(c))m.set(c,[]);m.get(c).push([q.trim(),a.trim(),""])});cfg.cats=[...m].map(([n,q])=>({n,q}));cfg.rows=Math.min(10,Math.max(...[...m.values()].map(q=>q.length)));fix();save();$("paste").value="";drawEditor()};
$("moreB").onclick=()=>{const m=$("moreM"),o=m.hidden;m.hidden=!o;$("moreB").setAttribute("aria-expanded",o)};
document.querySelectorAll("[data-proxy]").forEach(b=>b.onclick=()=>{$("moreM").hidden=true;$("moreB").setAttribute("aria-expanded",false);$(b.dataset.proxy).click()});
document.addEventListener("keydown",e=>{
  if($("dlg").open){if(e.code==="Space"&&!$("show").hidden){e.preventDefault();$("show").click()}return}
  const t=[...document.querySelectorAll(".tile")],i=t.indexOf(document.activeElement);if(i<0)return;
  const n=cfg.cats.length,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:n,ArrowUp:-n}[e.key];if(!d)return;
  e.preventDefault();let j=i+d;while(j>=0&&j<t.length&&t[j].disabled)j+=d;if(j>=0&&j<t.length)t[j].focus()});
$("reset").onclick=async()=>{if(await ask("Neues Spiel starten? Alle Punkte werden zurückgesetzt und alle Felder wieder freigegeben.")){newRound();SOLO={hit:false,fin:false};teams=teams.map((t,i)=>({name:t.name,score:0,uids:t.uids}));drawBoard();drawTeams()}};

/* Fragetypen & Pakete */
const QP=(n,l)=>({n,q:l.map(x=>[x[0],x[1],"","",x[2]||""])});
const PACKS={
 "Filme & Serien":QP("Filme & Serien",[["Welcher Zauberlehrling besucht die Schule Hogwarts?","Harry Potter"],["Wie heißt der Fisch in „Findet Nemo“, der ständig alles vergisst?","Dorie"],["Welcher Regisseur drehte „Jurassic Park“ (1993)?","Steven Spielberg"],["In welchem Film fällt der Satz „Ich bin dein Vater“?","Star Wars – Das Imperium schlägt zurück"],["Welcher Film von 1997 handelt vom Untergang eines Luxusschiffs und gewann elf Oscars?","Titanic"]]),
 "Musik":QP("Musik",[["Wie viele Saiten hat eine normale Gitarre?","Sechs"],["Welche Band sang „Bohemian Rhapsody“?","Queen"],["Wie lautet der Nachname des „King of Pop“?","Jackson (Michael Jackson)"],["Welcher Komponist schrieb trotz Taubheit die 9. Sinfonie?","Ludwig van Beethoven"],["Aus welcher Stadt kamen die Beatles?","Liverpool"]]),
 "Tiere":QP("Tiere",[["Welches Tier ist das größte Säugetier der Welt?","Der Blauwal"],["Wie viele Beine hat eine Spinne?","Acht"],["Welcher Vogel kann nicht fliegen und lebt in der Antarktis?","Der Pinguin"],["Wie nennt man ein junges Känguru?","Joey"],["Welches Landtier trägt seine Jungen am längsten aus (etwa 22 Monate)?","Der Elefant"]]),
 "Sport":QP("Sport",[["Wie viele Spieler eines Teams stehen beim Fußball auf dem Feld?","Elf"],["In welcher Stadt fanden die Olympischen Sommerspiele 2024 statt?","Paris"],["Wie viele Punkte bringt ein Touchdown im American Football (ohne Zusatzpunkt)?","Sechs"],["Wie heißt das berühmte Tennisturnier mit Rasenplätzen in England?","Wimbledon"],["Welches Land gewann die Fußball-WM 2014 in Brasilien?","Deutschland"]]),
 "Essen & Trinken":QP("Essen & Trinken",[["Aus welchem Land stammt die Pizza?","Italien"],["Was ist die Hauptzutat von Guacamole?","Avocado"],["Wie heißt das japanische Gericht aus Reis und rohem Fisch?","Sushi"],["Welches Gewürz gilt als das teuerste der Welt?","Safran"],["Aus den Samen welcher Pflanze wird Schokolade gemacht?","Kakaobaum"]]),
 "Technik":QP("Technik",[["Wofür steht die Abkürzung WLAN?","Wireless Local Area Network"],["Wie heißt die bekannteste Suchmaschine mit den bunten Buchstaben?","Google"],["Wie nennt man ein Programm zum Anzeigen von Webseiten?","Browser"],["Welche Firma stellt das iPhone her?","Apple"],["Wie viele Bits hat ein Byte?","Acht"]]),
 "Multiple Choice":QP("Multiple Choice",[["Welcher Planet ist der Sonne am nächsten?","Merkur","mc:0|Merkur|Venus|Mars|Erde"],["Wie viele Kontinente gibt es?","Sieben","mc:2|Fünf|Sechs|Sieben|Acht"],["Wer malte die Mona Lisa?","Leonardo da Vinci","mc:1|Michelangelo|Leonardo da Vinci|Raffael|Picasso"],["Welche Farbe entsteht aus Blau und Gelb?","Grün","mc:0|Grün|Orange|Lila|Braun"],["Welcher dieser Flüsse fließt durch Berlin?","Spree","mc:3|Rhein|Elbe|Donau|Spree"]]),
 "Schätzen":QP("Schätzen",[["Wie hoch ist die Zugspitze in Metern?","2962","est"],["Wie viele Knochen hat ein erwachsener Mensch?","206","est"],["In welchem Jahr fiel die Berliner Mauer?","1989","est"],["Wie viele Einwohner hat Deutschland ungefähr (in Millionen)?","84","est"],["Wie lang ist der Äquator ungefähr (in Kilometern)?","40075","est"]])
};
const qtype=x=>{const t=(x&&x[4])||"";if(t.startsWith("mc:")){const p=t.slice(3).split("|"),o=p.slice(1).filter(s=>s!=="");return o.length>=2?{k:"mc",ok:Math.min(o.length-1,Math.max(0,+p[0]||0)),opts:o}:{k:""}}return t==="est"?{k:"est"}:{k:""}};
let curT=null;
function jRes(){const T=JL&&JL.cur&&JL.cur.T;if(!T||!T.k)return null;const L=LOBS[JL.code]||{members:{}},nm=u=>(L.members[u]||{}).n||"?",win=new Set();
  if(T.k==="mc"){const by=T.opts.map(()=>[]);Object.entries(JL.picks).forEach(([u,i])=>{by[i].push(nm(u));if(i===T.ok&&JL.teamOf[u]!=null)win.add(JL.teamOf[u])});
    return{lines:T.opts.map((o,i)=>(i===T.ok?"✔ ":"   ")+String.fromCharCode(65+i)+") "+o+" – "+(by[i].join(", ")||"niemand")),win}}
  const ans=parseFloat(String(JL.cur.a).replace(",","."));const en=Object.entries(JL.est).map(([u,v])=>({u,v,d:Math.abs(v-ans)})).sort((x,y)=>x.d-y.d);
  if(en.length&&isFinite(en[0].d))en.filter(e=>e.d===en[0].d).forEach(e=>{if(JL.teamOf[e.u]!=null)win.add(JL.teamOf[e.u])});
  return{lines:["Antwort: "+JL.cur.a,...en.map((e,i)=>(i===0?"🥇 ":"   ")+nm(e.u)+": "+e.v+" (Abstand "+(isFinite(e.d)?e.d:"?")+")")].concat(en.length?[]:["Noch keine Tipps."]),win}}
function showOpts(T,rev){const e=$("dlgOpts");if(!T||!T.k){e.hidden=true;return}e.hidden=false;if(rev&&JL){const rs=jRes();if(rs){e.textContent=rs.lines.join("\n");return}}
  e.textContent=T.k==="mc"?T.opts.map((o,i)=>(rev&&i===T.ok?"✔ ":"")+String.fromCharCode(65+i)+") "+o).join("\n"):"🎯 Schätzfrage: Wer am nächsten an der Zahl liegt, gewinnt."}
/* Editor */
function drawEditor(){
  fix();const g=$("cards");g.innerHTML="";$("rowN").textContent=cfg.rows;$("step").value=cfg.step;$("time").value=cfg.time;$("fk").value=cfg.fin.k;$("fq").value=cfg.fin.q;$("fa").value=cfg.fin.a;const ss=$("setSel");ss.innerHTML="";Object.keys(sets).forEach(n=>ss.append(h("option",{textContent:n,value:n,selected:n===curName})));
  cfg.cats.forEach((c,ci)=>{
    const card=h("div",{className:"panel"});
    const name=h("input",{className:"cname",value:c.n,placeholder:"Kategorie",maxLength:30});name.setAttribute("aria-label","Kategoriename");
    name.oninput=()=>{c.n=name.value;save()};
    const del=h("button",{className:"danger",textContent:"X"});del.setAttribute("aria-label","Kategorie löschen");
    del.onclick=async()=>{if(cfg.cats.length>1&&await ask("Kategorie „"+c.n+"“ löschen?")){cfg.cats.splice(ci,1);save();drawEditor()}};
    const lf=h("button",{textContent:"◀",disabled:ci===0,onclick:()=>{[cfg.cats[ci-1],cfg.cats[ci]]=[cfg.cats[ci],cfg.cats[ci-1]];save();drawEditor()}}),rg=h("button",{textContent:"▶",disabled:ci===cfg.cats.length-1,onclick:()=>{[cfg.cats[ci+1],cfg.cats[ci]]=[cfg.cats[ci],cfg.cats[ci+1]];save();drawEditor()}}),dp=h("button",{textContent:"⧉",onclick:()=>{const k=clone(c);k.n=(k.n||"Kategorie")+" (Kopie)";cfg.cats.splice(ci+1,0,k);save();drawEditor()}});lf.setAttribute("aria-label","Kategorie nach links");rg.setAttribute("aria-label","Kategorie nach rechts");dp.setAttribute("aria-label","Kategorie kopieren");
    card.append(h("div",{className:"chead"},name,lf,rg,dp,del));
    for(let r=0;r<cfg.rows;r++){
      const q=h("textarea",{value:c.q[r][0],placeholder:"Frage",rows:2});q.setAttribute("aria-label","Frage");
      const a=h("input",{value:c.q[r][1],placeholder:"Antwort"});a.setAttribute("aria-label","Antwort");
      q.oninput=()=>{c.q[r][0]=q.value;save()};a.oninput=()=>{c.q[r][1]=a.value;save()};
      const f=h("input",{type:"file",accept:"image/*"});f.setAttribute("aria-label","Bild zur Frage");
      const rm=h("button",{textContent:"Bild entfernen",hidden:!c.q[r][2]});
      f.onchange=()=>{if(f.files[0])shrink(f.files[0],async d=>{try{const id="i"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),bl=await (await fetch(d)).blob();await aPut(id,bl);c.q[r][2]="idb:"+id;save();drawEditor()}catch(e){ask("Das Bild konnte nicht gespeichert werden.",{alert:1})}})};
      rm.onclick=()=>{c.q[r][2]="";save();drawEditor()};
      const af=h("input",{type:"file",accept:"audio/*"});af.setAttribute("aria-label","Audio zur Frage");
      const tt=h("input",{placeholder:"Oder Sprachausgabe, z. B. fr-FR: Bonjour",value:/^tts:/.test(c.q[r][3])?c.q[r][3].slice(4).replace("|",": "):""});tt.setAttribute("aria-label","Sprachausgabe");
      const ar=h("button",{textContent:"Audio entfernen",hidden:!c.q[r][3]});
      af.onchange=async()=>{const fl=af.files[0];if(!fl)return;if(fl.size>8e6){ask("Die Datei ist zu gro\u00df (maximal 8 MB).",{alert:1});return}
        const id="a"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);try{await aPut(id,fl);c.q[r][3]="idb:"+id;save();drawEditor()}catch(e){ask("Das Audio konnte nicht gespeichert werden.",{alert:1})}};
      tt.onchange=()=>{const v=tt.value,m=v.match(/^\s*([a-z]{2,3}(?:-[A-Za-z]{2,4})?)\s*:\s*(.+)$/);c.q[r][3]=m?"tts:"+m[1]+"|"+m[2].trim():"";save();drawEditor();if(v.trim()&&!m)ask("Format: Sprachcode, Doppelpunkt, Text \u2013 zum Beispiel fr-FR: Bonjour",{alert:1})};
      ar.onclick=()=>{c.q[r][3]="";save();drawEditor()};
      const up=h("button",{textContent:"▲",disabled:r===0,onclick:()=>{[c.q[r-1],c.q[r]]=[c.q[r],c.q[r-1]];save();drawEditor()}}),dn=h("button",{textContent:"▼",disabled:r===cfg.rows-1,onclick:()=>{[c.q[r+1],c.q[r]]=[c.q[r],c.q[r+1]];save();drawEditor()}});up.setAttribute("aria-label","Frage nach oben");dn.setAttribute("aria-label","Frage nach unten");
      card.append(h("div",{className:"qrow"},h("b",{textContent:cfg.step*(r+1)}),q,a,h("div",{},f,rm),h("div",{},af,tt,ar)),h("div",{className:"tbox"},up,dn,typeBox(c,r)));
    }
    g.append(card);
  });
}
function typeBox(c,r){const T=qtype(c.q[r]),w=h("span",{}),sel=h("select",{});sel.setAttribute("aria-label","Fragetyp");
  [["","Standardfrage"],["mc","Multiple Choice"],["est","Schätzfrage (Zahl)"]].forEach(([v,t])=>sel.append(h("option",{value:v,textContent:t,selected:v===T.k})));
  sel.onchange=()=>{const v=sel.value;c.q[r][4]=v==="mc"?"mc:0|"+(c.q[r][1]||"Richtig")+"|Falsch 1|Falsch 2|Falsch 3":v==="est"?"est":"";save();drawEditor()};w.append(sel);
  if(T.k==="mc"){const ins=[],rds=[];for(let i=0;i<4;i++){const rd=h("input",{type:"radio",name:"ok"+c.n+r,checked:i===T.ok}),tx=h("input",{value:T.opts[i]||"",placeholder:"Option "+String.fromCharCode(65+i),maxLength:60});rd.setAttribute("aria-label","Option "+(i+1)+" ist richtig");tx.setAttribute("aria-label","Option "+(i+1));ins.push(tx);rds.push(rd);w.append(rd,tx)}
    const upd=()=>{const v=ins.map(x=>x.value.replace(/\|/g,"/").trim()),idx=[];v.forEach((s,i)=>{if(s)idx.push(i)});const okI=rds.findIndex(x=>x.checked),ok=Math.max(0,idx.indexOf(okI));c.q[r][4]=idx.length>=2?"mc:"+ok+"|"+idx.map(i=>v[i]).join("|"):"mc:0|"+v.join("|");if(idx.length)c.q[r][1]=v[idx[ok]];save()};
    ins.forEach(x=>x.oninput=upd);rds.forEach(x=>x.onchange=upd)}
  else if(T.k==="est")w.append(h("small",{textContent:" Antwort-Feld = Zahl (z. B. 1989)"}));return w}
$("packAdd").onclick=()=>{const p=PACKS[$("packSel").value];if(!p)return;cfg.cats.push(clone(p));if(cfg.rows<5)cfg.rows=5;fix();save();drawEditor();window.scrollTo(0,document.body.scrollHeight);toast("Paket hinzugefügt: "+p.n)};
Object.keys(PACKS).forEach(n=>$("packSel").append(h("option",{value:n,textContent:n})));
const refData=async r=>{if(!r||!r.startsWith("idb:"))return r;try{const b=await aGet(r.slice(4));return b?await blobData(b):""}catch(e){return ""}};
$("outF").onclick=async()=>{const k=clone(cfg);for(const c of k.cats)for(const q of c.q){q[2]=await refData(q[2]);q[3]=await refData(q[3])}dl("fragenset-"+curName.replace(/[^\w-]+/g,"_")+".json",JSON.stringify({app:"spielebox-set",name:curName,set:k}))};
$("inF").onclick=()=>$("inFile").click();
$("inFile").onchange=async()=>{const f=$("inFile").files[0];$("inFile").value="";if(!f)return;if(f.size>LIMS.file)return ask("Die Datei ist zu groß (höchstens 20 MB).",{alert:1});try{const o=JSON.parse(await f.text()),s=sanitizeSet(o&&o.app==="spielebox-set"?o.set:o);if(!s)throw 0;
  for(const c of s.cats)for(const q of c.q){for(const i of [2,3]){if(typeof q[i]==="string"&&q[i].startsWith("data:")&&(i===3||q[i].startsWith("data:audio"))){const id=(i===3?"a":"i")+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await aPut(id,await(await fetch(q[i])).blob());q[i]="idb:"+id}else if(i===2&&q[i].startsWith("data:image/jpeg")){const id="i"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await aPut(id,await(await fetch(q[i])).blob());q[i]="idb:"+id}}}
  let n=clean(o&&o.name,40)||clean(f.name.replace(/\.json$/,""),40)||"Import";while(sets[n])n+=" (neu)";sets[n]=s;useSet(n);toast("Set geladen: "+n)}catch(e){ask("Die Datei ist kein gültiges Fragenset.",{alert:1})}};
$("toEdit").onclick=()=>view("editor");
$("startGame").onclick=()=>{newRound();view("game")};
$("addCat").onclick=()=>{cfg.cats.push({n:"Neue Kategorie",q:[]});fix();save();drawEditor();window.scrollTo(0,document.body.scrollHeight)};
$("rowPlus").onclick=()=>{if(cfg.rows<10){cfg.rows++;save();drawEditor()}};
$("rowMinus").onclick=()=>{if(cfg.rows>1){cfg.rows--;save();drawEditor()}};
$("step").onchange=()=>{const v=parseInt($("step").value,10);if(v>0){cfg.step=v;save()}drawEditor()};
$("out").onclick=()=>{$("io").value=JSON.stringify(cfg,null,1)};
$("in").onclick=()=>{try{if($("io").value.length>LIMS.file)throw 0;const s=sanitizeSet(JSON.parse($("io").value));if(!s)throw 0;cfg=s;fix();save();drawEditor();ask("Fragenset geladen.",{alert:1})}catch(e){ask("Der Text ist kein gültiges Fragenset.",{alert:1})}};
$("def").onclick=async()=>{if(await ask("Deine Fragen durch die Beispielfragen ersetzen?")){cfg=clone(DEF);save();drawEditor()}};

const WR={Werwolf:"Wacht nachts auf und frisst ein Opfer. Ziel: alle Dorfbewohner besiegen.",Dorfbewohner:"Hat keine Sonderfähigkeit. Ziel: alle Werwölfe finden.",Seherin:"Erfährt jede Nacht die Rolle einer Person.",Hexe:"Hat einen Heil- und einen Gifttrank, je einmal im Spiel.",Jäger:"Nimmt beim Tod eine Person mit in den Tod.",Amor:"Verbindet in der ersten Nacht zwei Liebende. Stirbt eine, stirbt auch die andere.",Urwolf:"Gehört zu den Werwölfen. Einmal im Spiel darf er das Opfer infizieren: Es stirbt nicht, sondern wird selbst zum Werwolf.",Beschützer:"Schützt jede Nacht eine Person vor den Werwölfen, nie zweimal dieselbe hintereinander.",Mädchen:"Spähst nachts durch einen Spalt und bekommst manchmal einen unsicheren Hinweis auf einen Werwolf.",Bürgermeister:"Ist öffentlich bekannt. Seine Stimme zählt bei Abstimmungen doppelt.",Dieb:"Darf in der ersten Nacht eine von zwei übrigen Karten nehmen und tauscht seine Rolle."};
const RI={Werwolf:["🐺","#a33"],Urwolf:["🐺","#6b0f1a"],Dorfbewohner:["🧑‍🌾","#4a7c2f"],Seherin:["🔮","#6a3fb5"],Hexe:["🧪","#2a7f62"],Jäger:["🏹","#8a5a1f"],Amor:["💘","#d6336c"],Beschützer:["🛡️","#2c6fb7"],Mädchen:["👧","#c27c0e"],Bürgermeister:["🎖️","#9c7a00"],Dieb:["🦝","#555"]};
const rIco=r=>(RI[r]||["❔"])[0],isWolf=p=>!!p&&(p.r==="Werwolf"||p.r==="Urwolf"||!!p.inf),vw=k=>{const p=W.p.find(p=>W.dev[p.n]===k);return p&&p.r==="Bürgermeister"?2:1},mayorName=()=>{const m=W.p.find(p=>p.r==="Bürgermeister");return m&&m.alive?m.n:""};
let W=null,wc={names:"",cnt:{Werwolf:2,Urwolf:0,Seherin:1,Hexe:1,Jäger:0,Amor:0,Beschützer:0,Mädchen:0,Bürgermeister:0,Dieb:0}};
const wwClear=()=>{const b=$("wwBody");b.innerHTML="";return b},wAlive=()=>W.p.filter(x=>x.alive),wHas=r=>W.p.some(x=>x.r===r&&x.alive);
function paint(v){const b=wwClear();W.last=v;$("wwNew").hidden=!!W.loc;
  if(!W.log)W.log=[];const le=v.title+": "+(v.text||"");if(W.log[0]!==le)W.log.unshift(le);W.log.length=Math.min(W.log.length,100);
  const nt=/^Nacht/.test(v.title||"");document.body.classList.toggle("wnight",nt);document.body.classList.toggle("wday",!nt);
  if(W.room&&!v.nr&&W.started)hE({t:"stat",alive:wAlive().map(x=>x.n),dead:W.p.filter(x=>!x.alive).map(x=>x.n),ph:nt?"Nacht":"Tag",mayor:mayorName(),paused:!!W.paused,until:W.until?Math.max(1,Math.round((W.until-Date.now())/1000)):0});
  if(!v.nr){b.append(h("p",{className:"hint",textContent:"Lebend ("+wAlive().length+"): "+wAlive().map(x=>(W.show?rIco(x.r)+" ":"")+x.n+(W.show?" ("+x.r+(x.inf?", infiziert":"")+")":"")+(W.room&&W.dev[x.n]&&OFF.has(W.dev[x.n])?" 📴":"")).join(", ")}));
    const aw=W.aw;if(aw&&aw.devs.length){const w=W.p.filter(p=>aw.devs.includes(W.dev[p.n])&&!(W.dev[p.n] in aw.got)).map(p=>p.n);if(w.length)b.append(h("p",{className:"hint",textContent:"⏳ Wartet auf: "+w.join(", ")}))}
    if(W.paused)b.append(h("p",{className:"timer",textContent:"⏸ PAUSE"}));
    if(W.until&&W.until>Date.now()-60000)b.append(h("div",{className:"timer",id:"wTimer"}))}
  const c=h("div",{className:"panel"},h("h2",{textContent:v.title}),h("p",{className:"wtxt",textContent:v.text||""}));
  [v.picks,v.btns].forEach(l=>{if(l)c.append(h("div",{className:"picks"},...l.map(p=>h("button",{textContent:p.label,onclick:p.cb}))))});
  b.append(c);if(!v.nr&&W.loc)wlTools(b,v);else if(!v.nr){b.append(h("button",{textContent:W.show?"Rollen verbergen":"Rollen zeigen (Spielleiter)",onclick:()=>{W.show=!W.show;paint(v)}}));wTools(b)}}
function wTools(b){const d=h("details",{className:"panel",style:"margin-top:14px"},h("summary",{textContent:"🛠 Spielleiter-Werkzeuge"}));d.open=!!W.toolsOpen;d.ontoggle=()=>{W.toolsOpen=d.open};
  const sp=h("select",{});sp.setAttribute("aria-label","Spieler");W.p.forEach((p,i)=>sp.append(h("option",{value:i,textContent:p.n+(p.alive?"":" †")+" ("+p.r+")",selected:i===(W.selP|0)})));sp.onchange=()=>{W.selP=+sp.value};
  const sr=h("select",{});sr.setAttribute("aria-label","Rolle");Object.keys(RI).forEach(r=>sr.append(h("option",{value:r,textContent:rIco(r)+" "+r,selected:r===(W.selR||"Dorfbewohner")})));sr.onchange=()=>{W.selR=sr.value};
  const P=()=>W.p[+sp.value|0];
  d.append(h("div",{className:"picks"},h("button",{textContent:W.paused?"▶ Fortsetzen":"⏸ Pause",onclick:()=>{W.paused=!W.paused;wSave();paint(W.last)}})),
    sp,sr,h("div",{className:"picks"},
      h("button",{textContent:"Rolle ändern",onclick:()=>{wsRole(P(),sr.value)}}),
      h("button",{className:"danger",textContent:"Töten",onclick:()=>wsKill(P())}),
      h("button",{textContent:"Wiederbeleben",onclick:()=>wsRevive(P())}),
      h("button",{className:"danger",textContent:"Aus Lobby entfernen",onclick:async()=>{const p=P();if(p&&p.uid&&await ask("„"+p.n+"“ entfernen (kann nicht neu beitreten)?"))removeMember(W.code,p.uid,"kick")}})));
  if((W.chat||[]).length)d.append(h("h2",{textContent:"Totenchat"}),h("div",{className:"chat",textContent:W.chat.map(m=>m.n+": "+m.t).join("\n"),style:"white-space:pre-line"}));
  d.append(h("h2",{textContent:"Protokoll"}),h("div",{className:"chat",textContent:(W.log||[]).join("\n"),style:"white-space:pre-line"}));b.append(d)}
function wsAfter(){const w=wWin();W.h=[];if(w)return wEnd(w);wSave();paint(W.last)}
function wsKill(p){if(!p||!p.alive)return;wDie([p]);W.log.unshift("Spielleiter tötet "+p.n);wsAfter()}
function wsRevive(p){if(!p||p.alive)return;p.alive=true;hInfo(p,"Der Spielleiter hat dich wiederbelebt.");W.log.unshift("Spielleiter belebt "+p.n+" wieder");wSave();paint(W.last)}
function wsRole(p,r){if(!p||!RI[r])return;p.r=r;if(r!=="Werwolf")p.inf=false;hRole(p);W.p.filter(isWolf).forEach(hRole);W.log.unshift("Spielleiter ändert Rolle von "+p.n+" zu "+r);wSave();paint(W.last)}
setInterval(()=>{const e=$("wTimer");if(e&&W&&W.until){const s=Math.max(0,Math.round((W.until-Date.now())/1000));e.textContent="⏳ "+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+(s===0?" – Zeit um!":"")}},1000);
function wNight(){W.v=null;W.px=null;W.sv=false;W.steps=[];W.until=0;W.lastProt=W.prot||null;W.prot=null;W.infect=null;if(W.night===1&&W.p.some(x=>x.r==="Dieb"))W.steps.push("Dieb");if(W.night===1&&W.p.some(x=>x.r==="Amor"))W.steps.push("Amor");if(wHas("Beschützer"))W.steps.push("Beschützer");if(wHas("Seherin"))W.steps.push("Seherin");W.steps.push("Werwolf");if(wHas("Urwolf")&&!W.infUsed)W.steps.push("Urwolf");if(wHas("Hexe"))W.steps.push("Hexe");W.s=-1;W.loc?wlIntro():wNext()}
function wNext(){if(W.loc&&W.s>=0&&W.woke===W.night+":"+W.s&&!W.hand){W.hand=1;return wlSleep(wNext)}W.hand=0;W.s++;if(W.s>=W.steps.length)return wDay();wSave({ph:"night",s:W.s});const s=W.steps[W.s],al=wAlive(),T="Nacht "+W.night+" · "+s;
  const pick=(t,l,f)=>wAsk(s,{title:T,text:t,picks:l.map(x=>({label:x.n,cb:()=>f(x)}))},s==="Werwolf");
  if(s==="Dieb")return wThief(T);if(s==="Beschützer")return pick("Der Beschützer wacht auf und schützt eine Person (nicht dieselbe wie gestern).",al.filter(x=>x!==W.lastProt),x=>{W.prot=x;wNext()});if(s==="Urwolf")return wInfect(T);
  if(s==="Amor")pick("Alle schlafen ein. Amor wacht auf und zeigt auf die erste verliebte Person.",al,a=>pick("Jetzt die zweite verliebte Person.",al.filter(x=>x!==a),b=>{W.lov=[a,b];W.lov.forEach(l=>hInfo(l,"Du bist verliebt in "+W.lov.find(y=>y!==l).n+"."));paint({title:T,text:W.loc?"Du hast "+a.n+" und "+b.n+" verliebt. Die beiden erfahren es morgen früh in der Geheimpost.":"Amor zeigt auf "+a.n+" und "+b.n+". Beide öffnen kurz die Augen und erkennen sich.",btns:[{label:"Weiter",cb:wNext}]})}));
  else if(s==="Seherin")pick("Die Seherin wacht auf und zeigt auf eine Person.",al,x=>paint({title:T,text:(W.p.filter(p=>p.r==="Seherin"&&p.alive).forEach(p=>hInfo(p,x.n+" ist: "+x.r+(x.inf?" (infiziert, jetzt Werwolf)":"")+".")),"")+x.n+" ist: "+x.r+(x.inf?" (infiziert)":"")+"."+(W.loc?"":" (Zeige der Seherin Daumen hoch für Werwolf, sonst Daumen runter.)"),btns:[{label:"Seherin schläft ein",cb:wNext}]}));
  else if(s==="Werwolf")pick("Die Werwölfe wachen auf und einigen sich lautlos auf ein Opfer.",al,x=>{W.v=x;wGirl();wNext()});
  else{const hx=()=>{const b=[];if(W.heal&&W.v&&!W.sv)b.push({label:"Heiltrank einsetzen ("+W.v.n+" retten)",cb:()=>{W.heal=false;W.sv=true;hx()}});if(W.poison)b.push({label:"Gifttrank einsetzen",cb:()=>pick("Wer soll vergiftet werden?",al.filter(x=>x!==W.px),x=>{W.poison=false;W.px=x;hx()})});b.push({label:"Fertig",cb:wNext});wAsk("Hexe",{title:T,text:"Die Hexe wacht auf. Opfer der Wölfe: "+(W.v?W.v.n:"niemand")+(W.sv?" (gerettet)":"")+(W.px?" · vergiftet: "+W.px.n:""),btns:b})};hx()}}
function wThief(T){const th=W.p.find(p=>p.r==="Dieb"),[c1,c2]=W.center||["Dorfbewohner","Dorfbewohner"],wr=r=>r==="Werwolf"||r==="Urwolf",forced=wr(c1)&&wr(c2);
  const tk=i=>{if(i>=0){const nr=W.center[i];W.center[i]="Dieb";th.r=nr}hRole(th);W.p.filter(isWolf).forEach(hRole);paint({title:T,text:"Der Dieb ist jetzt: "+th.r+".",btns:[{label:"Weiter",cb:wNext}]})};
  wAsk("Dieb",{title:T,text:"Der Dieb darf eine der zwei übrigen Karten nehmen: "+c1+" oder "+c2+(forced?" (muss tauschen, da beide Werwölfe).":"."),btns:[{label:"Nimm: "+c1,cb:()=>tk(0)},{label:"Nimm: "+c2,cb:()=>tk(1)},...(forced?[]:[{label:"Behalte Dieb",cb:()=>tk(-1)}])]})}
function wInfect(T){if(!W.v)return wNext();wAsk("Urwolf",{title:T,text:"Der Urwolf wacht auf. Opfer: "+W.v.n+". Einmal im Spiel infizieren statt fressen?",btns:[{label:"Infizieren ("+W.v.n+" wird Werwolf)",cb:()=>{W.infUsed=true;W.infect=W.v;wNext()}},{label:"Nicht infizieren",cb:wNext}]})}
function wGirl(){const g=W.p.find(p=>p.r==="Mädchen"&&p.alive);if(!g)return;const ws=wAlive().filter(isWolf),ot=wAlive().filter(x=>!isWolf(x)&&x!==g),pk=l=>l[Math.floor(Math.random()*l.length)];if(!ws.length&&!ot.length)return;const x=(Math.random()<.6&&ws.length)||!ot.length?pk(ws):pk(ot);hInfo(g,"Du spähst durch einen Spalt und erkennst eine Gestalt: "+x.n+". Du bist dir nicht sicher.")}
function wDie(l){const out=[],q=[...l];while(q.length){const x=q.shift();if(!x.alive)continue;x.alive=false;if(W.nk&&W.night===1)x.n1=true;hInfo(x,"Du bist gestorben. Du darfst weiter zuschauen, aber nicht mehr mitreden.");out.push(x);if(x.r==="Jäger")W.h.push(x);if(W.lov.includes(x))q.push(...W.lov.filter(y=>y!==x))}return out}
function wWin(){const a=wAlive(),wo=a.filter(isWolf).length;if(W.lov.length&&a.length===2&&a.every(x=>W.lov.includes(x))&&wo===1)return"Die Liebenden gewinnen!";if(!wo)return"Das Dorf gewinnt!";if(wo>=a.length-wo)return"Die Werwölfe gewinnen!"}
function wChain(cb){wSave({ph:"chain",next:cb===wVote?"vote":"night"});if(W.h.length){const j=W.h.shift();W.hn=j.n;return wAsk("Jäger",{title:"Jäger: "+j.n,text:j.n+" ist gestorben und schießt auf eine Person.",picks:wAlive().map(x=>({label:x.n,cb:()=>{const o=wDie([x]);wSave();paint({title:"Jäger-Schuss",text:o.map(y=>y.n+" ("+y.r+")").join(", ")+" stirbt.",btns:[{label:"Weiter",cb:()=>wChain(cb)}]})}}))})}const w=wWin();w?wEnd(w):cb()}
function wDay(){wSave({ph:"dawn"});const l=[],al0=wAlive();if(W.infect&&!W.sv&&W.infect.alive&&!isWolf(W.infect)){W.infect.inf=true;hInfo(W.infect,"Der Urwolf hat dich infiziert. Du bist jetzt ein Werwolf!");W.p.filter(isWolf).forEach(hRole)}if(W.v&&!W.sv&&W.v!==W.prot&&W.v!==W.infect)l.push(W.v);if(W.px&&!l.includes(W.px))l.push(W.px);W.nk=1;const o=wDie(l);W.nk=0;const sh=()=>{const t=o.length?"Diese Nacht gestorben: "+o.map(x=>x.n+" ("+x.r+")").join(", "):"Diese Nacht ist niemand gestorben.";paint({title:"Tag "+W.night,text:t,btns:[{label:"Weiter",cb:()=>wChain(wVote)}]});if(W.loc)wlSay("Alle wachen auf. "+t)};W.loc&&wlNeedPost()?wlPost(al0,sh):sh()}
function wNx(){W.night++;wNight()}
function wVote(){wSave({ph:"vote"});W.until=W.disc?Date.now()+W.disc*1000:0;const nx=wNx;wAsk("*",{title:"Tag "+W.night+" · Abstimmung",text:"Das Dorf diskutiert und stimmt ab. Wer wird gehenkt?"+(W.loc?"\nTippt gemeinsam den Namen mit den meisten Stimmen an."+(mayorName()?" Die Stimme von "+mayorName()+" (Bürgermeister) zählt doppelt.":""):""),picks:wAlive().map(x=>({label:x.n,cb:()=>{const o=wDie([x]);wSave({ph:"chain",next:"night"});paint({title:"Das Dorf entscheidet",text:o.map(y=>y.n+" ("+y.r+")").join(", ")+" stirbt.",btns:[{label:"Weiter",cb:()=>wChain(nx)}]})}})),btns:[{label:"Niemand",cb:nx}]},true)}
function wEnd(t){W.over=true;if(W.loc){paint({nr:1,title:t,text:W.p.map(x=>rIco(x.r)+" "+x.n+": "+x.r+(x.inf?" (infiziert)":"")+(x.alive?"":" †")).join("\n"),btns:[{label:"🔁 Neue Runde (gleiche Spieler)",cb:()=>wlStart(wlCfg())},{label:"⚙ Rollen ändern",cb:wlDraw},{label:"🏠 Menü",cb:()=>{W=null;go("hub")}}]});wlSay(t);return}wDrop(W.code);wwStats(t);if(W.room)hE({t:"end",txt:t,roles:W.p.map(x=>x.n+": "+x.r+(x.alive?"":" †"))});paint({nr:1,title:t,text:W.p.map(x=>x.n+": "+x.r+(x.alive?"":" †")).join(" · "),btns:[{label:"🔁 Neue Runde (gleiche Spieler)",cb:()=>{const c=W.code;W=null;admStart(c)}},{label:"Zur Lobby",cb:()=>{const c=W.code;W=null;admOpen(c)}}]})}
/* ---- Werwolf: Rundenstand speichern, damit der Spielleiter nach Neuladen fortsetzen kann ----
   Gespeichert wird an Schrittgrenzen (Nachtschritt, Morgen, Abstimmung, Jäger-Kette). Nach dem Neuladen beginnt der aktuelle Schritt neu. */
const WREF=["v","px","prot","lastProt","infect"],WKEEP=["night","heal","poison","show","hn","dev","aid","disc","center","steps","s","sv","infUsed","until","log","chat","paused"];
function wSave(ck){if(!W||!W.room||!W.started||W.over)return;if(ck)W.ck=ck;if(!W.ck)return;const ix=x=>x?W.p.indexOf(x):-1,
  o={ck:W.ck,p:W.p.map(p=>({n:p.n,uid:p.uid,r:p.r,alive:p.alive,av:p.av,col:p.col,inf:!!p.inf,n1:!!p.n1})),lov:(W.lov||[]).map(ix),h:(W.h||[]).map(ix)};
  WREF.forEach(k=>o[k]=ix(W[k]));WKEEP.forEach(k=>o[k]=W[k]);const a=Store.lsGet("-wwsave",{});a[W.code]=o;Store.lsSet("-wwsave",a)}
function wDrop(c){const a=Store.lsGet("-wwsave",{});if(a[c]){delete a[c];Store.lsSet("-wwsave",a)}}
/* Würfelreise und Higher or Lower: Spielstand pro Lobby in -gsave, damit der Spielleiter nach Neuladen fortsetzen kann */
function gSave(c,g,o){const a=Store.lsGet("-gsave",{});a[c]={g,s:o};Store.lsSet("-gsave",a)}
function gLoad(c,g){const x=Store.lsGet("-gsave",{})[c];return x&&x.g===g&&x.s&&typeof x.s==="object"?x.s:null}
function gDrop(c){const a=Store.lsGet("-gsave",{});if(a[c]){delete a[c];Store.lsSet("-gsave",a)}}
function wLoad(o,c){const p=o.p.map(x=>Object.assign({},x)),at=i=>i>=0&&p[i]||null;W={p,room:true,started:true,code:c,i:0,ck:o.ck};
  WKEEP.forEach(k=>{if(o[k]!==undefined)W[k]=o[k]});WREF.forEach(k=>W[k]=at(o[k]));W.lov=(o.lov||[]).map(at).filter(Boolean);W.h=(o.h||[]).map(at).filter(Boolean);
  W.dev=W.dev||{};W.log=W.log||[];W.steps=W.steps||[];W.aid=W.aid|0}
function wResume(){const ck=W.ck,nt=ck.ph==="night",st=nt?W.steps[ck.s]:ck.ph==="dawn"?"Morgen":ck.ph==="vote"?"Abstimmung":"Jäger/Weiter";
  W.p.forEach(hRole);W.p.filter(x=>!x.alive&&x.uid).forEach(x=>ibSet(x.uid,{chat:W.chat||[]}));W.log.unshift("Runde nach Neuladen wiederhergestellt");
  const run=()=>{if(nt){W.s=(ck.s|0)-1;wNext()}else if(ck.ph==="dawn")wDay();else if(ck.ph==="vote")wVote();else wChain(ck.next==="vote"?wVote:wNx)};
  paint({title:(nt?"Nacht ":"Tag ")+W.night+" · wiederhergestellt",text:"Die Werwolf-Runde wurde nach dem Neuladen wiederhergestellt. Rollen, Lebende und Tränke sind wie vorher.\nWeiter geht es mit: "+st+". Dieser Schritt beginnt neu, angefangene Stimmen müssen wiederholt werden.",btns:[{label:"Weiter",cb:run}]})}
const hE=d=>{if(!W||!W.room||!HOSTS[W.code])return;const to=d.to===undefined?null:[].concat(d.to),tg=to||W.p.map(p=>W.dev[p.n]).filter(Boolean);
  tg.forEach(u=>{const x=IBX[u]=IBX[u]||{};
    if(d.t==="role")x.role={role:d.role,txt:d.txt,mates:d.mates,n:d.n};else if(d.t==="ask")x.ask={id:d.id,title:d.title,txt:d.txt,opts:d.opts};else if(d.t==="clear")delete x.ask;
    else if(d.t==="info")x.log=[d.txt,...(x.log||[])].slice(0,5);else if(d.t==="stat")x.stat={alive:d.alive,dead:d.dead,ph:d.ph,mayor:d.mayor,paused:d.paused,until:d.until};else if(d.t==="end")x.end={txt:d.txt,roles:d.roles,me:(W.endme||{})[u]};
    ibSet(u,{})})};
const hInfo=(p,t)=>{if(W&&W.loc)return wlInfo(p,t);if(W&&W.room&&W.dev[p.n])hE({t:"info",to:W.dev[p.n],txt:t,nk:!!(W.nk&&W.night===1)})};
function hRole(p){if(W.room&&W.dev[p.n])hE({t:"role",to:W.dev[p.n],n:p.n,role:p.r,txt:WR[p.r],mates:isWolf(p)?W.p.filter(x=>isWolf(x)&&x!==p).map(x=>x.n):[]})}
function wClr(){const a=W.aw;W.aw=null;if(a&&a.devs.length)hE({t:"clear",to:a.devs})}
function wAsk(role,v,vote){if(W.loc&&role!=="*"&&role!=="Jäger"){const k=W.night+":"+W.s;if(W.woke!==k)return wlCall(role,()=>{W.woke=k;paint(v)})}if(!W.room)return paint(v);
  const np=(v.picks||[]).length,opts=[...(v.picks||[]),...(v.btns||[])].map(o=>({label:o.label,cb:()=>{wClr();o.cb()}}));
  const who=role==="*"?W.p.filter(p=>p.alive):role==="Jäger"?W.p.filter(p=>p.n===W.hn):W.p.filter(p=>p.alive&&(role==="Werwolf"?isWolf(p):p.r===role)),devs=who.filter(p=>W.dev[p.n]).map(p=>W.dev[p.n]);
  W.aw={id:++W.aid,v,opts,devs,vote,got:{},all:who.length>0&&who.every(p=>W.dev[p.n])};
  if(devs.length)hE({t:"ask",to:devs,id:W.aw.id,title:v.title,txt:v.text,opts:opts.map(o=>o.label)});
  paint({...v,picks:v.picks&&opts.slice(0,np),btns:v.btns&&opts.slice(np)})}
function wAct(d){const a=W&&W.aw;if(W&&W.paused)return;if(!a||d.id!==a.id||!a.devs.includes(d.pid)||!(d.i>=0&&d.i<a.opts.length))return;
  if(!a.vote){a.opts[d.i].cb();return}
  a.got[d.pid]=d.i;const n=a.opts.map((_,i)=>Object.entries(a.got).filter(([k,x])=>x===i).reduce((s,[k])=>s+vw(k),0)),mx=Math.max(...n),np=(a.v.picks||[]).length,pn=k=>(W.p.find(p=>W.dev[p.n]===k)||{}).n;
  paint({...a.v,text:(a.v.text||"")+"\nStimmen: "+Object.entries(a.got).map(([k,i])=>pn(k)+" → "+a.opts[i].label).join(", "),picks:a.v.picks&&a.opts.slice(0,np),btns:a.v.btns&&a.opts.slice(np)});
  if(a.all&&Object.keys(a.got).length>=a.devs.length&&n.filter(x=>x===mx).length===1)a.opts[n.indexOf(mx)].cb()}
function wStart(){const N=W.p.length,s=Object.values(wc.cnt).reduce((a,c)=>a+c,0);
  if(N<4||N<s){ask(N<4?"Es braucht mindestens 4 Spieler.":"Es gibt mehr Sonderrollen ("+s+") als Spieler ("+N+"). Starte ein neues Spiel mit weniger Rollen oder warte auf mehr Spieler.",{alert:1});return}
  const D=wc.cnt.Dieb>0?1:0,a=[];for(const r in wc.cnt)if(r!=="Dieb")for(let i=0;i<wc.cnt[r];i++)a.push(r);while(a.length<N-D+(D?2:0))a.push("Dorfbewohner");
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  W.center=D?a.splice(N-1,2):[];if(D){a.push("Dieb");for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
  W.p.forEach((p,i)=>p.r=a[i]);W.started=true;W.p.forEach(hRole);W.loc?wlReveal():wNight()}
const AVS=["🦊","🐸","🐼","🦁","🐙","🦄","🐧","🐲","🤖","👻","🐝","🦉"],COLS=["#e74c3c","#3498db","#2ecc71","#f1c40f","#9b59b6","#e67e22"];
const chipsEl=ps=>h("div",{},...(ps||[]).map(p=>h("span",{className:"chip",textContent:(p.av||"🙂")+" "+p.n,style:"--c:"+(/^#[0-9a-f]{6}$/i.test(p.col||"")?p.col:"#000")})));
const POP=typeof HTMLElement.prototype.showPopover==="function";
const popShow=e=>{if(POP){try{e.showPopover()}catch(x){}}else e.style.display="block"},popHide=e=>{if(POP){try{e.hidePopover()}catch(x){}}else e.style.display="none"};
if(!POP)$("toast").style.display=$("cf").style.display="none";
function toast(t){const e=$("toast");e.textContent=t;popShow(e);clearTimeout(toast.t);toast.t=setTimeout(()=>popHide(e),3200)}
function confetti(ms){try{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const cv=$("cf"),cx=cv.getContext("2d"),cols=["#fcdb05","#7efc20","#4aedd9","#ff6b6b","#fff"];popShow(cv);cv.width=innerWidth;cv.height=innerHeight;
  const ps=Array.from({length:140},()=>({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.5,vx:(Math.random()-.5)*4,vy:2+Math.random()*4,s:6+Math.random()*8,c:cols[Math.floor(Math.random()*5)]})),t0=Date.now();
  (function f(){cx.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s,p.s)});if(Date.now()-t0<ms)requestAnimationFrame(f);else{cx.clearRect(0,0,cv.width,cv.height);popHide(cv)}})()}catch(e){}}
const UIK=KEY+"-ui";let ui={snd:true,big:false};try{Object.assign(ui,JSON.parse(localStorage.getItem(UIK)))}catch(e){}
function applyUI(){mute=!ui.snd;document.body.classList.toggle("big",!!ui.big);$("snd").textContent=ui.snd?"🔊 Ton: an":"🔇 Ton: aus";$("big").textContent="🔠 Groß-Modus: "+(ui.big?"an":"aus");try{localStorage.setItem(UIK,JSON.stringify(ui))}catch(e){}}
document.querySelectorAll(".cfgb").forEach(b=>b.onclick=()=>$("cfgd").showModal());
$("achx").onclick=()=>$("achd").close();$("cfgx").onclick=()=>$("cfgd").close();
$("snd").onclick=()=>{ui.snd=!ui.snd;applyUI()};$("big").onclick=()=>{ui.big=!ui.big;applyUI()};
/* ===== Plattform: lokale Rollen, Lobbys über P2P (WebRTC) ===== */
/* Wer eine Lobby erstellt, ist deren Spielleiter (Host) und die Autorität. Das ist KEINE serverseitig gesicherte Rolle. */
let LOBS={},IBX={},UCODE={},HOSTS={},OFF=new Set(),ADM={code:null,man:null},JL=null,IBV=null,PM={},NETC=null,NETST="",PCODE=null,ACTN=0,SOLO={hit:false,fin:false};
const GN={jeo:"Jeopardy",ww:"Werwolf",hl:"Higher or Lower",wr:"Würfelreise"},CODEA="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const mkCode=()=>{let c="";for(let i=0;i<6;i++)c+=CODEA[Math.floor(Math.random()*CODEA.length)];return c};
const inviteLink=c=>location.href.split("#")[0]+"#j-"+c,shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const normCode=s=>{s=String(s||"");const m=/#?j-([A-Za-z0-9]{4,8})/i.exec(s);return(m?m[1]:s).replace(/[^A-Za-z0-9]/g,"").toUpperCase().slice(0,8)};
let PRE=(m=>m?{code:m[1].toUpperCase()}:null)(/^#j-([A-Za-z0-9]{4,8})$/.exec(location.hash));
const ACH=[["first","Erster Treffer","Eine Jeopardy-Frage richtig beantwortet."],["god","Quiz-Gott","Ein Jeopardy-Spiel mit 2000+ Punkten gewonnen."],["finale","Finale-Held","Eine Finalfrage richtig beantwortet."],["orakel","Orakel","10 Karten richtig einsortiert (Higher or Lower, Zahlenstrahl)."],["reise","Gipfelstürmer","Als Erster das Ziel der Würfelreise erreicht."],["wolf","Rudelführer","Als Werwolf gewonnen."],["hero","Dorfheld","Als Dorfbewohner oder Sonderrolle gewonnen."],["depp","Dorfdepp","In der ersten Nacht gestorben."],["streak","Siegesserie","3 Werwolf-Siege in Folge."],["vet","Stammgast","10 Spiele gespielt."]];
const cp=t=>{try{navigator.clipboard.writeText(t).then(()=>toast("Kopiert"),()=>ask(t,{alert:1}))}catch(e){ask(t,{alert:1})}};
const netErr=e=>e&&e.type==="no-peerjs"?"Die Verbindungs-Bibliothek konnte nicht geladen werden.":"Der Vermittler (PeerJS-Cloud) ist nicht erreichbar"+(e&&e.type?" ("+e.type+")":"")+".";
/* ---- lokales Profil (Gast-ID, Name, Avatar) und Statistik ---- */
const GID=(()=>{let g=Store.lsGet("-gid",null);if(!g||!/^[a-z0-9]{6,32}$/.test(g)){g=Array.from({length:12},()=>"abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random()*36)]).join("");Store.lsSet("-gid",g)}return g})();
const PRF=()=>{const p=Store.lsGet("-profile",null);return p&&typeof p.name==="string"?p:null};
const pst=()=>Object.assign({jeo:{g:0,w:0,best:0},ww:{g:0,w:0},ach:{},hist:[],streak:0,maxStreak:0,rec:[]},Store.lsGet("-pstats",{}));
function recordLocal(r){const s=pst();if(r.id&&s.rec.includes(r.id))return;if(r.id)s.rec=[r.id,...s.rec].slice(0,40);
  if(r.game==="jeo"){s.jeo.g++;if(r.win)s.jeo.w++;s.jeo.best=Math.max(s.jeo.best,r.pts||0)}else if(r.game==="hl"){s.hl=s.hl||{g:0,w:0,best:0};s.hl.g++;if(r.win)s.hl.w++;s.hl.best=Math.max(s.hl.best,r.pts||0)}else if(r.game==="wr"){s.wr=s.wr||{g:0,w:0};s.wr.g++;if(r.win)s.wr.w++}else{s.ww.g++;if(r.win){s.ww.w++;s.streak++;s.maxStreak=Math.max(s.maxStreak,s.streak)}else s.streak=0}
  const na=[];(r.ach||[]).forEach(a=>{if(!s.ach[a]){s.ach[a]=1;na.push(a)}});if(s.streak>=3&&!s.ach.streak){s.ach.streak=1;na.push("streak")}if(s.jeo.g+s.ww.g+((s.hl||{}).g||0)+((s.wr||{}).g||0)>=10&&!s.ach.vet){s.ach.vet=1;na.push("vet")}
  s.hist.unshift({t:Date.now(),g:GN[r.game],r:r.win?"Sieg":"Niederlage",i:r.info||""});s.hist=s.hist.slice(0,50);Store.lsSet("-pstats",s);
  na.forEach((a,i)=>setTimeout(()=>{toast("🏆 Erfolg: "+ACH.find(x=>x[0]===a)[1]);sfx("ok")},i*3400))}
function showStats(){const b=$("achBody");b.innerHTML="";const s=pst(),jo=s.jeo,ww=s.ww;
  b.append(h("p",{className:"wtxt",textContent:"Jeopardy: "+jo.g+" Spiele · "+jo.w+" Siege · Bestwert "+jo.best+"\nWerwolf: "+ww.g+" Spiele · "+ww.w+" Siege · Serie "+s.streak+" (Rekord "+s.maxStreak+")\nHigher or Lower: "+((s.hl||{}).g||0)+" Spiele · "+((s.hl||{}).w||0)+" Siege · Bestserie "+((s.hl||{}).best||0)+"\nWürfelreise: "+((s.wr||{}).g||0)+" Spiele · "+((s.wr||{}).w||0)+" Siege"+"\nDie Werte gelten nur für diesen Browser."}));
  ACH.forEach(([id,n,d])=>b.append(h("p",{className:"wtxt",textContent:(s.ach[id]?"✅ ":"🔒 ")+n+" – "+d})));
  b.append(h("h2",{textContent:"Spielhistorie"}));if(!s.hist.length)b.append(h("p",{className:"wtxt",textContent:"Noch keine Spiele."}));
  s.hist.forEach(x=>b.append(h("p",{className:"wtxt",textContent:new Date(x.t).toLocaleDateString("de-DE")+" · "+x.g+" · "+x.r+(x.i?" · "+x.i:"")})));if(!$("achd").open)$("achd").showModal()}
/* ---- Host: Zustand an Spieler senden (jeder Spieler bekommt nur seinen eigenen Ausschnitt) ---- */
function sendState(u){const H=HOSTS[UCODE[u]];if(H)H.send(u,{t:"state",s:IBX[u]||{}})}
function ibSet(u,patch){IBX[u]=Object.assign(IBX[u]||{},patch);clearTimeout(ibSet.t[u]);ibSet.t[u]=setTimeout(()=>sendState(u),60)}
ibSet.t={};
const baseOf=c=>{const L=LOBS[c];return{code:c,game:L.game,status:L.status,max:L.max,members:Object.entries(L.members||{}).map(([u,m])=>({n:m.n,av:m.av,col:m.col,on:!OFF.has(u)}))}};
function hostSave(){clearTimeout(hostSave.t);hostSave.t=setTimeout(()=>{const o={};Object.entries(LOBS).forEach(([c,L])=>{o[c]={game:L.game,max:L.max,status:L.status,members:L.members,banned:L.banned,created:L.created,offline:L.offline,settings:L.settings}});Store.lsSet("-hostsave",o)},300)}
async function restoreHost(code){const s=Store.lsGet("-hostsave",{})[code];if(!s||LOBS[code])return;let H=null;
  for(let i=0;i<4&&!H;i++){try{H=await Net.host(code,hostCb(code),{offline:!!s.offline})}catch(e){if(e&&e.type==="unavailable-id"){await new Promise(r=>setTimeout(r,2500));continue}return ask(netErr(e),{alert:1})}}
  if(!H)return ask("Der Code ist noch belegt (alte Verbindung). Warte etwa eine Minute und versuche es erneut.",{alert:1});
  HOSTS[code]=H;LOBS[code]=Object.assign({},s,{status:"open"});
  if(s.status==="running"&&s.game==="jeo"&&restore()&&teams.some(t=>(t.uids||[]).length)){JL={code,teamOf:{},hit:new Set(),fin:new Set(),cid:0,last:{ph:"idle"},buzz:[],open:false};teams.forEach((t,i)=>(t.uids||[]).forEach(u=>JL.teamOf[u]=i));LOBS[code].status="running";drawBoard();drawTeams()}
  const ws=s.status==="running"&&s.game==="ww"?Store.lsGet("-wwsave",{})[code]:null,wok=!!(ws&&ws.ck&&Array.isArray(ws.p));if(wok)LOBS[code].status="running";else if(s.game==="ww")wDrop(code);
  const gx=s.game==="wr"||s.game==="hl",gs=gx&&s.status==="running"?gLoad(code,s.game):null,gok=!!gs&&(s.game==="wr"?wrValid(gs):zsValid(gs));if(gok)LOBS[code].status="running";else if(gx)gDrop(code);
  Object.keys(s.members||{}).forEach(u=>{IBX[u]={};UCODE[u]=code;OFF.add(u);LAST[u]=Date.now()});ibLobby(code);
  if(wok){wLoad(ws,code);wResume();go("ww")}else if(gok){s.game==="wr"?wrResume(gs):zsResume(gs);go(s.game)}else admOpen(code);
  toast("Lobby wiederhergestellt – Spieler verbinden sich automatisch neu"+(wok||gok?". Die "+GN[s.game]+"-Runde geht weiter.":s.status==="running"&&s.game!=="jeo"?". Die "+GN[s.game]+"-Runde muss neu gestartet werden.":"."))}
function ibLobby(c){const L=LOBS[c];if(!L)return;hostSave();Object.keys(L.members||{}).forEach(u=>ibSet(u,{lob:baseOf(c)}))}
function lbUpd(c,fn){if(!LOBS[c])return;fn(LOBS[c]);ibLobby(c);if(!$("adm").hidden)admDraw()}
const setStatus=(c,st)=>lbUpd(c,x=>{x.status=st});
const hostCb=code=>({onMsg:(pid,d)=>onMsg(code,pid,d),
  onBroker:ok=>{BROK[code]=ok;if(!$("adm").hidden)admDraw()},onStatus:(pid,on)=>{UCODE[pid]=code;on?OFF.delete(pid):(OFF.add(pid),LAST[pid]=Date.now());const L=LOBS[code];if(L&&L.members&&L.members[pid]){ibLobby(code);if(!$("adm").hidden)admDraw();if(W&&W.code===code&&W.last&&!$("ww").hidden)paint(W.last)}},
  onError:e=>toast("Verbindungsproblem: "+((e&&e.type)||"Fehler"))});
function onMsg(code,pid,d){UCODE[pid]=code;const L=LOBS[code];if(!L)return;
  if(d.t==="hello"){if(!L.members[pid])IBX[pid]={};ibSet(pid,{});if(L.members[pid])ibLobby(code)}
  else if(d.t==="join")onJoin(code,pid,d);
  else if(d.t==="leave")removeMember(code,pid,"left");
  else if(d.t==="act"&&typeof d.k==="string"){if(d.k==="hl")hlAct(pid,code,d);else if(d.k==="wr")wrAct(pid,code,d);else onAct(pid,code,d)}}
function onJoin(code,uid,d){const L=LOBS[code],no=m=>{IBX[uid]={lob:null,msg:m};ibSet(uid,{})};
  if(!L||L.status==="closed")return no("Diese Lobby gibt es nicht oder sie ist geschlossen.");
  if((L.banned||[]).includes(uid))return no("Du wurdest vom Spielleiter aus dieser Lobby entfernt.");
  if(L.members[uid]){ibLobby(code);return}
  if(L.status==="running")return no("Das Spiel läuft schon. Warte auf die nächste Runde.");
  if(Object.keys(L.members).length>=L.max)return no("Die Lobby ist voll.");
  const base=clean(d.name,20)||"Spieler",names=Object.values(L.members).map(m=>m.n.toLowerCase());let n=base,i=2;while(names.includes(n.toLowerCase()))n=base+" "+i++;
  L.members[uid]={n,av:AVS.includes(d.av)?d.av:"🙂",col:COLS.includes(d.col)?d.col:"#3498db"};IBX[uid]={};ibLobby(code);if(!$("adm").hidden)admDraw()}
function removeMember(c,u,why){const L=LOBS[c];if(!L||!L.members||!L.members[u])return;if(HL&&HL.code===c)hlDrop(u);if(RS&&RS.code===c)wrDrop(u);delete L.members[u];if(why==="kick")L.banned=[...(L.banned||[]),u];
  IBX[u]={lob:null,msg:why==="kick"?"Du wurdest vom Spielleiter entfernt.":"Du hast die Lobby verlassen."};ibSet(u,{});if(why==="kick")setTimeout(()=>{HOSTS[c]&&HOSTS[c].kick(u)},500);
  if(W&&W.code===c&&W.started&&!W.over){const p=W.p.find(x=>x.uid===u);if(p){p.alive=false;delete W.dev[p.n];if(W.aw)W.aw.devs=W.aw.devs.filter(x=>x!==u);wSave();if(W.last)paint(W.last)}}
  if(JL&&JL.code===c){const ti=JL.teamOf[u];if(ti!=null){teams[ti].uids=(teams[ti].uids||[]).filter(x=>x!==u);delete JL.teamOf[u];drawTeams()}}
  ibLobby(c);if(!$("adm").hidden)admDraw()}
/* Ratelimit Totenchat: höchstens 1 Nachricht pro Sekunde und 5 in 10 Sekunden pro Spieler */
const CHATT={};function chatOk(u,t=Date.now()){const l=(CHATT[u]||[]).filter(x=>t-x<10000);if(l.length>=5||(l.length&&t-l[l.length-1]<1000)){CHATT[u]=l;return false}l.push(t);CHATT[u]=l;return true}
function onAct(uid,code,d){
  if(d.k==="act"&&W&&W.code===code&&W.started&&Number.isInteger(d.id)&&Number.isInteger(d.i))wAct({pid:uid,id:d.id,i:d.i});
  else if(d.k==="chat"&&W&&W.code===code&&W.started&&typeof d.text==="string"){const p=W.p.find(x=>x.uid===uid),t=clean(d.text,140);if(p&&!p.alive&&t&&chatOk(uid)){W.chat=[{n:p.n,t},...(W.chat||[])].slice(0,30);W.p.filter(x=>!x.alive&&x.uid).forEach(x=>ibSet(x.uid,{chat:W.chat}));if(!$("ww").hidden&&W.last)paint(W.last)}}
  else if((d.k==="pick"||d.k==="est")&&JL&&JL.code===code&&JL.open&&d.cid===JL.cid&&JL.teamOf[uid]!=null&&JL.cur&&JL.cur.T){const T=JL.cur.T;
    if(d.k==="pick"&&T.k==="mc"&&Number.isInteger(d.i)&&d.i>=0&&d.i<T.opts.length)JL.picks[uid]=d.i;else if(d.k==="est"&&T.k==="est"&&typeof d.v==="number"&&isFinite(d.v)&&Math.abs(d.v)<=1e15)JL.est[uid]=d.v;else return;
    const n=Object.keys(T.k==="mc"?JL.picks:JL.est).length;$("buzzMsg").hidden=false;$("buzzMsg").textContent="📝 "+n+"/"+Object.keys(JL.teamOf).length+" haben geantwortet"}
  else if(d.k==="buzz"&&JL&&JL.code===code&&JL.open&&d.cid===JL.cid&&JL.teamOf[uid]!=null&&!JL.buzz.includes(uid)){JL.buzz.push(uid);
    if(JL.buzz.length===1){const L=LOBS[JL.code],ti=JL.teamOf[uid],nm=((L&&L.members||{})[uid]||{}).n||"?";active=ti;drawTeams();$("buzzMsg").hidden=false;$("buzzMsg").textContent="🔔 "+nm+" ("+teams[ti].name+") hat zuerst gebuzzert!";sfx("ok");jPush({ph:"lock",cid:JL.cid,by:nm,q:JL.last.q,cat:JL.last.cat,val:JL.last.val})}}}
/* ---- Werwolf-Spielende: Ergebnis pro Spieler bestimmen, der Spieler speichert es lokal ---- */
function wwStats(t){if(!W)return;const wo=/Werwölfe/.test(t),vi=/Dorf/.test(t),lv=/Liebenden/.test(t);W.eid="w"+Date.now();W.endme={};
  W.p.forEach(p=>{const win=lv?W.lov.includes(p):(isWolf(p)?wo:vi),ach=[];if(win)ach.push(isWolf(p)?"wolf":"hero");if(p.n1)ach.push("depp");W.endme[p.uid]={id:W.eid,game:"ww",win,info:"Rolle: "+p.r,ach}});setStatus(W.code,"open")}
/* ---- Jeopardy-Lobby: Daten an Spieler ---- */
function jPush(x,per){if(!JL)return;if(per!==undefined)JL.per=per;else if(x!==JL.last)JL.per=null;JL.last=x;const tm=teams.map(t=>({n:t.name,s:t.score}));Object.entries(JL.teamOf).forEach(([u,ti])=>ibSet(u,{jeo:Object.assign({},x,JL.per?JL.per(u):{},{teams:tm,my:ti})}))}
const jSync=()=>{if(JL)jPush(JL.last)};
function jOpen(cat,val,q,a,img,au,fin,T){if(!JL)return;T=T||{k:""};JL.cid++;JL.buzz=[];JL.picks={};JL.est={};JL.per=null;JL.open=!fin;JL.cur={a,T};$("buzzMsg").hidden=true;jPush({ph:"q",cid:JL.cid,cat,val,q,img:img&&img.length<150000?img:"",tts:au&&au.startsWith("tts:")?au:"",nb:!!fin,ty:T.k,opts:T.k==="mc"?T.opts:undefined},null)}
function jRev(){if(!JL||!JL.cur)return;JL.open=false;const T=JL.cur.T||{k:""},per=T.k==="mc"?u=>({mine:{k:"mc",pick:JL.picks[u],ok:JL.picks[u]===T.ok}}):T.k==="est"?u=>({mine:{k:"est",v:JL.est[u]}}):null;
  jPush({ph:"rev",cid:JL.cid,a:JL.cur.a||"",q:JL.last.q,cat:JL.last.cat,val:JL.last.val,ty:T.k,opts:T.k==="mc"?T.opts:undefined},per)}
function jIdle(){if(!JL)return;JL.open=false;$("buzzMsg").hidden=true;jPush({ph:"idle"})}
function jScored(tm,fin){if(!JL){SOLO.hit=true;if(fin)SOLO.fin=true;return}(tm.uids||[]).forEach(u=>{JL.hit.add(u);if(fin)JL.fin.add(u)})}
$("win").onclick=async()=>{const r=[...teams].sort((a,b)=>b.score-a.score),m=r[0].score,top=r.filter(t=>t.score===m);sfx("fan");confetti(3500);
  if(JL&&!JL.done){JL.done=true;const id="j"+Date.now(),tm=teams.map(t=>({n:t.name,s:t.score}));
    teams.forEach((t,ti)=>(t.uids||[]).forEach(u=>{const win=t.score===m&&top.length===1,ach=[];if(JL.hit.has(u))ach.push("first");if(JL.fin.has(u))ach.push("finale");if(win&&m>=2000)ach.push("god");
      ibSet(u,{jeo:{ph:"end",by:top.map(x=>x.name).join(" & "),teams:tm,my:ti,me:{id,game:"jeo",win,pts:t.score,info:"Platz "+(r.indexOf(t)+1)+" von "+r.length+" · "+t.score+" Punkte",ach}}})}))}
  else if(!JL){const ach=[];if(SOLO.hit)ach.push("first");if(SOLO.fin)ach.push("finale");if(top.length===1&&m>=2000)ach.push("god");recordLocal({id:"s"+Date.now(),game:"jeo",win:top.length===1,pts:m,info:"Ein-Gerät-Spiel · "+(top.length>1?"Unentschieden":r[0].name+" gewinnt"),ach})}
  await ask("🏆 "+(top.length>1?"Unentschieden: "+top.map(t=>t.name).join(" & "):r[0].name+" gewinnt")+"!\n\n"+r.map((t,i)=>(i+1)+". "+t.name+" – "+t.score).join("\n")+(r.length>1&&top.length===1?"\n\n👑 Quiz-Gott: "+r[0].name+"\n🤡 Dorfdepp: "+r[r.length-1].name:""),{alert:1})};
/* Teams ohne Lobby (ein Gerät) */
$("addTeam").onclick=()=>{if(teams.length<6){teams.push({name:"Team "+(teams.length+1),score:0});drawTeams()}};
$("rnd").onclick=async()=>{const t=await ask("Namen der Spieler, mit Komma getrennt:",{input:1,def:teams.map(x=>x.name).join(", ")});if(!t)return;const nm=t.split(",").map(x=>x.trim()).filter(Boolean);if(nm.length<2)return;
  const k=parseInt(await ask("Wie viele Teams?",{input:1,def:2}),10);if(!(k>=1&&k<=6&&k<=nm.length))return;shuffle(nm);
  const g=Array.from({length:k},()=>[]);nm.forEach((n,i)=>g[i%k].push(n));teams=g.map(m=>({name:m.join(" & ").slice(0,60),score:0}));active=0;drawTeams()};
function jeoUI(){$("addTeam").hidden=$("rnd").hidden=!!JL;$("toHub").textContent=JL?"🛠 Zur Lobby":"🏠 Menü"}
/* ---- Spielleiterbereich ---- */
function admOpen(c){ADM.code=c&&LOBS[c]?c:null;ADM.man=null;go("adm")}
function admDraw(){const b=$("admBody");b.innerHTML="";const L=ADM.code?LOBS[ADM.code]:null;L?admLobby(b,ADM.code,L):admList(b)}
function admList(b){const mi=h("input",{type:"number",min:2,max:20,value:8,className:"cname"});mi.setAttribute("aria-label","Maximale Spielerzahl");
  const mk=g=>h("button",{textContent:g==="jeo"?"🎯 Jeopardy-Lobby":g==="hl"?"📈 Higher-or-Lower-Lobby":g==="wr"?"🎲 Würfelreise-Lobby":"🐺 Werwolf-Lobby",onclick:()=>admCreate(g,Math.min(20,Math.max(2,parseInt(mi.value,10)||8)))});
  b.append(h("div",{className:"panel"},h("h2",{textContent:"Neue Lobby erstellen"}),h("p",{className:"wtxt",textContent:"Du bist Spielleiter und Host. Lass diese Seite offen, solange gespielt wird.\nMaximale Spielerzahl:"}),mi,h("div",{className:"picks"},mk("wr"),mk("jeo"),mk("ww"),mk("hl"))));
  const ids=Object.keys(LOBS).sort((a,c)=>(LOBS[c].created||0)-(LOBS[a].created||0)),p=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"Deine Lobbys"}));
  if(!ids.length)p.append(h("p",{className:"wtxt",textContent:"Noch keine Lobby."}));
  ids.forEach(c=>{const L=LOBS[c];p.append(h("div",{className:"wrow"},h("span",{textContent:c+" · "+GN[L.game]+" · "+Object.keys(L.members||{}).length+"/"+L.max+" · "+(L.status==="running"?"läuft":"offen")}),h("button",{textContent:"Verwalten",onclick:()=>admOpen(c)})))});b.append(p)}
async function admCreate(g,max){let code=null,H=null,offline=false;
  for(let i=0;i<5&&!H;i++){const c=mkCode();try{H=await Net.host(c,hostCb(c));code=c}catch(e){if(e&&e.type==="unavailable-id")continue;
    if(!await ask(netErr(e)+"\nDu kannst die Lobby trotzdem nur mit manueller Verbindung (Copy-Paste) erstellen. Fortfahren?"))return;
    code=c;offline=true;H=await Net.host(c,hostCb(c),{offline:true});break}}
  if(!H)return ask("Es konnte kein freier Code reserviert werden. Bitte versuche es nochmal.",{alert:1});
  HOSTS[code]=H;LOBS[code]={game:g,max,status:"open",members:{},banned:[],created:Date.now(),offline,settings:g==="wr"?{set:curName}:g==="hl"?{hsets:Object.keys(HLSETS()).slice(0,3),hbase:100}:g==="ww"?{disc:0,cnt:{Werwolf:2,Urwolf:0,Seherin:1,Hexe:1,Jäger:0,Amor:0,Beschützer:0,Mädchen:0,Bürgermeister:0,Dieb:0}}:{set:curName,teams:0}};admOpen(code)}
function qrEl(link){const w=h("div",{className:"qr"});try{const q=qrcode(0,"M");q.addData(link);q.make();w.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});w.setAttribute("role","img");w.setAttribute("aria-label","QR-Code zum Einladungslink")}catch(e){w.hidden=true}return w}
const LAST={},BROK={};
function admLobby(b,c,L){const run=L.status==="running",mem=Object.entries(L.members||{}),link=inviteLink(c);
  b.append(h("div",{className:"panel"},h("h2",{textContent:GN[L.game]+"-Lobby · Code "+c}),h("p",{className:"wtxt",textContent:L.offline?"Diese Lobby hat keinen Vermittler. Spieler müssen manuell hinzugefügt werden.":"Einladungslink:\n"+link}),
    L.offline?"":qrEl(link),h("div",{className:"picks"},...(L.offline?[]:[navigator.share?h("button",{textContent:"📤 Teilen",onclick:()=>navigator.share({title:"Spielebox",text:"Komm in meine Lobby! Code: "+c,url:link}).catch(()=>{})}):"",h("button",{textContent:"📋 Code kopieren",onclick:()=>cp(c)}),h("button",{textContent:"🔗 Link kopieren",onclick:()=>cp(link)})]),h("button",{textContent:"← Alle Lobbys",onclick:()=>admOpen(null)}))));
  const sp=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"Einstellungen"+(run?" (Spiel läuft)":"")}));
  const mx=h("input",{type:"number",min:Math.max(2,mem.length),max:20,value:L.max,className:"cname"});mx.setAttribute("aria-label","Maximale Spielerzahl");
  mx.onchange=()=>lbUpd(c,x=>{x.max=Math.min(20,Math.max(mem.length,2,parseInt(mx.value,10)||x.max))});sp.append(h("p",{className:"wtxt",textContent:"Maximale Spielerzahl:"}),mx);
  if(L.game==="ww"){Object.keys(L.settings.cnt).forEach(r=>{const mk=(d,t)=>h("button",{textContent:t,disabled:run,onclick:()=>lbUpd(c,x=>{x.settings.cnt[r]=Math.max(0,x.settings.cnt[r]+d)})});sp.append(h("div",{className:"wrow"},h("span",{textContent:rIco(r)+" "+r}),mk(-1,"−"),h("b",{textContent:L.settings.cnt[r]}),mk(1,"+")))});const ds=h("input",{type:"number",min:0,max:900,step:30,value:L.settings.disc||0,className:"cname",disabled:run});ds.setAttribute("aria-label","Diskussionszeit");ds.onchange=()=>lbUpd(c,x=>{x.settings.disc=Math.min(900,Math.max(0,parseInt(ds.value,10)||0))});sp.append(h("p",{className:"wtxt",textContent:"Alle übrigen Spieler werden Dorfbewohner. Dieb: 2 Karten liegen in der Mitte (höchstens 1 Dieb)."}),h("p",{className:"wtxt",textContent:"Diskussionszeit vor der Abstimmung in Sekunden (0 = aus):"}),ds)}
  else if(L.game==="hl")hlSettings(sp,c,L,run);
  else if(L.game==="wr")wrSettings(sp,c,L,run);
  else{const sel=h("select",{disabled:run});Object.keys(sets).forEach(n=>sel.append(h("option",{textContent:n,value:n,selected:n===L.settings.set})));sel.onchange=()=>lbUpd(c,x=>{x.settings.set=sel.value});
    const tm=h("input",{type:"number",min:0,max:6,value:L.settings.teams,className:"cname",disabled:run});tm.setAttribute("aria-label","Anzahl Teams");tm.onchange=()=>lbUpd(c,x=>{x.settings.teams=Math.min(6,Math.max(0,parseInt(tm.value,10)||0))});
    sp.append(h("p",{className:"wtxt",textContent:"Fragenset:"}),sel,h("p",{className:"wtxt",textContent:"Anzahl Teams (0 = jeder spielt für sich):"}),tm)}
  b.append(sp);
  const pp=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"Spieler ("+mem.length+"/"+L.max+")"}));
  if(!mem.length)pp.append(h("p",{className:"wtxt",textContent:"Noch niemand beigetreten."}));
  pp.append(h("p",{className:"hint",style:"color:#222;text-shadow:none",textContent:(BROK[c]===false?"❌ Vermittler (PeerJS-Cloud) getrennt – neue Spieler können gerade nicht beitreten.":L.offline?"Manueller Modus (ohne Vermittler).":"✔ Vermittler erreichbar.")+" Spieler, die bei „Verbinde …“ hängen, sehen auf ihrem Gerät den Grund."}));
  mem.forEach(([u,m])=>pp.append(h("div",{className:"wrow"},h("span",{className:"chip",style:"--c:"+m.col},h("span",{className:"st "+(OFF.has(u)?"off":"on")}),m.av+" "+m.n+(OFF.has(u)?" · offline"+(LAST[u]?" seit "+Math.round((Date.now()-LAST[u])/1000)+" s":""):"")),h("button",{className:"danger",textContent:"Entfernen",onclick:async()=>{if(await ask("„"+m.n+"“ aus der Lobby entfernen? Die Person kann nicht erneut beitreten.")){removeMember(c,u,"kick")}}}))));
  if((L.banned||[]).length)pp.append(h("button",{textContent:"Sperren aufheben ("+L.banned.length+")",onclick:()=>lbUpd(c,x=>{x.banned=[]})}));
  pp.append(h("button",{textContent:"📎 Spieler manuell hinzufügen",onclick:async()=>{try{ADM.man=await HOSTS[c].manualOffer();ADM.manAns="";admDraw()}catch(e){ask("Der manuelle Modus wird von diesem Browser nicht unterstützt.",{alert:1})}}}));
  if(ADM.man){const ans=h("textarea",{className:"cname",rows:3,placeholder:"Antwort des Spielers hier einfügen",value:ADM.manAns||""});ans.setAttribute("aria-label","Antwort des Spielers");ans.oninput=()=>{ADM.manAns=ans.value};
    pp.append(h("p",{className:"wtxt",textContent:"1. Schicke dem Spieler diesen Text (z. B. per Messenger). 2. Füge seine Antwort unten ein."}),h("textarea",{className:"cname",rows:3,readOnly:true,value:ADM.man.offer}),h("button",{textContent:"📋 Text kopieren",onclick:()=>cp(ADM.man.offer)}),ans,
      h("button",{textContent:"Verbinden",onclick:async()=>{try{await ADM.man.accept(ans.value);ADM.man=null;toast("Verbindung wird aufgebaut …");admDraw()}catch(e){ask("Die Antwort ist ungültig.",{alert:1})}}}))}
  b.append(pp);
  const pk=h("div",{className:"picks"}),ac=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"Spiel"}),pk);
  pk.append(run?h("button",{textContent:"↩ Zum laufenden Spiel",onclick:()=>go(L.game==="ww"?"ww":L.game==="hl"?"hl":L.game==="wr"?"wr":"jeo")}):h("button",{textContent:"▶ Spiel starten",onclick:()=>admStart(c)}),h("button",{textContent:"🔄 Spiel zurücksetzen",onclick:()=>admReset(c)}),h("button",{className:"danger",textContent:"🔒 Lobby schließen",onclick:()=>admClose(c)}));b.append(ac)}
async function admStart(c){const L=LOBS[c],uids=Object.keys(L.members||{});
  if(L.game==="ww"){const N=uids.length,s=Object.values(L.settings.cnt).reduce((a,x)=>a+x,0);
    if(N<4)return ask("Es braucht mindestens 4 Spieler.",{alert:1});if(L.settings.cnt.Werwolf<1)return ask("Es braucht mindestens einen Werwolf.",{alert:1});if(s>N)return ask("Es gibt mehr Sonderrollen als Spieler.",{alert:1});
    wc.cnt=clone(L.settings.cnt);uids.forEach(u=>{IBX[u]={lob:baseOf(c)}});
    W={p:uids.map(u=>({n:L.members[u].n,uid:u,r:null,alive:true,av:L.members[u].av,col:L.members[u].col})),night:1,heal:true,poison:true,lov:[],i:0,show:true,h:[],dev:{},aid:0,room:true,code:c,started:false,disc:L.settings.disc||0};
    W.p.forEach(p=>W.dev[p.n]=p.uid);setStatus(c,"running");wStart();go("ww")}
  else if(L.game==="hl")return hlStart(c);
  else if(L.game==="wr")return wrStart(c);
  else{if(!uids.length)return ask("Es sind noch keine Spieler in der Lobby.",{alert:1});
    const k=L.settings.teams;let g;if(k>0&&k<=uids.length){const a=shuffle([...uids]);g=Array.from({length:k},()=>[]);a.forEach((u,i)=>g[i%k].push(u))}else g=uids.map(u=>[u]);
    teams=g.map(us=>({name:us.map(u=>L.members[u].n).join(" & ").slice(0,60),score:0,uids:us}));active=0;
    if(sets[L.settings.set]){curName=L.settings.set;cfg=sets[curName];fix();save()}
    JL={code:c,teamOf:{},hit:new Set(),fin:new Set(),cid:0,last:{ph:"idle"},buzz:[],open:false};teams.forEach((t,i)=>t.uids.forEach(u=>JL.teamOf[u]=i));
    uids.forEach(u=>{IBX[u]={lob:baseOf(c)}});newRound();setStatus(c,"running");go("jeo");drawTeams();jSync()}}
async function admReset(c){if(!await ask("Spiel in dieser Lobby zurücksetzen? Alle Spielstände dieser Runde gehen verloren."))return;
  if(HL&&HL.code===c)HL=null;if(RS&&RS.code===c){clearTimeout(RS.tm);RS=null}if(W&&W.code===c)W=null;wDrop(c);gDrop(c);if(JL&&JL.code===c){JL=null;teams=[{name:"Team 1",score:0},{name:"Team 2",score:0}];newRound();drawTeams()}
  Object.keys((LOBS[c]||{}).members||{}).forEach(u=>{IBX[u]={lob:null};ibSet(u,{});setTimeout(()=>{IBX[u]={lob:baseOf(c)};sendState(u)},80)});setStatus(c,"open")}
async function admClose(c){if(!await ask("Lobby „"+c+"“ schließen? Alle Spieler werden entfernt."))return;
  Object.keys((LOBS[c]||{}).members||{}).forEach(u=>{IBX[u]={lob:null,msg:"Die Lobby wurde vom Spielleiter geschlossen."};ibSet(u,{})});
  const H=HOSTS[c];setTimeout(()=>{H&&H.close()},600);delete HOSTS[c];
  if(HL&&HL.code===c)HL=null;if(RS&&RS.code===c){clearTimeout(RS.tm);RS=null}if(W&&W.code===c)W=null;wDrop(c);gDrop(c);if(JL&&JL.code===c)JL=null;delete LOBS[c];hostSave();ADM.code=null;go("adm")}
function drawHub(){const b=$("hubBody");b.innerHTML="";
  const hs=Store.lsGet("-hostsave",{}),old=Object.keys(hs).filter(c=>!LOBS[c]);
  old.forEach(c=>b.append(h("div",{className:"panel",style:"margin-bottom:14px"},h("h2",{textContent:"♻ Lobby "+c+" wiederherstellen"}),h("p",{className:"wtxt",textContent:GN[hs[c].game]+" · "+Object.keys(hs[c].members||{}).length+" Spieler. Spieler verbinden sich automatisch neu."+(hs[c].game!=="jeo"&&hs[c].status==="running"?((hs[c].game==="ww"?Store.lsGet("-wwsave",{})[c]:gLoad(c,hs[c].game))?" Die laufende "+GN[hs[c].game]+"-Runde wird fortgesetzt.":" Die "+GN[hs[c].game]+"-Runde muss neu gestartet werden."):"")}),h("div",{className:"picks"},h("button",{className:"good",textContent:"Wiederherstellen",onclick:()=>restoreHost(c)}),h("button",{className:"danger",textContent:"Verwerfen",onclick:()=>{const o=Store.lsGet("-hostsave",{});delete o[c];wDrop(c);gDrop(c);Store.lsSet("-hostsave",o);drawHub()}})))));
  const card=(ic,t,d,f)=>h("button",{className:"gcard",onclick:f},h("span",{className:"gi",textContent:ic,ariaHidden:"true"}),h("b",{textContent:t}),h("small",{textContent:d}));
  b.append(h("h2",{className:"sect",textContent:"Hauptspiel"}),h("div",{className:"hubg"},card("🎲","Würfelreise","Würfel-Brettspiel online: alle würfeln auf dem Handy, auf 🎯- und 📈-Feldern gibt es Minispiele. Wer zuerst das Ziel 🏰 erreicht, gewinnt.",()=>admCreate("wr",8))));
  b.append(h("h2",{className:"sect",textContent:"An einem Gerät"}),h("div",{className:"hubg"},
    card("🎯","Jeopardy","Quiz mit Kategorien, Teams, Timer und Finale an einem Bildschirm.",()=>go("jeo")),
    card("📈","Higher or Lower","Zahlenstrahl: Karten einsortieren, 3 Leben pro Team, Punkte pro Strahl.",()=>{HL=null;go("hl")}),
    card("🐺","Werwolf","Ohne Spielleiter: Rollen geheim weitergeben, nachts ist das Gerät der Erzähler.",()=>{if(W&&!W.loc&&W.started&&!W.over)return ask("Gerade läuft eine Online-Werwolf-Runde. Beende sie zuerst.",{alert:1});if(!(W&&W.loc&&!W.over))W=null;WSET=true;go("ww")})));
  b.append(h("h2",{className:"sect",textContent:"Online mit Handys"}),h("div",{className:"hubg"},
    card("🛠","Spiel leiten","Lobby für Würfelreise, Jeopardy, Werwolf oder Higher or Lower erstellen und Freunde einladen. Du bist Spielleiter und siehst alles.",()=>admOpen(null)),
    card("🎮","Mitspielen","Mit Einladungscode oder Link einer Lobby beitreten. Rolle und Aktionen erscheinen auf deinem Gerät.",()=>go("pl"))));
  b.append(h("h2",{className:"sect",textContent:"Mehr"}),h("div",{className:"tools"},h("button",{textContent:"✏️ Fragensets bearbeiten",onclick:()=>{go("jeo");view("editor")}}),h("button",{textContent:"📊 Erfolge & Statistik",onclick:showStats})))}
/* ---- Spieler ---- */
function leaveNet(keepMsg){if(NETC){try{NETC.close()}catch(e){}}NETC=null;NETST="";PCODE=null;IBV=null;if(!keepMsg)PM.jm=""}
const plSend=o=>NETC?NETC.send(o):false;
const plAct=o=>plSend(Object.assign({t:"act"},o));
function plMsg(d){if(!d||d.t!=="state"||!d.s||typeof d.s!=="object")return;IBV=d.s;if(IBV.stat&&IBV.stat.until)IBV.stat.until=Date.now()+IBV.stat.until*1000;
  if(!IBV.lob&&IBV.msg){PM.jm=IBV.msg;const keep=IBV.msg;leaveNet(true);PM.jm=keep}
  if(IBV&&IBV.end&&IBV.end.me)recordLocal(IBV.end.me);if(IBV&&IBV.jeo&&IBV.jeo.ph==="end"&&IBV.jeo.me)recordLocal(IBV.jeo.me);if(IBV&&IBV.hl&&IBV.hl.ph==="end"&&IBV.hl.me2)recordLocal(IBV.hl.me2);if(IBV&&IBV.wr&&IBV.wr.end&&IBV.wr.end.me)recordLocal(IBV.wr.end.me);
  if(IBV&&IBV.log&&IBV.log.length&&IBV.log[0]!==plMsg.l){plMsg.l=IBV.log[0]}
  plDraw()}
function plJoin(code){code=normCode(code);if(!/^[A-Z0-9]{4,8}$/.test(code)){PM.jm="Bitte einen gültigen Code eingeben.";return plDraw()}
  const p=PRF();if(!p){PM.jm="Lege zuerst dein Profil an.";return plDraw()}
  leaveNet(false);PCODE=code;PM.jm="";
  NETC=Net.join(code,{pid:GID,onMsg:plMsg,onOpen:()=>{const q=PRF()||p;plSend({t:"join",name:q.name,av:q.av,col:q.col})},onStatus:s=>{NETST=s;plDraw()},onDiag:d=>{PM.diag=d;plDraw()}});plDraw()}
async function plManual(offer){const p=PRF();if(!p){PM.jm="Lege zuerst dein Profil an.";return plDraw()}
  try{leaveNet(false);PM.jm="";const R=await Net.joinManual(offer,{pid:GID,onMsg:plMsg,onOpen:()=>{plSend({t:"join",name:p.name,av:p.av,col:p.col})},onStatus:s=>{NETST=s;plDraw()}});NETC=R;PM.answer=R.answer;NETST="manual";plDraw()}
  catch(e){PM.jm="Der Text vom Spielleiter ist ungültig oder wird nicht unterstützt.";plDraw()}}
function tryPre(){if(PRE&&!PRE.done&&PRF()){PRE.done=1;plJoin(PRE.code)}}
const NS={connecting:"🟡 Verbinde …",online:"🟢 Verbunden",retry:"🟡 Verbindung unterbrochen – versuche es erneut …",nohost:"🔴 Spielleiter nicht gefunden (Code prüfen oder Spielleiter muss online sein) – versuche weiter …",nopeerjs:"🔴 Verbindungs-Bibliothek fehlt",closed:"⚪ Getrennt",manual:"🟡 Warte auf den Spielleiter …"};
function plDraw(){if($("pl").hidden)return;const b=$("plBody");b.innerHTML="";const pr=PRF();
  if(!pr||PM.edit)return plProfile(b);
  b.append(h("div",{className:"panel"},h("h2",{textContent:pr.av+" "+pr.name}),h("div",{className:"picks"},h("button",{textContent:"✏️ Profil",onclick:()=>{PM.edit=1;plDraw()}}),h("button",{textContent:"📊 Erfolge & Historie",onclick:showStats}))));
  const lob=IBV&&IBV.lob;if(PCODE||NETC)b.append(h("p",{className:"hint",textContent:(NS[NETST]||"")+(NETST!=="online"&&PM.diag?"\n"+PM.diag:"")}));
  if(!lob)return plJoinForm(b);plLobby(b,lob)}
function plProfile(b){const pr=PRF();PM.av=PM.av||(pr&&pr.av)||AVS[0];PM.col=PM.col||(pr&&pr.col)||COLS[1];
  const inp=h("input",{className:"cname",maxLength:20,placeholder:"Benutzername",value:PM.nd!=null?PM.nd:(pr?pr.name:"")});inp.setAttribute("aria-label","Benutzername");inp.oninput=()=>{PM.nd=inp.value};
  const c=h("div",{className:"panel"},h("h2",{textContent:pr?"Profil bearbeiten":"Profil anlegen"}),h("p",{className:"wtxt",textContent:"Dein Profil wird nur in diesem Browser gespeichert."}),inp,h("p",{className:"wtxt",textContent:"Avatar und Farbe:"}),
    h("div",{className:"picks"},...AVS.map(a=>h("button",{textContent:a,className:a===PM.av?"sel":"",onclick:()=>{PM.av=a;plDraw()}}))),
    h("div",{className:"picks"},...COLS.map(k=>{const x=h("button",{className:"sw"+(k===PM.col?" sel":""),style:"background:"+k,onclick:()=>{PM.col=k;plDraw()}});x.setAttribute("aria-label","Farbe wählen");return x})),
    h("p",{className:"wtxt",textContent:PM.msg||""}),
    h("button",{textContent:"💾 Speichern",onclick:()=>{const n=clean(inp.value||"",20);if(n.length<2){PM.msg="Der Benutzername braucht mindestens 2 Zeichen.";return plDraw()}
      if(!Store.lsSet("-profile",{name:n,av:PM.av,col:PM.col})){PM.msg="Speichern fehlgeschlagen (Speicher voll oder gesperrt).";return plDraw()}PM={jm:PM.jm};plDraw();tryPre()}}));
  if(pr)c.append(h("button",{textContent:"Abbrechen",onclick:()=>{PM={jm:PM.jm};plDraw()}}));b.append(c)}
function plJoinForm(b){const inp=h("input",{className:"cname",maxLength:8,placeholder:"Einladungscode",value:PM.code||(PRE?PRE.code:"")});inp.setAttribute("aria-label","Einladungscode");inp.oninput=()=>{const c=normCode(inp.value);if(c!==inp.value)inp.value=c;PM.code=c};
  const p=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"🎟 Lobby beitreten"}),inp,h("p",{className:"wtxt",textContent:PM.jm||""}),h("button",{textContent:"Beitreten",onclick:()=>plJoin(inp.value)}),
    h("button",{textContent:PM.manual?"Manuellen Beitritt ausblenden":"Ohne Vermittler beitreten (manuell)",onclick:()=>{PM.manual=!PM.manual;plDraw()}}));
  if(PM.manual){const off=h("textarea",{className:"cname",rows:3,placeholder:"Text vom Spielleiter hier einfügen"});off.setAttribute("aria-label","Text vom Spielleiter");
    p.append(h("p",{className:"wtxt",textContent:"1. Füge den Text des Spielleiters ein und erzeuge deine Antwort. 2. Schicke die Antwort an den Spielleiter."}),off,h("button",{textContent:"Antwort erzeugen",onclick:()=>plManual(off.value)}));
    if(PM.answer)p.append(h("textarea",{className:"cname",rows:3,readOnly:true,value:PM.answer}),h("button",{textContent:"📋 Antwort kopieren",onclick:()=>cp(PM.answer)}))}
  b.append(p)}
function plLobby(b,lob){b.append(h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:GN[lob.game]+" · Lobby "+lob.code}),
  h("p",{className:"wtxt",textContent:lob.status==="open"?"Warte, bis der Spielleiter das Spiel startet.":lob.status==="running"?"Das Spiel läuft.":""}),chipsEl(lob.members),
  h("button",{className:"danger",textContent:"Lobby verlassen",onclick:async()=>{if(await ask("Lobby wirklich verlassen?")){plSend({t:"leave"});setTimeout(()=>{leaveNet(false);plDraw()},150)}}})));
  lob.game==="ww"?plWW(b):lob.game==="hl"?plHL(b):lob.game==="wr"?plWR(b):plJeo(b)}
function plWW(b){const x=IBV;if(!x.role)return;const r=x.role,st=x.stat,out=st&&!st.alive.includes(r.n),ri=RI[r.role]||["❔","#222"];
  document.body.classList.toggle("wnight",!!st&&st.ph==="Nacht");document.body.classList.toggle("wday",!st||st.ph!=="Nacht");
  const c=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"Deine Rolle"}),h("button",{textContent:PM.show?"Rolle verbergen":"Rolle ansehen",onclick:()=>{PM.show=!PM.show;plDraw()}}));
  if(PM.show){const rc=h("div",{className:"rcard"},h("div",{className:"ri",textContent:ri[0]}),h("div",{},h("b",{textContent:r.role}),h("span",{textContent:r.txt+((r.mates||[]).length?"\nMit-Werwölfe: "+r.mates.join(", "):"")})));rc.style.setProperty("--rc",ri[1]);rc.style.whiteSpace="pre-line";c.append(rc)}
  if(st&&st.paused)c.append(h("p",{className:"timer",textContent:"⏸ Pause"}));
  if(st&&st.until&&st.until>Date.now()-60000)c.append(h("div",{className:"timer",id:"plTimer"}));
  if(st&&st.mayor)c.append(h("p",{className:"wtxt",textContent:"🎖️ Bürgermeister: "+st.mayor}));
  if(x.end)c.append(h("h2",{textContent:x.end.txt}),h("p",{className:"wtxt",textContent:(x.end.roles||[]).join("\n")}));
  else if(x.ask&&!out&&!(st&&st.paused))c.append(h("h2",{textContent:x.ask.title}),h("p",{className:"wtxt",textContent:x.ask.txt||""}),h("div",{className:"picks"},...x.ask.opts.map((o,i)=>h("button",{textContent:o,onclick:()=>plAct({k:"act",id:x.ask.id,i})}))));
  else c.append(h("p",{className:"wtxt",textContent:(out?"Du bist ausgeschieden.\n":"")+(st?(st.ph==="Nacht"?"🌙 Es ist Nacht. Schließe die Augen.":"☀️ Es ist Tag."):"")+"\nLebend: "+(st?st.alive.join(", "):"–")}));
  if((x.log||[]).length)c.append(h("p",{className:"wtxt",textContent:x.log.join("\n")}));
  if(out&&!x.end){c.append(h("h2",{textContent:"💬 Totenchat"}),h("div",{className:"chat",style:"white-space:pre-line",textContent:(x.chat||[]).map(m=>m.n+": "+m.t).join("\n")||"Nur Ausgeschiedene sehen diesen Chat."}));
    const ci=h("input",{className:"cname",maxLength:140,placeholder:"Nachricht an die anderen Toten",value:PM.ct||""});ci.setAttribute("aria-label","Chat-Nachricht");ci.oninput=()=>{PM.ct=ci.value};
    const send=()=>{const t=ci.value.trim();if(t){plAct({k:"chat",text:t});PM.ct="";ci.value=""}};ci.onkeydown=e=>{if(e.key==="Enter")send()};c.append(ci,h("button",{textContent:"Senden",onclick:send}))}
  b.append(c)}
setInterval(()=>{const e=$("plTimer");if(e&&IBV&&IBV.stat&&IBV.stat.until){const s=Math.max(0,Math.round((IBV.stat.until-Date.now())/1000));e.textContent="⏳ "+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+(s===0?" – Zeit um!":"")}},1000);
function plJeo(b){const j=IBV.jeo;if(!j)return;const c=h("div",{className:"panel",style:"margin-top:16px"},h("h2",{textContent:"Punktestand"}),h("p",{className:"wtxt",textContent:(j.teams||[]).map((t,i)=>(i===j.my?"▶ ":"")+t.n+": "+t.s).join("\n")}));
  if(["q","lock","rev"].includes(j.ph)){c.append(h("h2",{textContent:j.cat+" · "+j.val}),h("p",{className:"wtxt",textContent:j.q||""}));
    if(j.img&&/^data:image\//.test(j.img)){const im=h("img",{src:j.img,alt:"Bild zur Frage"});im.style.cssText="max-width:100%;max-height:220px;display:block;margin:8px auto";c.append(im)}
    if(j.tts)c.append(h("button",{textContent:"🔊 Anhören",onclick:()=>playAudio(j.tts)}));
    if(j.ty==="mc"&&j.opts&&j.ph==="q")j.opts.forEach((o,i)=>c.append(h("button",{className:PM.pk===j.cid+":"+i?"sel":"",textContent:String.fromCharCode(65+i)+") "+o,onclick:()=>{PM.pk=j.cid+":"+i;plAct({k:"pick",cid:j.cid,i});plDraw()}})));
    else if(j.ty==="est"&&j.ph==="q"){const ei=h("input",{className:"cname",inputMode:"decimal",placeholder:"Deine Schätzung (Zahl)",value:PM.ev&&PM.ev[0]===j.cid?PM.ev[1]:""});ei.setAttribute("aria-label","Schätzung");ei.oninput=()=>{PM.ev=[j.cid,ei.value]};
      c.append(ei,h("button",{textContent:PM.es===j.cid?"✅ Gesendet (nochmal senden)":"📨 Senden",onclick:()=>{const v=parseFloat(String(ei.value).replace(",","."));if(isFinite(v)){plAct({k:"est",cid:j.cid,v});PM.es=j.cid;plDraw()}}}))}
    if(j.ph==="rev"&&j.mine){const m=j.mine;c.append(h("p",{className:"wtxt",textContent:m.k==="mc"?(m.pick==null?"Du hast nicht geantwortet.":(m.ok?"✅ Richtig! ":"❌ Leider falsch. ")+"Deine Wahl: "+(j.opts[m.pick]||"?")):(m.v==null?"Du hast nicht getippt.":"Dein Tipp: "+m.v)}))}
    if(j.ph==="q"&&!j.nb&&!j.ty)c.append(h("button",{textContent:PM.buzzed===j.cid?"✅ Gebuzzert":"🔔 BUZZER",disabled:PM.buzzed===j.cid,onclick:()=>{PM.buzzed=j.cid;plAct({k:"buzz",cid:j.cid});plDraw()}}));
    if(j.ph==="lock")c.append(h("p",{className:"wtxt",textContent:"🔔 "+j.by+" antwortet!"}));if(j.ph==="rev")c.append(h("h2",{textContent:"Antwort: "+j.a}))}
  if(j.ph==="end")c.append(h("h2",{textContent:"🏆 "+j.by+" gewinnt!"}));b.append(c)}

/* ===== Navigation, Daten & Speicher ===== */
function go(s){if(s!=="ww"&&s!=="pl")document.body.classList.remove("wnight","wday");["hub","adm","ww","pl","hl","wr"].forEach(i=>$(i).hidden=i!==s);$("jhead").hidden=s!=="jeo";
  if(s==="jeo"){view("game");jeoUI()}else $("game").hidden=$("editor").hidden=true;
  if(s==="hub")drawHub();if(s==="adm")admDraw();if(s==="pl")plDraw();if(s==="hl")hlDraw();if(s==="wr")wrDraw();
  if(s==="ww"){if(W&&W.last)paint(W.last);else if(WSET)wlDraw();else{go("adm");return}}window.scrollTo(0,0)}
const dl=(name,txt)=>{const a=h("a",{href:URL.createObjectURL(new Blob([txt],{type:"application/json"})),download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const mb=n=>n==null?"?":(n/1048576).toFixed(1)+" MB";
async function drawStorage(){const s=await Store.status(),lb=Store.lsGet("-lastbackup",0),e=$("stBox");
  e.textContent="Speicher: "+mb(s.usage)+" von ca. "+mb(s.quota)+" belegt · "+(s.persistent===true?"dauerhaft gesichert":s.persistent===false?"Browser darf bei Platzmangel löschen":"Status unbekannt")+(s.ok===false?" · ⚠ letzter Schreibversuch fehlgeschlagen":"")+"\n"+(lb?"Letztes Backup: "+new Date(lb).toLocaleString("de-DE")+(Date.now()-lb>2592e6?" (älter als 30 Tage – bitte neues Backup!)":""):"Noch kein Backup erstellt. Lege regelmäßig eins an.")}
async function doExport(){try{const o=await Store.exportAll(true);dl("spielebox-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(o));Store.lsSet("-lastbackup",Date.now());toast("Backup gespeichert");drawStorage()}catch(e){ask("Export fehlgeschlagen: "+(e&&e.message||e),{alert:1})}}
$("impb").onclick=()=>$("impf").click();
$("impf").onchange=async()=>{const f=$("impf").files[0];$("impf").value="";if(!f)return;if(f.size>LIMS.backup)return ask("Die Sicherung ist zu groß (höchstens 300 MB).",{alert:1});
  try{const o=JSON.parse(await f.text());if(!o||o.app!=="spielebox")throw new Error("Das ist keine Spielebox-Sicherung.");
    if(!await ask("Sicherung einlesen? Gleiche Daten in diesem Browser (Fragensets, Profil, Statistik) werden überschrieben."))return;
    await Store.importAll(o);toast("Import fertig – lade neu …");setTimeout(()=>location.reload(),700)}catch(e){ask("Import fehlgeschlagen: "+(e&&e.message||"Datei ungültig"),{alert:1})}};
const TU=()=>Store.lsGet("-turn",{});Net.setTurn(TU());
$("turnSave").onclick=()=>{const o={urls:$("turnUrl").value.trim().slice(0,500),username:$("turnUser").value.trim().slice(0,200),credential:$("turnPass").value.slice(0,200)};
  if(o.urls&&!o.urls.split(/[\s,]+/).filter(Boolean).every(u=>/^(stun|turns?):[^\s"'<>]+$/i.test(u)))return ask("Ungültige Server-Adresse. Erlaubt sind nur Adressen, die mit stun:, turn: oder turns: beginnen.",{alert:1});Store.lsSet("-turn",o);Net.setTurn(o);toast(o.urls?"TURN-Server gespeichert":"TURN-Server entfernt")};
(()=>{const o=TU();$("turnUrl").value=o.urls||"";$("turnUser").value=o.username||"";$("turnPass").value=o.credential||""})();
$("rstb").onclick=async()=>{if(!await ask("ALLE lokalen Daten dieser Spielebox löschen (Fragensets, Bilder, Audio, Profil, Statistik)? Das kann nicht rückgängig gemacht werden. Erstelle vorher ein Backup!"))return;
  if(await ask("Wirklich alles löschen?")){await Store.resetAll();location.hash="";location.reload()}};
document.querySelectorAll(".cfgb").forEach(b=>{const o=b.onclick;b.onclick=()=>{o&&o();drawStorage()}});
Store.setStatusHandler(ok=>{if(!ok)toast("⚠ Speichern nicht möglich (Speicher voll oder gesperrt)")});
window.addEventListener("beforeunload",e=>{if(Object.values(LOBS).some(L=>L.status==="running")||Object.keys(LOBS).length||W&&W.loc&&W.started&&!W.over){e.preventDefault();e.returnValue=""}});
window.addEventListener("online",()=>NETC&&NETST!=="online"&&plJoin(PCODE));
window.addEventListener("hashchange",()=>{const m=/^#j-([A-Za-z0-9]{4,8})$/.exec(location.hash);if(m){PRE={code:m[1].toUpperCase()};PM.code=PRE.code;go("pl");tryPre()}});

$("toHub").onclick=()=>JL?admOpen(JL.code):go("hub");$("wwMenu").onclick=$("admMenu").onclick=()=>go("hub");$("wwNew").onclick=()=>admOpen(W?W.code:null);
try{if(!localStorage.getItem(KEY+"-flags")){localStorage.setItem(KEY+"-flags","1");if(!Object.values(sets).some(c=>c.cats.some(k=>k.n==="Flaggen"))){cfg.cats.push(clone(DEF.cats.find(k=>k.n==="Flaggen")));if(cfg.rows<5)cfg.rows=5;fix();save()}}}catch(e){}
try{if(!localStorage.getItem(KEY+"-lang")){localStorage.setItem(KEY+"-lang","1");if(!Object.values(sets).some(c=>c.cats.some(k=>k.n==="Sprachen"))){cfg.cats.push(clone(DEF.cats.find(k=>k.n==="Sprachen")));if(cfg.rows<5)cfg.rows=5;fix();save()}}}catch(e){}
try{if(!localStorage.getItem(KEY+"-memes")){localStorage.setItem(KEY+"-memes","1");Object.values(sets).forEach(c=>{const i=c.cats.findIndex(k=>k.n==="Geschichte");if(i>=0)c.cats[i]=clone(DEF.cats.find(k=>k.n==="Deutsche Memes"))});fix();save()}}catch(e){}
applyUI();fix();drawBoard();drawTeams();go(PRE?"pl":"hub");tryPre();Store.persist();

try{if("serviceWorker" in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{})}catch(e){}
