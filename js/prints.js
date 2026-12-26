/* Prints: a crate to flip through, and "see it on your wall" at real size.
   Printed to order by Fourthwall and shipped straight to the buyer. */
(function(){
const S=window.SITE||{};const SHOP=S.shop||{base:'',sizes:[]};
const KEYS=['u1','u3','u2','u4','u5','u6','u8'];
const list=()=>KEYS.map(k=>Object.assign({key:k},(S.art||{})[k]||{})).filter(a=>a.print&&a.img);
const ROOMS=[
  {id:'desk',name:'Over a desk',span:54,wall:'#ebe5da',floor:'#8a6a4c',cy:45},
  {id:'bed',name:'By the bed',span:60,wall:'#c8cfc3',floor:'#7c6450',cy:50},
  {id:'live',name:'Living room',span:72,wall:'#dccab4',floor:'#6f5642',cy:57}
];
let el,cur=null,room=ROOMS[0],size=1,framed=false,imgCache={};
const $=s=>el.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function build(){
  el=document.createElement('div');el.className='pshop';el.hidden=true;
  el.innerHTML=`<div class="ps-sheet" role="dialog" aria-modal="true" aria-labelledby="ps-h">
    <header class="ps-top"><div><b id="ps-h">Prints</b><span id="ps-sub">Printed to order. Shipped to your door.</span></div><button type="button" class="ps-x" aria-label="Close">×</button></header>
    <section class="ps-bin"><div class="ps-strip"></div><div class="ps-crate"><span>PRINTS · FROM $${Math.min(...SHOP.sizes.map(s=>s[3]))}</span></div><div class="ps-cap"><b></b><i></i></div><p class="ps-tip">Swipe to flip through the crate.</p></section>
    <section class="ps-wall" hidden>
      <div class="ps-chips ps-rooms"></div>
      <div class="ps-stage"><canvas class="ps-cv"></canvas></div>
      <div class="ps-chips ps-sizes"></div>
      <div class="ps-chips ps-frame"><button type="button" data-f="0" class="on">As it ships</button><button type="button" data-f="1">In a frame</button></div>
      <p class="ps-note">Shown at real size. Ships unframed on thick matte paper.</p>
      <a class="ps-buy" target="_blank" rel="noopener"></a>
      <button type="button" class="ps-back">← All prints</button>
    </section></div>`;
  document.body.appendChild(el);
  el.addEventListener('click',e=>{if(e.target===el)close();});
  $('.ps-x').onclick=close;$('.ps-back').onclick=()=>showBin();
  addEventListener('keydown',e=>{if(!el.hidden&&e.key==='Escape')close();});
  const strip=$('.ps-strip');
  list().forEach(a=>{const b=document.createElement('button');b.type='button';b.className='ps-print';b.dataset.k=a.key;
    b.innerHTML=`<span class="ps-paper"><img alt="" loading="lazy" src="${esc(a.img)}"></span>`;
    b.onclick=()=>{if(b.classList.contains('mid'))showWall(a.key);else b.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});};strip.appendChild(b);});
  strip.addEventListener('scroll',flow,{passive:true});addEventListener('resize',()=>{if(!el.hidden){flow();draw();}});
  ROOMS.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.textContent=r.name;b.onclick=()=>{room=r;mark('.ps-rooms',i);draw();};$('.ps-rooms').appendChild(b);});
  SHOP.sizes.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`${s[0]}<small>$${s[3]}</small>`;b.onclick=()=>{size=i;mark('.ps-sizes',i);draw();buy();};$('.ps-sizes').appendChild(b);});
  $('.ps-frame').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{framed=!!i;mark('.ps-frame',i);draw();});
}
function mark(sel,i){$(sel).querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',i===j));}
function flow(){const strip=$('.ps-strip');const c=strip.scrollLeft+strip.clientWidth/2;let best=null,bd=1e9;
  strip.querySelectorAll('.ps-print').forEach(p=>{const pc=p.offsetLeft+p.offsetWidth/2,d=(pc-c)/p.offsetWidth;const ad=Math.min(Math.abs(d),2);
    p.style.transform=`perspective(700px) rotateY(${Math.max(-1,Math.min(1,d))*-38}deg) scale(${1-ad*.12}) translateZ(${-ad*40}px)`;p.style.zIndex=String(10-Math.round(ad*4));p.style.opacity=String(1-ad*.25);
    if(Math.abs(d)<bd){bd=Math.abs(d);best=p;}p.classList.remove('mid');});if(best){best.classList.add('mid');const a=(S.art||{})[best.dataset.k]||{};$('.ps-cap b').textContent=a.title||'';$('.ps-cap i').textContent='Prints from $'+SHOP.sizes[0][3]+' · tap to see it on your wall';}}
function showBin(){$('.ps-bin').hidden=false;$('.ps-wall').hidden=true;$('#ps-h').textContent='Prints';$('#ps-sub').textContent='Printed to order. Shipped to your door.';
  requestAnimationFrame(()=>{const s=$('.ps-strip');const p=cur&&s.querySelector(`[data-k="${cur}"]`);if(p)s.scrollLeft=p.offsetLeft-(s.clientWidth-p.offsetWidth)/2;flow();});}
function showWall(k){cur=k;const a=(S.art||{})[k]||{};$('.ps-bin').hidden=true;$('.ps-wall').hidden=false;$('#ps-h').textContent=a.title||'Print';$('#ps-sub').textContent='See it on your wall.';
  const ok=SHOP.sizes.map(s=>!a.printSizes||a.printSizes.includes(s[0]));$('.ps-sizes').querySelectorAll('button').forEach((b,i)=>b.hidden=!ok[i]);if(!ok[size])size=ok.indexOf(true);
  mark('.ps-rooms',ROOMS.indexOf(room));mark('.ps-sizes',size);mark('.ps-frame',framed?1:0);buy();
  const go=()=>draw();if(imgCache[k]&&imgCache[k].complete)go();else{const im=new Image();im.onload=go;im.src=a.img;imgCache[k]=im;go();}
  try{window.__track&&window.__track('print',k);}catch(e){}}
function buy(){const a=(S.art||{})[cur]||{};const s=SHOP.sizes[size];const b=$('.ps-buy');const vid=(a.sizes||{})[s[0]];b.href=vid?new URL('/cart/checkout?products='+vid,SHOP.base).href:SHOP.base+a.print;b.textContent=`Get the ${s[0]} · $${s[3]}`;
  b.onclick=()=>{try{window.__track&&window.__track('printbuy',cur+':'+s[0]);}catch(e){}};}

/* ---------- the room, drawn at a fixed inches-to-pixels scale */
function draw(){if(el.hidden||$('.ps-wall').hidden)return;const cv=$('.ps-cv');const dpr=Math.min(2,devicePixelRatio||1);
  const W=cv.clientWidth||340,H=Math.round(W*1.2);cv.style.height=H+'px';cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  const r=room,k=W/r.span,Hin=H/k;const Y=inch=>H-inch*k,X=inch=>inch*k; // inches from the floor / left edge
  // wall
  const wg=x.createLinearGradient(0,0,0,H);wg.addColorStop(0,shade(r.wall,-.10));wg.addColorStop(.6,r.wall);wg.addColorStop(1,shade(r.wall,-.06));x.fillStyle=wg;x.fillRect(0,0,W,H);
  // floor + baseboard
  const fy=Y(0)-Math.max(10,k*4);x.fillStyle=r.floor;x.fillRect(0,fy,W,H-fy);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;for(let i=0;i<W;i+=k*7){x.beginPath();x.moveTo(i,fy);x.lineTo(i-k*3,H);x.stroke();}
  x.fillStyle='#f4f1ea';x.fillRect(0,fy-k*4,W,k*4);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,fy-1,W,2);
  const floorY=fy-k*4; // furniture stands on the baseboard line visually
  const Yf=inch=>floorY-inch*k;
  // the print, centred where it would hang
  const s=SHOP.sizes[size],pw=s[1]*k,ph=s[2]*k,cx=W/2+(r.id==='bed'?X(6):0),cy=Yf(r.cy);
  const fr=framed?Math.max(3,k*1.1):0,mat=framed?k*2:0;
  // light pool on the wall
  const lg=x.createRadialGradient(cx,cy,pw*.2,cx,cy,Math.max(pw,ph)*2.4);lg.addColorStop(0,'rgba(255,246,225,.55)');lg.addColorStop(1,'rgba(255,246,225,0)');x.fillStyle=lg;x.fillRect(0,0,W,H);
  furniture(x,r,W,k,Yf,X);
  const ow=pw+2*(fr+mat),oh=ph+2*(fr+mat),ox=cx-ow/2,oy=cy-oh/2;
  x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=k*2.2;x.shadowOffsetY=k*.9;x.fillStyle=framed?'#151311':'#fbfaf7';x.fillRect(ox,oy,ow,oh);x.restore();
  if(framed){x.fillStyle='#f7f5f0';x.fillRect(ox+fr,oy+fr,ow-2*fr,oh-2*fr);}
  const im=imgCache[cur];const px=cx-pw/2,py=cy-ph/2;
  if(im&&im.complete&&im.naturalWidth){const ia=im.naturalWidth/im.naturalHeight,pa=pw/ph;let sw=im.naturalWidth,sh=im.naturalHeight,sx=0,sy=0;
    if(ia>pa){sw=sh*pa;sx=(im.naturalWidth-sw)/2;}else{sh=sw/pa;sy=(im.naturalHeight-sh)/2;}x.drawImage(im,sx,sy,sw,sh,px,py,pw,ph);}
  else{x.fillStyle='#ddd';x.fillRect(px,py,pw,ph);}
  if(!framed){x.fillStyle='rgba(255,255,255,.08)';x.fillRect(px,py,pw,ph*.4);}
  // size tag
  x.font='600 12px Inter,system-ui,sans-serif';x.textAlign='center';x.fillStyle='rgba(20,18,16,.55)';x.fillText(`${s[1]}″ × ${s[2]}″`,cx,oy+oh+16);
}
function furniture(x,r,W,k,Yf,X){const wood='#5a3e2b',woodL='#7a573d',dark='#2b2622';
  const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  if(r.id==='desk'){const dw=48*k,dx=(W-dw)/2,top=Yf(30);
    rect(dx,top,dw,k*1.4,woodL);rect(dx,top+k*1.4,dw,k*.6,wood);rect(dx+k*2,top+k*2,k*1.6,Yf(0)-top-k*2,dark);rect(dx+dw-k*3.6,top+k*2,k*1.6,Yf(0)-top-k*2,dark);
    // lamp
    const lx=dx+k*2.5;rect(lx-k*2.5,top-k*.8,k*5,k*.8,dark);x.strokeStyle=dark;x.lineWidth=k*.6;x.beginPath();x.moveTo(lx,top-k*.8);x.lineTo(lx+k*2,top-k*10);x.lineTo(lx+k*5,top-k*12);x.stroke();
    x.fillStyle='#c9a24a';x.beginPath();x.moveTo(lx+k*3.5,top-k*14);x.lineTo(lx+k*8.5,top-k*11.5);x.lineTo(lx+k*6,top-k*8.5);x.closePath();x.fill();
    // books, mug, plant
    ['#8b2f22','#203a5c','#d8cfb8','#3c5a3a'].forEach((c,i)=>rect(dx+dw-k*(16-i*1.6),top-k*(8+i%2),k*1.4,k*(8+i%2),c));
    rect(dx+dw*.55,top-k*3.6,k*3,k*3.6,'#efe9dd');
    rect(dx+dw-k*8,top-k*5,k*5,k*5,'#b0643c');x.fillStyle='#3f6b3a';for(let i=0;i<7;i++){x.beginPath();x.ellipse(dx+dw-k*5.5+(i-3)*k*1.3,top-k*(7+((i*7)%5)),k*1.1,k*3.2,(i-3)*.35,0,7);x.fill();}
  }else if(r.id==='bed'){// nightstand right, bed on the left edge
    const nw=22*k,nx=W/2+X(6)-nw/2+X(14),top=Yf(26);rect(nx,top,nw,Yf(0)-top,wood);rect(nx,top,nw,k*1.2,woodL);rect(nx+k*2,top+k*6,nw-k*4,k*.6,'rgba(0,0,0,.25)');
    rect(nx+nw/2-k*2.5,top-k*12,k*5,k*12,'#d8cfb8');x.fillStyle='#efe2c4';x.beginPath();x.moveTo(nx+nw/2-k*7,top-k*12);x.lineTo(nx+nw/2+k*7,top-k*12);x.lineTo(nx+nw/2+k*4.5,top-k*21);x.lineTo(nx+nw/2-k*4.5,top-k*21);x.closePath();x.fill();
    const bx=W/2+X(6)-X(10);rect(-k*10,Yf(40),bx+k*10,Yf(0)-Yf(40),wood);rect(-k*10,Yf(40),bx+k*10,k*1.5,woodL);rect(-k*10,Yf(25),bx+k*6,Yf(0)-Yf(25),'#e9e4da');rect(-k*10,Yf(25),bx+k*6,k*2,'#ffffff');rect(-k*10,Yf(18),bx+k*6,k*1,'rgba(0,0,0,.08)');
    x.fillStyle='#f8f5ef';if(x.roundRect){x.beginPath();x.roundRect(bx-k*20,Yf(31),k*16,k*6,k*2.5);x.fill();}else x.fillRect(bx-k*20,Yf(31),k*16,k*6);
  }else{// sofa end + side table + floor plant
    const top=Yf(17),sx=-k*20,sw=W*.62;x.fillStyle='#4e5a63';
    const rr=(a,b,w,h,rad)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,rad):x.rect(a,b,w,h);x.fill();};
    rr(sx,Yf(34),sw,Yf(17)-Yf(34)+k*2,k*3);x.fillStyle='#5b6873';rr(sx,top,sw,k*9,k*2.5);x.fillStyle='#45505a';rr(sx+sw-k*8,Yf(25),k*8,Yf(17)-Yf(25)+k*9,k*3);
    rect(sx+k*4,Yf(8),k*1.5,k*8,dark);rect(sx+sw-k*5,Yf(8),k*1.5,k*8,dark);
    x.fillStyle='#c9b48a';rr(sx+k*22,Yf(30),k*14,k*12,k*3);x.fillStyle='#8b2f22';rr(sx+k*40,Yf(29),k*12,k*11,k*3);
    const tx=sx+sw+k*3,tw=k*16;rect(tx,Yf(22),tw,k*1.2,woodL);rect(tx+tw/2-k*.6,Yf(22),k*1.2,k*22,dark);rect(tx+tw/2-k*5,Yf(0)-k*.8,k*10,k*.8,dark);
    rect(tx+k*4,Yf(22)-k*7,k*6,k*7,'#efe9dd');
    const px=W-k*6;rect(px-k*4,Yf(12),k*8,k*12,'#b0643c');x.fillStyle='#3f6b3a';for(let i=0;i<9;i++){x.beginPath();x.ellipse(px+(i-4)*k*1.6,Yf(18+((i*11)%13)),k*1.6,k*6,(i-4)*.3,0,7);x.fill();}
  }}
function shade(h,a){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(v+(a<0?v*a:(255-v)*a))));return `rgb(${f(r)},${f(g)},${f(b)})`;}

function open(k){if(!el)build();if(!list().length)return false;el.hidden=false;document.documentElement.classList.add('ps-open');
  if(k&&list().some(a=>a.key===k))showWall(k);else showBin();return true;}
function close(){if(!el)return;el.hidden=true;document.documentElement.classList.remove('ps-open');}
window.PSHOP={open,close,has:k=>list().some(a=>a.key===k)};
})();
