const K="gualco-turni-v1",TURNO=380,MIN={M:380,P:380,G:760,N:760};
const RATE=75,GMIN={M:360,P:360,G:720,N:720};function eur(m){return(m/60*RATE).toLocaleString("it-IT",{style:"currency",currency:"EUR"})}
const MESI=["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];
const GIORNI=["domenica","lunedì","martedì","mercoledì","giovedì","venerdì","sabato"];
const CODES=[["M","Mattino","Mattino","#F5CF3B","#1c1c1e","6h20"],["P","Pomeriggio","Pomer.","#EFA24B","#1c1c1e","6h20"],["G","Giorno","Giorno","#7CCB67","#10240a","12h40"],["N","Notte","Notte","#4169E8","#ffffff","12h40"],["R","Recupero ore","Recup.","#14B8A6","#ffffff","scala dal credito"],["F","Ferie","Ferie","#38BDF8","#072b3d","abbassa il monte ore"],["C","Riposo compensativo","Riposo","#A78BFA","#ffffff","scala dal credito"],["T","Formazione","Format.","#F472B6","#3d0820","1 turno"],["V","Visita medica","Visita","#94A3B8","#111111","abbassa il monte ore"],["S","Malattia","Malattia","#F87171","#3d0a0a","abbassa il monte ore"]];
const FIX=["0-1","0-6","3-25","4-1","5-2","7-15","10-1","11-8","11-25","11-26"];
const $=id=>document.getElementById(id);
let D={c:{},o:0,r:false};
try{const s=JSON.parse(localStorage.getItem(K)||"null");if(s&&s.c)D=Object.assign(D,s)}catch(e){}
/* ===== Sincronizzazione tra dispositivi (Cloudflare) ===== */
const PREV={},SYNC={on:true,busy:false,again:false,tm:0};
function SS(m,s){const a=$("ss"),d=$("sd");if(a)a.textContent=m;if(d)d.textContent=s||""}
function canon(o){return JSON.stringify(o,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,b)=>(a[b]=v[b],a),{}):v)}
function dayData(S,k){const o={c:(S.c&&S.c[k])||[],x:{},g:{}},p=k+"|";for(const q in(S.x||{}))if(q.startsWith(p))o.x[q.slice(p.length)]=S.x[q];for(const q in(S.g||{}))if(q.startsWith(p))o.g[q.slice(p.length)]=S.g[q];return o}
function putDay(S,k,o){S.c=S.c||{};S.x=S.x||{};S.g=S.g||{};const p=k+"|";for(const q of Object.keys(S.x))if(q.startsWith(p))delete S.x[q];for(const q of Object.keys(S.g))if(q.startsWith(p))delete S.g[q];if(o.c.length)S.c[k]=o.c.slice();else delete S.c[k];for(const q in o.x)S.x[p+q]=o.x[q];for(const q in o.g)S.g[p+q]=o.g[q]}
function days(S){const s=new Set(Object.keys(S.t||{}));for(const k in(S.c||{}))s.add(k);for(const m of[S.x,S.g])for(const q in(m||{}))s.add(q.split("|")[0]);return[...s]}
function stamp(){D.t=D.t||{};const now=Date.now();for(const k of days(D)){const g=JSON.stringify(dayData(D,k));if(PREV[k]===undefined){PREV[k]=g;if(!D.t[k])D.t[k]=now}else if(PREV[k]!==g){PREV[k]=g;D.t[k]=now}}
 if(PREV._o===undefined)PREV._o=D.o||0;if(PREV._o!==(D.o||0)){PREV._o=D.o||0;D.ot=now}}
function merge(L,R){const M=JSON.parse(JSON.stringify(L)),rt=R.t||{};M.t=M.t||{};
 for(const k of new Set([...days(L),...days(R)])){if((rt[k]||0)>(M.t[k]||0)){putDay(M,k,dayData(R,k));M.t[k]=rt[k]}}
 if((R.ot||0)>(M.ot||0)){M.o=R.o||0;M.ot=R.ot}
 return M}
async function sync(n){
 n=n||0;if(!SYNC.on)return;
 if(SYNC.busy){SYNC.again=true;return}
 SYNC.busy=true;SS("Sincronizzo…","☁︎ …");
 try{
  const H={};
  const r=await fetch("/api/data",{headers:H,cache:"no-store"});
  if(r.status==404||r.status==405){SYNC.on=false;SS("Sincronizzazione non disponibile su questo indirizzo: i dati restano sul dispositivo.","");throw 401}
  if(!r.ok)throw 0;
  const rev=r.headers.get("X-Rev")||"0",R=await r.json(),before=canon(D),M=merge(D,R),after=canon(M);
  D=M;for(const k of days(D))PREV[k]=JSON.stringify(dayData(D,k));PREV._o=D.o||0;
  try{localStorage.setItem(K,after)}catch(e){}
  if(after!==canon(R)){
   const p=await fetch("/api/data",{method:"PUT",headers:{...H,"Content-Type":"application/json","X-Base-Rev":rev},body:after});
   if(p.status==409){SYNC.busy=false;if(n<3)return sync(n+1);throw 0}
   if(!p.ok)throw 0}
  SS("Sincronizzato alle "+new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})+".","☁︎ ok");
  if(before!==after)render();
 }catch(e){if(e!==401)SS("Non riesco a sincronizzare: i dati restano sul dispositivo e riproverò.","☁︎ offline")}
 SYNC.busy=false;if(SYNC.again){SYNC.again=false;sync()}}
function save(){stamp();try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}if(SYNC.on){clearTimeout(SYNC.tm);SYNC.tm=setTimeout(sync,1200)}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
addEventListener("online",()=>sync());
setInterval(()=>{if(!document.hidden)sync()},60000);
let V=new Date();V.setDate(1);V.setHours(0,0,0,0);let sel=null;
function easterMon(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114,t=new Date(y,Math.floor(n/31)-1,n%31+2);return[t.getMonth(),t.getDate()]}
function off(dt){const y=dt.getFullYear(),m=dt.getMonth(),d=dt.getDate();if(dt.getDay()==0||FIX.includes(m+"-"+d))return true;const e=easterMon(y);return e[0]==m&&e[1]==d}
function key(dt){return dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(dt.getDate()).padStart(2,"0")}
function wkn(dt){const t=new Date(Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
function fm(v){const t=Math.abs(v),h=Math.floor(t/60),m=t%60;return h+"h"+(m?String(m).padStart(2,"0"):"")}
function sg(v){return(v<0?"−":"+")+fm(v)}
function pm(s){s=String(s).trim();const neg=/^[-−]/.test(s);const a=s.replace(/[-−+]/g,"").split(/[:.hH]/);const v=(+a[0]||0)*60+(+a[1]||0);return neg?-v:v}
function tn(v){if(!v)return"";const n=(Math.abs(v)/TURNO).toFixed(1).replace(".0","").replace(".",",");return"≈ "+n+(n=="1"?" turno":" turni")}
function bal(v){return v==0?"<b>in pari</b>":`<b class="${v<0?"ko":"ok"}">${v<0?"debito":"credito"} ${fm(v)}</b>`}
const ov=(k,c)=>D.x&&D.x[k+"|"+c]!=null?D.x[k+"|"+c]:null;
const gt=(k,c)=>!!(D.g&&D.g[k+"|"+c]);
function dd(k,c){return MIN[c]?(gt(k,c)?GMIN[c]:MIN[c]):TURNO}
function dur(k,c){const o=ov(k,c);return o!=null?o:dd(k,c)}
function hrs(c,w,k){if("FRCVS".includes(c))return 0;if(MIN[c])return gt(k,c)?0:dur(k,c);return w?dur(k,c):0}
function stat(y,m){let dov=0,fat=0,ded=0,gm=0,any=false;const n=new Date(y,m+1,0).getDate();
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d),w=!off(dt),v=D.c[key(dt)]||[];if(w&&!v.some(c=>"FVS".includes(c)))dov+=TURNO;if(v.length)any=true;v.forEach(c=>{const kk=key(dt);fat+=hrs(c,w,kk);if(c=="R")ded+=dur(kk,c);if(c=="C")ded+=TURNO;if(MIN[c]&&gt(kk,c))gm+=dur(kk,c)})}
 return{dov,fat,ded,gm,any}}
function riporto(y,m){let b=D.o||0;const ks=Object.keys(D.c).filter(k=>D.c[k].length).sort();if(!ks.length)return b;
 const p=ks[0].split("-");let yy=+p[0],mm=+p[1]-1;
 while(yy<y||(yy==y&&mm<m)){const s=stat(yy,mm);if(s.any)b+=s.fat-s.dov-s.ded;mm++;if(mm>11){mm=0;yy++}}
 return b}
function setg(c,on){D.g=D.g||{};const k=sel+"|"+c;if(D.x)delete D.x[k];if(on)D.g[k]=1;else delete D.g[k];save();render()}
function tog(c){const a=D.c[sel]||[],i=a.indexOf(c);if(i>=0&&MIN[c]&&!gt(sel,c)){setg(c,1);return}if(i>=0){if(D.x)delete D.x[sel+"|"+c];if(D.g)delete D.g[sel+"|"+c]}i<0?a.push(c):a.splice(i,1);a.length?D.c[sel]=a:delete D.c[sel];save();render()}
function gjx(dt,m,any,w,v){if(dt.getMonth()!=m||!any||!w||v.length)return false;const p=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()-1);return!(D.c[key(p)]||[]).includes("N")}
function setd(c,v){v=Math.max(0,Math.min(c=="T"?TURNO:1440,Math.round(v)||0));D.x=D.x||{};if(v==dd(sel,c))delete D.x[sel+"|"+c];else D.x[sel+"|"+c]=v;save();render()}
function adj(c,s){if(!s){if(D.x)delete D.x[sel+"|"+c];save();render()}else setd(c,dur(sel,c)+s)}
document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.d)setd(t.dataset.d,pm(t.value))});
function sheet(){const s=$("sh");
 if(!sel){s.classList.remove("on");document.body.classList.remove("so");return}
 const p=sel.split("-").map(Number),dt=new Date(p[0],p[1]-1,p[2]),v=D.c[sel]||[],w=!off(dt);let tot=0,gm=0;v.forEach(c=>{tot+=hrs(c,w,sel);if(MIN[c]&&gt(sel,c))gm+=dur(sel,c)});
 s.innerHTML=`<div class="sh1"><b>${GIORNI[dt.getDay()]} ${p[2]} ${MESI[p[1]-1].toLowerCase()}</b><button id="x">Chiudi</button></div>
<div class="mut">${w?"":"Domenica o festivo: ferie, malattia e visita non contano. "}${v.length?fm(tot)+" conteggiate":"Nessun turno"}${gm?" · gettone "+eur(gm):""}${v.some(c=>c=="R"||c=="C")?" · −"+fm((v.includes("R")?dur(sel,"R"):0)+(v.includes("C")?TURNO:0))+" dal credito":""}</div>
<div class="g">${CODES.map(c=>`<button data-c="${c[0]}" style="${v.includes(c[0])?`background:${c[3]};color:${c[4]}`:`box-shadow:inset 6px 0 0 ${c[3]}`}">${c[1]}${MIN[c[0]]&&gt(sel,c[0])?" G":""}<small>${MIN[c[0]]&&gt(sel,c[0])?"gettone · "+fm(GMIN[c[0]]):c[5]}</small></button>`).join("")}</div>
${["M","P","G","N","R","T"].filter(c=>v.includes(c)).map(c=>{const d=dur(sel,c),b=(s,t)=>`<button data-a="${c}" data-s="${s}">${t}</button>`;return`<div class="ad"><span>${CODES.find(x=>x[0]==c)[1]}${gt(sel,c)?" · gettone":""}${c=="T"?" · max 6h20":""}</span>${MIN[c]?`<button data-g="${c}" style="${gt(sel,c)?"background:var(--sel);color:var(--selt)":""}">G gettone</button>`:""}</div><div class="ad">${b(-60,"−1h")}${b(-10,"−10")}<input type="text" data-d="${c}" value="${Math.floor(d/60)}:${String(d%60).padStart(2,"0")}">${b(10,"+10")}${b(60,"+1h")}${ov(sel,c)!=null?b(0,"↺"):""}</div>`}).join("")}<button id="cl">Svuota giorno</button>`;
 s.classList.add("on");document.body.classList.add("so")}
function render(){
 const y=V.getFullYear(),m=V.getMonth(),s=stat(y,m),rp=riporto(y,m),sm=s.any?s.fat-s.dov-s.ded:0,sf=rp+sm,tk=key(new Date());
 $("mt").textContent=MESI[m];$("yr").textContent=y;$("pill").textContent="Monte ore "+fm(s.dov);
 $("rip").innerHTML="Riporto dal mese precedente: "+bal(rp);
 const first=new Date(y,m,1),start=new Date(y,m,1-((first.getDay()+6)%7)),last=new Date(y,m+1,0),end=new Date(y,m,last.getDate()+6-((last.getDay()+6)%7));
 let h="",idx=0,gc=0;
 for(let dt=new Date(start);dt<=end;dt=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()+1)){
  const k=key(dt),v=D.c[k]||[],w=!off(dt),gj=gjx(dt,m,s.any,w,v);if(gj)gc++;
  if(idx%7==0)h+='<div class="w">';
  h+=`<div class="d${dt.getMonth()!=m?" out":""}${w?"":" off"}${gj?" gj":""}${k==sel?" sel":""}${k==tk?" today":""}" data-k="${k}">${idx%7==0?`<b class="wk">${wkn(dt)}</b>`:""}<span class="n">${dt.getDate()}</span><div class="ch">${CODES.filter(c=>v.includes(c[0])).map(c=>MIN[c[0]]?`<i style="background:${c[3]};color:${c[4]}">${c[2]}${gt(k,c[0])?" G":""}${ov(k,c[0])!=null?"*":""}</i>`:`<span class="bl${w?"":" z"}" style="background:${c[3]};color:${c[4]}">${c[1].slice(0,2).toUpperCase()}</span>`).join("")}</div></div>`;
  idx++;if(idx%7==0)h+="</div>"}
 $("g").innerHTML=h;
 $("sum").innerHTML=`<div class="r"><span>Ore fatte</span><b>${fm(s.fat)}</b></div><div class="r"><span>Monte ore del mese</span><b>${fm(s.dov)}</b></div>${s.ded?`<div class="r"><span>Recupero ore e riposi compensativi</span><b class="ko">−${fm(s.ded)}</b></div>`:""}<div class="r"><span>Saldo del mese</span><b class="${sm<0?"ko":"ok"}">${s.any?sg(sm):"–"}</b></div>${gc?`<div class="r"><span>Giorni da giustificare a cartellino</span><b class="ko">${gc}</b></div>`:""}<div class="r"><span>Riporto precedente</span><b>${rp?sg(rp):"0h"}</b></div>${s.gm?`<div class="r"><span>Gettoni (${fm(s.gm)})</span><b class="ok">${eur(s.gm)}</b></div>`:""}<div class="big ${sf<0?"ko":"ok"}">${sf<0?"Debito":"Credito"} ${fm(sf)}<small>${[tn(sf),s.any?"da riportare al mese successivo":"nessun turno inserito in questo mese"].filter(Boolean).join(" · ")}</small></div>`;
 if(document.activeElement!==$("o"))$("o").value=D.o?sg(D.o):"";
 $("bk").value=JSON.stringify(D);
 sheet()}
function exp(){const b=new Blob([JSON.stringify(D,null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="turni-gualco-"+key(new Date())+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);$("ms").textContent="File esportato."}
const go=n=>{V=new Date(V.getFullYear(),V.getMonth()+n,1);sel=null;render()};
document.addEventListener("click",e=>{const t=e.target,b=t.closest("button"),d=t.closest(".d");
 if(b){const c=b.dataset.c,i=b.id;
  if(c)tog(c);
  else if(b.dataset.g)setg(b.dataset.g,!gt(sel,b.dataset.g));
  else if(b.dataset.a)adj(b.dataset.a,+b.dataset.s);
  else if(i=="x"){sel=null;render()}
  else if(i=="cl"){delete D.c[sel];if(D.x)for(const q in D.x)if(q.startsWith(sel+"|"))delete D.x[q];save();render()}
  else if(i=="pv")go(-1);
  else if(i=="nx")go(1);
  else if(i=="td"){V=new Date();V.setDate(1);V.setHours(0,0,0,0);sel=null;render()}
  else if(i=="sy"){SYNC.on=true;sync()}
  else if(i=="ex")exp();
  else if(i=="im")$("fi").click();
  else if(i=="rs"){try{const s=JSON.parse($("bk").value);if(s&&s.c){D=Object.assign({c:{},o:0,r:false},s);save();render()}}catch(x){}}
  return}
 if(d){sel=d.dataset.k;render()}});
$("o").addEventListener("change",()=>{D.o=pm($("o").value);save();render()});

$("fi").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{const x=JSON.parse(r.result);if(!(x&&x.c))throw 0;D=Object.assign({c:{},o:0},x);save();render();$("ms").textContent="Dati importati: "+Object.keys(D.c).length+" giorni con voci."}catch(err){$("ms").textContent="File non valido: scegli un file esportato da questo calendario."}};
 r.readAsText(f);e.target.value=""});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
stamp();
render();
sync();
