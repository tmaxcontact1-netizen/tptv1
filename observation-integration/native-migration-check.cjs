const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const values={'COVER|existing':'untouched','OBSERVATION|TBO_OWNER':'tim@example.edu',
  'OBSERVATION|TBO_INDEX':'live-index','OBSERVATION|TBO_DOMAIN':'example.edu',
  'OBSERVATION|STUDIO_TEACHERS_FILE':'registry',
  'OBSERVATION|STUDIO_ACCESS':JSON.stringify({revision:2,users:[
    {email:'tim@example.edu',role:'administrator'},{email:'observer@example.edu',role:'observer',schoolDivision:'Middle'}]}),
  'OBSERVATION|STUDIO-PEOPLE-LINK|staff:1':'studio1'};
let user='observer@example.edu';
const store={getProperties:()=>({...values}),getProperty:key=>values[key]??null,
  setProperty:(key,value)=>{values[key]=value;},setProperties:items=>Object.assign(values,items),
  deleteProperty:key=>delete values[key]};
const env=vm.createContext({LockService:{getScriptLock:()=>({})},PropertiesService:{getScriptProperties:()=>store},
  Session:{getActiveUser:()=>({getEmail:()=>user})},
  DriveApp:{getFileById:id=>{
    assert.equal(id,'registry');
    return {getBlob:()=>({getDataAsString:()=>JSON.stringify({
      teachers:[{id:'studio1',schoolDivision:'Middle'}]
    })})};
  }},
  HtmlService:{createHtmlOutputFromFile:name=>({getContent:()=>name})}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../StudioNative.gs'),'utf8'),env);
assert.equal(env.portalStudioProperties_(store).getScriptProperties().getProperty('TBO_INDEX'),'live-index');
assert.equal(env.portalStudioProperties_(store).getScriptProperties().getProperty('COVER|existing'),null);
assert.equal(values['COVER|existing'],'untouched');
assert.equal(env.observationPersonLink('staff:1').teacherId,'studio1');
assert.equal(env.studioLinkedPerson('studio1'),'staff:1');
assert.throws(()=>vm.runInContext('PortalObservation.periodicTableStudioPermissions()',env),/administrator/);
assert.equal(vm.runInContext('PortalObservation.periodicTableStudio(null)',env),'StudioIndex');
user='outside@example.edu';
assert.throws(()=>env.observationPersonLink('staff:1'),/Only designated Studio/);
user='outside@another.edu';
assert.equal(env.rpc({path:'bootstrap'}).ok,false);
console.log('Native Studio source, scoped properties, preserved identities and permissions passed.');
