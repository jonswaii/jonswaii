/* The beat store (Studio, floor 3). Beats come from Supabase, checkout is Stripe, files unlock only after Stripe says it's paid. */
(function(){
const S=window.SITE||{},SB=S.supabase||{},FN=SB.url+'/functions/v1/beat-store';
let el,list=null,info=null,au=null,on=null,q='',view=null;
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>el.querySelector(s),usd=n=>'$'+Number(n).toLocaleString();
const call=async b=>{const r=await fetch(FN,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});return r.json();};
const load=async()=>{const r=await fetch(SB.url+'/rest/v1/beats?select=id,title,bpm,musical_key,tags,secs,lease,exclusive,preview,status&order=status.asc,created_at.desc',{headers:{apikey:SB.key}});if(!r.ok)throw new Error('beats');list=await r.json();};
const meta=b=>[b.bpm?b.bpm+' BPM':'',b.musical_key,b.tags].filter(Boolean).map(esc).join(' · ');
function build(){el=document.createElement('div');el.className='pshop bts';el.hidden=true;
  el.innerHTML='<div class="ps-sheet" role="dialog" aria-modal="true" aria-labelledby="bt-h"><header class="ps-top"><div><b id="bt-h">Beat store</b><span>Made by Jon. Yours in a minute.</span></div><button type="button" class="ps-x" aria-label="Close">×</button></header><div class="bt-body"></div></div>';
  document.body.appendChild(el);el.addEventListener('click',e=>{if(e.target===el)close();});$('.ps-x').onclick=close;addEventListener('keydown',e=>{if(!el.hidden&&e.key==='Escape')close();});}
function stop(){if(au)au.pause();on=null;}
function toggle(id){const b=list.find(x=>x.id===id);if(!b||!b.preview)return;if(on===id){stop();return mark();}
  window.dispatchEvent(new Event('swaii-hush'));au=au||new Audio();au.src=SB.url+'/storage/v1/object/public/beat-previews/'+encodeURIComponent(b.preview);on=id;au.onended=()=>{on=null;mark();};au.onerror=()=>{on=null;mark();};au.ontimeupdate=()=>{const p=el.querySelector('[data-p="'+on+'"]');if(p)p.style.width=(au.currentTime/(au.duration||60)*100)+'%';};au.play().catch(()=>{on=null;mark();});mark();}
function mark(){el.querySelectorAll('[data-play]').forEach(b=>{const me=b.dataset.play===on;b.textContent=me?'❚❚':'▶';b.setAttribute('aria-label',(me?'Pause ':'Play ')+b.dataset.t);});if(!on)el.querySelectorAll('[data-p]').forEach(p=>p.style.width=0);}
const pbtn=b=>b.preview?'<button type="button" class="bt-play" data-play="'+b.id+'" data-t="'+esc(b.title)+'">▶</button>':'';
const wire=()=>{el.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>toggle(b.dataset.play));mark();};
function shelf(){view=null;const B=$('.bt-body');
  if(!list.length){B.innerHTML='<p class="bt-empty">The first tapes are getting loaded in. Get on the list and you’ll know when they drop.</p><button type="button" class="ps-buy">Put me on the list</button>';$('.ps-buy').onclick=()=>{close();try{window.galleryDeep('signup');}catch(e){}};return;}
  B.innerHTML=(list.length>5?'<input class="bt-q" type="search" placeholder="Search a vibe, key or BPM" aria-label="Search beats" value="'+esc(q)+'">':'')+'<ul class="bt-l"></ul>';
  const draw=()=>{const f=q.toLowerCase().split(/\s+/).filter(Boolean),L=list.filter(b=>f.every(w=>(b.title+' '+meta(b)).toLowerCase().includes(w)));
    $('.bt-l').innerHTML=L.map(b=>{const lo=Math.min(...[b.lease,b.exclusive].filter(Boolean)),sold=b.status==='sold';return '<li>'+pbtn(b)+'<div><b>'+esc(b.title)+'</b><span>'+meta(b)+'</span><i class="bt-bar"><u data-p="'+b.id+'"></u></i></div>'+(sold?'<em>Sold</em>':'<button type="button" class="bt-buy" data-buy="'+b.id+'">'+usd(lo)+(b.lease&&b.exclusive?'+':'')+'</button>')+'</li>';}).join('')||'<li class="bt-none">Nothing matches that.</li>';
    el.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy));wire();};
  const i=$('.bt-q');if(i)i.oninput=()=>{q=i.value;draw();};draw();}
function buy(id,msg){const b=list.find(x=>x.id===id);if(!b)return shelf();view=id;let kind=b.lease?'lease':'exclusive';const B=$('.bt-body');
  const opt=(k,t,d)=>b[k]?'<label class="bt-opt"><input type="radio" name="bt-k" value="'+k+'"'+(k===kind?' checked':'')+'><span><b>'+t+' · '+usd(b[k])+'</b><small>'+d+'</small></span></label>':'';
  B.innerHTML='<div class="bt-one">'+pbtn(b)+'<div><b>'+esc(b.title)+'</b><span>'+meta(b)+'</span><i class="bt-bar"><u data-p="'+b.id+'"></u></i></div></div>'+
    opt('lease','Lease','One song, up to 100,000 streams. Other people can lease it too.')+opt('exclusive','Exclusive','No stream limit, and it comes off the store after you.')+
    '<details class="bt-lic"><summary>Read the license</summary><pre></pre></details><label class="bt-ok"><input type="checkbox"> I read the license and I agree</label><button type="button" class="ps-buy bt-go">'+(info.ready?'Pay and download':'Ask Jon for this one')+'</button><p class="ps-note bt-msg" role="status">'+esc(msg||(info.ready?'':'Card checkout is about to open. Until then, message Jon and he’ll sort you out.'))+'</p><button type="button" class="ps-back">← All beats</button>';
  const lic=()=>{$('.bt-lic pre').textContent=(info.license||{})[kind]||'';};lic();el.querySelectorAll('[name=bt-k]').forEach(r=>r.onchange=()=>{kind=r.value;lic();});
  $('.bt-ok').hidden=!info.ready;$('.ps-back').onclick=shelf;wire();
  $('.bt-go').onclick=async()=>{const m=$('.bt-msg'),g=$('.bt-go');if(!info.ready){close();try{window.__inq('Beat: '+b.title+' ('+kind+')','other');}catch(e){}return;}
    if(!$('.bt-ok input').checked){m.textContent='Check the box first. It says what you can do with the beat.';return;}
    g.disabled=true;m.textContent='Opening checkout…';let r;try{r=await call({action:'checkout',beat:b.id,kind,agree:true});}catch(e){r={error:'busy'};}
    if(r.url&&/^https:\/\/checkout\.stripe\.com\//.test(r.url)){stop();location.href=r.url;return;}g.disabled=false;
    if(r.error==='sold'){await load().catch(()=>{});m.textContent='Somebody just bought this one outright. It’s gone.';return;}
    m.textContent={held:'Somebody’s checking out with the exclusive right now. Try again in half an hour.',limit:'Too many tries today. Message Jon.',notready:'Card checkout isn’t open yet. Message Jon.'}[r.error]||'Checkout didn’t open. You weren’t charged. Try again.';};}
async function deliver(order){if(!el)build();el.hidden=false;document.documentElement.classList.add('ps-open');const B=$('.bt-body');B.innerHTML='<p class="bt-empty">Getting your beat…</p>';
  for(let n=0;n<6;n++){let r;try{r=await call({action:'deliver',order});}catch(e){r={pending:true};}
    if(r.url){B.innerHTML='<p class="bt-empty"><b>'+esc(r.title)+'</b> is yours. Go make something.</p><a class="ps-buy" href="'+esc(r.url)+'">Download the beat</a><button type="button" class="ps-back bt-ldl">Download your license</button><p class="ps-note">Save this page’s link. It gets you back to your files: <br><code>'+esc(location.origin+'/?order='+order)+'</code></p><button type="button" class="ps-back bt-all">See more beats</button>';
      $('.bt-ldl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.license],{type:'text/plain'}));a.download=r.title.replace(/[^\w -]/g,'')+' license.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);};$('.bt-all').onclick=()=>open();return;}
    if(!r.pending)break;await new Promise(y=>setTimeout(y,2500));}
  B.innerHTML='<p class="bt-empty">That order isn’t showing as paid. If you were charged, message Jon with this number and he’ll fix it: <br><code>'+esc(order)+'</code></p><button type="button" class="ps-buy">Message Jon</button>';$('.ps-buy').onclick=()=>{close();try{window.__inq('Beat order '+order,'other');}catch(e){}};}
async function open(id){if(!el)build();el.hidden=false;document.documentElement.classList.add('ps-open');$('.bt-body').innerHTML='<p class="bt-empty">Loading the shelf…</p>';
  try{const [,i]=await Promise.all([load(),info?info:call({action:'info'}).catch(()=>({ready:false,license:{}}))]);info=i;id?buy(id):shelf();}catch(e){$('.bt-body').innerHTML='<p class="bt-empty">The shelf didn’t load. Try again in a minute.</p>';}return true;}
function close(){stop();if(el)el.hidden=true;document.documentElement.classList.remove('ps-open');}
window.BEATS={open,close,deliver};
const o=new URLSearchParams(location.search).get('order');if(o&&/^[0-9a-f-]{36}$/i.test(o))addEventListener('load',()=>deliver(o));
})();
