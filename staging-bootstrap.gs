function requireStagingPilotAccess_() {
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  if (!/^[^@]+@bayanschool\.edu\.bh$/.test(email)) throw new Error('Sign in with your Bayan school account.');
  if (email === Session.getEffectiveUser().getEmail().trim().toLowerCase()) return;
  const raw = PropertiesService.getScriptProperties().getProperty('STAGING|pilot-users');
  const members = JSON.parse(raw || '[]');
  if (!Array.isArray(members) || !members.includes(email)) throw new Error('This account is not on the staging tester list.');
}

function stagingHome_() {
  const output = HtmlService.createHtmlOutputFromFile('Index');
  const props = PropertiesService.getScriptProperties();
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  const admins = JSON.parse(props.getProperty('OBSERVATION|STUDIO_ACCESS') || '{"users":[]}').users;
  if (!email || !admins.some(member => member.email === email && member.role === 'administrator')) return output;
  const drive = 'https://drive.google.com/drive/folders/';
  const sheets = 'https://docs.google.com/spreadsheets/d/';
  const entries = [
    ['Main staging folder', drive, props.getProperty('STAGING|root')],
    ['Cover workbook', sheets, props.getProperty('STAGING|cover')],
    ['Observation index', sheets, props.getProperty('STAGING|observation-index')],
    ['Private observation records', drive, props.getProperty('STAGING|observation-records')],
    ['Test uploads', drive, props.getProperty('STAGING|uploads')]
  ];
  const links = entries.filter(([, , id]) => /^[\w-]+$/.test(id || '')).map(([label, base, id]) =>
    '<li><a href="' + base + id + '" target="_blank" rel="noopener noreferrer">' + label + '</a></li>');
  if (!links.length) return output;
  const home = '<div id="site-home-content"></div>';
  return output.setContent(output.getContent().replace(home,
    home + '<section class="site-card" style="margin-top:16px"><h2>Staging storage</h2><ul>' +
      links.join('') + '</ul></section>'));
}

// Install only in the dedicated staging project. Run from the Apps Script editor.
function provisionPeriodicTableStaging() {
  const stagingProject = '1Qt7wQ6SacgqTHFTQKbd4LcmUeGermcYm_CKrgpeQ5mPeNpkf1b4qYiSn';
  if (ScriptApp.getScriptId() !== stagingProject) throw new Error('This setup is only for The Periodic Table - Staging.');
  const owner = Session.getActiveUser().getEmail().trim().toLowerCase();
  if (!/^[^@]+@bayanschool\.edu\.bh$/.test(owner) || owner !== Session.getEffectiveUser().getEmail().toLowerCase()) {
    throw new Error('Run staging setup from the editor using its Bayan school owner account.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties();
    function resource(key, create) {
      const existing = store.getProperty(key);
      if (existing) return existing;
      const id = create();
      store.setProperty(key, id);
      return id;
    }
    const rootId = resource('STAGING|root', () => DriveApp.createFolder('Periodic Table staging - synthetic data').getId());
    const root = DriveApp.getFolderById(rootId);
    const recordsId = resource('STAGING|observation-records', () => root.createFolder('Private observation records').getId());
    const observationIndex = resource('STAGING|observation-index', () => {
      const index = SpreadsheetApp.create('Periodic Table staging - observation index');
      const visits = index.getSheets()[0].setName('Visits');
      visits.appendRow(['VISIT_ID', 'RECORD_FILE_ID', 'SUMMARY_JSON', 'DISPLAY_JSON']);
      DriveApp.getFileById(index.getId()).moveTo(root);
      return index.getId();
    });
    const registryId = resource('STAGING|observation-registry', () => DriveApp.getFolderById(recordsId)
      .createFile('studio-teachers.json', JSON.stringify({revision:1, teachers:[
        {id:'staging-middle',name:'Staging Middle Teacher',schoolDivision:'Middle'},
        {id:'staging-elementary',name:'Staging Elementary Teacher',schoolDivision:'Elementary'}
      ]}), MimeType.PLAIN_TEXT).getId());
    const coverId = resource('STAGING|cover', () => {
      const book = SpreadsheetApp.create('Periodic Table staging - Cover');
      DriveApp.getFileById(book.getId()).moveTo(root);
      return book.getId();
    });
    const uploadFolder = resource('STAGING|uploads', () => root.createFolder('Synthetic document and photo uploads').getId());
    store.setProperties({
      'SCHEDULE-storage-format':'gzip',
      'OBSERVATION|TBO_INDEX':observationIndex,
      'OBSERVATION|TBO_DOMAIN':'bayanschool.edu.bh',
      'OBSERVATION|TBO_OWNER':owner,
      'OBSERVATION|TBO_FOLDER':recordsId,
      'OBSERVATION|STUDIO_TEACHERS_FILE':registryId,
      'OBSERVATION|STUDIO-PEOPLE-LINK|staff:0':'staging-middle',
      'OBSERVATION|STUDIO-PEOPLE-LINK|staff:1':'staging-elementary',
      'COVER_PORTAL_STORE':JSON.stringify({id:coverId,editors:[owner]})
    });
    if (!store.getProperty('OBSERVATION|STUDIO_ACCESS')) {
      store.setProperty('OBSERVATION|STUDIO_ACCESS',JSON.stringify({
        revision:1,users:[{email:owner,role:'administrator'}]
      }));
    }
    if (typeof PUBLISHED_COVER_STAFF_IDS !== 'undefined' && !store.getProperty('STAGING|cover-seeded')) {
      const book = SpreadsheetApp.openById(coverId);
      for (const [name,header] of Object.entries(COVER_SHEETS)) {
        const sheet = book.getSheetByName(name) || book.insertSheet(name);
        if (!sheet.getLastRow()) writeRows_(sheet,1,[header]);
      }
      const teachers = book.getSheetByName('Teachers');
      const rows = PUBLISHED_COVER_STAFF_IDS.map((id,index)=>[
        id,PUBLISHED_TIMETABLE[0][index],['English','Science','Maths'][index%3],'Regular',24,24,'Synthetic staging roster'
      ]);
      writeRows_(teachers,2,rows);
      store.setProperty('STAGING|cover-seeded','true');
    }
    if (typeof COVER_SHEETS !== 'undefined') {
      const settings = SpreadsheetApp.openById(coverId).getSheetByName('Cover setup');
      if (settings.getLastRow() < 3) writeRows_(settings,2,[
        ['Target week','',''],['Semester',1,'Synthetic staging fixture']
      ]);
    }
    console.log('Private staging stores are ready. Upload folder ID: '+uploadFolder);
  } finally {
    lock.releaseLock();
  }
}

function stagingUploadFolder_() {
  if (ScriptApp.getScriptId() !== '1Qt7wQ6SacgqTHFTQKbd4LcmUeGermcYm_CKrgpeQ5mPeNpkf1b4qYiSn') {
    throw new Error('Staging uploads cannot run in another Apps Script project.');
  }
  const folder = PropertiesService.getScriptProperties().getProperty('STAGING|uploads');
  if (!folder) throw new Error('Run staging setup before uploading synthetic files.');
  return folder;
}

function blockStagingMail_() {
  throw new Error('Email invitations are disabled in staging. Copy the synthetic observation link to test it.');
}

function checkPeriodicTableStaging() {
  provisionPeriodicTableStaging();
  const store = PropertiesService.getScriptProperties();
  const check = (label,value) => {
    if (!value) throw new Error('Staging check failed: '+label);
    console.log('Passed: '+label);
  };
  const plan = getAllocationYear(2026);
  check('allocation matrix has both semesters',plan.semesters.S1.length && plan.semesters.S2.length);
  check('rooms and student planning read their staging stores',getRoomRegister().rooms.length &&
    getStudentPlanning(2026).grades.length===3);
  check('staffing can read and calculate the current year',JSON.parse(getStaffingPlanningData(2026)).active);
  const draft = getScheduleDraft(2026,'S1');
  const fixture = masterSemesterOne_(draft.setup);
  const saved = saveScheduleDraft(2026,'S1',{revision:draft.revision,setup:draft.setup,entries:fixture});
  const reloaded = getScheduleDraft(2026,'S1');
  check('full timetable draft saves and reloads',reloaded.revision===saved.revision &&
    reloaded.entries.length===fixture.length);
  check('compressed timetable uses actual Apps Script Properties',store.getProperty('SCHEDULE|2026|S1|0').startsWith('gzip:'));
  check('analysis reads the saved timetable',JSON.parse(getScheduleAnalysis('S1')).drafts[0].revision===saved.revision);
  check('private Cover workbook can be loaded',loadPlannerCover().teachers.length===PUBLISHED_COVER_STAFF_IDS.length);
  check('duties can be read',Boolean(getBreakDutyTimetable(2026).slots.S1));
  check('private leave review is available',getReviewWorkflow().admin===true);
  const preview = rpc({path:'preview-access',body:{section:'Middle'}});
  check('Observation preview can open',preview.ok===true);
}

function checkPeriodicTableStagingUploads() {
  stagingUploadFolder_();
  return testPeriodicUploads_();
}

function checkPeriodicTableStagingDutyCover() {
  stagingUploadFolder_();
  openCoverWorkbook_();
  const store=PropertiesService.getScriptProperties();
  const year=2026, term='S1', date='2026-12-14';
  const absent='staff:0', indoor='staff:1', first='staff:2', second='staff:3';
  const visible=new Set([absent,indoor,first,second]);
  const changes={};
  for(const person of schoolYearState_(year,store.getProperties()).teachers){
    changes['DUTY-rule|'+year+'|'+person.id]=JSON.stringify(visible.has(person.id)?
      (person.id===indoor?{insideOnly:true}:{maxDuties:1}):{excluded:true});
  }
  for(const [subject,row,name,setting] of [[BREAK_DUTY_ID,3,'Staging outdoor test','outside'],
    [BREAK_DUTY_ID,4,'Staging second break test','outside'],['End of Day Duty',2,'Staging pickup test','outside']]){
    const sectionKey=schoolYearSectionKey_(year,term,subject);
    changes[sectionKey]=JSON.stringify({...JSON.parse(changes[sectionKey]||store.getProperty(sectionKey)||'{}'),[row]:[absent]});
    changes[breakDutyLocationsKey_(year,term,subject)+'|'+row]=JSON.stringify([{id:'test',name,setting,teacher:absent}]);
  }
  changes['REVIEW-credit|staging-duty-test']=JSON.stringify({id:'staging-duty-test',staff:PUBLISHED_COVER_STAFF_IDS[3],
    date:'2026-12-14',sequence:1,units:2});
  const prior=Object.fromEntries(Object.keys(changes).map(key=>[key,store.getProperty(key)]));
  try {
    store.setProperties(changes);
    const setup=defaultScheduleSetup_();
    let checked=0;
    for(const day of setup.days){
      const count=day.weekday===4?6:8;
      const windows=dutyAbsenceWindows_(setup,day);
      for(let mask=0;mask<2**count;mask++){
        const periods=new Set(Array.from({length:count},(_,i)=>i+1).filter(n=>mask&(1<<(n-1))));
        const expected=[periods.has(2)&&periods.has(3),periods.has(5)&&periods.has(6),false];
        const actual=['Break 1','Break 2','Pickup'].map(slot=>dutyTimeMissed_(periods,windows.get(slot)));
        if(actual.some((value,i)=>value!==expected[i]))throw new Error('Unexpected duty for day '+day.weekday+', mask '+mask);
        checked++;
      }
      if(!['Break 1','Break 2','Pickup'].every(slot=>dutyTimeMissed_(new Set(['']),windows.get(slot))))
        throw new Error('All-day absence missed a duty on day '+day.weekday);
      checked++;
    }
    console.log('Passed all '+checked+' bell-schedule combinations across five days.');
    const cases=[[[2,3,4,5],['Break 1']],[[5,6],['Break 2']],[[2,3,5,6],['Break 1','Break 2']],
      [[2,5],[]],[[''],['Break 1','Break 2','Pickup']]];
    for(const mode of ['productive','deficit']){
      for(const [periods,expected] of cases){
        const result=previewPlannerCover({date,semester:1,mode,absences:periods.map(period=>[date,PUBLISHED_COVER_STAFF_IDS[0],period])});
        const duties=result.duties, slots=duties.map(row=>row.slot.split(' · ')[1]);
        const filled=duties.filter(row=>row.teacherId);
        if(JSON.stringify(slots)!==JSON.stringify(expected)||duties.some(row=>row.date!==date||row.teacherId===indoor)||
          filled.length!==Math.min(2,duties.length)||new Set(filled.map(row=>row.teacherId)).size!==filled.length||
          filled.length&&filled[0].teacherId!==(mode==='productive'?first:second))
          throw new Error('Unexpected '+mode+' cover for '+JSON.stringify(periods)+': '+JSON.stringify(duties));
        console.log(mode+' '+JSON.stringify(periods)+' → '+(slots.join(', ')||'no duties')+'; '+filled.length+' filled.');
      }
    }
    console.log('Both previews passed. No cover was confirmed.');
  } finally {
    for(const [key,value] of Object.entries(prior)){
      if(value===null)store.deleteProperty(key);
      else store.setProperty(key,value);
    }
  }
}

function checkPeriodicTableStagingDutyCredit() {
  stagingUploadFolder_();
  openCoverWorkbook_();
  const store=PropertiesService.getScriptProperties();
  const date='2026-12-14', year=2026, term='S1';
  const fixture='staging-duty-credit-'+Utilities.getUuid();
  const staff=PUBLISHED_COVER_STAFF_IDS;
  const roster=coverSheet_('Teachers');
  const leaderIndex=coverWorkbookRows_('Teachers').findIndex(row=>String(row[0])===staff[3]);
  if(leaderIndex<0)throw new Error('Missing staging teacher fixture.');
  const leaderCell=roster.getRange(leaderIndex+2,4), originalRole=leaderCell.getValue();
  const changes={'COVER-deficit-policy':JSON.stringify({baseline:{teacher:2,leader:3}})};
  const indoor='staff:1', outdoor='staff:2';
  for(const {id} of schoolYearState_(year,store.getProperties()).teachers){
    changes['DUTY-rule|'+year+'|'+id]=JSON.stringify(id===indoor?{insideOnly:true,maxDuties:2}:
      id===outdoor?{maxDuties:2}:{excluded:true});
  }
  for(const [subject,row] of [[BREAK_DUTY_ID,3],[BREAK_DUTY_ID,4],['End of Day Duty',2]]){
    const key=schoolYearSectionKey_(year,term,subject);
    changes[key]=JSON.stringify({...JSON.parse(changes[key]||store.getProperty(key)||'{}'),[row]:['staff:0','staff:4']});
    changes[breakDutyLocationsKey_(year,term,subject)+'|'+row]=JSON.stringify([
      {id:'out',name:'Staging outdoor '+row,setting:'outside',teacher:'staff:0'},
      {id:'in',name:'Staging indoor '+row,setting:'inside',teacher:'staff:4'}]);
  }
  const prior=Object.fromEntries(Object.keys(changes).map(key=>[key,store.getProperty(key)]));
  const expectError=(work,message)=>{
    try {work();} catch(error) {if(String(error.message).includes(message))return; throw error;}
    throw new Error('Expected rejection: '+message);
  };
  try {
    store.setProperties(changes);
    checkStagingLessonCreditPriority_(store,date,fixture);
    checkStagingLessonDailyCap_(store,date,fixture);
    leaderCell.setValue('Leader');
    SpreadsheetApp.flush();
    const before=staff.slice(2,4).map((_,i)=>getTeacherProfileBalance(year,'staff:'+(i+2)).duty);
    const priorityDate='2026-12-14';
    const priorityChanges={
      ['DUTY-rule|'+year+'|'+indoor]:JSON.stringify({maxDuties:2}),
      ['REVIEW-credit|staging-priority-'+fixture]:JSON.stringify({id:fixture,staff:staff[2],date:'2026-12-13',units:2,sequence:1}),
      ['REVIEW-credit|staging-other-'+fixture]:JSON.stringify({id:fixture+'-other',staff:staff[1],date:'2026-12-13',units:1,sequence:1})
    };
    const priorityPreview=()=>previewPlannerCover({date:priorityDate,semester:1,mode:'deficit',absences:[[priorityDate,staff[0],'']]})
      .duties.find(row=>row.slot==='Monday · Break 1');
    try {
      store.setProperties(priorityChanges);
      const staffBalance=()=>getTeacherProfileBalance(year,outdoor);
      const beforePriority=priorityPreview();
      if(staffBalance().deficit!==1||beforePriority?.teacherId!==outdoor)throw new Error('The initial deficit did not receive first priority.');
      const credit=(label,completed)=>recordReviewedDeficitEntry({kind:'duty',staff:staff[2],date,
        reference:fixture+'-priority-'+label,completedThisWeek:completed});
      credit('break',3);
      if(staffBalance().deficit!==0.5)throw new Error('The first duty did not reduce deficit by 0.5.');
      credit('pickup',4);
      const cleared=priorityPreview();
      if(staffBalance().deficit!==0||staffBalance().surplus!==0||cleared?.teacherId!==indoor)
        throw new Error('The cleared deficit still had priority.');
      credit('extra-break',5);
      const surplus=priorityPreview();
      if(staffBalance().deficit!==0||staffBalance().surplus!==0.5||surplus?.teacherId!==indoor)
        throw new Error('The third duty did not become surplus or restored priority.');
      console.log('Deficit priority passed: 1.0 → 0.5 → 0.0; competing 0.5 deficit then took priority; extra duty became +0.5 surplus.');
    } finally {
      store.setProperty('DUTY-rule|'+year+'|'+indoor,changes['DUTY-rule|'+year+'|'+indoor]);
      for(const key of store.getKeys())if(key.startsWith('REVIEW-credit|')&&key.includes(fixture))store.deleteProperty(key);
    }
    for(const [index,baseline,role] of [[2,2,'teacher'],[3,3,'subject leader']]){
      const record=(label,completed)=>recordReviewedDeficitEntry({kind:'duty',staff:staff[index],date,
        reference:fixture+'-'+label,completedThisWeek:completed});
      expectError(()=>record('break',baseline-1),'above the weekly baseline');
      expectError(()=>record('break',baseline),'above the weekly baseline');
      record('break',baseline+1);
      if(getTeacherProfileBalance(year,'staff:'+index).duty!==before[index-2]+0.5)throw new Error('Break credit was not 0.5.');
      expectError(()=>record('break',baseline+1),'already been recorded');
      expectError(()=>record('pickup',baseline+1),'All eligible extra duties');
      record('pickup',baseline+2);
      if(getTeacherProfileBalance(year,'staff:'+index).duty!==before[index-2]+1)throw new Error('Pickup credit was not 0.5.');
      expectError(()=>record('pickup',baseline+2),'already been recorded');
      console.log(role+' baseline '+baseline+': below and at baseline rejected; break +0.5, pickup +0.5, duplicates rejected.');
    }
    const absences=[0,4,5,6,7].map(index=>[date,staff[index],'']);
    for(const mode of ['productive','deficit']){
      const preview=previewPlannerCover({date,semester:1,mode,absences}), duties=preview.duties;
      const indoorRows=duties.filter(row=>row.teacherId===indoor), outdoorRows=duties.filter(row=>row.teacherId===outdoor);
      if(duties.length!==6||indoorRows.length!==2||outdoorRows.length!==2||indoorRows.some(row=>!row.location.startsWith('Staging indoor'))||
        duties.filter(row=>!row.teacherId).length!==2||preview.rows.length<10)throw new Error('Unexpected heavy-cover preview: '+JSON.stringify(duties));
      console.log(mode+': '+preview.rows.length+' lesson requests, 6 duty requests, 4 duty proposals and 2 unfilled. Indoor-only and both weekly caps held.');
    }
    console.log('Staging completion and heavy-cover checks passed. No cover confirmed.');
  } finally {
    leaderCell.setValue(originalRole);
    for(const [key,value] of Object.entries(prior)){
      if(value===null)store.deleteProperty(key);
      else store.setProperty(key,value);
    }
    for(const key of store.getKeys())if(key.startsWith('REVIEW-credit|duty|')&&key.includes(fixture))store.deleteProperty(key);
  }
}

function checkStagingLessonCreditPriority_(store,date,fixture) {
  const semester=1, absent=PUBLISHED_COVER_STAFF_IDS[0];
  const roster=new Map(coverSourceForDate_(semester,date).roster.map(row=>[String(row[0]),row[3]]));
  const base={date,semester,mode:'deficit'};
  const discovery=previewPlannerCover({...base,absences:[[date,absent,'']]});
  const index=discovery.candidates.findIndex(candidates=>candidates.filter(person=>roster.get(person.id)==='Regular').length>=2);
  if(index<0)throw new Error('No staging lesson has two eligible regular teachers.');
  const [teacher,rival]=discovery.candidates[index].filter(person=>roster.get(person.id)==='Regular');
  const period=discovery.rows[index][1];
  const input={...base,absences:[[date,absent,period]],exclude:[...roster.keys()].filter(id=>![teacher.id,rival.id,absent].includes(id))};
  const seed=(person,units)=>{
    const id=fixture+'-lesson-seed-'+person.id;
    store.setProperty('REVIEW-credit|'+id,JSON.stringify({id,staff:person.id,date:'2026-12-13',units,sequence:1}));
  };
  const preview=(expected,hasPriority)=>{
    const result=previewPlannerCover(input);
    if(result.rows.length!==1||result.rows[0][1]!==period||result.teacherIds[0]!==expected.id||
      result.rows[0][9].includes('Outstanding deficit')!==hasPriority)throw new Error('Unexpected lesson cover priority: '+JSON.stringify(result.rows));
  };
  try {
    seed(teacher,2);
    preview(teacher,true);
    const credit=(label,completedThisWeek)=>recordReviewedDeficitEntry({kind:'duty',staff:teacher.id,date,
      reference:fixture+'-lesson-'+label,completedThisWeek});
    credit('break',3);
    const deficit=()=>reviewDeficitTotals().find(row=>row.staff===teacher.id)?.periods;
    if(deficit()!==0.5)throw new Error('Expected 0.5 periods of deficit after the first duty.');
    preview(teacher,true);
    credit('pickup',4);
    if(deficit()!==0)throw new Error('Expected a cleared lesson cover deficit.');
    const tied=previewPlannerCover(input);
    if(tied.rows[0][9].includes('Outstanding deficit'))throw new Error('Lesson cover still shows deficit priority at zero.');
    seed(rival,1);
    preview(rival,true);
    credit('extra-break',5);
    const balance=getCoverBalanceAnalytics().find(row=>row.name===teacher.name);
    if(balance?.surplus!==0.5||balance.deficit!==0)throw new Error('Expected the extra completed duty to appear as 0.5 surplus.');
    preview(rival,true);
    console.log('Lesson cover passed for '+date+' P'+period+': '+teacher.name+' had priority at 1.0 and 0.5; zero removed the priority; '
      +rival.name+' with 0.5 deficit took priority and kept it when '+teacher.name+' earned 0.5 surplus.');
  } finally {
    for(const key of store.getKeys())if(key.startsWith('REVIEW-credit|')&&key.includes(fixture+'-lesson-'))store.deleteProperty(key);
  }
}

function checkStagingLessonDailyCap_(store,date,fixture) {
  const semester=1, source=coverSourceForDate_(semester,date);
  const monday=source.timetable.filter(row=>row[2]==='Mon');
  const labels=new Map(source.roster.map(row=>[String(row[0]),row[1]]));
  const candidates=source.roster.flatMap(([id,,,role])=>{
    if(role!=='Regular')return [];
    const own=monday.filter(row=>String(row[0])===String(id));
    const scheduled=own.filter(row=>row[4]==='Class').length;
    if(scheduled!==6&&scheduled!==5)return [];
    const jobs=new Map();
    for(const row of monday)if(row[4]==='Class'&&!own.some(slot=>slot[3]===row[3]))jobs.set(row[3],String(row[0]));
    const needed=7-scheduled;
    return jobs.size>=needed?[{id:String(id),scheduled,absences:[...jobs].slice(0,needed).map(([period,staff])=>[date,staff,period])}]:[];
  }).sort((a,b)=>b.scheduled-a.scheduled);
  const teacher=candidates[0];
  if(!teacher)throw new Error('No staging teacher can reach a seventh scheduled contact with eligible open lessons.');
  const input={date,semester,mode:'deficit',absences:teacher.absences,exclude:[...labels.keys()].filter(id=>id!==teacher.id)};
  const seed=fixture+'-daily-cap-seed';
  try {
    store.setProperty('REVIEW-credit|'+seed,JSON.stringify({id:seed,staff:teacher.id,date:'2026-12-13',units:2,sequence:1}));
    const total=()=>{
      const preview=previewPlannerCover(input);
      if(preview.rows.length!==teacher.absences.length)throw new Error('Unexpected lesson demand in daily-cap test.');
      return teacher.scheduled+preview.teacherIds.filter(id=>id===teacher.id).length;
    };
    if(total()!==7)throw new Error('The eligible teacher could not reach seven contacts with a deficit.');
    const credit=(label,completedThisWeek)=>recordReviewedDeficitEntry({kind:'duty',staff:teacher.id,date,
      reference:fixture+'-daily-cap-'+label,completedThisWeek});
    credit('break',3);
    if(total()!==7)throw new Error('The daily cap dropped while a deficit remained.');
    credit('pickup',4);
    const balance=getCoverBalanceAnalytics().find(row=>row.name===labels.get(teacher.id));
    if(balance?.deficit!==0||total()!==6)throw new Error('The daily cap did not go back to six when the deficit cleared.');
    credit('extra-break',5);
    if(total()!==6)throw new Error('Surplus incorrectly increased the daily cap.');
    console.log('Daily lesson-cover cap passed for '+date+' ('+labels.get(teacher.id)+', '+teacher.scheduled+
      ' scheduled): 7 at deficits 1.0 and 0.5, 6 at zero and 6 at +0.5 surplus.');
  } finally {
    for(const key of store.getKeys())if(key.startsWith('REVIEW-credit|')&&key.includes(fixture+'-daily-cap-'))store.deleteProperty(key);
  }
}

function checkPeriodicTableStagingCoverStress() {
  stagingUploadFolder_();
  openCoverWorkbook_();
  const store=PropertiesService.getScriptProperties(), date='2026-12-14', semester=1;
  const source=coverSourceForDate_(semester,date), roster=source.roster.map(row=>String(row[0]));
  const lessons=source.timetable.filter(row=>row[2]==='Mon'&&row[4]==='Class');
  const choices=source.roster.flatMap(([id,name,,role])=>{
    if(role!=='Regular')return [];
    id=String(id);
    const own=source.timetable.filter(row=>String(row[0])===id&&row[2]==='Mon');
    const taught=own.filter(row=>row[4]==='Class').length;
    if(taught<1||taught>6||own.length!==taught)return [];
    const demand=new Map();
    const booked=new Set(own.map(row=>row[3]));
    for(const row of lessons)if(!booked.has(row[3]))demand.set(row[3],String(row[0]));
    return demand.size===8-taught?[{id,name,taught,absences:[...demand].map(([period,staff])=>[date,staff,period])}]:[];
  }).sort((a,b)=>b.taught-a.taught);
  const teacher=choices[0];
  if(!teacher)throw new Error('No staging teacher has enough free periods to test eight contacts.');
  const seed='REVIEW-credit|staging-stress-'+Utilities.getUuid();
  try {
    store.setProperty(seed,JSON.stringify({id:seed,date:'2026-12-13',staff:teacher.id,units:2,sequence:1}));
    for(const [mode,cap] of [['productive',6],['deficit',7]]){
      const result=previewPlannerCover({date,semester,mode,absences:teacher.absences,exclude:roster.filter(id=>id!==teacher.id)});
      const proposed=result.teacherIds.filter(id=>id===teacher.id).length;
      if(result.rows.length!==8-teacher.taught||teacher.taught+proposed!==cap||result.rows.length-proposed!==8-cap)
        throw new Error('Daily cap stress failed for '+mode+': '+JSON.stringify(result.rows));
      console.log('Eight-contact demand '+mode+': '+teacher.name+' started with '+teacher.taught+', ended at '+cap+', '+(8-cap)+' lessons open.');
    }
    const load=new Map(roster.map(id=>[id,lessons.filter(row=>String(row[0])===id).length]));
    const ordered=roster.slice().sort((a,b)=>load.get(b)-load.get(a));
    for(const count of [10,20,roster.length]){
      const absences=ordered.slice(0,count).map(id=>[date,id,'']);
      const expected=ordered.slice(0,count).reduce((sum,id)=>sum+load.get(id),0);
      const input={date,semester,absences};
      for(const mode of ['productive','deficit']){
        const started=Date.now();
        const result=previewPlannerCover({...input,mode});
        const filled=result.teacherIds.filter(Boolean).length;
        if(result.rows.length!==expected||count===roster.length&&filled)throw new Error('Unexpected '+mode+' mass-absence result.');
        const noCandidate=result.candidates.filter((pool,i)=>!result.teacherIds[i]&&!pool.length).length;
        console.log(count+' absent · '+mode+': '+expected+' requests, '+filled+' filled, '+(expected-filled)+' open ('+
          noCandidate+' had no eligible candidate), '+(Date.now()-started)+' ms.');
        if(count<roster.length){
          const need=result.outsideNeed[0];
          const pool=Array.from({length:need.minimum},(_,i)=>'manual:other:Staging HR '+String.fromCharCode(65+i));
          const tooFew=previewPlannerCover({...input,mode,outsideHelpers:pool.slice(1)});
          const enough=previewPlannerCover({...input,mode,outsideHelpers:pool});
          if(tooFew.teacherIds.every(Boolean)||enough.teacherIds.some(id=>!id)||
            result.teacherIds.some((id,i)=>id&&id!==enough.teacherIds[i]))
            throw new Error('HR helper minimum did not match the staging preview.');
          console.log(count+' absent · '+mode+': '+need.minimum+' fully available HR helpers fill all '+need.jobs+
            ' gaps automatically; one fewer leaves '+tooFew.teacherIds.filter(id=>!id).length+' open.');
        }
      }
      if(count!==roster.length)continue;
      const requested=new Map(), occupiedPeriod=lessons[0][3];
      for(const row of lessons)if(!requested.has(row[3]))requested.set(row[3],coverKey_(row[0],row[3]));
      const sameTime=lessons.find(row=>row[3]===occupiedPeriod&&coverKey_(row[0],row[3])!==requested.get(occupiedPeriod));
      const helper='manual:other:Staging Outside Helper';
      const nominations=[...requested.values(),coverKey_(sameTime[0],sameTime[3])].map(key=>[key,helper]);
      const extra=previewPlannerCover({...input,mode:'deficit',nominations});
      const filled=extra.teacherIds.filter(Boolean).length;
      const assignedPeriods=extra.rows.filter((_,index)=>extra.teacherIds[index]).map(row=>row[1]);
      if(filled!==8||new Set(assignedPeriods).size!==8)throw new Error('The HR helper could not cover all eight distinct available periods.');
      console.log('HR helper with '+nominations.length+' nominations: '+filled+' distinct periods filled. Simultaneous booking was blocked.');
      const blocked=previewPlannerCover({...input,mode:'productive',outsideHelpers:[helper],periodBlocks:[[helper,[2,5]]]});
      const helperPeriods=blocked.rows.filter((_,index)=>blocked.teacherIds[index]).map(row=>row[1]);
      if(helperPeriods.length!==6||helperPeriods.includes(2)||helperPeriods.includes(5))throw new Error('HR helper blocked periods were ignored.');
      console.log('Automatic HR helper covered six available periods, skipped blocked P2 and P5, and had no nominations.');
      const inherited=previewPlannerCover({...input,mode:'productive',handovers:[[teacher.id,helper,8]]});
      if(inherited.handoverResults[0]?.assigned!==teacher.taught||inherited.teacherIds.filter(Boolean).length!==teacher.taught)
        throw new Error('The HR helper did not receive the absent teacher’s full teaching timetable.');
      console.log('Schedule handover assigned '+teacher.taught+' lessons to the HR helper without individual nominations.');
      const key=requested.get(occupiedPeriod);
      const restricted=previewPlannerCover({...input,mode:'deficit',departmentOnly:[key],nominations:[[key,helper]]});
      if(restricted.teacherIds.some(Boolean))throw new Error('A helper bypassed the required department.');
      console.log('Outside helper was rejected for department-only cover without a department match.');
    }
    console.log('Stress previews completed. No cover confirmed.');
  } finally {
    store.deleteProperty(seed);
  }
}

function checkPeriodicTableStagingCoverEdits() {
  stagingUploadFolder_();
  openCoverWorkbook_();
  const store=PropertiesService.getScriptProperties(), config=JSON.parse(store.getProperty('COVER_PORTAL_STORE'));
  const original=coverStore_, originalEvents=original.getSheetByName(COVER_PORTAL_EVENTS).getLastRow();
  const copy=original.copy('Temporary staging Cover edit test');
  const date='2026-12-14', week='2026-12-13', term='S1', year=2026;
  const absent='staff:0', first='staff:1', replacement='staff:2', indoor='staff:3', capped='staff:4';
  const allowed=new Set([first,replacement,indoor,capped]);
  const section=schoolYearSectionKey_(year,term,BREAK_DUTY_ID);
  const changes={'COVER_PORTAL_STORE':JSON.stringify({...config,id:copy.getId()}),
    [section]:JSON.stringify({...JSON.parse(store.getProperty(section)||'{}'),3:[absent]}),
    [breakDutyLocationsKey_(year,term,BREAK_DUTY_ID)+'|3']:JSON.stringify([
      {id:'staging-edit',name:'Staging edit test courtyard',setting:'outside',teacher:absent}])};
  for(const person of schoolYearState_(year,store.getProperties()).teachers){
    changes['DUTY-rule|'+year+'|'+person.id]=JSON.stringify(!allowed.has(person.id)?{excluded:true}:
      person.id===indoor?{insideOnly:true}:person.id===capped?{maxDuties:0}:{maxDuties:2});
  }
  const originalProps=Object.fromEntries(Object.keys(changes).map(key=>[key,store.getProperty(key)]));
  const expectError=(work,fragment)=>{
    try {work();} catch(error) {if(String(error.message).includes(fragment))return;throw error;}
    throw new Error('Expected rejection: '+fragment);
  };
  try {
    store.setProperties(changes);
    openCoverWorkbook_();
    const absentId=PUBLISHED_COVER_STAFF_IDS[0], helper='manual:other:Staging HR Edit One';
    const lesson=coverSourceForDate_(1,date).timetable.find(row=>row[0]===absentId&&row[2]==='Mon'&&row[4]==='Class');
    const periods=[...new Set([2,3,lesson[3]])];
    const input={date,semester:1,mode:'productive',absences:periods.map(period=>[date,absentId,period]),
      handovers:[[absentId,helper,8]]};
    const preview=previewPlannerCover(input), count=preview.teacherIds.filter(Boolean).length;
    if(!count||preview.teacherIds.some(id=>!id.startsWith('manual:other:'))||preview.duties.length!==1||
      preview.duties[0].teacherId!==first)throw new Error('Could not set up the staging preview.');
    if(confirmPlannerCover(input,preview.token).count!==count+1||confirmPlannerCover(input,preview.token).count!==count+1)
      throw new Error('Confirmation or idempotent retry returned an unexpected count.');
    const reopen=()=>readPlannerCoverHistory(week,true).filter(row=>row.cells[0]===date&&row.cells[6]==='Confirmed');
    const entries=reopen(), duty=entries.find(row=>row.kind==='duty'), hr=entries.find(row=>row.cells[4]==='Staging HR Edit One');
    if(entries.length!==count+1||!duty||!hr)throw new Error('Confirmed assignments did not reopen in history.');
    const choices=getConfirmedDutyCoverOptions(duty.key,duty.revision).candidates;
    if(!choices.some(row=>row.id===replacement)||choices.some(row=>[indoor,capped].includes(row.id)))
      throw new Error('Duty replacement options did not respect medical or HR restrictions.');
    expectError(()=>replaceConfirmedDutyCover(duty.key,duty.revision,indoor),'no longer eligible');
    expectError(()=>replaceConfirmedDutyCover(duty.key,duty.revision,capped),'no longer eligible');
    const newDuty=replaceConfirmedDutyCover(duty.key,duty.revision,replacement);
    expectError(()=>replaceConfirmedDutyCover(duty.key,duty.revision,first),'changed');
    const options=getConfirmedCoverOptions(hr.key,hr.revision,{});
    if(options.departmentOnly)throw new Error('Unexpected department restriction in the test lesson.');
    const nextHelper='manual:other:Staging HR Edit Two';
    expectError(()=>replaceConfirmedCover(hr.key,hr.revision,nextHelper,{periodBlocks:[[nextHelper,[hr.cells[1]]]]},''),'no longer eligible');
    const newHr=replaceConfirmedCover(hr.key,hr.revision,nextHelper,{},'Staging-only edit');
    expectError(()=>replaceConfirmedCover(hr.key,hr.revision,helper,{},''),'changed');
    const reopened=reopen();
    if(!reopened.some(row=>row.key===duty.key&&row.cells[4]===newDuty.teacher&&row.changes===1)||
      !reopened.some(row=>!row.kind&&row.cells[1]===hr.cells[1]&&row.cells[4]===newHr.teacher&&row.changes===1))
      throw new Error('Edited assignments did not reopen correctly.');
    console.log('Confirmed and reopened '+count+' HR lesson assignments and one duty. Retry created no duplicate.');
    console.log('Edited both records and reopened the replacements. Stale saves, medical/HR exemptions and blocked HR periods were rejected.');
  } finally {
    for(const [key,value] of Object.entries(originalProps)){
      if(value===null)store.deleteProperty(key);
      else store.setProperty(key,value);
    }
    DriveApp.getFileById(copy.getId()).setTrashed(true);
    openCoverWorkbook_();
    if(coverStore_.getId()!==original.getId()||coverStore_.getSheetByName(COVER_PORTAL_EVENTS).getLastRow()!==originalEvents)
      throw new Error('Could not verify restoration of the original staging records.');
    console.log('Original staging Cover store restored with its original event count. Temporary test workbook moved to Trash.');
  }
}

function checkPeriodicTableStagingCompensationAndHr() {
  stagingUploadFolder_();
  openCoverWorkbook_();
  const store=PropertiesService.getScriptProperties(), savedCover=store.getProperty('COVER_PORTAL_STORE');
  const savedPolicy=store.getProperty('COVER-deficit-policy'), original=coverStore_;
  const events=original.getSheetByName(COVER_PORTAL_EVENTS).getLastRow(), copy=original.copy('Temporary staging compensation test');
  const week='2026-12-20', date='2026-12-21', semester=1, ids=PUBLISHED_COVER_STAFF_IDS;
  const teacher=ids[0], absent=ids[1], tag='staging-pay-'+Utilities.getUuid();
  const testCreditKeys=[];
  let helper;
  const assert=(condition,message)=>{if(!condition)throw new Error(message);};
  const expectError=(work,fragment)=>{
    try{work();}catch(error){if(String(error.message).includes(fragment))return;throw error;}
    throw new Error('Expected rejection: '+fragment);
  };
  try {
    store.setProperties({'COVER_PORTAL_STORE':JSON.stringify({...JSON.parse(savedCover),id:copy.getId()}),
      'COVER-deficit-policy':JSON.stringify({baseline:{teacher:0,leader:0}})});
    openCoverWorkbook_();
    const timetable=[5,4,5,6,6].flatMap((length,day)=>Array.from({length},(_,i)=>[teacher,semester,COVER_DAYS[day],i+1,'Class','Fixture teaching','6A','']));
    for(const period of [5,6,7])timetable.push([absent,semester,'Mon',period,'Class','Fixture lesson','6B','']);
    writeCoverEvents_([{kind:'Approved timetable',key:tag,row:{transaction:tag,year:2026,semester,start:week,end:'2026-12-24',
      roster:[[teacher,'Staging Teacher 01','Maths','Regular'],[absent,'Staging Teacher 02','Maths','Regular']],setup:defaultScheduleSetup_()}},
    ...timetable.map((slot,i)=>({kind:'Approved lesson',key:tag+'-'+i,row:{slot}}))],tag);
    const source=coverSourceForDate_(semester,date), others=source.roster.map(row=>String(row[0])).filter(id=>id!==teacher);
    const input=period=>({date,semester,mode:'productive',absences:[[date,absent,period]],exclude:others});
    const weekly=()=>getWeeklyTeachingCompensation(week,semester).rows.find(row=>row.staff===teacher);
    assert(source.roster.find(row=>row[0]===teacher)?.[4]===26,'Expected a 26-period starting load.');
    const first=previewPlannerCover(input(5));
    assert(first.rows[0][8]===27&&first.rows[0][10].includes('AT 27'),'Expected the 27-period flag.');
    confirmPlannerCover(input(5),first.token);
    const second=previewPlannerCover(input(6));
    assert(second.rows[0][8]===28&&second.rows[0][10].includes('OVER 27'),'Expected the 28-period warning.');
    expectError(()=>confirmPlannerCover(input(6),second.token),'acceptance');
    assert(weekly().confirmed===1,'Declining the above-limit assignment changed confirmed cover.');
    const accepted=confirmPlannerCover({...input(6),over27Consent:true},second.token);
    assert(accepted.count===1&&weekly().confirmed===2&&weekly().completed===0,'Acceptance or completion status was incorrect.');
    let row=saveWeeklyTeachingCompensation({week,semester,staff:teacher,verified:26,settled:0,revision:weekly().revision}).rows.find(item=>item.staff===teacher);
    assert(row.payable===0,'Confirmed but incomplete work became payable.');
    for(const [reference,completedThisWeek] of [[tag+'-break',1],[tag+'-pickup',2]]){
      recordReviewedDeficitEntry({kind:'duty',staff:teacher,date,reference,completedThisWeek});
      testCreditKeys.push('REVIEW-credit|'+coverKey_('duty',teacher,date,reference));
      assert(weekly().payable===0&&weekly().completed===0,'Duty credit was counted as teaching.');
    }
    const lessons=coverRows_('Cover log').filter(item=>item[0]===date&&item[9]===teacher&&item[15]==='Confirmed').sort((a,b)=>a[3]-b[3]);
    for(const [i,lesson] of lessons.entries()){
      const reference=coverRecordKey_('Cover log',lesson);
      recordReviewedDeficitEntry({kind:'cover',date,staff:teacher,reference});
      testCreditKeys.push('REVIEW-credit|'+coverKey_('cover',teacher,date,reference));
      assert(weekly().completed===i+1&&weekly().payable===i,'Completed teaching compensation was incorrect.');
    }
    row=weekly();
    expectError(()=>saveWeeklyTeachingCompensation({week,semester,staff:teacher,verified:26,settled:2,revision:row.revision}),
      'cannot exceed');
    const paid=saveWeeklyTeachingCompensation({week,semester,staff:teacher,verified:26,settled:1,revision:row.revision}).rows.find(item=>item.staff===teacher);
    assert(paid.payable===1&&paid.settled===1&&paid.outstanding===0,'Payment reconciliation did not close the balance.');
    console.log('26 → 27 flagged; 28 rejected without consent and confirmed with consent. Completion owed 1 period, compensated 1, remaining 0. Break and pickup had no effect.');
    helper=saveHrEmergencyCoverProfile({name:'Staging Availability Helper',availability:[[],[7],[],[],[]]});
    const helperInput={...input(7),exclude:source.roster.map(item=>String(item[0])),outsideHelpers:[helper.id]};
    assert(previewPlannerCover(helperInput).teacherIds[0]===helper.id,'The registered HR helper was not selected in their available period.');
    const unavailableDate='2026-12-22';
    writeCoverEvents_([{kind:'Approved lesson',key:tag+'-unavailable',row:{slot:[absent,semester,'Tue',7,'Class','Fixture lesson','6B','']}}],tag);
    const unavailable=previewPlannerCover({...helperInput,date:unavailableDate,absences:[[unavailableDate,absent,7]],
      outsideHelpers:['manual:other:Staging Availability Helper']});
    assert(unavailable.rows.length===1&&!unavailable.teacherIds[0],'Availability was bypassed with a typed helper name.');
    console.log('HR profile availability selected the helper Monday P7 and blocked Tuesday P7, including under a typed name.');
  } finally {
    if(helper)store.deleteProperty('RESOURCE-hr|'+helper.id);
    for(const key of testCreditKeys)store.deleteProperty(key);
    store.setProperty('COVER_PORTAL_STORE',savedCover);
    if(savedPolicy===null)store.deleteProperty('COVER-deficit-policy');else store.setProperty('COVER-deficit-policy',savedPolicy);
    DriveApp.getFileById(copy.getId()).setTrashed(true);
    openCoverWorkbook_();
    assert(coverStore_.getId()===original.getId()&&coverStore_.getSheetByName(COVER_PORTAL_EVENTS).getLastRow()===events,
      'Original staging data could not be verified after cleanup.');
    console.log('Temporary test workbook and credits removed. Original staging Cover event count verified.');
  }
  for(const name of ['Athira','Asin']){
    const prior=hrEmergencyCoverProfiles_().find(person=>person.name.toLowerCase()===name.toLowerCase());
    const person=prior||saveHrEmergencyCoverProfile({name,availability:[[],[],[],[],[]]});
    assert(person.role===HR_EMERGENCY_COVER_ROLE,'Incorrect profile category.');
    console.log(person.name+' · '+person.role+' · '+(person.availability.some(day=>day.length)?'existing availability preserved':'availability blank'));
  }
}
