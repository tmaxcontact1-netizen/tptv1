const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const visit='1d4a77f0-80ec-4023-91dc-69c2db740301';
let authorized=true, deleted=false;
const requests=[];
const env=vm.createContext({
  currentUser_:()=>{if(!authorized)throw Error('Denied');return 'observer';},
  studioAccess_:()=>({users:[{email:'observer',role:'observer'}]}),
  studioManage_:()=>({data:{teachers:[{id:'studio-1'},{id:'studio-2'}],revision:1}}),
  observationPersonLink:id=>({teacherId:id==='staff:1'?'studio-1':'studio-2'}),
  indexSheet_:()=>({getRange:(row)=>row==='A2:A'?{createTextFinder:id=>({
    matchEntireCell:()=>({findNext:()=>id===visit?{getRow:()=>2}:null})
  })}:{getValue:()=>JSON.stringify({id:visit,meta:{teacherId:'studio-1'},deleted})}}),
  HtmlService:{createHtmlOutputFromFile:()=>({getContent:()=>'<html>existing form</html>'})},
  rpc:request=>{requests.push(request);return {ok:true,data:{}};}
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'StudioProfileEditor.gs'),'utf8'),env);
const editor=env.scopedProfileObservationEditor;
assert.equal(editor('staff:1',visit,null),'<html>existing form</html>');
assert.throws(()=>editor('staff:2',visit,null),/unavailable/);
const formOp={path:'visits/'+visit,body:{op:'probationSave'}};
assert.equal(editor('staff:1',visit,formOp).ok,true);
assert.equal(requests.at(-1).body.op,'probationSave');
assert.throws(()=>editor('staff:2',visit,formOp),/unavailable/);
assert.throws(()=>editor('staff:1',visit,{path:'visits/'+visit,body:{op:'teacherLink'}}),/Manage/);
assert.throws(()=>editor('staff:1',visit,{path:'visits/'+visit,body:{op:'visitPurge'}}),/Manage/);
assert.equal(editor('staff:1',visit,{path:'studio'}).data.records.length,0);
assert.equal(editor('staff:1',visit,{path:'teachers'}).data.teachers.length,1);
assert.throws(()=>editor('staff:1',visit,{path:'teachers',body:{action:'save'}}),/standalone/);
assert.throws(()=>editor('staff:1',visit,{path:'export-visit',body:{id:'unrelated'}}),/standalone/);
deleted=true;
assert.throws(()=>editor('staff:1',visit,formOp),/unavailable/);
authorized=false;
assert.throws(()=>editor('staff:1',visit,null),/Denied/);
console.log('Embedded form access, visit isolation and approved save routing passed.');
