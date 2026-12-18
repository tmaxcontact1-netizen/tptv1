const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../Code.gs'),'utf8');
const independent=fs.readFileSync(path.join(__dirname,'../frontend/timetable-rule-audit.js'),'utf8');
vm.runInNewContext(source+'\n'+independent+`
 const setup=defaultScheduleSetup_();
 const entry={id:'a',title:'English',type:'class',groups:['Grade 6 1'],teachers:['Teacher One'],roomId:'m1',day:0,start:'p1',length:1};
 const saved={setup:{...setup,rules:[]},entries:[entry]};
 const copy=JSON.parse(JSON.stringify(saved));
 const rule={kind:'avoid-slot',mode:'locked',subject:'English',slot:'p1',day:0,weight:5};
 const counts=(engine,draft)=>{const result=engine(draft);return [result.hard.filter(x=>x.status==='miss').length,result.preferences.filter(x=>x.status==='miss').length];};
 for(const engine of [auditDraftSetupRules,analyseDraftSetupRules_]){
   copy.setup.rules=[{...rule}];assert.equal(counts(engine,copy).join(), '1,0');
   copy.setup.rules[0].mode='preferred';assert.equal(counts(engine,copy).join(),'0,1');
   copy.setup.rules=[];assert.equal(counts(engine,copy).join(),'0,0');
 }
 assert.equal(saved.setup.rules.length,0);
`,{assert});
console.log('Both audits follow current locked, preferred and removed rules on a copy.');
