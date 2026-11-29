import { useEffect, useState } from 'react';
import { Task, type TaskData } from './look/screens/Task';
import type { TaskEdits } from './todos';

export function TaskScreen({ readOnly }: { readOnly: boolean }) {
  const api = '/api' + location.pathname;
  const query = new URLSearchParams(location.search);
  const search = query.get('search');
  const from = query.get('from') ?? '';
  const [back, backLabel] = search ? ['/search?q=' + encodeURIComponent(search), 'Back to Search']
    : from === '/home' ? [from, 'Back to Home']
    : /^\/people\/[\w%:.~-]+$/.test(from) ? [from, 'Back to person']
    : [from === '/todos?view=waiting' ? from : '/todos', 'Back to Tasks'];

  const [task, setTask] = useState<TaskData | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(() => !readOnly && query.get('edit') === '1');
  const [editError, setEditError] = useState('');

  useEffect(() => {
    let alive = true;
    fetch(api).then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(data => {
      if (alive) setTask(data);
    }).catch(() => {
      if (alive) setError('This task could not open. Go back and try again.');
    });
    return () => { alive = false; };
  }, [api]);

  function closeEditor() {
    if (query.has('edit')) {
      query.delete('edit');
      history.replaceState(history.state, '', location.pathname + (query.size ? '?' + query : ''));
    }
    setEditing(false);
    setEditError('');
  }

  async function save(edits: TaskEdits) {
    if (busy) return;
    setBusy(true);
    setEditError('');
    setError('');
    setMessage('');
    try {
      const response = await fetch(api, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(edits),
      });
      if (!response.ok) {
        if (response.status === 400) {
          const result = await response.json();
          setEditError(result.error);
          return;
        }
        throw new Error();
      }
      const saved: TaskEdits = await response.json();
      setTask(current => current && { ...current, ...saved });
      setMessage('Changes saved.');
      closeEditor();
    } catch {
      setEditError('Your changes could not be saved. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch(api + '/done', { method: 'POST' });
      if (!response.ok) throw new Error();
      setTask(current => current && { ...current, status: 'done' });
    } catch {
      setError('This task could not be marked done. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <Task task={task} readOnly={readOnly} busy={busy} error={error} message={message}
    editing={editing} editError={editError} onEdit={() => setEditing(true)} onSave={save} onCancel={closeEditor}
    onDone={finish} onRetry={() => location.reload()} back={back} backLabel={backLabel} />;
}
