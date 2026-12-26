// Buy an original (Gallery, floor 2). The server decides price, sold and who's holding it; this only shows it. Source of the server side: Supabase function "art-store".
(()=>{
const S=window.SITE||{},FN=(S.supabase||{}).url+'/functions/v1/art-store',KEY='swaii-art-order';
const call=async b=>{const r=await fetch(FN,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});return r.json();};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const usd=n=>'$'+Number(n).toLocaleString('en-US');
const mem={get:()=>{try{return localStorage.getItem(KEY);}catch(e){return null;}},set:v=>{try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY);}catch(e){}}};
let L=null,at=0,wait=null,D=null;
const load=force=>{if(!force&&L&&Date.now()-at<60000)return Promise.resolve(L);return wait||(wait=call({action:'list'}).then(r=>{if(r&&r.pieces){L=r;at=Date.now();}return L;}).catch(()=>L).finally(()=>{wait=null;}));};
const art=k=>(S.art||{})[k]||{};
function dlg(){if(D)return D;D=el('dialog');D.id='orig';D.setAttribute('aria-label','Buy the original');document.body.appendChild(D);D.addEventListener('click',e=>{if(e.target===D)D.close();});return D;}
function frame(k,eyebrow,title){const d=dlg();d.textContent='';const x=el('button','ox','✕');x.type='button';x.setAttribute('aria-label','Close');x.onclick=()=>d.close();d.appendChild(x);
  const top=el('div','otop'),a=art(k);if(a.img){const i=el('img');i.src=a.img;i.alt='';top.appendChild(i);}const t=el('div');t.append(el('p','eyebrow',eyebrow),el('h2','',title));if(a.size||a.medium)t.appendChild(el('p','osize',[a.size,a.medium].filter(Boolean).join(' · ')));top.appendChild(t);d.appendChild(top);if(!d.open)d.showModal();return d;}
function open(k,ask){
  const p=L&&L.pieces[k];if(!p||p.sold||!p.price)return ask&&ask();
  const d=frame(k,'The original. One of one.',art(k).title||'');let how=null;
  const pick=el('div','ohow');pick.setAttribute('role','radiogroup');pick.setAttribute('aria-label','How do you want to get it?');
  const note=el('p','onote','How do you want to get it?'),go=el('button','pbtn wide ogo','Pay '+usd(p.price)),st=el('p','tip');st.setAttribute('role','status');go.type='button';go.disabled=true;
  const say={pickup:'You come get it from me in Richmond, VA. I’ll hit you up to set a time.',ship:'US only. Shipping isn’t in the price. I’ll send you the cost before it goes out, and if that number doesn’t work for you, you get your money back.'};
  [['pickup','Pick it up in Richmond'],['ship','Ship it to me']].forEach(([v,t])=>{const b=el('button','',t);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.onclick=()=>{how=v;pick.querySelectorAll('button').forEach(q=>q.setAttribute('aria-checked',q===b?'true':'false'));note.textContent=say[v];go.disabled=false;};pick.appendChild(b);});
  go.onclick=async()=>{if(!how)return;go.disabled=true;st.textContent='Opening checkout…';let r;try{r=await call({action:'checkout',piece:k,how,agree:true,expect:p.price,mine:mem.get()||undefined});}catch(e){r={error:'busy'};}
    if(r.url){mem.set(r.order);location.href=r.url;return;}
    go.disabled=false;
    if(r.error==='price'){p.price=r.price;go.textContent='Pay '+usd(r.price);st.textContent='The price changed to '+usd(r.price)+'. Tap again if you’re good with that.';return;}
    st.textContent={held:'Somebody’s checking out with this one right now. If they don’t finish, it opens back up in about 30 minutes.',sold:'Damn. Somebody just got it.',ask:'This one doesn’t have a price yet. Ask me about it.',limit:'Too many tries. Give it a little while.',notready:'Card checkout is off right now. Ask me about it.'}[r.error]||'Checkout didn’t open. Try again.';
    if(r.error==='sold')load(true);};
  const q=el('button','oask','Got a question first? Ask me');q.type='button';q.onclick=()=>{d.close();(ask||(()=>window.__inq&&window.__inq(art(k).title,'original')))();};
  d.append(el('p','onote ow','Framed, ready to hang, signed, and it comes with a signed certificate.'),pick,note,go,st,q);
}
async function thanks(id){let r;for(let i=0;i<5;i++){try{r=await call({action:'order',order:id});}catch(e){r=null;}if(r&&(r.state==='paid'||r.error))break;await new Promise(z=>setTimeout(z,1800));}
  if(!r||r.error||r.state!=='paid'){const d=frame('','Your order','Still checking.');d.append(el('p','onote','If you paid, you’re good. Stripe has your receipt and I’ll see the order on my end. Refresh in a minute to check again.'));return;}
  mem.set(null);const d=frame(r.piece,'It’s yours.',r.title);d.append(el('p','onote',r.how==='ship'?'Paid '+usd(r.amount)+'. I’ll reach out with the shipping price before it goes anywhere.':'Paid '+usd(r.amount)+'. I’ll reach out to set a time for you to come get it in Richmond.'),el('p','onote','Thank you for real. There’s only one of these and you’ve got it. — Jon'));load(true);}
// the button under each painting
function button(k,btn,price,ask,kinds){const paint=()=>{const p=L&&L.pieces[k],a=art(k);if(btn.dataset.k!==k)return;const buy=!!(p&&!p.sold&&p.price&&L.ready);btn.hidden=!buy;if(buy){btn.textContent='Buy the original · '+usd(p.price);btn.onclick=()=>open(k,ask);}
    if(p){const bits=[p.sold?'Original sold':p.price?'Original '+usd(p.price):a.original?'Original '+a.original:''];if(a.prints)bits.push('Prints '+a.prints);price.textContent=bits.filter(Boolean).join(' · ');price.hidden=!price.textContent;}
    kinds(p?p.sold:/sold/i.test(a.original||''),buy);};btn.dataset.k=k;btn.hidden=true;paint();load().then(paint);}
window.ORIG={load,open,button,peek:k=>L&&L.pieces[k]&&{...L.pieces[k],price:L.ready?L.pieces[k].price:null}||null};
const U=new URLSearchParams(location.search),clean=()=>history.replaceState(null,'',location.pathname+location.hash);
if(U.get('art')){const id=U.get('art');thanks(id);}
else if(U.get('artx')){const id=U.get('artx'),k=U.get('piece');clean();call({action:'release',order:id}).catch(()=>{}).then(()=>{mem.set(null);return load(true);}).then(()=>{if(k&&art(k).title)open(k);});}
})();
