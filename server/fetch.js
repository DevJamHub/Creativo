'use strict';
// A fetch() that hands each request straight to api.handle() and wraps the answer like a Response,
// without a network or a port. Used by the Jest tests and by the app's offline-first mode, so the client
// code (src/services/api.ts, http.ts) works exactly the same with and without a real server.
// No Node.js module may be required here: Metro has to be able to bundle this file.

/** "https://host:4000/posts?limit=1" or "/posts?limit=1" → path and query */
function splitUrl(url) {
  const [path, query = ''] = String(url)
    .replace(/^[a-z][a-z\d+.-]*:\/\/[^/?#]*/i, '')
    .replace(/#.*$/, '')
    .split('?');
  return { path: path || '/', query: new URLSearchParams(query) };
}

/** `api`: what createApi() returns. `onRequest` sees every request before it is handled. */
function createFetch(api, { onRequest } = {}) {
  return async function fetch(url, init = {}) {
    const { path, query } = splitUrl(url);
    const method = init.method ?? 'GET';
    const headers = {};
    for (const [key, value] of Object.entries(init.headers ?? {})) headers[key.toLowerCase()] = value;
    onRequest?.({ method, path, authorization: headers.authorization ?? null });

    const answer = api.handle({ method, path, query, headers, body: init.body ? JSON.parse(init.body) : null });
    // An aborted request (timeout, or replaced by a newer one) rejects like a real fetch
    const aborted = new Promise((_resolve, reject) => {
      if (init.signal?.aborted) reject(new Error('Aborted'));
      init.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
    });
    aborted.catch(() => {}); // an abort after the answer arrived is not an error
    const result = await Promise.race([answer, aborted]);
    return {
      ok: result.status >= 200 && result.status < 300,
      status: result.status,
      // A plain-text answer can't be read as JSON, like response.json() on an HTML page.
      // The copy keeps the app from changing the API's own rows, as a real response would.
      json: async () => {
        if (typeof result.text === 'string') throw new SyntaxError(`Unexpected token '<', "${result.text.slice(0, 15)}"... is not valid JSON`);
        return JSON.parse(JSON.stringify(result.body ?? null));
      },
    };
  };
}

module.exports = { createFetch };
