const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.resolve(__dirname,'../frontend/timetable-audit.js'),'utf8');
const check = vm.runInNewContext(source+'\nstressAuditTimetable;');
const setup={blocks:[{id:'p1',type:'period',minutes:43},{id:'p2',type:'period',minutes:43}],days:[{weekday:0,mode:'regular'}],rules:[]};
const a={id:'one',title:'Science',type:'class',teachers:['Teacher One'],groups:['Grade 6 1'],roomId:'a',day:0,start:'p1',length:1};
const b={...a,id:'two',title:'English',teachers:['Teacher Two'],groups:['Grade 6 2'],roomId:'b'};
const plan={setup,entries:[a,b],targets:[{subject:'Science',grade:6,name:'1',periods:1},{subject:'English',grade:6,name:'2',periods:1}]};
const before=JSON.stringify(plan);
const clean=check([plan]);
assert.equal(clean.findings.length,0);
assert.equal(clean.probes.length,6);
assert.ok(clean.probes.every(probe=>probe.detected));
assert.equal(JSON.stringify(plan),before);
const both=check([{...plan,entries:[a,{...b,roomId:'a',teachers:a.teachers,groups:a.groups}]}]);
assert.ok(['room-clash','teacher-clash','class-clash','missing-demand'].every(code=>both.findings.some(issue=>issue.code===code)));
const locked={...plan,setup:{...setup,rules:[{kind:'avoid-slot',mode:'required',subject:'Science',slot:'p1'}]}};
assert.ok(check([locked]).findings.some(issue=>issue.code==='rule'));
const shared={...plan,entries:[
  {...a,title:'PE',groups:['Grade 6 1A'],roomId:'gym-published',linkId:'pe'},
  {...b,title:'PE',groups:['Grade 6 1B'],roomId:'gym-published',linkId:'pe'}
]};
assert.ok(!check([shared]).findings.some(issue=>issue.code.includes('clash')));
assert.ok(check([{...shared,entries:[shared.entries[0],{...shared.entries[1],start:'p2'}]}]).findings.some(issue=>issue.code==='link'));
assert.ok(check([{...plan,auditPeriod:'p1'}],{caps:{Science:0}}).findings.some(issue=>issue.code==='period-cap'));
console.log('Independent audit detected injected faults and did not modify the timetable.');
