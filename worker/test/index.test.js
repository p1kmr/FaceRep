import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import worker from '../src/index.js';
import { VERSION_HEADER } from '../src/lib/freeLimits.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Every counter reads 0 and accepts one more. */
const DB = {
  prepare: (sql) => ({ bind: () => ({ first: async () => (sql.startsWith('SELECT') ? null : { count: 1 }), run: async () => ({}) }) }),
  batch: async (statements) => statements.map(() => ({ results: [{ count: 1 }] })),
};
const env = {
  DB,
  IP_HASH_SECRET: 'test',
  REVENUECAT_SECRET_KEY: 'sk_test',
  AI_MODEL: '@cf/test/model',
  AI: { run: async () => ({ choices: [{ message: { content: 'Press your whole tongue to the palate.' } }] }) },
};
const ask = (version) =>
  worker.fetch(
    new Request('https://api.test/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4', ...(version ? { [VERSION_HEADER]: version } : {}) },
      body: JSON.stringify({
        appUserId: '0f8fad5b-d9cb-469f-a165-70867728950e',
        locale: 'en',
        question: 'How do I mew?',
        history: [],
        context: { goal: 'jawline', streak: 0, workoutsLast7Days: 0 },
      }),
    }),
    env,
  );

test('/chat without Premium: the app from 1.0.2 (it sends its version) gets 402, 1.0.1 still gets its free answers', async () => {
  globalThis.fetch = async (url) => {
    assert.match(String(url), /api\.revenuecat\.com/);
    return Response.json({ subscriber: { entitlements: {} } });
  };
  const current = await ask('1.0.2');
  assert.equal(current.status, 402);
  assert.deepEqual(await current.json(), { error: 'freeUsed' });
  assert.equal((await ask(null)).status, 200);
});

test('/chat with Premium answers the new app', async () => {
  globalThis.fetch = async () => Response.json({ subscriber: { entitlements: { premium: { expires_date: null } } } });
  assert.equal((await ask('1.0.2')).status, 200);
});
