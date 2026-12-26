// Full view: the piece on black. Pinch, drag, double tap or scroll to get close. Price and the way to buy it stay on screen.
(()=>{
const S=window.SITE||{};let D,im,k=null,z=1,x=0,y=0,P=new Map(),d0=0,z0=1,mx=0,my=0,tap=0,moved=0;
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e;};
const fit=()=>{const w=im.clientWidth*z,h=im.clientHeight*z,W=im.parentNode.clientWidth,H=im.parentNode.clientHeight,a=Math.max(0,(w-W)/2),b=Math.max(0,(h-H)/2);x=Math.max(-a,Math.min(a,x));y=Math.max(-b,Math.min(b,y));};
const put=slow=>{fit();im.style.transition=slow?'transform .25s':'none';im.style.transform=`translate(${x}px,${y}px) scale(${z})`;D.classList.toggle('in',z>1.02);};
function at(n,cx,cy){const r=im.parentNode.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2;n=Math.max(1,Math.min(5,n));x=px-(px-x)*n/z;y=py-(py-y)*n/z;z=n;}
function build(){
  D=el('dialog');D.id='look';const c=el('button','lk-x','✕');c.type='button';c.setAttribute('aria-label','Close');c.onclick=()=>D.close();
  const st=el('div','lk-stage');im=el('img');im.draggable=false;st.appendChild(im);D.append(c,st,el('p','lk-tip','Pinch or double tap to get close'),el('div','lk-bar'));document.body.appendChild(D);
  st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(P.size===2){const [a,b]=[...P.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=z;mx=(a[0]+b[0])/2;my=(a[1]+b[1])/2;}});
  st.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];P.set(e.pointerId,n);moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);
    if(P.size===2){const [a,b]=[...P.values()],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;x+=cx-mx;y+=cy-my;mx=cx;my=cy;at(z0*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(20,d0),cx,cy);put();}
    else if(z>1){x+=n[0]-o[0];y+=n[1]-o[1];put();}});
  const up=e=>{if(!P.delete(e.pointerId))return;if(P.size||e.type==='pointercancel')return;if(moved<10){const t=Date.now();if(t-tap<320){at(z>1.05?1:2.6,e.clientX,e.clientY);if(z===1)x=y=0;put(true);tap=0;}else tap=t;}else if(z<1.05){z=1;x=y=0;put(true);}};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  st.addEventListener('wheel',e=>{e.preventDefault();at(z*Math.exp(-e.deltaY*.002),e.clientX,e.clientY);put();},{passive:false});
  addEventListener('resize',()=>D.open&&put());
  D.addEventListener('keydown',e=>{const n={'+':1.3,'=':1.3,'-':1/1.3}[e.key];if(n){const r=st.getBoundingClientRect();at(z*n,r.left+r.width/2,r.top+r.height/2);put(true);}});
}
function open(key){const a=(S.art||{})[key];if(!a)return;if(!D)build();k=key;z=1;x=y=0;P.clear();im.src=a.img;im.alt=a.title+', a painting by Jon Swaii';
  const bar=D.querySelector('.lk-bar');bar.textContent='';const t=el('div','lk-t'),pr=el('span','lk-p');t.append(el('b','',a.title),pr);const go=el('button','lk-buy'),b2=el('button','lk-pr','Prints');go.type=b2.type='button';bar.append(t,go);
  if(window.PSHOP&&PSHOP.has(key)){bar.append(b2);b2.onclick=()=>{D.close();PSHOP.open(key);};}
  const paint=()=>{if(k!==key)return;const L=window.ORIG&&ORIG.peek?ORIG.peek(key):null,sold=L?L.sold:/sold/i.test(a.original||''),price=L?L.price:null;
    pr.textContent=[a.size,sold?'Sold':price?'$'+price.toLocaleString('en-US'):(!L&&/^\$/.test(a.original||'')?a.original:'')].filter(Boolean).join(' · ');
    go.textContent=sold?'Ask about prints':price?'Buy the original':'Ask for the price';go.onclick=()=>{D.close();const ask=()=>window.__inq&&window.__inq(a.title,sold?'print':'original');price&&!sold?ORIG.open(key,ask):ask();};};
  paint();window.ORIG&&ORIG.load().then(paint);if(!D.open)D.showModal();put();try{window.__track&&window.__track('look',key);}catch(e){}}
window.LOOK={open};
})();
