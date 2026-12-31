// Tells the rest of the building when a Live Night is coming up or on. Also gives the roof a front door when the menu is down.
(()=>{
const C=SITE.supabase,$=q=>document.querySelector(q),flat=document.body.classList.contains('flat');let s=null;
const when=t=>{const d=new Date(t),n=(t-Date.now())/864e5,h=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(':00','');return (n<6?d.toLocaleDateString('en-US',{weekday:'long'}):d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+',')+' '+h;};
const on=()=>s&&s.announced&&s.state!=='done',word=()=>s.state==='live'?'Live right now':'Live '+when(s.starts);
let pill,cta;
if(flat){const h=$('.f-top');if(h&&!document.body.classList.contains('f-tap')){pill=document.createElement('a');pill.className='f-live';pill.href='/live/';pill.hidden=true;h.after(pill);}}
else{pill=document.createElement('a');pill.className='onair';pill.href='live/';pill.hidden=true;$('.pills').after(pill);
  cta=document.createElement('div');cta.className='roof-cta';cta.hidden=true;cta.innerHTML='<button type="button" class="pbtn tagit">Walk in</button><a class="pbtn" href="live/" hidden>Play my song</a>';$('#sanctuary-bar').after(cta);
  cta.firstChild.onclick=()=>{if($('.panel').classList.contains('min'))$('#pmin').click();setTimeout(()=>{const n=$('#sanctuary-name');if(n)n.scrollIntoView({block:'center'});},150);};
  const w=new MutationObserver(paint);w.observe($('#floor-number'),{childList:true,characterData:true,subtree:true});w.observe($('#elbtn'),{attributes:true,attributeFilter:['hidden']});w.observe($('#sanctuary-bar'),{attributes:true,attributeFilter:['hidden']});}
function paint(){const f=flat?'':$('#floor-number').textContent,out=!flat&&$('#elbtn').hidden;
  if(pill){pill.hidden=!on()||!flat&&!(out||f==='L'||f==='R');if(on()){pill.textContent=word()+(flat?'. Come listen, or play your song':'');pill.classList.toggle('now',s.state==='live');pill.classList.toggle('st',out);}}
  if(cta){cta.hidden=f!=='R'||out||!$('#sanctuary-bar').hidden;const a=cta.lastChild;a.hidden=!on();if(on())a.textContent=s.state==='live'?'Watch the show':'Play my song '+new Date(s.starts).toLocaleDateString('en-US',{weekday:'long'});
    const R=window.__sanc;if(on()&&R&&R.set&&R.set.setBill&&R.billed!==s.state){R.billed=s.state;R.set.setBill(word().toUpperCase(),s.state==='live'?'WATCH THE SHOW':'YOUR NAME HERE',s.state==='live'?'Tap to go in':'Tap to get on');}}}
window.ONAIR={go:()=>on()?(location.href='/live/',true):false};
async function load(){try{const r=await fetch(C.url+'/rest/v1/rpc/live_state',{method:'POST',headers:{apikey:C.key,'content-type':'application/json'},body:'{}'});s=(await r.json()).show;}catch(e){}paint();}
load();setInterval(()=>{if(!document.hidden)load();},90000);if(!flat)setInterval(paint,3000);
})();
