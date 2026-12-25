/* One song slider for every player: grab it anywhere, drag, let go, and it plays from there.
   SCRUB(el,{pos,dur,seek}) returns {paint}. Call paint() as the song moves; it leaves the bar alone while a finger is on it. */
window.SCRUB=function(el,o){
  const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');let on=false,at=0;
  el.classList.add('scrub');el.setAttribute('role','slider');el.tabIndex=0;el.setAttribute('aria-valuemin','0');if(!el.getAttribute('aria-label'))el.setAttribute('aria-label','Drag to move through the song');
  el.insertAdjacentHTML('afterbegin','<div class="sc-l"><u></u><b></b></div>');if(o.times!==false)el.insertAdjacentHTML('beforeend','<span class="sc-t"></span><span class="sc-d"></span>');
  const u=el.querySelector('u'),k=el.querySelector('.sc-l b'),L=el.querySelector('.sc-l'),T=el.querySelector('.sc-t'),D=el.querySelector('.sc-d');
  const D_=()=>{const d=o.dur();return d>0&&isFinite(d)?d:0;};
  const draw=t=>{const d=D_(),p=(d?Math.max(0,Math.min(1,t/d)):0)*100+'%';u.style.width=p;k.style.left=p;if(T){T.textContent=mm(t||0);D.textContent=d?mm(d):'';}el.setAttribute('aria-valuemax',Math.round(d));el.setAttribute('aria-valuenow',Math.round(t||0));el.setAttribute('aria-valuetext',mm(t||0));};
  const where=e=>{const r=L.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*Math.max(0,D_()-.25);};
  const end=ok=>{if(!on)return;on=false;el.classList.remove('sc-on');if(ok)o.seek(at);draw(ok?at:o.pos());};
  el.addEventListener('pointerdown',e=>{if(e.button>0||!D_())return;e.stopPropagation();on=true;el.classList.add('sc-on');try{el.setPointerCapture(e.pointerId);}catch(x){}at=where(e);draw(at);});
  el.addEventListener('pointermove',e=>{if(!on)return;e.stopPropagation();at=where(e);draw(at);});
  el.addEventListener('pointerup',e=>{if(on){e.stopPropagation();at=where(e);}end(true);});el.addEventListener('pointercancel',()=>end(false));
  // the page behind this reads swipes from touches, so keep them here
  ['touchstart','touchmove','touchend'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation(),{passive:true}));
  el.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(!d||!D_())return;e.preventDefault();e.stopPropagation();const t=Math.max(0,Math.min(D_()-.25,o.pos()+d));o.seek(t);draw(t);});
  draw(0);return {paint(){if(!on)draw(o.pos());}};
};
