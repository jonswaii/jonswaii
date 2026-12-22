// The resident's notebook, exhibition program and studio controls.
import { createResidentSync } from './resident-sync.js?v=1';
// No claim of identity, purchase or attendance is made from local storage.
export function installExpansion(api){
 const {$,site,tracks,audio,show,go,signup,auction,cases,track,play,stopRoomAudio,eq,stemContext}=api;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
 const btn=(label,fn,cls='pbtn')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;};
 const key='swaii-resident-v1';
 function read(){try{const s=JSON.parse(localStorage.getItem(key)||'{}');return {art:Array.isArray(s.art)?s.art:[],music:Array.isArray(s.music)?s.music:[],floors:Array.isArray(s.floors)?s.floors:[],cases:s.cases&&typeof s.cases==='object'?s.cases:{},lots:s.lots&&typeof s.lots==='object'?s.lots:{},events:Array.isArray(s.events)?s.events:[]};}catch{return {art:[],music:[],floors:[],cases:{},lots:{},events:[]};}}
 let pass=read(),persistent=true,sync=null,lastArtwork=null,lastFloor=null,autoOpen=new URLSearchParams(location.search).get('resident')==='1';
 let renderedIdentity='',accountState={mode:'guest',status:'checking',pending:0,ready:false};
 function save(){if(sync?.changed(pass))return;try{localStorage.setItem(key,JSON.stringify(pass));}catch{persistent=false;}}
 function refreshPassButtons(){const b=$('#resident-save');if(b&&lastArtwork)b.textContent=pass.art.includes(lastArtwork)?'Saved to collection ✓':'Save to collection';updateAuction();}
 function applyAccount(p){const identity=accountState.mode+':'+(accountState.email||''),switched=identity!==renderedIdentity;renderedIdentity=identity;pass=p;if(accountState.mode==='account'&&lastFloor&&!pass.floors.includes(lastFloor)){pass.floors.push(lastFloor);save();}refreshPassButtons();if(modal.open&&(switched||document.activeElement?.tagName!=='TEXTAREA'))draw();}
 function updateAccount(st){accountState=st;renderAuth();}
 function toggle(list,id){const i=list.indexOf(id);if(i>=0)list.splice(i,1);else list.push(id);save();return i<0;}
 const modal=$('#resident-modal'),content=$('#resident-content'),heading=$('#resident-title'),tabs=$('#resident-tabs');
 let tab='collection',loadingCases=false;
 function open(section='collection'){tab=section;draw();if(!modal.open)modal.showModal();if(accountState.ready)sync.refresh();}
 function close(){if(modal.open)modal.close();}
 function link(label,fn){return btn(label,()=>{close();fn();},'pbtn wide');}
 function empty(text){content.append(el('p','res-empty',text));}
 function section(t){content.append(el('h3','res-label',t));}
 function group(){const g=el('div','res-grid');content.append(g);return g;}
 function row(title,detail,action,remove){const r=el('div','res-row'),copy=el('div');copy.append(el('strong','',title));if(detail)copy.append(el('small','',detail));r.append(copy);if(action)r.append(btn('Open',action));if(remove)r.append(btn('Remove',remove));return r;}
 function date(x){const d=new Date(x);return Number.isFinite(+d)?d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'';}
 function events(){const list=Array.isArray(site.exhibitions)?site.exhibitions.slice():[];const p=site.party;if(p?.title&&p.start&&p.file)list.push({id:'listening-party-'+p.start,title:p.title,start:p.start,minutes:p.minutes||60,description:'Synchronized listening session',room:'roof'});return list.filter(e=>e?.id&&e.title&&Number.isFinite(Date.parse(e.start))).map(e=>({...e,end:e.end||new Date(Date.parse(e.start)+(Math.max(5,Math.min(720,Number(e.minutes)||60)))*60000).toISOString()})).filter(e=>Date.parse(e.end)>Date.parse(e.start)).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));}
 function calendar(e){const esc=x=>String(x??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const dt=x=>new Date(x).toISOString().replace(/[-:]|\.\d{3}/g,'');if(!Number.isFinite(Date.parse(e.start))||!Number.isFinite(Date.parse(e.end)))return;const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jon Swaii//Building//EN','BEGIN:VEVENT','UID:'+esc(e.id)+'@jonswaii.com','DTSTAMP:'+dt(Date.now()),'DTSTART:'+dt(e.start),'DTEND:'+dt(e.end),'SUMMARY:'+esc(e.title),'DESCRIPTION:'+esc(e.description||'Visit Jonswaii.com'),'URL:https://jonswaii.com/#'+(e.room||'gallery'),'END:VEVENT','END:VCALENDAR'].join('\r\n');const href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'})),a=el('a');a.href=href;a.download='jonswaii-event.ics';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);}
 function renderAuth(){
  const panel=$('#resident-auth-status');if(!panel)return;panel.replaceChildren();
  const st=accountState,copy=el('div','resident-account-copy'),k=el('strong','',st.ready?'Resident account':st.mode==='connecting'?'Connecting resident account':'Guest pass');
  const status=st.ready?(st.status==='saving'?'Saving changes…':st.status==='synced'?'Synced to your account':st.status==='loading'?'Refreshing collection…':st.error||'Check connection'):(st.status==='checking'?'Checking for a sign-in…':st.error||'Saved on this device only.');
  copy.append(k,el('small','',status));if(st.email&&st.ready)copy.append(el('small','res-email',st.email));panel.append(copy);
  const actions=el('div','resident-account-actions');panel.append(actions);
  if(st.ready){
   if(st.error||st.pending)actions.append(btn('Retry sync',()=>sync.retry()));
   const guest=read(),hasGuest=guest.art.length||guest.music.length||guest.floors.length||guest.events.length||Object.keys(guest.cases).length||Object.keys(guest.lots).length;
   if(hasGuest)actions.append(btn('Import guest pass',()=>{if(window.confirm('Add the saved entries on this device to your account? Existing account entries are kept.'))sync.importGuest();}));
   actions.append(btn('Sign out',async()=>{const ok=await sync.signOut();if(!ok){renderAuth();}}));
  }else if(st.mode==='connecting'&&st.error)actions.append(btn('Retry sync',()=>sync.retry()),btn('Account sign-in',()=>location.assign('/resident/')));
  else actions.append(btn('Sign in / join',()=>location.assign('/resident/'),'pbtn console-launch'));
 }
 function draw(){
  heading.textContent={collection:'Your collection',program:'Exhibitions & events',watch:'Auction watchlist',field:'Cold Case notebook'}[tab];
  [...tabs.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab?'true':'false'));
  content.replaceChildren();const auth=el('div','resident-account');auth.id='resident-auth-status';content.append(auth);renderAuth();const meta=el('p','res-note',accountState.ready?'Your saved collection and field notes sync across devices. The Nobody List remains separate.':persistent?'Your guest pass lives on this device. Sign in for cross-device access.':'Storage is blocked; guest changes will not survive a reload.');content.append(meta);
  if(tab==='collection'){
   const stats=el('div','res-stat');[[pass.floors.length,'Floors explored'],[pass.art.length,'Saved works'],[pass.music.length,'Saved records']].forEach(([n,l])=>{const b=el('div');b.append(el('b','',n),el('small','',l));stats.append(b);});content.append(stats);
   section('Saved artworks');let g=group();pass.art.forEach(id=>{const a=site.art?.[id];if(!a)return;const c=el('article','res-art'),im=el('img');im.src=a.img;im.alt=a.title;im.loading='lazy';c.append(im,el('strong','',a.title),link('View artwork',()=>show(id)),btn('Remove',()=>{toggle(pass.art,id);draw();}));g.append(c);});
   if(!g.childElementCount)empty('Save a piece from the gallery to start your collection.');
   section('Saved records');if(!pass.music.length)empty('Save a track in the mixing console.');pass.music.forEach(i=>{if(tracks[i])content.append(row(tracks[i].title,'Unreleased',()=>{close();show('listen');play(i);},()=>{toggle(pass.music,i);draw();}));});
   section('The Nobody List');content.append(link('Join for new releases and invitations',signup));
  }
  if(tab==='program'){
   const list=events().filter(e=>Date.parse(e.end)>Date.now());if(!list.length)empty('No exhibition or listening event has been announced yet. Join the Nobody List for the next invitation.');
   list.forEach(e=>{const active=Date.now()>=Date.parse(e.start),c=el('article','res-event');c.append(el('small','res-kicker',active?'HAPPENING NOW':'UPCOMING'),el('h3','',e.title),el('p','',date(e.start)+' · '+date(e.end)),el('p','',e.description||''));const a=el('div','res-actions');a.append(btn(pass.events.includes(e.id)?'Unsave event':'Save event',()=>{toggle(pass.events,e.id);draw();}),btn('Add to calendar',()=>calendar(e)));if(active)a.append(link('Enter the venue',()=>show(['roof','gallery','listen','theater','auction'].includes(e.room)?e.room:'gallery')));c.append(a);content.append(c);});
   content.append(link('Join the Nobody List',signup));
  }
  if(tab==='watch'){
   const a=auction.a,s=auction.state();if(a&&s.mode!=='none'){const c=el('article','res-event');c.append(el('small','res-kicker',s.mode==='live'?'LIVE NOW':s.mode==='soon'?'UPCOMING':'ENDED'),el('h3','',a.title),el('p','','Current / opening bid: $'+Number(a.current_bid||a.start_price).toLocaleString()),el('p','','Ends '+date(a.ends_at)));c.append(btn(pass.lots[a.id]?'Remove from watchlist':'Watch this lot',()=>{watchLot();draw();}),link('Go to auction',()=>show('auction')));content.append(c);}
   else empty('There is no current lot. The auction room will show the next original when it goes live.');
   section('Watched lots');Object.entries(pass.lots).forEach(([id,l])=>{if(!l||typeof l!=='object')return;content.append(row(l.title,id===String(a?.id)?'Current lot':'Saved listing · check the auction room for updates',()=>{close();show('auction');},()=>{delete pass.lots[id];save();draw();}));});
   if(!Object.keys(pass.lots).length)empty('Watch a lot to keep a shortcut here. This is not a bid and does not reserve a work.');content.append(link('Join for auction announcements',signup));
  }
  if(tab==='field'){
   if(!cases.items&&!loadingCases){loadingCases=true;cases.load().then(()=>{if(modal.open&&tab==='field')draw();}).catch(()=>{});}const list=cases.items||[];section('Case files');if(!list.length)empty('No case files available yet. The live map is the source of truth.');
   list.forEach(c=>{const id=String(c.id),closed=(c.owners||[]).length>0,n=pass.cases[id]||{},card=el('article','res-event');card.append(el('small','res-kicker','CASE '+id+' · '+(closed?'CLOSED':'OPEN')),el('h3','',c.title||'Untitled'),el('p','',closed?'Claim recorded by the drop system.':c.hunt?.hint||'Awaiting clue.'));const b=btn(n.saved?'Remove bookmark':'Bookmark case',()=>{pass.cases[id]={...n,saved:!n.saved};save();draw();});card.append(b);if(!closed){const notes=el('textarea');notes.rows=2;notes.maxLength=1000;notes.placeholder='Private field notes';notes.value=n.notes||'';notes.setAttribute('aria-label','Notes for case '+id);notes.oninput=()=>{pass.cases[id]={...(pass.cases[id]||{}),notes:notes.value};save();};card.append(notes);if(c.hunt?.next_clue_at){const start=c.hunt.next_clue_at;if(Number.isFinite(Date.parse(start))&&Date.parse(start)>Date.now())card.append(btn('Calendar: next clue',()=>calendar({id:'case-'+id+'-'+start,start,end:new Date(Date.parse(start)+15*60000).toISOString(),title:'Cold Case '+id+' · next clue',room:'cases'})));}}content.append(card);});
   const m=el('a','pbtn wide','Open the official art drop map');m.href='drops/';content.append(m,el('p','res-note','Only the real NFC claim system can close a case. Bookmarks and notes do not claim artwork.'));
  }
 }
 tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw();});$('#resident-close').onclick=close;
 function watchLot(){const a=auction.a;if(!a)return;if(pass.lots[a.id])delete pass.lots[a.id];else pass.lots[a.id]={title:a.title};save();updateAuction();}
 function updateAuction(){const a=auction.a,s=auction.state(),b=$('#auwatch'),c=$('#aucalendar');if(!b||!c)return;b.hidden=!a||s.mode==='none';c.hidden=!a||!['soon','live'].includes(s.mode);if(a)b.textContent=pass.lots[a.id]?'Watching lot ✓':'Watch this lot';}
 $('#auwatch').onclick=watchLot;$('#aucalendar').onclick=()=>{const a=auction.a;if(!a)return;const end=Date.parse(a.ends_at);if(Number.isFinite(end))calendar({id:'auction-'+a.id,start:new Date(Math.max(Date.now(),end-15*60000)).toISOString(),end:a.ends_at,title:'Auction closes: '+a.title,room:'auction'});};
 $('#resident-open').onclick=()=>open();$('#resident-lobby').onclick=()=>open();$('#resident-program').onclick=()=>open('program');$('#roof-program').onclick=()=>open('program');$('#auction-watchlist').onclick=()=>open('watch');$('#case-notebook').onclick=()=>open('field');$('#roof-resident').onclick=()=>open();
 function visited(k,f){lastFloor=f;lastArtwork=site.art?.[k]?k:null;if(autoOpen){autoOpen=false;setTimeout(()=>open(),550);}if(!pass.floors.includes(f)){pass.floors.push(f);save();}const b=$('#resident-save');if(b&&site.art?.[k]){b.textContent=pass.art.includes(k)?'Saved to collection ✓':'Save to collection';b.onclick=()=>{toggle(pass.art,k);b.textContent=pass.art.includes(k)?'Saved to collection ✓':'Save to collection';};}if(k==='auction')updateAuction();}
 // Studio: existing playback plus real EQ, transport and local synchronized stems.
 const mix=$('#mix-modal'),sel=$('#mix-track'),seek=$('#mix-seek'),time=$('#mix-time'),status=$('#mix-status'),stemList=$('#mix-stems');let stems=[],stemSources=[],stemStart=0,stemOffset=0,stemRunning=false,stemEpoch=0,raf=0;
 const fmt=s=>Number.isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
 tracks.forEach((t,i)=>{const o=el('option','',t.title);o.value=i;sel.append(o);});
 function updateMix(){const i=api.currentTrack();if(i>=0&&String(i)!==sel.value)sel.value=i;seek.disabled=!(audio.duration>0);seek.value=audio.duration>0?audio.currentTime/audio.duration*1000:0;time.textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration);$('#mix-play').textContent=audio.paused?'▶ Play':'Ⅱ Pause';$('#mix-save').textContent=pass.music.includes(Number(sel.value))?'Saved ✓':'Save record';const bars=$('#mix-meter').children,values=api.bins();for(let i=0;i<bars.length;i++){const v=values?Math.max(5,values[Math.floor(i*(values.length/2)/bars.length)]/255*100):5;bars[i].style.height=v+'%';}if(stemRunning&&stemContext().currentTime-stemStart+stemOffset>=stemDuration())stopStems(true);}
 function frame(){updateMix();if(mix.open)raf=requestAnimationFrame(frame);}
 function openMix(){if(!mix.open){mix.showModal();cancelAnimationFrame(raf);frame();}}
 $('#studio-mixer').onclick=openMix;$('#roof-listen').onclick=openMix;$('#mix-close').onclick=()=>mix.close();mix.addEventListener('close',()=>{cancelAnimationFrame(raf);stopStems();});
 $('#mix-play').onclick=()=>{stopStems();if(api.currentTrack()!==Number(sel.value)||audio.paused){api.start();play(Number(sel.value));}else audio.pause();};
 sel.onchange=()=>{stopStems();api.start();play(Number(sel.value));};$('#mix-next').onclick=()=>{stopStems();api.start();play((Math.max(0,api.currentTrack())+1)%tracks.length);};$('#mix-save').onclick=()=>{toggle(pass.music,Number(sel.value));updateMix();};
 seek.oninput=()=>{if(audio.duration>0)audio.currentTime=audio.duration*Number(seek.value)/1000;};
 ['low','mid','high'].forEach(b=>$('#mix-'+b).oninput=e=>{api.start();eq(b,Number(e.target.value));$('#mix-'+b+'-val').textContent=(+e.target.value>0?'+':'')+e.target.value+' dB';});
 $('#mix-reset').onclick=()=>['low','mid','high'].forEach(b=>{const n=$('#mix-'+b);n.value=0;n.oninput({target:n});});
 $('#mix-drop').onclick=()=>{mix.close();show('booth');};
 for(let i=0;i<24;i++)$('#mix-meter').append(el('i'));
 function stemDuration(){return Math.max(0,...stems.map(s=>s.buffer.duration));}
 function stopStems(reset=false){if(stemRunning){stemOffset=Math.max(0,stemOffset+stemContext().currentTime-stemStart);stemRunning=false;}stemSources.forEach(s=>{try{s.stop();}catch{}s.disconnect();});stemSources=[];if(reset||stemOffset>=stemDuration())stemOffset=0;$('#stem-play').textContent='▶ Play stems';}
 function gains(){const solo=stems.some(s=>s.solo);stems.forEach(s=>{s.gain.gain.value=s.mute||(solo&&!s.solo)?0:s.volume;});}
 function drawStems(){stemList.replaceChildren();stems.forEach(s=>{let r=el('div','stem-row');r.append(el('strong','',s.name));const g=el('div','res-actions');const v=el('input');v.type='range';v.min=0;v.max=1;v.step=.01;v.value=s.volume;v.setAttribute('aria-label',s.name+' volume');v.oninput=()=>{s.volume=+v.value;gains();};const mute=btn('Mute',()=>{s.mute=!s.mute;mute.setAttribute('aria-pressed',String(s.mute));gains();});const solo=btn('Solo',()=>{s.solo=!s.solo;solo.setAttribute('aria-pressed',String(s.solo));gains();});mute.setAttribute('aria-pressed',String(s.mute));solo.setAttribute('aria-pressed',String(s.solo));g.append(v,mute,solo);r.append(g);stemList.append(r);});$('#stem-play').disabled=!stems.length;}
 async function loadStems(files,configured=false){const epoch=++stemEpoch;stopStems(true);stems.forEach(s=>s.gain.disconnect());stems=[];drawStems();const ctx=stemContext();if(!ctx){status.textContent='Audio is unavailable on this device.';return;}await ctx.resume();status.textContent='Preparing audio…';const next=[];for(const f of files.slice(0,8)){try{const raw=configured?await fetch(f.file).then(r=>{if(!r.ok)throw Error('Missing stem');return r.arrayBuffer();}):await f.arrayBuffer();const buffer=await ctx.decodeAudioData(raw);if(epoch!==stemEpoch){next.forEach(s=>s.gain.disconnect());return;}const gain=ctx.createGain();gain.connect(api.stemOut());next.push({name:f.name||f.title||f.file,buffer,gain,volume:.7,mute:false,solo:false});}catch{}}if(epoch!==stemEpoch){next.forEach(s=>s.gain.disconnect());return;}stems=next;gains();drawStems();status.textContent=stems.length?stems.length+' channels ready. '+(configured?'Published stems.':'Local preview only; nothing uploaded.'): 'No audio could be loaded.';}
 $('#stem-files').onchange=e=>{const fs=[...e.target.files].filter(f=>f.size<=60*1024*1024);if(!fs.length){status.textContent='Choose audio files up to 60 MB each.';return;}loadStems(fs);e.target.value='';};
 $('#stem-published').onclick=()=>{const list=tracks[Number(sel.value)]?.stems;if(!Array.isArray(list)||!list.length){status.textContent='No separate stems have been published for this record.';return;}loadStems(list,true);};
 $('#stem-play').onclick=async()=>{if(stemRunning){stopStems();return;}if(!stems.length)return;const ctx=stemContext();if(!ctx)return;audio.pause();stopRoomAudio();await ctx.resume();stemStart=ctx.currentTime+.075;stemRunning=true;stems.forEach(s=>{if(stemOffset>=s.buffer.duration)return;const src=ctx.createBufferSource();src.buffer=s.buffer;src.connect(s.gain);src.start(stemStart,Math.max(0,stemOffset));stemSources.push(src);});$('#stem-play').textContent='Ⅱ Pause stems';};
 $('#stem-restart').onclick=()=>stopStems(true);
 drawStems();
 sync=createResidentSync({site,tracks,getGuest:read,onPass:applyAccount,onStatus:updateAccount});
 sync.start();
 return {visited,updateAuction,open,events};
}
