const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const modules = [
  'allocation-state.gs',
  'staffing-and-students.gs',
  'rooms.gs',
  'allocation-edits.gs',
  'timetable-and-people.gs',
  'timetable-classes.gs',
  'timetable-hard-rules.gs',
  'vendor/timetable-minisat.gs',
  'timetable-block-repair.gs',
  'timetable-rotations.gs',
  'plan-transfer.gs',
  'cover.gs',
  'duties.gs',
  'review-workflow.gs',
  'portal-identity.gs'
];

function buildServer({write = false} = {}) {
  const bundle = path.join(__dirname, 'Code.gs');
  const source = modules.map(name => fs.readFileSync(path.join(__dirname, 'server', name), 'utf8')).join('');
  if (write) fs.writeFileSync(bundle, source);
  else assert.equal(fs.readFileSync(bundle, 'utf8'), source,
    'Code.gs is out of date. Edit server/ and run node allocation-planner/build-server.cjs --write.');
}

if (require.main === module) {
  buildServer({write:process.argv.includes('--write')});
  console.log('Apps Script server bundle matches its source modules.');
}

module.exports = {buildServer};
