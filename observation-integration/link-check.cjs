const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const store={};
let user='admin', released=0;
const context=vm.createContext({
  currentUser_:()=>{if(!user)throw new Error('Sign in');return user;},
  studioAccess_:()=>({users:[{email:'admin',role:'administrator'}]}),
  studioTeacher_:id=>{if(!['visit-owner-1','visit-owner-2'].includes(id))throw new Error('Invalid Studio record');return {id};},
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>store[key],getProperties:()=>({...store}),
    setProperty:(key,value)=>{store[key]=value;}})},
  LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>{released++;}})}
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'StudioPeopleLink.gs'),'utf8'),context);
const link=context.observationPersonLink;
assert.equal(link('staff:1').teacherId,'');
assert.equal(link('staff:1','visit-owner-1').teacherId,'visit-owner-1');
assert.equal(link('staff:1','visit-owner-1').teacherId,'visit-owner-1');
assert.throws(()=>link('staff:2','visit-owner-1'),/already linked/);
assert.throws(()=>link('staff:1','visit-owner-2'),/already linked/);
assert.throws(()=>link('staff:2','missing'),/Invalid Studio record/);
assert.equal(released,5);
user='observer';
assert.equal(link('staff:1').teacherId,'visit-owner-1');
assert.equal(link('staff:1').canLink,false);
assert.throws(()=>link('staff:2','visit-owner-2'),/administrators/);
user='';
assert.throws(()=>link('staff:1'),/Sign in/);
console.log('Stable ID linking, uniqueness, retry and access checks passed.');
