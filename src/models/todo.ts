// Week 9 · Todo List Async: one task on the user's own list, as the Creativo API sends it
// (GET / POST / PATCH /todos). The same fields as JSONPlaceholder's todos, plus timestamps.
// The helpers are pure, so the list logic is tested without a screen (src/__tests__/async.test.ts).

export interface Todo {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

/** Same limit as the server */
export const TODO_TITLE_MAX = 120;

/**
 * How many tasks one GET asks for. The slide asks JSONPlaceholder for ?_limit=10 out of its 200;
 * here the list is your own, so the limit is higher and in practice shows everything.
 */
export const TODO_LIMIT = 50;

/** Checked in the app before the POST is sent; the server checks again */
export function todoTitleError(title: string): string | null {
  const text = title.trim();
  if (!text) return 'Tulis tugasnya dulu.';
  if (text.length > TODO_TITLE_MAX) return `Maksimal ${TODO_TITLE_MAX} karakter.`;
  return null;
}

/** "2 dari 5 selesai" */
export function todoProgress(todos: Todo[]) {
  const done = todos.filter((t) => t.completed).length;
  return { done, total: todos.length, percent: todos.length ? Math.round((done / todos.length) * 100) : 0 };
}

/** The list with one task's done state changed (the checkbox flips before the server answers) */
export function withCompleted(todos: Todo[], id: string, completed: boolean): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, completed } : t));
}

/** The list with tasks replaced by the server's version of them */
export function withSaved(todos: Todo[], saved: Todo[]): Todo[] {
  const byId = new Map(saved.map((t) => [t.id, t]));
  return todos.map((t) => byId.get(t.id) ?? t);
}
