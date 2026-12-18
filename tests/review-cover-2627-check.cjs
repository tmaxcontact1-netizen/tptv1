const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require('node:path').join(__dirname,'../Code.gs'),'utf8');
const [names,subjects,terms]=JSON.parse(s.match(/^const PUBLISHED_TIMETABLE = (.*);$/m)[1]);
const slots=JSON.parse(s.match(/^const PUBLISHED_GROUP_SLOTS\s*=\s*(\{.*\});$/m)[1]);
const days=['Sun','Mon','Tue','Wed','Thu'];
const date='2026-12-10',year=2026,semester=Number(process.argv[2]||1);
const records=new Map();
for(const [grade,group,subject,teacher] of terms['S'+semester]){
 if(!grade)continue;
 for(const slot of slots['S'+semester+'|'+subjects[subject]+'|'+grade+'|'+group]||[]){
  const day=days[Math.floor(slot/8)],period=slot%8+1;
  if(day==='Thu'&&period>6)continue;
  records.set([teacher,day,period].join('|'),[String(teacher),semester,day,period,'Class',subjects[subject]+' '+grade,group,'']);
 }
}
const lessons=[...records.values()];
const roster=names.map((name,index)=>[String(index),name,'general','Regular', lessons.filter(l=>l[0]===String(index)).length,0]);
const vmx=vm.createContext({COVER_DAYS:days,Session:{getActiveUser:()=>({getEmail:()=>''})},
coverRows_:name=>name==='Cover setup'?[[null,'2026-12-06'],[null,1]]:[],
});
vm.runInContext(s.slice(s.indexOf('function coverDate_('),s.indexOf('let coverStore_;')),vmx);
const expected=lessons.filter(l=>l[0]==='12'&&l[2]==='Thu');
const draft=vmx.readCoverPlan_({week:'2026-12-06',semester,date,roster,timetable:lessons,Absences:[[date,'12','']]});
assert(expected.length>0);
assert.equal(draft.proposals.length,expected.length);
for(const row of draft.proposals.filter(p=>p.teacher)){
 assert(!lessons.some(l=>l[0]===row.teacher.id && l[2]==='Thu' && l[3]===row.job.period));
}
console.log({year,semester,timetableRows:lessons.length,leaveDay:date,lessons:draft.proposals.length,proposed:draft.proposals.filter(p=>p.teacher).length});
