export const todoGroups = ['Overdue','Due soon','Later','No date'] as const;
export type TodoGroup = typeof todoGroups[number];
export type Todo = {
  id:string; text:string; due_on:string|null; owner_person_id:string|null;
  person_id:string|null; person_name:string|null; owner_name:string|null;
  quote:string; conversation_id:string; group:TodoGroup; status:'open'|'done';
};

export type TaskEdits = Pick<Todo, 'text' | 'due_on' | 'owner_person_id'>;
export const taskTextLimit = 500;

export function todoGroup(date: string | null, now: Date): TodoGroup {
  const today = now.toISOString().slice(0,10);
  const tomorrow = new Date(now.getTime()+86400000).toISOString().slice(0,10);
  return !date ? 'No date' : date < today ? 'Overdue' : date <= tomorrow ? 'Due soon' : 'Later';
}

export function taskListHref(id: string) {
  return '/todos?task=' + encodeURIComponent(id);
}
