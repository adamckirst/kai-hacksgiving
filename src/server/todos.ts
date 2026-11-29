import type { KaiDatabase } from './db';
import { z } from 'zod';
import { ReadingError, realDate } from './reading';
import { taskTextLimit, todoGroup, type Todo } from '../todos';

export function listTodos(db:KaiDatabase,workspace:string,now=new Date(),includeDone=false):Todo[] {
  const rows=db.prepare(`SELECT t.id,t.text,t.status,t.due_on,t.owner_person_id,t.person_id,t.quote,t.conversation_id,
    p.name AS person_name,o.name AS owner_name FROM todos t
    LEFT JOIN people p ON p.workspace_id=t.workspace_id AND p.id=t.person_id
    LEFT JOIN people o ON o.workspace_id=t.workspace_id AND o.id=t.owner_person_id
    WHERE t.workspace_id=? AND (? OR t.status='open') ORDER BY t.due_on IS NULL,t.due_on,t.text COLLATE NOCASE,t.id`).all(workspace,Number(includeDone)) as Omit<Todo,'group'>[];
  return rows.map(t=>({...t,group:todoGroup(t.due_on,now)}));
}
export function finishTodo(db:KaiDatabase,workspace:string,id:string) {
  const result=db.prepare("UPDATE todos SET status='done' WHERE workspace_id=? AND id=?").run(workspace,id);
  if(!result.changes)throw new ReadingError('To-do not found.',404);
}

export function deleteTodo(db: KaiDatabase, workspace: string, id: string) {
  db.transaction(() => {
    const deleted = db.prepare('DELETE FROM todos WHERE workspace_id=? AND id=?').run(workspace,id);
    if (!deleted.changes) return;
    // A pending completion can no longer apply, and must not block Accept all.
    db.prepare(`UPDATE suggestions SET status='rejected'
      WHERE workspace_id=? AND kind='done' AND status='proposed' AND json_extract(payload,'$.todo_id')=?`).run(workspace,id);
  })();
}

const taskEdits = z.object({
  text: z.string().trim().min(1).max(taskTextLimit),
  due_on: realDate.nullable(),
  owner_person_id: z.string().min(1).max(500).nullable().optional(),
}).strict();

export function editTodo(db: KaiDatabase, workspace: string, id: string, input: unknown): Todo {
  const result = taskEdits.safeParse(input);
  if (!result.success) throw new ReadingError('Enter task text up to 500 characters and a valid due date, or leave the date blank.');
  const { text, due_on, owner_person_id } = result.data;
  return db.transaction(() => {
    const task = getTodo(db,workspace,id);
    if (!task) throw new ReadingError('Task not found.', 404);
    if (owner_person_id && !db.prepare('SELECT 1 FROM people WHERE workspace_id=? AND id=?').get(workspace,owner_person_id)) {
      throw new ReadingError('Choose someone from your notebook.');
    }
    const owner = owner_person_id === undefined ? task.owner_person_id : owner_person_id;
    db.prepare('UPDATE todos SET text=?,due_on=?,owner_person_id=? WHERE workspace_id=? AND id=?').run(text,due_on,owner,workspace,id);
    return { ...getTodo(db,workspace,id)!, group:todoGroup(due_on,new Date()) };
  })();
}

export function getTodo(db:KaiDatabase,workspace:string,id:string) {
 return db.prepare(`SELECT t.id,t.text,t.status,t.due_on,t.owner_person_id,t.person_id,t.quote,t.conversation_id,
 p.name person_name,o.name owner_name FROM todos t
 LEFT JOIN people p ON p.workspace_id=t.workspace_id AND p.id=t.person_id
 LEFT JOIN people o ON o.workspace_id=t.workspace_id AND o.id=t.owner_person_id
 WHERE t.workspace_id=? AND t.id=?`).get(workspace,id) as Omit<Todo,'group'>|undefined;
}
