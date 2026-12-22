import {residentClient} from '../js/resident-sync.js?v=1';
const $=id=>document.getElementById(id);
const status=$('status'),form=$('login'),email=$('email'),codeForm=$('code-form'),signed=$('signed-in');
const callback=new URLSearchParams(location.search);
const callbackError=callback.get('error_description')||callback.get('error')||(/error=/.test(location.hash)?'Invalid sign-in link':'');
let client=null;
function say(msg,error=false){status.textContent=msg;status.dataset.error=String(error);}
function guest(msg='Enter your email to sign in or create a resident account.',error=false){signed.hidden=true;form.hidden=false;codeForm.hidden=true;say(msg,error);}
async function check(){
 const r=await client.auth.getSession();
 if(r.error||!r.data.session){guest(callbackError?'This sign-in link could not be verified. Request a fresh link.':callback.has('code')?'This link could not be completed. Request another link in this browser.':undefined,!!(r.error||callbackError||callback.has('code')));return;}
 const {data,error}=await client.auth.getUser();
 if(error||!data.user||data.user.is_anonymous){guest('Your session could not be verified. Request a new sign-in link.',true);return;}
 form.hidden=true;codeForm.hidden=true;signed.hidden=false;say('Signed in as '+(data.user.email||'resident')+'. Your account is ready.');
}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;
 const button=$('send');button.disabled=true;say('Requesting your sign-in link…');
 try{
  const r=await client.auth.signInWithOtp({email:email.value.trim(),options:{emailRedirectTo:'https://jonswaii.com/resident/',shouldCreateUser:true}});
  if(r.error)throw r.error;
  say('Check your email. Open the sign-in link in this same browser. If your email contains a code, enter it below.');codeForm.hidden=false;
 }catch(e){say('Could not request a sign-in link. '+(e?.status===429?'Wait a little and try again.':'Try again later or continue as a guest.'),true);}
 finally{button.disabled=false;}
});
codeForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;
 const b=codeForm.querySelector('button');b.disabled=true;
 try{const r=await client.auth.verifyOtp({email:email.value.trim(),token:$('otp').value.trim(),type:'email'});if(r.error)throw r.error;await check();}
 catch{say('That code could not be verified. Check your latest email or request a new link.',true);}finally{b.disabled=false;}
});
$('signout').onclick=async()=>{try{const r=await client.auth.signOut({scope:'local'});if(r.error)throw r.error;guest('You signed out. Your resident account stays saved.');}catch{say('Could not sign out. Try again.',true);}};
try{client=await residentClient(window.SITE,{callback:true});await check();client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_IN')setTimeout(()=>check(),0);if(event==='SIGNED_OUT')setTimeout(()=>guest(),0);});}
catch{say('The resident desk is temporarily unavailable. You can still explore as a guest.',true);}
