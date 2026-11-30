/* ===== Werwolf an einem Gerät: ohne Spielleiter, das Gerät ist der Erzähler =====
   Nutzt die Werwolf-Logik aus app.js (wStart, wNight, wNext, wDay, wVote …) mit W.loc=true.
   Ablauf: Rollen reihum geheim ansehen → Nacht: Gerät liegt in der Mitte und ruft jede Rolle einzeln auf →
   Morgen: Geheimpost-Runde (nur wenn Mädchen, Urwolf oder Amor Nachrichten erzeugen können) → Tag: gemeinsam abstimmen. */
let WSET=false;
const WLK="-wwloc",WLDEF={names:"",cnt:{Werwolf:1,Urwolf:0,Seherin:1,Hexe:1,Jäger:0,Amor:0,Beschützer:0,Mädchen:0,Bürgermeister:0,Dieb:0},disc:0,tts:true};
function wlCfg(){const o=Store.lsGet(WLK,{})||{},c=JSON.parse(JSON.stringify(WLDEF));if(typeof o.names==="string")c.names=o.names.slice(0,1000);
  if(o.cnt&&typeof o.cnt==="object")for(const r in c.cnt){const n=o.cnt[r];if(Number.isInteger(n))c.cnt[r]=Math.max(0,Math.min(r==="Dieb"||r==="Bürgermeister"||r==="Amor"||r==="Urwolf"||r==="Mädchen"?1:8,n))}
  if([0,60,120,180,300].includes(o.disc))c.disc=o.disc;if(typeof o.tts==="boolean")c.tts=o.tts;return c}
const wlPut=c=>Store.lsSet(WLK,c);
const wlNames=t=>String(t||"").split(/[\n,;]+/).map(x=>clean(x,20)).filter(Boolean);
/* Ansage vorlesen (falls der Browser Sprachausgabe kann) */
function wlSay(t){if(!W||!W.tts)return;try{const s=window.speechSynthesis;if(!s||typeof SpeechSynthesisUtterance!=="function")return;if(s.cancel)s.cancel();
  const u=new SpeechSynthesisUtterance(String(t).replace(/[^\p{L}\p{N}\s.,!?:;()–-]/gu,"").replace(/\s+/g," ").trim());u.lang="de-DE";s.speak(u)}catch(e){}}

/* ---- Einstellungen vor dem Spiel ---- */
function wlDraw(){W=null;document.body.classList.remove("wnight","wday");$("wwNew").hidden=true;const c=wlCfg(),b=wwClear();
  const ta=h("textarea",{rows:8,style:"width:100%;box-sizing:border-box",value:c.names,placeholder:"Anna\nBen\nCleo\nDavid\nEmil"});ta.setAttribute("aria-label","Namen der Mitspieler");
  const cntP=h("p",{className:"wtxt",style:"font-size:21px;margin:8px 0 0"}),upd=()=>{const N=wlNames(ta.value).length,s=Object.values(c.cnt).reduce((a,x)=>a+x,0);cntP.textContent=N+" Spieler · "+s+" Sonderrollen · "+Math.max(0,N-s)+" Dorfbewohner"};
  ta.oninput=()=>{c.names=ta.value;wlPut(c);upd()};
  const roles=h("div",{});const rr=()=>{roles.innerHTML="";Object.keys(c.cnt).forEach(r=>{const mk=(d,t)=>h("button",{textContent:t,ariaLabel:r+" "+(d>0?"mehr":"weniger"),onclick:()=>{c.cnt[r]=Math.max(0,c.cnt[r]+d);wlPut(c);rr();upd()}});
    roles.append(h("div",{className:"wrow"},h("span",{textContent:rIco(r)+" "+r,title:WR[r]}),mk(-1,"−"),h("b",{textContent:c.cnt[r]}),mk(1,"+")))})};rr();
  const ds=h("select",{});ds.setAttribute("aria-label","Diskussionszeit");[[0,"ohne Timer"],[60,"1 Minute"],[120,"2 Minuten"],[180,"3 Minuten"],[300,"5 Minuten"]].forEach(([v,t])=>ds.append(h("option",{value:v,textContent:t,selected:v===c.disc})));ds.onchange=()=>{c.disc=+ds.value;wlPut(c)};
  const tt=h("input",{type:"checkbox",checked:c.tts});tt.onchange=()=>{c.tts=tt.checked;wlPut(c)};
  b.append(h("div",{className:"panel"},h("h2",{textContent:"🐺 Werwolf an einem Gerät"}),
    h("p",{className:"wtxt",textContent:"Ohne Spielleiter: Das Gerät verteilt die Rollen und ist nachts der Erzähler. Ihr gebt es weiter und legt es nachts in die Mitte.\nNamen (einer pro Zeile, 4 bis 20 Spieler):"}),ta,cntP));
  b.append(h("div",{className:"panel",style:"margin-top:14px"},h("h2",{textContent:"Rollen"}),roles,
    h("div",{className:"wrow"},h("span",{textContent:"⏳ Diskussionszeit"}),ds),
    h("label",{className:"wrow"},tt,h("span",{textContent:"🔊 Ansagen vorlesen"}))));
  b.append(h("div",{className:"picks",style:"margin-top:14px"},h("button",{className:"good",textContent:"▶ Spiel starten",onclick:()=>wlStart(wlCfg())})));upd()}

function wlStart(c){const ns=wlNames(c.names),N=ns.length,s=Object.values(c.cnt).reduce((a,x)=>a+x,0),lc=ns.map(x=>x.toLowerCase());
  const bad=N<4?"Es braucht mindestens 4 Spieler.":N>20?"Höchstens 20 Spieler.":lc.some((x,i)=>lc.indexOf(x)!==i)?"Jeder Name darf nur einmal vorkommen.":c.cnt.Werwolf<1?"Es braucht mindestens einen Werwolf.":s>N?"Es gibt mehr Sonderrollen ("+s+") als Spieler ("+N+").":"";
  if(bad)return ask(bad,{alert:1});
  wc.cnt=JSON.parse(JSON.stringify(c.cnt));
  W={p:ns.map(n=>({n,r:null,alive:true})),night:1,heal:true,poison:true,lov:[],i:0,show:false,h:[],dev:{},aid:0,room:false,loc:true,code:null,started:false,disc:c.disc|0,tts:!!c.tts,mail:{},notes:{},log:[],post:c.cnt.Mädchen>0||c.cnt.Urwolf>0};
  wStart();if(!W.started){W=null;return}go("ww")}

/* ---- Gerät reihum weitergeben: jede Person sieht nur ihren eigenen Bildschirm ---- */
function wlPass(ps,title,body,done,i=0){if(i>=ps.length)return done();const p=ps[i],nx=()=>wlPass(ps,title,body,done,i+1);
  paint({title,text:"Gib das Gerät an "+p.n+".\nNur "+p.n+" schaut auf den Bildschirm."+(ps.length>1?" ("+(i+1)+" von "+ps.length+")":""),pass:1,
    btns:[{label:"🙈 Ich bin "+p.n+" – zeigen",cb:()=>paint({title,text:body(p),pass:1,btns:[{label:i+1<ps.length?"Verbergen und weitergeben":"Verbergen",cb:nx}]})}]})}
function wlRole(p){const mates=isWolf(p)?W.p.filter(x=>x!==p&&isWolf(x)).map(x=>x.n+(x.alive?"":" †")):[],lv=W.lov.includes(p)?W.lov.find(x=>x!==p):null,nt=W.notes[p.n]||[];
  return p.n+", du bist: "+rIco(p.r)+" "+p.r+(p.inf?" (infiziert: du gehörst jetzt zu den Werwölfen)":"")+(p.alive?"":" · tot")+"\n"+(WR[p.r]||"")+
    (isWolf(p)?"\n🐺 Dein Rudel: "+(mates.length?mates.join(", "):"du bist allein"):"")+(lv?"\n💘 Verliebt in "+lv.n:"")+(nt.length?"\n\nDeine Notizen:\n"+nt.slice(-6).join("\n"):"")}
function wlReveal(){wlPass(W.p,"Rollen verteilen",wlRole,()=>{const m=mayorName();
  const nx=()=>paint({title:"Bereit?",text:"Alle kennen ihre Rolle. Legt das Gerät in die Mitte. Wer nachts aufgerufen wird, nimmt es sich, alle anderen halten die Augen zu.",btns:[{label:"🌙 Die erste Nacht beginnt",cb:wNight}]});
  m?paint({title:"Bürgermeister",text:"🎖️ "+m+" ist Bürgermeister. Diese Stimme zählt bei Abstimmungen doppelt.",btns:[{label:"Weiter",cb:nx}]}):nx()})}

/* ---- Nacht: das Gerät ruft eine Rolle nach der anderen auf ---- */
function wlIntro(){const t="Die Nacht bricht herein. Alle schließen die Augen. Das Gerät liegt in der Mitte.";paint({title:"Nacht "+W.night,text:t,btns:[{label:"🌙 Alle Augen zu – los",cb:wNext}]});wlSay(t)}
function wlCall(role,go){const t=role==="Werwolf"?"Alle schließen die Augen. Werwölfe, wacht auf! Nehmt das Gerät und einigt euch lautlos auf ein Opfer.":
    role==="Urwolf"?"Alle schließen die Augen. Urwolf, wach auf und nimm das Gerät.":"Alle schließen die Augen. "+role+", wach auf und nimm das Gerät.";
  paint({title:"Nacht "+W.night+" · "+role,text:rIco(role)+" "+t,btns:[{label:"👁 Ich bin wach",cb:go}]});wlSay(t)}
function wlSleep(go){const t="Fertig. Lege das Gerät zurück in die Mitte und schließe die Augen.";paint({title:"Nacht "+W.night,text:"😴 "+t,btns:[{label:"Augen zu – weiter",cb:go}]});wlSay("Schlaf wieder ein.")}

/* ---- Morgen: Geheimpost ---- */
const wlNeedPost=()=>W.post||W.night===1&&W.lov.length>0;
function wlPost(ps,done){const t="Guten Morgen! Bevor ihr die Augen öffnet: Das Gerät geht reihum, jede Person liest ihre geheime Nachricht. Alle bekommen das gleiche Fenster, die Runde verrät also nichts.";
  paint({title:"Tag "+W.night+" · Geheimpost",text:t,btns:[{label:"✉ Geheimpost starten",cb:()=>wlPass(ps,"Tag "+W.night+" · Geheimpost",p=>{const m=W.mail[p.n]||[];W.mail[p.n]=[];
    return m.length?m.map(x=>"✉ "+x).join("\n")+(p.inf&&isWolf(p)?"\n🐺 Dein Rudel: "+W.p.filter(x=>x!==p&&isWolf(x)&&x.alive).map(x=>x.n).join(", "):""):"Nichts Neues für dich."},done)}]});wlSay("Guten Morgen. Zuerst die Geheimpost.")}
function wlInfo(p,t){if(/^Du bist gestorben|^Der Spielleiter/.test(t))return;(W.mail[p.n]=W.mail[p.n]||[]).push(t);(W.notes[p.n]=W.notes[p.n]||[]).push("Nacht "+W.night+": "+t)}

/* ---- Werkzeuge unter jedem Bildschirm: Rolle nachsehen, Spiel abbrechen ---- */
function wlTools(b,v){const nt=/^Nacht/.test(v.title||"");const r=h("div",{className:"picks",style:"margin-top:14px"});
  if(!nt&&!v.pass&&W.started)r.append(h("button",{textContent:"🔒 Rolle nachsehen",onclick:()=>paint({title:"Rolle nachsehen",text:"Wer möchte geheim die eigene Rolle sehen?",pass:1,
    picks:W.p.map(p=>({label:p.n,cb:()=>wlPass([p],"Rolle nachsehen",wlRole,()=>paint(v))})),btns:[{label:"Zurück",cb:()=>paint(v)}]})}));
  r.append(h("button",{className:"danger",textContent:"🛑 Spiel abbrechen",onclick:async()=>{if(await ask("Diese Werwolf-Runde abbrechen? Alle Rollen werden aufgedeckt."))wEnd("Spiel abgebrochen")}}));b.append(r)}
