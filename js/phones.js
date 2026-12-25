/* Headphones: a whole tape on one audio element, so it keeps going with the phone locked.
   Everything that has to happen at the end of a track happens right inside the 'ended' event. Lock screens don't wait around. */
(function(){
const K=()=>window.BEATS.kit,A=new Audio();A.preload='auto';let R=null,T=null,n=0,opt=null,tried=0,asked=0;
const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),q=s=>R.querySelector(s),key=()=>'phones-'+T.id;
const keep=()=>{if(T&&T.id)try{localStorage.setItem(key(),JSON.stringify({i:T.tracks[n].id,t:Math.floor(A.currentTime)}));}catch(e){}};
const abs=u=>new URL(u,location.href).href;
function lock(){const M=navigator.mediaSession;if(!M||!window.MediaMetadata)return;const t=T.tracks[n];
  try{M.metadata=new MediaMetadata({title:t.title,artist:'Jon Swaii',album:T.title,artwork:[{src:abs(T.cover||'art/14.jpg')}]});
    const on=(k,f)=>{try{M.setActionHandler(k,f);}catch(e){}};on('play',()=>A.play());on('pause',()=>A.pause());on('nexttrack',()=>go(n+1));on('previoustrack',()=>A.currentTime>4?seek(0):go(n-1));on('seekto',d=>seek(d.seekTime));on('seekbackward',null);on('seekforward',null);}catch(e){}}
function place(){const M=navigator.mediaSession;if(M&&M.setPositionState&&A.duration&&isFinite(A.duration))try{M.setPositionState({duration:A.duration,position:Math.min(A.currentTime,A.duration),playbackRate:1});}catch(e){}}
const seek=t=>{A.currentTime=Math.max(0,t);place();};
function go(i,at){if(!T)return;if(i<0)i=0;if(i>=T.tracks.length)return done();n=i;tried=0;A.src=T.tracks[n].url;if(at)A.addEventListener('loadedmetadata',()=>{if(at<A.duration-5)A.currentTime=at;},{once:true});const p=A.play();p&&p.catch(()=>paint());lock();paint();}
function done(){A.pause();try{localStorage.removeItem(key());}catch(e){}n=0;A.src=T.tracks[0].url;paint();if(R){q('.hp-end').hidden=false;q('.hp-end').scrollIntoView({block:'nearest',behavior:'smooth'});}}
A.onended=()=>go(n+1);A.onplay=A.onpause=()=>{const M=navigator.mediaSession;if(M)M.playbackState=A.paused?'paused':'playing';if(A.paused)keep();paint();};A.onloadedmetadata=()=>{place();bar();};
let last=0;A.ontimeupdate=()=>{bar();if(Date.now()-last>5000){last=Date.now();keep();}};
// links to the files run out after six hours, so get fresh ones once and pick up at the same second
A.onerror=async()=>{if(!T||!A.src||tried)return paint(1);tried=1;const at=A.currentTime,i=n;try{const x=opt.fresh?await opt.fresh():null;if(!x)throw 0;T.tracks=x;n=i;A.src=T.tracks[i].url;A.addEventListener('loadedmetadata',()=>{A.currentTime=at;},{once:true});await A.play();}catch(e){paint(1);}};
function bar(){if(!R||!T)return;const d=A.duration||T.tracks[n].secs||0,u=q('.hp-bar u');u.style.width=(d?A.currentTime/d*100:0)+'%';q('.hp-t').textContent=mm(A.currentTime||0);q('.hp-d').textContent=d?mm(d):'';q('.hp-bar').setAttribute('aria-valuenow',Math.round(d?A.currentTime/d*100:0));q('.hp-bar').setAttribute('aria-valuetext',mm(A.currentTime||0));}
function paint(bad){if(!R||!T)return;const t=T.tracks[n];q('.hp-n').textContent=t.title;q('.hp-s').textContent=bad?'That one didn’t load. Check your signal and press play.':(t.note||(n+1)+' of '+T.tracks.length);q('.hp-pp').textContent=A.paused?'▶':'❚❚';q('.hp-pp').setAttribute('aria-label',A.paused?'Play':'Pause');K().spin(!A.paused);R.querySelectorAll('[data-n]').forEach(b=>{const me=+b.dataset.n===n;b.classList.toggle('on',me);b.setAttribute('aria-current',me);});bar();}
function shut(){keep();A.pause();if(R)R.remove();R=null;K().spin(false);document.documentElement.classList.remove('hp-on');const f=opt&&opt.back;if(f)f();}
/* o: {id,title,cover,color,tracks:[{id,title,url,secs,note}],backers,cta:{text,go},fresh,back} */
window.PHONES={open(o){if(R)R.remove();opt=o;T={...o,tracks:o.tracks.slice()};const e=K().esc;let m={};try{m=JSON.parse(localStorage.getItem(key()))||{};}catch(x){}
  const at=Math.max(0,T.tracks.findIndex(t=>t.id===m.i));window.dispatchEvent(new Event('swaii-hush'));document.documentElement.classList.add('hp-on');
  R=document.createElement('div');R.className='hp';R.setAttribute('role','dialog');R.setAttribute('aria-modal','true');R.setAttribute('aria-label',o.title);R.style.setProperty('--c',o.color||'#d9541e');
  R.innerHTML='<div class="hp-in"><header><button type="button" class="hp-x" aria-label="Take the headphones off">×</button><span>'+e(o.title)+'</span></header><div class="hp-art">'+(o.cover?'<img src="'+e(o.cover)+'" alt="Cover art by Jon Swaii">':K().cas(o.title,'A',o.color))+'</div><h2 class="hp-n"></h2><p class="hp-s"></p>'+
    '<div class="hp-bar" role="slider" tabindex="0" aria-label="Where you are in the track" aria-valuemin="0" aria-valuemax="100"><u></u></div><div class="hp-tt"><span class="hp-t"></span><span class="hp-d"></span></div>'+
    '<div class="hp-c"><button type="button" data-g="-1" aria-label="Last track">⏮</button><button type="button" class="hp-pp"></button><button type="button" data-g="1" aria-label="Next track">⏭</button></div><p class="hp-l">Lock your phone. It keeps playing.</p>'+
    '<div class="hp-end" hidden><b>That’s the tape.</b><p>'+(o.cta?'There’s no label in the middle of this. If it did something for you, back it.':'Run it back whenever you want.')+'</p></div>'+
    (o.cta?'<button type="button" class="hp-b">'+e(o.cta.text)+'</button>':'')+
    '<ol class="hp-q">'+T.tracks.map((t,i)=>'<li><button type="button" data-n="'+i+'"><b>'+e(t.title)+'</b><span>'+(t.secs?mm(t.secs):'')+'</span></button></li>').join('')+'</ol>'+((o.backers||[]).length?'<div class="hp-k"><b>Backed by</b><p>'+o.backers.map(e).join(', ')+'</p></div>':'')+'</div>';
  document.body.append(R);q('.hp-x').onclick=shut;q('.hp-pp').onclick=()=>{if(A.paused){if(!A.src||A.error)go(n);else A.play().catch(()=>paint(1));}else A.pause();};
  R.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>+b.dataset.g<0&&A.currentTime>4?seek(0):go(n+ +b.dataset.g));R.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>go(+b.dataset.n));
  const B=q('.hp-bar');B.onclick=x=>{const r=B.getBoundingClientRect();if(A.duration)seek((x.clientX-r.left)/r.width*A.duration);};B.onkeydown=x=>{const d={ArrowLeft:-10,ArrowRight:10}[x.key];if(d){x.preventDefault();x.stopPropagation();seek(A.currentTime+d);}};
  const c=q('.hp-b');if(c)c.onclick=()=>{shut();o.cta.go();};R.onkeydown=x=>{if(x.key==='Escape'){x.stopPropagation();shut();}};q('.hp-pp').focus({preventScroll:true});go(at,m.t||0);try{window.__track&&window.__track('headphones',o.title);}catch(x){}}};
})();
