'use strict';
// Lets the Jest tests talk to the real mock API without a network or a port: a fetch() that hands each
// request straight to app.handle() and wraps the answer like a Response. It also records every request
// (method, path, Authorization header) so a test can check what the app actually sent.
// Push notifications (Week 11) never reach Expo from a test: they are collected in `pushes`, and every
// one is answered "ok" unless the test sets `pushAnswer` (e.g. DeviceNotRegistered, or a network error).

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createApp } = require('./app');
const { createFetch } = require('./fetch');

/** A fresh API on a throwaway copy of the seed (the 10 demo accounts), with a clock the test can move. */
function createTestServer({ tokenTtlSeconds = 3600 } = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'creativo-test-'));
  const clock = { now: Date.now() };
  // What the server would print in its terminal (e.g. the password reset code)
  const logs = [];
  /** Every message the API handed to the (fake) Expo Push Service */
  const pushes = [];
  /** @type {{ answer: (message: { to: string }) => { status: string, id?: string, message?: string, details?: { error: string } } }} */
  const push = {
    /** (message) => ticket. Throw to simulate Expo being unreachable. */
    answer: () => ({ status: 'ok', id: `ticket-${pushes.length}` }),
  };
  const sendPush = async (messages) => {
    pushes.push(...messages);
    return messages.map((m) => push.answer(m));
  };
  const app = createApp({ dataDir, now: () => clock.now, log: (line) => logs.push(line), tokenTtlSeconds, sendPush });
  const requests = [];

  const fetch = createFetch(app, { onRequest: (request) => requests.push(request) });

  return {
    app,
    fetch,
    requests,
    logs,
    pushes,
    push,
    clock,
    dataDir,
    /** users.json exactly as it is on disk */
    readUsersFile: () => fs.readFileSync(path.join(dataDir, 'users.json'), 'utf8'),
    cleanup: () => fs.rmSync(dataDir, { recursive: true, force: true }),
  };
}

module.exports = { createTestServer };
