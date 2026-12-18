const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
let allowed=true,created;
const record=(id,teacherId,deleted=false)=>({id,meta:{teacherId,date:'2026-11-26',subject:'English'},revision:1,deleted});
const summary=record('right','studio-1');
const rows=[[summary.id,'file',JSON.stringify(summary),JSON.stringify({...summary,protocol:'probation',notes:['private'],signature:'private'})],
  ['wrong','other-file',JSON.stringify(record('wrong','studio-2')),''],
  ['deleted','deleted-file',JSON.stringify(record('deleted','studio-1',true)),'']];
const env=vm.createContext({
  currentUser_:()=>{if(!allowed)throw Error('Denied');return 'observer';},
  observationPersonLink:id=>({teacherId:id==='staff:1'?'studio-1':'',canLink:false}),
  studioManage_:()=>({data:{teachers:[{id:'studio-1',name:'Test Teacher',subject:'English'}]}}),
  studioDateValid_:date=>date==='2026-12-10',
  studioTemplates_:()=>({probation:{revision:4,schema:{domains:[{id:'domain1'}],acknowledgements:[{}]}}}),
  indexSheet_:()=>({getLastRow:()=>4,getRange:()=>({getValues:()=>rows})}),
  Utilities:{formatDate:()=> '2026-12-10'},
  rpc:input=>{created=input;return {ok:true,data:{id:'new-1'}};}
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'StudioInlineObservations.gs'),'utf8'),env);
const history=env.profileObservations('staff:1');
assert.equal(history.records.length,1);
assert.equal(history.records[0].type,'Probation review');
assert.equal(history.records[0].id,'right');
assert.equal(history.records[0].notes,undefined);
assert.equal(history.records[0].signature,undefined);
assert.equal(env.profileObservations('staff:2').linked,false);
assert.equal(env.profileObservations('staff:1',{type:'probation',date:'2026-12-10',subject:'English',key:'request-key-00001'}).id,'new-1');
assert.equal(created.body.teacherId,'studio-1');
assert.equal(created.body.templateRevision,4);
assert.equal(created.body.probation.domains.domain1.rating,'');
assert.equal(env.profileObservations('staff:1',{type:'tbo',date:'2026-12-10',subject:'English',key:'request-key-00002'}).id,'new-1');
assert.equal(created.body.protocol,'tbo');
assert.equal(created.body.probation,undefined);
allowed=false;
assert.throws(()=>env.profileObservations('staff:1'),/Denied/);
assert.throws(()=>env.profileObservations('staff:1',{type:'tbo'}),/Denied/);
console.log('Observation history isolation, redaction, draft routing and access checks passed.');
