// Week 9 · Asynchronous API request: the user's task list on the Creativo API.
// The slide's four steps:  1. fetch (async)  2. response.json()  3. setState  4. render (FlatList)
// Steps 1 and 2 happen here, inside apiOrThrow() (which also adds the Bearer token, Week 5);
// steps 3 and 4 are in controllers/useTodos.ts and app/todos.tsx.
// Every function THROWS an ApiRequestError when the request fails, so the controller handles errors
// with try / catch, the way the slide does.

import { TODO_LIMIT, type Todo } from '@/models/todo';
import { apiOrThrow } from '@/services/api';

/** GET /todos?_limit=50: the list when the screen opens, and on "muat ulang" */
export async function fetchTodos(signal?: AbortSignal): Promise<Todo[]> {
  const data = await apiOrThrow<{ todos: Todo[] }>(`/todos?_limit=${TODO_LIMIT}`, { signal });
  return data.todos;
}

/** POST /todos: a new task from the form */
export async function createTodo(title: string): Promise<Todo> {
  const data = await apiOrThrow<{ todo: Todo }>('/todos', { method: 'POST', body: { title: title.trim() } });
  return data.todo;
}

/** PATCH /todos/:id: done or not done (the checkbox) */
export async function setTodoCompleted(id: string, completed: boolean): Promise<Todo> {
  const data = await apiOrThrow<{ todo: Todo }>(`/todos/${encodeURIComponent(id)}`, { method: 'PATCH', body: { completed } });
  return data.todo;
}

/** DELETE /todos/:id */
export async function deleteTodo(id: string): Promise<void> {
  await apiOrThrow(`/todos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/**
 * "Tandai semua selesai": one PATCH per task, all sent at the same time (parallel), not one after
 * another. Promise.allSettled waits for every one of them and reports each result on its own, so one
 * failure doesn't undo the others (Promise.all would reject as soon as the first one failed).
 */
export async function completeAll(ids: string[]): Promise<{ saved: Todo[]; failed: number }> {
  const results = await Promise.allSettled(ids.map((id) => setTodoCompleted(id, true)));
  const saved = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  return { saved, failed: results.length - saved.length };
}
