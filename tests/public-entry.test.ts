import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/server/app';
import {openDatabase,seed} from '../src/server/db';
import {createJudge,createBrowserSession} from '../src/server/access';
import {persistentJudgeSecret} from '../src/server/config';

test('default app retires invitation grants without revoking existing notebook sessions',async()=>{
 const db=openDatabase();seed(db);
 const oldSecret=persistentJudgeSecret(db),existing=createJudge(db,false);
 db.prepare('UPDATE workspaces SET trial_seconds=123,trial_verified=1 WHERE id=?').run(existing.id);
 const recovered=createBrowserSession(db,existing.id);
 const app=createApp(db,{secureCookies:false});
 const server=app.listen(18523,'127.0.0.1');
 await new Promise<void>(resolve=>server.once('listening',resolve));
 const base='http://127.0.0.1:18523';
 try {
  const before=db.prepare('SELECT count(*) n FROM workspaces').get();
  for(const cookie of ['',`kai_session=${existing.cookie}`,`kai_session=${recovered}`]){
   const refused=await fetch(base+'/api/access/start',{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({secret:oldSecret})});
   assert.equal(refused.status,410);assert.equal(refused.headers.get('set-cookie'),null);
   const access=await(await fetch(base+'/api/access',{headers:{Cookie:cookie}})).json();
   assert.equal(access.kind,cookie?'judge':'public');
   if(cookie)assert.equal(access.trialSeconds,123);
  }
  assert.deepEqual(db.prepare('SELECT count(*) n FROM workspaces').get(),before);
  assert.equal(persistentJudgeSecret(db),oldSecret);
  assert.ok((await(await fetch(base+'/api/people')).json()).length>0);
  assert.equal((await fetch(base+'/api/onboarding/example',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403);
 } finally {await app.locals.queue.stop();await new Promise<void>(resolve=>server.close(()=>resolve()));db.close();}
});
