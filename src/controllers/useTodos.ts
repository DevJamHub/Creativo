// Week 9 · Todo List Async: the task list's state, written the way the slide shows it.
//
//   Tri-state     const [todos, setTodos] = useState([])        the data
//                 const [loading, setLoading] = useState(true)  the spinner
//                 const [error, setError] = useState(null)      the message when it failed
//   useEffect     an async function declared INSIDE the effect, [] so it runs once when the screen
//                 opens, and an AbortController whose abort() is the cleanup: leaving the screen
//                 before the data arrives cancels the request
//   try / catch   every request; a failure becomes a message on screen or an Alert
//
// While a request is waiting the JavaScript thread is free (await doesn't block it), so the screen
// can still scroll and the form can still be typed into: that is the point of asynchronous code.

import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { todoTitleError, withCompleted, withSaved, type Todo } from '@/models/todo';
import { ApiRequestError } from '@/services/api';
import { completeAll as completeAllTodos, createTodo, deleteTodo, fetchTodos, setTodoCompleted } from '@/services/todos.service';
import type { ApiErrorKind } from '@/services/http';

export interface TodosProblem {
  kind: ApiErrorKind | 'unknown';
  message: string;
}

/** Any thrown error, as something the screen can show */
export function toProblem(err: unknown): TodosProblem {
  if (err instanceof ApiRequestError) return { kind: err.kind, message: err.message };
  return { kind: 'unknown', message: 'Terjadi kesalahan. Silakan coba lagi.' };
}

/** The slide's "try/catch · Alert". React Native's Alert does nothing on web, so the browser's own is used there. */
function alertProblem(title: string, err: unknown) {
  const { message } = toProblem(err);
  if (Platform.OS === 'web') globalThis.alert?.(`${title}\n${message}`);
  else Alert.alert(title, message);
}

export function useTodos() {
  // Tri-state, as on the slide
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<TodosProblem | null>(null);
  // "Muat ulang" while data is already on screen, and the form's POST
  const [refreshing, setRefreshing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [completingAll, setCompletingAll] = useState(false);

  // Feature 01 · GET when the screen opens
  useEffect(() => {
    const controller = new AbortController();
    const loadTodos = async () => {
      try {
        const list = await fetchTodos(controller.signal);
        setTodos(list);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return; // the screen was closed: nothing to show
        setError(toProblem(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadTodos();
    return () => controller.abort(); // cleanup on unmount
  }, []);

  // Feature 06 · refresh: the newest list from the server
  const refresh = useCallback(async () => {
    const firstTry = todos.length === 0;
    if (firstTry) setLoading(true);
    else setRefreshing(true);
    try {
      setTodos(await fetchTodos());
      setError(null);
    } catch (err) {
      // With tasks on screen they stay, and an Alert says the update failed
      if (firstTry) setError(toProblem(err));
      else alertProblem('Gagal memperbarui daftar', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [todos.length]);

  /**
   * Feature 03 · POST a new task, then fetch the list again (the slide's `await loadTodos()`), so what
   * is shown is what the server has. Returns the validation message, or null when it was saved.
   */
  const add = useCallback(async (title: string): Promise<string | null> => {
    const problem = todoTitleError(title);
    if (problem) return problem;
    setAdding(true);
    try {
      const created = await createTodo(title);
      try {
        setTodos(await fetchTodos());
      } catch {
        setTodos((list) => [created, ...list]); // saved, but the refresh failed: show it anyway
      }
      setError(null);
      return null;
    } catch (err) {
      alertProblem('Gagal menambah tugas', err);
      return toProblem(err).message;
    } finally {
      setAdding(false);
    }
  }, []);

  /**
   * Feature 04 · PATCH done / not done. The checkbox flips at once and the request runs in the
   * background; if the server refuses, it flips back and an Alert explains why.
   */
  const toggle = useCallback(async (todo: Todo) => {
    const next = !todo.completed;
    setTodos((list) => withCompleted(list, todo.id, next));
    try {
      const saved = await setTodoCompleted(todo.id, next);
      setTodos((list) => withSaved(list, [saved]));
    } catch (err) {
      setTodos((list) => withCompleted(list, todo.id, todo.completed));
      alertProblem('Gagal mengubah status tugas', err);
    }
  }, []);

  /** DELETE, after the screen asked "Hapus tugas ini?" */
  const remove = useCallback(async (todo: Todo) => {
    try {
      await deleteTodo(todo.id);
      setTodos((list) => list.filter((t) => t.id !== todo.id));
    } catch (err) {
      alertProblem('Gagal menghapus tugas', err);
    }
  }, []);

  /** Every unfinished task at once: parallel PATCH requests, Promise.allSettled */
  const completeAll = useCallback(async () => {
    const ids = todos.filter((t) => !t.completed).map((t) => t.id);
    if (ids.length === 0) return;
    setCompletingAll(true);
    try {
      const { saved, failed } = await completeAllTodos(ids);
      setTodos((list) => withSaved(list, saved));
      if (failed > 0) {
        alertProblem(
          'Sebagian tugas gagal ditandai',
          new ApiRequestError({ kind: 'http', status: null, message: `${saved.length} berhasil, ${failed} gagal. Coba lagi.` }),
        );
      }
    } finally {
      setCompletingAll(false);
    }
  }, [todos]);

  return { todos, loading, error, refreshing, adding, completingAll, refresh, add, toggle, remove, completeAll };
}
