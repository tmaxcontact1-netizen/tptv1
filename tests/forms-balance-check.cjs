const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require('node:path').join(__dirname,'../Code.gs'),'utf8');
const forms=s.slice(s.indexOf('function createLeaveIntakeForm('));
const initial={'REVIEW-leave-form':'form','REVIEW-workflow-config':JSON.stringify({staff:{'test@bayanschool.edu.bh':'some-id'}})};
const store={getProperties:()=>({...initial}),getProperty:key=>initial[key],setProperty:(key,value)=>initial[key]=value};
const ctx=vm.createContext({
 REVIEW_WORKFLOW_CONFIG:'REVIEW-workflow-config',PropertiesService:{getScriptProperties:()=>store},
 COVER_LEAVE_TYPES:[['annual','Annual leave']],coverDate_:value=>value,withCoverLock_:fn=>fn(),
 reviewWorkflowRecords_:(store,prefix)=>Object.entries(store.getProperties()).filter(([key])=>key.startsWith(prefix)).map(([,value])=>JSON.parse(value)),
 reviewWorkflowAccess_:()=>({store,admin:true}),openCoverWorkbook_:()=>{},coverRows_:()=>[['some-id','Test teacher']]
});
vm.runInContext(forms,ctx);
const event=(email='test@bayanschool.edu.bh',id='1',periods=['P1','P2'])=>({source:{getId:()=> 'form'},response:{
 getId:()=>id,getRespondentEmail:()=>email,getItemResponses:()=>Object.entries({'Leave date':'2026-12-10','Leave type':'Annual leave',
 'Time away':'Selected periods','Periods missed':periods}).map(([name,value])=>({getItem:()=>({getTitle:()=>name}),getResponse:()=>value}))
}});
ctx.receiveLeaveFormResponse_(event('outside@example.org'));
ctx.receiveLeaveFormResponse_(event('other@bayanschool.edu.bh'));
ctx.receiveLeaveFormResponse_(event('test@bayanschool.edu.bh','invalid',['P7']));
assert.equal(Object.keys(initial).filter(key=>key.startsWith('REVIEW-leave|')).length,0);
ctx.receiveLeaveFormResponse_(event());
ctx.receiveLeaveFormResponse_(event());
ctx.receiveLeaveFormResponse_(event('test@bayanschool.edu.bh','duplicate'));
assert.equal(Object.keys(initial).filter(key=>key.startsWith('REVIEW-leave|')).length,1);
assert.deepEqual(JSON.parse(initial['REVIEW-leave|form:1']).periods,[1,2]);
initial['REVIEW-credit|leave']=JSON.stringify({id:'leave',staff:'some-id',units:2});
initial['REVIEW-credit|cover']=JSON.stringify({id:'cover',staff:'some-id',units:-4});
initial['REVIEW-credit|duty']=JSON.stringify({id:'duty',staff:'some-id',units:-1,kind:'duty'});
const [row]=ctx.getCoverBalanceAnalytics();
assert.equal(row.surplus,1.5);assert.equal(row.deficit,0);
console.log('Passed: Forms intake, school profile validation, Thursday bounds, retry deduplication, surplus calculation.');
