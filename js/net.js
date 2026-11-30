/* Verbindungsschicht: WebRTC über PeerJS (Vermittler: PeerJS-Cloud) oder manuell per Copy-Paste.
   Der Host (Spielleiter) ist die Autorität. Nachrichten laufen Punkt-zu-Punkt, nie an alle. */
const Net=(()=>{
  const PREFIX="spielebox-",METERED=[{urls:"stun:stun.relay.metered.ca:80"},...["turn:global.relay.metered.ca:80","turn:global.relay.metered.ca:80?transport=tcp","turn:global.relay.metered.ca:443","turns:global.relay.metered.ca:443?transport=tcp"].map(u=>({urls:u,username:"e0b1ee828845f53027040313",credential:"ESfIpcbjS5Zv8uQ/"}))],
  BASE=[...METERED,{urls:"stun:stun.l.google.com:19302"},{urls:"stun:global.stun.twilio.com:3478"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],now=()=>Date.now();
  let EXTRA=[];const iceList=()=>[...EXTRA,...BASE],pcfg=()=>({config:{iceServers:iceList(),sdpSemantics:"unified-plan"}});
  /* optionale eigene TURN-Server (vom Nutzer in den Einstellungen eingetragen) */
  const setTurn=t=>{EXTRA=t&&t.urls?[{urls:String(t.urls).split(/[\s,]+/).filter(Boolean),username:t.username||undefined,credential:t.credential||undefined}]:[]};
  const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),dec=s=>JSON.parse(decodeURIComponent(escape(atob(String(s).trim()))));
  const desc=d=>({type:d.type,sdp:d.sdp});
  const gather=pc=>new Promise(res=>{if(pc.iceGatheringState==="complete")return res();const f=()=>{if(pc.iceGatheringState==="complete"){pc.removeEventListener("icegatheringstatechange",f);res()}};pc.addEventListener("icegatheringstatechange",f);setTimeout(res,5000)});
  /* DataChannel -> Objekt mit derselben Schnittstelle wie eine PeerJS-DataConnection */
  function chan(dc){const L={data:[],close:[],error:[],open:[]};
    const o={send:x=>dc.send(JSON.stringify(x)),close:()=>{try{dc.close()}catch(e){}},get open(){return dc.readyState==="open"},on:(ev,f)=>{(L[ev]=L[ev]||[]).push(f)}};
    dc.onmessage=e=>{if(typeof e.data!=="string"||e.data.length>MAXB)return;let d;try{d=JSON.parse(e.data)}catch(x){return}L.data.forEach(f=>f(d))};
    dc.onclose=()=>L.close.forEach(f=>f());dc.onerror=()=>L.error.forEach(f=>f());return o}
  const okPid=p=>typeof p==="string"&&/^[a-z0-9]{6,32}$/.test(p);
  /* Schutz für den Host: Ratelimit pro Verbindung (Token-Bucket), Größenlimit, Anmeldefrist, Verbindungs-Obergrenze */
  const LIM={rate:20,burst:40,flood:100,floodWin:10000,maxBytes:8192,helloMs:30000,maxConns:60};const MAXB=LIM.maxBytes*4;
  const tooBig=d=>{try{return JSON.stringify(d).length>LIM.maxBytes}catch(x){return true}};

  /* ---------- Host ---------- */
  function host(code,cb,opt){return new Promise((resolve,reject)=>{
    const off=!!(opt&&opt.offline);
    if(!off&&typeof Peer==="undefined")return reject({type:"no-peerjs"});
    const peer=off?{on(){},destroy(){},reconnect(){}}:new Peer(PREFIX+code.toLowerCase(),pcfg()),conns=new Map();let opened=false,closed=false;
    const H={code,
      send(pid,obj){const e=conns.get(pid);if(e&&e.ok){try{e.c.send(obj);return true}catch(x){}}return false},
      online:pid=>{const e=conns.get(pid);return !!(e&&e.ok)},
      kick(pid){const e=conns.get(pid);if(e){e.ok=false;conns.delete(pid);try{e.c.close()}catch(x){}}},
      close(){closed=true;clearInterval(sweep);conns.forEach(e=>{try{e.c.close()}catch(x){}});try{peer.destroy()}catch(x){}},
      async manualOffer(){const pc=new RTCPeerConnection({iceServers:iceList()}),dc=pc.createDataChannel("spielebox");attach(chan(dc),true);
        await pc.setLocalDescription(await pc.createOffer());await gather(pc);
        return {offer:enc(desc(pc.localDescription)),accept:async a=>{await pc.setRemoteDescription(dec(a))}}}};
    const raw=new Set();
    function attach(c,manual){let pid=null,tok=LIM.burst,tt=now(),drops=0,dw=now();
      if(raw.size>=LIM.maxConns){try{c.close()}catch(x){}return}
      raw.add(c);const hto=manual?0:setTimeout(()=>{if(!pid){raw.delete(c);try{c.close()}catch(x){}}},LIM.helloMs);
      c.on("data",d=>{const t=now();tok=Math.min(LIM.burst,tok+(t-tt)*LIM.rate/1000);tt=t;
        if(tok<1){if(t-dw>LIM.floodWin){dw=t;drops=0}if(++drops>LIM.flood){gone();try{c.close()}catch(x){}}return}
        tok--;
        if(!d||typeof d!=="object"||Array.isArray(d)||typeof d.t!=="string"||tooBig(d))return;
        if(!pid){if(d.t==="hello"&&okPid(d.pid)){clearTimeout(hto);pid=d.pid;const old=conns.get(pid);if(old&&old.c!==c){try{old.c.close()}catch(x){}}conns.set(pid,{c,ok:true,last:now()});cb.onStatus&&cb.onStatus(pid,true);cb.onMsg(pid,{t:"hello"})}return}
        const e=conns.get(pid);if(!e||e.c!==c)return;e.last=now();
        if(d.t==="ping"){try{c.send({t:"pong"})}catch(x){}return}
        cb.onMsg(pid,d)});
      function gone(){raw.delete(c);clearTimeout(hto);if(!pid)return;const e=conns.get(pid);if(e&&e.c===c&&e.ok){e.ok=false;cb.onStatus&&cb.onStatus(pid,false)}}
      c.on("close",gone);c.on("error",gone)}
    peer.on("connection",c=>attach(c));
    peer.on("open",()=>{opened=true;cb.onBroker&&cb.onBroker(true);resolve(H)});
    peer.on("error",e=>{if(!opened){try{peer.destroy()}catch(x){}reject(e)}else cb.onError&&cb.onError(e)});
    peer.on("disconnected",()=>{if(!closed&&opened){cb.onBroker&&cb.onBroker(false);try{peer.reconnect()}catch(x){}}});
    const sweep=setInterval(()=>{conns.forEach((e,pid)=>{if(e.ok&&now()-e.last>15000){e.ok=false;try{e.c.close()}catch(x){}cb.onStatus&&cb.onStatus(pid,false)}})},5000);
    if(off){opened=true;resolve(H)}
  })}

  /* ---------- Client (Spieler) ---------- */
  function join(code,cb){let peer=null,conn=null,want=true,tries=0,last=now(),timer=null;
    const C={send(o){try{if(conn&&conn.open){conn.send(o);return true}}catch(x){}return false},
      close(){want=false;clearInterval(hb);clearTimeout(timer);try{conn&&conn.close()}catch(x){}try{peer&&peer.destroy()}catch(x){}cb.onStatus("closed")}};
    const retry=()=>{if(!want)return;cb.onStatus("retry");clearTimeout(timer);timer=setTimeout(go,Math.min(10000,1500*Math.pow(1.6,tries++)))};
    function run(){const c=peer.connect(PREFIX+code.toLowerCase(),{reliable:true});conn=c;
      const to=setTimeout(()=>{if(conn===c&&!c.open){cb.onDiag&&cb.onDiag("❌ Direktverbindung zum Spielleiter gescheitert (Netzwerk blockiert WebRTC, kein Relay erreichbar). Probiere anderes Netz/mobile Daten oder trage einen TURN-Server ein (⚙).");try{c.close()}catch(x){}retry()}},25000);
      const pc=c.peerConnection;if(pc&&cb.onDiag){pc.addEventListener("iceconnectionstatechange",()=>{if(!c.open)cb.onDiag("Verbindungsaufbau: "+pc.iceConnectionState)})}
      c.on("open",()=>{clearTimeout(to);tries=0;last=now();c.send({t:"hello",pid:cb.pid});cb.onStatus("online");cb.onDiag&&cb.onDiag("✔ Verbunden");cb.onOpen&&cb.onOpen()});
      c.on("data",d=>{last=now();if(d&&d.t==="pong")return;cb.onMsg(d)});
      const bad=()=>{clearTimeout(to);if(conn===c)retry()};c.on("close",bad);c.on("error",bad)}
    function go(){if(!want)return;cb.onStatus("connecting");try{conn&&conn.close()}catch(x){}
      if(peer&&peer.open&&!peer.destroyed)return run();
      try{peer&&peer.destroy()}catch(x){}
      if(typeof Peer==="undefined"){cb.onStatus("nopeerjs");return}
      cb.onDiag&&cb.onDiag("Vermittler (PeerJS-Cloud) wird kontaktiert …");peer=new Peer(undefined,pcfg());const pto=setTimeout(()=>{if(!peer.open)cb.onDiag&&cb.onDiag("❌ Vermittler nicht erreichbar (Netz/Firewall blockiert WebSocket zu PeerJS-Cloud?)")},10000);peer.on("open",()=>{clearTimeout(pto);cb.onDiag&&cb.onDiag("✔ Vermittler erreicht, suche Spielleiter …");run()});
      peer.on("error",e=>{if(e.type==="peer-unavailable"){cb.onStatus("nohost");cb.onDiag&&cb.onDiag("❌ Kein Spielleiter mit diesem Code online")}else cb.onDiag&&cb.onDiag("❌ Vermittler-Fehler: "+(e.type||e));retry()})}
    const hb=setInterval(()=>{if(!want)return;if(conn&&conn.open){if(now()-last>14000){try{conn.close()}catch(x){}retry();return}try{conn.send({t:"ping"})}catch(x){}}},4000);
    go();return C}

  async function joinManual(offer,cb){const pc=new RTCPeerConnection({iceServers:iceList()});let ch=null,last=now(),hb=null;
    pc.ondatachannel=e=>{const dc=e.channel;ch=chan(dc);
      const op=()=>{last=now();ch.send({t:"hello",pid:cb.pid});cb.onStatus("online");cb.onOpen&&cb.onOpen()};
      if(dc.readyState==="open")op();else dc.onopen=op;
      ch.on("data",d=>{last=now();if(d&&d.t==="pong")return;cb.onMsg(d)});
      ch.on("close",()=>{clearInterval(hb);cb.onStatus("closed")})};
    await pc.setRemoteDescription(dec(offer));await pc.setLocalDescription(await pc.createAnswer());await gather(pc);
    hb=setInterval(()=>{if(ch&&ch.open){if(now()-last>14000){ch.close();return}try{ch.send({t:"ping"})}catch(x){}}},4000);
    return {answer:enc(desc(pc.localDescription)),send(o){try{if(ch&&ch.open){ch.send(o);return true}}catch(x){}return false},close(){clearInterval(hb);try{ch&&ch.close()}catch(x){}try{pc.close()}catch(x){}}}}

  return {host,join,joinManual,enc,dec,setTurn,LIM};
})();
