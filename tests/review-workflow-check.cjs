const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const text=fs.readFileSync(require('node:path').join(__dirname,'../Code.gs'),'utf8');
const sections=text.slice(text.indexOf('// Review-only workflow.'));
const published=JSON.parse(text.match(/^const PUBLISHED_TIMETABLE = (.*);$/m)[1]);
const [names,subjects,timetable]=published;
assert.equal(names.length,30);
assert.equal(new Set(timetable.S1.filter(row=>row[0]>0&&row[2]===4&&row[3]===12).map(row=>row[1])).size,4);
let email='josh@bayanschool.edu.bh', writes={}, publishedReady=false, seq=0;
const key='REVIEW-workflow-config';
const teacher='staff:12', helper='staff:23';
writes[key]=JSON.stringify({staff:{[email]:teacher},admins:['hr@bayanschool.edu.bh']});
const store={getProperties:()=>({...writes}),getProperty:key=>writes[key],setProperty:(key,value)=>writes[key]=value,setProperties:values=>Object.assign(writes,values)};
const get=(a,b)=>text.slice(text.indexOf('function '+a+'('),text.indexOf('function '+b+'('));
const policyCode=text.slice(text.indexOf('const COVER_LEAVE_TYPES ='),text.indexOf('function loadPlannerCover('));
const policyStore={
  value:JSON.stringify({included:['annual','field-trip','competition','official','compensation']}),
  getProperty(){return this.value;},setProperty(key,value){this.value=value;}
};
const policySandbox=vm.createContext({PropertiesService:{getScriptProperties:()=>policyStore},coverAccess_:()=>{}});
vm.runInContext(policyCode,policySandbox);
const before=policySandbox.coverDeficitPolicy_();
assert.deepEqual(Array.from(before.included),['compensation','annual']);
assert.equal(before.types.find(([id])=>id==='field-trip')[1],'Field trip');
assert.equal(before.types.find(([id])=>id==='competition')[1],'School competition');
assert.deepEqual(Array.from(policySandbox.saveCoverDeficitLeaveTypes(['competition','sick','field-trip'],{}).included),['sick']);
const roster=[[teacher,names[12],'english','Regular'],[helper,names[23],'english','Regular']];
const fixture={teachers:roster.map(([id,name])=>({id,name})),semesters:{S1:[{breakDuty:true,groups:[{name:'Sunday · Break 1',assigned:[],locations:[{name:'Room',setting:'inside'},{name:'Pitch',setting:'outside'}]}]}]}};
const sandbox=vm.createContext({Session:{getActiveUser:()=>({getEmail:()=>email})},PropertiesService:{getScriptProperties:()=>store},
  COVER_LEAVE_TYPES:[['annual','Annual'],['compensation','Compensation']],Utilities:{getUuid:()=>String(++seq)},
  coverDate_:value=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('Date needed');return value;},
  withCoverLock_:fn=>fn(),openCoverWorkbook_:()=>{},proposalDigest_:value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex'),
  approvedCoverSchedules_:()=>publishedReady?[{semester:1,start:'2026-08-30',end:'2027-01-08'}]:[],
  coverSourceForDate_:()=>({approved:{roster}}),
  webCoverPlan_:input=>({proposals:input.absences.map(()=>({teacher:helper}))}),
  buildDutyRoster_:()=>({preview:[{term:'S1',slot:'Sunday · Break 1',location:'Room',teacher},
    {term:'S1',slot:'Sunday · Break 1',location:'Pitch',teacher:''}],warnings:[]}),
  coverKey_:(...parts)=>parts.join('|'),schoolYearState_:()=>fixture,allocationYear_:year=>assert.equal(year,2026),
  coverRows_:kind=>kind==='Teachers'?roster:[],
  dateWithOffset_:(date,i)=>{const d=new Date(date);d.setUTCDate(d.getUTCDate()+i);return d.toISOString().slice(0,10);}
});
vm.runInContext(sections+'\n'+get('dutyPlanningContext_','getDutyPlanningRules')+get('dutyExemptionError_','checkManualDutyExemption_')+get('optimizeCover_','openCoverWorkbook_').replace(/let coverStore_;\s*$/,''),sandbox);
const request=sandbox.submitReviewLeave({date:'2026-12-10',type:'annual',periods:[1,2]});
assert.equal(request.status,'Pending');
assert.throws(()=>sandbox.submitReviewLeave({date:'2026-12-10',type:'annual',periods:[2]}),/already/);
assert.throws(()=>sandbox.reviewLeaveDecision(request.id,1,'HR approve'),/permission/);
email='tim.maxwell@bayanschool.edu.bh';
const rejected=sandbox.reviewLeaveDecision(request.id,1,'Reject');
assert.equal(rejected.cover,undefined);
email='hr@bayanschool.edu.bh';
const missing=sandbox.reviewLeaveDecision(request.id,2,'HR approve');
assert.match(missing.cover.issue,/Publish/);
assert.throws(()=>sandbox.reviewLeaveDecision(request.id,2,'Retry draft'),/changed/);
publishedReady=true;
const approved=sandbox.reviewLeaveDecision(request.id,3,'Retry draft');
assert.equal(approved.cover.rows,2);
assert.equal(sandbox.getReviewLeaveCover(request.id).date,'2026-12-10');
writes['DUTY-rule|2026|'+teacher]=JSON.stringify({insideOnly:true,maxDuties:1});
const duty=sandbox.previewWeeklyDutyReview(2026,'S1','2026-12-13');
assert.equal(duty.open,1);
assert.throws(()=>sandbox.saveWeeklyDutyReview(2026,'S1',duty.week,duty.revision,1,teacher),/already has a location|Inside/);
let change=sandbox.saveWeeklyDutyReview(2026,'S1',duty.week,duty.revision,1,helper);
assert.equal(change.open,0);
assert.equal(sandbox.approveWeeklyDutyReview(2026,'S1',duty.week,change.revision).status,'Ready to post');
assert.equal(sandbox.getReviewWorkflow().duties.length,1);
assert.throws(()=>sandbox.saveWeeklyDutyReview(2026,'S1',duty.week,duty.revision,1,''),/changed/);
const balances=sandbox.calculateReviewDeficits_([{id:'A',date:'2026-12-10',sequence:1,staff:teacher,units:4},
{id:'B',date:'2026-12-10',sequence:2,staff:teacher,units:-1},{id:'B',date:'2026-12-10',sequence:2,staff:teacher,units:-1}]);
assert.equal(balances[0].periods,1.5);
const jobs=[1,2,3].map(period=>({date:'2026-12-10',period,department:'english'}));
const candidate=[{id:teacher,role:'Regular',department:'english',load:20,dailyRemaining:1,deficit:2},
{id:helper,role:'Regular',department:'english',load:15,dailyRemaining:1}];
const picks=sandbox.optimizeCover_(jobs,candidate,()=>true);
assert.equal(picks.filter(Boolean).length,2);
assert.equal(sandbox.optimizeCover_([jobs[0]],candidate,()=>true)[0].teacher.id,teacher);
console.log('Passed: 2026–27 fixture, duplicate request, role enforcement, rejection, HR override, missing timetable, draft retry, stale edit guard, weekly duty edits, deficit credits and cover priority/caps.');
