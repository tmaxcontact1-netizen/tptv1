const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
let active='observer@bayanschool.edu.bh';
let admin=false, writes=0;
const env=vm.createContext({
  currentUser_:()=>{if(!active)throw Error('Denied');return active;},
  studioLinkedPerson:()=> 'staff:1',
  HtmlService:{createHtmlOutputFromFile:()=>({getContent:()=>'<html>Studio</html>'})},
  PropertiesService:{getScriptProperties:()=>({getProperties:()=>({'STUDIO-PEOPLE-LINK|staff:1':'studio1'}),getProperty:()=>''})},
  studioManage_:(route,change)=>{if(change){writes++;return {ok:true,data:{revision:3,users:[]}};}
    return {data:route==='administration'?{isAdmin:admin,revision:2,users:[{email:active,role:'administrator'}]}:
      {teachers:[{id:'studio1',email:active}]}};},
  rpc:request=>({ok:true,data:{path:request.path}})
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'StudioWorkspace.gs'),'utf8'),env);
assert.equal(env.periodicTableStudio(null),'<html>Studio</html>');
assert.equal(env.periodicTableStudio({method:'rpc',argument:{path:'studio'}}).data.path,'studio');
assert.throws(()=>env.periodicTableStudio({method:'rpc',argument:{path:'teacher-sign'}}),/private invitation/);
assert.throws(()=>env.periodicTableStudioPermissions(),/administrators/);
admin=true;
assert.equal(env.periodicTableStudioPermissions().users[0].personId,'staff:1');
assert.equal(writes,0);
env.periodicTableStudioPermissions({action:'save'});
assert.equal(writes,1);
active='';
assert.throws(()=>env.periodicTableStudio(null),/Denied/);
assert.throws(()=>env.periodicTableStudioPermissions(),/Denied/);
console.log('Studio workspace authentication, existing role checks and profile matching passed.');
