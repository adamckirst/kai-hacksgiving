import { useEffect,useState } from 'react';
import { Todos } from './look/screens/Todos';
import type { TaskOwner } from './look/screens/TaskEditor';
import type { TaskEdits, Todo } from './todos';

const taskApi = '/api/todos';

async function loadPeople(): Promise<TaskOwner[]> {
  const response = await fetch('/api/people');
  if (!response.ok) throw new Error();
  return response.json();
}

function sortTasks(a: Todo, b: Todo) {
  return (a.due_on ?? '\uffff').localeCompare(b.due_on ?? '\uffff') || a.text.localeCompare(b.text, undefined, { sensitivity:'base' });
}

export function TodosScreen({readOnly}:{readOnly:boolean}) {
  const [todos,setTodos]=useState<Todo[]|null>(null);
  const [error,setError]=useState(''),[pending,setPending]=useState<string[]>([]),[message,setMessage]=useState('');
  useEffect(() => {
    fetch(taskApi+'?include=done').then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(setTodos).catch(() => setError('Your to-dos could not load. Reload this page to try again.'));
  }, []);

  async function finish(id:string) {
    setPending(ids=>[...ids,id]);setError('');setMessage('');
    try {
      const response=await fetch(taskApi+'/'+encodeURIComponent(id)+'/done',{method:'POST'});
      if(!response.ok)throw new Error();
      setTodos(items=>items?.map(task=>task.id===id ? {...task,status:'done'} : task) ?? null);
      setMessage('Marked done.');
    }catch{setError('This to-do could not be finished. Try ticking it again.');}
    finally{setPending(ids=>ids.filter(value=>value!==id));}
  }

  async function save(id: string, edits: TaskEdits) {
    const response = await fetch(taskApi+'/'+encodeURIComponent(id), {
      method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(edits),
    }).catch(() => null);
    if (!response?.ok) {
      const problem = await response?.json().catch(() => null);
      throw new Error(problem?.error ?? 'Your changes could not be saved. Try again.');
    }
    const saved: Todo = await response.json();
    setTodos(items=>items?.map(task=>task.id===id ? saved : task).sort(sortTasks) ?? null);
    setError('');
    setMessage('Changes saved.');
  }

  async function remove(id: string) {
    const response = await fetch(taskApi+'/'+encodeURIComponent(id), {method:'DELETE'});
    if (!response.ok) throw new Error();
    setTodos(items=>items?.filter(task=>task.id!==id) ?? null);
    setError('');
    setMessage('Task deleted.');
  }

  const query = new URLSearchParams(location.search);
  return <Todos todos={todos} readOnly={readOnly} today={new Date().toISOString().slice(0,10)}
    view={query.get('view') === 'waiting' ? 'waiting' : 'mine'} focusId={query.get('task') ?? undefined}
    error={error} message={message} pending={pending} onTick={finish} onSave={save} onDelete={remove} loadPeople={loadPeople}/>;
}
