const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'StudioNative.gs'),'utf8').replace(
  'profileObservations,studioRebuildVisitIndex_,rpc,studioUpload',
  'profileObservations,studioRebuildVisitIndex_,studioVisitList_,studioFindVisit_,studioIndexCache_,rpc,studioUpload');
const visit='32cc4b86-d9d8-4c8b-a3f7-1f880895fe78';
const fixtureSignature='data:image/png;base64,'+'A'.repeat(56000);
const record={revision:3,state:{id:visit,meta:{teacherId:'studio-1',teacher:'Synthetic Teacher',date:'2026-12-11'},
  workflow:{stage:'Closed'},protocol:'probation',notes:[],
  probation:{status:'Complete',acknowledgements:[{signatureImage:fixtureSignature}]}},members:[]};
let account='observer@example.edu',driveReads=0,driveDeletes=0,indexReads=0;
const originalRecord=JSON.stringify(record);
let sheetRow=[visit,'recordfile',JSON.stringify({id:visit,revision:3,meta:record.state.meta}),
  JSON.stringify({...record.state,revision:3})];
const props={'OBSERVATION|TBO_INDEX':'index','OBSERVATION|TBO_DOMAIN':'example.edu',
  'OBSERVATION|STUDIO_TEACHERS_FILE':'registry',
  'OBSERVATION|STUDIO-PEOPLE-LINK|staff:1':'studio-1','OBSERVATION|STUDIO-PEOPLE-LINK|staff:2':'studio-2',
  'OBSERVATION|STUDIO_ACCESS':JSON.stringify({users:[{email:account,role:'observer',schoolDivision:'Middle'},{email:'elementary@example.edu',role:'observer',schoolDivision:'Elementary'},{email:'admin@example.edu',role:'administrator'}]})};
const lock={tryLock:()=>true,waitLock:()=>{},releaseLock:()=>{}};
const sheet={getLastRow:()=>2,getRange:(row,column,count,width)=>({
  getValues:()=>{indexReads++;return [row===2?sheetRow.slice(column-1,column-1+width):['','','']];},
  createTextFinder:key=>({matchEntireCell:()=>({findNext:()=>key===visit?{getRow:()=>2}:null})}),
  setValues:values=>{sheetRow.splice(column-1,width,...values[0]);}
}),deleteRow:()=>{throw new Error('Unexpected deletion');}};
const env=vm.createContext({PropertiesService:{getScriptProperties:()=>({getProperties:()=>props,getProperty:key=>props[key]})},
  LockService:{getScriptLock:()=>lock},Session:{getActiveUser:()=>({getEmail:()=>account})},
  DriveApp:{getFileById:id=>{if(id!=='registry')driveReads++;return {getBlob:()=>({getDataAsString:()=>JSON.stringify(
    id==='registry'?{teachers:[{id:'studio-1',name:'Synthetic Teacher',schoolDivision:'Middle'},{id:'studio-2',name:'Elementary Teacher',schoolDivision:'Elementary'}]}:record)}),getId:()=>id};}},
  Utilities:{formatDate:()=> '2026-12-11'},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet})},
  HtmlService:{createHtmlOutputFromFile:()=>({getContent:()=>'<html>Observation form</html>'})},
  UrlFetchApp:{fetch:()=>{driveDeletes++;throw new Error('Unexpected deletion');}}});
vm.runInContext(source,env);
const portal=vm.runInContext('PortalObservation',env);
const list=portal.rpc({path:'studio'}).data;
assert.equal(list.records[0].probation.status,'Complete');
assert.equal(list.records[0].probation.acknowledgements,undefined);
assert.equal(driveReads,0);
const analysis=portal.rpc({path:'studio-analysis'}).data;
assert.equal(analysis.records[0].probation.acknowledgements[0].signatureImage,undefined);
assert.equal(driveReads,1);
const single=portal.rpc({path:'visits/'+visit});
assert.equal(single.data.probation.acknowledgements[0].signatureImage,fixtureSignature);
const profile=portal.scopedProfileObservationEditor('staff:1',visit,{path:'profile-bootstrap'});
assert.equal(profile.visit.probation.acknowledgements[0].signatureImage,fixtureSignature);
assert.equal(profile.access.isAdmin,false);
assert.match(profile.html,/Observation form/);
const recordOnly=portal.scopedProfileObservationEditor('staff:1',visit,{path:'profile-bootstrap',recordOnly:true,indexRow:2});
assert.equal(recordOnly.html,undefined);
assert.equal(recordOnly.visit.probation.acknowledgements[0].signatureImage,fixtureSignature);
assert.equal(JSON.stringify(recordOnly.access),JSON.stringify(profile.access));
const readsBeforeHistory=indexReads;
const history=portal.profileObservations('staff:1',null);
assert.equal(history.records[0].id,visit);
assert.equal(history.prepared.visit.probation.acknowledgements[0].signatureImage,fixtureSignature);
assert.equal(indexReads,readsBeforeHistory+1);
const readsBeforeHint=indexReads;
assert.equal(portal.scopedProfileObservationEditor('staff:1',visit,{path:'profile-bootstrap',indexRow:2}).visit.id,visit);
assert.equal(indexReads,readsBeforeHint+1);
assert.equal(portal.scopedProfileObservationEditor('staff:1',visit,{path:'profile-bootstrap',indexRow:3}).visit.id,visit);
assert.throws(()=>portal.scopedProfileObservationEditor('staff:2',visit,{path:'profile-bootstrap',indexRow:2}),/outside your school section|unavailable/);
assert.throws(()=>portal.scopedProfileObservationEditor('staff:2',visit,{path:'profile-bootstrap'}),/outside your school section|unavailable/);
account='elementary@example.edu';
assert.equal(portal.rpc({path:'studio'}).data.records.length,0);
assert.equal(portal.rpc({path:'studio-analysis'}).data.records.length,0);
assert.equal(portal.rpc({path:'studio-workspace'}).data.teachers.teachers[0].id,'studio-2');
assert.match(portal.rpc({path:'visits/'+visit}).error,/outside your school section/);
assert.match(portal.rpc({path:'export-visit',body:{id:visit}}).error,/outside your school section/);
assert.match(portal.rpc({path:'visits',body:{teacherId:'studio-1'}}).error,/outside your school section/);
assert.equal(portal.profileObservations('staff:1',null).linked,false);
assert.throws(()=>portal.scopedProfileObservationEditor('staff:1',visit,{path:'profile-bootstrap'}),/outside your school section/);
account='outsider@example.edu';
assert.throws(()=>portal.scopedProfileObservationEditor('staff:1',visit,{path:'profile-bootstrap'}),/designated/);
account='observer@example.edu';
assert.equal(portal.rpc({path:'visits/'+visit,knownRevision:3}).data.unchanged,true);
assert.equal(portal.rpc({path:'visits/'+visit,body:{op:'visitPurge',confirmId:visit,baseRevision:3}}).ok,false);
assert.equal(driveDeletes,0);
account='admin@example.edu';
assert.match(portal.rpc({path:'visits/'+visit,body:{op:'visitPurge',confirmId:visit,baseRevision:3}}).error,/Deleted Observations/);
assert.equal(driveDeletes,0);
assert.equal(portal.studioRebuildVisitIndex_(),1);
assert(!sheetRow[2].includes(fixtureSignature)&&!sheetRow[3].includes(fixtureSignature));
assert.equal(JSON.stringify(record),originalRecord);
assert.equal(portal.rpc({path:'studio'}).data.records[0].revision,3);
const readsAfterRebuild=driveReads;
assert.equal(JSON.stringify(portal.rpc({path:'studio-analysis'}).data),JSON.stringify(analysis));
assert.equal(driveReads,readsAfterRebuild);
const indexed=JSON.parse(sheetRow[3]);
sheetRow[3]=JSON.stringify({...indexed,revision:2});
assert.equal(JSON.stringify(portal.rpc({path:'studio-analysis'}).data),JSON.stringify(analysis));
assert.equal(driveReads,readsAfterRebuild+1);
assert.equal(portal.studioFindVisit_(sheet,'missing'),null);
assert(indexReads>0);
record.members=['observer@example.edu','elementary@example.edu','admin@example.edu'];
for(const [teacherId, staffId, allowed, denied] of [
  ['studio-1','staff:1','observer@example.edu','elementary@example.edu'],
  ['studio-2','staff:2','elementary@example.edu','observer@example.edu']
]){
  record.state.meta.teacherId=teacherId;
  sheetRow[2]=JSON.stringify({id:visit,revision:3,indexVersion:2,protocol:'probation',
    meta:record.state.meta,probation:{status:'Complete'}});
  sheetRow[3]=JSON.stringify({...record.state,revision:3});
  for(const email of [allowed,denied,'admin@example.edu']){
    account=email;
    const canRead=email!==denied;
    const liveRoute=path=>portal.periodicTableStudio({method:'rpc',argument:{path}});
    for(const route of ['studio','studio-analysis','studio-analysis/'+teacherId])
      assert.equal(liveRoute(route).data.records.length,Number(canRead),route+' '+email);
    assert.equal(liveRoute('studio-workspace').data.index.records.length,Number(canRead));
    assert.equal(liveRoute('scheduler').data.entries.length,Number(canRead));
    assert.equal(liveRoute('visits/'+visit).ok,canRead);
    const join=portal.rpc({path:'join',body:{id:visit}});
    assert.equal(join.ok,canRead,'Direct link section rule');
    if(!canRead)assert.match(join.error,/outside your school section/);
    assert.equal(portal.rpc({path:'export-visit',body:{id:visit}}).ok,canRead);
    assert.equal(portal.profileObservations(staffId,null).linked,canRead);
    if(canRead)assert.equal(portal.scopedProfileObservationEditor(staffId,visit,{path:'profile-bootstrap'}).visit.id,visit);
    else assert.throws(()=>portal.scopedProfileObservationEditor(staffId,visit,{path:'profile-bootstrap'}),/outside your school section/);
    const preview=section=>portal.periodicTableStudio({method:'rpc',argument:{path:'preview-access',body:{section,visitId:visit}}});
    if(email!=='admin@example.edu'){
      assert.match(preview('Administrator').error,/Only Observation administrators/);
      assert.match(portal.rpc({path:'visits/'+visit,preview:{scope:null}}).error||'',canRead?/^$/:/outside your school section/);
    }else{
      const matchingSection=teacherId==='studio-1'?'Middle':'Elementary';
      assert.equal(preview(matchingSection).data.allowed,true);
      assert.equal(preview(matchingSection==='Middle'?'Elementary':'Middle').data.allowed,false);
      assert.equal(preview('Administrator').data.allowed,true);
      assert.equal(preview('Administrator').data.record.probation.acknowledgements,undefined);
      const visible=portal.rpc({path:'preview-access',body:{section:matchingSection}}).data;
      assert.equal(visible.teachers.length,1);
      assert.equal(visible.records[0].meta.teacherId,teacherId);
      assert.equal(portal.rpc({path:'preview-access',body:{section:'Other'}}).ok,false);
    }
  }
}
console.log('View As is admin-only, checks direct record access in both sections, and returns a redacted read-only result.');
console.log('Middle and Elementary access verified in both directions across lists, reports, schedules, direct links and People profiles.');
console.log('Production observation routes preserve signed forms, redact lists and reports, rebuild index only, and protect permanent deletion.');
const html=fs.readFileSync(path.join(root,'StudioIndex.html'),'utf8');
const loadStart=html.indexOf('const studioReadCache=new Map()');
const loadEnd=html.indexOf('async function studioNavigate',loadStart);
const cacheEnv=vm.createContext({
  assert, calls:[], studioScreen:'home',
  api:async function(route){
    cacheEnv.calls.push(route);
    return route==='studio-workspace'?{index:{records:[],warnings:[]},access:{},teachers:{}}:
      route==='studio-analysis'?{records:[],warnings:[]}:{sessions:[]};
  }
});
vm.runInContext(html.slice(loadStart,loadEnd)+`
  (async()=>{
    await Promise.all([studioLoad(),studioLoad()]);
    await studioLoad();
    assert.equal(calls.join(','),'studio-workspace');
    await studioLoad({analysis:true,development:true});
    assert.equal(calls.join(','),'studio-workspace,studio-analysis,professional-development');
    invalidateStudioReads('visits/visit',{op:'probationSave'});
    await studioLoad();
    assert.equal(calls.at(-1),'studio-workspace');
  })()
`,cacheEnv).then(()=>console.log('Workspace reads coalesce, reporting is on demand, saves refresh the relevant cache.'))
  .catch(error=>{console.error(error);process.exitCode=1;});
