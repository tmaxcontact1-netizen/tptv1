const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
require('./build-server.cjs').buildServer();
require('./build-frontend.cjs').buildFrontend();

const sourceFiles = ['appsscript.json', 'Code.gs', 'Index.html', 'StudioNative.gs', 'StudioIndex.html', 'Uploads.gs'];
const root = path.resolve(__dirname, '..');
const release = Object.fromEntries(sourceFiles.map(name => {
  const source = fs.readFileSync(path.join(__dirname, name));
  return [name, { source, sha256: createHash('sha256').update(source).digest('hex') }];
}));
const manifest = JSON.parse(release['appsscript.json'].source.toString('utf8'));
assert.deepEqual(manifest.webapp, { executeAs: 'USER_DEPLOYING', access: 'DOMAIN' });
assert.equal(manifest.timeZone, 'Asia/Riyadh');
assert.equal(manifest.runtimeVersion, 'V8');
assert.ok(manifest.dependencies.enabledAdvancedServices.some(service =>
  service.userSymbol === 'Drive' && service.serviceId === 'drive' && service.version === 'v3'));
assert.ok(sourceFiles.every(name => release[name].source.length));

for (const name of sourceFiles.filter(name => name.endsWith('.gs'))) {
  new vm.Script(release[name].source.toString('utf8'), { filename: name });
}
for (const name of sourceFiles.filter(name => name.endsWith('.html'))) {
  const html = release[name].source.toString('utf8');
  assert.match(html.trimEnd(), /<\/html>$/i);
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length, name);
  scripts.forEach((match, index) => new vm.Script(match[1], { filename: name + '#' + (index + 1) }));
}

const integration = 'allocation-planner/observation-integration';
const integrations = fs.readdirSync(path.join(root, integration))
  .filter(name => name.endsWith('-check.cjs')).sort()
  .map(name => [integration + '/' + name]);
const checks = [
  ['allocation-planner/regression-checks.cjs'],
  ['allocation-planner/workload-check.cjs'],
  ['allocation-planner/tests/timetable-setup-check.cjs'],
  ['allocation-planner/tests/timetable-hard-rules-check.cjs'],
  ['allocation-planner/tests/timetable-handle-check.cjs'],
  ['allocation-planner/upload-recovery-check.cjs'],
  ['allocation-planner/build-staging.cjs','https://script.google.com/macros/s/LOCAL_VALIDATION_ONLY/exec','--check'],
  ...integrations,
  ['allocation-planner/tests/review-cover-2627-check.cjs', '1'],
  ['allocation-planner/tests/review-cover-2627-check.cjs', '2'],
  ['allocation-planner/tests/forms-balance-check.cjs'],
  ['allocation-planner/tests/review-duty-exemptions-check.cjs'],
  ['allocation-planner/tests/review-workflow-check.cjs']
];
for (const args of checks) {
  execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
}

// The hashes identify precisely the files tested here, independent of machine or path.
console.log(JSON.stringify(Object.fromEntries(sourceFiles.map(name => [name, release[name].sha256])), null, 2));
