const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const s=fs.readFileSync(require('node:path').join(__dirname,'../Code.gs'),'utf8');
const take=(a,b)=>s.slice(s.indexOf('function '+a+'('),s.indexOf('function '+b+'('));
const p=['a','b','c'].map(id=>({id,name:id}));
const state={teachers:p,semesters:Object.fromEntries(['S1','S2'].map(term=>[term,[{id:'break',breakDuty:true,teachers:p.map(x=>x.id),
 groups:[1,2,3].map(row=>({row,name:'Break '+row,assigned:[],locations:[
 {id:'inside',name:'Room',setting:'inside'},{id:'outside',name:'Pitch',setting:'outside'}]}))}]]))};
const fixture={'DUTY-rule|2026|a':JSON.stringify({insideOnly:true,maxDuties:1,preferred:['Room']}),
'DUTY-rule|2026|b':JSON.stringify({maxDuties:0})};
const context=vm.createContext({schoolYearState_:()=>state,allocationYear_:()=>{},scheduleTeacherAliases_:name=>new Set([name]),
scheduleDraftKey_:()=>'',readScheduleDraft_:()=>({setup:{days:[]},entries:[],revision:'test'}),
Utilities:{DigestAlgorithm:{SHA_256:1},base64Encode:bytes=>bytes.toString('base64'),computeDigest:(_,value)=>crypto.createHash('sha256').update(value).digest()}});
vm.runInContext(take('dutyPlanningContext_','getDutyPlanningRules')+take('dutyExemptionError_','previewDutyRoster'),context);
const plan=context.buildDutyRoster_(2026,fixture);
for(const term of ['S1','S2']){
 const rows=plan.preview.filter(row=>row.term===term);
 assert.equal(rows.filter(row=>row.teacher==='a').length,1);
 assert.equal(rows.find(row=>row.teacher==='a').location,'Room');
 assert(!rows.some(row=>row.teacher==='b'));
 assert(rows.some(row=>!row.teacher));
}
console.log('Passed real duty generator with inside-only restriction, one-duty cap and complete exemption in both semesters.');
