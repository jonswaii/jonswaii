// Separate Auth client; never changes the gallery's existing anonymous connection.
const STORAGE_KEY='swaii-resident-auth-v1';
const empty=()=>({art:[],music:[],floors:[],cases:{},lots:{},events:[]});
const clone=x=>JSON.parse(JSON.stringify(x));
const idok=x=>typeof x==='string'&&x.length>0&&x.length<=200&&x!=='__proto__'&&x!=='constructor'&&x!=='prototype';
const rowKey=(kind,id)=>kind+'\u001f'+id;
export async function residentClient(site,{callback=false}={}){
 const c=site.supabase||{};
 if(!c.url||!c.key||!c.key.startsWith('sb_publishable_'))throw Error('Resident service unavailable');
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm');
 return createClient(c.url,c.key,{auth:{storageKey:STORAGE_KEY,persistSession:true,autoRefreshToken:true,detectSessionInUrl:callback,flowType:'pkce'}});
}
export function encodePass(p,tracks){
 const out=new Map();
 const put=(kind,id,payload={})=>{id=String(id??'');if(idok(id))out.set(rowKey(kind,id),{kind,item_key:id,payload});};
 (p.art||[]).forEach(id=>put('art',id));
 (p.music||[]).forEach(i=>{const t=tracks[i];if(t?.file)put('music',t.file);});
 (p.floors||[]).forEach(id=>put('floor',id));
 (p.events||[]).forEach(id=>put('event',id));
 Object.entries(p.lots||{}).forEach(([id,v])=>{if(v&&typeof v==='object')put('lot',id,{title:String(v.title||'Auction lot').slice(0,300)});});
 Object.entries(p.cases||{}).forEach(([id,v])=>{if(v?.saved)put('case_bookmark',id);if(typeof v?.notes==='string'&&v.notes.length)put('case_note',id,{text:v.notes.slice(0,1000)});});
 return out;
}
export function decodePass(rows,tracks){
 const p=empty(),music=new Map(tracks.map((t,i)=>[t.file,i]));
 for(const r of rows){const k=r.item_key;if(!idok(k))continue;
  if(r.kind==='art')p.art.push(k);
  else if(r.kind==='music'&&music.has(k))p.music.push(music.get(k));
  else if(r.kind==='floor')p.floors.push(k);
  else if(r.kind==='event')p.events.push(k);
  else if(r.kind==='lot')p.lots[k]={title:String(r.payload?.title||'Auction lot').slice(0,300)};
  else if(r.kind==='case_bookmark')p.cases[k]={...(p.cases[k]||{}),saved:true};
  else if(r.kind==='case_note')p.cases[k]={...(p.cases[k]||{}),notes:String(r.payload?.text||'').slice(0,1000)};
 }
 return p;
}
export function diffPass(before,after){
 const ops=new Map();
 for(const [k,r] of after){if(!before.has(k)||JSON.stringify(before.get(k).payload)!==JSON.stringify(r.payload))ops.set(k,{type:'put',row:r});}
 for(const [k,r] of before){if(!after.has(k))ops.set(k,{type:'remove',row:r});}
 return ops;
}
// Per-entry mutations prevent an unrelated change on another device from being overwritten.
export function createResidentSync({site,tracks,getGuest,onPass,onStatus,clientFactory=residentClient}){
 let client=null,user=null,ready=false,loading=false,flushing=null,hasSession=false,status='checking',error='',generation=0,timer=0,retries=0,loadPromise=null;
 let known=new Map(),pending=new Map(),statePass=empty();
 function state(){return {mode:ready?'account':hasSession?'connecting':'guest',status,error,pending:pending.size,email:user?.email||'',ready};}
 function emit(){onStatus(state());}
 function localState(){statePass=clone(getGuest());emit();onPass(statePass);}
 function clear(){generation++;clearTimeout(timer);ready=false;loading=false;flushing=null;loadPromise=null;user=null;hasSession=false;known=new Map();pending=new Map();retries=0;status='guest';error='';localState();}
 function schedule(delay=350){clearTimeout(timer);if(ready&&pending.size)timer=setTimeout(()=>flush(),delay);}
 async function flush(){
  if(!ready||!user||loading)return false;
  if(flushing)return flushing;
  if(!pending.size){status='synced';error='';emit();return true;}
  const gen=generation,uid=user.id;
  status='saving';error='';emit();
  const job=(async()=>{
   try{
    for(const [k,op] of [...pending]){
     if(gen!==generation)return false;
     const r=op.row;
     let res;
     if(op.type==='put')res=await client.from('resident_entries').upsert({user_id:uid,kind:r.kind,item_key:r.item_key,payload:r.payload,changed_at:new Date().toISOString()},{onConflict:'user_id,kind,item_key'});
     else res=await client.from('resident_entries').delete().eq('user_id',uid).eq('kind',r.kind).eq('item_key',r.item_key);
     if(gen!==generation)return false;
     if(res.error)throw res.error;
     if(pending.get(k)===op)pending.delete(k);
    }
    retries=0;status=pending.size?'saving':'synced';error='';emit();
    if(pending.size)schedule(50);
    return true;
   }catch(e){
    if(gen!==generation)return false;
    status='error';error='Changes are held in this tab. Retry sync before leaving.';emit();
    if(++retries<=2)schedule(1500*retries);
    return false;
   }
  })();
  flushing=job;
  try{return await job;}finally{if(flushing===job)flushing=null;}
 }
 async function refresh(){
  if(!user)return false;
  if(loadPromise)return loadPromise;
  const gen=generation,uid=user.id;
  const job=(async()=>{
   if(ready&&pending.size){await flush();if(pending.size)return false;}
   if(gen!==generation)return false;
   loading=true;status='loading';error='';emit();
   try{
    const rows=[];
    for(let start=0;start<10000;start+=500){
     const r=await client.from('resident_entries').select('kind,item_key,payload').eq('user_id',uid).order('kind').order('item_key').range(start,start+499);
     if(gen!==generation)return false;
     if(r.error)throw r.error;
     rows.push(...(r.data||[]));if((r.data||[]).length<500)break;
     if(start===9500)throw Error('Collection exceeds safe sync limit');
    }
    if(gen!==generation)return false;
    const remote=new Map(rows.map(r=>[rowKey(r.kind,r.item_key),r]));
    for(const [k,op] of pending){if(op.type==='put')remote.set(k,op.row);else remote.delete(k);}
    statePass=decodePass(remote.values(),tracks);known=encodePass(statePass,tracks);
    ready=true;status=pending.size?'saving':'synced';error='';emit();onPass(clone(statePass));
    return true;
   }catch{if(gen===generation){status='error';error='Could not load your account. Retry sync; guest entries are not uploaded automatically.';emit();}return false;}
   finally{if(gen===generation){loading=false;if(pending.size)schedule();}}
  })();
  loadPromise=job;try{return await job;}finally{if(loadPromise===job)loadPromise=null;}
 }
 async function adopt(session){
  if(!session){if(user||hasSession)clear();else{status='guest';emit();}return;}
  if(user?.id===session.user?.id){if(!ready&&!loading)await refresh();return;}
  const gen=++generation;clearTimeout(timer);flushing=null;loadPromise=null;user=null;ready=false;loading=false;hasSession=true;pending=new Map();known=new Map();retries=0;status='loading';error='';localState();
  try{const {data,error:err}=await client.auth.getUser();if(gen!==generation)return;if(err||!data.user||data.user.is_anonymous)throw err||Error('Invalid session');user=data.user;await refresh();}
  catch{if(gen===generation){status='error';error='Could not verify your sign-in. Open the resident account page to sign in again.';emit();}}
 }
 async function start(){try{client=await clientFactory(site,{callback:false});
  let received=false;client.auth.onAuthStateChange((event,session)=>{if(event==='INITIAL_SESSION'){received=true;setTimeout(()=>adopt(session),0);}else if(event==='SIGNED_OUT')setTimeout(()=>clear(),0);else if(event==='SIGNED_IN'||event==='USER_UPDATED')setTimeout(()=>adopt(session),0);});
  const {data,error:err}=await client.auth.getSession();if(err)throw err;if(!received)await adopt(data.session);
 }catch{status='error';error='Account service unavailable. Your guest pass still works on this device.';emit();}}
 function changed(p){
  if(!ready)return false;
  const next=encodePass(p,tracks);
  for(const [k,op] of diffPass(known,next))pending.set(k,op);
  known=next;statePass=clone(p);
  if(pending.size){status='saving';error='';emit();schedule();}
  return true;
 }
 // Never silently import a shared device's guest data into an account.
 function importGuest(){
  if(!ready)return false;
  const all=new Map(known);
  for(const [k,v] of encodePass(getGuest(),tracks))if(!all.has(k))all.set(k,v);
  const p=decodePass(all.values(),tracks);onPass(clone(p));changed(p);return true;
 }
 async function signOut(){
  if(pending.size){await flush();if(pending.size)return false;}
  if(!client)return false;
  const r=await client.auth.signOut({scope:'local'});if(r.error){status='error';error='Could not sign out. Try again.';emit();return false;}clear();return true;
 }
 async function retry(){retries=0;if(!user&&client){const {data}=await client.auth.getSession();await adopt(data.session);return;}if(pending.size){await flush();return;}await refresh();}
 addEventListener('online',()=>{if(pending.size){retries=0;flush();}else if(user)refresh();});
 addEventListener('beforeunload',e=>{if(pending.size){e.preventDefault();e.returnValue='';}});
 return {start,state,changed,refresh,retry,importGuest,signOut};
}
