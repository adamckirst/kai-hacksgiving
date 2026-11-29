import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { openDatabase,seed } from '../src/server/db';
import { listTodos,finishTodo } from '../src/server/todos';
import { peopleList,personPage } from '../src/server/people-data';
import { createApp } from '../src/server/app';

test('open to-dos cover overdue, today, tomorrow, later and no date across the year boundary',()=> {
  const db=openDatabase();const now=new Date('2026-12-31T23:30:00Z');seed(db,now,'judge-a');seed(db,now,'judge-b');
  try {
    const dates=['2026-12-30','2026-12-31','2027-01-01','2027-01-02',null];
    db.prepare("DELETE FROM todos WHERE workspace_id='judge-a'").run();
    const insert=db.prepare("INSERT INTO todos(id,workspace_id,text,owner_person_id,due_on,status,quote,conversation_id,person_id) VALUES (?,'judge-a',?,NULL,?,'open','I promised to send Dana the pricing.','judge-a:dana-call','judge-a:dana')");
    dates.forEach((date,i)=>insert.run('promise-'+i,'Promise '+i,date));
    const rows=listTodos(db,'judge-a',now);
    assert.deepEqual(rows.map(t=>t.group),['Overdue','Due soon','Due soon','Later','No date']);
    assert.ok(rows.every(t=>t.person_name==='Dana Whitfield' && t.owner_person_id===null));
    finishTodo(db,'judge-a','promise-0');finishTodo(db,'judge-a','promise-0');
    assert.equal(listTodos(db,'judge-a',now).length,4);
    assert.equal((peopleList(db,'judge-a',now) as {name:string;overdue:number}[]).find(p=>p.name==='Dana Whitfield')!.overdue,0);
    assert.equal(personPage(db,'judge-a','judge-a:dana')!.todos.length,4);
    assert.equal(listTodos(db,'judge-b',now).length,2);
    assert.throws(()=>finishTodo(db,'judge-b','promise-1'),/not found/);
  }finally{db.close();}
});

test('editing, completing and deleting tasks are scoped to the notebook',async()=> {
  const db=openDatabase();seed(db);
  const secret=randomBytes(32).toString('hex');const app=createApp(db,{judgeSecret:secret,secureCookies:false});
  const server=app.listen(18525,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
  const base='http://127.0.0.1:18525';
  async function login() {const response=await fetch(base+'/api/access/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret})});return response.headers.get('set-cookie')!.split(';')[0];}
  try {
    const a=await login(),b=await login();
    const rows=await (await fetch(base+'/api/todos',{headers:{Cookie:a}})).json();const pricing=rows.find((t:{text:string})=>t.text==='Send Dana the pricing');
    const url=base+'/api/todos/'+encodeURIComponent(pricing.id)+'/done';
    const editUrl=url.slice(0,-'/done'.length);
    const edit=(cookie:string,body:unknown,origin?:string)=>fetch(editUrl,{method:'PATCH',headers:{Cookie:cookie,'Content-Type':'application/json',...(origin ? {Origin:origin} : {})},body:JSON.stringify(body)});
    const before=db.prepare('SELECT * FROM todos WHERE id=?').get(pricing.id) as Record<string,unknown>;
    const own=pricing.person_id;
    const other=own.replace(/^[^:]+/,b.split('=')[1].split('.')[0]);
    const changes={text:'Send revised pricing',due_on:'2028-02-29',owner_person_id:own};
    assert.equal((await edit('',changes)).status,403);
    assert.equal((await edit(b,changes)).status,404);
    assert.equal((await edit(a,changes,'https://example.invalid')).status,403);
    assert.equal((await edit(a,{...changes,text:' '})).status,400);
    assert.equal((await edit(a,{...changes,due_on:'2027-02-29'})).status,400);
    assert.equal((await edit(a,{...changes,quote:'Changed quote'})).status,400);
    assert.equal((await edit(a,{...changes,owner_person_id:other})).status,400);
    const saved=await edit(a,{...changes,text:'  Send revised pricing  '});
    assert.equal(saved.status,200);
    const edited=await saved.json();
    assert.equal(edited.text,changes.text);
    assert.equal(edited.due_on,changes.due_on);
    assert.equal(edited.owner_person_id,own);
    assert.equal(edited.owner_name,'Dana Whitfield');
    assert.equal((await fetch(url,{method:'POST'})).status,403);
    assert.equal((await fetch(url,{method:'POST',headers:{Cookie:b}})).status,404);
    assert.equal((await fetch(url,{method:'POST',headers:{Cookie:a,Origin:'https://example.invalid'}})).status,403);
    assert.equal((await fetch(url,{method:'POST',headers:{Cookie:a}})).status,200);
    assert.equal((await fetch(url,{method:'POST',headers:{Cookie:a}})).status,200);
    assert.deepEqual(db.prepare('SELECT * FROM todos WHERE id=?').get(pricing.id),{...before,...changes,status:'done'});
    assert.equal((await (await fetch(base+'/api/todos',{headers:{Cookie:a}})).json()).length,1);
    assert.equal((await (await fetch(base+'/api/todos',{headers:{Cookie:b}})).json()).length,2);
    const all=await (await fetch(base+'/api/todos?include=done',{headers:{Cookie:a}})).json();
    assert.equal(all.find((task:{id:string})=>task.id===pricing.id).status,'done');
    const insert=db.prepare("INSERT INTO suggestions(id,workspace_id,conversation_id,kind,payload,quote,status) VALUES (?,?,?,'done',?,'I sent the revised pricing.',?)");
    const payload=JSON.stringify({person_id:own,todo_id:pricing.id});
    insert.run('pending-completion',before.workspace_id,before.conversation_id,payload,'proposed');
    insert.run('accepted-completion',before.workspace_id,before.conversation_id,payload,'accepted');
    const remove=(cookie:string,origin?:string)=>fetch(editUrl,{method:'DELETE',headers:{Cookie:cookie,...(origin ? {Origin:origin} : {})}});
    assert.equal((await remove('')).status,403);
    assert.equal((await remove(a,'https://example.invalid')).status,403);
    assert.equal((await remove(b)).status,204);
    assert.ok(db.prepare('SELECT 1 FROM todos WHERE id=?').get(pricing.id));
    assert.equal((await remove(a)).status,204);
    assert.equal((await remove(a)).status,204);
    assert.equal((await fetch(editUrl,{headers:{Cookie:a}})).status,404);
    assert.deepEqual(db.prepare("SELECT id,status FROM suggestions WHERE id IN ('pending-completion','accepted-completion') ORDER BY id").all(),[
      {id:'accepted-completion',status:'accepted'},{id:'pending-completion',status:'rejected'},
    ]);
    assert.ok(db.prepare('SELECT 1 FROM conversations WHERE id=?').get(before.conversation_id));
  }finally{await app.locals.queue.stop();await new Promise<void>(resolve=>server.close(()=>resolve()));db.close();}
});
