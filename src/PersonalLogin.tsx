import {useEffect,useState} from 'react';
import {authPost,signedInAfterRequest} from './auth-request';
import {PersonalLogin} from './look/screens/PersonalLogin';
import {TERMS_VERSION} from './terms';
export function loginDestination(value:string|null) {
 return value && /^(?:\/home|\/upload(?:\/new|\/[a-f0-9-]{36})?|\/recordings\/[a-f0-9-]{36})$/.test(value)?value:'/home';
}
export function PersonalLoginScreen({signedIn,setup=false,setupSecret}:{signedIn:boolean;setup?:boolean;setupSecret?:string|null}) {
 const [setupReady,setSetupReady]=useState(!setup);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[email,setEmail]=useState(''),[recoverable,setRecoverable]=useState<boolean>();
 const next=loginDestination(new URLSearchParams(location.search).get('next')??location.pathname);
 useEffect(()=>{if(!setup)return;let alive=true;(async()=>{try{if(setupSecret){const r=await fetch('/api/setup/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({setup:setupSecret})});if(!r.ok)throw Error()}const r=await fetch('/api/setup/session');const data=await r.json();if(!r.ok || !data.ready)throw Error();if(alive)setSetupReady(true)}catch{if(alive)setError('Open your private setup link, or sign in if this instance already has an owner.')}})();return()=>{alive=false}},[setup,setupSecret]);
 useEffect(()=>{if(signedIn)fetch('/api/login/session').then(r=>{if(!r.ok)throw Error();return r.json()}).then(s=>setRecoverable(s.recoverable)).catch(()=>setError('Your sign-in details could not load. Reload this page.'))},[signedIn]);
 async function post(path:string,body:unknown){return authPost('/api/'+(setup && path!=='sign-out'?'setup/':'login/')+path,body)}
 async function send(address:string){setBusy(true);setError('');try{if(email && await signedInAfterRequest(email)){location.assign(next);return;}await post('code',{email:address,termsVersion:TERMS_VERSION});setEmail(address)}catch(e){setError(e instanceof Error?e.message:'The code could not be requested. Try again.')}finally{setBusy(false)}}
 async function verify(code:string){setBusy(true);setError('');try{await post('verify',{email,code,termsVersion:TERMS_VERSION});location.assign(next)}catch(e){if(await signedInAfterRequest(email))location.assign(next);else setError(e instanceof Error?e.message:'The code could not be checked.')}finally{setBusy(false)}}
 async function signOut(){setBusy(true);setError('');try{await post('sign-out',{everywhere:false});location.reload()}catch{setError('Could not sign out. Try again.')}finally{setBusy(false)}}
 return <PersonalLogin setup={setup} blocked={!setupReady} signedIn={signedIn} recoverable={recoverable} busy={busy} error={error} codeSent={Boolean(email)} onSubmit={address=>void send(address)} onVerify={code=>void verify(code)} onResend={()=>void send(email)} onSignOut={()=>void signOut()}/>;
}
