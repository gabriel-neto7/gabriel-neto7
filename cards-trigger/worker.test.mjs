// Run with: node --test cards-trigger/worker.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from './worker.mjs';

const run = async (env, status = 204) => {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => { calls.push({ url, options }); return new Response(null, { status }); };
  try { await worker.scheduled({}, env); } finally { globalThis.fetch = original; }
  return calls;
};

test('starts the cards workflow once, on main, with the key', async () => {
  const calls = await run({ GITHUB_TOKEN: 'fake' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.github.com/repos/gabriel-neto7/gabriel-neto7/actions/workflows/cards.yml/dispatches');
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer fake');
  assert.deepEqual(JSON.parse(calls[0].options.body), { ref: 'main' });
});

test('fails out loud when the key is missing or GitHub refuses', async () => {
  await assert.rejects(run({}), /GITHUB_TOKEN is missing/);
  await assert.rejects(run({ GITHUB_TOKEN: 'fake' }, 401), /GitHub answered 401/);
});

test('the workflow accepts an outside trigger and no key is written in the code', () => {
  assert.match(readFileSync(new URL('../.github/workflows/cards.yml', import.meta.url), 'utf8'), /^  workflow_dispatch:/m);
  assert.doesNotMatch(readFileSync(new URL('./worker.mjs', import.meta.url), 'utf8'), /github_pat_|ghp_/);
});
