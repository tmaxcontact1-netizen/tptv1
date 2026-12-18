const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const frontend = name => fs.readFileSync(path.join(__dirname, 'frontend', name), 'utf8');
const ledger = frontend('workload.js');
const numeric = frontend('numeric-display.js');
const context = vm.createContext({assert});

vm.runInContext(ledger + numeric + `
  const additionalResponsibilities = new Set(['Life Skills', 'Subject Leader']);
  const teacherKey = id => id === 'alias' ? 'teacher' : id;
  const overviewGroups = section => section.groups;
  const teachingGroupKey = (section, group) => group.name;
  const group = (periods, grade, name, assigned = ['teacher']) => ({periods, grade, name, assigned});
  const data = {semesters:{
    S1:[
      {id:'English', groups:[group(6,6,'06-01',['teacher','alias']),group(6,7,'07-01')]},
      {id:'Social Studies English', groups:[group(3,6,'06-01')]},
      {id:'Life Skills', groups:[group(1,6,'06-02')]},
      {id:'Break Monitor Duty', groups:[group(0.5,null,'break')]},
      {id:'End of Day Duty', groups:[group(0,null,'pickup')]},
      {id:'Subject Leader', groups:[group(4,null,'leadership')]}
    ],
    S2:[{id:'English', groups:[group(6,6,'06-03')]}]
  }};
  const first = workloadLedger('S1').get('teacher');
  const second = workloadLedger('S2').get('teacher');
  assert.equal(first.teaching,15);
  assert.equal(allocationContactPeriods(first),16);
  assert.equal(allocationContactPeriods(second),6);
  assert.equal(first.groups.size,2);
  assert.equal(first.grades.size,2);
  assert.equal(first.subjects.size,2);
  assert.equal(first.breaks,0.5);
  assert.equal(first.pickup,1);
  assert.equal(first.other,4);
  assert.equal(allocationScheduledPeriods(first),21);
  assert.equal(allocationScheduledPeriods(second),6);
  assert.equal(first.bySubject.get('English'),12);
  assert.equal(workloadWithDuty(allocationContactPeriods(first),first.breaks),'16 +0.5');
  const membership = subjects => ({subjects:new Set(subjects)});
  const index = createTeachingWorkloadIndex([
    new Map([
      ['alex',membership(['English','Drama'])],
      ['bea',membership(['Drama'])],
      ['chris',membership(['English','History'])],
      ['drew',membership(['History','Geography'])],
      ['erin',membership(['Geography'])]
    ]),
    new Map([['fran',membership(['English'])]])
  ]);
  assert.equal([...index.teachersBySubject.get('English')].sort().join(','), 'alex,chris,fran');
  assert.equal([...index.teachersBySubject.get('Drama')].sort().join(','), 'alex,bea');
  assert.equal([...index.subjectsByTeacher.get('alex')].join(','), 'English,Drama');
  assert.equal(index.teachersBySubject.has('Unassigned'), false);
  assert.equal(isWorkforceTeaching('End of Day Duty'),false);
  assert.equal(displayNumber('Grade 6 / P1 / 2B / 7:30 / 0.5'),'Grade 06 / P01 / 02B / 07:30 / 00.5');
  assert.equal(displayNumber('Grade 06 / 2027–28 / 24 / https://example.test/3'),'Grade 06 / 2027–28 / 24 / https://example.test/3');
`, context);

console.log('Shared workload accounting and numeric display checks passed.');
