const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'Code.gs'), 'utf8');
vm.runInNewContext(source + `
  const setup = defaultScheduleSetup_();
  const base = {id:'maths', title:'Maths', type:'class', teachers:['First Teacher'],
    groups:['Grade 6 1'], length:1, preference:'any', day:0, start:'p1', roomId:'m1'};
  const other = {...base, id:'science', title:'Science', teachers:['Second Teacher'], groups:['Grade 6 2']};
  assert.equal(timetablePlacementIssues_({setup,entries:[base,other]}).size,1);
  assert.throws(()=>normalizeScheduleDraft_({setup,entries:[base,other]}),/Room clash/);
  assert.equal(timetablePlacementIssues_({setup,entries:[base,{...other,roomId:'m2'}]}).size,0);
  const pe = {...base,title:'PE',groups:['Grade 6 1A'],roomId:'gym-published'};
  const half = {...other,title:'PE',groups:['Grade 6 1B'],roomId:'gym-published'};
  assert.equal(timetablePlacementIssues_({setup,entries:[pe,half]}).size,0);
`, {assert});
console.log('Room clashes rejected and split PE shared space preserved.');
