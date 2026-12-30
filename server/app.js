'use strict';
// The Creativo API on a computer (Node.js): the endpoints from core.js on top of JSON files, node:crypto
// and the Expo Push Service. Used by `npm run server` (index.js) and by the Jest tests (testing.js).
// The app has its own version of this file, src/services/localApi.ts, which keeps the data on the device.

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { createApi, passwordProblem, MIN_PASSWORD_LENGTH } = require('./core');
const { signJwt, verifyJwt } = require('./lib/jwt');
const { fingerprint, hashPassword, randomToken, verifyPassword } = require('./lib/password');
const { createExpoPushSender } = require('./lib/push');
const { createStore } = require('./lib/store');

// Only for local development. A real server reads its secret from the environment.
const DEV_SECRET = 'creativo-dev-secret-ganti-sebelum-produksi';

const CONTENT_TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic' };

/** Uploaded photos as files in one folder. The names are checked by core.js before they get here. */
function createFiles(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const at = (name) => path.join(dir, path.basename(name));
  return {
    exists: (name) => fs.existsSync(at(name)),
    save: (name, base64) => fs.writeFileSync(at(name), Buffer.from(base64, 'base64')),
    remove: (name) => fs.rm(at(name), { force: true }, () => {}),
    open: (name) => ({ status: 200, file: at(name), contentType: CONTENT_TYPES[path.extname(name).slice(1)] ?? 'application/octet-stream' }),
  };
}

function createApp({
  dataDir,
  seedDir = path.join(__dirname, 'seed'),
  uploadsDir = path.join(dataDir, 'uploads'),
  secret = process.env.JWT_SECRET || DEV_SECRET,
  tokenTtlSeconds,
  now,
  log = console.log,
  reset = false,
  /** Week 11: delivers push messages (Expo Push Service); the tests pass a fake */
  sendPush = createExpoPushSender(),
}) {
  const store = createStore({ dataDir, seedDir, reset });
  return createApi({
    store: Object.assign(store, { usersLocation: path.relative(process.cwd(), store.files.users) }),
    security: {
      uuid: () => crypto.randomUUID(),
      resetCode: () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0'),
      randomToken,
      fingerprint,
      hashPassword,
      verifyPassword,
      signToken: (claims) => signJwt(claims, secret),
      verifyToken: (token, nowSeconds) => verifyJwt(token, secret, nowSeconds),
    },
    files: createFiles(uploadsDir),
    sendPush,
    tokenTtlSeconds,
    now,
    log,
  });
}

module.exports = { createApp, passwordProblem, MIN_PASSWORD_LENGTH };
