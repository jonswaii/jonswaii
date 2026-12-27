// The no-3D pages: /all/ and /art/<piece>/. Live prices, the ask form, and the Vault player.
(()=>{
const S=window.SITE,C=S.supabase,$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
let me='';try{me=localStorage.getItem('swaii-id')||'';if(!me){me=Math.random().toString(36).slice(2,10);localStorage.setItem('swaii-id',me);}}catch(e){me=Math.random().toString(36).slice(2,10);}
const post=(t,b)=>fetch(C.url+'/rest/v1/'+t,{method:'POST',keepalive:true,headers:{apikey:C.key,'content-type':'application/json',prefer:'return=minimal'},body:JSON.stringify(b)});
const track=window.__track=(kind,target,meta)=>{post('events',[{visitor_id:me,kind,target:target?String(target).slice(0,80):null,meta:meta||null}]).catch(()=>{});};
{const u=new URLSearchParams(location.search),m={flat:true,ref:(document.referrer||'direct').slice(0,120),mobile:innerWidth<700};['utm_source','utm_medium','utm_campaign'].forEach(k=>{if(u.get(k))m[k]=u.get(k).slice(0,40);});track('visit',document.body.dataset.page,m);}
// ask form
const D=$('#ask'),F=D.querySelector('form'),st=D.querySelector('.f-st');let piece=null,kind='other';
window.__inq=(p,k)=>{piece=p||null;kind=k==='music'?'other':['original','print','commission'].includes(k)?k:'other';D.querySelector('.f-about').textContent=$('#tplay')?'Good meeting you. I’ll hit you up.':p?'About: '+p:'Commissions, prints, shows, anything';st.textContent='';F.hidden=false;D.querySelector('.f-ok').hidden=true;try{const n=localStorage.getItem('swaii-name');if(n&&!F.name_.value)F.name_.value=n;}catch(e){}D.showModal();track('inquire_open',p||'general');};
D.querySelector('.f-x').onclick=()=>D.close();D.addEventListener('click',e=>{if(e.target===D)D.close();});
F.onsubmit=async e=>{e.preventDefault();const n=F.name_.value.trim(),c=F.contact.value.trim(),b=F.querySelector('button');if(!n){st.textContent='What’s your name?';return;}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$|^[+\d][\d\s().-]{8,}$/.test(c)){st.textContent='Leave a number or email so I can get back to you.';return;}
  b.disabled=true;st.textContent='Sending…';let ok=false;try{ok=(await post('inquiries',{name:n.slice(0,60),contact:c.slice(0,120),piece:piece?piece.slice(0,80):null,kind,message:F.message.value.trim().slice(0,600)||null,visitor_id:me})).ok;}catch(x){}b.disabled=false;
  if(!ok){st.textContent='Didn’t go through. Try again, or DM @jonswaii.';return;}track('inquiry',piece||'general',{kind});try{localStorage.setItem('swaii-name',n);}catch(x){}F.hidden=true;D.querySelector('.f-ok').hidden=false;};
// buttons
const act={ask:b=>window.__inq(b.dataset.p||null,b.dataset.kind||'other'),look:b=>LOOK.open(b.dataset.k),print:b=>PSHOP.open(b.dataset.k||undefined),beats:()=>BEATS.open(),session:()=>BEATS.session(),clothes:()=>RNSHOP.all('all')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&act[b.dataset.do]){e.preventDefault();act[b.dataset.do](b);}});
{const c=$('#copy');if(c)c.onclick=async()=>{const u=c.dataset.u;try{if(navigator.share&&innerWidth<900){await navigator.share({title:document.title,url:u});return;}await navigator.clipboard.writeText(u);c.textContent='Copied';}catch(e){if(e.name!=='AbortError')c.textContent=u;}};}
// live price and sold status
ORIG.load().then(()=>{$$('[data-price]').forEach(q=>{const p=ORIG.peek(q.dataset.price);if(!p)return;q.textContent=p.sold?'Sold':p.price?'$'+p.price.toLocaleString('en-US'):'Ask for the price';q.classList.toggle('sold',p.sold);});
  const b=$('#buy');if(b){const k=b.dataset.k,p=ORIG.peek(k),t=S.art[k].title;if(p&&(p.sold||p.price))delete b.dataset.do;if(p&&p.sold){b.textContent='Sold. Ask about a commission';b.onclick=()=>window.__inq(t,'commission');}else if(p&&p.price){b.textContent='Buy the original · $'+p.price.toLocaleString('en-US');b.onclick=()=>ORIG.open(k,()=>window.__inq(t,'original'));}}});
// the Vault, flat
const L=$('#vlist');if(L){const au=new Audio(),T=S.unreleased||[],bar=$('#vbar'),pp=$('#vpp');let cur=-1;au.preload='none';
  const paint=()=>{const on=!au.paused;bar.hidden=cur<0;if(cur>=0)$('#vnow').textContent=T[cur].title;pp.textContent=on?'❚❚':'▶';pp.setAttribute('aria-label',on?'Pause':'Play');L.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',i===cur);b.querySelector('i').textContent=i===cur&&on?'❚❚':'▶';});};
  const play=i=>{if(i===cur){au.paused?au.play().catch(()=>{}):au.pause();return;}window.dispatchEvent(new Event('swaii-hush'));cur=i;au.src=T[i].file;au.play().catch(()=>{});track('play',T[i].title);
    if('mediaSession'in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:T[i].title,artist:'Jon Swaii',artwork:[{src:'/og.jpg'}]});navigator.mediaSession.setActionHandler('nexttrack',()=>play((cur+1)%T.length));navigator.mediaSession.setActionHandler('previoustrack',()=>play((cur-1+T.length)%T.length));}catch(e){}}};
  T.forEach((t,i)=>{const b=document.createElement('button');b.type='button';const a=document.createElement('i');a.textContent='▶';a.setAttribute('aria-hidden','true');const s=document.createElement('span');s.textContent=t.title;b.append(a,s);b.onclick=()=>play(i);L.appendChild(b);});
  ['play','pause'].forEach(n=>au.addEventListener(n,paint));au.addEventListener('ended',()=>play((cur+1)%T.length));pp.onclick=()=>play(cur);addEventListener('swaii-hush',()=>au.pause());
  const sc=window.SCRUB&&SCRUB($('#vscrub'),{pos:()=>au.currentTime||0,dur:()=>au.duration||0,seek:t=>{if(au.duration)au.currentTime=t;}});if(sc)['timeupdate','loadedmetadata','emptied'].forEach(n=>au.addEventListener(n,()=>sc.paint()));}
// the NFC card page
const tp=$('#tplay');if(tp){const au=new Audio();au.preload='none';const ic=tp.querySelector('i'),lab=()=>{ic.textContent=au.paused?'▶':'❚❚';tp.setAttribute('aria-pressed',String(!au.paused));};let once=false;
  tp.onclick=()=>{if(!au.src)au.src=tp.dataset.src;au.paused?au.play().catch(()=>{}):au.pause();if(!once){once=true;track('play',tp.dataset.t);}};['play','pause','ended'].forEach(n=>au.addEventListener(n,lab));
  $('#tsave').addEventListener('click',()=>track('card_save','vcard'));track('card_tap',new URLSearchParams(location.search).get('q')!==null?'scan':'tap');}
})();
