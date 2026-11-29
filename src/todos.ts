export const todoGroups = ['Overdue','Due soon','Later','No date'] as const;
export type Todo = {
  id:string; text:string; due_on:string|null; owner_person_id:string|null;
  person_id:string|null; person_name:string|null; owner_name:string|null;
  quote:string; conversation_id:string; group:typeof todoGroups[number];
};

export type TaskEdits = Pick<Todo, 'text' | 'due_on'>;
export const taskTextLimit = 500;

export function taskHref(id: string, from?: string, edit = false) {
  const query = new URLSearchParams();
  if (from) query.set('from', from);
  if (edit) query.set('edit', '1');
  return '/todos/' + encodeURIComponent(id) + (query.size ? '?' + query : '');
}
