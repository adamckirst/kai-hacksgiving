import { useCallback, useState } from 'react'
import { Alert, AlertActions, AlertBody, AlertDescription, AlertTitle } from '../../catalyst/alert'
import { Dropdown, DropdownButton, DropdownItem, DropdownMenu } from '../../catalyst/dropdown'
import { todoGroups, type TaskEdits, type Todo } from '../../todos'
import { Icon } from '../icons'
import { AddRecordings, Button, Card, DueChip, FOCUS, Notice, Rows, SectionLabel, Segmented, TabPage, TextLink, Tick, WhatIsKai } from '../ui'
import { TaskEditor, type TaskOwner } from './TaskEditor'

type View = 'mine' | 'waiting'
type TaskAction = { kind: 'edit' | 'delete'; id: string }
const sections = [...todoGroups, 'Done'] as const
const ownerView = (owner: string | null): View => owner ? 'waiting' : 'mine'
const tone = { 'Overdue': 'overdue', 'Due soon': 'soon', 'Later': 'plain', 'No date': 'plain', 'Done': 'plain' } as const

function DeleteTaskAlert({ text, initialError, onConfirm, onClose }: {
  text: string
  initialError?: string
  onConfirm: () => Promise<void>
  onClose: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(initialError ?? '')

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch {
      setError('The task couldn’t be deleted. Try again.')
      setBusy(false)
    }
  }

  return (
    <Alert open role="alertdialog" onClose={() => { if (!busy) onClose() }}>
      <AlertTitle className="!text-xl !font-extrabold">Delete task?</AlertTitle>
      <AlertDescription className="wrap-anywhere !text-base">“{text}” will be removed from your notebook. This can’t be undone.</AlertDescription>
      {error && <AlertBody><Notice tone="error">{error}</Notice></AlertBody>}
      <AlertActions data-main-actions="0">
        <Button variant="quiet" data-autofocus disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant="danger" disabled={busy} onClick={confirm}>{busy ? 'Deleting…' : 'Delete task'}</Button>
      </AlertActions>
    </Alert>
  )
}

export function Todos({
  todos, readOnly, today, view: firstView = 'mine', focusId, error, message, pending = [],
  initialAction, initialActionError, loadPeople, onSave, onDelete, onTick,
}: {
  todos: Todo[] | null
  readOnly: boolean
  today: string
  view?: View
  focusId?: string
  error?: string
  message?: string
  pending?: string[]
  initialAction?: TaskAction
  initialActionError?: string
  loadPeople: () => Promise<TaskOwner[]>
  onSave: (id: string, edits: TaskEdits) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onTick: (id: string) => void
}) {
  const [chosenView, setView] = useState<View>()
  const [action, setAction] = useState(initialAction)
  const focusTask = todos?.find(task => task.id === focusId)
  const view = chosenView ?? (focusTask ? ownerView(focusTask.owner_person_id) : firstView)
  const waiting = view === 'waiting'
  const selectedTask = readOnly ? undefined : todos?.find(task => task.id === action?.id)
  const open = todos?.filter(task => task.status === 'open') ?? []
  const shown = todos?.filter(task => ownerView(task.owner_person_id) === view)
  const overdue = open.filter(task => task.group === 'Overdue').length
  const soon = open.filter(task => task.group === 'Due soon').length

  const focusRow = useCallback((row: HTMLLIElement | null) => {
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: 'center' })
  }, [])

  return (
    <>
      <TabPage
        current="/todos"
        title="Tasks"
        subtitle={todos ? <>
          {overdue > 0 && <span className="font-bold text-rose-700">{overdue} overdue</span>}
          {overdue > 0 && soon > 0 && ' · '}
          {soon > 0 && <span className="font-bold text-amber-700">{soon} due soon</span>}
          {overdue + soon === 0 && 'Nothing due soon'}
        </> : undefined}
        readOnly={readOnly}
        due={overdue ? 'overdue' : soon ? 'soon' : undefined}
        dock={!selectedTask && (readOnly ? <WhatIsKai /> : <AddRecordings />)}
      >
        <Segmented label="Whose to-dos" value={view} onChange={setView} items={[
          { key: 'mine', label: 'Mine' }, { key: 'waiting', label: 'Waiting on' },
        ]} />
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="good">{message}</Notice>}
        {!todos && !error && <Notice>Loading to-dos…</Notice>}
        {shown && !shown.some(task => task.status === 'open') && (
          <Card className="p-5 text-base font-medium text-zinc-600">
            {waiting ? 'Nobody owes you anything right now.' : 'Nothing to do. KAI adds what you promise in a recording, once you accept it.'}
          </Card>
        )}
        {sections.map(section => {
          const done = section === 'Done'
          const items = shown?.filter(task => done ? task.status === 'done' : task.status === 'open' && task.group === section) ?? []
          if (!items.length) return null
          return (
            <section key={section} aria-label={section}>
              <SectionLabel tone={tone[section]} count={items.length}>{section}</SectionLabel>
              <Rows>
                {items.map(todo => {
                  const personId = waiting ? todo.owner_person_id : todo.person_id
                  const personName = waiting ? todo.owner_name : todo.person_name
                  const focused = todo.id === focusId
                  return (
                    <li key={todo.id} ref={focused ? focusRow : undefined} tabIndex={focused ? -1 : undefined}
                      className="flex gap-1 px-2 py-2 outline-violet-500 focus:outline-2 focus:-outline-offset-2">
                      {done
                        ? <span className="grid size-11 shrink-0 place-items-center text-zinc-500"><Icon name="check" /></span>
                        : <Tick label={`Mark ${todo.text} done`} busy={pending.includes(todo.id)} onTick={readOnly ? undefined : () => onTick(todo.id)} />}
                      <div className="min-w-0 flex-1 pt-2">
                        <p className={`wrap-anywhere text-lg/6 font-bold ${done ? 'text-zinc-600 line-through' : 'text-zinc-900'}`}>{todo.text}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {personId && personName && <TextLink href={'/people/' + encodeURIComponent(personId)}>{personName}</TextLink>}
                          {!done && <DueChip day={todo.due_on} today={today} />}
                        </div>
                      </div>
                      {!readOnly && (
                        <Dropdown>
                          <DropdownButton as="button" type="button" aria-label={`Options for ${todo.text}`} disabled={pending.includes(todo.id)} className={`${FOCUS} grid size-11 shrink-0 place-items-center self-start rounded-full text-zinc-600 hover:bg-zinc-100 disabled:opacity-50`}>
                            <Icon name="more" />
                          </DropdownButton>
                          <DropdownMenu anchor="bottom end" className="z-40">
                            <DropdownItem onClick={() => setAction({ kind: 'edit', id: todo.id })} className="min-h-11 !text-base data-focus:!bg-violet-50 data-focus:!text-violet-700">
                              <Icon name="pencil" /> Edit task
                            </DropdownItem>
                            <DropdownItem onClick={() => setAction({ kind: 'delete', id: todo.id })} className="min-h-11 !text-base !text-rose-700 data-focus:!bg-rose-50">
                              <Icon name="trash" /> Delete task
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      )}
                    </li>
                  )
                })}
              </Rows>
            </section>
          )
        })}
      </TabPage>
      {selectedTask && action?.kind === 'edit' && <TaskEditor key={selectedTask.id} task={selectedTask} loadPeople={loadPeople} initialError={initialActionError}
        onClose={() => setAction(undefined)} onSave={async edits => {
          await onSave(selectedTask.id, edits)
          setView(ownerView(edits.owner_person_id))
          setAction(undefined)
        }} />}
      {selectedTask && action?.kind === 'delete' && <DeleteTaskAlert key={selectedTask.id} text={selectedTask.text} initialError={initialActionError}
        onClose={() => setAction(undefined)} onConfirm={async () => {
          await onDelete(selectedTask.id)
          setView(view)
          setAction(undefined)
        }} />}
    </>
  )
}
