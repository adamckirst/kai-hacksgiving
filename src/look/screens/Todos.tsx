import { useCallback, useState } from 'react'
import { Dropdown, DropdownButton, DropdownItem, DropdownMenu } from '../../catalyst/dropdown'
import { todoGroups, type TaskEdits, type Todo } from '../../todos'
import { Icon } from '../icons'
import { AddRecordings, Card, DueChip, FOCUS, Notice, Rows, SectionLabel, Segmented, TabPage, TextLink, Tick, WhatIsKai } from '../ui'
import { TaskEditor, type TaskOwner } from './TaskEditor'

type View = 'mine' | 'waiting'
const sections = [...todoGroups, 'Done'] as const
const ownerView = (owner: string | null): View => owner ? 'waiting' : 'mine'
const tone = { 'Overdue': 'overdue', 'Due soon': 'soon', 'Later': 'plain', 'No date': 'plain', 'Done': 'plain' } as const

export function Todos({
  todos, readOnly, today, view: firstView = 'mine', focusId, error, message, pending = [],
  initialEditId, initialEditError, loadPeople, onSave, onTick,
}: {
  todos: Todo[] | null
  readOnly: boolean
  today: string
  view?: View
  focusId?: string
  error?: string
  message?: string
  pending?: string[]
  initialEditId?: string
  initialEditError?: string
  loadPeople: () => Promise<TaskOwner[]>
  onSave: (id: string, edits: TaskEdits) => Promise<void>
  onTick: (id: string) => void
}) {
  const [chosenView, setView] = useState<View>()
  const [editing, setEditing] = useState(initialEditId)
  const focusTask = todos?.find(task => task.id === focusId)
  const view = chosenView ?? (focusTask ? ownerView(focusTask.owner_person_id) : firstView)
  const waiting = view === 'waiting'
  const taskToEdit = readOnly ? undefined : todos?.find(task => task.id === editing)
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
        dock={!taskToEdit && (readOnly ? <WhatIsKai /> : <AddRecordings />)}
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
                            <DropdownItem onClick={() => setEditing(todo.id)} className="min-h-11 !text-base data-focus:!bg-violet-50 data-focus:!text-violet-700">
                              <Icon name="pencil" /> Edit task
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
      {taskToEdit && <TaskEditor key={taskToEdit.id} task={taskToEdit} loadPeople={loadPeople} initialError={initialEditError}
        onClose={() => setEditing(undefined)} onSave={async edits => {
          await onSave(taskToEdit.id, edits)
          setView(ownerView(edits.owner_person_id))
          setEditing(undefined)
        }} />}
    </>
  )
}
