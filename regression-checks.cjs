const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { gzipSync, gunzipSync } = require('node:zlib');
const { createHash } = require('node:crypto');

function blob(value, contentType) {
  const bytes = Buffer.from(value);
  return { contentType, getBytes: () => [...bytes], getDataAsString: () => bytes.toString('utf8') };
}

const source = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');
const saved = {
  'AY-link|2027': 'true',
  'AY-classes|2027': JSON.stringify([6, 7, 8].map(grade => ({grade, number: 6}))),
  'ROOM-assignment|current|S1|English|6|1': 'm10',
  'ROOM-assignment|all|S2|Science|8|6': 'm4',
  'ANALYTICS|blocked|all|S2|m4': '["0:p1"]',
  'ANALYTICS|travel|m1|m4': '3'
};
const context = vm.createContext({
  assert, saved, console, byteLength: Buffer.byteLength,
  Utilities: {
    newBlob: blob,
    DigestAlgorithm:{SHA_256:'sha256'},
    computeDigest:(algorithm,text)=>[...createHash(algorithm).update(text).digest()],
    getUuid: () => 'test-revision',
    gzip(input) {
      assert.equal(input.contentType,'application/json');
      return blob(gzipSync(Buffer.from(input.getBytes())),'application/gzip');
    },
    ungzip(input) {
      assert.equal(input.contentType,'application/gzip');
      return blob(gunzipSync(Buffer.from(input.getBytes())),'application/json');
    },
    base64Encode: bytes => Buffer.from(bytes).toString('base64'),
    base64Decode: encoded => [...Buffer.from(encoded,'base64')]
  },
  LockService: {getScriptLock: () => ({waitLock() {}, releaseLock() {}})},
  Session: {
    getActiveUser: () => ({getEmail: () => saved.testActor || ''}),
    getEffectiveUser: () => ({getEmail: () => 'owner@example.test'})
  },
  PropertiesService: {getScriptProperties: () => ({
    getProperties: () => saved,
    getProperty: key => saved[key] || null,
    setProperty: (key, value) => { saved[key] = value; },
    deleteProperty: key => { delete saved[key]; },
    setProperties: updates => Object.assign(saved,updates)
  })}
});
vm.runInContext(source + `
  const oldRooms = { ...roomRegistry_(saved), inputs:roomAnalysisInputs_(saved),
    scenarios:{}, drafts:{}, published:{} };
  for (const scenario of ['current','one','all']) {
    oldRooms.scenarios[scenario]={};
    oldRooms.drafts[scenario]={};
    for (const term of ['S1','S2']) {
      const groups=roomPlanGroups_(scenario,term,saved);
      oldRooms.scenarios[scenario][term]=groups;
      oldRooms.drafts[scenario][term]=roomDraft_(scenario,term,saved,groups,oldRooms.assignments);
      if (scenario==='current') oldRooms.published[term]=roomPlanGroups_(scenario,term,saved,true);
    }
  }
  const register = getRoomRegister();
  const summary = getRoomUseSummary();
  assert.deepEqual(register.rooms, oldRooms.rooms);
  assert.deepEqual(register.inputs, {'travel|m1|m4':3});
  const bytes = value => JSON.stringify(value).length;
  const requestSizes = [];
  for (const scenario of ['current','one','all']) {
    for (const term of ['S1','S2']) {
      const slice = getRoomPeriodPlan(scenario,term);
      const groups = oldRooms.scenarios[scenario][term];
      assert.deepEqual(slice.scenarios,{[scenario]:{[term]:groups}});
      assert.deepEqual(slice.drafts[scenario][term],oldRooms.drafts[scenario][term]);
      assert.deepEqual(slice.published,scenario==='current'?{[term]:oldRooms.published[term]}:{});
      assert.deepEqual(slice.inputs,Object.fromEntries(Object.entries(oldRooms.inputs)
        .filter(([key]) => key.startsWith('blocked|'+scenario+'|'+term+'|'))));
      const totals = {};
      for (const group of groups) totals[group.subject]=(totals[group.subject]||0)+group.periods;
      assert.deepEqual(summary[scenario][term],totals);
      requestSizes.push(bytes(slice));
    }
  }
  assert.throws(() => getRoomPeriodPlan('all','year'), /scenario and semester/);
  console.log('Rooms fixture bytes:', bytes(oldRooms), 'before;', bytes(register), 'register;',
    Math.min(...requestSizes), 'to', Math.max(...requestSizes), 'on demand;', bytes(summary), 'summary');

  const section = (state,term,subject) => state.semesters[term].find(entry=>entry.id===subject);
  const gradeSixEnglish = (state,term) => section(state,term,'English').groups
    .find(group=>group.grade===6&&group.name==='1');
  const original = schoolYearState_(2026,saved);
  const row = gradeSixEnglish(original,'S1').row;
  const changed = {...saved,[schoolYearSectionKey_(2026,'S1','English')]:JSON.stringify({[row]:['staff:1']})};
  assert.deepEqual(gradeSixEnglish(schoolYearState_(2027,changed),'S1').assigned,['staff:1']);
  assert.deepEqual(gradeSixEnglish(schoolYearState_(2027,changed),'S2').assigned,gradeSixEnglish(original,'S2').assigned);
  changed[schoolYearSectionKey_(2027,'S1','English')]=JSON.stringify({[row]:['staff:2']});
  assert.deepEqual(gradeSixEnglish(schoolYearState_(2027,changed),'S1').assigned,['staff:2']);
  assert.deepEqual(gradeSixEnglish(schoolYearState_(2026,changed),'S1').assigned,['staff:1']);
  const next = schoolYearState_(2027,saved);
  for (const term of ['S1','S2']) {
    const groups = (subject,grade) => section(next,term,subject).groups.filter(group=>group.grade===grade);
    assert.equal(groups('Visual Art',6).filter(group=>group.name==='6').length,1);
    assert.deepEqual(groups('Visual Art',7).filter(group=>/^6[12]$/.test(group.name)).map(group=>group.name),['61','62']);
    assert.deepEqual(groups('PE',8).filter(group=>/^6[12]$/.test(group.name)).map(group=>group.name),['61','62']);
    for (const subject of ['Drama','Music']) {
      const name = (term==='S1'?'1':'2')+'6';
      assert.equal(groups(subject,7).find(group=>group.name===name).periods,2);
    }
    assert.equal(groups(term==='S1'?'Design/Digital Technology':'Social Studies English',6)
      .find(group=>group.name==='6').periods,3);
  }

  saved.testActor='editor@bayanschool.edu.bh';
  const planningInput = {subject:'Common Planning Time',mode:'group',name:'Science Planning',
    requestId:'00000000-0000-4000-8000-000000000001',terms:['S1'],periods:2,members:['staff:1','staff:2','staff:1']};
  const planningRows = (state,term) => state.semesters[term].find(section =>
    section.id === planningInput.subject).groups.filter(group => group.workingAllocation);
  const createdPlanning = addWorkingAllocation(2027, planningInput);
  const [planning] = planningRows(createdPlanning,'S1');
  assert.deepEqual(planning.assigned,['staff:1','staff:2']);
  assert.equal(planning.periods,2);
  assert.equal(planningRows(createdPlanning,'S2').length,0);
  const hiddenPlanning=setPlanningGroupRemoved(2027,'S1',planningInput.subject,planning.row,true);
  assert.equal(planningRows(hiddenPlanning,'S1').length,0);
  assert.deepEqual(hiddenPlanning.removedPlanning.S1[0].group.assigned,planning.assigned);
  assert.deepEqual(planningRows(setPlanningGroupRemoved(2027,'S1',planningInput.subject,planning.row,false),'S1')[0],planning);
  const railSection=term=>schoolYearState_(2027,saved).semesters[term].find(section=>section.id==='RAIL');
  const rail=railSection('S1').groups[0];
  const railEdit={semester:'S1',section:'RAIL',row:rail.row,grade:0,name:rail.name};
  saveAllocationYear(2027,[{...railEdit,previous:rail.assigned,teacher:'staff:1',remove:''}]);
  const railCopy=copySemesterOneAllocations(2027,'RAIL',null);
  assert.equal(railCopy.copied,1);
  assert.throws(()=>copySemesterOneAllocations(2027,'RAIL','stale'),/changed after preview/);
  assert.equal(copySemesterOneAllocations(2027,'RAIL',railCopy.token).copied,1);
  assert.deepEqual(railSection('S2').groups[0].assigned,railSection('S1').groups[0].assigned);
  assert.equal(planningRows(schoolYearState_(2026,saved),'S1').length,0);
  assert.equal(planningRows(addWorkingAllocation(2027,planningInput),'S1').length,1);
  assert.deepEqual(saveAllocationYear(2027,[{semester:'S1',section:planningInput.subject,row:planning.row,
    grade:0,name:planning.name,previous:planning.assigned,teacher:'staff:3',remove:''}])[0].assigned,
    ['staff:1','staff:2','staff:3']);
  const individualPlanning = addWorkingAllocation(2027,{...planningInput,mode:'individuals',
    requestId:'00000000-0000-4000-8000-000000000002',terms:['S2']});
  assert.equal(planningRows(individualPlanning,'S2').length,2);
  assert.ok(planningRows(individualPlanning,'S2').every(group => group.assigned.length === 1));
  assert.equal(workingScheduleEntries_(2027,'S1',saved,[]).pending.length,0);
  setWorkingAllocationPlacement(2027,'S1',planningInput.subject,planning.row,'manual','together');
  const shared = workingScheduleEntries_(2027,'S1',saved,[]).pending;
  assert.equal(shared.length,2);
  assert.ok(shared.every(entry => entry.teachers.length === 3));
  const setupPlanning = defaultScheduleSetup_();
  const occupied = {id:'test-lesson',title:'English',type:'class',groups:['Grade 6 1'],
    teachers:[shared[0].teachers[0]],length:1,preference:'any',day:0,start:'p1',locked:true};
  const scheduledPlanning = placeScheduleBlocks_({setup:setupPlanning,entries:[occupied,...shared]},false).entries;
  assert.ok(scheduledPlanning.slice(1).every(entry => entry.day !== null && !(entry.day === 0 && entry.start === 'p1')));
  assert.equal(workingScheduleEntries_(2027,'S1',saved,scheduledPlanning).pending.length,0);
  const blockedPlanning = setupPlanning.days.flatMap(day =>
    schedulePeriods_(setupPlanning,day).map(slot => day.weekday + ':' + slot.id));
  const unavailable = new Map([[shared[0].teachers[0],new Set(blockedPlanning)]]);
  assert.ok(placeScheduleBlocks_({setup:setupPlanning,entries:shared},false,new Map(),new Map(),unavailable)
    .entries.every(entry => entry.day === null));
  setWorkingAllocationPlacement(2027,'S1',planningInput.subject,planning.row,'together','individual');
  const separate = workingScheduleEntries_(2027,'S1',saved,[]).pending;
  assert.equal(separate.length,6);
  assert.ok(separate.every(entry => entry.teachers.length === 1));
  assert.equal(workingScheduleEntries_(2027,'S2',saved,[]).pending.length,0);
  const planningDraftKey = scheduleDraftKey_(2027,'S1');
  Object.assign(saved,scheduleDraftWrites_(planningDraftKey,{setup:setupPlanning,entries:scheduledPlanning},'before-rename'));
  renameWorkingAllocation(2027,'S1',planningInput.subject,planning.row,planning.name,'Science Collaboration');
  const [renamed] = planningRows(schoolYearState_(2027,saved),'S1');
  assert.equal(renamed.name,'Science Collaboration');
  assert.equal(renamed.periods,planning.periods);
  assert.deepEqual(renamed.assigned,['staff:1','staff:2','staff:3']);
  const renamedDraft = readScheduleDraft_(saved,planningDraftKey);
  assert.deepEqual(renamedDraft.entries.map(({title,...entry}) => entry),
    scheduledPlanning.map(({title,...entry}) => entry));
  assert.ok(renamedDraft.entries.slice(1).every(entry => entry.title.includes('Science Collaboration')));
  assert.throws(() => renameWorkingAllocation(2027,'S1',planningInput.subject,planning.row,planning.name,'Stale'),/changed elsewhere/);
  const historical = schoolYearState_(2026,saved).semesters.S1.find(section => section.id === 'RAIL').groups[0];
  const historicalKey = scheduleDraftKey_(2026,'S1');
  const historicalBlocks = masterSemesterOne_(setupPlanning).filter(entry =>
    ['RAIL','Common Planning Time'].includes(entry.title));
  Object.assign(saved,scheduleDraftWrites_(historicalKey,{setup:setupPlanning,entries:historicalBlocks},'historical-before'));
  renameWorkingAllocation(2026,'S1','RAIL',historical.row,historical.name,'Historical RAIL');
  assert.deepEqual(schoolYearState_(2026,saved).semesters.S1.find(section => section.id === 'RAIL').groups[0],
    {...historical,name:'Historical RAIL'});
  const planningSection = schoolYearState_(2026,saved).semesters.S1.find(section => section.id === 'Common Planning Time');
  const [olderPlanning] = planningSection.groups;
  const editPlanning = (previous,teacher,remove) => saveAllocationYear(2026,[{
    semester:'S1',section:planningSection.id,row:olderPlanning.row,grade:0,name:olderPlanning.name,
    previous,teacher,remove
  }])[0].assigned;
  const initialPlanningStaff=olderPlanning.assigned;
  const addedPlanningStaff=editPlanning(initialPlanningStaff,'staff:1','');
  assert.deepEqual(addedPlanningStaff,[...initialPlanningStaff,'staff:1']);
  assert.deepEqual(editPlanning(addedPlanningStaff,'','staff:1'),initialPlanningStaff);
  renameWorkingAllocation(2026,'S1',planningSection.id,olderPlanning.row,olderPlanning.name,'Historical Shared Planning');
  const relabelled = readScheduleDraft_(saved,historicalKey).entries;
  assert.equal(relabelled.filter(entry => entry.title.includes('Historical RAIL')).length,2);
  assert.equal(relabelled.filter(entry => entry.title.includes('Historical Shared Planning') && entry.teachers.length === 2).length,2);
  assert.deepEqual(relabelled.map(({title,planningSource,...entry}) => entry),
    historicalBlocks.map(({title,...entry}) => entry));
  renameWorkingAllocation(2026,'S1','RAIL',historical.row,'Historical RAIL',historical.name);
  assert.equal(readScheduleDraft_(saved,historicalKey).entries.filter(entry => entry.title === 'RAIL').length,2);
  const manualBlock = {...historicalBlocks[0],id:'older-manual-rail',title:'Literacy support',roomId:'m10',locked:true};
  Object.assign(saved,scheduleDraftWrites_(historicalKey,{setup:setupPlanning,entries:[manualBlock]},'manual-before'));
  const manualLinks = getWorkingTimetableLinks(2026,'S1','RAIL',historical.row);
  assert.equal(manualLinks.blocks[0].matched,false);
  assert.throws(() => linkWorkingTimetableBlocks(2026,'S1','RAIL',historical.row,'stale',[manualBlock.id]),/changed/);
  assert.equal(linkWorkingTimetableBlocks(2026,'S1','RAIL',historical.row,manualLinks.revision,[manualBlock.id]),1);
  renameWorkingAllocation(2026,'S1','RAIL',historical.row,historical.name,'Named Literacy');
  const [linkedManual] = readScheduleDraft_(saved,historicalKey).entries;
  assert.equal(linkedManual.title,'Literacy support · Named Literacy');
  const {title:manualTitle,planningSource:manualSource,...manualPlacement} = linkedManual;
  assert.deepEqual({...manualPlacement,title:manualBlock.title},manualBlock);
  delete saved[workingNameKey_(2026,'S1','RAIL',historical.row)];
  delete saved[workingNameKey_(2026,'S1',planningSection.id,olderPlanning.row)];
  for (const key of Object.keys(saved)) if (key === historicalKey || key.startsWith(historicalKey + '|')) delete saved[key];
  delete saved[workingNameKey_(2027,'S1',planningInput.subject,planning.row)];
  for (const key of Object.keys(saved)) if (key === planningDraftKey || key.startsWith(planningDraftKey + '|')) delete saved[key];
  delete saved[workingPlacementKey_(2027,'S1',planning.row)];
  delete saved['AY-working-group|2027|' + planningInput.requestId];
  delete saved['AY-working-group|2027|00000000-0000-4000-8000-000000000002'];
  delete saved[schoolYearSectionKey_(2027,'S1',planningInput.subject)];
  saved['AY-link|2028']='true';
  saved['AY-link|2029']='true';
  const roomGroup='S1|English|6|1';
  const baseRoom=roomRegistry_(saved).assignments[2028][roomGroup];
  assert.equal(baseRoom,'m10');
  saveRoomAssignment('2028',roomGroup,'m11',baseRoom);
  saveRoomAssignment('2029',roomGroup,'m12',baseRoom);
  assert.throws(()=>saveRoomAssignment('2028',roomGroup,'m13',baseRoom),/changed this assignment/);
  assert.equal(getRoomPeriodPlan('2028','S1').assignments[2028][roomGroup],'m11');
  assert.equal(getRoomPeriodPlan('2029','S1').assignments[2029][roomGroup],'m12');
  assert.equal(getRoomPeriodPlan('current','S1').assignments.current[roomGroup],'m10');
  assert.equal(getRoomPeriodPlan('2027','S2').assignments[2027]['S2|Science|8|6'],'m4');
  const allocationRoom=(year)=>getScheduleDraft(year,'S1').catalog.subjects.find(c=>c.id==='English')
    .groups.find(g=>g.label==='Grade 6 1').room;
  assert.equal(allocationRoom(2028),'m11');
  assert.equal(allocationRoom(2029),'m12');
  const staffingRoom=(year)=>JSON.parse(getStaffingPlanningData(year)).terms.S1.groups
    .find(g=>g.subject==='English'&&g.grade===6&&g.name==='1').room;
  assert.equal(staffingRoom(2028),'m11');
  assert.equal(staffingRoom(2029),'m12');
  saveAnalyticsInput('blocked|2028|S1|m11',['0:p2'],null);
  assert.deepEqual(getRoomPeriodPlan('2028','S1').inputs['blocked|2028|S1|m11'],['0:p2']);
  assert.equal(getRoomPeriodPlan('2029','S1').inputs['blocked|2029|S1|m11'],undefined);
  saveAnalyticsInput('blocked|2028|S2|m4',null,['0:p1']);
  assert.equal(roomYearSetting_(saved,'blocked|2028|S2|m4'),null);
  assert.deepEqual(roomYearSetting_(saved,'blocked|2027|S2|m4'),['0:p1']);
  saveAnalyticsInput('size|2028|'+roomGroup,{count:17,source:'actual'},null);
  assert.equal(getRoomPeriodPlan('2028','S1').scenarios[2028].S1.find(g=>g.id===roomGroup).seats,17);
  assert.notEqual(getRoomPeriodPlan('2029','S1').scenarios[2029].S1.find(g=>g.id===roomGroup).seats,17);
  delete saved['AY-link|2028'];
  delete saved['AY-link|2029'];

  const originalRoomPlanGroups = roomPlanGroups_;
  const roomCalls = [];
  roomPlanGroups_ = (scenario,term,...args) => {
    roomCalls.push([scenario,term]);
    return originalRoomPlanGroups(scenario,term,...args);
  };
  const analysis = JSON.parse(getScheduleAnalysis('S2'));
  assert.equal(analysis.term,'S2');
  assert.deepEqual(roomCalls,[['current','S2'],['current','S2'],['all','S2']]);
  for (const { scenario, targets, roomEvents } of analysis.drafts) {
    assert.equal(JSON.stringify(targets),JSON.stringify(oldRooms.scenarios[scenario].S2));
    assert.equal(JSON.stringify(roomEvents),JSON.stringify(oldRooms.drafts[scenario].S2.events));
  }
  roomPlanGroups_ = originalRoomPlanGroups;

  for (const [name,args] of [
    ['saveAllocationYear',[2026,[]]],
    ['saveStudentPlanning',[2026,316,[],null]],
    ['saveRoomResource',[{}]],
    ['saveScheduleDraft',[2026,'S1',{}]],
    ['updateAllocationYearDirectory',[2026,{}]],
    ['saveStaffDutyExemptions',[2026,'staff:1',{}]]
  ]) {
    for (const email of ['', 'person@outside.example']) {
      saved.testActor=email;
      assert.throws(()=>globalThis[name](...args),/school account to edit/i);
    }
  }
  saved.testActor='STAFF@BAYANSCHOOL.EDU.BH';
  assert.doesNotThrow(()=>requireSchoolPlannerEditor_());
  assert.throws(()=>inspectPortalPropertyStorage_(),/project owner/);
  const concurrentPlan=schoolYearState_(2026,saved);
  const english=section(concurrentPlan,'S1','English');
  const [firstGroup,secondGroup]=english.groups;
  const change=({row,name,grade,assigned},teacher)=>({
    row,name,grade,teacher,semester:'S1',section:'English',previous:assigned
  });
  const firstReplacement=english.teachers.find(id=>!firstGroup.assigned.includes(id));
  const secondReplacement=english.teachers.find(id=>!secondGroup.assigned.includes(id));
  assert.ok(firstReplacement&&secondReplacement);
  assert.deepEqual(saveAllocationYear(2026,[change(firstGroup,firstReplacement)])[0].assigned,[firstReplacement]);
  saved.testActor='second.editor@bayanschool.edu.bh';
  assert.match(saveAllocationYear(2026,[change(firstGroup,secondReplacement)])[0].error,/changed elsewhere/);
  assert.deepEqual(saveAllocationYear(2026,[change(secondGroup,secondReplacement)])[0].assigned,[secondReplacement]);
  const reloaded=getAllocationYear(2026);
  // An edit to the roster and Students record feeds the same planning catalog and rooms.
  const enrollmentBefore=getStudentPlanning(2026);
  const counts=enrollmentBefore.grades.flatMap(({grade,sections})=>sections.map(([number,count])=>
    [grade,number,number===1&&[6,7].includes(grade)?21:count]));
  saveStudentPlanning(2026,{total:316,grades:{6:null,7:null,8:null},classes:{6:null,7:null,8:null}},counts,enrollmentBefore);
  const staffing=JSON.parse(getStaffingPlanningData(2026));
  const catalog=getScheduleDraft(2026,'S1').catalog;
  const catalogGroup=(subject,label)=>catalog.subjects.find(course=>course.id===subject).groups.find(group=>group.label===label);
  const staffingGroup=(subject,grade,name)=>staffing.terms.S1.groups.find(group=>
    group.subject===subject&&group.grade===grade&&group.name===name);
  assert.deepEqual(catalogGroup('English','Grade 6 1').assigned,[firstReplacement]);
  assert.deepEqual(staffingGroup('English',6,'1').assigned,[firstReplacement]);
  assert.equal(catalogGroup('English','Grade 6 1').room,'m10');
  assert.equal(catalogGroup('English','Grade 6 1').seats,21);
  assert.equal(staffingGroup('English',6,'1').seats,21);
  assert.equal(catalogGroup('Visual Art','Grade 6 1').seats,21);
  assert.equal(catalogGroup('PE','Grade 7 1A').seats,11);
  assert.equal(staffingGroup('PE',7,'11').seats,11);
  assert.equal(roomPlanGroups_('current','S1',saved).find(group=>group.subject==='PE'&&
    group.grade===7&&group.name==='1A').seatSource,'split enrollment');
  assert.equal(catalogGroup('Maths Enriched','Grade 8 1A').seats,null);

  assert.deepEqual(section(reloaded,'S1','English').groups.slice(0,2).map(group=>group.assigned),
    [[firstReplacement],[secondReplacement]]);
  assert.deepEqual(section(reloaded,'S2','English'),section(concurrentPlan,'S2','English'));
  delete saved[schoolYearSectionKey_(2026,'S1','English')];
  delete saved.testActor;

  saved['COVER_PORTAL_STORE']=JSON.stringify({editors:['cover@example.test']});
  const baseline={teacher:4,subjectLeader:3};
  assert.throws(()=>saveCoverDeficitLeaveTypes(['annual'],baseline),/school account/);
  saved.testActor='other@example.test';
  assert.throws(()=>saveCoverDeficitLeaveTypes(['annual'],baseline),/Cover edit access/);
  assert.equal(saved['COVER-deficit-policy'],undefined);
  saved.testActor='COVER@example.test';
  assert.deepEqual(saveCoverDeficitLeaveTypes(['annual'],baseline).included,['annual']);

  const draftKey=scheduleDraftKey_(2026,'S2');
  const longDraft={setup:defaultScheduleSetup_(),entries:[],notes:"a".repeat(3000)};
  const headerLength=JSON.stringify(longDraft).indexOf(longDraft.notes);
  longDraft.notes="a".repeat(2199-headerLength)+"😀"+"ب".repeat(9000);
  const chunks=scheduleDraftWrites_(draftKey,longDraft,'test-revision');
  assert.doesNotMatch(chunks[draftKey+"|0"],/[\uD800-\uDBFF]$/u);
  assert.deepEqual(readScheduleDraft_(chunks,draftKey),{revision:'test-revision',...longDraft});
  const compressed=scheduleDraftWrites_(draftKey,longDraft,'compressed-revision',true);
  assert.match(compressed[draftKey+"|0"],/^gzip:/);
  assert.ok(Number(compressed[draftKey+"|count"])<Number(chunks[draftKey+"|count"]));
  assert.deepEqual(readScheduleDraft_(compressed,draftKey),{revision:'compressed-revision',...longDraft});
  const damaged={...chunks};
  delete damaged[draftKey+"|1"];
  assert.throws(()=>readScheduleDraft_(damaged,draftKey),/draft is incomplete/);
  const fullSetup=defaultScheduleSetup_();
  const fullDraft={setup:fullSetup,entries:masterSemesterOne_(fullSetup)};
  const cost = values => Object.entries(values).reduce((sum,[key,value])=>sum+byteLength(key)+byteLength(value),0);
  const sizes=[false,true].map(useCompression=>{
    let total=0;
    for(let year=2026;year<=2031;year++)for(const term of ['S1','S2']){
      const key=scheduleDraftKey_(year,term);
      const properties=scheduleDraftWrites_(key,fullDraft,'fixture',useCompression);
      total+=cost(properties);
      assert.deepEqual(readScheduleDraft_(properties,key),{revision:'fixture',...fullDraft});
    }
    return total;
  });
  assert.ok(sizes[1]<sizes[0]*0.25);
  console.log('Twelve full-size timetable fixtures:',sizes[0],'bytes plain;',sizes[1],'bytes compressed.');
  const shortened=scheduleDraftWrites_(draftKey,{setup:longDraft.setup,entries:[]},'short');
  const deleted=[];
  removeSupersededScheduleDraftChunks_({deleteProperty:key=>deleted.push(key)},chunks,shortened,draftKey);
  assert.equal(deleted.length,Number(chunks[draftKey+"|count"])-Number(shortened[draftKey+"|count"]));
  assert.throws(()=>rebuildContingencyLifeSkills(),/project owner/);

  let queried;
  coverSourceForDate_ = (semester,date) => {
    queried=[semester,date];
    return {roster:[['absent'],['helper']],timetable:[
      ['absent','6/1','Sunday',1,'Class'],['absent','7/2','Monday',1,'Class']
    ]};
  };
  readCoverPlan_ = input => input;
  for (const date of ['2026-12-06','2026-12-07','2026-12-10']) {
    const plan = webCoverPlan_({date,semester:2,absences:[[date,'absent',1]]});
    assert.deepEqual(queried,[2,date]);
    assert.equal(plan.week,'2026-12-06');
    assert.equal(plan.date,date);
  }
  assert.throws(() => webCoverPlan_({date:'2026-12-11',semester:2}), /Sunday to Thursday/);
  assert.throws(() => webCoverPlan_({date:'2026-12-07',semester:2,absences:[['2026-12-06','absent',1]]}),
    /selected cover date/);
  reviewWorkflowAccess_ = () => ({store:{getProperties:()=>saved},admin:true});
  const credits=[
    {id:'leave',staff:PUBLISHED_COVER_STAFF_IDS[0],units:6,kind:'leave'},
    {id:'leave',staff:PUBLISHED_COVER_STAFF_IDS[0],units:6,kind:'leave'},
    {id:'cover',staff:'staff:0',units:-2,kind:'cover'},
    {id:'duty',staff:PUBLISHED_COVER_STAFF_IDS[0],units:-1,kind:'duty'},
    {id:'other',staff:'staff:1',units:20,kind:'leave'}
  ];
  credits.forEach((entry,index)=>saved['REVIEW-credit|test'+index]=JSON.stringify(entry));
  assert.deepEqual(getTeacherProfileBalance('2026','staff:0'),
    {leave:3,cover:1,duty:0.5,deficit:1.5,surplus:0,hasActivity:true});
  assert.equal(getTeacherProfileBalance(2026,'staff:2').hasActivity,false);
  assert.throws(()=>getTeacherProfileBalance(2026,'missing'),/Choose a teacher/);
  reviewWorkflowAccess_ = () => ({admin:false});
  assert.deepEqual(getTeacherProfileBalance(2026,'staff:0'),{restricted:true});
  console.log('Teacher profile balance, identity mapping and access checks passed.');
  console.log('Rooms, semester isolation, inheritance, split and rotation, and Cover date checks passed.');
`, context);
