const unavailable='KAI could not confirm the response. Please try again.';
export async function authPost(path:string,body:unknown) {
 let response:Response;
 try {response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});}catch {throw Error(unavailable)}
 let data:unknown;
 try {data=await response.json();}catch {throw Error(unavailable)}
 if(!data || typeof data!=='object' || Array.isArray(data))throw Error(unavailable);
 const result=data as {error?:unknown;next?:string;audience?:string;onboarding?:boolean};
 if(!response.ok)throw Error(typeof result.error==='string' && result.error.length<=300?result.error:unavailable);
 return result;
}
// A lost response may still have installed the authenticated cookie. Read the
// session before asking the person to reuse a code the server already consumed.
export async function signedInAfterRequest(address:string) {
 try {const r=await fetch('/api/account',{cache:'no-store'});if(!r.ok)return false;const data=await r.json();return data.signedIn===true && typeof data.email==='string' && data.email===address.trim().toLowerCase();}catch{return false}
}
