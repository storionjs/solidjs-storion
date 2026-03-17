import { createSignal, onMount, For, Show } from 'solid-js'
import {
  todoStore,
  addTodo,
  updateTodo,
  deleteTodo,
  toggleCompleted,
  initTodoStore,
  type Todo,
} from './todoStore'
import './App.css'

export default function App() {
  const [newTitle, setNewTitle] = createSignal('')
  const [editingId, setEditingId] = createSignal<number | null>(null)
  const [editTitle, setEditTitle] = createSignal('')

  onMount(() => {
    initTodoStore()
  })

  const handleAddTodo = async () => {
    const title = newTitle().trim()
    if (!title) return
    await addTodo(title)
    setNewTitle('')
  }

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id)
    setEditTitle(todo.title)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
  }

  const saveEdit = async () => {
    const id = editingId()
    if (id == null) return
    const title = editTitle().trim()
    if (title) await updateTodo(id, { title })
    cancelEdit()
  }

  const isEditing = (id: number) => editingId() === id

  return (
    <div class="app">
      <header>
        <h1>TODO</h1>
        <p class="subtitle">SolidJS + Storion (localStorage)</p>
      </header>

      <Show when={todoStore.isReady()} fallback={<p class="loading">Loading...</p>}>
        <div class="side-by-side">
          <section class="todo-view">
            <div class="component-box">
              <section class="add-todo">
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={newTitle()}
                  onInput={(e) => setNewTitle(e.currentTarget.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
                  class="todo-input"
                />
                <button type="button" onClick={handleAddTodo} class="btn btn-primary">
                  Add
                </button>
              </section>

              <ul class="todo-list">
                <For
                  each={todoStore.todos()}
                  fallback={<li class="empty">No todos yet. Add one above.</li>}
                >
                  {(todo) => (
                    <li class="todo-item" classList={{ completed: todo.completed }}>
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleCompleted(todo.id)}
                        class="todo-checkbox"
                      />
                      {isEditing(todo.id) ? (
                        <>
                          <input
                            type="text"
                            value={editTitle()}
                            onInput={(e) => setEditTitle(e.currentTarget.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEdit()
                              if (e.key === 'Escape') cancelEdit()
                            }}
                            class="todo-edit-input"
                          />
                          <button type="button" onClick={saveEdit} class="btn btn-sm">
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            class="btn btn-sm btn-ghost"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <span class="todo-title">{todo.title}</span>
                          <button
                            type="button"
                            onClick={() => startEdit(todo)}
                            class="btn btn-sm btn-ghost"
                            title="Edit"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTodo(todo.id)}
                            class="btn btn-sm btn-danger"
                            title="Delete"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </li>
                  )}
                </For>
              </ul>

              <Show when={todoStore.todos().length > 0}>
                <footer class="footer">
                  <span>{todoStore.activeCount()} active</span>
                  <span>{todoStore.completedCount()} completed</span>
                </footer>
              </Show>

              <div class="component-label">Component 1</div>
            </div>
          </section>

          <aside class="log-view">
            <div class="component-box">
              <h2 class="log-title">Todos table changes</h2>
              <p class="log-hint">
                Events from <code>db.subscribe(&apos;todos&apos;, …)</code> — each change is
                logged below.
              </p>
              <ul class="log-list">
                <For
                  each={todoStore.logEntries()}
                  fallback={
                    <li class="log-empty">
                      No events yet. Add, edit, or delete a todo to see events here.
                    </li>
                  }
                >
                  {(entry) => (
                    <li class="log-item">
                      <span class="log-time">{entry.time}</span>
                      <span class="log-message">{entry.message}</span>
                      <pre class="log-response">
                        {JSON.stringify(entry.response, null, 2)}
                      </pre>
                    </li>
                  )}
                </For>
              </ul>

              <div class="component-label">Component 2</div>
            </div>
          </aside>
        </div>
      </Show>
    </div>
  )
}
