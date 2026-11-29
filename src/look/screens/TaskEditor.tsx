import { useEffect, useState } from 'react'
import { Dialog, DialogActions, DialogBody, DialogTitle } from '../../catalyst/dialog'
import { Select } from '../../catalyst/select'
import { taskTextLimit, type TaskEdits, type Todo } from '../../todos'
import { Area, Button, Field, Notice } from '../ui'

export type TaskOwner = { id: string; name: string }

export function TaskEditor({ task, loadPeople, initialError, onSave, onClose }: {
  task: Todo
  loadPeople: () => Promise<TaskOwner[]>
  initialError?: string
  onSave: (edits: TaskEdits) => Promise<void>
  onClose: () => void
}) {
  const [text, setText] = useState(task.text)
  const [date, setDate] = useState(task.due_on ?? '')
  const [owner, setOwner] = useState(task.owner_person_id ?? '')
  const [people, setPeople] = useState<TaskOwner[] | null>(null)
  const [peopleError, setPeopleError] = useState(false)
  const [error, setError] = useState(initialError ?? '')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    loadPeople().then(rows => {
      if (active) setPeople(rows.sort((a, b) => a.name.localeCompare(b.name)))
    }).catch(() => {
      if (active) setPeopleError(true)
    })
    return () => { active = false }
  }, [loadPeople])

  async function save() {
    setBusy(true)
    setError('')
    try {
      await onSave({ text: text.trim(), due_on: date || null, owner_person_id: owner || null })
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Your changes could not be saved. Try again.')
      setBusy(false)
    }
  }

  return (
    <Dialog open onClose={() => { if (!busy) onClose() }} className="pb-[max(2rem,env(safe-area-inset-bottom))]">
      <form onSubmit={(event) => {
        event.preventDefault()
        if (!busy && text.trim()) void save()
      }}>
        <DialogTitle className="!text-xl !font-extrabold">Edit task</DialogTitle>
        <DialogBody className="space-y-4">
          <Area label="Task text" id="task-text" required maxLength={taskTextLimit} value={text} disabled={busy} onChange={(event) => setText(event.target.value)} />
          <Field label="Due date" id="task-date" type="date" value={date} disabled={busy} onChange={(event) => setDate(event.target.value)} />
          {date && <Button variant="quiet" disabled={busy} onClick={() => setDate('')}>Clear date</Button>}
          <label className="block">
            <span className="mb-1.5 block px-1 text-base font-bold text-zinc-700">Who owes this?</span>
            <Select value={owner} className="[&_select]:min-h-11 [&_select]:!text-base" disabled={busy || (!people && !peopleError)} onChange={event => setOwner(event.target.value)}>
              <option value="">Mine</option>
              {task.owner_person_id && !people?.some(person => person.id === task.owner_person_id) && (
                <option value={task.owner_person_id}>Waiting on {task.owner_name}</option>
              )}
              {people?.map(person => <option key={person.id} value={person.id}>Waiting on {person.name}</option>)}
            </Select>
          </label>
          {peopleError && <p className="text-base text-zinc-600">The people list couldn’t load. Reopen Edit task to try again.</p>}
          {error && <Notice tone="error">{error}</Notice>}
        </DialogBody>
        <DialogActions>
          <Button variant="quiet" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy || !text.trim()}>{busy ? 'Saving…' : 'Save changes'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
