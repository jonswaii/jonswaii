/* Remarkable Nobody (floor 5): the product sheet you get when you tap a piece. */
(function(){
const S=window.SITE||{};const ST=S.store||{items:[]};const BASE=(S.shop&&S.shop.base)||'https://jonswaii-shop.fourthwall.com/products/';
let el,cur=null,color=null,view=0;
const $=s=>el.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function build(){el=document.createElement('div');el.className='pshop rnshop';el.hidden=true;
  el.innerHTML=`<div class="ps-sheet rn-sheet" role="dialog" aria-modal="true" aria-labelledby="rn-h">
    <header class="ps-top"><div><span class="rn-eye">THE REMARKABLE NOBODY</span><b id="rn-h"></b></div><button type="button" class="ps-x" aria-label="Close">×</button></header>
    <section class="rn-prod">
      <div class="rn-stage"><img class="rn-img" alt=""><button type="button" class="rn-flip">Turn it around ↻</button></div>
      <div class="ps-chips rn-cols"></div>
      <p class="rn-blurb"></p>
      <p class="rn-meta"></p>
      <a class="ps-buy rn-buy" aria-live="polite" aria-atomic="true" style="text-align:center;padding:8px 12px;box-sizing:border-box" target="_blank" rel="noopener"></a>
      <p class="rn-note"></p>
    </section>
    <section class="rn-look" hidden><div class="rn-lstrip"></div><p class="rn-tag"></p><button type="button" class="ps-buy rn-lshop">Shop the floor</button></section>
    <section class="rn-all" hidden><div class="rn-tabs"></div><div class="rn-grid"></div></section>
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
  $('.rn-prod').hidden=false;$('.rn-one').hidden=true;$('.rn-all').hidden=true;$('.rn-look').hidden=true;$('#rn-h').textContent=it.name;
  const cols=$('.rn-cols'),a=$('.rn-buy');
  function selectColor(cn){
    color=cn;
    for(const button of cols.children){
      const selected=button.textContent===color;
      button.classList.toggle('on',selected);
      button.setAttribute('aria-pressed',String(selected));
    }
    a.textContent=`Choose ${color} and size on Fourthwall · ${it.price}`;
    img();
  }
  cols.replaceChildren();
  for(const cn of Object.keys(it.colors)){
    const b=document.createElement('button');
    b.type='button';b.textContent=cn;
    b.onclick=()=>selectColor(cn);
    cols.appendChild(b);
  }
  $('.rn-blurb').textContent=it.blurb||'';$('.rn-meta').textContent=`${it.price} · sizes ${it.sizes||''}`;
  a.href=BASE+it.slug;a.onclick=()=>{try{window.__track&&window.__track('storebuy',k+':'+color);}catch(e){}};
  $('.rn-note').textContent=ST.note||'';
  // preload the other angles so flipping is instant
  Object.values(it.colors).flat().forEach(u=>{const i=new Image();i.src=u;});
  selectColor(color);show();try{window.__track&&window.__track('store',k);}catch(e){}return true;}
function one(){if(!el)build();$('.rn-prod').hidden=true;$('.rn-all').hidden=true;$('.rn-look').hidden=true;$('.rn-one').hidden=false;$('#rn-h').textContent='The 1 of 1 case';$('.rn-onetext').textContent=ST.oneofone||'';show();
  try{window.__track&&window.__track('store','case');}catch(e){}}
function all(tab){if(!el)build();$('.rn-prod').hidden=true;$('.rn-one').hidden=true;$('.rn-look').hidden=true;$('.rn-all').hidden=false;$('#rn-h').textContent='Everything on the floor';
  const tabs=[['all','All'],['hoodie','Hoodies'],['tee','Tees'],['print','Prints']];tab=tab||'all';const tb=$('.rn-tabs');tb.innerHTML='';
  tabs.forEach(([id,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.className=id===tab?'on':'';b.onclick=()=>all(id);tb.appendChild(b);});
  const gr=$('.rn-grid');gr.innerHTML='';const card=(img,name,sub,fn)=>{const b=document.createElement('button');b.type='button';b.className='rn-card';b.innerHTML=`<span class="ph"><img loading="lazy" alt="" src="${esc(img)}"></span><b>${esc(name)}</b><i>${esc(sub)}</i>`;b.onclick=fn;gr.appendChild(b);};
  (ST.items||[]).filter(i=>tab==='all'||tab===i.type).forEach(it=>{const c=Object.keys(it.colors)[0];card((it.colors[c]||[])[it.type==='hoodie'?1:0]||it.art,it.name,`${it.price} · ${Object.keys(it.colors).join(' / ')}`,()=>open(it.key,c));});
  if(tab==='all'||tab==='print'){const A=S.art||{},lo=Math.min(...((S.shop||{}).sizes||[[0,0,0,20]]).map(z=>z[3]));['u6','u1','u3','u2','u4','u5','u8'].forEach(k=>{const a=A[k];if(!a||!a.print)return;card(a.img,a.title+' (Print)',a.printSizes?a.prints:'from $'+lo,()=>{close();window.PSHOP&&PSHOP.open(k);});});}
  show();el.querySelector('.ps-sheet').scrollTop=0;}
function look(i){if(!el)build();['.rn-prod','.rn-one','.rn-all'].forEach(q=>$(q).hidden=true);$('.rn-look').hidden=false;$('#rn-h').textContent='Lookbook';
  const st=$('.rn-lstrip');if(!st.childElementCount)(ST.look||[]).forEach(src=>{const f=document.createElement('figure');f.innerHTML=`<img alt="The Remarkable Nobody lookbook" src="${esc(src)}">`;st.appendChild(f);});
  $('.rn-tag').textContent=ST.tagline||'';$('.rn-lshop').onclick=()=>all();show();requestAnimationFrame(()=>{const f=st.children[i||0];if(f)st.scrollLeft=f.offsetLeft-(st.clientWidth-f.offsetWidth)/2;});
  try{window.__track&&window.__track('store','look');}catch(e){}}
function show(){el.hidden=false;document.documentElement.classList.add('ps-open');}
function close(){if(!el)return;el.hidden=true;document.documentElement.classList.remove('ps-open');}
window.RNSHOP={open,one,all,look,close};
})();
