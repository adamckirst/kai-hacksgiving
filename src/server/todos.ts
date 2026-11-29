import type { KaiDatabase } from './db';
import { z } from 'zod';
import { ReadingError, realDate } from './reading';
import { taskTextLimit, type TaskEdits, type Todo } from '../todos';

export function listTodos(db:KaiDatabase,workspace:string,now=new Date()):Todo[] {
  const today=now.toISOString().slice(0,10),tomorrow=new Date(now.getTime()+86400000).toISOString().slice(0,10);
  const rows=db.prepare(`SELECT t.id,t.text,t.due_on,t.owner_person_id,t.person_id,t.quote,t.conversation_id,
    p.name AS person_name,o.name AS owner_name FROM todos t
    LEFT JOIN people p ON p.workspace_id=t.workspace_id AND p.id=t.person_id
    LEFT JOIN people o ON o.workspace_id=t.workspace_id AND o.id=t.owner_person_id
    WHERE t.workspace_id=? AND t.status='open' ORDER BY t.due_on IS NULL,t.due_on,t.text COLLATE NOCASE,t.id`).all(workspace) as Omit<Todo,'group'>[];
  return rows.map(t=>({...t,group:!t.due_on ? 'No date':t.due_on<today ? 'Overdue':t.due_on<=tomorrow ? 'Due soon':'Later'}));
}
export function finishTodo(db:KaiDatabase,workspace:string,id:string) {
  const result=db.prepare("UPDATE todos SET status='done' WHERE workspace_id=? AND id=?").run(workspace,id);
  if(!result.changes)throw new ReadingError('To-do not found.',404);
}

const taskEdits = z.object({
  text: z.string().trim().min(1).max(taskTextLimit),
  due_on: realDate.nullable(),
}).strict();

export function editTodo(db: KaiDatabase, workspace: string, id: string, input: unknown): TaskEdits {
  const result = taskEdits.safeParse(input);
  if (!result.success) throw new ReadingError('Enter task text up to 500 characters and a valid due date, or leave the date blank.');
  const { text, due_on } = result.data;
  const updated = db.prepare('UPDATE todos SET text=?,due_on=? WHERE workspace_id=? AND id=?').run(text,due_on,workspace,id);
  if (!updated.changes) throw new ReadingError('Task not found.', 404);
  return result.data;
}

export function getTodo(db:KaiDatabase,workspace:string,id:string) {
 return db.prepare(`SELECT t.id,t.text,t.status,t.due_on,t.owner_person_id,t.person_id,t.quote,t.conversation_id,
 p.name person_name,o.name owner_name FROM todos t
 LEFT JOIN people p ON p.workspace_id=t.workspace_id AND p.id=t.person_id
 LEFT JOIN people o ON o.workspace_id=t.workspace_id AND o.id=t.owner_person_id
 WHERE t.workspace_id=? AND t.id=?`).get(workspace,id);
}
