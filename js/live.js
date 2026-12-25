/* The live sit-down: Jon and one artist in the Studio on two screens, hearing the same second of the same beat.
   Opened from /?live=<personal tape id>#listen (Jon adds &host=1). Everything they build is a flat map of keys, newest change wins:
   play, stage (this session only) · keep.<beat>, note.<beat>, pin.<beat>.<id>, name, due, move.host, move.guest (saved to the tape).
   Everybody runs on one clock: the server sets it, then the guest tunes to Jon's over the live channel. */
window.LIVE=async function(id,host){
const K=window.BEATS.kit,{call,esc,usd,cas,meta,hue,licBox,pay,spin}=K,S=window.SITE.supabase,root=document.documentElement;
const role=host?'host':'guest',uid=Math.random().toString(36).slice(2,10),R=document.createElement('div');R.className='lv';R.setAttribute('role','dialog');R.setAttribute('aria-modal','true');R.setAttribute('aria-label','Live sit-down');
R.innerHTML='<div class="lv-room"><div class="lv-who" role="status"></div><div class="lv-fly" aria-hidden="true"></div></div><div class="lv-p"><p class="lv-n">Opening the studio…</p></div>';document.body.append(R);root.classList.add('ps-open','lv-on');
const P=R.querySelector('.lv-p'),q=s=>P.querySelector(s),qa=s=>[...P.querySelectorAll(s)],A=new Audio();A.preload='auto';
let D,T,BT,M={},off=0,ch=null,sb=null,inn=false,blocked=false,dead=false,here={},view='',src='',urls={},said='',best=1e9,dirty={},saveT=0,lastSeek=0,startT=0,lost=false,tk=0,ck=0,sc=null;
const now=()=>Date.now()+off,by=i=>BT.find(b=>b.id===i),open_=b=>!b.gone,val=k=>M[k]?M[k].v:undefined,them=()=>host?T.for_name:'Jon',mine=host?'Jon':null,nm=r=>r==='host'?'Jon':T.for_name;
const leave=()=>{dead=true;flush();A.pause();clearInterval(tk);clearInterval(ck);if(sb)sb.removeAllChannels();Object.values(urls).forEach(u=>typeof u==='string'&&u.startsWith('blob:')&&URL.revokeObjectURL(u));R.remove();root.classList.remove('ps-open','lv-on');spin(false);history.replaceState(null,'',location.pathname+'#listen');};
const t0=Date.now();try{const x=await Promise.all([call({action:'tape',tape:id,host:!!host}),K.info()]);D=x[0];}catch(e){D={error:'busy'};}
if(!D.tape){P.innerHTML='<h2>'+(D.error==='gone'?'This room is closed.':'The room didn’t load.')+'</h2><p class="lv-n">'+(D.error==='gone'?'Ask Jon for a new link.':'Check your signal and try again.')+'</p><button type="button" class="lv-go">'+(D.error==='gone'?'Look around the building':'Try again')+'</button>';q('.lv-go').onclick=()=>D.error==='gone'?leave():location.reload();return;}
off=D.now?D.now-(t0+Date.now())/2:0;T=D.tape;BT=D.beats;M=D.live||{};const col=hue(T.id),L=BT.filter(open_);

/* ---- the shared map ---- */
const okKey=k=>/^(play|stage|name|due|move\.(host|guest)|(keep|note)\.[0-9a-f-]{36}|pin\.[0-9a-f-]{36}\.[a-z0-9]{1,12})$/.test(k);
const okVal=(k,v)=>{if(v===null)return k!=='play';const N=x=>typeof x==='number'&&isFinite(x);
  if(k==='play')return !!v&&!!by(v.b)&&N(v.pos)&&N(v.at)&&typeof v.on==='boolean'&&(v.loop===null||Array.isArray(v.loop)&&v.loop.length===2&&N(v.loop[0])&&N(v.loop[1])&&v.loop[1]>=1);
  if(k==='stage')return v==='listen'||v==='wrap';if(k.startsWith('pin.'))return N(v.t)&&typeof v.l==='string'&&v.l.length<=40;if(k.startsWith('keep.'))return v===false||N(v);return typeof v==='string'&&v.length<=600;};
const keepSaved=k=>k!=='play'&&k!=='stage';
function set(o,say){const m={};Object.entries(o).forEach(([k,v])=>{m[k]=M[k]={v,t:Math.max(Math.round(now()),((M[k]||{}).t||0)+1)};if(keepSaved(k))dirty[k]=M[k];});
  send('op',{m,say:say||'',by:role});if(say)line('You '+say);if(Object.keys(dirty).length){clearTimeout(saveT);saveT=setTimeout(flush,1500);}changed(Object.keys(o));}
async function flush(){if(!D||!Object.keys(dirty).length)return;const map=dirty;dirty={};try{const r=await fetch(S.url+'/functions/v1/beat-store',{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({action:'live_save',tape:T.id,map})});if(!r.ok)throw 0;const j=await r.json();if(j.error)throw 0;}catch(e){dirty={...map,...dirty};if(!dead){line('That last change isn’t saved yet. Trying again.');clearTimeout(saveT);saveT=setTimeout(flush,6000);}}}
function take(m){const ks=[];if(!m||typeof m!=='object')return ks;Object.entries(m).slice(0,500).forEach(([k,x])=>{if(!okKey(k)||!x||!Number.isFinite(x.t)||x.t>now()+60000||!okVal(k,x.v)||M[k]&&M[k].t>=x.t)return;M[k]={v:x.v,t:x.t};ks.push(k);});return ks;}
const send=(event,payload)=>{if(ch&&ch.state==='joined')ch.send({type:'broadcast',event,payload:{...payload,u:uid}});};
function line(t){said=t;const e=q('.lv-say');if(e)e.textContent=t;}

/* ---- the live channel ---- */
async function connect(){try{const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');sb=createClient(S.url,S.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'swaii-live'}});}catch(e){lost=true;who();return;}
  if(dead)return;ch=sb.channel('sit-'+T.id,{config:{presence:{key:uid},broadcast:{self:false}}});
  ch.on('presence',{event:'sync'},()=>{const s=ch.presenceState(),was=theyIn();here={};Object.entries(s).forEach(([k,v])=>{if(k!==uid&&v[0])here[k]=v[0];});if(!was&&theyIn())line(them()+' walked in.');else if(was&&!theyIn())line(them()+' stepped out. Everything’s still saved.');who();});
  ch.on('broadcast',{event:'op'},({payload:p})=>{if(!p)return;const ks=take(p.m);if(p.say&&typeof p.say==='string')line(nm(p.by==='host'?'host':'guest')+' '+p.say.slice(0,90));if(ks.length)changed(ks);});
  ch.on('broadcast',{event:'hi'},()=>send('op',{m:M,by:role}));
  ch.on('broadcast',{event:'fx'},({payload:p})=>p&&fly(p.e));
  ch.on('broadcast',{event:'p'},({payload:p})=>{if(host&&p)send('q',{to:p.u,a:p.a,h:now()});});
  ch.on('broadcast',{event:'q'},({payload:p})=>{if(host||!p||p.to!==uid||!Number.isFinite(p.h)||!Number.isFinite(p.a))return;const rt=Date.now()-p.a;if(rt<0||rt>4000)return;if(rt<best+15){best=Math.min(best,rt);const d=p.h-((p.a+Date.now())/2+off);if(Math.abs(d)<600000)off+=d;}});
  ch.subscribe(s=>{lost=s!=='SUBSCRIBED';who();if(s==='SUBSCRIBED'){mark();send('hi',{});best=1e9;for(let i=0;i<6;i++)setTimeout(ping,150+i*350);}});}
const ping=()=>{if(!host)send('p',{a:Date.now()});},theyIn=()=>Object.values(here).some(h=>h.role!==role&&h.inn);
let lastMark='';function mark(){if(!ch||ch.state!=='joined')return;const p={role,inn,hear:inn&&!blocked&&!!src&&!A.paused,ready:src};const s=JSON.stringify(p);if(s===lastMark)return;lastMark=s;ch.track(p);}
function who(){const w=R.querySelector('.lv-who'),t=Object.values(here).find(h=>h.role!==role),pl=val('play');let m='';
  if(lost)m='Reconnecting…';else if(!t)m='Waiting on '+them();else if(!t.inn)m=them()+' is at the door';else if(pl&&pl.on)m=t.hear&&t.ready===pl.b?them()+' hears it':them()+'’s phone is loading it';else m=them()+' is here';
  w.innerHTML='<span class="on">You</span><span class="'+(t&&t.inn&&!lost?'on':'')+'"></span>';w.lastChild.textContent=m;const d=q('.lv-dw');if(d)d.textContent=t?them()+(t.inn?' is already in here.':' is at the door too.'):host?'':'Jon’s not in yet. Go in and get comfortable.';}
function fly(e){if(!['🔥','🤯','💀'].includes(e))return;const s=document.createElement('i');s.textContent=e;s.style.left=20+Math.random()*60+'%';R.querySelector('.lv-fly').append(s);setTimeout(()=>s.remove(),1900);}

/* ---- one beat, two phones ---- */
const dur=()=>src&&val('play')&&src===val('play').b&&A.duration?A.duration:1e6;
function pos(){const p=val('play');if(!p)return 0;let x=p.on?p.pos+Math.max(0,now()-p.at)/1000:p.pos;if(p.loop&&p.on&&x>=p.loop[0]+p.loop[1])x=p.loop[0]+(x-p.loop[0])%p.loop[1];return Math.max(0,x);}
const going=()=>{const p=val('play');return !!p&&p.on&&pos()<dur()-.05;};
function load(i){if(urls[i])return Promise.resolve(urls[i]);const b=by(i);if(!b)return Promise.resolve('');const f=load[i]=load[i]||fetch(b.url).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(x=>urls[i]=URL.createObjectURL(x)).catch(()=>urls[i]=b.url).finally(()=>delete load[i]);return f;}
async function cue(i){if(src===i||cue.on===i)return;cue.on=i;const u=await load(i);if(cue.on!==i||dead)return;cue.on='';src=i;A.pause();A.src=u;A.load();const n=L[L.findIndex(b=>b.id===i)+1];if(n)setTimeout(()=>!dead&&load(n.id),2500);tick();}
function start(){if(!A.paused||start.on)return;start.on=1;A.play().then(()=>{blocked=false;}).catch(e=>{if(e&&e.name==='NotAllowedError')blocked=true;}).finally(()=>{start.on=0;tap();mark();});}
function tick(){if(!inn||dead)return;const p=val('play');if(p){if(src!==p.b)cue(p.b);else if(A.readyState>0){const w=pos(),g=going();
    if(g&&!blocked){if(now()<p.at){if(!startT){A.currentTime=p.pos;startT=setTimeout(()=>{startT=0;tick();},p.at-now());}}
      else{if(A.paused){A.currentTime=w;start();}const e=A.currentTime-w,t=Date.now();if(Math.abs(e)>.3&&(t-lastSeek>1500||Math.abs(e)>1)){A.currentTime=w+.04;lastSeek=t;A.playbackRate=1;}else A.playbackRate=Math.abs(e)>.03?1-Math.max(-.04,Math.min(.04,e*.5)):1;}}
    else if(!g&&!A.paused){A.pause();A.playbackRate=1;}}}
  if(sc&&q('.lv-bar')){sc.paint();const d=dur(),c=q('.lv-tm');if(c)c.textContent=clock(pos())+(d<1e6?' / '+clock(d):'');}
  const g=going();if(tick.g!==g){tick.g=g;spin(g);qa('[data-pp]').forEach(b=>{b.textContent=g?'❚❚':'▶';b.setAttribute('aria-label',g?'Pause for both of you':'Play for both of you');});paintRows();}
  if(Date.now()-(tick.m||0)>1000){tick.m=Date.now();mark();who();}}
A.onloadedmetadata=()=>{tick();pins();};
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function tap(){const b=q('.lv-tap');if(b)b.hidden=!blocked;}
const go=(b,x,on,loop,say)=>set({play:{b,pos:Math.max(0,x),on,at:Math.round(now()+(on?450:0)),loop:loop||null}},say);
const cur=()=>{const p=val('play');return (p&&by(p.b))||L[0];};
function pp(){const p=val('play'),b=cur();if(going())go(b.id,pos(),false,p.loop,'paused it.');else go(b.id,p&&p.b===b.id&&pos()<dur()-.5?pos():0,true,p&&p.b===b.id?p.loop:null,'pressed play.');}
function to(b,say){if(b)go(b.id,0,true,null,say||'put on '+b.title+'.');}
const nextOf=(b,d)=>L[L.indexOf(b)+d];

/* ---- screens ---- */
const kept=()=>L.filter(b=>typeof val('keep.'+b.id)==='number').sort((a,b)=>val('keep.'+a.id)-val('keep.'+b.id));
const pinsOf=i=>Object.keys(M).filter(k=>k.startsWith('pin.'+i+'.')&&val(k)).map(k=>({k,...val(k)})).sort((a,b)=>a.t-b.t);
const cass=()=>cas(val('name')||(host?'With '+T.for_name:'You and Jon'),'A',col,val('name')?'Jon Swaii + '+T.for_name:'live in the studio');
const guestURL=location.origin+'/?live='+T.id+'#listen';
async function share(b){try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'Sit down with Jon Swaii',url:guestURL});return;}await navigator.clipboard.writeText(guestURL);b.textContent='Copied. Text it to '+T.for_name;}catch(e){if(e&&e.name==='AbortError')return;prompt('Send them this:',guestURL);}}
function door(){view='door';const n=kept().length;P.innerHTML=(host?'<h2>You and '+esc(T.for_name)+'</h2><p class="lv-s">Send the link, call them up, then go in. When you press play, you both hear it.</p><button type="button" class="lv-go lv-sh">Send '+esc(T.for_name)+' the link</button><button type="button" class="lv-go2 lv-in">Go in</button>':'<h2>'+esc(T.for_name)+', pull up a chair.</h2><p class="lv-s">'+esc(T.story||'Jon’s got beats for you. When either of you presses play, you both hear it.')+'</p><button type="button" class="lv-go lv-in">Sit down</button>')+
    '<p class="lv-n lv-dw" role="status"></p><p class="lv-n">'+(n?'You left off with '+n+(n===1?' beat':' beats')+' kept. ':'')+'Talking on the phone? Open this on a laptop if you can. Calls can turn the music down on the same phone.</p>';
  const s=q('.lv-sh');if(s)s.onclick=()=>share(s);
  q('.lv-in').onclick=()=>{inn=true;window.dispatchEvent(new Event('swaii-hush'));A.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';A.play().catch(()=>{});said=theyIn()?them()+' is in here with you.':'You’re in. '+them()+' will see it when they walk in.';draw();if(L[0])load(cur().id);tick();mark();who();};who();}
function draw(){if(!inn)return door();if(val('stage')==='wrap')return wrap();const b=cur();view='b'+b.id;const n=L.indexOf(b)+1;
  P.innerHTML='<p class="lv-say" role="status"></p><button type="button" class="lv-go lv-tap" hidden>Tap to hear it</button><div class="lv-h"><div><b>'+esc(b.title)+'</b><span>'+[n+' of '+L.length,meta(b)].filter(Boolean).join(' · ')+'</span></div><button type="button" class="lv-fx" data-e="🔥" aria-label="Fire">🔥</button><button type="button" class="lv-fx" data-e="🤯" aria-label="Mind blown">🤯</button><button type="button" class="lv-fx" data-e="💀" aria-label="Dead">💀</button></div>'+(b.note?'<p class="lv-s">“'+esc(b.note)+'”</p>':'')+
    '<div class="lv-bar" aria-label="Drag to move through the beat"><div class="lv-pins"></div></div><div class="lv-ct"><span class="lv-tm">0:00</span><button type="button" data-d="-1" aria-label="Last beat"'+(n>1?'':' disabled')+'>⏮</button><button type="button" class="lv-pp" data-pp>▶</button><button type="button" data-d="1" aria-label="Next beat"'+(n<L.length?'':' disabled')+'>⏭</button><button type="button" class="lv-lp"></button></div>'+
    '<div class="lv-v"><button type="button" data-v="0">Pass</button><button type="button" data-v="1">Keep it</button></div>'+
    '<p class="lv-lb">Mark this part</p><div class="lv-mk"><button type="button">Hook</button><button type="button">Verse</button><button type="button">Bridge</button><button type="button">Switch up</button></div><ul class="lv-pl"></ul>'+
    '<label class="lv-lb" for="lv-note">What’s this song about?</label><textarea id="lv-note" rows="2" maxlength="500" placeholder="First idea, a bar, who’s on it. You both see this."></textarea>'+
    '<button type="button" class="lv-go lv-w"></button><details class="lv-all"><summary>All '+L.length+' beats</summary><ol class="lv-l">'+L.map(x=>'<li><button type="button" data-b="'+x.id+'"><b>'+esc(x.title)+'</b><span></span></button></li>').join('')+'</ol></details><button type="button" class="lv-x lv-out">Leave the room</button>';
  line(said);tap();tick.g=null;q('.lv-tap').onclick=()=>{blocked=false;tap();A.play().then(()=>tick()).catch(()=>{blocked=true;tap();});};q('[data-pp]').onclick=pp;qa('[data-d]').forEach(x=>x.onclick=()=>to(nextOf(cur(),+x.dataset.d)));
  qa('.lv-fx').forEach(x=>x.onclick=()=>{fly(x.dataset.e);send('fx',{e:x.dataset.e});});
  const bar=q('.lv-bar'),sk=x=>{const p=val('play');if(dur()<1e6)go(b.id,Math.max(0,Math.min(dur()-1,x)),going(),null,'jumped to '+clock(Math.max(0,x))+'.');};sc=window.SCRUB(bar,{times:false,pos,dur:()=>dur()<1e6?dur():0,seek:sk});
  q('.lv-lp').onclick=()=>{const p=val('play');if(p&&p.b===b.id&&p.loop)return go(b.id,pos(),going(),null,'let it play out.');const len=b.bpm?1920/b.bpm:20,x=pos(),s=Math.max(0,x-len),e=Math.min(len,(dur()<1e6?dur():1e6)-s-.2);if(e>=2)go(b.id,s,true,[s,e],'ran that part back. It’s looping.');};
  qa('[data-v]').forEach(x=>x.onclick=()=>{const k='keep.'+b.id;if(x.dataset.v==='1'){const y=typeof val(k)==='number';set({[k]:y?null:Math.max(0,...kept().map(z=>val('keep.'+z.id)))+1},y?'took '+b.title+' back off.':'kept '+b.title+'.');}else{const nx=L.slice(n).find(z=>val('keep.'+z.id)==null)||nextOf(b,1);set({[k]:false},'passed on '+b.title+'.');if(nx)to(nx,'passed. Next up, '+nx.title+'.');}});
  qa('.lv-mk button').forEach(x=>x.onclick=()=>{set({['pin.'+b.id+'.'+Math.random().toString(36).slice(2,9)]:{t:Math.round(pos()*10)/10,l:x.textContent}},'marked the '+x.textContent.toLowerCase()+' at '+clock(pos())+'.');});
  field(q('#lv-note'),'note.'+b.id);q('.lv-w').onclick=()=>set({stage:'wrap'},'wrapped it up.');qa('[data-b]').forEach(x=>x.onclick=()=>to(by(x.dataset.b)));q('.lv-out').onclick=leave;paint();cue(b.id);tick();}
function field(e,k){if(!e)return;e.dataset.key=k;e.value=val(k)||'';let t;const put=()=>{clearTimeout(t);if((val(k)||'')!==e.value)set({[k]:e.value});};e.oninput=()=>{clearTimeout(t);t=setTimeout(put,450);};e.onblur=put;}
function pins(){const b=cur(),d=dur(),w=q('.lv-pins');if(!w)return;const L_=pinsOf(b.id);w.innerHTML=d<1e6?L_.map(p=>'<i style="left:'+Math.min(100,p.t/d*100)+'%"></i>').join('')+(()=>{const p=val('play');return p&&p.loop&&p.b===b.id?'<s style="left:'+p.loop[0]/d*100+'%;width:'+p.loop[1]/d*100+'%"></s>':'';})():'';
  q('.lv-pl').innerHTML=L_.map(p=>'<li><button type="button" data-j="'+p.t+'">'+clock(p.t)+' '+esc(p.l)+'</button><button type="button" data-rm="'+esc(p.k)+'" aria-label="Take off '+esc(p.l)+'">×</button></li>').join('');qa('[data-j]').forEach(x=>x.onclick=()=>go(b.id,Math.max(0,+x.dataset.j-1),true,null,'jumped to '+x.textContent+'.'));qa('[data-rm]').forEach(x=>x.onclick=()=>set({[x.dataset.rm]:null}));}
function paintRows(){qa('[data-b]').forEach(x=>{const v=val('keep.'+x.dataset.b),p=val('play');x.lastChild.textContent=[p&&p.b===x.dataset.b&&going()?'Playing':'',typeof v==='number'?'Kept':v===false?'Passed':''].filter(Boolean).join(' · ');});}
function paint(){const b=cur(),p=val('play'),v=val('keep.'+b.id),n=kept().length;if(q('.lv-lp')){const l=!!(p&&p.b===b.id&&p.loop);q('.lv-lp').textContent=l?'Stop loop':b.bpm?'Loop 8 bars':'Loop 20s';q('.lv-lp').classList.toggle('on',l);qa('[data-v]').forEach(x=>{const y=x.dataset.v==='1'?typeof v==='number':v===false;x.classList.toggle('on',y);x.setAttribute('aria-pressed',y);});q('[data-v="1"]').textContent=typeof v==='number'?'Kept ✓':'Keep it';q('.lv-w').textContent=n?'Build the project · '+n+' kept':'Wrap it up';pins();}
  qa('[data-key]').forEach(e=>{if(e!==document.activeElement)e.value=val(e.dataset.key)||'';});paintRows();}
function changed(ks){if(!inn){who();return;}const want=val('stage')==='wrap'?'wrap':'b'+cur().id;if(want!==view)draw();else if(want==='wrap'){if(ks.some(k=>/^(keep|pin)\./.test(k)))wrap();else paint();if(ks.includes('name')){const c=P.querySelector('.cas-l b');if(c)c.textContent=val('name')||(host?'With '+T.for_name:'You and Jon');}}else paint();tick();who();}
const total=()=>{const K_=kept().filter(b=>b.lease);return K.quote(K_.map(b=>b.lease),T.price_project&&K_.length>1&&K_.length===BT.length?T.price_project:null).total;};
function plan(){const K_=kept(),d=val('due');return [(val('name')||'Untitled project')+' · Jon Swaii + '+T.for_name,'',...K_.flatMap((b,i)=>[(i+1)+'. '+b.title+(b.bpm?' ('+b.bpm+' BPM'+(b.musical_key?', '+b.musical_key:'')+')':''),...pinsOf(b.id).map(p=>'   '+clock(p.t)+' '+p.l),...(val('note.'+b.id)?['   '+val('note.'+b.id)]:[])]),'',val('move.host')?'Jon: '+val('move.host'):'',val('move.guest')?T.for_name+': '+val('move.guest'):'',d?'Back at it: '+new Date(d+'T12:00').toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}):'','','Get back in the room: '+guestURL].filter((x,i,a)=>x||a[i-1]).join('\n');}
function wrap(){const f=document.activeElement,fk=f&&f.dataset&&f.dataset.key,ss=fk&&f.selectionStart;if(view==='wrap'&&fk){const e=q('[data-key="'+fk+'"]');if(e&&e.value!==(val(fk)||''))set({[fk]:e.value});}
  const lic=q('.bt-lic'),lo=lic&&lic.open,ag=q('.bt-ok input')&&q('.bt-ok input').checked,top=P.scrollTop,same=view==='wrap';view='wrap';const K_=kept(),ls=K_.filter(b=>b.lease),n=K_.length;
  P.innerHTML='<p class="lv-say" role="status"></p><button type="button" class="lv-go lv-tap" hidden>Tap to hear it</button>'+(n?'<div class="lv-cs">'+cass()+'</div><h2>'+(n===1?'One beat. That’s a single.':n<4?n+' beats. That’s a start.':n+' beats. That’s a project.')+'</h2><label class="lv-lb" for="lv-name">Name it</label><input id="lv-name" maxlength="60" placeholder="What’s it called?">':'<h2>Nothing kept yet.</h2><p class="lv-s">Go back and keep one, or write down what you’re looking for so Jon can cook it up.</p>')+
    '<ol class="lv-k">'+K_.map((b,i)=>'<li><button type="button" class="lv-m" data-pl="'+b.id+'" aria-label="Play '+esc(b.title)+' for both of you">▶</button><div><b>'+esc(b.title)+'</b><span>'+[meta(b),b.lease?usd(b.lease)+' lease':''].filter(Boolean).join(' · ')+'</span>'+(pinsOf(b.id).length?'<span>'+pinsOf(b.id).map(p=>clock(p.t)+' '+esc(p.l)).join(' · ')+'</span>':'')+(val('note.'+b.id)?'<em>'+esc(val('note.'+b.id))+'</em>':'')+'</div>'+(i?'<button type="button" class="lv-up" data-up="'+i+'" aria-label="Move '+esc(b.title)+' up">↑</button>':'')+'</li>').join('')+'</ol>'+
    '<p class="lv-lb">Who’s doing what</p><label class="lv-f">Jon<input id="lv-mh" maxlength="200" placeholder="Send the stems, fix the drums…"></label><label class="lv-f">'+esc(T.for_name)+'<input id="lv-mg" maxlength="200" placeholder="Write the hook, send a rough…"></label><label class="lv-f">Back at it<input id="lv-due" type="date"></label>'+
    '<button type="button" class="lv-go2 lv-cp">Send the plan</button>'+(ls.length?(host?'<p class="lv-n">'+esc(T.for_name)+' can lock '+(ls.length===1?'this beat':'these beats')+' in for '+usd(total())+' on their screen.</p>':licBox('lease')+'<button type="button" class="lv-go bt-go">'+(K.ready()?'Lock it in · '+usd(total()):'Tell Jon you want it')+'</button>'+(T.can_hold?'<button type="button" class="lv-x lv-hd">Hold these for 48 hours</button>':'')+'<p class="lv-n bt-msg" role="status">'+(T.can_hold||!T.held?'Files hit you right after you pay.':esc(T.held))+'</p>'):'')+
    '<button type="button" class="lv-x lv-bk">← Back to the beats</button><button type="button" class="lv-x lv-out">Leave the room</button>';
  line(said);tap();[['#lv-name','name'],['#lv-mh','move.host'],['#lv-mg','move.guest'],['#lv-due','due']].forEach(([s,k])=>field(q(s),k));if(q('.bt-lic')&&lo)q('.bt-lic').open=true;if(q('.bt-ok input')&&ag)q('.bt-ok input').checked=true;P.scrollTop=same?top:0;if(same&&fk){const e=q('[data-key="'+fk+'"]');if(e){e.focus({preventScroll:true});try{e.setSelectionRange(ss,ss);}catch(x){}}}
  const rows=()=>qa('[data-pl]').forEach(x=>x.textContent=going()&&val('play').b===x.dataset.pl?'❚❚':'▶');rows();wrap.rows=rows;spin(going());
  qa('[data-pl]').forEach(x=>x.onclick=()=>going()&&val('play').b===x.dataset.pl?go(x.dataset.pl,pos(),false,null,'paused it.'):to(by(x.dataset.pl)));
  qa('[data-up]').forEach(x=>x.onclick=()=>{const i=+x.dataset.up,a=K_[i],b=K_[i-1];set({['keep.'+a.id]:val('keep.'+b.id),['keep.'+b.id]:val('keep.'+a.id)},'moved '+a.title+' up.');});
  q('.lv-cp').onclick=async e=>{const b=e.target;document.activeElement&&document.activeElement.blur();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({text:plan()});else{await navigator.clipboard.writeText(plan());b.textContent='Copied. Paste it anywhere';}}catch(x){if(x&&x.name!=='AbortError')b.textContent='Couldn’t copy it. It’s still saved here';}};
  q('.lv-bk').onclick=()=>set({stage:'listen'},'went back to the beats.');q('.lv-out').onclick=leave;
  const h=q('.lv-hd');if(h)h.onclick=async()=>{h.disabled=true;let r;try{r=await call({action:'hold',tape:T.id,beats:ls.map(b=>b.id)});}catch(e){r={};}if(r.until){T.can_hold=false;T.held='On hold for you until '+new Date(r.until).toLocaleString([],{weekday:'long',hour:'numeric',minute:'2-digit'})+'.';wrap();send('op',{m:{},by:role,say:'put them on hold for 48 hours.'});}else{h.disabled=false;q('.bt-msg').textContent=r.error==='used'?'You already used your hold.':'The hold didn’t go through. Try again.';}};
  const g=q('.bt-go');if(g)g.onclick=async()=>{const m=q('.bt-msg');if(!K.ready()){m.textContent='Card checkout is closed right now. Tell Jon on the call.';return;}if(!q('.bt-ok input').checked){m.textContent='Check the box first. It says what you can do with the beats.';return;}await flush();send('op',{m:{},by:role,say:'is checking out.'});pay(m,g,{kind:'cart',live:true,tape:T.id,beats:ls.map(b=>b.id),project:val('name')||'',expect:total(),...await K.perks()});};}
tk=setInterval(()=>{const g=going();tick();if(view==='wrap'&&tick.w!==g+(val('play')||{}).b){tick.w=g+(val('play')||{}).b;wrap.rows&&wrap.rows();}},100);ck=setInterval(ping,20000);
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else if(!dead){best=1e9;ping();setTimeout(ping,400);send('hi',{});tick();}});
if(!L.length){P.innerHTML='<h2>Every beat on this one is spoken for.</h2><p class="lv-n">Ask Jon for a new link.</p><button type="button" class="lv-go">Look around the building</button>';q('.lv-go').onclick=leave;return;}
door();connect();
};
