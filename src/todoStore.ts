import { createSignal, createMemo } from 'solid-js'
import { createDatabase, type Database, type StorionChangeEvent } from 'storion'

export interface Todo {
  id: number
  title: string
  completed: boolean
}

export interface LogEntry {
  message: string
  response: StorionChangeEvent
  time: string
}

const TABLE_NAME = 'todos'

const [todos, setTodos] = createSignal<Todo[]>([])
const [isReady, setIsReady] = createSignal(false)
const completedCount = createMemo(() => todos().filter((t) => t.completed).length)
const activeCount = createMemo(() => todos().filter((t) => !t.completed).length)
const [logEntries, setLogEntries] = createSignal<LogEntry[]>([])

let db: Database | null = null

export const todoStore = {
  get todos() {
    return todos
  },
  get isReady() {
    return isReady
  },
  get completedCount() {
    return completedCount
  },
  get activeCount() {
    return activeCount
  },
  get logEntries() {
    return logEntries
  },
}

async function init(): Promise<void> {
  try {
    const database = await createDatabase({
      name: 'solidjs-storion-todos',
      storage: 'localStorage',
    })
    db = database

    const tables = await database.listTables()
    if (!tables.includes(TABLE_NAME)) {
      await database.createTable(TABLE_NAME, [
        { name: 'id', type: 'int' },
        { name: 'title', type: 'string' },
        { name: 'completed', type: 'boolean' },
      ])
    }

    await refresh()

    // Subscribe so any Solid component using this store sees the same todos changes.
    database.subscribe(TABLE_NAME, async (event) => {
      setLogEntries((entries) => [
        ...entries,
        {
          message: `todos: ${event.type}${
            event.rowId != null ? ` (id=${event.rowId})` : ''
          }`,
          response: event,
          time: new Date().toLocaleTimeString(),
        },
      ])
      await refresh()
    })
  } catch (err) {
    console.error('Storion init failed', err)
  } finally {
    setIsReady(true)
  }
}

async function refresh(): Promise<void> {
  if (!db) return
  const { rows } = await db.query(TABLE_NAME, {
    orderBy: [{ field: 'id', direction: 'asc' }],
  })
  setTodos((rows as unknown as Todo[]).slice())
}

export async function addTodo(title: string): Promise<void> {
  if (!db || !title.trim()) return
  await db.insert(TABLE_NAME, {
    title: title.trim(),
    completed: false,
  })
}

export async function updateTodo(
  id: number,
  patch: Partial<Pick<Todo, 'title' | 'completed'>>
): Promise<void> {
  if (!db) return
  await db.update(TABLE_NAME, id, patch)
}

export async function deleteTodo(id: number): Promise<void> {
  if (!db) return
  await db.delete(TABLE_NAME, id)
}

export async function toggleCompleted(id: number): Promise<void> {
  const todo = todos().find((t) => t.id === id)
  if (todo) await updateTodo(id, { completed: !todo.completed })
}

export function initTodoStore(): void {
  init()
}
