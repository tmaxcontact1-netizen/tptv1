const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({assert});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../Code.gs'), 'utf8'), context);
vm.runInContext(`{
  const bells = defaultScheduleSetup_();
  const people = [{id:'english',name:'Teacher One'},{id:'life',name:'Teacher Two'}];
  const rooms = [{id:'r1',capacity:22,teaching:true},{id:'r2',capacity:22,teaching:true}];
  const group = 'Grade 8 01';
  const catalog = {teachers:people,rooms,leaders:[],subjects:[
    {label:'English',groups:[{label:group,assigned:['english'],periods:6}]},
    {label:'Life Skills',groups:[{label:group,assigned:['life'],periods:1}]}
  ]};
  const english = {title:'English',type:'class',teachers:['Teacher One'],groups:[group],roomId:'r1',locked:false};
  const life = {...english,title:'Life Skills',teachers:['Teacher Two'],roomId:'r2',id:'life',day:0,start:'p2',length:1,locked:true};
  const meeting = {id:'meeting',title:'RAIL',type:'meeting',teachers:['Teacher Two'],groups:[],day:1,start:'p3',length:1,locked:true};
  const entries = [life,meeting,{...english,id:'double',day:1,start:'p1',length:2},
    ...[1,2,3,4].map(day=>({...english,id:'single-'+day,day,start:'p4',length:1}))];
  const policy = {bells,rooms:timetablePolicyInventory_(entries).classes,linked:{},seats:{},meetings:[meeting],
    lifeDay:0,lifeSlot:'p2',lifeGroups:1,mathsSubjects:['Maths Essential','Maths Enriched'],
    afterMathsSlots:['p7','p8'],mathsLatestPeriod:6,coreSubjects:['english'],dailyCap:6,
    weeklyContactCap:27,leaderContactCap:22,leaderWorkCap:27,contactResponsibilities:[]};
  policy.rooms = Object.fromEntries(Object.entries(policy.rooms).map(([key,value])=>[key,value.rooms]));
  const assess = (rows,setup=bells,rules=policy) => timetablePolicyOutputIssues_({setup,entries:rows},rules,catalog).join('\\n');
  assert.equal(assess(entries),'');
  assert.match(assess(entries.slice(0,-1)),/5 of 6 required/);
  assert.match(assess(entries.map(row=>row.id==='life'?{...row,locked:false}:row)),/Life Skills group/);
  assert.match(assess(entries.filter(row=>row.id!=='meeting')),/Fixed commitment missing/);
  assert.match(assess(entries.map(row=>row.id==='meeting'?{...row,day:0,start:'p2'}:row)),/cannot contain a meeting/);
  assert.match(assess(entries.map(row=>row.id==='meeting'?{...row,day:0,start:'p1',length:2}:row)),/cannot contain a meeting/);
  assert.match(assess(entries.map(row=>row.id==='double'?{...row,roomId:'r2'}:row)),/approved room/);
  assert.match(assess(entries,{...bells,end:'15:00'}),/approved bell schedule/);
  assert.match(assess(entries,bells,{...policy,dailyCap:2}),/daily taught limit/);
  assert.match(assess(entries,bells,{...policy,weeklyContactCap:5}),/weekly contact limit/);
  assert.doesNotMatch(assess(entries,bells,{...policy,mathsSubjects:['English'],mathsLatestPeriod:3}),/latest allowed period/);
  assert.match(assess(entries.flatMap(row=>row.id==='double'?
    [{...row,length:1},{...row,id:'other-half',start:'p2',length:1}]:[row])),/four singles and one double/);
  const linked = entries.map(row=>row.id==='life'||row.id==='single-1'?{...row,linkId:'paired'}:row);
  const linkedPolicy = {...policy,linked:timetablePolicyInventory_(linked).linked};
  assert.match(assess(linked,bells,linkedPolicy),/Linked lessons must stay together/);
  assert.match(assess(entries,bells,linkedPolicy),/has 0 linked periods queued and 1 required/);
  const restored = timetableApplyHardPolicy_({setup:{...bells,rules:[]},entries:entries.filter(row=>row.id!=='meeting')},policy);
  assert.ok(restored.entries.some(row=>row.id==='meeting'&&row.locked));
  assert.ok(restored.setup.rules.some(rule=>rule.subject==='Life Skills'&&rule.mode==='locked'));
  assert.ok(!restored.setup.rules.some(rule=>rule.subject==='Maths Essential'&&rule.kind==='avoid-slot'));
  const unlocked=timetableApplyHardPolicy_({setup:{...restored.setup,mathsCutoffEnabled:false},entries},policy);
  assert.equal(normalizeScheduleDraft_({setup:unlocked.setup,entries:[]}).setup.mathsCutoffEnabled,false);
  assert.ok(!unlocked.setup.rules.some(rule=>rule.subject==='Maths Essential'&&rule.kind==='avoid-slot'));
  assert.ok(unlocked.setup.rules.some(rule=>rule.subject==='Life Skills'&&rule.mode==='locked'));

  const grade = 'Grade 8 02';
  const doubles = ['Maths Enriched','Maths Essential'].map((title,index)=>({id:'maths-'+index,title,type:'class',
    day:null,start:null,length:2,linkId:'linked-double',teachers:['Maths Teacher '+index],groups:[grade+(index?'B':'A')],
    roomId:'maths-room-'+index,locked:false}));
  const single = {...english,id:'move-this-single',groups:[grade],day:1,start:'p3',length:1};
  const pinned = {...meeting,day:0,start:'p1'};
  const rules = normalizeTimetableRules_([
    {kind:'slot',mode:'required',subject:'Maths Enriched',day:1,slot:'p3'},
    {kind:'daily-teaching',mode:'required',amount:6}
  ],bells);
  const extend = {setup:{...bells,rules},entries:[...doubles,single,pinned,life]};
  const reconstructed = repairTimetableBlocks_(extend,new Map());
  assert.equal(JSON.stringify(reconstructed),JSON.stringify(repairTimetableBlocks_(extend,new Map())));
  assert.ok(reconstructed.entries.every(row=>row.day!==null));
  assert.equal(reconstructed.entries[0].start,'p3');
  assert.equal(reconstructed.entries[1].start,'p3');
  assert.notEqual(reconstructed.entries[2].day+':'+reconstructed.entries[2].start,'1:p3');
  assert.equal(JSON.stringify(reconstructed.entries[3]),JSON.stringify(pinned));
  assert.deepEqual([...timetableRequiredIssues_(reconstructed).values()],[]);
  const splitCounts=timetableCoreByPeriod_({...reconstructed,entries:reconstructed.entries.slice(0,2)},['Maths Essential','Maths Enriched']);
  assert.equal(splitCounts[2].core,1);
  assert.equal(splitCounts[3].core,1);
  const preferred=normalizeTimetableRules_([
    ...rules,{kind:'slot',mode:'preferred',subject:'English',day:0,slot:'p4',weight:5}
  ],bells);
  const withPreference=repairTimetableBlocks_({...extend,setup:{...bells,rules:preferred}},new Map());
  assert.equal(withPreference.entries[2].day+':'+withPreference.entries[2].start,'0:p4');
  assert.deepEqual([...timetableRequiredIssues_(withPreference).values()],[]);
  const impossible=normalizeTimetableRules_([
    {kind:'slot',mode:'locked',subject:'English',day:1,slot:'p3'},
    {kind:'slot',mode:'locked',subject:'English',day:1,slot:'p4'}
  ],bells);
  assert.match(timetableLockedSlotIssues_({setup:{...bells,rules:impossible},entries:[{...single,preference:'any'}]},false).join(' '),/conflicting fixed times/);
  const rotationNames=['Tech','Social Studies'];
  const row=(id,title,section,teacher,day,start,roomId)=>({id,title,type:'class',groups:['Grade 8 '+section],
    teachers:[teacher],day,start,roomId,length:1,locked:false,preference:'any'});
  const semesterOne={setup:bells,entries:[row('a','Tech','1','Tech Teacher',0,'p1','tech'),
    row('b','Social Studies','2','SS Teacher',0,'p2','ss')]};
  const semesterTwo={setup:bells,entries:[row('c','Social Studies','1','SS Teacher',1,'p1','ss'),
    row('d','Tech','2','Tech Teacher',1,'p2','tech'),{...pinned,teachers:['SS Teacher']}]};
  const terms={first:{setup:bells,rules:[],roomBlocks:new Map()},second:{setup:bells,rules:[],roomBlocks:new Map()}};
  const rotated=timetableRotationPreview_(semesterOne,semesterTwo,rotationNames,terms);
  assert.equal(rotated.pairedSlots,1);
  assert.equal(rotated.unresolved.length,0);
  assert.equal(rotated.unmatchedSlots.length,0);
  const [slot]=rotated.rotationPairs;
  assert.notEqual(slot.day+':'+slot.start,'0:p1');
  assert.equal(JSON.stringify(rotated.plans[1].entries[2]),JSON.stringify(semesterTwo.entries[2]));
  const blankRotation=timetableRotationPreview_(semesterOne,semesterTwo,rotationNames,terms,true);
  const shifted={...semesterOne,entries:semesterOne.entries.map(e=>({...e,day:3,start:'p6'}))};
  assert.equal(blankRotation.fromEmpty,true);
  assert.equal(blankRotation.unmatchedSlots.length,0);
  assert.equal(JSON.stringify(blankRotation.rotationPairs),
    JSON.stringify(timetableRotationPreview_(shifted,semesterTwo,rotationNames,terms,true).rotationPairs));
  const crossingRule=normalizeTimetableRules_(['1','2','3','4'].map((section,i)=>({kind:'slot',mode:'required',
    group:'Grade 8 '+section,day:1,slot:['p1','p2','p2','p1'][i]})),bells);
  const crossingFirst={setup:{...bells,rules:crossingRule},entries:['1','2','3','4'].map((section,i)=>
    row('first-'+i,i<2?'Tech':'Social Studies',section,i<2?'Tech Teacher':'SS Teacher',1,'p1',i<2?'tech':'ss'))};
  const crossingSecond={setup:crossingFirst.setup,entries:['1','2','3','4'].map((section,i)=>
    row('second-'+i,i<2?'Social Studies':'Tech',section,i<2?'SS Teacher':'Tech Teacher',1,'p1',i<2?'ss':'tech'))};
  const crossContext={setup:crossingFirst.setup,rules:crossingRule,roomBlocks:new Map()};
  const crossing=timetableRotationPreview_(crossingFirst,crossingSecond,rotationNames,{first:crossContext,second:crossContext},true);
  assert.equal(crossing.unmatchedSlots.length,0);
  assert.equal(crossing.pairedSlots,2);
  assert.equal(JSON.stringify(crossing.rotationPairs[0].groups.sort()),JSON.stringify(['Grade 8 1','Grade 8 4']));
  // The room has three periods overall, but three activities all need the same two periods.
  const domainRows=[[0],[1],null];
  const bottleneckJobs=Array.from({length:3},(_,index)=>({
    rows:[row('capacity-'+index,'English',String(index+1),'Teacher '+index,null,null,'shared')],
    options:domainRows,length:1,side:null,locked:false,resources:['room:shared']
  }));
  const proof=timetablePlacementModel_(bottleneckJobs,[{day:0,start:'p1'},{day:0,start:'p2'},{day:0,start:'p3'}]).bottleneck;
  assert.equal(proof.kind,'capacity');
  assert.equal(proof.resource,'room:shared');
  assert.equal(proof.required,3);
  assert.equal(proof.available,2);
  const blockedRotation=timetableRotationPreview_(crossingFirst,crossingSecond,rotationNames,{
    first:{...crossContext,roomBlocks:new Map([['ss',new Set(['1:p1'])]])},second:crossContext
  },true);
  assert.equal(blockedRotation.provenInfeasible,true);
  assert.equal(blockedRotation.bottleneck.kind,'no-slot');
  const reopenedRotation=timetableRotationPreview_(crossingFirst,crossingSecond,rotationNames,{
    first:{...crossContext,roomBlocks:new Map([['ss',new Set(['1:p1'])]]),
      roomChoices:new Map([['first-3',['ss','overflow']]])},
    second:crossContext
  },true);
  assert.equal(reopenedRotation.unmatchedSlots.length,0);
  assert.equal(reopenedRotation.pairedSlots,2);
  assert.equal(reopenedRotation.plans[0].entries.find(entry=>entry.id==='first-3').roomId,'overflow');
  assert.equal(reopenedRotation.plans[1].entries.find(entry=>entry.id==='second-3').roomId,'tech');
  assert.equal(reopenedRotation.roomChanges.length,1);
  assert.equal(timetableRotationPlanSignature_(reopenedRotation.plans,rotationNames),true);
  const tampered=reopenedRotation.plans.map((plan,index)=>index===0?plan:{...plan,
    entries:plan.entries.map((entry,row)=>row===0?{...entry,start:'p7'}:entry)});
  assert.equal(timetableRotationPlanSignature_(tampered,rotationNames),false);
  assert.notEqual(timetablePlacementSignature_(reopenedRotation.plans[1]),timetablePlacementSignature_(tampered[1]));
  assert.equal(timetablePlacementSignature_(reopenedRotation.plans[0]),timetablePlacementSignature_({
    entries:[...reopenedRotation.plans[0].entries].reverse().map(entry=>({...entry,id:'copied-'+entry.id}))
  }));
  const lockedTiming=crossingRule.map(rule=>({...rule,mode:'locked'}));
  const lockedContext={...crossContext,rules:lockedTiming};
  const lockFromBlank=timetableRotationPreview_(crossingFirst,crossingSecond,rotationNames,{
    first:lockedContext,second:lockedContext
  },true);
  assert.equal(lockFromBlank.unmatchedSlots.length,0);
  const dailyRules=normalizeTimetableRules_([
    ...['1','2','3'].map((section,index)=>({kind:'slot',mode:'locked',group:'Grade 8 '+section,
      day:1,slot:'p'+(index+1)})),
    {kind:'daily-teaching',mode:'required',amount:2}
  ],bells);
  const cappedTerm=prefix=>({setup:{...bells,rules:dailyRules},entries:['1','2','3'].map(section=>
    row(prefix+section,'English',section,'Same Teacher',null,null,''))});
  const cappedContexts={...crossContext,rules:dailyRules};
  const capped=timetableRotationPreview_(cappedTerm('first'),cappedTerm('second'),rotationNames,{
    first:cappedContexts,second:cappedContexts
  },true);
  assert.equal(capped.provenInfeasible,true);
  assert.equal(capped.bottleneck.kind,'exact-infeasible');
  const shortBell={...bells,days:[bells.days[0]],blocks:bells.blocks.filter(block=>['p1','t1','p2'].includes(block.id))};
  const shortTerm=(prefix,teachers,blockedTeacher)=>({setup:shortBell,entries:[
    row(prefix+'a1','English','1',teachers[0],null,null,''),
    row(prefix+'b1','Arabic','1',teachers[1],null,null,''),
    row(prefix+'a2','English','2',teachers[2],null,null,''),
    row(prefix+'b2','Arabic','2',teachers[3],null,null,''),
    {...pinned,id:prefix+'meeting',teachers:[blockedTeacher]}]});
  const shortFirst=shortTerm('first',['English Teacher','Arabic One','English Teacher','Arabic Two'],'Arabic One');
  const shortSecond=shortTerm('second',['English One','Arabic One','English Two','Arabic Two'],'Arabic Two');
  const shortContext={setup:shortBell,rules:[],roomBlocks:new Map()};
  const shortContexts={first:shortContext,second:shortContext};
  const pointConflict=timetableRotationPreview_(shortFirst,shortSecond,rotationNames,shortContexts,true);
  assert.equal(pointConflict.bottleneck.kind,'exact-infeasible');
  assert.equal(pointConflict.bottleneck.coverage.slot.start,'p1');
  assert.equal(pointConflict.bottleneck.coverage.meetings.length,2);
  const pointFlexible=timetableRotationPreview_(shortFirst,shortSecond,rotationNames,shortContexts,true,false,true);
  assert.equal(pointFlexible.unresolved.length,0);
  assert.equal(pointFlexible.plans[0].entries.at(-1).start,'p1');
  assert.equal(pointFlexible.plans[1].entries.at(-1).start,'p1');
  const checked=timetableRotationPreview_(crossingFirst,crossingSecond,rotationNames,{first:crossContext,second:crossContext},true,true);
  assert.equal(checked.preflight.blocks,4);
  const unsupported=timetableRotationPreview_(crossingFirst,crossingSecond,rotationNames,{first:crossContext,
    second:{...crossContext,rules:[...crossingRule,{kind:'consecutive-contact',mode:'required',amount:1}]}},true);
  assert.equal(unsupported.blocked,true);
  assert.match(unsupported.problems[0],/Second term/);
  const originalRoom={...semesterOne.entries[0],id:'same-room',roomId:'shared'};
  const flexibleRoom={...semesterOne.entries[1],id:'flexible-room',start:'p1',roomId:'shared'};
  const roomOnly=timetableImproveRooms_({setup:bells,entries:[originalRoom,flexibleRoom]},
    new Map([['same-room',['shared']],['flexible-room',['shared','overflow']]]),new Map());
  assert.equal(roomOnly.moved.length,1);
  assert.equal(roomOnly.entries[1].roomId,'overflow');
  assert.equal(roomOnly.entries[1].start,flexibleRoom.start);
  assert.equal(roomOnly.entries[1].teachers[0],flexibleRoom.teachers[0]);
  assert.equal(roomOnly.roomConflicts.length,0);
  const sameTeacher=row('would-move','Arabic','2','Tech Teacher',0,'p2','arabic');
  const selected={...semesterOne.entries[0]};
  const moveDraft={setup:bells,revision:'revision',entries:[selected,sameTeacher],
    catalog:{rooms:[{id:'tech'},{id:'arabic'}]}};
  const scratchPolicy={bells,meetings:[],lifeDay:0,lifeSlot:'p2',dailyCap:6,weeklyContactCap:27,
    leaderContactCap:22,leaderWorkCap:27,mathsSubjects:[],afterMathsSlots:[],coreSubjects:[]};
  const scratchCatalog={teachers:[{id:'tech-teacher',name:'Tech Teacher'}],rooms:[{id:'tech',capacity:22,teaching:true}],
    subjects:[{id:'Tech',label:'Tech',groups:[{label:'Grade 8 1',grade:8,periods:1,assigned:['tech-teacher'],room:'tech',seats:22}]}]};
  const fromClasses=prepareTimetableRotationTerm_({setup:bells,entries:[],catalog:scratchCatalog},scratchPolicy,true);
  assert.equal(fromClasses.preparationIssues.length,0);
  assert.equal(fromClasses.entries.length,1);
  assert.equal(fromClasses.entries[0].day,null);
  assert.equal(fromClasses.entries[0].teachers[0],'Tech Teacher');
  const saveSources=[crossingFirst,crossingSecond].map((plan,index)=>{
    const inventory=timetablePolicyInventory_(plan.entries);
    const policy={...scratchPolicy,bells:normalizeScheduleDraft_({setup:bells,entries:[]}).setup,lifeGroups:0,seats:{},linked:inventory.linked,
      rooms:Object.fromEntries(Object.entries(inventory.classes).map(([key,value])=>[key,value.rooms]))};
    const catalog={leaders:[],rooms:[{id:'tech',capacity:22},{id:'ss',capacity:22}],
      teachers:[{id:'tech',name:'Tech Teacher'},{id:'ss',name:'SS Teacher'}],
      subjects:rotationNames.map((label,i)=>({label,groups:plan.entries.filter(row=>row.title===label)
        .map(row=>({label:row.groups[0],assigned:[i?'ss':'tech'],periods:1,room:row.roomId}))}))};
    return {policy,catalog,draft:{...timetableApplyHardPolicy_({...plan,setup:{...plan.setup,...policy.bells}},policy),
      revision:'revision-'+index,draftId:'draft-'+index,catalog}};
  });
  const savePair=timetableRotationPreview_(saveSources[0].draft,saveSources[1].draft,rotationNames,
    Object.fromEntries(saveSources.map(({draft},index)=>[index===0?'first':'second',{
      setup:draft.setup,rules:draft.setup.rules,roomBlocks:new Map()
    }])),true);
  const priorSave={getScheduleDraft,timetableHardPolicy_,requireSchoolPlannerEditor_,scheduleDraftWrites_};
  try{
    let writes, serial=0;
    globalThis.PropertiesService={getScriptProperties:()=>({getProperties:()=>({}),setProperties:value=>{writes=value;}})};
    globalThis.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};
    globalThis.Utilities={getUuid:()=>String(++serial)};
    requireSchoolPlannerEditor_=()=>{};
    getScheduleDraft=(year,term)=>saveSources[term==='S1'?0:1].draft;
    timetableHardPolicy_=(saved,year,term)=>saveSources[term==='S1'?0:1].policy;
    scheduleDraftWrites_=(key,plan)=>({[key]:JSON.stringify(plan)});
    assert.equal(saveTimetableRotationDrafts(2027,['S1','S2'],'Synthetic Pair',rotationNames,savePair.plans).length,2);
    assert.equal(Object.keys(writes).filter(key=>key.endsWith('|name')).length,2);
    assert.ok(Object.keys(writes).every(key=>key.includes('|draft-')));
    const stale=savePair.plans.map((plan,index)=>index?plan:{...plan,revision:'old'});
    assert.throws(()=>saveTimetableRotationDrafts(2027,['S1','S2'],'Synthetic Pair',rotationNames,stale),/changed/);
  }finally{
    ({getScheduleDraft,timetableHardPolicy_,requireSchoolPlannerEditor_,scheduleDraftWrites_}=priorSave);
  }
  const getOriginal=getScheduleDraft,requireOriginal=requireSchoolPlannerEditor_;
  try{
    requireSchoolPlannerEditor_=()=>{};
    getScheduleDraft=()=>moveDraft;
    globalThis.PropertiesService={getScriptProperties:()=>({getProperties:()=>({})})};
    const move=previewTimetableMove(2027,'S1','draft','revision',selected.id,0,'p2');
    assert.equal(move.blocked,false);
    assert.equal(move.entries.find(entry=>entry.id===selected.id).start,'p2');
    assert.equal(move.changes.length,2);
    assert.equal(moveDraft.entries[0].start,'p1');
    sameTeacher.locked=true;
    assert.match(previewTimetableMove(2027,'S1','draft','revision',selected.id,0,'p2').problems[0],/Fixed clash/);
  }finally{
    getScheduleDraft=getOriginal;
    requireSchoolPlannerEditor_=requireOriginal;
  }
  const splitRow=(id,title,side,teacher,room,link,start)=>({
    ...row(id,title,'3'+side,teacher,0,start,room),linkId:link});
  const splitOne={setup:bells,entries:[splitRow('a1','Music','A','Music Teacher','music','one','p3'),
    splitRow('b1','Drama','B','Drama Teacher','drama','one','p3'),splitRow('a2','Music','A','Music Teacher','music','two','p4'),
    splitRow('b2','Drama','B','Drama Teacher','drama','two','p4')]};
  const splitTwo={setup:bells,entries:[splitRow('a1','Music','B','Music Teacher','music','reverse-1','p6'),
    splitRow('b2','Drama','A','Drama Teacher','drama','reverse-1','p6'),splitRow('a2','Music','B','Music Teacher','music','reverse-2','p7'),
    splitRow('b1','Drama','A','Drama Teacher','drama','reverse-2','p7')]};
  const linkedAcross=timetableRotationPreview_(splitOne,splitTwo,rotationNames,terms,true);
  assert.equal(linkedAcross.unresolved.length,0);
  for(const link of ['reverse-1','reverse-2'])assert.equal(new Set(linkedAcross.plans[1].entries
    .filter(entry=>entry.linkId===link).map(entry=>entry.day+':'+entry.start)).size,1);
  const rotationLayers=timetableRotationPreview_(splitOne,splitTwo,rotationNames,terms,true,false,true);
  assert.equal(rotationLayers.unmatchedSlots.length,0);
  const splitWindows=plan=>plan.entries.map(entry=>[entry.title,entry.day,entry.start].join('|')).sort().join(';');
  assert.equal(splitWindows(rotationLayers.plans[0]),splitWindows(rotationLayers.plans[1]));
  const teacherChanged={...crossingSecond,entries:crossingSecond.entries.map((entry,index)=>
    index===0?{...entry,teachers:['Different SS Teacher']}:entry)};
  const mismatchedStaff=timetableRotationPreview_(crossingFirst,teacherChanged,rotationNames,
    {first:crossContext,second:crossContext},true,false,true);
  assert.equal(mismatchedStaff.blocked,true);
  assert.match(mismatchedStaff.problems.join(' '),/teacher pairing/);
  assert.ok(timetableRotationPreview_(semesterOne,{...semesterTwo,entries:semesterTwo.entries.slice(0,1)},rotationNames,terms).blocked);
  const cells=[{day:0,start:'p1'},{day:0,start:'p2'}];
  const repairJob=(title,options,maySkip,weight)=>({
    rows:[{title,groups:['Grade 8 6'],teachers:[]}],resources:['first|group:test'],
    teachers:[],length:1,side:null,options,maySkip,weight,locked:!maySkip,
    variants:cells.map((_,start)=>({start,resources:['first|group:test']}))
  });
  const repairJobs=[repairJob('Required',[[0],null],false,2),
    repairJob('Can move',[null,[1]],true,2),repairJob('Can wait',[[0],null],true,1)];
  const exactRepair=budget=>timetableSolveExactly_(repairJobs,cells,new Map(),
    ()=>timetableMiniSatFactory_(32*1024*1024),null,null,{},budget);
  assert.equal(exactRepair(0).infeasible,true);
  assert.equal(JSON.stringify(exactRepair(1).assignment),'[0,1,-1]');
  const groupedCells=[...cells,{day:1,start:'p1'}];
  const repeated={
    ...repairJob('Repeated lesson',[[0],[1],[2]],false,2),locked:false,rotationKey:'',cappedLoads:new Map(),
    variants:groupedCells.map((_,start)=>({start,rooms:['room'],resources:['first|group:test']}))
  };
  const blocked={...repeated,locked:true,original:1,options:[null,[1],null]};
  const grouped=timetableSolveExactly_([repeated,repeated,blocked],groupedCells,new Map(),
    ()=>timetableMiniSatFactory_(32*1024*1024),null,null,{},null,true);
  assert.equal(JSON.stringify(grouped.assignment.slice(0,2).sort()),'[0,2]');
  assert.equal(grouped.assignment[2],1);
  const lesson=(title,starts)=>({
    ...repeated,rows:[{title,groups:[title],teachers:[]}],resources:['first|group:'+title],
    options:starts.flatMap(start=>[[start],[start]]),
    variants:starts.flatMap(start=>['A','B'].map(room=>({
      start,rooms:[room],resources:['first|group:'+title,'first|room:'+room]
    })))
  });
  const roomJobs=[lesson('One',[0]),lesson('Two',[0]),lesson('Three',[0,1])];
  let solves=0;
  const withFeedback=timetableSolveExactly_(roomJobs,cells,new Map(),()=>{
    const solver=timetableMiniSatFactory_(32*1024*1024);
    return {...solver,solve(){solves++;return solver.solve();}};
  },null,null,{},null,true);
  assert.ok(withFeedback.assignment[2]>=2);
  assert.notEqual(withFeedback.assignment[0],withFeedback.assignment[1]);
  const conflict=timetableMatchRooms_(roomJobs.map((job,index)=>({
    literal:index+2,choices:job.variants.slice(0,2).map(({rooms})=>({claims:rooms,option:rooms[0]}))
  })),Date.now()+1000);
  assert.equal(JSON.stringify(conflict.conflict),'[2,3,4]');
  assert.equal(solves,1);
}`, context);
console.log('Hard-rule validator passed complete and deliberately invalid timetable fixtures.');

