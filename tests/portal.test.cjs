const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function load(name, imports = {}) {
  const code = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src', name), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const context = { exports: {}, URL, require: id => imports[id] };
  vm.runInNewContext(code, context);
  return context.exports;
}
const policy = load('portalPolicy.ts', { './api': { WEBSITE_URL: 'https://www.to-analytics.com' } });
test('only the exact first-party entry page can request the session', () => {
  assert.equal(policy.isEntryPage('https://www.to-analytics.com/mobile-entry'), true);
  for (const url of ['http://www.to-analytics.com/mobile-entry', 'https://www.to-analytics.com.evil.test/mobile-entry', 'https://evil.test/mobile-entry', 'https://www.to-analytics.com/dashboard', 'invalid']) {
    assert.equal(policy.isEntryPage(url), false);
  }
});
test('portal paths cannot leave the website origin', () => {
  assert.equal(policy.portalUrl('/dashboard/materials'), 'https://www.to-analytics.com/dashboard/materials');
  for (const url of ['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)']) assert.throws(() => policy.portalUrl(url));
});
test('bootstrap safely serializes credentials and checks location again before delivery', () => {
  const token = 'token"; throw new Error("injection"); //';
  const script = policy.bootstrapScript(token, 'student@example.test', '/dashboard/materials');
  let delivered;
  const window = { location: { origin: 'https://www.to-analytics.com', pathname: '/mobile-entry' }, receiveMobileSession: data => { delivered = data; } };
  vm.runInNewContext(script, { window });
  assert.equal(delivered.token, token);
  assert.equal(delivered.path, '/dashboard/materials');
  delivered = null;
  window.location.origin = 'https://evil.test';
  vm.runInNewContext(script, { window });
  assert.equal(delivered, null);
  assert.equal(policy.ENTRY_URL.includes(token), false);
});
test('only this account’s lesson progress can enter device storage', () => {
  const progress = load('portalProgress.ts');
  assert.equal(progress.validProgress('Student@example.test', 'cp_progress_student@example.test', '{"lesson":{"note":"Hello"}}'), true);
  assert.equal(progress.validProgress('student@example.test', 'stock_options_progress_student@example.test', null), true);
  for (const [key, value] of [['ACCESS_TOKEN', 'secret'], ['cp_progress_other@example.test', '{}'], ['cp_progress_student@example.test', 'bad json'], ['cp_progress_student@example.test', '[]']]) {
    assert.equal(progress.validProgress('student@example.test', key, value), false);
  }
});
test('active web course catalog and all subcourses match the mobile snapshot', () => {
  const source = fs.readFileSync(path.join(__dirname, '../../t-o-analytics/src/coursesAPI/api.jsx'), 'utf8')
    .replace(/import\s+(\w+)\s+from\s+["']([^"']+)["'];?/g, (_, name, file) => `const ${name} = ${JSON.stringify(path.basename(file))};`)
    .replace('export default', 'module.exports =');
  const context = { module: { exports: [] } };
  vm.runInNewContext(source, context, { timeout: 1000 });
  const catalog = require('../src/courseCatalog.json');
  assert.deepEqual(catalog, JSON.parse(JSON.stringify(context.module.exports)));
  const ids = catalog.flatMap(course => [course.id, ...(course.otherSubCourses || []).map(sub => sub.id)]);
  assert.equal(new Set(ids).size, ids.length);
});
test('student tool destinations exist in the website router', () => {
  const groups = load('studentTools.ts').studentToolGroups;
  const router = fs.readFileSync(path.join(__dirname, '../../t-o-analytics/src/App.jsx'), 'utf8');
  for (const item of groups.flatMap(group => group.items)) {
    const route = item.path.startsWith('/dashboard/') ? item.path.slice('/dashboard/'.length) : item.path;
    assert.ok(router.includes(`"${route}"`) || router.includes(`'${route}'`), `Missing route: ${item.path}`);
  }
});
