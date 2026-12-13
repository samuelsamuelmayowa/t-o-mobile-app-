const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function loadApi(fetch) {
  const source = fs.readFileSync(path.join(__dirname, '../src/api.ts'), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const context = { exports: {}, process: { env: { EXPO_PUBLIC_API_URL: 'https://example.test/api/' } }, fetch, AbortController, setTimeout, clearTimeout, Error, TypeError };
  vm.runInNewContext(code, context);
  return context.exports;
}
test('normalizes API base and sends bearer credentials and JSON', async () => {
  let actual;
  const api = loadApi(async (url, options) => { actual = { url, options }; return { ok: true, json: async () => ({ success: true }) }; });
  api.configureSession('test-token');
  await api.request('/login', { email: 'student@example.test' });
  assert.equal(actual.url, 'https://example.test/api/login');
  assert.equal(actual.options.headers.Authorization, 'Bearer test-token');
  assert.equal(actual.options.method, 'POST');
  assert.deepEqual(JSON.parse(actual.options.body), { email: 'student@example.test' });
});
test('unauthorized protected requests invalidate the current session', async () => {
  let expired = false;
  const api = loadApi(async () => ({ ok: false, status: 401, json: async () => ({ message: 'Expired' }) }));
  api.configureSession('old-token', () => { expired = true; });
  await assert.rejects(api.request('/files'), { message: 'Expired', status: 401 });
  assert.equal(expired, true);
});
test('a delayed unauthorized response cannot clear a newer login', async () => {
  let finish;
  let expired = false;
  const api = loadApi(() => new Promise(resolve => { finish = resolve; }));
  api.configureSession('old-token');
  const pending = api.request('/files');
  api.configureSession('new-token', () => { expired = true; });
  finish({ ok: false, status: 401, json: async () => ({ message: 'Expired' }) });
  await assert.rejects(pending);
  assert.equal(expired, false);
});
test('connection failures have a useful message and malformed JSON is rejected', async () => {
  const offline = loadApi(async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(offline.request('/messages'), /Check your internet connection/);
  const malformed = loadApi(async () => ({ ok: true, json: async () => { throw new Error('bad json'); } }));
  await assert.rejects(malformed.request('/messages'), /unexpected response/);
});
