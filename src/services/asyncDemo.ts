// Week 9 · "Menjalankan Beberapa Proses Asinkron", measured for real on Uji Kondisi API.
//
//   serial      const a = await A(); const b = await B();   B starts after A ends      ±600 ms
//   parallel    await Promise.all([A(), B()])               both start at once         ±300 ms
//   all         Promise.all, one of them fails              rejects at the first failure (all or nothing)
//   settled     Promise.allSettled, one of them fails       waits for both, reports each result
//
// A task is a function that starts one request. The runners take tasks rather than requests so the
// tests can hand them timers instead of a server.

export type Task<T = unknown> = () => Promise<T>;

/** One after another: each task starts only when the previous one has finished */
export async function runSerial<T>(tasks: Task<T>[]): Promise<T[]> {
  const results: T[] = [];
  for (const task of tasks) results.push(await task());
  return results;
}

/** All at once; rejects as soon as one fails */
export function runParallel<T>(tasks: Task<T>[]): Promise<T[]> {
  return Promise.all(tasks.map((task) => task()));
}

/** All at once; always resolves, with { status: 'fulfilled' | 'rejected' } for each task */
export function runSettled<T>(tasks: Task<T>[]): Promise<PromiseSettledResult<T>[]> {
  return Promise.allSettled(tasks.map((task) => task()));
}

export type ScenarioId = 'serial' | 'parallel' | 'all' | 'settled';
/** How each task stood at the moment the combined promise answered */
export type TaskOutcome = 'berhasil' | 'gagal' | 'belum selesai';

export interface ScenarioInfo {
  label: string;
  /** The line of code being demonstrated */
  code: string;
  /** Whether the second task fails on purpose */
  withFailure: boolean;
}

export const scenarios: Record<ScenarioId, ScenarioInfo> = {
  serial: { label: 'Berurutan', code: 'await A(); await B();', withFailure: false },
  parallel: { label: 'Paralel · Promise.all', code: 'await Promise.all([A(), B()])', withFailure: false },
  all: { label: 'Promise.all + 1 gagal', code: 'await Promise.all([A(), gagal()])', withFailure: true },
  settled: { label: 'allSettled + 1 gagal', code: 'await Promise.allSettled([A(), gagal()])', withFailure: true },
};

export interface ScenarioRun {
  id: ScenarioId;
  ms: number;
  /** Did the combined promise resolve or reject? */
  settled: 'fulfilled' | 'rejected';
  outcomes: TaskOutcome[];
}

/** Runs one scenario and measures it. `tasks` are [A, B], where B is the failing one when the scenario needs it. */
export async function runScenario(id: ScenarioId, tasks: [Task, Task], now: () => number = Date.now): Promise<ScenarioRun> {
  const outcomes: TaskOutcome[] = tasks.map(() => 'belum selesai');
  // Each task records how it ended, so a fail-fast Promise.all shows the task it left behind
  const tracked = tasks.map((task, i) => async () => {
    try {
      const value = await task();
      outcomes[i] = 'berhasil';
      return value;
    } catch (err) {
      outcomes[i] = 'gagal';
      throw err;
    }
  });

  const started = now();
  let settled: ScenarioRun['settled'] = 'fulfilled';
  try {
    if (id === 'serial') await runSerial(tracked);
    else if (id === 'settled') await runSettled(tracked);
    else await runParallel(tracked);
  } catch {
    settled = 'rejected';
  }
  return { id, ms: now() - started, settled, outcomes: [...outcomes] };
}

/**
 * Keeps the JavaScript thread busy for `ms` with a synchronous loop: nothing else can run on it
 * meanwhile (no timers, no state updates, no touches). Returns how many times the loop went round.
 */
export function blockJsThread(ms: number, now: () => number = Date.now): number {
  const end = now() + ms;
  let spins = 0;
  while (now() < end) spins += 1;
  return spins;
}

/** Waits `ms` without blocking: the JavaScript thread is free to do other work until the timer fires */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
