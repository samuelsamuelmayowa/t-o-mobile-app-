const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function loadGoogle(popup) {
  const auth = {};
  const resolver = {};
  let signedOut = false;
  const source = fs.readFileSync(path.join(__dirname, '../src/googleAuth.web.ts'), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const context = { exports: {}, Error, require: (name) => name === './firebase' ? { firebaseAuth: auth } : {
    browserPopupRedirectResolver: resolver,
    GoogleAuthProvider: class { setCustomParameters(value) { assert.equal(value.prompt, 'select_account'); } },
    signInWithPopup: async (actualAuth, provider, actualResolver) => {
      assert.equal(actualAuth, auth);
      assert.equal(actualResolver, resolver);
      return popup();
    },
    signOut: async () => { signedOut = true; },
  } };
  vm.runInNewContext(code, context);
  return { run: context.exports.getGoogleIdToken, signedOut: () => signedOut };
}

test('exchanges popup result for a Firebase token and clears temporary auth', async () => {
  const google = loadGoogle(async () => ({ user: { getIdToken: async () => 'firebase-id-token' } }));
  assert.equal(await google.run(), 'firebase-id-token');
  assert.equal(google.signedOut(), true);
});
test('popup cancellation produces no login token', async () => {
  const google = loadGoogle(async () => { throw { code: 'auth/popup-closed-by-user' }; });
  assert.equal(await google.run(), null);
  assert.equal(google.signedOut(), true);
});
test('blocked popups and unauthorized domains return actionable errors', async () => {
  for (const [code, expected] of [['auth/popup-blocked', /Allow popups/], ['auth/unauthorized-domain', /authorized domains/]]) {
    const google = loadGoogle(async () => { throw { code }; });
    await assert.rejects(google.run, expected);
    assert.equal(google.signedOut(), true);
  }
});
