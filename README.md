# solidjs-storion

A SolidJS TODO app that uses the [storion](https://github.com/your-org/storion) client-side database for CRUD operations. Data is stored in **localStorage**. Functionally equivalent to the Angular Storion demo.

## Features

- **Create** – Add new todos
- **Read** – List all todos (sorted by id)
- **Update** – Edit title, toggle completed
- **Delete** – Remove a todo

All data persists in the browser via storion’s localStorage backend.

## Prerequisites

- Node.js 18+
- The `storion` package (local: `../storion` or install from npm when published)

## Setup

```bash
# Install dependencies (storion is linked from ../storion)
npm install

# Dev server with HMR
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```

Output is in `dist/`.

## How it works

- **todoStore** (`src/todoStore.ts`) uses `createDatabase()` from storion to open (or create) a database named `solidjs-storion-todos` in localStorage. It ensures a `todos` table exists with columns `id`, `title`, and `completed`, and exposes:
  - `addTodo(title)`, `updateTodo(id, patch)`, `deleteTodo(id)`, `toggleCompleted(id)`
  - Reactive state via Solid signals and memos (`todos`, `isReady`, `completedCount`, `activeCount`).
- The **App** component provides the same UI as the Angular app: input + Add button, list with checkboxes (toggle), inline edit (Edit → change text → Save/Cancel), and Delete. Footer shows active/completed counts.

## Project structure

```
src/
  App.tsx       # Root component and TODO UI logic
  App.css
  todoStore.ts  # Storion DB init and CRUD (signals + memos)
  main.tsx
  index.css
index.html
```

## Tech stack

- [SolidJS](https://www.solidjs.com/) (latest) – reactive UI
- [Vite](https://vitejs.dev/) + [vite-plugin-solid](https://github.com/solidjs/vite-plugin-solid)
- [storion](../storion) – client-side DB (localStorage)

## License

MIT
