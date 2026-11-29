import { useState } from 'react'
import { Dialog, DialogActions, DialogBody, DialogTitle } from '../../catalyst/dialog'
import { taskTextLimit, type TaskEdits } from '../../todos'
import { Area, Button, Card, Chip, DueChip, Field, Notice, PushedPage, Quote, TextLink } from '../ui'

export type TaskData = TaskEdits & {
  id: string
  status: 'open' | 'done'
  owner_name: string | null
  person_name: string | null
  person_id: string | null
  quote: string
  conversation_id: string
}

function TaskEditor({ task, busy, error, onSave, onCancel }: {
  task: TaskData
  busy?: boolean
  error?: string
  onSave: (edits: TaskEdits) => void
  onCancel: () => void
}) {
  const [text, setText] = useState(task.text)
  const [date, setDate] = useState(task.due_on ?? '')
  return (
    <Dialog open onClose={() => { if (!busy) onCancel() }} className="pb-[max(2rem,env(safe-area-inset-bottom))]">
      <form onSubmit={(event) => {
        event.preventDefault()
        if (!busy) onSave({ text: text.trim(), due_on: date || null })
      }}>
        <DialogTitle className="!text-xl !font-extrabold">Edit task</DialogTitle>
        <DialogBody className="space-y-4">
          <Area label="Task text" id="task-text" required maxLength={taskTextLimit} value={text} disabled={busy} onChange={(event) => setText(event.target.value)} />
          <Field label="Due date" id="task-date" type="date" value={date} disabled={busy} onChange={(event) => setDate(event.target.value)} />
          {date && <Button variant="quiet" disabled={busy} onClick={() => setDate('')}>Clear date</Button>}
          {error && <Notice tone="error">{error}</Notice>}
        </DialogBody>
        <DialogActions>
          <Button variant="quiet" disabled={busy} onClick={onCancel}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy || !text.trim()}>{busy ? 'Saving…' : 'Save changes'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export function Task({
  task, readOnly, busy, error, message, editing, editError, onEdit, onSave, onCancel, onDone, onRetry,
  back = '/todos', backLabel = 'Back to Tasks',
}: {
  task: TaskData | null
  readOnly: boolean
  busy?: boolean
  error?: string
  message?: string
  editing?: boolean
  editError?: string
  onEdit: () => void
  onSave: (edits: TaskEdits) => void
  onCancel: () => void
  onDone: () => void
  onRetry: () => void
  back?: string
  backLabel?: string
}) {
  const showEditor = Boolean(task && editing && !readOnly)
  const dock = showEditor ? undefined : !task
    ? <Button variant="primary" disabled={!error} onClick={onRetry}>{error ? 'Try again' : 'Opening…'}</Button>
    : readOnly || task.status === 'done'
      ? <Button variant="primary" href="/todos">Back to Tasks</Button>
      : <Button variant="primary" icon="check" disabled={busy} onClick={onDone}>{busy ? 'Saving…' : 'Mark done'}</Button>
  return (
    <PushedPage back={back} backLabel={backLabel} readOnly={readOnly} dock={dock}>
      <header className="px-1">
        <h1 className="wrap-anywhere text-[30px]/9 font-extrabold text-balance">{task?.text ?? 'Task'}</h1>
      </header>
      {error && <Notice tone="error">{error}</Notice>}
      {message && <Notice tone="good">{message}</Notice>}
      {!task && !error && <Notice>Opening your task…</Notice>}
      {task && <>
        <Card className="space-y-3 p-5">
          <Chip tone={task.status === 'done' ? 'good' : 'kai'} icon={task.status === 'done' ? 'check' : 'todo'}>
            {task.status === 'done' ? 'Done' : task.owner_name ? `Waiting on ${task.owner_name}` : 'Your to-do'}
          </Chip>
          {task.person_id && task.person_name && <p className="text-base/7">About <TextLink href={'/people/' + encodeURIComponent(task.person_id)}>{task.person_name}</TextLink></p>}
          <DueChip day={task.due_on} today={new Date().toISOString().slice(0,10)} />
          {!readOnly && <div><Button variant="quiet" icon="pencil" disabled={busy} onClick={onEdit}>Edit task</Button></div>}
        </Card>
        <Card className="p-5">
          <Quote>{task.quote}</Quote>
          <div className="mt-3"><TextLink href={'/recordings/' + encodeURIComponent(task.conversation_id)}>Open source recording</TextLink></div>
        </Card>
        {showEditor && <TaskEditor task={task} busy={busy} error={editError} onCancel={onCancel} onSave={onSave} />}
      </>}
    </PushedPage>
  )
}
