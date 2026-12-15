/* Remarkable Nobody (floor 5): the product sheet you get when you tap a piece. */
(function(){
const S=window.SITE||{};const ST=S.store||{items:[]};const BASE=(S.shop&&S.shop.base)||'https://jonswaii-shop.fourthwall.com/products/';
let el,cur=null,color=null,view=0;
const $=s=>el.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function build(){el=document.createElement('div');el.className='pshop rnshop';el.hidden=true;
  el.innerHTML=`<div class="ps-sheet rn-sheet" role="dialog" aria-modal="true" aria-labelledby="rn-h">
    <header class="ps-top"><div><span class="rn-eye">REMARKABLE NOBODY</span><b id="rn-h"></b></div><button type="button" class="ps-x" aria-label="Close">×</button></header>
    <section class="rn-prod">
      <div class="rn-stage"><img class="rn-img" alt=""><button type="button" class="rn-flip">Turn it around ↻</button></div>
      <div class="ps-chips rn-cols"></div>
      <p class="rn-blurb"></p>
      <p class="rn-meta"></p>
      <a class="ps-buy rn-buy" target="_blank" rel="noopener"></a>
      <p class="rn-note"></p>
    </section>
    <section class="rn-one" hidden>
      <div class="rn-onebox"><b>1 OF 1</b><span>Hand-made by Jon</span></div>
      <p class="rn-blurb rn-onetext"></p>
      <button type="button" class="ps-buy rn-ask">Ask me about a custom</button>
      <button type="button" class="ps-back rn-list">Get first dibs on the Nobody List →</button>
    </section></div>`;
  document.body.appendChild(el);
  el.addEventListener('click',e=>{if(e.target===el)close();});$('.ps-x').onclick=close;
  addEventListener('keydown',e=>{if(!el.hidden&&e.key==='Escape')close();});
  $('.rn-flip').onclick=()=>{view=view?0:1;img();};
  $('.rn-img').onclick=()=>{view=view?0:1;img();};
  $('.rn-ask').onclick=()=>{close();try{window.__inq&&window.__inq('A 1 of 1 piece','commission');}catch(e){}};
  $('.rn-list').onclick=()=>{close();try{window.galleryDeep&&window.galleryDeep('signup');}catch(e){}};}
function item(k){return (ST.items||[]).find(i=>i.key===k);}
function img(){const it=item(cur);if(!it)return;const pics=it.colors[color]||[];const im=$('.rn-img');im.classList.add('swap');
  setTimeout(()=>{im.src=pics[view]||pics[0]||it.art;im.alt=`${it.name}, ${color}`;},120);im.onload=()=>im.classList.remove('swap');
  $('.rn-flip').hidden=pics.length<2;$('.rn-flip').textContent=view?'Back to the front ↻':(it.type==='hoodie'?'See the back ↻':'Up close ↻');}
function open(k,c){if(!el)build();const it=item(k);if(!it)return false;cur=k;view=0;color=(c&&it.colors[c])?c:Object.keys(it.colors)[0];
  $('.rn-prod').hidden=false;$('.rn-one').hidden=true;$('#rn-h').textContent=it.name;
  const cols=$('.rn-cols');cols.innerHTML='';Object.keys(it.colors).forEach(cn=>{const b=document.createElement('button');b.type='button';b.textContent=cn;b.className=cn===color?'on':'';
    b.onclick=()=>{color=cn;cols.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));img();};cols.appendChild(b);});
  $('.rn-blurb').textContent=it.blurb||'';$('.rn-meta').textContent=`${it.price} · sizes ${it.sizes||''}`;
  const a=$('.rn-buy');a.href=BASE+it.slug;a.textContent=`Get it · ${it.price}`;a.onclick=()=>{try{window.__track&&window.__track('storebuy',k+':'+color);}catch(e){}};
  $('.rn-note').textContent=ST.note||'';
  // preload the other angles so flipping is instant
  Object.values(it.colors).flat().forEach(u=>{const i=new Image();i.src=u;});
  img();show();try{window.__track&&window.__track('store',k);}catch(e){}return true;}
function one(){if(!el)build();$('.rn-prod').hidden=true;$('.rn-one').hidden=false;$('#rn-h').textContent='The 1 of 1 case';$('.rn-onetext').textContent=ST.oneofone||'';show();
  try{window.__track&&window.__track('store','case');}catch(e){}}
function show(){el.hidden=false;document.documentElement.classList.add('ps-open');}
function close(){if(!el)return;el.hidden=true;document.documentElement.classList.remove('ps-open');}
window.RNSHOP={open,one,close};
})();
