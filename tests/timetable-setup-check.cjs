const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const values={};
const store={
  getProperties:()=>({...values}),
  setProperties:updates=>Object.assign(values,updates),
  deleteProperty:key=>delete values[key]
};
const blob=value=>({getBytes:()=>Buffer.from(value),getDataAsString:()=>Buffer.from(value).toString()});
let sequence=0;
const scope = vm.createContext({assert,PropertiesService:{getScriptProperties:()=>store},
  Session:{getActiveUser:()=>({getEmail:()=>'staging-fixture@bayanschool.edu.bh'})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  Utilities:{getUuid:()=>String(++sequence),newBlob:blob,gzip:data=>data,ungzip:data=>data,
    base64Encode:data=>Buffer.from(data).toString('base64'),base64Decode:data=>Buffer.from(data,'base64')}});
vm.runInContext(fs.readFileSync(path.join(root, 'Code.gs'), 'utf8'), scope);
vm.runInContext(`{
  const store=PropertiesService.getScriptProperties();
  const {linkedYears,...source}=schoolYearState_(2026,store.getProperties());
  const before=JSON.stringify(source);
  const preview=completeYearSetup(2027,{copy:true,counts:{6:5,7:5,8:5},patterns:[],rules:{cap:27,leaderCap:22}},true);
  assert.equal(preview.staff,source.teachers.length);
  assert.ok(preview.periods.S1>0&&preview.periods.S2>0);
  assert.equal(Object.keys(store.getProperties()).length,0);
  const copy=completeYearSetup(2027,{copy:true,counts:{6:5,7:5,8:5},patterns:[],rules:{cap:27,leaderCap:22}});
  const allocations=(state,term)=>state.semesters[term].flatMap(section=>
    section.groups.filter(group=>group.grade).map(group=>[section.id,group.name,group.assigned,group.periods]));
  for(const term of ['S1','S2'])assert.equal(JSON.stringify(allocations(copy,term)),
    JSON.stringify(allocations(JSON.parse(before),term)));
  for(const key of Object.keys(store.getProperties()))store.deleteProperty(key);
  const blank=completeYearSetup(2027,{scratch:true,counts:{6:0,7:0,8:0},patterns:[],rules:{cap:27,leaderCap:22}});
  assert.equal(blank.teachers.length,0);
  for(const term of ['S1','S2'])assert.equal(allocations(blank,term).length,0);
  const {linkedYears:visibleYears,...after}=schoolYearState_(2026,store.getProperties());
  assert.equal(JSON.stringify(after),before);
  assert.ok(Object.keys(store.getProperties()).every(key=>!key.split('|').includes('2026')));
  for(const key of Object.keys(store.getProperties()))store.deleteProperty(key);
  const added=changeSchoolCalendarYear({year:2040,action:'add',revision:''});
  assert.ok(schoolYearChoices_(store.getProperties()).includes(2040));
  const newPlan=completeYearSetup(2040,{copy:true,counts:{6:5,7:5,8:5},patterns:[],rules:{cap:27,leaderCap:22}});
  assert.equal(newPlan.sources.join(','),'2026,2040');
  const archived=changeSchoolCalendarYear({year:2040,action:'archive',revision:added.revision});
  assert.ok(!schoolYearChoices_(store.getProperties()).includes(2040));
  assert.ok(store.getProperties()['AY-setup|2040']);
  changeSchoolCalendarYear({year:2040,action:'restore',revision:archived.revision});
  assert.ok(schoolYearChoices_(store.getProperties()).includes(2040));
  const customStructure=schoolStructure_(2040,store.getProperties());
  changeSchoolStructure(2040,{kind:'terms',action:'add',name:'Third Semester',revision:customStructure.revision});
  const omittedSlot=normalizeScheduleDraft_({setup:defaultScheduleSetup_(),entries:[{
    id:'transport-unplaced',title:'Islamic Studies',type:'class',teachers:['QA Teacher'],
    groups:['Grade 9 1'],length:1,preference:'any',locked:false
  }]}).entries[0];
  assert.equal(omittedSlot.day,null);
  assert.equal(omittedSlot.start,null);
  const customMain=getScheduleDraft(2040,'S3');
  const customDraft=createTimetableDraft(2040,'S3','Custom year test','',customMain.revision,true);
  const reopened=getScheduleDraft(2040,'S3',customDraft.id);
  assert.equal(reopened.draftName,'Custom year test');
  assert.equal(deleteTimetableDraft(2040,'S3',customDraft.id,reopened.revision),true);
  assert.equal(getScheduleDraft(2040,'S3').revision,customMain.revision);
  assert.equal(getWorkforceDashboard().find(row=>row.year===2040).termOrder.join(','),'S1,S2,S3');
  assert.throws(()=>changeSchoolCalendarYear({year:2026,action:'archive'}),/protected/);
  for(const key of Object.keys(store.getProperties()))store.deleteProperty(key);
  const structure=changeSchoolStructure(2027,{kind:'grades',action:'add',id:9,name:'Grade 09',revision:''});
  const extended=changeSchoolStructure(2027,{kind:'terms',action:'add',name:'Summer Term',revision:structure.revision});
  const configured=completeYearSetup(2027,{scratch:true,counts:{6:0,7:0,8:0,9:2},patterns:[
    {grade:9,subject:'English',term:'S3',periods:4}
  ],rules:{cap:27,leaderCap:22}});
  assert.equal(configured.semesters.S3.find(section=>section.id==='English').groups.length,2);
  assert.equal(configured.semesters.S1.find(section=>section.id==='English').groups.length,0);
  assert.equal(getScheduleDraft(2027,'S3').catalog.subjects.find(course=>course.id==='English').groups[0].grade,9);
  assert.equal(getRoomPeriodPlan('2027','S3').scenarios['2027'].S3.filter(group=>group.grade===9).length,2);
  assert.equal(JSON.parse(getStaffingPlanningData(2027)).terms.S3.groups.filter(group=>group.grade===9).length,2);
  const archivedTerm=changeSchoolStructure(2027,{kind:'terms',action:'archive',id:'S3',revision:extended.revision});
  assert.ok(!schoolYearState_(2027,store.getProperties()).semesters.S3);
  const restoredTerm=changeSchoolStructure(2027,{kind:'terms',action:'restore',id:'S3',revision:archivedTerm.revision});
  assert.ok(schoolYearState_(2027,store.getProperties()).semesters.S3);
  changeSchoolStructure(2027,{kind:'grades',action:'archive',id:9,revision:restoredTerm.revision});
  assert.equal(getScheduleDraft(2027,'S3').catalog.subjects.length,0);
  assert.throws(()=>changeSchoolStructure(2026,{kind:'terms',action:'archive',id:'S1'}),/protected/);
  for(const key of Object.keys(store.getProperties()))store.deleteProperty(key);
}`,scope);
const frontend=fs.readFileSync(path.join(root,'frontend','timetable-and-reports.js'),'utf8');
vm.runInContext(frontend.slice(frontend.indexOf('    function timetableMathsSuggestions('),
  frontend.indexOf("    byId('schedule-prepare').onclick")),scope);
vm.runInContext(`
  const scheduleId=()=>Utilities.getUuid();
  {
  const enriched={label:'Grade 8 2A',grade:8,periods:2};
  const essential=['Grade 8 3B','Grade 8 4B'].map(label=>({label,grade:8,periods:2}));
  const catalog={subjects:[{id:'Maths Enriched',groups:[enriched]},{id:'Maths Essential',groups:essential}],
    mathsLinkReference:[['Maths Enriched',enriched.label,['0|p1','1|p2']],
      ...essential.map(group=>['Maths Essential',group.label,['0|p1','1|p2']])]};
  const links=timetableMathsSuggestions(catalog);
  assert.equal(JSON.stringify(links),JSON.stringify({'Grade 8 2A':['Grade 8 3B','Grade 8 4B']}));
  const records=[enriched,...essential].map((group,index)=>({family:'maths',lane:index?'B':'A',weekIndex:0,
    entry:{title:index?'Maths Essential':'Maths Enriched',groups:[group.label],teachers:[],length:1}}));
  const bundle=bundlePreparedLessons_(records,links,scheduleId);
  assert.equal(bundle.blocked.length,0);
  assert.equal(new Set(bundle.ready.map(entry=>entry.linkId)).size,1);
  assert.equal(bundle.ready[0].groups[0],'Grade 8 2A');
  assert.equal(JSON.stringify(scheduleResources_(bundle.ready[0])),JSON.stringify(['group:grade 8 3a','group:grade 8 4a']));
  assert.equal(bundlePreparedLessons_(records,{},scheduleId).blocked.length,3);
  records[2].entry.length=2;
  assert.equal(bundlePreparedLessons_(records,links,scheduleId).blocked.length,3);
  const customLink={title:'Parallel option blocks',members:[
    {subject:'English',group:'Grade 6 1'},{subject:'Science',group:'Grade 6 2'}]};
  const customDraft={setup:{subjectLinks:[customLink]},entries:[],catalog:{
    teachers:[{id:'a',name:'A'},{id:'b',name:'B'}],rooms:[],
    subjects:customLink.members.map(({subject,group},index)=>({id:subject,label:subject,groups:[
      {label:group,grade:6,periods:1,assigned:[index?'b':'a']}
    ]}))
  }};
  const customResult=timetablePreparedLessons_(customDraft,scheduleId);
  assert.equal(customResult.pending.length,2);
  assert.ok(customResult.pending[0].linkId);
  assert.equal(customResult.pending[0].linkId,customResult.pending[1].linkId);
  assert.equal(customResult.pending[1].groups[0],'Grade 6 2');
  customLink.splitClass='Grade 6 1';
  const split=timetablePreparedLessons_(customDraft,scheduleId).pending;
  assert.equal(split[0].cohortGroups[0],'Grade 6 1A');
  assert.equal(split[1].cohortGroups[0],'Grade 6 1B');
  assert.ok(split.every(entry=>entry.splitRoomRequired));
  customDraft.catalog.subjects[1].groups[0].periods=2;
  assert.equal(timetablePreparedLessons_(customDraft,scheduleId).blocked.length,3);
}`,scope);
vm.runInContext(`
  const setup=defaultScheduleSetup_();
  const lesson=(id,title,teacher,group,length=1,extra={})=>({id,title,type:'class',teachers:[teacher],
    groups:[group],length,locked:false,preference:'any',day:null,start:null,...extra});
  const meeting={id:'meet',title:'Common Planning',type:'meeting',teachers:['A','B'],groups:[],
    length:1,locked:false,preference:'any',day:null,start:null};
  {
    const split=[
      lesson('half-a','English','A','Grade 6 English A',1,{linkId:'half',splitRoomRequired:true,cohortGroups:['Grade 6 1A'],roomId:'r1'}),
      lesson('half-b','Science','B','Grade 6 Science B',1,{linkId:'half',splitRoomRequired:true,cohortGroups:['Grade 6 1B'],roomId:'r2'})
    ];
    const planned=placeScheduleBlocks_({setup,entries:split},false);
    assert.ok(planned.entries.every(entry=>entry.day!==null));
    assert.equal(planned.entries[0].start,planned.entries[1].start);
    assert.equal(planned.entries[0].day,planned.entries[1].day);
    assert.equal(normalizeScheduleDraft_(planned).entries[1].cohortGroups[0],'Grade 6 1B');
    for(const problem of [{roomId:'r1'},{roomId:''},{teachers:['A']}]){
      const failed=placeScheduleBlocks_({setup,entries:[split[0],{...split[1],...problem}]},false);
      assert.ok(failed.entries.every(entry=>entry.day===null));
    }
    const full=lesson('full','Arabic','C','Grade 6 1',1,{day:planned.entries[0].day,start:planned.entries[0].start});
    assert.throws(()=>normalizeScheduleDraft_({...planned,entries:[...planned.entries,full]}),/Timetable clash/);
  }
  setup.rules=[
    {kind:'slot',mode:'locked',subject:'Life Skills',day:0,slot:'p2'},
    {kind:'daily-contact',mode:'required',teacher:'A',amount:1},
    {kind:'slot',mode:'required',subject:'Science',day:0,slot:'p3'},
    {kind:'straddle-break',mode:'required',subject:'Maths',amount:1},
    {kind:'avoid-slot',mode:'required',teacher:'B',day:0,slot:'p1'},
    {kind:'avoid-final',mode:'flexible',subject:'Art'},
    {kind:'weekly-final-core',mode:'required',regularOnly:true,amount:1}
  ];
  const entries=[
    lesson('life','Life Skills','A','Grade 6 1'),
    lesson('sci','Science','A','Grade 6 2'),
    lesson('math','Maths','C','Grade 7 1',2),
    lesson('art-a','Visual Arts','D','Grade 7 2A',1,{linkId:'art2',roomId:'art-1'}),
    lesson('art-b','Visual Arts','E','Grade 7 2B',1,{linkId:'art2',roomId:'art-2'}),
    meeting
  ];
  const configured=normalizeScheduleDraft_({setup:{...setup,coreSubjects:['Visual Arts']},entries:[]}).setup;
  const finalCore=configured.rules.find(rule=>rule.kind==='weekly-final-core');
  assert.equal(timetableRuleMatches_(finalCore,entries[2]),false);
  assert.equal(timetableRuleMatches_(finalCore,entries[3]),true);
  const noCore=normalizeScheduleDraft_({setup:{...setup,coreSubjects:[]},entries:[]}).setup;
  assert.equal(timetableRuleMatches_(noCore.rules.find(rule=>rule.kind==='weekly-final-core'),entries[3]),false);
  const result=placeScheduleBlocks_({setup,entries},false);
  const at=id=>result.entries.find(entry=>entry.id===id);
  assert.equal(at('life').day,0);
  assert.equal(at('life').start,'p2');
  assert.equal(at('life').locked,true);
  assert.equal(at('sci').day,null);
  assert.match(at('sci').issue,/daily contact/);
  assert.equal(at('math').start,'p2');
  assert.notEqual(at('art-a').day,null);
  assert.equal(at('art-a').day,at('art-b').day);
  assert.equal(at('art-a').start,at('art-b').start);
  assert.notEqual(at('meet').day,null);
  assert.equal(timetableRequiredIssues_(result).size,0);
  normalizeScheduleDraft_(result);
  assert.throws(()=>normalizeScheduleDraft_({...result,
    entries:result.entries.map(entry=>entry.id==='art-a'?{...entry,day:null,start:null}:entry)}),/same start/);
  const rotation=placeScheduleBlocks_({setup:defaultScheduleSetup_(),entries:[
    lesson('enriched','Maths Enriched','D','Grade 8 1A + 2A',1,{linkId:'math1',roomId:'r1'}),
    lesson('essential-1','Maths Essential','E','Grade 8 1B',1,{linkId:'math1',roomId:'r2'}),
    lesson('essential-2','Maths Essential','F','Grade 8 2B',1,{linkId:'math1',roomId:'r3'})
  ]},false);
  assert.equal(rotation.entries.filter(entry=>entry.day!==null).length,3);
  normalizeScheduleDraft_(rotation);
  const failedRoom=placeScheduleBlocks_({setup:defaultScheduleSetup_(),entries:[
    lesson('left','Visual Arts','D','Grade 7 2A',1,{linkId:'pair',roomId:'art-1'}),
    lesson('right','Visual Arts','E','Grade 7 2B',1,{linkId:'pair',roomId:'art-1'})
  ]},false);
  assert.equal(failedRoom.entries.filter(entry=>entry.day===null).length,2);
  const limits=defaultScheduleSetup_();
  limits.rules=[
    {kind:'slot',mode:'required',subject:'English',day:0,slot:'p8'},
    {kind:'slot',mode:'required',subject:'Science',day:1,slot:'p8'},
    {kind:'slot',mode:'required',subject:'Arabic',day:4,slot:'p6'},
    {kind:'weekly-final-core',mode:'required',regularOnly:true,amount:1}
  ];
  const capped=placeScheduleBlocks_({setup:limits,entries:[
    lesson('english','English','D','Grade 6 1'),
    lesson('science','Science','E','Grade 6 1'),
    lesson('arabic','Arabic','F','Grade 6 1')
  ]},false);
  assert.equal(capped.entries.filter(entry=>entry.day===null).length,1);
  assert.equal(capped.entries.find(entry=>entry.id==='arabic').day,4);
  const contact=defaultScheduleSetup_();
  contact.contactResponsibilities=['Reading Intervention','Break Monitor Duty'];
  contact.contactLeaders=[scheduleTeacherKey_('A')];
  contact.rules=[{kind:'daily-contact',mode:'locked',role:'leader',amount:1}];
  const intervention={...meeting,id:'reading',title:'Reading Intervention',teachers:['A']};
  const rail={...meeting,id:'rail',title:'RAIL',teachers:['A']};
  const workResult=placeScheduleBlocks_({setup:contact,entries:[
    lesson('lesson','Life Skills','A','Grade 6 1'),intervention,rail
  ]},false);
  assert.notEqual(workResult.entries[0].day,workResult.entries[1].day);
  assert.notEqual(workResult.entries[2].day,null);
  assert.equal(timetableContact_(contact,rail),false);
  assert.equal(timetableContact_(contact,{...meeting,title:'Eco-Boosters'}),false);
  const optedIn={...contact,contactResponsibilities:['RAIL','Eco-Boosters']};
  assert.equal(timetableContact_(optedIn,{...rail,type:'planning',title:'RAIL · Group 01'}),true);
  assert.equal(timetableContact_(optedIn,{...meeting,title:'Eco-Boosters'}),true);
  const art={...meeting,type:'planning',title:'Common Planning Time · Art Show'};
  assert.equal(timetableContact_(contact,art),false);
  assert.equal(timetableContact_({...contact,contactResponsibilities:[art.title]},art),true);
  const ignored=normalizeScheduleDraft_({setup:{...contact,contactResponsibilities:[art.title],excludedResponsibilities:[art.title]},entries:[]}).setup;
  assert.equal(timetableWork_(ignored,art),false);
  assert.equal(timetableContact_(ignored,art),false);
  assert.equal(timetableWork_(contact,art),true);
  assert.equal(timetableContact_({...contact,contactResponsibilities:['Common Planning Time']},{...art,title:'Common Planning Time'}),false);
  assert.equal(timetableContact_(contact,{...meeting,title:'Break Monitor Duty'}),false);
  assert.equal(timetableContact_(contact,{...meeting,title:'Subject Leader · Maths'}),true);
  const optionalLeadership=normalizeScheduleDraft_({setup:{...contact,subjectLeaderContact:false},entries:[]}).setup;
  assert.equal(timetableContact_(optionalLeadership,{...meeting,title:'Subject Leader'}),false);
  assert.equal(timetableContact_(contact,intervention),true);
  const manualContact=normalizeScheduleDraft_({setup:{...contact,
    additionalResponsibilities:[' Reading   Support ','RAIL'],contactResponsibilities:['reading support']},entries:[]}).setup;
  assert.equal(JSON.stringify(manualContact.additionalResponsibilities),JSON.stringify(['Reading Support','RAIL']));
  assert.equal(timetableContact_(manualContact,{...meeting,title:'Reading Support'}),true);
  assert.equal(timetableContact_(manualContact,{...meeting,title:'RAIL'}),false);
  const staged=placeScheduleBlocks_({setup:contact,entries:[lesson('one','Science','C','Grade 8 1'),
    lesson('two','Science','C','Grade 8 2',2)]},false,new Map(),new Map(),new Map(),0,'doubles');
  assert.equal(staged.entries[0].day,null);
  assert.notEqual(staged.entries[1].day,null);
  const custom=timetableBuildStages_([{id:'science8',name:'Senior science doubles',kind:'doubles',subject:'Science',grade:'8'}]);
  const customDraft=placeScheduleBlocks_({setup:{...contact,buildStages:custom},entries:[
    lesson('other-grade','Science','C','Grade 7 2',2),
    lesson('chosen','Science','C','Grade 8 2',2),
    lesson('other-subject','English','C','Grade 8 3',2)
  ]},false,new Map(),new Map(),new Map(),0,custom[0]);
  assert.equal(customDraft.entries[0].day,null);
  assert.notEqual(customDraft.entries[1].day,null);
  assert.equal(customDraft.entries[2].day,null);
  assert.throws(()=>timetableBuildStages_([custom[0],custom[0]]),/unique ID/);
  const clashes=defaultScheduleSetup_();
  clashes.rules=[
    {kind:'slot',mode:'locked',subject:'Science',day:0,slot:'p2'},
    {kind:'slot',mode:'locked',subject:'Life Skills',day:0,slot:'p2'}
  ];
  const twoLocks={setup:clashes,entries:[
    lesson('science-lock','Science','A','Grade 6 1'),
    lesson('life-lock','Life Skills','A','Grade 6 2')
  ]};
  const conflicts=timetableLockedSlotIssues_(twoLocks,false);
  assert.equal(conflicts.length,1);
  assert.match(conflicts[0],/need a at the same time on Sunday P2/);
  const combined=timetableCombinationFacts_({grade:8,periods:6,seats:11},{grade:8,periods:6,seats:11},
    {capacity:24,practical:20,teaching:true});
  assert.equal(combined.seats,22);
  assert.equal(combined.capacity,20);
  assert.match(combined.blocks[0],/exceeds room capacity/);
  const unconfirmed=timetableCombinationFacts_({grade:8,periods:6,seats:null},{grade:8,periods:6,seats:11},null);
  assert.equal(unconfirmed.blocks.length,0);
  assert.equal(unconfirmed.notes.length,2);
  requireSchoolPlannerEditor_=()=>{};
  const main=saveScheduleDraft(2027,'S1',{revision:'',setup:defaultScheduleSetup_(),entries:[entries[0]]});
  const trial=createTimetableDraft(2027,'S1','Try a different split','',main.revision,true);
  const key=scheduleVariantKey_(2027,'S1',trial.id);
  const empty=readScheduleDraft_(PropertiesService.getScriptProperties().getProperties(),key);
  assert.equal(empty.entries.length,0);
  const edited=saveScheduleDraft(2027,'S1',{...empty,draftId:trial.id,entries:[entries[1]]});
  assert.equal(edited.entries[0].title,'Science');
  const mainAfter=readScheduleDraft_(PropertiesService.getScriptProperties().getProperties(),scheduleDraftKey_(2027,'S1'));
  assert.equal(main.revision,mainAfter.revision);
  assert.equal(mainAfter.entries[0].title,'Life Skills');
  const nextSemester=createTimetableDraft(2027,'S1','Semester copy','',main.revision,false,null,{year:2027,term:'S2'});
  assert.equal(nextSemester.term,'S2');
  const copied=readScheduleDraft_(PropertiesService.getScriptProperties().getProperties(),scheduleVariantKey_(2027,'S2',nextSemester.id));
  assert.equal(copied.entries[0].title,'Life Skills');
  assert.equal(readScheduleDraft_(PropertiesService.getScriptProperties().getProperties(),scheduleDraftKey_(2027,'S2')).entries.length,0);
  assert.throws(()=>deleteTimetableDraft(2027,'S1',trial.id,empty.revision),/changed elsewhere/);
  assert.equal(deleteTimetableDraft(2027,'S1',trial.id,edited.revision),true);
  assert.throws(()=>saveScheduleDraft(2027,'S1',edited),/deleted/);
  assert.equal(scheduleVariants_(PropertiesService.getScriptProperties().getProperties(),2027,'S2').length,1);
  assert.throws(()=>deleteTimetableDraft(2027,'S1','','old-revision'),/changed elsewhere/);
  assert.equal(deleteTimetableDraft(2027,'S1','',main.revision),true);
  const afterDelete=PropertiesService.getScriptProperties().getProperties();
  assert.equal(readScheduleDraft_(afterDelete,scheduleDraftKey_(2027,'S1')).entries.length,0);
  assert.equal(readScheduleDraft_(afterDelete,scheduleVariantKey_(2027,'S2',nextSemester.id)).entries.length,1);
  assert.deepEqual(Array.from(timetableAnalysisYears_({
    'SCHEDULE|2028|S1':'revision',
    'SCHEDULE|2030|S2|draft-test|name':'Alternative rota',
    'SCHEDULE|2029|S1|count':'2',
    'SCHEDULE|contingency|S1':'irrelevant'
  })),[2026,2027,2028,2030]);
`,scope);
for(const match of fs.readFileSync(path.join(root,'Index.html'),'utf8').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
  new vm.Script(match[1]);
}
console.log('Timetable setup passed locks, hard limits, cross-break doubles, linked groups, meetings and final-period caps.');

