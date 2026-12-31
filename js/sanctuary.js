// SANCTUARY SESSIONS — the rooftop belongs to the community.
// Multiplayer walk (Realtime presence + broadcast on the gallery's anonymous client),
// and a community hub (profiles, DMs, boards, stage, resources, tenancy) on the
// resident account client. Nothing here is simulated: no fake visitors, no fake posts.
import {residentClient} from './resident-sync.js?v=1';
import {buildSet,SOLID,SEATS,BOOTH,floorY} from './sanctuary-set.js?v=3';

export const DISCIPLINES=['Music & performance','Production & engineering','Visual art','Film & photography','Writing'];
export const DCOL=['#e8b04a','#3fc1b4','#e06a4a','#9a96f2','#e7e2d4'];
const BAD=/\b(n[i1!]gg|f[a@]gg?ot|k[i1]kes?\b|sp[i1]cs?\b|ch[i1]nks?\b|r[e3]tard|tr[a@]nn(y|ies)|c[o0]{2}ns?\b|wetback)/i;
export function cleanName(s){s=String(s||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,32);return s.length>=2&&!BAD.test(s)?s:'';}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:'';}catch{return '';}};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}};

// Walkable terrace, in rooftop-local metres. Obstacles are rough footprints of the props.
const O={x:100,z:-100},BX=7.25,BZ=5.45,EYE=1.62;
function free(x,z){if(Math.abs(x)>BX||Math.abs(z)>BZ)return false;for(const [cx,cz,hx,hz] of SOLID)if(Math.abs(x-cx)<hx+.18&&Math.abs(z-cz)<hz+.18)return false;return true;}

export function install(ctx){
 const {THREE,scene,camera,$}=ctx,site=ctx.site||{},cfg=site.sanctuary||{};
 const S={on:false,joined:false,me:null,people:new Map(),ch:null,live:false,pos:{x:0,z:2,r:0},vel:0,target:null,keys:new Set(),lastSend:0,sent:null,
  muted:new Set(LS.get('sanc-muted',[])),bubbles:new Map(),group:null,ring:null,stage:null,lastTrack:0,count:0};
 window.__sanc=S;

 /* ---------- scene ---------- */
 function label(text,col){const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');
  x.font='600 44px Inter,system-ui,sans-serif';const w=Math.min(500,x.measureText(text).width+64);
  x.fillStyle='rgba(12,14,22,.78)';const r=28,l=(512-w)/2;x.beginPath();x.roundRect(l,18,w,76,r);x.fill();
  x.fillStyle=col;x.beginPath();x.arc(l+30,56,9,0,7);x.fill();x.fillStyle='#f4efe4';x.textBaseline='middle';x.fillText(text,l+48,58,w-62);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
 function bubbleTex(text){const c=document.createElement('canvas');c.width=640;c.height=200;const x=c.getContext('2d');x.font='500 36px Inter,system-ui,sans-serif';
  const words=String(text).split(' ');const lines=[''];for(const w of words){const t=(lines.at(-1)+' '+w).trim();if(x.measureText(t).width>560&&lines.at(-1)){if(lines.length===3){lines[2]+='…';break;}lines.push(w);}else lines[lines.length-1]=t;}
  const h=lines.length*44+34,bw=Math.max(96,Math.min(600,Math.max(...lines.map(l=>x.measureText(l).width))+48)),bx=(640-bw)/2;x.fillStyle='rgba(246,242,234,.96)';x.beginPath();x.roundRect(bx,200-h-22,bw,h,22);x.fill();x.beginPath();x.moveTo(300,178);x.lineTo(320,198);x.lineTo(340,178);x.fill();
  x.fillStyle='#15131a';x.textBaseline='top';lines.forEach((l,i)=>x.fillText(l,bx+24,200-h-22+18+i*44,552));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
 let shadowTex=null;
 function shadow(){if(shadowTex)return shadowTex;const c=document.createElement('canvas');c.width=128;c.height=320;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'rgba(6,7,12,.95)');g.addColorStop(.8,'rgba(6,7,12,.88)');g.addColorStop(1,'rgba(6,7,12,.0)');x.fillStyle=g;
  x.beginPath();x.arc(64,42,27,0,7);x.fill();x.beginPath();x.moveTo(18,320);x.quadraticCurveTo(14,96,64,80);x.quadraticCurveTo(114,96,110,320);x.fill();
  shadowTex=new THREE.CanvasTexture(c);shadowTex.colorSpace=THREE.SRGBColorSpace;return shadowTex;}
 function body(p){const g=new THREE.Group();g.userData.sancKey=p.key;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.62),new THREE.MeshBasicMaterial({map:shadow(),transparent:true,depthWrite:false}));m.position.y=.81;m.userData.sancKey=p.key;g.add(m);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.26,.34,32),new THREE.MeshBasicMaterial({color:DCOL[p.d]||'#fff',transparent:true,opacity:.75,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.012;g.add(ring);
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:label(p.n,DCOL[p.d]||'#fff'),depthWrite:false,transparent:true}));tag.scale.set(.92,.2,1);tag.position.y=1.92;g.add(tag);
  const hit=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,2,8),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=1;hit.userData.sancKey=p.key;g.add(hit);
  g.userData.parts={m,ring,tag,hit};S.group.add(g);return g;}
 function retag(p){const {tag,ring}=p.obj.userData.parts;tag.material.map.dispose();tag.material.map=label(p.n,DCOL[p.d]||'#fff');ring.material.color.set(DCOL[p.d]||'#fff');}
 function build(){if(S.group)return;const g=new THREE.Group();g.position.set(O.x,0,O.z);g.name='sanctuary';g.userData.zone='roof';scene.add(g);S.group=g;
  const iron=new THREE.MeshStandardMaterial({color:'#242328',roughness:.6,metalness:.4});
  const box=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);g.add(b);return b;};
  S.set=buildSet(THREE,g,{courses:cfg.courses||[]});if(guest())S.set.setGuest(cfg.guest.name);
  // community board on the right parapet
  const bc=document.createElement('canvas');bc.width=640;bc.height=420;const y=bc.getContext('2d');y.fillStyle='#b48a5c';y.fillRect(0,0,640,420);y.fillStyle='#8a6a45';y.fillRect(0,0,640,16);y.fillRect(0,404,640,16);
  [['#f4efe4',40,60],['#f3c56b',230,40],['#9fd7cf',420,70],['#e8a08a',90,220],['#f4efe4',300,230]].forEach(([col,a,b])=>{y.fillStyle=col;y.fillRect(a,b,170,130);y.fillStyle='#c34234';y.beginPath();y.arc(a+85,b+10,7,0,7);y.fill();});
  y.fillStyle='#15131a';y.font='700 40px Inter,sans-serif';y.fillText('BOARDS',240,395);
  const bt=new THREE.CanvasTexture(bc);bt.colorSpace=THREE.SRGBColorSpace;const board=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.05),new THREE.MeshStandardMaterial({map:bt,roughness:.9}));
  board.position.set(-7.5,1.45,4.65);board.rotation.y=Math.PI/2;g.add(board);board.userData.sancKey='#boards';S.board=board;
  S.tappable=[board,...S.set.tap];
  // where you're walking to
  S.ring=new THREE.Mesh(new THREE.RingGeometry(.18,.26,28),new THREE.MeshBasicMaterial({color:'#f4efe4',transparent:true,opacity:0,depthWrite:false}));S.ring.rotation.x=-Math.PI/2;S.ring.position.y=.015;g.add(S.ring);
 }

 /* ---------- network: presence on the gallery's anonymous client ---------- */
 function net(){return ctx.net&&ctx.net.ready?ctx.net.sb:null;}
 function meta(){return {n:S.me.n,d:S.me.d,u:S.me.u||null,s:S.seat??-1,x:+S.pos.x.toFixed(2),z:+S.pos.z.toFixed(2),r:+S.pos.r.toFixed(2),t:Date.now()};}
 function connect(){const sb=net();if(!sb||S.ch)return !!S.ch;
  S.ch=sb.channel('sanctuary-roof',{config:{presence:{key:ctx.me},broadcast:{self:false}}});
  S.ch.on('presence',{event:'sync'},sync)
   .on('broadcast',{event:'m'},({payload:p})=>{const o=S.people.get(p&&p.k);if(o&&typeof p.x==='number'&&typeof p.z==='number'){o.tx=clampX(p.x);o.tz=clampZ(p.z);o.r=+p.r||0;o.s=seatOk(p.s);o.seen=Date.now();}})
   .on('broadcast',{event:'w'},({payload:p})=>{const o=S.people.get(p&&p.k);if(o)say(o,p.e==='clap'?'👏':'👋',2600);})
   .subscribe(s=>{if(s==='SUBSCRIBED'){S.live=true;if(S.joined)S.ch.track(meta());ui();}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){S.live=false;status('Live connection dropped. Reconnecting…');}});
  return true;}
 const seatOk=v=>Number.isInteger(v)&&v>=0&&v<SEATS.length?v:-1;
 const clampX=v=>Math.max(-BX,Math.min(BX,+v||0)),clampZ=v=>Math.max(-BZ,Math.min(BZ,+v||0));
 function sync(){const st=S.ch.presenceState();const seen=new Set();let n=0;
  for(const k of Object.keys(st)){const m=st[k]&&st[k][st[k].length-1];if(!m||typeof m.n!=='string')continue;n++;if(k===ctx.me)continue;
   const name=cleanName(m.n)||'Artist',d=Math.max(0,Math.min(4,m.d|0));seen.add(k);let o=S.people.get(k);
   if(!o){o={key:k,n:name,d,u:typeof m.u==='string'?m.u:null,x:clampX(m.x),z:clampZ(m.z),tx:clampX(m.x),tz:clampZ(m.z),r:+m.r||0,s:seatOk(m.s)};o.obj=body(o);o.obj.position.set(o.x,0,o.z);S.people.set(k,o);}
   else{if(o.n!==name||o.d!==d){o.n=name;o.d=d;retag(o);}o.u=typeof m.u==='string'?m.u:null;o.s=seatOk(m.s);if(!o.seen||Date.now()-o.seen>4000){o.tx=clampX(m.x);o.tz=clampZ(m.z);}}
  }
  for(const k of [...S.people.keys()])if(!seen.has(k))drop(k);
  S.count=n;ui();}
 function send(force){if(!S.live||!S.joined)return;const now=performance.now(),p=S.pos;
  if(!force&&(now-S.lastSend<125))return;if(S.sent&&Math.abs(S.sent.x-p.x)+Math.abs(S.sent.z-p.z)+Math.abs(S.sent.r-p.r)<.02&&!force)return;
  S.lastSend=now;S.sent={...p};S.ch.send({type:'broadcast',event:'m',payload:{k:ctx.me,x:+p.x.toFixed(2),z:+p.z.toFixed(2),r:+p.r.toFixed(2),s:S.seat??-1}});
  if(force||now-S.lastTrack>4000){S.lastTrack=now;S.ch.track(meta());}}

 /* ---------- joining ---------- */
 function join(name,d){name=cleanName(name);if(!name)return 'Pick a different display name (2–32 characters).';if(!(d>=0&&d<=4))return 'Choose your creative discipline.';
  if(!net())return 'The live rooftop is offline right now. Try again in a minute.';
  S.me={n:name,d,u:HUB.user?HUB.user.id:null};LS.set('sanc-name',name);S.joined=true;connect();
  S.seat=null;let x=(Math.random()-.5)*2.4,z=2.8+Math.random()*1.6;for(let i=0;i<12&&!free(x,z);i++){x=(Math.random()-.5)*4;z=Math.random()*3;}S.pos={x,z,r:0};place();DJ.start();DJ.unlock();
  if(S.live)S.ch.track(meta());ui();ctx.track&&ctx.track('sanctuary_join',DISCIPLINES[d]);return '';}
 function leave(){if(!S.joined)return;S.joined=false;S.seat=null;try{S.ch&&S.ch.untrack();}catch{}S.target=null;ui();}

 /* ---------- moving ---------- */
 function place(){const p=S.pos;ctx.stopAnim();const look=ctx.camLook.clone().sub(ctx.camPos),eye=(S.seat!=null?1.2:EYE)+floorY(p.x,p.z);ctx.camPos.set(O.x+p.x,eye,O.z+p.z);let pitch=Math.atan2(look.y,Math.hypot(look.x,look.z));if(!isFinite(pitch)||Math.abs(pitch)>.6)pitch=0;
  ctx.camLook.set(ctx.camPos.x+Math.sin(p.r)*4,eye+Math.tan(pitch)*4,ctx.camPos.z-Math.cos(p.r)*4);}
 function yawFromCam(){const d=ctx.camLook.clone().sub(ctx.camPos);return Math.atan2(d.x,-d.z);}
 function tick(t){if(!ctx.isOn()){if(S.on){S.on=false;onLeaveRoof();}return;}if(!S.on){S.on=true;onEnterRoof();}
  const dt=Math.min(.05,(t-(S.t||t))/1000);S.t=t;if(!S.ch&&t-(S.retry||0)>1000){S.retry=t;connect();}
  if(S.joined){S.pos.r=yawFromCam();let mx=0,mz=0;const k=S.keys;
   const f=(k.has('w')||k.has('arrowup')?1:0)-(k.has('s')||k.has('arrowdown')?1:0),st=(k.has('d')?1:0)-(k.has('a')?1:0),turn=(k.has('arrowright')?1:0)-(k.has('arrowleft')?1:0);
   if(turn){S.pos.r+=turn*dt*1.9;place();}
   if((f||st)&&S.seat!=null)stand();
   if(f||st){S.target=null;const r=S.pos.r;mx=(Math.sin(r)*f+Math.cos(r)*st);mz=(-Math.cos(r)*f+Math.sin(r)*st);const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;}
   else if(S.target){const dx=S.target.x-S.pos.x,dz=S.target.z-S.pos.z,l=Math.hypot(dx,dz);if(l<.08){S.target=null;send(true);}else{mx=dx/l;mz=dz/l;}}
   if(mx||mz){const sp=1.7*dt,nx=S.pos.x+mx*sp,nz=S.pos.z+mz*sp;let moved=false;
    if(free(nx,nz)){S.pos.x=nx;S.pos.z=nz;moved=true;}else if(free(nx,S.pos.z)){S.pos.x=nx;moved=true;}else if(free(S.pos.x,nz)){S.pos.z=nz;moved=true;}
    if(!moved)S.target=null;else{place();send();}
    if(!moved)send(true);}
   else send();
   if(S.ring){S.ring.material.opacity+=((S.target?.7:0)-S.ring.material.opacity)*.15;if(S.target)S.ring.position.set(S.target.x,.015,S.target.z);}
  }
  const now=Date.now();let near=null,nd=1.9;
  for(const o of S.people.values()){o.x+=(o.tx-o.x)*Math.min(1,dt*8);o.z+=(o.tz-o.z)*Math.min(1,dt*8);o.obj.position.set(o.x,floorY(o.x,o.z)-(o.s>=0?.38:0),o.z);
   o.obj.visible=!S.muted.has(o.key);const {m}=o.obj.userData.parts;m.rotation.y=Math.atan2(ctx.camPos.x-(O.x+o.x),ctx.camPos.z-(O.z+o.z));
   const b=S.bubbles.get(o.key);if(b){if(now>b.until){o.obj.remove(b.s);b.s.material.map.dispose();S.bubbles.delete(o.key);}else b.s.position.y=2.35+Math.sin(t*.003)*.02;}
   if(S.joined&&o.obj.visible){const d=Math.hypot(o.x-S.pos.x,o.z-S.pos.z);if(d<nd){nd=d;near=o;}}}
  if(near!==S.near){S.near=near;ui();}
  DJ.tick(t);
 }
 function sit(i){const q=SEATS[i];if([...S.people.values()].some(o=>o.s===i)){status('Somebody’s sitting there.');return;}S.seat=i;S.target=null;S.pos.x=q.x;S.pos.z=q.z;S.pos.r=Math.atan2(.2-q.x,q.z+4);place();send(true);}
 function stand(){if(S.seat==null)return;S.seat=null;place();send(true);}
 function say(o,text,ms=7000){const old=S.bubbles.get(o.key);if(old){o.obj.remove(old.s);old.s.material.map.dispose();}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex(text),depthWrite:false,transparent:true}));s.scale.set(1.5,.47,1);s.position.y=2.35;o.obj.add(s);S.bubbles.set(o.key,{s,until:Date.now()+ms});}
 function tap(ray){if(!S.group)return false;
  const hits=ray.intersectObjects([...S.tappable,...[...S.people.values()].filter(o=>o.obj.visible).map(o=>o.obj.userData.parts.hit)],false);
  if(hits[0]){const k=hits[0].object.userData.sancKey;if(k==='#stage'){if(!(window.ONAIR&&ONAIR.go()))HUB.open('stage');return true;}if(k==='#boards'){HUB.open('boards');return true;}if(k.startsWith('#course')){HUB.open('courses',{i:+k.slice(8)});return true;}if(k==='#dj'){HUB.open('dj');return true;}if(k.startsWith('#seat:')){if(!S.joined)return false;sit(+k.slice(6));return true;}const o=S.people.get(k);if(o){person(o);return true;}}
  if(!S.joined)return false;
  const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),pt=new THREE.Vector3();if(!ray.ray.intersectPlane(plane,pt))return false;
  const x=pt.x-O.x,z=pt.z-O.z;if(Math.abs(x)>BX+.6||Math.abs(z)>BZ+.6)return false;
  stand();S.target={x:clampX(x),z:clampZ(z)};if(!free(S.target.x,S.target.z)){const a=Math.atan2(S.target.z-S.pos.z,S.target.x-S.pos.x);for(let r=.3;r<3;r+=.15){const tx=S.target.x-Math.cos(a)*r,tz=S.target.z-Math.sin(a)*r;if(free(tx,tz)){S.target={x:tx,z:tz};break;}}}
  return true;}
 addEventListener('keydown',e=>{if(!S.on||!S.joined||e.metaKey||e.ctrlKey||e.altKey)return;if(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable=true],dialog'))return;
  const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){S.keys.add(k);e.preventDefault();e.stopImmediatePropagation();}},true);
 addEventListener('keyup',e=>S.keys.delete(e.key.toLowerCase()),true);addEventListener('blur',()=>S.keys.clear());

 /* ---------- panel ---------- */
 const panel=$('#sanctuary-ui');
 function status(t){const e=$('#sanctuary-status');if(e)e.textContent=t;}
 function ui(){if(!panel)return;const form=$('#sanctuary-entry'),inside=$('#sanctuary-inside');if(form)form.hidden=S.joined;if(inside)inside.hidden=!S.joined;
  const n=S.count;const c=$('#sanctuary-count');if(c)c.textContent=S.live?(n===1&&S.joined?'Just you up here right now':n+' artist'+(n===1?'':'s')+' on the roof now'):'Connecting to the roof…';
  if(!S.joined)status(S.live?(n?n+' artist'+(n===1?' is':'s are')+' up here. Pick a name and walk in.':'Nobody on the roof yet. Be the first.'):'Networking is free. Pick a name and a discipline to walk in.');
  const bar=$('#sanctuary-bar');if(bar){bar.hidden=!(S.on&&S.joined);$('#sanctuary-barcount').textContent=c?c.textContent:'';}
  const you=HUB.user?(HUB.profile?'Profile':'Profile'):'Sign in';const by=$('#sanctuary-b-you');if(by)by.textContent=you;const si=$('#sanctuary-signin');if(si)si.textContent=HUB.user?you:'Sign in or make a free profile';
  const near=$('#sanctuary-near');if(near){const o=S.near;near.hidden=!o;if(o){near.querySelector('b').textContent=o.n;near.querySelector('span').textContent=DISCIPLINES[o.d];}}
  const chat=$('#sanctuary-say');if(chat)chat.placeholder=HUB.user?'Say something to the roof':'Sign in to talk · guests can wave';}
 function person(o){HUB.open('people',{presence:o});}
 if(panel){
  const nm=$('#sanctuary-name');if(nm&&!nm.value)nm.value=LS.get('sanc-name','');
  $('#sanctuary-entry').addEventListener('submit',e=>{e.preventDefault();const sel=$('#sanctuary-lane');const d=DISCIPLINES.indexOf(sel.value);const err=join(nm.value,d);status(err||'');if(!err){sel.value='';document.activeElement&&document.activeElement.blur();if(innerWidth<760)ctx.minimize&&ctx.minimize();}});
  $('#sanctuary-leave').onclick=()=>leave();
  $('#sanctuary-hub').onclick=()=>HUB.open();$('#sanctuary-signin').onclick=$('#sanctuary-b-you').onclick=()=>HUB.open('profile');$('#sanctuary-b-people').onclick=()=>HUB.open('people');
  $('#sanctuary-b-dj').onclick=()=>HUB.open('dj');$('#sanctuary-b-chat').onclick=()=>{ctx.expand&&ctx.expand();setTimeout(()=>{const f=$('#sanctuary-chatform');f&&f.scrollIntoView({block:'center'});},120);};
  $('#sanctuary-wave').onclick=()=>{if(!S.live||!S.joined)return;S.ch.send({type:'broadcast',event:'w',payload:{k:ctx.me,e:'wave'}});selfBubble('👋');};
  $('#sanctuary-clap').onclick=()=>{if(!S.live||!S.joined)return;S.ch.send({type:'broadcast',event:'w',payload:{k:ctx.me,e:'clap'}});selfBubble('👏');};
  $('#sanctuary-near').onclick=()=>S.near&&person(S.near);
  $('#sanctuary-chatform').addEventListener('submit',async e=>{e.preventDefault();const i=$('#sanctuary-say'),v=i.value.trim();if(!v)return;if(!HUB.user){HUB.open('account');return;}
   const r=await HUB.chat(v);if(r)status(r);else i.value='';});
 }
 function guest(){const g=cfg.guest,n=Date.now();return !!(g&&g.name&&Date.parse(g.starts)<=n&&n<Date.parse(g.ends));}
 function selfBubble(t){const f=$('#sanctuary-feed');if(f)feedLine({name:S.me.n,body:t});}
 function feedLine(m){const f=$('#sanctuary-feed');if(!f)return;const li=document.createElement('li');li.innerHTML=(m.u?'<button type="button" class="sanc-who">'+esc(m.name)+'</button> ':'<b>'+esc(m.name)+'</b> ')+esc(m.body)+(m.id&&m.u!==(HUB.user&&HUB.user.id)?' <button type="button" class="sanc-rep">Report</button>':'');
  const w=li.querySelector('.sanc-who');if(w)w.onclick=()=>HUB.open('people',{presence:{key:'dir:'+m.u,n:m.name,d:Math.max(0,DISCIPLINES.indexOf(m.disc)),u:m.u}});const rp=li.querySelector('.sanc-rep');if(rp)rp.onclick=()=>HUB.open('people',{report:['chat',m.id,m.u]});f.prepend(li);while(f.children.length>30)f.lastChild.remove();}

 function onEnterRoof(){build();connect();ui();HUB.loadChat();HUB.loadEvents();DJ.watchDeck();}
 function onLeaveRoof(){DJ.stop();leave();S.keys.clear();const sb=net();if(sb&&S.ch)sb.removeChannel(S.ch);S.ch=null;S.live=false;S.count=0;S.near=null;[...S.people.keys()].forEach(drop);ui();}
 function drop(k){const o=S.people.get(k);if(!o)return;S.group.remove(o.obj);o.obj.traverse(c=>{if(c.geometry&&!c.isSprite)c.geometry.dispose();if(c.material){if(c.material.map&&c.material.map!==shadowTex)c.material.map.dispose();c.material.dispose();}});S.bubbles.delete(k);S.people.delete(k);}

 /* ---------- Orange Blind: one clock-synced set for everybody, and a very rude mouth ---------- */
 const SET=(cfg.set||[]).filter(s=>s&&s.file&&s.sec>5),TOTAL=SET.reduce((a,s)=>a+s.sec,0);
 // same order as the recorded lines in music/ob/ (cfg.djVoice turns the audio on)
 const BARKS=['Who the fuck touched my sunglasses?!','That lighter was mine before it was yours, baby. Prove me wrong, bitch.','Clap, or get the hell off my roof.','I had allergies in 1976, and I got ’em now. Mind your damn business!','You dance like you owe somebody money.','I’m not yelling! I’m fucking FABULOUS!','Somebody say something interesting before I leave you jive-ass turkeys up here.','Shit, I been fired from better roofs than this.','Reggie? Reggie, is that you? You still got my goddamn speakers!','I ain’t slept since Tuesday and I got forty business ideas. Forty! Ask me about the roller rink.','Oh, you an artist? Then where’s the art, sugar? ’Cause all I hear is talking.','Turn that shit UP! No, wait. That’s my job.',
  'I LOVE COCAINE! Whoo! Anyway, back to the music.','Weed for breakfast, cocaine for lunch. And THAT is why I live in a coat check.','Mary Jane’s the only woman I ever loved. Cocaine’s the man that took my house.',
  'Who’s got a song?! Step up here and play it! Nobody? Bitches. All of y’all.','You, in the back! You got music on that phone. Bring your ass up here, or you’re a bitch.','You made a whole song and you won’t play it? That’s bitch behavior, baby.','First one up here gets my respect. Everybody else is a bitch.','I got a nose full of dreams and a dance floor full of cowards. Somebody bring me a goddamn record!',
  'Everybody shut the fuck up! Somebody got brave. Let’s hear it!','New blood on the decks! If it’s trash, I’m telling everybody.','Well, shit. That didn’t suck. I’m furious.','I’ve heard worse. I’ve dated worse. Who’s next?'];
 // 0-19 are random yells (15-19 call people up, so they come around more); 20-21 introduce a member's song, 22-23 close it
 const POOL=[...Array(20).keys(),15,16,17,18,19],pickOf=a=>a[Math.floor(Math.random()*a.length)];
 const FALL=['Line’s busy, sugar. I got one ear for the record and none for you. Try me in a minute.','What? WHAT? I can’t hear you over how good I look. Try again.','I’m on my break. I’ve been on it since ‘78.'];
 const DJ={a:null,i:-1,log:[],loot:LS.get('sanc-loot',[]),bark:0,busy:false,
  // songs from the line beat the set; times live in the database so everyone hears the same second
  decks:[],line:[],skip:{},shift:0,my:{},
  live(){const n=Date.now();return this.decks.find(d=>n>=d.start&&n<d.end)||null;},
  pend(){const n=Date.now();return this.decks.find(d=>d.start>n)||null;},
  now(){const d=this.live();if(d)return {i:'d'+d.start,t:(Date.now()-d.start)/1000,left:(d.end-Date.now())/1000,s:{title:d.title,artist:d.artist,file:d.url},deck:d};if(!TOTAL)return null;
   const T=Date.now()/1000+this.shift;let t=T%TOTAL;for(let i=0;i<SET.length;i++){if(t<SET[i].sec)return {i,t,left:SET[i].sec-t,s:SET[i],key:i+'@'+Math.round(T-t)};t-=SET[i].sec;}return {i:0,t:0,left:1,s:SET[0],key:'0'};},
  async loadDeck(){const q=this.seq=(this.seq||0)+1;try{const c=await HUB.ready();const {data:d}=await c.from('sanctuary_deck').select('*').eq('id',1).maybeSingle();if(!d||q!==this.seq)return;
    this.shift=+d.shift||0;this.line=d.line||[];this.skip=d.skip||{};this.chk=0;const start=Date.parse(d.starts_at)||0,end=Date.parse(d.ends_at)||0,n=Date.now();
    if(end<=n||(!d.track_id&&d.set_i==null)){this.decks=[];this.paint();return;}
    const old=this.decks.find(x=>x.start===start);if(old){old.end=end;this.decks=this.decks.filter(x=>x===old||x.end<=start+50);this.paint();return;}
    const keep=this.decks.filter(x=>x.end<=start+50);this.decks=keep;let e;
    if(d.track_id){const {data:k}=await c.from('sanctuary_tracks').select('title,artist,path,user_id').eq('id',d.track_id).maybeSingle();if(!k||q!==this.seq)return;const {data:u}=await c.storage.from('sanctuary-songs').createSignedUrl(k.path,1800);if(!u||!u.signedUrl||q!==this.seq)return;e={title:k.title,artist:k.artist,url:u.signedUrl,by:k.user_id};}
    else{const k=SET[d.set_i];if(!k){this.paint();return;}e={title:k.title,artist:k.artist||'Jon Swaii',url:k.file};}
    this.decks=[...keep,{...e,start,end}];this.paint();if(e.by&&start>Date.now()-3000&&S.joined)this.yell(pickOf([20,21]));}catch(e){console.warn('deck',e);}},
  paint(){if(HUB.dlg&&HUB.dlg.open&&HUB.tab==='dj'&&this.vt)this.vt.paint();},
  voters(){const u=new Set();for(const o of S.people.values())if(o.u)u.add(o.u);if(HUB.user)u.add(HUB.user.id);return Math.max(1,u.size);},
  watchDeck(){this.loadDeck();if(this.sub)return;HUB.ready().then(c=>{if(this.sub)return;this.sub=c.channel('sanc-deck').on('postgres_changes',{event:'UPDATE',schema:'public',table:'sanctuary_deck'},()=>this.loadDeck()).subscribe();}).catch(()=>{});},
  start(){if(!ctx.soundOn()||guest()||this.held)return;const n=this.now();if(!n)return;ctx.hush();if(!this.a){this.a=new Audio();this.a.preload='auto';}
   const up=this.pend();if(!n.deck&&up&&up.start-Date.now()<2500){this.a.pause();this.i=-2;return;} // hush right before the next one drops
   if(this.i!==n.i){this.i=n.i;this.a.onerror=n.deck?()=>{this.decks=this.decks.filter(x=>x!==n.deck);}:null;this.a.src=n.s.file;}const seek=()=>{const m=this.now();if(m.i===this.i&&Math.abs(this.a.currentTime-m.t)>.5)try{this.a.currentTime=m.t;}catch(e){}};
   if(this.a.readyState>=1)seek();else this.a.addEventListener('loadedmetadata',seek,{once:true});this.a.play().then(()=>{this.on=true;}).catch(()=>{this.on=false;});},
  stop(){if(this.a)this.a.pause();if(this.v)this.v.pause();this.on=false;this.i=-1;},
  hold(v){if(this.held===v)return;this.held=v;if(v)this.stop();else if(S.joined)this.start();}, // quiet while a lesson is open
  tick(t){const E=S.set;if(!E)return;const beat=.5+.5*Math.sin(t/1000*Math.PI*3.6),p=this.on?beat:.2;
   E.dj.position.y=1.72+p*.035;E.dj.rotation.z=Math.sin(t/1000*Math.PI*1.8)*(this.on?.035:.012);E.platters.forEach(m=>m.rotation.z=-t/520);E.cones.forEach(c=>c.scale.setScalar(.85+p*.35));E.djLight.intensity=9+p*9;E.ball.rotation.y=t/1800;E.flecks.rotation.y=t/4200;E.beams.forEach((b,i)=>{b.material.opacity=.07+.05*Math.sin(t/900+i*1.6);});
   const dk=this.live(),ks=dk?dk.start:0;if(ks!==(this.up||0)){const was=this.mem;this.up=ks;this.mem=!!(dk&&dk.by);if(this.mem)E.setGuest(dk.artist,'ON THE DECKS');else{guest()?E.setGuest(cfg.guest.name):E.setBooth();if(was&&S.joined)this.yell(pickOf([22,23]));}}
   if(S.joined&&t-(this.chk||0)>(this.decks.length||this.line.length?400:1500)){this.chk=t;if(t>(this.poll||0)){this.poll=t+20000;this.loadDeck();}const nw=this.now();if(nw&&nw.i!==this.pi){this.pi=nw.i;this.paint();}
    if(nw&&this.line.length&&!this.pend()&&nw.left<3&&Date.now()>(this.ask||0)){this.ask=Date.now()+4000;setTimeout(()=>HUB.ready().then(c=>c.rpc('sanctuary_next')).then(()=>this.loadDeck()).catch(()=>{}),Math.random()*500);}
    const s=ctx.soundOn();if(!s&&this.on)this.stop();else if(s&&this.on&&this.now().i!==this.i)this.start();else if(s&&!this.on&&this.was===false)this.start();this.was=s;}
   if(this.bub&&Date.now()>this.bub.until){S.group.remove(this.bub.s);this.bub.s.material.map.dispose();this.bub=null;}
   if(guest()&&this.on)this.stop();
   if(S.joined&&t>this.bark){if(this.bark&&!this.mem&&!this.pend())this.yell();this.bark=t+(this.bark?22000+Math.random()*26000:6500);}},
  // iPhones only let a sound play later if it was first started by a tap, so prime it on the walk-in tap
  unlock(){if(!cfg.djVoice||this.v)return;const v=this.v=new Audio('music/ob/1.mp3');v.muted=true;v.play().then(()=>{v.pause();v.currentTime=0;v.muted=false;}).catch(()=>{v.muted=false;});},
  yell(want){let k=want??pickOf(POOL);if(want==null&&k===this.lastBark)k=(k+1)%20;this.lastBark=k;this.shout(BARKS[k]);if(k>=(+cfg.djVoice||0)||!ctx.soundOn()||this.held||guest())return;
   const v=this.v||(this.v=new Audio());v.src='music/ob/'+(k+1)+'.mp3';if(this.a)this.a.volume=.3;const up=()=>{if(this.a)this.a.volume=1;};v.onended=v.onerror=up;v.play().catch(up);},
  shout(text,ms=6000){if(!S.group)return;if(this.bub){S.group.remove(this.bub.s);this.bub.s.material.map.dispose();}const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex(text),depthWrite:false,transparent:true}));s.scale.set(2.2,.69,1);s.position.set(BOOTH.x-.2,2.95,BOOTH.z);S.group.add(s);this.bub={s,until:Date.now()+ms};},
  async talk(text){this.log.push({role:'user',content:text.slice(0,300)});this.busy=true;let r='';
   try{const n=this.now(),c=site.supabase,ac=new AbortController(),to=setTimeout(()=>ac.abort(),20000);
    const res=await fetch(c.url+'/functions/v1/orange-blind',{method:'POST',signal:ac.signal,headers:{'content-type':'application/json'},body:JSON.stringify({visitor:ctx.me,name:S.me?S.me.n:'',craft:S.me?DISCIPLINES[S.me.d]:'',crowd:S.count,song:n?n.s.title+' by '+(n.s.artist||''):'',messages:this.log.slice(-12)})});clearTimeout(to);
    const d=await res.json();if(d.reply){r=d.reply;if(d.stole){this.loot=[...this.loot.filter(x=>x!==d.stole),d.stole].slice(-8);LS.set('sanc-loot',this.loot);}}else if(d.limit)r='That’s it. You used up all my patience for today. Come back tomorrow, and bring something I can pawn.';}catch(e){console.warn('dj',e);}
   if(!r)r=FALL[Math.floor(Math.random()*FALL.length)];this.busy=false;this.log.push({role:'assistant',content:r});this.shout(r.length>110?r.slice(0,107)+'…':r,9000);return r;}};
 S.dj=DJ;

 /* ---------- community hub (resident account) ---------- */
 const HUB={client:null,user:null,profile:null,tenant:null,blocks:new Set(),names:new Map(),dlg:null,tab:'people',chatSub:null,dmSub:null,events:[],
  async ready(){if(this.client)return this.client;this.client=await residentClient(site);const {data}=await this.client.auth.getSession();await this.setUser(data.session?data.session.user:null);
   this.client.auth.onAuthStateChange((ev,s)=>{setTimeout(()=>this.setUser(s?s.user:null),0);});return this.client;},
  async setUser(u){if(u&&u.is_anonymous)u=null;const changed=(u&&u.id)!==(this.user&&this.user.id);this.user=u;if(!changed)return;
   this.profile=null;this.tenant=null;this.blocks=new Set();
   if(u){const c=this.client;const [p,t,b]=await Promise.all([c.from('sanctuary_profiles').select('*').eq('user_id',u.id).maybeSingle(),c.from('sanctuary_tenants').select('status,current_period_end').eq('user_id',u.id).maybeSingle(),c.from('sanctuary_blocks').select('blocked')]);
    this.profile=p.data||null;this.tenant=t.data||null;(b.data||[]).forEach(r=>this.blocks.add(r.blocked));this.subDMs();
    if(S.me){S.me.u=u.id;if(this.profile){S.me.n=cleanName(this.profile.display_name)||S.me.n;}if(S.live&&S.joined)S.ch.track(meta());}}
   else if(S.me){S.me.u=null;if(S.live&&S.joined)S.ch.track(meta());}
   ui();if(this.dlg&&this.dlg.open)this.render();},
  isTenant(){const t=this.tenant;return !!(t&&['active','trialing'].includes(t.status)&&(!t.current_period_end||Date.parse(t.current_period_end)>Date.now()-2*864e5));},
  async names_(ids){ids=[...new Set(ids)].filter(i=>i&&!this.names.has(i));if(!ids.length)return;const c=await this.ready();const {data}=await c.from('sanctuary_profiles').select('user_id,display_name,discipline').in('user_id',ids);(data||[]).forEach(p=>this.names.set(p.user_id,p));},
  async loadChat(){try{const c=await this.ready();const {data}=await c.from('sanctuary_chat').select('id,user_id,body,created_at').order('created_at',{ascending:false}).limit(25);
    const rows=(data||[]).filter(r=>!this.blocks.has(r.user_id));await this.names_(rows.map(r=>r.user_id));const f=$('#sanctuary-feed');if(f)f.textContent='';
    rows.reverse().forEach(r=>feedLine({name:(this.names.get(r.user_id)||{}).display_name||'Artist',body:r.body,id:r.id,u:r.user_id,disc:(this.names.get(r.user_id)||{}).discipline}));
    if(!this.chatSub){this.chatSub=c.channel('sanc-chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'sanctuary_chat'},async p=>{const r=p.new;if(!r||this.blocks.has(r.user_id))return;await this.names_([r.user_id]);
      const nm=(this.names.get(r.user_id)||{}).display_name||'Artist';feedLine({name:nm,body:r.body,id:r.id,u:r.user_id,disc:(this.names.get(r.user_id)||{}).discipline});for(const o of S.people.values())if(o.u===r.user_id)say(o,r.body);}).subscribe();}
   }catch(e){console.warn('sanctuary chat',e);}},
  async loadEvents(){try{const c=await this.ready();const {data}=await c.from('sanctuary_events').select('*').gte('ends_at',new Date().toISOString()).order('starts_at').limit(20);this.events=data||[];
    const live=this.events.find(e=>Date.parse(e.starts_at)<=Date.now());const el=$('#sanctuary-live');if(el){el.hidden=!live;if(live)el.querySelector('b').textContent=live.title;}
    const nx=live||this.events[0];if(nx&&S.set)S.set.setBill(live?'ON STAGE NOW':'UP NEXT',nx.title.toUpperCase(),live?'Tap to watch':new Date(nx.starts_at).toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'numeric'}));}catch(e){}},
  async chat(body){const c=await this.ready();if(!this.profile)return this.open('profile'),'Make your profile first so people know who is talking.';
   const {error}=await c.from('sanctuary_chat').insert({user_id:this.user.id,body:body.slice(0,280)});if(error)return /Slow down/.test(error.message)?'Slow down a little.':'That didn’t send. Try again.';
   return '';},
  subDMs(){if(this.dmSub||!this.user)return;this.dmSub=this.client.channel('sanc-dm-'+this.user.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'sanctuary_messages',filter:'recipient=eq.'+this.user.id},p=>{
    if(this.blocks.has(p.new.sender))return;this.unread=(this.unread||0)+1;const b=$('#sanctuary-hub');if(b)b.dataset.badge=this.unread;if(this.dlg&&this.dlg.open&&this.tab==='messages')this.render();}).subscribe();},

  open(tab,opts){this.tab=tab||this.tab||'people';this.opts=opts||{};if(!this.dlg)this.make();if(!this.dlg.open)this.dlg.showModal();this.render();this.ready().catch(()=>{this.body.innerHTML='<p class="sx-note">The community desk is offline right now. Walking around still works.</p>';});},
  make(){const d=document.createElement('dialog');d.className='sx';d.setAttribute('aria-label','Sanctuary Sessions');
   d.innerHTML='<div class="sx-top"><div><small>SANCTUARY SESSIONS</small><b>The community floor</b></div><button type="button" class="sx-x" aria-label="Close">✕</button></div><nav class="sx-tabs" role="tablist"></nav><div class="sx-body"></div>';
   document.body.append(d);this.dlg=d;this.body=d.querySelector('.sx-body');d.addEventListener('close',()=>{if(DJ.held){DJ.hold(false);this.body.textContent='';}});d.querySelector('.sx-x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close();});
   const tabs=[['people','People'],['dj','The DJ'],['courses','Courses'],['messages','Messages'],['boards','Boards'],['stage','Stage'],['resources','Resources'],['tenancy','Tenancy'],['profile','You']];
   const nav=d.querySelector('.sx-tabs');tabs.forEach(([k,l])=>{const b=document.createElement('button');b.type='button';b.dataset.t=k;b.textContent=l;b.onclick=()=>{this.tab=k;this.opts={};this.render();};nav.append(b);});},
  needAuth(why){if(this.user)return false;this.body.innerHTML='<div class="sx-card"><h3>Sign in to '+esc(why)+'</h3><p class="sx-note">Networking is free. Walking the roof needs no account; talking, messaging and posting do, so people can report and block.</p>'+
   '<form class="sx-form" id="sx-login"><label>Email<input type="email" required autocomplete="email" id="sx-email"></label><button class="pbtn wide tagit">Email me a sign-in code</button></form>'+
   '<form class="sx-form" id="sx-code" hidden><label>Code from the email<input inputmode="numeric" autocomplete="one-time-code" required id="sx-otp" maxlength="10"></label><button class="pbtn wide tagit">Sign in</button></form><p class="sx-msg" id="sx-am" role="status"></p></div>';
   const msg=t=>this.body.querySelector('#sx-am').textContent=t;
   this.body.querySelector('#sx-login').onsubmit=async e=>{e.preventDefault();msg('Sending…');try{const c=await this.ready();const r=await c.auth.signInWithOtp({email:this.body.querySelector('#sx-email').value.trim(),options:{emailRedirectTo:'https://jonswaii.com/resident/',shouldCreateUser:true}});if(r.error)throw r.error;
     this.body.querySelector('#sx-code').hidden=false;msg('Check your email. Type the code here, or open the link in this browser.');}catch(err){msg(err&&err.status===429?'Too many tries. Wait a minute.':'That email didn’t go out. Check the address and try again in a minute.');}};
   this.body.querySelector('#sx-code').onsubmit=async e=>{e.preventDefault();try{const c=await this.ready();const r=await c.auth.verifyOtp({email:this.body.querySelector('#sx-email').value.trim(),token:this.body.querySelector('#sx-otp').value.trim(),type:'email'});if(r.error)throw r.error;await this.setUser(r.data.user);this.render();}catch{msg('That code didn’t work. Use the newest email.');}};
   return true;},
  needProfile(){if(this.profile)return false;this.tab='profile';this.render('Make your profile first. It takes ten seconds.');return true;},
  async render(note){const d=this.dlg;if(!d)return;DJ.hold(false);d.querySelectorAll('.sx-tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===this.tab)));const B=this.body;B.innerHTML='<p class="sx-note">Loading…</p>';
   try{await this.ready();}catch{B.innerHTML='<p class="sx-note">The community desk is offline right now.</p>';return;}
   const fn=this['t_'+this.tab];if(fn)try{await fn.call(this,B,note);}catch(e){console.warn('sanctuary',e);B.innerHTML='<p class="sx-note">That didn’t load. Try again in a minute.</p>';}},

  /* People: everyone on the roof right now, plus the directory */
  async t_people(B){if(this.opts.report){const r=this.opts.report;this.opts={};return this.report(r[0],r[1],r[2]);}const c=this.client,pr=this.opts.presence;let html='';
   if(pr){await this.names_(pr.u?[pr.u]:[]);const prof=pr.u?this.names.get(pr.u):null;const full=pr.u?(await c.from('sanctuary_profiles').select('*').eq('user_id',pr.u).maybeSingle()).data:null;
    html+='<div class="sx-card sx-person"><i style="--c:'+DCOL[pr.d]+'"></i><h3>'+esc(full?full.display_name:pr.n)+'</h3><p class="sx-kick">'+esc(full?full.discipline:DISCIPLINES[pr.d])+(full&&full.city?' · '+esc(full.city):'')+'</p>'+
     (full?(full.bio?'<p>'+esc(full.bio)+'</p>':'')+links(full.links)+(full.open_to_collab?'<p class="sx-tag">Open to collabs</p>':''):'<p class="sx-note">Guest. No profile yet, so no messages. You can still wave.</p>')+
     '<div class="sx-row">'+(full?'<button class="pbtn tagit" data-dm="'+esc(full.user_id)+'">Message</button>':'')+'<button class="pbtn" data-wave>Wave</button><button class="pbtn" data-mute="'+esc(pr.key)+'">'+(S.muted.has(pr.key)?'Unhide':'Hide')+'</button>'+(full?'<button class="pbtn" data-block="'+esc(full.user_id)+'">'+(this.blocks.has(full.user_id)?'Unblock':'Block')+'</button>':'')+'<button class="pbtn" data-report="'+esc(full?full.user_id:'')+'" data-kind="'+(full?'profile':'presence')+'" data-tid="'+esc(full?full.user_id:pr.n)+'">Report</button></div></div>';}
   const here=[...S.people.values()];
   html+='<h4 class="sx-h">On the roof now · '+(here.length+(S.joined?1:0))+'</h4>'+(here.length?'<ul class="sx-list">'+here.map(o=>'<li><button data-pk="'+esc(o.key)+'"><i style="--c:'+DCOL[o.d]+'"></i><b>'+esc(o.n)+'</b><span>'+esc(DISCIPLINES[o.d])+(o.u?'':' · guest')+'</span></button></li>').join('')+'</ul>':'<p class="sx-note">Nobody else is up here this second. The directory below is everyone who made a profile.</p>');
   const f=this.opts.f??-1;const q=c.from('sanctuary_profiles').select('user_id,display_name,discipline,city,open_to_collab,bio').order('updated_at',{ascending:false}).limit(60);if(f>=0)q.eq('discipline',DISCIPLINES[f]);const {data}=await q;
   html+='<h4 class="sx-h">Artist directory</h4><div class="sx-chips">'+['All',...DISCIPLINES].map((l,i)=>'<button data-f="'+(i-1)+'" aria-pressed="'+(f===i-1)+'">'+esc(l)+'</button>').join('')+'</div>';
   const rows=(data||[]).filter(p=>!this.blocks.has(p.user_id));
   html+=rows.length?'<ul class="sx-list">'+rows.map(p=>'<li><button data-pu="'+esc(p.user_id)+'"><i style="--c:'+DCOL[DISCIPLINES.indexOf(p.discipline)]+'"></i><b>'+esc(p.display_name)+'</b><span>'+esc(p.discipline)+(p.city?' · '+esc(p.city):'')+(p.open_to_collab?' · open to collabs':'')+'</span></button></li>').join('')+'</ul>':'<p class="sx-note">No profiles yet'+(f>=0?' in this discipline':'')+'. Make yours in the You tab.</p>';
   B.innerHTML=html;this.wire(B);
   B.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{this.opts={presence:S.people.get(b.dataset.pk)};this.render();});
   B.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>{const p=rows.find(r=>r.user_id===b.dataset.pu);this.opts={presence:{key:'dir:'+p.user_id,n:p.display_name,d:Math.max(0,DISCIPLINES.indexOf(p.discipline)),u:p.user_id}};this.render();});
   B.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{this.opts={f:+b.dataset.f};this.render();});},
  wire(B){B.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{this.tab='messages';this.opts={with:b.dataset.dm};this.render();});
   B.querySelectorAll('[data-wave]').forEach(b=>b.onclick=()=>{$('#sanctuary-wave').click();});
   B.querySelectorAll('[data-mute]').forEach(b=>b.onclick=()=>{const k=b.dataset.mute;S.muted.has(k)?S.muted.delete(k):S.muted.add(k);LS.set('sanc-muted',[...S.muted]);this.render();});
   B.querySelectorAll('[data-block]').forEach(b=>b.onclick=async()=>{if(this.needAuth('block people'))return;const id=b.dataset.block;
    const r=this.blocks.has(id)?await this.client.from('sanctuary_blocks').delete().eq('blocker',this.user.id).eq('blocked',id):await this.client.from('sanctuary_blocks').insert({blocker:this.user.id,blocked:id});
    if(!r.error){this.blocks.has(id)?this.blocks.delete(id):this.blocks.add(id);}this.render();});
   B.querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>this.report(b.dataset.kind,b.dataset.tid,b.dataset.report||null));},
  report(kind,tid,uid){if(this.needAuth('report'))return;const B=this.body;
   B.innerHTML='<div class="sx-card"><h3>Report</h3><p class="sx-note">Only Jon sees reports. Blocking stops them messaging you right away.</p><form class="sx-form" id="sx-rep"><label>What happened?<textarea required minlength="3" maxlength="1000" rows="4"></textarea></label><button class="pbtn wide tagit">Send report</button></form><p class="sx-msg" role="status"></p></div>';
   B.querySelector('form').onsubmit=async e=>{e.preventDefault();const {error}=await this.client.from('sanctuary_reports').insert({reporter:this.user.id,target_user:uid||null,target_kind:kind,target_id:String(tid||'').slice(0,200),reason:B.querySelector('textarea').value.trim()});
    B.querySelector('.sx-msg').textContent=error?'That didn’t go through. Try again.':'Sent. Thank you.';if(!error)B.querySelector('form').hidden=true;};},

  /* The DJ */
  async t_dj(B,note){const G=guest()?cfg.guest:null,n=G?null:DJ.now(),L=DJ.log;const box=B.querySelector('.sg')||this.songs(),vt=B.querySelector('.vt')||this.votes();
   const keep=B.querySelector('.dj-guest');const gh=G?'<div class="sx-card dj-guest"><small class="sx-kick">GUEST DJ ON NOW</small><h3>'+esc(G.name)+'</h3>'+(/^https:\/\/www\.mixcloud\.com\//.test(G.mixcloud||'')?'<iframe title="'+esc(G.name)+' mix" width="100%" height="120" style="border:0" allow="autoplay" src="https://www.mixcloud.com/widget/iframe/?feed='+encodeURIComponent(G.mixcloud)+'"></iframe>':'')+'</div>':'';
   B.innerHTML='<div class="dj-slot">'+(keep?'':gh)+'</div><div class="sx-card dj-card"><small class="sx-kick">IN THE BOOTH</small><h3>Orange Blind</h3>'+(DJ.loot.length?'<p class="dj-loot">Stolen from you so far: '+DJ.loot.map(esc).join(', ')+'</p>':'')+'</div><div class="sg-slot"></div>'+
    '<ol class="sx-thread dj-thread" aria-live="polite">'+(L.length?'':'<li>What do you want? I’m working.</li>')+L.map(m=>'<li class="'+(m.role==='user'?'me':'')+'">'+esc(m.content)+'</li>').join('')+(DJ.busy?'<li class="dj-wait">Lighting something, one second…</li>':'')+'</ol>'+
    '<div class="sx-chips"><button>Roast me</button><button data-say="Roast battle. Three rounds. You go first, I clap back, and after round three you judge it honestly and say who won.">Roast battle</button><button>What is this song?</button><button>Give me my stuff back</button></div>'+
    '<form class="sx-form sx-send"><textarea required maxlength="300" rows="2" placeholder="Say something to him" aria-label="Message Orange Blind"></textarea><button class="pbtn tagit"'+(DJ.busy?' disabled':'')+'>Say it</button></form><p class="sx-note">He’s an AI character and he’s mean to everybody. Don’t tell him anything private.</p>';
   if(keep)B.querySelector('.dj-slot').append(keep);B.querySelector('.sg-slot').append(...(G?[box]:[vt,box]));
   const th=B.querySelector('.dj-thread');th.scrollTop=th.scrollHeight;
   const go=async v=>{v=v.trim();if(!v||DJ.busy)return;const p=DJ.talk(v);this.t_dj(B);await p;if(this.tab==='dj'&&this.dlg.open)this.t_dj(B);};
   B.querySelector('.sx-send').onsubmit=e=>{e.preventDefault();go(B.querySelector('.sx-send textarea').value);};B.querySelectorAll('.sx-chips button').forEach(b=>b.onclick=()=>go(b.dataset.say||b.textContent));},

  /* The crowd runs the music: vote to skip, vote for what plays next. One of each per signed-in person */
  votes(){const el=document.createElement('div');el.className='sx-card vt';DJ.vt=el;let msg='';
   const vote=async(b,a,ok)=>{if(!this.user){this.tab='profile';this.render();return;}b.disabled=true;const {data:r,error}=await this.client.rpc('sanctuary_vote',a);const e=error?'x':r&&r.error;msg=e?({gone:'That one’s already gone.',signin:'Sign in again first.'}[e]||'That didn’t work. Try again.'):ok(r||{});await DJ.loadDeck();el.paint();};
   el.paint=()=>{const n=DJ.now(),open=el.querySelector('details')?.open,L=DJ.line,k=DJ.skip||{};if(!n){el.innerHTML='<h3>Up next</h3><p>Nothing’s on yet. Play your song below.</p>';return;}
    const mine=n.deck&&this.user&&n.deck.by===this.user.id,cur=k.key&&(n.deck?k.key[0]==='d':k.key==='s'+n.key),house=SET.map((x,i)=>[x,i]).filter(([x,i])=>i!==n.i&&!L.some(l=>l.set_i===i));
    const row=(t,a,v,attr,my)=>'<li><b>'+esc(t)+'</b><span>'+esc(a||'Jon Swaii')+(v?' · '+v+(v===1?' vote':' votes'):'')+'</span><button class="pbtn" '+attr+(my?' disabled':'')+'>'+(my?'Voted':'Vote')+'</button></li>';
    el.innerHTML='<small class="sx-kick">PLAYING NOW</small><h3>'+esc(n.s.title)+'</h3><p>'+esc(n.s.artist||'Jon Swaii')+'</p><div class="sx-row"><button class="pbtn" data-skip>'+(mine?'Take my song off':'Vote to skip')+'</button>'+(n.deck&&n.deck.by&&!mine?'<button class="sx-back" data-rs>Report song</button>':'')+'</div>'+(cur?'<p class="vt-n">'+k.n+' of '+k.need+' skip votes</p>':'')+
     '<h4>Up next</h4>'+(L.length?'<ul class="vt-l">'+L.map(l=>{const h=l.set_i!=null?SET[l.set_i]||{}:l;return row(h.title||'A song',h.artist,l.votes,'data-next="'+esc(l.id)+'"',DJ.my.next===l.id||(l.set_i!=null&&DJ.my.next==='s'+l.set_i));}).join('')+'</ul><p class="sx-note">Most votes plays next.</p>':'<p>Nobody’s in line. Play yours, or vote for one of Jon’s.</p>')+
     (house.length?'<details'+(open?' open':'')+'><summary>Vote for one of Jon’s songs</summary><ul class="vt-l">'+house.map(([x,i])=>row(x.title,x.artist,0,'data-set="'+i+'"',false)).join('')+'</ul></details>':'')+'<p class="sx-msg" role="status">'+esc(msg)+'</p>';msg='';
    el.querySelector('[data-skip]').onclick=e=>{const w=DJ.now();vote(e.currentTarget,{p_kind:'skip',p_key:w.key||null,p_crowd:DJ.voters(),p_left:w.deck?0:w.left},r=>r.skipped?'Skipped. The crowd has spoken.':'Your vote’s in. '+r.n+' of '+r.need+'.');};
    const rs=el.querySelector('[data-rs]');if(rs)rs.onclick=()=>this.report('post','song: '+n.s.title,n.deck.by);
    el.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>vote(b,{p_kind:'next',p_key:b.dataset.next},()=>{DJ.my.next=b.dataset.next;return 'Your vote’s in.';}));
    el.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>vote(b,{p_kind:'next',p_set:+b.dataset.set,p_secs:SET[+b.dataset.set].sec},()=>{DJ.my.next='s'+b.dataset.set;return 'Your vote’s in.';}));};
   el.paint();return el;},

  /* Play your song: upload it and it plays, or joins the line if somebody's on */
  songs(){const el=document.createElement('div');el.className='sx-card sg';
   const paint=async msg=>{if(!this.user||!this.profile){el.innerHTML='<h3>Play your song</h3><p>Got a track? Put it on for the whole roof. Your own music only.</p><button class="pbtn wide tagit">'+(this.user?'Make your profile first':'Sign in to play it')+'</button>';el.querySelector('button').onclick=()=>{this.tab='profile';this.render();};return;}
     const {data}=await this.client.from('sanctuary_tracks').select('*').eq('user_id',this.user.id).order('created_at',{ascending:false});const T=data||[],st={approved:'Ready',declined:'Taken down'};
     el.innerHTML='<h3>Play your song</h3><p>Put your own track on and the whole roof hears it. If somebody’s on, you go in line.</p>'+(T.length?'<ul class="sg-l">'+T.map(k=>'<li><b>'+esc(k.title)+'</b><span>'+(st[k.status]||'')+(k.spins?' · played '+k.spins+(k.spins===1?' time':' times'):'')+'</span>'+(k.status==='approved'?'<button class="pbtn tagit" data-spin="'+k.id+'">Play it for everybody</button>':'')+'<button class="sx-back" data-rm="'+k.id+'">Remove</button></li>').join('')+'</ul>':'')+
      (T.length<5?'<details'+(T.length?'':' open')+'><summary>Add a song</summary><form class="sx-form"><label>Song title<input required maxlength="80"></label><label>Artist name<input required maxlength="40" value="'+esc(this.profile.display_name)+'"></label><label>MP3 or M4A, up to 20 MB<input type="file" required accept=".mp3,.m4a,audio/mpeg,audio/mp4"></label><label class="sx-check"><input type="checkbox" required> I made this and it’s mine to play, samples included</label><button class="pbtn wide tagit">Play it for everybody</button></form></details>':'')+'<p class="sx-msg" role="status">'+esc(msg||'')+'</p>';
     const say=t=>el.querySelector('.sx-msg').textContent=t;
     const spin=async id=>{const {data:r,error}=await this.client.rpc('sanctuary_spin',{p_track:id});const e=error?'x':r&&r.error;if(!e){await DJ.loadDeck();return r&&r.queued?'You’re in line. Get people to vote for you.':'You’re on in 3, 2, 1. Close this and watch.';}
       return {inline:'You already got one in line.',wait:'You just went. Give it 10 minutes and let somebody else up.',signin:'Sign in again first.'}[e]||'That didn’t work. Try again.';};
     el.querySelectorAll('[data-spin]').forEach(b=>b.onclick=async()=>{b.disabled=true;say(await spin(b.dataset.spin));b.disabled=false;});
     el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to remove';return;}const k=T.find(x=>x.id===b.dataset.rm);const {error}=await this.client.from('sanctuary_tracks').delete().eq('id',k.id);if(!error)await this.client.storage.from('sanctuary-songs').remove([k.path]);paint(error?'Couldn’t remove it.':'Gone.');});
     const f=el.querySelector('form');if(f)f.onsubmit=async e=>{e.preventDefault();const i=f.querySelectorAll('input'),file=i[2].files[0],btn=f.querySelector('button');if(!file)return;const ext=/\.m4a$/i.test(file.name)?'m4a':/\.mp3$/i.test(file.name)?'mp3':'';
       if(!ext)return say('That’s not an MP3 or M4A.');if(file.size>20971520)return say('That file’s over 20 MB. Export a smaller MP3.');btn.disabled=true;say('Checking the song…');
       const secs=await new Promise(ok=>{const a=new Audio(),u=URL.createObjectURL(file),end=v=>{URL.revokeObjectURL(u);ok(v);};a.preload='metadata';a.onloadedmetadata=()=>end(a.duration);a.onerror=()=>end(0);setTimeout(()=>end(0),12000);a.src=u;});
       if(!(secs>=20&&secs<=480)){btn.disabled=false;return say(secs?'Songs need to be between 20 seconds and 8 minutes.':'Couldn’t read that file. Try an MP3.');}
       say('Uploading…');const path=this.user.id+'/'+Date.now()+'.'+ext,up=await this.client.storage.from('sanctuary-songs').upload(path,file,{contentType:ext==='mp3'?'audio/mpeg':'audio/mp4'});if(up.error){btn.disabled=false;return say('The upload didn’t go through. Try again.');}
       const {data:nt,error}=await this.client.from('sanctuary_tracks').insert({user_id:this.user.id,title:i[0].value.trim(),artist:i[1].value.trim(),path,secs:Math.round(secs*10)/10,original:true}).select('id').single();
       if(error){await this.client.storage.from('sanctuary-songs').remove([path]);btn.disabled=false;return say(/Slow down/.test(error.message)?'Five songs a day max.':'That didn’t save. Try again.');}paint(await spin(nt.id));};};
   el.innerHTML='<p class="sx-note">Loading your songs…</p>';paint().catch(()=>{el.innerHTML='<p class="sx-note">Song requests didn’t load. Try again in a minute.</p>';});return el;},

  /* Courses: each sold on its own. Lesson videos and text only reach people who own the course (or on free lessons). */
  async t_courses(B){const L=cfg.courses||[],c=this.client,want=this.opts.i??-1;
   const [o,p,d]=await Promise.all([c.rpc('sanctuary_outline'),this.user?c.from('sanctuary_purchases').select('course,revoked'):{data:[]},this.user?c.from('sanctuary_progress').select('lesson_id'):{data:[]}]);
   this.outline=o.data||[];this.owned=new Set((p.data||[]).filter(x=>!x.revoked).map(x=>x.course));if(this.isTenant())(cfg.courses||[]).forEach(x=>this.owned.add(x.id));this.done=new Set((d.data||[]).map(x=>x.lesson_id));
   if(this.opts.course&&L.some(k=>k.id===this.opts.course))return this.course(B,L.find(k=>k.id===this.opts.course));
   const order=L.map((x,k)=>k).sort((a,b)=>(b===want)-(a===want));
   B.innerHTML='<h3>Learn from somebody who actually did it</h3><p class="sx-note">Taught by Jon. Buy one and keep it, or get all of them while you’re a $10 a month tenant.</p>'+order.map(k=>{const x=L[k],ls=this.outline.filter(l=>l.course===x.id),own=this.owned.has(x.id),fr=ls.some(l=>l.free&&l.published),dn=ls.filter(l=>this.done.has(l.id)).length;
    return '<div class="sx-card course" style="--c:'+esc(x.color||'#f3c56b')+'"><small class="sx-kick">'+esc(x.tag||'')+(ls.length?' · '+ls.length+(ls.length===1?' lesson':' lessons'):'')+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.blurb||'')+'</p>'+(!own&&x.presale?'<p class="cl-pre">'+esc(x.presale)+'</p>':'')+(own?bar(dn,ls.length):'')+(ls.length?'<button class="pbtn wide'+(own||fr?' tagit':'')+'" data-open="'+esc(x.id)+'">'+(own?(dn?'Keep going':'Start the course'):fr?'Watch the free lesson':'See every lesson')+'</button>':'')+'</div>';}).join('');
   B.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{this.opts={course:b.dataset.open};this.render();});},
  buy(x){const buy=okUrl(x.buy);if(this.owned.has(x.id))return '';
   if(!buy)return '<form class="sx-form" data-wait><label>Email me when it drops<input type="email" required maxlength="120" autocomplete="email" value="'+esc(this.user&&this.user.email||'')+'"></label><button class="pbtn wide tagit">Tell me when it’s out</button><p class="sx-msg" role="status"></p></form>';
   return this.user?'<a class="pbtn wide tagit" href="'+esc(buy+(buy.includes('?')?'&':'?')+'client_reference_id='+encodeURIComponent(this.user.id))+'" target="_blank" rel="noopener">Get the course'+(x.price?' · '+esc(x.price):'')+'</a><p class="sx-note">Secure checkout by Stripe. Come back here after you pay and tap <button class="sx-back" data-again>I paid, open it</button></p>':'<button class="pbtn wide tagit" data-signin>Sign in to get the course'+(x.price?' · '+esc(x.price):'')+'</button><p class="sx-note">The course opens on your account, so sign in first.</p>';},
  course(B,x){const ls=this.outline.filter(l=>l.course===x.id),own=this.owned.has(x.id),dn=ls.filter(l=>this.done.has(l.id)).length;let sec=null;
   B.innerHTML='<button class="sx-back" data-all>‹ All courses</button><div class="sx-card course" style="--c:'+esc(x.color||'#f3c56b')+'"><small class="sx-kick">'+esc(x.tag||'')+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.blurb||'')+'</p>'+(!own&&x.presale?'<p class="cl-pre">'+esc(x.presale)+'</p>':'')+(own?bar(dn,ls.length):this.buy(x))+'</div><ol class="cl">'+ls.map(l=>{const can=l.published&&(own||l.free),h=l.section!==sec?'<li class="cl-s">'+esc(l.section)+'</li>':'';sec=l.section;
     return h+'<li><button data-l="'+l.id+'"'+(can?'':' disabled')+'><i class="'+(this.done.has(l.id)?'ok':can?'go':'')+'">'+(this.done.has(l.id)?'✓':can?'▶':'')+'</i><b>'+esc(l.title)+'</b><span>'+(!l.published?'Coming soon':own?'':l.free?'Free':'Locked')+'</span></button></li>';}).join('')+'</ol>';
   B.querySelector('[data-all]').onclick=()=>{this.opts={};this.render();};B.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>this.lesson(B,x,+b.dataset.l));this.wireBuy(B,x);},
  wireBuy(B,x){const si=B.querySelector('[data-signin]');if(si)si.onclick=()=>{this.needAuth('get the course');};const ag=B.querySelector('[data-again]');if(ag)ag.onclick=()=>{this.opts={course:x.id};this.render();};
   const f=B.querySelector('[data-wait]');if(f)f.onsubmit=async e=>{e.preventDefault();const m=f.querySelector('.sx-msg'),b=f.querySelector('button'),sb=net();if(!sb){m.textContent='Offline right now. Try again in a minute.';return;}b.disabled=true;
     const {error}=await sb.from('signups').insert({contact:f.querySelector('input').value.trim(),name:S.me?S.me.n.slice(0,40):null,interests:['course: '+x.title],source:'course-'+x.id,visitor_id:ctx.me});
     if(error){b.disabled=false;m.textContent='That didn’t save. Try again.';}else{m.textContent='You’re on the list.';b.hidden=true;ctx.track&&ctx.track('course_waitlist',x.id);}};},
  async lesson(B,x,id){B.innerHTML='<p class="sx-note">Loading…</p>';const {data:l}=await this.client.from('sanctuary_lessons').select('*').eq('id',id).maybeSingle();if(!l){B.innerHTML='<button class="sx-back">‹ Back</button><p class="sx-note">That lesson isn’t open on this account.</p>';B.querySelector('.sx-back').onclick=()=>this.course(B,x);return;}
   DJ.hold(true);const open=this.outline.filter(q=>q.course===x.id&&q.published&&(this.owned.has(x.id)||q.free)),nx=open[open.findIndex(q=>q.id===id)+1],dn=this.done.has(id);
   B.innerHTML='<button class="sx-back">‹ '+esc(x.title)+'</button><p class="sx-kick">'+esc(l.section)+'</p><h3>'+esc(l.title)+'</h3>'+video(l.video_url,l.title)+'<div class="cl-body">'+md(l.body)+'</div><div class="sx-row">'+(this.user?'<button class="pbtn'+(dn?'':' tagit')+'" data-done>'+(dn?'Done ✓':'Mark it done')+'</button>':'')+(nx?'<button class="pbtn" data-next>Next: '+esc(nx.title)+'</button>':'')+'</div>'+(!this.owned.has(x.id)&&!nx?'<div class="sx-card course" style="--c:'+esc(x.color||'#f3c56b')+';margin-top:18px"><h3>Want the rest?</h3>'+this.buy(x)+'</div>':'');
   B.scrollTop=0;B.querySelector('.sx-back').onclick=()=>{DJ.hold(false);this.course(B,x);};this.wireBuy(B,x);
   const db=B.querySelector('[data-done]');if(db)db.onclick=async()=>{db.disabled=true;const was=this.done.has(id);const r=was?await this.client.from('sanctuary_progress').delete().eq('user_id',this.user.id).eq('lesson_id',id):await this.client.from('sanctuary_progress').insert({user_id:this.user.id,lesson_id:id});db.disabled=false;if(!r.error){was?this.done.delete(id):this.done.add(id);db.textContent=was?'Mark it done':'Done ✓';db.classList.toggle('tagit',was);}};
   const nb=B.querySelector('[data-next]');if(nb)nb.onclick=()=>this.lesson(B,x,nx.id);},

  /* Messages */
  async t_messages(B){if(this.needAuth('message artists')||this.needProfile())return;const c=this.client,me=this.user.id;this.unread=0;const hb=$('#sanctuary-hub');if(hb)delete hb.dataset.badge;
   const w=this.opts.with;if(w){await this.names_([w]);const who=this.names.get(w)||{display_name:'Artist'};
    const {data}=await c.from('sanctuary_messages').select('*').or(`and(sender.eq.${me},recipient.eq.${w}),and(sender.eq.${w},recipient.eq.${me})`).order('created_at',{ascending:true}).limit(200);
    c.rpc('sanctuary_mark_read',{p_from:w});const blocked=this.blocks.has(w);
    B.innerHTML='<button class="sx-back">‹ All messages</button><h3 class="sx-h">'+esc(who.display_name)+'</h3><ol class="sx-thread">'+(data||[]).map(m=>'<li class="'+(m.sender===me?'me':'')+'">'+esc(m.body)+'<small>'+new Date(m.created_at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</small></li>').join('')+'</ol>'+
     (blocked?'<p class="sx-note">You blocked this person.</p>':'<form class="sx-form sx-send"><textarea required maxlength="2000" rows="2" placeholder="Write a message"></textarea><button class="pbtn tagit">Send</button></form>')+'<p class="sx-msg" role="status"></p><div class="sx-row"><button class="pbtn" data-block="'+esc(w)+'">'+(blocked?'Unblock':'Block')+'</button><button class="pbtn" data-report="'+esc(w)+'" data-kind="message" data-tid="'+esc(w)+'">Report</button></div>';
    B.querySelector('.sx-back').onclick=()=>{this.opts={};this.render();};this.wire(B);const th=B.querySelector('.sx-thread');th.scrollTop=th.scrollHeight;
    const f=B.querySelector('.sx-send');if(f)f.onsubmit=async e=>{e.preventDefault();const t=f.querySelector('textarea'),v=t.value.trim();if(!v)return;const {error}=await c.from('sanctuary_messages').insert({sender:me,recipient:w,body:v});
     if(error){B.querySelector('.sx-msg').textContent=/Slow down/.test(error.message)?'Slow down a little.':'Couldn’t send. They may not accept messages.';return;}this.render();};return;}
   const {data}=await c.from('sanctuary_messages').select('sender,recipient,body,created_at,read_at').order('created_at',{ascending:false}).limit(300);const conv=new Map();
   (data||[]).forEach(m=>{const o=m.sender===me?m.recipient:m.sender;if(this.blocks.has(o))return;if(!conv.has(o))conv.set(o,{last:m,unread:0});if(m.recipient===me&&!m.read_at)conv.get(o).unread++;});
   await this.names_([...conv.keys()]);
   B.innerHTML='<h4 class="sx-h">Messages</h4>'+(conv.size?'<ul class="sx-list">'+[...conv].map(([o,v])=>'<li><button data-w="'+esc(o)+'"><b>'+esc((this.names.get(o)||{}).display_name||'Artist')+(v.unread?' <em>'+v.unread+' new</em>':'')+'</b><span>'+esc(v.last.body.slice(0,80))+'</span></button></li>').join('')+'</ul>':'<p class="sx-note">No conversations yet. Tap someone on the roof or in People to message them.</p>');
   B.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{this.opts={with:b.dataset.w};this.render();});},

  /* Boards: collabs, opportunities, community events */
  async t_boards(B){const c=this.client,bd=this.opts.b||'collab';const names={collab:'Collaboration',jobs:'Opportunities & jobs',events:'Community events'};
   const {data}=await c.from('sanctuary_posts').select('*').eq('board',bd).order(bd==='events'?'event_at':'created_at',{ascending:bd==='events'}).limit(60);
   const rows=(data||[]).filter(p=>!this.blocks.has(p.author)&&(bd!=='events'||!p.event_at||Date.parse(p.event_at)>Date.now()-864e5));await this.names_(rows.map(r=>r.author));
   B.innerHTML='<div class="sx-chips">'+Object.entries(names).map(([k,l])=>'<button data-b="'+k+'" aria-pressed="'+(k===bd)+'">'+l+'</button>').join('')+'</div>'+
    '<button class="pbtn wide tagit" id="sx-new">Post to '+names[bd]+'</button>'+
    (rows.length?'<ul class="sx-posts">'+rows.map(p=>'<li><h3>'+esc(p.title)+'</h3><p class="sx-kick">'+esc((this.names.get(p.author)||{}).display_name||'Artist')+' · '+(p.event_at?new Date(p.event_at).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):new Date(p.created_at).toLocaleDateString())+'</p><p>'+esc(p.body)+'</p>'+(okUrl(p.link)?'<a href="'+esc(okUrl(p.link))+'" target="_blank" rel="noopener nofollow ugc">Link ↗</a>':'')+
     '<div class="sx-row">'+(this.user&&p.author!==this.user.id?'<button class="pbtn" data-dm="'+esc(p.author)+'">Message</button>':'')+(this.user&&p.author===this.user.id?'<button class="pbtn" data-del="'+p.id+'">Delete</button>':'<button class="pbtn" data-report="'+esc(p.author)+'" data-kind="post" data-tid="'+p.id+'">Report</button>')+'</div></li>').join('')+'</ul>':'<p class="sx-note">Nothing posted here yet. Be the first.</p>');
   B.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{this.opts={b:b.dataset.b};this.render();});this.wire(B);
   B.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{await c.from('sanctuary_posts').delete().eq('id',+b.dataset.del);this.render();});
   B.querySelector('#sx-new').onclick=()=>{if(this.needAuth('post')||this.needProfile())return;
    B.innerHTML='<button class="sx-back">‹ Back</button><form class="sx-form" id="sx-post"><h3>'+names[bd]+'</h3><label>Title<input required minlength="3" maxlength="120"></label><label>Details<textarea required maxlength="2000" rows="5"></textarea></label>'+(bd==='events'?'<label>When<input type="datetime-local" required></label>':'')+'<label>Link (optional)<input type="url" placeholder="https://"></label><button class="pbtn wide tagit">Post it</button><p class="sx-msg" role="status"></p></form>';
    B.querySelector('.sx-back').onclick=()=>this.render();const f=B.querySelector('form');f.onsubmit=async e=>{e.preventDefault();const i=f.querySelectorAll('input');const link=okUrl(f.querySelector('[type=url]').value.trim())||null;
     const row={author:this.user.id,board:bd,title:i[0].value.trim(),body:f.querySelector('textarea').value.trim(),link};if(bd==='events')row.event_at=new Date(f.querySelector('[type=datetime-local]').value).toISOString();
     const {error}=await c.from('sanctuary_posts').insert(row);if(error){f.querySelector('.sx-msg').textContent=/Slow down/.test(error.message)?'Five posts an hour max. Try later.':'Couldn’t post. Check the fields.';return;}this.render();};};},

  /* Stage: schedule, apply, live now */
  async t_stage(B){await this.loadEvents();const ev=this.events,now=Date.now(),kinds={open_mic:'Open mic',showcase:'Artist showcase',performance:'Performance',session:'Session'};
   const live=ev.find(e=>Date.parse(e.starts_at)<=now);let mine=[];if(this.user)mine=(await this.client.from('sanctuary_stage_apps').select('act_name,format,status,created_at').order('created_at',{ascending:false})).data||[];
   B.innerHTML=(live?'<div class="sx-card sx-live"><small>ON STAGE NOW</small><h3>'+esc(live.title)+'</h3><p>'+esc(live.description||'')+'</p>'+(okUrl(live.stream_url)?'<a class="pbtn wide tagit" href="'+esc(okUrl(live.stream_url))+'" target="_blank" rel="noopener">Watch the stream ↗</a>':'')+'<p class="sx-note">React from the roof with 👏 and talk in the roof chat.</p></div>':'')+
    '<h4 class="sx-h">Upcoming</h4>'+(ev.filter(e=>e!==live).length?'<ul class="sx-posts">'+ev.filter(e=>e!==live).map(e=>'<li><p class="sx-kick">'+kinds[e.kind]+' · '+new Date(e.starts_at).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</p><h3>'+esc(e.title)+'</h3>'+(e.host?'<p>Hosted by '+esc(e.host)+'</p>':'')+(e.description?'<p>'+esc(e.description)+'</p>':'')+'</li>').join('')+'</ul>':'<p class="sx-note">No sets on the calendar yet. Apply below and you could be the first.</p>')+
    '<h4 class="sx-h">Apply to perform</h4>'+(mine.length?'<ul class="sx-list">'+mine.map(a=>'<li><b>'+esc(a.act_name)+'</b><span>'+kinds[a.format]+' · '+esc(a.status)+'</span></li>').join('')+'</ul>':'')+
    '<form class="sx-form" id="sx-apply"><label>Act or artist name<input required minlength="2" maxlength="80"></label><label>Format<select required><option value="open_mic">Open mic</option><option value="showcase">Artist showcase</option><option value="performance">Full performance</option></select></label><label>Link to your work<input type="url" placeholder="https://"></label><label>What would you do?<textarea required minlength="10" maxlength="1200" rows="3"></textarea></label><button class="pbtn wide tagit">Send application</button><p class="sx-msg" role="status"></p></form>';
   const f=B.querySelector('#sx-apply');f.onsubmit=async e=>{e.preventDefault();if(this.needAuth('apply')||this.needProfile())return;const i=f.querySelectorAll('input');
    const {error}=await this.client.from('sanctuary_stage_apps').insert({user_id:this.user.id,act_name:i[0].value.trim(),discipline:this.profile.discipline,format:f.querySelector('select').value,link:okUrl(i[1].value.trim())||null,pitch:f.querySelector('textarea').value.trim()});
    f.querySelector('.sx-msg').textContent=error?(/Slow down/.test(error.message)?'Three applications a day max.':'Couldn’t send. Check the fields.'):'Sent. You’ll hear back by message.';if(!error)setTimeout(()=>this.render(),1200);};},

  /* Resources */
  async t_resources(B){const lib=cfg.resources||[],open=this.opts.cat;
   let html='<p class="sx-note">Free to everyone. Directories list real companies; being listed is not an endorsement, and terms change, so check each one.</p>';
   html+=lib.map(cat=>'<details class="sx-cat"'+(open===cat.id?' open':'')+'><summary>'+esc(cat.title)+'<span>'+cat.items.length+'</span></summary><ul class="sx-res">'+cat.items.map(it=>'<li><a href="'+esc(okUrl(it.url))+'" target="_blank" rel="noopener">'+esc(it.title)+' ↗</a><span>'+esc(it.note||'')+'</span></li>').join('')+'</ul></details>').join('');
   html+='<h4 class="sx-h">Full courses</h4><button class="pbtn wide tagit" data-courses>See the courses</button>';
   const dl=cfg.downloads||[];html+='<h4 class="sx-h">Free beats & downloads</h4>'+(dl.length?'<ul class="sx-res">'+dl.map(d=>'<li><a href="'+esc(d.url)+'" download>'+esc(d.title)+' ↓</a><span>'+esc(d.note||'')+'</span></li>').join('')+'</ul>':'<p class="sx-note">The first free drops land here soon.</p>');
   B.innerHTML=html;B.querySelector('[data-courses]').onclick=()=>{this.tab='courses';this.opts={};this.render();};},

  /* Tenancy */
  async t_tenancy(B){const link=okUrl(cfg.tenancyLink||''),t=this.isTenant();let html='<div class="sx-card"><small class="sx-kick">TENANCY · $10 A MONTH</small><h3>'+(t?'You’re a tenant.':'Move in.')+'</h3><p>Networking, messaging, boards and the stage stay free for everyone. Tenancy adds:</p><ul class="sx-perks">'+
    ['Every course, for as long as you’re a tenant','20% off every beat lease','One custom welcome beat made for you (one per member, not monthly)','Exclusive digital resources and selected premium downloads','Stronger clues for the physical art hunts around Richmond','First shot at production opportunities','Possible free prints when production allows (you cover shipping)'].map(p=>'<li>'+p+'</li>').join('')+'</ul>';
   if(t){const v=(await this.client.from('sanctuary_vault').select('*').order('created_at',{ascending:false})).data||[];const br=(await this.client.from('sanctuary_beat_requests').select('*').maybeSingle()).data;
    html+='<p class="sx-kick">Active'+(this.tenant.current_period_end?' · renews '+new Date(this.tenant.current_period_end).toLocaleDateString():'')+'</p></div>';
    html+='<h4 class="sx-h">Your welcome beat</h4>'+(br?'<p class="sx-note">Requested · '+esc(br.status.replace('_',' '))+(okUrl(br.delivered_url||'')?' · <a href="'+esc(okUrl(br.delivered_url))+'" target="_blank" rel="noopener">Download ↗</a>':'')+'</p>':'<form class="sx-form" id="sx-beat"><label>Describe the vibe (tempo, mood, artists you like)<textarea required minlength="10" maxlength="800" rows="3"></textarea></label><label>Reference link (optional)<input type="url" placeholder="https://"></label><button class="pbtn wide tagit">Request my beat</button><p class="sx-msg" role="status"></p></form>');
    html+='<h4 class="sx-h">The vault</h4>'+(v.length?'<ul class="sx-res">'+v.map(x=>'<li>'+(okUrl(x.url||'')?'<a href="'+esc(okUrl(x.url))+'" target="_blank" rel="noopener">'+esc(x.title)+' ↗</a>':'<b>'+esc(x.title)+'</b>')+'<span>'+esc(x.body||'')+'</span></li>').join('')+'</ul>':'<p class="sx-note">First tenant drops are on the way.</p>');}
   else{if(!this.user)html+='<p class="sx-note">Sign in first so the tenancy attaches to your account.</p><button class="pbtn wide tagit" id="sx-signin">Sign in</button>';
    else if(link)html+='<a class="pbtn wide tagit" id="sx-pay" href="'+esc(link+(link.includes('?')?'&':'?')+'client_reference_id='+encodeURIComponent(this.user.id))+'" target="_blank" rel="noopener">Become a tenant · $10/mo</a><p class="sx-note">Secure checkout by Stripe. Cancel any time. Your tenancy switches on a few seconds after payment; reopen this tab.</p>';
    else html+='<p class="sx-note">Checkout opens soon.</p>';html+='</div>';}
   B.innerHTML=html;const si=B.querySelector('#sx-signin');if(si)si.onclick=()=>{this.tab='profile';this.render();};
   const bf=B.querySelector('#sx-beat');if(bf)bf.onsubmit=async e=>{e.preventDefault();const {error}=await this.client.from('sanctuary_beat_requests').insert({user_id:this.user.id,vibe:bf.querySelector('textarea').value.trim(),reference_link:okUrl(bf.querySelector('input').value.trim())||null});bf.querySelector('.sx-msg').textContent=error?'Couldn’t send. You may have already requested one.':'Requested. Jon will message you when it’s ready.';if(!error)setTimeout(()=>this.render(),1200);};},

  /* You: account + profile */
  async t_profile(B,note){if(this.needAuth('make your profile'))return;const p=this.profile||{display_name:S.me?S.me.n:LS.get('sanc-name',''),discipline:S.me?DISCIPLINES[S.me.d]:'',links:[],open_to_collab:true};
   B.innerHTML=(note?'<p class="sx-msg">'+esc(note)+'</p>':'')+'<form class="sx-form" id="sx-prof"><label>Display name<input required minlength="2" maxlength="32" value="'+esc(p.display_name||'')+'"></label><label>Creative discipline<select required><option value="">Choose</option>'+DISCIPLINES.map(d=>'<option'+(d===p.discipline?' selected':'')+'>'+esc(d)+'</option>').join('')+'</select></label>'+
    '<label>City (optional)<input maxlength="60" value="'+esc(p.city||'')+'"></label><label>About you<textarea maxlength="500" rows="3">'+esc(p.bio||'')+'</textarea></label><label>Portfolio links (one per line, up to 5)<textarea rows="3" placeholder="https://">'+esc((p.links||[]).join('\n'))+'</textarea></label>'+
    '<label class="sx-check"><input type="checkbox"'+(p.open_to_collab?' checked':'')+'> Open to collaborations</label><button class="pbtn wide tagit">Save profile</button><p class="sx-msg" role="status"></p></form><p class="sx-note">Signed in as '+esc(this.user.email||'resident')+'.</p><button class="pbtn" id="sx-out">Sign out</button>';
   const f=B.querySelector('form');f.onsubmit=async e=>{e.preventDefault();const i=f.querySelectorAll('input'),ta=f.querySelectorAll('textarea');const name=cleanName(i[0].value);if(!name){f.querySelector('.sx-msg').textContent='Pick a different display name.';return;}
    const links=ta[1].value.split(/\s+/).map(okUrl).filter(Boolean).slice(0,5);const row={user_id:this.user.id,display_name:name,discipline:f.querySelector('select').value,city:i[1].value.trim()||null,bio:ta[0].value.trim()||null,links,open_to_collab:i[2].checked};
    const {data,error}=await this.client.from('sanctuary_profiles').upsert(row).select().single();if(error){f.querySelector('.sx-msg').textContent='Couldn’t save. Check the fields.';return;}
    this.profile=data;this.names.set(data.user_id,data);if(S.me){S.me.n=data.display_name;S.me.u=this.user.id;if(S.live&&S.joined)S.ch.track(meta());}f.querySelector('.sx-msg').textContent='Saved.';ui();};
   B.querySelector('#sx-out').onclick=async()=>{await this.client.auth.signOut({scope:'local'});await this.setUser(null);this.render();};}
 };
 const bar=(a,b)=>'<div class="cl-bar"><i style="width:'+(b?Math.round(a/b*100):0)+'%"></i></div><p class="sx-note">'+a+' of '+b+' done</p>';
 function video(u,t){u=okUrl(u||'');if(!u)return '';const x=new URL(u),h=x.hostname.replace(/^(www|m)\./,'');let src='';
  if(h==='youtu.be'||h==='youtube.com'){const id=h==='youtu.be'?x.pathname.slice(1):(x.searchParams.get('v')||x.pathname.split('/').pop());if(/^[\w-]{11}$/.test(id))src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1';}
  else if(h==='vimeo.com'){const m=x.pathname.match(/^\/(\d+)(?:\/(\w+))?/);if(m)src='https://player.vimeo.com/video/'+m[1]+(m[2]?'?h='+m[2]:'');}else if(h==='player.vimeo.com')src=u;
  if(src)return '<div class="cl-vid"><iframe title="'+esc(t)+'" src="'+esc(src)+'" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div>';
  return '<div class="cl-vid"><video controls playsinline preload="metadata" src="'+esc(u)+'"></video></div>';}
 // tiny safe formatter: everything is escaped first, then **bold**, lists and https links
 function md(t){let out='',list='';const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,(_,a,u)=>'<a href="'+u+'" target="_blank" rel="noopener">'+a+'</a>');const end=()=>{if(list){out+='</'+list+'>';list='';}};
  String(t||'').split('\n').forEach(r=>{const s=r.trim(),u=s.match(/^[-*]\s+(.*)/),n=s.match(/^\d+\.\s+(.*)/),k=u?'ul':n?'ol':'';if(k){if(list!==k){end();out+='<'+k+'>';list=k;}out+='<li>'+inl((u||n)[1])+'</li>';}else{end();if(s)out+=/^#+\s/.test(s)?'<h4>'+inl(s.replace(/^#+\s/,''))+'</h4>':'<p>'+inl(s)+'</p>';}});end();return out;}
 function links(arr){const l=(arr||[]).map(okUrl).filter(Boolean);return l.length?'<ul class="sx-links">'+l.map(u=>'<li><a href="'+esc(u)+'" target="_blank" rel="noopener nofollow ugc">'+esc(new URL(u).hostname.replace(/^www\./,''))+' ↗</a></li>').join('')+'</ul>':'';}
 S.hub=HUB;
 return {tick,tap,build,state:S,hub:HUB};
}
