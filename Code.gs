const BREAK_DUTY_ID = 'Break Monitor Duty';
const TEACHER_ALIASES = {
  'Amy Pearson': 'Amy', 'Jayden Summers': 'Jayden', 'Joshua DeBeer': 'Josh',
  'Thushara Dileepkumar': 'Thushara', 'Mohamed Soliman': 'Soliman',
  'Yosra Al Jannadi': 'Yosra', 'Iqra (Somaira Bilal)': 'Iqra',
  'Filipa Domingues': 'Filipa', 'Fatima Kilani': 'Fatima',
  'Shasneem Abdulkhayum': 'Shasneem', 'Tamer Youssef': 'Tamer',
  'Reem Abdulla Al Doy': 'Reem', 'Anthony Kuykendall': 'Anthony',
  'Mahmoud Ibrahim Hassan': 'Mahmoud', 'Mohamed AbdelBaky': 'AbdelBaky',
  'Farah Kilani': 'Farah', 'Michael William': 'Michael', 'Karl Harrington': 'Karl'
};

// These shared planning areas use the existing school-wide collaboration policy.
// Cover, leave review and Observations have their own narrower permissions.
function requireSchoolPlannerEditor_() {
  const email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
  if (!/^[^@\s]+@bayanschool\.edu\.bh$/.test(email)) {
    throw new Error('Sign in with your Bahrain Bayan School account to edit the plan.');
  }
}

// Editor-only diagnostic. Reports sizes and counts without returning property names or values.
function inspectPortalPropertyStorage_() {
  const caller = Session.getActiveUser().getEmail();
  if (!caller || caller !== Session.getEffectiveUser().getEmail()) {
    throw new Error('The project owner must run this diagnostic.');
  }
  const totals = { properties:0, bytes:0, largestValueBytes:0, areas:{} };
  const utf8Bytes = value => {
    let bytes = 0;
    for (const character of value) {
      const code = character.codePointAt(0);
      bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
    }
    return bytes;
  };
  for (const [key,value] of Object.entries(PropertiesService.getScriptProperties().getProperties())) {
    const area = key.split(/[|:-]/,1)[0];
    // Group unknown or historic key names under Other to keep the report free of record identifiers.
    const category = ['AY','SCHEDULE','RESOURCE','ROOM','ANALYTICS','REVIEW','COVER','OBSERVATION'].includes(area)
      ? area : 'Other';
    if (!totals.areas[category]) totals.areas[category] = { properties:0, bytes:0 };
    const bucket = totals.areas[category];
    const size = utf8Bytes(value);
    const bytes = utf8Bytes(key) + size;
    bucket.properties++;
    bucket.bytes += bytes;
    totals.properties++;
    totals.bytes += bytes;
    totals.largestValueBytes = Math.max(totals.largestValueBytes,size);
  }
  console.log(JSON.stringify(totals));
  return totals;
}

function doGet(event) {
  if(event?.parameter?.shared)return HtmlService.createHtmlOutputFromFile('StudioIndex')
    .setTitle('Shared observation').addMetaTag('viewport','width=device-width, initial-scale=1');
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('The Periodic Table')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getProductionStorageLinks() {
  const email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
  if (!email.endsWith('@bayanschool.edu.bh')) return [];
  const {store, admin} = reviewWorkflowAccess_();
  if (!admin) return [];

  const cover = JSON.parse(store.getProperty('COVER_PORTAL_STORE') || '{}');
  const drive = 'https://drive.google.com/drive/folders/';
  const sheets = 'https://docs.google.com/spreadsheets/d/';
  const entries = [
    ['Cover workbook', sheets, cover.id],
    ['Observation index', sheets, store.getProperty('OBSERVATION|TBO_INDEX')],
    ['Private observation records', drive, store.getProperty('OBSERVATION|TBO_FOLDER')],
    ['Portal uploads', drive, PERIODIC_UPLOAD_FOLDER_ID]
  ];
  return entries.filter(([, , id]) => /^[\w-]+$/.test(id || '')).map(([label, base, id]) =>
    ({label, url: base + id}));
}

function iqraDisplayName_(name) {
  return typeof name==='string'?name.replace(/\b(?:Bilal, Somaira|Somaira Bilal)(?:\s*\(Iqra\))?/gi,'Bilal, Somaira (Iqra)'):name;
}

const PUBLISHED_TIMETABLE = [["A. Rasool, Jameela","AbdelBaky, Mohamed A.","Abdulkhayum, Shasneem","Abuawdah, Layla","Al Aali, Maryam Abdali","Al Doy, Reem Abdulla","Al Jannadi, Yosra","Alaali, Zahra","Ali, Zahra","Asfoor, Enas","Bilal, Somaira","Chaaban, Layal","DeBeer, Joshua","Dileepkumar, Thushara","Domingues, Filipa","Harrington, Karl","Hassan, Mahmood Ibrahim","Ibraheem, Sukaina","Kilani, Farah","Kilani, Fatima","Kuykendall, Anthony","Merabi, Khaled","Mohammed, Mariam Abdulla","Pearson, Amy Louise","Soliman, Mohamed","Summers, Jayden","Tiope , Ronaldo","Tudorascu, Ciprian","William, Michael","Youssef, Tamer"],["Arabic","Arabic Social Studies","Design/Digital Technology","Drama","English","Islamic Studies","Life Skills","Maths","Maths Enriched","Maths Essential","Music","PE","RAIL","STEM","Science","Social Studies English","Visual Art","Arabic Reading Challenge","Common Planning Time","Data Analysis - Admin","Math Coordinator","Student Activity/Program Coordinator","Subject Leader"],{"S1":[[0,"1",12,19,2],[6,"1",0,6,6],[6,"2",0,6,6],[6,"3",0,6,6],[6,"4",0,6,6],[6,"5",0,29,6],[6,"1",1,7,2],[6,"2",1,7,2],[6,"3",1,7,2],[6,"4",1,7,2],[6,"5",1,7,2],[6,"4",2,8,3],[6,"5",2,8,3],[6,"11",3,17,1],[6,"12",3,17,1],[6,"13",3,17,1],[6,"14",3,17,1],[6,"15",3,17,1],[6,"1",4,12,6],[6,"2",4,12,6],[6,"3",4,12,6],[6,"4",4,12,6],[6,"5",4,23,6],[6,"1",5,22,2],[6,"2",5,22,2],[6,"3",5,22,2],[6,"4",5,22,2],[6,"5",5,22,2],[6,"1",6,6,1],[6,"2",6,24,1],[6,"3",6,14,1],[6,"4",6,7,1],[6,"5",6,12,1],[6,"1",7,24,6],[6,"2",7,24,6],[6,"3",7,24,6],[6,"4",7,24,6],[6,"5",7,16,6],[6,"11",10,28,1],[6,"12",10,28,1],[6,"13",10,28,1],[6,"14",10,28,1],[6,"15",10,28,1],[6,"11",11,26,2],[6,"12",11,5,2],[6,"21",11,26,2],[6,"22",11,5,2],[6,"31",11,26,2],[6,"32",11,5,2],[6,"41",11,26,2],[6,"42",11,27,2],[6,"51",11,26,2],[6,"52",11,27,2],[6,"1",13,8,1],[6,"2",13,8,1],[6,"3",13,8,1],[6,"4",13,8,1],[6,"5",13,8,1],[6,"1",14,11,6],[6,"2",14,11,6],[6,"3",14,11,6],[6,"4",14,11,6],[6,"5",14,10,6],[6,"1",15,20,3],[6,"2",15,20,3],[6,"3",15,20,3],[6,"1",16,14,2],[6,"2",16,14,2],[6,"3",16,18,2],[6,"4",16,18,2],[6,"5",16,14,2],[7,"1",0,29,6],[7,"2",0,29,6],[7,"3",0,29,6],[7,"4",0,3,6],[7,"5",0,3,6],[7,"1",1,7,2],[7,"2",1,7,2],[7,"3",1,7,2],[7,"4",1,7,2],[7,"5",1,7,2],[7,"3",2,13,3],[7,"4",2,13,3],[7,"5",2,13,3],[7,"11",3,17,2],[7,"12",3,17,2],[7,"13",3,17,2],[7,"14",3,17,2],[7,"15",3,17,2],[7,"1",4,25,6],[7,"2",4,25,6],[7,"3",4,25,6],[7,"4",4,25,6],[7,"5",4,23,6],[7,"1",5,22,2],[7,"2",5,22,2],[7,"3",5,22,2],[7,"4",5,22,2],[7,"5",5,22,2],[7,"1",6,22,1],[7,"2",6,2,1],[7,"3",6,18,1],[7,"4",6,29,1],[7,"5",6,28,1],[7,"1",7,9,6],[7,"2",7,9,6],[7,"3",7,9,6],[7,"4",7,9,6],[7,"5",7,19,6],[7,"11",10,28,2],[7,"12",10,28,2],[7,"13",10,28,2],[7,"14",10,28,2],[7,"15",10,28,2],[7,"11",11,26,2],[7,"12",11,5,2],[7,"21",11,26,2],[7,"22",11,5,2],[7,"31",11,27,2],[7,"32",11,5,2],[7,"41",11,26,2],[7,"42",11,27,2],[7,"51",11,27,2],[7,"52",11,5,2],[7,"1",14,2,6],[7,"2",14,2,6],[7,"3",14,2,6],[7,"4",14,10,6],[7,"5",14,10,6],[7,"1",15,20,3],[7,"2",15,20,3],[7,"11",16,14,2],[7,"12",16,18,2],[7,"21",16,14,2],[7,"22",16,18,2],[7,"31",16,14,2],[7,"32",16,18,2],[7,"41",16,14,2],[7,"42",16,18,2],[7,"51",16,14,2],[7,"52",16,18,2],[8,"1",0,0,6],[8,"2",0,0,6],[8,"3",0,0,6],[8,"4",0,3,6],[8,"5",0,3,6],[8,"1",1,4,2],[8,"2",1,4,2],[8,"3",1,4,2],[8,"4",1,4,2],[8,"5",1,4,2],[8,"3",2,13,3],[8,"4",2,13,3],[8,"5",2,13,3],[8,"11",3,17,2],[8,"12",3,17,2],[8,"13",3,17,2],[8,"14",3,17,2],[8,"15",3,17,2],[8,"1",4,15,6],[8,"2",4,15,6],[8,"3",4,15,6],[8,"4",4,15,6],[8,"5",4,23,6],[8,"1",5,4,2],[8,"2",5,4,2],[8,"3",5,4,2],[8,"4",5,4,2],[8,"5",5,4,2],[8,"1",6,17,1],[8,"2",6,15,1],[8,"3",6,16,1],[8,"4",6,4,1],[8,"5",6,23,1],[8,"1",8,21,6],[8,"2",8,21,6],[8,"3",8,16,6],[8,"1",9,16,6],[8,"2",9,19,6],[8,"3",9,16,6],[8,"4",9,19,6],[8,"5",9,19,6],[8,"11",10,28,2],[8,"12",10,28,2],[8,"13",10,28,2],[8,"14",10,28,2],[8,"15",10,28,2],[8,"11",11,26,2],[8,"12",11,5,2],[8,"21",11,26,2],[8,"22",11,5,2],[8,"31",11,26,2],[8,"32",11,5,2],[8,"41",11,26,2],[8,"42",11,5,2],[8,"51",11,26,2],[8,"52",11,5,2],[8,"1",14,1,6],[8,"2",14,1,6],[8,"3",14,1,6],[8,"4",14,1,6],[8,"5",14,10,6],[8,"1",15,20,3],[8,"2",15,20,3],[8,"11",16,14,2],[8,"12",16,18,2],[8,"21",16,14,2],[8,"22",16,18,2],[8,"31",16,14,2],[8,"32",16,18,2],[8,"41",16,14,2],[8,"42",16,18,2],[8,"51",16,14,2],[8,"52",16,18,2],[0,"",22,0,5],[0,"",21,0,3],[0,"",17,0,1],[0,"",22,11,5],[0,"",18,14,2],[0,"",18,18,2],[0,"",20,21,6],[0,"",22,21,5],[0,"",19,21,4],[0,"",22,23,5]],"S2":[[0,"1",12,19,2],[6,"1",0,6,6],[6,"2",0,6,6],[6,"3",0,6,6],[6,"4",0,6,6],[6,"5",0,29,6],[6,"1",1,7,2],[6,"2",1,7,2],[6,"3",1,7,2],[6,"4",1,7,2],[6,"5",1,7,2],[6,"1",2,8,3],[6,"2",2,8,3],[6,"3",2,8,3],[6,"21",3,17,1],[6,"22",3,17,1],[6,"23",3,17,1],[6,"24",3,17,1],[6,"25",3,17,1],[6,"1",4,12,6],[6,"2",4,12,6],[6,"3",4,12,6],[6,"4",4,12,6],[6,"5",4,23,6],[6,"1",5,22,2],[6,"2",5,22,2],[6,"3",5,22,2],[6,"4",5,22,2],[6,"5",5,22,2],[6,"1",6,6,1],[6,"2",6,24,1],[6,"3",6,14,1],[6,"4",6,7,1],[6,"5",6,12,1],[6,"1",7,24,6],[6,"2",7,24,6],[6,"3",7,24,6],[6,"4",7,24,6],[6,"5",7,16,6],[6,"21",10,28,1],[6,"22",10,28,1],[6,"23",10,28,1],[6,"24",10,28,1],[6,"25",10,28,1],[6,"11",11,26,2],[6,"12",11,5,2],[6,"21",11,26,2],[6,"22",11,5,2],[6,"31",11,26,2],[6,"32",11,5,2],[6,"41",11,26,2],[6,"42",11,27,2],[6,"51",11,26,2],[6,"52",11,27,2],[6,"1",13,8,1],[6,"2",13,8,1],[6,"3",13,8,1],[6,"4",13,8,1],[6,"5",13,8,1],[6,"1",14,11,6],[6,"2",14,11,6],[6,"3",14,11,6],[6,"4",14,11,6],[6,"5",14,10,6],[6,"4",15,20,3],[6,"5",15,20,3],[6,"1",16,14,2],[6,"2",16,14,2],[6,"3",16,18,2],[6,"4",16,18,2],[6,"5",16,14,2],[7,"1",0,29,6],[7,"2",0,29,6],[7,"3",0,29,6],[7,"4",0,3,6],[7,"5",0,3,6],[7,"1",1,7,2],[7,"2",1,7,2],[7,"3",1,7,2],[7,"4",1,7,2],[7,"5",1,7,2],[7,"1",2,13,3],[7,"2",2,13,3],[7,"21",3,17,2],[7,"22",3,17,2],[7,"23",3,17,2],[7,"24",3,17,2],[7,"25",3,17,2],[7,"1",4,25,6],[7,"2",4,25,6],[7,"3",4,25,6],[7,"4",4,25,6],[7,"5",4,23,6],[7,"1",5,22,2],[7,"2",5,22,2],[7,"3",5,22,2],[7,"4",5,22,2],[7,"5",5,22,2],[7,"1",6,22,1],[7,"2",6,2,1],[7,"3",6,18,1],[7,"4",6,29,1],[7,"5",6,28,1],[7,"1",7,9,6],[7,"2",7,9,6],[7,"3",7,9,6],[7,"4",7,9,6],[7,"5",7,19,6],[7,"21",10,28,2],[7,"22",10,28,2],[7,"23",10,28,2],[7,"24",10,28,2],[7,"25",10,28,2],[7,"11",11,26,2],[7,"12",11,5,2],[7,"21",11,26,2],[7,"22",11,5,2],[7,"31",11,27,2],[7,"32",11,5,2],[7,"41",11,26,2],[7,"42",11,27,2],[7,"51",11,27,2],[7,"52",11,5,2],[7,"1",14,2,6],[7,"2",14,2,6],[7,"3",14,2,6],[7,"4",14,10,6],[7,"5",14,10,6],[7,"3",15,20,3],[7,"4",15,20,3],[7,"5",15,20,3],[7,"11",16,14,2],[7,"12",16,18,2],[7,"21",16,14,2],[7,"22",16,18,2],[7,"31",16,14,2],[7,"32",16,18,2],[7,"41",16,14,2],[7,"42",16,18,2],[7,"51",16,14,2],[7,"52",16,18,2],[8,"1",0,0,6],[8,"2",0,0,6],[8,"3",0,0,6],[8,"4",0,3,6],[8,"5",0,3,6],[8,"1",1,4,2],[8,"2",1,4,2],[8,"3",1,4,2],[8,"4",1,4,2],[8,"5",1,4,2],[8,"1",2,13,3],[8,"2",2,13,3],[8,"21",3,17,2],[8,"22",3,17,2],[8,"23",3,17,2],[8,"24",3,17,2],[8,"25",3,17,2],[8,"1",4,15,6],[8,"2",4,15,6],[8,"3",4,15,6],[8,"4",4,15,6],[8,"5",4,23,6],[8,"1",5,4,2],[8,"2",5,4,2],[8,"3",5,4,2],[8,"4",5,4,2],[8,"5",5,4,2],[8,"1",6,17,1],[8,"2",6,15,1],[8,"3",6,16,1],[8,"4",6,4,1],[8,"5",6,23,1],[8,"1",8,21,6],[8,"2",8,21,6],[8,"3",8,16,6],[8,"1",9,16,6],[8,"2",9,19,6],[8,"3",9,16,6],[8,"4",9,19,6],[8,"5",9,19,6],[8,"21",10,28,2],[8,"22",10,28,2],[8,"23",10,28,2],[8,"24",10,28,2],[8,"25",10,28,2],[8,"11",11,26,2],[8,"12",11,5,2],[8,"21",11,26,2],[8,"22",11,5,2],[8,"31",11,26,2],[8,"32",11,5,2],[8,"41",11,26,2],[8,"42",11,5,2],[8,"51",11,26,2],[8,"52",11,5,2],[8,"1",14,1,6],[8,"2",14,1,6],[8,"3",14,1,6],[8,"4",14,1,6],[8,"5",14,10,6],[8,"3",15,20,3],[8,"4",15,20,3],[8,"5",15,20,3],[8,"11",16,14,2],[8,"12",16,18,2],[8,"21",16,14,2],[8,"22",16,18,2],[8,"31",16,14,2],[8,"32",16,18,2],[8,"41",16,14,2],[8,"42",16,18,2],[8,"51",16,14,2],[8,"52",16,18,2],[0,"",22,0,5],[0,"",21,0,3],[0,"",17,0,1],[0,"",22,11,5],[0,"",18,14,2],[0,"",18,18,2],[0,"",20,21,6],[0,"",22,21,5],[0,"",19,21,4],[0,"",22,23,5]]}];

const FIRST_ALLOCATION_YEAR = 2026;
const LAST_ALLOCATION_YEAR = 2031;
const CONTINGENCY_PLAN = 'contingency';
const PLANNED_HIRE_YEAR = 2027;

function schoolCalendarYears_(saved){
  const stored=JSON.parse(saved['AY-calendar-years']||'null');
  return stored||Array.from({length:LAST_ALLOCATION_YEAR-FIRST_ALLOCATION_YEAR+1},(_,index)=>({
    year:FIRST_ALLOCATION_YEAR+index,archived:false
  }));
}

function schoolYearChoices_(saved){
  return schoolCalendarYears_(saved).filter(record=>!record.archived).map(record=>record.year);
}

function schoolStructure_(year,saved){
  return JSON.parse(saved['AY-structure|'+year]||'null')||{
    grades:[{id:6,name:'Grade 06'},{id:7,name:'Grade 07'},{id:8,name:'Grade 08'}],
    terms:[{id:'S1',name:'Semester 01'},{id:'S2',name:'Semester 02'}],revision:''};
}

function schoolGradeIds_(structure){
  return structure.grades.filter(row=>!row.archived).map(row=>row.id);
}

function schoolTermIds_(structure){
  return structure.terms.filter(row=>!row.archived).map(row=>row.id);
}

function requireSchoolTerm_(year,term,saved){
  if(!schoolTermIds_(schoolStructure_(year,saved)).includes(term))throw new Error('Choose an active semester for this school year.');
  return term;
}

function changeSchoolStructure(year,input){
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if(year===FIRST_ALLOCATION_YEAR||!Number.isInteger(year))throw new Error('The Bayan preset is protected.');
  const {kind,action,revision,id}=input||{};
  if(!['grades','terms'].includes(kind)||!['add','archive','restore','rename'].includes(action))throw new Error('Choose a valid change.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(),saved=store.getProperties(),structure=schoolStructure_(year,saved);
    if(structure.revision!==revision)throw new Error('The year structure changed. Reopen it before editing.');
    const rows=structure[kind], name=String(input.name||'').trim().slice(0,60);
    const entry=rows.find(row=>row.id===id);
    if((action==='add'||action==='rename')&&(!name||rows.some(row=>row!==entry&&row.name.toLowerCase()===name.toLowerCase())))
      throw new Error('Enter a unique name.');
    if(action==='add'){
      if(kind==='grades'&&(!Number.isInteger(id)||id<1||id>99||entry))throw new Error('Enter a new grade number between 1 and 99.');
      if(rows.length>=30)throw new Error('Use at most 30 definitions for this year.');
      const nextId=kind==='grades'?id:'S'+(1+Math.max(0,...rows.map(row=>Number(row.id.slice(1)))));
      rows.push({id:nextId,name});
    }else{
      if(!entry)throw new Error('That definition no longer exists.');
      if(action==='rename')entry.name=name;
      else entry.archived=action==='archive';
    }
    if(!schoolTermIds_(structure).length)throw new Error('Keep at least one active semester.');
    structure.revision=Utilities.getUuid();
    store.setProperties({['AY-structure|'+year]:JSON.stringify(structure)});
    return structure;
  }finally{lock.releaseLock();}
}

function getSchoolCalendar(){
  const saved=PropertiesService.getScriptProperties().getProperties();
  return {years:schoolCalendarYears_(saved),revision:saved['AY-calendar-revision']||''};
}

function changeSchoolCalendarYear(input){
  requireSchoolPlannerEditor_();
  const {year,action,revision}=input||{};
  if(!Number.isInteger(year)||year<1900||year>2199||!['add','archive','restore'].includes(action))
    throw new Error('Enter a valid school year and action.');
  if(year===FIRST_ALLOCATION_YEAR)throw new Error('The 2026/27 Bayan preset is protected.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(),saved=store.getProperties();
    if((saved['AY-calendar-revision']||'')!==revision)throw new Error('The school calendar changed. Reopen it and try again.');
    const years=schoolCalendarYears_(saved), existing=years.find(record=>record.year===year);
    if(action==='add'){
      if(existing)throw new Error(existing.archived?'Restore this year from the archive.':'This school year already exists.');
      years.push({year,archived:false});
    }else{
      if(!existing)throw new Error('This school year does not exist.');
      existing.archived=action==='archive';
    }
    years.sort((a,b)=>a.year-b.year);
    const nextRevision=Utilities.getUuid();
    store.setProperties({'AY-calendar-years':JSON.stringify(years),'AY-calendar-revision':nextRevision});
    return {years,revision:nextRevision};
  }finally{lock.releaseLock();}
}

function extraClassGroups_(grade, number, term) {
  const name = String(number);
  const rotation = term === 'S1' ? '1' : '2';
  const techFirst = grade === 6 ? number % 2 === 0 : number % 2 !== 0;
  const takesTech = (term === 'S1') === techFirst;
  const artsPeriods = grade === 6 ? 1 : 2;
  const paired = [name + '1', name + '2'];
  const groups = [
    ['Arabic', 6, [name]], ['Arabic Social Studies', 2, [name]],
    ['English', 6, [name]], ['Islamic Studies', 2, [name]],
    ['Science', 6, [name]], ['Life Skills', 1, [name]],
    [takesTech ? 'Design/Digital Technology' : 'Social Studies English', 3, [name]],
    ['Drama', artsPeriods, [rotation + name]], ['Music', artsPeriods, [rotation + name]],
    ['PE', 2, paired], ['Visual Art', 2, grade === 6 ? [name] : paired]
  ];
  if (grade === 6) groups.push(['STEM', 1, [name]]);
  if (grade === 8) groups.push(['Maths Essential', 6, [name]], ['Maths Enriched', 6, [name]]);
  else groups.push(['Maths', 6, [name]]);
  return groups;
}

function allocationYear_(year) {
  if (year === CONTINGENCY_PLAN) return year;
  if (!Number.isInteger(year)||year<1900||year>2199||
      ((year<FIRST_ALLOCATION_YEAR||year>LAST_ALLOCATION_YEAR)&&
        !schoolCalendarYears_(PropertiesService.getScriptProperties().getProperties()).some(record=>record.year===year))) {
    throw new Error('Choose a school year from the school calendar.');
  }
  return year;
}

function schoolYearState_(year, props) {
  const [names, subjects, timetable] = PUBLISHED_TIMETABLE;
  const linkedYears = [FIRST_ALLOCATION_YEAR,...schoolCalendarYears_(props).map(record=>record.year)
    .filter(value=>value!==FIRST_ALLOCATION_YEAR&&props['AY-link|'+value])].sort((a,b)=>a-b);
  const schoolYears=schoolYearChoices_(props);
  const structure=schoolStructure_(year,props);
  const activeGrades=new Set(schoolGradeIds_(structure));
  const contingency = year === CONTINGENCY_PLAN;
  if (contingency ? props['AY-contingency-retired'] || !props['AY-contingency-ready'] : !linkedYears.includes(year)) {
    return {linkedYears, schoolYears, structure, semesters: null};
  }
  const sources = contingency ? ['contingency-base', CONTINGENCY_PLAN] : allocationLineage_(year,props);
  const teachers = new Map(names.map((name, index) => ['staff:' + index, {id: 'staff:' + index, name}]));
  const eligibility = new Map();
  const extraClasses = contingency ? [{grade: 6, number: 6}] : [];
  for (const source of sources) {
    if(JSON.parse(props['AY-setup|'+source]||'null')?.scratch){
      teachers.clear();
      eligibility.clear();
      extraClasses.length=0;
    }
    const rosterEdits = JSON.parse(props['AY-roster|' + source] || '{}');
    if (source === PLANNED_HIRE_YEAR && !props['AY-setup|'+source]) {
      const existingNames = new Set([...teachers.values(), ...Object.values(rosterEdits)]
        .map(teacher => teacher.name?.toLowerCase()));
      for (let number = 1; number <= 7; number++) {
        const name = 'New ' + String(number).padStart(2, '0');
        const id = 'planned-hire:' + number;
        if (!existingNames.has(name.toLowerCase()) || Object.hasOwn(rosterEdits, id)) {
          teachers.set(id, {id, name});
        }
      }
    }
    for (const [id, edit] of Object.entries(rosterEdits)) {
      teachers.set(id, {...teachers.get(id), ...edit, id});
    }
    if (!contingency) {
      const values=JSON.parse(props['AY-classes|' + source] || '[]');
      for(const item of values)if(!extraClasses.some(section=>section.grade===item.grade&&section.number===item.number))extraClasses.push(item);
    }
    for (const [key, included] of Object.entries(JSON.parse(props['AY-eligibility|' + source] || '{}'))) {
      eligibility.set(key, included);
    }
  }
  const roster = [...teachers.values()].map(teacher=>({...teacher,name:iqraDisplayName_(teacher.name)}))
    .sort((a,b) => a.name.localeCompare(b.name));
  const semesters = {}, removedPlanning = {};
  for (const term of schoolTermIds_(structure)) {
    const records=timetable[term]||[];
    removedPlanning[term]=[];
    const sections = new Map();
    records.forEach(([grade, name, course, teacher, periods], index) => {
      const label = subjects[course];
      if (!sections.has(label)) sections.set(label, {id: label, label, groups: [], teacherDropdown: true});
      sections.get(label).groups.push({
        row: index + 1, grade, name: name || '—', periods, assigned: ['staff:' + teacher]
      });
    });
    if(!records.length)for(const label of subjects)sections.set(label,{id:label,label,groups:[],teacherDropdown:true});
    for (const {grade, number} of extraClasses) {
      if(!activeGrades.has(grade)||!timetable[term]||![6,7,8].includes(grade))continue;
      for (const [subject, periods, groups] of extraClassGroups_(grade, number, term)) {
        groups.forEach((name, index) => sections.get(subject).groups.push({
          row: -(grade * 10000 + number * 10 + index), grade, name, periods, assigned: []
        }));
      }
    }
    if (year === PLANNED_HIRE_YEAR) {
      const enriched = sections.get('Maths Enriched');
      if (enriched?.groups.some(group => group.grade === 8 && group.name === '6')) {
        for (let number = 1; number <= 6; number++) {
          const name = String(number);
          if (!enriched.groups.some(group => group.grade === 8 && group.name === name)) {
            enriched.groups.push({row: -88000 - number, grade: 8, name, periods: 6, assigned: []});
          }
        }
        enriched.groups.sort((a, b) => a.grade - b.grade || Number(a.name) - Number(b.name));
      }
    }
    const setup=JSON.parse(props['AY-setup|'+year]||'null');
    if(setup)for(const section of sections.values()){
      section.groups=section.groups.filter(group=>{
        if(!group.grade)return true;
        if(!activeGrades.has(group.grade))return false;
        if(setup.scratch&&!(setup.patterns||[]).some(pattern=>
          pattern.term===term&&pattern.grade===group.grade&&pattern.subject===section.id&&pattern.periods>0))return false;
        const split=section.id==='PE'||section.id==='Visual Art'&&group.grade>6;
        const rotation=section.id==='Drama'||section.id==='Music';
        const name=String(group.name);
        const number=Number(split?name.slice(0,-1):rotation?name.slice(1):name);
        return !number||number<=setup.counts[group.grade];
      });
      for(const pattern of (setup.patterns||[]).filter(p=>p.subject===section.id&&p.term===term&&p.periods>0)){
        if(!activeGrades.has(pattern.grade)||section.groups.some(group=>group.grade===pattern.grade))continue;
        for(let number=1;number<=setup.counts[pattern.grade];number++){
          const useBayanTemplate=timetable[term]&&[6,7,8].includes(pattern.grade);
          const template=(useBayanTemplate?extraClassGroups_(pattern.grade,number,term).find(([subject])=>subject===section.id)||
            extraClassGroups_(pattern.grade,number,term==='S1'?'S2':'S1').find(([subject])=>subject===section.id):null)||
            [section.id,pattern.periods,[String(number)]];
          for(const [index,name] of template[2].entries())section.groups.push({
            grade:pattern.grade,name,row:-1000000-pattern.grade*10000-number*10-index,periods:pattern.periods,assigned:[]
          });
        }
      }
      for(const group of section.groups){
        const pattern=(setup.patterns||[]).find(p=>p.grade===group.grade&&p.subject===section.id&&p.term===term);
        if(pattern){
          group.periods=pattern.periods??pattern.singles+2*pattern.doubles;
          if(pattern.periods==null){group.singles=pattern.singles;group.doubles=pattern.doubles;}
        }
      }
      section.groups=section.groups.filter(group=>group.periods>0);
    }
    const duty = {id: BREAK_DUTY_ID, label: 'Duties', breakDuty: true, groups: []};
    ['Sunday','Monday','Tuesday','Wednesday','Thursday'].forEach((day, i) => {
      for (const number of [1,2]) duty.groups.push({
        row: 2 * i + number, grade: 0, name: day + ' · Break ' + number, periods: 0.5, assigned: []
      });
    });
    sections.set(duty.id, duty);
    const dismissal={id:'End of Day Duty',label:'End of Day Duty',breakDuty:true,dismissalDuty:true,groups:[]};
    ['Sunday','Monday','Tuesday','Wednesday','Thursday'].forEach((day,index)=>{
      dismissal.groups.push({row:index+1,grade:0,name:day+' · Pickup',periods:0,assigned:[],locations:[]});
    });
    sections.set(dismissal.id,dismissal);
    const workStart = sources.findIndex(source => JSON.parse(props['AY-setup|' + source] || 'null')?.copy === false);
    for (const source of workStart < 0 ? sources : sources.slice(workStart)) {
      const prefix = 'AY-working-group|' + source + '|';
      for (const [key, value] of Object.entries(props)) {
        if (!key.startsWith(prefix)) continue;
        const {subject, terms, groups} = JSON.parse(value);
        if (terms.includes(term)) sections.get(subject)?.groups.push(...groups);
      }
    }
    for (const section of sections.values()) {
      const overrides = {};
      const blankFrom=sources.findIndex(source=>JSON.parse(props['AY-setup|'+source]||'null')?.copy===false);
      const allocationSources=blankFrom<0?sources:sources.slice(blankFrom);
      for (const source of allocationSources) {
        Object.assign(overrides, JSON.parse(props[schoolYearSectionKey_(source, term, section.id)] || '{}'));
      }
      const combinations = JSON.parse(inheritedPlanValue_(props,allocationSources,source=>combinationKey_(source,term,section.id)) || '[]');
      for (const {row, members, assigned} of combinations) {
        const groups = members.map(member => section.groups.find(group => group.row === member));
        if (groups.some(group => !group)) continue;
        const first = groups[0];
        const names = groups.map(group => group.name);
        const merged = {row, members: names, name: names.join(' + '), grade: first.grade,
          periods:first.periods,singles:first.singles,doubles:first.doubles,assigned};
        section.groups.splice(section.groups.indexOf(first), 1, merged);
        section.groups = section.groups.filter(group => !members.includes(group.row));
      }
      for (const group of section.groups) {
        if(blankFrom>=0 && !group.workingAllocation)group.assigned=[];
        if (Object.prototype.hasOwnProperty.call(overrides, group.row)) group.assigned = overrides[group.row];
        if (group.workingAllocation) {
          group.placement = inheritedPlanValue_(props,allocationSources,
            source => workingPlacementKey_(source,term,group.row)) || group.placement || 'manual';
        }
        const renamed = props[workingNameKey_(year,term,section.id,group.row)];
        if (renamed) group.name = renamed;
      }
      if(!section.breakDuty && !isResourceTeachingSubject_(section.id) && section.id!=='Life Skills') {
        section.groups=section.groups.filter(group=>{
          if(group.grade||props[removedPlanningKey_(year,term,section.id,group.row)]!=='true')return true;
          removedPlanning[term].push({subject:section.id,group});
          return false;
        });
      }
      if (section.breakDuty) {
        const pitch = JSON.parse(props['AY-pitch-duty|' + year + '|' + term] || '{}');
        for (const group of section.groups) {
          const legacy = !section.dismissalDuty && pitch[group.row] ? [{id:'football-pitch',name:'Football pitch',teacher:pitch[group.row]}] : [];
          const locations = JSON.parse(inheritedPlanValue_(props,sources,
            source=>breakDutyLocationsKey_(source,term,section.id)+'|'+group.row) || 'null');
          group.locations = (locations || legacy).map(location=>({...location,
            teacher:group.assigned.includes(location.teacher)?location.teacher:''}));
        }
      }
      const assigned = new Set(section.groups.flatMap(group => group.assigned));
      section.teachers = roster.filter(t => assigned.has(t.id) ||
        (!t.deleted && eligibility.get(JSON.stringify([section.id,t.id])) !== false)).map(t => t.id);
    }
    semesters[term] = [...sections.values()].sort((a,b) => Number(Boolean(a.breakDuty)) -
      Number(Boolean(b.breakDuty)) || a.label.localeCompare(b.label));
  }
  const subjectGroups={};
  const blankStart=sources.findIndex(source=>JSON.parse(props['AY-setup|'+source]||'null')?.copy===false);
  for(const source of blankStart<0?sources:sources.slice(blankStart)){
    const prefix='AY-subject-groups|'+source+'|';
    for(const [key,value] of Object.entries(props)){
      if(!key.startsWith(prefix))continue;
      const plan=JSON.parse(value);
      subjectGroups[key.slice(prefix.length)]=Array.isArray(plan)?{active:false,groups:plan}:plan;
    }
  }
  const yearSetup=JSON.parse(props['AY-setup|'+year]||'null');
  for(const pattern of yearSetup?.patterns||[]){
    const key=[pattern.term,encodeURIComponent(pattern.subject),pattern.grade].join('|');
    if(subjectGroups[key]?.active){
      const periods=pattern.periods??pattern.singles+2*pattern.doubles;
      subjectGroups[key]={...subjectGroups[key],groups:periods?subjectGroups[key].groups.map(group=>({...group,periods})):[]};
    }
  }
  return { linkedYears, schoolYears, sources, structure, setup:yearSetup, semesters, removedPlanning, extraClasses:extraClasses.filter(section=>activeGrades.has(section.grade)&&(!yearSetup||section.number<=yearSetup.counts[section.grade])), subjectGroups, aliases: {}, teachers: roster.filter(t => !t.deleted),
    deletedTeachers: roster.filter(t => t.deleted) };
}

function allocationLineage_(year,saved){
  const years=[year], seen=new Set(years);
  let current=year;
  while(saved['AY-link|'+current]){
    const reference=saved['AY-link|'+current];
    if(reference==='scratch')break;
    const source=/^\d{4}$/.test(reference)?Number(reference):current-1;
    if(!Number.isInteger(source)||source>=current||seen.has(source))break;
    years.unshift(source);seen.add(source);current=source;
  }
  return years;
}

function inheritedPlanValue_(props,sources,key){
  for(const source of sources.slice().reverse())if(props[key(source)]!==undefined)return props[key(source)];
  return '';
}

function planSources_(year,state){
  return state.sources||state.linkedYears.filter(source=>source<=year);
}

function splitPair_(section,group){
  if(section.id!=='PE'&&(section.id!=='Visual Art'||group.grade<7))return '';
  const half=String(group.name).match(/^(\d+)[12]$/);
  return half?group.grade+'|'+half[1]:'';
}

function schoolYearSectionKey_(year, term, section) {
  return 'AY-rows|' + year + '|' + term + '|' + section;
}

function combinationKey_(year, term, section) {
  return 'AY-combinations|' + year + '|' + term + '|' + section;
}

function allocationGroupSignature_(group) {
  return JSON.stringify([group.grade, group.name, group.periods]);
}

function updateAllocationCombination(year, term, subject, action, rows) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const terms = term === 'both' && action === 'combine' ? ['S1', 'S2'] : [term];
  if (terms.some(item => !['S1', 'S2'].includes(item)) || !Array.isArray(rows)) {
    throw new Error('Choose a semester and teaching groups.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const saved = properties.getProperties();
    const state = schoolYearState_(year, saved);
    const semesters=state.semesters;
    const changes = {};
    let signatures;
    for (const semester of terms) {
      const section = semesters?.[semester].find(item => item.id === subject);
      if (!section || section.breakDuty) throw new Error('Choose a subject with teaching groups.');
      const key = combinationKey_(year, semester, subject);
      let combinations = JSON.parse(inheritedPlanValue_(saved,planSources_(year,state),
        source=>combinationKey_(source,semester,subject))||'[]');
      if (action === 'combine' && rows.length === 2 && rows[0] !== rows[1]) {
        const groups = section.groups.filter(group => signatures
          ? signatures.includes(allocationGroupSignature_(group))
          : rows.includes(group.row));
        if (groups.length !== 2 || groups.some(group => group.members || !group.grade) ||
            groups[0].grade !== groups[1].grade || groups[0].periods !== groups[1].periods) {
          throw new Error('Choose two separate groups in the same grade with equal weekly periods.');
        }
        if (terms.length === 2) {
          signatures = signatures || groups.map(allocationGroupSignature_);
          if (signatures.some(signature => section.groups.filter(group =>
            allocationGroupSignature_(group) === signature).length !== 1)) {
            throw new Error('Choose groups that can be identified uniquely in both semesters.');
          }
        }
        const teachers = [...new Set(groups.flatMap(group => group.assigned))];
        combinations.push({row: 'combined:' + Utilities.getUuid(), members: groups.map(group => group.row),
          assigned: teachers.length === 1 ? teachers : []});
      } else if (action === 'split' && rows.length === 1 && combinations.some(group => group.row === rows[0])) {
        combinations = combinations.filter(group => group.row !== rows[0]);
      } else {
        throw new Error('The groups changed elsewhere. Refresh and try again.');
      }
      changes[key] = JSON.stringify(combinations);
    }
    const updated = schoolYearState_(year, {...saved, ...changes});
    properties.setProperties(changes);
    return updated;
  } finally {
    lock.releaseLock();
  }
}

function subjectGroupPlanKey_(year, term, subject, grade) {
  return ['AY-subject-groups', year, term, encodeURIComponent(subject), grade].join('|');
}

function getSubjectGroupPlan(year, term, subject, grade) {
  allocationYear_(year);
  const saved = PropertiesService.getScriptProperties().getProperties();
  const structure=schoolStructure_(year,saved);
  if (!schoolTermIds_(structure).includes(term) || !schoolGradeIds_(structure).includes(grade)) {
    throw new Error('Choose a grade and semester.');
  }
  const state = schoolYearState_(year, saved);
  const course = state.semesters?.[term]?.find(item => item.id === subject);
  if (!course || course.breakDuty) throw new Error('Choose a teaching subject in an active year.');
  const key = subjectGroupPlanKey_(year, term, subject, grade);
  const revision=inheritedPlanValue_(saved,planSources_(year,state),source=>subjectGroupPlanKey_(source,term,subject,grade));
  const stored=JSON.parse(revision||'[]');
  return {
    groups:Array.isArray(stored)?stored:stored.groups,
    active:stored.active===true,
    revision,
    periods: course.groups.find(group => group.grade === grade)?.periods || 1,
    teachers: [...new Set([...course.teachers, ...state.teachers.map(teacher => teacher.id)])]
  };
}

function saveSubjectGroupPlan(year, term, subject, grade, revision, groups, active) {
  requireSchoolPlannerEditor_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const plan = getSubjectGroupPlan(year, term, subject, grade);
    if (revision !== plan.revision) throw new Error('This plan changed elsewhere. Reopen it before editing.');
    if (!Array.isArray(groups) || !groups.length || groups.length > 30) {
      throw new Error('Enter between 1 and 30 subject groups.');
    }
    const normalized = groups.map(({name, periods, teacher, seats}) => ({
      name: String(name || '').trim(), periods: Number(periods), teacher: String(teacher || ''),
      seats:seats===''||seats==null?null:Number(seats)
    }));
    if (normalized.some(group => !group.name || group.name.length > 60 ||
        !Number.isFinite(group.periods) || group.periods <= 0 || group.periods > 40 ||
        (group.teacher && !plan.teachers.includes(group.teacher))||
        (group.seats!==null&&(!Number.isInteger(group.seats)||group.seats<1||group.seats>500)))) {
      throw new Error('Enter a valid name, weekly period count and teacher for each group.');
    }
    if (new Set(normalized.map(group => group.name.toLowerCase())).size !== normalized.length) {
      throw new Error('Give each group a different name.');
    }
    PropertiesService.getScriptProperties().setProperty(
      subjectGroupPlanKey_(year, term, subject, grade), JSON.stringify({active:active===true,groups:normalized}));
    return normalized;
  } finally {
    lock.releaseLock();
  }
}

function clearActiveSubjectGroupTeachers(year,subject,terms,grade,expected){
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if(!Array.isArray(terms)||!terms.length||terms.some(term=>!['S1','S2'].includes(term))||
    ![0,6,7,8].includes(grade))throw new Error('Choose a grade and semester.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const props=PropertiesService.getScriptProperties(),saved=props.getProperties(),state=schoolYearState_(year,saved);
    if(!state.semesters)throw new Error('Choose an active year.');
    const writes={};
    for(const term of terms)for(const level of grade?[grade]:[6,7,8]){
      const relative=[term,encodeURIComponent(subject),level].join('|'),plan=state.subjectGroups[relative];
      if(!plan?.active)continue;
      if(JSON.stringify(plan)!==JSON.stringify(expected[relative]))throw new Error('Subject groups changed. Refresh first.');
      writes[subjectGroupPlanKey_(year,term,subject,level)]=JSON.stringify({...plan,groups:plan.groups.map(group=>({...group,teacher:''}))});
    }
    if(Object.keys(writes).length)props.setProperties(writes);
    return schoolYearState_(year,{...saved,...writes}).subjectGroups;
  }finally{lock.releaseLock();}
}

const STAFFING_POSTS = [
  {id:'karl', teacher:'planned-hire:1', replaces:'staff:15', title:'Karl replacement', courses:'English', kind:'replacement'},
  {id:'cezar', teacher:'planned-hire:2', replaces:'staff:27', title:'Cezar replacement after HS transfer', courses:'PE', kind:'replacement'},
  {id:'english', title:'Additional English', courses:'English', kind:'expansion'},
  {id:'maths', title:'Additional Maths', courses:'Maths', kind:'expansion'},
  {id:'science', title:'Additional Science', courses:'Science', kind:'expansion'},
  {id:'arabic', title:'Additional Arabic', courses:'Arabic', kind:'expansion'},
  {id:'arts', title:'Additional Art / Music', courses:'Art / Music', kind:'expansion'}
];

function analyticsValue_(saved, key) {
  return JSON.parse(saved['ANALYTICS|' + key] || 'null');
}

function saveAnalyticsInput(key, value, previous) {
  requireSchoolPlannerEditor_();
  const limits = [
    [/^enrollment\|(?:20(?:2[6-9]|3[01])|contingency)\|[678]\|\d{1,2}$/,0,500],
    [/^size\|(?:current|one|all|202[6-9]|203[01]|contingency)\|S[12]\|[^|]{1,90}\|[678]\|[^|]{1,90}$/,0,500],
    [/^allowance\|20(?:2[6-9]|3[01])\|S[12]\|[^|]{1,100}$/,0,40],
    [/^fte\|20(?:2[6-9]|3[01])\|[^|]{1,100}$/,0,1],
    [/^cap\|20(?:2[6-9]|3[01])$/,1,40],
    [/^monitors\|20(?:2[6-9]|3[01])\|S[12]\|\d{1,2}$/,0,50],
    [/^travel\|[^|]{1,90}\|[^|]{1,90}$/,0,120]
  ];
  const limit=limits.find(([pattern])=>pattern.test(key));
  const post=/^post\|20(?:2[7-9]|3[01])\|(karl|cezar|english|maths|science|arabic|arts|other)$/.test(key);
  const calendar=/^blocked\|(?:current|one|all|202[6-9]|203[01]|contingency)\|S[12]\|[^|]{1,90}$/.test(key);
  const valueType=/^size\|/.test(key);
  const size=valueType&&typeof value==='object'&&value!==null;
  const number=size?value.count:value;
  if (!limit&&!post&&!calendar) throw new Error('Unknown analytics input.');
  if (value!==null&&(
    limit&&(!Number.isFinite(number)||number<limit[1]||number>limit[2]||
      (/^(size|enrollment|monitors)\|/.test(key)&&!Number.isInteger(number))||
      (size&&!['actual','estimate'].includes(value.source))) ||
    post&&(!value||!['requested','approved','excluded'].includes(value.status)||
      typeof value.teacher!=='string'||value.teacher.length>100||
      (value.title!==undefined&&(typeof value.title!=='string'||value.title.length>90))||
      (value.courses!==undefined&&(typeof value.courses!=='string'||value.courses.length>130))||
      (key.endsWith('|other')&&value.status!=='excluded'&&(!value.title?.trim()||!value.courses?.trim()||
        value.courses==='To confirm'||value.title==='Additional post under consideration'))) ||
    calendar&&(!Array.isArray(value)||value.length>120||value.some(slot=>!/^([0-6]):[\w-]{1,80}$/.test(slot)))
  )) throw new Error('Check the value and try again.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties=PropertiesService.getScriptProperties();
    const roomSetting=calendar||valueType;
    const id='ANALYTICS|'+(roomSetting?roomYearSettingKey_(key):key);
    const current=roomSetting?roomYearSetting_(properties.getProperties(),key):JSON.parse(properties.getProperty(id)||'null');
    if (JSON.stringify(current)!==JSON.stringify(previous??null)) {
      throw new Error('This input changed elsewhere. Refresh and try again.');
    }
    if(post&&value?.teacher&&value.status!=='excluded'){
      const saved=properties.getProperties(),year=Number(key.split('|')[1]);
      const state=schoolYearState_(year,saved);
      if(!state.teachers.some(teacher=>teacher.id===value.teacher))throw new Error('Choose an active teacher.');
      if(staffingPosts_(year,saved).some(item=>item.id!==key.split('|')[2]&&item.status!=='excluded'&&item.teacher===value.teacher)){
        throw new Error('This teacher is already linked to a staffing post.');
      }
    }
    if(value===null&&!roomSetting) properties.deleteProperty(id);
    else properties.setProperty(id,JSON.stringify(value));
    return value;
  } finally { lock.releaseLock(); }
}

function staffingPosts_(year,saved){
  if(year===2026)return [];
  const setup=JSON.parse(saved['AY-setup|'+year]||'null');
  if(setup)return setup.additions.map(post=>({id:post.id,teacher:post.id,title:post.name,courses:'To confirm',kind:post.kind,replaces:post.replaces,status:'requested'}));
  return [...STAFFING_POSTS,{id:'other',title:'Additional post under consideration',courses:'To confirm',kind:'expansion'}]
    .map(post=>{
      let result={...post,status:post.id==='other'?'excluded':'requested'};
      for(let plan=2027;plan<=year;plan++)result={...result,...analyticsValue_(saved,'post|'+plan+'|'+post.id)};
      return result;
    });
}

function effectiveGroups_(state, section, term) {
  const groups = section.groups.slice();
  for (const grade of schoolGradeIds_(state.structure||schoolStructure_(0,{}))) {
    const plan = state.subjectGroups[[term,encodeURIComponent(section.id),grade].join('|')];
    if (!plan?.active) continue;
    for (let index=groups.length-1;index>=0;index--) if(groups[index].grade===grade) groups.splice(index,1);
    groups.push(...plan.groups.map(({name,periods,teacher,seats})=>({
      grade,name,periods,seats,subjectGroup:true,assigned:teacher?[teacher]:[]
    })));
  }
  return groups;
}

function studentPlanningData_(year,saved,state) {
  const record=analyticsValue_(saved,'student-plan|'+year);
  const grades=schoolGradeIds_(state.structure||schoolStructure_(year,saved)).map(grade=>{
    const sections=state.setup?Array.from({length:state.setup.counts[grade]},(_,i)=>i+1):[1,2,3,4,5,...(state.extraClasses||[]).filter(item=>item.grade===grade).map(item=>item.number)].sort((a,b)=>a-b);
    return {grade,sections:sections.map(number=>[number,analyticsValue_(saved,'enrollment|'+year+'|'+grade+'|'+number)])};
  });
  return {year,record,grades,revision:JSON.stringify([record,grades])};
}

function getStudentPlanning(year) {
  allocationYear_(year);
  const saved=PropertiesService.getScriptProperties().getProperties();
  return studentPlanningData_(year,saved,schoolYearState_(year,saved));
}

function saveStudentPlanning(year,value,sections,previous) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const valid=(n,min,max)=>n===null||(Number.isInteger(n)&&n>=min&&n<=max);
  if(!value||!valid(value.total,0,4500)||![6,7,8].every(grade=>
    valid(value.grades?.[grade],0,1500)&&valid(value.classes?.[grade],1,30))||
    !Array.isArray(sections)||sections.some(row=>!Array.isArray(row)||row.length!==3||!valid(row[2],0,500))) {
    throw new Error('Enter whole numbers or leave the count blank.');
  }
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties=PropertiesService.getScriptProperties(), saved=properties.getProperties();
    const current=studentPlanningData_(year,saved,schoolYearState_(year,saved));
    if(current.revision!==previous?.revision)throw new Error('This year changed elsewhere. Reopen Students and try again.');
    const expected=current.grades.flatMap(g=>g.sections.map(([n])=>g.grade+'|'+n));
    const requested=sections.map(([grade,n])=>grade+'|'+n);
    if(expected.join(',')!==requested.join(','))throw new Error('The section list changed. Reopen Students and try again.');
    const updates={['ANALYTICS|student-plan|'+year]:JSON.stringify({
      total:value.total,grades:value.grades,classes:year===FIRST_ALLOCATION_YEAR?{}:value.classes
    })};
    for(const [grade,number,count] of sections)updates['ANALYTICS|enrollment|'+year+'|'+grade+'|'+number]=JSON.stringify(count);
    properties.setProperties(updates);
    return studentPlanningData_(year,{...saved,...updates},schoolYearState_(year,saved));
  } finally {lock.releaseLock();}
}

function allocationGroupEnrollment_(subject,group,enrolment) {
  const half=subject==='PE'||(subject==='Visual Art'&&group.grade>6);
  const rotation=subject==='Drama'||subject==='Music';
  const stream=/^Maths (Essential|Enriched)$/.test(subject);
  const split=half||rotation;
  const number=name=>Number(half?name.slice(0,-1):rotation?name.slice(1):name);
  const members=group.subjectGroup?[]:(group.members||[group.name]).map(number);
  const sections=enrolment[group.grade]||[];
  const counts=members.map(member=>sections.find(([section])=>section===member)?.[1]);
  const seats=stream||!counts.length||counts.some(count=>count==null)?null:
    counts.reduce((total,count)=>total+(split?Math.ceil(count/2):count),0);
  return {members,split,stream,seats};
}

function allocationGroupSize_(group,calculated,override) {
  if(override?.count!=null)return {seats:override.count,source:override.source||'group override'};
  if(group.seats!=null)return {seats:group.seats,source:'subject group'};
  return {seats:calculated.seats,source:calculated.seats==null?'':calculated.split?'split from section enrollment':'section enrollment'};
}

function staffingCoverageKey_(subject,group) {
  const name=String(subject).trim().toLowerCase().replace(/^visual arts$/,'visual art');
  const label=String(group).trim().toLowerCase().replace(/\s*\+\s*/g,' + ');
  const rotation=/^(drama|music|maths enriched|maths essential)$/.test(name);
  return name+'|'+(rotation?label.replace(/^(grade [678] \d+)[ab]$/,'$1'):label);
}

function getStaffingPlanningData(year) {
  allocationYear_(year);
  const saved=PropertiesService.getScriptProperties().getProperties(), state=schoolYearState_(year,saved);
  if(!state.semesters)return JSON.stringify({year,active:false});
  const roomPlan=roomRegistry_(saved);
  const scenario=roomPlanYear_(year);
  const studentPlan=studentPlanningData_(year,saved,state);
  const enrolment=Object.fromEntries(studentPlan.grades.map(g=>[g.grade,g.sections]));
  const [publishedNames,subjects,published]=PUBLISHED_TIMETABLE;
  const teachers=state.teachers.map(teacher=>{
    const original=/^staff:\d+$/.test(teacher.id)?publishedNames[Number(teacher.id.slice(6))]:'';
    const names=original?.split(',').map(name=>name.trim()).reverse().join(' ');
    const nickname=names&&TEACHER_ALIASES[names];
    return {...teacher,aliases:[teacher.name,original,nickname&&nickname+' '+original.split(',')[0]].filter(Boolean)};
  });
  const terms={};
  for(const term of schoolTermIds_(state.structure)){
    const draft=readScheduleDraft_(saved,scheduleDraftKey_(year,term));
    const sections=state.semesters[term];
    const leaders=new Set(sections.find(section=>section.id==='Subject Leader')?.groups.flatMap(g=>g.assigned)||[]);
    const allowances=Object.fromEntries(teachers.map(({id})=>[id,Math.min(leaders.has(id)?22:40,
      analyticsValue_(saved,'allowance|'+year+'|'+term+'|'+id)??analyticsValue_(saved,'cap|'+year)??27)]));
    const expectedGroups=[];
    const groupRows=sections.flatMap(section=>effectiveGroups_(state,section,term).filter(g=>g.grade).map(g=>{
      const label=name=>'Grade '+g.grade+' '+name;
      const names=[coverGradeGroup_(section.id,g),...(g.members||[]).map(name=>
        coverGradeGroup_(section.id,{...g,name,members:undefined}))];
      expectedGroups.push({periods:g.periods,slots:new Set(),keys:names.map(name=>staffingCoverageKey_(section.id,label(name)))});
      const calculated=allocationGroupEnrollment_(section.id,g,enrolment);
      const key=[term,section.id,g.grade,g.name].join('|');
      const override=roomYearSetting_(saved,'size|'+scenario+'|'+key);
      const {seats}=allocationGroupSize_(g,calculated,override);
      const {members,split,stream}=calculated;
      return {subject:section.id,grade:g.grade,name:g.name,members,periods:g.periods,singles:g.singles,doubles:g.doubles,seats,split,stream,
        assigned:g.assigned,room:roomPlan.assignments[scenario][key]??''};
    }));
    let entries=draft.entries;
    if(!entries.length&&year===2026){
      entries=published[term].flatMap(([grade,group,course,teacher])=>{
        if(!grade)return [];
        const title=subjects[course],key=[term,title,grade,group].join('|');
        return (PUBLISHED_GROUP_SLOTS[key]||[]).map(slot=>({title,type:'class',day:Math.floor(slot/8),
          start:'p'+(slot%8+1),length:1,groups:['Grade '+grade+' '+coverGradeGroup_(title,{name:group,grade})],
          teachers:[iqraDisplayName_(publishedNames[teacher])],roomId:roomPlan.assignments.current[key]||''}));
      });
    }
    const timing={}, daily=[], slotTeachers={}, roomUse={};
    let placed=0, missingRoom=0, classMinutes=0, otherMinutes=0, unmatchedPeriods=0, noTeacherPeriods=0;
    const expectedByKey=new Map();
    for(const group of expectedGroups)for(const key of group.keys){
      if(!expectedByKey.has(key))expectedByKey.set(key,new Set());
      expectedByKey.get(key).add(group);
    }
    for(const day of draft.setup.days){
      let phase=0;
      const blocks=scheduleDayBlocks_(draft.setup,day).flatMap(block=>{
        if(block.type==='break')phase=Math.min(phase+1,2);
        return block.type==='period'?[{...block,phase}]:[];
      });
      const perTeacher={}, concurrency=new Map();
      let teacherPeriods=0, minutes=0;
      for(const entry of entries.filter(e=>e.day===day.weekday)){
        const start=blocks.findIndex(block=>block.id===entry.start);
        if(start<0)continue;
        const span=blocks.slice(start,start+entry.length);
        const matched=entry.type==='class'?new Set((entry.groups||[]).flatMap(name=>
          [...(expectedByKey.get(staffingCoverageKey_(entry.title,name))||[])])):new Set();
        for(const block of span){
          const slot=day.weekday+':'+block.id;
          for(const name of new Set(entry.teachers)){
            perTeacher[name]=(perTeacher[name]||0)+1;
            teacherPeriods++;minutes+=block.minutes;
            if(entry.type==='class')classMinutes+=block.minutes;
            else otherMinutes+=block.minutes;
            if(!concurrency.has(slot))concurrency.set(slot,new Set());
            concurrency.get(slot).add(name);
          }
          if(entry.type!=='class')continue;
          placed++;
          if(!matched.size)unmatchedPeriods++;
          if(!entry.teachers.length)noTeacherPeriods++;
          else for(const group of matched)group.slots.add(slot);
          if(!timing[entry.title])timing[entry.title]={};
          const buckets=timing[entry.title][day.weekday]||(timing[entry.title][day.weekday]=[0,0,0]);
          buckets[block.phase]++;
          if(!entry.roomId){missingRoom++;continue;}
          const usage=roomUse[entry.roomId]||(roomUse[entry.roomId]={slots:{},teachers:[]});
          usage.slots[slot]=(usage.slots[slot]||0)+1;
          for(const name of entry.teachers)if(!usage.teachers.includes(name))usage.teachers.push(name);
        }
      }
      daily.push({day:day.weekday,slots:blocks.length,teacherPeriods,minutes,peak:Math.max(0,...[...concurrency.values()].map(set=>set.size))});
      slotTeachers[day.weekday]=perTeacher;
    }
    const blocked={}, scenarioAvailability={one:{},all:{}};
    for(const room of roomPlan.rooms){
      const value=roomYearSetting_(saved,'blocked|'+scenario+'|'+term+'|'+room.id);
      if(Array.isArray(value))blocked[room.id]=value.length;
      for(const key of Object.keys(scenarioAvailability)){
        const projected=roomYearSetting_(saved,'blocked|'+key+'|'+term+'|'+room.id);
        if(Array.isArray(projected))scenarioAvailability[key][room.id]=projected.length;
      }
    }
    const extraProfiles=Object.fromEntries(schoolGradeIds_(state.structure).map(grade=>{
      const number=Math.max(...enrolment[grade].map(([n])=>n))+1;
      return [grade,[0,1].map(offset=>extraClassGroups_(grade,number+offset,term).flatMap(([subject,periods,groups])=>
        groups.map(()=>({subject,periods,smaller:groups.length>1||subject==='Drama'||subject==='Music',
          stream:/^Maths (Essential|Enriched)$/.test(subject)}))))];
    }));
    const coverage=expectedGroups.reduce((result,group)=>{
      result.required+=group.periods;
      result.matched+=Math.min(group.periods,group.slots.size);
      result.extra+=Math.max(0,group.slots.size-group.periods);
      return result;
    },{required:0,matched:0,extra:0,unmatchedPeriods,noTeacherPeriods,classMinutes,otherMinutes});
    const unscheduled=draft.entries.filter(entry=>entry.type==='class'&&entry.day===null).reduce((sum,e)=>sum+e.length,0);
    coverage.unscheduled=unscheduled;
    coverage.complete=coverage.required>0&&coverage.matched===coverage.required&&
      !coverage.extra&&!unmatchedPeriods&&!noTeacherPeriods&&!unscheduled;
    terms[term]={groups:groupRows,allowances,extraProfiles,daily,slotTeachers,timing,placed,missingRoom,blocked,scenarioAvailability,coverage,
      roomUse:Object.fromEntries(Object.entries(roomUse).map(([id,usage])=>[id,
        {used:Object.keys(usage.slots).length,overlaps:Object.values(usage.slots).filter(n=>n>1).length,teachers:usage.teachers}])),
      timingSource:draft.entries.length?'Saved timetable':year===2026?'Published timetable':'No saved timetable'};
  }
  const rooms=roomPlan.rooms.filter(room=>room.teaching!==false&&room.id!=='gym-published').map(room=>{
    const canonical=name=>String(name||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/\(.*?\)/g,'')
      .replace(/[^\p{L}\p{N}\s,]/gu,' ').split(/[\s,]+/).filter(Boolean);
    const holder=String(room.holder||'');
    const candidates=(room.subject==='PE'?[]:holder.split('/')).filter(name=>!/\bfloating\b/i.test(name)).map(canonical).filter(tokens=>tokens.length>=2);
    const bases=teachers.filter(teacher=>teacher.aliases.some(alias=>{
      const tokens=canonical(alias);
      return candidates.some(parts=>parts.every(part=>tokens.includes(part)));
    })).map(t=>t.id);
    return {id:room.id,name:room.name,subjects:room.subject.split(/\s*\/\s*(?=(?:Design\/Digital Technology|Arabic Social Studies)$)/),
      capacity:room.capacity,practical:room.practical,shared:room.shared,holder,bases};
  });
  return JSON.stringify({year,active:true,structure:state.structure,teachers,enrolment,studentRecord:studentPlan.record,rooms,terms});
}

function getWorkforceDashboard() {
  const saved = PropertiesService.getScriptProperties().getProperties();
  const years = [];
  for (const year of schoolYearChoices_(saved)) {
    const state = schoolYearState_(year, saved);
    if (!state.semesters) {
      years.push({year, active: false});
      continue;
    }
    const teachers = [...state.teachers, ...state.deletedTeachers];
    const names = new Map(teachers.map(teacher => [teacher.id, teacher.name]));
    const active = new Set(state.teachers.map(teacher => teacher.id));
    const inputs=Object.fromEntries(Object.entries(saved).filter(([key])=>key.startsWith('ANALYTICS|')&&
      key.split('|')[2]===String(year)).map(([key,value])=>[key.slice(10),JSON.parse(value)]));
    const sectionsByGrade=schoolGradeIds_(state.structure).map(grade=>({grade,sections:state.setup?Array.from({length:state.setup.counts[grade]},(_,i)=>i+1):[1,2,3,4,5,
      ...state.extraClasses.filter(item=>item.grade===grade).map(item=>item.number)]}));
    const gradeCoverage=[];
    const subjects = new Map();
    const termOrder=schoolTermIds_(state.structure);
    const emptyLoad=()=>Object.fromEntries(termOrder.map(term=>[term,{}]));
    const loads = new Map(state.teachers.map(teacher => [teacher.id,emptyLoad()]));
    for (const [term, sections] of Object.entries(state.semesters)) {
      for (const section of sections) {
        if (!subjects.has(section.id)) subjects.set(section.id, {name: section.label});
        const metrics = {periods: 0, open: 0, groups: 0};
        const effective=effectiveGroups_(state,section,term);
        const groupNames=new Map();
        for(const group of effective){
          const key=JSON.stringify([group.grade,group.name.trim().toLowerCase()]);
          groupNames.set(key,(groupNames.get(key)||0)+1);
        }
        for (const group of effective) {
          const assignees = [...new Set(group.assigned)];
          const assigned=assignees.filter(id=>active.has(id)).length;
          const monitors=inputs['monitors|'+year+'|'+term+'|'+group.row];
          const missing=section.breakDuty?(monitors===undefined?0:Math.max(0,monitors-assigned)*group.periods):
            assigned?0:group.periods;
          metrics.groups++;
          metrics.periods += group.periods * (section.breakDuty ? monitors??assignees.length : 1);
          metrics.open += missing;
          if(section.breakDuty&&monitors===undefined) metrics.unknown=(metrics.unknown||0)+1;
          if(group.grade||section.breakDuty) gradeCoverage.push({
            term,subject:section.id,grade:group.grade,name:group.name,row:group.row,periods:group.periods,
            missing,inactive:assignees.filter(id=>!active.has(id)).map(id=>names.get(id)||id),
            duplicate:groupNames.get(JSON.stringify([group.grade,group.name.trim().toLowerCase()]))>1||
              (!section.breakDuty&&assignees.length>1),
            activeAssigned:assigned,assignedIds:assignees,requiredMonitors:monitors,
            eligible:section.teachers.filter(id=>active.has(id))
          });
          for (const id of assignees) {
            if (!loads.has(id)) loads.set(id,emptyLoad());
            const load = loads.get(id)[term];
            load[section.id] = (load[section.id] || 0) + group.periods;
          }
        }
        subjects.get(section.id)[term] = metrics;
      }
    }
    const plannedGroups = Object.entries(state.subjectGroups).flatMap(([key, plan]) => {
      const [term, subject, grade] = key.split('|');
      const course=state.semesters[term]?.find(section=>section.id===decodeURIComponent(subject));
      const original=course?.groups.filter(group=>group.grade===Number(grade))||[];
      const net=plan.groups.reduce((sum,group)=>sum+group.periods,0)-original.reduce((sum,group)=>sum+group.periods,0);
      const requirement=[...new Set(original.map(group=>group.periods))];
      return plan.groups.map(group => ({...group, active:plan.active, net, requirement,term, subject: decodeURIComponent(subject),
        grade: Number(grade), teacher: names.get(group.teacher) || group.teacher}));
    });
    const setupHireIds=new Set(teachers.filter(t=>t.hireKind).map(t=>t.id));
    const isNewHire = id => setupHireIds.has(id) || id.startsWith('planned-hire:') ||
      /^New\s+\d+$/i.test(names.get(id) || '');
    years.push({year, active: true, headcount: active.size,termOrder,structure:state.structure,
      plannedHires: state.teachers.filter(teacher => isNewHire(teacher.id)).length,
      sections: sectionsByGrade.map(row=>row.sections.length),
      subjects: [...subjects.values()],
      teachers: [...loads].map(([id, terms]) => ({
        id, name: names.get(id) || id, active: active.has(id), newHire: isNewHire(id), ...terms
      }))
        .sort((a, b) => a.name.localeCompare(b.name)), plannedGroups,gradeCoverage,sectionsByGrade,inputs,
      posts:staffingPosts_(year,saved)});
  }
  return years;
}

function getAllocationYear(year) {
  allocationYear_(year);
  const properties = PropertiesService.getScriptProperties();
  let saved = properties.getProperties();
  if(year===CONTINGENCY_PLAN&&saved['AY-contingency-retired'])return schoolYearState_(year,saved);
  if (year===CONTINGENCY_PLAN && (!saved['AY-contingency-ready'] || !saved['AY-contingency-spread-v1'])) {
    requireSchoolPlannerEditor_();
  }
  if (year === CONTINGENCY_PLAN && !saved['AY-contingency-ready']) {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      saved = properties.getProperties();
      if (!saved['AY-contingency-ready']) {
        const snapshot = {};
        for (const [key, value] of Object.entries(saved)) {
          const [type, source, ...rest] = key.split('|');
          if (source === String(FIRST_ALLOCATION_YEAR) &&
              ['AY-roster', 'AY-eligibility', 'AY-rows'].includes(type)) {
            snapshot[[type, 'contingency-base', ...rest].join('|')] = value;
          }
        }
        snapshot['AY-contingency-ready'] = 'true';
        properties.setProperties(snapshot);
        Object.assign(saved, snapshot);
      }
    } finally {
      lock.releaseLock();
    }
  }
  if (year === CONTINGENCY_PLAN && !saved['AY-contingency-spread-v1']) {
    applyContingencyStaffSpread_();
    saved = properties.getProperties();
  }
  return schoolYearState_(year, saved);
}

function applyContingencyStaffSpread_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const saved = properties.getProperties();
    if (saved['AY-contingency-spread-v1']) return;
    const year = CONTINGENCY_PLAN;
    const state = schoolYearState_(year, saved);
    const rosterKey = 'AY-roster|' + year;
    const roster = JSON.parse(saved[rosterKey] || '{}');
    const english = 'contingency:english-backfill', pe = 'contingency:pe';
    roster[english] = {name: 'New English · Karl replacement'};
    roster[pe] = {name: 'New PE · Middle School'};
    const updates = {[rosterKey]: JSON.stringify(roster)};
    const staff = index => typeof index === 'number' ? 'staff:' + index : index;
    for (const [term, sections] of Object.entries(state.semesters)) {
      const overrides = new Map();
      const course = subject => sections.find(section => section.id === subject);
      const assign = (subject, group, teacher) => {
        if (!group) throw new Error('Missing Contingency group in ' + subject + ' (' + term + ').');
        const key = schoolYearSectionKey_(year, term, subject);
        if (!overrides.has(key)) overrides.set(key, JSON.parse(saved[key] || '{}'));
        overrides.get(key)[group.row] = [staff(teacher)];
      };
      const set = (subject, grade, names, teacher) => {
        for (const name of names) assign(subject, course(subject).groups.find(group =>
          group.grade === grade && group.name === String(name)), teacher);
      };
      const spread = (subject, grade, teachers) => teachers.forEach((teacher, index) =>
        set(subject, grade, [index + 1], teacher));

      spread('English', 6, [english, english, english, english, 23, 23]);
      spread('English', 7, [25,25,25,25,23]);
      spread('English', 8, [12,12,12,12,23]);
      spread('Arabic', 6, [6,6,6,6,29,29]);
      spread('Arabic', 7, [29,29,3,3,3]);
      spread('Arabic', 8, [0,0,0,0,3]);
      spread('Science', 6, [11,11,11,11,10,10]);
      spread('Science', 7, [2,2,2,2,10]);
      spread('Science', 8, [1,1,1,1,10]);

      course('PE').groups.filter(group => group.assigned.includes(staff(27)))
        .forEach(group => assign('PE', group, pe));
      set('PE', 6, ['61'], 26);
      set('PE', 6, ['62'], pe);
      set('PE', 7, ['11','21'], pe);

      set('Maths', 6, [6], 16);
      set('Maths Essential', 8, [1], 19);
      const mathsKey = combinationKey_(year, term, 'Maths Essential');
      const combined = JSON.parse(saved[mathsKey] || '[]');
      const pair = ['2','4'].map(name => course('Maths Essential').groups.find(group =>
        group.grade === 8 && group.name === name));
      if (pair.some(group => !group)) throw new Error('Essential Maths groups 2 and 4 must be separate before applying the spread.');
      combined.push({row: 'combined:contingency-essential-2-4', members: pair.map(group => group.row), assigned: [staff(19)]});
      updates[mathsKey] = JSON.stringify(combined);

      set('Visual Art', 6, [6], 18);
      for (const [subject, teacher] of [['Music',28],['Drama',17],['Arabic Social Studies',7],
        ['Islamic Studies',22],['STEM',8],['Life Skills',13]]) {
        set(subject, 6, [subject === 'Music' || subject === 'Drama' ? (term === 'S1' ? '16' : '26') : 6], teacher);
      }
      set(term === 'S1' ? 'Design/Digital Technology' : 'Social Studies English', 6, [6], term === 'S1' ? 8 : 20);
      set('Life Skills', 7, [4,5], 13);
      set('Life Skills', 7, [2], 25);
      set('Life Skills', 8, [1], 13);
      set('Life Skills', 8, [2], 20);
      for (const [key, values] of overrides) updates[key] = JSON.stringify(values);
    }
    roster['staff:15'] = {...roster['staff:15'], deleted: true};
    roster['staff:27'] = {...roster['staff:27'], deleted: true};
    updates[rosterKey] = JSON.stringify(roster);
    const result = schoolYearState_(year, {...saved, ...updates});
    for (const sections of Object.values(result.semesters)) {
      const open = sections.flatMap(section => section.breakDuty ? [] : section.groups.filter(group =>
        group.grade && (!group.assigned.length || group.assigned.some(id => ['staff:15','staff:27'].includes(id)))));
      if (open.length) throw new Error('The Contingency spread still contains ' + open.length + ' unresolved class assignments.');
    }
    updates['AY-contingency-spread-v1'] = 'true';
    properties.setProperties(updates);
  } finally {
    lock.releaseLock();
  }
}

// Published teaching-group rooms and periods from the September 2026 timetable.
const PUBLISHED_ROOM_ASSIGNMENTS = {"S1|Arabic|6|1":"m16","S1|Arabic|6|2":"m16","S1|Arabic|6|3":"m16","S1|Arabic|6|4":"m16","S1|Arabic|6|5":"m18","S1|Arabic Social Studies|6|1":"m21","S1|Arabic Social Studies|6|2":"m21","S1|Arabic Social Studies|6|3":"m21","S1|Arabic Social Studies|6|4":"m21","S1|Arabic Social Studies|6|5":"m21","S1|Design/Digital Technology|6|4":"stem","S1|Design/Digital Technology|6|5":"stem","S1|Drama|6|11":"m15","S1|Drama|6|12":"m15","S1|Drama|6|13":"m15","S1|Drama|6|14":"m15","S1|Drama|6|15":"m15","S1|English|6|1":"m13","S1|English|6|2":"m13","S1|English|6|3":"m13","S1|English|6|4":"m13","S1|English|6|5":"m10","S1|Islamic Studies|6|1":"m20","S1|Islamic Studies|6|2":"m20","S1|Islamic Studies|6|3":"m20","S1|Islamic Studies|6|4":"m20","S1|Islamic Studies|6|5":"m20","S1|Maths|6|1":"m2","S1|Maths|6|2":"m2","S1|Maths|6|3":"m2","S1|Maths|6|4":"m2","S1|Maths|6|5":"m8","S1|Music|6|11":"music","S1|Music|6|12":"music","S1|Music|6|13":"music","S1|Music|6|14":"music","S1|Music|6|15":"music","S1|PE|6|11":"gym-published","S1|PE|6|12":"gym-published","S1|PE|6|21":"gym-published","S1|PE|6|22":"gym-published","S1|PE|6|31":"gym-published","S1|PE|6|32":"gym-published","S1|PE|6|41":"gym-published","S1|PE|6|42":"gym-published","S1|PE|6|51":"gym-published","S1|PE|6|52":"gym-published","S1|STEM|6|1":"stem","S1|STEM|6|2":"stem","S1|STEM|6|3":"stem","S1|STEM|6|4":"stem","S1|STEM|6|5":"stem","S1|Science|6|1":"m7","S1|Science|6|2":"m7","S1|Science|6|3":"m7","S1|Science|6|4":"m7","S1|Science|6|5":"m5","S1|Social Studies English|6|1":"m14","S1|Social Studies English|6|2":"m14","S1|Social Studies English|6|3":"m14","S1|Visual Art|6|1":"art-f","S1|Visual Art|6|2":"art-f","S1|Visual Art|6|3":"art-k","S1|Visual Art|6|4":"art-k","S1|Visual Art|6|5":"art-f","S1|Arabic|7|1":"m18","S1|Arabic|7|2":"m18","S1|Arabic|7|3":"m18","S1|Arabic|7|4":"m17","S1|Arabic|7|5":"m17","S1|Arabic Social Studies|7|1":"m21","S1|Arabic Social Studies|7|2":"m21","S1|Arabic Social Studies|7|3":"m21","S1|Arabic Social Studies|7|4":"m21","S1|Arabic Social Studies|7|5":"m21","S1|Design/Digital Technology|7|3":"m22","S1|Design/Digital Technology|7|4":"m22","S1|Design/Digital Technology|7|5":"m22","S1|Drama|7|11":"m15","S1|Drama|7|12":"m15","S1|Drama|7|13":"m15","S1|Drama|7|14":"m15","S1|Drama|7|15":"m15","S1|English|7|1":"m11","S1|English|7|2":"m11","S1|English|7|3":"m11","S1|English|7|4":"m11","S1|English|7|5":"m10","S1|Islamic Studies|7|1":"m20","S1|Islamic Studies|7|2":"m20","S1|Islamic Studies|7|3":"m20","S1|Islamic Studies|7|4":"m20","S1|Islamic Studies|7|5":"m20","S1|Maths|7|1":"m3","S1|Maths|7|2":"m3","S1|Maths|7|3":"m3","S1|Maths|7|4":"m3","S1|Maths|7|5":"m9","S1|Music|7|11":"music","S1|Music|7|12":"music","S1|Music|7|13":"music","S1|Music|7|14":"music","S1|Music|7|15":"music","S1|PE|7|11":"gym-published","S1|PE|7|12":"gym-published","S1|PE|7|21":"gym-published","S1|PE|7|22":"gym-published","S1|PE|7|31":"gym-published","S1|PE|7|32":"gym-published","S1|PE|7|41":"gym-published","S1|PE|7|42":"gym-published","S1|PE|7|51":"gym-published","S1|PE|7|52":"gym-published","S1|Science|7|1":"m6","S1|Science|7|2":"m6","S1|Science|7|3":"m6","S1|Science|7|4":"m5","S1|Science|7|5":"m5","S1|Social Studies English|7|1":"m14","S1|Social Studies English|7|2":"m14","S1|Visual Art|7|11":"art-f","S1|Visual Art|7|12":"art-k","S1|Visual Art|7|21":"art-f","S1|Visual Art|7|22":"art-k","S1|Visual Art|7|31":"art-f","S1|Visual Art|7|32":"art-k","S1|Visual Art|7|41":"art-f","S1|Visual Art|7|42":"art-k","S1|Visual Art|7|51":"art-f","S1|Visual Art|7|52":"art-k","S1|Arabic|8|1":"m19","S1|Arabic|8|2":"m19","S1|Arabic|8|3":"m19","S1|Arabic|8|4":"m17","S1|Arabic|8|5":"m17","S1|Arabic Social Studies|8|1":"m21","S1|Arabic Social Studies|8|2":"m21","S1|Arabic Social Studies|8|3":"m21","S1|Arabic Social Studies|8|4":"m21","S1|Arabic Social Studies|8|5":"m21","S1|Design/Digital Technology|8|3":"m22","S1|Design/Digital Technology|8|4":"m22","S1|Design/Digital Technology|8|5":"m22","S1|Drama|8|11":"m15","S1|Drama|8|12":"m15","S1|Drama|8|13":"m15","S1|Drama|8|14":"m15","S1|Drama|8|15":"m15","S1|English|8|1":"m12","S1|English|8|2":"m12","S1|English|8|3":"m12","S1|English|8|4":"m12","S1|English|8|5":"m10","S1|Islamic Studies|8|1":"m21","S1|Islamic Studies|8|2":"m21","S1|Islamic Studies|8|3":"m21","S1|Islamic Studies|8|4":"m21","S1|Islamic Studies|8|5":"m21","S1|Maths Enriched|8|1":"m1","S1|Maths Enriched|8|2":"m1","S1|Maths Enriched|8|3":"m8","S1|Maths Essential|8|1":"m8","S1|Maths Essential|8|2":"m9","S1|Maths Essential|8|3":"m8","S1|Maths Essential|8|4":"m9","S1|Maths Essential|8|5":"m9","S1|Music|8|11":"music","S1|Music|8|12":"music","S1|Music|8|13":"music","S1|Music|8|14":"music","S1|Music|8|15":"music","S1|PE|8|11":"gym-published","S1|PE|8|12":"gym-published","S1|PE|8|21":"gym-published","S1|PE|8|22":"gym-published","S1|PE|8|31":"gym-published","S1|PE|8|32":"gym-published","S1|PE|8|41":"gym-published","S1|PE|8|42":"gym-published","S1|PE|8|51":"gym-published","S1|PE|8|52":"gym-published","S1|Science|8|1":"m4","S1|Science|8|2":"m4","S1|Science|8|3":"m4","S1|Science|8|4":"m4","S1|Science|8|5":"m5","S1|Social Studies English|8|1":"m14","S1|Social Studies English|8|2":"m14","S1|Visual Art|8|11":"art-f","S1|Visual Art|8|12":"art-k","S1|Visual Art|8|21":"art-f","S1|Visual Art|8|22":"art-k","S1|Visual Art|8|31":"art-f","S1|Visual Art|8|32":"art-k","S1|Visual Art|8|41":"art-f","S1|Visual Art|8|42":"art-k","S1|Visual Art|8|51":"art-f","S1|Visual Art|8|52":"art-k","S2|Arabic|6|1":"m16","S2|Arabic|6|2":"m16","S2|Arabic|6|3":"m16","S2|Arabic|6|4":"m16","S2|Arabic|6|5":"m18","S2|Arabic Social Studies|6|1":"m21","S2|Arabic Social Studies|6|2":"m21","S2|Arabic Social Studies|6|3":"m21","S2|Arabic Social Studies|6|4":"m21","S2|Arabic Social Studies|6|5":"m21","S2|Design/Digital Technology|6|1":"stem","S2|Design/Digital Technology|6|2":"stem","S2|Design/Digital Technology|6|3":"stem","S2|Drama|6|21":"m15","S2|Drama|6|22":"m15","S2|Drama|6|23":"m15","S2|Drama|6|24":"m15","S2|Drama|6|25":"m15","S2|English|6|1":"m13","S2|English|6|2":"m13","S2|English|6|3":"m13","S2|English|6|4":"m13","S2|English|6|5":"m10","S2|Islamic Studies|6|1":"m20","S2|Islamic Studies|6|2":"m20","S2|Islamic Studies|6|3":"m20","S2|Islamic Studies|6|4":"m20","S2|Islamic Studies|6|5":"m20","S2|Maths|6|1":"m2","S2|Maths|6|2":"m2","S2|Maths|6|3":"m2","S2|Maths|6|4":"m2","S2|Maths|6|5":"m8","S2|Music|6|21":"music","S2|Music|6|22":"music","S2|Music|6|23":"music","S2|Music|6|24":"music","S2|Music|6|25":"music","S2|PE|6|11":"gym-published","S2|PE|6|12":"gym-published","S2|PE|6|21":"gym-published","S2|PE|6|22":"gym-published","S2|PE|6|31":"gym-published","S2|PE|6|32":"gym-published","S2|PE|6|41":"gym-published","S2|PE|6|42":"gym-published","S2|PE|6|51":"gym-published","S2|PE|6|52":"gym-published","S2|STEM|6|1":"stem","S2|STEM|6|2":"stem","S2|STEM|6|3":"stem","S2|STEM|6|4":"stem","S2|STEM|6|5":"stem","S2|Science|6|1":"m7","S2|Science|6|2":"m7","S2|Science|6|3":"m7","S2|Science|6|4":"m7","S2|Science|6|5":"m5","S2|Social Studies English|6|4":"m14","S2|Social Studies English|6|5":"m14","S2|Visual Art|6|1":"art-f","S2|Visual Art|6|2":"art-f","S2|Visual Art|6|3":"art-k","S2|Visual Art|6|4":"art-k","S2|Visual Art|6|5":"art-f","S2|Arabic|7|1":"m18","S2|Arabic|7|2":"m18","S2|Arabic|7|3":"m18","S2|Arabic|7|4":"m17","S2|Arabic|7|5":"m17","S2|Arabic Social Studies|7|1":"m21","S2|Arabic Social Studies|7|2":"m21","S2|Arabic Social Studies|7|3":"m21","S2|Arabic Social Studies|7|4":"m21","S2|Arabic Social Studies|7|5":"m21","S2|Design/Digital Technology|7|1":"m22","S2|Design/Digital Technology|7|2":"m22","S2|Drama|7|21":"m15","S2|Drama|7|22":"m15","S2|Drama|7|23":"m15","S2|Drama|7|24":"m15","S2|Drama|7|25":"m15","S2|English|7|1":"m11","S2|English|7|2":"m11","S2|English|7|3":"m11","S2|English|7|4":"m11","S2|English|7|5":"m10","S2|Islamic Studies|7|1":"m20","S2|Islamic Studies|7|2":"m20","S2|Islamic Studies|7|3":"m20","S2|Islamic Studies|7|4":"m20","S2|Islamic Studies|7|5":"m20","S2|Maths|7|1":"m3","S2|Maths|7|2":"m3","S2|Maths|7|3":"m3","S2|Maths|7|4":"m3","S2|Maths|7|5":"m9","S2|Music|7|21":"music","S2|Music|7|22":"music","S2|Music|7|23":"music","S2|Music|7|24":"music","S2|Music|7|25":"music","S2|PE|7|11":"gym-published","S2|PE|7|12":"gym-published","S2|PE|7|21":"gym-published","S2|PE|7|22":"gym-published","S2|PE|7|31":"gym-published","S2|PE|7|32":"gym-published","S2|PE|7|41":"gym-published","S2|PE|7|42":"gym-published","S2|PE|7|51":"gym-published","S2|PE|7|52":"gym-published","S2|Science|7|1":"m6","S2|Science|7|2":"m6","S2|Science|7|3":"m6","S2|Science|7|4":"m5","S2|Science|7|5":"m5","S2|Social Studies English|7|3":"m14","S2|Social Studies English|7|4":"m14","S2|Social Studies English|7|5":"m14","S2|Visual Art|7|11":"art-f","S2|Visual Art|7|12":"art-k","S2|Visual Art|7|21":"art-f","S2|Visual Art|7|22":"art-k","S2|Visual Art|7|31":"art-f","S2|Visual Art|7|32":"art-k","S2|Visual Art|7|41":"art-f","S2|Visual Art|7|42":"art-k","S2|Visual Art|7|51":"art-f","S2|Visual Art|7|52":"art-k","S2|Arabic|8|1":"m19","S2|Arabic|8|2":"m19","S2|Arabic|8|3":"m19","S2|Arabic|8|4":"m17","S2|Arabic|8|5":"m17","S2|Arabic Social Studies|8|1":"m21","S2|Arabic Social Studies|8|2":"m21","S2|Arabic Social Studies|8|3":"m21","S2|Arabic Social Studies|8|4":"m21","S2|Arabic Social Studies|8|5":"m21","S2|Design/Digital Technology|8|1":"m22","S2|Design/Digital Technology|8|2":"m22","S2|Drama|8|21":"m15","S2|Drama|8|22":"m15","S2|Drama|8|23":"m15","S2|Drama|8|24":"m15","S2|Drama|8|25":"m15","S2|English|8|1":"m12","S2|English|8|2":"m12","S2|English|8|3":"m12","S2|English|8|4":"m12","S2|English|8|5":"m10","S2|Islamic Studies|8|1":"m21","S2|Islamic Studies|8|2":"m21","S2|Islamic Studies|8|3":"m21","S2|Islamic Studies|8|4":"m21","S2|Islamic Studies|8|5":"m21","S2|Maths Enriched|8|1":"m1","S2|Maths Enriched|8|2":"m1","S2|Maths Enriched|8|3":"m8","S2|Maths Essential|8|1":"m8","S2|Maths Essential|8|2":"m9","S2|Maths Essential|8|3":"m8","S2|Maths Essential|8|4":"m9","S2|Maths Essential|8|5":"m9","S2|Music|8|21":"music","S2|Music|8|22":"music","S2|Music|8|23":"music","S2|Music|8|24":"music","S2|Music|8|25":"music","S2|PE|8|11":"gym-published","S2|PE|8|12":"gym-published","S2|PE|8|21":"gym-published","S2|PE|8|22":"gym-published","S2|PE|8|31":"gym-published","S2|PE|8|32":"gym-published","S2|PE|8|41":"gym-published","S2|PE|8|42":"gym-published","S2|PE|8|51":"gym-published","S2|PE|8|52":"gym-published","S2|Science|8|1":"m4","S2|Science|8|2":"m4","S2|Science|8|3":"m4","S2|Science|8|4":"m4","S2|Science|8|5":"m5","S2|Social Studies English|8|3":"m14","S2|Social Studies English|8|4":"m14","S2|Social Studies English|8|5":"m14","S2|Visual Art|8|11":"art-f","S2|Visual Art|8|12":"art-k","S2|Visual Art|8|21":"art-f","S2|Visual Art|8|22":"art-k","S2|Visual Art|8|31":"art-f","S2|Visual Art|8|32":"art-k","S2|Visual Art|8|41":"art-f","S2|Visual Art|8|42":"art-k","S2|Visual Art|8|51":"art-f","S2|Visual Art|8|52":"art-k"};
const PUBLISHED_GROUP_SLOTS = {"S1|Arabic|6|1":[0,12,15,20,29,33],"S1|Arabic|6|2":[7,13,16,19,25,30],"S1|Arabic|6|3":[1,6,11,17,22,27],"S1|Arabic|6|4":[2,8,10,21,31,37],"S1|Arabic|6|5":[2,12,18,22,25,35],"S1|Arabic Social Studies|6|1":[7,10],"S1|Arabic Social Studies|6|2":[2,20],"S1|Arabic Social Studies|6|3":[12,30],"S1|Arabic Social Studies|6|4":[3,16],"S1|Arabic Social Studies|6|5":[5,19],"S1|Design/Digital Technology|6|4":[13,24,35],"S1|Design/Digital Technology|6|5":[9,27,37],"S1|Drama|6|11":[25],"S1|Drama|6|12":[3],"S1|Drama|6|13":[37],"S1|Drama|6|14":[1],"S1|Drama|6|15":[0],"S1|English|6|1":[1,11,18,21,27,36],"S1|English|6|2":[0,6,15,17,31,34],"S1|English|6|3":[3,9,16,23,24,28],"S1|English|6|4":[5,7,14,19,26,33],"S1|English|6|5":[7,17,20,24,29,33],"S1|Islamic Studies|6|1":[5,19],"S1|Islamic Studies|6|2":[23,26],"S1|Islamic Studies|6|3":[4,21],"S1|Islamic Studies|6|4":[0,17],"S1|Islamic Studies|6|5":[6,10],"S1|Life Skills|6|1":[32],"S1|Life Skills|6|2":[32],"S1|Life Skills|6|3":[32],"S1|Life Skills|6|4":[32],"S1|Life Skills|6|5":[32],"S1|Maths|6|1":[2,6,9,16,23,30],"S1|Maths|6|2":[5,10,14,21,24,28],"S1|Maths|6|3":[0,7,13,18,25,36],"S1|Maths|6|4":[4,15,20,22,29,34],"S1|Maths|6|5":[1,4,8,15,23,30],"S1|Music|6|11":[25],"S1|Music|6|12":[3],"S1|Music|6|13":[37],"S1|Music|6|14":[1],"S1|Music|6|15":[0],"S1|PE|6|11":[17,26],"S1|PE|6|12":[17,26],"S1|PE|6|21":[4,35],"S1|PE|6|22":[4,35],"S1|PE|6|31":[2,8],"S1|PE|6|32":[2,8],"S1|PE|6|41":[12,30],"S1|PE|6|42":[12,30],"S1|PE|6|51":[11,28],"S1|PE|6|52":[11,28],"S1|STEM|6|1":[14],"S1|STEM|6|2":[8],"S1|STEM|6|3":[15],"S1|STEM|6|4":[11],"S1|STEM|6|5":[26],"S1|Science|6|1":[3,4,8,22,31,34],"S1|Science|6|2":[1,11,12,18,29,33],"S1|Science|6|3":[5,14,19,20,26,35],"S1|Science|6|4":[6,9,23,27,28,36],"S1|Science|6|5":[3,13,14,16,31,36],"S1|Social Studies English|6|1":[13,24,35],"S1|Social Studies English|6|2":[9,27,37],"S1|Social Studies English|6|3":[10,29,33],"S1|Visual Art|6|1":[28,37],"S1|Visual Art|6|2":[22,36],"S1|Visual Art|6|3":[31,34],"S1|Visual Art|6|4":[18,25],"S1|Visual Art|6|5":[21,34],"S1|Arabic|7|1":[0,6,13,20,27,36],"S1|Arabic|7|2":[5,9,16,26,29,34],"S1|Arabic|7|3":[1,3,10,14,23,24],"S1|Arabic|7|4":[2,15,21,24,30,37],"S1|Arabic|7|5":[0,7,12,20,29,33],"S1|Arabic Social Studies|7|1":[23,37],"S1|Arabic Social Studies|7|2":[8,33],"S1|Arabic Social Studies|7|3":[0,21],"S1|Arabic Social Studies|7|4":[11,17],"S1|Arabic Social Studies|7|5":[15,24],"S1|Design/Digital Technology|7|3":[7,11,17],"S1|Design/Digital Technology|7|4":[1,14,28],"S1|Design/Digital Technology|7|5":[2,8,22],"S1|Drama|7|11":[30,31],"S1|Drama|7|12":[22,23],"S1|Drama|7|13":[34,35],"S1|Drama|7|14":[5,6],"S1|Drama|7|15":[27,28],"S1|English|7|1":[2,8,19,21,24,34],"S1|English|7|2":[0,12,20,25,27,37],"S1|English|7|3":[6,9,15,18,28,36],"S1|English|7|4":[3,13,16,22,26,33],"S1|English|7|5":[4,14,21,25,31,35],"S1|Islamic Studies|7|1":[12,25],"S1|Islamic Studies|7|2":[13,31],"S1|Islamic Studies|7|3":[8,22],"S1|Islamic Studies|7|4":[7,29],"S1|Islamic Studies|7|5":[9,34],"S1|Life Skills|7|1":[32],"S1|Life Skills|7|2":[32],"S1|Life Skills|7|3":[32],"S1|Life Skills|7|4":[32],"S1|Life Skills|7|5":[32],"S1|Maths|7|1":[1,9,16,26,29,33],"S1|Maths|7|2":[6,11,17,21,30,35],"S1|Maths|7|3":[2,4,13,19,25,37],"S1|Maths|7|4":[0,10,18,23,31,36],"S1|Maths|7|5":[1,3,10,18,30,36],"S1|Music|7|11":[30,31],"S1|Music|7|12":[22,23],"S1|Music|7|13":[34,35],"S1|Music|7|14":[5,6],"S1|Music|7|15":[27,28],"S1|PE|7|11":[5,18],"S1|PE|7|12":[5,18],"S1|PE|7|21":[7,10],"S1|PE|7|22":[7,10],"S1|PE|7|31":[20,31],"S1|PE|7|32":[20,31],"S1|PE|7|41":[19,25],"S1|PE|7|42":[19,25],"S1|PE|7|51":[13,23],"S1|PE|7|52":[13,23],"S1|Science|7|1":[3,4,10,22,28,35],"S1|Science|7|2":[2,15,18,19,24,36],"S1|Science|7|3":[5,12,16,26,27,33],"S1|Science|7|4":[4,12,20,27,34,35],"S1|Science|7|5":[5,6,11,19,26,37],"S1|Social Studies English|7|1":[7,11,17],"S1|Social Studies English|7|2":[1,14,28],"S1|Visual Art|7|11":[14,15],"S1|Visual Art|7|12":[14,15],"S1|Visual Art|7|21":[3,4],"S1|Visual Art|7|22":[3,4],"S1|Visual Art|7|31":[29,30],"S1|Visual Art|7|32":[29,30],"S1|Visual Art|7|41":[8,9],"S1|Visual Art|7|42":[8,9],"S1|Visual Art|7|51":[16,17],"S1|Visual Art|7|52":[16,17],"S1|Arabic|8|1":[5,9,15,22,25,37],"S1|Arabic|8|2":[3,7,12,14,18,31],"S1|Arabic|8|3":[2,8,11,21,26,34],"S1|Arabic|8|4":[4,8,16,23,26,36],"S1|Arabic|8|5":[1,6,13,19,31,35],"S1|Arabic Social Studies|8|1":[10,35],"S1|Arabic Social Studies|8|2":[5,21],"S1|Arabic Social Studies|8|3":[6,33],"S1|Arabic Social Studies|8|4":[9,34],"S1|Arabic Social Studies|8|5":[15,23],"S1|Design/Digital Technology|8|3":[4,23,31],"S1|Design/Digital Technology|8|4":[6,15,30],"S1|Design/Digital Technology|8|5":[5,20,36],"S1|Drama|8|11":[18,19],"S1|Drama|8|12":[16,17],"S1|Drama|8|13":[14,15],"S1|Drama|8|14":[10,11],"S1|Drama|8|15":[8,9],"S1|English|8|1":[1,8,11,17,24,30],"S1|English|8|2":[2,9,19,23,27,34],"S1|English|8|3":[7,13,18,22,25,36],"S1|English|8|4":[3,14,21,28,31,37],"S1|English|8|5":[0,12,18,22,28,37],"S1|Islamic Studies|8|1":[14,27],"S1|Islamic Studies|8|2":[22,25],"S1|Islamic Studies|8|3":[3,30],"S1|Islamic Studies|8|4":[2,18],"S1|Islamic Studies|8|5":[4,24],"S1|Life Skills|8|1":[32],"S1|Life Skills|8|2":[32],"S1|Life Skills|8|3":[32],"S1|Life Skills|8|4":[32],"S1|Life Skills|8|5":[32],"S1|Maths Enriched|8|1":[0,13,20,26,28,33],"S1|Maths Enriched|8|2":[5,12,17,24,29,35],"S1|Maths Enriched|8|3":[2,11,16,21,25,34],"S1|Maths Essential|8|1":[0,13,20,26,28,33],"S1|Maths Essential|8|2":[0,13,20,26,28,33],"S1|Maths Essential|8|3":[5,12,17,24,29,35],"S1|Maths Essential|8|4":[5,12,17,24,29,35],"S1|Maths Essential|8|5":[2,11,16,21,25,34],"S1|Music|8|11":[18,19],"S1|Music|8|12":[16,17],"S1|Music|8|13":[14,15],"S1|Music|8|14":[10,11],"S1|Music|8|15":[8,9],"S1|PE|8|11":[16,36],"S1|PE|8|12":[16,36],"S1|PE|8|21":[29,37],"S1|PE|8|22":[29,37],"S1|PE|8|31":[1,9],"S1|PE|8|32":[1,9],"S1|PE|8|41":[22,27],"S1|PE|8|42":[22,27],"S1|PE|8|51":[3,14],"S1|PE|8|52":[3,14],"S1|Science|8|1":[2,3,12,21,29,34],"S1|Science|8|2":[1,4,8,24,35,36],"S1|Science|8|3":[0,10,16,27,28,37],"S1|Science|8|4":[7,13,19,20,25,33],"S1|Science|8|5":[7,10,17,29,30,33],"S1|Social Studies English|8|1":[4,23,31],"S1|Social Studies English|8|2":[6,15,30],"S1|Visual Art|8|11":[6,7],"S1|Visual Art|8|12":[6,7],"S1|Visual Art|8|21":[10,11],"S1|Visual Art|8|22":[10,11],"S1|Visual Art|8|31":[19,20],"S1|Visual Art|8|32":[19,20],"S1|Visual Art|8|41":[0,1],"S1|Visual Art|8|42":[0,1],"S1|Visual Art|8|51":[26,27],"S1|Visual Art|8|52":[26,27],"S2|Arabic|6|1":[0,12,15,20,29,33],"S2|Arabic|6|2":[7,13,16,19,25,30],"S2|Arabic|6|3":[1,6,11,17,22,27],"S2|Arabic|6|4":[2,8,10,21,31,37],"S2|Arabic|6|5":[2,12,18,22,25,35],"S2|Arabic Social Studies|6|1":[7,10],"S2|Arabic Social Studies|6|2":[2,20],"S2|Arabic Social Studies|6|3":[12,30],"S2|Arabic Social Studies|6|4":[3,16],"S2|Arabic Social Studies|6|5":[5,19],"S2|Design/Digital Technology|6|1":[13,24,35],"S2|Design/Digital Technology|6|2":[9,27,37],"S2|Design/Digital Technology|6|3":[10,29,33],"S2|Drama|6|21":[25],"S2|Drama|6|22":[3],"S2|Drama|6|23":[37],"S2|Drama|6|24":[1],"S2|Drama|6|25":[0],"S2|English|6|1":[1,11,18,21,27,36],"S2|English|6|2":[0,6,15,17,31,34],"S2|English|6|3":[3,9,16,23,24,28],"S2|English|6|4":[5,7,14,19,26,33],"S2|English|6|5":[7,17,20,24,29,33],"S2|Islamic Studies|6|1":[5,19],"S2|Islamic Studies|6|2":[23,26],"S2|Islamic Studies|6|3":[4,21],"S2|Islamic Studies|6|4":[0,17],"S2|Islamic Studies|6|5":[6,10],"S2|Life Skills|6|1":[32],"S2|Life Skills|6|2":[32],"S2|Life Skills|6|3":[32],"S2|Life Skills|6|4":[32],"S2|Life Skills|6|5":[32],"S2|Maths|6|1":[2,6,9,16,23,30],"S2|Maths|6|2":[5,10,14,21,24,28],"S2|Maths|6|3":[0,7,13,18,25,36],"S2|Maths|6|4":[4,15,20,22,29,34],"S2|Maths|6|5":[1,4,8,15,23,30],"S2|Music|6|21":[25],"S2|Music|6|22":[3],"S2|Music|6|23":[37],"S2|Music|6|24":[1],"S2|Music|6|25":[0],"S2|PE|6|11":[17,26],"S2|PE|6|12":[17,26],"S2|PE|6|21":[4,35],"S2|PE|6|22":[4,35],"S2|PE|6|31":[2,8],"S2|PE|6|32":[2,8],"S2|PE|6|41":[12,30],"S2|PE|6|42":[12,30],"S2|PE|6|51":[11,28],"S2|PE|6|52":[11,28],"S2|STEM|6|1":[14],"S2|STEM|6|2":[8],"S2|STEM|6|3":[15],"S2|STEM|6|4":[11],"S2|STEM|6|5":[26],"S2|Science|6|1":[3,4,8,22,31,34],"S2|Science|6|2":[1,11,12,18,29,33],"S2|Science|6|3":[5,14,19,20,26,35],"S2|Science|6|4":[6,9,23,27,28,36],"S2|Science|6|5":[3,13,14,16,31,36],"S2|Social Studies English|6|4":[13,24,35],"S2|Social Studies English|6|5":[9,27,37],"S2|Visual Art|6|1":[28,37],"S2|Visual Art|6|2":[22,36],"S2|Visual Art|6|3":[31,34],"S2|Visual Art|6|4":[18,25],"S2|Visual Art|6|5":[21,34],"S2|Arabic|7|1":[0,6,13,20,27,36],"S2|Arabic|7|2":[5,9,16,26,29,34],"S2|Arabic|7|3":[1,3,10,14,23,24],"S2|Arabic|7|4":[2,15,21,24,30,37],"S2|Arabic|7|5":[0,7,12,20,29,33],"S2|Arabic Social Studies|7|1":[23,37],"S2|Arabic Social Studies|7|2":[8,33],"S2|Arabic Social Studies|7|3":[0,21],"S2|Arabic Social Studies|7|4":[11,17],"S2|Arabic Social Studies|7|5":[15,24],"S2|Design/Digital Technology|7|1":[7,11,17],"S2|Design/Digital Technology|7|2":[1,14,28],"S2|Drama|7|21":[30,31],"S2|Drama|7|22":[22,23],"S2|Drama|7|23":[34,35],"S2|Drama|7|24":[5,6],"S2|Drama|7|25":[27,28],"S2|English|7|1":[2,8,19,21,24,34],"S2|English|7|2":[0,12,20,25,27,37],"S2|English|7|3":[6,9,15,18,28,36],"S2|English|7|4":[3,13,16,22,26,33],"S2|English|7|5":[4,14,21,25,31,35],"S2|Islamic Studies|7|1":[12,25],"S2|Islamic Studies|7|2":[13,31],"S2|Islamic Studies|7|3":[8,22],"S2|Islamic Studies|7|4":[7,29],"S2|Islamic Studies|7|5":[9,34],"S2|Life Skills|7|1":[32],"S2|Life Skills|7|2":[32],"S2|Life Skills|7|3":[32],"S2|Life Skills|7|4":[32],"S2|Life Skills|7|5":[32],"S2|Maths|7|1":[1,9,16,26,29,33],"S2|Maths|7|2":[6,11,17,21,30,35],"S2|Maths|7|3":[2,4,13,19,25,37],"S2|Maths|7|4":[0,10,18,23,31,36],"S2|Maths|7|5":[1,3,10,18,30,36],"S2|Music|7|21":[30,31],"S2|Music|7|22":[22,23],"S2|Music|7|23":[34,35],"S2|Music|7|24":[5,6],"S2|Music|7|25":[27,28],"S2|PE|7|11":[5,18],"S2|PE|7|12":[5,18],"S2|PE|7|21":[7,10],"S2|PE|7|22":[7,10],"S2|PE|7|31":[20,31],"S2|PE|7|32":[20,31],"S2|PE|7|41":[19,25],"S2|PE|7|42":[19,25],"S2|PE|7|51":[13,23],"S2|PE|7|52":[13,23],"S2|Science|7|1":[3,4,10,22,28,35],"S2|Science|7|2":[2,15,18,19,24,36],"S2|Science|7|3":[5,12,16,26,27,33],"S2|Science|7|4":[4,12,20,27,34,35],"S2|Science|7|5":[5,6,11,19,26,37],"S2|Social Studies English|7|3":[7,11,17],"S2|Social Studies English|7|4":[1,14,28],"S2|Social Studies English|7|5":[2,8,22],"S2|Visual Art|7|11":[14,15],"S2|Visual Art|7|12":[14,15],"S2|Visual Art|7|21":[3,4],"S2|Visual Art|7|22":[3,4],"S2|Visual Art|7|31":[29,30],"S2|Visual Art|7|32":[29,30],"S2|Visual Art|7|41":[8,9],"S2|Visual Art|7|42":[8,9],"S2|Visual Art|7|51":[16,17],"S2|Visual Art|7|52":[16,17],"S2|Arabic|8|1":[5,9,15,22,25,37],"S2|Arabic|8|2":[3,7,12,14,18,31],"S2|Arabic|8|3":[2,8,11,21,26,34],"S2|Arabic|8|4":[4,8,16,23,26,36],"S2|Arabic|8|5":[1,6,13,19,31,35],"S2|Arabic Social Studies|8|1":[10,35],"S2|Arabic Social Studies|8|2":[5,21],"S2|Arabic Social Studies|8|3":[6,33],"S2|Arabic Social Studies|8|4":[9,34],"S2|Arabic Social Studies|8|5":[15,23],"S2|Design/Digital Technology|8|1":[4,23,31],"S2|Design/Digital Technology|8|2":[6,15,30],"S2|Drama|8|21":[18,19],"S2|Drama|8|22":[16,17],"S2|Drama|8|23":[14,15],"S2|Drama|8|24":[10,11],"S2|Drama|8|25":[8,9],"S2|English|8|1":[1,8,11,17,24,30],"S2|English|8|2":[2,9,19,23,27,34],"S2|English|8|3":[7,13,18,22,25,36],"S2|English|8|4":[3,14,21,28,31,37],"S2|English|8|5":[0,12,18,22,28,37],"S2|Islamic Studies|8|1":[14,27],"S2|Islamic Studies|8|2":[22,25],"S2|Islamic Studies|8|3":[3,30],"S2|Islamic Studies|8|4":[2,18],"S2|Islamic Studies|8|5":[4,24],"S2|Life Skills|8|1":[32],"S2|Life Skills|8|2":[32],"S2|Life Skills|8|3":[32],"S2|Life Skills|8|4":[32],"S2|Life Skills|8|5":[32],"S2|Maths Enriched|8|1":[0,13,20,26,28,33],"S2|Maths Enriched|8|2":[5,12,17,24,29,35],"S2|Maths Enriched|8|3":[2,11,16,21,25,34],"S2|Maths Essential|8|1":[0,13,20,26,28,33],"S2|Maths Essential|8|2":[0,13,20,26,28,33],"S2|Maths Essential|8|3":[5,12,17,24,29,35],"S2|Maths Essential|8|4":[5,12,17,24,29,35],"S2|Maths Essential|8|5":[2,11,16,21,25,34],"S2|Music|8|21":[18,19],"S2|Music|8|22":[16,17],"S2|Music|8|23":[14,15],"S2|Music|8|24":[10,11],"S2|Music|8|25":[8,9],"S2|PE|8|11":[16,36],"S2|PE|8|12":[16,36],"S2|PE|8|21":[29,37],"S2|PE|8|22":[29,37],"S2|PE|8|31":[1,9],"S2|PE|8|32":[1,9],"S2|PE|8|41":[22,27],"S2|PE|8|42":[22,27],"S2|PE|8|51":[3,14],"S2|PE|8|52":[3,14],"S2|Science|8|1":[2,3,12,21,29,34],"S2|Science|8|2":[1,4,8,24,35,36],"S2|Science|8|3":[0,10,16,27,28,37],"S2|Science|8|4":[7,13,19,20,25,33],"S2|Science|8|5":[7,10,17,29,30,33],"S2|Social Studies English|8|3":[4,23,31],"S2|Social Studies English|8|4":[6,15,30],"S2|Social Studies English|8|5":[5,20,36],"S2|Visual Art|8|11":[6,7],"S2|Visual Art|8|12":[6,7],"S2|Visual Art|8|21":[10,11],"S2|Visual Art|8|22":[10,11],"S2|Visual Art|8|31":[19,20],"S2|Visual Art|8|32":[19,20],"S2|Visual Art|8|41":[0,1],"S2|Visual Art|8|42":[0,1],"S2|Visual Art|8|51":[26,27],"S2|Visual Art|8|52":[26,27]};

function numberedRoomLocation_(id) {
  if (!/^m(?:[1-9]|1[0-9]|2[0-3])$/.test(id)) return '';
  const number = Number(id.slice(1));
  if (number <= 9) return 'MS1';
  if ((number >= 11 && number <= 15) || number === 23) return 'MS2/1';
  return 'MS2/2';
}

function defaultRooms_() {
  const roomHolders = [
    'Khaled Merabi','Mohamed Soliman','Enas Asfoor','Mohamed AbdelBaky','Somaira Bilal (Iqra)',
    'Shasneem Abdulkhayum','Layal Chaaban','Mahmood Hassan','Fatima Kilani','Amy Pearson',
    'Jayden Summers','Karl Harrington','Josh DeBeer','Anthony Kuykendall','Sukaina Ibraheem',
    'Yosra Al Jannadi','Layla Abuawdah','Tamer Youssef','Jameela A. Rasool','Mariam Mohammed',
    'Zahra Alaali (floating) / Maryam Al Aali (shared room)','Thushara Dileepkumar'
  ];
  const rooms = [
    ['m1','Room 1','MS1','Maths',16],['m2','Room 2','MS1','Maths',24],['m3','Room 3','MS1','Maths',24],
    ...[4,5,6,7].map(i => ['m'+i,'Room '+i,'MS1','Science',24,'22 preferred']),
    ...[8,9].map(i => ['m'+i,'Room '+i,'MS1','Maths',22]),
    ...[10,11,12,13].map((i,j) => ['m'+i,'Room '+i,'MS2','English',[22,24,24,22][j]]),
    ['m14','Room 14','MS2','Social Studies English',22],['m15','Room 15','MS2','Drama',12],
    ...[16,17,18,19].map(i => ['m'+i,'Room '+i,'MS2','Arabic',22]),
    ['m20','Room 20','MS2','Islamic Studies',24,'Mariam teaches Grades 6 and 7 Islamic Studies here. Preferred capacity to confirm.'],
    ['m21','Room 21','MS2','Islamic Studies / Arabic Social Studies',22,'Zahra Alaali teaches Grades 6 and 7 Arabic Social Studies here. Maryam teaches Grade 8 Islamic Studies and Arabic Social Studies here.'],
    ['m22','Room 22','MS2','Design/Digital Technology',24],['m23','Room 23 · Staff room','','Staff use',null],
    ['admin141','Staff duties','','Staff duties',null,'Internal label from the imported master timetable.'],
    ['art-k','Art 1 · Farah','Portacabin','Visual Art',null,'Grades 7 and 8 use separately taught halves. Grade 6 is whole. Confirm practical capacity for 22 students.'],
    ['art-f','Art 2 · Filipa','Portacabin','Visual Art',null,'Grades 7 and 8 use separately taught halves. Grade 6 is whole. Confirm practical capacity for 22 students.'],
    ['music','Music room','Portacabin','Music',12],['stem','Innovation','Admin building','STEM / Design/Digital Technology',null,'The timetable lists Innovation for STEM and Grade 6 Tech.'],
    ['gym-published','Gym','Gym','PE',null,'Published timetable lists Gym without a partition.'],
    ['hall','Otaibi Hall','Shared','PE',null,'Shared with High School and events.'],
    ...[1,2,3].map(i => ['padel'+i,'Padel court '+i,'Outdoor','PE',null,'Shared with High School.']),
    ...['A','B','C','D'].map(zone => ['gym'+zone,'Indoor gym '+zone,'Gym','PE',null,'Confirm capacity and High School availability.']),
    ['track','Running track','Outdoor','PE',null,'Shared with High School.'],
    ...[1,2,3,4].map(i => ['pitch'+i,'Football pitch zone '+i,'Outdoor','PE',null,'Shared with High School.'])
  ];
  return rooms.map(([id,name,location,subject,capacity,note='']) => ({
    id,name:id==='m23'?'Room 23':name,location:numberedRoomLocation_(id)||location,subject:id==='m23'?'Staff Room':subject,capacity,note,practical:/^m[4-7]$/.test(id)?22:null,
    building:numberedRoomLocation_(id), parentRoom:'',
    use:/^m[4-7]$/.test(id)?'Lab':id==='m23'?'Staff room':subject==='PE'?'Sports space':
      location==='Portacabin'||id==='stem'||['m15','m22'].includes(id)?'Specialist classroom':
      /^m\d+$/.test(id)?'Classroom':'Other',
    shared:subject==='PE', teaching:!['m23','admin141'].includes(id),
    holder:iqraDisplayName_(roomHolders[Number(id.slice(1))-1]) ||
      ({'art-k':'Farah Kilani','art-f':'Filipa Domingues',music:'Michael William',stem:'Zahra Ali'})[id] ||
      (subject==='PE'?'Ronaldo Tiope / Reem Al Doy / Cezar Tudorascu':'')
  }));
}

function roomPlanYear_(scope) {
  if (scope==='current') return FIRST_ALLOCATION_YEAR;
  if (scope==='one'||scope===CONTINGENCY_PLAN) return CONTINGENCY_PLAN;
  if (scope==='all') return PLANNED_HIRE_YEAR;
  if (!/^\d{4}$/.test(String(scope))) throw new Error('Choose a school year.');
  return allocationYear_(Number(scope));
}

function legacyRoomScope_(year) {
  return year===FIRST_ALLOCATION_YEAR?'current':year===CONTINGENCY_PLAN?'one':'all';
}

function roomYearSettingKey_(key) {
  const parts=key.split('|');
  parts[1]=roomPlanYear_(parts[1]);
  return parts.join('|');
}

function roomYearSetting_(saved,key) {
  const canonical=roomYearSettingKey_(key);
  const parts=canonical.split('|');
  if (Object.prototype.hasOwnProperty.call(saved,'ANALYTICS|'+canonical)) return analyticsValue_(saved,canonical);
  parts[1]=legacyRoomScope_(roomPlanYear_(parts[1]));
  return analyticsValue_(saved,parts.join('|'));
}

function roomPlanGroups_(scenario, term, saved, published=false) {
  const [, subjects, timetable] = PUBLISHED_TIMETABLE;
  const year=roomPlanYear_(scenario);
  const state = published?null:schoolYearState_(year, saved);
  const enrolment=Object.fromEntries(studentPlanningData_(year,saved,state||{}).grades.map(g=>[g.grade,g.sections]));
  const base = (timetable[term]||[]).filter(([grade]) => grade > 0).map(([grade,name,index,,periods]) =>
    ({grade,name,subject:subjects[index],periods}));
  const extras = [];
  for (const grade of !state?.semesters&&timetable[term]?(scenario === 'all' ? [6,7,8] : scenario === 'one' ? [6] : []):[]) {
    for (const [subject,periods,names] of extraClassGroups_(grade,6,term)) {
      for (const name of names) extras.push({grade,name,subject,periods});
    }
  }
  const records = !published&&state?.semesters ? (state.semesters[term]||[]).flatMap(section => effectiveGroups_(state,section,term)
    .filter(group => group.grade).map(group => ({...group,subject:section.id}))) : ['current','one','all'].includes(scenario)||published ? base : [];
  const signature = group => [group.subject,group.grade,group.name].join('|');
  const covered = new Set(records.flatMap(group => [signature(group),
    ...(group.members || []).map(name => signature({...group,name}))]));
  return [...records,...extras.filter(group => !covered.has(signature(group))&&
    !state?.subjectGroups?.[[term,encodeURIComponent(group.subject),group.grade].join('|')]?.active)].map(group => {
    const {subject,grade,name,periods} = group;
    const half = /^(PE|Visual Art)$/.test(subject) && (subject === 'PE' || grade > 6);
    const rotation = subject === 'Drama' || subject === 'Music';
    const stream = subject === 'Maths Essential' || subject === 'Maths Enriched';
    const display = group.subjectGroup ? name : half ? name.replace(/^(\d+)([12])$/, (_, n, side) => n + (side === '1' ? 'A' : 'B'))
      : rotation ? name.replace(/^[12](\d+)$/, '$1') : name;
    const id = [term,subject,grade,name].join('|');
    const override=roomYearSetting_(saved,'size|'+scenario+'|'+id);
    const calculated=allocationGroupEnrollment_(subject,group,enrolment);
    const size=allocationGroupSize_(group,calculated,override);
    const whole=!group.subjectGroup&&!group.members&&!stream&&!rotation&&!half;
    const seats=size.seats??(whole?22:half&&!group.members&&!group.subjectGroup?11:null);
    return {id,subject,grade,name:display,periods,slots:year===FIRST_ALLOCATION_YEAR&&!group.subjectGroup?PUBLISHED_GROUP_SLOTS[id]||[]:[],
      seats,seatSource:override?.source||(group.seats!=null?'actual':calculated.seats!=null?(calculated.split?'split enrollment':'enrollment'):seats!==null?'estimate':'unknown'),
      sizeInput:override};
  }).sort((a,b) => a.subject.localeCompare(b.subject) || a.grade-b.grade ||
    a.name.localeCompare(b.name,undefined,{numeric:true}));
}

function roomDraft_(scenario,term,saved,groups,assignments,draft) {
  const year=roomPlanYear_(scenario);
  draft = draft || readScheduleDraft_(saved,scheduleDraftKey_(year,term));
  const normalize=text=>text.trim().toLowerCase();
  const key=(subject,group)=>normalize(subject)+'|'+normalize(group);
  const byGroup=new Map(groups.map(group=>[key(group.subject,'Grade '+group.grade+' '+group.name),group]));
  const dayPeriods=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  const events=[];
  for(const entry of draft.entries){
    if(entry.type!=='class'||entry.day===null) continue;
    const span=scheduleSpan_(dayPeriods.get(entry.day)||[],entry.start,entry.length);
    const matched=entry.groups.map(label=>byGroup.get(key(entry.title,label))||
      (/^(Music|Drama|Maths Essential|Maths Enriched)$/i.test(entry.title)?
        byGroup.get(key(entry.title,label.replace(/^(Grade [678] \d+)[AB]$/i,'$1'))):undefined));
    const roomIds=[...new Set(matched.map(group=>group&&assignments[scenario][group.id]))];
    const room=entry.roomId??(roomIds.length===1?roomIds[0]||'':'');
    const seats=matched.length&&matched.every(group=>group?.seats!=null)?matched.reduce((n,group)=>n+group.seats,0):null;
    events.push({id:entry.id,label:entry.title+' · '+entry.groups.join(', '),room,seats,
      estimated:matched.some(group=>group?.seatSource==='estimate'),day:entry.day,teachers:entry.teachers,
      slots:span.map(block=>entry.day+':'+block.id),start:span[0]?.start??null,end:span.at(-1)?.end??null});
  }
  return {events,setup:draft.setup};
}

function roomRegistry_(saved,year) {
  const rooms = new Map(defaultRooms_().map(room => [room.id,room]));
  const legacy={current:{...PUBLISHED_ROOM_ASSIGNMENTS},one:{},all:{}};
  const byYear={};
  for (const [key,value] of Object.entries(saved)) {
    if (key.startsWith('ROOM-resource|')) {
      if(key.split('|').length>2)continue;
      const room = JSON.parse(value);
      rooms.set(room.id,{...rooms.get(room.id),...room,...numberedRoomManifestFields_(room),holder:iqraDisplayName_(room.holder),revision:value});
    }
    if (key.startsWith('ROOM-assignment|')) {
      const [,scenario,...group] = key.split('|');
      if (Object.prototype.hasOwnProperty.call(legacy,scenario)) legacy[scenario][group.join('|')]=value;
      else if (/^(?:202[6-9]|203[01]|contingency)$/.test(scenario)) {
        const rows=byYear[scenario]||(byYear[scenario]={});
        rows[group.join('|')]=value;
      }
    }
  }
  if(year!=null)for(const [key,value] of Object.entries(saved)){
    if(!key.startsWith('ROOM-resource|'+year+'|'))continue;
    const room=JSON.parse(value);
    rooms.set(room.id,{...rooms.get(room.id),...room,revision:value});
  }
  const years=[...new Set([...schoolCalendarYears_(saved).map(record=>record.year),FIRST_ALLOCATION_YEAR,PLANNED_HIRE_YEAR,CONTINGENCY_PLAN])];
  const assignments=Object.fromEntries(years.map(year=>[year,{
    ...legacy.current,...legacy[legacyRoomScope_(year)],...byYear[year]
  }]));
  assignments.current=assignments[FIRST_ALLOCATION_YEAR];
  assignments.one=assignments[CONTINGENCY_PLAN];
  assignments.all=assignments[PLANNED_HIRE_YEAR];
  return {rooms:[...rooms.values()],assignments};
}


function roomPeriodPlan_(scenario, term, saved) {
  const year=roomPlanYear_(scenario);
  if(!/^S[1-9]\d?$/.test(term))throw new Error('Choose a room scenario and semester.');
  const structure=schoolStructure_(year,saved), terms=schoolTermIds_(structure);
  if(!terms.includes(term))term=terms[0];
  const {assignments} = roomRegistry_(saved);
  const scoped = Object.fromEntries([...new Set(['current',scenario])].map(key =>
    [key,Object.fromEntries(Object.entries(assignments[key]).filter(([id]) => id.startsWith(term+'|')))]));
  const groups = roomPlanGroups_(scenario,term,saved);
  const legacyPrefix='ANALYTICS|blocked|'+legacyRoomScope_(year)+'|'+term+'|';
  const yearPrefix='ANALYTICS|blocked|'+year+'|'+term+'|';
  const inputs={};
  for (const prefix of [legacyPrefix,yearPrefix]) for (const [key,value] of Object.entries(saved)) {
    if (key.startsWith(prefix)) inputs['blocked|'+scenario+'|'+term+'|'+key.slice(prefix.length)]=JSON.parse(value);
  }
  return {
    assignments:scoped,structure,term,
    scenarios:{[scenario]:{[term]:groups}},
    drafts:{[scenario]:{[term]:roomDraft_(scenario,term,saved,groups,scoped)}},
    inputs,
    published:year===FIRST_ALLOCATION_YEAR?{[term]:roomPlanGroups_('current',term,saved,true)}:{},
    publishedSetup:year===FIRST_ALLOCATION_YEAR?defaultScheduleSetup_():null
  };
}

function getRoomRegister() {
  const saved = PropertiesService.getScriptProperties().getProperties();
  return {rooms:roomRegistry_(saved).rooms,
    inputs:Object.fromEntries(Object.entries(saved).filter(([key]) => key.startsWith('ANALYTICS|travel|'))
      .map(([key,value]) => [key.slice(10),JSON.parse(value)]))};
}

function getRoomPeriodPlan(scenario, term) {
  return roomPeriodPlan_(scenario,term,PropertiesService.getScriptProperties().getProperties());
}

function roomUseSummary_(saved) {
  return Object.fromEntries(['current','one','all'].map(scenario =>
    [scenario,Object.fromEntries(schoolTermIds_(schoolStructure_(roomPlanYear_(scenario),saved)).map(term => {
      const totals = {};
      for (const group of roomPlanGroups_(scenario,term,saved))
        totals[group.subject] = (totals[group.subject] || 0) + group.periods;
      return [term,totals];
    }))]));
}

function getRoomUseSummary() {
  return roomUseSummary_(PropertiesService.getScriptProperties().getProperties());
}

function roomAnalysisInputs_(saved) {
  const inputs=Object.fromEntries(Object.entries(saved).filter(([key])=>/^ANALYTICS\|(blocked|travel)\|/.test(key))
    .map(([key,value])=>[key.slice(10),JSON.parse(value)]));
  for (const [key,value] of Object.entries(inputs)) {
    const [kind,scope,...rest]=key.split('|');
    if (kind!=='blocked') continue;
    const aliases={2026:'current',2027:'all',contingency:'one'};
    if (aliases[scope]) inputs[[kind,aliases[scope],...rest].join('|')]=value;
  }
  return inputs;
}

function numberedRoomManifestFields_(room){
  const location=numberedRoomLocation_(room.id);
  if(!location||room.locationVerified===true)return {};
  return {...roomLocationFields_(location),...(room.id==='m23'?{name:'Room 23',subject:'Staff Room',department:'Staff Room'}:{})};
}

function roomLocationFields_(location){
  const value=String(location||'').trim().slice(0,90);
  const building=['MS1','MS2/1','MS2/2'].includes(value.toUpperCase())?value.toUpperCase():'';
  return {location:building||(/^ms2$/i.test(value)?'MS2':value),building};
}

function saveRoomResource(input) {
  requireSchoolPlannerEditor_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const id = input.id || Utilities.getUuid();
    const existing = properties.getProperty('ROOM-resource|' + id);
    if ((input.revision || '') !== (existing || '')) throw new Error('This room changed elsewhere. Reopen Rooms to refresh.');
    const quickField=input.buildingOnly===true?'location':input.quickField;
    if(quickField){
      const base=defaultRooms_().find(room=>room.id===id);
      if(!base&&!existing)throw new Error('This room no longer exists. Reopen Rooms to refresh.');
      const savedRoom=existing?JSON.parse(existing):{};
      const room={...base,...savedRoom,...numberedRoomManifestFields_({id,...savedRoom})};
      if(quickField==='location')Object.assign(room,roomLocationFields_(input.buildingOnly?input.building:input.location),{locationVerified:true});
      else if(['department','holder'].includes(quickField))room[quickField]=String(input[quickField]||'').trim()
        .slice(0,quickField==='holder'?120:90);
      else if(quickField==='capacity'){
        const count=Number(input.capacity);
        if(!Number.isInteger(count)||count<Math.max(1,room.practical??1)||count>500)
          throw new Error('Enter a maximum between 1 and 500 that is at least the comfortable class size.');
        room.capacity=count;
      }else if(quickField==='use'){
        if(!['Classroom','Lab','Specialist classroom','Sports space','Staff room','Office','Storage','Other'].includes(input.use))
          throw new Error('Choose a room use.');
        room.use=input.use;
        if(['Office','Storage','Staff room'].includes(room.use))room.teaching=false;
      }else throw new Error('Choose an editable room field.');
      const revision=JSON.stringify(room);
      properties.setProperty('ROOM-resource|'+id,revision);
      return {...room,revision};
    }
    const capacity = input.capacity === '' ? null : Number(input.capacity);
    const use=String(input.use||''),parentRoom=String(input.parentRoom||'');
    if(!['','Classroom','Lab','Specialist classroom','Sports space','Staff room','Office','Storage','Other'].includes(use))
      throw new Error('Choose a valid room use.');
    if(parentRoom){
      const parent=defaultRooms_().find(room=>room.id===parentRoom);
      const savedParent=properties.getProperty('ROOM-resource|'+parentRoom);
      if(parentRoom===id||!parent&&!savedParent||savedParent&&JSON.parse(savedParent).parentRoom)
        throw new Error('Choose a main room for this side room.');
      const isParent=Object.entries(properties.getProperties()).some(([key,value])=>
        key.startsWith('ROOM-resource|')&&JSON.parse(value).parentRoom===id);
      if(isParent)throw new Error('This room already has side rooms. Keep it as a main room.');
    }
    const practical=input.practical===''||input.practical==null?null:Number(input.practical);
    const room = {id,name:String(input.name || '').trim().slice(0,90),
      ...roomLocationFields_(['MS1','MS2/1','MS2/2'].includes(input.building)?input.building:input.location),locationVerified:true,
      subject:String(input.subject || '').trim().slice(0,90),capacity,practical,shared:input.shared===true||input.shared==='on',
      department:String(input.department||'').trim().slice(0,90),
      holder:String(input.holder||'').trim().slice(0,120),
      teaching:input.teaching===true||input.teaching==='on',
      use,parentRoom,note:String(input.note || '').trim().slice(0,500)};
    if (!room.name || (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > 500))||
      (practical!==null&&(!Number.isInteger(practical)||practical<1||practical>(capacity??500)))) {
      throw new Error('Enter a room name and a capacity between 1 and 500, or leave capacity blank.');
    }
    const revision = JSON.stringify(room);
    properties.setProperty('ROOM-resource|' + id, revision);
    return {...room,revision};
  } finally { lock.releaseLock(); }
}

function saveRoomAssignment(scenario, id, room, previous) {
  requireSchoolPlannerEditor_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const saved = properties.getProperties();
    const year=roomPlanYear_(scenario);
    const term = id.split('|')[0];
    if (!schoolTermIds_(schoolStructure_(roomPlanYear_(scenario),saved)).includes(term) ||
        !roomPlanGroups_(scenario,term,saved).some(group => group.id === id)) {
      throw new Error('This teaching group has changed. Reopen Rooms to refresh.');
    }
    if (room) {
      const resource=saved['ROOM-resource|'+year+'|'+room]||saved['ROOM-resource|'+room];
      const defaults=defaultRooms_().find(item=>item.id===room);
      if ((!resource&&!defaults)||(resource?JSON.parse(resource).teaching??defaults?.teaching:defaults.teaching)===false) {
        throw new Error('Choose a teaching room.');
      }
    }
    const key='ROOM-assignment|'+year+'|'+id;
    const effective=roomRegistry_(saved).assignments[year][id];
    if ((effective ?? null) !== previous) throw new Error('Another editor changed this assignment. Reopen Rooms to refresh.');
    properties.setProperty(key,room);
    return room;
  } finally { lock.releaseLock(); }
}

function addWorkingAllocation(year, input) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const {subject, mode, requestId, placement = 'manual'} = input || {};
  const name = String(input?.name || '').trim();
  const periods = Number(input?.periods);
  const terms = [...new Set(Array.isArray(input?.terms) ? input.terms : [])];
  const members = [...new Set(Array.isArray(input?.members) ? input.members : [])];
  if (typeof subject !== 'string' || isResourceTeachingSubject_(subject) || subject === 'Life Skills' ||
      !['individuals','group'].includes(mode) || !workingPlacementModes_().includes(placement) ||
      (mode === 'group' && placement === 'together' && members.length > 40) ||
      !/^[\da-f-]{36}$/i.test(requestId || '') ||
      !name || name.length > 80 || !Number.isInteger(periods) || periods < 1 || periods > 38 ||
      !terms.length || terms.some(term => !['S1','S2'].includes(term)) || !members.length || members.length > 100) {
    throw new Error('Choose a responsibility, a name, participants, semesters and weekly periods.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const saved = properties.getProperties();
    const key = 'AY-working-group|' + year + '|' + requestId;
    if (saved[key]) return schoolYearState_(year, saved);
    const state = schoolYearState_(year, saved);
    if (!state.semesters || terms.some(term => !state.semesters[term].some(section => section.id === subject))) {
      throw new Error('This responsibility is unavailable in the selected year or semester.');
    }
    const roster = new Set(state.teachers.map(teacher => teacher.id));
    if (members.some(id => !roster.has(id))) throw new Error('Refresh and choose active staff for this year.');
    const participants = mode === 'individuals' ? members.map(id => [id]) : [members];
    const writes = {[key]: JSON.stringify({subject, terms, groups: participants.map((assigned, index) => ({
      row:'work:' + requestId + ':' + index, grade:0,
      name:mode === 'group' ? name : 'Individual',
      periods, assigned, placement, workingAllocation:true, workingGroup:mode === 'group'
    }))})};
    if (Utilities.newBlob(writes[key]).getBytes().length > 8500) throw new Error('Choose fewer participants for one save.');
    properties.setProperties(writes);
    return schoolYearState_(year, {...saved,...writes});
  } finally {
    lock.releaseLock();
  }
}

function copySemesterOneAllocations(year, subject, expected) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties();
    const state=schoolYearState_(year,saved);
    if(!state.semesters)throw new Error('Set up the school year first.');
    const writes={}, skipped=[];
    let copied=0, replacements=0;
    const signature=(section,group,term)=>{
      if(group.workingAllocation)return String(group.row);
      if(!group.grade&&!section.breakDuty){
        return 'staff-row:'+String(PUBLISHED_TIMETABLE[2][term][group.row-1]?.[1]||group.name);
      }
      const names=group.members||[group.name];
      return JSON.stringify([group.grade,names.map(name=>/^(Drama|Music)$/.test(section.id)
        ?String(name).replace(/^[12](?=\d+$)/,''):String(name)).sort()]);
    };
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const copy=(before,after)=>{
      if(same(before,after))return false;
      copied++;
      if(before.length)replacements++;
      return true;
    };
    for(const section of state.semesters.S1.filter(section=>!subject||section.id===subject||
      subject===BREAK_DUTY_ID&&section.dismissalDuty)){
      const target=state.semesters.S2.find(item=>item.id===section.id);
      if(!target){skipped.push(section.label+' has no Semester 2 rows.');continue;}
      const available=new Map();
      for(const group of target.groups){
        const key=signature(target,group,'S2');
        if(!available.has(key))available.set(key,[]);
        available.get(key).push(group);
      }
      const sectionKey=schoolYearSectionKey_(year,'S2',section.id);
      const overrides=JSON.parse(saved[sectionKey]||'{}');
      const unmatched=[];
      for(const source of section.groups){
        const dest=available.get(signature(section,source,'S1'))?.shift();
        if(dest){
          if(copy(dest.assigned,source.assigned))overrides[dest.row]=source.assigned;
          if(section.breakDuty){
            const key=breakDutyLocationsKey_(year,'S2',section.id)+'|'+dest.row;
            if(!same(dest.locations,source.locations))writes[key]=JSON.stringify(source.locations);
          }
          continue;
        }
        if(source.workingAllocation&&saved[removedPlanningKey_(year,'S2',section.id,source.row)]!=='true'){
          const key='AY-working-group|'+year+'|semester-copy:'+source.row;
          writes[key]=JSON.stringify({subject:section.id,terms:['S2'],groups:[source]});
          copy([],source.assigned);
        } else unmatched.push(source);
      }
      if(section.id==='Social Studies English'||section.id==='Design/Digital Technology'){
        // These courses swap sections. Copy the same course to the corresponding
        // rotation slots, keeping the target semester's section numbers.
        const remaining=[...available.values()].flat();
        const order=(a,b)=>Number(a.name)-Number(b.name);
        for(const grade of [6,7,8]){
          const from=unmatched.filter(group=>group.grade===grade&&!group.members).sort(order);
          const to=remaining.filter(group=>group.grade===grade&&!group.members).sort(order);
          for(let i=0;i<Math.min(from.length,to.length);i++){
            const source=from[i],dest=to[i];
            if(copy(dest.assigned,source.assigned))overrides[dest.row]=source.assigned;
            unmatched.splice(unmatched.indexOf(source),1);
          }
        }
      }
      if(unmatched.length)skipped.push(section.label+' · '+unmatched.length+' Semester 1 rows without a matching Semester 2 group.');
      if(Object.keys(overrides).length && !same(overrides,JSON.parse(saved[sectionKey]||'{}')))
        writes[sectionKey]=JSON.stringify(overrides);
    }
    for(const [key,plan] of Object.entries(state.subjectGroups)){
      const [term,encoded,grade]=key.split('|'), id=decodeURIComponent(encoded);
      if(term!=='S1'||!plan.active||subject&&id!==subject)continue;
      const second=state.subjectGroups[['S2',encoded,grade].join('|')];
      if(!second?.active){
        skipped.push(id+' · Grade '+grade+' has no active Semester 2 subject groups.');
        continue;
      }
      const groups=second.groups.map(group=>{
        const match=plan.groups.find(item=>item.name===group.name);
        if(!match)return group;
        copy(group.teacher?[group.teacher]:[],match.teacher?[match.teacher]:[]);
        return {...group,teacher:match.teacher||''};
      });
      if(!same(groups,second.groups))writes[subjectGroupPlanKey_(year,'S2',id,Number(grade))]=JSON.stringify({...second,groups});
    }
    const token=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      JSON.stringify({year,subject,writes,before:Object.keys(writes).map(key=>saved[key]??null),copied,replacements,skipped})));
    const summary={token,copied,replacements,skipped,updates:Object.keys(writes).length};
    if(expected==null)return summary;
    if(expected!==token)throw new Error('Allocations changed after preview. Open the copy again.');
    if(Object.values(writes).some(value=>Utilities.newBlob(value).getBytes().length>9000))
      throw new Error('A copied section exceeds the storage limit. Copy a smaller set of allocations.');
    if(summary.updates)store.setProperties(writes);
    return {...summary,state:schoolYearState_(year,{...saved,...writes})};
  } finally {
    lock.releaseLock();
  }
}

function workingPlacementModes_() {
  return ['manual','individual','together'];
}

function workingPlacementKey_(year, term, row) {
  return ['AY-working-placement',year,term,row].join('|');
}

function workingNameKey_(year, term, subject, row) {
  return ['AY-working-name',year,term,subject,row].join('|');
}

function removedPlanningKey_(year,term,subject,row) {
  return ['AY-removed-planning',year,term,subject,row].join('|');
}

function setPlanningGroupRemoved(year,term,subject,row,removed) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if(!['S1','S2'].includes(term)||typeof removed!=='boolean')
    throw new Error('Choose a planning group and semester.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties();
    const state=schoolYearState_(year,saved), section=state.semesters?.[term]?.find(item=>item.id===subject);
    if(!section||section.breakDuty||isResourceTeachingSubject_(subject)||subject==='Life Skills')
      throw new Error('Choose a planning group in this semester.');
    const group=removed?section.groups.find(item=>item.row===row):
      state.removedPlanning[term].find(item=>item.subject===subject&&item.group.row===row)?.group;
    if(!group||group.grade)throw new Error('The group changed. Refresh Planning Settings and try again.');
    const key=removedPlanningKey_(year,term,subject,row);
    if(removed){
      store.setProperty(key,'true');
      saved[key]='true';
    } else {
      store.deleteProperty(key);
      delete saved[key];
    }
    return schoolYearState_(year,saved);
  } finally {
    lock.releaseLock();
  }
}

function workingLinkContext_(year,term,subject,row,saved) {
  const state = schoolYearState_(year,saved), key = scheduleDraftKey_(year,term);
  const section = state.semesters?.[term].find(item => item.id === subject);
  const group = section?.groups.find(item => item.row === row);
  if (!['Common Planning Time','RAIL'].includes(subject) || !group || group.grade || group.workingAllocation) {
    throw new Error('Choose an older Common Planning Time or RAIL row.');
  }
  return {state, key, section, draft:readScheduleDraft_(saved,key)};
}

function getWorkingTimetableLinks(year,term,subject,row) {
  requireSchoolPlannerEditor_();
  const saved = PropertiesService.getScriptProperties().getProperties();
  const {state,section,draft} = workingLinkContext_(year,term,subject,row,saved);
  return {revision:draft.revision, blocks:draft.entries.flatMap(entry => {
    if (entry.type === 'class' || entry.id.startsWith('working-') ||
        entry.planningSource && entry.planningSource.subject !== subject) return [];
    const source = legacyPlanningSource_(entry,section,state);
    const day = draft.setup.days.find(day => day.weekday === entry.day);
    const period = day && schedulePeriods_(draft.setup,day).find(period => period.id === entry.start);
    return [{id:entry.id,title:entry.title,teachers:entry.teachers,periods:entry.length,
      when:day ? SCHEDULE_DAYS[day.weekday] + ' · ' + (period?.label || entry.start) : 'Unplaced',
      linked:entry.planningSource?.rows.includes(row) || false,
      matched:source?.rows.includes(row) || false, unmatched:!source && entry.title === section.label}];
  })};
}

function linkWorkingTimetableBlocks(year,term,subject,row,revision,ids) {
  requireSchoolPlannerEditor_();
  if (!Array.isArray(ids) || ids.length > 100 || !ids.every(id => typeof id === 'string')) {
    throw new Error('Choose up to 100 timetable blocks.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties(), saved = store.getProperties();
    const {state,key,section,draft} = workingLinkContext_(year,term,subject,row,saved);
    if (draft.revision !== revision) throw new Error('The timetable changed. Close and reopen Link Timetable Blocks.');
    const selected = new Set(ids);
    const entries = draft.entries.map(entry => {
      if (!selected.has(entry.id)) return entry;
      selected.delete(entry.id);
      if (entry.type === 'class' || entry.id.startsWith('working-') ||
          entry.planningSource && entry.planningSource.subject !== subject) {
        throw new Error('A selected block is already linked elsewhere or is a lesson.');
      }
      const source = legacyPlanningSource_(entry,section,state) || {subject,rows:[],title:entry.title};
      const planningSource = {...source,rows:[...new Set([...source.rows,row])]};
      return relabelLegacyPlanningEntry_({...entry,planningSource},section,state,saved,year,term,row);
    });
    if (selected.size) throw new Error('A selected block is missing. Reopen the link picker.');
    if (!ids.length) return 0;
    const updates = scheduleDraftWrites_(key,{setup:draft.setup,entries},Utilities.getUuid(),
      saved['SCHEDULE-storage-format'] === 'gzip');
    store.setProperties(updates);
    removeSupersededScheduleDraftChunks_(store,saved,updates,key);
    return new Set(ids).size;
  } finally {
    lock.releaseLock();
  }
}

function renameWorkingAllocation(year, term, subject, row, previous, value) {
  requireSchoolPlannerEditor_();
  const draftKey = scheduleDraftKey_(year,term);
  const name = String(value || '').trim();
  if (!name || name.length > 80 || /[\r\n]/.test(name)) throw new Error('Enter a name of up to 80 characters.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties(), saved = store.getProperties();
    const state = schoolYearState_(year,saved);
    const section = state.semesters?.[term].find(item => item.id === subject);
    const group = section?.groups.find(item => item.row === row);
    if (!group || group.grade || section.breakDuty || isResourceTeachingSubject_(subject) || subject === 'Life Skills') {
      throw new Error('Choose a staff responsibility row in Classes.');
    }
    if (group.name !== previous && group.name !== name) throw new Error('This name changed elsewhere. Refresh Classes and try again.');
    if (group.name === name) return name;
    const updates = {[workingNameKey_(year,term,subject,row)]:name};
    let draftUpdates;
    if (group.workingAllocation || ['Common Planning Time','RAIL'].includes(subject)) {
      const draft = readScheduleDraft_(saved,draftKey);
      const renamed = {...saved,...updates};
      const entries = draft.entries.map(entry => {
        if (!group.workingAllocation) return relabelLegacyPlanningEntry_(entry,section,state,renamed,year,term,row);
        return entry.id.startsWith(workingSchedulePrefix_(row))
          ? {...entry,title:workingScheduleTitle_(section,{...group,name})} : entry;
      });
      if (entries.some((entry,index) => entry !== draft.entries[index])) {
        const revision = Utilities.getUuid();
        draftUpdates = scheduleDraftWrites_(draftKey,{setup:draft.setup,entries},revision,
          saved['SCHEDULE-storage-format'] === 'gzip');
        Object.assign(updates,draftUpdates);
      }
    }
    store.setProperties(updates);
    if (draftUpdates) removeSupersededScheduleDraftChunks_(store,saved,draftUpdates,draftKey);
    return name;
  } finally {
    lock.releaseLock();
  }
}

function setWorkingAllocationPlacement(year, term, subject, row, previous, placement) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if (!['S1','S2'].includes(term) || !workingPlacementModes_().includes(placement)) {
    throw new Error('Choose a semester and a placement option.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties(), saved = store.getProperties();
    const group = schoolYearState_(year,saved).semesters?.[term]
      .find(section => section.id === subject)?.groups.find(group => group.row === row);
    if (!group?.workingAllocation || (group.placement || 'manual') !== previous) {
      throw new Error('This allocation changed. Refresh Classes and try again.');
    }
    if (placement === 'together' && group.assigned.length > 40) throw new Error('Shared blocks support up to 40 participants.');
    store.setProperty(workingPlacementKey_(year,term,row),placement);
    return placement;
  } finally {
    lock.releaseLock();
  }
}

function addAllocationClass(year, grade, number) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if (year === CONTINGENCY_PLAN) throw new Error('Contingency has a fixed set of sections.');
  if (!Number.isInteger(grade) || !Number.isInteger(number) || number < 1 || number > 99) {
    throw new Error('Choose a grade and a valid section number.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const saved = properties.getProperties();
    const state = schoolYearState_(year, saved);
    if (!state.semesters) throw new Error('Duplicate the previous year first.');
    if(!schoolGradeIds_(state.structure).includes(grade))throw new Error('Choose an active grade.');
    const next = state.setup ? (state.setup.counts[grade]||0)+1 : 6 + state.extraClasses.filter(section => section.grade === grade).length;
    if (number < next) return state;
    if (number !== next) throw new Error('The next section has changed. Refresh and try again.');
    // Reserve inherited section numbers already in use in later linked plans.
    if (state.linkedYears.some(later => later > year &&
        JSON.parse(saved['AY-classes|' + later] || '[]').some(section =>
          section.grade === grade && section.number === number))) {
      throw new Error('That section already exists in a later year. Add new sections in that plan.');
    }
    const key = 'AY-classes|' + year;
    const writes={};
    if(number>=6)writes[key]=JSON.stringify([...JSON.parse(saved[key]||'[]'),{grade,number}]);
    if(state.setup){
      state.setup.counts[grade]=number;
      writes['AY-setup|'+year]=JSON.stringify(state.setup);
    }
    const updated=schoolYearState_(year,{...saved,...writes});
    properties.setProperties(writes);
    return updated;
  } finally {
    lock.releaseLock();
  }
}

function yearSetupOptions(year,editing=false){
  allocationYear_(year);
  if(!Number.isInteger(year)||year===FIRST_ALLOCATION_YEAR)throw new Error('Choose a new school year.');
  const saved=PropertiesService.getScriptProperties().getProperties();
  const sourceYear=schoolYearChoices_(saved).filter(value=>value<year&&
    (value===FIRST_ALLOCATION_YEAR||saved['AY-link|'+value])).at(-1);
  const previous=sourceYear?schoolYearState_(sourceYear,saved):{semesters:null};
  const source=editing?schoolYearState_(year,saved):previous;
  const structure=saved['AY-structure|'+year]?schoolStructure_(year,saved):previous.structure||schoolStructure_(year,saved);
  const terms=schoolTermIds_(structure), grades=schoolGradeIds_(structure);
  const curriculum=yearSetupCurriculum_(source);
  if(editing){
    const known=new Set(curriculum.map(row=>row.grade+'|'+row.subject));
    for(const row of [...yearSetupCurriculum_(previous),...(source.setup?.patterns||[])]){
      const key=row.grade+'|'+row.subject;
      if(!known.has(key)){curriculum.push({grade:row.grade,subject:row.subject,S1:[],S2:[]});known.add(key);}
    }
  }
  const labels=[...new Set(PUBLISHED_TIMETABLE[1].filter(isResourceTeachingSubject_).concat('Life Skills'))];
  for(const grade of grades)for(const subject of labels)
    if(!curriculum.some(row=>row.grade===grade&&row.subject===subject))curriculum.push({grade,subject});
  return {sourceYear,structure,ready:!!source.semesters,revision:JSON.stringify(source.setup?.patterns||[]),curriculum,
    subjects:labels,counts:Object.fromEntries(grades.map(grade=>[grade,source.setup?.counts[grade]??
      ([6,7,8].includes(grade)&&source.semesters?5+(source.extraClasses||[]).filter(g=>g.grade===grade).length:0)])),
    teachers:(source.teachers||[]).map(t=>({id:t.id,name:t.name,leader:terms.some(term=>
      source.semesters?.[term]?.find(s=>s.id==='Subject Leader')?.groups.some(g=>g.assigned.includes(t.id)))}))};
}

function yearSetupCurriculum_(source){
  if(!source.semesters)return [];
  const index=new Map();
  for(const [term,sections] of Object.entries(source.semesters))for(const section of sections){
    for(const group of effectiveGroups_(source,section,term)){
      if(!group.grade||!group.periods)continue;
      const key=[group.grade,section.id].join('|');
      if(!index.has(key))index.set(key,{grade:group.grade,subject:section.id});
      if(!index.get(key)[term])index.get(key)[term]=new Set();
      index.get(key)[term].add(group.periods);
    }
  }
  return [...index.values()].map(({grade,subject,...terms})=>({grade,subject,
    ...Object.fromEntries(Object.entries(terms).map(([term,counts])=>[term,[...counts].sort((a,b)=>a-b)]))}))
    .sort((a,b)=>a.grade-b.grade||a.subject.localeCompare(b.subject));
}

function completeYearSetup(year,input,preview=false){
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if(!Number.isInteger(year)||year===FIRST_ALLOCATION_YEAR)throw new Error('Choose a new school year.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties(), options=yearSetupOptions(year);
    const scratch=input.scratch===true;
    const structure=options.structure, terms=schoolTermIds_(structure), grades=schoolGradeIds_(structure);
    if(saved['AY-link|'+year]||!scratch&&!options.ready)
      throw new Error('Choose an empty target year. Copying or reusing classes needs a completed previous year.');
    const counts={}, roster={}, extra=[], additions=[], rules=input.rules||{};
    for(const grade of grades){
      const count=Number(input.counts?.[grade]);
      if(!Number.isInteger(count)||count<0||count>12)throw new Error('Enter 0 to 12 sections for each grade.');
      counts[grade]=count;
      for(let number=6;number<=count;number++)extra.push({grade,number});
    }
    const cap=Number(rules.cap), leaderCap=Number(rules.leaderCap);
    if(!Number.isInteger(cap)||cap<1||cap>40||!Number.isInteger(leaderCap)||leaderCap<1||leaderCap>cap)throw new Error('Check the teaching limits.');
    const departures=!scratch&&Array.isArray(input.departures)?input.departures:[];
    for(const item of departures){
      const person=options.teachers.find(t=>t.id===item.id);
      if(!person)throw new Error('A departing teacher is no longer in the previous year.');
      roster[person.id]={name:person.name,deleted:true};
      if(String(item.replacement||'').trim())additions.push({name:item.replacement,kind:'replacement',replaces:person.id});
    }
    for(const name of String(input.hires||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean))additions.push({name,kind:'expansion'});
    if(additions.length>35)throw new Error('Enter up to 35 new staff or vacancy names.');
    const names=new Set(scratch?[]:options.teachers.filter(t=>!roster[t.id]).map(t=>t.name.toLowerCase()));
    for(const post of additions){
      post.name=String(post.name).trim().slice(0,80);
      if(!post.name||names.has(post.name.toLowerCase()))throw new Error('Use a distinct name for '+post.name+'.');
      names.add(post.name.toLowerCase());
      post.id='teacher:'+Utilities.getUuid();
      roster[post.id]={name:post.name,hireKind:post.kind};
    }
    const patterns=[], keys=new Set();
    if(!Array.isArray(input.patterns)||input.patterns.length>120)throw new Error('Enter up to 120 teaching-load changes.');
    for(const item of input.patterns){
      if(!grades.includes(item.grade)||!options.subjects.includes(item.subject)||!['both',...terms].includes(item.term)||
        !Number.isInteger(item.periods)||item.periods<0||item.periods>38)
        throw new Error('Check the subject, grade, semester and weekly lessons for each pattern.');
      for(const term of item.term==='both'?terms:[item.term]){
        const key=[item.grade,item.subject,term].join('|');
        if(keys.has(key))throw new Error('Use one pattern per subject, grade and semester.');
        keys.add(key);patterns.push({grade:item.grade,subject:item.subject,term,periods:item.periods});
      }
    }
    const inherited=scratch?[]:JSON.parse(saved['AY-setup|'+options.sourceYear]||'null')?.patterns||[];
    patterns.unshift(...inherited.filter(item=>!keys.has([item.grade,item.subject,item.term].join('|'))));
    const setup={copy:!scratch&&input.copy===true,scratch,counts,departures,additions,patterns,rules:{cap,leaderCap,
      maths:String(rules.maths||'review').slice(0,25),notes:String(rules.notes||'').trim().slice(0,1800)}};
    const setupJson=JSON.stringify(setup);
    if(Utilities.newBlob(setupJson).getBytes().length>8500)throw new Error('Shorten the setup notes or reduce the number of subject overrides.');
    const writes={['AY-link|'+year]:scratch?'scratch':String(options.sourceYear),['AY-setup|'+year]:setupJson,['AY-classes|'+year]:JSON.stringify(extra),
      ['AY-roster|'+year]:JSON.stringify(roster),['ANALYTICS|cap|'+year]:JSON.stringify(cap)};
    if(!saved['AY-structure|'+year]&&options.sourceYear&&saved['AY-structure|'+options.sourceYear]&&!scratch)
      writes['AY-structure|'+year]=JSON.stringify({...structure,revision:Utilities.getUuid()});
    for(const teacher of (scratch?[]:options.teachers.filter(t=>t.leader)))for(const term of terms)
      writes['ANALYTICS|allowance|'+year+'|'+term+'|'+teacher.id]=JSON.stringify(leaderCap);
    const planned=schoolYearState_(year,{...saved,...writes});
    for(const [term,sections] of Object.entries(planned.semesters))for(const section of sections){
      const changed={};
      for(const group of section.groups){
        const assigned=group.assigned.filter(id=>!roster[id]?.deleted);
        if(assigned.length!==group.assigned.length)changed[group.row]=assigned;
      }
      if(Object.keys(changed).length)writes[schoolYearSectionKey_(year,term,section.id)]=JSON.stringify(changed);
    }
    const result=schoolYearState_(year,{...saved,...writes});
    if(preview===true)return {staff:result.teachers.length,periods:Object.fromEntries(Object.entries(result.semesters)
      .map(([term,sections])=>[term,sections.reduce((total,section)=>total+
        effectiveGroups_(result,section,term).filter(group=>group.grade&&group.assigned.length)
          .reduce((sum,group)=>sum+group.periods,0),0)]))};
    store.setProperties(writes);
    return result;
  }finally{lock.releaseLock();}
}

function updateYearTeachingRules(year,input){
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  if(!Number.isInteger(year)||year===FIRST_ALLOCATION_YEAR)throw new Error('Choose a configured planning year.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(),saved=store.getProperties(),key='AY-setup|'+year;
    const setup=JSON.parse(saved[key]||'null');
    if(!setup||!saved['AY-link|'+year])throw new Error('Complete school year setup first.');
    if(input.revision!==JSON.stringify(setup.patterns||[]))throw new Error('Teaching rules changed elsewhere. Reopen the editor and try again.');
    if(!Array.isArray(input.patterns)||input.patterns.length>120)throw new Error('Check the teaching rule changes.');
    const allowed=new Set(yearSetupOptions(year,true).curriculum.map(row=>row.grade+'|'+row.subject));
    const patterns=new Map((setup.patterns||[]).map(item=>[[item.grade,item.subject,item.term].join('|'),item]));
    for(const row of input.patterns){
      if(!allowed.has(row.grade+'|'+row.subject)||!schoolTermIds_(schoolStructure_(year,saved)).includes(row.term)||
        !Number.isInteger(row.periods)||row.periods<0||row.periods>38)
        throw new Error('Enter a whole number from 0 to 38 for weekly periods.');
      patterns.set([row.grade,row.subject,row.term].join('|'),{grade:row.grade,subject:row.subject,term:row.term,periods:row.periods});
    }
    setup.patterns=[...patterns.values()];
    const raw=JSON.stringify(setup);
    if(Utilities.newBlob(raw).getBytes().length>8500)throw new Error('These changes exceed the storage capacity for year setup.');
    const result=schoolYearState_(year,{...saved,[key]:raw});
    if(input.patterns.length)store.setProperty(key,raw);
    return result;
  }finally{lock.releaseLock();}
}

function resetExpansionPlans(){
  const caller=Session.getActiveUser().getEmail();
  if(!caller||caller!==Session.getEffectiveUser().getEmail())throw new Error('The project owner must run this reset.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties();
    if(saved['AY-expansion-reset-complete'])return {alreadyReset:true};
    if(saved['AY-link|2028'])throw new Error('A later year inherits 2027–28. Review that dependency before resetting.');
    const removed={};
    for(const [key,value] of Object.entries(saved)){
      if(/^(?:AY-[^|]+|SCHEDULE|RESOURCE-staff)\|(?:2027|contingency|contingency-base)(?:\||$)/.test(key)||
        /^AY-contingency-(?:ready|spread-v1)$/.test(key)||
        /^ANALYTICS\|[^|]+\|(?:2027|contingency)(?:\||$)/.test(key)||
        /^(?:ROOM-assignment|ANALYTICS\|(?:blocked|size))\|(?:one|all)\|/.test(key))removed[key]=value;
    }
    const zip=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(removed),'application/json')).getBytes());
    const parts=zip.match(/.{1,7000}/g)||[];
    if(!saved['ARCHIVE-expansion-v1|count'])store.setProperties(Object.fromEntries(parts.map((part,index)=>['ARCHIVE-expansion-v1|'+index,part]).concat([['ARCHIVE-expansion-v1|count',String(parts.length)]])));
    store.setProperty('AY-contingency-retired','true');
    for(const key of Object.keys(removed))store.deleteProperty(key);
    store.setProperty('AY-expansion-reset-complete','true');
    return {archived:Object.keys(removed).length};
  }finally{lock.releaseLock();}
}

function duplicateAllocationYear(year) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  allocationYear_(year + 1);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const state = schoolYearState_(year, properties.getProperties());
    if (!state.semesters) throw new Error('Set up this year before duplicating it.');
    throw new Error('Open the next year and complete School year setup.');
  } finally {
    lock.releaseLock();
  }
}

function breakDutyLocationsKey_(year, term, subject = BREAK_DUTY_ID) {
  return (subject === 'End of Day Duty' ? 'AY-pickup-locations|' : 'AY-duty-locations|') + year + '|' + term;
}

function dutyLocationSetting_(value) {
  if (!['inside','outside'].includes(value)) throw new Error('Choose Inside or Outside.');
  return value;
}

function setDutyLocationSetting(year, name, value) {
  requireSchoolPlannerEditor_();
  const setting = dutyLocationSetting_(value);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties(), saved = store.getProperties();
    const {state} = dutyPlanningContext_(year, saved);
    const writes = {};
    const keyName = String(name).toLowerCase();
    for (const [term, sections] of Object.entries(state.semesters)) {
      for (const section of sections.filter(item => item.breakDuty)) {
        for (const group of section.groups) {
          if (!group.locations.some(location => location.name.toLowerCase() === keyName)) continue;
          writes[breakDutyLocationsKey_(year,term,section.id)+'|'+group.row] = JSON.stringify(
            group.locations.map(location => location.name.toLowerCase() === keyName ? {...location, setting} : location));
        }
      }
    }
    if (!Object.keys(writes).length) throw new Error('This location is no longer on the rota.');
    store.setProperties(writes);
    return schoolYearState_(year, {...saved,...writes});
  } finally { lock.releaseLock(); }
}

function addBreakDutyLocationToAll(year, value, setting) {
  requireSchoolPlannerEditor_();
  setting = dutyLocationSetting_(setting);
  allocationYear_(year);
  const name=String(value||'').trim().replace(/\s+/g,' ');
  if(!name||name.length>60)throw new Error('Enter a location name of up to 60 characters.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties();
    const state=schoolYearState_(year,saved), writes={}, id=Utilities.getUuid();
    if(!state.semesters)throw new Error('Select an active school year.');
    for(const term of ['S1','S2']){
      const duty=state.semesters[term].find(section=>section.id===BREAK_DUTY_ID);
      for(const group of duty.groups){
        if(group.locations.some(location=>location.name.toLowerCase()===name.toLowerCase()))continue;
        if(group.locations.length>=30)throw new Error('One of the breaks already has 30 locations.');
        writes[breakDutyLocationsKey_(year,term)+'|'+group.row]=
          JSON.stringify([...group.locations,{id,name,teacher:'',setting}]);
      }
    }
    if(Object.keys(writes).length)store.setProperties(writes);
    return {state:schoolYearState_(year,{...saved,...writes}),added:Object.keys(writes).length};
  }finally{lock.releaseLock();}
}

function saveBreakDutyLocation(year, term, row, previous, change, subject = BREAK_DUTY_ID) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties(), saved = properties.getProperties();
    const state = schoolYearState_(year,saved), duty = state.semesters?.[term]?.find(section=>section.breakDuty&&section.id===subject);
    const group = duty?.groups.find(item=>item.row===row);
    const snapshot=(assigned,locations)=>JSON.stringify([
      assigned.slice().sort(),locations.map(({id,name,teacher,setting})=>[id,name,teacher,setting||''])
    ]);
    if(!group||!Array.isArray(previous?.[0])||!Array.isArray(previous?.[1])||
      snapshot(group.assigned,group.locations)!==snapshot(...previous)){
      throw new Error('This break changed elsewhere. Refresh before editing it.');
    }
    const locations = group.locations.slice();
    let assigned = group.assigned.slice();
    if(change.action==='add'){
      if(locations.length>=30)throw new Error('This break already has 30 locations.');
      const name = String(change.name||'').trim().replace(/\s+/g,' ');
      if(!name||name.length>60)throw new Error('Enter a location name of up to 60 characters.');
      if(locations.some(location=>location.name.toLowerCase()===name.toLowerCase())){
        throw new Error('That location is already on this break.');
      }
      locations.push({id:Utilities.getUuid(),name,teacher:'',setting:dutyLocationSetting_(change.setting)});
    }else{
      const index = locations.findIndex(location=>location.id===change.id);
      if(index<0)throw new Error('This location was removed. Refresh and try again.');
      if(change.action==='remove')locations.splice(index,1);
      else if(change.action==='assign'){
        const teacher = String(change.teacher||''), current = locations[index].teacher;
        if(teacher&&(!duty.teachers.includes(teacher)||!state.teachers.some(person=>person.id===teacher)||
          locations.some((location,i)=>i!==index&&location.teacher===teacher))){
          throw new Error('Choose a teacher who is available for this location.');
        }
        if (teacher) {
          const error = checkManualDutyExemption_(saved, year, state, term, group, teacher, locations[index]);
          if (error) throw new Error(error);
        }
        assigned = [...new Set([...assigned.filter(id=>id!==current),...(teacher?[teacher]:[])])];
        locations[index] = {...locations[index],teacher};
      }else throw new Error('Choose a valid location action.');
    }
    const key = breakDutyLocationsKey_(year,term,duty.id) + '|' + row;
    const rowsKey = schoolYearSectionKey_(year,term,duty.id), rows = JSON.parse(saved[rowsKey]||'{}');
    rows[row]=assigned;
    properties.setProperties({[key]:JSON.stringify(locations),[rowsKey]:JSON.stringify(rows)});
    return {assigned,locations};
  }finally{lock.releaseLock();}
}

function saveAllocationYear(year, edits) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const saved = properties.getProperties();
    const state = schoolYearState_(year, saved);
    if (!state.semesters) throw new Error('Duplicate the previous year first.');
    const changed = new Map();
    const failed = new Set();
    const results = edits.map(change => {
      const section = state.semesters[change.semester]?.find(item => item.id === change.section);
      const group = section?.groups.find(item => item.row === change.row);
      const key = schoolYearSectionKey_(year, change.semester, change.section);
      const rowKey = key + '|' + change.row;
      if (failed.has(rowKey)) return {error: 'An earlier edit to this row failed.'};
      if (!group || group.grade !== change.grade || group.name !== change.name ||
          JSON.stringify(group.assigned) !== JSON.stringify(change.previous)) {
        failed.add(rowKey);
        return {error: 'That allocation changed elsewhere. Refresh and try again.'};
      }
      const planning = !group.grade && !section.breakDuty && section.id !== 'Life Skills' &&
        !isResourceTeachingSubject_(section.id);
      const multiPlanning=planning&&(!group.workingAllocation||group.workingGroup);
      if (change.teacher && ((!planning && !section.teachers.includes(change.teacher)) ||
          !state.teachers.some(t => t.id === change.teacher))) {
        failed.add(rowKey);
        return {error: 'That teacher is unavailable for this subject.'};
      }
      if (section.breakDuty && change.teacher && !group.assigned.includes(change.teacher)) {
        const error = checkManualDutyExemption_(saved,year,state,change.semester,group,change.teacher,null);
        if (error) {
          failed.add(rowKey);
          return {error,dutyRestriction:true};
        }
      }
      const pair=splitPair_(section,group);
      if(change.teacher&&pair&&section.groups.some(other=>other!==group&&splitPair_(section,other)===pair&&
        other.assigned.includes(change.teacher))){
        failed.add(rowKey);
        return {error:'Choose different teachers for the two halves of this class.'};
      }
      const assigned = section.breakDuty || multiPlanning && (change.teacher || change.remove)
        ? [...new Set([...group.assigned.filter(id => id !== change.remove), ...(change.teacher ? [change.teacher] : [])])]
        : change.teacher ? [change.teacher] : [];
      if (group.placement === 'together' && assigned.length > 40) {
        failed.add(rowKey);
        return {error:'Shared blocks support up to 40 participants.'};
      }
      if (!changed.has(key)) changed.set(key, JSON.parse(saved[key] || '{}'));
      changed.get(key)[group.row] = assigned;
      group.assigned = assigned;
      return {row: group.row, assigned};
    });
    if (changed.size) properties.setProperties(Object.fromEntries([...changed].map(([k,v]) => [k,JSON.stringify(v)])));
    return results;
  } finally {
    lock.releaseLock();
  }
}

function updateAllocationYearDirectory(year, change) {
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const saved = props.getProperties();
    const state = schoolYearState_(year, saved);
    if (!state.semesters) throw new Error('Duplicate the previous year first.');
    const active = new Set(state.teachers.map(t => t.id));
    const archived = new Set(state.deletedTeachers.map(t => t.id));
    const id = change.id;
    if (change.action === 'swap' || change.action === 'transfer') {
      const swap = change.action === 'swap';
      if (id === change.target || !active.has(change.target) ||
          !(active.has(id) || (!swap && archived.has(id)))) throw new Error('Choose two eligible teachers.');
      const replacements = new Map([[id, change.target]]);
      if (swap) replacements.set(change.target, id);
      const writes = {};
      const eligibilityKey = 'AY-eligibility|' + year;
      const eligibility = JSON.parse(saved[eligibilityKey] || '{}');
      for (const [term, sections] of Object.entries(state.semesters)) {
        for (const section of sections) {
          const key = schoolYearSectionKey_(year, term, section.id);
          const rows = JSON.parse(saved[key] || '{}');
          let changed = false;
          for (const group of section.groups) {
            if (!group.assigned.some(teacher => replacements.has(teacher))) continue;
            const assigned = group.assigned.map(teacher => {
              if (!replacements.has(teacher)) return teacher;
              const target = replacements.get(teacher);
              eligibility[JSON.stringify([section.id,target])] = true;
              return target;
            });
            rows[group.row] = [...new Set(assigned)];
            changed = true;
          }
          if(changed)for(const group of section.groups){
            const pair=splitPair_(section,group);
            if(!pair||!rows[group.row])continue;
            if(section.groups.some(other=>other!==group&&splitPair_(section,other)===pair&&
              (rows[other.row]||other.assigned).some(id=>rows[group.row].includes(id)))){
              throw new Error('This change gives both halves of a split class to one teacher.');
            }
          }
          if (changed) writes[key] = JSON.stringify(rows);
        }
      }
      for(const [key,plan] of Object.entries(state.subjectGroups)){
        if(!plan.groups.some(group=>replacements.has(group.teacher)))continue;
        writes['AY-subject-groups|'+year+'|'+key]=JSON.stringify({...plan,groups:plan.groups.map(group=>({
          ...group,teacher:replacements.get(group.teacher)||group.teacher
        }))});
      }
      if (!Object.keys(writes).length) throw new Error('There are no allocations to exchange.');
      writes[eligibilityKey] = JSON.stringify(eligibility);
      props.setProperties(writes);
    } else if (change.action === 'addToSubject' || change.action === 'removeFromSubject') {
      const sections = Object.values(state.semesters).map(list => list.find(s => s.id === change.section)).filter(Boolean);
      if (!active.has(id) || !sections.length) throw new Error('Choose a teacher and subject.');
      const include = change.action === 'addToSubject';
      if (!include && (sections.some(s => s.groups.some(group => group.assigned.includes(id)))||
        Object.entries(state.subjectGroups).some(([key,plan])=>key.split('|')[1]===encodeURIComponent(change.section)&&
          plan.active&&plan.groups.some(group=>group.teacher===id)))) {
        throw new Error('Reassign this teacher’s classes before removing them from the subject.');
      }
      const key = 'AY-eligibility|' + year;
      const list = JSON.parse(saved[key] || '{}');
      list[JSON.stringify([change.section,id])] = include;
      props.setProperty(key, JSON.stringify(list));
    } else {
      const key = 'AY-roster|' + year;
      const roster = JSON.parse(saved[key] || '{}');
      if (change.action === 'create' || change.action === 'rename') {
        const name = String(change.name || '').trim();
        if (!name || name.length > 80) throw new Error('Enter a teacher name of 1 to 80 characters.');
        if (change.action === 'rename' && !active.has(id)) throw new Error('Choose an active teacher.');
        if (state.teachers.some(t => t.id !== id && t.name.toLowerCase() === name.toLowerCase())) {
          throw new Error('That teacher name is already in the list.');
        }
        const keyId = change.action === 'create' ? 'teacher:' + Utilities.getUuid() : id;
        roster[keyId] = {...roster[keyId], name};
      } else if (change.action === 'delete' || change.action === 'restore') {
        const deleting = change.action === 'delete';
        if (!(deleting ? active : archived).has(id)) throw new Error('Choose a teacher.');
        roster[id] = {...roster[id], deleted: deleting};
      } else {
        throw new Error('Select a valid teacher action.');
      }
      props.setProperty(key, JSON.stringify(roster));
    }
    return getAllocationYear(year);
  } finally {
    lock.releaseLock();
  }
}

const SCHEDULE_DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function defaultScheduleSetup_() {
  const blocks = [];
  for (let number = 1; number <= 8; number++) {
    blocks.push({id:'p'+number,type:'period',label:'Period '+number,minutes:43});
    if ([2,5].includes(number)) {
      const n = number === 2 ? 1 : 2;
      blocks.push({id:'b'+n,type:'break',label:'Break '+n,minutes:20});
    }
    if (number < 8) blocks.push({id:'t'+number,type:'transition',label:'Transition',minutes:5});
  }
  return {weekStart:0,days:SCHEDULE_DAYS.slice(0,5).map((_,index) => ({
    weekday:index,mode:index===4?'short':'regular',cutoff:index===4?'p6':'',
    end:index===4?'12:53':''
  })),start:'07:30',end:'14:29',blocks};
}

function scheduleDraftKey_(year, term) {
  if (!/^S[1-9]\d?$/.test(term)) throw new Error('Choose a school year and semester.');
  allocationYear_(year);
  return 'SCHEDULE|' + year + '|' + term;
}

function scheduleVariantKey_(year,term,id=''){
  const base=scheduleDraftKey_(year,term);
  if(!id)return base;
  if(!/^\d{4}$/.test(String(year))||!/^draft-[\w-]{1,65}$/.test(id))
    throw new Error('Choose a valid saved draft.');
  return base+'|'+id;
}

function scheduleVariants_(saved,year,term){
  const base=scheduleDraftKey_(year,term)+'|';
  return Object.entries(saved).filter(([key])=>key.startsWith(base)&&/^draft-[\w-]+\|name$/.test(key.slice(base.length)))
    .map(([key,name])=>({id:key.slice(base.length,-5),name})).sort((a,b)=>a.name.localeCompare(b.name));
}

function timetableAnalysisYears_(saved){
  return schoolCalendarYears_(saved).map(record=>record.year).filter(year=>year===2026||year===2027||
    Object.keys(saved).some(key=>saved[key]&&new RegExp('^SCHEDULE\\|'+year+'\\|S[1-9]\\d?(?:\\|draft-[\\w-]+\\|name)?$').test(key)));
}

function createTimetableDraft(year,term,name,currentId,revision,blank=false,preview=null,destination=null){
  requireSchoolPlannerEditor_();
  const label=String(name||'').trim();
  if(!label||label.length>70)throw new Error('Enter a draft name of up to 70 characters.');
  const source=scheduleVariantKey_(year,term,currentId);
  const targetYear=destination?.year??year, targetTerm=destination?.term??term;
  const id='draft-'+Utilities.getUuid(), key=scheduleVariantKey_(targetYear,targetTerm,id);
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties();
    if(currentId&&!saved[source+'|name'])throw new Error('This draft was deleted. Choose another timetable.');
    const current=readScheduleDraft_(saved,source);
    if(current.revision!==revision)throw new Error('The timetable changed elsewhere. Reopen it before creating a draft.');
    if(scheduleVariants_(saved,targetYear,targetTerm).some(item=>item.name.toLowerCase()===label.toLowerCase()))
      throw new Error('A draft already uses that name in this year and semester.');
    if(preview&&(preview.revision!==revision||(preview.draftId||'')!==(currentId||'')))
      throw new Error('Run a new preview before saving it as a draft.');
    const sourceDraft=preview?normalizeScheduleDraft_(preview):{setup:current.setup,entries:blank===true?[]:current.entries};
    const policy=timetableHardPolicy_(saved,targetYear,targetTerm);
    if(policy&&(preview||sourceDraft.entries.some(entry=>entry.type==='class'))){
      const issues=timetablePolicyOutputIssues_(sourceDraft,policy,getScheduleDraft(targetYear,targetTerm).catalog);
      if(issues.length)throw Error(issues[0]);
    }
    store.setProperties({...scheduleDraftWrites_(key,sourceDraft,Utilities.getUuid(),true),[key+'|name']:label});
    return {id,name:label,year:targetYear,term:targetTerm};
  }finally{lock.releaseLock();}
}

function deleteTimetableDraft(year,term,id,revision){
  requireSchoolPlannerEditor_();
  if(!/^\d{4}$/.test(String(year)))throw new Error('Choose a school year.');
  const key=scheduleVariantKey_(year,term,id), lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties();
    if(!revision||saved[key]!==revision||(id&&!saved[key+'|name']))throw new Error('The timetable changed elsewhere. Reload before deleting it.');
    // Hide the draft before removing its payload. A stale editor cannot recreate it.
    store.deleteProperty(key+'|name');
    for(let index=0;index<Number(saved[key+'|count']||0);index++)store.deleteProperty(key+'|'+index);
    store.deleteProperty(key+'|count');
    store.deleteProperty(key);
    return true;
  }finally{lock.releaseLock();}
}

function readScheduleDraft_(saved, key) {
  const revision = saved[key] || '';
  if (!revision) return {revision,setup:saved['SCHEDULE-section-setup']?
    JSON.parse(saved['SCHEDULE-section-setup']):defaultScheduleSetup_(),entries:[]};
  const count = Number(saved[key+'|count']);
  const chunks = Array.from({length:count}, (_,i) => saved[key+'|'+i]);
  const incomplete = !count || chunks.some(chunk=>typeof chunk!=='string');
  if(incomplete&&saved[key+'|archive']){
    const archive=JSON.parse(DriveApp.getFileById(saved[key+'|archive']).getBlob().getDataAsString());
    if(archive[key]?.[key]!==revision||!archive[key]?.[key+'|count'])
      throw new Error('The saved timetable archive could not be verified.');
    return readScheduleDraft_(archive[key],key);
  }
  if (incomplete) {
    throw new Error('The saved timetable draft is incomplete. Ask the portal administrator to check it.');
  }
  const stored = chunks.join('');
  const raw = stored.startsWith('gzip:') ?
    Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(stored.slice(5)),'application/gzip')).getDataAsString('UTF-8') :
    stored;
  const draft=JSON.parse(raw);
  for(const entry of draft.entries)entry.teachers=entry.teachers.map(iqraDisplayName_);
  return {...draft,revision};
}

function saveTimetableSectionSetup(setup,revision){
  requireSchoolPlannerEditor_();
  const next=normalizeScheduleDraft_({setup,entries:[]}).setup;
  // Leader assignments belong to the selected semester, and are resolved when rules run.
  delete next.contactLeaders;
  const key='SCHEDULE-section-setup', lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties();
    if((store.getProperty(key+'-revision')||'')!==revision)
      throw new Error('The section setup changed elsewhere. Reopen the timetable before updating it.');
    const version=Utilities.getUuid();
    const json=JSON.stringify(next);
    if(Utilities.newBlob(json).getBytes().length>8500)throw new Error('The section setup is too large. Save these rules on an individual draft.');
    store.setProperties({[key]:json,[key+'-revision']:version});
    return {revision:version,setup:next};
  }finally{lock.releaseLock();}
}

function getBreakDutyTimetable(year) {
  allocationYear_(year);
  const state=schoolYearState_(year,PropertiesService.getScriptProperties().getProperties());
  const names=new Map([...state.teachers||[],...state.deletedTeachers||[]].map(person=>[person.id,person.name]));
  const terms=state.structure.terms.filter(term=>!term.archived);
  const slots=Object.fromEntries(terms.map(({id:term})=>{
    const duty=state.semesters?.[term]?.find(section=>section.id===BREAK_DUTY_ID);
    return [term,(duty?.groups||[]).map(group=>{
      const located=new Set(group.locations.map(location=>location.teacher).filter(Boolean));
      return {name:group.name,locations:group.locations.map(location=>({
        name:location.name,setting:location.setting||'',teacher:names.get(location.teacher)||location.teacher
      })),withoutLocation:group.assigned.filter(id=>!located.has(id)).map(id=>names.get(id)||id)};
    })];
  }));
  return {terms,slots};
}

function resourceStaffPreferences_(saved,year){
  const prefix='RESOURCE-staff|'+year+'|';
  return Object.fromEntries(Object.entries(saved).filter(([key])=>key.startsWith(prefix))
    .map(([key,value])=>[key.slice(prefix.length),JSON.parse(value)]));
}

const HR_EMERGENCY_COVER_ROLE='HR Emergency Cover';

function hrEmergencyCoverProfiles_(saved=PropertiesService.getScriptProperties().getProperties()) {
  return Object.entries(saved).filter(([key])=>key.startsWith('RESOURCE-hr|'))
    .map(([,value])=>JSON.parse(value)).sort((a,b)=>a.name.localeCompare(b.name));
}

function saveHrEmergencyCoverProfile(input) {
  const {store,admin}=reviewWorkflowAccess_();
  if(!admin)throw new Error('Only administrators can edit HR Emergency Cover profiles.');
  const id=String(input.id||('manual:hr:'+Utilities.getUuid())), name=String(input.name||'').trim();
  const availability=input.availability;
  if(!/^manual:hr:[a-f0-9-]{36}$/i.test(id)||!/^[\p{L}][\p{L}\p{M} .’'\-]{0,79}$/u.test(name)||
    !Array.isArray(availability)||availability.length!==5||availability.some((periods,day)=>
      !Array.isArray(periods)||periods.some(period=>!Number.isInteger(period)||period<1||period>(day===4?6:8))))
    throw new Error('Enter a name and choose valid available periods.');
  return withCoverLock_(()=>{
    const key='RESOURCE-hr|'+id, old=JSON.parse(store.getProperty(key)||'null');
    if((input.revision||'')!==(old?.revision||'')||input.id&&!old)throw new Error('This profile changed. Reopen it and try again.');
    if(hrEmergencyCoverProfiles_(store.getProperties()).some(person=>person.id!==id&&person.name.toLowerCase()===name.toLowerCase()))
      throw new Error('An HR Emergency Cover profile already uses this name.');
    const record={id,name,role:HR_EMERGENCY_COVER_ROLE,availability:availability.map(day=>[...new Set(day)].sort((a,b)=>a-b)),
      revision:Utilities.getUuid()};
    store.setProperty(key,JSON.stringify(record));
    return record;
  });
}

function recordedStaffFields_(person){
  return person?.confirmed||['grades','subjects','level'].filter(field=>person&&Object.prototype.hasOwnProperty.call(person,field));
}

function getSchedulingResources(year){
  year=year===CONTINGENCY_PLAN?year:Number(year);
  allocationYear_(year);
  const saved=PropertiesService.getScriptProperties().getProperties();
  const state=schoolYearState_(year,saved), records=resourceStaffPreferences_(saved,year);
  const {admin,config}=reviewWorkflowAccess_();
  const adminProfiles=new Set([config.principal||'tim.maxwell@bayanschool.edu.bh',...(config.admins||[])]
    .map(account=>config.portalProfiles?.[account]).filter(Boolean));
  const subjects=PUBLISHED_TIMETABLE[1].filter(name=>isResourceTeachingSubject_(name));
  const leaders=new Set(Object.values(state.semesters||{}).flatMap(sections=>sections.filter(section=>section.id==='Subject Leader')
    .flatMap(section=>section.groups.flatMap(group=>group.assigned))));
  const roster=(state.teachers||[]).filter(person=>!person.deleted).map(person=>({
    ...(records[person.id]||{}),id:person.id,name:person.name,role:'Teacher',placeholder:/^New \d+$/i.test(person.name),
    label:adminProfiles.has(person.id)?'Admin':leaders.has(person.id)?'Subject Leader':'Teacher',
    confirmed:recordedStaffFields_(records[person.id])
  }));
  roster.push(...Object.values(records).filter(person=>person.role==='Other staff')
    .map(person=>({...person,...(adminProfiles.has(person.id)?{label:'Admin'}:{}),confirmed:recordedStaffFields_(person)})));
  roster.push(...hrEmergencyCoverProfiles_(saved));
  return {staff:roster.sort((a,b)=>a.name.localeCompare(b.name)),subjects,canEditHr:admin};
}

function isResourceTeachingSubject_(name){
  return !['Life Skills','RAIL','Arabic Reading Challenge','Common Planning Time','Data Analysis - Admin',
    'Math Coordinator','Student Activity/Program Coordinator','Subject Leader'].includes(name);
}

function saveSchedulingStaff(year,input){
  requireSchoolPlannerEditor_();
  year=year===CONTINGENCY_PLAN?year:Number(year);
  allocationYear_(year);
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const properties=PropertiesService.getScriptProperties(), saved=properties.getProperties();
    const id=String(input.id||('resource:'+Utilities.getUuid()));
    const key='RESOURCE-staff|'+year+'|'+id, old=saved[key]?JSON.parse(saved[key]):null;
    const teacher=(schoolYearState_(year,saved).teachers||[]).find(person=>person.id===id&&!person.deleted);
    if(!teacher&&(!/^resource:[a-f0-9-]{36}$/i.test(id)||input.id&&old?.role!=='Other staff'))
      throw new Error('This staff record is no longer available.');
    if((input.revision||'')!==(old?.revision||''))throw new Error('This record changed. Refresh Resources before saving again.');
    const fields=['grades','subjects','level'], quick=input.quickField||'';
    if(quick&&(!input.id||!fields.includes(quick)))throw new Error('Choose an editable preference.');
    const supplied=input.confirmed??fields;
    if(!Array.isArray(supplied)||supplied.some(field=>!fields.includes(field)))throw new Error('Check the preference fields.');
    const confirmed=quick?[...new Set([...recordedStaffFields_(old).filter(field=>field!==quick),
      ...supplied.filter(field=>field===quick)])]:[...new Set(supplied)];
    const name=teacher?.name||String((quick?old?.name:input.name)||'').trim().slice(0,90);
    const job=teacher?'':String((quick?old?.job:input.job)||'').trim().slice(0,90);
    const value=field=>quick&&quick!==field?old?.[field]:input[field];
    const grades=[...new Set((Array.isArray(value('grades'))?value('grades'):[]).map(Number))];
    const subjects=[...new Set(Array.isArray(value('subjects'))?value('subjects'):[])];
    const level=String(value('level')||'');
    if(!name||!teacher&&!job||grades.some(grade=>![6,7,8].includes(grade))||
      subjects.some(subject=>!PUBLISHED_TIMETABLE[1].includes(subject)||!isResourceTeachingSubject_(subject))||
      !['','Essential','Enriched','Either'].includes(level))throw new Error('Enter a name and role, and choose valid preferences.');
    const record={id,name,job,role:teacher?'Teacher':'Other staff',grades,subjects,level,confirmed,revision:Utilities.getUuid()};
    properties.setProperty(key,JSON.stringify(record));
    return record;
  }finally{lock.releaseLock();}
}

function timetableMathsLinkReference_(draft) {
  const times=new Map();
  for(const entry of draft.entries){
    if(entry.day==null||!/^Maths (Essential|Enriched)$/i.test(entry.title))continue;
    const day=draft.setup.days.find(item=>item.weekday===entry.day);
    if(!day)continue;
    const span=scheduleSpan_(schedulePeriods_(draft.setup,day),entry.start,entry.length,true);
    for(const group of entry.groups){
      const key=entry.title+'|'+group;
      if(!times.has(key))times.set(key,new Set());
      for(const period of span||[])times.get(key).add(entry.day+'|'+period.id);
    }
  }
  return [...times].map(([key,slots])=>[...key.split('|'),[...slots].sort()]);
}

function getScheduleDraft(year, term, id='') {
  const saved = PropertiesService.getScriptProperties().getProperties();
  const structure=schoolStructure_(year,saved);
  if(!id&&!schoolTermIds_(structure).includes(term))term=schoolTermIds_(structure)[0];
  const key = scheduleVariantKey_(year,term,id);
  if(id&&!saved[key+'|name'])throw new Error('This draft was deleted. Choose another timetable.');
  const state = schoolYearState_(year,saved);
  const preferences=resourceStaffPreferences_(saved,year);
  const teachers = [...(state.teachers || []), ...(state.deletedTeachers || [])].map(person=>({
    ...person,preference:preferences[person.id]||null
  }));
  const scenario=roomPlanYear_(year);
  const {rooms,assignments}=roomRegistry_(saved,year);
  const roomDefaultsFile=saved['SCHEDULE-classes-room-defaults|'+year];
  const roomDefaults=roomDefaultsFile?
    JSON.parse(DriveApp.getFileById(roomDefaultsFile).getBlob().getDataAsString())[term]||{}:{};
  const enrolment=Object.fromEntries(studentPlanningData_(year,saved,state).grades.map(g=>[g.grade,g.sections]));
  const subjects = (state.semesters?.[term] || []).flatMap(section => {
    const groups = effectiveGroups_(state,section,term).filter(group => group.grade).map(group => {
      const lane = {'Drama':'A','Music':'B','Maths Enriched':'A','Maths Essential':'B'}[section.id];
      const label = 'Grade '+group.grade+' '+coverGradeGroup_(section.id,group)+
        (lane&&!group.subjectGroup&&!group.members?lane:'');
      const groupKey = [term,section.id,group.grade,group.name].join('|');
      const room=assignments[scenario][groupKey]??'';
      const calculated=allocationGroupEnrollment_(section.id,group,enrolment);
      const override=roomYearSetting_(saved,'size|'+scenario+'|'+groupKey);
      const defaults=roomDefaults[section.id+'|'+label];
      const teachersKey=group.assigned.map(id=>teachers.find(person=>person.id===id)?.name)
        .filter(Boolean).map(scheduleTeacherKey_).sort();
      const pattern=defaults&&defaults.base===room&&defaults.rooms.length===group.periods&&
        JSON.stringify(defaults.teacher)===JSON.stringify(teachersKey)?defaults.rooms:null;
      const planningSize=defaults?.seats!=null?{count:defaults.seats,source:'confirmed group planning size'}:null;
      const savedSize=override&&(!planningSize||override.source!=='estimate')?override:planningSize;
      const {seats,source}=allocationGroupSize_(group,calculated,savedSize);
      return {grade:group.grade,label,assigned:group.assigned,room:pattern?.[0]||room,roomPattern:pattern,periods:group.periods,seats,sizeSource:source,
        combined:Boolean(group.members?.length)};
    });
    return groups.length ? [{id:section.id,label:section.label,groups,teachers:section.teachers}] : [];
  });
  const draft = readScheduleDraft_(saved,key);
  let mathsReference=draft;
  if(id)try{mathsReference=readScheduleDraft_(saved,scheduleVariantKey_(year,term,''));}
  catch(error){if(!/saved timetable (?:draft is incomplete|archive could not be verified)/.test(error.message))throw error;}
  const names = new Map();
  for (const {name} of teachers) for (const alias of scheduleTeacherAliases_(name)) {
    if (!names.has(alias)) names.set(alias,new Set());
    names.get(alias).add(name);
  }
  const resolve = name => {
    const matches = names.get(scheduleTeacherKey_(name));
    return matches?.size === 1 ? [...matches][0] : name;
  };
  const breakDuties = (state.semesters?.[term]?.find(section=>section.id===BREAK_DUTY_ID)?.groups || [])
    .filter(group=>group.assigned.length).map(group=>({
      day:Math.floor((group.row-1)/2),number:(group.row-1)%2+1,assigned:group.assigned,locations:group.locations
    }));
  const leaders=(state.semesters?.[term]||[]).filter(section=>section.id==='Subject Leader')
    .flatMap(section=>section.groups.flatMap(group=>group.assigned));
  const responsibilities=(state.semesters?.[term]||[]).filter(section=>section.id!==BREAK_DUTY_ID)
    .flatMap(section=>section.groups.filter(group=>!group.grade&&group.workingAllocation)
      .map(group=>workingScheduleTitle_(section,group)));
  const hardPolicy=timetableHardPolicy_(saved,year,term);
  return {...draft,structure,term,yearLimits:JSON.parse(saved['SCHEDULE-year-limits|'+year]||'null'),
    hardBuildRules:hardPolicy?{
      lifeDay:hardPolicy.lifeDay,lifeSlot:hardPolicy.lifeSlot,coreSubjects:hardPolicy.coreSubjects,bells:hardPolicy.bells,
      mathsSubjects:hardPolicy.mathsSubjects,afterMathsSlots:hardPolicy.afterMathsSlots,mathsLatestPeriod:hardPolicy.mathsLatestPeriod
    }:null,
    draftId:id,draftName:saved[key+'|name']||'',drafts:scheduleVariants_(saved,year,term),
    sectionSetup:saved['SCHEDULE-section-setup']?{
      revision:saved['SCHEDULE-section-setup-revision']||'',setup:JSON.parse(saved['SCHEDULE-section-setup'])
    }:null,
    entries:draft.entries.map(entry=>({...entry,teachers:entry.teachers.map(resolve)})),
    catalog:{teachers,subjects,rooms,breakDuties,leaders,responsibilities:[...new Set(responsibilities)],
      mathsLinkReference:timetableMathsLinkReference_(mathsReference)}};
}

function getScheduleAnalysis(term) {
  const saved=PropertiesService.getScriptProperties().getProperties();
  const [names, subjects, timetable]=PUBLISHED_TIMETABLE;
  if (!/^S[1-9]\d?$/.test(term)) throw new Error('Choose a semester.');
  const registry = roomRegistry_(saved);
  const rooms = new Map(registry.rooms.map(room=>[room.id,room]));
  const currentRooms = registry.assignments.current;
  const publishedGroups = new Map(roomPlanGroups_('current',term,saved,true).map(group=>[group.id,group]));
  const baseline=(timetable[term]||[]).filter(([grade])=>grade>0).map(([grade,group,course,teacher,periods])=>{
    const subject=subjects[course],key=[term,subject,grade,group].join('|');
    const half=subject==='PE'||(subject==='Visual Art'&&grade>6);
    const rotation=subject==='Drama'||subject==='Music';
    const stream=subject==='Maths Essential'||subject==='Maths Enriched';
    const section=rotation?group.slice(1):half?group.slice(0,-1):group;
    const room=rooms.get(currentRooms[key]);
    const seats=publishedGroups.get(key);
    return {title:subject,subject,grade,group,cohort:stream?'':'Grade '+grade+' '+section,
      lane:half?subject:rotation?'Music/Drama':'',teacher:iqraDisplayName_(names[teacher]),periods,slots:PUBLISHED_GROUP_SLOTS[key]||[],
      room:room?.name||'',roomId:room?.id||'',capacity:room?.practical??room?.capacity??null,
      seatEstimate:seats?.seats??null,estimated:seats?.seatSource==='estimate',
      requiresDouble:grade>6&&rotation};
  });
  const drafts=timetableAnalysisYears_(saved).flatMap(year=>{
    if(!schoolTermIds_(schoolStructure_(year,saved)).includes(term))return [];
    const scenario=year===2026?'current':year===2027?'all':String(year);
    const label=year+'–'+String(year+1).slice(-2);
    const targets = roomPlanGroups_(scenario,term,saved);
    const main={id:'',name:label+' timetable'};
    const variants=scheduleVariants_(saved,year,term);
    if(year<=2027||saved[scheduleDraftKey_(year,term)])variants.unshift(main);
    return variants.map(({id,name})=>{
      const draft=readScheduleDraft_(saved,scheduleVariantKey_(year,term,id));
      return {label:id?label+' · '+name:name,year,draftId:id,scenario,...draft,targets,
        wholeClassRotation:analysisWholeClassRotation_(saved,year,term,id,name,draft),
        roomEvents:roomDraft_(scenario,term,saved,targets,registry.assignments,draft).events};
    });
  });
  const availableTerms=[...new Map(schoolYearChoices_(saved).flatMap(year=>schoolStructure_(year,saved).terms
    .filter(item=>!item.archived).map(item=>[item.id,item]))).values()];
  return JSON.stringify({baseline,drafts,availableTerms,setup:defaultScheduleSetup_(),rooms:registry.rooms,
    inputs:roomAnalysisInputs_(saved),term});
}

function analysisWholeClassRotation_(saved,year,term,id,name,draft){
  const titles=['Social Studies English','Design/Digital Technology'];
  const whole=plan=>plan.entries.filter(row=>row.type==='class'&&
    titles.includes(row.title)&&row.groups.length===1&&/^Grade [0-9]+ [0-9]+$/.test(row.groups[0]));
  const first=whole(draft);
  const locked=draft.setup.straightSwapMode==='locked'||first.length&&first.every(row=>row.locked);
  if(!first.length||!locked)return [];
  const terms=schoolTermIds_(schoolStructure_(year,saved));
  const other=terms.length===2&&terms.find(candidate=>candidate!==term);
  const peer=other&&id?scheduleVariants_(saved,year,other).find(item=>item.name===name):null;
  let second=[];
  if(other&&(!id||peer)){
    const peerKey=scheduleVariantKey_(year,other,peer?.id||'');
    try{second=whole(readScheduleDraft_(saved,peerKey));}
    catch(error){
      if(!/saved timetable draft is incomplete|timetable archive could not be verified|archived timetable revision could not be verified/.test(error.message))throw error;
    }
  }
  const index=rows=>{
    const map=new Map();
    for(const row of rows){
      const group=row.groups[0], values=map.get(group)||[];
      values.push(row);map.set(group,values);
    }
    return map;
  };
  const here=index(first),there=index(second);
  const placements=(rows,swap)=>rows.filter(row=>row.day!=null&&row.start).map(row=>
    JSON.stringify([swap?titles[1-titles.indexOf(row.title)]:row.title,row.day,row.start,row.length])).sort();
  return [...new Set([...here.keys(),...there.keys()])].sort().map(group=>{
    const before=here.get(group)||[],after=there.get(group)||[];
    const slots=placements(before,true),mates=placements(after,false);
    const pass=!second.length?null:before.length===after.length&&slots.length===before.length&&
      mates.length===after.length&&JSON.stringify(slots)===JSON.stringify(mates);
    return {group,pass,detail:pass===null?'The matching semester has no readable saved rotation to compare.':
      pass?slots.length+' same-time blocks. The whole class changes subject.':
        'The opposite subject is missing, unplaced or at a different time in the matching semester.'};
  });
}

function scheduleClock_(value) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error('Enter a valid start and end time.');
  const [hours,minutes] = value.split(':').map(Number);
  return hours*60+minutes;
}

function scheduleDayBlocks_(setup, day) {
  const template = day.mode === 'custom' ? day.blocks : setup.blocks;
  const cutoff = day.mode === 'short' ? template.findIndex(block => block.id===day.cutoff&&block.type==='period') : -1;
  if (day.mode==='short' && cutoff<0) throw new Error('Choose a final period for '+SCHEDULE_DAYS[day.weekday]+'.');
  const blocks = cutoff<0 ? template : template.slice(0,cutoff+1);
  let clock = scheduleClock_(day.mode === 'custom' ? day.start : setup.start);
  return blocks.map(block => {
    const start = clock;
    clock += block.minutes;
    return {...block,start,end:clock};
  });
}

function schedulePeriods_(setup, day) {
  let run = 0;
  return scheduleDayBlocks_(setup,day).flatMap(block => {
    if (block.type==='break') run++;
    return block.type==='period'?[{...block,run}]:[];
  });
}

function scheduleSpan_(periods, start, length, acrossBreak=false) {
  const index = periods.findIndex(block=>block.id===start);
  if (index<0) return [];
  const span = periods.slice(index,index+length);
  return span.length===length && (acrossBreak||span.every(block=>block.run===span[0].run)) ? span : [];
}

const TIMETABLE_RULE_KINDS_=['slot','avoid-slot','before-break','through-after-break','after-break','avoid-final',
  'straddle-break','room','daily-teaching','daily-contact','consecutive-contact','daily-subject','spread','late-balance','pattern',
  'early-day','midday','late-day','weekly-final-core','weekly-contact','daily-work','weekly-work'];

function timetableContactEligible_(title){
  return !/^(?:break (?:monitor )?dut|end of day|pick.?up|common planning(?: time)?$|department meeting$)/i.test(title);
}

const TIMETABLE_STAGE_KINDS_=['locked','doubles','linked','commitments','singles','all'];

function timetableBuildStages_(raw){
  if(!Array.isArray(raw)||raw.length>30)throw new Error('Use at most 30 build stages.');
  const ids=new Set();
  return raw.map(item=>{
    const stage={id:String(item.id||''),kind:String(item.kind||''),name:String(item.name||'').trim().slice(0,70),
      subject:String(item.subject||'').trim().slice(0,100),grade:String(item.grade||'')};
    if(!/^[\w-]{1,80}$/.test(stage.id)||ids.has(stage.id)||!stage.name||
      !TIMETABLE_STAGE_KINDS_.includes(stage.kind)||stage.grade&&!/^\d{1,2}$/.test(stage.grade))
      throw new Error('Each build stage needs a unique ID, a name and a valid lesson type.');
    ids.add(stage.id);
    return stage;
  });
}

function timetableStageAccepts_(stage,entry,rules){
  if(!stage)return true;
  const {kind,subject,grade}=typeof stage==='string'?{kind:stage}:stage;
  if(subject&&entry.title!==subject||grade&&!entry.groups.some(group=>group.startsWith('Grade '+grade+' ')))return false;
  return kind==='all'||kind==='doubles'&&entry.type==='class'&&entry.length>1||
    kind==='singles'&&entry.type==='class'&&entry.length===1&&!entry.linkId||
    kind==='linked'&&Boolean(entry.linkId)||kind==='commitments'&&entry.type!=='class'||
    kind==='locked'&&rules.some(rule=>rule.mode==='locked'&&rule.kind==='slot');
}

function timetableResponsibilityKey_(title){
  return String(title).trim().replace(/\s+/g,' ').toLowerCase();
}

function timetableWork_(setup,entry){
  return entry.type==='class'||!(setup.excludedResponsibilities||[]).some(title=>
    timetableResponsibilityKey_(title)===timetableResponsibilityKey_(entry.title));
}

function timetableContact_(setup,entry){
  if(!timetableWork_(setup,entry))return false;
  if(/^subject leader(?:\s*·|$)/i.test(entry.title)&&entry.type!=='class')return setup.subjectLeaderContact!==false;
  return entry.type==='class'||(timetableContactEligible_(entry.title)&&
    (setup.contactResponsibilities||[]).some(title=>[entry.title,entry.title.split(' · ')[0]].some(label=>timetableResponsibilityKey_(title)===timetableResponsibilityKey_(label))));
}

function timetableCore_(title,subjects){
  return Array.isArray(subjects)?subjects.some(subject=>subject.toLowerCase()===title.toLowerCase()):
    /^(English|Arabic|Maths(?: Essential| Enriched)?|Science)$/i.test(title);
}

function normalizeTimetableRules_(raw, setup){
  if(raw==null)return [];
  if(!Array.isArray(raw)||raw.length>150)throw new Error('Use at most 150 timetable rules.');
  const slotKinds=['slot','avoid-slot'];
  return raw.map(input=>{
    const {mode,kind}=input;
    const text=value=>String(value??'').trim().slice(0,100);
    const day=input.day==null||input.day===''?null:Number(input.day);
    const rule={mode,kind,subject:text(input.subject),grade:text(input.grade),teacher:text(input.teacher),
      role:['teacher','leader'].includes(input.role)?input.role:'',
      group:text(input.group),room:text(input.room),day,slot:text(input.slot),
      amount:kind==='straddle-break'&&(input.amount===0||input.amount==='0')?0:Number(input.amount||1),
      weight:Number(input.weight||1),doubles:Number(input.doubles||0),
      singles:Number(input.singles||0),across:input.across===true,regularOnly:input.regularOnly===true,
      ...(kind==='weekly-final-core'&&setup.coreSubjects?{coreSubjects:setup.coreSubjects}:{})};
    if(!['locked','required','preferred','flexible'].includes(mode)||!TIMETABLE_RULE_KINDS_.includes(kind)||
      !Number.isInteger(rule.amount)||rule.amount<(rule.kind==='straddle-break'?0:1)||rule.amount>60||
      !Number.isInteger(rule.weight)||rule.weight<1||rule.weight>100||
      [rule.singles,rule.doubles].some(n=>!Number.isInteger(n)||n<0||n>38))
      throw new Error('Check the strength, periods and weight on each timetable rule.');
    if(mode==='flexible')return rule;
    if(day!==null&&!setup.days.some(item=>item.weekday===day))throw new Error('A timetable rule refers to a day outside the school week.');
    if(slotKinds.includes(kind)&&(!rule.slot||!setup.days.some(item=>(day===null||day===item.weekday)&&
      schedulePeriods_(setup,item).some(slot=>slot.id===rule.slot))))throw new Error('Choose a teaching period for the fixed or blocked time.');
    if(mode==='locked'&&kind==='slot'&&(day===null||!rule.subject&&!rule.teacher&&!rule.group))
      throw new Error('A locked time needs a day and a subject, group or teacher.');
    if(kind==='room'&&!rule.room)throw new Error('Choose a room for the room rule.');
    if(kind==='pattern'&&(!rule.subject||!rule.doubles&&!rule.singles))throw new Error('A lesson pattern needs a subject and at least one single or double.');
    return rule;
  });
}

function timetableRuleMatches_(rule,entry){
  if(rule.mode==='flexible')return false;
  if(rule.kind==='weekly-final-core'&&!timetableCore_(entry.title,rule.coreSubjects))return false;
  if(['daily-subject','spread','late-balance','pattern'].includes(rule.kind)&&entry.type!=='class')return false;
  const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
  return (!rule.subject||same(rule.subject,entry.title))&&
    (!rule.teacher||entry.teachers.some(name=>scheduleTeacherKey_(name)===scheduleTeacherKey_(rule.teacher)))&&
    (!rule.grade||entry.groups.some(group=>group.startsWith('Grade '+rule.grade+' ')))&&
    (!rule.group||entry.groups.some(group=>same(group,rule.group)));
}

function timetableRuleLabel_(rule){
  return [rule.subject,rule.group||rule.grade&&'Grade '+rule.grade,rule.teacher,
    rule.kind.replaceAll('-',' ')].filter(Boolean).join(' · ');
}

function timetableAllowsBreak_(rules,entry){
  return entry.length===2&&rules.some(rule=>timetableRuleMatches_(rule,entry)&&
    (rule.kind==='pattern'&&rule.across||rule.kind==='straddle-break'));
}

function timetableRuleCost_(rule,entry,day,slots,span,placed,setup={}){
  const index=slots.indexOf(span[0]), end=index+span.length;
  const correctDay=rule.day===null||day===rule.day;
  const breakIndex=slots.findIndex(slot=>slot.run>=rule.amount);
  const onDay=placed.get(day)||[];
  switch(rule.kind){
    case 'slot': return Number(!correctDay||span[0].id!==rule.slot);
    case 'avoid-slot': return Number(correctDay&&span.some(slot=>slot.id===rule.slot));
    case 'before-break': return breakIndex<0?0:Math.max(0,end-Math.max(index,breakIndex));
    case 'through-after-break': return breakIndex<0?0:Math.max(0,end-Math.max(index,breakIndex+1));
    case 'after-break': return breakIndex<0?1:Math.max(0,Math.min(end,breakIndex)-index);
    case 'avoid-final': return Number(end===slots.length);
    case 'early-day':
    case 'midday':
    case 'late-day': {
      const wanted={'early-day':0,midday:1,'late-day':2}[rule.kind];
      return span.filter(slot=>slot.run!==wanted).length;
    }
    case 'weekly-final-core': {
      const excluded=weekday=>rule.regularOnly&&setup.days?.find(item=>item.weekday===weekday)?.mode==='short';
      if(end!==slots.length||excluded(day))return 0;
      const count=[...placed].reduce((sum,[weekday,items])=>sum+(excluded(weekday)?0:
        items.filter(item=>item.final&&item.entry.type==='class'&&timetableCore_(item.entry.title,rule.coreSubjects)).length),0);
      return Math.max(0,count+1-rule.amount);
    }
    case 'late-balance': {
      if(breakIndex<0||end<=breakIndex)return 0;
      const groups=new Set(entry.groups);
      const earlier=[...placed.values()].flat().filter(item=>item.entry.type==='class'&&
        (!rule.subject||item.entry.title===rule.subject)&&item.entry.groups.some(group=>groups.has(group)));
      return earlier.reduce((sum,item)=>sum+item.span.filter(slot=>slot.run>=rule.amount).length,0)*(end-Math.max(index,breakIndex));
    }
    case 'straddle-break': return span.length!==2?0:Number(rule.amount===0?
      span[0].run===span[1].run:span[0].run!==rule.amount-1||span[1].run!==rule.amount);
    case 'room': return Number(entry.roomId!==rule.room);
    case 'daily-teaching':
    case 'daily-contact':
    case 'weekly-contact':
    case 'daily-work':
    case 'weekly-work':
    case 'consecutive-contact': {
      if(!correctDay)return 0;
      const counts=item=>rule.kind==='daily-teaching'?item.type==='class':
        rule.kind.endsWith('-work')?timetableWork_(setup,item):timetableContact_(setup,item);
      if(!counts(entry))return 0;
      const roster=setup.contactLeaders||[];
      const candidates=rule.kind.startsWith('weekly-')?[...placed.values()].flat():onDay;
      return Math.max(0,...entry.teachers.filter(name=>{
        const key=scheduleTeacherKey_(name), leader=roster.includes(key);
        return (!rule.teacher||key===scheduleTeacherKey_(rule.teacher))&&
          (!rule.role||(rule.role==='leader')===leader);
      }).map(name=>{
        const teacher=scheduleTeacherKey_(name);
        const teaching=candidates.filter(item=>counts(item.entry)&&item.entry.teachers.some(person=>scheduleTeacherKey_(person)===teacher));
        if(rule.kind!=='consecutive-contact')return teaching.reduce((sum,item)=>sum+item.span.length,span.length)-rule.amount;
        const occupied=new Set([...span,...teaching.flatMap(item=>item.span)].map(slot=>slot.id));
        let run=0, max=0;
        for(const [i,slot] of slots.entries()){
          if(i&&slot.run!==slots[i-1].run)run=0;
          run=occupied.has(slot.id)?run+1:0;
          max=Math.max(max,run);
        }
        return max-rule.amount;
      }));
    }
    case 'daily-subject':
    case 'spread': {
      if(!correctDay)return 0;
      const count=onDay.filter(item=>item.entry.type==='class'&&item.entry.title===entry.title&&
        item.entry.groups.some(group=>entry.groups.includes(group))).reduce((sum,item)=>sum+item.span.length,0);
      return rule.kind==='spread'?count:Math.max(0,count+span.length-rule.amount);
    }
    default: return 0;
  }
}

function scheduleResources_(entry) {
  const groups=(entry.linkId&&entry.cohortGroups?.length?entry.cohortGroups:entry.groups).flatMap(name=>{
    const label=name.trim().toLowerCase().replace(/\s+/g,' ');
    if(entry.linkId){
      const members=label.match(/^(grade \d+) (\d+[ab]?(?:\s*\+\s*\d+[ab]?)*)$/);
      if(members)return members[2].split(/\s*\+\s*/).flatMap(section=>{
        const half=section.match(/[ab]$/)?.[0];
        const base='group:'+members[1]+' '+section.replace(/[ab]$/,'');
        return half?[base+half]:[base+'a',base+'b'];
      });
    }
    if(entry.title.toLowerCase()==='maths enriched')return ['enriched:'+label.replace(/a$/,'')];
    const homeroom=label.match(/^(grade \d+ \d+)([ab])?$/);
    return homeroom&&!homeroom[2]?['group:'+label+'a','group:'+label+'b']:['group:'+label];
  });
  return [...new Set([...entry.teachers.map(name=>'teacher:'+scheduleTeacherKey_(name)),...groups])];
}

function scheduleTeacherKey_(name) {
  return String(iqraDisplayName_(name)).replace(/^Bilal, Somaira \(Iqra\)$/,'Bilal, Somaira')
    .split(',').reverse().join(' ').trim().toLowerCase().replace(/\s+/g,' ');
}

function scheduleTeacherAliases_(name) {
  const [surname,given] = String(name).split(',').map(part=>part.trim());
  return new Set([scheduleTeacherKey_(name),...(given?
    [scheduleTeacherKey_(given.split(/\s+/)[0]+' '+surname)]:[])]);
}

function scheduleRoomConflict_(entry, other) {
  if (!entry.roomId || entry.roomId !== other.roomId) return false;
  if(entry.linkId&&entry.linkId===other.linkId&&(entry.splitRoomRequired||other.splitRoomRequired))return true;
  if(entry.roomId==='gym-published')return false;
  const splitPE = item => item.title.toLowerCase() === 'pe' && item.groups.length === 1
    ? item.groups[0].match(/^(Grade [678] \d+)[AB]$/i)?.[1].toLowerCase() : null;
  return !(splitPE(entry) && splitPE(entry) === splitPE(other));
}

function scheduleRoomBookings_(bookings,entry,day,span){
  if(!entry.roomId)return [];
  const clashes=[];
  for(const block of span){
    const key=JSON.stringify([day,block.id,entry.roomId]);
    const prior=bookings.get(key)||[];
    for(const other of prior)if(scheduleRoomConflict_(entry,other))clashes.push({other,block});
    prior.push(entry);
    bookings.set(key,prior);
  }
  return clashes;
}

function timetablePlacementIssues_(draft){
  const issues=new Map(), occupied=new Set(), rooms=new Map();
  const days=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  for(const row of draft.entries){
    if(row.day==null)continue;
    const span=scheduleSpan_(days.get(row.day)||[],row.start,row.length,timetableAllowsBreak_(draft.setup.rules||[],row));
    if(!span.length){issues.set(row.id,row.title+' does not fit the school day.');continue;}
    for(const key of scheduleBusyKeys_(row,row.day,span)){
      if(occupied.has(key))issues.set(key,'Teacher or class clash in '+row.title+' on '+SCHEDULE_DAYS[row.day]+'.');
      occupied.add(key);
    }
    for(const {other,block} of scheduleRoomBookings_(rooms,row,row.day,span)){
      issues.set(JSON.stringify([row.day,block.id,row.roomId]),
        'Room clash in '+row.roomId+' on '+SCHEDULE_DAYS[row.day]+' '+block.label+': '+other.title+' and '+row.title+'.');
    }
  }
  return issues;
}

function scheduleBusyKeys_(entry, day, span) {
  const resources = scheduleResources_(entry);
  return span.flatMap(block=>resources.map(resource=>JSON.stringify([day,block.id,resource])));
}

function normalizeScheduleDraft_(draft,allowUnstaffedLifeSkills=false) {
  const checkBlocks = blocks => {
    if (!Array.isArray(blocks) || !blocks.length || blocks.length>60) throw new Error('Add between 1 and 60 bell blocks.');
    const cleaned = blocks.map(block => ({id:String(block.id),type:String(block.type),
      label:String(block.label||'').trim().slice(0,60),minutes:Number(block.minutes)}));
    if (new Set(cleaned.map(block=>block.id)).size!==cleaned.length ||
        !cleaned.some(block=>block.type==='period') || cleaned.some(block=>
          !/^[\w-]{1,80}$/.test(block.id)||!['period','break','transition'].includes(block.type)||
          !block.label||!Number.isInteger(block.minutes)||block.minutes<1||block.minutes>180)) {
      throw new Error('Every bell template needs uniquely identified blocks and at least one teaching period.');
    }
    return cleaned;
  };
  const raw = draft.setup;
  const weekStart = Number(raw.weekStart);
  if (!Number.isInteger(weekStart)||weekStart<0||weekStart>6||!Array.isArray(raw.days)||!raw.days.length||raw.days.length>7) {
    throw new Error('Set the week start and at least one school day.');
  }
  const setup = {weekStart,start:raw.start,end:raw.end,blocks:checkBlocks(raw.blocks),days:raw.days.map(day=>{
    const weekday=Number(day.weekday),mode=String(day.mode);
    if (!Number.isInteger(weekday)||weekday<0||weekday>6||!['regular','short','custom'].includes(mode)) {
      throw new Error('Choose a valid school day and template.');
    }
    if (mode==='regular') return {weekday,mode};
    scheduleClock_(day.end);
    if (mode==='short') return {weekday,mode,cutoff:String(day.cutoff),end:day.end};
    scheduleClock_(day.start);
    return {weekday,mode,start:day.start,end:day.end,blocks:checkBlocks(day.blocks)};
  })};
  scheduleClock_(setup.start);
  scheduleClock_(setup.end);
  if (new Set(setup.days.map(day=>day.weekday)).size!==setup.days.length) throw new Error('Each school day can appear once.');
  const available = new Map();
  for (const day of setup.days) {
    const blocks=scheduleDayBlocks_(setup,day);
    if (blocks[blocks.length-1].end>=1440) throw new Error('The bell schedule runs past midnight.');
    if(blocks.at(-1).end!==scheduleClock_(day.mode==='regular'?setup.end:day.end)){
      throw new Error(SCHEDULE_DAYS[day.weekday]+' finish time must match the last bell.');
    }
    available.set(day.weekday,schedulePeriods_(setup,day));
  }
  if(Array.isArray(raw.coreSubjects))setup.coreSubjects=[...new Set(raw.coreSubjects
    .filter(title=>typeof title==='string'&&title.trim()).map(title=>title.trim().slice(0,100)))].slice(0,150);
  if(raw.rules!=null)setup.rules=normalizeTimetableRules_(raw.rules,setup);
  if(raw.buildStages!=null)setup.buildStages=timetableBuildStages_(raw.buildStages);
  if(raw.reviewTradeoffs===true)setup.reviewTradeoffs=true;
  if(raw.searchDepth==='extended')setup.searchDepth='extended';
  if(typeof raw.subjectLeaderContact==='boolean')setup.subjectLeaderContact=raw.subjectLeaderContact;
  if(typeof raw.mathsCutoffEnabled==='boolean')setup.mathsCutoffEnabled=raw.mathsCutoffEnabled;
  if(['locked','preferred','open'].includes(raw.straightSwapMode))setup.straightSwapMode=raw.straightSwapMode;
  if(Array.isArray(raw.excludedResponsibilities))setup.excludedResponsibilities=[...new Set(raw.excludedResponsibilities
    .map(title=>String(title).trim().replace(/\s+/g,' ').slice(0,100)).filter(Boolean))].slice(0,100);
  if(Array.isArray(raw.contactResponsibilities))setup.contactResponsibilities=[...new Set(raw.contactResponsibilities
    .filter(title=>typeof title==='string'&&title.trim()).map(title=>title.trim().slice(0,100)))].slice(0,150);
  if(Array.isArray(raw.additionalResponsibilities))setup.additionalResponsibilities=[...new Set(raw.additionalResponsibilities
    .filter(title=>typeof title==='string'&&title.trim()).map(title=>title.trim().replace(/\s+/g,' ').slice(0,100)))].slice(0,150);
  if(Array.isArray(raw.contactLeaders))setup.contactLeaders=[...new Set(raw.contactLeaders.filter(name=>typeof name==='string'))].slice(0,150);
  if(Array.isArray(raw.linkFamilies))setup.linkFamilies=[...new Set(raw.linkFamilies.filter(key=>
    ['art','pe','maths','music-drama','tech-social-studies'].includes(key)))];
  if(Array.isArray(raw.subjectLinks)){
    const claimed=new Set();
    setup.subjectLinks=raw.subjectLinks.map(link=>{
      const title=String(link.title||'').trim().slice(0,100);
      if(!title||!Array.isArray(link.members)||link.members.length<2||link.members.length>20)
        throw new Error('Give each subject link a name and choose between 2 and 20 groups.');
      const members=link.members.map(member=>{
        const subject=String(member.subject||'').trim().slice(0,100),group=String(member.group||'').trim().slice(0,90);
        const key=JSON.stringify([subject,group]);
        if(!subject||!group||claimed.has(key))throw new Error('Choose distinct groups for '+title+'. A group can belong to one subject link.');
        claimed.add(key);
        return {subject,group};
      });
      const splitClass=String(link.splitClass||'').trim();
      if(splitClass&&(!/^Grade \d+ \d+$/.test(splitClass)||members.length!==2))
        throw new Error('A class split needs one home class and exactly two teaching groups.');
      return {title,members,...(splitClass?{splitClass}:{})};
    });
  }
  if (!Array.isArray(draft.entries)||draft.entries.length>1000) throw new Error('A draft supports up to 1,000 lesson or meeting blocks.');
  const list = value => [...new Set((Array.isArray(value)?value:[]).map(x=>String(x).trim().slice(0,90)).filter(Boolean))].slice(0,40);
  if(raw.mathsLinks&&typeof raw.mathsLinks==='object'&&!Array.isArray(raw.mathsLinks))
    setup.mathsLinks=Object.fromEntries(Object.entries(raw.mathsLinks).filter(([label])=>/^Grade 8 [\dAB+ ]+$/i.test(label))
      .map(([label,groups])=>[label,list(groups).filter(group=>/^Grade 8 [\dAB+ ]+$/i.test(group))]));
  const entries = draft.entries.map(item=>({
    id:String(item.id),title:String(item.title||'').trim().slice(0,100),type:String(item.type),
    teachers:list(item.teachers),groups:list(item.groups),length:Number(item.length),
    preference:String(item.preference),locked:item.locked===true,
    ...(/^[\w-]{1,80}$/.test(item.linkId||'')?{linkId:item.linkId}:{}),
    ...(item.linkId&&Array.isArray(item.cohortGroups)?
      {cohortGroups:list(item.cohortGroups).filter(group=>/^Grade \d+ \d+[AB]$/i.test(group))}:{}),
    ...(item.linkId&&item.splitRoomRequired===true?{splitRoomRequired:true}:{}),
    day:item.day==null?null:Number(item.day),start:item.start==null?null:String(item.start),
    ...(item.roomId === undefined ? {} : {roomId:String(item.roomId).trim().slice(0,90)}),
    ...(item.issue ? {issue:String(item.issue).slice(0,180)} : {}),
    ...(item.planningSource && ['Common Planning Time','RAIL'].includes(item.planningSource.subject) &&
      Array.isArray(item.planningSource.rows) ? {planningSource:{
        subject:item.planningSource.subject,
        rows:[...new Set(item.planningSource.rows.filter(Number.isInteger))].slice(0,40),
        title:String(item.planningSource.title || '').slice(0,100)
      }} : {})
  }));
  const taken = new Set(), ids = new Set(), roomBookings = new Map(), links=new Map();
  for (const entry of entries) {
    if (!/^[\w-]{1,80}$/.test(entry.id)||ids.has(entry.id)||!entry.title||
        !['class','planning','meeting'].includes(entry.type)||!['any','beginning','middle','end'].includes(entry.preference)||
        !Number.isInteger(entry.length)||entry.length<1||entry.length>10||
        (entry.day===null)!==(entry.start===null)||(entry.locked&&entry.day===null)) throw new Error('Check the lesson or meeting details.');
    ids.add(entry.id);
    if(entry.linkId){
      const slot=JSON.stringify([entry.day,entry.start,entry.length]);
      if(links.has(entry.linkId)&&links.get(entry.linkId)!==slot)throw new Error('Linked lessons need the same start and duration.');
      links.set(entry.linkId,slot);
    }
    if (entry.type==='class' && !entry.groups.length) throw new Error('Enter a class or group for '+entry.title+'.');
    if (entry.type!=='class' && !entry.teachers.length) throw new Error('Enter the participating teachers for '+entry.title+'.');
    if (entry.day===null) continue;
    if(entry.type==='class'&&!entry.teachers.length&&!(allowUnstaffedLifeSkills&&entry.title==='Life Skills'&&entry.locked))throw new Error('Choose a teacher before placing '+entry.title+'.');
    if(entry.splitRoomRequired&&!entry.roomId)throw new Error('Choose a room for each half of '+entry.title+'.');
    const periods = available.get(entry.day)||[];
    const span = scheduleSpan_(periods,entry.start,entry.length,timetableAllowsBreak_(setup.rules||[],entry));
    if (!span.length) {
      throw new Error(entry.title+' needs consecutive periods without crossing a break.');
    }
    for (const key of scheduleBusyKeys_(entry,entry.day,span)) {
      if (taken.has(key)) throw new Error('Timetable clash for '+JSON.parse(key)[2].replace(/^[^:]+:/,'')+' in '+entry.title+'.');
      taken.add(key);
    }
    const [clash]=scheduleRoomBookings_(roomBookings,entry,entry.day,span);
    if(clash)throw new Error('Room clash between '+clash.other.title+' and '+entry.title+' during '+clash.block.label+'.');
  }
  return {setup,entries};
}

function placeScheduleBlocks_(draft,rearrange,roomBlocks=new Map(),roomChoices=new Map(),teacherBlocks=new Map(),attempt=0,stage='') {
  const {setup,entries}=normalizeScheduleDraft_(draft);
  const preferredSlots=draft.preferredSlots||{};
  const rules=setup.rules||[], placed=new Map();
  const ruleIndex=new Map(rules.map((rule,index)=>[rule,index]));
  const matching=new Map(entries.map(entry=>[entry.id,rules.filter(rule=>timetableRuleMatches_(rule,entry))]));
  const spanFor=(slots,entry,start)=>scheduleSpan_(slots,start,entry.length,timetableAllowsBreak_(matching.get(entry.id),entry));
  const hard=rule=>rule.mode==='required'||rule.mode==='locked';
  const lockedLinks=new Set(entries.filter(entry=>entry.locked&&entry.linkId).map(entry=>entry.linkId));
  const days=[...setup.days].sort((a,b)=>(a.weekday-setup.weekStart+7)%7-(b.weekday-setup.weekStart+7)%7);
  const periods = new Map(days.map(day=>[day.weekday,schedulePeriods_(setup,day)]));
  const taken = new Set(), roomBookings = new Map();
  const roomKey = (entry,day,block)=>JSON.stringify([day,block.id,entry.roomId]);
  const mark = (entry,day,span) => {
    if(!placed.has(day))placed.set(day,[]);
    placed.get(day).push({entry,span,final:span.at(-1)===periods.get(day).at(-1)});
    scheduleBusyKeys_(entry,day,span).forEach(key=>taken.add(key));
    if(entry.roomId)for(const block of span){
      const key=roomKey(entry,day,block), bookings=roomBookings.get(key)||[];
      bookings.push(entry);
      roomBookings.set(key,bookings);
    }
  };
  for (const entry of entries) {
    // Existing split and rotation blocks must move as a unit. Keep their placements during individual reflow.
    const linked=entry.linkId?lockedLinks.has(entry.linkId):rearrange&&!draft.draftId&&rules.length&&entry.type==='class'&&(
      /^(PE|Visual Arts?|Music|Drama|Maths Essential|Maths Enriched|Social Studies English|English Social Studies|Tech|Design\/Digital Technology)$/i.test(entry.title)||
      entry.groups.some(group=>/\d[AB]$/i.test(group)));
    if (rearrange && !entry.locked && !linked) entry.day=entry.start=null;
    if (entry.day!==null) mark(entry,entry.day,spanFor(periods.get(entry.day),entry,entry.start));
  }
  // Individual planning commitments use spare teacher capacity after contact periods.
  const flexiblePlanning=entry=>entry.type==='planning'&&entry.id.startsWith('working-')&&
    entry.teachers.length===1&&!entry.locked&&!timetableContact_(setup,entry)&&!matching.get(entry.id).some(hard);
  const planningBalance=(entry,day)=>{
    const teacher=scheduleTeacherKey_(entry.teachers[0]);
    const commitment=entry.id.slice(0,entry.id.lastIndexOf('-'));
    return (placed.get(day)||[]).reduce((balance,item)=>{
      if(!item.entry.teachers.some(name=>scheduleTeacherKey_(name)===teacher))return balance;
      if(timetableWork_(setup,item.entry))balance.work+=item.span.length;
      if(item.entry.id.startsWith(commitment+'-'))balance.commitment+=item.span.length;
      return balance;
    },{commitment:0,work:0});
  };
  const countHard=entry=>matching.get(entry.id).filter(hard).length;
  const earlyPriority=entry=>Math.max(0,...matching.get(entry.id).filter(rule=>rule.kind==='before-break').map(rule=>rule.weight));
  const queueOrder=new Map(entries.map((entry,i)=>[entry.id,i]));
  const bundles=new Map();
  for(const entry of entries.filter(entry=>entry.day===null)){
    const key=entry.linkId||entry.id;
    if(!bundles.has(key))bundles.set(key,[]);
    bundles.get(key).push(entry);
  }
  const inStage=entry=>timetableStageAccepts_(stage,entry,matching.get(entry.id));
  const queue=[...bundles.values()].filter(bundle=>bundle.every(entry=>entry.teachers.length)&&bundle.some(inStage)).sort((left,right)=>{
    const [a]=left,[b]=right;
    const locked=bundle=>bundle.some(entry=>matching.get(entry.id).some(rule=>rule.mode==='locked'));
    const resources=bundle=>bundle.reduce((sum,entry)=>sum+scheduleResources_(entry).length,0);
    const meetings=Number(b.type!=='class')-Number(a.type!=='class');
    const bundleSize=right.length-left.length;
    return Number(locked(right))-Number(locked(left))||
      Number(flexiblePlanning(a))-Number(flexiblePlanning(b))||
      (attempt>=2?meetings||bundleSize:0)||
      (attempt===3?b.length-a.length:0)||
      countHard(b)-countHard(a)||b.length-a.length||earlyPriority(b)-earlyPriority(a)||
      resources(right)-resources(left)||Number(a.preference==='any')-Number(b.preference==='any')||
      (attempt%2===1?queueOrder.get(b.id)-queueOrder.get(a.id):0);
  });
  const target={beginning:0.13,middle:0.5,end:0.87};
  const loads=new Map();
  let preferenceCost=0;
  for (const entry of entries.filter(item=>item.day!==null)) loads.set(entry.day,(loads.get(entry.day)||0)+entry.length);
  for (const bundle of queue) {
    const choices=[], rejected=new Map();
    for (const [day,slots] of periods) {
      slots.forEach((block,index)=>{
        let score=(loads.get(day)||0)/1000, priority=0, referenceMisses=0;
        const missed=new Set();
        const candidate=[], bundleKeys=new Set();
        for(const entry of bundle){
          const applicable=matching.get(entry.id), span=spanFor(slots,entry,block.id);
          const keys=scheduleBusyKeys_(entry,day,span);
          if(!span.length||keys.some(key=>taken.has(key)||bundleKeys.has(key))||
            entry.teachers.some(teacher=>span.some(slot=>teacherBlocks.get(teacher)?.has(day+':'+slot.id))))return;
          const roomRules=applicable.filter(rule=>rule.kind==='room');
          const rooms=roomChoices.get(entry.id)||[...new Set([...roomRules.map(rule=>rule.room),entry.roomId||''])];
          const reference=preferredSlots[entry.id];
          const roomOrder=reference&&reference.day===day&&reference.start===block.id&&rooms.includes(reference.roomId)?
            [reference.roomId,...rooms.filter(room=>room!==reference.roomId)]:rooms;
          const roomId=roomOrder.find(room=>(room||!entry.splitRoomRequired)&&(!room||span.every(slot=>
            !roomBlocks.get(room)?.has(day+':'+slot.id)&&!(roomBookings.get(roomKey({roomId:room},day,slot))||[])
              .some(other=>scheduleRoomConflict_({...entry,roomId:room},other)))&&
            !candidate.some(other=>scheduleRoomConflict_({...entry,roomId:room},{...other.entry,roomId:other.roomId})))&&
              roomRules.every(rule=>!hard(rule)||room===rule.room));
          if(roomId===undefined)return;
          for(const rule of applicable){
            const cost=timetableRuleCost_(rule,{...entry,roomId},day,slots,span,placed,setup);
            if(cost&&hard(rule)){
              rejected.set(rule,(rejected.get(rule)||0)+1);
              return;
            }
            score+=cost*rule.weight;
            if(cost&&rule.mode==='preferred'){
              priority+=cost*rule.weight;
              missed.add(ruleIndex.get(rule));
            }
          }
          const position=(index+(entry.length-1)/2)/Math.max(1,slots.length-1);
          if(entry.preference!=='any')score+=Math.abs(position-target[entry.preference]);
          if(reference&&(day!==reference.day||block.id!==reference.start||roomId!==reference.roomId))referenceMisses++;
          candidate.push({entry,span,roomId});
          keys.forEach(key=>bundleKeys.add(key));
        }
        choices.push({day,candidate,score,priority,missed,referenceMisses});
      });
    }
    if(bundle.length===1&&flexiblePlanning(bundle[0])){
      for(const choice of choices)choice.balance=planningBalance(bundle[0],choice.day);
      choices.sort((a,b)=>a.balance.commitment-b.balance.commitment||
        a.balance.work-b.balance.work||a.score-b.score);
    }else choices.sort((a,b)=>a.referenceMisses-b.referenceMisses||a.score-b.score);
    const choice=choices[0];
    if (!choice) {
      if(rules.length||bundle[0].linkId)for(const entry of bundle)entry.issue=rejected.size?'No placement meets: '+[...rejected.keys()].map(timetableRuleLabel_).join(', '):
        bundle.some(item=>item.splitRoomRequired&&!item.roomId&&!roomChoices.get(item.id)?.some(Boolean))?
          'Choose a room for both halves of the split class.':'No free slot for the assigned staff, students and room.';
      continue;
    }
    const competing=setup.reviewTradeoffs&&choices.find(option=>option.referenceMisses===choice.referenceMisses&&option.priority===choice.priority&&
      [...choice.missed].some(rule=>!option.missed.has(rule))&&[...option.missed].some(rule=>!choice.missed.has(rule)));
    if(competing){
      const labels=option=>[...option.missed].map(index=>timetableRuleLabel_(rules[index])).join(', ');
      for(const entry of bundle)entry.issue='Choose a priority: '+SCHEDULE_DAYS[choice.day]+' '+choice.candidate[0].span[0].label+
        ' misses '+labels(choice)+'; '+SCHEDULE_DAYS[competing.day]+' '+competing.candidate[0].span[0].label+
        ' misses '+labels(competing)+'.';
      continue;
    }
    preferenceCost+=choice.score;
    for(const {entry,span,roomId} of choice.candidate){
      if(roomChoices.has(entry.id)||roomId!==entry.roomId&&roomId)entry.roomId=roomId;
      entry.day=choice.day;
      entry.start=span[0].id;
      delete entry.issue;
      if(matching.get(entry.id).some(rule=>rule.mode==='locked'&&rule.kind==='slot'))entry.locked=true;
      mark(entry,choice.day,span);
      loads.set(choice.day,(loads.get(choice.day)||0)+entry.length);
    }
  }
  return {revision:draft.revision,setup,entries,preferenceCost};
}

function timetableRequiredIssues_(draft){
  const rules=(draft.setup.rules||[]).filter(rule=>['required','locked'].includes(rule.mode)&&rule.kind!=='pattern');
  if(!rules.length)return new Map();
  const days=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  const placed=new Map(), issues=new Map();
  for(const entry of draft.entries.filter(item=>item.day!==null)){
    const slots=days.get(entry.day);
    const span=scheduleSpan_(slots,entry.start,entry.length,timetableAllowsBreak_(draft.setup.rules,entry));
    if(!span.length)continue;
    const onDay=placed.get(entry.day)||[];
    onDay.push({entry,span,final:span.at(-1)===slots.at(-1)});
    placed.set(entry.day,onDay);
  }
  for(const [day,items] of placed){
    for(const {entry,span} of items){
      const others=new Map(placed);
      others.set(day,items.filter(item=>item.entry!==entry));
      for(const rule of rules.filter(rule=>timetableRuleMatches_(rule,entry))){
        if(!timetableRuleCost_(rule,entry,day,days.get(day),span,others,draft.setup))continue;
        const label=timetableRuleLabel_(rule);
        issues.set(entry.id+'|'+label,entry.title+' · '+(entry.groups.join(', ')||entry.teachers.join(', '))+
          ' · '+SCHEDULE_DAYS[day]+' '+span[0].label+' · '+label);
      }
    }
  }
  return issues;
}

function timetableLockedSlotIssues_(draft,rearrange){
  const {setup,entries}=normalizeScheduleDraft_(draft);
  const rules=(setup.rules||[]).filter(rule=>['locked','required'].includes(rule.mode)&&rule.kind==='slot'&&rule.day!==null);
  if(!rules.length)return [];
  const slots=new Map(setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day)]));
  const issues=new Set(), bookings=new Map();
  const display=entry=>[entry.title,entry.groups.join(', ')||entry.teachers.join(', ')].filter(Boolean).join(' · ');
  for(const entry of entries){
    const constraints=rules.filter(rule=>timetableRuleMatches_(rule,entry));
    const pinned=entry.day!==null&&(entry.locked||!rearrange);
    const positions=new Map(constraints.map(rule=>[[rule.day,rule.slot].join('|'),{day:rule.day,slot:rule.slot}]));
    if(pinned)positions.set([entry.day,entry.start].join('|'),{day:entry.day,slot:entry.start});
    if(positions.size>1){
      issues.add(display(entry)+' has conflicting fixed times: '+[...positions.values()]
        .map(({day,slot})=>SCHEDULE_DAYS[day]+' '+slot.toUpperCase()).join(', ')+'.');
      continue;
    }
    if(!positions.size)continue;
    const {day,slot}=positions.values().next().value;
    const span=scheduleSpan_(slots.get(day)||[],slot,entry.length,timetableAllowsBreak_(setup.rules,entry));
    if(!span.length){
      issues.add(display(entry)+' cannot fit its full length at '+SCHEDULE_DAYS[day]+' '+slot.toUpperCase()+'.');
      continue;
    }
    for(const key of scheduleBusyKeys_(entry,day,span)){
      const other=bookings.get(key);
      if(other&&other.id!==entry.id){
        const [,period,resource]=JSON.parse(key);
        issues.add([display(other),display(entry)].sort().join(' and ')+' need '+resource.replace(/^[^:]+:/,'')+
          ' at the same time on '+SCHEDULE_DAYS[day]+' '+period.toUpperCase()+'.');
      }else bookings.set(key,entry);
    }
  }
  return [...issues];
}

function workingSchedulePrefix_(row) {
  return 'working-' + row.slice(5).replaceAll(':','-') + '-';
}

function workingScheduleTitle_(section,group) {
  return (section.label + (group.workingGroup || group.name !== 'Individual' ? ' · ' + group.name : '')).slice(0,100);
}

function legacyPlanningSource_(entry, section, state) {
  if (entry.type === 'class' || !['Common Planning Time','RAIL'].includes(section.id) ||
      entry.id.startsWith('working-')) return null;
  if (entry.planningSource) return entry.planningSource.subject === section.id ? entry.planningSource : null;
  if (entry.title !== section.label) return null;
  const names = new Map([...(state.teachers || []), ...(state.deletedTeachers || [])]
    .map(({id,name}) => [id,scheduleTeacherAliases_(name)]));
  const candidates = section.groups.filter(group => !group.grade && !group.workingAllocation);
  const rows = [];
  for (const teacher of entry.teachers) {
    const aliases = scheduleTeacherAliases_(teacher);
    const matches = candidates.filter(group => group.assigned.some(id =>
      [...(names.get(id) || [])].some(alias => aliases.has(alias))));
    if (matches.length !== 1) return null;
    rows.push(matches[0].row);
  }
  return rows.length ? {subject:section.id,rows:[...new Set(rows)],title:entry.title} : null;
}

function relabelLegacyPlanningEntry_(entry, section, state, saved, year, term, row) {
  const source = legacyPlanningSource_(entry,section,state);
  if (!source || row !== undefined && !source.rows.includes(row)) return entry;
  const labels = [...new Set(source.rows.flatMap(id => {
    const label = saved[workingNameKey_(year,term,section.id,id)];
    const original = PUBLISHED_TIMETABLE[2][term]?.[id-1]?.[1] || '—';
    return label && label !== original ? [label] : [];
  }))];
  if (!labels.length && !entry.planningSource) return entry;
  return {...entry,title:(source.title + (labels.length ? ' · ' + labels.join(' / ') : '')).slice(0,100),
    planningSource:source};
}

function workingScheduleEntries_(year, term, saved, existing) {
  const state = schoolYearState_(year,saved);
  const names = new Map([...(state.teachers || []), ...(state.deletedTeachers || [])]
    .map(({id,name}) => [id,name]));
  const pending = new Map();
  for (const section of state.semesters?.[term] || []) {
    for (const group of section.groups) {
      if (!group.workingAllocation || group.placement === 'manual' || !group.assigned.length) continue;
      const teachers = group.assigned.map(id => names.get(id));
      if (teachers.some(name => !name) || new Set(teachers.map(scheduleTeacherKey_)).size !== teachers.length) {
        throw new Error('Check the participants for ' + section.label + ' · ' + group.name + ' in Classes.');
      }
      const cohorts = group.placement === 'together' ? [teachers] : teachers.map(name => [name]);
      for (const [index, participants] of cohorts.entries()) {
        for (let period = 0; period < group.periods; period++) {
          const id = workingSchedulePrefix_(group.row) + index + '-' + period;
          const title = workingScheduleTitle_(section,group);
          pending.set(id,{id,title,type:section.id === 'Common Planning Time' ? 'planning' : 'meeting',
            teachers:participants,groups:[],length:1,day:null,start:null,locked:false,preference:'any'});
        }
      }
    }
  }
  const retained = [];
  for (const entry of existing) {
    if (!entry.id.startsWith('working-')) {
      retained.push(entry);
      continue;
    }
    const expected = pending.get(entry.id);
    const matching = expected && entry.title === expected.title && entry.type === expected.type &&
      entry.length === expected.length && JSON.stringify(entry.teachers.map(scheduleTeacherKey_).sort()) ===
      JSON.stringify(expected.teachers.map(scheduleTeacherKey_).sort());
    if (matching) {
      retained.push(entry);
      pending.delete(entry.id);
    } else if (entry.locked) {
      throw new Error('Unlock or remove the changed planning block "' + entry.title + '" in the timetable before filling slots.');
    }
  }
  return {retained, pending:[...pending.values()]};
}

function autofillScheduleDraft(year,term,draft,rearrange) {
  const preview=previewTimetableRules(year,term,draft,rearrange);
  if(preview.blocked)throw new Error(preview.setupIssues[0]);
  return saveScheduleDraft(year,term,preview);
}

function saveSchoolYearBuildLimits(year,limits,revision){
  requireSchoolPlannerEditor_();
  allocationYear_(year);
  const daily=Number(limits.daily||0), grade=Number(limits.grade||0), breakNumber=Number(limits.breakNumber||0);
  const subjects=Array.isArray(limits.subjects)?[...new Set(limits.subjects.map(s=>String(s).trim()).filter(Boolean))]:[];
  if(!Number.isInteger(daily)||daily<0||daily>30||subjects.length>30||
    (subjects.length&&(!Number.isInteger(grade)||grade<1||!Number.isInteger(breakNumber)||breakNumber<1||breakNumber>10)))
    throw Error('Choose a daily cap and a grade and break for any selected subjects.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), key='SCHEDULE-year-limits|'+year;
    const previous=JSON.parse(store.getProperty(key)||'null');
    if((previous?.revision||'')!==(revision||''))throw Error('Year build limits changed elsewhere. Reopen and try again.');
    const saved=store.getProperties(), state=schoolYearState_(year,saved);
    if(!state.semesters)throw Error('Set up Classes for this year first.');
    if(subjects.length&&(!schoolGradeIds_(state.structure).includes(grade)||subjects.some(title=>
      !Object.values(state.semesters).some(sections=>sections.some(section=>section.label===title&&section.groups.some(group=>group.grade===grade))))))
      throw Error('Choose subjects taught in this grade.');
    const result={daily,grade,breakNumber,subjects,revision:Utilities.getUuid()};
    store.setProperty(key,JSON.stringify(result));
    return result;
  } finally {lock.releaseLock();}
}

function timetableRulesWithYearLimits_(rules,limits){
  if(!limits)return rules||[];
  const additions=[];
  if(limits.daily)additions.push({kind:'daily-teaching',mode:'required',amount:limits.daily});
  for(const subject of limits.subjects||[])additions.push({kind:'through-after-break',mode:'required',amount:limits.breakNumber,
    grade:String(limits.grade),subject});
  const sameScope=(a,b)=>a.kind===b.kind&&(a.subject||'')===(b.subject||'')&&String(a.grade||'')===String(b.grade||'')&&
    !a.teacher&&!a.role&&!a.group&&a.day==null;
  return [...(rules||[]).filter(rule=>!additions.some(addition=>sameScope(rule,addition))),...additions];
}

function repairTimetableSingles_(result,roomBlocks){
  const {setup,entries}=result, rules=(setup.rules||[]).filter(rule=>rule.mode!=='flexible');
  const staticKinds=new Set(['slot','avoid-slot','before-break','through-after-break','after-break','avoid-final']);
  const hard=rules.filter(rule=>rule.mode==='locked'||rule.mode==='required');
  const daily=hard.filter(rule=>rule.kind==='daily-teaching');
  const supports=rule=>staticKinds.has(rule.kind)||rule.kind==='daily-teaching'&&!rule.subject&&!rule.group&&!rule.grade;
  if(rules.some(rule=>!hard.includes(rule)||!supports(rule))||
    entries.some(entry=>entry.length!==1||!entry.teachers.length))return result;
  const byDay=new Map(setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day)]));
  const slotData=new Map([...byDay].flatMap(([day,periods])=>periods.map(period=>[day+':'+period.id,period])));
  const leaders=new Set(setup.contactLeaders||[]), noBookings=new Map();
  const cap=(teacher,day)=>Math.min(Infinity,...daily.filter(rule=>(rule.day==null||rule.day===day)&&
    (!rule.role||(rule.role==='leader')===leaders.has(teacher))&&(!rule.teacher||scheduleTeacherKey_(rule.teacher)===teacher))
    .map(rule=>rule.amount));
  const slots=setup.days.flatMap(day=>schedulePeriods_(setup,day).map(slot=>({day:day.weekday,start:slot.id})));
  const lookup=new Map(slots.map(({day,start},index)=>[day+':'+start,index]));
  const groups=new Map();
  for(const entry of entries){
    const key=entry.linkId||entry.id;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(entry);
  }
  const units=[...groups.values()].map(rows=>{
    const first=rows[0], original=lookup.get(first.day+':'+first.start)??-1;
    const resources=rows.flatMap(scheduleResources_);
    if(new Set(resources).size!==resources.length||
      rows.some(row=>row.day!==first.day||row.start!==first.start)||
      rows.some((row,index)=>rows.slice(0,index).some(other=>scheduleRoomConflict_(row,other))))return null;
    const rooms=[...new Set(rows.map(row=>row.roomId).filter(Boolean))];
    const teachers=[...new Set(rows.filter(row=>row.type==='class').flatMap(row=>row.teachers.map(scheduleTeacherKey_)))];
    const timing=rows.map(row=>[row,hard.filter(rule=>staticKinds.has(rule.kind)&&timetableRuleMatches_(rule,row))]);
    const available=slots.map(({day,start})=>rooms.every(room=>!roomBlocks.get(room)?.has(day+':'+start))&&
      timing.every(([row,checks])=>checks.every(rule=>!timetableRuleCost_(rule,row,day,byDay.get(day),
        [slotData.get(day+':'+start)],noBookings,setup))));
    return {rows,teachers,original,available,locked:rows.some(row=>row.locked||
      rules.some(rule=>rule.mode==='locked'&&timetableRuleMatches_(rule,row))),
      resources:[...resources,...rooms.filter(room=>room!=='gym-published').map(room=>'room:'+room)]};
  });
  if(units.includes(null)||units.some(unit=>unit.locked&&unit.original<0))return result;
  const assigned=units.map(()=>-1), cells=slots.map(()=>new Map());
  const taughtUnits=new Map(), teacherDay=(teacher,day)=>teacher+'|'+day;
  function place(index,slot){
    const unit=units[index], previous=assigned[index];
    if(previous>=0)for(const resource of unit.resources)cells[previous].delete(resource);
    if(daily.length&&previous>=0)for(const teacher of unit.teachers)
      taughtUnits.get(teacherDay(teacher,slots[previous].day))?.delete(index);
    assigned[index]=slot;
    if(daily.length&&slot>=0)for(const teacher of unit.teachers){
      const key=teacherDay(teacher,slots[slot].day);
      if(!taughtUnits.has(key))taughtUnits.set(key,new Set());
      taughtUnits.get(key).add(index);
    }
    if(slot>=0)for(const resource of unit.resources)cells[slot].set(resource,index);
  }
  for(const [index,unit] of units.entries()){
    if(unit.original>=0&&unit.resources.some(resource=>cells[unit.original].has(resource)))return result;
    place(index,unit.original);
  }
  const todo=new Set(units.flatMap((unit,index)=>unit.original<0?[index]:[]));
  const missing=()=>[...todo].reduce((sum,index)=>sum+units[index].rows.length,0);
  let best=[...assigned], bestCount=missing(), seed=189133;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tabu=units.map(()=>new Int32Array(slots.length));
  for(let step=0;bestCount&&step<320000;step++){
    if(step%12000===11999){
      units.forEach((_,index)=>place(index,-1));
      todo.clear();
      best.forEach((slot,index)=>{place(index,slot);if(slot<0)todo.add(index);});
    }
    const index=[...todo][Math.floor(random()*todo.size)], unit=units[index];
    let choice=null;
    for(let slot=0;slot<slots.length;slot++){
      if(!unit.available[slot])continue;
      const conflicts=new Set();
      let locked=false;
      for(const resource of unit.resources){
        const owner=cells[slot].get(resource);
        if(owner===undefined)continue;
        if(units[owner].locked){locked=true;break;}
        conflicts.add(owner);
      }
      if(locked)continue;
      if(daily.length)for(const teacher of unit.teachers){
        const day=slots[slot].day, limit=cap(teacher,day), active=taughtUnits.get(teacherDay(teacher,day));
        if(!active||!Number.isFinite(limit))continue;
        const retained=[...active].filter(owner=>!conflicts.has(owner));
        const excess=retained.length+1-limit;
        if(excess<=0)continue;
        const adjustable=retained.filter(owner=>!units[owner].locked);
        if(adjustable.length<excess){locked=true;break;}
        adjustable.sort((a,b)=>units[a].rows.length-units[b].rows.length);
        for(const owner of adjustable.slice(0,excess))conflicts.add(owner);
      }
      if(locked)continue;
      const count=[...conflicts].reduce((sum,owner)=>sum+units[owner].rows.length,0);
      const noise=step%12000<4000?0.8:step%12000<8000?2.4:6;
      const score=count+(slot===unit.original?0:0.06)+random()*noise+(tabu[index][slot]>step?1.8:0);
      if(!choice||score<choice.score)choice={slot,conflicts,score};
    }
    if(!choice)break;
    for(const conflict of choice.conflicts){
      tabu[conflict][choice.slot]=step+12+Math.floor(random()*24);
      place(conflict,-1);
      todo.add(conflict);
    }
    place(index,choice.slot);
    todo.delete(index);
    const count=missing();
    if(count<bestCount){best=[...assigned];bestCount=count;}
  }
  const placements=new Map(units.flatMap((unit,index)=>unit.rows.map(row=>[row.id,slots[best[index]]])));
  const candidate={...result,entries:entries.map(entry=>{
    const slot=placements.get(entry.id);
    if(!slot)return {...entry,day:null,start:null,issue:entry.issue||'No placement found within the repair search.'};
    const placed={...entry,...slot};
    delete placed.issue;
    return placed;
  })};
  return timetableRequiredIssues_(candidate).size?result:candidate;
}

function timetableRoomOptions_(year,term,saved,catalog,entry,policy){
  if(entry.type!=='class'||entry.locked||/^pe$/i.test(entry.title))return [entry.roomId||''];
  const entries=catalog.subjects.find(course=>course.label===entry.title)?.groups||[];
  const groupKey=label=>label.toLowerCase().replace(/(\d)[ab](?=\s*\+|$)/gi,'$1');
  const groups=entry.groups.map(label=>entries.find(group=>group.label===label)||
    entries.find(group=>groupKey(group.label)===groupKey(label)));
  const ruleRooms=(catalog.rules||[]).filter(rule=>rule.kind==='room'&&rule.mode!=='flexible'&&
    timetableRuleMatches_(rule,entry)).map(rule=>rule.room);
  const approved=policy?.rooms[timetablePolicyClassKey_(entry)]||[];
  const requested=[...new Set([entry.roomId||'',...ruleRooms,...approved])];
  return requested.filter(id=>{
    const room=catalog.rooms.find(item=>item.id===id);
    if(!room||room.teaching===false||policy&&!approved.includes(id))return false;
    if(room.shared&&!Array.isArray(roomYearSetting_(saved,'blocked|'+roomPlanYear_(year)+'|'+term+'|'+id)))return false;
    const seats=policy?.seats?.[timetablePolicyClassKey_(entry)]??
      (groups.length&&groups.every(group=>Number.isInteger(group?.seats))?groups.reduce((sum,group)=>sum+group.seats,0):null);
    return id===entry.roomId?(seats==null||room.capacity==null||seats<=room.capacity):
      Number.isInteger(seats)&&Number.isInteger(room.capacity)&&seats<=room.capacity;
  });
}

function timetableImproveRooms_(draft,options,blocked){
  const entries=draft.entries.map(entry=>({...entry}));
  const days=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  const rules=draft.setup.rules||[];
  const bookings=new Map();
  const overlaps=new Map();
  const blockedAt=(entry,room)=>overlaps.get(entry.id).some(slot=>blocked.get(room)?.has(entry.day+':'+slot.id));
  for(const entry of entries.filter(row=>row.day!==null)){
    const span=scheduleSpan_(days.get(entry.day)||[],entry.start,entry.length,timetableAllowsBreak_(rules,entry));
    overlaps.set(entry.id,span);
    for(const slot of span){
      const key=entry.day+':'+slot.id;
      if(!bookings.has(key))bookings.set(key,[]);
      bookings.get(key).push(entry);
    }
  }
  const conflicts=(entry,room)=>overlaps.get(entry.id).flatMap(slot=>bookings.get(entry.day+':'+slot.id)||[])
    .filter(other=>other!==entry&&scheduleRoomConflict_({...entry,roomId:room},other));
  const roomRules=entry=>rules.filter(rule=>rule.kind==='room'&&timetableRuleMatches_(rule,entry));
  const cost=(entry,room)=>roomRules(entry).filter(rule=>rule.mode==='preferred'&&rule.room!==room)
    .reduce((sum,rule)=>sum+rule.weight,0);
  const moved=[];
  for(const entry of entries){
    if(entry.locked||entry.type!=='class'||entry.day===null||/^pe$/i.test(entry.title))continue;
    const previous=entry.roomId||'';
    const bad=!previous||blockedAt(entry,previous)||conflicts(entry,previous).length>0;
    const hard=roomRules(entry).filter(rule=>['locked','required'].includes(rule.mode));
    const choices=(options.get(entry.id)||[]).filter(room=>room&&room!==previous&&!blockedAt(entry,room)&&
      !conflicts(entry,room).length&&hard.every(rule=>rule.room===room));
    choices.sort((a,b)=>cost(entry,a)-cost(entry,b)||a.localeCompare(b));
    const next=choices[0];
    if(next&&(bad||cost(entry,next)<cost(entry,previous))){
      entry.roomId=next;
      moved.push({id:entry.id,title:entry.title,groups:entry.groups,day:entry.day,start:entry.start,previous,next});
    }
  }
  const roomConflicts=entries.filter(entry=>entry.day!==null&&entry.roomId&&
    (blockedAt(entry,entry.roomId)||conflicts(entry,entry.roomId).length))
    .map(entry=>entry.title+' · '+entry.groups.join(', ')+' has a room clash or is booked when the room is unavailable.');
  return {...draft,entries,moved,roomConflicts};
}

function previewTimetableRoomsOnly(year,term,id){
  requireSchoolPlannerEditor_();
  const saved=PropertiesService.getScriptProperties().getProperties();
  const current=getScheduleDraft(year,term,id), policy=timetableHardPolicy_(saved,year,term);
  const draft=current;
  const {catalog}=current, rules=draft.setup.rules||[];
  const inputs=new Map(draft.entries.map(entry=>[entry.id,timetableRoomOptions_(year,term,saved,{...catalog,rules},entry,policy)]));
  const blocked=new Map(catalog.rooms.map(room=>[room.id,new Set(roomYearSetting_(saved,'blocked|'+roomPlanYear_(year)+'|'+term+'|'+room.id)||[])]));
  const result=timetableImproveRooms_(draft,inputs,blocked);
  return {...result,roomIssues:[...new Set([...result.roomConflicts,...timetableRequiredIssues_(result).values(),
    ...(policy?timetablePolicyOutputIssues_(result,policy,catalog):[])])]};
}

function previewTimetableMove(year,term,id,revision,entryId,day,start){
  requireSchoolPlannerEditor_();
  if(!id)throw Error('Open a named draft to preview a move.');
  const saved=PropertiesService.getScriptProperties().getProperties();
  const current=getScheduleDraft(year,term,id);
  if(current.revision!==revision)throw Error('This draft changed. Reopen it before previewing a move.');
  if(current.setup.straightSwapMode==='locked')
    throw Error('Use Straight Semester Swap to keep changes aligned across terms.');
  const entry=current.entries.find(row=>row.id===entryId&&row.type==='class'&&!row.locked);
  if(!entry)throw Error('Choose a movable lesson.');
  const policy=timetableHardPolicy_(saved,year,term);
  const draft=policy?timetableApplyHardPolicy_(current,policy):current;
  const days=new Map(draft.setup.days.map(item=>[item.weekday,schedulePeriods_(draft.setup,item)]));
  const rules=draft.setup.rules||[];
  const roomBlocks=new Map(current.catalog.rooms.map(room=>[room.id,
    new Set(roomYearSetting_(saved,'blocked|'+roomPlanYear_(year)+'|'+term+'|'+room.id)||[])]));
  const selected=draft.entries.filter(row=>row.id===entry.id||entry.linkId&&row.linkId===entry.linkId);
  const movedIds=new Set(selected.map(row=>row.id));
  if(selected.some(row=>row.locked))throw Error('A linked lesson is fixed.');
  const target=selected.map(row=>({...row,day,start,locked:true}));
  const span=row=>scheduleSpan_(days.get(row.day)||[],row.start,row.length,timetableAllowsBreak_(rules,row));
  const occupied=target.map(row=>({row,slots:new Set(span(row).map(period=>period.id)),resources:new Set(scheduleResources_(row))}));
  if(occupied.some(({row,slots})=>!slots.size||[...slots].some(slot=>roomBlocks.get(row.roomId)?.has(day+':'+slot))))
    throw Error('The full lesson must fit in the selected time and its room must be available.');
  const clashes=draft.entries.filter(row=>!movedIds.has(row.id)&&row.day===day&&occupied.some(item=>
    span(row).some(slot=>item.slots.has(slot.id))&&(scheduleRoomConflict_(row,item.row)||
      scheduleResources_(row).some(resource=>item.resources.has(resource)))));
  const clashIds=new Set(clashes.map(row=>row.id)), clashLinks=new Set(clashes.map(row=>row.linkId).filter(Boolean));
  const displaced=row=>clashIds.has(row.id)||row.linkId&&clashLinks.has(row.linkId);
  const fixed=draft.entries.filter(row=>displaced(row)&&(row.locked||row.type!=='class'));
  if(fixed.length)return {blocked:true,problems:fixed.map(row=>'Fixed clash · '+row.title+' · '+row.groups.join(', '))};
  const proposed={...draft,entries:[...draft.entries.filter(row=>!movedIds.has(row.id)).map(row=>
    displaced(row)?{...row,day:null,start:null}:row),...target]};
  const solved=repairTimetableBlocks_(proposed,roomBlocks);
  const original=new Map(current.entries.map(row=>[row.id,row]));
  const result={...solved,entries:solved.entries.map(row=>movedIds.has(row.id)?{...row,locked:false}:row)};
  const missing=result.entries.filter(row=>row.type==='class'&&row.day===null);
  const problems=[...missing.map(row=>'Still unplaced · '+row.title+' · '+row.groups.join(', ')),
    ...timetableRequiredIssues_(result).values(),...(policy?timetablePolicyOutputIssues_(result,policy,current.catalog):[])];
  try{normalizeScheduleDraft_(result);}catch(error){problems.push(error.message);}
  const changes=result.entries.flatMap(row=>{
    const old=original.get(row.id);
    return old&&(old.day!==row.day||old.start!==row.start)?
      [{title:row.title,groups:row.groups,before:[old.day,old.start],after:[row.day,row.start]}]:[];
  });
  return {...result,changes,blocked:Boolean(problems.length),problems:[...new Set(problems)]};
}

function previewTimetableRules(year,term,draft,rearrange,stage='',allowPartial=false) {
  requireSchoolPlannerEditor_();
  if(draft.setup.straightSwapMode==='locked')return {blocked:true,straightSwapRequired:true,setupIssues:[]};
  scheduleVariantKey_(year,term,draft.draftId);
  const saved = PropertiesService.getScriptProperties().getProperties();
  const yearLimits=JSON.parse(saved['SCHEDULE-year-limits|'+year]||'null');
  if(yearLimits){
    const rules=timetableRulesWithYearLimits_(draft.setup.rules,yearLimits);
    draft={...draft,setup:{...draft.setup,rules:normalizeTimetableRules_(rules,draft.setup)}};
  }
  const policy=timetableHardPolicy_(saved,year,term);
  const policyCatalog=policy?getScheduleDraft(year,term).catalog:null;
  if(policy){
    draft={...draft,setup:{...draft.setup,...policy.bells}};
    const inputIssues=timetablePolicyInputIssues_(draft,policy,policyCatalog);
    if(inputIssues.length)return {blocked:true,setupIssues:inputIssues};
    draft=timetableApplyHardPolicy_(draft,policy);
  }
  const {retained,pending} = workingScheduleEntries_(year,term,saved,draft.entries);
  const stages=draft.setup.buildStages?timetableBuildStages_(draft.setup.buildStages):[];
  const selected=stages.find(item=>item.id===stage);
  if(stage&&!selected&&!TIMETABLE_STAGE_KINDS_.includes(stage))throw new Error('Choose a build stage.');
  if(stage&&rearrange)throw new Error('Choose a fill stage or a whole timetable reflow.');
  const state=schoolYearState_(year,saved);
  const leaders=(state.semesters?.[term]||[]).filter(section=>section.id==='Subject Leader')
    .flatMap(section=>section.groups.flatMap(group=>group.assigned));
  const leaderIds=new Set(leaders);
  const leaderNames=(state.teachers||[]).filter(teacher=>leaderIds.has(teacher.id))
    .map(teacher=>scheduleTeacherKey_(teacher.name));
  const roomCatalog=roomRegistry_(saved,year).rooms;
  const roomBlocks=new Map(roomCatalog.map(room=>[room.id,
    new Set(roomYearSetting_(saved,'blocked|'+roomPlanYear_(year)+'|'+term+'|'+room.id)||[])]));
  const entries=[...retained,...pending], roomChoices=new Map();
  const rules=draft.setup.rules||[];
  if(rules.some(rule=>rule.kind==='room'&&rule.mode!=='flexible')){
    const {catalog}=getScheduleDraft(year,term);
    for(const entry of entries){
      const choices=rules.filter(rule=>rule.kind==='room'&&timetableRuleMatches_(rule,entry));
      if(!choices.length)continue;
      const suitable=timetableRoomOptions_(year,term,saved,{...catalog,rules},entry,policy);
      if(suitable.length)roomChoices.set(entry.id,suitable);
    }
  }
  const reference=draft.preferSavedSlots===true?readScheduleDraft_(saved,scheduleVariantKey_(year,term,draft.draftId||'')).entries:[];
  const preferredSlots=Object.fromEntries(reference.filter(entry=>entry.type==='class'&&entry.day!==null)
    .map(({id,day,start,roomId})=>[id,{day,start,roomId:roomId||''}]));
  const candidate={...draft,preferredSlots,setup:{...draft.setup,contactLeaders:leaderNames},entries};
  const setupIssues=timetableLockedSlotIssues_(candidate,rearrange);
  if(setupIssues.length&&(policy||allowPartial!==true))return {blocked:true,setupIssues};
  const staged=!stage&&!rearrange&&stages.length;
  const build=attempt=>{
    if(!staged)return {...placeScheduleBlocks_(candidate,rearrange,roomBlocks,roomChoices,new Map(),attempt,selected||stage),stageSummary:[]};
    let preview=candidate;
    const stageSummary=[];
    for(const step of stages){
      const placed=new Set(preview.entries.filter(entry=>entry.day!==null).map(entry=>entry.id));
      preview=placeScheduleBlocks_({...preview,preferredSlots},false,roomBlocks,roomChoices,new Map(),attempt,step);
      stageSummary.push({name:step.name,periods:preview.entries.filter(entry=>entry.day!==null&&!placed.has(entry.id))
        .reduce((sum,entry)=>sum+entry.length,0)});
      if(preview.entries.some(entry=>entry.day===null&&entry.issue?.startsWith('Choose a priority:')))break;
    }
    return {...preview,stageSummary};
  };
  const refineTiming=policy&&draft.refineTiming===true&&!stage&&!rearrange&&
    candidate.entries.every(entry=>entry.day!=null)&&!roomChoices.size;
  let result=refineTiming?repairTimetableBlocks_(candidate,roomBlocks):build(0);
  const unplaced=trial=>trial.entries.reduce((sum,entry)=>sum+(entry.day===null?entry.length:0),0);
  const needsDecision=trial=>trial.entries.some(entry=>entry.day===null&&entry.issue?.startsWith('Choose a priority:'));
  const extended=!stage&&draft.setup.searchDepth==='extended';
  if(!refineTiming&&((extended&&!needsDecision(result))||(rearrange&&rules.length))){
    for(const attempt of (extended||draft.draftId?[1,2,3]:[1])){
      const alternative=build(attempt);
      if(extended&&needsDecision(alternative))continue;
      if(unplaced(alternative)<unplaced(result)||unplaced(alternative)===unplaced(result)&&
        alternative.preferenceCost<result.preferenceCost)result=alternative;
    }
  }
  if(!stage&&!roomChoices.size&&!draft.preferSavedSlots&&!needsDecision(result)&&
    draft.entries.every(entry=>entry.day==null||entry.locked)&&unplaced(result)){
    result=policy?repairTimetableBlocks_(result,roomBlocks):repairTimetableSingles_(result,roomBlocks);
  }
  return {...result,draftId:draft.draftId||'',coreByPeriod:policy?timetableCoreByPeriod_(result,policy.coreSubjects):[],
    ruleIssues:[...timetableRequiredIssues_(result).values(),
    ...(policy?timetablePolicyOutputIssues_(result,policy,policyCatalog):[])]};
}

function previewTimetableTeacherAlternatives(year,term,draftId,entryId){
  requireSchoolPlannerEditor_();
  const draft=getScheduleDraft(year,term,draftId);
  const selected=draft.entries.find(entry=>entry.id===entryId&&entry.type==='class'&&entry.day===null);
  if(!selected||selected.teachers.length!==1)throw new Error('Choose an unplaced class with one assigned teacher.');
  const course=draft.catalog.subjects.find(item=>item.label===selected.title);
  const teacherIds=new Set(course?.teachers||[]);
  const names=draft.catalog.teachers.filter(teacher=>teacherIds.has(teacher.id)&&!teacher.deleted&&
    scheduleTeacherKey_(teacher.name)!==scheduleTeacherKey_(selected.teachers[0]));
  const cohort=JSON.stringify([...selected.groups].sort());
  const lessons=draft.entries.filter(entry=>entry.type==='class'&&entry.title===selected.title&&
    JSON.stringify([...entry.groups].sort())===cohort);
  const expected=course?.groups.find(group=>cohort===JSON.stringify([group.label]))?.periods;
  const periods=lessons.reduce((sum,entry)=>sum+entry.length,0);
  if(lessons.some(entry=>entry.locked||entry.linkId)||expected!==periods||
    lessons.some(entry=>entry.teachers.length!==1||scheduleTeacherKey_(entry.teachers[0])!==scheduleTeacherKey_(selected.teachers[0]))){
    return {periods,alternatives:[],reason:'Review this assignment in Classes. Its full weekly load must have one teacher and a complete, unlocked queue before testing alternatives.'};
  }
  const ids=new Set(lessons.map(entry=>entry.id));
  const retained=draft.entries.filter(entry=>entry.day!==null&&!ids.has(entry.id));
  const saved=PropertiesService.getScriptProperties().getProperties(), scope=roomPlanYear_(year);
  const blocked=new Map(draft.catalog.rooms.map(room=>[room.id,
    new Set(roomYearSetting_(saved,'blocked|'+scope+'|'+term+'|'+room.id)||[])]));
  const alternatives=names.slice(0,12).map(teacher=>{
    const queue=lessons.map(entry=>({...entry,teachers:[teacher.name],day:null,start:null}));
    const trial=placeScheduleBlocks_({...draft,entries:[...retained,...queue]},false,blocked);
    const own=trial.entries.filter(entry=>ids.has(entry.id));
    return {name:teacher.name,placed:own.filter(entry=>entry.day!==null).reduce((sum,entry)=>sum+entry.length,0),
      provisional:own.some(entry=>entry.day!==null&&!entry.roomId)};
  }).sort((a,b)=>b.placed-a.placed||a.name.localeCompare(b.name));
  return {periods,alternatives,reason:alternatives.length?'':'Classes has no other eligible teachers for this subject.'};
}

function timetableCombinationFacts_(first,second,room){
  const notes=[], blocks=[];
  const seats=Number.isInteger(first.seats)&&Number.isInteger(second.seats)?first.seats+second.seats:null;
  const capacity=room?.practical??room?.capacity??null;
  if(first.combined||second.combined)blocks.push('Choose two separate groups. An existing combination must be reviewed in Classes.');
  if(first.grade!==second.grade||first.periods!==second.periods||!first.periods)
    blocks.push('Choose two groups in the same grade with the same weekly periods.');
  if(seats===null)notes.push('Combined headcount is unconfirmed.');
  if(!room)notes.push('Choose or confirm a room before accepting a combination.');
  else if(capacity===null)notes.push('Room capacity is unconfirmed.');
  if(room?.teaching===false)blocks.push('The selected room is marked non-teaching.');
  if(seats!==null&&capacity!==null&&seats>capacity)blocks.push('The combined group exceeds room capacity.');
  return {seats,capacity,notes,blocks,periods:first.periods};
}

function previewTimetableGroupCombination(year,term,draftId,request){
  requireSchoolPlannerEditor_();
  const draft=getScheduleDraft(year,term,draftId||'');
  const course=draft.catalog.subjects.find(item=>item.id===request.subject);
  const [first,second]=[request.first,request.second].map(label=>course?.groups.find(group=>group.label===label));
  if(!first||!second||first===second)throw new Error('Choose two different groups from the selected subject.');
  const room=draft.catalog.rooms.find(item=>item.id===request.room);
  const facts=timetableCombinationFacts_(first,second,room);
  const teacher=draft.catalog.teachers.find(item=>item.id===request.teacher&&!item.deleted&&
    [...(course.teachers||[]),...first.assigned,...second.assigned].includes(item.id));
  const assigned=[...new Set([...first.assigned,...second.assigned])];
  if(!teacher)facts.notes.push(assigned.length>1?'Choose which teacher would take the combined group.':'Choose the teacher for the trial.');
  const comparable=label=>/^(Maths Essential|Maths Enriched|Music|Drama|Design\/Digital Technology|Social Studies English)$/i.test(course.label)?
    label.replace(/(\d)[AB](?=\s*\+|$)/gi,'$1'):label;
  const names=new Set([first.label,second.label].map(comparable));
  const matches=(entry)=>entry.type==='class'&&entry.title===course.label&&entry.groups.some(group=>names.has(comparable(group)));
  const affected=draft.entries.filter(matches);
  if(affected.some(entry=>entry.locked))facts.blocks.push('One of the current blocks is locked. Decide whether to release it in a draft.');
  if(affected.some(entry=>entry.groups.length>1))
    facts.blocks.push('The timetable already has a block spanning multiple groups. Review the existing combination in Classes.');
  const ids=new Set(affected.map(entry=>entry.linkId).filter(Boolean));
  const partners=draft.entries.filter(entry=>ids.has(entry.linkId)&&!matches(entry));
  if(partners.some(entry=>entry.locked))facts.blocks.push('A linked partner is locked. Decide whether to release it in a draft.');
  if(/^(Maths Essential|Maths Enriched|PE|Visual Arts?)$/i.test(course.label)&&
    [first,second].some(group=>/[AB]$/i.test(group.label)))
    facts.notes.push('Confirm that the matching halves or levels can run alongside the proposed group.');
  const saved=PropertiesService.getScriptProperties().getProperties(), scope=roomPlanYear_(year);
  const blocked=room&&roomYearSetting_(saved,'blocked|'+scope+'|'+term+'|'+room.id);
  if(room?.shared&&!Array.isArray(blocked))facts.notes.push('Shared room availability is unconfirmed.');
  const result={...facts,assigned,affected:affected.filter(entry=>entry.day!==null).reduce((n,entry)=>n+entry.length,0),
    linked:[...new Set(partners.map(entry=>entry.title+' · '+entry.groups.join(', ')))],slots:[],placed:null};
  if(!teacher||facts.blocks.length)return result;
  const pattern=(draft.setup.rules||[]).find(rule=>rule.kind==='pattern'&&rule.mode!=='flexible'&&
    rule.subject===course.label&&(!rule.grade||rule.grade===String(first.grade))&&!rule.group&&!rule.teacher);
  if(pattern&&pattern.singles+2*pattern.doubles!==facts.periods){
    result.blocks.push('The selected teaching pattern does not match the weekly periods for these groups.');
    return result;
  }
  const existingLengths=(group)=>affected.filter(entry=>entry.groups.some(label=>comparable(label)===comparable(group.label)))
    .map(entry=>entry.length).sort((a,b)=>b-a);
  const firstLengths=existingLengths(first),secondLengths=existingLengths(second);
  if(partners.length&&(!firstLengths.length||JSON.stringify(firstLengths)!==JSON.stringify(secondLengths)||
    firstLengths.reduce((sum,length)=>sum+length,0)!==facts.periods)){
    result.blocks.push('The linked groups need the same complete pattern of singles and doubles before they can be trialled together.');
    return result;
  }
  const lengths=partners.length?firstLengths:pattern?
    [...Array(pattern.doubles).fill(2),...Array(pattern.singles).fill(1)]:Array(facts.periods).fill(1);
  const byGroup=[first,second].map(group=>affected.filter(entry=>entry.groups.some(label=>comparable(label)===comparable(group.label)))
    .sort((a,b)=>b.length-a.length||a.id.localeCompare(b.id)));
  const queue=lengths.flatMap((length,index)=>{
    const linkedIds=new Set(byGroup.map(entries=>entries[index]?.linkId).filter(Boolean));
    const companions=partners.filter(entry=>linkedIds.has(entry.linkId));
    const linkId=companions.length?'combination-link-'+index:'';
    const groups=[first,second].map((group,i)=>byGroup[i][index]?.groups[0]||group.label);
    return [{id:'combination-trial-'+index,title:course.label,type:'class',
      teachers:[teacher.name],groups,length,preference:'any',roomId:room?.id||'',day:null,start:null,locked:false,
      ...(linkId?{linkId}:{})},...companions.map(entry=>({...entry,day:null,start:null,linkId}))];
  });
  if(new Set(queue.map(entry=>entry.id)).size!==queue.length||partners.some(entry=>!queue.some(item=>item.id===entry.id))){
    result.blocks.push('Some partners span more than one proposed block. Review the full linked group in Classes.');
    return result;
  }
  const partnerIds=new Set(partners.map(entry=>entry.id));
  const retained=draft.entries.filter(entry=>entry.day!==null&&!matches(entry)&&!partnerIds.has(entry.id));
  const unavailable=new Map(draft.catalog.rooms.map(item=>[item.id,
    new Set(roomYearSetting_(saved,'blocked|'+scope+'|'+term+'|'+item.id)||[])]));
  const trial=placeScheduleBlocks_({...draft,entries:[...retained,...queue]},false,unavailable);
  result.slots=trial.entries.filter(entry=>entry.id.startsWith('combination-trial-')&&entry.day!==null)
    .map(({day,start,length})=>({day:SCHEDULE_DAYS[day],start,length}));
  result.placed=result.slots.reduce((sum,slot)=>sum+slot.length,0);
  if(!retained.length)result.notes.push('No other lessons were placed in this draft, so this is an initial availability check.');
  return result;
}

function previewStaffProjection(sourceYear,targetYear,term,rows){
  const source=JSON.parse(getStaffingPlanningData(sourceYear));
  if(!source.active)throw new Error('Open a saved starting plan first.');
  const setup=readScheduleDraft_(PropertiesService.getScriptProperties().getProperties(),scheduleDraftKey_(targetYear,term)).setup;
  const saved=PropertiesService.getScriptProperties().getProperties();
  const roomBlocks=new Map(), roomChoices=new Map(), teacherBlocks=new Map(), queue=[], output=[];
  const knownAvailability=roomPlanYear_(targetYear);
  if(!Array.isArray(rows)||rows.length>1000)throw new Error('The trial accepts up to 1,000 groups.');
  const linked=/^(PE|Drama|Music|Maths Essential|Maths Enriched|Design\/Digital Technology|Social Studies English|Life Skills)$/i;
  for(const room of source.rooms){
    const blocked=roomYearSetting_(saved,'blocked|'+knownAvailability+'|'+term+'|'+room.id);
    if(Array.isArray(blocked))roomBlocks.set(room.id,new Set(blocked));
  }
  for(const row of rows){
    const {subject,grade,name,teachers,members,seats,singles,doubles}=row;
    const issues=[], ids=[];
    if(!Array.isArray(teachers)||teachers.length!==1)issues.push('Needs one assigned teacher');
    if(teachers?.length===1&&Array.isArray(row.unavailable))teacherBlocks.set(teachers[0],new Set(row.unavailable));
    if(!Array.isArray(members)||!members.length)issues.push('Needs section membership');
    if(!Number.isInteger(singles)||!Number.isInteger(doubles))issues.push('Confirm weekly singles and doubles');
    if(row.split||linked.test(subject))issues.push('Needs linked group and rotation setup');
    if(!Number.isInteger(seats)||seats<1)issues.push('Needs group headcount or planning size');
    const fixed=row.roomRule==='flexible'?'':row.roomRule||row.room;
    const suitable=source.rooms.filter(room=>(fixed?room.id===fixed:room.subjects.includes(subject))&&room.capacity>=seats);
    const rooms=suitable.filter(room=>!room.shared||roomBlocks.has(room.id)).map(room=>room.id);
    if(!rooms.length)issues.push(suitable.length?'Shared room availability unconfirmed for this year':'No suitable room with confirmed capacity');
    if(!issues.length){
      for(const [length,count] of [[1,singles],[2,doubles]]){
        for(let i=0;i<count;i++){
          if(queue.length>=1000)throw new Error('The trial exceeds 1,000 lesson blocks. Run a smaller scenario.');
          const id='staff-trial-'+queue.length;
          ids.push(id);roomChoices.set(id,rooms);
          queue.push({id,title:subject,type:'class',teachers,groups:members.map(n=>'Grade '+grade+' '+n),
            length,preference:row.preference||'any',day:null,start:null,locked:false,roomId:''});
        }
      }
    }
    output.push({subject,grade,name,issues,ids,periods:row.periods});
  }
  const trial=placeScheduleBlocks_({setup,entries:queue},false,roomBlocks,roomChoices,teacherBlocks);
  const placed=new Map(trial.entries.filter(entry=>entry.day!==null).map(entry=>[entry.id,entry.length]));
  return output.map(({ids,...row})=>({...row,placed:ids.reduce((n,id)=>n+(placed.get(id)||0),0),
    issues:row.issues.length?row.issues:ids.some(id=>!placed.has(id))?['No clash-free slot found in this trial']:[]}));
}

function previewScheduleFromClasses(year,term){
  const draft=getScheduleDraft(year,term);
  const saved=PropertiesService.getScriptProperties().getProperties();
  const scenario=roomPlanYear_(year);
  const students=getStudentPlanning(year);
  const {subjects,rooms,teachers}=draft.catalog;
  const roomById=new Map(rooms.map(room=>[room.id,room]));
  const names=new Map(teachers.filter(person=>!person.deleted).map(person=>[person.id,person.name]));
  const aliases=new Map(subjects.flatMap(course=>[[course.id.toLowerCase(),course.id],[course.label.toLowerCase(),course.id]]));
  const key=(subject,label)=>{
    const course=aliases.get(subject.toLowerCase())||subject;
    const group=label.trim().toLowerCase().replace(/\s*\+\s*/g,' + ');
    return course.toLowerCase().replace(/^visual arts$/,'visual art')+'|'+(
      /^(drama|music|maths essential|maths enriched)$/i.test(course)?group.replace(/^(grade [678] \d+)[ab]$/,'$1'):group);
  };
  const counts=new Map();
  for(const entry of draft.entries.filter(item=>item.type==='class'))for(const group of entry.groups){
    const id=key(entry.title,group);
    counts.set(id,(counts.get(id)||0)+entry.length);
  }
  const linked=new Set(['PE','Drama','Music','Maths Essential','Maths Enriched','Design/Digital Technology','Social Studies English','Life Skills']);
  const queue=[], rows=[];
  for(const course of subjects)for(const group of course.groups){
    const periods=group.periods-(counts.get(key(course.id,group.label))||0);
    if(periods<=0)continue;
    const room=roomById.get(group.room), capacity=room?.capacity??null;
    const assigned=group.assigned.map(id=>names.get(id)).filter(Boolean);
    const manual=linked.has(course.id)||(course.id==='Visual Art'&&group.grade>6)||/\d[ab]$/i.test(group.label);
    const ceiling=year===FIRST_ALLOCATION_YEAR&&/^Grade [678] \d+$/.test(group.label)&&!manual?22:null;
    const seats=group.seats??ceiling;
    const issues=[];
    if(!room)issues.push(group.room?'Room record missing':'Room assignment missing');
    else if(capacity===null)issues.push('Room capacity missing');
    if(group.seats==null)issues.push(ceiling===null?'Group size missing':'Actual section count missing');
    if(room?.shared&&!Array.isArray(roomYearSetting_(saved,'blocked|'+scenario+'|'+term+'|'+room.id)))
      issues.push('Shared room availability unconfirmed');
    if(assigned.length!==1)issues.push(assigned.length?'Multiple teachers need review':'Teacher assignment missing');
    if(room?.teaching===false)issues.push('Room is marked non-teaching');
    if(capacity!==null&&seats!==null&&seats>capacity)issues.push(group.seats==null?'Below the 22-student planning ceiling':'Room is too small');
    if(manual)issues.push('Linked or fixed-slot lesson');
    const ids=[];
    if(!manual&&assigned.length===1&&room?.teaching!==false&&!(capacity!==null&&seats!==null&&seats>capacity)){
      for(let index=0;index<periods;index++){
        const id='preview-'+queue.length;
        ids.push(id);
        queue.push({id,title:course.label,type:'class',teachers:assigned,groups:[group.label],length:1,
          roomId:room?.id||'',day:null,start:null,locked:false,preference:'any'});
      }
    }
    rows.push({subject:course.label,group:group.label,periods,room:room?.name||'',capacity,
      seats:group.seats,ceiling,issues,ids});
  }
  const roomBlocks=new Map(rooms.map(room=>[room.id,new Set(roomYearSetting_(saved,'blocked|'+scenario+'|'+term+'|'+room.id)||[])]));
  const {retained,pending} = workingScheduleEntries_(year,term,saved,draft.entries);
  for (const entry of pending) {
    rows.push({subject:entry.title,group:entry.teachers.join(', '),periods:1,
      room:'',capacity:null,seats:null,ceiling:null,issues:[],ids:[entry.id]});
  }
  queue.push(...pending);
  const result=placeScheduleBlocks_({...draft,entries:[...retained,...queue]},false,roomBlocks);
  const placed=new Set(result.entries.filter(entry=>entry.day!==null).map(entry=>entry.id));
  return {students,rows:rows.map(({ids,...row})=>({...row,queued:ids.length,placed:ids.filter(id=>placed.has(id)).length})),
    queued:queue.length,placed:queue.filter(entry=>placed.has(entry.id)).length};
}

function scheduleDraftWrites_(key, draft, revision, compress = false) {
  let payload = JSON.stringify(draft);
  if (compress && payload.length > 2200) {
    const compressed = 'gzip:' + Utilities.base64Encode(
      Utilities.gzip(Utilities.newBlob(payload,'application/json')).getBytes());
    if (compressed.length < payload.length) payload = compressed;
  }
  const updates = {[key]:revision};
  let count = 0;
  for (let start = 0; start < payload.length;) {
    let end = Math.min(start + 2200,payload.length);
    // Keep a UTF-16 surrogate pair together when storing separate properties.
    if (end < payload.length && /[\uD800-\uDBFF]/.test(payload[end-1])) end--;
    updates[key+'|'+count++] = payload.slice(start,end);
    start = end;
  }
  updates[key+'|count'] = String(count);
  return updates;
}

function removeSupersededScheduleDraftChunks_(store, saved, updates, key) {
  const countKey = key+'|count';
  for (let index = Number(updates[countKey]); index < Number(saved[countKey] || 0); index++) {
    store.deleteProperty(key+'|'+index);
  }
}

function saveScheduleDraft(year, term, draft) {
  requireSchoolPlannerEditor_();
  const {draftId=''}=draft;
  const key = scheduleVariantKey_(year,term,draftId);
  const next = normalizeScheduleDraft_(draft);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties(), saved = properties.getProperties();
    if(draftId&&!saved[key+'|name'])throw new Error('This draft was deleted. Choose another timetable.');
    const current = readScheduleDraft_(saved,key);
    if (current.revision!==draft.revision) throw new Error('This draft changed elsewhere. Reopen Scheduler before editing.');
    const protectedDraft=draftId&&(next.entries.some(entry=>entry.type==='class')||current.entries.some(entry=>entry.type==='class'));
    const hardPolicy=protectedDraft?timetableHardPolicy_(saved,year,term):null;
    if(hardPolicy){
      const issues=timetablePolicyOutputIssues_(next,hardPolicy,getScheduleDraft(year,term,draftId).catalog);
      if(issues.length)throw new Error('Fix the hard rules before saving: '+issues.slice(0,5).join(' '));
    }
    if(next.setup.rules?.length){
      const comparable={setup:next.setup,entries:current.entries.filter(entry=>entry.day!==null&&
        next.setup.days.some(day=>day.weekday===entry.day))};
      const previousIssues=timetableRequiredIssues_(comparable);
      const nextIssues=timetableRequiredIssues_(next);
      const changed=new Set(next.entries.filter(entry=>{
        const previous=current.entries.find(item=>item.id===entry.id);
        return !previous||['day','start','length','roomId','title'].some(key=>entry[key]!==previous[key])||
          JSON.stringify(entry.teachers)!==JSON.stringify(previous.teachers)||JSON.stringify(entry.groups)!==JSON.stringify(previous.groups);
      }).map(entry=>entry.id));
      for(const [issue,message] of nextIssues){
        if(changed.has(issue.split('|')[0])&&!previousIssues.has(issue))throw new Error('Required rule conflict: '+message);
      }
    }
    if(year===CONTINGENCY_PLAN)validateContingencyTimetable_(next,term,saved);
    const revision = Utilities.getUuid();
    const updates = scheduleDraftWrites_(key,next,revision,Boolean(draftId)||saved['SCHEDULE-storage-format']==='gzip');
    if(draftId&&saved[key+'|archive']&&!saved[key+'|count']){
      const payload=JSON.stringify({[key]:updates});
      const file=DriveApp.createFile('Periodic Table timetable draft '+year+' '+revision+'.json',payload,MimeType.PLAIN_TEXT);
      try{
        if(file.getBlob().getDataAsString()!==payload)throw Error('Drive did not verify the draft file.');
        properties.setProperties({[key]:revision,[key+'|archive']:file.getId()});
      }catch(error){
        file.setTrashed(true);
        throw error;
      }
    }else{
      properties.setProperties(updates);
      removeSupersededScheduleDraftChunks_(properties,saved,updates,key);
    }
    return {revision,...next,draftId,draftName:saved[key+'|name']||'',drafts:scheduleVariants_(saved,year,term)};
  } finally { lock.releaseLock(); }
}

function buildContingencyTimetable(term, revision) {
  const year=CONTINGENCY_PLAN, key=scheduleDraftKey_(year,term);
  const saved=PropertiesService.getScriptProperties().getProperties();
  const draft=readScheduleDraft_(saved,key);
  if(draft.revision!==revision)throw new Error('The Contingency draft changed elsewhere. Reopen Timetable.');
  const state=schoolYearState_(year,saved);
  if(!state.semesters)throw new Error('Open Contingency in Classes first to set up its staffing plan.');
  return saveScheduleDraft(year,term,{...draft,entries:bestContingencyEntries_(term,draft.setup,state,saved)});
}

function bestContingencyEntries_(term,setup,state,saved) {
  let entries=[],best=Infinity;
  for(let variant=0;variant<10;variant++){
    const result=planContingencyTimetable_(term,setup,state,saved,variant);
    const unfinished=result.reduce((sum,entry)=>sum+(entry.day===null?entry.length:0),0);
    if(unfinished<best){entries=result;best=unfinished;}
    if(!best)break;
  }
  return entries;
}

function rebuildContingencyLifeSkills() {
  const caller = Session.getActiveUser().getEmail();
  if (!caller || caller!==Session.getEffectiveUser().getEmail()) {
    throw new Error('The project owner must run this maintenance operation.');
  }
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties=PropertiesService.getScriptProperties();
    const saved=properties.getProperties(), year=CONTINGENCY_PLAN;
    const state=schoolYearState_(year,saved);
    const current=schoolYearState_(FIRST_ALLOCATION_YEAR,saved);
    const staff=contingencyTimetableStaff_(state);
    const updates={}, reports={};
    for(const term of ['S1','S2']){
      const sections=state.semesters[term];
      const life=sections.find(section=>section.id==='Life Skills');
      const incumbent='staff:13';
      const owned=life.groups.filter(group=>group.assigned.includes(incumbent));
      const keep=owned.find(group=>group.grade===7&&group.name==='4');
      if(!keep)throw new Error('Thushara’s Grade 7 Section 4 Life Skills allocation is missing.');
      const destinations=owned.filter(group=>group!==keep);
      if(destinations.length!==0&&destinations.length!==3)throw new Error('Review Thushara’s Life Skills assignments before rebuilding.');
      const occupied=new Set(life.groups.flatMap(group=>group.assigned));
      const previouslyListed=new Set(current.semesters[term].find(section=>section.id==='Life Skills')
        .groups.flatMap(group=>group.assigned));
      const leaders=new Set(sections.filter(section=>/subject leader/i.test(section.id))
        .flatMap(section=>section.groups.flatMap(group=>group.assigned)));
      const arabicTeam=new Set(sections.filter(section=>/^(Arabic|Arabic Social Studies|Islamic Studies)$/.test(section.id))
        .flatMap(section=>section.groups.flatMap(group=>group.assigned)));
      const loads=new Map();
      for(const section of sections)for(const group of effectiveGroups_(state,section,term)){
        if(!group.grade)continue;
        for(const teacher of group.assigned)loads.set(teacher,(loads.get(teacher)||0)+group.periods);
      }
      const candidates=life.teachers.filter(id=>staff.has(id)&&id.startsWith('staff:')&&!occupied.has(id)&&
        (!arabicTeam.has(id)||previouslyListed.has(id))&&(loads.get(id)||0)<27)
        .sort((a,b)=>Number(leaders.has(a))-Number(leaders.has(b))||
          (loads.get(a)||0)-(loads.get(b)||0)||staff.get(a).localeCompare(staff.get(b)));
      if(candidates.length<destinations.length)throw new Error('Too few eligible current teachers can take Thursday Period 1 in '+term+'.');
      const allocationKey=schoolYearSectionKey_(year,term,life.id);
      const overrides=JSON.parse(saved[allocationKey]||'{}');
      const changes=destinations.map((group,index)=>{
        const teacher=candidates[index];
        overrides[group.row]=[teacher];
        group.assigned=[teacher];
        return {grade:group.grade,section:group.name,teacher:staff.get(teacher),load:(loads.get(teacher)||0)+group.periods};
      });
      updates[allocationKey]=JSON.stringify(overrides);
      const pe=balanceContingencyPE_(term,state,staff,saved,updates);
      const key=scheduleDraftKey_(year,term), draft=readScheduleDraft_(saved,key);
      const next=normalizeScheduleDraft_({...draft,entries:bestContingencyEntries_(term,draft.setup,state,{...saved,...updates})});
      validateContingencyTimetable_(next,term,{...saved,...updates});
      Object.assign(updates,scheduleDraftWrites_(key,next,Utilities.getUuid(),saved['SCHEDULE-storage-format']==='gzip'));
      const unplaced=next.entries.filter(entry=>entry.day===null).map(({title,groups,length,issue})=>({title,groups,length,issue}));
      const placedLoads=new Map();
      for(const entry of next.entries)if(entry.day!==null&&entry.type==='class'){
        for(const teacher of entry.teachers)placedLoads.set(teacher,(placedLoads.get(teacher)||0)+entry.length);
      }
      reports[term]={changes,pe,unplaced,highestLoad:Math.max(...placedLoads.values()),
        lifeSkills:next.entries.filter(entry=>entry.title==='Life Skills'&&entry.locked).length,
        provisionalPE:next.entries.filter(entry=>entry.issue==='PE resource and High School availability unconfirmed')
          .reduce((total,entry)=>total+entry.length,0)};
    }
    properties.setProperties(updates);
    for (const term of ['S1','S2']) {
      removeSupersededScheduleDraftChunks_(properties,saved,updates,scheduleDraftKey_(year,term));
    }
    console.log(JSON.stringify(reports));
    return reports;
  } finally {
    lock.releaseLock();
  }
}

function balanceContingencyPE_(term,state,staff,saved,updates) {
  const section=state.semesters[term].find(row=>row.id==='PE');
  const groups=effectiveGroups_(state,section,term);
  const replacement='contingency:pe', donors=['staff:5','staff:26'];
  const periods=(id,grade)=>groups.filter(group=>group.assigned.includes(id)&&(!grade||group.grade===grade))
    .reduce((total,group)=>total+group.periods,0);
  const key=schoolYearSectionKey_(CONTINGENCY_PLAN,term,section.id);
  const overrides=JSON.parse(saved[key]||'{}');
  const changes=[];
  for(const [donor,target] of [['staff:5',20],['staff:26',22]])while(periods(donor)>target){
    const candidates=groups.filter(group=>group.periods===2&&group.assigned.length===1&&
      group.assigned[0]===donor&&splitPair_(section,group)&&
      !groups.some(other=>splitPair_(section,other)===splitPair_(section,group)&&other.assigned.includes(replacement)));
    candidates.sort((a,b)=>periods(replacement,b.grade)-periods(replacement,a.grade)||
      periods(donor,a.grade)-periods(donor,b.grade)||a.grade-b.grade||Number(a.name)-Number(b.name));
    const group=candidates[0];
    if(!group)throw new Error('No whole two-period PE group can move from '+staff.get(donor)+' in '+term+'.');
    group.assigned=[replacement];
    overrides[group.row]=group.assigned;
    changes.push({from:staff.get(donor),grade:group.grade,group:coverGradeGroup_('PE',group)});
  }
  updates[key]=JSON.stringify(overrides);
  return {changes,loads:[replacement,...donors].map(id=>[staff.get(id),periods(id)])};
}

function contingencyTimetableStaff_(state) {
  const scenarioStaff=new Set(['contingency:english-backfill','contingency:pe','science:yasmine']);
  return new Map((state.teachers||[]).filter(t=>scenarioStaff.has(t.id)||
    (/^staff:\d+$/.test(t.id)&&!['staff:15','staff:27'].includes(t.id))).map(t=>[t.id,t.name]));
}

function contingencyContactLimits_(term,state,saved) {
  const leaders=new Set(state.semesters[term].filter(section=>section.id==='Subject Leader')
    .flatMap(section=>section.groups.flatMap(group=>group.assigned)));
  const approved=JSON.parse(saved['CONTINGENCY-contact-exceptions|'+term]||'{}');
  return new Map([...contingencyTimetableStaff_(state)].map(([id,name])=>
    [scheduleTeacherKey_(name),leaders.has(id)?22:Math.max(27,Number(approved[id])||27)]));
}

function validateContingencyTimetable_(draft,term,saved) {
  const limits=contingencyContactLimits_(term,schoolYearState_(CONTINGENCY_PLAN,saved),saved);
  const loads=new Map();
  const periods=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  for(const entry of draft.entries){
    if(entry.day===null)continue;
    if(entry.title==='Life Skills'&&(entry.day!==4||entry.start!=='p1'||!entry.locked)){
      throw new Error('Contingency Life Skills must be locked to Thursday Period 1.');
    }
    for(const teacher of entry.teachers){
      const key=scheduleTeacherKey_(teacher);
      if(!limits.has(key))throw new Error(teacher+' is outside the Contingency roster.');
      if(entry.type!=='class')continue;
      const load=(loads.get(key)||0)+entry.length;
      if(load>limits.get(key))throw new Error(teacher+' would exceed '+limits.get(key)+' teaching and Life Skills periods.');
      loads.set(key,load);
    }
    const blocked=roomYearSetting_(saved,'blocked|one|'+term+'|'+entry.roomId)||[];
    const span=scheduleSpan_(periods.get(entry.day)||[],entry.start,entry.length);
    if(span.some(slot=>blocked.includes(entry.day+':'+slot.id)))throw new Error(entry.title+' uses a room that is unavailable at that time.');
  }
}

function planContingencyTimetable_(term, setup, state, saved, variant=0) {
  const staff=contingencyTimetableStaff_(state);
  const limits=contingencyContactLimits_(term,state,saved);
  const {catalog}=scheduleContingencyRooms_(saved);
  const occupied=new Set(), roomBookings=new Map(), loads=new Map(), placementCount=new Map();
  const days=setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day)]);
  const bundles=new Map();
  const roomsBySubject={
    'Arabic Social Studies':['m21'],'Islamic Studies':['m20','m21'],'Social Studies English':['m14'],
    Arabic:['m16','m17','m18','m19'],English:['m10','m11','m12','m13'],
    Maths:['m1','m2','m3','m8','m9'],Science:['m4','m5','m6','m7'],
    STEM:['stem'],'Design/Digital Technology':['m22','stem'],
    'Visual Art':['art-k','art-f'],Drama:['m15'],Music:['music']
  };
  const classroom=(subject,grade,group)=>{
    const key=[term,subject,grade,group.name].join('|');
    return saved['ROOM-assignment|one|'+key]??saved['ROOM-assignment|current|'+key]??PUBLISHED_ROOM_ASSIGNMENTS[key]??'';
  };
  let id=0;
  for(const section of state.semesters[term])for(const group of effectiveGroups_(state,section,term)){
    if(!group.grade)continue;
    const subject=section.id, grade=group.grade;
    const rotation=!group.subjectGroup&&['Drama','Music'].includes(subject);
    const split=!group.subjectGroup&&!group.members&&(subject==='PE'||subject==='Visual Art'&&grade>6);
    const lane=({'Drama':'A','Music':'B','Maths Essential':'B','Maths Enriched':'A'})[subject]||'';
    const labels=(group.members||[group.name]).map(name=>'Grade '+grade+' '+coverGradeGroup_(subject,{...group,name,members:undefined})+
      (group.subjectGroup?'':lane));
    const sectionName=group.name.slice(rotation?1:0,split?-1:undefined);
    const paired=rotation?'Music and Drama':split?subject:'';
    const length=grade>6&&(rotation||subject==='Visual Art')&&group.periods%2===0?2:1;
    const preferred=classroom(subject,grade,group);
    const subjects=subject.startsWith('Maths ')?'Maths':subject;
    const available=subject==='PE'?[...catalog.values()].filter(room=>room.subject==='PE'&&room.id!=='gym-published'&&
      Array.isArray(roomYearSetting_(saved,'blocked|one|'+term+'|'+room.id))).map(room=>room.id):
      [preferred,...(roomsBySubject[subjects]||[])].filter(Boolean);
    if(subject==='PE')available.push('gym-published');
    const needsRoom=subject!=='Life Skills'||Boolean(preferred);
    const seats=group.seats??(rotation||split||lane&&/^Maths /.test(subject)?11:22);
    const rooms=[...new Set(available)].filter(room=>catalog.has(room)&&catalog.get(room).teaching!==false&&
      (catalog.get(room).capacity==null||catalog.get(room).capacity>=seats));
    if(!needsRoom)rooms.push('');
    const teachers=[...new Set(group.assigned)].filter(teacher=>staff.has(teacher)).map(teacher=>staff.get(teacher));
    const baseline=PUBLISHED_GROUP_SLOTS[[term,subject,grade,group.name].join('|')]||[];
    for(let n=0;n<group.periods/length;n++){
      const pair=[paired,grade,sectionName,n].join('|');
      const key=paired?pair:'single-'+id;
      const entry={id:'cont-'+term+'-'+id++,title:subject,type:'class',teachers,groups:labels,
        length,day:null,start:null,locked:false,preference:'any',roomId:''};
      const plan={entry,rooms,baseline:baseline[n*length],paired};
      if(!bundles.has(key))bundles.set(key,[]);
      bundles.get(key).push(plan);
    }
  }
  const order=(seed)=>{let x=(seed+1)*2654435761^variant*1597334677;x=Math.imul(x^(x>>>16),2246822507);return (x^(x>>>13))>>>0;};
  const jobs=[...bundles.values()].sort((a,b)=>
    Number(b[0].entry.title==='Life Skills')-Number(a[0].entry.title==='Life Skills')||
    Math.min(...a.map(x=>x.rooms.length))-Math.min(...b.map(x=>x.rooms.length))||
    b.length-a.length||b[0].entry.length-a[0].entry.length||
    (variant?order(Number(a[0].entry.id.split('-').at(-1)))-order(Number(b[0].entry.id.split('-').at(-1))):0));
  const roomKey=(room,day,slot)=>[room,day,slot].join('|');
  const blocked=new Map([...catalog.keys()].map(room=>[room,new Set(roomYearSetting_(saved,'blocked|one|'+term+'|'+room)||[])]));
  const result=[];
  for(const job of jobs){
    const additions=new Map();
    for(const {entry} of job)for(const name of entry.teachers)additions.set(name,(additions.get(name)||0)+entry.length);
    const over=[...additions].filter(([name,count])=>(loads.get(name)||0)+count>limits.get(scheduleTeacherKey_(name)))
      .map(([name])=>name+' ('+limits.get(scheduleTeacherKey_(name))+')');
    let issue=job.some(({entry})=>entry.teachers.length!==1)?'No single eligible teacher assigned':
      over.length?'Contact limit: '+over.join(', '):'';
    let compatibleTime=false;
    const choices=[];
    if(!issue)for(const [day,periods] of days)for(const [index,period] of periods.entries()){
      if(job[0].entry.title==='Life Skills'&&(day!==4||period.id!=='p1'))continue;
      const spans=job.map(({entry})=>scheduleSpan_(periods,period.id,entry.length));
      if(spans.some(span=>!span.length))continue;
      const keys=job.flatMap(({entry},i)=>scheduleBusyKeys_(entry,day,spans[i]));
      if(keys.some(key=>occupied.has(key))||new Set(keys).size!==keys.length)continue;
      compatibleTime=true;
      const rooms=[];
      const chooseRoom=i=>{
        if(i===job.length)return true;
        const {entry}=job[i];
        for(const room of job[i].rooms){
          const placed={...entry,roomId:room};
          if(room&&spans[i].some(block=>blocked.get(room)?.has(day+':'+block.id)||
            (roomBookings.get(roomKey(room,day,block.id))||[]).some(other=>scheduleRoomConflict_(placed,other))))continue;
          if(rooms.some((selected,j)=>selected===room&&scheduleRoomConflict_(placed,{...job[j].entry,roomId:selected})))continue;
          rooms.push(room);
          if(chooseRoom(i+1))return true;
          rooms.pop();
        }
        return false;
      };
      if(!chooseRoom(0))continue;
      const baselineCost=job.reduce((sum,item)=>sum+(item.baseline===day*8+index?0:2),0);
      const repeats=job.reduce((sum,{entry})=>sum+(placementCount.get([entry.title,...entry.groups,day].join('|'))||0),0);
      choices.push({day,period,spans,keys,rooms,score:baselineCost+repeats*4+(variant?order(day*60+index)/2**32:0)});
    }
    choices.sort((a,b)=>a.score-b.score);
    const choice=choices[0];
    if(!choice){
      issue=issue||(!job.every(x=>x.rooms.length)||compatibleTime?'No verified room fits or is available':'No common teacher/class slot');
      result.push(...job.map(({entry})=>({...entry,issue})));
      continue;
    }
    choice.keys.forEach(key=>occupied.add(key));
    for(const [name,count] of additions)loads.set(name,(loads.get(name)||0)+count);
    job.forEach(({entry},index)=>{
      const roomId=choice.rooms[index],placed={...entry,roomId,day:choice.day,start:choice.period.id,
        locked:entry.title==='Life Skills'};
      const countKey=[entry.title,...entry.groups,choice.day].join('|');
      placementCount.set(countKey,(placementCount.get(countKey)||0)+1);
      for(const block of choice.spans[index]){
        const key=roomKey(roomId,choice.day,block.id);
        const bookings=roomBookings.get(key)||[];
        bookings.push(placed);
        roomBookings.set(key,bookings);
      }
      if(roomId==='gym-published')placed.issue='PE resource and High School availability unconfirmed';
      if(!roomId)placed.issue='Room unconfirmed';
      result.push(placed);
    });
  }
  return repairContingencyTimetable_(jobs,result,days,blocked,limits);
}

function repairContingencyTimetable_(jobs, entries, days, blocked, limits) {
  const byId=new Map(entries.map(entry=>[entry.id,entry]));
  const placed=new Map(), occupancy=new Map(), weekly=new Map();
  const slotKey=(room,day,slot)=>[room,day,slot].join('|');
  const add=(job,choice)=>{
    if(!choice)return;
    placed.set(job,choice);
    for(const key of choice.keys)occupancy.set(key,job);
  };
  const remove=job=>{
    const choice=placed.get(job);
    if(choice)for(const key of choice.keys)occupancy.delete(key);
    placed.delete(job);
    return choice;
  };
  const candidates=(job,only)=>{
    const options=[];
    for(const [day,periods] of days)for(const period of periods){
      if(job[0].entry.title==='Life Skills'&&(day!==4||period.id!=='p1'))continue;
      if(only&&(day!==only.day||period.id!==only.start))continue;
      const spans=job.map(({entry})=>scheduleSpan_(periods,period.id,entry.length));
      if(spans.some(span=>!span.length))continue;
      const resources=job.flatMap(({entry},i)=>scheduleBusyKeys_(entry,day,spans[i]));
      if(new Set(resources).size!==resources.length)continue;
      const pick=(i,rooms)=>{
        if(i===job.length){
          const keys=new Set(resources);
          rooms.forEach((room,j)=>{
            if(!room||room==='gym-published')return;
            for(const block of spans[j]){
              keys.add('room|'+slotKey(room,day,block.id));
            }
          });
          options.push({day,start:period.id,rooms,keys:[...keys]});
          return;
        }
        const choices=only?[byId.get(job[i].entry.id).roomId]:job[i].rooms;
        for(const room of choices){
          if(room&&spans[i].some(block=>blocked.get(room)?.has(day+':'+block.id)))continue;
          if(rooms.some((picked,j)=>picked===room&&scheduleRoomConflict_({...job[i].entry,roomId:room},{...job[j].entry,roomId:picked})))continue;
          pick(i+1,[...rooms,room]);
        }
      };
      pick(0,[]);
    }
    return options;
  };
  for(const job of jobs){
    const first=byId.get(job[0].entry.id);
    if(first.day===null)continue;
    add(job,candidates(job,first)[0]);
    for(const {entry} of job)for(const name of entry.teachers)weekly.set(name,(weekly.get(name)||0)+entry.length);
  }
  const cache=new Map();
  const optionsFor=job=>{
    if(!cache.has(job))cache.set(job,candidates(job));
    return cache.get(job);
  };
  const missing=jobs.filter(job=>!placed.has(job)&&job.every(({entry})=>entry.teachers.length===1));
  for(const job of missing){
    const needs=new Map();
    for(const {entry} of job)for(const name of entry.teachers)needs.set(name,(needs.get(name)||0)+entry.length);
    if([...needs].some(([name,length])=>(weekly.get(name)||0)+length>limits.get(scheduleTeacherKey_(name))))continue;
    const trail=[];
    const change=(target,choice)=>{trail.push([target,remove(target)]);add(target,choice);};
    const undo=point=>{
      while(trail.length>point){const [target,choice]=trail.pop();remove(target);add(target,choice);}
    };
    let budget=360;
    const fit=(target,protectedJobs,depth)=>{
      if(--budget<0)return false;
      const choices=optionsFor(target).map(choice=>({choice,blockers:[...new Set(choice.keys.map(key=>occupancy.get(key)).filter(Boolean))]}))
        .filter(({blockers})=>blockers.length<=Math.min(depth,2)&&!blockers.some(blocker=>protectedJobs.has(blocker)));
      choices.sort((a,b)=>a.blockers.length-b.blockers.length);
      for(const {choice,blockers} of choices){
        if(budget<0)return false;
        const point=trail.length;
        blockers.forEach(blocker=>change(blocker,null));
        change(target,choice);
        const nextProtected=new Set([...protectedJobs,target]);
        if(blockers.every(blocker=>fit(blocker,nextProtected,depth-1)))return true;
        undo(point);
      }
      return false;
    };
    if(fit(job,new Set(),5))for(const [name,length] of needs)weekly.set(name,(weekly.get(name)||0)+length);
  }
  return jobs.flatMap(job=>{
    const choice=placed.get(job);
    return job.map(({entry},i)=>{
      if(!choice)return byId.get(entry.id);
      const roomId=choice.rooms[i],placedEntry={...entry,roomId,day:choice.day,start:choice.start,
        locked:entry.title==='Life Skills'};
      if(roomId==='gym-published')placedEntry.issue='PE resource and High School availability unconfirmed';
      if(!roomId)placedEntry.issue='Room unconfirmed';
      return placedEntry;
    });
  });
}

function scheduleContingencyRooms_(saved) {
  const catalog=new Map(defaultRooms_().map(room=>[room.id,room]));
  for(const [key,value] of Object.entries(saved))if(key.startsWith('ROOM-resource|')){
    const room=JSON.parse(value);
    catalog.set(room.id,{...catalog.get(room.id),...room});
  }
  return {catalog};
}

function buildMasterSemesterOne(revision) {
  const year=2026, term='S1';
  const draft=getScheduleDraft(year,term);
  if(draft.revision!==revision)throw new Error('The draft changed elsewhere. Reopen Timetable and try again.');
  const saved = PropertiesService.getScriptProperties().getProperties();
  const state = schoolYearState_(year,saved);
  const sections = state.semesters[term];
  const entries=masterSemesterOne_(draft.setup).map(entry => {
    const section = sections.find(item => item.label === entry.title);
    return section ? relabelLegacyPlanningEntry_(entry,section,state,saved,year,term) : entry;
  });
  const signature=entry=>JSON.stringify([entry.planningSource?.title || entry.title,entry.day,entry.start,entry.length,
    [...entry.groups].sort(),entry.teachers.map(scheduleTeacherKey_).sort()]);
  const published=new Set(entries.map(signature));
  const existing=new Map(draft.entries.map(entry=>[signature(entry),entry]));
  const extras=draft.entries.filter(entry=>!published.has(signature(entry)));
  const matched=entries.map(entry=>{
    const prior=existing.get(signature(entry));
    return prior?{...entry,id:prior.id,locked:prior.locked}:entry;
  });
  const result=saveScheduleDraft(year,term,{revision,setup:draft.setup,entries:[...matched,...extras]});
  return {...result,masterEntries:matched.length,retainedEntries:extras.length};
}

const MASTER_S1_DUTIES = [["Subject Leader","A. Rasool, Jameela",0,"m19"],["Student Activity/Program Coordinator","A. Rasool, Jameela",1,"m19"],["Subject Leader","A. Rasool, Jameela",16,"m19"],["Arabic Reading Challenge","A. Rasool, Jameela",17,"m19"],["Student Activity/Program Coordinator","A. Rasool, Jameela",19,"m19"],["Subject Leader","A. Rasool, Jameela",28,"m19"],["Student Activity/Program Coordinator","A. Rasool, Jameela",29,"m19"],["Subject Leader","A. Rasool, Jameela",33,"m19"],["Subject Leader","A. Rasool, Jameela",36,"m19"],["Math Coordinator","Merabi, Khaled",1,"admin141"],["Math Coordinator","Merabi, Khaled",2,"admin141"],["Subject Leader","Merabi, Khaled",3,"m1"],["Data Analysis - Admin","Merabi, Khaled",4,"admin141"],["Math Coordinator","Merabi, Khaled",8,"admin141"],["Data Analysis - Admin","Merabi, Khaled",9,"admin141"],["Subject Leader","Merabi, Khaled",10,"m1"],["Data Analysis - Admin","Merabi, Khaled",16,"admin141"],["Math Coordinator","Merabi, Khaled",18,"admin141"],["Subject Leader","Merabi, Khaled",19,"m1"],["Math Coordinator","Merabi, Khaled",25,"admin141"],["Subject Leader","Merabi, Khaled",27,"m1"],["Math Coordinator","Merabi, Khaled",34,"admin141"],["Subject Leader","Merabi, Khaled",36,"m1"],["Data Analysis - Admin","Merabi, Khaled",37,"admin141"],["Subject Leader","Chaaban, Layal",0,"m7"],["Subject Leader","Chaaban, Layal",10,"m7"],["Subject Leader","Chaaban, Layal",16,"m7"],["Subject Leader","Chaaban, Layal",24,"m7"],["Subject Leader","Chaaban, Layal",37,"m7"],["RAIL","Kilani, Fatima",8,""],["RAIL","Kilani, Fatima",38,""],["Common Planning Time","Kilani, Farah",33,""],["Common Planning Time","Kilani, Farah",35,""],["Common Planning Time","Domingues, Filipa",33,""],["Common Planning Time","Domingues, Filipa",35,""],["Subject Leader","Pearson, Amy Louise",3,"m10"],["Subject Leader","Pearson, Amy Louise",10,"m10"],["Subject Leader","Pearson, Amy Louise",19,"m10"],["Subject Leader","Pearson, Amy Louise",27,"m10"],["Subject Leader","Pearson, Amy Louise",34,"m10"]];

function masterSemesterOne_(setup) {
  const [names, subjects, timetable]=PUBLISHED_TIMETABLE;
  const periods=new Map(setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day)]));
  const make=(title,type,people,groups,roomId,slot,id)=> {
    const day=Math.floor(slot/8), start=periods.get(day)?.[slot%8]?.id;
    return {id,title,type,teachers:people,groups,roomId,day:start?day:null,start:start||null,
      length:1,preference:'any',locked:false};
  };
  const room21=new Set(timetable.S1.filter(([grade,,subject])=>grade===8&&
    ['Arabic Social Studies','Islamic Studies'].includes(subjects[subject]))
    .flatMap(([grade,group,subject])=>PUBLISHED_GROUP_SLOTS[['S1',subjects[subject],grade,group].join('|')]||[]));
  const entries=timetable.S1.flatMap(([grade,group,index,teacher],row)=>{
    if(!grade)return [];
    const subject=subjects[index],key=['S1',subject,grade,group].join('|');
    const lane={'Drama':'A','Music':'B','Maths Enriched':'A','Maths Essential':'B'}[subject]||'';
    const label='Grade '+grade+' '+coverGradeGroup_(subject,{name:group,grade})+lane;
    const blocks=[];
    for(const slot of [...(PUBLISHED_GROUP_SLOTS[key]||[])].sort((a,b)=>a-b)){
      const room=subject==='Arabic Social Studies'&&grade<8&&room21.has(slot)?'':
        subject==='Life Skills'&&grade===8&&group==='4'?'m21':PUBLISHED_ROOM_ASSIGNMENTS[key]||'';
      const entry=make(subject,'class',[iqraDisplayName_(names[teacher])],[label],room,slot,'master-s1-'+row+'-'+slot);
      if(entry.day===null)throw new Error('The bell schedule has no slot for '+subject+' · '+label+'.');
      const previous=blocks.at(-1),dayPeriods=periods.get(entry.day);
      const span=previous?.day===entry.day&&previous.roomId===room?
        scheduleSpan_(dayPeriods,previous.start,previous.length+1):[];
      if(span.length&&span.at(-1).id===entry.start)previous.length++;
      else blocks.push(entry);
    }
    return blocks;
  });
  for (const [index,[title,teacher,slot,room]] of MASTER_S1_DUTIES.entries()) {
    const parallel = title==='Common Planning Time' && entries.find(entry=>entry.title===title&&
      entry.day===Math.floor(slot/8)&&entry.start===periods.get(entry.day)?.[slot%8]?.id);
    if(parallel){parallel.teachers.push(teacher);continue;}
    entries.push(make(title,title==='Common Planning Time'?'planning':'meeting',[teacher],[],room,slot,'master-s1-duty-'+index));
  }
  return entries;
}



// Teacher Cover workflow and shared cover workbook.

function analyseDraftSetupRules_(draft){
  const setup=draft.setup||{}, rules=normalizeTimetableRules_(setup.rules,setup).filter(rule=>rule.mode!=='flexible');
  const days=new Map(setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day)]));
  const placed=new Map(), checks=[];
  const result=(rule,penalty,reference,status=penalty?'miss':'pass')=>checks.push({
    mode:rule.mode,kind:rule.kind,weight:rule.weight,reference,status,penalty,detail:timetableRuleLabel_(rule)
  });
  for(const entry of draft.entries){
    if(entry.day==null)continue;
    const slots=days.get(entry.day)||[], index=slots.findIndex(slot=>slot.id===entry.start);
    if(index<0||!Number.isInteger(entry.length)||entry.length<1||index+entry.length>slots.length)continue;
    const entrySpan=slots.slice(index,index+entry.length), list=placed.get(entry.day)||[];
    list.push({entry,span:entrySpan,final:entrySpan.at(-1)===slots.at(-1)});placed.set(entry.day,list);
  }
  const entries=[...placed.values()].flat();
  for(const rule of rules){
    const matched=entries.filter(item=>timetableRuleMatches_(rule,item.entry));
    if(!matched.length){result(rule,0,timetableRuleLabel_(rule),'unverified');continue;}
    if(rule.kind==='pattern'){
      const groups=new Map();
      for(const item of matched)for(const group of item.entry.groups){
        const list=groups.get(group)||[];list.push(item);groups.set(group,list);
      }
      for(const [group,rows] of groups){
        const singles=rows.filter(item=>item.span.length===1).length;
        const doubles=rows.filter(item=>item.span.length===2&&(!rule.across||item.span[0].run!==item.span[1].run)).length;
        result(rule,Math.abs(rule.singles-singles)+Math.abs(rule.doubles-doubles)+rows.filter(item=>item.span.length>2).length,group);
      }
      continue;
    }
    for(const item of matched){
      const {entry,span}=item, day=entry.day;
      const remaining=new Map(placed);
      remaining.set(day,placed.get(day).filter(other=>other!==item));
      const cost=timetableRuleCost_(rule,entry,day,days.get(day),span,remaining,setup);
      result(rule,cost,entry.title+' · '+(entry.groups.join(', ')||entry.teachers.join(', '))+' · '+SCHEDULE_DAYS[day]+' '+entry.start.toUpperCase());
    }
  }
  const hard=checks.filter(row=>row.mode==='locked'||row.mode==='required');
  const preferences=checks.filter(row=>row.mode==='preferred');
  return {hard,preferences,penalty:preferences.reduce((n,row)=>n+row.penalty*row.weight,0)};
}

function checkTimetableSetupRuleOptions(options){
  requireSchoolPlannerEditor_();
  if(!Array.isArray(options)||!options.length||options.length>3||options.some(pair=>!Array.isArray(pair)||!pair.length||pair.length>2||
    pair.some(draft=>!draft?.setup||!Array.isArray(draft.entries)||draft.entries.length>1000)))
    throw new Error('Choose up to three timetable options to analyse.');
  return options.map(pair=>pair.map(analyseDraftSetupRules_));
}
function timetableClassRules_(rules,policy,subjects){
  if(!policy)return rules;
  const core=new Set(policy.coreSubjects);
  return [...rules.filter(rule=>!(rule.kind==='slot'&&rule.subject==='Life Skills')&&
    !(rule.kind==='pattern'&&core.has(rule.subject?.toLowerCase()))),
    {kind:'slot',mode:'locked',subject:'Life Skills',day:policy.lifeDay,slot:policy.lifeSlot},
    ...subjects.filter(course=>core.has(course.label.toLowerCase())).map(course=>
      ({kind:'pattern',mode:'required',subject:course.label,singles:4,doubles:1,across:true}))];
}

function scheduleGroupKey_(subject,label){
    subject=subject.trim().toLowerCase().replace(/^visual arts$/,'visual art');
    label=label.trim().toLowerCase().replace(/\s*\+\s*/g,' + ');
    if(/^(drama|music|maths essential|maths enriched|tech|design\/digital technology|social studies english|english social studies)$/.test(subject))
      label=label.replace(/(\d)[ab](?=\s*\+|$)/g,'$1');
    return subject+'|'+label;
}
function timetableLinkLane_(course,group){
  const subject=course.id.toLowerCase();
  if(subject==='pe')return ['pe',group.label.match(/[AB]$/i)?.[0]?.toUpperCase()];
  if(/^visual arts?$/.test(subject)&&group.grade>6)return ['art',group.label.match(/[AB]$/i)?.[0]?.toUpperCase()];
  if(Number(group.grade)===8&&/^maths (essential|enriched)$/.test(subject))return ['maths',subject.endsWith('enriched')?'A':'B'];
  if(['music','drama'].includes(subject))return ['music-drama',subject==='drama'?'A':'B'];
  if(['tech','design/digital technology','english social studies','social studies english'].includes(subject))
    return ['tech-social-studies',subject.includes('studies')?'A':'B'];
  return [];
}
function mathsLinksFromClasses_(catalog){
  const members=label=>label.replace(/^Grade \d+ /i,'').split(/\s*\+\s*/).map(value=>value.replace(/[AB]$/i,''));
  const subjects=catalog.subjects||[];
  const enriched=subjects.find(course=>course.id==='Maths Enriched')?.groups||[];
  const essential=subjects.find(course=>course.id==='Maths Essential')?.groups||[];
  return Object.fromEntries(enriched.map(group=>[group.label,essential.filter(other=>other.grade===group.grade&&
    other.periods===group.periods&&members(other.label).every(section=>members(group.label).includes(section)))
    .map(other=>other.label).sort()]));
}
function bundlePreparedLessons_(records,mathsLinks,scheduleId){
  const cohorts=record=>record.entry.groups.flatMap(group=>{
    const match=group.match(/^(Grade \d+) (\d+[AB]?(?:\s*\+\s*\d+[AB]?)*)$/i);
    return match?match[2].split(/\s*\+\s*/).map(section=>match[1]+' '+section.replace(/[AB]$/i,'')):[];
  });
  const buckets=new Map(), ready=[],blocked=[];
  const explicit=Boolean(mathsLinks);
  const maths=explicit?records.filter(record=>record.family==='maths'):[];
  const used=new Set();
  const selected=Object.values(mathsLinks||{}).flat();
  for(const record of maths.filter(item=>item.lane==='A')){
    const partners=mathsLinks[record.entry.groups[0]]||[];
    if(!partners.length||partners.some(label=>selected.filter(item=>item===label).length!==1))continue;
    const matches=partners.map(label=>maths.find(other=>other.lane==='B'&&other.entry.groups[0]===label&&
      other.weekIndex===record.weekIndex&&other.entry.length===record.entry.length));
    const cohortGroups=matches.flatMap(other=>other?cohorts(other).map(group=>group+'A'):[]);
    if(matches.some(other=>!other)||!cohortGroups.length)continue;
    const linkId=scheduleId();
    ready.push({...record.entry,linkId,cohortGroups},...matches.map(other=>({...other.entry,linkId})));
    [record,...matches].forEach(item=>used.add(item));
  }
  blocked.push(...maths.filter(record=>!used.has(record)).map(record=>record.entry));
  for(const record of records){
    if(explicit&&record.family==='maths')continue;
    const key=[record.family,record.weekIndex,record.entry.length].join('|');
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push({...record,cohorts:cohorts(record)});
  }
  for(const bucket of buckets.values()){
    while(bucket.length){
      const component=[bucket.shift()];
      for(let i=0;i<component.length;i++){
        for(let j=bucket.length-1;j>=0;j--){
          if(bucket[j].lane===component[i].lane||!bucket[j].cohorts.some(group=>component[i].cohorts.includes(group)))continue;
          component.push(...bucket.splice(j,1));
        }
      }
      const coverage=new Map();
      for(const record of component)for(const group of record.cohorts){
        if(!coverage.has(group))coverage.set(group,[]);
        coverage.get(group).push(record.lane);
      }
      if(!coverage.size||[...coverage.values()].some(lanes=>lanes.length!==2||!lanes.includes('A')||!lanes.includes('B'))){
        blocked.push(...component.map(record=>record.entry));
        continue;
      }
      const linkId=scheduleId();
      ready.push(...component.map(({entry,lane})=>({...entry,linkId,groups:entry.groups.map(group=>
        group.replace(/(\d)[AB]?(?=\s*\+|$)/gi,'$1'+lane))})));
    }
  }
  return {ready,blocked};
}
function timetablePreparedLessons_(draft,scheduleId){
  const occupiedIds=new Set(draft.entries.flatMap(entry=>[entry.id,entry.linkId]).filter(Boolean));
  const nextId=()=>{
    for(let attempt=0;attempt<=occupiedIds.size;attempt++){
      const id=scheduleId();
      if(id&&!occupiedIds.has(id)){occupiedIds.add(id);return id;}
    }
    throw Error('Cannot allocate a unique timetable lesson or link ID. No lessons were queued.');
  };
  const {subjects,teachers,rooms}=draft.catalog;
  const names=new Map(teachers.filter(person=>!person.deleted).map(person=>[person.id,person.name]));
  const roomById=new Map(rooms.map(room=>[room.id,room]));
  const pending=[], linkedPending=[], skipped=new Map();
  const explicitLinks=draft.setup.subjectLinks||[];
  const explicitMembers=new Map(), explicitQueue=new Map();
  const groupKey=(subject,group)=>scheduleGroupKey_(subject,group);
  for(const link of explicitLinks)for(const member of link.members){
    const key=groupKey(member.subject,member.group);
    explicitMembers.set(key,(explicitMembers.get(key)||0)+1);
  }
  let roomsToCheck=0;
  const rotationSections=new Map();
  for(const course of subjects)for(const group of course.groups){
    const [family,lane]=timetableLinkLane_(course,group);
    if(family!=='tech-social-studies'||!group.periods)continue;
    const key=group.label.replace(/(\d)[AB]$/i,'$1');
    if(!rotationSections.has(key))rotationSections.set(key,new Set());
    rotationSections.get(key).add(lane);
  }
  const counts=new Map();
  const ids=new Map(subjects.flatMap(course=>[[course.id.toLowerCase(),course.id],[course.label.toLowerCase(),course.id]]));
  for(const entry of draft.entries.filter(item=>item.type==='class'))for(const group of entry.groups){
    const key=scheduleGroupKey_(ids.get(entry.title.toLowerCase())||entry.title,group);
    counts.set(key,(counts.get(key)||0)+entry.length);
  }
  for(const course of subjects)for(const group of course.groups){
    const missing=group.periods-(counts.get(scheduleGroupKey_(course.id,group.label))||0);
    if(missing<=0)continue;
    const assigned=group.assigned.map(id=>names.get(id)).filter(Boolean);
    const departmentRooms=/^pe$/i.test(course.id);
    const room=roomById.get(group.room);
    const approvedRooms=(group.roomPattern||[]).map(id=>roomById.get(id));
    const suitable=resource=>resource?.teaching!==false&&
      !(group.seats!=null&&resource?.capacity!=null&&group.seats>resource.capacity);
    const linked=['PE','Drama','Music','Maths Essential','Maths Enriched','English Social Studies','Design/Digital Technology',
      'Social Studies English','Life Skills','Tech'].includes(course.id)||
      (course.id==='Visual Art'&&group.grade>6)||/\d[ab]$/i.test(group.label);
    const [family,lane]=timetableLinkLane_(course,group);
    const member=groupKey(course.label,group.label), explicitlyLinked=explicitMembers.has(member);
    const wholeRotation=family==='tech-social-studies'&&rotationSections.get(group.label.replace(/(\d)[AB]$/i,'$1'))?.size===1;
    const autoLink=family&&lane&&!wholeRotation&&draft.setup.linkFamilies?.includes(family);
    const fixed=(draft.setup.rules||[]).some(rule=>rule.kind==='slot'&&rule.mode==='locked'&&rule.subject===course.label);
    const reason=linked&&!explicitlyLinked&&!autoLink&&!fixed&&!wholeRotation?
      (course.id==='Life Skills'?'Life Skills needs a locked time in Lesson Timing':'split or rotation periods without a link'):assigned.length!==1?'periods needing a teacher in Classes':
      (!departmentRooms&&(!suitable(room)||approvedRooms.some(resource=>!resource||!suitable(resource))))?
        'periods needing a suitable teaching room':'';
    if(reason){
      skipped.set(reason,(skipped.get(reason)||0)+missing);
      continue;
    }
    const provisional=!departmentRooms&&(!room||room.capacity==null||group.seats==null);
    const pattern=(draft.setup.rules||[]).filter(rule=>rule.kind==='pattern'&&rule.mode!=='flexible'&&
      rule.subject===course.label&&(!rule.grade||rule.grade===String(group.grade))&&
      (!rule.group||rule.group===group.label)&&(!rule.teacher||assigned.includes(rule.teacher)))
      .sort((a,b)=>Number(b.mode==='required')-Number(a.mode==='required')||
        Number(Boolean(b.group))-Number(Boolean(a.group))||Number(Boolean(b.grade))-Number(Boolean(a.grade)))[0];
    const existing=draft.entries.filter(entry=>entry.type==='class'&&
      entry.groups.some(label=>scheduleGroupKey_(entry.title,label)===scheduleGroupKey_(course.id,group.label)));
    const doubles=Math.max(0,(pattern?.doubles||0)-existing.filter(entry=>entry.length===2).length);
    const singles=Math.max(0,(pattern?.singles||0)-existing.filter(entry=>entry.length===1).length);
    if(pattern?.mode==='required'&&doubles*2+singles!==missing){
      const reason='periods whose singles and doubles do not match Classes or existing lessons';
      skipped.set(reason,(skipped.get(reason)||0)+missing);
      continue;
    }
    const availableDoubles=Math.min(doubles,Math.floor(missing/2));
    const lengths=[...Array(availableDoubles).fill(2),...Array(missing-2*availableDoubles).fill(1)];
    let offset=group.periods-missing;
    for(const [weekIndex,length] of lengths.entries()){
      const approved=departmentRooms?null:group.roomPattern?.slice(offset,offset+length);
      offset+=length;
      if(approved?.length&&approved.some(id=>id!==approved[0])){
        const reason='periods with a double that has two different room defaults';
        skipped.set(reason,(skipped.get(reason)||0)+length);
        continue;
      }
      const entry={id:nextId(),title:course.label,type:'class',teachers:assigned,groups:[group.label],
        roomId:departmentRooms?'':approved?.[0]||room?.id||'',day:null,start:null,length,locked:false,preference:'any'};
      if(explicitlyLinked){
        if(!explicitQueue.has(member))explicitQueue.set(member,[]);
        explicitQueue.get(member).push({entry,provisional});
      }else if(autoLink)linkedPending.push({family,lane,weekIndex,entry,provisional});
      else{
        pending.push(entry);
        if(provisional)roomsToCheck+=length;
      }
    }
  }
  const {ready,blocked}=bundlePreparedLessons_(linkedPending,draft.setup.mathsLinks??mathsLinksFromClasses_(draft.catalog),nextId);
  const used=new Set();
  for(const link of explicitLinks){
    const keys=link.members.map(member=>groupKey(member.subject,member.group));
    const queues=keys.map(key=>explicitQueue.get(key)||[]);
    if(keys.length<2||link.splitClass&&keys.length!==2||keys.some(key=>explicitMembers.get(key)!==1)||!queues[0].length||
      queues.some(queue=>queue.length!==queues[0].length||queue.some(({entry},index)=>entry.length!==queues[0][index].entry.length)))continue;
    for(const index of queues[0].keys()){
      const linkId=nextId();
      for(const [side,queue] of queues.entries()){
        const {entry,provisional}=queue[index];
        pending.push({...entry,linkId,...(link.splitClass?
          {cohortGroups:[link.splitClass+(side===0?'A':'B')],splitRoomRequired:!/^pe$/i.test(entry.title)}:{})});
        if(provisional)roomsToCheck+=entry.length;
        used.add(entry.id);
      }
    }
  }
  blocked.push(...[...explicitQueue.values()].flat().filter(({entry})=>!used.has(entry.id)).map(({entry})=>entry));
  pending.push(...ready);
  const unconfirmed=new Set(linkedPending.filter(record=>record.provisional).map(record=>record.entry.id));
  roomsToCheck+=ready.filter(entry=>unconfirmed.has(entry.id)).reduce((sum,entry)=>sum+entry.length,0);
  if(blocked.length)skipped.set('linked periods without a matching half, shared group or duration',
    blocked.reduce((sum,entry)=>sum+entry.length,0));
  return {pending,skipped,roomsToCheck,blocked};
}
function timetableHardPolicy_(saved,year,term){
  const file=saved[['SCHEDULE-hard-policy',year,term].join('|')];
  return file?JSON.parse(DriveApp.getFileById(file).getBlob().getDataAsString()):null;
}

function timetablePolicyClassKey_(entry){
  const title=String(entry.title).trim().toLowerCase().replace(/^visual arts$/,'visual art')
    .replace(/^english social studies$/,'social studies english').replace(/^tech$/,'design/digital technology');
  const groups=entry.groups.map(label=>{
    const normalized=label.toLowerCase().trim().replace(/^grade 0/,'grade ').replace(/\s*\+\s*/g,'+');
    return /^(maths essential|maths enriched|drama|music)$/.test(title)?
      normalized.replace(/[ab](?=\+|$)/g,''):normalized;
  }).sort();
  return JSON.stringify([title,groups,entry.teachers.map(scheduleTeacherKey_).sort()]);
}

function timetablePolicyInventory_(entries){
  const classes={}, linked={};
  const courses=entries.filter(entry=>entry.type==='class');
  const bundles=new Map();
  for(const entry of courses){
    const key=timetablePolicyClassKey_(entry);
    const row=classes[key]||(classes[key]={periods:0,rooms:[]});
    row.periods+=entry.length;
    if(!row.rooms.includes(entry.roomId||''))row.rooms.push(entry.roomId||'');
    if(entry.linkId){
      if(!bundles.has(entry.linkId))bundles.set(entry.linkId,[]);
      bundles.get(entry.linkId).push([key,entry.length]);
    }
  }
  for(const group of bundles.values()){
    const key=JSON.stringify(group.map(row=>row[0]).sort());
    linked[key]=(linked[key]||0)+Math.min(...group.map(row=>row[1]));
  }
  return {classes,linked};
}

function timetablePolicyExpectedClasses_(catalog){
  const names=new Map(catalog.teachers.map(person=>[person.id,person.name]));
  return timetablePolicyInventory_(catalog.subjects.flatMap(course=>course.groups.filter(group=>group.periods>0)
    .map(group=>({title:course.label,type:'class',groups:[group.label],teachers:group.assigned.map(id=>names.get(id)||id),
      length:group.periods,roomId:group.room||''})))).classes;
}

function timetableSplitFamily_(subject,group){
  if(/^(music|drama)$/.test(subject))return 'music-drama';
  if(subject==='pe')return 'pe';
  if(subject==='visual art'&&/^grade [78] /.test(group))return 'art';
  return '';
}

function timetablePolicyInputIssues_(draft,policy,catalog){
  const issues=[];
  const calendar=setup=>JSON.stringify([setup.weekStart,setup.start,setup.end,setup.blocks,setup.days],
    (key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?
      Object.fromEntries(Object.keys(value).sort().map(field=>[field,value[field]])):value);
  if(calendar(draft.setup)!==calendar(policy.bells))issues.push('The build must use the approved bell schedule.');
  const expected=timetablePolicyExpectedClasses_(catalog);
  const actual=timetablePolicyInventory_(draft.entries);
  for(const key of new Set([...Object.keys(expected),...Object.keys(actual.classes)])){
    const target=expected[key]?.periods||0, count=actual.classes[key]?.periods||0;
    const [subject,groups]=JSON.parse(key);
    if(target!==count)issues.push(subject+' · '+groups.join(', ')+' has '+count+' of '+target+' required periods with the assigned staff.');
    if(subject!=='pe'&&actual.classes[key]&&(!policy.rooms[key]||
      actual.classes[key].rooms.some(room=>!room||!policy.rooms[key].includes(room))))
      issues.push(subject+' · '+groups.join(', ')+' needs an approved room.');
  }
  for(const key of new Set([...Object.keys(policy.linked),...Object.keys(actual.linked)])){
    const members=JSON.parse(key).map(item=>JSON.parse(item));
    if(members.every(([subject,groups])=>groups.length===1&&timetableSplitFamily_(subject,groups[0])))continue;
    const queued=actual.linked[key]||0, required=policy.linked[key]||0;
    if(queued===required)continue;
    const label=JSON.parse(key).map(item=>JSON.parse(item).slice(0,2).flat().join(' ')).join(' / ');
    issues.push(label+' has '+queued+' linked periods queued and '+required+' required.');
  }
  const splitPeriods=new Map(), splitBlocks=new Map();
  const splitKey=(subject,group)=>{
    const family=timetableSplitFamily_(subject,group);
    return family?family+' · '+group.replace(/[ab]$/,''):'';
  };
  for(const [key,record] of Object.entries(expected)){
    const [subject,groups]=JSON.parse(key), group=groups.length===1&&splitKey(subject,groups[0]);
    if(group){const periods=splitPeriods.get(group)||[];periods.push(record.periods);splitPeriods.set(group,periods);}
  }
  for(const entry of draft.entries.filter(row=>row.type==='class')){
    const [subject,groups]=JSON.parse(timetablePolicyClassKey_(entry));
    if(groups.length!==1||!splitKey(subject,groups[0]))continue;
    const block=entry.linkId||entry.id, rows=splitBlocks.get(block)||[];
    rows.push({entry,subject,group:groups[0],key:splitKey(subject,groups[0])});splitBlocks.set(block,rows);
  }
  const paired=new Map();
  for(const rows of splitBlocks.values()){
    const [first,second]=rows;
    if(rows.length!==2||first.key!==second.key||first.entry.length!==second.entry.length||
      new Set(rows.flatMap(({entry})=>entry.teachers.map(scheduleTeacherKey_))).size!==2||
      (first.key.startsWith('music-drama')?first.subject===second.subject:first.group===second.group)){
      issues.push(first.key+' must be paired as one block with two different teachers.');continue;
    }
    paired.set(first.key,(paired.get(first.key)||0)+first.entry.length);
  }
  for(const [key,periods] of splitPeriods){
    const queued=paired.get(key)||0;
    if(periods.length!==2||periods.some(required=>required!==queued))
      issues.push(key+' has '+queued+' paired periods queued against Classes ('+periods.join(' / ')+').');
  }
  return issues;
}

function timetablePolicyMeetingKey_(entry){
  return JSON.stringify([entry.id,entry.title,entry.type,entry.day,entry.start,entry.length,entry.roomId||'',
    entry.teachers.map(scheduleTeacherKey_).sort()]);
}

function timetablePolicyOutputIssues_(draft,policy,catalog){
  const issues=timetablePolicyInputIssues_(draft,policy,catalog), meetings=draft.entries.filter(entry=>entry.type!=='class');
  const actual=new Set(meetings.map(timetablePolicyMeetingKey_));
  for(const entry of policy.meetings)if(!actual.has(timetablePolicyMeetingKey_(entry)))
    issues.push('Fixed commitment missing or moved: '+entry.title+'.');
  if(meetings.some(entry=>{
    if(entry.day!==policy.lifeDay)return false;
    const day=draft.setup.days.find(item=>item.weekday===entry.day);
    return day&&scheduleSpan_(schedulePeriods_(draft.setup,day),entry.start,entry.length,true)
      .some(slot=>slot.id===policy.lifeSlot);
  }))
    issues.push('The Life Skills slot cannot contain a meeting or planning period.');
  const courses=draft.entries.filter(entry=>entry.type==='class');
  const life=courses.filter(entry=>entry.title==='Life Skills');
  if(life.length!==policy.lifeGroups||life.some(entry=>entry.day!==policy.lifeDay||entry.start!==policy.lifeSlot||!entry.locked))
    issues.push('Every Life Skills group must be locked to the approved slot.');
  if(courses.some(entry=>entry.day===null))issues.push('Place every required lesson before treating this build as complete.');
  const days=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  const rooms=new Map(catalog.rooms.map(room=>[room.id,room]));
  const leaderIds=new Set(catalog.leaders), leader=new Set(catalog.teachers.filter(person=>leaderIds.has(person.id))
    .map(person=>scheduleTeacherKey_(person.name)));
  const accounting={...draft.setup,contactResponsibilities:policy.contactResponsibilities,subjectLeaderContact:false,
    excludedResponsibilities:policy.excludedResponsibilities||[]};
  const daily=new Map(), contact=new Map(), work=new Map();
  const patterns=new Map(), linked=new Map(), booked=new Set(), roomBookings=new Map();
  const tally=(map,key,amount)=>map.set(key,(map.get(key)||0)+amount);
  for(const entry of draft.entries){
    if(entry.day===null)continue;
    const slots=days.get(entry.day)||[];
    const span=scheduleSpan_(slots,entry.start,entry.length,timetableAllowsBreak_(draft.setup.rules||[],entry));
    if(!span.length){issues.push(entry.title+' does not fit the school day.');continue;}
    for(const key of scheduleBusyKeys_(entry,entry.day,span)){
      if(booked.has(key))issues.push('Teacher or class clash: '+entry.title+'.');
      booked.add(key);
    }
    for(const slot of span)if(entry.roomId){
      const key=[entry.day,slot.id,entry.roomId].join('|'), previous=roomBookings.get(key)||[];
      if(previous.some(other=>scheduleRoomConflict_(entry,other)))issues.push('Room clash: '+entry.title+'.');
      previous.push(entry);roomBookings.set(key,previous);
    }
    for(const name of entry.teachers){
      const teacher=scheduleTeacherKey_(name);
      if(entry.type==='class')tally(daily,teacher+'|'+entry.day,entry.length);
      if(timetableContact_(accounting,entry))tally(contact,teacher,entry.length);
      if(timetableWork_(accounting,entry))tally(work,teacher,entry.length);
    }
    if(entry.type!=='class')continue;
    const classKey=timetablePolicyClassKey_(entry), [subject,groups]=JSON.parse(classKey);
    const room=rooms.get(entry.roomId), seats=policy.seats[classKey];
    if(subject!=='pe'&&(!room||room.teaching===false||seats!=null&&room.capacity!=null&&seats>room.capacity))
      issues.push('Unsuitable room: '+entry.title+' · '+groups.join(', ')+'.');
    if(policy.coreSubjects.includes(subject)){
      const counts=patterns.get(classKey)||[0,0,0];
      counts[entry.length===1?0:entry.length===2?1:2]++;
      patterns.set(classKey,counts);
    }
    if(entry.linkId){
      const rows=linked.get(entry.linkId)||[];
      rows.push(entry);linked.set(entry.linkId,rows);
    }
  }
  for(const rows of linked.values())if(rows.length<2||rows.some(row=>
    row.day!==rows[0].day||row.start!==rows[0].start||row.length!==rows[0].length))
    issues.push('Linked lessons must stay together: '+rows[0].title+'.');
  for(const [key,counts] of patterns){
    const [subject,groups]=JSON.parse(key);
    if(counts[0]!==4||counts[1]!==1||counts[2])
      issues.push(subject+' · '+groups.join(', ')+' needs four singles and one double.');
  }
  for(const [key,amount] of daily)if(amount>policy.dailyCap)issues.push(key+' exceeds the daily taught limit.');
  for(const [key,amount] of contact)if(amount>(leader.has(key)?policy.leaderContactCap:policy.weeklyContactCap))
    issues.push(key+' exceeds the weekly contact limit.');
  for(const [key,amount] of work)if(leader.has(key)&&amount>policy.leaderWorkCap)
    issues.push(key+' exceeds the weekly subject leader work limit.');
  return [...new Set(issues)];
}

function timetableApplyHardPolicy_(draft,policy){
  const rules=(draft.setup.rules||[]).filter(rule=>!(rule.kind==='slot'&&rule.subject==='Life Skills')&&
    !(rule.kind==='room'&&/^pe$/i.test(rule.subject))&&
    !(rule.kind==='avoid-slot'&&rule.mode==='required'&&String(rule.grade)==='8'&&rule.day==null&&
      !rule.teacher&&!rule.group&&policy.mathsSubjects.includes(rule.subject)&&policy.afterMathsSlots.includes(rule.slot)));
  rules.push({kind:'slot',mode:'locked',subject:'Life Skills',day:policy.lifeDay,slot:policy.lifeSlot});
  rules.push({kind:'daily-teaching',mode:'required',amount:policy.dailyCap});
  rules.push({kind:'weekly-contact',mode:'required',role:'teacher',amount:policy.weeklyContactCap});
  rules.push({kind:'weekly-contact',mode:'required',role:'leader',amount:policy.leaderContactCap});
  rules.push({kind:'weekly-work',mode:'required',role:'leader',amount:policy.leaderWorkCap});
  return {...draft,setup:{...draft.setup,subjectLeaderContact:false,contactResponsibilities:policy.contactResponsibilities,
    rules:normalizeTimetableRules_(rules,draft.setup)},
    entries:[...draft.entries.filter(entry=>entry.type==='class').map(entry=>/^pe$/i.test(entry.title)?
      {...entry,roomId:'',splitRoomRequired:false}:entry),...policy.meetings.map(entry=>({...entry,locked:true}))]};
}

function timetableCoreByPeriod_(draft,coreSubjects){
  const subjects=new Set(coreSubjects.map(title=>title.toLowerCase()));
  const days=new Map(draft.setup.days.map(day=>[day.weekday,schedulePeriods_(draft.setup,day)]));
  const totals=[];
  for(const [day,slots] of days){
    const covered=slots.map(()=>new Map());
    for(const entry of draft.entries.filter(row=>row.day===day&&row.type==='class')){
      const start=slots.findIndex(slot=>slot.id===entry.start);
      if(start<0)continue;
      const core=subjects.has(entry.title.toLowerCase());
      const halves=scheduleResources_(entry).filter(resource=>/^group:grade \d+ \d+[ab]$/.test(resource));
      for(const coverage of covered.slice(start,start+entry.length))
        for(const half of halves)if(core||!coverage.has(half))coverage.set(half,core?entry.title:'');
    }
    covered.forEach((coverage,index)=>{
      const tally=totals[index]||(totals[index]={period:index+1,core:0,total:0,subjects:{}});
      tally.total+=coverage.size/2;
      for(const title of coverage.values())if(title){
        tally.core+=0.5;
        const subject=/^Maths (Essential|Enriched)$/i.test(title)?'Maths':title;
        tally.subjects[subject]=(tally.subjects[subject]||0)+0.5;
      }
    });
  }
  return totals;
}
/* MiniSat JavaScript build from logic-solver 2.0.1. Vendored output.
Copyright (c) 2003-2006 Niklas Een and Niklas Sorensson.
Copyright (c) 2007-2010 Niklas Sorensson.
The MIT License (MIT)

Copyright (c) 2015 Meteor Development Group

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


The compiled heap is set to 256 MiB for the joint timetable model.
*/
const timetableMiniSatCore_=(()=>{
var C_MINISAT;
// This file is generated by the meteor/minisat repo.
// See that repo's README for instructions for building it.
C_MINISAT=(function(heapBytes){var module={};var require=(function(){});var process={argv:["node","minisat"],on:(function(){}),stdout:{write:(function(str){console.log("MINISAT-out:",str.replace(/\n$/,""))})},stderr:{write:(function(str){console.log("MINISAT-err:",str.replace(/\n$/,""))})}};var window=0;var Module;if(!Module)Module=(typeof Module!=="undefined"?Module:null)||{};var moduleOverrides={};for(var key in Module){if(Module.hasOwnProperty(key)){moduleOverrides[key]=Module[key]}}var ENVIRONMENT_IS_NODE=typeof process==="object"&&typeof require==="function";var ENVIRONMENT_IS_WEB=typeof window==="object";var ENVIRONMENT_IS_WORKER=typeof importScripts==="function";var ENVIRONMENT_IS_SHELL=!ENVIRONMENT_IS_WEB&&!ENVIRONMENT_IS_NODE&&!ENVIRONMENT_IS_WORKER;if(ENVIRONMENT_IS_NODE){if(!Module["print"])Module["print"]=function print(x){process["stdout"].write(x+"\n")};if(!Module["printErr"])Module["printErr"]=function printErr(x){process["stderr"].write(x+"\n")};var nodeFS=require("fs");var nodePath=require("path");Module["read"]=function read(filename,binary){filename=nodePath["normalize"](filename);var ret=nodeFS["readFileSync"](filename);if(!ret&&filename!=nodePath["resolve"](filename)){filename=path.join(__dirname,"..","src",filename);ret=nodeFS["readFileSync"](filename)}if(ret&&!binary)ret=ret.toString();return ret};Module["readBinary"]=function readBinary(filename){return Module["read"](filename,true)};Module["load"]=function load(f){globalEval(read(f))};if(process["argv"].length>1){Module["thisProgram"]=process["argv"][1].replace(/\\/g,"/")}else{Module["thisProgram"]="unknown-program"}Module["arguments"]=process["argv"].slice(2);if(typeof module!=="undefined"){module["exports"]=Module}process["on"]("uncaughtException",(function(ex){if(!(ex instanceof ExitStatus)){throw ex}}))}else if(ENVIRONMENT_IS_SHELL){if(!Module["print"])Module["print"]=print;if(typeof printErr!="undefined")Module["printErr"]=printErr;if(typeof read!="undefined"){Module["read"]=read}else{Module["read"]=function read(){throw"no read() available (jsc?)"}}Module["readBinary"]=function readBinary(f){if(typeof readbuffer==="function"){return new Uint8Array(readbuffer(f))}var data=read(f,"binary");assert(typeof data==="object");return data};if(typeof scriptArgs!="undefined"){Module["arguments"]=scriptArgs}else if(typeof arguments!="undefined"){Module["arguments"]=arguments}this["Module"]=Module}else if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){Module["read"]=function read(url){var xhr=new XMLHttpRequest;xhr.open("GET",url,false);xhr.send(null);return xhr.responseText};if(typeof arguments!="undefined"){Module["arguments"]=arguments}if(typeof console!=="undefined"){if(!Module["print"])Module["print"]=function print(x){console.log(x)};if(!Module["printErr"])Module["printErr"]=function printErr(x){console.log(x)}}else{var TRY_USE_DUMP=false;if(!Module["print"])Module["print"]=TRY_USE_DUMP&&typeof dump!=="undefined"?(function(x){dump(x)}):(function(x){})}if(ENVIRONMENT_IS_WEB){window["Module"]=Module}else{Module["load"]=importScripts}}else{throw"Unknown runtime environment. Where are we?"}function globalEval(x){eval.call(null,x)}if(!Module["load"]&&Module["read"]){Module["load"]=function load(f){globalEval(Module["read"](f))}}if(!Module["print"]){Module["print"]=(function(){})}if(!Module["printErr"]){Module["printErr"]=Module["print"]}if(!Module["arguments"]){Module["arguments"]=[]}if(!Module["thisProgram"]){Module["thisProgram"]="./this.program"}Module.print=Module["print"];Module.printErr=Module["printErr"];Module["preRun"]=[];Module["postRun"]=[];for(var key in moduleOverrides){if(moduleOverrides.hasOwnProperty(key)){Module[key]=moduleOverrides[key]}}var Runtime={setTempRet0:(function(value){tempRet0=value}),getTempRet0:(function(){return tempRet0}),stackSave:(function(){return STACKTOP}),stackRestore:(function(stackTop){STACKTOP=stackTop}),getNativeTypeSize:(function(type){switch(type){case"i1":case"i8":return 1;case"i16":return 2;case"i32":return 4;case"i64":return 8;case"float":return 4;case"double":return 8;default:{if(type[type.length-1]==="*"){return Runtime.QUANTUM_SIZE}else if(type[0]==="i"){var bits=parseInt(type.substr(1));assert(bits%8===0);return bits/8}else{return 0}}}}),getNativeFieldSize:(function(type){return Math.max(Runtime.getNativeTypeSize(type),Runtime.QUANTUM_SIZE)}),STACK_ALIGN:16,getAlignSize:(function(type,size,vararg){if(!vararg&&(type=="i64"||type=="double"))return 8;if(!type)return Math.min(size,8);return Math.min(size||(type?Runtime.getNativeFieldSize(type):0),Runtime.QUANTUM_SIZE)}),dynCall:(function(sig,ptr,args){if(args&&args.length){if(!args.splice)args=Array.prototype.slice.call(args);args.splice(0,0,ptr);return Module["dynCall_"+sig].apply(null,args)}else{return Module["dynCall_"+sig].call(null,ptr)}}),functionPointers:[],addFunction:(function(func){for(var i=0;i<Runtime.functionPointers.length;i++){if(!Runtime.functionPointers[i]){Runtime.functionPointers[i]=func;return 2*(1+i)}}throw"Finished up all reserved function pointers. Use a higher value for RESERVED_FUNCTION_POINTERS."}),removeFunction:(function(index){Runtime.functionPointers[(index-2)/2]=null}),getAsmConst:(function(code,numArgs){if(!Runtime.asmConstCache)Runtime.asmConstCache={};var func=Runtime.asmConstCache[code];if(func)return func;var args=[];for(var i=0;i<numArgs;i++){args.push(String.fromCharCode(36)+i)}var source=Pointer_stringify(code);if(source[0]==='"'){if(source.indexOf('"',1)===source.length-1){source=source.substr(1,source.length-2)}else{abort("invalid EM_ASM input |"+source+"|. Please use EM_ASM(..code..) (no quotes) or EM_ASM({ ..code($0).. }, input) (to input values)")}}try{var evalled=eval("(function(Module, FS) { return function("+args.join(",")+"){ "+source+" } })")(Module,typeof FS!=="undefined"?FS:null)}catch(e){Module.printErr("error in executing inline EM_ASM code: "+e+" on: \n\n"+source+"\n\nwith args |"+args+"| (make sure to use the right one out of EM_ASM, EM_ASM_ARGS, etc.)");throw e}return Runtime.asmConstCache[code]=evalled}),warnOnce:(function(text){if(!Runtime.warnOnce.shown)Runtime.warnOnce.shown={};if(!Runtime.warnOnce.shown[text]){Runtime.warnOnce.shown[text]=1;Module.printErr(text)}}),funcWrappers:{},getFuncWrapper:(function(func,sig){assert(sig);if(!Runtime.funcWrappers[sig]){Runtime.funcWrappers[sig]={}}var sigCache=Runtime.funcWrappers[sig];if(!sigCache[func]){sigCache[func]=function dynCall_wrapper(){return Runtime.dynCall(sig,func,arguments)}}return sigCache[func]}),UTF8Processor:(function(){var buffer=[];var needed=0;this.processCChar=(function(code){code=code&255;if(buffer.length==0){if((code&128)==0){return String.fromCharCode(code)}buffer.push(code);if((code&224)==192){needed=1}else if((code&240)==224){needed=2}else{needed=3}return""}if(needed){buffer.push(code);needed--;if(needed>0)return""}var c1=buffer[0];var c2=buffer[1];var c3=buffer[2];var c4=buffer[3];var ret;if(buffer.length==2){ret=String.fromCharCode((c1&31)<<6|c2&63)}else if(buffer.length==3){ret=String.fromCharCode((c1&15)<<12|(c2&63)<<6|c3&63)}else{var codePoint=(c1&7)<<18|(c2&63)<<12|(c3&63)<<6|c4&63;ret=String.fromCharCode(((codePoint-65536)/1024|0)+55296,(codePoint-65536)%1024+56320)}buffer.length=0;return ret});this.processJSString=function processJSString(string){string=unescape(encodeURIComponent(string));var ret=[];for(var i=0;i<string.length;i++){ret.push(string.charCodeAt(i))}return ret}}),getCompilerSetting:(function(name){throw"You must build with -s RETAIN_COMPILER_SETTINGS=1 for Runtime.getCompilerSetting or emscripten_get_compiler_setting to work"}),stackAlloc:(function(size){var ret=STACKTOP;STACKTOP=STACKTOP+size|0;STACKTOP=STACKTOP+15&-16;return ret}),staticAlloc:(function(size){var ret=STATICTOP;STATICTOP=STATICTOP+size|0;STATICTOP=STATICTOP+15&-16;return ret}),dynamicAlloc:(function(size){var ret=DYNAMICTOP;DYNAMICTOP=DYNAMICTOP+size|0;DYNAMICTOP=DYNAMICTOP+15&-16;if(DYNAMICTOP>=TOTAL_MEMORY)enlargeMemory();return ret}),alignMemory:(function(size,quantum){var ret=size=Math.ceil(size/(quantum?quantum:16))*(quantum?quantum:16);return ret}),makeBigInt:(function(low,high,unsigned){var ret=unsigned?+(low>>>0)+ +(high>>>0)*+4294967296:+(low>>>0)+ +(high|0)*+4294967296;return ret}),GLOBAL_BASE:8,QUANTUM_SIZE:4,__dummy__:0};Module["Runtime"]=Runtime;var __THREW__=0;var ABORT=false;var EXITSTATUS=0;var undef=0;var tempValue,tempInt,tempBigInt,tempInt2,tempBigInt2,tempPair,tempBigIntI,tempBigIntR,tempBigIntS,tempBigIntP,tempBigIntD,tempDouble,tempFloat;var tempI64,tempI64b;var tempRet0,tempRet1,tempRet2,tempRet3,tempRet4,tempRet5,tempRet6,tempRet7,tempRet8,tempRet9;function assert(condition,text){if(!condition){abort("Assertion failed: "+text)}}var globalScope=this;function getCFunc(ident){var func=Module["_"+ident];if(!func){try{func=eval("_"+ident)}catch(e){}}assert(func,"Cannot call unknown function "+ident+" (perhaps LLVM optimizations or closure removed it?)");return func}var cwrap,ccall;((function(){var JSfuncs={"stackSave":(function(){Runtime.stackSave()}),"stackRestore":(function(){Runtime.stackRestore()}),"arrayToC":(function(arr){var ret=Runtime.stackAlloc(arr.length);writeArrayToMemory(arr,ret);return ret}),"stringToC":(function(str){var ret=0;if(str!==null&&str!==undefined&&str!==0){ret=Runtime.stackAlloc((str.length<<2)+1);writeStringToMemory(str,ret)}return ret})};var toC={"string":JSfuncs["stringToC"],"array":JSfuncs["arrayToC"]};ccall=function ccallFunc(ident,returnType,argTypes,args){var func=getCFunc(ident);var cArgs=[];var stack=0;if(args){for(var i=0;i<args.length;i++){var converter=toC[argTypes[i]];if(converter){if(stack===0)stack=Runtime.stackSave();cArgs[i]=converter(args[i])}else{cArgs[i]=args[i]}}}var ret=func.apply(null,cArgs);if(returnType==="string")ret=Pointer_stringify(ret);if(stack!==0)Runtime.stackRestore(stack);return ret};var sourceRegex=/^function\s*\(([^)]*)\)\s*{\s*([^*]*?)[\s;]*(?:return\s*(.*?)[;\s]*)?}$/;function parseJSFunc(jsfunc){var parsed=jsfunc.toString().match(sourceRegex).slice(1);return{arguments:parsed[0],body:parsed[1],returnValue:parsed[2]}}var JSsource={};for(var fun in JSfuncs){if(JSfuncs.hasOwnProperty(fun)){JSsource[fun]=parseJSFunc(JSfuncs[fun])}}cwrap=function cwrap(ident,returnType,argTypes){argTypes=argTypes||[];var cfunc=getCFunc(ident);var numericArgs=argTypes.every((function(type){return type==="number"}));var numericRet=returnType!=="string";if(numericRet&&numericArgs){return cfunc}var argNames=argTypes.map((function(x,i){return"$"+i}));var funcstr="(function("+argNames.join(",")+") {";var nargs=argTypes.length;if(!numericArgs){funcstr+="var stack = "+JSsource["stackSave"].body+";";for(var i=0;i<nargs;i++){var arg=argNames[i],type=argTypes[i];if(type==="number")continue;var convertCode=JSsource[type+"ToC"];funcstr+="var "+convertCode.arguments+" = "+arg+";";funcstr+=convertCode.body+";";funcstr+=arg+"="+convertCode.returnValue+";"}}var cfuncname=parseJSFunc((function(){return cfunc})).returnValue;funcstr+="var ret = "+cfuncname+"("+argNames.join(",")+");";if(!numericRet){var strgfy=parseJSFunc((function(){return Pointer_stringify})).returnValue;funcstr+="ret = "+strgfy+"(ret);"}if(!numericArgs){funcstr+=JSsource["stackRestore"].body.replace("()","(stack)")+";"}funcstr+="return ret})";return eval(funcstr)}}))();Module["cwrap"]=cwrap;Module["ccall"]=ccall;function setValue(ptr,value,type,noSafe){type=type||"i8";if(type.charAt(type.length-1)==="*")type="i32";switch(type){case"i1":HEAP8[ptr>>0]=value;break;case"i8":HEAP8[ptr>>0]=value;break;case"i16":HEAP16[ptr>>1]=value;break;case"i32":HEAP32[ptr>>2]=value;break;case"i64":tempI64=[value>>>0,(tempDouble=value,+Math_abs(tempDouble)>=+1?tempDouble>+0?(Math_min(+Math_floor(tempDouble/+4294967296),+4294967295)|0)>>>0:~~+Math_ceil((tempDouble- +(~~tempDouble>>>0))/+4294967296)>>>0:0)],HEAP32[ptr>>2]=tempI64[0],HEAP32[ptr+4>>2]=tempI64[1];break;case"float":HEAPF32[ptr>>2]=value;break;case"double":HEAPF64[ptr>>3]=value;break;default:abort("invalid type for setValue: "+type)}}Module["setValue"]=setValue;function getValue(ptr,type,noSafe){type=type||"i8";if(type.charAt(type.length-1)==="*")type="i32";switch(type){case"i1":return HEAP8[ptr>>0];case"i8":return HEAP8[ptr>>0];case"i16":return HEAP16[ptr>>1];case"i32":return HEAP32[ptr>>2];case"i64":return HEAP32[ptr>>2];case"float":return HEAPF32[ptr>>2];case"double":return HEAPF64[ptr>>3];default:abort("invalid type for setValue: "+type)}return null}Module["getValue"]=getValue;var ALLOC_NORMAL=0;var ALLOC_STACK=1;var ALLOC_STATIC=2;var ALLOC_DYNAMIC=3;var ALLOC_NONE=4;Module["ALLOC_NORMAL"]=ALLOC_NORMAL;Module["ALLOC_STACK"]=ALLOC_STACK;Module["ALLOC_STATIC"]=ALLOC_STATIC;Module["ALLOC_DYNAMIC"]=ALLOC_DYNAMIC;Module["ALLOC_NONE"]=ALLOC_NONE;function allocate(slab,types,allocator,ptr){var zeroinit,size;if(typeof slab==="number"){zeroinit=true;size=slab}else{zeroinit=false;size=slab.length}var singleType=typeof types==="string"?types:null;var ret;if(allocator==ALLOC_NONE){ret=ptr}else{ret=[_malloc,Runtime.stackAlloc,Runtime.staticAlloc,Runtime.dynamicAlloc][allocator===undefined?ALLOC_STATIC:allocator](Math.max(size,singleType?1:types.length))}if(zeroinit){var ptr=ret,stop;assert((ret&3)==0);stop=ret+(size&~3);for(;ptr<stop;ptr+=4){HEAP32[ptr>>2]=0}stop=ret+size;while(ptr<stop){HEAP8[ptr++>>0]=0}return ret}if(singleType==="i8"){if(slab.subarray||slab.slice){HEAPU8.set(slab,ret)}else{HEAPU8.set(new Uint8Array(slab),ret)}return ret}var i=0,type,typeSize,previousType;while(i<size){var curr=slab[i];if(typeof curr==="function"){curr=Runtime.getFunctionIndex(curr)}type=singleType||types[i];if(type===0){i++;continue}if(type=="i64")type="i32";setValue(ret+i,curr,type);if(previousType!==type){typeSize=Runtime.getNativeTypeSize(type);previousType=type}i+=typeSize}return ret}Module["allocate"]=allocate;function Pointer_stringify(ptr,length){if(length===0||!ptr)return"";var hasUtf=false;var t;var i=0;while(1){t=HEAPU8[ptr+i>>0];if(t>=128)hasUtf=true;else if(t==0&&!length)break;i++;if(length&&i==length)break}if(!length)length=i;var ret="";if(!hasUtf){var MAX_CHUNK=1024;var curr;while(length>0){curr=String.fromCharCode.apply(String,HEAPU8.subarray(ptr,ptr+Math.min(length,MAX_CHUNK)));ret=ret?ret+curr:curr;ptr+=MAX_CHUNK;length-=MAX_CHUNK}return ret}var utf8=new Runtime.UTF8Processor;for(i=0;i<length;i++){t=HEAPU8[ptr+i>>0];ret+=utf8.processCChar(t)}return ret}Module["Pointer_stringify"]=Pointer_stringify;function UTF16ToString(ptr){var i=0;var str="";while(1){var codeUnit=HEAP16[ptr+i*2>>1];if(codeUnit==0)return str;++i;str+=String.fromCharCode(codeUnit)}}Module["UTF16ToString"]=UTF16ToString;function stringToUTF16(str,outPtr){for(var i=0;i<str.length;++i){var codeUnit=str.charCodeAt(i);HEAP16[outPtr+i*2>>1]=codeUnit}HEAP16[outPtr+str.length*2>>1]=0}Module["stringToUTF16"]=stringToUTF16;function UTF32ToString(ptr){var i=0;var str="";while(1){var utf32=HEAP32[ptr+i*4>>2];if(utf32==0)return str;++i;if(utf32>=65536){var ch=utf32-65536;str+=String.fromCharCode(55296|ch>>10,56320|ch&1023)}else{str+=String.fromCharCode(utf32)}}}Module["UTF32ToString"]=UTF32ToString;function stringToUTF32(str,outPtr){var iChar=0;for(var iCodeUnit=0;iCodeUnit<str.length;++iCodeUnit){var codeUnit=str.charCodeAt(iCodeUnit);if(codeUnit>=55296&&codeUnit<=57343){var trailSurrogate=str.charCodeAt(++iCodeUnit);codeUnit=65536+((codeUnit&1023)<<10)|trailSurrogate&1023}HEAP32[outPtr+iChar*4>>2]=codeUnit;++iChar}HEAP32[outPtr+iChar*4>>2]=0}Module["stringToUTF32"]=stringToUTF32;function demangle(func){var hasLibcxxabi=!!Module["___cxa_demangle"];if(hasLibcxxabi){try{var buf=_malloc(func.length);writeStringToMemory(func.substr(1),buf);var status=_malloc(4);var ret=Module["___cxa_demangle"](buf,0,0,status);if(getValue(status,"i32")===0&&ret){return Pointer_stringify(ret)}}catch(e){}finally{if(buf)_free(buf);if(status)_free(status);if(ret)_free(ret)}}var i=3;var basicTypes={"v":"void","b":"bool","c":"char","s":"short","i":"int","l":"long","f":"float","d":"double","w":"wchar_t","a":"signed char","h":"unsigned char","t":"unsigned short","j":"unsigned int","m":"unsigned long","x":"long long","y":"unsigned long long","z":"..."};var subs=[];var first=true;function dump(x){if(x)Module.print(x);Module.print(func);var pre="";for(var a=0;a<i;a++)pre+=" ";Module.print(pre+"^")}function parseNested(){i++;if(func[i]==="K")i++;var parts=[];while(func[i]!=="E"){if(func[i]==="S"){i++;var next=func.indexOf("_",i);var num=func.substring(i,next)||0;parts.push(subs[num]||"?");i=next+1;continue}if(func[i]==="C"){parts.push(parts[parts.length-1]);i+=2;continue}var size=parseInt(func.substr(i));var pre=size.toString().length;if(!size||!pre){i--;break}var curr=func.substr(i+pre,size);parts.push(curr);subs.push(curr);i+=pre+size}i++;return parts}function parse(rawList,limit,allowVoid){limit=limit||Infinity;var ret="",list=[];function flushList(){return"("+list.join(", ")+")"}var name;if(func[i]==="N"){name=parseNested().join("::");limit--;if(limit===0)return rawList?[name]:name}else{if(func[i]==="K"||first&&func[i]==="L")i++;var size=parseInt(func.substr(i));if(size){var pre=size.toString().length;name=func.substr(i+pre,size);i+=pre+size}}first=false;if(func[i]==="I"){i++;var iList=parse(true);var iRet=parse(true,1,true);ret+=iRet[0]+" "+name+"<"+iList.join(", ")+">"}else{ret=name}paramLoop:while(i<func.length&&limit-->0){var c=func[i++];if(c in basicTypes){list.push(basicTypes[c])}else{switch(c){case"P":list.push(parse(true,1,true)[0]+"*");break;case"R":list.push(parse(true,1,true)[0]+"&");break;case"L":{i++;var end=func.indexOf("E",i);var size=end-i;list.push(func.substr(i,size));i+=size+2;break};case"A":{var size=parseInt(func.substr(i));i+=size.toString().length;if(func[i]!=="_")throw"?";i++;list.push(parse(true,1,true)[0]+" ["+size+"]");break};case"E":break paramLoop;default:ret+="?"+c;break paramLoop}}}if(!allowVoid&&list.length===1&&list[0]==="void")list=[];if(rawList){if(ret){list.push(ret+"?")}return list}else{return ret+flushList()}}var parsed=func;try{if(func=="Object._main"||func=="_main"){return"main()"}if(typeof func==="number")func=Pointer_stringify(func);if(func[0]!=="_")return func;if(func[1]!=="_")return func;if(func[2]!=="Z")return func;switch(func[3]){case"n":return"operator new()";case"d":return"operator delete()"}parsed=parse()}catch(e){parsed+="?"}if(parsed.indexOf("?")>=0&&!hasLibcxxabi){Runtime.warnOnce("warning: a problem occurred in builtin C++ name demangling; build with  -s DEMANGLE_SUPPORT=1  to link in libcxxabi demangling")}return parsed}function demangleAll(text){return text.replace(/__Z[\w\d_]+/g,(function(x){var y=demangle(x);return x===y?x:x+" ["+y+"]"}))}function jsStackTrace(){var err=new Error;if(!err.stack){try{throw new Error(0)}catch(e){err=e}if(!err.stack){return"(no stack trace available)"}}return err.stack.toString()}function stackTrace(){return demangleAll(jsStackTrace())}Module["stackTrace"]=stackTrace;var PAGE_SIZE=4096;function alignMemoryPage(x){return x+4095&-4096}var HEAP;var HEAP8,HEAPU8,HEAP16,HEAPU16,HEAP32,HEAPU32,HEAPF32,HEAPF64;var STATIC_BASE=0,STATICTOP=0,staticSealed=false;var STACK_BASE=0,STACKTOP=0,STACK_MAX=0;var DYNAMIC_BASE=0,DYNAMICTOP=0;function enlargeMemory(){abort("Cannot enlarge memory arrays. Either (1) compile with -s TOTAL_MEMORY=X with X higher than the current value "+TOTAL_MEMORY+", (2) compile with ALLOW_MEMORY_GROWTH which adjusts the size at runtime but prevents some optimizations, or (3) set Module.TOTAL_MEMORY before the program runs.")}var TOTAL_STACK=Module["TOTAL_STACK"]||5242880;var TOTAL_MEMORY=Module["TOTAL_MEMORY"]||heapBytes||268435456;var FAST_MEMORY=Module["FAST_MEMORY"]||2097152;var totalMemory=64*1024;while(totalMemory<TOTAL_MEMORY||totalMemory<2*TOTAL_STACK){if(totalMemory<16*1024*1024){totalMemory*=2}else{totalMemory+=16*1024*1024}}if(totalMemory!==TOTAL_MEMORY){Module.printErr("increasing TOTAL_MEMORY to "+totalMemory+" to be compliant with the asm.js spec");TOTAL_MEMORY=totalMemory}assert(typeof Int32Array!=="undefined"&&typeof Float64Array!=="undefined"&&!!(new Int32Array(1))["subarray"]&&!!(new Int32Array(1))["set"],"JS engine does not provide full typed array support");var buffer=new ArrayBuffer(TOTAL_MEMORY);HEAP8=new Int8Array(buffer);HEAP16=new Int16Array(buffer);HEAP32=new Int32Array(buffer);HEAPU8=new Uint8Array(buffer);HEAPU16=new Uint16Array(buffer);HEAPU32=new Uint32Array(buffer);HEAPF32=new Float32Array(buffer);HEAPF64=new Float64Array(buffer);HEAP32[0]=255;assert(HEAPU8[0]===255&&HEAPU8[3]===0,"Typed arrays 2 must be run on a little-endian system");Module["HEAP"]=HEAP;Module["buffer"]=buffer;Module["HEAP8"]=HEAP8;Module["HEAP16"]=HEAP16;Module["HEAP32"]=HEAP32;Module["HEAPU8"]=HEAPU8;Module["HEAPU16"]=HEAPU16;Module["HEAPU32"]=HEAPU32;Module["HEAPF32"]=HEAPF32;Module["HEAPF64"]=HEAPF64;function callRuntimeCallbacks(callbacks){while(callbacks.length>0){var callback=callbacks.shift();if(typeof callback=="function"){callback();continue}var func=callback.func;if(typeof func==="number"){if(callback.arg===undefined){Runtime.dynCall("v",func)}else{Runtime.dynCall("vi",func,[callback.arg])}}else{func(callback.arg===undefined?null:callback.arg)}}}var __ATPRERUN__=[];var __ATINIT__=[];var __ATMAIN__=[];var __ATEXIT__=[];var __ATPOSTRUN__=[];var runtimeInitialized=false;var runtimeExited=false;function preRun(){if(Module["preRun"]){if(typeof Module["preRun"]=="function")Module["preRun"]=[Module["preRun"]];while(Module["preRun"].length){addOnPreRun(Module["preRun"].shift())}}callRuntimeCallbacks(__ATPRERUN__)}function ensureInitRuntime(){if(runtimeInitialized)return;runtimeInitialized=true;callRuntimeCallbacks(__ATINIT__)}function preMain(){callRuntimeCallbacks(__ATMAIN__)}function exitRuntime(){callRuntimeCallbacks(__ATEXIT__);runtimeExited=true}function postRun(){if(Module["postRun"]){if(typeof Module["postRun"]=="function")Module["postRun"]=[Module["postRun"]];while(Module["postRun"].length){addOnPostRun(Module["postRun"].shift())}}callRuntimeCallbacks(__ATPOSTRUN__)}function addOnPreRun(cb){__ATPRERUN__.unshift(cb)}Module["addOnPreRun"]=Module.addOnPreRun=addOnPreRun;function addOnInit(cb){__ATINIT__.unshift(cb)}Module["addOnInit"]=Module.addOnInit=addOnInit;function addOnPreMain(cb){__ATMAIN__.unshift(cb)}Module["addOnPreMain"]=Module.addOnPreMain=addOnPreMain;function addOnExit(cb){__ATEXIT__.unshift(cb)}Module["addOnExit"]=Module.addOnExit=addOnExit;function addOnPostRun(cb){__ATPOSTRUN__.unshift(cb)}Module["addOnPostRun"]=Module.addOnPostRun=addOnPostRun;function intArrayFromString(stringy,dontAddNull,length){var ret=(new Runtime.UTF8Processor).processJSString(stringy);if(length){ret.length=length}if(!dontAddNull){ret.push(0)}return ret}Module["intArrayFromString"]=intArrayFromString;function intArrayToString(array){var ret=[];for(var i=0;i<array.length;i++){var chr=array[i];if(chr>255){chr&=255}ret.push(String.fromCharCode(chr))}return ret.join("")}Module["intArrayToString"]=intArrayToString;function writeStringToMemory(string,buffer,dontAddNull){var array=intArrayFromString(string,dontAddNull);var i=0;while(i<array.length){var chr=array[i];HEAP8[buffer+i>>0]=chr;i=i+1}}Module["writeStringToMemory"]=writeStringToMemory;function writeArrayToMemory(array,buffer){for(var i=0;i<array.length;i++){HEAP8[buffer+i>>0]=array[i]}}Module["writeArrayToMemory"]=writeArrayToMemory;function writeAsciiToMemory(str,buffer,dontAddNull){for(var i=0;i<str.length;i++){HEAP8[buffer+i>>0]=str.charCodeAt(i)}if(!dontAddNull)HEAP8[buffer+str.length>>0]=0}Module["writeAsciiToMemory"]=writeAsciiToMemory;function unSign(value,bits,ignore){if(value>=0){return value}return bits<=32?2*Math.abs(1<<bits-1)+value:Math.pow(2,bits)+value}function reSign(value,bits,ignore){if(value<=0){return value}var half=bits<=32?Math.abs(1<<bits-1):Math.pow(2,bits-1);if(value>=half&&(bits<=32||value>half)){value=-2*half+value}return value}if(!Math["imul"]||Math["imul"](4294967295,5)!==-5)Math["imul"]=function imul(a,b){var ah=a>>>16;var al=a&65535;var bh=b>>>16;var bl=b&65535;return al*bl+(ah*bl+al*bh<<16)|0};Math.imul=Math["imul"];var Math_abs=Math.abs;var Math_cos=Math.cos;var Math_sin=Math.sin;var Math_tan=Math.tan;var Math_acos=Math.acos;var Math_asin=Math.asin;var Math_atan=Math.atan;var Math_atan2=Math.atan2;var Math_exp=Math.exp;var Math_log=Math.log;var Math_sqrt=Math.sqrt;var Math_ceil=Math.ceil;var Math_floor=Math.floor;var Math_pow=Math.pow;var Math_imul=Math.imul;var Math_fround=Math.fround;var Math_min=Math.min;var runDependencies=0;var runDependencyWatcher=null;var dependenciesFulfilled=null;function addRunDependency(id){runDependencies++;if(Module["monitorRunDependencies"]){Module["monitorRunDependencies"](runDependencies)}}Module["addRunDependency"]=addRunDependency;function removeRunDependency(id){runDependencies--;if(Module["monitorRunDependencies"]){Module["monitorRunDependencies"](runDependencies)}if(runDependencies==0){if(runDependencyWatcher!==null){clearInterval(runDependencyWatcher);runDependencyWatcher=null}if(dependenciesFulfilled){var callback=dependenciesFulfilled;dependenciesFulfilled=null;callback()}}}Module["removeRunDependency"]=removeRunDependency;Module["preloadedImages"]={};Module["preloadedAudios"]={};var memoryInitializer=null;STATIC_BASE=8;STATICTOP=STATIC_BASE+5664;__ATINIT__.push({func:(function(){__GLOBAL__I_a()})},{func:(function(){__GLOBAL__I_a127()})});allocate([78,55,77,105,110,105,115,97,116,50,48,79,117,116,79,102,77,101,109,111,114,121,69,120,99,101,112,116,105,111,110,69,0,0,0,0,0,0,0,0,88,18,0,0,8,0,0,0,78,55,77,105,110,105,115,97,116,54,79,112,116,105,111,110,69,0,0,0,0,0,0,0,88,18,0,0,56,0,0,0,10,32,32,32,32,32,32,32,32,37,115,10,0,0,0,0,0,0,0,0,80,0,0,0,1,0,0,0,2,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,200,0,0,0,1,0,0,0,3,0,0,0,1,0,0,0,1,0,0,0,78,55,77,105,110,105,115,97,116,49,48,66,111,111,108,79,112,116,105,111,110,69,0,0,128,18,0,0,176,0,0,0,80,0,0,0,0,0,0,0,32,32,45,37,115,44,32,45,110,111,45,37,115,0,0,0,40,100,101,102,97,117,108,116,58,32,37,115,41,10,0,0,111,110,0,0,0,0,0,0,111,102,102,0,0,0,0,0,110,111,45,0,0,0,0,0,0,0,0,0,64,1,0,0,1,0,0,0,4,0,0,0,2,0,0,0,2,0,0,0,78,55,77,105,110,105,115,97,116,57,73,110,116,79,112,116,105,111,110,69,0,0,0,0,128,18,0,0,40,1,0,0,80,0,0,0,0,0,0,0,32,32,45,37,45,49,50,115,32,61,32,37,45,56,115,32,91,0,0,0,0,0,0,0,105,109,105,110,0,0,0,0,37,52,100,0,0,0,0,0,32,46,46,32,0,0,0,0,105,109,97,120,0,0,0,0,93,32,40,100,101,102,97,117,108,116,58,32,37,100,41,10,0,0,0,0,0,0,0,0,69,82,82,79,82,33,32,118,97,108,117,101,32,60,37,115,62,32,105,115,32,116,111,111,32,108,97,114,103,101,32,102,111,114,32,111,112,116,105,111,110,32,34,37,115,34,46,10,0,0,0,0,0,0,0,0,69,82,82,79,82,33,32,118,97,108,117,101,32,60,37,115,62,32,105,115,32,116,111,111,32,115,109,97,108,108,32,102,111,114,32,111,112,116,105,111,110,32,34,37,115,34,46,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,118,97,114,45,100,101,99,97,121,0,0,0,0,0,0,0,84,104,101,32,118,97,114,105,97,98,108,101,32,97,99,116,105,118,105,116,121,32,100,101,99,97,121,32,102,97,99,116,111,114,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,99,108,97,45,100,101,99,97,121,0,0,0,0,0,0,0,84,104,101,32,99,108,97,117,115,101,32,97,99,116,105,118,105,116,121,32,100,101,99,97,121,32,102,97,99,116,111,114,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,114,110,100,45,102,114,101,113,0,0,0,0,0,0,0,0,84,104,101,32,102,114,101,113,117,101,110,99,121,32,119,105,116,104,32,119,104,105,99,104,32,116,104,101,32,100,101,99,105,115,105,111,110,32,104,101,117,114,105,115,116,105,99,32,116,114,105,101,115,32,116,111,32,99,104,111,111,115,101,32,97,32,114,97,110,100,111,109,32,118,97,114,105,97,98,108,101,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,114,110,100,45,115,101,101,100,0,0,0,0,0,0,0,0,85,115,101,100,32,98,121,32,116,104,101,32,114,97,110,100,111,109,32,118,97,114,105,97,98,108,101,32,115,101,108,101,99,116,105,111,110,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,99,99,109,105,110,45,109,111,100,101,0,0,0,0,0,0,67,111,110,116,114,111,108,115,32,99,111,110,102,108,105,99,116,32,99,108,97,117,115,101,32,109,105,110,105,109,105,122,97,116,105,111,110,32,40,48,61,110,111,110,101,44,32,49,61,98,97,115,105,99,44,32,50,61,100,101,101,112,41,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,112,104,97,115,101,45,115,97,118,105,110,103,0,0,0,0,67,111,110,116,114,111,108,115,32,116,104,101,32,108,101,118,101,108,32,111,102,32,112,104,97,115,101,32,115,97,118,105,110,103,32,40,48,61,110,111,110,101,44,32,49,61,108,105,109,105,116,101,100,44,32,50,61,102,117,108,108,41,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,114,110,100,45,105,110,105,116,0,0,0,0,0,0,0,0,82,97,110,100,111,109,105,122,101,32,116,104,101,32,105,110,105,116,105,97,108,32,97,99,116,105,118,105,116,121,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,108,117,98,121,0,0,0,0,85,115,101,32,116,104,101,32,76,117,98,121,32,114,101,115,116,97,114,116,32,115,101,113,117,101,110,99,101,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,114,102,105,114,115,116,0,0,84,104,101,32,98,97,115,101,32,114,101,115,116,97,114,116,32,105,110,116,101,114,118,97,108,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,114,105,110,99,0,0,0,0,82,101,115,116,97,114,116,32,105,110,116,101,114,118,97,108,32,105,110,99,114,101,97,115,101,32,102,97,99,116,111,114,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,103,99,45,102,114,97,99,0,84,104,101,32,102,114,97,99,116,105,111,110,32,111,102,32,119,97,115,116,101,100,32,109,101,109,111,114,121,32,97,108,108,111,119,101,100,32,98,101,102,111,114,101,32,97,32,103,97,114,98,97,103,101,32,99,111,108,108,101,99,116,105,111,110,32,105,115,32,116,114,105,103,103,101,114,101,100,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,109,105,110,45,108,101,97,114,110,116,115,0,0,0,0,0,77,105,110,105,109,117,109,32,108,101,97,114,110,116,32,99,108,97,117,115,101,32,108,105,109,105,116,0,0,0,0,0,0,0,0,0,192,7,0,0,5,0,0,0,6,0,0,0,7,0,0,0,0,0,0,0,124,32,37,57,100,32,124,32,37,55,100,32,37,56,100,32,37,56,100,32,124,32,37,56,100,32,37,56,100,32,37,54,46,48,102,32,124,32,37,54,46,51,102,32,37,37,32,124,10,0,0,0,0,0,0,0,124,32,32,71,97,114,98,97,103,101,32,99,111,108,108,101,99,116,105,111,110,58,32,32,32,37,49,50,100,32,98,121,116,101,115,32,61,62,32,37,49,50,100,32,98,121,116,101,115,32,32,32,32,32,32,32,32,32,32,32,32,32,124,10,0,0,0,0,0,0,0,0,78,55,77,105,110,105,115,97,116,54,83,111,108,118,101,114,69,0,0,0,0,0,0,0,88,18,0,0,168,7,0,0,60,98,111,111,108,62,0,0,10,32,32,32,32,32,32,32,32,37,115,10,0,0,0,0,60,105,110,116,51,50,62,0,69,82,82,79,82,33,32,118,97,108,117,101,32,60,37,115,62,32,105,115,32,116,111,111,32,108,97,114,103,101,32,102,111,114,32,111,112,116,105,111,110,32,34,37,115,34,46,10,0,0,0,0,0,0,0,0,69,82,82,79,82,33,32,118,97,108,117,101,32,60,37,115,62,32,105,115,32,116,111,111,32,115,109,97,108,108,32,102,111,114,32,111,112,116,105,111,110,32,34,37,115,34,46,10,0,0,0,0,0,0,0,0,67,79,82,69,0,0,0,0,60,100,111,117,98,108,101,62,0,0,0,0,0,0,0,0,0,0,0,0,168,8,0,0,1,0,0,0,8,0,0,0,3,0,0,0,3,0,0,0,78,55,77,105,110,105,115,97,116,49,50,68,111,117,98,108,101,79,112,116,105,111,110,69,0,0,0,0,0,0,0,0,128,18,0,0,136,8,0,0,80,0,0,0,0,0,0,0,32,32,45,37,45,49,50,115,32,61,32,37,45,56,115,32,37,99,37,52,46,50,103,32,46,46,32,37,52,46,50,103,37,99,32,40,100,101,102,97,117,108,116,58,32,37,103,41,10,0,0,0,0,0,0,0,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,91,32,83,101,97,114,99,104,32,83,116,97,116,105,115,116,105,99,115,32,93,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,0,124,32,67,111,110,102,108,105,99,116,115,32,124,32,32,32,32,32,32,32,32,32,32,79,82,73,71,73,78,65,76,32,32,32,32,32,32,32,32,32,124,32,32,32,32,32,32,32,32,32,32,76,69,65,82,78,84,32,32,32,32,32,32,32,32,32,32,124,32,80,114,111,103,114,101,115,115,32,124,0,124,32,32,32,32,32,32,32,32,32,32,32,124,32,32,32,32,86,97,114,115,32,32,67,108,97,117,115,101,115,32,76,105,116,101,114,97,108,115,32,124,32,32,32,32,76,105,109,105,116,32,32,67,108,97,117,115,101,115,32,76,105,116,47,67,108,32,124,32,32,32,32,32,32,32,32,32,32,124,0,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,97,115,121,109,109,0,0,0,83,104,114,105,110,107,32,99,108,97,117,115,101,115,32,98,121,32,97,115,121,109,109,101,116,114,105,99,32,98,114,97,110,99,104,105,110,103,46,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,114,99,104,101,99,107,0,0,67,104,101,99,107,32,105,102,32,97,32,99,108,97,117,115,101,32,105,115,32,97,108,114,101,97,100,121,32,105,109,112,108,105,101,100,46,32,40,99,111,115,116,108,121,41,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,101,108,105,109,0,0,0,0,80,101,114,102,111,114,109,32,118,97,114,105,97,98,108,101,32,101,108,105,109,105,110,97,116,105,111,110,46,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,103,114,111,119,0,0,0,0,65,108,108,111,119,32,97,32,118,97,114,105,97,98,108,101,32,101,108,105,109,105,110,97,116,105,111,110,32,115,116,101,112,32,116,111,32,103,114,111,119,32,98,121,32,97,32,110,117,109,98,101,114,32,111,102,32,99,108,97,117,115,101,115,46,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,99,108,45,108,105,109,0,0,86,97,114,105,97,98,108,101,115,32,97,114,101,32,110,111,116,32,101,108,105,109,105,110,97,116,101,100,32,105,102,32,105,116,32,112,114,111,100,117,99,101,115,32,97,32,114,101,115,111,108,118,101,110,116,32,119,105,116,104,32,97,32,108,101,110,103,116,104,32,97,98,111,118,101,32,116,104,105,115,32,108,105,109,105,116,46,32,45,49,32,109,101,97,110,115,32,110,111,32,108,105,109,105,116,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,115,117,98,45,108,105,109,0,68,111,32,110,111,116,32,99,104,101,99,107,32,105,102,32,115,117,98,115,117,109,112,116,105,111,110,32,97,103,97,105,110,115,116,32,97,32,99,108,97,117,115,101,32,108,97,114,103,101,114,32,116,104,97,110,32,116,104,105,115,46,32,45,49,32,109,101,97,110,115,32,110,111,32,108,105,109,105,116,46,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,115,105,109,112,45,103,99,45,102,114,97,99,0,0,0,0,84,104,101,32,102,114,97,99,116,105,111,110,32,111,102,32,119,97,115,116,101,100,32,109,101,109,111,114,121,32,97,108,108,111,119,101,100,32,98,101,102,111,114,101,32,97,32,103,97,114,98,97,103,101,32,99,111,108,108,101,99,116,105,111,110,32,105,115,32,116,114,105,103,103,101,114,101,100,32,100,117,114,105,110,103,32,115,105,109,112,108,105,102,105,99,97,116,105,111,110,46,0,0,0,0,0,0,0,120,14,0,0,9,0,0,0,10,0,0,0,11,0,0,0,0,0,0,0,115,117,98,115,117,109,112,116,105,111,110,32,108,101,102,116,58,32,37,49,48,100,32,40,37,49,48,100,32,115,117,98,115,117,109,101,100,44,32,37,49,48,100,32,100,101,108,101,116,101,100,32,108,105,116,101,114,97,108,115,41,13,0,0,101,108,105,109,105,110,97,116,105,111,110,32,108,101,102,116,58,32,37,49,48,100,13,0,124,32,32,69,108,105,109,105,110,97,116,101,100,32,99,108,97,117,115,101,115,58,32,32,32,32,32,37,49,48,46,50,102,32,77,98,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,124,10,0,0,0,0,124,32,32,71,97,114,98,97,103,101,32,99,111,108,108,101,99,116,105,111,110,58,32,32,32,37,49,50,100,32,98,121,116,101,115,32,61,62,32,37,49,50,100,32,98,121,116,101,115,32,32,32,32,32,32,32,32,32,32,32,32,32,124,10,0,0,0,0,0,0,0,0,78,55,77,105,110,105,115,97,116,49,48,83,105,109,112,83,111,108,118,101,114,69,0,0,128,18,0,0,96,14,0,0,192,7,0,0,0,0,0,0,60,100,111,117,98,108,101,62,0,0,0,0,0,0,0,0,60,105,110,116,51,50,62,0,83,73,77,80,0,0,0,0,60,98,111,111,108,62,0,0,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,61,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,89,79,33,0,0,0,0,0,2,0,0,0,0,0,0,0,48,15,0,0,0,0,0,0,117,110,99,97,117,103,104,116,0,0,0,0,0,0,0,0,116,101,114,109,105,110,97,116,105,110,103,32,119,105,116,104,32,37,115,32,101,120,99,101,112,116,105,111,110,32,111,102,32,116,121,112,101,32,37,115,58,32,37,115,0,0,0,0,116,101,114,109,105,110,97,116,105,110,103,32,119,105,116,104,32,37,115,32,101,120,99,101,112,116,105,111,110,32,111,102,32,116,121,112,101,32,37,115,0,0,0,0,0,0,0,0,116,101,114,109,105,110,97,116,105,110,103,32,119,105,116,104,32,37,115,32,102,111,114,101,105,103,110,32,101,120,99,101,112,116,105,111,110,0,0,0,116,101,114,109,105,110,97,116,105,110,103,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,112,116,104,114,101,97,100,95,111,110,99,101,32,102,97,105,108,117,114,101,32,105,110,32,95,95,99,120,97,95,103,101,116,95,103,108,111,98,97,108,115,95,102,97,115,116,40,41,0,0,0,0,0,0,0,0,99,97,110,110,111,116,32,99,114,101,97,116,101,32,112,116,104,114,101,97,100,32,107,101,121,32,102,111,114,32,95,95,99,120,97,95,103,101,116,95,103,108,111,98,97,108,115,40,41,0,0,0,0,0,0,0,99,97,110,110,111,116,32,122,101,114,111,32,111,117,116,32,116,104,114,101,97,100,32,118,97,108,117,101,32,102,111,114,32,95,95,99,120,97,95,103,101,116,95,103,108,111,98,97,108,115,40,41,0,0,0,0,0,0,0,0,200,16,0,0,12,0,0,0,13,0,0,0,1,0,0,0,0,0,0,0,115,116,100,58,58,98,97,100,95,97,108,108,111,99,0,0,83,116,57,98,97,100,95,97,108,108,111,99,0,0,0,0,128,18,0,0,184,16,0,0,80,17,0,0,0,0,0,0,116,101,114,109,105,110,97,116,101,95,104,97,110,100,108,101,114,32,117,110,101,120,112,101,99,116,101,100,108,121,32,114,101,116,117,114,110,101,100,0,116,101,114,109,105,110,97,116,101,95,104,97,110,100,108,101,114,32,117,110,101,120,112,101,99,116,101,100,108,121,32,116,104,114,101,119,32,97,110,32,101,120,99,101,112,116,105,111,110,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,83,116,57,101,120,99,101,112,116,105,111,110,0,0,0,0,88,18,0,0,64,17,0,0,83,116,57,116,121,112,101,95,105,110,102,111,0,0,0,0,88,18,0,0,88,17,0,0,78,49,48,95,95,99,120,120,97,98,105,118,49,49,54,95,95,115,104,105,109,95,116,121,112,101,95,105,110,102,111,69,0,0,0,0,0,0,0,0,128,18,0,0,112,17,0,0,104,17,0,0,0,0,0,0,78,49,48,95,95,99,120,120,97,98,105,118,49,49,55,95,95,99,108,97,115,115,95,116,121,112,101,95,105,110,102,111,69,0,0,0,0,0,0,0,128,18,0,0,168,17,0,0,152,17,0,0,0,0,0,0,78,49,48,95,95,99,120,120,97,98,105,118,49,49,57,95,95,112,111,105,110,116,101,114,95,116,121,112,101,95,105,110,102,111,69,0,0,0,0,0,78,49,48,95,95,99,120,120,97,98,105,118,49,49,55,95,95,112,98,97,115,101,95,116,121,112,101,95,105,110,102,111,69,0,0,0,0,0,0,0,128,18,0,0,8,18,0,0,152,17,0,0,0,0,0,0,128,18,0,0,224,17,0,0,48,18,0,0,0,0,0,0,0,0,0,0,208,17,0,0,14,0,0,0,15,0,0,0,16,0,0,0,17,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,200,18,0,0,14,0,0,0,18,0,0,0,16,0,0,0,17,0,0,0,1,0,0,0,2,0,0,0,2,0,0,0,2,0,0,0,78,49,48,95,95,99,120,120,97,98,105,118,49,50,48,95,95,115,105,95,99,108,97,115,115,95,116,121,112,101,95,105,110,102,111,69,0,0,0,0,128,18,0,0,160,18,0,0,208,17,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,0,1,2,3,4,5,6,7,8,9,255,255,255,255,255,255,255,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,255,255,255,255,255,255,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,0,0,0,0,0,0,0,0,1,2,4,7,3,6,5,0,0,0,0,0,0,0,0,105,110,102,105,110,105,116,121,0,0,0,0,0,0,0,0,110,97,110,0,0,0,0,0,95,112,137,0,255,9,47,15,10,0,0,0,100,0,0,0,232,3,0,0,16,39,0,0,160,134,1,0,64,66,15,0,128,150,152,0,0,225,245,5],"i8",ALLOC_NONE,Runtime.GLOBAL_BASE);var tempDoublePtr=Runtime.alignMemory(allocate(12,"i8",ALLOC_STATIC),8);assert(tempDoublePtr%8==0);function copyTempFloat(ptr){HEAP8[tempDoublePtr]=HEAP8[ptr];HEAP8[tempDoublePtr+1]=HEAP8[ptr+1];HEAP8[tempDoublePtr+2]=HEAP8[ptr+2];HEAP8[tempDoublePtr+3]=HEAP8[ptr+3]}function copyTempDouble(ptr){HEAP8[tempDoublePtr]=HEAP8[ptr];HEAP8[tempDoublePtr+1]=HEAP8[ptr+1];HEAP8[tempDoublePtr+2]=HEAP8[ptr+2];HEAP8[tempDoublePtr+3]=HEAP8[ptr+3];HEAP8[tempDoublePtr+4]=HEAP8[ptr+4];HEAP8[tempDoublePtr+5]=HEAP8[ptr+5];HEAP8[tempDoublePtr+6]=HEAP8[ptr+6];HEAP8[tempDoublePtr+7]=HEAP8[ptr+7]}function _atexit(func,arg){__ATEXIT__.unshift({func:func,arg:arg})}function ___cxa_atexit(){return _atexit.apply(null,arguments)}Module["_i64Subtract"]=_i64Subtract;var ___errno_state=0;function ___setErrNo(value){HEAP32[___errno_state>>2]=value;return value}var ERRNO_CODES={EPERM:1,ENOENT:2,ESRCH:3,EINTR:4,EIO:5,ENXIO:6,E2BIG:7,ENOEXEC:8,EBADF:9,ECHILD:10,EAGAIN:11,EWOULDBLOCK:11,ENOMEM:12,EACCES:13,EFAULT:14,ENOTBLK:15,EBUSY:16,EEXIST:17,EXDEV:18,ENODEV:19,ENOTDIR:20,EISDIR:21,EINVAL:22,ENFILE:23,EMFILE:24,ENOTTY:25,ETXTBSY:26,EFBIG:27,ENOSPC:28,ESPIPE:29,EROFS:30,EMLINK:31,EPIPE:32,EDOM:33,ERANGE:34,ENOMSG:42,EIDRM:43,ECHRNG:44,EL2NSYNC:45,EL3HLT:46,EL3RST:47,ELNRNG:48,EUNATCH:49,ENOCSI:50,EL2HLT:51,EDEADLK:35,ENOLCK:37,EBADE:52,EBADR:53,EXFULL:54,ENOANO:55,EBADRQC:56,EBADSLT:57,EDEADLOCK:35,EBFONT:59,ENOSTR:60,ENODATA:61,ETIME:62,ENOSR:63,ENONET:64,ENOPKG:65,EREMOTE:66,ENOLINK:67,EADV:68,ESRMNT:69,ECOMM:70,EPROTO:71,EMULTIHOP:72,EDOTDOT:73,EBADMSG:74,ENOTUNIQ:76,EBADFD:77,EREMCHG:78,ELIBACC:79,ELIBBAD:80,ELIBSCN:81,ELIBMAX:82,ELIBEXEC:83,ENOSYS:38,ENOTEMPTY:39,ENAMETOOLONG:36,ELOOP:40,EOPNOTSUPP:95,EPFNOSUPPORT:96,ECONNRESET:104,ENOBUFS:105,EAFNOSUPPORT:97,EPROTOTYPE:91,ENOTSOCK:88,ENOPROTOOPT:92,ESHUTDOWN:108,ECONNREFUSED:111,EADDRINUSE:98,ECONNABORTED:103,ENETUNREACH:101,ENETDOWN:100,ETIMEDOUT:110,EHOSTDOWN:112,EHOSTUNREACH:113,EINPROGRESS:115,EALREADY:114,EDESTADDRREQ:89,EMSGSIZE:90,EPROTONOSUPPORT:93,ESOCKTNOSUPPORT:94,EADDRNOTAVAIL:99,ENETRESET:102,EISCONN:106,ENOTCONN:107,ETOOMANYREFS:109,EUSERS:87,EDQUOT:122,ESTALE:116,ENOTSUP:95,ENOMEDIUM:123,EILSEQ:84,EOVERFLOW:75,ECANCELED:125,ENOTRECOVERABLE:131,EOWNERDEAD:130,ESTRPIPE:86};function _sysconf(name){switch(name){case 30:return PAGE_SIZE;case 132:case 133:case 12:case 137:case 138:case 15:case 235:case 16:case 17:case 18:case 19:case 20:case 149:case 13:case 10:case 236:case 153:case 9:case 21:case 22:case 159:case 154:case 14:case 77:case 78:case 139:case 80:case 81:case 79:case 82:case 68:case 67:case 164:case 11:case 29:case 47:case 48:case 95:case 52:case 51:case 46:return 200809;case 27:case 246:case 127:case 128:case 23:case 24:case 160:case 161:case 181:case 182:case 242:case 183:case 184:case 243:case 244:case 245:case 165:case 178:case 179:case 49:case 50:case 168:case 169:case 175:case 170:case 171:case 172:case 97:case 76:case 32:case 173:case 35:return-1;case 176:case 177:case 7:case 155:case 8:case 157:case 125:case 126:case 92:case 93:case 129:case 130:case 131:case 94:case 91:return 1;case 74:case 60:case 69:case 70:case 4:return 1024;case 31:case 42:case 72:return 32;case 87:case 26:case 33:return 2147483647;case 34:case 1:return 47839;case 38:case 36:return 99;case 43:case 37:return 2048;case 0:return 2097152;case 3:return 65536;case 28:return 32768;case 44:return 32767;case 75:return 16384;case 39:return 1e3;case 89:return 700;case 71:return 256;case 40:return 255;case 2:return 100;case 180:return 64;case 25:return 20;case 5:return 16;case 6:return 6;case 73:return 4;case 84:{if(typeof navigator==="object")return navigator["hardwareConcurrency"]||1;return 1}}___setErrNo(ERRNO_CODES.EINVAL);return-1}function __ZSt18uncaught_exceptionv(){return!!__ZSt18uncaught_exceptionv.uncaught_exception}var EXCEPTIONS={last:0,caught:[],infos:{},deAdjust:(function(adjusted){if(!adjusted||EXCEPTIONS.infos[adjusted])return adjusted;for(var ptr in EXCEPTIONS.infos){var info=EXCEPTIONS.infos[ptr];if(info.adjusted===adjusted){return ptr}}return adjusted}),addRef:(function(ptr){if(!ptr)return;var info=EXCEPTIONS.infos[ptr];info.refcount++}),decRef:(function(ptr){if(!ptr)return;var info=EXCEPTIONS.infos[ptr];assert(info.refcount>0);info.refcount--;if(info.refcount===0){if(info.destructor){Runtime.dynCall("vi",info.destructor,[ptr])}delete EXCEPTIONS.infos[ptr];___cxa_free_exception(ptr)}}),clearRef:(function(ptr){if(!ptr)return;var info=EXCEPTIONS.infos[ptr];info.refcount=0})};function ___resumeException(ptr){if(!EXCEPTIONS.last){EXCEPTIONS.last=ptr}EXCEPTIONS.clearRef(EXCEPTIONS.deAdjust(ptr));throw ptr+" - Exception catching is disabled, this exception cannot be caught. Compile with -s DISABLE_EXCEPTION_CATCHING=0 or DISABLE_EXCEPTION_CATCHING=2 to catch."}function ___cxa_find_matching_catch(){var thrown=EXCEPTIONS.last;if(!thrown){return(asm["setTempRet0"](0),0)|0}var info=EXCEPTIONS.infos[thrown];var throwntype=info.type;if(!throwntype){return(asm["setTempRet0"](0),thrown)|0}var typeArray=Array.prototype.slice.call(arguments);var pointer=Module["___cxa_is_pointer_type"](throwntype);if(!___cxa_find_matching_catch.buffer)___cxa_find_matching_catch.buffer=_malloc(4);HEAP32[___cxa_find_matching_catch.buffer>>2]=thrown;thrown=___cxa_find_matching_catch.buffer;for(var i=0;i<typeArray.length;i++){if(typeArray[i]&&Module["___cxa_can_catch"](typeArray[i],throwntype,thrown)){thrown=HEAP32[thrown>>2];info.adjusted=thrown;return(asm["setTempRet0"](typeArray[i]),thrown)|0}}thrown=HEAP32[thrown>>2];return(asm["setTempRet0"](throwntype),thrown)|0}function ___cxa_throw(ptr,type,destructor){EXCEPTIONS.infos[ptr]={ptr:ptr,adjusted:ptr,type:type,destructor:destructor,refcount:0};EXCEPTIONS.last=ptr;if(!("uncaught_exception"in __ZSt18uncaught_exceptionv)){__ZSt18uncaught_exceptionv.uncaught_exception=1}else{__ZSt18uncaught_exceptionv.uncaught_exception++}throw ptr+" - Exception catching is disabled, this exception cannot be caught. Compile with -s DISABLE_EXCEPTION_CATCHING=0 or DISABLE_EXCEPTION_CATCHING=2 to catch."}Module["_memset"]=_memset;Module["_bitshift64Shl"]=_bitshift64Shl;function _abort(){Module["abort"]()}var FS=undefined;var SOCKFS=undefined;function _send(fd,buf,len,flags){var sock=SOCKFS.getSocket(fd);if(!sock){___setErrNo(ERRNO_CODES.EBADF);return-1}return _write(fd,buf,len)}function _pwrite(fildes,buf,nbyte,offset){var stream=FS.getStream(fildes);if(!stream){___setErrNo(ERRNO_CODES.EBADF);return-1}try{var slab=HEAP8;return FS.write(stream,slab,buf,nbyte,offset)}catch(e){FS.handleFSError(e);return-1}}function _write(fildes,buf,nbyte){var stream=FS.getStream(fildes);if(!stream){___setErrNo(ERRNO_CODES.EBADF);return-1}try{var slab=HEAP8;return FS.write(stream,slab,buf,nbyte)}catch(e){FS.handleFSError(e);return-1}}function _fileno(stream){stream=FS.getStreamFromPtr(stream);if(!stream)return-1;return stream.fd}function _fwrite(ptr,size,nitems,stream){var bytesToWrite=nitems*size;if(bytesToWrite==0)return 0;var fd=_fileno(stream);var bytesWritten=_write(fd,ptr,bytesToWrite);if(bytesWritten==-1){var streamObj=FS.getStreamFromPtr(stream);if(streamObj)streamObj.error=true;return 0}else{return bytesWritten/size|0}}Module["_strlen"]=_strlen;function __reallyNegative(x){return x<0||x===0&&1/x===-Infinity}function __formatString(format,varargs){var textIndex=format;var argIndex=0;function getNextArg(type){var ret;if(type==="double"){ret=(HEAP32[tempDoublePtr>>2]=HEAP32[varargs+argIndex>>2],HEAP32[tempDoublePtr+4>>2]=HEAP32[varargs+(argIndex+4)>>2],+HEAPF64[tempDoublePtr>>3])}else if(type=="i64"){ret=[HEAP32[varargs+argIndex>>2],HEAP32[varargs+(argIndex+4)>>2]]}else{type="i32";ret=HEAP32[varargs+argIndex>>2]}argIndex+=Runtime.getNativeFieldSize(type);return ret}var ret=[];var curr,next,currArg;while(1){var startTextIndex=textIndex;curr=HEAP8[textIndex>>0];if(curr===0)break;next=HEAP8[textIndex+1>>0];if(curr==37){var flagAlwaysSigned=false;var flagLeftAlign=false;var flagAlternative=false;var flagZeroPad=false;var flagPadSign=false;flagsLoop:while(1){switch(next){case 43:flagAlwaysSigned=true;break;case 45:flagLeftAlign=true;break;case 35:flagAlternative=true;break;case 48:if(flagZeroPad){break flagsLoop}else{flagZeroPad=true;break};case 32:flagPadSign=true;break;default:break flagsLoop}textIndex++;next=HEAP8[textIndex+1>>0]}var width=0;if(next==42){width=getNextArg("i32");textIndex++;next=HEAP8[textIndex+1>>0]}else{while(next>=48&&next<=57){width=width*10+(next-48);textIndex++;next=HEAP8[textIndex+1>>0]}}var precisionSet=false,precision=-1;if(next==46){precision=0;precisionSet=true;textIndex++;next=HEAP8[textIndex+1>>0];if(next==42){precision=getNextArg("i32");textIndex++}else{while(1){var precisionChr=HEAP8[textIndex+1>>0];if(precisionChr<48||precisionChr>57)break;precision=precision*10+(precisionChr-48);textIndex++}}next=HEAP8[textIndex+1>>0]}if(precision<0){precision=6;precisionSet=false}var argSize;switch(String.fromCharCode(next)){case"h":var nextNext=HEAP8[textIndex+2>>0];if(nextNext==104){textIndex++;argSize=1}else{argSize=2}break;case"l":var nextNext=HEAP8[textIndex+2>>0];if(nextNext==108){textIndex++;argSize=8}else{argSize=4}break;case"L":case"q":case"j":argSize=8;break;case"z":case"t":case"I":argSize=4;break;default:argSize=null}if(argSize)textIndex++;next=HEAP8[textIndex+1>>0];switch(String.fromCharCode(next)){case"d":case"i":case"u":case"o":case"x":case"X":case"p":{var signed=next==100||next==105;argSize=argSize||4;var currArg=getNextArg("i"+argSize*8);var origArg=currArg;var argText;if(argSize==8){currArg=Runtime.makeBigInt(currArg[0],currArg[1],next==117)}if(argSize<=4){var limit=Math.pow(256,argSize)-1;currArg=(signed?reSign:unSign)(currArg&limit,argSize*8)}var currAbsArg=Math.abs(currArg);var prefix="";if(next==100||next==105){if(argSize==8&&i64Math)argText=i64Math.stringify(origArg[0],origArg[1],null);else argText=reSign(currArg,8*argSize,1).toString(10)}else if(next==117){if(argSize==8&&i64Math)argText=i64Math.stringify(origArg[0],origArg[1],true);else argText=unSign(currArg,8*argSize,1).toString(10);currArg=Math.abs(currArg)}else if(next==111){argText=(flagAlternative?"0":"")+currAbsArg.toString(8)}else if(next==120||next==88){prefix=flagAlternative&&currArg!=0?"0x":"";if(argSize==8&&i64Math){if(origArg[1]){argText=(origArg[1]>>>0).toString(16);var lower=(origArg[0]>>>0).toString(16);while(lower.length<8)lower="0"+lower;argText+=lower}else{argText=(origArg[0]>>>0).toString(16)}}else if(currArg<0){currArg=-currArg;argText=(currAbsArg-1).toString(16);var buffer=[];for(var i=0;i<argText.length;i++){buffer.push((15-parseInt(argText[i],16)).toString(16))}argText=buffer.join("");while(argText.length<argSize*2)argText="f"+argText}else{argText=currAbsArg.toString(16)}if(next==88){prefix=prefix.toUpperCase();argText=argText.toUpperCase()}}else if(next==112){if(currAbsArg===0){argText="(nil)"}else{prefix="0x";argText=currAbsArg.toString(16)}}if(precisionSet){while(argText.length<precision){argText="0"+argText}}if(currArg>=0){if(flagAlwaysSigned){prefix="+"+prefix}else if(flagPadSign){prefix=" "+prefix}}if(argText.charAt(0)=="-"){prefix="-"+prefix;argText=argText.substr(1)}while(prefix.length+argText.length<width){if(flagLeftAlign){argText+=" "}else{if(flagZeroPad){argText="0"+argText}else{prefix=" "+prefix}}}argText=prefix+argText;argText.split("").forEach((function(chr){ret.push(chr.charCodeAt(0))}));break};case"f":case"F":case"e":case"E":case"g":case"G":{var currArg=getNextArg("double");var argText;if(isNaN(currArg)){argText="nan";flagZeroPad=false}else if(!isFinite(currArg)){argText=(currArg<0?"-":"")+"inf";flagZeroPad=false}else{var isGeneral=false;var effectivePrecision=Math.min(precision,20);if(next==103||next==71){isGeneral=true;precision=precision||1;var exponent=parseInt(currArg.toExponential(effectivePrecision).split("e")[1],10);if(precision>exponent&&exponent>=-4){next=(next==103?"f":"F").charCodeAt(0);precision-=exponent+1}else{next=(next==103?"e":"E").charCodeAt(0);precision--}effectivePrecision=Math.min(precision,20)}if(next==101||next==69){argText=currArg.toExponential(effectivePrecision);if(/[eE][-+]\d$/.test(argText)){argText=argText.slice(0,-1)+"0"+argText.slice(-1)}}else if(next==102||next==70){argText=currArg.toFixed(effectivePrecision);if(currArg===0&&__reallyNegative(currArg)){argText="-"+argText}}var parts=argText.split("e");if(isGeneral&&!flagAlternative){while(parts[0].length>1&&parts[0].indexOf(".")!=-1&&(parts[0].slice(-1)=="0"||parts[0].slice(-1)==".")){parts[0]=parts[0].slice(0,-1)}}else{if(flagAlternative&&argText.indexOf(".")==-1)parts[0]+=".";while(precision>effectivePrecision++)parts[0]+="0"}argText=parts[0]+(parts.length>1?"e"+parts[1]:"");if(next==69)argText=argText.toUpperCase();if(currArg>=0){if(flagAlwaysSigned){argText="+"+argText}else if(flagPadSign){argText=" "+argText}}}while(argText.length<width){if(flagLeftAlign){argText+=" "}else{if(flagZeroPad&&(argText[0]=="-"||argText[0]=="+")){argText=argText[0]+"0"+argText.slice(1)}else{argText=(flagZeroPad?"0":" ")+argText}}}if(next<97)argText=argText.toUpperCase();argText.split("").forEach((function(chr){ret.push(chr.charCodeAt(0))}));break};case"s":{var arg=getNextArg("i8*");var argLength=arg?_strlen(arg):"(null)".length;if(precisionSet)argLength=Math.min(argLength,precision);if(!flagLeftAlign){while(argLength<width--){ret.push(32)}}if(arg){for(var i=0;i<argLength;i++){ret.push(HEAPU8[arg++>>0])}}else{ret=ret.concat(intArrayFromString("(null)".substr(0,argLength),true))}if(flagLeftAlign){while(argLength<width--){ret.push(32)}}break};case"c":{if(flagLeftAlign)ret.push(getNextArg("i8"));while(--width>0){ret.push(32)}if(!flagLeftAlign)ret.push(getNextArg("i8"));break};case"n":{var ptr=getNextArg("i32*");HEAP32[ptr>>2]=ret.length;break};case"%":{ret.push(curr);break};default:{for(var i=startTextIndex;i<textIndex+2;i++){ret.push(HEAP8[i>>0])}}}textIndex+=2}else{ret.push(curr);textIndex+=1}}return ret}function _fprintf(stream,format,varargs){var result=__formatString(format,varargs);var stack=Runtime.stackSave();var ret=_fwrite(allocate(result,"i8",ALLOC_STACK),1,result.length,stream);Runtime.stackRestore(stack);return ret}function _printf(format,varargs){var result=__formatString(format,varargs);var string=intArrayToString(result);if(string[string.length-1]==="\n")string=string.substr(0,string.length-1);Module.print(string);return result.length}function _pthread_once(ptr,func){if(!_pthread_once.seen)_pthread_once.seen={};if(ptr in _pthread_once.seen)return;Runtime.dynCall("v",func);_pthread_once.seen[ptr]=1}function _fputc(c,stream){var chr=unSign(c&255);HEAP8[_fputc.ret>>0]=chr;var fd=_fileno(stream);var ret=_write(fd,_fputc.ret,1);if(ret==-1){var streamObj=FS.getStreamFromPtr(stream);if(streamObj)streamObj.error=true;return-1}else{return chr}}var PTHREAD_SPECIFIC={};function _pthread_getspecific(key){return PTHREAD_SPECIFIC[key]||0}Module["_i64Add"]=_i64Add;function _fputs(s,stream){var fd=_fileno(stream);return _write(fd,s,_strlen(s))}var _stdout=allocate(1,"i32*",ALLOC_STATIC);function _puts(s){var result=Pointer_stringify(s);var string=result.substr(0);if(string[string.length-1]==="\n")string=string.substr(0,string.length-1);Module.print(string);return result.length}function _pthread_setspecific(key,value){if(!(key in PTHREAD_SPECIFIC)){return ERRNO_CODES.EINVAL}PTHREAD_SPECIFIC[key]=value;return 0}function __exit(status){Module["exit"](status)}function _exit(status){__exit(status)}var _UItoD=true;function _malloc(bytes){var ptr=Runtime.dynamicAlloc(bytes+8);return ptr+8&4294967288}Module["_malloc"]=_malloc;function ___cxa_allocate_exception(size){return _malloc(size)}function _fmod(x,y){return x%y}function _fmodl(){return _fmod.apply(null,arguments)}Module["_bitshift64Lshr"]=_bitshift64Lshr;function ___cxa_pure_virtual(){ABORT=true;throw"Pure virtual function called!"}function _time(ptr){var ret=Date.now()/1e3|0;if(ptr){HEAP32[ptr>>2]=ret}return ret}var PTHREAD_SPECIFIC_NEXT_KEY=1;function _pthread_key_create(key,destructor){if(key==0){return ERRNO_CODES.EINVAL}HEAP32[key>>2]=PTHREAD_SPECIFIC_NEXT_KEY;PTHREAD_SPECIFIC[PTHREAD_SPECIFIC_NEXT_KEY]=0;PTHREAD_SPECIFIC_NEXT_KEY++;return 0}function ___cxa_guard_acquire(variable){if(!HEAP8[variable>>0]){HEAP8[variable>>0]=1;return 1}return 0}function ___cxa_guard_release(){}function _vfprintf(s,f,va_arg){return _fprintf(s,f,HEAP32[va_arg>>2])}function ___cxa_begin_catch(ptr){__ZSt18uncaught_exceptionv.uncaught_exception--;EXCEPTIONS.caught.push(ptr);EXCEPTIONS.addRef(EXCEPTIONS.deAdjust(ptr));return ptr}function _emscripten_memcpy_big(dest,src,num){HEAPU8.set(HEAPU8.subarray(src,src+num),dest);return dest}Module["_memcpy"]=_memcpy;var _llvm_pow_f64=Math_pow;function _sbrk(bytes){var self=_sbrk;if(!self.called){DYNAMICTOP=alignMemoryPage(DYNAMICTOP);self.called=true;assert(Runtime.dynamicAlloc);self.alloc=Runtime.dynamicAlloc;Runtime.dynamicAlloc=(function(){abort("cannot dynamically allocate, sbrk now has control")})}var ret=DYNAMICTOP;if(bytes!=0)self.alloc(bytes);return ret}var _fabs=Math_abs;function ___errno_location(){return ___errno_state}var _BItoD=true;function _copysign(a,b){return __reallyNegative(a)===__reallyNegative(b)?a:-a}function _copysignl(){return _copysign.apply(null,arguments)}var ___dso_handle=allocate(1,"i32*",ALLOC_STATIC);var _stderr=allocate(1,"i32*",ALLOC_STATIC);___errno_state=Runtime.staticAlloc(4);HEAP32[___errno_state>>2]=0;_fputc.ret=allocate([0],"i8",ALLOC_STATIC);STACK_BASE=STACKTOP=Runtime.alignMemory(STATICTOP);staticSealed=true;STACK_MAX=STACK_BASE+TOTAL_STACK;DYNAMIC_BASE=DYNAMICTOP=Runtime.alignMemory(STACK_MAX);assert(DYNAMIC_BASE<TOTAL_MEMORY,"TOTAL_MEMORY not big enough for stack");var ctlz_i8=allocate([8,7,6,6,5,5,5,5,4,4,4,4,4,4,4,4,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"i8",ALLOC_DYNAMIC);var cttz_i8=allocate([8,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,5,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,6,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,5,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,7,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,5,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,6,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,5,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0,4,0,1,0,2,0,1,0,3,0,1,0,2,0,1,0],"i8",ALLOC_DYNAMIC);function invoke_iiii(index,a1,a2,a3){try{return Module["dynCall_iiii"](index,a1,a2,a3)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_viiiii(index,a1,a2,a3,a4,a5){try{Module["dynCall_viiiii"](index,a1,a2,a3,a4,a5)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_vi(index,a1){try{Module["dynCall_vi"](index,a1)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_vii(index,a1,a2){try{Module["dynCall_vii"](index,a1,a2)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_ii(index,a1){try{return Module["dynCall_ii"](index,a1)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_v(index){try{Module["dynCall_v"](index)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_viiiiii(index,a1,a2,a3,a4,a5,a6){try{Module["dynCall_viiiiii"](index,a1,a2,a3,a4,a5,a6)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_iii(index,a1,a2){try{return Module["dynCall_iii"](index,a1,a2)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}function invoke_viiii(index,a1,a2,a3,a4){try{Module["dynCall_viiii"](index,a1,a2,a3,a4)}catch(e){if(typeof e!=="number"&&e!=="longjmp")throw e;asm["setThrew"](1,0)}}Module.asmGlobalArg={"Math":Math,"Int8Array":Int8Array,"Int16Array":Int16Array,"Int32Array":Int32Array,"Uint8Array":Uint8Array,"Uint16Array":Uint16Array,"Uint32Array":Uint32Array,"Float32Array":Float32Array,"Float64Array":Float64Array};Module.asmLibraryArg={"abort":abort,"assert":assert,"min":Math_min,"invoke_iiii":invoke_iiii,"invoke_viiiii":invoke_viiiii,"invoke_vi":invoke_vi,"invoke_vii":invoke_vii,"invoke_ii":invoke_ii,"invoke_v":invoke_v,"invoke_viiiiii":invoke_viiiiii,"invoke_iii":invoke_iii,"invoke_viiii":invoke_viiii,"_fabs":_fabs,"_llvm_pow_f64":_llvm_pow_f64,"_send":_send,"_fmod":_fmod,"___cxa_guard_acquire":___cxa_guard_acquire,"___setErrNo":___setErrNo,"_vfprintf":_vfprintf,"___cxa_allocate_exception":___cxa_allocate_exception,"___cxa_find_matching_catch":___cxa_find_matching_catch,"___cxa_guard_release":___cxa_guard_release,"_pwrite":_pwrite,"__reallyNegative":__reallyNegative,"_sbrk":_sbrk,"___cxa_begin_catch":___cxa_begin_catch,"_emscripten_memcpy_big":_emscripten_memcpy_big,"_fileno":_fileno,"___resumeException":___resumeException,"__ZSt18uncaught_exceptionv":__ZSt18uncaught_exceptionv,"_sysconf":_sysconf,"_pthread_getspecific":_pthread_getspecific,"_atexit":_atexit,"_pthread_once":_pthread_once,"_puts":_puts,"_printf":_printf,"_pthread_key_create":_pthread_key_create,"_write":_write,"___errno_location":___errno_location,"_pthread_setspecific":_pthread_setspecific,"___cxa_atexit":___cxa_atexit,"_copysign":_copysign,"_fputc":_fputc,"___cxa_throw":___cxa_throw,"__exit":__exit,"_copysignl":_copysignl,"_abort":_abort,"_fwrite":_fwrite,"_time":_time,"_fprintf":_fprintf,"__formatString":__formatString,"_fputs":_fputs,"_exit":_exit,"___cxa_pure_virtual":___cxa_pure_virtual,"_fmodl":_fmodl,"STACKTOP":STACKTOP,"STACK_MAX":STACK_MAX,"tempDoublePtr":tempDoublePtr,"ABORT":ABORT,"cttz_i8":cttz_i8,"ctlz_i8":ctlz_i8,"NaN":NaN,"Infinity":Infinity,"___dso_handle":___dso_handle,"_stderr":_stderr};// EMSCRIPTEN_START_ASM
var asm=(function(global,env,buffer) {
"use asm";var a=new global.Int8Array(buffer);var b=new global.Int16Array(buffer);var c=new global.Int32Array(buffer);var d=new global.Uint8Array(buffer);var e=new global.Uint16Array(buffer);var f=new global.Uint32Array(buffer);var g=new global.Float32Array(buffer);var h=new global.Float64Array(buffer);var i=env.STACKTOP|0;var j=env.STACK_MAX|0;var k=env.tempDoublePtr|0;var l=env.ABORT|0;var m=env.cttz_i8|0;var n=env.ctlz_i8|0;var o=env.___dso_handle|0;var p=env._stderr|0;var q=0;var r=0;var s=0;var t=0;var u=+env.NaN,v=+env.Infinity;var w=0,x=0,y=0,z=0,A=0.0,B=0,C=0,D=0,E=0.0;var F=0;var G=0;var H=0;var I=0;var J=0;var K=0;var L=0;var M=0;var N=0;var O=0;var P=global.Math.floor;var Q=global.Math.abs;var R=global.Math.sqrt;var S=global.Math.pow;var T=global.Math.cos;var U=global.Math.sin;var V=global.Math.tan;var W=global.Math.acos;var X=global.Math.asin;var Y=global.Math.atan;var Z=global.Math.atan2;var _=global.Math.exp;var $=global.Math.log;var aa=global.Math.ceil;var ba=global.Math.imul;var ca=env.abort;var da=env.assert;var ea=env.min;var fa=env.invoke_iiii;var ga=env.invoke_viiiii;var ha=env.invoke_vi;var ia=env.invoke_vii;var ja=env.invoke_ii;var ka=env.invoke_v;var la=env.invoke_viiiiii;var ma=env.invoke_iii;var na=env.invoke_viiii;var oa=env._fabs;var pa=env._llvm_pow_f64;var qa=env._send;var ra=env._fmod;var sa=env.___cxa_guard_acquire;var ta=env.___setErrNo;var ua=env._vfprintf;var va=env.___cxa_allocate_exception;var wa=env.___cxa_find_matching_catch;var xa=env.___cxa_guard_release;var ya=env._pwrite;var za=env.__reallyNegative;var Aa=env._sbrk;var Ba=env.___cxa_begin_catch;var Ca=env._emscripten_memcpy_big;var Da=env._fileno;var Ea=env.___resumeException;var Fa=env.__ZSt18uncaught_exceptionv;var Ga=env._sysconf;var Ha=env._pthread_getspecific;var Ia=env._atexit;var Ja=env._pthread_once;var Ka=env._puts;var La=env._printf;var Ma=env._pthread_key_create;var Na=env._write;var Oa=env.___errno_location;var Pa=env._pthread_setspecific;var Qa=env.___cxa_atexit;var Ra=env._copysign;var Sa=env._fputc;var Ta=env.___cxa_throw;var Ua=env.__exit;var Va=env._copysignl;var Wa=env._abort;var Xa=env._fwrite;var Ya=env._time;var Za=env._fprintf;var _a=env.__formatString;var $a=env._fputs;var ab=env._exit;var bb=env.___cxa_pure_virtual;var cb=env._fmodl;var db=0.0;
// EMSCRIPTEN_START_FUNCS
function nb(a){a=a|0;var b=0;b=i;i=i+a|0;i=i+15&-16;return b|0}function ob(){return i|0}function pb(a){a=a|0;i=a}function qb(a,b){a=a|0;b=b|0;if(!q){q=a;r=b}}function rb(b){b=b|0;a[k>>0]=a[b>>0];a[k+1>>0]=a[b+1>>0];a[k+2>>0]=a[b+2>>0];a[k+3>>0]=a[b+3>>0]}function sb(b){b=b|0;a[k>>0]=a[b>>0];a[k+1>>0]=a[b+1>>0];a[k+2>>0]=a[b+2>>0];a[k+3>>0]=a[b+3>>0];a[k+4>>0]=a[b+4>>0];a[k+5>>0]=a[b+5>>0];a[k+6>>0]=a[b+6>>0];a[k+7>>0]=a[b+7>>0]}function tb(a){a=a|0;F=a}function ub(){return F|0}function vb(a){a=a|0;Ba(a|0)|0;ud()}function wb(a){a=a|0;return}function xb(b,d,e,f,g){b=b|0;d=d|0;e=e|0;f=f|0;g=g|0;var h=0;h=i;c[b>>2]=112;c[b+4>>2]=d;c[b+8>>2]=e;c[b+12>>2]=f;c[b+16>>2]=g;if((a[144]|0)==0?(sa(144)|0)!=0:0){c[32]=0;c[33]=0;c[34]=0;Qa(19,128,o|0)|0;xa(144)}g=c[33]|0;if((g|0)==(c[34]|0)){f=(g>>1)+2&-2;f=(f|0)<2?2:f;if((f|0)>(2147483647-g|0)){d=va(1)|0;Ta(d|0,48,0)}e=c[32]|0;d=f+g|0;c[34]=d;d=Ud(e,d<<2)|0;c[32]=d;if((d|0)==0?(c[(Oa()|0)>>2]|0)==12:0){d=va(1)|0;Ta(d|0,48,0)}g=c[33]|0}c[33]=g+1;g=(c[32]|0)+(g<<2)|0;if(!g){i=h;return}c[g>>2]=b;i=h;return}function yb(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function zb(a){a=a|0;var b=0,d=0;b=i;d=c[a>>2]|0;if(!d){i=b;return}c[a+4>>2]=0;Td(d);c[a>>2]=0;c[a+8>>2]=0;i=b;return}function Ab(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function Bb(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0;e=i;if((a[d>>0]|0)!=45){k=0;i=e;return k|0}f=d+1|0;g=110;j=f;k=0;while(1){h=k+1|0;if((a[j>>0]|0)!=g<<24>>24){g=1;break}j=d+(k+2)|0;if((h|0)==3){g=0;f=j;break}else{g=a[264+h>>0]|0;k=h}}if(ee(f,c[b+4>>2]|0)|0){k=0;i=e;return k|0}a[b+20>>0]=g;k=1;i=e;return k|0}function Cb(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0;h=i;i=i+16|0;e=h;f=c[p>>2]|0;g=b+4|0;j=c[g>>2]|0;c[e>>2]=j;c[e+4>>2]=j;Za(f|0,216,e|0)|0;j=0;while(1){k=j>>>0<(32-((me(c[g>>2]|0)|0)<<1)|0)>>>0;Sa(32,f|0)|0;if(k)j=j+1|0;else break}c[e>>2]=(a[b+20>>0]|0)!=0?248:256;Za(f|0,232,e|0)|0;if(!d){i=h;return}c[e>>2]=c[b+8>>2];Za(f|0,88,e|0)|0;Sa(10,f|0)|0;i=h;return}function Db(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function Eb(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0;e=i;i=i+16|0;h=e;g=e+8|0;if((a[d>>0]|0)!=45){n=0;i=e;return n|0}l=d+1|0;f=b+4|0;j=c[f>>2]|0;k=a[j>>0]|0;a:do if(k<<24>>24){m=0;while(1){n=m;m=m+1|0;if((a[l>>0]|0)!=k<<24>>24){b=0;break}k=a[j+m>>0]|0;l=d+(n+2)|0;if(!(k<<24>>24))break a}i=e;return b|0}while(0);if((a[l>>0]|0)!=61){n=0;i=e;return n|0}d=l+1|0;j=de(d,g,10)|0;if(!(c[g>>2]|0)){n=0;i=e;return n|0}if((j|0)>(c[b+24>>2]|0)){n=c[p>>2]|0;m=c[f>>2]|0;c[h>>2]=d;c[h+4>>2]=m;Za(n|0,416,h|0)|0;ab(1)}if((j|0)<(c[b+20>>2]|0)){n=c[p>>2]|0;m=c[f>>2]|0;c[h>>2]=d;c[h+4>>2]=m;Za(n|0,472,h|0)|0;ab(1)}c[b+28>>2]=j;n=1;i=e;return n|0}function Fb(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0;d=i;i=i+16|0;e=d;f=c[p>>2]|0;g=c[a+16>>2]|0;c[e>>2]=c[a+4>>2];c[e+4>>2]=g;Za(f|0,336,e|0)|0;g=c[a+20>>2]|0;if((g|0)==-2147483648)Xa(360,4,1,f|0)|0;else{c[e>>2]=g;Za(f|0,368,e|0)|0}Xa(376,4,1,f|0)|0;g=c[a+24>>2]|0;if((g|0)==2147483647)Xa(384,4,1,f|0)|0;else{c[e>>2]=g;Za(f|0,368,e|0)|0}c[e>>2]=c[a+28>>2];Za(f|0,392,e|0)|0;if(!b){i=d;return}c[e>>2]=c[a+8>>2];Za(f|0,88,e|0)|0;Sa(10,f|0)|0;i=d;return}function Gb(b){b=b|0;var d=0,e=0,f=0,g=0,j=0;g=i;c[b>>2]=1816;f=b+4|0;e=b+32|0;j=b+48|0;c[f+0>>2]=0;c[f+4>>2]=0;c[f+8>>2]=0;c[f+12>>2]=0;c[f+16>>2]=0;c[f+20>>2]=0;c[e+0>>2]=0;c[e+4>>2]=0;c[e+8>>2]=0;c[e+12>>2]=0;h[j>>3]=+h[75];h[b+56>>3]=+h[89];h[b+64>>3]=+h[103];h[b+72>>3]=+h[123];a[b+80>>0]=a[1364]|0;c[b+84>>2]=c[269];c[b+88>>2]=c[297];a[b+92>>0]=0;a[b+93>>0]=a[1292]|0;h[b+96>>3]=+h[204];c[b+104>>2]=c[439];c[b+108>>2]=c[359];h[b+112>>3]=+h[191];h[b+120>>3]=.3333333333333333;h[b+128>>3]=1.1;c[b+136>>2]=100;h[b+144>>3]=1.5;j=b+316|0;c[b+332>>2]=0;c[b+336>>2]=0;c[b+340>>2]=0;c[b+348>>2]=0;c[b+352>>2]=0;c[b+356>>2]=0;c[b+364>>2]=0;c[b+368>>2]=0;c[b+372>>2]=0;c[b+380>>2]=0;c[b+384>>2]=0;c[b+388>>2]=0;c[b+396>>2]=0;c[b+400>>2]=0;c[b+404>>2]=0;e=b+544|0;c[b+412>>2]=0;c[b+416>>2]=0;c[b+420>>2]=0;c[b+428>>2]=0;c[b+432>>2]=0;c[b+436>>2]=0;c[b+444>>2]=0;c[b+448>>2]=0;c[b+452>>2]=0;ke(b+152|0,0,176)|0;c[b+456>>2]=e;f=b+460|0;c[f+0>>2]=0;c[f+4>>2]=0;c[f+8>>2]=0;c[f+12>>2]=0;c[f+16>>2]=0;c[f+20>>2]=0;c[b+488>>2]=j;a[b+492>>0]=1;h[b+496>>3]=1.0;h[b+504>>3]=1.0;c[b+512>>2]=0;c[b+516>>2]=-1;j=b+520|0;f=b+536|0;c[j+0>>2]=0;c[j+4>>2]=0;c[j+8>>2]=0;c[j+12>>2]=0;a[f>>0]=1;f=b+540|0;c[f+0>>2]=0;c[f+4>>2]=0;c[f+8>>2]=0;c[f+12>>2]=0;c[f+16>>2]=0;gc(e,1048576);a[b+560>>0]=0;e=b+604|0;f=b+664|0;j=b+564|0;d=j+36|0;do{c[j>>2]=0;j=j+4|0}while((j|0)<(d|0));j=e+0|0;d=j+36|0;do{c[j>>2]=0;j=j+4|0}while((j|0)<(d|0));j=b+680|0;c[f+0>>2]=-1;c[f+4>>2]=-1;c[f+8>>2]=-1;c[f+12>>2]=-1;a[j>>0]=0;i=g;return}function Hb(a){a=a|0;var b=0;b=i;Ib(a);pd(a);i=b;return}function Ib(a){a=a|0;var b=0,d=0,e=0;b=i;c[a>>2]=1816;d=a+628|0;e=c[d>>2]|0;if(e){c[a+632>>2]=0;Td(e);c[d>>2]=0;c[a+636>>2]=0}d=a+616|0;e=c[d>>2]|0;if(e){c[a+620>>2]=0;Td(e);c[d>>2]=0;c[a+624>>2]=0}d=a+604|0;e=c[d>>2]|0;if(e){c[a+608>>2]=0;Td(e);c[d>>2]=0;c[a+612>>2]=0}d=a+588|0;e=c[d>>2]|0;if(e){c[a+592>>2]=0;Td(e);c[d>>2]=0;c[a+596>>2]=0}d=a+576|0;e=c[d>>2]|0;if(e){c[a+580>>2]=0;Td(e);c[d>>2]=0;c[a+584>>2]=0}d=a+564|0;e=c[d>>2]|0;if(e){c[a+568>>2]=0;Td(e);c[d>>2]=0;c[a+572>>2]=0}d=c[a+544>>2]|0;if(d)Td(d);d=a+472|0;e=c[d>>2]|0;if(e){c[a+476>>2]=0;Td(e);c[d>>2]=0;c[a+480>>2]=0}d=a+460|0;e=c[d>>2]|0;if(e){c[a+464>>2]=0;Td(e);c[d>>2]=0;c[a+468>>2]=0}hc(a+412|0);d=a+396|0;e=c[d>>2]|0;if(e){c[a+400>>2]=0;Td(e);c[d>>2]=0;c[a+404>>2]=0}d=a+380|0;e=c[d>>2]|0;if(e){c[a+384>>2]=0;Td(e);c[d>>2]=0;c[a+388>>2]=0}e=a+364|0;d=c[e>>2]|0;if(d){c[a+368>>2]=0;Td(d);c[e>>2]=0;c[a+372>>2]=0}d=a+348|0;e=c[d>>2]|0;if(e){c[a+352>>2]=0;Td(e);c[d>>2]=0;c[a+356>>2]=0}d=a+332|0;e=c[d>>2]|0;if(e){c[a+336>>2]=0;Td(e);c[d>>2]=0;c[a+340>>2]=0}d=a+316|0;e=c[d>>2]|0;if(e){c[a+320>>2]=0;Td(e);c[d>>2]=0;c[a+324>>2]=0}d=a+304|0;e=c[d>>2]|0;if(e){c[a+308>>2]=0;Td(e);c[d>>2]=0;c[a+312>>2]=0}d=a+292|0;e=c[d>>2]|0;if(e){c[a+296>>2]=0;Td(e);c[d>>2]=0;c[a+300>>2]=0}d=a+280|0;e=c[d>>2]|0;if(e){c[a+284>>2]=0;Td(e);c[d>>2]=0;c[a+288>>2]=0}d=a+268|0;e=c[d>>2]|0;if(e){c[a+272>>2]=0;Td(e);c[d>>2]=0;c[a+276>>2]=0}d=a+256|0;e=c[d>>2]|0;if(e){c[a+260>>2]=0;Td(e);c[d>>2]=0;c[a+264>>2]=0}d=a+32|0;e=c[d>>2]|0;if(e){c[a+36>>2]=0;Td(e);c[d>>2]=0;c[a+40>>2]=0}d=a+16|0;e=c[d>>2]|0;if(e){c[a+20>>2]=0;Td(e);c[d>>2]=0;c[a+24>>2]=0}e=a+4|0;d=c[e>>2]|0;if(!d){i=b;return}c[a+8>>2]=0;Td(d);c[e>>2]=0;c[a+12>>2]=0;i=b;return}function Jb(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,j=0,k=0,l=0.0,m=0,n=0,o=0,p=0,q=0,r=0;f=i;i=i+16|0;k=f+4|0;j=f;g=b+580|0;m=c[g>>2]|0;if((m|0)>0){o=m+ -1|0;p=c[(c[b+576>>2]|0)+(o<<2)>>2]|0;c[g>>2]=o;g=p}else{p=b+540|0;g=c[p>>2]|0;c[p>>2]=g+1}m=b+412|0;p=g<<1;c[k>>2]=p;ic(m,k);c[j>>2]=p|1;ic(m,j);k=b+332|0;m=a[544]|0;j=g+1|0;jc(k,j);a[(c[k>>2]|0)+g>>0]=m;k=b+396|0;m=b+400|0;if((c[m>>2]|0)<(j|0)){o=b+404|0;p=c[o>>2]|0;if((p|0)<(j|0)){q=g+2-p&-2;n=(p>>1)+2&-2;n=(q|0)>(n|0)?q:n;if((n|0)>(2147483647-p|0)){q=va(1)|0;Ta(q|0,48,0)}r=c[k>>2]|0;q=n+p|0;c[o>>2]=q;q=Ud(r,q<<3)|0;c[k>>2]=q;if((q|0)==0?(c[(Oa()|0)>>2]|0)==12:0){r=va(1)|0;Ta(r|0,48,0)}}o=c[m>>2]|0;if((o|0)<(j|0))do{n=(c[k>>2]|0)+(o<<3)|0;if(n){r=n;c[r>>2]=0;c[r+4>>2]=0}o=o+1|0}while((o|0)!=(j|0));c[m>>2]=j}m=(c[k>>2]|0)+(g<<3)|0;c[m>>2]=-1;c[m+4>>2]=0;m=b+316|0;if(!(a[b+93>>0]|0))l=0.0;else{r=b+72|0;l=+h[r>>3]*1389796.0;l=l- +(~~(l/2147483647.0)|0)*2147483647.0;h[r>>3]=l;l=l/2147483647.0*1.0e-5}k=b+320|0;if((c[k>>2]|0)<(j|0)){n=b+324|0;o=c[n>>2]|0;if((o|0)<(j|0)){r=g+2-o&-2;p=(o>>1)+2&-2;p=(r|0)>(p|0)?r:p;if((p|0)>(2147483647-o|0)){r=va(1)|0;Ta(r|0,48,0)}q=c[m>>2]|0;r=p+o|0;c[n>>2]=r;r=Ud(q,r<<3)|0;c[m>>2]=r;if((r|0)==0?(c[(Oa()|0)>>2]|0)==12:0){r=va(1)|0;Ta(r|0,48,0)}}p=c[k>>2]|0;if((p|0)<(j|0)){n=c[m>>2]|0;do{o=n+(p<<3)|0;if(o)h[o>>3]=0.0;p=p+1|0}while((p|0)!=(j|0))}c[k>>2]=j}h[(c[m>>2]|0)+(g<<3)>>3]=l;kc(b+588|0,g,0);kc(b+348|0,g,1);k=b+364|0;d=a[d>>0]|0;jc(k,j);a[(c[k>>2]|0)+g>>0]=d;k=b+380|0;d=b+384|0;if((c[d>>2]|0)<(j|0)){m=b+388|0;o=c[m>>2]|0;if((o|0)<(j|0)){r=g+2-o&-2;n=(o>>1)+2&-2;n=(r|0)>(n|0)?r:n;if((n|0)>(2147483647-o|0)){r=va(1)|0;Ta(r|0,48,0)}q=c[k>>2]|0;r=n+o|0;c[m>>2]=r;r=Ud(q,r)|0;c[k>>2]=r;if((r|0)==0?(c[(Oa()|0)>>2]|0)==12:0){r=va(1)|0;Ta(r|0,48,0)}}m=c[d>>2]|0;if((m|0)<(j|0))do{n=(c[k>>2]|0)+m|0;if(n)a[n>>0]=0;m=m+1|0}while((m|0)!=(j|0));c[d>>2]=j}d=b+288|0;k=c[d>>2]|0;if((k|0)<(j|0)){r=g+2-k&-2;j=(k>>1)+2&-2;j=(r|0)>(j|0)?r:j;if((j|0)>(2147483647-k|0)){r=va(1)|0;Ta(r|0,48,0)}q=b+280|0;p=c[q>>2]|0;r=j+k|0;c[d>>2]=r;r=Ud(p,r<<2)|0;c[q>>2]=r;if((r|0)==0?(c[(Oa()|0)>>2]|0)==12:0){r=va(1)|0;Ta(r|0,48,0)}}j=b+380|0;d=(c[j>>2]|0)+g|0;k=(a[d>>0]|0)==0;if(e){if(k){r=b+200|0;q=r;q=ne(c[q>>2]|0,c[q+4>>2]|0,1,0)|0;c[r>>2]=q;c[r+4>>2]=F}}else if(!k){r=b+200|0;q=r;q=ne(c[q>>2]|0,c[q+4>>2]|0,-1,-1)|0;c[r>>2]=q;c[r+4>>2]=F}a[d>>0]=e&1;e=b+460|0;if((c[b+476>>2]|0)>(g|0)?(c[(c[b+472>>2]|0)+(g<<2)>>2]|0)>-1:0){i=f;return g|0}if(!(a[(c[j>>2]|0)+g>>0]|0)){i=f;return g|0}lc(e,g);i=f;return g|0}function Kb(b,e){b=b|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0;f=i;i=i+16|0;k=f+1|0;j=f;g=b+492|0;if(!(a[g>>0]|0)){s=0;i=f;return s|0}s=c[e>>2]|0;h=e+4|0;l=c[h>>2]|0;a[k+0>>0]=a[j+0>>0]|0;oc(s,l,k);l=c[h>>2]|0;a:do if((l|0)>0){k=b+332|0;j=a[528]|0;m=0;n=0;p=-2;while(1){s=c[e>>2]|0;o=c[s+(m<<2)>>2]|0;r=d[(c[k>>2]|0)+(o>>1)>>0]|0;t=r^o&1;q=t&255;u=j&255;if((o|0)==(p^1|0)?1:(q<<24>>24==j<<24>>24&(u>>>1^1)|u&2&t|0)!=0){b=1;break}t=a[536]|0;u=t&255;if((o|0)!=(p|0)?((u>>>1^1)&q<<24>>24==t<<24>>24|r&2&u|0)==0:0){c[s+(n<<2)>>2]=o;l=c[h>>2]|0;n=n+1|0}else o=p;m=m+1|0;if((m|0)<(l|0))p=o;else break a}i=f;return b|0}else{m=0;n=0}while(0);j=m-n|0;if((j|0)>0){l=l-j|0;c[h>>2]=l}if(!l){a[g>>0]=0;u=0;i=f;return u|0}else if((l|0)==1){t=c[c[e>>2]>>2]|0;s=t>>1;a[(c[b+332>>2]|0)+s>>0]=(t&1^1)&255^1;u=c[b+296>>2]|0;s=(c[b+396>>2]|0)+(s<<3)|0;c[s>>2]=-1;c[s+4>>2]=u;s=b+284|0;u=c[s>>2]|0;c[s>>2]=u+1;c[(c[b+280>>2]|0)+(u<<2)>>2]=t;u=(Mb(b)|0)==-1;a[g>>0]=u&1;i=f;return u|0}else{e=pc(b+544|0,e,0)|0;h=b+256|0;g=b+260|0;k=c[g>>2]|0;j=b+264|0;if((k|0)==(c[j>>2]|0)){l=(k>>1)+2&-2;l=(l|0)<2?2:l;if((l|0)>(2147483647-k|0)){u=va(1)|0;Ta(u|0,48,0)}t=c[h>>2]|0;u=l+k|0;c[j>>2]=u;u=Ud(t,u<<2)|0;c[h>>2]=u;if((u|0)==0?(c[(Oa()|0)>>2]|0)==12:0){u=va(1)|0;Ta(u|0,48,0)}k=c[g>>2]|0}c[g>>2]=k+1;g=(c[h>>2]|0)+(k<<2)|0;if(g)c[g>>2]=e;Nb(b,e);u=1;i=f;return u|0}return 0}function Lb(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0;f=c[d>>2]|0;d=f>>1;a[(c[b+332>>2]|0)+d>>0]=(f&1^1)&255^1;g=c[b+296>>2]|0;d=(c[b+396>>2]|0)+(d<<3)|0;c[d>>2]=e;c[d+4>>2]=g;e=b+284|0;d=c[e>>2]|0;c[e>>2]=d+1;c[(c[b+280>>2]|0)+(d<<2)>>2]=f;return}function Mb(b){b=b|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,G=0,H=0,I=0,J=0,K=0,L=0,M=0,N=0,O=0,P=0;k=i;i=i+16|0;r=k;h=b+512|0;t=c[h>>2]|0;q=b+284|0;if((t|0)>=(c[q>>2]|0)){M=0;K=0;O=-1;N=b+184|0;I=N;L=I;L=c[L>>2]|0;I=I+4|0;I=c[I>>2]|0;I=ne(L|0,I|0,M|0,K|0)|0;L=F;J=N;c[J>>2]=I;N=N+4|0;c[N>>2]=L;N=b+520|0;L=N;J=L;J=c[J>>2]|0;L=L+4|0;L=c[L>>2]|0;K=je(J|0,L|0,M|0,K|0)|0;M=F;L=N;c[L>>2]=K;N=N+4|0;c[N>>2]=M;i=k;return O|0}o=b+280|0;j=b+428|0;g=b+412|0;l=b+332|0;m=b+544|0;n=r+4|0;e=b+396|0;p=b+296|0;f=b+456|0;z=-1;s=0;do{c[h>>2]=t+1;w=c[(c[o>>2]|0)+(t<<2)>>2]|0;if(a[(c[j>>2]|0)+w>>0]|0){u=c[g>>2]|0;t=u+(w*12|0)+4|0;y=c[t>>2]|0;if((y|0)>0){u=u+(w*12|0)|0;v=0;x=0;do{B=c[u>>2]|0;A=B+(v<<3)|0;if((c[(c[c[f>>2]>>2]|0)+(c[A>>2]<<2)>>2]&3|0)!=1){N=A;O=c[N+4>>2]|0;y=B+(x<<3)|0;c[y>>2]=c[N>>2];c[y+4>>2]=O;y=c[t>>2]|0;x=x+1|0}v=v+1|0}while((v|0)<(y|0))}else{v=0;x=0}u=v-x|0;if((u|0)>0)c[t>>2]=y-u;a[(c[j>>2]|0)+w>>0]=0}t=c[g>>2]|0;s=s+1|0;u=c[t+(w*12|0)>>2]|0;t=t+(w*12|0)+4|0;x=c[t>>2]|0;v=u+(x<<3)|0;a:do if(!x){v=u;y=u}else{w=w^1;x=(x<<3)+ -1|0;B=u;y=u;while(1){while(1){b:while(1){H=c[B+4>>2]|0;O=d[(c[l>>2]|0)+(H>>1)>>0]^H&1;J=a[528]|0;I=J&255;K=I&2;I=I>>>1^1;if((O&255)<<24>>24==J<<24>>24&I|K&O){E=19;break}A=c[B>>2]|0;E=c[m>>2]|0;G=E+(A<<2)|0;C=E+(A+1<<2)|0;D=c[C>>2]|0;if((D|0)==(w|0)){O=E+(A+2<<2)|0;D=c[O>>2]|0;c[C>>2]=D;c[O>>2]=w}C=B+8|0;c[r>>2]=A;c[n>>2]=D;if((D|0)!=(H|0)?(O=d[(c[l>>2]|0)+(D>>1)>>0]^D&1,((O&255)<<24>>24==J<<24>>24&I|K&O|0)!=0):0){E=27;break}K=c[G>>2]|0;if(K>>>0<=95){E=31;break}I=c[l>>2]|0;J=a[536]|0;H=J&255;O=H&2;H=H>>>1^1;N=2;while(1){L=G+(N<<2)+4|0;M=c[L>>2]|0;P=d[I+(M>>1)>>0]^M&1;N=N+1|0;if(!((P&255)<<24>>24==J<<24>>24&H|O&P))break;if((N|0)>=(K>>>5|0)){E=32;break b}}P=E+(A+2<<2)|0;c[P>>2]=M;c[L>>2]=w;qc((c[g>>2]|0)+((c[P>>2]^1)*12|0)|0,r);if((C|0)==(v|0))break a;else B=C}if((E|0)==19){E=0;N=B;O=c[N+4>>2]|0;P=y;c[P>>2]=c[N>>2];c[P+4>>2]=O;B=B+8|0;y=y+8|0}else if((E|0)==27){E=0;O=r;P=c[O+4>>2]|0;B=y;c[B>>2]=c[O>>2];c[B+4>>2]=P;B=C;y=y+8|0}else if((E|0)==31){J=a[536]|0;E=32}if((E|0)==32){E=y+8|0;G=r;I=c[G+4>>2]|0;H=y;c[H>>2]=c[G>>2];c[H+4>>2]=I;H=D>>1;I=D&1;G=(c[l>>2]|0)+H|0;P=d[G>>0]^I;O=J&255;if((P&255)<<24>>24==J<<24>>24&(O>>>1^1)|O&2&P)break;a[G>>0]=(I^1)&255^1;y=c[p>>2]|0;B=(c[e>>2]|0)+(H<<3)|0;c[B>>2]=A;c[B+4>>2]=y;B=c[q>>2]|0;c[q>>2]=B+1;c[(c[o>>2]|0)+(B<<2)>>2]=D;B=C;y=E}if((B|0)==(v|0))break a}c[h>>2]=c[q>>2];if(C>>>0<v>>>0){z=(u+(x-C)|0)>>>3;while(1){N=C;C=C+8|0;O=c[N+4>>2]|0;P=E;c[P>>2]=c[N>>2];c[P+4>>2]=O;if(C>>>0>=v>>>0)break;else E=E+8|0}B=B+(z+2<<3)|0;y=y+(z+2<<3)|0}else{B=C;y=E}if((B|0)==(v|0)){z=A;break}else z=A}}while(0);u=v-y|0;if((u|0)>0)c[t>>2]=(c[t>>2]|0)-(u>>3);t=c[h>>2]|0}while((t|0)<(c[q>>2]|0));N=s;L=((s|0)<0)<<31>>31;P=z;O=b+184|0;J=O;M=J;M=c[M>>2]|0;J=J+4|0;J=c[J>>2]|0;J=ne(M|0,J|0,N|0,L|0)|0;M=F;K=O;c[K>>2]=J;O=O+4|0;c[O>>2]=M;O=b+520|0;M=O;K=M;K=c[K>>2]|0;M=M+4|0;M=c[M>>2]|0;L=je(K|0,M|0,N|0,L|0)|0;N=F;M=O;c[M>>2]=L;O=O+4|0;c[O>>2]=N;i=k;return P|0}function Nb(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;d=i;i=i+16|0;k=d+8|0;f=d;g=c[a+544>>2]|0;e=g+(b<<2)|0;h=g+(b+1<<2)|0;j=a+412|0;l=(c[j>>2]|0)+((c[h>>2]^1)*12|0)|0;g=g+(b+2<<2)|0;m=c[g>>2]|0;c[k>>2]=b;c[k+4>>2]=m;qc(l,k);g=(c[j>>2]|0)+((c[g>>2]^1)*12|0)|0;h=c[h>>2]|0;c[f>>2]=b;c[f+4>>2]=h;qc(g,f);if(!(c[e>>2]&4)){m=a+208|0;l=m;l=ne(c[l>>2]|0,c[l+4>>2]|0,1,0)|0;c[m>>2]=l;c[m+4>>2]=F;m=a+224|0;l=m;l=ne((c[e>>2]|0)>>>5|0,0,c[l>>2]|0,c[l+4>>2]|0)|0;c[m>>2]=l;c[m+4>>2]=F;i=d;return}else{m=a+216|0;l=m;l=ne(c[l>>2]|0,c[l+4>>2]|0,1,0)|0;c[m>>2]=l;c[m+4>>2]=F;m=a+232|0;l=m;l=ne((c[e>>2]|0)>>>5|0,0,c[l>>2]|0,c[l+4>>2]|0)|0;c[m>>2]=l;c[m+4>>2]=F;i=d;return}}function Ob(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0;g=i;i=i+16|0;l=g+4|0;j=g;h=c[b+544>>2]|0;f=h+(d<<2)|0;k=c[h+(d+1<<2)>>2]^1;if(!e){c[l>>2]=k;e=b+428|0;m=c[e>>2]|0;k=m+k|0;if(!(a[k>>0]|0)){a[k>>0]=1;mc(b+444|0,l);m=c[e>>2]|0}d=c[h+(d+2<<2)>>2]^1;c[j>>2]=d;d=m+d|0;if(!(a[d>>0]|0)){a[d>>0]=1;mc(b+444|0,j)}}else{j=b+412|0;e=c[j>>2]|0;l=e+(k*12|0)|0;h=h+(d+2<<2)|0;k=e+(k*12|0)+4|0;m=c[k>>2]|0;a:do if((m|0)>0){p=c[l>>2]|0;o=0;while(1){n=o+1|0;if((c[p+(o<<3)>>2]|0)==(d|0)){n=o;break a}if((n|0)<(m|0))o=n;else break}}else n=0;while(0);m=m+ -1|0;if((n|0)<(m|0)){do{e=c[l>>2]|0;m=n;n=n+1|0;o=e+(n<<3)|0;p=c[o+4>>2]|0;m=e+(m<<3)|0;c[m>>2]=c[o>>2];c[m+4>>2]=p;m=(c[k>>2]|0)+ -1|0}while((n|0)<(m|0));e=c[j>>2]|0}c[k>>2]=m;j=c[h>>2]^1;h=e+(j*12|0)|0;j=e+(j*12|0)+4|0;k=c[j>>2]|0;b:do if((k|0)>0){e=c[h>>2]|0;m=0;while(1){l=m+1|0;if((c[e+(m<<3)>>2]|0)==(d|0)){l=m;break b}if((l|0)<(k|0))m=l;else break}}else l=0;while(0);d=k+ -1|0;if((l|0)<(d|0))do{n=c[h>>2]|0;d=l;l=l+1|0;o=n+(l<<3)|0;p=c[o+4>>2]|0;d=n+(d<<3)|0;c[d>>2]=c[o>>2];c[d+4>>2]=p;d=(c[j>>2]|0)+ -1|0}while((l|0)<(d|0));c[j>>2]=d}if(!(c[f>>2]&4)){p=b+208|0;o=p;o=ne(c[o>>2]|0,c[o+4>>2]|0,-1,-1)|0;c[p>>2]=o;c[p+4>>2]=F;p=b+224|0;o=p;o=je(c[o>>2]|0,c[o+4>>2]|0,(c[f>>2]|0)>>>5|0,0)|0;c[p>>2]=o;c[p+4>>2]=F;i=g;return}else{p=b+216|0;o=p;o=ne(c[o>>2]|0,c[o+4>>2]|0,-1,-1)|0;c[p>>2]=o;c[p+4>>2]=F;p=b+232|0;o=p;o=je(c[o>>2]|0,c[o+4>>2]|0,(c[f>>2]|0)>>>5|0,0)|0;c[p>>2]=o;c[p+4>>2]=F;i=g;return}}function Pb(b,e){b=b|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0;h=i;g=b+544|0;m=c[g>>2]|0;f=m+(e<<2)|0;Ob(b,e,0);m=c[m+(e+1<<2)>>2]|0;j=m>>1;m=(d[(c[b+332>>2]|0)+j>>0]|0)^m&1;o=a[528]|0;n=o&255;if((((m&255)<<24>>24==o<<24>>24&(n>>>1^1)|n&2&m|0)!=0?(k=(c[b+396>>2]|0)+(j<<3)|0,l=c[k>>2]|0,(l|0)!=-1):0)?((c[g>>2]|0)+(l<<2)|0)==(f|0):0)c[k>>2]=-1;c[f>>2]=c[f>>2]&-4|1;n=c[(c[g>>2]|0)+(e<<2)>>2]|0;o=b+556|0;c[o>>2]=((((n>>>3&1)+(n>>>5)<<2)+4|0)>>>2)+(c[o>>2]|0);i=h;return}function Qb(b,e){b=b|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0;f=i;g=c[e>>2]|0;if(g>>>0<=31){l=0;i=f;return l|0}h=c[b+332>>2]|0;j=a[528]|0;k=j&255;l=k&2;k=k>>>1^1;b=0;while(1){m=c[e+(b<<2)+4>>2]|0;m=(d[h+(m>>1)>>0]|0)^m&1;b=b+1|0;if((m&255)<<24>>24==j<<24>>24&k|l&m){g=1;e=5;break}if((b|0)>=(g>>>5|0)){g=0;e=5;break}}if((e|0)==5){i=f;return g|0}return 0}function Rb(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0;g=i;e=b+296|0;if((c[e>>2]|0)<=(d|0)){i=g;return}f=b+284|0;s=c[f>>2]|0;j=b+292|0;t=c[j>>2]|0;u=c[t+(d<<2)>>2]|0;if((s|0)>(u|0)){r=b+280|0;m=b+332|0;l=b+88|0;k=b+348|0;n=b+460|0;p=b+476|0;q=b+472|0;o=b+380|0;do{s=s+ -1|0;u=c[(c[r>>2]|0)+(s<<2)>>2]>>1;a[(c[m>>2]|0)+u>>0]=a[544]|0;t=c[l>>2]|0;if((t|0)<=1){if((t|0)==1?(s|0)>(c[(c[j>>2]|0)+((c[e>>2]|0)+ -1<<2)>>2]|0):0)h=7}else h=7;if((h|0)==7){h=0;a[(c[k>>2]|0)+u>>0]=c[(c[r>>2]|0)+(s<<2)>>2]&1}if(!((c[p>>2]|0)>(u|0)?(c[(c[q>>2]|0)+(u<<2)>>2]|0)>-1:0))h=11;if((h|0)==11?(h=0,(a[(c[o>>2]|0)+u>>0]|0)!=0):0)lc(n,u);t=c[j>>2]|0;u=c[t+(d<<2)>>2]|0}while((s|0)>(u|0));s=c[f>>2]|0}c[b+512>>2]=u;b=c[t+(d<<2)>>2]|0;if((s-b|0)>0)c[f>>2]=b;if(((c[e>>2]|0)-d|0)<=0){i=g;return}c[e>>2]=d;i=g;return}function Sb(b){b=b|0;var d=0,e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0.0,r=0;d=i;f=b+72|0;q=+h[f>>3]*1389796.0;q=q- +(~~(q/2147483647.0)|0)*2147483647.0;h[f>>3]=q;l=b+464|0;if(q/2147483647.0<+h[b+64>>3]?(m=c[l>>2]|0,(m|0)!=0):0){q=q*1389796.0;q=q- +(~~(q/2147483647.0)|0)*2147483647.0;h[f>>3]=q;m=c[(c[b+460>>2]|0)+(~~(+(m|0)*(q/2147483647.0))<<2)>>2]|0;o=a[(c[b+332>>2]|0)+m>>0]|0;n=a[544]|0;p=n&255;if(((p>>>1^1)&o<<24>>24==n<<24>>24|o&2&p|0)!=0?(a[(c[b+380>>2]|0)+m>>0]|0)!=0:0){p=b+176|0;o=p;o=ne(c[o>>2]|0,c[o+4>>2]|0,1,0)|0;c[p>>2]=o;c[p+4>>2]=F}}else m=-1;n=b+460|0;p=b+332|0;o=b+380|0;while(1){if(((m|0)!=-1?(r=a[(c[p>>2]|0)+m>>0]|0,j=a[544]|0,e=j&255,g=e>>>1^1,(g&r<<24>>24==j<<24>>24|r&2&e|0)!=0):0)?(a[(c[o>>2]|0)+m>>0]|0)!=0:0)break;if(!(c[l>>2]|0)){e=-2;k=17;break}m=rc(n)|0}if((k|0)==17){i=d;return e|0}l=a[(c[b+364>>2]|0)+m>>0]|0;k=l&255;if(!(g&l<<24>>24==j<<24>>24|e&2&k)){p=a[528]|0;r=p&255;r=((r>>>1^1)&l<<24>>24==p<<24>>24|k&2&r|0)!=0|m<<1;i=d;return r|0}if(!(a[b+92>>0]|0)){r=(a[(c[b+348>>2]|0)+m>>0]|0)!=0|m<<1;i=d;return r|0}else{q=+h[f>>3]*1389796.0;q=q- +(~~(q/2147483647.0)|0)*2147483647.0;h[f>>3]=q;r=q/2147483647.0<.5|m<<1;i=d;return r|0}return 0}function Tb(b,d,e,f){b=b|0;d=d|0;e=e|0;f=f|0;var j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0.0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,G=0,H=0,I=0,J=0,K=0,L=0,M=0,N=0,O=0,P=0,Q=0,R=0,S=0,T=0.0,U=0;j=i;i=i+16|0;p=j+8|0;t=j+4|0;n=j;m=e+4|0;k=c[m>>2]|0;l=e+8|0;if((k|0)==(c[l>>2]|0)){q=(k>>1)+2&-2;q=(q|0)<2?2:q;if((q|0)>(2147483647-k|0)){S=va(1)|0;Ta(S|0,48,0)}R=c[e>>2]|0;S=q+k|0;c[l>>2]=S;S=Ud(R,S<<2)|0;c[e>>2]=S;if((S|0)==0?(c[(Oa()|0)>>2]|0)==12:0){S=va(1)|0;Ta(S|0,48,0)}k=c[m>>2]|0}l=(c[e>>2]|0)+(k<<2)|0;if(l){c[l>>2]=0;k=c[m>>2]|0}c[m>>2]=k+1;q=b+544|0;H=b+280|0;k=b+588|0;l=b+396|0;C=b+504|0;E=b+316|0;D=b+540|0;B=b+476|0;A=b+472|0;z=b+460|0;y=b+488|0;x=b+296|0;v=b+496|0;w=b+272|0;G=b+268|0;J=-2;I=(c[b+284>>2]|0)+ -1|0;K=0;do{L=c[q>>2]|0;d=L+(d<<2)|0;M=c[d>>2]|0;if((M&4|0)!=0?(r=+h[v>>3],S=d+(M>>>5<<2)+4|0,T=r+ +g[S>>2],g[S>>2]=T,T>1.0e20):0){O=c[w>>2]|0;if((O|0)>0){N=c[G>>2]|0;M=0;do{S=L+(c[N+(M<<2)>>2]<<2)|0;S=S+((c[S>>2]|0)>>>5<<2)+4|0;g[S>>2]=+g[S>>2]*1.0e-20;M=M+1|0}while((M|0)!=(O|0))}h[v>>3]=r*1.0e-20}J=(J|0)!=-2&1;if(J>>>0<(c[d>>2]|0)>>>5>>>0)do{M=c[d+(J<<2)+4>>2]|0;c[t>>2]=M;M=M>>1;L=(c[k>>2]|0)+M|0;do if((a[L>>0]|0)==0?(c[(c[l>>2]|0)+(M<<3)+4>>2]|0)>0:0){O=c[E>>2]|0;S=O+(M<<3)|0;T=+h[C>>3]+ +h[S>>3];h[S>>3]=T;if(T>1.0e+100){P=c[D>>2]|0;if((P|0)>0){N=0;do{S=O+(N<<3)|0;h[S>>3]=+h[S>>3]*1.0e-100;N=N+1|0}while((N|0)!=(P|0))}h[C>>3]=+h[C>>3]*1.0e-100}if((c[B>>2]|0)>(M|0)?(u=c[A>>2]|0,s=c[u+(M<<2)>>2]|0,(s|0)>-1):0){N=c[z>>2]|0;O=c[N+(s<<2)>>2]|0;a:do if(!s)R=0;else{S=s;while(1){R=S;S=S+ -1>>1;Q=N+(S<<2)|0;P=c[Q>>2]|0;U=c[c[y>>2]>>2]|0;if(!(+h[U+(O<<3)>>3]>+h[U+(P<<3)>>3]))break a;c[N+(R<<2)>>2]=P;c[u+(c[Q>>2]<<2)>>2]=R;if(!S){R=0;break}}}while(0);c[N+(R<<2)>>2]=O;c[u+(O<<2)>>2]=R}a[L>>0]=1;if((c[(c[l>>2]|0)+(M<<3)+4>>2]|0)<(c[x>>2]|0)){mc(e,t);break}else{K=K+1|0;break}}while(0);J=J+1|0}while((J|0)<((c[d>>2]|0)>>>5|0));d=c[H>>2]|0;L=c[k>>2]|0;do{J=I;I=I+ -1|0;J=c[d+(J<<2)>>2]|0;N=J>>1;M=L+N|0}while((a[M>>0]|0)==0);d=c[(c[l>>2]|0)+(N<<3)>>2]|0;a[M>>0]=0;K=K+ -1|0}while((K|0)>0);c[c[e>>2]>>2]=J^1;t=b+616|0;v=c[t>>2]|0;s=b+620|0;if(!v)w=c[s>>2]|0;else{c[s>>2]=0;w=0}u=c[m>>2]|0;if((w|0)<(u|0)){y=b+624|0;x=c[y>>2]|0;if((x|0)<(u|0)){U=u+1-x&-2;w=(x>>1)+2&-2;w=(U|0)>(w|0)?U:w;if((w|0)>(2147483647-x|0)){U=va(1)|0;Ta(U|0,48,0)}U=w+x|0;c[y>>2]=U;v=Ud(v,U<<2)|0;c[t>>2]=v;if((v|0)==0?(c[(Oa()|0)>>2]|0)==12:0){U=va(1)|0;Ta(U|0,48,0)}}w=c[s>>2]|0;b:do if((w|0)<(u|0))while(1){v=v+(w<<2)|0;if(v)c[v>>2]=0;w=w+1|0;if((w|0)==(u|0))break b;v=c[t>>2]|0}while(0);c[s>>2]=u;u=c[m>>2]|0}if((u|0)>0){w=c[t>>2]|0;v=c[e>>2]|0;x=0;do{c[w+(x<<2)>>2]=c[v+(x<<2)>>2];x=x+1|0;u=c[m>>2]|0}while((x|0)<(u|0))}v=c[b+84>>2]|0;if((v|0)==1)if((u|0)>1){n=c[e>>2]|0;o=1;v=1;while(1){u=c[n+(o<<2)>>2]|0;p=c[l>>2]|0;w=c[p+(u>>1<<3)>>2]|0;c:do if((w|0)!=-1){x=(c[q>>2]|0)+(w<<2)|0;y=c[x>>2]|0;if(y>>>0>63){w=c[k>>2]|0;z=1;while(1){U=c[x+(z<<2)+4>>2]>>1;if((a[w+U>>0]|0)==0?(c[p+(U<<3)+4>>2]|0)>0:0)break;z=z+1|0;if((z|0)>=(y>>>5|0))break c}c[n+(v<<2)>>2]=u;v=v+1|0}}else{c[n+(v<<2)>>2]=u;v=v+1|0}while(0);o=o+1|0;p=c[m>>2]|0;if((o|0)>=(p|0)){n=p;break}}}else{n=u;o=1;v=1}else if((v|0)==2)if((u|0)>1){q=1;v=1;do{w=c[e>>2]|0;u=c[w+(q<<2)>>2]|0;if((c[(c[l>>2]|0)+(u>>1<<3)>>2]|0)!=-1){c[n>>2]=u;c[p+0>>2]=c[n+0>>2];if(!(Ub(b,p)|0)){u=c[e>>2]|0;w=u;u=c[u+(q<<2)>>2]|0;o=62}}else o=62;if((o|0)==62){o=0;c[w+(v<<2)>>2]=u;v=v+1|0}q=q+1|0;u=c[m>>2]|0}while((q|0)<(u|0));n=u;o=q}else{n=u;o=1;v=1}else{n=u;o=u;v=u}U=b+240|0;S=U;S=ne(c[S>>2]|0,c[S+4>>2]|0,n|0,((n|0)<0)<<31>>31|0)|0;c[U>>2]=S;c[U+4>>2]=F;o=o-v|0;if((o|0)>0){n=n-o|0;c[m>>2]=n}U=b+248|0;S=U;S=ne(c[S>>2]|0,c[S+4>>2]|0,n|0,((n|0)<0)<<31>>31|0)|0;c[U>>2]=S;c[U+4>>2]=F;if((n|0)==1)e=0;else{e=c[e>>2]|0;if((n|0)>2){b=c[l>>2]|0;m=2;o=1;do{o=(c[b+(c[e+(m<<2)>>2]>>1<<3)+4>>2]|0)>(c[b+(c[e+(o<<2)>>2]>>1<<3)+4>>2]|0)?m:o;m=m+1|0}while((m|0)<(n|0))}else o=1;S=e+(o<<2)|0;U=c[S>>2]|0;e=e+4|0;c[S>>2]=c[e>>2];c[e>>2]=U;e=c[(c[l>>2]|0)+(U>>1<<3)+4>>2]|0}c[f>>2]=e;if((c[s>>2]|0)>0)f=0;else{i=j;return}do{a[(c[k>>2]|0)+(c[(c[t>>2]|0)+(f<<2)>>2]>>1)>>0]=0;f=f+1|0}while((f|0)<(c[s>>2]|0));i=j;return}function Ub(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0;e=i;n=c[d>>2]|0;l=b+396|0;q=c[l>>2]|0;k=b+544|0;s=(c[k>>2]|0)+(c[q+(n>>1<<3)>>2]<<2)|0;h=b+604|0;f=b+608|0;if(c[h>>2]|0)c[f>>2]=0;g=b+588|0;j=b+612|0;b=b+616|0;o=1;while(1){if(o>>>0<(c[s>>2]|0)>>>5>>>0){r=c[s+(o<<2)+4>>2]|0;p=r>>1;if((c[q+(p<<3)+4>>2]|0)!=0?(m=a[(c[g>>2]|0)+p>>0]|0,(m+ -1<<24>>24&255)>=2):0){s=c[f>>2]|0;t=(s|0)==(c[j>>2]|0);if(m<<24>>24==3?1:(c[q+(p<<3)>>2]|0)==-1){k=8;break}if(t){q=(s>>1)+2&-2;q=(q|0)<2?2:q;if((q|0)>(2147483647-s|0)){k=24;break}u=c[h>>2]|0;t=q+s|0;c[j>>2]=t;t=Ud(u,t<<3)|0;c[h>>2]=t;if((t|0)==0?(c[(Oa()|0)>>2]|0)==12:0){k=24;break}s=c[f>>2]|0}c[f>>2]=s+1;q=(c[h>>2]|0)+(s<<3)|0;if(q){u=q;c[u>>2]=o;c[u+4>>2]=n}c[d>>2]=r;s=c[l>>2]|0;n=r;q=s;s=(c[k>>2]|0)+(c[s+(p<<3)>>2]<<2)|0;o=0}}else{n=(c[g>>2]|0)+(n>>1)|0;if(!(a[n>>0]|0)){a[n>>0]=2;mc(b,d)}n=c[f>>2]|0;if(!n){f=1;k=34;break}u=n+ -1|0;n=c[h>>2]|0;o=c[n+(u<<3)>>2]|0;n=c[n+(u<<3)+4>>2]|0;c[d>>2]=n;q=c[l>>2]|0;s=(c[k>>2]|0)+(c[q+(n>>1<<3)>>2]<<2)|0;c[f>>2]=u}o=o+1|0}if((k|0)==8){if(t){k=(s>>1)+2&-2;k=(k|0)<2?2:k;if((k|0)>(2147483647-s|0)){u=va(1)|0;Ta(u|0,48,0)}t=c[h>>2]|0;u=k+s|0;c[j>>2]=u;u=Ud(t,u<<3)|0;c[h>>2]=u;if((u|0)==0?(c[(Oa()|0)>>2]|0)==12:0){u=va(1)|0;Ta(u|0,48,0)}s=c[f>>2]|0}j=s+1|0;c[f>>2]=j;k=(c[h>>2]|0)+(s<<3)|0;if(k){j=k;c[j>>2]=0;c[j+4>>2]=n;j=c[f>>2]|0}if((j|0)>0)k=0;else{u=0;i=e;return u|0}do{l=(c[g>>2]|0)+(c[(c[h>>2]|0)+(k<<3)+4>>2]>>1)|0;if(!(a[l>>0]|0)){a[l>>0]=3;mc(b,(c[h>>2]|0)+(k<<3)+4|0);j=c[f>>2]|0}k=k+1|0}while((k|0)<(j|0));f=0;i=e;return f|0}else if((k|0)==24)Ta(va(1)|0,48,0);else if((k|0)==34){i=e;return f|0}return 0}function Vb(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0;j=i;i=i+32|0;h=j+16|0;g=j+12|0;k=j+8|0;f=j;n=e+20|0;l=e+16|0;if((c[n>>2]|0)>0){m=0;do{a[(c[e>>2]|0)+(c[(c[l>>2]|0)+(m<<2)>>2]|0)>>0]=0;m=m+1|0}while((m|0)<(c[n>>2]|0))}if(c[l>>2]|0)c[n>>2]=0;m=c[d>>2]|0;c[k>>2]=m;c[g>>2]=m;c[h+0>>2]=c[g+0>>2];sc(e,h,0);l=(c[e>>2]|0)+m|0;if(!(a[l>>0]|0)){a[l>>0]=1;mc(e+16|0,k)}if(!(c[b+296>>2]|0)){i=j;return}d=m>>1;o=b+588|0;a[(c[o>>2]|0)+d>>0]=1;p=c[b+284>>2]|0;n=b+292|0;s=c[c[n>>2]>>2]|0;if((p|0)>(s|0)){k=b+280|0;l=b+396|0;m=e+16|0;b=b+544|0;do{p=p+ -1|0;r=c[(c[k>>2]|0)+(p<<2)>>2]|0;q=r>>1;if(a[(c[o>>2]|0)+q>>0]|0){s=c[l>>2]|0;t=c[s+(q<<3)>>2]|0;a:do if((t|0)==-1){r=r^1;c[f>>2]=r;c[g>>2]=r;c[h+0>>2]=c[g+0>>2];sc(e,h,0);r=(c[e>>2]|0)+r|0;if(!(a[r>>0]|0)){a[r>>0]=1;mc(m,f)}}else{r=(c[b>>2]|0)+(t<<2)|0;t=c[r>>2]|0;if(t>>>0>63){u=1;while(1){v=c[r+(u<<2)+4>>2]>>1;if((c[s+(v<<3)+4>>2]|0)>0){a[(c[o>>2]|0)+v>>0]=1;t=c[r>>2]|0}u=u+1|0;if((u|0)>=(t>>>5|0))break a;s=c[l>>2]|0}}}while(0);a[(c[o>>2]|0)+q>>0]=0;s=c[c[n>>2]>>2]|0}}while((p|0)>(s|0))}a[(c[o>>2]|0)+d>>0]=0;i=j;return}function Wb(b){b=b|0;var e=0,f=0,j=0,k=0,l=0,m=0,n=0.0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0;f=i;i=i+16|0;p=f+4|0;u=f;e=b+272|0;w=c[e>>2]|0;n=+h[b+496>>3]/+(w|0);k=b+544|0;l=b+268|0;v=c[l>>2]|0;c[u>>2]=k;c[p+0>>2]=c[u+0>>2];tc(v,w,p);p=c[e>>2]|0;if((p|0)>0){m=b+332|0;o=b+396|0;q=0;v=0;do{t=c[l>>2]|0;u=c[t+(q<<2)>>2]|0;w=c[k>>2]|0;r=w+(u<<2)|0;s=c[r>>2]|0;do if(s>>>0>95){x=c[w+(u+1<<2)>>2]|0;w=x>>1;x=(d[(c[m>>2]|0)+w>>0]|0)^x&1;z=a[528]|0;y=z&255;if(((x&255)<<24>>24==z<<24>>24&(y>>>1^1)|y&2&x|0)!=0?(z=c[(c[o>>2]|0)+(w<<3)>>2]|0,(z|0)!=-1&(z|0)==(u|0)):0){j=9;break}if((q|0)>=((p|0)/2|0|0)?!(+g[r+(s>>>5<<2)+4>>2]<n):0){j=9;break}Pb(b,u)}else j=9;while(0);if((j|0)==9){j=0;c[t+(v<<2)>>2]=u;v=v+1|0}q=q+1|0;p=c[e>>2]|0}while((q|0)<(p|0))}else{q=0;v=0}j=q-v|0;if((j|0)>0)c[e>>2]=p-j;if(!(+((c[b+556>>2]|0)>>>0)>+h[b+96>>3]*+((c[b+548>>2]|0)>>>0))){i=f;return}gb[c[(c[b>>2]|0)+8>>2]&31](b);i=f;return}function Xb(b,e){b=b|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0;f=i;g=e+4|0;m=c[g>>2]|0;if((m|0)>0){j=b+544|0;h=b+332|0;k=0;l=0;do{u=c[e>>2]|0;p=c[u+(k<<2)>>2]|0;m=(c[j>>2]|0)+(p<<2)|0;o=c[m>>2]|0;do if(o>>>0>31){v=c[h>>2]|0;r=a[528]|0;q=r&255;w=q&2;q=q>>>1^1;s=o>>>5;t=0;do{x=c[m+(t<<2)+4>>2]|0;x=(d[v+(x>>1)>>0]|0)^x&1;t=t+1|0;if((x&255)<<24>>24==r<<24>>24&q|w&x){n=7;break}}while((t|0)<(s|0));if((n|0)==7){n=0;Pb(b,p);break}if(o>>>0>95){n=a[536]|0;q=o>>>5;p=2;do{r=m+(p<<2)+4|0;x=c[r>>2]|0;x=(d[(c[h>>2]|0)+(x>>1)>>0]|0)^x&1;w=n&255;if((x&255)<<24>>24==n<<24>>24&(w>>>1^1)|w&2&x){c[r>>2]=c[m+(q+ -1<<2)+4>>2];o=c[m>>2]|0;if(o&8){o=o>>>5;c[m+(o+ -1<<2)+4>>2]=c[m+(o<<2)+4>>2];o=c[m>>2]|0}o=o+ -32|0;c[m>>2]=o;p=p+ -1|0}p=p+1|0;q=o>>>5}while((p|0)<(q|0));p=c[e>>2]|0;u=p;p=c[p+(k<<2)>>2]|0;n=16}else n=16}else n=16;while(0);if((n|0)==16){n=0;c[u+(l<<2)>>2]=p;l=l+1|0}k=k+1|0;m=c[g>>2]|0}while((k|0)<(m|0))}else{k=0;l=0}e=k-l|0;if((e|0)<=0){i=f;return}c[g>>2]=m-e;i=f;return}function Yb(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0;g=i;i=i+16|0;e=g+4|0;h=g;c[e>>2]=0;d=e+4|0;c[d>>2]=0;f=e+8|0;c[f>>2]=0;c[h>>2]=0;j=b+540|0;n=c[j>>2]|0;if((n|0)>0){l=b+380|0;k=b+332|0;m=0;do{if((a[(c[l>>2]|0)+m>>0]|0)!=0?(p=a[(c[k>>2]|0)+m>>0]|0,q=a[544]|0,o=q&255,((o>>>1^1)&p<<24>>24==q<<24>>24|p&2&o|0)!=0):0){nc(e,h);n=c[j>>2]|0}m=m+1|0;c[h>>2]=m}while((m|0)<(n|0))}uc(b+460|0,e);b=c[e>>2]|0;if(!b){i=g;return}c[d>>2]=0;Td(b);c[e>>2]=0;c[f>>2]=0;i=g;return}function Zb(b){b=b|0;var d=0,e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0;d=i;f=b+492|0;if((a[f>>0]|0)!=0?(Mb(b)|0)==-1:0){f=b+284|0;g=b+516|0;if((c[f>>2]|0)==(c[g>>2]|0)){s=1;i=d;return s|0}j=b+520|0;s=j;r=c[s+4>>2]|0;if((r|0)>0|(r|0)==0&(c[s>>2]|0)>>>0>0){s=1;i=d;return s|0}Xb(b,b+268|0);if(a[b+536>>0]|0){Xb(b,b+256|0);l=b+564|0;k=b+568|0;if((c[k>>2]|0)>0){n=b+588|0;m=0;do{a[(c[n>>2]|0)+(c[(c[l>>2]|0)+(m<<2)>>2]|0)>>0]=1;m=m+1|0}while((m|0)<(c[k>>2]|0))}p=c[f>>2]|0;if((p|0)>0){m=c[b+280>>2]|0;n=c[b+588>>2]|0;q=0;o=0;do{r=c[m+(q<<2)>>2]|0;if(!(a[n+(r>>1)>>0]|0)){c[m+(o<<2)>>2]=r;p=c[f>>2]|0;o=o+1|0}q=q+1|0}while((q|0)<(p|0))}else{q=0;o=0}m=q-o|0;if((m|0)>0){p=p-m|0;c[f>>2]=p}c[b+512>>2]=p;a:do if((c[k>>2]|0)>0){o=b+588|0;m=0;do{a[(c[o>>2]|0)+(c[(c[l>>2]|0)+(m<<2)>>2]|0)>>0]=0;m=m+1|0;n=c[k>>2]|0}while((m|0)<(n|0));if((n|0)>0){n=b+580|0;o=b+584|0;m=b+576|0;p=0;while(1){r=c[n>>2]|0;if((r|0)==(c[o>>2]|0)){q=(r>>1)+2&-2;q=(q|0)<2?2:q;if((q|0)>(2147483647-r|0)){e=28;break}s=c[m>>2]|0;q=q+r|0;c[o>>2]=q;q=Ud(s,q<<2)|0;c[m>>2]=q;if((q|0)==0?(c[(Oa()|0)>>2]|0)==12:0){e=28;break}r=c[n>>2]|0}else q=c[m>>2]|0;s=q+(r<<2)|0;if(s){c[s>>2]=0;r=c[n>>2]|0}c[n>>2]=r+1;s=c[l>>2]|0;c[q+(r<<2)>>2]=c[s+(p<<2)>>2];p=p+1|0;if((p|0)>=(c[k>>2]|0))break a}if((e|0)==28)Ta(va(1)|0,48,0)}else e=21}else e=21;while(0);if((e|0)==21)s=c[l>>2]|0;if(s)c[k>>2]=0}if(+((c[b+556>>2]|0)>>>0)>+h[b+96>>3]*+((c[b+548>>2]|0)>>>0))gb[c[(c[b>>2]|0)+8>>2]&31](b);Yb(b);c[g>>2]=c[f>>2];r=b+224|0;s=b+232|0;r=ne(c[s>>2]|0,c[s+4>>2]|0,c[r>>2]|0,c[r+4>>2]|0)|0;s=j;c[s>>2]=r;c[s+4>>2]=F;s=1;i=d;return s|0}a[f>>0]=0;s=0;i=d;return s|0}function _b(b,e,f){b=b|0;e=e|0;f=f|0;var j=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,G=0,H=0,I=0,J=0,K=0,L=0,M=0,N=0,O=0,P=0,Q=0,R=0,T=0,U=0,V=0,W=0,X=0,Y=0,Z=0,_=0,$=0,aa=0,ba=0,ca=0,da=0,ea=0,fa=0.0,ga=0,ha=0,ia=0,ja=0.0,ka=0,la=0,ma=0,na=0,oa=0,pa=0,qa=0.0,ra=0,sa=0,ta=0.0;n=i;i=i+64|0;_=n;G=n+60|0;B=n+56|0;j=n+44|0;$=n+40|0;c[j>>2]=0;m=j+4|0;c[m>>2]=0;l=j+8|0;c[l>>2]=0;N=e+160|0;M=N;M=ne(c[M>>2]|0,c[M+4>>2]|0,1,0)|0;c[N>>2]=M;c[N+4>>2]=F;N=(f|0)<0;M=e+680|0;L=e+664|0;K=e+672|0;q=e+296|0;w=e+272|0;o=e+284|0;I=e+640|0;E=e+308|0;D=e+304|0;r=e+332|0;H=e+292|0;ba=e+168|0;t=e+396|0;v=e+280|0;J=e+184|0;C=e+192|0;u=e+48|0;U=e+504|0;Y=e+56|0;aa=e+496|0;ca=e+656|0;O=e+144|0;P=e+648|0;Q=e+128|0;R=e+44|0;T=e+200|0;V=e+208|0;W=e+224|0;X=e+216|0;s=e+232|0;Z=e+540|0;p=e+292|0;x=e+544|0;z=e+276|0;y=e+268|0;A=e+268|0;da=0;a:while(1){ea=N|(da|0)<(f|0);while(1){ga=Mb(e)|0;if((ga|0)!=-1)break;if(!ea){ga=41;break a}if(a[M>>0]|0){ga=41;break a}ga=L;ha=c[ga+4>>2]|0;if((ha|0)>=0?(sa=C,ra=c[sa+4>>2]|0,!(ra>>>0<ha>>>0|((ra|0)==(ha|0)?(c[sa>>2]|0)>>>0<(c[ga>>2]|0)>>>0:0))):0){ga=41;break a}ga=K;ha=c[ga+4>>2]|0;if((ha|0)>=0?(sa=J,ra=c[sa+4>>2]|0,!(ra>>>0<ha>>>0|((ra|0)==(ha|0)?(c[sa>>2]|0)>>>0<(c[ga>>2]|0)>>>0:0))):0){ga=41;break a}if((c[q>>2]|0)==0?!(Zb(e)|0):0){ga=50;break a}if(+((c[w>>2]|0)-(c[o>>2]|0)|0)>=+h[I>>3])Wb(e);while(1){ga=c[q>>2]|0;if((ga|0)>=(c[E>>2]|0)){ga=59;break}ka=c[(c[D>>2]|0)+(ga<<2)>>2]|0;ha=d[(c[r>>2]|0)+(ka>>1)>>0]|0;sa=ha^ka&1;ia=sa&255;pa=a[528]|0;ra=pa&255;if(!(ia<<24>>24==pa<<24>>24&(ra>>>1^1)|ra&2&sa)){ga=56;break}c[G>>2]=c[o>>2];nc(H,G)}if((ga|0)==56){ga=0;ra=a[536]|0;sa=ra&255;if((sa>>>1^1)&ia<<24>>24==ra<<24>>24|ha&2&sa){ga=57;break a}if((ka|0)==-2)ga=59}if((ga|0)==59){sa=ba;sa=ne(c[sa>>2]|0,c[sa+4>>2]|0,1,0)|0;ka=ba;c[ka>>2]=sa;c[ka+4>>2]=F;ka=Sb(e)|0;if((ka|0)==-2){ga=60;break a}}c[_>>2]=c[o>>2];nc(H,_);sa=ka>>1;a[(c[r>>2]|0)+sa>>0]=(ka&1^1)&255^1;ra=c[q>>2]|0;sa=(c[t>>2]|0)+(sa<<3)|0;c[sa>>2]=-1;c[sa+4>>2]=ra;sa=c[o>>2]|0;c[o>>2]=sa+1;c[(c[v>>2]|0)+(sa<<2)>>2]=ka}ra=C;ra=ne(c[ra>>2]|0,c[ra+4>>2]|0,1,0)|0;sa=C;c[sa>>2]=ra;c[sa+4>>2]=F;da=da+1|0;if(!(c[q>>2]|0)){ga=5;break}if(c[j>>2]|0)c[m>>2]=0;Tb(e,ga,j,B);Rb(e,c[B>>2]|0);if((c[m>>2]|0)==1){ra=c[c[j>>2]>>2]|0;sa=ra>>1;a[(c[r>>2]|0)+sa>>0]=(ra&1^1)&255^1;pa=c[q>>2]|0;sa=(c[t>>2]|0)+(sa<<3)|0;c[sa>>2]=-1;c[sa+4>>2]=pa;sa=c[o>>2]|0;c[o>>2]=sa+1;c[(c[v>>2]|0)+(sa<<2)>>2]=ra}else{ea=pc(x,j,1)|0;ga=c[w>>2]|0;if((ga|0)==(c[z>>2]|0)){ha=(ga>>1)+2&-2;ha=(ha|0)<2?2:ha;if((ha|0)>(2147483647-ga|0)){ga=14;break}ra=c[y>>2]|0;sa=ha+ga|0;c[z>>2]=sa;sa=Ud(ra,sa<<2)|0;c[y>>2]=sa;if((sa|0)==0?(c[(Oa()|0)>>2]|0)==12:0){ga=14;break}ga=c[w>>2]|0}c[w>>2]=ga+1;ga=(c[y>>2]|0)+(ga<<2)|0;if(ga)c[ga>>2]=ea;Nb(e,ea);ia=c[x>>2]|0;sa=ia+(ea<<2)|0;fa=+h[aa>>3];sa=sa+((c[sa>>2]|0)>>>5<<2)+4|0;ta=fa+ +g[sa>>2];g[sa>>2]=ta;if(ta>1.0e20){ha=c[w>>2]|0;if((ha|0)>0){ga=c[A>>2]|0;ka=0;do{sa=ia+(c[ga+(ka<<2)>>2]<<2)|0;sa=sa+((c[sa>>2]|0)>>>5<<2)+4|0;g[sa>>2]=+g[sa>>2]*1.0e-20;ka=ka+1|0}while((ka|0)!=(ha|0))}h[aa>>3]=fa*1.0e-20}ra=c[c[j>>2]>>2]|0;sa=ra>>1;a[(c[r>>2]|0)+sa>>0]=(ra&1^1)&255^1;pa=c[q>>2]|0;sa=(c[t>>2]|0)+(sa<<3)|0;c[sa>>2]=ea;c[sa+4>>2]=pa;sa=c[o>>2]|0;c[o>>2]=sa+1;c[(c[v>>2]|0)+(sa<<2)>>2]=ra}h[U>>3]=1.0/+h[u>>3]*+h[U>>3];h[aa>>3]=1.0/+h[Y>>3]*+h[aa>>3];sa=(c[ca>>2]|0)+ -1|0;c[ca>>2]=sa;if(sa)continue;fa=+h[O>>3]*+h[P>>3];h[P>>3]=fa;c[ca>>2]=~~fa;fa=+h[Q>>3]*+h[I>>3];h[I>>3]=fa;if((c[R>>2]|0)<=0)continue;ga=c[C>>2]|0;ea=c[T>>2]|0;oa=c[q>>2]|0;if(!oa)ha=o;else ha=c[p>>2]|0;ha=c[ha>>2]|0;na=c[V>>2]|0;ma=c[W>>2]|0;la=c[X>>2]|0;ka=s;ia=c[ka>>2]|0;ka=c[ka+4>>2]|0;ja=+(c[Z>>2]|0);qa=1.0/ja;if((oa|0)<0)ta=0.0;else{pa=0;ta=0.0;while(1){if(!pa)ra=0;else ra=c[(c[p>>2]|0)+(pa+ -1<<2)>>2]|0;if((pa|0)==(oa|0))sa=o;else sa=(c[p>>2]|0)+(pa<<2)|0;ta=ta+ +S(+qa,+(+(pa|0)))*+((c[sa>>2]|0)-ra|0);if((pa|0)==(oa|0))break;else pa=pa+1|0}}c[_>>2]=ga;c[_+4>>2]=ea-ha;c[_+8>>2]=na;c[_+12>>2]=ma;c[_+16>>2]=~~fa;c[_+20>>2]=la;sa=_+24|0;h[k>>3]=(+(ia>>>0)+4294967296.0*+(ka>>>0))/+(la|0);c[sa>>2]=c[k>>2];c[sa+4>>2]=c[k+4>>2];sa=_+32|0;h[k>>3]=ta/ja*100.0;c[sa>>2]=c[k>>2];c[sa+4>>2]=c[k+4>>2];La(1832,_|0)|0}if((ga|0)==5)a[b>>0]=a[536]|0;else if((ga|0)==14)Ta(va(1)|0,48,0);else if((ga|0)==41){fa=+(c[Z>>2]|0);ja=1.0/fa;r=c[q>>2]|0;if((r|0)<0)qa=0.0;else{q=0;qa=0.0;while(1){if(!q)s=0;else s=c[(c[p>>2]|0)+(q+ -1<<2)>>2]|0;if((q|0)==(r|0))t=o;else t=(c[p>>2]|0)+(q<<2)|0;qa=qa+ +S(+ja,+(+(q|0)))*+((c[t>>2]|0)-s|0);if((q|0)==(r|0))break;else q=q+1|0}}h[e+528>>3]=qa/fa;Rb(e,0);a[b>>0]=a[544]|0}else if((ga|0)==50)a[b>>0]=a[536]|0;else if((ga|0)==57){c[$>>2]=ka^1;sa=e+16|0;c[_+0>>2]=c[$+0>>2];Vb(e,_,sa);a[b>>0]=a[536]|0}else if((ga|0)==60)a[b>>0]=a[528]|0;b=c[j>>2]|0;if(!b){i=n;return}c[m>>2]=0;Td(b);c[j>>2]=0;c[l>>2]=0;i=n;return}function $b(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0.0,w=0,x=0,y=0,z=0.0,A=0,B=0;f=i;i=i+16|0;j=f;e=d+4|0;if(c[e>>2]|0)c[d+8>>2]=0;g=d+36|0;k=d+32|0;if((c[g>>2]|0)>0){l=d+16|0;m=0;do{a[(c[l>>2]|0)+(c[(c[k>>2]|0)+(m<<2)>>2]|0)>>0]=0;m=m+1|0}while((m|0)<(c[g>>2]|0))}if(c[k>>2]|0)c[g>>2]=0;k=d+492|0;if(!(a[k>>0]|0)){a[b>>0]=a[536]|0;i=f;return}l=d+152|0;y=l;y=ne(c[y>>2]|0,c[y+4>>2]|0,1,0)|0;c[l>>2]=y;c[l+4>>2]=F;z=+h[d+120>>3]*+(c[d+208>>2]|0);l=d+640|0;h[l>>3]=z;v=+(c[d+104>>2]|0);if(z<v)h[l>>3]=v;w=c[d+136>>2]|0;h[d+648>>3]=+(w|0);c[d+656>>2]=w;w=a[544]|0;l=d+44|0;if((c[l>>2]|0)>0){Ka(2288)|0;Ka(2368)|0;Ka(2448)|0;Ka(2528)|0;o=a[544]|0}else o=w;n=d+192|0;m=d+184|0;y=o&255;a:do if((y>>>1^1)&w<<24>>24==o<<24>>24|w&2&y){q=d+80|0;t=d+112|0;p=d+108|0;o=d+680|0;r=d+664|0;s=d+672|0;u=0;while(1){v=+h[t>>3];if(!(a[q>>0]|0))v=+S(+v,+(+(u|0)));else{y=u+1|0;if((u|0)>0){x=0;w=1;do{x=x+1|0;w=w<<1|1}while((w|0)<(y|0));y=w+ -1|0}else{x=0;y=0}if((y|0)!=(u|0)){w=u;do{A=y>>1;x=x+ -1|0;w=(w|0)%(A|0)|0;y=A+ -1|0}while((y|0)!=(w|0))}v=+S(+v,+(+(x|0)))}_b(j,d,~~(v*+(c[p>>2]|0)));w=a[j>>0]|0;if(a[o>>0]|0)break a;y=r;x=c[y+4>>2]|0;if((x|0)>=0?(A=n,B=c[A+4>>2]|0,!(B>>>0<x>>>0|((B|0)==(x|0)?(c[A>>2]|0)>>>0<(c[y>>2]|0)>>>0:0))):0)break a;y=s;x=c[y+4>>2]|0;if((x|0)>=0?(B=m,A=c[B+4>>2]|0,!(A>>>0<x>>>0|((A|0)==(x|0)?(c[B>>2]|0)>>>0<(c[y>>2]|0)>>>0:0))):0)break a;A=a[544]|0;B=A&255;if(!((B>>>1^1)&w<<24>>24==A<<24>>24|w&2&B))break;else u=u+1|0}}while(0);if((c[l>>2]|0)>0)Ka(2528)|0;A=a[528]|0;B=A&255;j=w&2;if(!((B>>>1^1)&w<<24>>24==A<<24>>24|j&B)){A=a[536]|0;B=A&255;if(((B>>>1^1)&w<<24>>24==A<<24>>24|j&B|0)!=0?(c[g>>2]|0)==0:0)a[k>>0]=0}else{g=d+540|0;jc(e,c[g>>2]|0);if((c[g>>2]|0)>0){j=d+332|0;k=0;do{a[(c[e>>2]|0)+k>>0]=a[(c[j>>2]|0)+k>>0]|0;k=k+1|0}while((k|0)<(c[g>>2]|0))}}Rb(d,0);a[b>>0]=w;i=f;return}function ac(b,e){b=b|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0;f=i;h=b+412|0;vc(h);k=b+540|0;if((c[k>>2]|0)>0){j=b+544|0;g=0;do{l=g<<1;n=c[h>>2]|0;m=n+(l*12|0)+4|0;if((c[m>>2]|0)>0){p=n+(l*12|0)|0;o=0;do{s=(c[p>>2]|0)+(o<<3)|0;n=c[s>>2]|0;q=c[j>>2]|0;r=q+(n<<2)|0;if(!(c[r>>2]&16)){t=wc(e,r)|0;c[s>>2]=t;c[r>>2]=c[r>>2]|16;c[q+(n+1<<2)>>2]=t}else c[s>>2]=c[q+(n+1<<2)>>2];o=o+1|0}while((o|0)<(c[m>>2]|0));m=c[h>>2]|0}else m=n;n=l|1;l=m+(n*12|0)+4|0;if((c[l>>2]|0)>0){r=m+(n*12|0)|0;q=0;do{m=(c[r>>2]|0)+(q<<3)|0;p=c[m>>2]|0;o=c[j>>2]|0;n=o+(p<<2)|0;if(!(c[n>>2]&16)){t=wc(e,n)|0;c[m>>2]=t;c[n>>2]=c[n>>2]|16;c[o+(p+1<<2)>>2]=t}else c[m>>2]=c[o+(p+1<<2)>>2];q=q+1|0}while((q|0)<(c[l>>2]|0))}g=g+1|0}while((g|0)<(c[k>>2]|0))}g=b+284|0;if((c[g>>2]|0)>0){l=b+280|0;k=b+396|0;j=b+544|0;h=b+332|0;m=0;do{r=c[k>>2]|0;p=r+(c[(c[l>>2]|0)+(m<<2)>>2]>>1<<3)|0;q=c[p>>2]|0;do if((q|0)!=-1){t=c[j>>2]|0;s=t+(q<<2)|0;o=(c[s>>2]&16|0)==0;if(o){u=c[t+(q+1<<2)>>2]|0;n=u>>1;u=(d[(c[h>>2]|0)+n>>0]|0)^u&1;w=a[528]|0;v=w&255;if(!((u&255)<<24>>24==w<<24>>24&(v>>>1^1)|v&2&u))break;w=c[r+(n<<3)>>2]|0;if(!((w|0)!=-1&(w|0)==(q|0)))break;if(o){w=wc(e,s)|0;c[p>>2]=w;c[s>>2]=c[s>>2]|16;c[t+(q+1<<2)>>2]=w;break}}c[p>>2]=c[t+(q+1<<2)>>2]}while(0);m=m+1|0}while((m|0)<(c[g>>2]|0))}g=b+272|0;n=c[g>>2]|0;if((n|0)>0){j=b+268|0;h=b+544|0;m=c[j>>2]|0;k=0;l=0;do{p=m+(k<<2)|0;o=c[p>>2]|0;r=c[h>>2]|0;q=r+(o<<2)|0;s=c[q>>2]|0;if((s&3|0)!=1){if(!(s&16)){n=wc(e,q)|0;c[p>>2]=n;c[q>>2]=c[q>>2]|16;c[r+(o+1<<2)>>2]=n;n=c[j>>2]|0;m=n;n=c[n+(k<<2)>>2]|0}else{n=c[r+(o+1<<2)>>2]|0;c[p>>2]=n}c[m+(l<<2)>>2]=n;n=c[g>>2]|0;l=l+1|0}k=k+1|0}while((k|0)<(n|0))}else{k=0;l=0}h=k-l|0;if((h|0)>0)c[g>>2]=n-h;g=b+260|0;m=c[g>>2]|0;if((m|0)>0){h=b+256|0;b=b+544|0;l=c[h>>2]|0;j=0;k=0;do{n=l+(j<<2)|0;p=c[n>>2]|0;o=c[b>>2]|0;r=o+(p<<2)|0;q=c[r>>2]|0;if((q&3|0)!=1){if(!(q&16)){m=wc(e,r)|0;c[n>>2]=m;c[r>>2]=c[r>>2]|16;c[o+(p+1<<2)>>2]=m;m=c[h>>2]|0;l=m;m=c[m+(j<<2)>>2]|0}else{m=c[o+(p+1<<2)>>2]|0;c[n>>2]=m}c[l+(k<<2)>>2]=m;m=c[g>>2]|0;k=k+1|0}j=j+1|0}while((j|0)<(m|0))}else{j=0;k=0}e=j-k|0;if((e|0)<=0){i=f;return}c[g>>2]=m-e;i=f;return}function bc(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0;g=i;i=i+32|0;j=g;d=g+8|0;e=b+548|0;f=b+556|0;h=(c[e>>2]|0)-(c[f>>2]|0)|0;c[d+0>>2]=0;c[d+4>>2]=0;c[d+8>>2]=0;c[d+12>>2]=0;gc(d,h);h=d+16|0;a[h>>0]=0;ac(b,d);if((c[b+44>>2]|0)>1){k=c[d+4>>2]<<2;c[j>>2]=c[e>>2]<<2;c[j+4>>2]=k;La(1888,j|0)|0}a[b+560>>0]=a[h>>0]|0;h=b+544|0;j=c[h>>2]|0;if(j)Td(j);c[h>>2]=c[d>>2];c[e>>2]=c[d+4>>2];c[b+552>>2]=c[d+8>>2];c[f>>2]=c[d+12>>2];i=g;return}function cc(){var d=0,e=0,f=0;d=i;i=i+16|0;e=d;a[528]=0;a[536]=1;a[544]=2;xb(552,608,624,2136,2144);c[138]=2168;h[72]=0.0;h[73]=1.0;a[592]=0;a[593]=0;b[297]=b[e+0>>1]|0;b[298]=b[e+2>>1]|0;b[299]=b[e+4>>1]|0;h[75]=.95;xb(664,720,736,2136,2144);c[166]=2168;h[86]=0.0;h[87]=1.0;a[704]=0;a[705]=0;b[353]=b[e+0>>1]|0;b[354]=b[e+2>>1]|0;b[355]=b[e+4>>1]|0;h[89]=.999;xb(776,832,848,2136,2144);c[194]=2168;h[100]=0.0;h[101]=1.0;a[816]=1;a[817]=1;b[409]=b[e+0>>1]|0;b[410]=b[e+2>>1]|0;b[411]=b[e+4>>1]|0;h[103]=0.0;xb(936,992,1008,2136,2144);c[234]=2168;h[120]=0.0;h[121]=v;a[976]=0;a[977]=0;b[489]=b[e+0>>1]|0;b[490]=b[e+2>>1]|0;b[491]=b[e+4>>1]|0;h[123]=91648253.0;xb(1048,1080,1096,2136,2016);c[262]=280;f=1068|0;c[f>>2]=0;c[f+4>>2]=2;c[269]=2;xb(1160,1192,1208,2136,2016);c[290]=280;f=1180|0;c[f>>2]=0;c[f+4>>2]=2;c[297]=2;xb(1272,1296,1312,2136,1992);c[318]=160;a[1292]=0;xb(1344,1368,1376,2136,1992);c[336]=160;a[1364]=1;xb(1408,1440,1448,2136,2016);c[352]=280;f=1428|0;c[f>>2]=1;c[f+4>>2]=2147483647;c[359]=100;xb(1480,1536,1544,2136,2144);c[370]=2168;h[188]=1.0;h[189]=v;a[1520]=0;a[1521]=0;b[761]=b[e+0>>1]|0;b[762]=b[e+2>>1]|0;b[763]=b[e+4>>1]|0;h[191]=2.0;xb(1584,1640,1648,2136,2144);c[396]=2168;h[201]=0.0;h[202]=v;a[1624]=0;a[1625]=0;b[813]=b[e+0>>1]|0;b[814]=b[e+2>>1]|0;b[815]=b[e+4>>1]|0;h[204]=.2;xb(1728,1760,1776,2136,2016);c[432]=280;e=1748|0;c[e>>2]=0;c[e+4>>2]=2147483647;c[439]=0;i=d;return}function dc(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function ec(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0,q=0.0,r=0.0;e=i;i=i+16|0;j=e;g=e+8|0;if((a[d>>0]|0)!=45){o=0;i=e;return o|0}m=d+1|0;f=b+4|0;k=c[f>>2]|0;l=a[k>>0]|0;a:do if(l<<24>>24){n=0;while(1){o=n;n=n+1|0;if((a[m>>0]|0)!=l<<24>>24){b=0;break}l=a[k+n>>0]|0;m=d+(o+2)|0;if(!(l<<24>>24))break a}i=e;return b|0}while(0);if((a[m>>0]|0)!=61){o=0;i=e;return o|0}k=m+1|0;q=+ce(k,g);if(!(c[g>>2]|0)){o=0;i=e;return o|0}r=+h[b+32>>3];if(q>=r?(a[b+41>>0]|0)==0|q!=r:0){o=c[p>>2]|0;n=c[f>>2]|0;c[j>>2]=k;c[j+4>>2]=n;Za(o|0,2024,j|0)|0;ab(1)}r=+h[b+24>>3];if(q<=r?(a[b+40>>0]|0)==0|q!=r:0){o=c[p>>2]|0;n=c[f>>2]|0;c[j>>2]=k;c[j+4>>2]=n;Za(o|0,2080,j|0)|0;ab(1)}h[b+48>>3]=q;o=1;i=e;return o|0}function fc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,j=0,l=0.0,m=0,n=0.0,o=0.0,q=0;e=i;i=i+48|0;f=e;g=c[p>>2]|0;q=c[b+16>>2]|0;m=(a[b+40>>0]|0)!=0?91:40;o=+h[b+24>>3];n=+h[b+32>>3];j=(a[b+41>>0]|0)!=0?93:41;l=+h[b+48>>3];c[f>>2]=c[b+4>>2];c[f+4>>2]=q;c[f+8>>2]=m;m=f+12|0;h[k>>3]=o;c[m>>2]=c[k>>2];c[m+4>>2]=c[k+4>>2];m=f+20|0;h[k>>3]=n;c[m>>2]=c[k>>2];c[m+4>>2]=c[k+4>>2];c[f+28>>2]=j;j=f+32|0;h[k>>3]=l;c[j>>2]=c[k>>2];c[j+4>>2]=c[k+4>>2];Za(g|0,2232,f|0)|0;if(!d){i=e;return}c[f>>2]=c[b+8>>2];Za(g|0,2e3,f|0)|0;Sa(10,g|0)|0;i=e;return}function gc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0;d=i;e=a+8|0;f=c[e>>2]|0;if(f>>>0<b>>>0)h=f;else{i=d;return}while(1){if(h>>>0>=b>>>0)break;h=((h>>>3)+2+(h>>>1)&-2)+h|0;c[e>>2]=h;if(h>>>0<=f>>>0){g=4;break}}if((g|0)==4)Ta(va(1)|0,48,0);e=Ud(c[a>>2]|0,h<<2)|0;if((e|0)==0?(c[(Oa()|0)>>2]|0)==12:0)Ta(va(1)|0,48,0);c[a>>2]=e;i=d;return}function hc(a){a=a|0;var b=0,d=0,e=0,f=0,g=0,h=0,j=0;b=i;e=a+32|0;d=c[e>>2]|0;if(d){c[a+36>>2]=0;Td(d);c[e>>2]=0;c[a+40>>2]=0}e=a+16|0;d=c[e>>2]|0;if(d){c[a+20>>2]=0;Td(d);c[e>>2]=0;c[a+24>>2]=0}e=c[a>>2]|0;if(!e){i=b;return}d=a+4|0;g=c[d>>2]|0;if((g|0)>0){f=0;do{j=e+(f*12|0)|0;h=c[j>>2]|0;if(h){c[e+(f*12|0)+4>>2]=0;Td(h);c[j>>2]=0;c[e+(f*12|0)+8>>2]=0;e=c[a>>2]|0;g=c[d>>2]|0}f=f+1|0}while((f|0)<(g|0))}c[d>>2]=0;Td(e);c[a>>2]=0;c[a+8>>2]=0;i=b;return}function ic(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0;f=i;i=i+16|0;e=f+4|0;d=f;l=c[b>>2]|0;h=l+1|0;g=a+4|0;if((c[g>>2]|0)<(h|0)){k=a+8|0;j=c[k>>2]|0;if((j|0)<(h|0)){m=l+2-j&-2;l=(j>>1)+2&-2;l=(m|0)>(l|0)?m:l;if((l|0)>(2147483647-j|0)){m=va(1)|0;Ta(m|0,48,0)}n=c[a>>2]|0;m=l+j|0;c[k>>2]=m;m=Ud(n,m*12|0)|0;c[a>>2]=m;if((m|0)==0?(c[(Oa()|0)>>2]|0)==12:0){n=va(1)|0;Ta(n|0,48,0)}}k=c[g>>2]|0;if((k|0)<(h|0)){j=c[a>>2]|0;do{l=j+(k*12|0)|0;if(l){c[l>>2]=0;c[j+(k*12|0)+4>>2]=0;c[j+(k*12|0)+8>>2]=0}k=k+1|0}while((k|0)!=(h|0))}c[g>>2]=h;l=c[b>>2]|0}g=c[a>>2]|0;if(!(c[g+(l*12|0)>>2]|0)){m=l;n=a+16|0;c[d>>2]=m;c[e+0>>2]=c[d+0>>2];sc(n,e,0);i=f;return}c[g+(l*12|0)+4>>2]=0;m=c[b>>2]|0;n=a+16|0;c[d>>2]=m;c[e+0>>2]=c[d+0>>2];sc(n,e,0);i=f;return}function jc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0;f=i;e=b+4|0;if((c[e>>2]|0)>=(d|0)){i=f;return}h=b+8|0;g=c[h>>2]|0;if((g|0)<(d|0)){k=d+1-g&-2;j=(g>>1)+2&-2;j=(k|0)>(j|0)?k:j;if((j|0)>(2147483647-g|0)){k=va(1)|0;Ta(k|0,48,0)}l=c[b>>2]|0;k=j+g|0;c[h>>2]=k;k=Ud(l,k)|0;c[b>>2]=k;if((k|0)==0?(c[(Oa()|0)>>2]|0)==12:0){l=va(1)|0;Ta(l|0,48,0)}}g=c[e>>2]|0;if((g|0)<(d|0)){b=c[b>>2]|0;do{h=b+g|0;if(h)a[h>>0]=0;g=g+1|0}while((g|0)!=(d|0))}c[e>>2]=d;i=f;return}function kc(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0;h=i;g=d+1|0;f=b+4|0;if((c[f>>2]|0)>=(g|0)){l=c[b>>2]|0;l=l+d|0;a[l>>0]=e;i=h;return}k=b+8|0;j=c[k>>2]|0;if((j|0)<(g|0)){m=d+2-j&-2;l=(j>>1)+2&-2;l=(m|0)>(l|0)?m:l;if((l|0)>(2147483647-j|0)){m=va(1)|0;Ta(m|0,48,0)}n=c[b>>2]|0;m=l+j|0;c[k>>2]=m;m=Ud(n,m)|0;c[b>>2]=m;if((m|0)==0?(c[(Oa()|0)>>2]|0)==12:0){n=va(1)|0;Ta(n|0,48,0)}}j=c[f>>2]|0;if((j|0)<(g|0))do{k=(c[b>>2]|0)+j|0;if(k)a[k>>0]=0;j=j+1|0}while((j|0)!=(g|0));c[f>>2]=g;n=c[b>>2]|0;n=n+d|0;a[n>>0]=e;i=h;return}function lc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0;d=i;i=i+16|0;g=d;c[g>>2]=b;j=a+12|0;f=b+1|0;e=a+16|0;if((c[e>>2]|0)<(f|0)){l=a+20|0;k=c[l>>2]|0;if((k|0)<(f|0)){n=b+2-k&-2;m=(k>>1)+2&-2;m=(n|0)>(m|0)?n:m;if((m|0)>(2147483647-k|0)){n=va(1)|0;Ta(n|0,48,0)}o=c[j>>2]|0;n=m+k|0;c[l>>2]=n;n=Ud(o,n<<2)|0;c[j>>2]=n;if((n|0)==0?(c[(Oa()|0)>>2]|0)==12:0){o=va(1)|0;Ta(o|0,48,0)}}k=c[e>>2]|0;if((f|0)>(k|0))ke((c[j>>2]|0)+(k<<2)|0,-1,f-k<<2|0)|0;c[e>>2]=f}c[(c[j>>2]|0)+(b<<2)>>2]=c[a+4>>2];nc(a,g);e=c[j>>2]|0;g=c[e+(b<<2)>>2]|0;b=c[a>>2]|0;f=c[b+(g<<2)>>2]|0;if(!g){n=0;o=b+(n<<2)|0;c[o>>2]=f;o=e+(f<<2)|0;c[o>>2]=n;i=d;return}a=a+28|0;while(1){j=g;g=g+ -1>>1;k=b+(g<<2)|0;l=c[k>>2]|0;o=c[c[a>>2]>>2]|0;if(!(+h[o+(f<<3)>>3]>+h[o+(l<<3)>>3])){a=14;break}c[b+(j<<2)>>2]=l;c[e+(c[k>>2]<<2)>>2]=j;if(!g){j=0;a=14;break}}if((a|0)==14){o=b+(j<<2)|0;c[o>>2]=f;o=e+(f<<2)|0;c[o>>2]=j;i=d;return}}function mc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0;d=i;e=a+4|0;f=c[e>>2]|0;g=a+8|0;h=c[g>>2]|0;if((f|0)==(h|0)&(h|0)<(f+1|0)){h=(f>>1)+2&-2;h=(h|0)<2?2:h;if((h|0)>(2147483647-f|0)){h=va(1)|0;Ta(h|0,48,0)}j=c[a>>2]|0;f=h+f|0;c[g>>2]=f;f=Ud(j,f<<2)|0;c[a>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0){j=va(1)|0;Ta(j|0,48,0)}}else f=c[a>>2]|0;j=c[e>>2]|0;c[e>>2]=j+1;e=f+(j<<2)|0;if(!e){i=d;return}c[e>>2]=c[b>>2];i=d;return}function nc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0;d=i;e=a+4|0;f=c[e>>2]|0;g=a+8|0;h=c[g>>2]|0;if((f|0)==(h|0)&(h|0)<(f+1|0)){h=(f>>1)+2&-2;h=(h|0)<2?2:h;if((h|0)>(2147483647-f|0)){h=va(1)|0;Ta(h|0,48,0)}j=c[a>>2]|0;f=h+f|0;c[g>>2]=f;f=Ud(j,f<<2)|0;c[a>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0){j=va(1)|0;Ta(j|0,48,0)}}else f=c[a>>2]|0;j=c[e>>2]|0;c[e>>2]=j+1;e=f+(j<<2)|0;if(!e){i=d;return}c[e>>2]=c[b>>2];i=d;return}function oc(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0;e=i;i=i+16|0;f=e+2|0;h=e+1|0;g=e;if((d|0)<16){g=d+ -1|0;if((g|0)>0)h=0;else{i=e;return}do{f=h;h=h+1|0;if((h|0)<(d|0)){k=f;j=h;do{k=(c[b+(j<<2)>>2]|0)<(c[b+(k<<2)>>2]|0)?j:k;j=j+1|0}while((j|0)!=(d|0))}else k=f;n=b+(f<<2)|0;o=c[n>>2]|0;p=b+(k<<2)|0;c[n>>2]=c[p>>2];c[p>>2]=o}while((h|0)!=(g|0));i=e;return}j=c[b+(((d|0)/2|0)<<2)>>2]|0;m=-1;n=d;while(1){do{m=m+1|0;l=b+(m<<2)|0;k=c[l>>2]|0}while((k|0)<(j|0));do{n=n+ -1|0;o=b+(n<<2)|0;p=c[o>>2]|0}while((j|0)<(p|0));if((m|0)>=(n|0))break;c[l>>2]=p;c[o>>2]=k}a[f+0>>0]=a[h+0>>0]|0;oc(b,m,f);p=d-m|0;a[f+0>>0]=a[g+0>>0]|0;oc(l,p,f);i=e;return}function pc(a,b,e){a=a|0;b=b|0;e=e|0;var f=0,h=0,j=0,k=0,l=0,m=0;f=i;k=e&1;j=d[a+16>>0]|0|k;h=b+4|0;l=((j+(c[h>>2]|0)<<2)+4|0)>>>2;m=a+4|0;gc(a,l+(c[m>>2]|0)|0);e=c[m>>2]|0;l=l+e|0;c[m>>2]=l;if(l>>>0<e>>>0)Ta(va(1)|0,48,0);a=(c[a>>2]|0)+(e<<2)|0;if(!a){i=f;return e|0}j=j<<3|k<<2;c[a>>2]=c[a>>2]&-32|j;j=c[h>>2]<<5|j;c[a>>2]=j;if((c[h>>2]|0)>0){j=c[b>>2]|0;b=0;do{c[a+(b<<2)+4>>2]=c[j+(b<<2)>>2];b=b+1|0}while((b|0)<(c[h>>2]|0));j=c[a>>2]|0}if(!(j&8)){i=f;return e|0}h=j>>>5;if(j&4){g[a+(h<<2)+4>>2]=0.0;i=f;return e|0}if(!h){h=0;j=0}else{j=0;b=0;do{j=1<<((c[a+(b<<2)+4>>2]|0)>>>1&31)|j;b=b+1|0}while((b|0)<(h|0))}c[a+(h<<2)+4>>2]=j;i=f;return e|0}function qc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0;d=i;e=a+4|0;f=c[e>>2]|0;g=a+8|0;h=c[g>>2]|0;if((f|0)==(h|0)&(h|0)<(f+1|0)){h=(f>>1)+2&-2;h=(h|0)<2?2:h;if((h|0)>(2147483647-f|0)){h=va(1)|0;Ta(h|0,48,0)}j=c[a>>2]|0;f=h+f|0;c[g>>2]=f;f=Ud(j,f<<3)|0;c[a>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0){j=va(1)|0;Ta(j|0,48,0)}}else f=c[a>>2]|0;j=c[e>>2]|0;c[e>>2]=j+1;e=f+(j<<3)|0;if(!e){i=d;return}g=b;h=c[g+4>>2]|0;j=e;c[j>>2]=c[g>>2];c[j+4>>2]=h;i=d;return}function rc(a){a=a|0;var b=0,d=0,e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0.0,r=0.0,s=0;b=i;d=c[a>>2]|0;f=c[d>>2]|0;k=a+4|0;o=c[d+((c[k>>2]|0)+ -1<<2)>>2]|0;c[d>>2]=o;e=c[a+12>>2]|0;c[e+(o<<2)>>2]=0;c[e+(f<<2)>>2]=-1;o=(c[k>>2]|0)+ -1|0;c[k>>2]=o;if((o|0)<=1){i=b;return f|0}g=c[d>>2]|0;l=a+28|0;a=0;m=1;while(1){n=(a<<1)+2|0;if((n|0)<(o|0)){p=c[d+(n<<2)>>2]|0;s=c[d+(m<<2)>>2]|0;o=c[c[l>>2]>>2]|0;q=+h[o+(p<<3)>>3];r=+h[o+(s<<3)>>3];if(!(q>r)){p=s;q=r;j=6}}else{o=c[c[l>>2]>>2]|0;j=c[d+(m<<2)>>2]|0;p=j;q=+h[o+(j<<3)>>3];j=6}if((j|0)==6){j=0;n=m}if(!(q>+h[o+(g<<3)>>3]))break;c[d+(a<<2)>>2]=p;c[e+(p<<2)>>2]=a;m=n<<1|1;o=c[k>>2]|0;if((m|0)>=(o|0)){a=n;break}else a=n}c[d+(a<<2)>>2]=g;c[e+(g<<2)>>2]=a;i=b;return f|0}function sc(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0;f=i;k=c[d>>2]|0;d=k+1|0;g=b+4|0;if((c[g>>2]|0)>=(d|0)){i=f;return}j=b+8|0;h=c[j>>2]|0;if((h|0)<(d|0)){l=k+2-h&-2;k=(h>>1)+2&-2;k=(l|0)>(k|0)?l:k;if((k|0)>(2147483647-h|0)){l=va(1)|0;Ta(l|0,48,0)}m=c[b>>2]|0;l=k+h|0;c[j>>2]=l;l=Ud(m,l)|0;c[b>>2]=l;if((l|0)==0?(c[(Oa()|0)>>2]|0)==12:0){m=va(1)|0;Ta(m|0,48,0)}}h=c[g>>2]|0;if((h|0)<(d|0))do{a[(c[b>>2]|0)+h>>0]=e;h=h+1|0}while((h|0)!=(d|0));c[g>>2]=d;i=f;return}function tc(a,b,d){a=a|0;b=b|0;d=d|0;var e=0,f=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0;e=i;i=i+16|0;h=e+8|0;f=e+4|0;j=e;if((b|0)<16){f=b+ -1|0;if((f|0)<=0){i=e;return}h=c[d>>2]|0;d=0;do{j=d;d=d+1|0;if((d|0)<(b|0)){k=c[h>>2]|0;m=j;l=d;do{n=k+(c[a+(l<<2)>>2]<<2)|0;u=c[n>>2]|0;q=u>>>5;if(u>>>0>95){o=k+(c[a+(m<<2)>>2]<<2)|0;p=(c[o>>2]|0)>>>5;if((p|0)==2)m=l;else m=+g[n+(q<<2)+4>>2]<+g[o+(p<<2)+4>>2]?l:m}l=l+1|0}while((l|0)!=(b|0))}else m=j;s=a+(j<<2)|0;t=c[s>>2]|0;u=a+(m<<2)|0;c[s>>2]=c[u>>2];c[u>>2]=t}while((d|0)!=(f|0));i=e;return}k=c[a+(((b|0)/2|0)<<2)>>2]|0;q=-1;o=b;while(1){t=q+1|0;p=a+(t<<2)|0;u=c[p>>2]|0;l=c[d>>2]|0;m=c[l>>2]|0;s=m+(u<<2)|0;r=c[s>>2]|0;q=m+(k<<2)|0;n=c[q>>2]|0;a:do if(r>>>0>95)while(1){v=n>>>5;if((v|0)!=2?!(+g[s+(r>>>5<<2)+4>>2]<+g[q+(v<<2)+4>>2]):0){q=t;break a}t=t+1|0;p=a+(t<<2)|0;u=c[p>>2]|0;s=m+(u<<2)|0;r=c[s>>2]|0;if(r>>>0<=95){q=t;break}}else q=t;while(0);o=o+ -1|0;s=a+(o<<2)|0;r=m+(k<<2)|0;b:do if(n>>>0>95)while(1){t=m+(c[s>>2]<<2)|0;v=(c[t>>2]|0)>>>5;if((v|0)!=2?!(+g[r+(n>>>5<<2)+4>>2]<+g[t+(v<<2)+4>>2]):0)break b;v=o+ -1|0;s=a+(v<<2)|0;o=v}while(0);if((q|0)>=(o|0))break;c[p>>2]=c[s>>2];c[s>>2]=u}c[f>>2]=l;c[h+0>>2]=c[f+0>>2];tc(a,q,h);v=b-q|0;c[j>>2]=l;c[h+0>>2]=c[j+0>>2];tc(p,v,h);i=e;return}function uc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0.0,r=0.0,s=0;e=i;f=a+4|0;j=c[f>>2]|0;g=c[a>>2]|0;if((j|0)>0){l=c[a+12>>2]|0;k=0;do{c[l+(c[g+(k<<2)>>2]<<2)>>2]=-1;k=k+1|0;j=c[f>>2]|0}while((k|0)<(j|0))}if(g){c[f>>2]=0;j=0}g=b+4|0;if((c[g>>2]|0)>0){k=a+12|0;j=0;do{s=(c[b>>2]|0)+(j<<2)|0;c[(c[k>>2]|0)+(c[s>>2]<<2)>>2]=j;nc(a,s);j=j+1|0}while((j|0)<(c[g>>2]|0));j=c[f>>2]|0}if((j|0)<=1){i=e;return}g=c[a>>2]|0;b=a+28|0;a=a+12|0;o=j;k=(j|0)/2|0;while(1){k=k+ -1|0;j=c[g+(k<<2)>>2]|0;m=k<<1|1;a:do if((m|0)<(o|0)){l=k;while(1){n=(l<<1)+2|0;if((n|0)<(o|0)){p=c[g+(n<<2)>>2]|0;s=c[g+(m<<2)>>2]|0;o=c[c[b>>2]>>2]|0;q=+h[o+(p<<3)>>3];r=+h[o+(s<<3)>>3];if(!(q>r)){p=s;q=r;d=16}}else{o=c[c[b>>2]>>2]|0;d=c[g+(m<<2)>>2]|0;p=d;q=+h[o+(d<<3)>>3];d=16}if((d|0)==16){d=0;n=m}if(!(q>+h[o+(j<<3)>>3]))break a;c[g+(l<<2)>>2]=p;c[(c[a>>2]|0)+(p<<2)>>2]=l;m=n<<1|1;o=c[f>>2]|0;if((m|0)>=(o|0)){l=n;break}else l=n}}else l=k;while(0);c[g+(l<<2)>>2]=j;c[(c[a>>2]|0)+(j<<2)>>2]=l;if((k|0)<=0)break;o=c[f>>2]|0}i=e;return}function vc(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0;e=i;d=b+36|0;l=c[d>>2]|0;f=b+32|0;n=c[f>>2]|0;if((l|0)>0){h=b+16|0;g=b+44|0;j=0;do{k=n+(j<<2)|0;m=c[k>>2]|0;if(a[(c[h>>2]|0)+m>>0]|0){n=c[b>>2]|0;l=n+(m*12|0)+4|0;p=c[l>>2]|0;if((p|0)>0){m=n+(m*12|0)|0;n=0;o=0;do{q=c[m>>2]|0;r=q+(n<<3)|0;if((c[(c[c[g>>2]>>2]|0)+(c[r>>2]<<2)>>2]&3|0)!=1){s=r;r=c[s+4>>2]|0;p=q+(o<<3)|0;c[p>>2]=c[s>>2];c[p+4>>2]=r;p=c[l>>2]|0;o=o+1|0}n=n+1|0}while((n|0)<(p|0))}else{n=0;o=0}m=n-o|0;if((m|0)>0)c[l>>2]=p-m;a[(c[h>>2]|0)+(c[k>>2]|0)>>0]=0;l=c[d>>2]|0;n=c[f>>2]|0}j=j+1|0}while((j|0)<(l|0))}if(!n){i=e;return}c[d>>2]=0;i=e;return}function wc(a,b){a=a|0;b=b|0;var e=0,f=0,h=0,j=0,k=0;f=i;j=c[b>>2]|0;h=j>>>2&1|(d[a+16>>0]|0);j=((h+(j>>>5)<<2)+4|0)>>>2;k=a+4|0;gc(a,j+(c[k>>2]|0)|0);e=c[k>>2]|0;j=j+e|0;c[k>>2]=j;if(j>>>0<e>>>0)Ta(va(1)|0,48,0);a=(c[a>>2]|0)+(e<<2)|0;if(!a){i=f;return e|0}h=c[b>>2]&-9|h<<3;c[a>>2]=h;if((c[b>>2]|0)>>>0>31){h=0;do{c[a+(h<<2)+4>>2]=c[b+(h<<2)+4>>2];h=h+1|0}while((h|0)<((c[b>>2]|0)>>>5|0));h=c[a>>2]|0}if(!(h&8)){i=f;return e|0}j=h>>>5;b=b+(j<<2)+4|0;if(!(h&4)){c[a+(j<<2)+4>>2]=c[b>>2];i=f;return e|0}else{g[a+(j<<2)+4>>2]=+g[b>>2];i=f;return e|0}return 0}function xc(b){b=b|0;var d=0,e=0,f=0,g=0,j=0,k=0;d=i;i=i+16|0;g=d;Gb(b);c[b>>2]=3424;c[b+684>>2]=c[719];c[b+688>>2]=c[747];c[b+692>>2]=c[785];h[b+696>>3]=+h[411];a[b+704>>0]=a[2652]|0;a[b+705>>0]=a[2724]|0;a[b+706>>0]=a[2804]|0;a[b+707>>0]=1;c[b+708>>2]=0;c[b+712>>2]=0;c[b+716>>2]=0;c[b+720>>2]=1;a[b+724>>0]=1;e=b+732|0;k=b+544|0;c[b+760>>2]=0;c[b+764>>2]=0;c[b+768>>2]=0;c[b+776>>2]=0;c[b+780>>2]=0;c[b+784>>2]=0;c[b+792>>2]=0;c[b+796>>2]=0;c[b+800>>2]=0;j=b+804|0;c[e+0>>2]=0;c[e+4>>2]=0;c[e+8>>2]=0;c[e+12>>2]=0;c[e+16>>2]=0;c[e+20>>2]=0;c[j>>2]=k;j=b+808|0;c[j>>2]=0;c[b+812>>2]=0;c[b+816>>2]=0;e=b+824|0;c[e+0>>2]=0;c[e+4>>2]=0;c[e+8>>2]=0;c[e+12>>2]=0;c[e+16>>2]=0;c[e+20>>2]=0;c[b+852>>2]=j;Qc(b+856|0,1);j=b+868|0;e=b+892|0;c[b+920>>2]=0;c[b+924>>2]=0;c[j+0>>2]=0;c[j+4>>2]=0;c[j+8>>2]=0;c[j+12>>2]=0;c[j+16>>2]=0;c[e+0>>2]=0;c[e+4>>2]=0;c[e+8>>2]=0;c[e+12>>2]=0;c[e+16>>2]=0;c[e+20>>2]=0;e=g+4|0;c[e>>2]=0;j=g+8|0;c[j>>2]=2;f=Ud(0,8)|0;c[g>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0)Ta(va(1)|0,48,0);c[f>>2]=-2;c[e>>2]=1;a[b+560>>0]=1;c[b+928>>2]=pc(k,g,0)|0;a[b+536>>0]=0;if(!f){i=d;return}c[e>>2]=0;Td(f);c[g>>2]=0;c[j>>2]=0;i=d;return}function yc(a){a=a|0;var b=0;b=i;zc(a);pd(a);i=b;return}function zc(a){a=a|0;var b=0,d=0,e=0;b=i;c[a>>2]=3424;d=a+904|0;e=c[d>>2]|0;if(e){c[a+908>>2]=0;Td(e);c[d>>2]=0;c[a+912>>2]=0}d=a+892|0;e=c[d>>2]|0;if(e){c[a+896>>2]=0;Td(e);c[d>>2]=0;c[a+900>>2]=0}d=a+876|0;e=c[d>>2]|0;if(e){c[a+880>>2]=0;Td(e);c[d>>2]=0;c[a+884>>2]=0}d=a+856|0;e=c[d>>2]|0;if(e){c[a+860>>2]=0;Td(e);c[d>>2]=0;c[a+864>>2]=0}e=a+836|0;d=c[e>>2]|0;if(d){c[a+840>>2]=0;Td(d);c[e>>2]=0;c[a+844>>2]=0}d=a+824|0;e=c[d>>2]|0;if(e){c[a+828>>2]=0;Td(e);c[d>>2]=0;c[a+832>>2]=0}d=a+808|0;e=c[d>>2]|0;if(e){c[a+812>>2]=0;Td(e);c[d>>2]=0;c[a+816>>2]=0}Rc(a+760|0);d=a+744|0;e=c[d>>2]|0;if(e){c[a+748>>2]=0;Td(e);c[d>>2]=0;c[a+752>>2]=0}d=a+732|0;e=c[d>>2]|0;if(!e){Ib(a);i=b;return}c[a+736>>2]=0;Td(e);c[d>>2]=0;c[a+740>>2]=0;Ib(a);i=b;return}function Ac(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0;f=i;i=i+32|0;h=f+12|0;k=f+8|0;l=f+16|0;g=f+4|0;j=f;a[l>>0]=a[d>>0]|0;a[h+0>>0]=a[l+0>>0]|0;e=Jb(b,h,e)|0;c[k>>2]=e;kc(b+876|0,e,0);kc(b+904|0,e,0);if(!(a[b+724>>0]|0)){i=f;return e|0}l=b+808|0;d=e<<1;c[g>>2]=d;c[h+0>>2]=c[g+0>>2];Sc(l,h,0);c[j>>2]=d|1;c[h+0>>2]=c[j+0>>2];Sc(l,h,0);Tc(b+760|0,k);kc(b+744|0,e,0);Uc(b+824|0,e);i=f;return e|0}function Bc(b,e,f,g){b=b|0;e=e|0;f=f|0;g=g|0;var h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0;k=i;i=i+32|0;h=k+4|0;r=k;p=k+16|0;c[h>>2]=0;j=h+4|0;c[j>>2]=0;l=h+8|0;c[l>>2]=0;s=a[2608]|0;a[b>>0]=s;m=e+724|0;f=(d[m>>0]&(f&1)|0)!=0;if(f){u=e+308|0;x=c[u>>2]|0;if((x|0)>0){t=e+304|0;s=e+876|0;v=0;do{w=c[(c[t>>2]|0)+(v<<2)>>2]>>1;c[r>>2]=w;w=(c[s>>2]|0)+w|0;if(!(a[w>>0]|0)){a[w>>0]=1;nc(h,r);x=c[u>>2]|0}v=v+1|0}while((v|0)<(x|0))}r=(Cc(e,g)|0)&1^1;a[b>>0]=r;g=a[2608]|0}else{g=s;r=s}x=g&255;if(!((x>>>1^1)&r<<24>>24==g<<24>>24|x&2&(r&255))){if((c[e+44>>2]|0)>0)Ka(3760)|0}else{$b(p,e);r=a[p>>0]|0;a[b>>0]=r}w=a[2608]|0;x=w&255;if((((x>>>1^1)&r<<24>>24==w<<24>>24|x&2&(r&255)|0)!=0?(a[e+707>>0]|0)!=0:0)?(q=(c[e+736>>2]|0)+ -1|0,(q|0)>0):0){b=e+732|0;p=e+4|0;do{g=c[b>>2]|0;u=c[g+(q<<2)>>2]|0;v=q+ -1|0;w=c[g+(v<<2)>>2]|0;q=c[p>>2]|0;a:do if((u|0)>1){s=a[2616]|0;r=s&255;t=r&2;r=r>>>1^1;x=v;while(1){w=d[q+(w>>1)>>0]^w&1;v=u+ -1|0;if(!((w&255)<<24>>24==s<<24>>24&r|t&w))break a;u=x+ -1|0;w=c[g+(u<<2)>>2]|0;if((v|0)>1){x=u;u=v}else{x=u;u=v;o=20;break}}}else{x=v;o=20}while(0);if((o|0)==20){o=0;a[q+(w>>1)>>0]=(w&1^1)&255^1}q=x-u|0}while((q|0)>0)}if(f?(n=c[j>>2]|0,(n|0)>0):0){o=c[h>>2]|0;f=e+876|0;p=0;do{b=c[o+(p<<2)>>2]|0;a[(c[f>>2]|0)+b>>0]=0;if(a[m>>0]|0)Vc(e,b);p=p+1|0}while((p|0)<(n|0))}e=c[h>>2]|0;if(!e){i=k;return}c[j>>2]=0;Td(e);c[h>>2]=0;c[l>>2]=0;i=k;return}function Cc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,j=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,F=0,G=0,H=0,I=0,J=0;m=i;i=i+16|0;j=m;if(!(Zb(b)|0)){H=0;i=m;return H|0}l=b+724|0;if(!(a[l>>0]|0)){H=1;i=m;return H|0}x=b+924|0;v=b+872|0;w=b+868|0;u=b+860|0;r=b+680|0;y=b+824|0;g=b+828|0;o=b+836|0;z=b+904|0;A=b+332|0;e=b+44|0;B=b+704|0;D=b+706|0;E=b+696|0;p=b+556|0;q=b+548|0;C=b+876|0;s=b+920|0;t=b+284|0;a:while(1){if(((c[x>>2]|0)<=0?(c[s>>2]|0)>=(c[t>>2]|0):0)?(c[g>>2]|0)<=0:0)break;Ic(b);G=c[v>>2]|0;H=c[w>>2]|0;F=G-H|0;if((G|0)<(H|0))F=(c[u>>2]|0)+F|0;if(!((F|0)<=0?(c[s>>2]|0)>=(c[t>>2]|0):0))n=11;if((n|0)==11?(n=0,!(Jc(b,1)|0)):0){n=12;break}H=c[g>>2]|0;if(a[r>>0]|0){n=15;break}if(!H)continue;else F=0;while(1){J=c[y>>2]|0;G=c[J>>2]|0;I=c[J+(H+ -1<<2)>>2]|0;c[J>>2]=I;H=c[o>>2]|0;c[H+(I<<2)>>2]=0;c[H+(G<<2)>>2]=-1;H=(c[g>>2]|0)+ -1|0;c[g>>2]=H;if((H|0)>1)Wc(y,0);if(a[r>>0]|0)continue a;if((a[(c[z>>2]|0)+G>>0]|0)==0?(I=a[(c[A>>2]|0)+G>>0]|0,H=a[2624]|0,J=H&255,((J>>>1^1)&I<<24>>24==H<<24>>24|I&2&J|0)!=0):0){if((c[e>>2]|0)>1&((F|0)%100|0|0)==0){c[j>>2]=c[g>>2];La(3504,j|0)|0}if(a[B>>0]|0){J=(c[C>>2]|0)+G|0;H=a[J>>0]|0;a[J>>0]=1;if(!(Lc(b,G)|0)){n=29;break a}a[(c[C>>2]|0)+G>>0]=H<<24>>24!=0&1}if((((a[D>>0]|0)!=0?(I=a[(c[A>>2]|0)+G>>0]|0,H=a[2624]|0,J=H&255,((J>>>1^1)&I<<24>>24==H<<24>>24|I&2&J|0)!=0):0)?(a[(c[C>>2]|0)+G>>0]|0)==0:0)?!(Mc(b,G)|0):0){n=35;break a}if(+((c[p>>2]|0)>>>0)>+h[E>>3]*+((c[q>>2]|0)>>>0))gb[c[(c[b>>2]|0)+8>>2]&31](b)}H=c[g>>2]|0;if(!H)continue a;else F=F+1|0}}do if((n|0)==12)a[b+492>>0]=0;else if((n|0)==15){r=c[b+824>>2]|0;if((H|0)<=0){if(!r)break}else{t=c[o>>2]|0;s=0;do{c[t+(c[r+(s<<2)>>2]<<2)>>2]=-1;s=s+1|0}while((s|0)<(c[g>>2]|0))}c[g>>2]=0}else if((n|0)==29)a[b+492>>0]=0;else if((n|0)==35)a[b+492>>0]=0;while(0);if(!d){if(+((c[p>>2]|0)>>>0)>+h[b+96>>3]*+((c[q>>2]|0)>>>0))gb[c[(c[b>>2]|0)+8>>2]&31](b)}else{d=b+744|0;p=c[d>>2]|0;if(p){c[b+748>>2]=0;Td(p);c[d>>2]=0;c[b+752>>2]=0}Xc(b+760|0,1);d=b+808|0;p=c[d>>2]|0;if(p){c[b+812>>2]=0;Td(p);c[d>>2]=0;c[b+816>>2]=0}p=b+824|0;d=c[p>>2]|0;if((c[g>>2]|0)<=0){if(d)n=48}else{n=c[o>>2]|0;o=0;do{c[n+(c[d+(o<<2)>>2]<<2)>>2]=-1;o=o+1|0}while((o|0)<(c[g>>2]|0));n=48}if((n|0)==48){c[g>>2]=0;Td(d);c[p>>2]=0;c[b+832>>2]=0}Yc(b+856|0,1);a[l>>0]=0;a[b+536>>0]=1;a[b+560>>0]=0;c[b+728>>2]=c[b+540>>2];Yb(b);gb[c[(c[b>>2]|0)+8>>2]&31](b)}if((c[e>>2]|0)>0?(f=c[b+736>>2]|0,(f|0)>0):0){h[k>>3]=+(f<<2>>>0)*9.5367431640625e-7;c[j>>2]=c[k>>2];c[j+4>>2]=c[k+4>>2];La(3528,j|0)|0}J=(a[b+492>>0]|0)!=0;i=m;return J|0}function Dc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0;e=i;i=i+16|0;g=e;j=b+256|0;k=b+260|0;h=c[k>>2]|0;if((a[b+705>>0]|0)!=0?Ec(b,d)|0:0){p=1;i=e;return p|0}if(!(Kb(b,d)|0)){p=0;i=e;return p|0}if(!(a[b+724>>0]|0)){p=1;i=e;return p|0}d=c[k>>2]|0;if((d|0)!=(h+1|0)){p=1;i=e;return p|0}p=c[(c[j>>2]|0)+(d+ -1<<2)>>2]|0;c[g>>2]=p;m=(c[b+544>>2]|0)+(p<<2)|0;Zc(b+856|0,p);if((c[m>>2]|0)>>>0<=31){p=1;i=e;return p|0}l=b+760|0;k=b+808|0;j=b+744|0;h=b+924|0;d=b+824|0;n=b+840|0;b=b+836|0;o=0;do{p=m+(o<<2)+4|0;_c((c[l>>2]|0)+((c[p>>2]>>1)*12|0)|0,g);q=(c[k>>2]|0)+(c[p>>2]<<2)|0;c[q>>2]=(c[q>>2]|0)+1;a[(c[j>>2]|0)+(c[p>>2]>>1)>>0]=1;c[h>>2]=(c[h>>2]|0)+1;p=c[p>>2]>>1;if((c[n>>2]|0)>(p|0)?(f=c[(c[b>>2]|0)+(p<<2)>>2]|0,(f|0)>-1):0)Wc(d,f);o=o+1|0}while((o|0)<((c[m>>2]|0)>>>5|0));f=1;i=e;return f|0}function Ec(b,e){b=b|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0;k=i;i=i+16|0;h=k+8|0;j=k+4|0;g=k;c[j>>2]=c[b+284>>2];nc(b+292|0,j);j=e+4|0;m=c[j>>2]|0;a:do if((m|0)>0){f=b+332|0;l=0;while(1){n=c[(c[e>>2]|0)+(l<<2)>>2]|0;p=d[(c[f>>2]|0)+(n>>1)>>0]|0;q=p^n&1;o=q&255;s=a[2608]|0;r=s&255;if(o<<24>>24==s<<24>>24&(r>>>1^1)|r&2&q)break;r=a[2616]|0;s=r&255;if(!((s>>>1^1)&o<<24>>24==r<<24>>24|p&2&s)){c[g>>2]=n^1;c[h+0>>2]=c[g+0>>2];Lb(b,h,-1);m=c[j>>2]|0}l=l+1|0;if((l|0)>=(m|0))break a}Rb(b,0);s=1;i=k;return s|0}while(0);s=(Mb(b)|0)!=-1;Rb(b,0);i=k;return s|0}function Fc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0;e=i;i=i+16|0;g=e;f=(c[b+544>>2]|0)+(d<<2)|0;if(!(a[b+724>>0]|0)){Pb(b,d);i=e;return}if((c[f>>2]|0)>>>0<=31){Pb(b,d);i=e;return}j=b+808|0;k=b+776|0;h=b+792|0;l=0;do{m=f+(l<<2)+4|0;n=(c[j>>2]|0)+(c[m>>2]<<2)|0;c[n>>2]=(c[n>>2]|0)+ -1;Vc(b,c[m>>2]>>1);m=c[m>>2]>>1;c[g>>2]=m;m=(c[k>>2]|0)+m|0;if(!(a[m>>0]|0)){a[m>>0]=1;nc(h,g)}l=l+1|0}while((l|0)<((c[f>>2]|0)>>>5|0));Pb(b,d);i=e;return}function Gc(b,e,f){b=b|0;e=e|0;f=f|0;var g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0;g=i;i=i+16|0;j=g+4|0;h=g;l=c[b+544>>2]|0;k=l+(e<<2)|0;Zc(b+856|0,e);if((c[k>>2]&-32|0)==64){Fc(b,e);p=c[f>>2]|0;f=c[k>>2]|0;a:do if(f>>>0>31){m=f>>>5;n=0;while(1){o=n+1|0;if((c[k+(n<<2)+4>>2]|0)==(p|0)){o=n;break a}if((o|0)<(m|0))n=o;else break}}else{m=0;o=0}while(0);n=m+ -1|0;if((o|0)<(n|0))do{f=o;o=o+1|0;c[k+(f<<2)+4>>2]=c[k+(o<<2)+4>>2];f=c[k>>2]|0;m=f>>>5;n=m+ -1|0}while((o|0)<(n|0));if(f&8){c[k+(n<<2)+4>>2]=c[k+(m<<2)+4>>2];f=c[k>>2]|0}m=f+ -32|0;c[k>>2]=m;m=m>>>5;if(!m){m=0;f=0}else{f=0;n=0;do{f=1<<((c[k+(n<<2)+4>>2]|0)>>>1&31)|f;n=n+1|0}while((n|0)<(m|0))}c[k+(m<<2)+4>>2]=f}else{Ob(b,e,1);f=c[f>>2]|0;n=c[k>>2]|0;b:do if(n>>>0>31){m=n>>>5;o=0;while(1){p=o+1|0;if((c[k+(o<<2)+4>>2]|0)==(f|0)){p=o;break b}if((p|0)<(m|0))o=p;else break}}else{m=0;p=0}while(0);o=m+ -1|0;if((p|0)<(o|0))do{n=p;p=p+1|0;c[k+(n<<2)+4>>2]=c[k+(p<<2)+4>>2];n=c[k>>2]|0;m=n>>>5;o=m+ -1|0}while((p|0)<(o|0));if(n&8){c[k+(o<<2)+4>>2]=c[k+(m<<2)+4>>2];n=c[k>>2]|0}o=n+ -32|0;c[k>>2]=o;o=o>>>5;if(!o){o=0;m=0}else{m=0;n=0;do{m=1<<((c[k+(n<<2)+4>>2]|0)>>>1&31)|m;n=n+1|0}while((n|0)<(o|0))}c[k+(o<<2)+4>>2]=m;Nb(b,e);m=f>>1;n=c[b+760>>2]|0;o=n+(m*12|0)|0;n=n+(m*12|0)+4|0;p=c[n>>2]|0;c:do if((p|0)>0){s=c[o>>2]|0;q=0;while(1){r=q+1|0;if((c[s+(q<<2)>>2]|0)==(e|0))break c;if((r|0)<(p|0))q=r;else{q=r;break}}}else q=0;while(0);p=p+ -1|0;if((q|0)<(p|0)){o=c[o>>2]|0;do{p=q;q=q+1|0;c[o+(p<<2)>>2]=c[o+(q<<2)>>2];p=(c[n>>2]|0)+ -1|0}while((q|0)<(p|0))}c[n>>2]=p;s=(c[b+808>>2]|0)+(f<<2)|0;c[s>>2]=(c[s>>2]|0)+ -1;Vc(b,m)}if((c[k>>2]&-32|0)!=32){s=1;i=g;return s|0}l=c[l+(e+1<<2)>>2]|0;k=d[(c[b+332>>2]|0)+(l>>1)>>0]|0;s=k^l&1;e=s&255;q=a[2624]|0;r=q&255;if(!(e<<24>>24==q<<24>>24&(r>>>1^1)|r&2&s)){r=a[2616]|0;s=r&255;if((s>>>1^1)&e<<24>>24==r<<24>>24|k&2&s){s=0;i=g;return s|0}}else{c[h>>2]=l;c[j+0>>2]=c[h+0>>2];Lb(b,j,-1)}s=(Mb(b)|0)==-1;i=g;return s|0}function Hc(a,b,d,e,f){a=a|0;b=b|0;d=d|0;e=e|0;f=f|0;var g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0;g=i;i=i+16|0;j=g+4|0;h=g;o=a+708|0;c[o>>2]=(c[o>>2]|0)+1;if(c[f>>2]|0)c[f+4>>2]=0;k=(c[b>>2]|0)>>>5>>>0<(c[d>>2]|0)>>>5>>>0;a=k?d:b;b=k?b:d;k=c[b>>2]|0;a:do if(k>>>0>31){d=0;b:while(1){l=c[b+(d<<2)+4>>2]|0;c:do if((l>>1|0)!=(e|0)){m=c[a>>2]|0;d:do if(m>>>0>31){n=0;while(1){o=c[a+(n<<2)+4>>2]|0;n=n+1|0;if((l^o)>>>0<2)break;if((n|0)>=(m>>>5|0))break d}if((o|0)==(l^1|0)){f=0;break b}else break c}while(0);c[j>>2]=l;mc(f,j);k=c[b>>2]|0}while(0);d=d+1|0;if((d|0)>=(k>>>5|0))break a}i=g;return f|0}while(0);d=c[a>>2]|0;if(d>>>0<=31){o=1;i=g;return o|0}j=0;do{b=c[a+(j<<2)+4>>2]|0;if((b>>1|0)!=(e|0)){c[h>>2]=b;mc(f,h);d=c[a>>2]|0}j=j+1|0}while((j|0)<(d>>>5|0));f=1;i=g;return f|0}function Ic(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0;d=i;k=b+924|0;if(!(c[k>>2]|0)){i=d;return}h=b+856|0;e=b+872|0;f=b+868|0;j=b+860|0;g=b+544|0;l=0;while(1){w=c[e>>2]|0;m=c[f>>2]|0;n=w-m|0;if((w|0)<(m|0))n=(c[j>>2]|0)+n|0;if((l|0)>=(n|0))break;n=(c[g>>2]|0)+(c[(c[h>>2]|0)+(((m+l|0)%(c[j>>2]|0)|0)<<2)>>2]<<2)|0;m=c[n>>2]|0;if(!(m&3))c[n>>2]=m&-4|2;l=l+1|0}l=b+540|0;q=c[l>>2]|0;if((q|0)>0){n=b+744|0;o=b+776|0;m=b+760|0;b=b+804|0;p=0;do{if(a[(c[n>>2]|0)+p>>0]|0){r=(c[o>>2]|0)+p|0;if(a[r>>0]|0){s=c[m>>2]|0;q=s+(p*12|0)+4|0;u=c[q>>2]|0;if((u|0)>0){s=c[s+(p*12|0)>>2]|0;v=0;t=0;do{w=c[s+(v<<2)>>2]|0;if((c[(c[c[b>>2]>>2]|0)+(w<<2)>>2]&3|0)!=1){c[s+(t<<2)>>2]=w;u=c[q>>2]|0;t=t+1|0}v=v+1|0}while((v|0)<(u|0))}else{v=0;t=0}s=v-t|0;if((s|0)>0)c[q>>2]=u-s;a[r>>0]=0}r=c[m>>2]|0;q=r+(p*12|0)+4|0;t=c[q>>2]|0;if((t|0)>0){r=r+(p*12|0)|0;s=0;do{u=c[(c[r>>2]|0)+(s<<2)>>2]|0;if(!(c[(c[g>>2]|0)+(u<<2)>>2]&3)){Zc(h,u);t=(c[g>>2]|0)+(c[(c[r>>2]|0)+(s<<2)>>2]<<2)|0;c[t>>2]=c[t>>2]&-4|2;t=c[q>>2]|0}s=s+1|0}while((s|0)<(t|0))}a[(c[n>>2]|0)+p>>0]=0;q=c[l>>2]|0}p=p+1|0}while((p|0)<(q|0));l=0}else l=0;while(1){w=c[e>>2]|0;m=c[f>>2]|0;n=w-m|0;if((w|0)<(m|0))n=(c[j>>2]|0)+n|0;if((l|0)>=(n|0))break;m=(c[g>>2]|0)+(c[(c[h>>2]|0)+(((m+l|0)%(c[j>>2]|0)|0)<<2)>>2]<<2)|0;n=c[m>>2]|0;if((n&3|0)==2)c[m>>2]=n&-4;l=l+1|0}c[k>>2]=0;i=d;return}function Jc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,F=0,G=0,H=0,I=0,J=0,K=0,L=0,M=0,N=0,O=0,P=0;e=i;i=i+16|0;m=e;x=e+12|0;g=b+856|0;l=b+872|0;q=b+868|0;j=b+860|0;u=b+680|0;f=b+920|0;h=b+284|0;t=b+280|0;r=b+544|0;s=b+928|0;o=b+44|0;n=b+776|0;v=b+692|0;p=b+804|0;k=b+760|0;C=0;F=0;D=0;a:while(1){E=c[q>>2]|0;do{A=c[l>>2]|0;B=(A|0)<(E|0);A=A-E|0;if(B)G=(c[j>>2]|0)+A|0;else G=A;if((G|0)<=0?(c[f>>2]|0)>=(c[h>>2]|0):0){f=1;j=53;break a}if(a[u>>0]|0){j=8;break a}if(B)A=(c[j>>2]|0)+A|0;if((A|0)==0?(z=c[f>>2]|0,(z|0)<(c[h>>2]|0)):0){c[f>>2]=z+1;c[(c[r>>2]|0)+((c[s>>2]|0)+1<<2)>>2]=c[(c[t>>2]|0)+(z<<2)>>2];A=(c[r>>2]|0)+(c[s>>2]<<2)|0;B=(c[A>>2]|0)>>>5;if(!B){B=0;G=0}else{G=0;E=0;do{G=1<<((c[A+(E<<2)+4>>2]|0)>>>1&31)|G;E=E+1|0}while((E|0)<(B|0))}c[A+(B<<2)+4>>2]=G;Zc(g,c[s>>2]|0);E=c[q>>2]|0}A=c[(c[g>>2]|0)+(E<<2)>>2]|0;E=E+1|0;J=c[j>>2]|0;E=(E|0)==(J|0)?0:E;c[q>>2]=E;G=c[r>>2]|0;B=G+(A<<2)|0;I=c[B>>2]|0}while((I&3|0)!=0);if(d?(c[o>>2]|0)>1:0){H=C+1|0;if(!((C|0)%1e3|0)){I=c[l>>2]|0;c[m>>2]=I-E+((I|0)<(E|0)?J:0);c[m+4>>2]=D;c[m+8>>2]=F;La(3440,m|0)|0;I=c[B>>2]|0;C=H}else C=H}E=G+(A+1<<2)|0;G=c[E>>2]>>1;if(I>>>0>63){H=c[k>>2]|0;I=I>>>5;J=1;do{P=c[B+(J<<2)+4>>2]>>1;G=(c[H+(P*12|0)+4>>2]|0)<(c[H+(G*12|0)+4>>2]|0)?P:G;J=J+1|0}while((J|0)<(I|0))}I=(c[n>>2]|0)+G|0;if(a[I>>0]|0){J=c[k>>2]|0;H=J+(G*12|0)+4|0;M=c[H>>2]|0;if((M|0)>0){J=c[J+(G*12|0)>>2]|0;L=0;K=0;do{N=c[J+(L<<2)>>2]|0;if((c[(c[c[p>>2]>>2]|0)+(N<<2)>>2]&3|0)!=1){c[J+(K<<2)>>2]=N;M=c[H>>2]|0;K=K+1|0}L=L+1|0}while((L|0)<(M|0))}else{L=0;K=0}J=L-K|0;if((J|0)>0)c[H>>2]=M-J;a[I>>0]=0}I=c[k>>2]|0;H=c[I+(G*12|0)>>2]|0;I=I+(G*12|0)+4|0;if((c[I>>2]|0)>0)J=0;else continue;while(1){N=c[B>>2]|0;if(N&3)continue a;K=c[H+(J<<2)>>2]|0;L=c[r>>2]|0;O=L+(K<<2)|0;M=c[O>>2]|0;b:do if(((!((M&3|0)!=0|(K|0)==(A|0))?(P=c[v>>2]|0,y=M>>>5,(P|0)==-1|(y|0)<(P|0)):0)?(w=N>>>5,y>>>0>=w>>>0):0)?(c[B+(w<<2)+4>>2]&~c[O+(y<<2)+4>>2]|0)==0:0){L=L+(K+1<<2)|0;do if(N>>>0>31){if(M>>>0>31){O=-2;M=0}else break b;while(1){N=c[E+(M<<2)>>2]|0;c:do if((O|0)==-2){P=0;while(1){O=c[L+(P<<2)>>2]|0;if((N|0)==(O|0)){N=-2;break c}P=P+1|0;if((N|0)==(O^1|0))break c;if(P>>>0>=y>>>0)break b}}else{P=0;while(1){if((N|0)==(c[L+(P<<2)>>2]|0)){N=O;break c}P=P+1|0;if(P>>>0>=y>>>0)break b}}while(0);M=M+1|0;if(M>>>0>=w>>>0)break;else O=N}if((N|0)==-2)break;else if((N|0)==-1)break b;c[x>>2]=N^1;c[m+0>>2]=c[x+0>>2];if(!(Gc(b,K,m)|0)){f=0;j=53;break a}F=F+1|0;J=(((N>>1|0)==(G|0))<<31>>31)+J|0;break b}while(0);Fc(b,K);D=D+1|0}while(0);J=J+1|0;if((J|0)>=(c[I>>2]|0))continue a}}if((j|0)==8){Yc(g,0);c[f>>2]=c[h>>2];P=1;i=e;return P|0}else if((j|0)==53){i=e;return f|0}return 0}function Kc(b,e,f){b=b|0;e=e|0;f=f|0;var g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0;h=i;i=i+16|0;g=h+12|0;m=h+8|0;k=h+4|0;j=h;l=(c[b+544>>2]|0)+(f<<2)|0;if(c[l>>2]&3){r=1;i=h;return r|0}if(Qb(b,l)|0){r=1;i=h;return r|0}c[m>>2]=c[b+284>>2];nc(b+292|0,m);p=c[l>>2]|0;if(p>>>0>31){m=b+332|0;n=0;o=-2;do{q=c[l+(n<<2)+4>>2]|0;r=q>>1;if((r|0)!=(e|0)?(r=(d[(c[m>>2]|0)+r>>0]|0)^q&1,t=a[2616]|0,s=t&255,((r&255)<<24>>24==t<<24>>24&(s>>>1^1)|s&2&r|0)==0):0){c[k>>2]=q^1;c[g+0>>2]=c[k+0>>2];Lb(b,g,-1);p=c[l>>2]|0}else o=q;n=n+1|0}while((n|0)<(p>>>5|0))}else o=-2;t=(Mb(b)|0)==-1;Rb(b,0);if(!t){t=b+712|0;c[t>>2]=(c[t>>2]|0)+1;c[j>>2]=o;c[g+0>>2]=c[j+0>>2];if(!(Gc(b,f,g)|0)){t=0;i=h;return t|0}}t=1;i=h;return t|0}function Lc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0;e=i;h=(c[b+776>>2]|0)+d|0;f=b+760|0;if(a[h>>0]|0){k=c[f>>2]|0;g=k+(d*12|0)+4|0;n=c[g>>2]|0;if((n|0)>0){j=b+804|0;k=c[k+(d*12|0)>>2]|0;m=0;l=0;do{o=c[k+(m<<2)>>2]|0;if((c[(c[c[j>>2]>>2]|0)+(o<<2)>>2]&3|0)!=1){c[k+(l<<2)>>2]=o;n=c[g>>2]|0;l=l+1|0}m=m+1|0}while((m|0)<(n|0))}else{m=0;l=0}j=m-l|0;if((j|0)>0)c[g>>2]=n-j;a[h>>0]=0}g=c[f>>2]|0;n=a[(c[b+332>>2]|0)+d>>0]|0;m=a[2624]|0;o=m&255;if(!((o>>>1^1)&n<<24>>24==m<<24>>24|n&2&o)){o=1;i=e;return o|0}f=g+(d*12|0)+4|0;h=c[f>>2]|0;if(!h){o=1;i=e;return o|0}a:do if((h|0)>0){g=g+(d*12|0)|0;h=0;while(1){if(!(Kc(b,d,c[(c[g>>2]|0)+(h<<2)>>2]|0)|0)){b=0;break}h=h+1|0;if((h|0)>=(c[f>>2]|0))break a}i=e;return b|0}while(0);o=Jc(b,0)|0;i=e;return o|0}function Mc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,G=0,H=0,I=0,J=0,K=0,L=0,M=0,N=0,O=0,P=0,Q=0,R=0,S=0,T=0,U=0,V=0,W=0,X=0,Y=0,Z=0;e=i;i=i+48|0;s=e+36|0;r=e+32|0;t=e+28|0;u=e+24|0;f=e+12|0;g=e;n=(c[b+776>>2]|0)+d|0;m=b+760|0;if(a[n>>0]|0){q=c[m>>2]|0;o=q+(d*12|0)+4|0;y=c[o>>2]|0;if((y|0)>0){p=b+804|0;q=c[q+(d*12|0)>>2]|0;w=0;v=0;do{z=c[q+(w<<2)>>2]|0;if((c[(c[c[p>>2]>>2]|0)+(z<<2)>>2]&3|0)!=1){c[q+(v<<2)>>2]=z;y=c[o>>2]|0;v=v+1|0}w=w+1|0}while((w|0)<(y|0))}else{w=0;v=0}p=w-v|0;if((p|0)>0)c[o>>2]=y-p;a[n>>0]=0}v=c[m>>2]|0;w=v+(d*12|0)|0;c[f>>2]=0;n=f+4|0;c[n>>2]=0;o=f+8|0;c[o>>2]=0;c[g>>2]=0;q=g+4|0;c[q>>2]=0;p=g+8|0;c[p>>2]=0;v=v+(d*12|0)+4|0;a:do if((c[v>>2]|0)>0){y=b+544|0;B=d<<1;A=0;do{C=(c[w>>2]|0)+(A<<2)|0;E=(c[y>>2]|0)+(c[C>>2]<<2)|0;Z=c[E>>2]|0;z=Z>>>5;b:do if(Z>>>0>31){G=0;while(1){D=G+1|0;if((c[E+(G<<2)+4>>2]|0)==(B|0)){D=G;break b}if((D|0)<(z|0))G=D;else break}}else D=0;while(0);_c((D|0)<(z|0)?f:g,C);A=A+1|0;z=c[v>>2]|0}while((A|0)<(z|0));y=c[n>>2]|0;B=(y|0)>0;if(B){C=c[q>>2]|0;K=(C|0)>0;J=b+544|0;D=c[f>>2]|0;A=c[g>>2]|0;E=b+708|0;I=b+684|0;H=b+688|0;P=0;G=0;while(1){if(K){M=D+(G<<2)|0;L=c[J>>2]|0;N=c[E>>2]|0;O=0;do{S=L+(c[M>>2]<<2)|0;U=L+(c[A+(O<<2)>>2]<<2)|0;N=N+1|0;c[E>>2]=N;Q=(c[S>>2]|0)>>>5>>>0<(c[U>>2]|0)>>>5>>>0;R=Q?U:S;U=Q?S:U;S=R+4|0;Q=U+4|0;R=c[R>>2]|0;T=R>>>5;W=T+ -1|0;U=c[U>>2]|0;c:do if(U>>>0>31){V=0;while(1){Z=c[Q+(V<<2)>>2]|0;d:do if((Z>>1|0)!=(d|0)){e:do if(R>>>0>31){Y=0;while(1){X=c[S+(Y<<2)>>2]|0;Y=Y+1|0;if((X^Z)>>>0<2)break;if((Y|0)>=(T|0))break e}if((X|0)==(Z^1|0))break c;else break d}while(0);W=W+1|0}while(0);V=V+1|0;if((V|0)>=(U>>>5|0)){x=28;break}}}else x=28;while(0);if((x|0)==28){x=0;if((P|0)>=((c[I>>2]|0)+z|0)){b=1;break a}Z=c[H>>2]|0;if((Z|0)!=-1&(W|0)>(Z|0)){b=1;break a}else P=P+1|0}O=O+1|0}while((O|0)<(C|0))}G=G+1|0;if((G|0)>=(y|0)){x=32;break}}}else{B=0;x=32}}else{y=0;B=0;x=32}while(0);f:do if((x|0)==32){a[(c[b+904>>2]|0)+d>>0]=1;z=b+380|0;A=(c[z>>2]|0)+d|0;if(a[A>>0]|0){Z=b+200|0;Y=Z;Y=ne(c[Y>>2]|0,c[Y+4>>2]|0,-1,-1)|0;c[Z>>2]=Y;c[Z+4>>2]=F}a[A>>0]=0;A=b+460|0;if(!((c[b+476>>2]|0)>(d|0)?(c[(c[b+472>>2]|0)+(d<<2)>>2]|0)>-1:0))x=36;if((x|0)==36?(a[(c[z>>2]|0)+d>>0]|0)!=0:0)lc(A,d);x=b+716|0;c[x>>2]=(c[x>>2]|0)+1;x=c[q>>2]|0;if((y|0)>(x|0)){A=b+732|0;if((x|0)>0){u=b+544|0;t=c[g>>2]|0;E=b+736|0;D=0;do{C=(c[u>>2]|0)+(c[t+(D<<2)>>2]<<2)|0;z=c[E>>2]|0;if((c[C>>2]|0)>>>0>31){G=0;H=-1;do{Z=C+(G<<2)+4|0;c[s>>2]=c[Z>>2];_c(A,s);H=(c[Z>>2]>>1|0)==(d|0)?G+z|0:H;G=G+1|0}while((G|0)<((c[C>>2]|0)>>>5|0))}else H=-1;Z=c[A>>2]|0;X=Z+(H<<2)|0;Y=c[X>>2]|0;Z=Z+(z<<2)|0;c[X>>2]=c[Z>>2];c[Z>>2]=Y;c[r>>2]=(c[C>>2]|0)>>>5;_c(A,r);D=D+1|0}while((D|0)<(x|0))}c[s>>2]=d<<1;_c(A,s);c[r>>2]=1;_c(A,r)}else{D=b+732|0;if(B){G=b+544|0;E=c[f>>2]|0;z=b+736|0;H=0;do{C=(c[G>>2]|0)+(c[E+(H<<2)>>2]<<2)|0;A=c[z>>2]|0;if((c[C>>2]|0)>>>0>31){I=0;J=-1;do{Z=C+(I<<2)+4|0;c[s>>2]=c[Z>>2];_c(D,s);J=(c[Z>>2]>>1|0)==(d|0)?I+A|0:J;I=I+1|0}while((I|0)<((c[C>>2]|0)>>>5|0))}else J=-1;Z=c[D>>2]|0;X=Z+(J<<2)|0;Y=c[X>>2]|0;Z=Z+(A<<2)|0;c[X>>2]=c[Z>>2];c[Z>>2]=Y;c[r>>2]=(c[C>>2]|0)>>>5;_c(D,r);H=H+1|0}while((H|0)<(y|0))}c[t>>2]=d<<1|1;_c(D,t);c[u>>2]=1;_c(D,u)}if((c[v>>2]|0)>0){r=0;do{Fc(b,c[(c[w>>2]|0)+(r<<2)>>2]|0);r=r+1|0}while((r|0)<(c[v>>2]|0))}r=b+628|0;g:do if(B){s=b+544|0;w=c[f>>2]|0;A=c[g>>2]|0;if((x|0)>0)v=0;else{r=0;while(1){r=r+1|0;if((r|0)>=(y|0))break g}}do{u=w+(v<<2)|0;t=0;do{Z=c[s>>2]|0;if(Hc(b,Z+(c[u>>2]<<2)|0,Z+(c[A+(t<<2)>>2]<<2)|0,d,r)|0?!(Dc(b,r)|0):0){b=0;break f}t=t+1|0}while((t|0)<(x|0));v=v+1|0}while((v|0)<(y|0))}while(0);r=c[m>>2]|0;m=r+(d*12|0)|0;s=c[m>>2]|0;if(s){c[r+(d*12|0)+4>>2]=0;Td(s);c[m>>2]=0;c[r+(d*12|0)+8>>2]=0}m=b+412|0;d=d<<1;s=c[m>>2]|0;r=s+(d*12|0)+4|0;if((c[r>>2]|0)==0?(l=s+(d*12|0)|0,k=c[l>>2]|0,(k|0)!=0):0){c[r>>2]=0;Td(k);c[l>>2]=0;c[s+(d*12|0)+8>>2]=0;s=c[m>>2]|0}k=d|1;l=s+(k*12|0)+4|0;if((c[l>>2]|0)==0?(j=s+(k*12|0)|0,h=c[j>>2]|0,(h|0)!=0):0){c[l>>2]=0;Td(h);c[j>>2]=0;c[s+(k*12|0)+8>>2]=0}b=Jc(b,0)|0;A=c[g>>2]|0}while(0);if(A){c[q>>2]=0;Td(A);c[g>>2]=0;c[p>>2]=0}g=c[f>>2]|0;if(!g){i=e;return b|0}c[n>>2]=0;Td(g);c[f>>2]=0;c[o>>2]=0;i=e;return b|0}function Nc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0;e=i;if(!(a[b+724>>0]|0)){i=e;return}l=b+540|0;if((c[l>>2]|0)>0){j=b+760|0;f=b+804|0;g=b+776|0;k=b+544|0;h=0;do{n=c[j>>2]|0;m=n+(h*12|0)+4|0;p=c[m>>2]|0;if((p|0)>0){n=c[n+(h*12|0)>>2]|0;q=0;o=0;do{r=c[n+(q<<2)>>2]|0;if((c[(c[c[f>>2]>>2]|0)+(r<<2)>>2]&3|0)!=1){c[n+(o<<2)>>2]=r;p=c[m>>2]|0;o=o+1|0}q=q+1|0}while((q|0)<(p|0))}else{q=0;o=0}n=q-o|0;if((n|0)>0)c[m>>2]=p-n;a[(c[g>>2]|0)+h>>0]=0;n=c[j>>2]|0;m=n+(h*12|0)+4|0;if((c[m>>2]|0)>0){r=n+(h*12|0)|0;p=0;do{n=(c[r>>2]|0)+(p<<2)|0;o=c[n>>2]|0;q=c[k>>2]|0;s=q+(o<<2)|0;if(!(c[s>>2]&16)){t=wc(d,s)|0;c[n>>2]=t;c[s>>2]=c[s>>2]|16;c[q+(o+1<<2)>>2]=t}else c[n>>2]=c[q+(o+1<<2)>>2];p=p+1|0}while((p|0)<(c[m>>2]|0))}h=h+1|0}while((h|0)<(c[l>>2]|0))}f=b+856|0;t=c[b+872>>2]|0;g=b+868|0;m=c[g>>2]|0;k=t-m|0;if((t|0)<(m|0))k=(c[b+860>>2]|0)+k|0;a:do if((k|0)>0){h=b+860|0;j=b+544|0;while(1){l=c[(c[f>>2]|0)+(m<<2)>>2]|0;n=m+1|0;c[g>>2]=(n|0)==(c[h>>2]|0)?0:n;n=c[j>>2]|0;o=n+(l<<2)|0;m=c[o>>2]|0;if(!(m&3)){if(!(m&16)){t=wc(d,o)|0;c[o>>2]=c[o>>2]|16;c[n+(l+1<<2)>>2]=t;l=t}else l=c[n+(l+1<<2)>>2]|0;Zc(f,l)}k=k+ -1|0;if((k|0)<=0)break a;m=c[g>>2]|0}}else j=b+544|0;while(0);b=b+928|0;f=c[b>>2]|0;h=c[j>>2]|0;g=h+(f<<2)|0;if(!(c[g>>2]&16)){t=wc(d,g)|0;c[b>>2]=t;c[g>>2]=c[g>>2]|16;c[h+(f+1<<2)>>2]=t;i=e;return}else{c[b>>2]=c[h+(f+1<<2)>>2];i=e;return}}function Oc(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;h=i;i=i+32|0;l=h;d=h+8|0;e=b+544|0;f=b+548|0;g=b+556|0;j=(c[f>>2]|0)-(c[g>>2]|0)|0;c[d+0>>2]=0;c[d+4>>2]=0;c[d+8>>2]=0;c[d+12>>2]=0;gc(d,j);j=d+16|0;k=b+560|0;a[j>>0]=a[k>>0]|0;Nc(b,d);ac(b,d);if((c[b+44>>2]|0)>1){m=c[d+4>>2]<<2;c[l>>2]=c[f>>2]<<2;c[l+4>>2]=m;La(3608,l|0)|0}a[k>>0]=a[j>>0]|0;j=c[e>>2]|0;if(j)Td(j);c[e>>2]=c[d>>2];c[f>>2]=c[d+4>>2];c[b+552>>2]=c[d+8>>2];c[g>>2]=c[d+12>>2];i=h;return}function Pc(){var d=0,e=0,f=0;d=i;i=i+16|0;e=d;a[2608]=0;a[2616]=1;a[2624]=2;xb(2632,2656,2664,3744,3752);c[658]=160;a[2652]=0;xb(2704,2728,2736,3744,3752);c[676]=160;a[2724]=0;xb(2784,2808,2816,3744,3752);c[696]=160;a[2804]=1;xb(2848,2880,2888,3744,3736);c[712]=280;f=2868|0;c[f>>2]=-2147483648;c[f+4>>2]=2147483647;c[719]=0;xb(2960,2992,3e3,3744,3736);c[740]=280;f=2980|0;c[f>>2]=-1;c[f+4>>2]=2147483647;c[747]=20;xb(3112,3144,3152,3744,3736);c[778]=280;f=3132|0;c[f>>2]=-1;c[f+4>>2]=2147483647;c[785]=1e3;xb(3240,3296,3312,3744,3720);c[810]=2168;h[408]=0.0;h[409]=v;a[3280]=0;a[3281]=0;b[1641]=b[e+0>>1]|0;b[1642]=b[e+2>>1]|0;b[1643]=b[e+4>>1]|0;h[411]=.5;i=d;return}function Qc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0;d=i;c[a>>2]=0;e=a+4|0;c[e>>2]=0;f=a+8|0;c[f>>2]=0;if((b|0)<=0){i=d;return}g=b+1&-2;g=(g|0)>2?g:2;c[f>>2]=g;f=Ud(0,g<<2)|0;c[a>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0)Ta(va(1)|0,48,0);a=c[e>>2]|0;if((a|0)<(b|0))do{g=f+(a<<2)|0;if(g)c[g>>2]=0;a=a+1|0}while((a|0)!=(b|0));c[e>>2]=b;i=d;return}function Rc(a){a=a|0;var b=0,d=0,e=0,f=0,g=0,h=0,j=0;b=i;e=a+32|0;d=c[e>>2]|0;if(d){c[a+36>>2]=0;Td(d);c[e>>2]=0;c[a+40>>2]=0}e=a+16|0;d=c[e>>2]|0;if(d){c[a+20>>2]=0;Td(d);c[e>>2]=0;c[a+24>>2]=0}e=c[a>>2]|0;if(!e){i=b;return}d=a+4|0;g=c[d>>2]|0;if((g|0)>0){f=0;do{j=e+(f*12|0)|0;h=c[j>>2]|0;if(h){c[e+(f*12|0)+4>>2]=0;Td(h);c[j>>2]=0;c[e+(f*12|0)+8>>2]=0;e=c[a>>2]|0;g=c[d>>2]|0}f=f+1|0}while((f|0)<(g|0))}c[d>>2]=0;Td(e);c[a>>2]=0;c[a+8>>2]=0;i=b;return}function Sc(a,b,d){a=a|0;b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;e=i;b=c[b>>2]|0;g=b+1|0;f=a+4|0;if((c[f>>2]|0)>=(g|0)){k=c[a>>2]|0;k=k+(b<<2)|0;c[k>>2]=d;i=e;return}h=a+8|0;k=c[h>>2]|0;if((k|0)<(g|0)){l=b+2-k&-2;j=(k>>1)+2&-2;j=(l|0)>(j|0)?l:j;if((j|0)>(2147483647-k|0)){l=va(1)|0;Ta(l|0,48,0)}m=c[a>>2]|0;l=j+k|0;c[h>>2]=l;l=Ud(m,l<<2)|0;c[a>>2]=l;if((l|0)==0?(c[(Oa()|0)>>2]|0)==12:0){m=va(1)|0;Ta(m|0,48,0)}}k=c[f>>2]|0;if((k|0)<(g|0)){h=c[a>>2]|0;do{j=h+(k<<2)|0;if(j)c[j>>2]=0;k=k+1|0}while((k|0)!=(g|0))}c[f>>2]=g;m=c[a>>2]|0;m=m+(b<<2)|0;c[m>>2]=d;i=e;return}function Tc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;e=i;k=c[d>>2]|0;g=k+1|0;f=b+4|0;if((c[f>>2]|0)<(g|0)){j=b+8|0;h=c[j>>2]|0;if((h|0)<(g|0)){l=k+2-h&-2;k=(h>>1)+2&-2;k=(l|0)>(k|0)?l:k;if((k|0)>(2147483647-h|0)){l=va(1)|0;Ta(l|0,48,0)}m=c[b>>2]|0;l=k+h|0;c[j>>2]=l;l=Ud(m,l*12|0)|0;c[b>>2]=l;if((l|0)==0?(c[(Oa()|0)>>2]|0)==12:0){m=va(1)|0;Ta(m|0,48,0)}}j=c[f>>2]|0;if((j|0)<(g|0)){h=c[b>>2]|0;do{k=h+(j*12|0)|0;if(k){c[k>>2]=0;c[h+(j*12|0)+4>>2]=0;c[h+(j*12|0)+8>>2]=0}j=j+1|0}while((j|0)!=(g|0))}c[f>>2]=g;h=c[d>>2]|0}else h=k;f=c[b>>2]|0;if(c[f+(h*12|0)>>2]|0){c[f+(h*12|0)+4>>2]=0;h=c[d>>2]|0}d=b+16|0;f=h+1|0;g=b+20|0;if((c[g>>2]|0)>=(f|0)){i=e;return}j=b+24|0;b=c[j>>2]|0;if((b|0)<(f|0)){m=h+2-b&-2;h=(b>>1)+2&-2;h=(m|0)>(h|0)?m:h;if((h|0)>(2147483647-b|0)){m=va(1)|0;Ta(m|0,48,0)}l=c[d>>2]|0;m=h+b|0;c[j>>2]=m;m=Ud(l,m)|0;c[d>>2]=m;if((m|0)==0?(c[(Oa()|0)>>2]|0)==12:0){m=va(1)|0;Ta(m|0,48,0)}}b=c[g>>2]|0;if((b|0)<(f|0))do{a[(c[d>>2]|0)+b>>0]=0;b=b+1|0}while((b|0)!=(f|0));c[g>>2]=f;i=e;return}function Uc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0;d=i;i=i+16|0;g=d;c[g>>2]=b;f=a+12|0;e=b+1|0;h=a+16|0;if((c[h>>2]|0)<(e|0)){k=a+20|0;j=c[k>>2]|0;if((j|0)<(e|0)){m=b+2-j&-2;l=(j>>1)+2&-2;l=(m|0)>(l|0)?m:l;if((l|0)>(2147483647-j|0)){m=va(1)|0;Ta(m|0,48,0)}n=c[f>>2]|0;m=l+j|0;c[k>>2]=m;m=Ud(n,m<<2)|0;c[f>>2]=m;if((m|0)==0?(c[(Oa()|0)>>2]|0)==12:0){n=va(1)|0;Ta(n|0,48,0)}}j=c[h>>2]|0;if((e|0)>(j|0))ke((c[f>>2]|0)+(j<<2)|0,-1,e-j<<2|0)|0;c[h>>2]=e}c[(c[f>>2]|0)+(b<<2)>>2]=c[a+4>>2];nc(a,g);e=c[f>>2]|0;j=c[e+(b<<2)>>2]|0;b=c[a>>2]|0;f=c[b+(j<<2)>>2]|0;if(!j){m=0;n=b+(m<<2)|0;c[n>>2]=f;n=e+(f<<2)|0;c[n>>2]=m;i=d;return}a=a+28|0;g=f<<1;h=g|1;while(1){m=j;j=j+ -1>>1;l=b+(j<<2)|0;k=c[l>>2]|0;r=c[c[a>>2]>>2]|0;o=c[r+(g<<2)>>2]|0;q=c[r+(h<<2)>>2]|0;o=we(q|0,((q|0)<0)<<31>>31|0,o|0,((o|0)<0)<<31>>31|0)|0;q=F;p=k<<1;n=c[r+(p<<2)>>2]|0;p=c[r+((p|1)<<2)>>2]|0;n=we(p|0,((p|0)<0)<<31>>31|0,n|0,((n|0)<0)<<31>>31|0)|0;p=F;if(!(q>>>0<p>>>0|(q|0)==(p|0)&o>>>0<n>>>0)){a=14;break}c[b+(m<<2)>>2]=k;c[e+(c[l>>2]<<2)>>2]=m;if(!j){m=0;a=14;break}}if((a|0)==14){r=b+(m<<2)|0;c[r>>2]=f;r=e+(f<<2)|0;c[r>>2]=m;i=d;return}}function Vc(b,d){b=b|0;d=d|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0;e=i;h=b+824|0;l=(c[b+840>>2]|0)>(d|0);if(l?(c[(c[b+836>>2]|0)+(d<<2)>>2]|0)>-1:0)j=7;else j=3;do if((j|0)==3){if(a[(c[b+876>>2]|0)+d>>0]|0){i=e;return}if(a[(c[b+904>>2]|0)+d>>0]|0){i=e;return}o=a[(c[b+332>>2]|0)+d>>0]|0;n=a[2624]|0;p=n&255;if((p>>>1^1)&o<<24>>24==n<<24>>24|o&2&p)if(l){j=7;break}else break;else{i=e;return}}while(0);if((j|0)==7?(f=c[b+836>>2]|0,g=f+(d<<2)|0,k=c[g>>2]|0,(k|0)>-1):0){d=c[h>>2]|0;j=c[d+(k<<2)>>2]|0;a:do if(!k)o=0;else{l=b+852|0;m=j<<1;b=m|1;while(1){o=k;k=k+ -1>>1;p=d+(k<<2)|0;n=c[p>>2]|0;u=c[c[l>>2]>>2]|0;r=c[u+(m<<2)>>2]|0;t=c[u+(b<<2)>>2]|0;r=we(t|0,((t|0)<0)<<31>>31|0,r|0,((r|0)<0)<<31>>31|0)|0;t=F;s=n<<1;q=c[u+(s<<2)>>2]|0;s=c[u+((s|1)<<2)>>2]|0;q=we(s|0,((s|0)<0)<<31>>31|0,q|0,((q|0)<0)<<31>>31|0)|0;s=F;if(!(t>>>0<s>>>0|(t|0)==(s|0)&r>>>0<q>>>0))break a;c[d+(o<<2)>>2]=n;c[f+(c[p>>2]<<2)>>2]=o;if(!k){o=0;break}}}while(0);c[d+(o<<2)>>2]=j;c[f+(j<<2)>>2]=o;Wc(h,c[g>>2]|0);i=e;return}Uc(h,d);i=e;return}function Wc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0;d=i;e=c[a>>2]|0;f=c[e+(b<<2)>>2]|0;m=b<<1|1;l=a+4|0;o=c[l>>2]|0;if((m|0)>=(o|0)){p=b;q=a+12|0;o=e+(p<<2)|0;c[o>>2]=f;q=c[q>>2]|0;q=q+(f<<2)|0;c[q>>2]=p;i=d;return}h=a+28|0;k=f<<1;j=k|1;a=a+12|0;while(1){n=(b<<1)+2|0;if((n|0)<(o|0)){p=c[e+(n<<2)>>2]|0;q=c[e+(m<<2)>>2]|0;u=p<<1;o=c[c[h>>2]>>2]|0;s=c[o+(u<<2)>>2]|0;u=c[o+((u|1)<<2)>>2]|0;s=we(u|0,((u|0)<0)<<31>>31|0,s|0,((s|0)<0)<<31>>31|0)|0;u=F;t=q<<1;r=c[o+(t<<2)>>2]|0;t=c[o+((t|1)<<2)>>2]|0;r=we(t|0,((t|0)<0)<<31>>31|0,r|0,((r|0)<0)<<31>>31|0)|0;t=F;if(!(u>>>0<t>>>0|(u|0)==(t|0)&s>>>0<r>>>0)){p=q;g=7}}else{p=c[e+(m<<2)>>2]|0;o=c[c[h>>2]>>2]|0;g=7}if((g|0)==7){g=0;n=m}r=p<<1;t=c[o+(r<<2)>>2]|0;r=c[o+((r|1)<<2)>>2]|0;t=we(r|0,((r|0)<0)<<31>>31|0,t|0,((t|0)<0)<<31>>31|0)|0;r=F;u=c[o+(k<<2)>>2]|0;s=c[o+(j<<2)>>2]|0;u=we(s|0,((s|0)<0)<<31>>31|0,u|0,((u|0)<0)<<31>>31|0)|0;s=F;if(!(r>>>0<s>>>0|(r|0)==(s|0)&t>>>0<u>>>0)){g=10;break}c[e+(b<<2)>>2]=p;c[(c[a>>2]|0)+(p<<2)>>2]=b;m=n<<1|1;o=c[l>>2]|0;if((m|0)>=(o|0)){b=n;g=10;break}else b=n}if((g|0)==10){u=e+(b<<2)|0;c[u>>2]=f;u=c[a>>2]|0;u=u+(f<<2)|0;c[u>>2]=b;i=d;return}}function Xc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0;d=i;h=c[a>>2]|0;if(h){e=a+4|0;f=c[e>>2]|0;a:do if((f|0)>0){g=0;while(1){j=h+(g*12|0)|0;k=c[j>>2]|0;if(k){c[h+(g*12|0)+4>>2]=0;Td(k);c[j>>2]=0;c[h+(g*12|0)+8>>2]=0;f=c[e>>2]|0}g=g+1|0;if((g|0)>=(f|0))break a;h=c[a>>2]|0}}while(0);c[e>>2]=0;if(b){Td(c[a>>2]|0);c[a>>2]=0;c[a+8>>2]=0}}e=a+16|0;f=c[e>>2]|0;if((f|0)!=0?(c[a+20>>2]=0,b):0){Td(f);c[e>>2]=0;c[a+24>>2]=0}f=a+32|0;e=c[f>>2]|0;if(!e){i=d;return}c[a+36>>2]=0;if(!b){i=d;return}Td(e);c[f>>2]=0;c[a+40>>2]=0;i=d;return}function Yc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0;e=i;f=c[a>>2]|0;d=a+4|0;if(f){c[d>>2]=0;if(b){Td(f);c[a>>2]=0;c[a+8>>2]=0;f=0}}else f=0;if((c[d>>2]|0)>=1){h=a+16|0;c[h>>2]=0;h=a+12|0;c[h>>2]=0;i=e;return}h=a+8|0;g=c[h>>2]|0;if((g|0)<1){j=2-g&-2;b=(g>>1)+2&-2;b=(j|0)>(b|0)?j:b;if((b|0)>(2147483647-g|0)){j=va(1)|0;Ta(j|0,48,0)}j=b+g|0;c[h>>2]=j;f=Ud(f,j<<2)|0;c[a>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0){j=va(1)|0;Ta(j|0,48,0)}}b=c[d>>2]|0;if((b|0)<1)while(1){g=f+(b<<2)|0;if(g)c[g>>2]=0;if(!b)break;else b=b+1|0}c[d>>2]=1;j=a+16|0;c[j>>2]=0;j=a+12|0;c[j>>2]=0;i=e;return}function Zc(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;e=i;i=i+16|0;d=e;f=a+16|0;j=c[f>>2]|0;c[f>>2]=j+1;c[(c[a>>2]|0)+(j<<2)>>2]=b;j=c[f>>2]|0;b=a+4|0;h=c[b>>2]|0;if((j|0)==(h|0)){c[f>>2]=0;j=0}g=a+12|0;if((c[g>>2]|0)!=(j|0)){i=e;return}Qc(d,(h*3|0)+1>>1);l=c[g>>2]|0;m=c[b>>2]|0;if((l|0)<(m|0)){j=c[a>>2]|0;k=c[d>>2]|0;m=0;while(1){h=m+1|0;c[k+(m<<2)>>2]=c[j+(l<<2)>>2];l=l+1|0;m=c[b>>2]|0;if((l|0)>=(m|0)){k=h;break}else m=h}}else k=0;h=c[a>>2]|0;if((c[f>>2]|0)>0){j=c[d>>2]|0;l=0;while(1){c[j+(k<<2)>>2]=c[h+(l<<2)>>2];l=l+1|0;if((l|0)>=(c[f>>2]|0))break;else k=k+1|0}m=c[b>>2]|0}c[g>>2]=0;c[f>>2]=m;if(!h)f=a+8|0;else{c[b>>2]=0;Td(h);c[a>>2]=0;f=a+8|0;c[f>>2]=0}c[a>>2]=c[d>>2];l=d+4|0;c[b>>2]=c[l>>2];m=d+8|0;c[f>>2]=c[m>>2];c[d>>2]=0;c[l>>2]=0;c[m>>2]=0;i=e;return}function _c(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0;d=i;e=a+4|0;f=c[e>>2]|0;g=a+8|0;h=c[g>>2]|0;if((f|0)==(h|0)&(h|0)<(f+1|0)){h=(f>>1)+2&-2;h=(h|0)<2?2:h;if((h|0)>(2147483647-f|0)){h=va(1)|0;Ta(h|0,48,0)}j=c[a>>2]|0;f=h+f|0;c[g>>2]=f;f=Ud(j,f<<2)|0;c[a>>2]=f;if((f|0)==0?(c[(Oa()|0)>>2]|0)==12:0){j=va(1)|0;Ta(j|0,48,0)}}else f=c[a>>2]|0;j=c[e>>2]|0;c[e>>2]=j+1;e=f+(j<<2)|0;if(!e){i=d;return}c[e>>2]=c[b>>2];i=d;return}function $c(){var a=0,b=0;b=i;Ka(3864)|0;a=od(936)|0;xc(a);i=b;return a|0}function ad(a){a=a|0;var b=0;b=i;if(!a){i=b;return}gb[c[(c[a>>2]|0)+4>>2]&31](a);i=b;return}function bd(){var b=0,d=0,e=0;b=i;i=i+16|0;d=b;e=od(936)|0;xc(e);c[964]=e;Cc(e,1)|0;e=c[964]|0;a[d+0>>0]=a[3840]|0;Ac(e,d,1)|0;i=b;return}function cd(b){b=b|0;var d=0,e=0,f=0;d=i;i=i+16|0;e=d;if((c[962]|0)>=(b|0)){i=d;return}do{f=c[964]|0;a[e+0>>0]=a[3840]|0;Ac(f,e,1)|0;f=(c[962]|0)+1|0;c[962]=f}while((f|0)<(b|0));i=d;return}function dd(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;g=i;i=i+32|0;h=g+16|0;e=g+4|0;j=g;c[e>>2]=0;f=e+4|0;c[f>>2]=0;d=e+8|0;c[d>>2]=0;k=c[b>>2]|0;if(k)do{l=(k|0)<0?0-k|0:k;if((c[962]|0)<(l|0))do{m=c[964]|0;a[h+0>>0]=a[3840]|0;Ac(m,h,1)|0;m=(c[962]|0)+1|0;c[962]=m}while((m|0)<(l|0));c[j>>2]=l<<1|k>>>31;mc(e,j);b=b+4|0;k=c[b>>2]|0}while((k|0)!=0);j=c[964]|0;h=j+628|0;ld(e,h);h=Dc(j,h)|0;j=c[e>>2]|0;if(!j){i=g;return h|0}c[f>>2]=0;Td(j);c[e>>2]=0;c[d>>2]=0;i=g;return h|0}function ed(){var b=0,d=0,e=0,f=0;d=i;i=i+16|0;b=d;e=c[964]|0;f=e+664|0;c[f+0>>2]=-1;c[f+4>>2]=-1;c[f+8>>2]=-1;c[f+12>>2]=-1;if(c[e+304>>2]|0)c[e+308>>2]=0;Bc(b,e,1,0);i=d;return(a[b>>0]|0)==0|0}function fd(){return(c[(c[964]|0)+4>>2]|0)+1|0}function gd(){return c[962]|0}function hd(b){b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0;d=i;i=i+32|0;h=d+16|0;f=d+4|0;j=d;c[f>>2]=0;e=f+4|0;c[e>>2]=0;g=f+8|0;c[g>>2]=0;c[j>>2]=b<<1;mc(f,j);b=c[964]|0;j=b+664|0;c[j+0>>2]=-1;c[j+4>>2]=-1;c[j+8>>2]=-1;c[j+12>>2]=-1;ld(f,b+304|0);Bc(h,b,1,0);b=(a[h>>0]|0)==0;h=c[f>>2]|0;if(!h){i=d;return b|0}c[e>>2]=0;Td(h);c[f>>2]=0;c[g>>2]=0;i=d;return b|0}function id(a){a=a|0;var b=0,d=0,e=0;b=i;i=i+16|0;e=b;d=c[964]|0;c[e>>2]=a<<1|1;a=d+628|0;if(c[a>>2]|0)c[d+632>>2]=0;mc(a,e);Dc(d,a)|0;i=b;return}function jd(){return c[(c[964]|0)+36>>2]|0}function kd(){return c[(c[964]|0)+32>>2]|0}function ld(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0;d=i;h=c[b>>2]|0;e=b+4|0;if(!h)j=c[e>>2]|0;else{c[e>>2]=0;j=0}e=a+4|0;f=c[e>>2]|0;g=b+4|0;if((j|0)<(f|0)){k=b+8|0;j=c[k>>2]|0;if((j|0)<(f|0)){m=f+1-j&-2;l=(j>>1)+2&-2;l=(m|0)>(l|0)?m:l;if((l|0)>(2147483647-j|0)){m=va(1)|0;Ta(m|0,48,0)}m=l+j|0;c[k>>2]=m;h=Ud(h,m<<2)|0;c[b>>2]=h;if((h|0)==0?(c[(Oa()|0)>>2]|0)==12:0){m=va(1)|0;Ta(m|0,48,0)}}j=c[g>>2]|0;a:do if((j|0)<(f|0))while(1){h=h+(j<<2)|0;if(h)c[h>>2]=0;j=j+1|0;if((j|0)==(f|0))break a;h=c[b>>2]|0}while(0);c[g>>2]=f;f=c[e>>2]|0}if((f|0)<=0){i=d;return}b=c[b>>2]|0;a=c[a>>2]|0;f=0;do{c[b+(f<<2)>>2]=c[a+(f<<2)>>2];f=f+1|0}while((f|0)<(c[e>>2]|0));i=d;return}function md(a,b){a=a|0;b=b|0;var d=0;d=i;i=i+16|0;c[d>>2]=b;b=c[p>>2]|0;ua(b|0,a|0,d|0)|0;Sa(10,b|0)|0;Wa()}function nd(){var a=0,b=0;a=i;i=i+16|0;if(!(Ja(4064,3)|0)){b=Ha(c[1014]|0)|0;i=a;return b|0}else md(4072,a);return 0}function od(a){a=a|0;var b=0,d=0;b=i;a=(a|0)==0?1:a;d=Sd(a)|0;if(d){i=b;return d|0}while(1){d=vd()|0;if(!d){a=4;break}jb[d&3]();d=Sd(a)|0;if(d){a=5;break}}if((a|0)==4){d=va(4)|0;c[d>>2]=4248;Ta(d|0,4296,12)}else if((a|0)==5){i=b;return d|0}return 0}function pd(a){a=a|0;var b=0;b=i;Td(a);i=b;return}function qd(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function rd(a){a=a|0;return}function sd(a){a=a|0;return 4264}function td(a){a=a|0;var b=0;b=i;i=i+16|0;jb[a&3]();md(4312,b)}function ud(){var a=0,b=0;b=nd()|0;if(((b|0)!=0?(a=c[b>>2]|0,(a|0)!=0):0)?(b=a+48|0,(c[b>>2]&-256|0)==1126902528?(c[b+4>>2]|0)==1129074247:0):0)td(c[a+12>>2]|0);b=c[968]|0;c[968]=b+0;td(b)}function vd(){var a=0;a=c[1102]|0;c[1102]=a+0;return a|0}function wd(a){a=a|0;return}function xd(a){a=a|0;return}function yd(a){a=a|0;return}function zd(a){a=a|0;return}function Ad(a){a=a|0;return}function Bd(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function Cd(a){a=a|0;var b=0;b=i;pd(a);i=b;return}function Dd(a,b,d){a=a|0;b=b|0;d=d|0;var e=0,f=0,g=0,h=0;e=i;i=i+64|0;f=e;if((a|0)==(b|0)){h=1;i=e;return h|0}if(!b){h=0;i=e;return h|0}b=Hd(b,4504,4560,0)|0;if(!b){h=0;i=e;return h|0}h=f+0|0;g=h+56|0;do{c[h>>2]=0;h=h+4|0}while((h|0)<(g|0));c[f>>2]=b;c[f+8>>2]=a;c[f+12>>2]=-1;c[f+48>>2]=1;mb[c[(c[b>>2]|0)+28>>2]&3](b,f,c[d>>2]|0,1);if((c[f+24>>2]|0)!=1){h=0;i=e;return h|0}c[d>>2]=c[f+16>>2];h=1;i=e;return h|0}function Ed(b,d,e,f){b=b|0;d=d|0;e=e|0;f=f|0;var g=0,h=0;b=i;g=d+16|0;h=c[g>>2]|0;if(!h){c[g>>2]=e;c[d+24>>2]=f;c[d+36>>2]=1;i=b;return}if((h|0)!=(e|0)){h=d+36|0;c[h>>2]=(c[h>>2]|0)+1;c[d+24>>2]=2;a[d+54>>0]=1;i=b;return}e=d+24|0;if((c[e>>2]|0)!=2){i=b;return}c[e>>2]=f;i=b;return}function Fd(a,b,d,e){a=a|0;b=b|0;d=d|0;e=e|0;var f=0;f=i;if((c[b+8>>2]|0)!=(a|0)){i=f;return}Ed(0,b,d,e);i=f;return}function Gd(a,b,d,e){a=a|0;b=b|0;d=d|0;e=e|0;var f=0;f=i;if((a|0)==(c[b+8>>2]|0)){Ed(0,b,d,e);i=f;return}else{a=c[a+8>>2]|0;mb[c[(c[a>>2]|0)+28>>2]&3](a,b,d,e);i=f;return}}function Hd(d,e,f,g){d=d|0;e=e|0;f=f|0;g=g|0;var h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0;h=i;i=i+64|0;j=h;k=c[d>>2]|0;l=d+(c[k+ -8>>2]|0)|0;k=c[k+ -4>>2]|0;c[j>>2]=f;c[j+4>>2]=d;c[j+8>>2]=e;c[j+12>>2]=g;n=j+16|0;o=j+20|0;e=j+24|0;m=j+28|0;g=j+32|0;d=j+40|0;p=(k|0)==(f|0);q=n+0|0;f=q+36|0;do{c[q>>2]=0;q=q+4|0}while((q|0)<(f|0));b[n+36>>1]=0;a[n+38>>0]=0;if(p){c[j+48>>2]=1;kb[c[(c[k>>2]|0)+20>>2]&3](k,j,l,l,1,0);q=(c[e>>2]|0)==1?l:0;i=h;return q|0}fb[c[(c[k>>2]|0)+24>>2]&3](k,j,l,1,0);j=c[j+36>>2]|0;if(!j){q=(c[d>>2]|0)==1&(c[m>>2]|0)==1&(c[g>>2]|0)==1?c[o>>2]|0:0;i=h;return q|0}else if((j|0)==1){if((c[e>>2]|0)!=1?!((c[d>>2]|0)==0&(c[m>>2]|0)==1&(c[g>>2]|0)==1):0){q=0;i=h;return q|0}q=c[n>>2]|0;i=h;return q|0}else{q=0;i=h;return q|0}return 0}function Id(b,d,e,f,g){b=b|0;d=d|0;e=e|0;f=f|0;g=g|0;var h=0;b=i;a[d+53>>0]=1;if((c[d+4>>2]|0)!=(f|0)){i=b;return}a[d+52>>0]=1;f=d+16|0;h=c[f>>2]|0;if(!h){c[f>>2]=e;c[d+24>>2]=g;c[d+36>>2]=1;if(!((g|0)==1?(c[d+48>>2]|0)==1:0)){i=b;return}a[d+54>>0]=1;i=b;return}if((h|0)!=(e|0)){h=d+36|0;c[h>>2]=(c[h>>2]|0)+1;a[d+54>>0]=1;i=b;return}e=d+24|0;f=c[e>>2]|0;if((f|0)==2)c[e>>2]=g;else g=f;if(!((g|0)==1?(c[d+48>>2]|0)==1:0)){i=b;return}a[d+54>>0]=1;i=b;return}function Jd(b,d,e,f,g){b=b|0;d=d|0;e=e|0;f=f|0;g=g|0;var h=0,j=0,k=0,l=0,m=0;h=i;if((b|0)==(c[d+8>>2]|0)){if((c[d+4>>2]|0)!=(e|0)){i=h;return}j=d+28|0;if((c[j>>2]|0)==1){i=h;return}c[j>>2]=f;i=h;return}if((b|0)!=(c[d>>2]|0)){l=c[b+8>>2]|0;fb[c[(c[l>>2]|0)+24>>2]&3](l,d,e,f,g);i=h;return}if((c[d+16>>2]|0)!=(e|0)?(k=d+20|0,(c[k>>2]|0)!=(e|0)):0){c[d+32>>2]=f;f=d+44|0;if((c[f>>2]|0)==4){i=h;return}l=d+52|0;a[l>>0]=0;m=d+53|0;a[m>>0]=0;b=c[b+8>>2]|0;kb[c[(c[b>>2]|0)+20>>2]&3](b,d,e,e,1,g);if(a[m>>0]|0){if(!(a[l>>0]|0)){b=1;j=13}}else{b=0;j=13}do if((j|0)==13){c[k>>2]=e;m=d+40|0;c[m>>2]=(c[m>>2]|0)+1;if((c[d+36>>2]|0)==1?(c[d+24>>2]|0)==2:0){a[d+54>>0]=1;if(b)break}else j=16;if((j|0)==16?b:0)break;c[f>>2]=4;i=h;return}while(0);c[f>>2]=3;i=h;return}if((f|0)!=1){i=h;return}c[d+32>>2]=1;i=h;return}function Kd(b,d,e,f,g){b=b|0;d=d|0;e=e|0;f=f|0;g=g|0;var h=0;g=i;if((c[d+8>>2]|0)==(b|0)){if((c[d+4>>2]|0)!=(e|0)){i=g;return}d=d+28|0;if((c[d>>2]|0)==1){i=g;return}c[d>>2]=f;i=g;return}if((c[d>>2]|0)!=(b|0)){i=g;return}if((c[d+16>>2]|0)!=(e|0)?(h=d+20|0,(c[h>>2]|0)!=(e|0)):0){c[d+32>>2]=f;c[h>>2]=e;b=d+40|0;c[b>>2]=(c[b>>2]|0)+1;if((c[d+36>>2]|0)==1?(c[d+24>>2]|0)==2:0)a[d+54>>0]=1;c[d+44>>2]=4;i=g;return}if((f|0)!=1){i=g;return}c[d+32>>2]=1;i=g;return}function Ld(a,b,d,e,f,g){a=a|0;b=b|0;d=d|0;e=e|0;f=f|0;g=g|0;var h=0;h=i;if((a|0)==(c[b+8>>2]|0)){Id(0,b,d,e,f);i=h;return}else{a=c[a+8>>2]|0;kb[c[(c[a>>2]|0)+20>>2]&3](a,b,d,e,f,g);i=h;return}}function Md(a,b,d,e,f,g){a=a|0;b=b|0;d=d|0;e=e|0;f=f|0;g=g|0;g=i;if((c[b+8>>2]|0)!=(a|0)){i=g;return}Id(0,b,d,e,f);i=g;return}function Nd(a,b,d){a=a|0;b=b|0;d=d|0;var e=0,f=0;e=i;i=i+16|0;f=e;c[f>>2]=c[d>>2];a=eb[c[(c[a>>2]|0)+16>>2]&1](a,b,f)|0;b=a&1;if(!a){i=e;return b|0}c[d>>2]=c[f>>2];i=e;return b|0}function Od(a){a=a|0;var b=0;b=i;if(!a)a=0;else a=(Hd(a,4504,4672,0)|0)!=0;i=b;return a&1|0}function Pd(){var a=0,b=0,d=0,e=0,f=0;a=i;i=i+16|0;b=a;a=a+12|0;d=nd()|0;if(!d)md(4040,b);d=c[d>>2]|0;if(!d)md(4040,b);f=d+48|0;e=c[f>>2]|0;f=c[f+4>>2]|0;if(!((e&-256|0)==1126902528&(f|0)==1129074247)){c[b>>2]=c[970];md(4e3,b)}if((e|0)==1126902529&(f|0)==1129074247)e=c[d+44>>2]|0;else e=d+80|0;c[a>>2]=e;f=c[d>>2]|0;d=c[f+4>>2]|0;if(eb[c[(c[4432>>2]|0)+16>>2]&1](4432,f,a)|0){f=c[a>>2]|0;e=c[970]|0;f=ib[c[(c[f>>2]|0)+8>>2]&1](f)|0;c[b>>2]=e;c[b+4>>2]=d;c[b+8>>2]=f;md(3904,b)}else{c[b>>2]=c[970];c[b+4>>2]=d;md(3952,b)}}function Qd(){var a=0;a=i;i=i+16|0;if(!(Ma(4056,20)|0)){i=a;return}else md(4128,a)}function Rd(a){a=a|0;var b=0;b=i;i=i+16|0;Td(a);if(!(Pa(c[1014]|0,0)|0)){i=b;return}else md(4184,b)}function Sd(a){a=a|0;var b=0,d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,F=0,G=0,H=0;b=i;do if(a>>>0<245){if(a>>>0<11)a=16;else a=a+11&-8;x=a>>>3;p=c[1206]|0;w=p>>>x;if(w&3){g=(w&1^1)+x|0;f=g<<1;d=4864+(f<<2)|0;f=4864+(f+2<<2)|0;h=c[f>>2]|0;j=h+8|0;e=c[j>>2]|0;do if((d|0)!=(e|0)){if(e>>>0<(c[1210]|0)>>>0)Wa();k=e+12|0;if((c[k>>2]|0)==(h|0)){c[k>>2]=d;c[f>>2]=e;break}else Wa()}else c[1206]=p&~(1<<g);while(0);H=g<<3;c[h+4>>2]=H|3;H=h+(H|4)|0;c[H>>2]=c[H>>2]|1;H=j;i=b;return H|0}v=c[1208]|0;if(a>>>0>v>>>0){if(w){h=2<<x;h=w<<x&(h|0-h);h=(h&0-h)+ -1|0;d=h>>>12&16;h=h>>>d;j=h>>>5&8;h=h>>>j;f=h>>>2&4;h=h>>>f;g=h>>>1&2;h=h>>>g;e=h>>>1&1;e=(j|d|f|g|e)+(h>>>e)|0;h=e<<1;g=4864+(h<<2)|0;h=4864+(h+2<<2)|0;f=c[h>>2]|0;d=f+8|0;j=c[d>>2]|0;do if((g|0)!=(j|0)){if(j>>>0<(c[1210]|0)>>>0)Wa();k=j+12|0;if((c[k>>2]|0)==(f|0)){c[k>>2]=g;c[h>>2]=j;E=c[1208]|0;break}else Wa()}else{c[1206]=p&~(1<<e);E=v}while(0);H=e<<3;e=H-a|0;c[f+4>>2]=a|3;g=f+a|0;c[f+(a|4)>>2]=e|1;c[f+H>>2]=e;if(E){f=c[1211]|0;l=E>>>3;j=l<<1;h=4864+(j<<2)|0;k=c[1206]|0;l=1<<l;if(k&l){j=4864+(j+2<<2)|0;k=c[j>>2]|0;if(k>>>0<(c[1210]|0)>>>0)Wa();else{D=j;C=k}}else{c[1206]=k|l;D=4864+(j+2<<2)|0;C=h}c[D>>2]=f;c[C+12>>2]=f;c[f+8>>2]=C;c[f+12>>2]=h}c[1208]=e;c[1211]=g;H=d;i=b;return H|0}p=c[1207]|0;if(p){d=(p&0-p)+ -1|0;G=d>>>12&16;d=d>>>G;F=d>>>5&8;d=d>>>F;H=d>>>2&4;d=d>>>H;f=d>>>1&2;d=d>>>f;e=d>>>1&1;e=c[5128+((F|G|H|f|e)+(d>>>e)<<2)>>2]|0;d=(c[e+4>>2]&-8)-a|0;f=e;while(1){g=c[f+16>>2]|0;if(!g){g=c[f+20>>2]|0;if(!g)break}f=(c[g+4>>2]&-8)-a|0;H=f>>>0<d>>>0;d=H?f:d;f=g;e=H?g:e}h=c[1210]|0;if(e>>>0<h>>>0)Wa();f=e+a|0;if(e>>>0>=f>>>0)Wa();g=c[e+24>>2]|0;k=c[e+12>>2]|0;do if((k|0)==(e|0)){k=e+20|0;j=c[k>>2]|0;if(!j){k=e+16|0;j=c[k>>2]|0;if(!j){B=0;break}}while(1){l=j+20|0;m=c[l>>2]|0;if(m){j=m;k=l;continue}l=j+16|0;m=c[l>>2]|0;if(!m)break;else{j=m;k=l}}if(k>>>0<h>>>0)Wa();else{c[k>>2]=0;B=j;break}}else{j=c[e+8>>2]|0;if(j>>>0<h>>>0)Wa();h=j+12|0;if((c[h>>2]|0)!=(e|0))Wa();l=k+8|0;if((c[l>>2]|0)==(e|0)){c[h>>2]=k;c[l>>2]=j;B=k;break}else Wa()}while(0);do if(g){j=c[e+28>>2]|0;h=5128+(j<<2)|0;if((e|0)==(c[h>>2]|0)){c[h>>2]=B;if(!B){c[1207]=c[1207]&~(1<<j);break}}else{if(g>>>0<(c[1210]|0)>>>0)Wa();h=g+16|0;if((c[h>>2]|0)==(e|0))c[h>>2]=B;else c[g+20>>2]=B;if(!B)break}h=c[1210]|0;if(B>>>0<h>>>0)Wa();c[B+24>>2]=g;g=c[e+16>>2]|0;do if(g)if(g>>>0<h>>>0)Wa();else{c[B+16>>2]=g;c[g+24>>2]=B;break}while(0);g=c[e+20>>2]|0;if(g)if(g>>>0<(c[1210]|0)>>>0)Wa();else{c[B+20>>2]=g;c[g+24>>2]=B;break}}while(0);if(d>>>0<16){H=d+a|0;c[e+4>>2]=H|3;H=e+(H+4)|0;c[H>>2]=c[H>>2]|1}else{c[e+4>>2]=a|3;c[e+(a|4)>>2]=d|1;c[e+(d+a)>>2]=d;h=c[1208]|0;if(h){g=c[1211]|0;k=h>>>3;l=k<<1;h=4864+(l<<2)|0;j=c[1206]|0;k=1<<k;if(j&k){j=4864+(l+2<<2)|0;k=c[j>>2]|0;if(k>>>0<(c[1210]|0)>>>0)Wa();else{A=j;z=k}}else{c[1206]=j|k;A=4864+(l+2<<2)|0;z=h}c[A>>2]=g;c[z+12>>2]=g;c[g+8>>2]=z;c[g+12>>2]=h}c[1208]=d;c[1211]=f}H=e+8|0;i=b;return H|0}}}else if(a>>>0<=4294967231){z=a+11|0;a=z&-8;B=c[1207]|0;if(B){A=0-a|0;z=z>>>8;if(z)if(a>>>0>16777215)C=31;else{G=(z+1048320|0)>>>16&8;H=z<<G;F=(H+520192|0)>>>16&4;H=H<<F;C=(H+245760|0)>>>16&2;C=14-(F|G|C)+(H<<C>>>15)|0;C=a>>>(C+7|0)&1|C<<1}else C=0;D=c[5128+(C<<2)>>2]|0;a:do if(!D){F=0;z=0}else{if((C|0)==31)z=0;else z=25-(C>>>1)|0;F=0;E=a<<z;z=0;while(1){G=c[D+4>>2]&-8;H=G-a|0;if(H>>>0<A>>>0)if((G|0)==(a|0)){A=H;F=D;z=D;break a}else{A=H;z=D}H=c[D+20>>2]|0;D=c[D+(E>>>31<<2)+16>>2]|0;F=(H|0)==0|(H|0)==(D|0)?F:H;if(!D)break;else E=E<<1}}while(0);if((F|0)==0&(z|0)==0){H=2<<C;B=B&(H|0-H);if(!B)break;H=(B&0-B)+ -1|0;D=H>>>12&16;H=H>>>D;C=H>>>5&8;H=H>>>C;E=H>>>2&4;H=H>>>E;G=H>>>1&2;H=H>>>G;F=H>>>1&1;F=c[5128+((C|D|E|G|F)+(H>>>F)<<2)>>2]|0}if(F)while(1){H=(c[F+4>>2]&-8)-a|0;B=H>>>0<A>>>0;A=B?H:A;z=B?F:z;B=c[F+16>>2]|0;if(B){F=B;continue}F=c[F+20>>2]|0;if(!F)break}if((z|0)!=0?A>>>0<((c[1208]|0)-a|0)>>>0:0){f=c[1210]|0;if(z>>>0<f>>>0)Wa();d=z+a|0;if(z>>>0>=d>>>0)Wa();e=c[z+24>>2]|0;g=c[z+12>>2]|0;do if((g|0)==(z|0)){h=z+20|0;g=c[h>>2]|0;if(!g){h=z+16|0;g=c[h>>2]|0;if(!g){x=0;break}}while(1){j=g+20|0;k=c[j>>2]|0;if(k){g=k;h=j;continue}j=g+16|0;k=c[j>>2]|0;if(!k)break;else{g=k;h=j}}if(h>>>0<f>>>0)Wa();else{c[h>>2]=0;x=g;break}}else{h=c[z+8>>2]|0;if(h>>>0<f>>>0)Wa();j=h+12|0;if((c[j>>2]|0)!=(z|0))Wa();f=g+8|0;if((c[f>>2]|0)==(z|0)){c[j>>2]=g;c[f>>2]=h;x=g;break}else Wa()}while(0);do if(e){f=c[z+28>>2]|0;g=5128+(f<<2)|0;if((z|0)==(c[g>>2]|0)){c[g>>2]=x;if(!x){c[1207]=c[1207]&~(1<<f);break}}else{if(e>>>0<(c[1210]|0)>>>0)Wa();f=e+16|0;if((c[f>>2]|0)==(z|0))c[f>>2]=x;else c[e+20>>2]=x;if(!x)break}f=c[1210]|0;if(x>>>0<f>>>0)Wa();c[x+24>>2]=e;e=c[z+16>>2]|0;do if(e)if(e>>>0<f>>>0)Wa();else{c[x+16>>2]=e;c[e+24>>2]=x;break}while(0);e=c[z+20>>2]|0;if(e)if(e>>>0<(c[1210]|0)>>>0)Wa();else{c[x+20>>2]=e;c[e+24>>2]=x;break}}while(0);b:do if(A>>>0>=16){c[z+4>>2]=a|3;c[z+(a|4)>>2]=A|1;c[z+(A+a)>>2]=A;f=A>>>3;if(A>>>0<256){h=f<<1;e=4864+(h<<2)|0;g=c[1206]|0;f=1<<f;do if(!(g&f)){c[1206]=g|f;w=4864+(h+2<<2)|0;v=e}else{f=4864+(h+2<<2)|0;g=c[f>>2]|0;if(g>>>0>=(c[1210]|0)>>>0){w=f;v=g;break}Wa()}while(0);c[w>>2]=d;c[v+12>>2]=d;c[z+(a+8)>>2]=v;c[z+(a+12)>>2]=e;break}e=A>>>8;if(e)if(A>>>0>16777215)e=31;else{G=(e+1048320|0)>>>16&8;H=e<<G;F=(H+520192|0)>>>16&4;H=H<<F;e=(H+245760|0)>>>16&2;e=14-(F|G|e)+(H<<e>>>15)|0;e=A>>>(e+7|0)&1|e<<1}else e=0;f=5128+(e<<2)|0;c[z+(a+28)>>2]=e;c[z+(a+20)>>2]=0;c[z+(a+16)>>2]=0;g=c[1207]|0;h=1<<e;if(!(g&h)){c[1207]=g|h;c[f>>2]=d;c[z+(a+24)>>2]=f;c[z+(a+12)>>2]=d;c[z+(a+8)>>2]=d;break}h=c[f>>2]|0;if((e|0)==31)e=0;else e=25-(e>>>1)|0;c:do if((c[h+4>>2]&-8|0)!=(A|0)){e=A<<e;while(1){g=h+(e>>>31<<2)+16|0;f=c[g>>2]|0;if(!f)break;if((c[f+4>>2]&-8|0)==(A|0)){p=f;break c}else{e=e<<1;h=f}}if(g>>>0<(c[1210]|0)>>>0)Wa();else{c[g>>2]=d;c[z+(a+24)>>2]=h;c[z+(a+12)>>2]=d;c[z+(a+8)>>2]=d;break b}}else p=h;while(0);f=p+8|0;e=c[f>>2]|0;H=c[1210]|0;if(p>>>0>=H>>>0&e>>>0>=H>>>0){c[e+12>>2]=d;c[f>>2]=d;c[z+(a+8)>>2]=e;c[z+(a+12)>>2]=p;c[z+(a+24)>>2]=0;break}else Wa()}else{H=A+a|0;c[z+4>>2]=H|3;H=z+(H+4)|0;c[H>>2]=c[H>>2]|1}while(0);H=z+8|0;i=b;return H|0}}}else a=-1;while(0);p=c[1208]|0;if(p>>>0>=a>>>0){e=p-a|0;d=c[1211]|0;if(e>>>0>15){c[1211]=d+a;c[1208]=e;c[d+(a+4)>>2]=e|1;c[d+p>>2]=e;c[d+4>>2]=a|3}else{c[1208]=0;c[1211]=0;c[d+4>>2]=p|3;H=d+(p+4)|0;c[H>>2]=c[H>>2]|1}H=d+8|0;i=b;return H|0}p=c[1209]|0;if(p>>>0>a>>>0){G=p-a|0;c[1209]=G;H=c[1212]|0;c[1212]=H+a;c[H+(a+4)>>2]=G|1;c[H+4>>2]=a|3;H=H+8|0;i=b;return H|0}do if(!(c[1324]|0)){p=Ga(30)|0;if(!(p+ -1&p)){c[1326]=p;c[1325]=p;c[1327]=-1;c[1328]=-1;c[1329]=0;c[1317]=0;c[1324]=(Ya(0)|0)&-16^1431655768;break}else Wa()}while(0);x=a+48|0;p=c[1326]|0;w=a+47|0;A=p+w|0;p=0-p|0;v=A&p;if(v>>>0<=a>>>0){H=0;i=b;return H|0}z=c[1316]|0;if((z|0)!=0?(G=c[1314]|0,H=G+v|0,H>>>0<=G>>>0|H>>>0>z>>>0):0){H=0;i=b;return H|0}d:do if(!(c[1317]&4)){B=c[1212]|0;e:do if(B){z=5272|0;while(1){C=c[z>>2]|0;if(C>>>0<=B>>>0?(y=z+4|0,(C+(c[y>>2]|0)|0)>>>0>B>>>0):0)break;z=c[z+8>>2]|0;if(!z){o=181;break e}}if(z){A=A-(c[1209]|0)&p;if(A>>>0<2147483647){p=Aa(A|0)|0;if((p|0)==((c[z>>2]|0)+(c[y>>2]|0)|0)){z=A;o=190}else{z=A;o=191}}else z=0}else o=181}else o=181;while(0);do if((o|0)==181){y=Aa(0)|0;if((y|0)!=(-1|0)){A=y;z=c[1325]|0;p=z+ -1|0;if(!(p&A))z=v;else z=v-A+(p+A&0-z)|0;p=c[1314]|0;A=p+z|0;if(z>>>0>a>>>0&z>>>0<2147483647){H=c[1316]|0;if((H|0)!=0?A>>>0<=p>>>0|A>>>0>H>>>0:0){z=0;break}p=Aa(z|0)|0;if((p|0)==(y|0)){p=y;o=190}else o=191}else z=0}else z=0}while(0);f:do if((o|0)==190){if((p|0)!=(-1|0)){q=z;o=201;break d}}else if((o|0)==191){o=0-z|0;do if((p|0)!=(-1|0)&z>>>0<2147483647&x>>>0>z>>>0?(u=c[1326]|0,u=w-z+u&0-u,u>>>0<2147483647):0)if((Aa(u|0)|0)==(-1|0)){Aa(o|0)|0;z=0;break f}else{z=u+z|0;break}while(0);if((p|0)==(-1|0))z=0;else{q=z;o=201;break d}}while(0);c[1317]=c[1317]|4;o=198}else{z=0;o=198}while(0);if((((o|0)==198?v>>>0<2147483647:0)?(t=Aa(v|0)|0,s=Aa(0)|0,(t|0)!=(-1|0)&(s|0)!=(-1|0)&t>>>0<s>>>0):0)?(r=s-t|0,q=r>>>0>(a+40|0)>>>0,q):0){p=t;q=q?r:z;o=201}if((o|0)==201){r=(c[1314]|0)+q|0;c[1314]=r;if(r>>>0>(c[1315]|0)>>>0)c[1315]=r;r=c[1212]|0;g:do if(r){t=5272|0;while(1){s=c[t>>2]|0;v=t+4|0;w=c[v>>2]|0;if((p|0)==(s+w|0)){o=213;break}u=c[t+8>>2]|0;if(!u)break;else t=u}if(((o|0)==213?(c[t+12>>2]&8|0)==0:0)?r>>>0>=s>>>0&r>>>0<p>>>0:0){c[v>>2]=w+q;d=(c[1209]|0)+q|0;e=r+8|0;if(!(e&7))e=0;else e=0-e&7;H=d-e|0;c[1212]=r+e;c[1209]=H;c[r+(e+4)>>2]=H|1;c[r+(d+4)>>2]=40;c[1213]=c[1328];break}s=c[1210]|0;if(p>>>0<s>>>0){c[1210]=p;s=p}v=p+q|0;t=5272|0;while(1){if((c[t>>2]|0)==(v|0)){o=223;break}u=c[t+8>>2]|0;if(!u)break;else t=u}if((o|0)==223?(c[t+12>>2]&8|0)==0:0){c[t>>2]=p;h=t+4|0;c[h>>2]=(c[h>>2]|0)+q;h=p+8|0;if(!(h&7))h=0;else h=0-h&7;j=p+(q+8)|0;if(!(j&7))n=0;else n=0-j&7;o=p+(n+q)|0;k=h+a|0;j=p+k|0;m=o-(p+h)-a|0;c[p+(h+4)>>2]=a|3;h:do if((o|0)!=(r|0)){if((o|0)==(c[1211]|0)){H=(c[1208]|0)+m|0;c[1208]=H;c[1211]=j;c[p+(k+4)>>2]=H|1;c[p+(H+k)>>2]=H;break}r=q+4|0;u=c[p+(r+n)>>2]|0;if((u&3|0)==1){a=u&-8;t=u>>>3;i:do if(u>>>0>=256){l=c[p+((n|24)+q)>>2]|0;t=c[p+(q+12+n)>>2]|0;do if((t|0)==(o|0)){v=n|16;u=p+(r+v)|0;t=c[u>>2]|0;if(!t){u=p+(v+q)|0;t=c[u>>2]|0;if(!t){g=0;break}}while(1){w=t+20|0;v=c[w>>2]|0;if(v){t=v;u=w;continue}w=t+16|0;v=c[w>>2]|0;if(!v)break;else{t=v;u=w}}if(u>>>0<s>>>0)Wa();else{c[u>>2]=0;g=t;break}}else{u=c[p+((n|8)+q)>>2]|0;if(u>>>0<s>>>0)Wa();v=u+12|0;if((c[v>>2]|0)!=(o|0))Wa();s=t+8|0;if((c[s>>2]|0)==(o|0)){c[v>>2]=t;c[s>>2]=u;g=t;break}else Wa()}while(0);if(!l)break;s=c[p+(q+28+n)>>2]|0;t=5128+(s<<2)|0;do if((o|0)!=(c[t>>2]|0)){if(l>>>0<(c[1210]|0)>>>0)Wa();s=l+16|0;if((c[s>>2]|0)==(o|0))c[s>>2]=g;else c[l+20>>2]=g;if(!g)break i}else{c[t>>2]=g;if(g)break;c[1207]=c[1207]&~(1<<s);break i}while(0);o=c[1210]|0;if(g>>>0<o>>>0)Wa();c[g+24>>2]=l;s=n|16;l=c[p+(s+q)>>2]|0;do if(l)if(l>>>0<o>>>0)Wa();else{c[g+16>>2]=l;c[l+24>>2]=g;break}while(0);l=c[p+(r+s)>>2]|0;if(!l)break;if(l>>>0<(c[1210]|0)>>>0)Wa();else{c[g+20>>2]=l;c[l+24>>2]=g;break}}else{g=c[p+((n|8)+q)>>2]|0;r=c[p+(q+12+n)>>2]|0;u=4864+(t<<1<<2)|0;do if((g|0)!=(u|0)){if(g>>>0<s>>>0)Wa();if((c[g+12>>2]|0)==(o|0))break;Wa()}while(0);if((r|0)==(g|0)){c[1206]=c[1206]&~(1<<t);break}do if((r|0)==(u|0))l=r+8|0;else{if(r>>>0<s>>>0)Wa();s=r+8|0;if((c[s>>2]|0)==(o|0)){l=s;break}Wa()}while(0);c[g+12>>2]=r;c[l>>2]=g}while(0);o=p+((a|n)+q)|0;m=a+m|0}g=o+4|0;c[g>>2]=c[g>>2]&-2;c[p+(k+4)>>2]=m|1;c[p+(m+k)>>2]=m;g=m>>>3;if(m>>>0<256){l=g<<1;d=4864+(l<<2)|0;m=c[1206]|0;g=1<<g;do if(!(m&g)){c[1206]=m|g;f=4864+(l+2<<2)|0;e=d}else{l=4864+(l+2<<2)|0;g=c[l>>2]|0;if(g>>>0>=(c[1210]|0)>>>0){f=l;e=g;break}Wa()}while(0);c[f>>2]=j;c[e+12>>2]=j;c[p+(k+8)>>2]=e;c[p+(k+12)>>2]=d;break}e=m>>>8;do if(!e)e=0;else{if(m>>>0>16777215){e=31;break}G=(e+1048320|0)>>>16&8;H=e<<G;F=(H+520192|0)>>>16&4;H=H<<F;e=(H+245760|0)>>>16&2;e=14-(F|G|e)+(H<<e>>>15)|0;e=m>>>(e+7|0)&1|e<<1}while(0);l=5128+(e<<2)|0;c[p+(k+28)>>2]=e;c[p+(k+20)>>2]=0;c[p+(k+16)>>2]=0;g=c[1207]|0;f=1<<e;if(!(g&f)){c[1207]=g|f;c[l>>2]=j;c[p+(k+24)>>2]=l;c[p+(k+12)>>2]=j;c[p+(k+8)>>2]=j;break}f=c[l>>2]|0;if((e|0)==31)e=0;else e=25-(e>>>1)|0;j:do if((c[f+4>>2]&-8|0)!=(m|0)){e=m<<e;while(1){g=f+(e>>>31<<2)+16|0;l=c[g>>2]|0;if(!l)break;if((c[l+4>>2]&-8|0)==(m|0)){d=l;break j}else{e=e<<1;f=l}}if(g>>>0<(c[1210]|0)>>>0)Wa();else{c[g>>2]=j;c[p+(k+24)>>2]=f;c[p+(k+12)>>2]=j;c[p+(k+8)>>2]=j;break h}}else d=f;while(0);e=d+8|0;f=c[e>>2]|0;H=c[1210]|0;if(d>>>0>=H>>>0&f>>>0>=H>>>0){c[f+12>>2]=j;c[e>>2]=j;c[p+(k+8)>>2]=f;c[p+(k+12)>>2]=d;c[p+(k+24)>>2]=0;break}else Wa()}else{H=(c[1209]|0)+m|0;c[1209]=H;c[1212]=j;c[p+(k+4)>>2]=H|1}while(0);H=p+(h|8)|0;i=b;return H|0}e=5272|0;while(1){d=c[e>>2]|0;if(d>>>0<=r>>>0?(n=c[e+4>>2]|0,m=d+n|0,m>>>0>r>>>0):0)break;e=c[e+8>>2]|0}e=d+(n+ -39)|0;if(!(e&7))e=0;else e=0-e&7;d=d+(n+ -47+e)|0;d=d>>>0<(r+16|0)>>>0?r:d;e=d+8|0;f=p+8|0;if(!(f&7))f=0;else f=0-f&7;H=q+ -40-f|0;c[1212]=p+f;c[1209]=H;c[p+(f+4)>>2]=H|1;c[p+(q+ -36)>>2]=40;c[1213]=c[1328];c[d+4>>2]=27;c[e+0>>2]=c[1318];c[e+4>>2]=c[1319];c[e+8>>2]=c[1320];c[e+12>>2]=c[1321];c[1318]=p;c[1319]=q;c[1321]=0;c[1320]=e;e=d+28|0;c[e>>2]=7;if((d+32|0)>>>0<m>>>0)do{H=e;e=e+4|0;c[e>>2]=7}while((H+8|0)>>>0<m>>>0);if((d|0)!=(r|0)){d=d-r|0;e=r+(d+4)|0;c[e>>2]=c[e>>2]&-2;c[r+4>>2]=d|1;c[r+d>>2]=d;e=d>>>3;if(d>>>0<256){f=e<<1;d=4864+(f<<2)|0;g=c[1206]|0;e=1<<e;do if(!(g&e)){c[1206]=g|e;k=4864+(f+2<<2)|0;j=d}else{f=4864+(f+2<<2)|0;e=c[f>>2]|0;if(e>>>0>=(c[1210]|0)>>>0){k=f;j=e;break}Wa()}while(0);c[k>>2]=r;c[j+12>>2]=r;c[r+8>>2]=j;c[r+12>>2]=d;break}e=d>>>8;if(e)if(d>>>0>16777215)e=31;else{G=(e+1048320|0)>>>16&8;H=e<<G;F=(H+520192|0)>>>16&4;H=H<<F;e=(H+245760|0)>>>16&2;e=14-(F|G|e)+(H<<e>>>15)|0;e=d>>>(e+7|0)&1|e<<1}else e=0;j=5128+(e<<2)|0;c[r+28>>2]=e;c[r+20>>2]=0;c[r+16>>2]=0;f=c[1207]|0;g=1<<e;if(!(f&g)){c[1207]=f|g;c[j>>2]=r;c[r+24>>2]=j;c[r+12>>2]=r;c[r+8>>2]=r;break}f=c[j>>2]|0;if((e|0)==31)e=0;else e=25-(e>>>1)|0;k:do if((c[f+4>>2]&-8|0)!=(d|0)){e=d<<e;j=f;while(1){f=j+(e>>>31<<2)+16|0;g=c[f>>2]|0;if(!g)break;if((c[g+4>>2]&-8|0)==(d|0)){h=g;break k}else{e=e<<1;j=g}}if(f>>>0<(c[1210]|0)>>>0)Wa();else{c[f>>2]=r;c[r+24>>2]=j;c[r+12>>2]=r;c[r+8>>2]=r;break g}}else h=f;while(0);e=h+8|0;d=c[e>>2]|0;H=c[1210]|0;if(h>>>0>=H>>>0&d>>>0>=H>>>0){c[d+12>>2]=r;c[e>>2]=r;c[r+8>>2]=d;c[r+12>>2]=h;c[r+24>>2]=0;break}else Wa()}}else{H=c[1210]|0;if((H|0)==0|p>>>0<H>>>0)c[1210]=p;c[1318]=p;c[1319]=q;c[1321]=0;c[1215]=c[1324];c[1214]=-1;d=0;do{H=d<<1;G=4864+(H<<2)|0;c[4864+(H+3<<2)>>2]=G;c[4864+(H+2<<2)>>2]=G;d=d+1|0}while((d|0)!=32);d=p+8|0;if(!(d&7))d=0;else d=0-d&7;H=q+ -40-d|0;c[1212]=p+d;c[1209]=H;c[p+(d+4)>>2]=H|1;c[p+(q+ -36)>>2]=40;c[1213]=c[1328]}while(0);d=c[1209]|0;if(d>>>0>a>>>0){G=d-a|0;c[1209]=G;H=c[1212]|0;c[1212]=H+a;c[H+(a+4)>>2]=G|1;c[H+4>>2]=a|3;H=H+8|0;i=b;return H|0}}c[(Oa()|0)>>2]=12;H=0;i=b;return H|0}function Td(a){a=a|0;var b=0,d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0,w=0;b=i;if(!a){i=b;return}q=a+ -8|0;r=c[1210]|0;if(q>>>0<r>>>0)Wa();n=c[a+ -4>>2]|0;m=n&3;if((m|0)==1)Wa();j=n&-8;h=a+(j+ -8)|0;do if(!(n&1)){u=c[q>>2]|0;if(!m){i=b;return}q=-8-u|0;n=a+q|0;m=u+j|0;if(n>>>0<r>>>0)Wa();if((n|0)==(c[1211]|0)){e=a+(j+ -4)|0;o=c[e>>2]|0;if((o&3|0)!=3){e=n;o=m;break}c[1208]=m;c[e>>2]=o&-2;c[a+(q+4)>>2]=m|1;c[h>>2]=m;i=b;return}t=u>>>3;if(u>>>0<256){e=c[a+(q+8)>>2]|0;o=c[a+(q+12)>>2]|0;p=4864+(t<<1<<2)|0;if((e|0)!=(p|0)){if(e>>>0<r>>>0)Wa();if((c[e+12>>2]|0)!=(n|0))Wa()}if((o|0)==(e|0)){c[1206]=c[1206]&~(1<<t);e=n;o=m;break}if((o|0)!=(p|0)){if(o>>>0<r>>>0)Wa();p=o+8|0;if((c[p>>2]|0)==(n|0))s=p;else Wa()}else s=o+8|0;c[e+12>>2]=o;c[s>>2]=e;e=n;o=m;break}s=c[a+(q+24)>>2]|0;t=c[a+(q+12)>>2]|0;do if((t|0)==(n|0)){u=a+(q+20)|0;t=c[u>>2]|0;if(!t){u=a+(q+16)|0;t=c[u>>2]|0;if(!t){p=0;break}}while(1){v=t+20|0;w=c[v>>2]|0;if(w){t=w;u=v;continue}v=t+16|0;w=c[v>>2]|0;if(!w)break;else{t=w;u=v}}if(u>>>0<r>>>0)Wa();else{c[u>>2]=0;p=t;break}}else{u=c[a+(q+8)>>2]|0;if(u>>>0<r>>>0)Wa();r=u+12|0;if((c[r>>2]|0)!=(n|0))Wa();v=t+8|0;if((c[v>>2]|0)==(n|0)){c[r>>2]=t;c[v>>2]=u;p=t;break}else Wa()}while(0);if(s){r=c[a+(q+28)>>2]|0;t=5128+(r<<2)|0;if((n|0)==(c[t>>2]|0)){c[t>>2]=p;if(!p){c[1207]=c[1207]&~(1<<r);e=n;o=m;break}}else{if(s>>>0<(c[1210]|0)>>>0)Wa();r=s+16|0;if((c[r>>2]|0)==(n|0))c[r>>2]=p;else c[s+20>>2]=p;if(!p){e=n;o=m;break}}r=c[1210]|0;if(p>>>0<r>>>0)Wa();c[p+24>>2]=s;s=c[a+(q+16)>>2]|0;do if(s)if(s>>>0<r>>>0)Wa();else{c[p+16>>2]=s;c[s+24>>2]=p;break}while(0);q=c[a+(q+20)>>2]|0;if(q)if(q>>>0<(c[1210]|0)>>>0)Wa();else{c[p+20>>2]=q;c[q+24>>2]=p;e=n;o=m;break}else{e=n;o=m}}else{e=n;o=m}}else{e=q;o=j}while(0);if(e>>>0>=h>>>0)Wa();m=a+(j+ -4)|0;n=c[m>>2]|0;if(!(n&1))Wa();if(!(n&2)){if((h|0)==(c[1212]|0)){w=(c[1209]|0)+o|0;c[1209]=w;c[1212]=e;c[e+4>>2]=w|1;if((e|0)!=(c[1211]|0)){i=b;return}c[1211]=0;c[1208]=0;i=b;return}if((h|0)==(c[1211]|0)){w=(c[1208]|0)+o|0;c[1208]=w;c[1211]=e;c[e+4>>2]=w|1;c[e+w>>2]=w;i=b;return}o=(n&-8)+o|0;m=n>>>3;do if(n>>>0>=256){l=c[a+(j+16)>>2]|0;m=c[a+(j|4)>>2]|0;do if((m|0)==(h|0)){n=a+(j+12)|0;m=c[n>>2]|0;if(!m){n=a+(j+8)|0;m=c[n>>2]|0;if(!m){k=0;break}}while(1){q=m+20|0;p=c[q>>2]|0;if(p){m=p;n=q;continue}p=m+16|0;q=c[p>>2]|0;if(!q)break;else{m=q;n=p}}if(n>>>0<(c[1210]|0)>>>0)Wa();else{c[n>>2]=0;k=m;break}}else{n=c[a+j>>2]|0;if(n>>>0<(c[1210]|0)>>>0)Wa();p=n+12|0;if((c[p>>2]|0)!=(h|0))Wa();q=m+8|0;if((c[q>>2]|0)==(h|0)){c[p>>2]=m;c[q>>2]=n;k=m;break}else Wa()}while(0);if(l){m=c[a+(j+20)>>2]|0;n=5128+(m<<2)|0;if((h|0)==(c[n>>2]|0)){c[n>>2]=k;if(!k){c[1207]=c[1207]&~(1<<m);break}}else{if(l>>>0<(c[1210]|0)>>>0)Wa();m=l+16|0;if((c[m>>2]|0)==(h|0))c[m>>2]=k;else c[l+20>>2]=k;if(!k)break}h=c[1210]|0;if(k>>>0<h>>>0)Wa();c[k+24>>2]=l;l=c[a+(j+8)>>2]|0;do if(l)if(l>>>0<h>>>0)Wa();else{c[k+16>>2]=l;c[l+24>>2]=k;break}while(0);h=c[a+(j+12)>>2]|0;if(h)if(h>>>0<(c[1210]|0)>>>0)Wa();else{c[k+20>>2]=h;c[h+24>>2]=k;break}}}else{k=c[a+j>>2]|0;j=c[a+(j|4)>>2]|0;a=4864+(m<<1<<2)|0;if((k|0)!=(a|0)){if(k>>>0<(c[1210]|0)>>>0)Wa();if((c[k+12>>2]|0)!=(h|0))Wa()}if((j|0)==(k|0)){c[1206]=c[1206]&~(1<<m);break}if((j|0)!=(a|0)){if(j>>>0<(c[1210]|0)>>>0)Wa();a=j+8|0;if((c[a>>2]|0)==(h|0))l=a;else Wa()}else l=j+8|0;c[k+12>>2]=j;c[l>>2]=k}while(0);c[e+4>>2]=o|1;c[e+o>>2]=o;if((e|0)==(c[1211]|0)){c[1208]=o;i=b;return}}else{c[m>>2]=n&-2;c[e+4>>2]=o|1;c[e+o>>2]=o}h=o>>>3;if(o>>>0<256){j=h<<1;d=4864+(j<<2)|0;k=c[1206]|0;h=1<<h;if(k&h){j=4864+(j+2<<2)|0;h=c[j>>2]|0;if(h>>>0<(c[1210]|0)>>>0)Wa();else{f=j;g=h}}else{c[1206]=k|h;f=4864+(j+2<<2)|0;g=d}c[f>>2]=e;c[g+12>>2]=e;c[e+8>>2]=g;c[e+12>>2]=d;i=b;return}f=o>>>8;if(f)if(o>>>0>16777215)f=31;else{v=(f+1048320|0)>>>16&8;w=f<<v;u=(w+520192|0)>>>16&4;w=w<<u;f=(w+245760|0)>>>16&2;f=14-(u|v|f)+(w<<f>>>15)|0;f=o>>>(f+7|0)&1|f<<1}else f=0;g=5128+(f<<2)|0;c[e+28>>2]=f;c[e+20>>2]=0;c[e+16>>2]=0;j=c[1207]|0;h=1<<f;a:do if(j&h){g=c[g>>2]|0;if((f|0)==31)f=0;else f=25-(f>>>1)|0;b:do if((c[g+4>>2]&-8|0)!=(o|0)){f=o<<f;while(1){j=g+(f>>>31<<2)+16|0;h=c[j>>2]|0;if(!h)break;if((c[h+4>>2]&-8|0)==(o|0)){d=h;break b}else{f=f<<1;g=h}}if(j>>>0<(c[1210]|0)>>>0)Wa();else{c[j>>2]=e;c[e+24>>2]=g;c[e+12>>2]=e;c[e+8>>2]=e;break a}}else d=g;while(0);g=d+8|0;f=c[g>>2]|0;w=c[1210]|0;if(d>>>0>=w>>>0&f>>>0>=w>>>0){c[f+12>>2]=e;c[g>>2]=e;c[e+8>>2]=f;c[e+12>>2]=d;c[e+24>>2]=0;break}else Wa()}else{c[1207]=j|h;c[g>>2]=e;c[e+24>>2]=g;c[e+12>>2]=e;c[e+8>>2]=e}while(0);w=(c[1214]|0)+ -1|0;c[1214]=w;if(!w)d=5280|0;else{i=b;return}while(1){d=c[d>>2]|0;if(!d)break;else d=d+8|0}c[1214]=-1;i=b;return}function Ud(a,b){a=a|0;b=b|0;var d=0,e=0,f=0;d=i;do if(a){if(b>>>0>4294967231){c[(Oa()|0)>>2]=12;e=0;break}if(b>>>0<11)e=16;else e=b+11&-8;e=fe(a+ -8|0,e)|0;if(e){e=e+8|0;break}e=Sd(b)|0;if(!e)e=0;else{f=c[a+ -4>>2]|0;f=(f&-8)-((f&3|0)==0?8:4)|0;pe(e|0,a|0,(f>>>0<b>>>0?f:b)|0)|0;Td(a)}}else e=Sd(b)|0;while(0);i=d;return e|0}function Vd(a){a=a|0;if((a|0)==32)a=1;else a=(a+ -9|0)>>>0<5;return a&1|0}function Wd(b,e,f,g,h){b=b|0;e=e|0;f=f|0;g=g|0;h=h|0;var j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0;j=i;if(e>>>0>36){c[(Oa()|0)>>2]=22;s=0;t=0;F=s;i=j;return t|0}k=b+4|0;l=b+100|0;do{m=c[k>>2]|0;if(m>>>0<(c[l>>2]|0)>>>0){c[k>>2]=m+1;o=d[m>>0]|0}else o=Zd(b)|0}while((Vd(o)|0)!=0);do if((o|0)==43|(o|0)==45){m=((o|0)==45)<<31>>31;n=c[k>>2]|0;if(n>>>0<(c[l>>2]|0)>>>0){c[k>>2]=n+1;o=d[n>>0]|0;break}else{o=Zd(b)|0;break}}else m=0;while(0);n=(e|0)==0;do if((e&-17|0)==0&(o|0)==48){o=c[k>>2]|0;if(o>>>0<(c[l>>2]|0)>>>0){c[k>>2]=o+1;o=d[o>>0]|0}else o=Zd(b)|0;if((o|32|0)!=120)if(n){e=8;f=46;break}else{f=32;break}e=c[k>>2]|0;if(e>>>0<(c[l>>2]|0)>>>0){c[k>>2]=e+1;o=d[e>>0]|0}else o=Zd(b)|0;if((d[o+5321>>0]|0)>15){g=(c[l>>2]|0)==0;if(!g)c[k>>2]=(c[k>>2]|0)+ -1;if(!f){Yd(b,0);s=0;t=0;F=s;i=j;return t|0}if(g){s=0;t=0;F=s;i=j;return t|0}c[k>>2]=(c[k>>2]|0)+ -1;s=0;t=0;F=s;i=j;return t|0}else{e=16;f=46}}else{e=n?10:e;if((d[o+5321>>0]|0)>>>0<e>>>0)f=32;else{if(c[l>>2]|0)c[k>>2]=(c[k>>2]|0)+ -1;Yd(b,0);c[(Oa()|0)>>2]=22;s=0;t=0;F=s;i=j;return t|0}}while(0);if((f|0)==32)if((e|0)==10){e=o+ -48|0;if(e>>>0<10){n=0;do{n=(n*10|0)+e|0;e=c[k>>2]|0;if(e>>>0<(c[l>>2]|0)>>>0){c[k>>2]=e+1;o=d[e>>0]|0}else o=Zd(b)|0;e=o+ -48|0}while(e>>>0<10&n>>>0<429496729);p=0}else{n=0;p=0}e=o+ -48|0;if(e>>>0<10){do{q=we(n|0,p|0,10,0)|0;r=F;s=((e|0)<0)<<31>>31;t=~s;if(r>>>0>t>>>0|(r|0)==(t|0)&q>>>0>~e>>>0)break;n=ne(q|0,r|0,e|0,s|0)|0;p=F;e=c[k>>2]|0;if(e>>>0<(c[l>>2]|0)>>>0){c[k>>2]=e+1;o=d[e>>0]|0}else o=Zd(b)|0;e=o+ -48|0}while(e>>>0<10&(p>>>0<429496729|(p|0)==429496729&n>>>0<2576980378));if(e>>>0<=9){e=10;f=72}}}else f=46;a:do if((f|0)==46){if(!(e+ -1&e)){f=a[5584+((e*23|0)>>>5&7)>>0]|0;r=a[o+5321>>0]|0;n=r&255;if(n>>>0<e>>>0){o=n;n=0;do{n=o|n<<f;o=c[k>>2]|0;if(o>>>0<(c[l>>2]|0)>>>0){c[k>>2]=o+1;s=d[o>>0]|0}else s=Zd(b)|0;r=a[s+5321>>0]|0;o=r&255}while(o>>>0<e>>>0&n>>>0<134217728);p=0}else{p=0;n=0;s=o}o=oe(-1,-1,f|0)|0;q=F;if((r&255)>>>0>=e>>>0|(p>>>0>q>>>0|(p|0)==(q|0)&n>>>0>o>>>0)){o=s;f=72;break}while(1){n=le(n|0,p|0,f|0)|0;p=F;n=r&255|n;r=c[k>>2]|0;if(r>>>0<(c[l>>2]|0)>>>0){c[k>>2]=r+1;s=d[r>>0]|0}else s=Zd(b)|0;r=a[s+5321>>0]|0;if((r&255)>>>0>=e>>>0|(p>>>0>q>>>0|(p|0)==(q|0)&n>>>0>o>>>0)){o=s;f=72;break a}}}r=a[o+5321>>0]|0;f=r&255;if(f>>>0<e>>>0){n=0;do{n=f+(ba(n,e)|0)|0;f=c[k>>2]|0;if(f>>>0<(c[l>>2]|0)>>>0){c[k>>2]=f+1;q=d[f>>0]|0}else q=Zd(b)|0;r=a[q+5321>>0]|0;f=r&255}while(f>>>0<e>>>0&n>>>0<119304647);p=0}else{n=0;p=0;q=o}if((r&255)>>>0<e>>>0){f=xe(-1,-1,e|0,0)|0;o=F;while(1){if(p>>>0>o>>>0|(p|0)==(o|0)&n>>>0>f>>>0){o=q;f=72;break a}s=we(n|0,p|0,e|0,0)|0;t=F;r=r&255;if(t>>>0>4294967295|(t|0)==-1&s>>>0>~r>>>0){o=q;f=72;break a}n=ne(r|0,0,s|0,t|0)|0;p=F;q=c[k>>2]|0;if(q>>>0<(c[l>>2]|0)>>>0){c[k>>2]=q+1;q=d[q>>0]|0}else q=Zd(b)|0;r=a[q+5321>>0]|0;if((r&255)>>>0>=e>>>0){o=q;f=72;break}}}else{o=q;f=72}}while(0);if((f|0)==72)if((d[o+5321>>0]|0)>>>0<e>>>0){do{f=c[k>>2]|0;if(f>>>0<(c[l>>2]|0)>>>0){c[k>>2]=f+1;f=d[f>>0]|0}else f=Zd(b)|0}while((d[f+5321>>0]|0)>>>0<e>>>0);c[(Oa()|0)>>2]=34;p=h;n=g}if(c[l>>2]|0)c[k>>2]=(c[k>>2]|0)+ -1;if(!(p>>>0<h>>>0|(p|0)==(h|0)&n>>>0<g>>>0)){if(!((g&1|0)!=0|0!=0|(m|0)!=0)){c[(Oa()|0)>>2]=34;t=ne(g|0,h|0,-1,-1)|0;s=F;F=s;i=j;return t|0}if(p>>>0>h>>>0|(p|0)==(h|0)&n>>>0>g>>>0){c[(Oa()|0)>>2]=34;s=h;t=g;F=s;i=j;return t|0}}t=((m|0)<0)<<31>>31;t=je(n^m|0,p^t|0,m|0,t|0)|0;s=F;F=s;i=j;return t|0}



function Xd(b,e,f){b=b|0;e=e|0;f=f|0;var g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0.0,r=0,s=0,t=0,w=0,x=0,y=0,z=0,A=0,B=0,C=0,D=0,E=0,G=0.0,H=0,I=0.0,J=0.0,K=0.0,L=0.0;g=i;i=i+512|0;k=g;if(!e){e=24;j=-149}else if((e|0)==2){e=53;j=-1074}else if((e|0)==1){e=53;j=-1074}else{J=0.0;i=g;return+J}n=b+4|0;o=b+100|0;do{h=c[n>>2]|0;if(h>>>0<(c[o>>2]|0)>>>0){c[n>>2]=h+1;w=d[h>>0]|0}else w=Zd(b)|0}while((Vd(w)|0)!=0);do if((w|0)==43|(w|0)==45){h=1-(((w|0)==45&1)<<1)|0;m=c[n>>2]|0;if(m>>>0<(c[o>>2]|0)>>>0){c[n>>2]=m+1;w=d[m>>0]|0;break}else{w=Zd(b)|0;break}}else h=1;while(0);r=0;do{if((w|32|0)!=(a[5600+r>>0]|0))break;do if(r>>>0<7){m=c[n>>2]|0;if(m>>>0<(c[o>>2]|0)>>>0){c[n>>2]=m+1;w=d[m>>0]|0;break}else{w=Zd(b)|0;break}}while(0);r=r+1|0}while(r>>>0<8);do if((r|0)==3)p=23;else if((r|0)!=8){m=(f|0)!=0;if(r>>>0>3&m)if((r|0)==8)break;else{p=23;break}a:do if(!r){r=0;do{if((w|32|0)!=(a[5616+r>>0]|0))break a;do if(r>>>0<2){s=c[n>>2]|0;if(s>>>0<(c[o>>2]|0)>>>0){c[n>>2]=s+1;w=d[s>>0]|0;break}else{w=Zd(b)|0;break}}while(0);r=r+1|0}while(r>>>0<3)}while(0);if(!r){do if((w|0)==48){m=c[n>>2]|0;if(m>>>0<(c[o>>2]|0)>>>0){c[n>>2]=m+1;m=d[m>>0]|0}else m=Zd(b)|0;if((m|32|0)!=120){if(!(c[o>>2]|0)){w=48;break}c[n>>2]=(c[n>>2]|0)+ -1;w=48;break}k=c[n>>2]|0;if(k>>>0<(c[o>>2]|0)>>>0){c[n>>2]=k+1;z=d[k>>0]|0;x=0}else{z=Zd(b)|0;x=0}while(1){if((z|0)==46){p=70;break}else if((z|0)!=48){k=0;m=0;s=0;r=0;w=0;y=0;G=1.0;t=0;q=0.0;break}k=c[n>>2]|0;if(k>>>0<(c[o>>2]|0)>>>0){c[n>>2]=k+1;z=d[k>>0]|0;x=1;continue}else{z=Zd(b)|0;x=1;continue}}if((p|0)==70){k=c[n>>2]|0;if(k>>>0<(c[o>>2]|0)>>>0){c[n>>2]=k+1;z=d[k>>0]|0}else z=Zd(b)|0;if((z|0)==48){s=0;r=0;do{k=c[n>>2]|0;if(k>>>0<(c[o>>2]|0)>>>0){c[n>>2]=k+1;z=d[k>>0]|0}else z=Zd(b)|0;s=ne(s|0,r|0,-1,-1)|0;r=F}while((z|0)==48);k=0;m=0;x=1;w=1;y=0;G=1.0;t=0;q=0.0}else{k=0;m=0;s=0;r=0;w=1;y=0;G=1.0;t=0;q=0.0}}b:while(1){B=z+ -48|0;do if(B>>>0>=10){A=z|32;C=(z|0)==46;if(!((A+ -97|0)>>>0<6|C))break b;if(C)if(!w){s=m;r=k;w=1;break}else{z=46;break b}else{B=(z|0)>57?A+ -87|0:B;p=83;break}}else p=83;while(0);if((p|0)==83){p=0;do if(!((k|0)<0|(k|0)==0&m>>>0<8)){if((k|0)<0|(k|0)==0&m>>>0<14){J=G*.0625;I=J;q=q+J*+(B|0);break}if((B|0)==0|(y|0)!=0)I=G;else{y=1;I=G;q=q+G*.5}}else{I=G;t=B+(t<<4)|0}while(0);m=ne(m|0,k|0,1,0)|0;k=F;x=1;G=I}z=c[n>>2]|0;if(z>>>0<(c[o>>2]|0)>>>0){c[n>>2]=z+1;z=d[z>>0]|0;continue}else{z=Zd(b)|0;continue}}if(!x){e=(c[o>>2]|0)==0;if(!e)c[n>>2]=(c[n>>2]|0)+ -1;if(f){if(!e?(l=c[n>>2]|0,c[n>>2]=l+ -1,(w|0)!=0):0)c[n>>2]=l+ -2}else Yd(b,0);J=+(h|0)*0.0;i=g;return+J}p=(w|0)==0;l=p?m:s;p=p?k:r;if((k|0)<0|(k|0)==0&m>>>0<8)do{t=t<<4;m=ne(m|0,k|0,1,0)|0;k=F}while((k|0)<0|(k|0)==0&m>>>0<8);do if((z|32|0)==112){m=he(b,f)|0;k=F;if((m|0)==0&(k|0)==-2147483648)if(!f){Yd(b,0);J=0.0;i=g;return+J}else{if(!(c[o>>2]|0)){m=0;k=0;break}c[n>>2]=(c[n>>2]|0)+ -1;m=0;k=0;break}}else if(!(c[o>>2]|0)){m=0;k=0}else{c[n>>2]=(c[n>>2]|0)+ -1;m=0;k=0}while(0);l=le(l|0,p|0,2)|0;l=ne(l|0,F|0,-32,-1)|0;k=ne(l|0,F|0,m|0,k|0)|0;l=F;if(!t){J=+(h|0)*0.0;i=g;return+J}if((l|0)>0|(l|0)==0&k>>>0>(0-j|0)>>>0){c[(Oa()|0)>>2]=34;J=+(h|0)*1.7976931348623157e+308*1.7976931348623157e+308;i=g;return+J}H=j+ -106|0;E=((H|0)<0)<<31>>31;if((l|0)<(E|0)|(l|0)==(E|0)&k>>>0<H>>>0){c[(Oa()|0)>>2]=34;J=+(h|0)*2.2250738585072014e-308*2.2250738585072014e-308;i=g;return+J}if((t|0)>-1)do{t=t<<1;if(!(q>=.5))G=q;else{G=q+-1.0;t=t|1}q=q+G;k=ne(k|0,l|0,-1,-1)|0;l=F}while((t|0)>-1);j=je(32,0,j|0,((j|0)<0)<<31>>31|0)|0;j=ne(k|0,l|0,j|0,F|0)|0;H=F;if(0>(H|0)|0==(H|0)&e>>>0>j>>>0)if((j|0)<0){e=0;p=126}else{e=j;p=124}else p=124;if((p|0)==124)if((e|0)<53)p=126;else{j=e;G=+(h|0);I=0.0}if((p|0)==126){I=+(h|0);j=e;G=I;I=+Va(+(+_d(1.0,84-e|0)),+I)}H=(j|0)<32&q!=0.0&(t&1|0)==0;q=G*(H?0.0:q)+(I+G*+(((H&1)+t|0)>>>0))-I;if(!(q!=0.0))c[(Oa()|0)>>2]=34;J=+$d(q,k);i=g;return+J}while(0);m=j+e|0;l=0-m|0;B=0;while(1){if((w|0)==46){p=137;break}else if((w|0)!=48){D=0;C=0;A=0;break}r=c[n>>2]|0;if(r>>>0<(c[o>>2]|0)>>>0){c[n>>2]=r+1;w=d[r>>0]|0;B=1;continue}else{w=Zd(b)|0;B=1;continue}}if((p|0)==137){p=c[n>>2]|0;if(p>>>0<(c[o>>2]|0)>>>0){c[n>>2]=p+1;w=d[p>>0]|0}else w=Zd(b)|0;if((w|0)==48){D=0;C=0;do{D=ne(D|0,C|0,-1,-1)|0;C=F;p=c[n>>2]|0;if(p>>>0<(c[o>>2]|0)>>>0){c[n>>2]=p+1;w=d[p>>0]|0}else w=Zd(b)|0}while((w|0)==48);B=1;A=1}else{D=0;C=0;A=1}}c[k>>2]=0;z=w+ -48|0;E=(w|0)==46;c:do if(z>>>0<10|E){p=k+496|0;y=0;x=0;t=0;s=0;r=0;d:while(1){do if(E)if(!A){D=y;C=x;A=1}else break d;else{E=ne(y|0,x|0,1,0)|0;x=F;H=(w|0)!=48;if((s|0)>=125){if(!H){y=E;break}c[p>>2]=c[p>>2]|1;y=E;break}y=k+(s<<2)|0;if(t)z=w+ -48+((c[y>>2]|0)*10|0)|0;c[y>>2]=z;t=t+1|0;z=(t|0)==9;y=E;B=1;t=z?0:t;s=(z&1)+s|0;r=H?E:r}while(0);w=c[n>>2]|0;if(w>>>0<(c[o>>2]|0)>>>0){c[n>>2]=w+1;w=d[w>>0]|0}else w=Zd(b)|0;z=w+ -48|0;E=(w|0)==46;if(!(z>>>0<10|E)){p=160;break c}}z=(B|0)!=0;p=168}else{y=0;x=0;t=0;s=0;r=0;p=160}while(0);do if((p|0)==160){z=(A|0)==0;D=z?y:D;C=z?x:C;z=(B|0)!=0;if(!(z&(w|32|0)==101))if((w|0)>-1){p=168;break}else{p=170;break}z=he(b,f)|0;w=F;do if((z|0)==0&(w|0)==-2147483648)if(!f){Yd(b,0);J=0.0;i=g;return+J}else{if(!(c[o>>2]|0)){z=0;w=0;break}c[n>>2]=(c[n>>2]|0)+ -1;z=0;w=0;break}while(0);b=ne(z|0,w|0,D|0,C|0)|0;C=F}while(0);if((p|0)==168)if(c[o>>2]|0){c[n>>2]=(c[n>>2]|0)+ -1;if(z)b=D;else p=171}else p=170;if((p|0)==170)if(z)b=D;else p=171;if((p|0)==171){c[(Oa()|0)>>2]=22;Yd(b,0);J=0.0;i=g;return+J}n=c[k>>2]|0;if(!n){J=+(h|0)*0.0;i=g;return+J}if((b|0)==(y|0)&(C|0)==(x|0)&((x|0)<0|(x|0)==0&y>>>0<10)?e>>>0>30|(n>>>e|0)==0:0){J=+(h|0)*+(n>>>0);i=g;return+J}H=(j|0)/-2|0;E=((H|0)<0)<<31>>31;if((C|0)>(E|0)|(C|0)==(E|0)&b>>>0>H>>>0){c[(Oa()|0)>>2]=34;J=+(h|0)*1.7976931348623157e+308*1.7976931348623157e+308;i=g;return+J}H=j+ -106|0;E=((H|0)<0)<<31>>31;if((C|0)<(E|0)|(C|0)==(E|0)&b>>>0<H>>>0){c[(Oa()|0)>>2]=34;J=+(h|0)*2.2250738585072014e-308*2.2250738585072014e-308;i=g;return+J}if(t){if((t|0)<9){n=k+(s<<2)|0;o=c[n>>2]|0;do{o=o*10|0;t=t+1|0}while((t|0)!=9);c[n>>2]=o}s=s+1|0}if((r|0)<9?(r|0)<=(b|0)&(b|0)<18:0){if((b|0)==9){J=+(h|0)*+((c[k>>2]|0)>>>0);i=g;return+J}if((b|0)<9){J=+(h|0)*+((c[k>>2]|0)>>>0)/+(c[5632+(8-b<<2)>>2]|0);i=g;return+J}H=e+27+(ba(b,-3)|0)|0;n=c[k>>2]|0;if((H|0)>30|(n>>>H|0)==0){J=+(h|0)*+(n>>>0)*+(c[5632+(b+ -10<<2)>>2]|0);i=g;return+J}}n=(b|0)%9|0;if(!n){n=0;o=0}else{f=(b|0)>-1?n:n+9|0;p=c[5632+(8-f<<2)>>2]|0;if(s){r=1e9/(p|0)|0;n=0;o=0;t=0;do{D=k+(t<<2)|0;E=c[D>>2]|0;H=((E>>>0)/(p>>>0)|0)+o|0;c[D>>2]=H;o=ba((E>>>0)%(p>>>0)|0,r)|0;E=t;t=t+1|0;if((E|0)==(n|0)&(H|0)==0){n=t&127;b=b+ -9|0}}while((t|0)!=(s|0));if(o){c[k+(s<<2)>>2]=o;s=s+1|0}}else{n=0;s=0}o=0;b=9-f+b|0}e:while(1){f=k+(n<<2)|0;if((b|0)<18){do{r=0;f=s+127|0;while(1){f=f&127;p=k+(f<<2)|0;t=le(c[p>>2]|0,0,29)|0;t=ne(t|0,F|0,r|0,0)|0;r=F;if(r>>>0>0|(r|0)==0&t>>>0>1e9){H=xe(t|0,r|0,1e9,0)|0;t=ye(t|0,r|0,1e9,0)|0;r=H}else r=0;c[p>>2]=t;p=(f|0)==(n|0);if(!((f|0)!=(s+127&127|0)|p))s=(t|0)==0?f:s;if(p)break;else f=f+ -1|0}o=o+ -29|0}while((r|0)==0)}else{if((b|0)!=18)break;do{if((c[f>>2]|0)>>>0>=9007199){b=18;break e}r=0;p=s+127|0;while(1){p=p&127;t=k+(p<<2)|0;w=le(c[t>>2]|0,0,29)|0;w=ne(w|0,F|0,r|0,0)|0;r=F;if(r>>>0>0|(r|0)==0&w>>>0>1e9){H=xe(w|0,r|0,1e9,0)|0;w=ye(w|0,r|0,1e9,0)|0;r=H}else r=0;c[t>>2]=w;t=(p|0)==(n|0);if(!((p|0)!=(s+127&127|0)|t))s=(w|0)==0?p:s;if(t)break;else p=p+ -1|0}o=o+ -29|0}while((r|0)==0)}n=n+127&127;if((n|0)==(s|0)){H=s+127&127;s=k+((s+126&127)<<2)|0;c[s>>2]=c[s>>2]|c[k+(H<<2)>>2];s=H}c[k+(n<<2)>>2]=r;b=b+9|0}f:while(1){f=s+1&127;p=k+((s+127&127)<<2)|0;while(1){t=(b|0)==18;r=(b|0)>27?9:1;while(1){w=0;while(1){x=w+n&127;if((x|0)==(s|0)){w=2;break}y=c[k+(x<<2)>>2]|0;z=c[5624+(w<<2)>>2]|0;if(y>>>0<z>>>0){w=2;break}x=w+1|0;if(y>>>0>z>>>0)break;if((x|0)<2)w=x;else{w=x;break}}if((w|0)==2&t)break f;o=r+o|0;if((n|0)==(s|0))n=s;else break}t=(1<<r)+ -1|0;w=1e9>>>r;x=n;y=0;do{D=k+(n<<2)|0;E=c[D>>2]|0;H=(E>>>r)+y|0;c[D>>2]=H;y=ba(E&t,w)|0;H=(n|0)==(x|0)&(H|0)==0;n=n+1&127;b=H?b+ -9|0:b;x=H?n:x}while((n|0)!=(s|0));if(!y){n=x;continue}if((f|0)!=(x|0))break;c[p>>2]=c[p>>2]|1;n=x}c[k+(s<<2)>>2]=y;n=x;s=f}b=n&127;if((b|0)==(s|0)){c[k+(f+ -1<<2)>>2]=0;s=f}G=+((c[k+(b<<2)>>2]|0)>>>0);b=n+1&127;if((b|0)==(s|0)){s=s+1&127;c[k+(s+ -1<<2)>>2]=0}q=+(h|0);I=q*(G*1.0e9+ +((c[k+(b<<2)>>2]|0)>>>0));h=o+53|0;j=h-j|0;if((j|0)<(e|0))if((j|0)<0){e=0;b=1;p=244}else{e=j;b=1;p=243}else{b=0;p=243}if((p|0)==243)if((e|0)<53)p=244;else{G=0.0;J=0.0}if((p|0)==244){L=+Va(+(+_d(1.0,105-e|0)),+I);K=+cb(+I,+(+_d(1.0,53-e|0)));G=L;J=K;I=L+(I-K)}f=n+2&127;do if((f|0)!=(s|0)){k=c[k+(f<<2)>>2]|0;do if(k>>>0>=5e8){if(k>>>0>5e8){J=q*.75+J;break}if((n+3&127|0)==(s|0)){J=q*.5+J;break}else{J=q*.75+J;break}}else{if((k|0)==0?(n+3&127|0)==(s|0):0)break;J=q*.25+J}while(0);if((53-e|0)<=1)break;if(+cb(+J,1.0)!=0.0)break;J=J+1.0}while(0);q=I+J-G;do if((h&2147483647|0)>(-2-m|0)){if(+Q(+q)>=9007199254740992.0){b=(b|0)!=0&(e|0)==(j|0)?0:b;o=o+1|0;q=q*.5}if((o+50|0)<=(l|0)?!((b|0)!=0&J!=0.0):0)break;c[(Oa()|0)>>2]=34}while(0);L=+$d(q,o);i=g;return+L}else if((r|0)==3){e=c[n>>2]|0;if(e>>>0<(c[o>>2]|0)>>>0){c[n>>2]=e+1;e=d[e>>0]|0}else e=Zd(b)|0;if((e|0)==40)e=1;else{if(!(c[o>>2]|0)){L=u;i=g;return+L}c[n>>2]=(c[n>>2]|0)+ -1;L=u;i=g;return+L}while(1){h=c[n>>2]|0;if(h>>>0<(c[o>>2]|0)>>>0){c[n>>2]=h+1;h=d[h>>0]|0}else h=Zd(b)|0;if(!((h+ -48|0)>>>0<10|(h+ -65|0)>>>0<26)?!((h+ -97|0)>>>0<26|(h|0)==95):0)break;e=e+1|0}if((h|0)==41){L=u;i=g;return+L}h=(c[o>>2]|0)==0;if(!h)c[n>>2]=(c[n>>2]|0)+ -1;if(!m){c[(Oa()|0)>>2]=22;Yd(b,0);L=0.0;i=g;return+L}if((e|0)==0|h){L=u;i=g;return+L}do{e=e+ -1|0;c[n>>2]=(c[n>>2]|0)+ -1}while((e|0)!=0);q=u;i=g;return+q}else{if(c[o>>2]|0)c[n>>2]=(c[n>>2]|0)+ -1;c[(Oa()|0)>>2]=22;Yd(b,0);L=0.0;i=g;return+L}}while(0);if((p|0)==23){e=(c[o>>2]|0)==0;if(!e)c[n>>2]=(c[n>>2]|0)+ -1;if(!(r>>>0<4|(f|0)==0|e))do{c[n>>2]=(c[n>>2]|0)+ -1;r=r+ -1|0}while(r>>>0>3)}L=+(h|0)*v;i=g;return+L}function Yd(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0;d=i;c[a+104>>2]=b;f=c[a+8>>2]|0;e=c[a+4>>2]|0;g=f-e|0;c[a+108>>2]=g;if((b|0)!=0&(g|0)>(b|0)){c[a+100>>2]=e+b;i=d;return}else{c[a+100>>2]=f;i=d;return}}function Zd(b){b=b|0;var e=0,f=0,g=0,h=0,j=0,k=0,l=0;f=i;j=b+104|0;l=c[j>>2]|0;if(!((l|0)!=0?(c[b+108>>2]|0)>=(l|0):0))k=3;if((k|0)==3?(e=be(b)|0,(e|0)>=0):0){k=c[j>>2]|0;j=c[b+8>>2]|0;if((k|0)!=0?(g=c[b+4>>2]|0,h=k-(c[b+108>>2]|0)+ -1|0,(j-g|0)>(h|0)):0)c[b+100>>2]=g+h;else c[b+100>>2]=j;g=c[b+4>>2]|0;if(j){l=b+108|0;c[l>>2]=j+1-g+(c[l>>2]|0)}b=g+ -1|0;if((d[b>>0]|0|0)==(e|0)){l=e;i=f;return l|0}a[b>>0]=e;l=e;i=f;return l|0}c[b+100>>2]=0;l=-1;i=f;return l|0}function _d(a,b){a=+a;b=b|0;var d=0,e=0;d=i;if((b|0)>1023){a=a*8.98846567431158e+307;e=b+ -1023|0;if((e|0)>1023){b=b+ -2046|0;b=(b|0)>1023?1023:b;a=a*8.98846567431158e+307}else b=e}else if((b|0)<-1022){a=a*2.2250738585072014e-308;e=b+1022|0;if((e|0)<-1022){b=b+2044|0;b=(b|0)<-1022?-1022:b;a=a*2.2250738585072014e-308}else b=e}b=le(b+1023|0,0,52)|0;e=F;c[k>>2]=b;c[k+4>>2]=e;a=a*+h[k>>3];i=d;return+a}function $d(a,b){a=+a;b=b|0;var c=0;c=i;a=+_d(a,b);i=c;return+a}function ae(b){b=b|0;var d=0,e=0,f=0;e=i;f=b+74|0;d=a[f>>0]|0;a[f>>0]=d+255|d;f=b+20|0;d=b+44|0;if((c[f>>2]|0)>>>0>(c[d>>2]|0)>>>0)eb[c[b+36>>2]&1](b,0,0)|0;c[b+16>>2]=0;c[b+28>>2]=0;c[f>>2]=0;f=c[b>>2]|0;if(!(f&20)){f=c[d>>2]|0;c[b+8>>2]=f;c[b+4>>2]=f;f=0;i=e;return f|0}if(!(f&4)){f=-1;i=e;return f|0}c[b>>2]=f|32;f=-1;i=e;return f|0}function be(a){a=a|0;var b=0,e=0;b=i;i=i+16|0;e=b;if((c[a+8>>2]|0)==0?(ae(a)|0)!=0:0)a=-1;else if((eb[c[a+32>>2]&1](a,e,1)|0)==1)a=d[e>>0]|0;else a=-1;i=b;return a|0}function ce(a,b){a=a|0;b=b|0;var d=0,e=0,f=0.0,g=0,h=0;d=i;i=i+112|0;e=d;h=e+0|0;g=h+112|0;do{c[h>>2]=0;h=h+4|0}while((h|0)<(g|0));g=e+4|0;c[g>>2]=a;h=e+8|0;c[h>>2]=-1;c[e+44>>2]=a;c[e+76>>2]=-1;Yd(e,0);f=+Xd(e,1,1);e=(c[g>>2]|0)-(c[h>>2]|0)+(c[e+108>>2]|0)|0;if(!b){i=d;return+f}if(e)a=a+e|0;c[b>>2]=a;i=d;return+f}function de(a,b,d){a=a|0;b=b|0;d=d|0;var e=0,f=0,g=0;e=i;i=i+112|0;g=e;c[g>>2]=0;f=g+4|0;c[f>>2]=a;c[g+44>>2]=a;if((a|0)<0)c[g+8>>2]=-1;else c[g+8>>2]=a+2147483647;c[g+76>>2]=-1;Yd(g,0);d=Wd(g,d,1,-2147483648,0)|0;if(!b){i=e;return d|0}c[b>>2]=a+((c[f>>2]|0)+(c[g+108>>2]|0)-(c[g+8>>2]|0));i=e;return d|0}function ee(b,c){b=b|0;c=c|0;var d=0,e=0,f=0;d=i;f=a[b>>0]|0;e=a[c>>0]|0;if(f<<24>>24==0?1:f<<24>>24!=e<<24>>24)c=f;else{do{b=b+1|0;c=c+1|0;f=a[b>>0]|0;e=a[c>>0]|0}while(!(f<<24>>24==0?1:f<<24>>24!=e<<24>>24));c=f}i=d;return(c&255)-(e&255)|0}function fe(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0;d=i;f=a+4|0;e=c[f>>2]|0;l=e&-8;j=a+l|0;m=c[1210]|0;h=e&3;if(!((h|0)!=1&a>>>0>=m>>>0&a>>>0<j>>>0))Wa();g=a+(l|4)|0;p=c[g>>2]|0;if(!(p&1))Wa();if(!h){if(b>>>0<256){r=0;i=d;return r|0}if(l>>>0>=(b+4|0)>>>0?(l-b|0)>>>0<=c[1326]<<1>>>0:0){r=a;i=d;return r|0}r=0;i=d;return r|0}if(l>>>0>=b>>>0){h=l-b|0;if(h>>>0<=15){r=a;i=d;return r|0}c[f>>2]=e&1|b|2;c[a+(b+4)>>2]=h|3;c[g>>2]=c[g>>2]|1;ge(a+b|0,h);r=a;i=d;return r|0}if((j|0)==(c[1212]|0)){g=(c[1209]|0)+l|0;if(g>>>0<=b>>>0){r=0;i=d;return r|0}r=g-b|0;c[f>>2]=e&1|b|2;c[a+(b+4)>>2]=r|1;c[1212]=a+b;c[1209]=r;r=a;i=d;return r|0}if((j|0)==(c[1211]|0)){h=(c[1208]|0)+l|0;if(h>>>0<b>>>0){r=0;i=d;return r|0}g=h-b|0;if(g>>>0>15){c[f>>2]=e&1|b|2;c[a+(b+4)>>2]=g|1;c[a+h>>2]=g;e=a+(h+4)|0;c[e>>2]=c[e>>2]&-2;e=a+b|0}else{c[f>>2]=e&1|h|2;e=a+(h+4)|0;c[e>>2]=c[e>>2]|1;e=0;g=0}c[1208]=g;c[1211]=e;r=a;i=d;return r|0}if(p&2){r=0;i=d;return r|0}g=(p&-8)+l|0;if(g>>>0<b>>>0){r=0;i=d;return r|0}h=g-b|0;o=p>>>3;do if(p>>>0>=256){n=c[a+(l+24)>>2]|0;o=c[a+(l+12)>>2]|0;do if((o|0)==(j|0)){p=a+(l+20)|0;o=c[p>>2]|0;if(!o){p=a+(l+16)|0;o=c[p>>2]|0;if(!o){k=0;break}}while(1){r=o+20|0;q=c[r>>2]|0;if(q){o=q;p=r;continue}q=o+16|0;r=c[q>>2]|0;if(!r)break;else{o=r;p=q}}if(p>>>0<m>>>0)Wa();else{c[p>>2]=0;k=o;break}}else{p=c[a+(l+8)>>2]|0;if(p>>>0<m>>>0)Wa();m=p+12|0;if((c[m>>2]|0)!=(j|0))Wa();q=o+8|0;if((c[q>>2]|0)==(j|0)){c[m>>2]=o;c[q>>2]=p;k=o;break}else Wa()}while(0);if(n){m=c[a+(l+28)>>2]|0;o=5128+(m<<2)|0;if((j|0)==(c[o>>2]|0)){c[o>>2]=k;if(!k){c[1207]=c[1207]&~(1<<m);break}}else{if(n>>>0<(c[1210]|0)>>>0)Wa();m=n+16|0;if((c[m>>2]|0)==(j|0))c[m>>2]=k;else c[n+20>>2]=k;if(!k)break}j=c[1210]|0;if(k>>>0<j>>>0)Wa();c[k+24>>2]=n;m=c[a+(l+16)>>2]|0;do if(m)if(m>>>0<j>>>0)Wa();else{c[k+16>>2]=m;c[m+24>>2]=k;break}while(0);j=c[a+(l+20)>>2]|0;if(j)if(j>>>0<(c[1210]|0)>>>0)Wa();else{c[k+20>>2]=j;c[j+24>>2]=k;break}}}else{k=c[a+(l+8)>>2]|0;l=c[a+(l+12)>>2]|0;p=4864+(o<<1<<2)|0;if((k|0)!=(p|0)){if(k>>>0<m>>>0)Wa();if((c[k+12>>2]|0)!=(j|0))Wa()}if((l|0)==(k|0)){c[1206]=c[1206]&~(1<<o);break}if((l|0)!=(p|0)){if(l>>>0<m>>>0)Wa();m=l+8|0;if((c[m>>2]|0)==(j|0))n=m;else Wa()}else n=l+8|0;c[k+12>>2]=l;c[n>>2]=k}while(0);if(h>>>0<16){c[f>>2]=g|e&1|2;r=a+(g|4)|0;c[r>>2]=c[r>>2]|1;r=a;i=d;return r|0}else{c[f>>2]=e&1|b|2;c[a+(b+4)>>2]=h|3;r=a+(g|4)|0;c[r>>2]=c[r>>2]|1;ge(a+b|0,h);r=a;i=d;return r|0}return 0}function ge(a,b){a=a|0;b=b|0;var d=0,e=0,f=0,g=0,h=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0,q=0,r=0,s=0,t=0,u=0,v=0;d=i;h=a+b|0;l=c[a+4>>2]|0;do if(!(l&1)){p=c[a>>2]|0;if(!(l&3)){i=d;return}l=a+(0-p)|0;m=p+b|0;r=c[1210]|0;if(l>>>0<r>>>0)Wa();if((l|0)==(c[1211]|0)){e=a+(b+4)|0;n=c[e>>2]|0;if((n&3|0)!=3){e=l;n=m;break}c[1208]=m;c[e>>2]=n&-2;c[a+(4-p)>>2]=m|1;c[h>>2]=m;i=d;return}s=p>>>3;if(p>>>0<256){e=c[a+(8-p)>>2]|0;n=c[a+(12-p)>>2]|0;o=4864+(s<<1<<2)|0;if((e|0)!=(o|0)){if(e>>>0<r>>>0)Wa();if((c[e+12>>2]|0)!=(l|0))Wa()}if((n|0)==(e|0)){c[1206]=c[1206]&~(1<<s);e=l;n=m;break}if((n|0)!=(o|0)){if(n>>>0<r>>>0)Wa();o=n+8|0;if((c[o>>2]|0)==(l|0))q=o;else Wa()}else q=n+8|0;c[e+12>>2]=n;c[q>>2]=e;e=l;n=m;break}q=c[a+(24-p)>>2]|0;s=c[a+(12-p)>>2]|0;do if((s|0)==(l|0)){u=16-p|0;t=a+(u+4)|0;s=c[t>>2]|0;if(!s){t=a+u|0;s=c[t>>2]|0;if(!s){o=0;break}}while(1){v=s+20|0;u=c[v>>2]|0;if(u){s=u;t=v;continue}u=s+16|0;v=c[u>>2]|0;if(!v)break;else{s=v;t=u}}if(t>>>0<r>>>0)Wa();else{c[t>>2]=0;o=s;break}}else{t=c[a+(8-p)>>2]|0;if(t>>>0<r>>>0)Wa();r=t+12|0;if((c[r>>2]|0)!=(l|0))Wa();u=s+8|0;if((c[u>>2]|0)==(l|0)){c[r>>2]=s;c[u>>2]=t;o=s;break}else Wa()}while(0);if(q){s=c[a+(28-p)>>2]|0;r=5128+(s<<2)|0;if((l|0)==(c[r>>2]|0)){c[r>>2]=o;if(!o){c[1207]=c[1207]&~(1<<s);e=l;n=m;break}}else{if(q>>>0<(c[1210]|0)>>>0)Wa();r=q+16|0;if((c[r>>2]|0)==(l|0))c[r>>2]=o;else c[q+20>>2]=o;if(!o){e=l;n=m;break}}r=c[1210]|0;if(o>>>0<r>>>0)Wa();c[o+24>>2]=q;p=16-p|0;q=c[a+p>>2]|0;do if(q)if(q>>>0<r>>>0)Wa();else{c[o+16>>2]=q;c[q+24>>2]=o;break}while(0);p=c[a+(p+4)>>2]|0;if(p)if(p>>>0<(c[1210]|0)>>>0)Wa();else{c[o+20>>2]=p;c[p+24>>2]=o;e=l;n=m;break}else{e=l;n=m}}else{e=l;n=m}}else{e=a;n=b}while(0);l=c[1210]|0;if(h>>>0<l>>>0)Wa();m=a+(b+4)|0;o=c[m>>2]|0;if(!(o&2)){if((h|0)==(c[1212]|0)){v=(c[1209]|0)+n|0;c[1209]=v;c[1212]=e;c[e+4>>2]=v|1;if((e|0)!=(c[1211]|0)){i=d;return}c[1211]=0;c[1208]=0;i=d;return}if((h|0)==(c[1211]|0)){v=(c[1208]|0)+n|0;c[1208]=v;c[1211]=e;c[e+4>>2]=v|1;c[e+v>>2]=v;i=d;return}n=(o&-8)+n|0;m=o>>>3;do if(o>>>0>=256){k=c[a+(b+24)>>2]|0;o=c[a+(b+12)>>2]|0;do if((o|0)==(h|0)){o=a+(b+20)|0;m=c[o>>2]|0;if(!m){o=a+(b+16)|0;m=c[o>>2]|0;if(!m){j=0;break}}while(1){p=m+20|0;q=c[p>>2]|0;if(q){m=q;o=p;continue}q=m+16|0;p=c[q>>2]|0;if(!p)break;else{m=p;o=q}}if(o>>>0<l>>>0)Wa();else{c[o>>2]=0;j=m;break}}else{m=c[a+(b+8)>>2]|0;if(m>>>0<l>>>0)Wa();p=m+12|0;if((c[p>>2]|0)!=(h|0))Wa();l=o+8|0;if((c[l>>2]|0)==(h|0)){c[p>>2]=o;c[l>>2]=m;j=o;break}else Wa()}while(0);if(k){m=c[a+(b+28)>>2]|0;l=5128+(m<<2)|0;if((h|0)==(c[l>>2]|0)){c[l>>2]=j;if(!j){c[1207]=c[1207]&~(1<<m);break}}else{if(k>>>0<(c[1210]|0)>>>0)Wa();l=k+16|0;if((c[l>>2]|0)==(h|0))c[l>>2]=j;else c[k+20>>2]=j;if(!j)break}h=c[1210]|0;if(j>>>0<h>>>0)Wa();c[j+24>>2]=k;k=c[a+(b+16)>>2]|0;do if(k)if(k>>>0<h>>>0)Wa();else{c[j+16>>2]=k;c[k+24>>2]=j;break}while(0);h=c[a+(b+20)>>2]|0;if(h)if(h>>>0<(c[1210]|0)>>>0)Wa();else{c[j+20>>2]=h;c[h+24>>2]=j;break}}}else{j=c[a+(b+8)>>2]|0;a=c[a+(b+12)>>2]|0;b=4864+(m<<1<<2)|0;if((j|0)!=(b|0)){if(j>>>0<l>>>0)Wa();if((c[j+12>>2]|0)!=(h|0))Wa()}if((a|0)==(j|0)){c[1206]=c[1206]&~(1<<m);break}if((a|0)!=(b|0)){if(a>>>0<l>>>0)Wa();b=a+8|0;if((c[b>>2]|0)==(h|0))k=b;else Wa()}else k=a+8|0;c[j+12>>2]=a;c[k>>2]=j}while(0);c[e+4>>2]=n|1;c[e+n>>2]=n;if((e|0)==(c[1211]|0)){c[1208]=n;i=d;return}}else{c[m>>2]=o&-2;c[e+4>>2]=n|1;c[e+n>>2]=n}b=n>>>3;if(n>>>0<256){a=b<<1;h=4864+(a<<2)|0;j=c[1206]|0;b=1<<b;if(j&b){a=4864+(a+2<<2)|0;j=c[a>>2]|0;if(j>>>0<(c[1210]|0)>>>0)Wa();else{g=a;f=j}}else{c[1206]=j|b;g=4864+(a+2<<2)|0;f=h}c[g>>2]=e;c[f+12>>2]=e;c[e+8>>2]=f;c[e+12>>2]=h;i=d;return}f=n>>>8;if(f)if(n>>>0>16777215)f=31;else{u=(f+1048320|0)>>>16&8;v=f<<u;t=(v+520192|0)>>>16&4;v=v<<t;f=(v+245760|0)>>>16&2;f=14-(t|u|f)+(v<<f>>>15)|0;f=n>>>(f+7|0)&1|f<<1}else f=0;g=5128+(f<<2)|0;c[e+28>>2]=f;c[e+20>>2]=0;c[e+16>>2]=0;a=c[1207]|0;h=1<<f;if(!(a&h)){c[1207]=a|h;c[g>>2]=e;c[e+24>>2]=g;c[e+12>>2]=e;c[e+8>>2]=e;i=d;return}g=c[g>>2]|0;if((f|0)==31)f=0;else f=25-(f>>>1)|0;a:do if((c[g+4>>2]&-8|0)!=(n|0)){f=n<<f;a=g;while(1){h=a+(f>>>31<<2)+16|0;g=c[h>>2]|0;if(!g)break;if((c[g+4>>2]&-8|0)==(n|0))break a;else{f=f<<1;a=g}}if(h>>>0<(c[1210]|0)>>>0)Wa();c[h>>2]=e;c[e+24>>2]=a;c[e+12>>2]=e;c[e+8>>2]=e;i=d;return}while(0);f=g+8|0;h=c[f>>2]|0;v=c[1210]|0;if(!(g>>>0>=v>>>0&h>>>0>=v>>>0))Wa();c[h+12>>2]=e;c[f>>2]=e;c[e+8>>2]=h;c[e+12>>2]=g;c[e+24>>2]=0;i=d;return}function he(a,b){a=a|0;b=b|0;var e=0,f=0,g=0,h=0,j=0,k=0;e=i;g=a+4|0;h=c[g>>2]|0;f=a+100|0;if(h>>>0<(c[f>>2]|0)>>>0){c[g>>2]=h+1;j=d[h>>0]|0}else j=Zd(a)|0;if((j|0)==43|(j|0)==45){k=c[g>>2]|0;h=(j|0)==45&1;if(k>>>0<(c[f>>2]|0)>>>0){c[g>>2]=k+1;j=d[k>>0]|0}else j=Zd(a)|0;if((j+ -48|0)>>>0>9&(b|0)!=0?(c[f>>2]|0)!=0:0)c[g>>2]=(c[g>>2]|0)+ -1}else h=0;if((j+ -48|0)>>>0>9){if(!(c[f>>2]|0)){j=-2147483648;k=0;F=j;i=e;return k|0}c[g>>2]=(c[g>>2]|0)+ -1;j=-2147483648;k=0;F=j;i=e;return k|0}else b=0;do{b=j+ -48+(b*10|0)|0;j=c[g>>2]|0;if(j>>>0<(c[f>>2]|0)>>>0){c[g>>2]=j+1;j=d[j>>0]|0}else j=Zd(a)|0}while((j+ -48|0)>>>0<10&(b|0)<214748364);k=((b|0)<0)<<31>>31;if((j+ -48|0)>>>0<10)do{k=we(b|0,k|0,10,0)|0;b=F;j=ne(j|0,((j|0)<0)<<31>>31|0,-48,-1)|0;b=ne(j|0,F|0,k|0,b|0)|0;k=F;j=c[g>>2]|0;if(j>>>0<(c[f>>2]|0)>>>0){c[g>>2]=j+1;j=d[j>>0]|0}else j=Zd(a)|0}while((j+ -48|0)>>>0<10&((k|0)<21474836|(k|0)==21474836&b>>>0<2061584302));if((j+ -48|0)>>>0<10)do{j=c[g>>2]|0;if(j>>>0<(c[f>>2]|0)>>>0){c[g>>2]=j+1;j=d[j>>0]|0}else j=Zd(a)|0}while((j+ -48|0)>>>0<10);if(c[f>>2]|0)c[g>>2]=(c[g>>2]|0)+ -1;g=(h|0)!=0;h=je(0,0,b|0,k|0)|0;j=g?F:k;k=g?h:b;F=j;i=e;return k|0}function ie(){}function je(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;b=b-d-(c>>>0>a>>>0|0)>>>0;return(F=b,a-c>>>0|0)|0}function ke(b,d,e){b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,i=0;f=b+e|0;if((e|0)>=20){d=d&255;i=b&3;h=d|d<<8|d<<16|d<<24;g=f&~3;if(i){i=b+4-i|0;while((b|0)<(i|0)){a[b>>0]=d;b=b+1|0}}while((b|0)<(g|0)){c[b>>2]=h;b=b+4|0}}while((b|0)<(f|0)){a[b>>0]=d;b=b+1|0}return b-e|0}function le(a,b,c){a=a|0;b=b|0;c=c|0;if((c|0)<32){F=b<<c|(a&(1<<c)-1<<32-c)>>>32-c;return a<<c}F=a<<c-32;return 0}function me(b){b=b|0;var c=0;c=b;while(a[c>>0]|0)c=c+1|0;return c-b|0}function ne(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;c=a+c>>>0;return(F=b+d+(c>>>0<a>>>0|0)>>>0,c|0)|0}function oe(a,b,c){a=a|0;b=b|0;c=c|0;if((c|0)<32){F=b>>>c;return a>>>c|(b&(1<<c)-1)<<32-c}F=0;return b>>>c-32|0}function pe(b,d,e){b=b|0;d=d|0;e=e|0;var f=0;if((e|0)>=4096)return Ca(b|0,d|0,e|0)|0;f=b|0;if((b&3)==(d&3)){while(b&3){if(!e)return f|0;a[b>>0]=a[d>>0]|0;b=b+1|0;d=d+1|0;e=e-1|0}while((e|0)>=4){c[b>>2]=c[d>>2];b=b+4|0;d=d+4|0;e=e-4|0}}while((e|0)>0){a[b>>0]=a[d>>0]|0;b=b+1|0;d=d+1|0;e=e-1|0}return f|0}function qe(a,b,c){a=a|0;b=b|0;c=c|0;if((c|0)<32){F=b>>c;return a>>>c|(b&(1<<c)-1)<<32-c}F=(b|0)<0?-1:0;return b>>c-32|0}function re(b){b=b|0;var c=0;c=a[n+(b>>>24)>>0]|0;if((c|0)<8)return c|0;c=a[n+(b>>16&255)>>0]|0;if((c|0)<8)return c+8|0;c=a[n+(b>>8&255)>>0]|0;if((c|0)<8)return c+16|0;return(a[n+(b&255)>>0]|0)+24|0}function se(b){b=b|0;var c=0;c=a[m+(b&255)>>0]|0;if((c|0)<8)return c|0;c=a[m+(b>>8&255)>>0]|0;if((c|0)<8)return c+8|0;c=a[m+(b>>16&255)>>0]|0;if((c|0)<8)return c+16|0;return(a[m+(b>>>24)>>0]|0)+24|0}function te(a,b){a=a|0;b=b|0;var c=0,d=0,e=0,f=0;f=a&65535;d=b&65535;c=ba(d,f)|0;e=a>>>16;d=(c>>>16)+(ba(d,e)|0)|0;b=b>>>16;a=ba(b,f)|0;return(F=(d>>>16)+(ba(b,e)|0)+(((d&65535)+a|0)>>>16)|0,d+a<<16|c&65535|0)|0}function ue(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;var e=0,f=0,g=0,h=0,i=0,j=0;j=b>>31|((b|0)<0?-1:0)<<1;i=((b|0)<0?-1:0)>>31|((b|0)<0?-1:0)<<1;f=d>>31|((d|0)<0?-1:0)<<1;e=((d|0)<0?-1:0)>>31|((d|0)<0?-1:0)<<1;h=je(j^a,i^b,j,i)|0;g=F;b=f^j;a=e^i;a=je((ze(h,g,je(f^c,e^d,f,e)|0,F,0)|0)^b,F^a,b,a)|0;return a|0}function ve(a,b,d,e){a=a|0;b=b|0;d=d|0;e=e|0;var f=0,g=0,h=0,j=0,k=0,l=0;f=i;i=i+8|0;j=f|0;h=b>>31|((b|0)<0?-1:0)<<1;g=((b|0)<0?-1:0)>>31|((b|0)<0?-1:0)<<1;l=e>>31|((e|0)<0?-1:0)<<1;k=((e|0)<0?-1:0)>>31|((e|0)<0?-1:0)<<1;b=je(h^a,g^b,h,g)|0;a=F;ze(b,a,je(l^d,k^e,l,k)|0,F,j)|0;a=je(c[j>>2]^h,c[j+4>>2]^g,h,g)|0;b=F;i=f;return(F=b,a)|0}function we(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;var e=0,f=0;e=a;f=c;a=te(e,f)|0;c=F;return(F=(ba(b,f)|0)+(ba(d,e)|0)+c|c&0,a|0|0)|0}function xe(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;a=ze(a,b,c,d,0)|0;return a|0}function ye(a,b,d,e){a=a|0;b=b|0;d=d|0;e=e|0;var f=0,g=0;g=i;i=i+8|0;f=g|0;ze(a,b,d,e,f)|0;i=g;return(F=c[f+4>>2]|0,c[f>>2]|0)|0}function ze(a,b,d,e,f){a=a|0;b=b|0;d=d|0;e=e|0;f=f|0;var g=0,h=0,i=0,j=0,k=0,l=0,m=0,n=0,o=0,p=0;h=a;j=b;i=j;l=d;g=e;k=g;if(!i){g=(f|0)!=0;if(!k){if(g){c[f>>2]=(h>>>0)%(l>>>0);c[f+4>>2]=0}k=0;m=(h>>>0)/(l>>>0)>>>0;return(F=k,m)|0}else{if(!g){l=0;m=0;return(F=l,m)|0}c[f>>2]=a|0;c[f+4>>2]=b&0;l=0;m=0;return(F=l,m)|0}}m=(k|0)==0;do if(l){if(!m){k=(re(k|0)|0)-(re(i|0)|0)|0;if(k>>>0<=31){m=k+1|0;l=31-k|0;a=k-31>>31;j=m;b=h>>>(m>>>0)&a|i<<l;a=i>>>(m>>>0)&a;k=0;l=h<<l;break}if(!f){l=0;m=0;return(F=l,m)|0}c[f>>2]=a|0;c[f+4>>2]=j|b&0;l=0;m=0;return(F=l,m)|0}k=l-1|0;if(k&l){l=(re(l|0)|0)+33-(re(i|0)|0)|0;p=64-l|0;m=32-l|0;n=m>>31;o=l-32|0;a=o>>31;j=l;b=m-1>>31&i>>>(o>>>0)|(i<<m|h>>>(l>>>0))&a;a=a&i>>>(l>>>0);k=h<<p&n;l=(i<<p|h>>>(o>>>0))&n|h<<m&l-33>>31;break}if(f){c[f>>2]=k&h;c[f+4>>2]=0}if((l|0)==1){o=j|b&0;p=a|0|0;return(F=o,p)|0}else{p=se(l|0)|0;o=i>>>(p>>>0)|0;p=i<<32-p|h>>>(p>>>0)|0;return(F=o,p)|0}}else{if(m){if(f){c[f>>2]=(i>>>0)%(l>>>0);c[f+4>>2]=0}o=0;p=(i>>>0)/(l>>>0)>>>0;return(F=o,p)|0}if(!h){if(f){c[f>>2]=0;c[f+4>>2]=(i>>>0)%(k>>>0)}o=0;p=(i>>>0)/(k>>>0)>>>0;return(F=o,p)|0}l=k-1|0;if(!(l&k)){if(f){c[f>>2]=a|0;c[f+4>>2]=l&i|b&0}o=0;p=i>>>((se(k|0)|0)>>>0);return(F=o,p)|0}k=(re(k|0)|0)-(re(i|0)|0)|0;if(k>>>0<=30){a=k+1|0;l=31-k|0;j=a;b=i<<l|h>>>(a>>>0);a=i>>>(a>>>0);k=0;l=h<<l;break}if(!f){o=0;p=0;return(F=o,p)|0}c[f>>2]=a|0;c[f+4>>2]=j|b&0;o=0;p=0;return(F=o,p)|0}while(0);if(!j){g=l;e=0;i=0}else{h=d|0|0;g=g|e&0;e=ne(h,g,-1,-1)|0;d=F;i=0;do{m=l;l=k>>>31|l<<1;k=i|k<<1;m=b<<1|m>>>31|0;n=b>>>31|a<<1|0;je(e,d,m,n)|0;p=F;o=p>>31|((p|0)<0?-1:0)<<1;i=o&1;b=je(m,n,o&h,(((p|0)<0?-1:0)>>31|((p|0)<0?-1:0)<<1)&g)|0;a=F;j=j-1|0}while((j|0)!=0);g=l;e=0}h=0;if(f){c[f>>2]=b;c[f+4>>2]=a}o=(k|0)>>>31|(g|h)<<1|(h<<1|k>>>31)&0|e;p=(k<<1|0>>>31)&-2|i;return(F=o,p)|0}function Ae(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;return eb[a&1](b|0,c|0,d|0)|0}function Be(a,b,c,d,e,f){a=a|0;b=b|0;c=c|0;d=d|0;e=e|0;f=f|0;fb[a&3](b|0,c|0,d|0,e|0,f|0)}function Ce(a,b){a=a|0;b=b|0;gb[a&31](b|0)}function De(a,b,c){a=a|0;b=b|0;c=c|0;hb[a&3](b|0,c|0)}function Ee(a,b){a=a|0;b=b|0;return ib[a&1](b|0)|0}function Fe(a){a=a|0;jb[a&3]()}function Ge(a,b,c,d,e,f,g){a=a|0;b=b|0;c=c|0;d=d|0;e=e|0;f=f|0;g=g|0;kb[a&3](b|0,c|0,d|0,e|0,f|0,g|0)}function He(a,b,c){a=a|0;b=b|0;c=c|0;return lb[a&3](b|0,c|0)|0}function Ie(a,b,c,d,e){a=a|0;b=b|0;c=c|0;d=d|0;e=e|0;mb[a&3](b|0,c|0,d|0,e|0)}function Je(a,b,c){a=a|0;b=b|0;c=c|0;ca(0);return 0}function Ke(a,b,c,d,e){a=a|0;b=b|0;c=c|0;d=d|0;e=e|0;ca(1)}function Le(a){a=a|0;ca(2)}function Me(a,b){a=a|0;b=b|0;ca(3)}function Ne(a){a=a|0;ca(4);return 0}function Oe(){ca(5)}function Pe(){bb()}function Qe(a,b,c,d,e,f){a=a|0;b=b|0;c=c|0;d=d|0;e=e|0;f=f|0;ca(6)}function Re(a,b){a=a|0;b=b|0;ca(7);return 0}function Se(a,b,c,d){a=a|0;b=b|0;c=c|0;d=d|0;ca(8)}




// EMSCRIPTEN_END_FUNCS
// (start of meteor/midamble.js)
// This "midamble" is hacked into the output JS in a place
// where it has access to the inner function generated
// by Emscripten, the one that starts with "use asm".
// NOTE: This doesn't work with minification on!
/////setInnerMalloc = function (hookedMalloc) {
/////  _malloc = hookedMalloc;
/////};
/////setInnerFree = function (hookedFree) {
/////  _free = hookedFree;
/////};
// (end of meteor/midamble.js)
var eb=[Je,Dd];var fb=[Ke,Kd,Jd,Ke];var gb=[Le,wb,yb,Ab,Db,Ib,Hb,bc,dc,zc,yc,Oc,rd,qd,yd,Bd,zd,Ad,Cd,zb,Rd,Le,Le,Le,Le,Le,Le,Le,Le,Le,Le,Le];var hb=[Me,Cb,Fb,fc];var ib=[Ne,sd];var jb=[Oe,Pe,Pd,Qd];var kb=[Qe,Md,Ld,Qe];var lb=[Re,Bb,Eb,ec];var mb=[Se,Fd,Gd,Se];return{_yo:$c,_strlen:me,_retireVar:id,_bitshift64Lshr:oe,_unyo:ad,_solve:ed,_bitshift64Shl:le,_getSolution:fd,___cxa_is_pointer_type:Od,_memset:ke,_getNumVars:gd,_memcpy:pe,_getConflictClauseSize:jd,_addClause:dd,_i64Subtract:je,_createTheSolver:bd,_realloc:Ud,_i64Add:ne,_solveAssuming:hd,___cxa_can_catch:Nd,_ensureVar:cd,_getConflictClause:kd,_free:Td,_malloc:Sd,__GLOBAL__I_a:cc,__GLOBAL__I_a127:Pc,runPostSets:ie,stackAlloc:nb,stackSave:ob,stackRestore:pb,setThrew:qb,setTempRet0:tb,getTempRet0:ub,dynCall_iiii:Ae,dynCall_viiiii:Be,dynCall_vi:Ce,dynCall_vii:De,dynCall_ii:Ee,dynCall_v:Fe,dynCall_viiiiii:Ge,dynCall_iii:He,dynCall_viiii:Ie}})


// EMSCRIPTEN_END_ASM
(Module.asmGlobalArg,Module.asmLibraryArg,buffer);var _yo=Module["_yo"]=asm["_yo"];var _strlen=Module["_strlen"]=asm["_strlen"];var _retireVar=Module["_retireVar"]=asm["_retireVar"];var _bitshift64Lshr=Module["_bitshift64Lshr"]=asm["_bitshift64Lshr"];var _unyo=Module["_unyo"]=asm["_unyo"];var _solve=Module["_solve"]=asm["_solve"];var _bitshift64Shl=Module["_bitshift64Shl"]=asm["_bitshift64Shl"];var _getSolution=Module["_getSolution"]=asm["_getSolution"];var ___cxa_is_pointer_type=Module["___cxa_is_pointer_type"]=asm["___cxa_is_pointer_type"];var _memset=Module["_memset"]=asm["_memset"];var _getNumVars=Module["_getNumVars"]=asm["_getNumVars"];var _memcpy=Module["_memcpy"]=asm["_memcpy"];var _getConflictClauseSize=Module["_getConflictClauseSize"]=asm["_getConflictClauseSize"];var _addClause=Module["_addClause"]=asm["_addClause"];var _i64Subtract=Module["_i64Subtract"]=asm["_i64Subtract"];var _createTheSolver=Module["_createTheSolver"]=asm["_createTheSolver"];var _realloc=Module["_realloc"]=asm["_realloc"];var _i64Add=Module["_i64Add"]=asm["_i64Add"];var _solveAssuming=Module["_solveAssuming"]=asm["_solveAssuming"];var ___cxa_can_catch=Module["___cxa_can_catch"]=asm["___cxa_can_catch"];var _ensureVar=Module["_ensureVar"]=asm["_ensureVar"];var _getConflictClause=Module["_getConflictClause"]=asm["_getConflictClause"];var _free=Module["_free"]=asm["_free"];var _malloc=Module["_malloc"]=asm["_malloc"];var __GLOBAL__I_a=Module["__GLOBAL__I_a"]=asm["__GLOBAL__I_a"];var __GLOBAL__I_a127=Module["__GLOBAL__I_a127"]=asm["__GLOBAL__I_a127"];var runPostSets=Module["runPostSets"]=asm["runPostSets"];var dynCall_iiii=Module["dynCall_iiii"]=asm["dynCall_iiii"];var dynCall_viiiii=Module["dynCall_viiiii"]=asm["dynCall_viiiii"];var dynCall_vi=Module["dynCall_vi"]=asm["dynCall_vi"];var dynCall_vii=Module["dynCall_vii"]=asm["dynCall_vii"];var dynCall_ii=Module["dynCall_ii"]=asm["dynCall_ii"];var dynCall_v=Module["dynCall_v"]=asm["dynCall_v"];var dynCall_viiiiii=Module["dynCall_viiiiii"]=asm["dynCall_viiiiii"];var dynCall_iii=Module["dynCall_iii"]=asm["dynCall_iii"];var dynCall_viiii=Module["dynCall_viiii"]=asm["dynCall_viiii"];Runtime.stackAlloc=asm["stackAlloc"];Runtime.stackSave=asm["stackSave"];Runtime.stackRestore=asm["stackRestore"];Runtime.setTempRet0=asm["setTempRet0"];Runtime.getTempRet0=asm["getTempRet0"];var i64Math=(function(){var goog={math:{}};goog.math.Long=(function(low,high){this.low_=low|0;this.high_=high|0});goog.math.Long.IntCache_={};goog.math.Long.fromInt=(function(value){if(-128<=value&&value<128){var cachedObj=goog.math.Long.IntCache_[value];if(cachedObj){return cachedObj}}var obj=new goog.math.Long(value|0,value<0?-1:0);if(-128<=value&&value<128){goog.math.Long.IntCache_[value]=obj}return obj});goog.math.Long.fromNumber=(function(value){if(isNaN(value)||!isFinite(value)){return goog.math.Long.ZERO}else if(value<=-goog.math.Long.TWO_PWR_63_DBL_){return goog.math.Long.MIN_VALUE}else if(value+1>=goog.math.Long.TWO_PWR_63_DBL_){return goog.math.Long.MAX_VALUE}else if(value<0){return goog.math.Long.fromNumber(-value).negate()}else{return new goog.math.Long(value%goog.math.Long.TWO_PWR_32_DBL_|0,value/goog.math.Long.TWO_PWR_32_DBL_|0)}});goog.math.Long.fromBits=(function(lowBits,highBits){return new goog.math.Long(lowBits,highBits)});goog.math.Long.fromString=(function(str,opt_radix){if(str.length==0){throw Error("number format error: empty string")}var radix=opt_radix||10;if(radix<2||36<radix){throw Error("radix out of range: "+radix)}if(str.charAt(0)=="-"){return goog.math.Long.fromString(str.substring(1),radix).negate()}else if(str.indexOf("-")>=0){throw Error('number format error: interior "-" character: '+str)}var radixToPower=goog.math.Long.fromNumber(Math.pow(radix,8));var result=goog.math.Long.ZERO;for(var i=0;i<str.length;i+=8){var size=Math.min(8,str.length-i);var value=parseInt(str.substring(i,i+size),radix);if(size<8){var power=goog.math.Long.fromNumber(Math.pow(radix,size));result=result.multiply(power).add(goog.math.Long.fromNumber(value))}else{result=result.multiply(radixToPower);result=result.add(goog.math.Long.fromNumber(value))}}return result});goog.math.Long.TWO_PWR_16_DBL_=1<<16;goog.math.Long.TWO_PWR_24_DBL_=1<<24;goog.math.Long.TWO_PWR_32_DBL_=goog.math.Long.TWO_PWR_16_DBL_*goog.math.Long.TWO_PWR_16_DBL_;goog.math.Long.TWO_PWR_31_DBL_=goog.math.Long.TWO_PWR_32_DBL_/2;goog.math.Long.TWO_PWR_48_DBL_=goog.math.Long.TWO_PWR_32_DBL_*goog.math.Long.TWO_PWR_16_DBL_;goog.math.Long.TWO_PWR_64_DBL_=goog.math.Long.TWO_PWR_32_DBL_*goog.math.Long.TWO_PWR_32_DBL_;goog.math.Long.TWO_PWR_63_DBL_=goog.math.Long.TWO_PWR_64_DBL_/2;goog.math.Long.ZERO=goog.math.Long.fromInt(0);goog.math.Long.ONE=goog.math.Long.fromInt(1);goog.math.Long.NEG_ONE=goog.math.Long.fromInt(-1);goog.math.Long.MAX_VALUE=goog.math.Long.fromBits(4294967295|0,2147483647|0);goog.math.Long.MIN_VALUE=goog.math.Long.fromBits(0,2147483648|0);goog.math.Long.TWO_PWR_24_=goog.math.Long.fromInt(1<<24);goog.math.Long.prototype.toInt=(function(){return this.low_});goog.math.Long.prototype.toNumber=(function(){return this.high_*goog.math.Long.TWO_PWR_32_DBL_+this.getLowBitsUnsigned()});goog.math.Long.prototype.toString=(function(opt_radix){var radix=opt_radix||10;if(radix<2||36<radix){throw Error("radix out of range: "+radix)}if(this.isZero()){return"0"}if(this.isNegative()){if(this.equals(goog.math.Long.MIN_VALUE)){var radixLong=goog.math.Long.fromNumber(radix);var div=this.div(radixLong);var rem=div.multiply(radixLong).subtract(this);return div.toString(radix)+rem.toInt().toString(radix)}else{return"-"+this.negate().toString(radix)}}var radixToPower=goog.math.Long.fromNumber(Math.pow(radix,6));var rem=this;var result="";while(true){var remDiv=rem.div(radixToPower);var intval=rem.subtract(remDiv.multiply(radixToPower)).toInt();var digits=intval.toString(radix);rem=remDiv;if(rem.isZero()){return digits+result}else{while(digits.length<6){digits="0"+digits}result=""+digits+result}}});goog.math.Long.prototype.getHighBits=(function(){return this.high_});goog.math.Long.prototype.getLowBits=(function(){return this.low_});goog.math.Long.prototype.getLowBitsUnsigned=(function(){return this.low_>=0?this.low_:goog.math.Long.TWO_PWR_32_DBL_+this.low_});goog.math.Long.prototype.getNumBitsAbs=(function(){if(this.isNegative()){if(this.equals(goog.math.Long.MIN_VALUE)){return 64}else{return this.negate().getNumBitsAbs()}}else{var val=this.high_!=0?this.high_:this.low_;for(var bit=31;bit>0;bit--){if((val&1<<bit)!=0){break}}return this.high_!=0?bit+33:bit+1}});goog.math.Long.prototype.isZero=(function(){return this.high_==0&&this.low_==0});goog.math.Long.prototype.isNegative=(function(){return this.high_<0});goog.math.Long.prototype.isOdd=(function(){return(this.low_&1)==1});goog.math.Long.prototype.equals=(function(other){return this.high_==other.high_&&this.low_==other.low_});goog.math.Long.prototype.notEquals=(function(other){return this.high_!=other.high_||this.low_!=other.low_});goog.math.Long.prototype.lessThan=(function(other){return this.compare(other)<0});goog.math.Long.prototype.lessThanOrEqual=(function(other){return this.compare(other)<=0});goog.math.Long.prototype.greaterThan=(function(other){return this.compare(other)>0});goog.math.Long.prototype.greaterThanOrEqual=(function(other){return this.compare(other)>=0});goog.math.Long.prototype.compare=(function(other){if(this.equals(other)){return 0}var thisNeg=this.isNegative();var otherNeg=other.isNegative();if(thisNeg&&!otherNeg){return-1}if(!thisNeg&&otherNeg){return 1}if(this.subtract(other).isNegative()){return-1}else{return 1}});goog.math.Long.prototype.negate=(function(){if(this.equals(goog.math.Long.MIN_VALUE)){return goog.math.Long.MIN_VALUE}else{return this.not().add(goog.math.Long.ONE)}});goog.math.Long.prototype.add=(function(other){var a48=this.high_>>>16;var a32=this.high_&65535;var a16=this.low_>>>16;var a00=this.low_&65535;var b48=other.high_>>>16;var b32=other.high_&65535;var b16=other.low_>>>16;var b00=other.low_&65535;var c48=0,c32=0,c16=0,c00=0;c00+=a00+b00;c16+=c00>>>16;c00&=65535;c16+=a16+b16;c32+=c16>>>16;c16&=65535;c32+=a32+b32;c48+=c32>>>16;c32&=65535;c48+=a48+b48;c48&=65535;return goog.math.Long.fromBits(c16<<16|c00,c48<<16|c32)});goog.math.Long.prototype.subtract=(function(other){return this.add(other.negate())});goog.math.Long.prototype.multiply=(function(other){if(this.isZero()){return goog.math.Long.ZERO}else if(other.isZero()){return goog.math.Long.ZERO}if(this.equals(goog.math.Long.MIN_VALUE)){return other.isOdd()?goog.math.Long.MIN_VALUE:goog.math.Long.ZERO}else if(other.equals(goog.math.Long.MIN_VALUE)){return this.isOdd()?goog.math.Long.MIN_VALUE:goog.math.Long.ZERO}if(this.isNegative()){if(other.isNegative()){return this.negate().multiply(other.negate())}else{return this.negate().multiply(other).negate()}}else if(other.isNegative()){return this.multiply(other.negate()).negate()}if(this.lessThan(goog.math.Long.TWO_PWR_24_)&&other.lessThan(goog.math.Long.TWO_PWR_24_)){return goog.math.Long.fromNumber(this.toNumber()*other.toNumber())}var a48=this.high_>>>16;var a32=this.high_&65535;var a16=this.low_>>>16;var a00=this.low_&65535;var b48=other.high_>>>16;var b32=other.high_&65535;var b16=other.low_>>>16;var b00=other.low_&65535;var c48=0,c32=0,c16=0,c00=0;c00+=a00*b00;c16+=c00>>>16;c00&=65535;c16+=a16*b00;c32+=c16>>>16;c16&=65535;c16+=a00*b16;c32+=c16>>>16;c16&=65535;c32+=a32*b00;c48+=c32>>>16;c32&=65535;c32+=a16*b16;c48+=c32>>>16;c32&=65535;c32+=a00*b32;c48+=c32>>>16;c32&=65535;c48+=a48*b00+a32*b16+a16*b32+a00*b48;c48&=65535;return goog.math.Long.fromBits(c16<<16|c00,c48<<16|c32)});goog.math.Long.prototype.div=(function(other){if(other.isZero()){throw Error("division by zero")}else if(this.isZero()){return goog.math.Long.ZERO}if(this.equals(goog.math.Long.MIN_VALUE)){if(other.equals(goog.math.Long.ONE)||other.equals(goog.math.Long.NEG_ONE)){return goog.math.Long.MIN_VALUE}else if(other.equals(goog.math.Long.MIN_VALUE)){return goog.math.Long.ONE}else{var halfThis=this.shiftRight(1);var approx=halfThis.div(other).shiftLeft(1);if(approx.equals(goog.math.Long.ZERO)){return other.isNegative()?goog.math.Long.ONE:goog.math.Long.NEG_ONE}else{var rem=this.subtract(other.multiply(approx));var result=approx.add(rem.div(other));return result}}}else if(other.equals(goog.math.Long.MIN_VALUE)){return goog.math.Long.ZERO}if(this.isNegative()){if(other.isNegative()){return this.negate().div(other.negate())}else{return this.negate().div(other).negate()}}else if(other.isNegative()){return this.div(other.negate()).negate()}var res=goog.math.Long.ZERO;var rem=this;while(rem.greaterThanOrEqual(other)){var approx=Math.max(1,Math.floor(rem.toNumber()/other.toNumber()));var log2=Math.ceil(Math.log(approx)/Math.LN2);var delta=log2<=48?1:Math.pow(2,log2-48);var approxRes=goog.math.Long.fromNumber(approx);var approxRem=approxRes.multiply(other);while(approxRem.isNegative()||approxRem.greaterThan(rem)){approx-=delta;approxRes=goog.math.Long.fromNumber(approx);approxRem=approxRes.multiply(other)}if(approxRes.isZero()){approxRes=goog.math.Long.ONE}res=res.add(approxRes);rem=rem.subtract(approxRem)}return res});goog.math.Long.prototype.modulo=(function(other){return this.subtract(this.div(other).multiply(other))});goog.math.Long.prototype.not=(function(){return goog.math.Long.fromBits(~this.low_,~this.high_)});goog.math.Long.prototype.and=(function(other){return goog.math.Long.fromBits(this.low_&other.low_,this.high_&other.high_)});goog.math.Long.prototype.or=(function(other){return goog.math.Long.fromBits(this.low_|other.low_,this.high_|other.high_)});goog.math.Long.prototype.xor=(function(other){return goog.math.Long.fromBits(this.low_^other.low_,this.high_^other.high_)});goog.math.Long.prototype.shiftLeft=(function(numBits){numBits&=63;if(numBits==0){return this}else{var low=this.low_;if(numBits<32){var high=this.high_;return goog.math.Long.fromBits(low<<numBits,high<<numBits|low>>>32-numBits)}else{return goog.math.Long.fromBits(0,low<<numBits-32)}}});goog.math.Long.prototype.shiftRight=(function(numBits){numBits&=63;if(numBits==0){return this}else{var high=this.high_;if(numBits<32){var low=this.low_;return goog.math.Long.fromBits(low>>>numBits|high<<32-numBits,high>>numBits)}else{return goog.math.Long.fromBits(high>>numBits-32,high>=0?0:-1)}}});goog.math.Long.prototype.shiftRightUnsigned=(function(numBits){numBits&=63;if(numBits==0){return this}else{var high=this.high_;if(numBits<32){var low=this.low_;return goog.math.Long.fromBits(low>>>numBits|high<<32-numBits,high>>>numBits)}else if(numBits==32){return goog.math.Long.fromBits(high,0)}else{return goog.math.Long.fromBits(high>>>numBits-32,0)}}});var navigator={appName:"Modern Browser"};var dbits;var canary=0xdeadbeefcafe;var j_lm=(canary&16777215)==15715070;function BigInteger(a,b,c){if(a!=null)if("number"==typeof a)this.fromNumber(a,b,c);else if(b==null&&"string"!=typeof a)this.fromString(a,256);else this.fromString(a,b)}function nbi(){return new BigInteger(null)}function am1(i,x,w,j,c,n){while(--n>=0){var v=x*this[i++]+w[j]+c;c=Math.floor(v/67108864);w[j++]=v&67108863}return c}function am2(i,x,w,j,c,n){var xl=x&32767,xh=x>>15;while(--n>=0){var l=this[i]&32767;var h=this[i++]>>15;var m=xh*l+h*xl;l=xl*l+((m&32767)<<15)+w[j]+(c&1073741823);c=(l>>>30)+(m>>>15)+xh*h+(c>>>30);w[j++]=l&1073741823}return c}function am3(i,x,w,j,c,n){var xl=x&16383,xh=x>>14;while(--n>=0){var l=this[i]&16383;var h=this[i++]>>14;var m=xh*l+h*xl;l=xl*l+((m&16383)<<14)+w[j]+c;c=(l>>28)+(m>>14)+xh*h;w[j++]=l&268435455}return c}if(j_lm&&navigator.appName=="Microsoft Internet Explorer"){BigInteger.prototype.am=am2;dbits=30}else if(j_lm&&navigator.appName!="Netscape"){BigInteger.prototype.am=am1;dbits=26}else{BigInteger.prototype.am=am3;dbits=28}BigInteger.prototype.DB=dbits;BigInteger.prototype.DM=(1<<dbits)-1;BigInteger.prototype.DV=1<<dbits;var BI_FP=52;BigInteger.prototype.FV=Math.pow(2,BI_FP);BigInteger.prototype.F1=BI_FP-dbits;BigInteger.prototype.F2=2*dbits-BI_FP;var BI_RM="0123456789abcdefghijklmnopqrstuvwxyz";var BI_RC=new Array;var rr,vv;rr="0".charCodeAt(0);for(vv=0;vv<=9;++vv)BI_RC[rr++]=vv;rr="a".charCodeAt(0);for(vv=10;vv<36;++vv)BI_RC[rr++]=vv;rr="A".charCodeAt(0);for(vv=10;vv<36;++vv)BI_RC[rr++]=vv;function int2char(n){return BI_RM.charAt(n)}function intAt(s,i){var c=BI_RC[s.charCodeAt(i)];return c==null?-1:c}function bnpCopyTo(r){for(var i=this.t-1;i>=0;--i)r[i]=this[i];r.t=this.t;r.s=this.s}function bnpFromInt(x){this.t=1;this.s=x<0?-1:0;if(x>0)this[0]=x;else if(x<-1)this[0]=x+DV;else this.t=0}function nbv(i){var r=nbi();r.fromInt(i);return r}function bnpFromString(s,b){var k;if(b==16)k=4;else if(b==8)k=3;else if(b==256)k=8;else if(b==2)k=1;else if(b==32)k=5;else if(b==4)k=2;else{this.fromRadix(s,b);return}this.t=0;this.s=0;var i=s.length,mi=false,sh=0;while(--i>=0){var x=k==8?s[i]&255:intAt(s,i);if(x<0){if(s.charAt(i)=="-")mi=true;continue}mi=false;if(sh==0)this[this.t++]=x;else if(sh+k>this.DB){this[this.t-1]|=(x&(1<<this.DB-sh)-1)<<sh;this[this.t++]=x>>this.DB-sh}else this[this.t-1]|=x<<sh;sh+=k;if(sh>=this.DB)sh-=this.DB}if(k==8&&(s[0]&128)!=0){this.s=-1;if(sh>0)this[this.t-1]|=(1<<this.DB-sh)-1<<sh}this.clamp();if(mi)BigInteger.ZERO.subTo(this,this)}function bnpClamp(){var c=this.s&this.DM;while(this.t>0&&this[this.t-1]==c)--this.t}function bnToString(b){if(this.s<0)return"-"+this.negate().toString(b);var k;if(b==16)k=4;else if(b==8)k=3;else if(b==2)k=1;else if(b==32)k=5;else if(b==4)k=2;else return this.toRadix(b);var km=(1<<k)-1,d,m=false,r="",i=this.t;var p=this.DB-i*this.DB%k;if(i-->0){if(p<this.DB&&(d=this[i]>>p)>0){m=true;r=int2char(d)}while(i>=0){if(p<k){d=(this[i]&(1<<p)-1)<<k-p;d|=this[--i]>>(p+=this.DB-k)}else{d=this[i]>>(p-=k)&km;if(p<=0){p+=this.DB;--i}}if(d>0)m=true;if(m)r+=int2char(d)}}return m?r:"0"}function bnNegate(){var r=nbi();BigInteger.ZERO.subTo(this,r);return r}function bnAbs(){return this.s<0?this.negate():this}function bnCompareTo(a){var r=this.s-a.s;if(r!=0)return r;var i=this.t;r=i-a.t;if(r!=0)return this.s<0?-r:r;while(--i>=0)if((r=this[i]-a[i])!=0)return r;return 0}function nbits(x){var r=1,t;if((t=x>>>16)!=0){x=t;r+=16}if((t=x>>8)!=0){x=t;r+=8}if((t=x>>4)!=0){x=t;r+=4}if((t=x>>2)!=0){x=t;r+=2}if((t=x>>1)!=0){x=t;r+=1}return r}function bnBitLength(){if(this.t<=0)return 0;return this.DB*(this.t-1)+nbits(this[this.t-1]^this.s&this.DM)}function bnpDLShiftTo(n,r){var i;for(i=this.t-1;i>=0;--i)r[i+n]=this[i];for(i=n-1;i>=0;--i)r[i]=0;r.t=this.t+n;r.s=this.s}function bnpDRShiftTo(n,r){for(var i=n;i<this.t;++i)r[i-n]=this[i];r.t=Math.max(this.t-n,0);r.s=this.s}function bnpLShiftTo(n,r){var bs=n%this.DB;var cbs=this.DB-bs;var bm=(1<<cbs)-1;var ds=Math.floor(n/this.DB),c=this.s<<bs&this.DM,i;for(i=this.t-1;i>=0;--i){r[i+ds+1]=this[i]>>cbs|c;c=(this[i]&bm)<<bs}for(i=ds-1;i>=0;--i)r[i]=0;r[ds]=c;r.t=this.t+ds+1;r.s=this.s;r.clamp()}function bnpRShiftTo(n,r){r.s=this.s;var ds=Math.floor(n/this.DB);if(ds>=this.t){r.t=0;return}var bs=n%this.DB;var cbs=this.DB-bs;var bm=(1<<bs)-1;r[0]=this[ds]>>bs;for(var i=ds+1;i<this.t;++i){r[i-ds-1]|=(this[i]&bm)<<cbs;r[i-ds]=this[i]>>bs}if(bs>0)r[this.t-ds-1]|=(this.s&bm)<<cbs;r.t=this.t-ds;r.clamp()}function bnpSubTo(a,r){var i=0,c=0,m=Math.min(a.t,this.t);while(i<m){c+=this[i]-a[i];r[i++]=c&this.DM;c>>=this.DB}if(a.t<this.t){c-=a.s;while(i<this.t){c+=this[i];r[i++]=c&this.DM;c>>=this.DB}c+=this.s}else{c+=this.s;while(i<a.t){c-=a[i];r[i++]=c&this.DM;c>>=this.DB}c-=a.s}r.s=c<0?-1:0;if(c<-1)r[i++]=this.DV+c;else if(c>0)r[i++]=c;r.t=i;r.clamp()}function bnpMultiplyTo(a,r){var x=this.abs(),y=a.abs();var i=x.t;r.t=i+y.t;while(--i>=0)r[i]=0;for(i=0;i<y.t;++i)r[i+x.t]=x.am(0,y[i],r,i,0,x.t);r.s=0;r.clamp();if(this.s!=a.s)BigInteger.ZERO.subTo(r,r)}function bnpSquareTo(r){var x=this.abs();var i=r.t=2*x.t;while(--i>=0)r[i]=0;for(i=0;i<x.t-1;++i){var c=x.am(i,x[i],r,2*i,0,1);if((r[i+x.t]+=x.am(i+1,2*x[i],r,2*i+1,c,x.t-i-1))>=x.DV){r[i+x.t]-=x.DV;r[i+x.t+1]=1}}if(r.t>0)r[r.t-1]+=x.am(i,x[i],r,2*i,0,1);r.s=0;r.clamp()}function bnpDivRemTo(m,q,r){var pm=m.abs();if(pm.t<=0)return;var pt=this.abs();if(pt.t<pm.t){if(q!=null)q.fromInt(0);if(r!=null)this.copyTo(r);return}if(r==null)r=nbi();var y=nbi(),ts=this.s,ms=m.s;var nsh=this.DB-nbits(pm[pm.t-1]);if(nsh>0){pm.lShiftTo(nsh,y);pt.lShiftTo(nsh,r)}else{pm.copyTo(y);pt.copyTo(r)}var ys=y.t;var y0=y[ys-1];if(y0==0)return;var yt=y0*(1<<this.F1)+(ys>1?y[ys-2]>>this.F2:0);var d1=this.FV/yt,d2=(1<<this.F1)/yt,e=1<<this.F2;var i=r.t,j=i-ys,t=q==null?nbi():q;y.dlShiftTo(j,t);if(r.compareTo(t)>=0){r[r.t++]=1;r.subTo(t,r)}BigInteger.ONE.dlShiftTo(ys,t);t.subTo(y,y);while(y.t<ys)y[y.t++]=0;while(--j>=0){var qd=r[--i]==y0?this.DM:Math.floor(r[i]*d1+(r[i-1]+e)*d2);if((r[i]+=y.am(0,qd,r,j,0,ys))<qd){y.dlShiftTo(j,t);r.subTo(t,r);while(r[i]<--qd)r.subTo(t,r)}}if(q!=null){r.drShiftTo(ys,q);if(ts!=ms)BigInteger.ZERO.subTo(q,q)}r.t=ys;r.clamp();if(nsh>0)r.rShiftTo(nsh,r);if(ts<0)BigInteger.ZERO.subTo(r,r)}function bnMod(a){var r=nbi();this.abs().divRemTo(a,null,r);if(this.s<0&&r.compareTo(BigInteger.ZERO)>0)a.subTo(r,r);return r}function Classic(m){this.m=m}function cConvert(x){if(x.s<0||x.compareTo(this.m)>=0)return x.mod(this.m);else return x}function cRevert(x){return x}function cReduce(x){x.divRemTo(this.m,null,x)}function cMulTo(x,y,r){x.multiplyTo(y,r);this.reduce(r)}function cSqrTo(x,r){x.squareTo(r);this.reduce(r)}Classic.prototype.convert=cConvert;Classic.prototype.revert=cRevert;Classic.prototype.reduce=cReduce;Classic.prototype.mulTo=cMulTo;Classic.prototype.sqrTo=cSqrTo;function bnpInvDigit(){if(this.t<1)return 0;var x=this[0];if((x&1)==0)return 0;var y=x&3;y=y*(2-(x&15)*y)&15;y=y*(2-(x&255)*y)&255;y=y*(2-((x&65535)*y&65535))&65535;y=y*(2-x*y%this.DV)%this.DV;return y>0?this.DV-y:-y}function Montgomery(m){this.m=m;this.mp=m.invDigit();this.mpl=this.mp&32767;this.mph=this.mp>>15;this.um=(1<<m.DB-15)-1;this.mt2=2*m.t}function montConvert(x){var r=nbi();x.abs().dlShiftTo(this.m.t,r);r.divRemTo(this.m,null,r);if(x.s<0&&r.compareTo(BigInteger.ZERO)>0)this.m.subTo(r,r);return r}function montRevert(x){var r=nbi();x.copyTo(r);this.reduce(r);return r}function montReduce(x){while(x.t<=this.mt2)x[x.t++]=0;for(var i=0;i<this.m.t;++i){var j=x[i]&32767;var u0=j*this.mpl+((j*this.mph+(x[i]>>15)*this.mpl&this.um)<<15)&x.DM;j=i+this.m.t;x[j]+=this.m.am(0,u0,x,i,0,this.m.t);while(x[j]>=x.DV){x[j]-=x.DV;x[++j]++}}x.clamp();x.drShiftTo(this.m.t,x);if(x.compareTo(this.m)>=0)x.subTo(this.m,x)}function montSqrTo(x,r){x.squareTo(r);this.reduce(r)}function montMulTo(x,y,r){x.multiplyTo(y,r);this.reduce(r)}Montgomery.prototype.convert=montConvert;Montgomery.prototype.revert=montRevert;Montgomery.prototype.reduce=montReduce;Montgomery.prototype.mulTo=montMulTo;Montgomery.prototype.sqrTo=montSqrTo;function bnpIsEven(){return(this.t>0?this[0]&1:this.s)==0}function bnpExp(e,z){if(e>4294967295||e<1)return BigInteger.ONE;var r=nbi(),r2=nbi(),g=z.convert(this),i=nbits(e)-1;g.copyTo(r);while(--i>=0){z.sqrTo(r,r2);if((e&1<<i)>0)z.mulTo(r2,g,r);else{var t=r;r=r2;r2=t}}return z.revert(r)}function bnModPowInt(e,m){var z;if(e<256||m.isEven())z=new Classic(m);else z=new Montgomery(m);return this.exp(e,z)}BigInteger.prototype.copyTo=bnpCopyTo;BigInteger.prototype.fromInt=bnpFromInt;BigInteger.prototype.fromString=bnpFromString;BigInteger.prototype.clamp=bnpClamp;BigInteger.prototype.dlShiftTo=bnpDLShiftTo;BigInteger.prototype.drShiftTo=bnpDRShiftTo;BigInteger.prototype.lShiftTo=bnpLShiftTo;BigInteger.prototype.rShiftTo=bnpRShiftTo;BigInteger.prototype.subTo=bnpSubTo;BigInteger.prototype.multiplyTo=bnpMultiplyTo;BigInteger.prototype.squareTo=bnpSquareTo;BigInteger.prototype.divRemTo=bnpDivRemTo;BigInteger.prototype.invDigit=bnpInvDigit;BigInteger.prototype.isEven=bnpIsEven;BigInteger.prototype.exp=bnpExp;BigInteger.prototype.toString=bnToString;BigInteger.prototype.negate=bnNegate;BigInteger.prototype.abs=bnAbs;BigInteger.prototype.compareTo=bnCompareTo;BigInteger.prototype.bitLength=bnBitLength;BigInteger.prototype.mod=bnMod;BigInteger.prototype.modPowInt=bnModPowInt;BigInteger.ZERO=nbv(0);BigInteger.ONE=nbv(1);function bnpFromRadix(s,b){this.fromInt(0);if(b==null)b=10;var cs=this.chunkSize(b);var d=Math.pow(b,cs),mi=false,j=0,w=0;for(var i=0;i<s.length;++i){var x=intAt(s,i);if(x<0){if(s.charAt(i)=="-"&&this.signum()==0)mi=true;continue}w=b*w+x;if(++j>=cs){this.dMultiply(d);this.dAddOffset(w,0);j=0;w=0}}if(j>0){this.dMultiply(Math.pow(b,j));this.dAddOffset(w,0)}if(mi)BigInteger.ZERO.subTo(this,this)}function bnpChunkSize(r){return Math.floor(Math.LN2*this.DB/Math.log(r))}function bnSigNum(){if(this.s<0)return-1;else if(this.t<=0||this.t==1&&this[0]<=0)return 0;else return 1}function bnpDMultiply(n){this[this.t]=this.am(0,n-1,this,0,0,this.t);++this.t;this.clamp()}function bnpDAddOffset(n,w){if(n==0)return;while(this.t<=w)this[this.t++]=0;this[w]+=n;while(this[w]>=this.DV){this[w]-=this.DV;if(++w>=this.t)this[this.t++]=0;++this[w]}}function bnpToRadix(b){if(b==null)b=10;if(this.signum()==0||b<2||b>36)return"0";var cs=this.chunkSize(b);var a=Math.pow(b,cs);var d=nbv(a),y=nbi(),z=nbi(),r="";this.divRemTo(d,y,z);while(y.signum()>0){r=(a+z.intValue()).toString(b).substr(1)+r;y.divRemTo(d,y,z)}return z.intValue().toString(b)+r}function bnIntValue(){if(this.s<0){if(this.t==1)return this[0]-this.DV;else if(this.t==0)return-1}else if(this.t==1)return this[0];else if(this.t==0)return 0;return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function bnpAddTo(a,r){var i=0,c=0,m=Math.min(a.t,this.t);while(i<m){c+=this[i]+a[i];r[i++]=c&this.DM;c>>=this.DB}if(a.t<this.t){c+=a.s;while(i<this.t){c+=this[i];r[i++]=c&this.DM;c>>=this.DB}c+=this.s}else{c+=this.s;while(i<a.t){c+=a[i];r[i++]=c&this.DM;c>>=this.DB}c+=a.s}r.s=c<0?-1:0;if(c>0)r[i++]=c;else if(c<-1)r[i++]=this.DV+c;r.t=i;r.clamp()}BigInteger.prototype.fromRadix=bnpFromRadix;BigInteger.prototype.chunkSize=bnpChunkSize;BigInteger.prototype.signum=bnSigNum;BigInteger.prototype.dMultiply=bnpDMultiply;BigInteger.prototype.dAddOffset=bnpDAddOffset;BigInteger.prototype.toRadix=bnpToRadix;BigInteger.prototype.intValue=bnIntValue;BigInteger.prototype.addTo=bnpAddTo;var Wrapper={abs:(function(l,h){var x=new goog.math.Long(l,h);var ret;if(x.isNegative()){ret=x.negate()}else{ret=x}HEAP32[tempDoublePtr>>2]=ret.low_;HEAP32[tempDoublePtr+4>>2]=ret.high_}),ensureTemps:(function(){if(Wrapper.ensuredTemps)return;Wrapper.ensuredTemps=true;Wrapper.two32=new BigInteger;Wrapper.two32.fromString("4294967296",10);Wrapper.two64=new BigInteger;Wrapper.two64.fromString("18446744073709551616",10);Wrapper.temp1=new BigInteger;Wrapper.temp2=new BigInteger}),lh2bignum:(function(l,h){var a=new BigInteger;a.fromString(h.toString(),10);var b=new BigInteger;a.multiplyTo(Wrapper.two32,b);var c=new BigInteger;c.fromString(l.toString(),10);var d=new BigInteger;c.addTo(b,d);return d}),stringify:(function(l,h,unsigned){var ret=(new goog.math.Long(l,h)).toString();if(unsigned&&ret[0]=="-"){Wrapper.ensureTemps();var bignum=new BigInteger;bignum.fromString(ret,10);ret=new BigInteger;Wrapper.two64.addTo(bignum,ret);ret=ret.toString(10)}return ret}),fromString:(function(str,base,min,max,unsigned){Wrapper.ensureTemps();var bignum=new BigInteger;bignum.fromString(str,base);var bigmin=new BigInteger;bigmin.fromString(min,10);var bigmax=new BigInteger;bigmax.fromString(max,10);if(unsigned&&bignum.compareTo(BigInteger.ZERO)<0){var temp=new BigInteger;bignum.addTo(Wrapper.two64,temp);bignum=temp}var error=false;if(bignum.compareTo(bigmin)<0){bignum=bigmin;error=true}else if(bignum.compareTo(bigmax)>0){bignum=bigmax;error=true}var ret=goog.math.Long.fromString(bignum.toString());HEAP32[tempDoublePtr>>2]=ret.low_;HEAP32[tempDoublePtr+4>>2]=ret.high_;if(error)throw"range error"})};return Wrapper})();if(memoryInitializer){if(typeof Module["locateFile"]==="function"){memoryInitializer=Module["locateFile"](memoryInitializer)}else if(Module["memoryInitializerPrefixURL"]){memoryInitializer=Module["memoryInitializerPrefixURL"]+memoryInitializer}if(ENVIRONMENT_IS_NODE||ENVIRONMENT_IS_SHELL){var data=Module["readBinary"](memoryInitializer);HEAPU8.set(data,STATIC_BASE)}else{addRunDependency("memory initializer");Browser.asyncLoad(memoryInitializer,(function(data){HEAPU8.set(data,STATIC_BASE);removeRunDependency("memory initializer")}),(function(data){throw"could not load memory initializer "+memoryInitializer}))}}function ExitStatus(status){this.name="ExitStatus";this.message="Program terminated with exit("+status+")";this.status=status}ExitStatus.prototype=new Error;ExitStatus.prototype.constructor=ExitStatus;var initialStackTop;var preloadStartTime=null;var calledMain=false;dependenciesFulfilled=function runCaller(){if(!Module["calledRun"]&&shouldRunNow)run();if(!Module["calledRun"])dependenciesFulfilled=runCaller};Module["callMain"]=Module.callMain=function callMain(args){assert(runDependencies==0,"cannot call main when async dependencies remain! (listen on __ATMAIN__)");assert(__ATPRERUN__.length==0,"cannot call main when preRun functions remain to be called");args=args||[];ensureInitRuntime();var argc=args.length+1;function pad(){for(var i=0;i<4-1;i++){argv.push(0)}}var argv=[allocate(intArrayFromString(Module["thisProgram"]),"i8",ALLOC_NORMAL)];pad();for(var i=0;i<argc-1;i=i+1){argv.push(allocate(intArrayFromString(args[i]),"i8",ALLOC_NORMAL));pad()}argv.push(0);argv=allocate(argv,"i32",ALLOC_NORMAL);initialStackTop=STACKTOP;try{var ret=Module["_main"](argc,argv,0);exit(ret)}catch(e){if(e instanceof ExitStatus){return}else if(e=="SimulateInfiniteLoop"){Module["noExitRuntime"]=true;return}else{if(e&&typeof e==="object"&&e.stack)Module.printErr("exception thrown: "+[e,e.stack]);throw e}}finally{calledMain=true}};function run(args){args=args||Module["arguments"];if(preloadStartTime===null)preloadStartTime=Date.now();if(runDependencies>0){return}preRun();if(runDependencies>0)return;if(Module["calledRun"])return;function doRun(){if(Module["calledRun"])return;Module["calledRun"]=true;if(ABORT)return;ensureInitRuntime();preMain();if(ENVIRONMENT_IS_WEB&&preloadStartTime!==null){Module.printErr("pre-main prep time: "+(Date.now()-preloadStartTime)+" ms")}if(Module["_main"]&&shouldRunNow){Module["callMain"](args)}postRun()}if(Module["setStatus"]){Module["setStatus"]("Running...");setTimeout((function(){setTimeout((function(){Module["setStatus"]("")}),1);doRun()}),1)}else{doRun()}}Module["run"]=Module.run=run;function exit(status){if(Module["noExitRuntime"]){return}ABORT=true;EXITSTATUS=status;STACKTOP=initialStackTop;exitRuntime();if(ENVIRONMENT_IS_NODE){process["stdout"]["once"]("drain",(function(){process["exit"](status)}));console.log(" ");setTimeout((function(){process["exit"](status)}),500)}else if(ENVIRONMENT_IS_SHELL&&typeof quit==="function"){quit(status)}throw new ExitStatus(status)}Module["exit"]=Module.exit=exit;function abort(text){if(text){Module.print(text);Module.printErr(text)}ABORT=true;EXITSTATUS=1;var extra="\nIf this abort() is unexpected, build with -s ASSERTIONS=1 which can give more information.";throw"abort() at "+stackTrace()+extra}Module["abort"]=Module.abort=abort;if(Module["preInit"]){if(typeof Module["preInit"]=="function")Module["preInit"]=[Module["preInit"]];while(Module["preInit"].length>0){Module["preInit"].pop()()}}var shouldRunNow=true;if(Module["noInitialRun"]){shouldRunNow=false}run();var origMalloc=Module._malloc;var origFree=Module._free;var MEMSTATS={totalMemory:Module.HEAPU8.length,heapUsed:0};var MEMSTATS_DATA={pointerToSizeMap:{},getSizeOfPointer:(function(ptr){return MEMSTATS_DATA.pointerToSizeMap[ptr]})};Module.MEMSTATS=MEMSTATS;Module.MEMSTATS_DATA=MEMSTATS_DATA;var hookedMalloc=(function(size){var ptr=origMalloc(size);if(!ptr){return 0}MEMSTATS.heapUsed+=size;MEMSTATS_DATA.pointerToSizeMap[ptr]=size;return ptr});var hookedFree=(function(ptr){if(ptr){MEMSTATS.heapUsed-=MEMSTATS_DATA.getSizeOfPointer(ptr)||0;delete MEMSTATS_DATA.pointerToSizeMap[ptr]}return origFree(ptr)});Module._malloc=hookedMalloc;Module._free=hookedFree;_malloc=hookedMalloc;_free=hookedFree;var setInnerMalloc,setInnerFree;if(setInnerMalloc){setInnerMalloc(hookedMalloc);setInnerFree(hookedFree)}return module.exports});if(typeof module!=="undefined"){module.exports=C_MINISAT}





return C_MINISAT;
})();
function timetableOptionResources_(job,option){
  return job.variants?.[option]?.resources||job.resources;
}

function timetableOptionStart_(job,option){
  return job.variants?.[option]?.start??option;
}

function timetableDailyWeight_(job,resource){
  return resource.startsWith('core-day|')?1:job.length;
}

function timetableMiniSatFactory_(heapBytes){
  const core=timetableMiniSatCore_(heapBytes);
  core._createTheSolver();
  let variables=0;
  return {
    addClause(literals){
      const highest=literals.reduce((maximum,literal)=>Math.max(maximum,Math.abs(literal)),variables);
      if(highest>variables){core._ensureVar(highest);variables=highest;}
      const stack=core.Runtime.stackSave();
      try{
        const address=core.allocate((literals.length+1)*4,'i32',core.ALLOC_STACK);
        for(const [index,literal] of literals.entries())core.setValue(address+index*4,literal,'i32');
        core.setValue(address+literals.length*4,0,'i32');
        return Boolean(core._addClause(address));
      }finally{core.Runtime.stackRestore(stack);}
    },
    solve(){
      if(!core._solve())return null;
      const address=core._getSolution();
      return Array.from({length:core._getNumVars()+1},(_,index)=>index>0&&core.getValue(address+index-1,'i8')===0);
    }
  };
}

function timetableCpSat_(jobs,slots,limits,caps){
  const properties=PropertiesService.getScriptProperties();
  const endpoint=properties.getProperty('TIMETABLE_STAGING_SOLVER_URL');
  const token=properties.getProperty('TIMETABLE_STAGING_SOLVER_TOKEN');
  if(!endpoint||!/^https:\/\/[^\s]+$/.test(endpoint)||!token)
    return {searchFailed:'The staging CP-SAT service is not configured.'};
  // The solver needs constraint keys, not teacher names or record metadata.
  const keys=new Map();
  const key=value=>{
    if(!keys.has(value)){
      const prefix=value.startsWith('core-day|')?'core-day|':
        value.includes('|group:')?'constraint|group:':'constraint|';
      keys.set(value,prefix+keys.size);
    }
    return keys.get(value);
  };
  const payload={jobs:jobs.map(job=>({
    ...{length:job.length,side:job.side,locked:job.locked,original:job.original,rotationKey:key(job.rotationKey)},
    rows:job.rows.map(row=>({type:row.type,title:key(row.title),rotationTerm:row.rotationTerm,
      groups:row.groups.map(key),teachers:row.teachers.map(key)})),
    teachers:job.teachers.map(key),resources:job.resources.map(key),options:job.options,
    variants:job.variants.map(variant=>({...variant,rooms:variant.rooms.map(room=>room&&key(room)),
      resources:variant.resources.map(key)})),cappedLoads:[...job.cappedLoads]
  })),slots,limits:[...limits].map(([teacher,days])=>[key(teacher),[...days].map(([day,max])=>[day,Number.isFinite(max)?max:slots.length])]),caps};
  const response=UrlFetchApp.fetch(endpoint,{method:'post',contentType:'application/json',
    headers:{Authorization:'Bearer '+token},payload:JSON.stringify(payload),muteHttpExceptions:true,followRedirects:false});
  if(response.getResponseCode()!==200)return {searchFailed:'The staging CP-SAT service could not complete the request.'};
  const result=JSON.parse(response.getContentText());
  if(result.status==='INFEASIBLE')return {infeasible:true};
  if(!['OPTIMAL','FEASIBLE'].includes(result.status))return {searchFailed:'CP-SAT found no complete timetable within its search limit.'};
  if(!Array.isArray(result.assignment)||result.assignment.length!==jobs.length)
    throw Error('CP-SAT returned an invalid lesson count.');
  return {assignment:result.assignment};
}

function timetableMatchRooms_(placements,deadline){
  const claims=new Map();
  const links=placements.map(()=>new Set());
  for(const [index,placement] of placements.entries()){
    for(const key of new Set(placement.choices.flatMap(choice=>choice.claims))){
      if(!claims.has(key))claims.set(key,[]);
      for(const other of claims.get(key)){links[index].add(other);links[other].add(index);}
      claims.get(key).push(index);
    }
  }
  const assigned=[], visited=new Set();
  for(const root of links.keys()){
    if(visited.has(root))continue;
    const component=[root], occupied=new Set();
    visited.add(root);
    for(const index of component)for(const other of links[index])if(!visited.has(other)){
      component.push(other);
      visited.add(other);
    }
    const match=remaining=>{
      if(Date.now()>=deadline)return null;
      if(!remaining.length)return true;
      let next, available;
      for(const index of remaining){
        const choices=placements[index].choices.filter(choice=>choice.claims.every(key=>!occupied.has(key)));
        if(!choices.length)return false;
        if(!available||choices.length<available.length){next=index;available=choices;}
      }
      const rest=remaining.filter(index=>index!==next);
      for(const choice of available){
        choice.claims.forEach(key=>occupied.add(key));
        assigned[next]=choice.option;
        const result=match(rest);
        if(result!==false)return result;
        choice.claims.forEach(key=>occupied.delete(key));
      }
      return false;
    };
    const matched=match(component);
    if(matched===null)return {timedOut:true};
    if(!matched)return {conflict:component.map(index=>placements[index].literal)};
  }
  return {assigned};
}

function timetableSolveExactly_(jobs,slots,limits,createSolver,coverageCell=null,maxMoved=null,caps={},maxUnplaced=null,grouped=false){
  const originalJobs=jobs;
  const members=grouped?new Map():null;
  const optionKey=(job,index)=>{
    const variant=job.variants[index];
    return JSON.stringify([variant.start,variant.rooms,[...variant.resources].sort()]);
  };
  if(grouped){
    for(const [index,job] of jobs.entries()){
      const choices=new Map(job.options.flatMap((span,option)=>span?[[optionKey(job,option),option]]:[]));
      const signature=JSON.stringify([job.rows.map(row=>[row.type,row.title,row.rotationTerm,row.groups,row.teachers]),
        job.length,job.side,job.rotationKey,[...job.teachers].sort(),[...job.cappedLoads].sort(),
        [...choices.keys()].sort(),job.locked?index:null]);
      if(!members.has(signature))members.set(signature,[]);
      members.get(signature).push({index,choices});
    }
    jobs=[...members.values()].map(group=>{
      const job=jobs[group[0].index], byStart=new Map();
      for(const option of group[0].choices.values()){
        const start=job.variants[option].start;
        if(!byStart.has(start))byStart.set(start,[]);
        byStart.get(start).push(option);
      }
      const roomChoices=[...byStart.values()];
      const representatives=roomChoices.map(options=>options[0]);
      return {...job,requiredCount:group.length,group,roomChoices,
        options:representatives.map(option=>job.options[option]),
        variants:representatives.map((option,index)=>{
          const variant=job.variants[option];
          return {...variant,resources:variant.resources.filter(resource=>
            roomChoices[index].every(other=>job.variants[other].resources.includes(resource)))};
        })};
    });
  }
  const solver=createSolver();
  const fixedLiteral=1;
  let variable=fixedLiteral, contradiction=false;
  let source='';
  solver.addClause([fixedLiteral],source);
  const add=clause=>{
    if(contradiction||clause.includes(fixedLiteral))return;
    if(!solver.addClause(clause.filter(literal=>literal!==-fixedLiteral),source))contradiction=true;
  };
  const atMost=(items,limit)=>{
    limit-=items.reduce((sum,[literal,weight])=>sum+(literal===fixedLiteral?weight:0),0);
    if(limit<0){add([]);return;}
    items=items.filter(([literal])=>Math.abs(literal)!==fixedLiteral);
    if(items.length&&items.every(([,weight])=>weight===2)){
      items=items.map(([literal])=>[literal,1]);limit=Math.floor(limit/2);
    }
    if(limit===Infinity||items.reduce((sum,item)=>sum+item[1],0)<=limit)return;
    if(limit===0){items.forEach(([literal])=>add([-literal]));return;}
    if(limit===1&&items.length<=6&&items.every(([,weight])=>weight===1)){
      for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)add([-items[i][0],-items[j][0]]);
      return;
    }
    let prior=[];
    for(const [literal,weight] of items){
      if(weight>limit){add([-literal]);continue;}
      const next=Array.from({length:Math.min(limit,prior.length+weight)},()=>++variable);
      for(let i=0;i<prior.length;i++){
        add([-prior[i],next[i]]);
        if(i+weight>=limit)add([-literal,-prior[i]]);
        else add([-literal,-prior[i],next[i+weight]]);
      }
      add([-literal,next[weight-1]]);
      for(let i=1;i<next.length;i++)add([-next[i],next[i-1]]);
      prior=next;
    }
  };
  const occupied=new Map(), daily=new Map(), rotations=new Map(), ordered=new Map(), requiredPeriods=new Map(), capped=new Map();
  const roomDemand=new Map();
  const append=(map,key,value)=>{
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(value);
  };
  const either=literals=>{
    if(literals.includes(fixedLiteral))return fixedLiteral;
    if(literals.length===1)return literals[0];
    const combined=++variable;
    for(const literal of literals)add([-literal,combined]);
    add([-combined,...literals]);
    return combined;
  };
  const exactCount=(literals,count)=>{
    if(literals.length<count){add([]);return;}
    if(literals.length===count){literals.forEach(literal=>add([literal]));return;}
    let prior=[];
    for(const literal of literals){
      const next=Array.from({length:Math.min(count,prior.length+1)},()=>++variable);
      for(const [i,threshold] of next.entries()){
        const previous=prior[i], lower=i===0?fixedLiteral:prior[i-1];
        add([-threshold,...(previous?[previous]:[]),literal]);
        add([-threshold,...(previous?[previous]:[]),lower]);
        if(previous)add([-previous,threshold]);
        add([-literal,-lower,threshold]);
      }
      if(prior.length===count)add([-literal,-prior[count-1]]);
      prior=next;
    }
    add([prior[count-1]]);
  };
  const all=jobs.map(job=>{
    source='Lesson · '+job.rows.map(row=>row.title+' '+row.groups.join(' ')).join(' / ');
    if(!job.maySkip)for(const resource of job.resources)
      requiredPeriods.set(resource,(requiredPeriods.get(resource)||0)+job.length*(job.requiredCount||1));
    const starts=new Map(), days=new Map(), startLiterals=[];
    const singleton=coverageCell===null&&!job.maySkip&&job.options.filter(Boolean).length===1;
    const choices=job.options.map((cells,option)=>{
      if(!cells||coverageCell!==null&&!cells.includes(coverageCell))return null;
      const literal=singleton?fixedLiteral:++variable, start=timetableOptionStart_(job,option);
      append(starts,start,literal);
      for(const cell of cells)for(const resource of timetableOptionResources_(job,option)){
        if(!job.resources.includes(resource))append(occupied,cell+'|'+resource,[literal,1]);
      }
      return literal;
    });
    for(const [start,variants] of starts){
      const literal=either(variants), option=job.options.findIndex((cells,index)=>
        cells&&timetableOptionStart_(job,index)===start);
      startLiterals.push([start,literal]);
      if(coverageCell===null&&job.options[option].some(cell=>slots[cell].start==='p8')){
        for(const [key,weight] of job.cappedLoads||[])append(capped,key,[literal,weight]);
      }
      for(const cell of job.options[option])for(const resource of job.resources)
        append(occupied,cell+'|'+resource,[literal,1]);
      append(days,slots[start].day,literal);
      if(grouped&&variants.length>1)atMost(variants.map(value=>[value,1]),1);
      if(grouped){
        const original=originalJobs[job.group[0].index];
        for(const [member,row] of original.rows.entries()){
          const acceptable=new Set(job.roomChoices[option].map(choice=>original.variants[choice].rooms[member]));
          if(acceptable.has('')||acceptable.has(undefined)||acceptable.has('gym-published'))continue;
          for(const cell of job.options[option])
            append(roomDemand,row.rotationTerm+'|'+cell,{literal,acceptable});
        }
      }
      if(job.side!==null){
        const key=job.rotationKey+':'+start;
        if(!rotations.has(key))rotations.set(key,[[],[]]);
        rotations.get(key)[job.side].push(literal);
      }
    }
    for(const [day,startsOnDay] of days){
      if(!job.teachers.length)continue;
      const literals=grouped&&job.requiredCount>1?startsOnDay:[either(startsOnDay)];
      for(const teacher of job.teachers)for(const literal of literals)
        append(daily,teacher+'|'+day,[literal,timetableDailyWeight_(job,teacher)]);
    }
    if(!grouped&&!job.locked&&!job.maySkip&&coverageCell===null){
      const signature=JSON.stringify([job.rows.map(row=>[row.title,row.rotationTerm,row.groups,row.teachers,row.roomId]),
        job.length,job.side,job.variants.flatMap((variant,index)=>job.options[index]?[[variant.start,variant.resources]]:[])]);
      if(ordered.has(signature)){
        const prior=ordered.get(signature);
        for(const [start,literal] of startLiterals)add([-literal,...prior.filter(([earlier])=>earlier<start).map(([,value])=>value)]);
      }
      ordered.set(signature,startLiterals);
    }
    return choices;
  });
  const skipped=[];
  for(const [index,options] of all.entries()){
    source='Place · '+jobs[index].rows.map(row=>row.title+' '+row.groups.join(' ')).join(' / ');
    const literals=options.filter(Boolean);
    if(jobs[index].maySkip){
      const skip=++variable;literals.push(skip);
      skipped.push([skip,jobs[index].weight]);
    }
    const required=jobs[index].requiredCount||1;
    if(required>1)exactCount(literals,required);
    else{
      if(coverageCell===null||jobs[index].locked&&literals.length)add(literals);
      atMost(literals.map(literal=>[literal,1]),1);
    }
  }
  if(skipped.length)atMost(skipped,maxUnplaced);
  if(maxMoved!=null&&coverageCell===null){
    const retained=jobs.flatMap((job,index)=>!job.locked&&job.original>=0?[[all[index][job.original],1]]:[]);
    const available=retained.filter(([literal])=>literal);
    const budget=maxMoved-(retained.length-available.length);
    if(budget<0)add([]);else atMost(available.map(([literal,weight])=>[-literal,weight]),budget);
  }
  for(const [key,load] of capped)atMost(load,caps[key.split('|')[1]]*2);
  const resourceSlots=new Map();
  for(const key of occupied.keys())append(resourceSlots,key.slice(key.indexOf('|')+1),key);
  for(const [key,occupants] of occupied){
    const resource=key.slice(key.indexOf('|')+1);
    source='Use at most once · '+key;
    atMost(occupants,1);
    source='Fill required period · '+key;
    if(coverageCell===null){
      if(requiredPeriods.get(resource)===resourceSlots.get(resource).length)add(occupants.map(([literal])=>literal));
    }else if(key.startsWith(coverageCell+'|')&&resource.includes('|group:')&&requiredPeriods.get(resource)===slots.length){
      add(occupants.map(([literal])=>literal));
    }
  }
  if(coverageCell!==null)for(const [resource,periods] of requiredPeriods){
    if(periods===slots.length&&resource.includes('|group:')&&!occupied.has(coverageCell+'|'+resource))add([]);
  }
  const coreBlocks=new Map();
  for(const job of jobs)if(!job.maySkip)for(const resource of job.teachers)if(resource.startsWith('core-day|'))
    coreBlocks.set(resource,(coreBlocks.get(resource)||0)+(job.requiredCount||1));
  const dayCount=new Set(slots.map(slot=>slot.day)).size;
  for(const [key,load] of daily){
    source='Daily teaching limit · '+key;
    const separator=key.lastIndexOf('|');
    const resource=key.slice(0,separator);
    atMost(load,limits.get(resource).get(Number(key.slice(separator+1))));
    if(coverageCell===null&&coreBlocks.get(resource)===dayCount)add(load.map(([literal])=>literal));
  }
  for(const [key,[left,right]] of rotations){
    source='Straight swap · '+key;
    left.forEach(literal=>add([-literal,...right]));
    right.forEach(literal=>add([-literal,...left]));
  }
  if(grouped){
    const byStart=new Map();
    for(const [key,[left]] of rotations)for(const literal of left)append(byStart,key.slice(key.lastIndexOf(':')+1),[literal,1]);
    for(const load of byStart.values())atMost(load,1);
    // Every set of rooms must have enough space for the lessons confined to it.
    // These cuts expose small room bottlenecks before the first complete time assignment.
    for(const demand of roomDemand.values()){
      const sets=new Map();
      const remember=set=>sets.set(JSON.stringify([...set].sort()),set);
      for(const {acceptable} of demand)if(acceptable.size>1)remember(acceptable);
      const original=[...sets.values()];
      for(const left of original)for(const right of original){
        if(left!==right&&[...left].some(room=>right.has(room)))remember(new Set([...left,...right]));
      }
      for(const rooms of sets.values()){
        const loads=new Map();
        for(const {literal,acceptable} of demand)if([...acceptable].every(room=>rooms.has(room)))
          loads.set(literal,(loads.get(literal)||0)+1);
        source='Simultaneous room capacity';
        atMost([...loads],rooms.size);
      }
    }
  }
  if(grouped){
    const deadline=Date.now()+240000;
    while(!contradiction&&Date.now()<deadline){
      const solution=solver.solve();
      if(!solution)break;
      const placements=all.flatMap((choices,index)=>{
        const job=jobs[index], original=originalJobs[job.group[0].index];
        const selected=choices.flatMap((literal,option)=>literal&&solution[literal]?[{literal,option}]:[]);
        if(selected.length!==job.group.length)throw Error('The grouped solver returned the wrong number of lesson placements.');
        return selected.map(({literal,option},offset)=>({
          literal, member:job.group[offset],
          choices:job.roomChoices[option].map(variant=>({
            option:optionKey(original,variant),
            claims:original.variants[variant].resources.filter(resource=>resource.includes('|room:')||resource.startsWith('room:'))
              .flatMap(resource=>job.options[option].map(cell=>cell+'|'+resource))
          }))
        }));
      });
      const match=timetableMatchRooms_(placements,deadline);
      if(match.timedOut)break;
      if(match.assigned){
        const assignment=Array(originalJobs.length).fill(-1);
        placements.forEach(({member},index)=>{assignment[member.index]=member.choices.get(match.assigned[index]);});
        return {assignment};
      }
      source='Room conflict in selected periods';
      add([...new Set(match.conflict)].map(literal=>-literal));
    }
    return {searchFailed:true};
  }
  if(contradiction)return {infeasible:true,witness:solver.explain?.()};
  const solution=solver.solve();
  if(!solution)return {infeasible:true,witness:solver.explain?.()};
  return coverageCell===null?{assignment:all.map(options=>options.findIndex(literal=>literal&&solution[literal]))}:{infeasible:false};
}

function timetableCoverageConflict_(jobs,slots,limits,rawOptions){
  const occupiedByMeetings=new Map();
  for(const job of jobs)if(job.locked&&job.rows.some(row=>row.type!=='class')){
    for(const cell of job.options[job.original]||[]){
      if(!occupiedByMeetings.has(cell))occupiedByMeetings.set(cell,[]);
      occupiedByMeetings.get(cell).push(job);
    }
  }
  const candidates=[...occupiedByMeetings].sort(([a],[b])=>a-b);
  const smallSolver=()=>timetableMiniSatFactory_(64*1024*1024);
  for(const [cell,meetings] of candidates){
    if(!timetableSolveExactly_(jobs,slots,limits,smallSolver,cell).infeasible)continue;
    let necessary=[...meetings];
    for(const meeting of meetings){
      const remaining=necessary.filter(job=>job!==meeting);
      const sample=jobs.flatMap((job,index)=>meetings.includes(job)&&!remaining.includes(job)?[]:
        [{...job,options:rawOptions[index]}]);
      const {eligible,bottleneck}=timetablePlacementModel_(sample,slots);
      if(bottleneck)continue;
      sample.forEach((job,index)=>{job.options=eligible[index];});
      if(timetableSolveExactly_(sample,slots,limits,smallSolver,cell).infeasible)necessary=remaining;
    }
    return {slot:slots[cell],meetings:necessary.flatMap(job=>job.rows)};
  }
  return null;
}

function timetablePlacementModel_(jobs,slots){
  const fixed=slots.map(()=>new Set());
  for(const job of jobs.filter(job=>job.locked)){
    const cells=job.options[job.original];
    if(!cells)return {bottleneck:{kind:'locked-slot',lessons:job.rows}};
    for(const cell of cells)for(const resource of timetableOptionResources_(job,job.original)){
      if(fixed[cell].has(resource))return {bottleneck:{kind:'locked-conflict',resource,lessons:job.rows}};
      fixed[cell].add(resource);
    }
  }
  const domains=jobs.map(job=>job.options.map((span,option)=>span&&(job.locked||
    span.every(cell=>timetableOptionResources_(job,option).every(resource=>!fixed[cell].has(resource))))?span:null));
  const rotations=[[],[]];
  jobs.forEach((job,index)=>{if(job.side!==null)rotations[job.side].push(index);});
  const rotationOptions=[new Map(),new Map()];
  for(const side of [0,1])for(const index of rotations[side]){
    const job=jobs[index];
    for(const [option,span] of domains[index].entries())if(span){
      const key=(job.rotationKey??job.length)+':'+timetableOptionStart_(job,option);
      if(!rotationOptions[side].has(key))rotationOptions[side].set(key,[]);
      rotationOptions[side].get(key).push(timetableOptionResources_(job,option));
    }
  }
  const eligible=domains.map((options,index)=>options.map((span,slot)=>{
    const job=jobs[index];
    if(!span||job.side===null)return span;
    const resources=new Set(timetableOptionResources_(job,slot));
    const key=(job.rotationKey??job.length)+':'+timetableOptionStart_(job,slot);
    return rotationOptions[1-job.side].get(key)?.some(peer=>peer.every(resource=>!resources.has(resource)))?span:null;
  }));
  const byResource=new Map();
  for(const [index,job] of jobs.entries()){
    if(job.maySkip)continue;
    const cells=[...new Set(eligible[index].filter(Boolean).flat())];
    if(!cells.length)return {bottleneck:{kind:'no-slot',lessons:job.rows}};
    if(job.locked)continue;
    const mandatory=timetableOptionResources_(job,eligible[index].findIndex(Boolean))
      .filter(resource=>eligible[index].every((span,option)=>!span||timetableOptionResources_(job,option).includes(resource)));
    for(const resource of mandatory){
      if(!byResource.has(resource))byResource.set(resource,[]);
      for(let period=0;period<job.length;period++)byResource.get(resource).push({index,cells});
    }
  }
  for(const [resource,periods] of byResource){
    const owner=new Int32Array(slots.length).fill(-1);
    const order=periods.map((_,index)=>index).sort((a,b)=>periods[a].cells.length-periods[b].cells.length||a-b);
    for(const index of order){
      const checked=new Set(), demand=new Set();
      function augment(period){
        demand.add(period);
        for(const cell of periods[period].cells){
          if(checked.has(cell))continue;
          checked.add(cell);
          if(owner[cell]===-1||augment(owner[cell])){
            owner[cell]=period;
            return true;
          }
        }
        return false;
      }
      if(!augment(index))return {bottleneck:{kind:'capacity',resource,required:demand.size,available:checked.size,
        lessons:[...new Set([...demand].map(period=>periods[period].index))].flatMap(job=>jobs[job].rows),
        slots:[...checked].sort((a,b)=>a-b).map(cell=>slots[cell])}};
    }
  }
  return {eligible};
}

function repairTimetableBlocks_(result, roomBlocks, parallel=null, checkOnly=false, alignTerms=false, preferExisting=false) {
  const {setup,entries}=result, rules=setup.rules||[], placed=new Map();
  const staticKinds=new Set(['slot','avoid-slot','before-break','through-after-break','after-break',
    'avoid-final','straddle-break','early-day','midday','late-day','room']);
  const hardRules=items=>items.filter(rule=>rule.mode==='required'||rule.mode==='locked');
  const unsupported=items=>hardRules(items).filter(rule=>
    (!staticKinds.has(rule.kind)&&!['pattern','daily-teaching','weekly-work','weekly-contact'].includes(rule.kind))||
    (rule.kind==='daily-teaching'&&(rule.grade||rule.group||rule.subject)));
  const unavailable=(parallel?Object.entries(parallel):[['', {rules}]]).flatMap(([term,context])=>
    unsupported(context.rules).map(rule=>(term==='second'?'Second term':term==='first'?'First term':'Current term')+
      ' · This build cannot enforce '+timetableRuleLabel_(rule)+'. Review it in Timetable Setup.'));
  if(unavailable.length)return parallel?{...result,unsupportedRules:[...new Set(unavailable)]}:result;
  const hard=hardRules(rules);
  const days=new Map(setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day)]));
  const slots=[...days].flatMap(([day,periods])=>periods.map((slot,index)=>({day,start:slot.id,index})));
  const slotIndex=new Map(slots.map((slot,index)=>[slot.day+':'+slot.start,index]));
  const leaders=new Set(setup.contactLeaders||[]), daily=hard.filter(rule=>rule.kind==='daily-teaching');
  const context=entry=>parallel?.[entry.rotationTerm]||{setup,rules,roomBlocks};
  const scope=(entry,key)=>parallel?entry.rotationTerm+'|'+key:key;
  const grouped=new Map();
  const slotOrder=[...slots.entries()];
  let searchSeed=parallel?.first.searchSeed||0;
  if(searchSeed){
    for(let index=slotOrder.length-1;index>0;index--){
      searchSeed=(Math.imul(searchSeed,1664525)+1013904223)>>>0;
      const other=searchSeed%(index+1);
      [slotOrder[index],slotOrder[other]]=[slotOrder[other],slotOrder[index]];
    }
  }
  for(const entry of entries){
    const key=parallel?entry.rotationBlock:entry.linkId?'link:'+entry.linkId:'entry:'+entry.id;
    if(!grouped.has(key))grouped.set(key,[]);
    grouped.get(key).push(entry);
  }
  const jobs=[];
  const avoidedOpenings=parallel?.first.avoidedOpenings||[];
  const coreStaff=new Set(parallel?.first.handleBuild?entries.filter(row=>row.type==='class'&&
    timetableCore_(row.title,context(row).setup.coreSubjects)).flatMap(row=>
    row.teachers.map(name=>scope(row,scheduleTeacherKey_(name)))):[]);
  for(const rows of grouped.values()){
    const first=rows[0], locked=rows.some(row=>row.locked||row.type!=='class'&&!row.movableCommitment);
    if(rows.some(row=>row.length!==first.length||row.day!==first.day||row.start!==first.start))
      return parallel?{...result,unsupportedRules:['A linked block has inconsistent lengths or starting positions. Review its link in Classes.']}:result;
    const resources=rows.flatMap(row=>scheduleResources_(row).map(key=>scope(row,key)));
    const duplicate=resources.find((resource,index)=>resources.indexOf(resource)!==index);
    if(duplicate)return parallel?{...result,bottleneck:{kind:'linked-resource',resource:duplicate,lessons:rows}}:result;
    const roomOptions=rows.map(row=>locked||row.type!=='class'?[row.roomId||'']:
      context(row).roomChoices?.get(row.rotationId)||[row.roomId||'']);
    const corePatternRows=rows.filter(row=>context(row).coreDailyPattern&&row.type==='class'&&
      timetableCore_(row.title,context(row).setup.coreSubjects));
    const teachers=[...new Set([...rows.filter(row=>row.type==='class').flatMap(row=>row.teachers.map(name=>scope(row,scheduleTeacherKey_(name)))),
      ...corePatternRows.map(row=>'core-day|'+scope(row,timetablePolicyClassKey_(row)))])];
    const must=rows.map(row=>context(row).rules.filter(rule=>staticKinds.has(rule.kind)&&
      (rule.mode==='required'||rule.mode==='locked')&&timetableRuleMatches_(rule,row)));
    const preferred=rows.map(row=>context(row).rules.filter(rule=>rule.mode==='preferred'&&staticKinds.has(rule.kind)&&
      timetableRuleMatches_(rule,row)));
    const side=first.rotationSide??null, length=first.length;
    const rotationKey=length+':'+(first.rotationTeacherPair||'');
    if(side!==null)resources.push('rotation:'+rotationKey+':'+side);
    const originalStart=slotIndex.get(first.day+':'+first.start)??-1;
    const variants=[], options=[], costs=[];
    let original=-1;
    const allowBreak=rows.every(row=>timetableAllowsBreak_(context(row).rules,row));
    for(const [start,slot] of slotOrder){
      if(locked&&start!==originalStart)continue;
      if(!locked&&side!==null&&avoidedOpenings.some(opening=>opening.day===slot.day&&opening.start===slot.start&&
        rows.some(row=>row.rotationTerm==='first'&&row.groups.includes(opening.group))))continue;
      const periods=days.get(slot.day), span=scheduleSpan_(periods,slot.start,length,allowBreak);
      if(!span.length)continue;
      if(corePatternRows.length&&length===2&&span[0].run===span[1].run)continue;
      if(rows.some(row=>row.movableCommitment?.allowedDays&&!row.movableCommitment.allowedDays.includes(slot.day)))continue;
      if(rows.some(row=>row.movableCommitment&&slot.day===row.movableCommitment.day&&
        span.some(period=>row.movableCommitment.slots.includes(period.id))))continue;
      const valid=rows.map((row,i)=>roomOptions[i].flatMap(roomId=>{
        const next={...row,roomId}, local=context(row);
        if(span.some(period=>local.roomBlocks.get(roomId)?.has(slot.day+':'+period.id))||
          must[i].some(rule=>timetableRuleCost_(rule,next,slot.day,periods,span,placed,local.setup)))return [];
        const earlyCost=row.movableCommitment?span.reduce((sum,period)=>sum+Math.max(0,2-period.run),0):0;
        const chess={'English':50,'Maths':45,'Maths Essential':45,'Maths Enriched':45,'Science':35,'Arabic':30};
        const lateCoreCost=(local.handleBuild||local.classesFirst)&&row.type==='class'&&timetableCore_(row.title,local.setup.coreSubjects)?
          span.reduce((sum,period)=>sum+(chess[row.title]||30)*(period.run>=2?3:period.run),0):0;
        return [{next,cost:preferred[i].reduce((sum,rule)=>sum+
          rule.weight*timetableRuleCost_(rule,next,slot.day,periods,span,placed,local.setup),0)+earlyCost+lateCoreCost+(roomId===(row.roomId||'')?0:0.25)}];
      }));
      const cells=span.map(period=>slotIndex.get(slot.day+':'+period.id));
      const chosen=[];
      function addRooms(index,cost){
        if(index===rows.length){
          const rooms=[...new Set(chosen.filter(row=>row.roomId&&row.roomId!=='gym-published')
            .map(row=>scope(row,'room:'+row.roomId)))];
          if(start===originalStart&&chosen.every((row,i)=>row.roomId===(rows[i].roomId||'')))original=options.length;
          variants.push({start,rooms:chosen.map(row=>row.roomId),resources:[...resources,...rooms]});
          options.push(cells);costs.push(cost);
          return;
        }
        for(const option of valid[index]){
          if(chosen.some(row=>row.rotationTerm===option.next.rotationTerm&&scheduleRoomConflict_(row,option.next)))continue;
          chosen.push(option.next);addRooms(index+1,cost+option.cost);chosen.pop();
        }
      }
      addRooms(0,0);
    }
    if(!parallel&&!options.length)return result;
    const cappedLoads=new Map();
    for(const row of rows){
      const subject=/^Maths (Essential|Enriched)$/.test(row.title)?'Maths':row.title;
      if(row.type!=='class'||parallel?.first.p08Caps?.[subject]==null)continue;
      const key=row.rotationTerm+'|'+subject;
      const weight=new Set(scheduleResources_(row).filter(resource=>/^group:grade /i.test(resource))).size;
      cappedLoads.set(key,(cappedLoads.get(key)||0)+weight);
    }
    const rotation=side!==null||rows.some(row=>row.type==='class'&&/^(Drama|Music)$/.test(row.title));
    const chess={'English':50,'Maths':45,'Maths Essential':45,'Maths Enriched':45,'Science':35,'Arabic':30};
    const priority=Math.max(0,...rows.map(row=>chess[row.title]||0));
    const layer=rows.some(row=>row.type==='class'&&timetableCore_(row.title,context(row).setup.coreSubjects))?0:
      rotation&&rows.some(row=>row.teachers.some(name=>coreStaff.has(scope(row,scheduleTeacherKey_(name)))))?1:
      rotation?2:rows.some(row=>row.type!=='class'&&row.teachers.length>1)?3:
      rows.some(row=>row.type==='class')?4:5;
    jobs.push({rows,locked,original,options,costs,teachers,length,weight:rows.length*length,side,rotationKey,resources,variants,cappedLoads,layer,priority});
  }
  const backtracks=[];
  let opening=[],openingSearch;
  const layerTrace=[];
  if(parallel?.first.handleBuild){
    for(const job of jobs)job.openingOrder=searchSeed=(Math.imul(searchSeed,1664525)+1013904223)>>>0;
    jobs.sort((a,b)=>Number(b.locked)-Number(a.locked)||a.layer-b.layer||
      (a.layer===0?b.priority-a.priority||b.length-a.length:0)||a.openingOrder-b.openingOrder);
  }
  const rawOptions=parallel?jobs.map(job=>job.options):null;
  if(parallel){
    const {bottleneck,eligible}=timetablePlacementModel_(jobs,slots);
    if(bottleneck)return {...result,bottleneck};
    for(const [index,job] of jobs.entries())job.options=eligible[index];
  }
  if(checkOnly)return {...result,preflight:{blocks:jobs.length,
    tightBlocks:jobs.filter(job=>!job.locked).map(job=>({
      lesson:job.rows[0].title,group:job.rows[0].groups.join(', '),
      choices:new Set(job.options.flatMap((span,option)=>span?[timetableOptionStart_(job,option)]:[])).size
    })).sort((a,b)=>a.choices-b.choices).slice(0,12)}};
  const limits=new Map();
  for(const job of jobs)for(const teacher of job.teachers)if(!limits.has(teacher)){
    if(teacher.startsWith('core-day|')){limits.set(teacher,new Map([...days.keys()].map(day=>[day,1])));continue;}
    const [term,name]=parallel?teacher.split('|'):[null,teacher];
    const localRules=parallel?parallel[term].rules.filter(rule=>rule.kind==='daily-teaching'&&['locked','required'].includes(rule.mode)):daily;
    const localLeaders=parallel?new Set(parallel[term].setup.contactLeaders||[]):leaders;
    limits.set(teacher,new Map([...days.keys()].map(day=>[day,Math.min(Infinity,...localRules.filter(rule=>(rule.day==null||rule.day===day)&&
      (!rule.role||(rule.role==='leader')===localLeaders.has(name))&&(!rule.teacher||scheduleTeacherKey_(rule.teacher)===name))
      .map(rule=>rule.amount))])));
  }
  if(parallel?.first.groupedBuild){
    let exact;
    const browser=parallel.first.solverEngine==='minisat-wasm';
    if(browser){
      const model={jobs:jobs.map(job=>({...job,
        rows:job.rows.map(({title,type,rotationTerm,groups,teachers})=>({title,type,rotationTerm,groups,teachers})),
        cappedLoads:[...job.cappedLoads]})),slots,limits:[...limits].map(([teacher,days])=>[teacher,[...days]]),
        caps:parallel.first.p08Caps};
      const digest=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(model)));
      const supplied=parallel.first.browserSolution;
      if(!supplied)return {...result,browserModel:JSON.stringify({...model,digest})};
      if(supplied.digest!==digest||!Array.isArray(supplied.assignment)||supplied.assignment.length!==jobs.length)
        throw Error('The timetable inputs changed. Start a new blank build.');
      exact={assignment:supplied.assignment};
    }
    try{
      if(!browser)exact=parallel.first.solverEngine==='cp-sat'?timetableCpSat_(jobs,slots,limits,parallel.first.p08Caps):
        timetableSolveExactly_(jobs,slots,limits,()=>timetableMiniSatFactory_(256*1024*1024),
        null,null,parallel.first.p08Caps,null,true);
    }catch(error){
      if(!String(error).includes('abort()'))throw error;
      return {...result,searchFailed:'The grouped solver reached its memory limit before finding a complete pair.'};
    }
    if(exact.searchFailed)return {...result,searchFailed:typeof exact.searchFailed==='string'?exact.searchFailed:
      'No complete timetable found within the search limit.'};
    if(!exact.assignment)return {...result,bottleneck:{kind:'exact-infeasible',blocks:jobs.length,lessons:[]}};
    const assigned=new Map();
    jobs.forEach((job,index)=>{
      const choice=exact.assignment[index];
      if(!Number.isInteger(choice)||!job.options[choice]||job.locked&&choice!==job.original)
        throw Error('The solver returned an invalid or unplaced block.');
      const variant=job.variants[choice];
      job.rows.forEach((row,member)=>assigned.set(row.id,{...row,...slots[variant.start],roomId:variant.rooms[member]}));
    });
    return {...result,entries:entries.map(row=>assigned.get(row.id)||row)};
  }
  let exact=null;
  if(parallel&&!preferExisting&&!parallel.first.handleBuild){
    try{exact=timetableSolveExactly_(jobs,slots,limits,timetableMiniSatFactory_,null,parallel.first.maxMoved??null,parallel.first.p08Caps);}
    catch(error){
      if(!String(error).includes('abort()'))throw error;
    }
  }
  if(exact?.infeasible){
    let coverage=null;
    try{coverage=timetableCoverageConflict_(jobs,slots,limits,rawOptions);}
    catch(error){if(!String(error).includes('abort()'))throw error;}
    return {...result,bottleneck:{kind:'exact-infeasible',coverage,blocks:jobs.length,lessons:[]}};
  }
  const owners=slots.map(()=>new Map()), dailyJobs=new Map(), assignment=jobs.map(()=>-1);
  const rotationAt=slots.map(()=>new Map()), unpaired=new Set(), dynamic=jobs.some(job=>job.side!==null);
  const p08Owners=new Map();
  const p08=span=>span?.some(cell=>slots[cell].start==='p8');
  const capFor=key=>parallel.first.p08Caps[key.split('|')[1]]*2;
  const capConflicts=(job,slot,index,conflicts)=>{
    if(!job.cappedLoads.size||!p08(job.options[slot]))return true;
    for(const [key,weight] of job.cappedLoads){
      const occupants=[...(p08Owners.get(key)||[])].filter(owner=>owner!==index&&!conflicts.has(owner));
      let excess=occupants.reduce((total,owner)=>total+jobs[owner].cappedLoads.get(key),weight)-capFor(key);
      for(const owner of occupants){
        if(excess<=0)break;
        if(jobs[owner].locked)continue;
        conflicts.add(owner);excess-=jobs[owner].cappedLoads.get(key);
      }
      if(excess>0)return false;
    }
    return true;
  };
  const capFits=(job,slot)=>{
    if(!job.cappedLoads.size||!p08(job.options[slot]))return true;
    return [...job.cappedLoads].every(([key,weight])=>
      [...(p08Owners.get(key)||[])].reduce((total,owner)=>total+jobs[owner].cappedLoads.get(key),weight)<=capFor(key));
  };
  const counterpart=(job,slot)=>rotationAt[timetableOptionStart_(job,slot)].get(job.rotationKey+':'+(1-job.side));
  const dayJobs=(teacher,day)=>{
    const key=teacher+'|'+day;
    if(!dailyJobs.has(key))dailyJobs.set(key,new Set());
    return dailyJobs.get(key);
  };
  function place(index,next){
    const job=jobs[index], previous=assignment[index];
    if(previous>=0){
      if(job.cappedLoads.size&&p08(job.options[previous]))for(const key of job.cappedLoads.keys())p08Owners.get(key)?.delete(index);
      if(job.side!==null){
        const peer=counterpart(job,previous);
        if(peer!==undefined)unpaired.add(peer);
        unpaired.delete(index);
        rotationAt[timetableOptionStart_(job,previous)].delete(job.rotationKey+':'+job.side);
      }
      for(const cell of job.options[previous])for(const resource of timetableOptionResources_(job,previous))owners[cell].delete(resource);
      for(const teacher of job.teachers)dayJobs(teacher,slots[timetableOptionStart_(job,previous)].day).delete(index);
    }
    assignment[index]=next;
    if(next>=0){
      if(job.cappedLoads.size&&p08(job.options[next]))for(const key of job.cappedLoads.keys()){
        if(!p08Owners.has(key))p08Owners.set(key,new Set());
        p08Owners.get(key).add(index);
      }
      if(job.side!==null){
        const peer=counterpart(job,next);
        if(peer===undefined)unpaired.add(index);
        else unpaired.delete(peer);
        rotationAt[timetableOptionStart_(job,next)].set(job.rotationKey+':'+job.side,index);
      }
      for(const cell of job.options[next])for(const resource of timetableOptionResources_(job,next))owners[cell].set(resource,index);
      for(const teacher of job.teachers)dayJobs(teacher,slots[timetableOptionStart_(job,next)].day).add(index);
    }
  }
  const initial=[...jobs.entries()];
  if(parallel)initial.sort(([,a],[,b])=>Number(b.locked)-Number(a.locked));
  const dailyFits=(job,slot)=>job.teachers.every(teacher=>{
    const day=slots[timetableOptionStart_(job,slot)].day;
    const load=[...dayJobs(teacher,day)].reduce((count,owner)=>count+timetableDailyWeight_(jobs[owner],teacher),timetableDailyWeight_(job,teacher));
    return load<=limits.get(teacher).get(day);
  });
  if(parallel?.first.witnessOnly){
    const key=row=>JSON.stringify([row.type,row.title,[...row.groups].sort(),row.teachers.map(scheduleTeacherKey_).sort(),row.length]);
    const reference={first:new Map(),second:new Map()};
    for(const term of ['first','second'])for(const row of parallel[term].witnessEntries||[]){
      const id=key(row),list=reference[term].get(id)||[];
      list.push(row);reference[term].set(id,list);
    }
    const missing=[];
    const model=jobs.map(job=>{
      const options=job.options.map((span,option)=>{
        if(!span)return null;
        const slot=slots[timetableOptionStart_(job,option)];
        const rooms=job.variants[option].rooms;
        return job.rows.every((row,index)=>(reference[row.rotationTerm].get(key(row))||[]).some(entry=>
          entry.day===slot.day&&entry.start===slot.start&&(entry.roomId||'')===rooms[index]))?span:null;
      });
      if(!options.some(Boolean))missing.push(job.rows.map(row=>({term:row.rotationTerm,subject:row.title,groups:row.groups,
        saved:(reference[row.rotationTerm].get(key(row))||[]).map(row=>[row.day,row.start,row.roomId])})));
      return {...job,options};
    });
    if(missing.length)return {...result,witness:{passed:false,blocks:jobs.length,unmatched:missing}};
    const checked=timetableSolveExactly_(model,slots,limits,()=>timetableMiniSatFactory_(64*1024*1024),null,null,parallel.first.p08Caps);
    return {...result,witness:{passed:Boolean(checked.assignment),blocks:jobs.length,unmatched:[],
      reason:checked.infeasible?'Saved placements violate a shared slot, workload, pattern or P08 constraint.':''}};
  }
  if(exact?.assignment)exact.assignment.forEach((option,index)=>place(index,option));
  for(const [index,job] of initial)if(!exact&&job.options[job.original]){
    if(job.options[job.original].some(cell=>timetableOptionResources_(job,job.original).some(resource=>owners[cell].has(resource)))){
      if(!parallel||job.locked)return result;
      continue;
    }
    if(parallel&&!dailyFits(job,job.original))continue;
    place(index,job.original);
  }
  const blankBuild=parallel&&jobs.every(job=>job.locked||job.original<0);
  if(blankBuild&&jobs.filter(job=>!job.locked).length<=22){
    const pending=jobs.flatMap((job,index)=>assignment[index]<0?[index]:[]);
    let nodes=0, limitReached=false;
    const open=(job,slot)=>dailyFits(job,slot)&&job.options[slot].every(cell=>
      timetableOptionResources_(job,slot).every(resource=>!owners[cell].has(resource)));
    function search(queue){
      if(!queue.length)return !unpaired.size;
      if(++nodes>12000){limitReached=true;return false;}
      let selected, options;
      for(const index of queue){
        const job=jobs[index], choices=job.options.flatMap((span,slot)=>span&&open(job,slot)?[slot]:[]);
        if(!choices.length)return false;
        if(!options||choices.length<options.length){selected=index;options=choices;}
      }
      const job=jobs[selected], rest=queue.filter(index=>index!==selected);
      options.sort((a,b)=>job.costs[a]-job.costs[b]||a-b);
      for(const slot of options){
        place(selected,slot);
        if(search(rest))return true;
        place(selected,-1);
        if(limitReached)break;
      }
      return false;
    }
    if(!search(pending)&&!limitReached)return {...result,bottleneck:{kind:'exhausted',lessons:pending.flatMap(index=>jobs[index].rows)}};
  }
  if(blankBuild){
    const open=(job,option)=>dailyFits(job,option)&&capFits(job,option)&&job.options[option].every(cell=>
      timetableOptionResources_(job,option).every(resource=>!owners[cell].has(resource)));
    const traceJobs=parallel.first.traceGroup?initial.filter(([,job])=>job.rows.some(row=>
      row.rotationTerm==='first'&&row.title==='English'&&row.groups.includes(parallel.first.traceGroup))):[];
    const availability=()=>new Map(traceJobs.filter(([index])=>assignment[index]<0).map(([index,job])=>[index,
      new Set(job.options.flatMap((span,option)=>span&&open(job,option)?[timetableOptionStart_(job,option)]:[])).size]));
    const commit=(index,option)=>{
      const before=availability();place(index,option);
      for(const [target,count] of availability())if(!count&&before.get(target)>0){
        const chosen=slots[timetableOptionStart_(jobs[index],option)];
        layerTrace.push({layer:jobs[index].layer+1,lesson:jobs[index].rows[0].title,groups:jobs[index].rows[0].groups,
          day:chosen.day,start:chosen.start,remainingBefore:before.get(target)});
      }
    };
    const placeLayer=(layer)=>{
      for(const [index,job] of initial){
        if(job.layer!==layer||assignment[index]>=0||job.side!==null)continue;
        const choices=job.options.flatMap((span,option)=>span&&open(job,option)?[option]:[]);
        choices.sort((a,b)=>job.costs[a]-job.costs[b]||a-b);
        if(choices.length)commit(index,choices[0]);
      }
    };
    const opposing=new Map();
    for(const [index,job] of jobs.entries())if(job.side===1){
      for(const [option,span] of job.options.entries())if(span){
        const key=(job.rotationKey??job.length)+':'+timetableOptionStart_(job,option);
        if(!opposing.has(key))opposing.set(key,[]);
        opposing.get(key).push([index,option]);
      }
    }
    const constrained=job=>new Set(job.options.flatMap((span,option)=>span?[timetableOptionStart_(job,option)]:[])).size;
    const anchors=initial.filter(([index,job])=>job.side===0&&assignment[index]<0)
      .sort(([,a],[,b])=>constrained(a)-constrained(b));
    const placeAnchor=([index,job],dependentOnly=false)=>{
      let bestPair;
      for(const [option,span] of job.options.entries()){
        if(!span||!open(job,option))continue;
        const start=timetableOptionStart_(job,option);
        place(index,option);
        for(const [peer,alternative] of opposing.get(job.rotationKey+':'+start)||[]){
          if(assignment[peer]>=0||!open(jobs[peer],alternative))continue;
          if(dependentOnly&&job.layer!==1&&jobs[peer].layer!==1)continue;
          const score=job.costs[option]+jobs[peer].costs[alternative]+owners[start].size*0.25;
          if(!bestPair||score<bestPair.score)bestPair={option,peer,alternative,score};
        }
        place(index,-1);
      }
      if(bestPair){commit(index,bestPair.option);commit(bestPair.peer,bestPair.alternative);}
    };
    if(parallel.first.handleBuild){
      placeLayer(0);
      anchors.forEach(anchor=>placeAnchor(anchor,true));
      placeLayer(1);
      placeLayer(2);
    }
    anchors.filter(([index])=>assignment[index]<0).forEach(anchor=>placeAnchor(anchor));
    if(parallel.first.handleBuild&&jobs.some((job,index)=>job.side!==null&&assignment[index]<0)){
      const included=initial.filter(([index,job])=>job.side!==null||assignment[index]>=0);
      const rotationModel=included.map(([index,job])=>job.side!==null?job:{...job,locked:true,original:assignment[index],
        options:job.options.map((span,option)=>option===assignment[index]?span:null)});
      const {eligible}=timetablePlacementModel_(rotationModel,slots);
      if(eligible){
        rotationModel.forEach((job,index)=>{job.options=eligible[index];});
        try{
          const optimized=timetableSolveExactly_(rotationModel,slots,limits,()=>timetableMiniSatFactory_(48*1024*1024),
            null,null,parallel.first.p08Caps);
          if(optimized.assignment){
            for(const [index,job] of included)if(job.side!==null)place(index,-1);
            for(const [offset,[index,job]] of included.entries())if(job.side!==null)place(index,optimized.assignment[offset]);
          }
        }catch(error){if(!String(error).includes('abort()'))throw error;}
      }
    }
    if(parallel.first.handleBuild){
      for(const [index,job] of jobs.entries())job.reserved=job.side!==null&&assignment[index]>=0&&
        counterpart(job,assignment[index])!==undefined;
      opening=jobs.flatMap((job,index)=>{
        if(job.side!==0||!job.reserved)return [];
        const option=assignment[index],slot=slots[timetableOptionStart_(job,option)];
        const peer=jobs[counterpart(job,option)];
        return [{day:slot.day,start:slot.start,length:job.length,groups:[job,peer].flatMap(item=>
          item.rows.filter(row=>row.rotationTerm==='first').flatMap(row=>row.groups)).sort()}];
      }).sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start,undefined,{numeric:true})||
        a.groups.join().localeCompare(b.groups.join()));
      if(parallel.first.openingOnly)return {...result,opening};
      placeLayer(3);
      placeLayer(4);
      placeLayer(5);
    }
    const queue=initial.filter(([index])=>assignment[index]<0).map(([index,job])=>({index,job,
      options:job.options.flatMap((span,slot)=>span?[slot]:[])}))
      .sort((a,b)=>a.options.length-b.options.length||b.job.length-a.job.length||b.job.resources.length-a.job.resources.length);
    for(const {index,job,options} of queue){
      const choices=options.filter(slot=>open(job,slot));
      choices.sort((a,b)=>job.costs[a]-job.costs[b]||owners[timetableOptionStart_(job,a)].size-owners[timetableOptionStart_(job,b)].size||a-b);
      if(choices.length)commit(index,choices[0]);
    }
  }
  const missing=new Set(jobs.flatMap((job,index)=>assignment[index]<0?[index]:[]));
  const weight=()=>[...missing].reduce((sum,index)=>sum+jobs[index].weight,0)+
    [...unpaired].reduce((sum,index)=>sum+jobs[index].weight*0.7,0);
  const missedCore=()=>parallel?.first.handleBuild?[...missing].reduce((sum,index)=>
    sum+(jobs[index].layer===0?jobs[index].priority*jobs[index].length:0),0):0;
  let best=[...assignment], bestWeight=weight(), seed=(572031+searchSeed)>>>0;
  let bestCore=missedCore();
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tabu=jobs.map(job=>new Int32Array(job.options.length));
  const searchSteps=parallel?.first.handleBuild?60000:460000;
  for(let step=0;bestWeight&&step<searchSteps;step++){
    if(step%20000===19999){
      jobs.forEach((_,index)=>place(index,-1));
      missing.clear();
      best.forEach((slot,index)=>{place(index,slot);if(slot<0)missing.add(index);});
    }
    const remaining=unpaired.size&&(!missing.size||random()<0.30)?unpaired:missing;
    const index=[...remaining][Math.floor(random()*remaining.size)], job=jobs[index];
    let choice=null;
    for(const [slot,span] of job.options.entries()){
      if(!span||assignment[index]===slot)continue;
      const conflicts=new Set();
      let blocked=false;
      for(const cell of span)for(const resource of timetableOptionResources_(job,slot)){
        const owner=owners[cell].get(resource);
        if(owner!==undefined&&owner!==index)conflicts.add(owner);
      }
      if([...conflicts].some(owner=>jobs[owner].locked||jobs[owner].reserved))continue;
      for(const teacher of job.teachers){
        const day=slots[timetableOptionStart_(job,slot)].day, limit=limits.get(teacher).get(day);
        if(!Number.isFinite(limit))continue;
        const retained=[...dayJobs(teacher,day)].filter(owner=>owner!==index&&!conflicts.has(owner));
        let excess=retained.reduce((sum,owner)=>sum+timetableDailyWeight_(jobs[owner],teacher),timetableDailyWeight_(job,teacher))-limit;
        for(const owner of retained.filter(owner=>!jobs[owner].locked&&!jobs[owner].reserved).sort((a,b)=>jobs[a].weight-jobs[b].weight)){
          if(excess<=0)break;
          conflicts.add(owner);excess-=timetableDailyWeight_(jobs[owner],teacher);
        }
        if(excess>0){blocked=true;break;}
      }
      if(blocked||!capConflicts(job,slot,index,conflicts)||[...conflicts].some(owner=>jobs[owner].reserved))continue;
      const cost=[...conflicts].reduce((sum,owner)=>sum+jobs[owner].weight+
        (parallel?.first.handleBuild&&jobs[owner].layer===0?jobs[owner].priority/100:0),0);
      const noise=step%20000<5000?0.7:step%20000<14000?2.7:6;
      let pairingCost=0;
      if(dynamic){
        const peer=job.side===null?undefined:counterpart(job,slot);
        if(job.side!==null)pairingCost+=peer!==undefined&&!conflicts.has(peer)?-1.5:0.8;
        for(const owner of conflicts){
          const displaced=jobs[owner];
          if(displaced.side===null)continue;
          const mate=counterpart(displaced,assignment[owner]);
          if(mate!==undefined&&!conflicts.has(mate)&&mate!==index&&mate!==peer)pairingCost+=1;
        }
      }
      const score=cost+pairingCost+(slot===job.original?0:0.08)+random()*noise+(tabu[index][slot]>step?2.2:0);
      if(!choice||score<choice.score)choice={slot,conflicts,score};
    }
    if(!choice){if(dynamic)continue;break;}
    for(const owner of choice.conflicts){
      tabu[owner][assignment[owner]]=step+24+Math.floor(random()*44);
      place(owner,-1);missing.add(owner);
    }
    if(assignment[index]>=0)place(index,-1);
    place(index,choice.slot);missing.delete(index);
    const count=weight();
    if(count<bestWeight||count===bestWeight&&missedCore()<bestCore){best=[...assignment];bestWeight=count;bestCore=missedCore();}
  }
  const rotationDiagnostics=[];
  let repairAlternatives;
  if(parallel&&bestWeight){
    jobs.forEach((_,index)=>place(index,-1));
    best.forEach((slot,index)=>place(index,slot));
    function alternatives(index,protectedJobs){
      const job=jobs[index], options=[];
      for(const [slot,span] of job.options.entries()){
        if(!span)continue;
        const conflicts=new Map();
        const add=(owner,resource)=>{
          if(!conflicts.has(owner))conflicts.set(owner,new Set());
          conflicts.get(owner).add(resource);
        };
        for(const cell of span)for(const resource of timetableOptionResources_(job,slot)){
          const owner=owners[cell].get(resource);
          if(owner!==undefined&&owner!==index)add(owner,resource);
        }
        let hard=false;
        const blocked=owner=>jobs[owner].locked||jobs[owner].side!==null||protectedJobs.has(owner);
        for(const teacher of job.teachers){
          const day=slots[timetableOptionStart_(job,slot)].day;
          const retained=[...dayJobs(teacher,day)].filter(owner=>owner!==index&&!conflicts.has(owner));
          let excess=retained.reduce((count,owner)=>count+timetableDailyWeight_(jobs[owner],teacher),timetableDailyWeight_(job,teacher))-limits.get(teacher).get(day);
          for(const owner of retained.filter(owner=>!blocked(owner)).sort((a,b)=>jobs[a].weight-jobs[b].weight)){
            if(excess<=0)break;
            add(owner,teacher+' daily limit');excess-=timetableDailyWeight_(jobs[owner],teacher);
          }
          if(excess>0){hard=true;for(const owner of retained)add(owner,teacher+' daily limit');}
        }
        const capOwners=new Set(conflicts.keys());
        if(!capConflicts(job,slot,index,capOwners))hard=true;
        for(const owner of capOwners)if(!conflicts.has(owner))add(owner,'P08 Subject Cap');
        options.push({slot,conflicts,hard:hard||[...conflicts.keys()].some(blocked)});
      }
      return options.sort((a,b)=>Number(a.hard)-Number(b.hard)||a.conflicts.size-b.conflicts.size||
        (job.rows[0].title==='English'?Number([...b.conflicts.keys()].some(owner=>jobs[owner].rows[0].title==='Arabic'))-
          Number([...a.conflicts.keys()].some(owner=>jobs[owner].rows[0].title==='Arabic')):0)||
        job.costs[a.slot]-job.costs[b.slot]||a.slot-b.slot);
    }
    repairAlternatives=alternatives;
    let nodes=0;
    function insert(queue,protectedJobs,remaining){
      if(!queue.length)return true;
      if(++nodes>2200)return false;
      const [index,...rest]=queue;
      if(assignment[index]>=0)return insert(rest,protectedJobs,remaining);
      for(const option of alternatives(index,protectedJobs).filter(option=>!option.hard&&option.conflicts.size<=remaining).slice(0,9)){
        const displaced=[...option.conflicts.keys()].map(owner=>[owner,assignment[owner]]);
        displaced.forEach(([owner])=>place(owner,-1));
        place(index,option.slot);protectedJobs.add(index);
        if(insert([...rest,...displaced.map(([owner])=>owner)],protectedJobs,remaining-displaced.length))return true;
        protectedJobs.delete(index);place(index,-1);
        displaced.forEach(([owner,slot])=>place(owner,slot));
      }
      return false;
    }
    for(const depth of [2,4,6,9]){
      for(const [index,slot] of assignment.entries())if(slot<0&&jobs[index].side===null){
        nodes=0;insert([index],new Set(),depth);
      }
      if(assignment.every(slot=>slot>=0))break;
    }
    if(parallel.first.handleBuild){
      for(const [index,job] of jobs.entries()){
        if(job.side!==0||assignment[index]>=0)continue;
        const repairs=[];
        for(const left of alternatives(index,new Set()).filter(option=>!option.hard)){
          const start=timetableOptionStart_(job,left.slot);
          const resources=new Set(timetableOptionResources_(job,left.slot));
          for(const [peer,other] of jobs.entries()){
            if(other.side!==1||assignment[peer]>=0||other.rotationKey!==job.rotationKey)continue;
            for(const right of alternatives(peer,new Set()).filter(option=>!option.hard&&
              timetableOptionStart_(other,option.slot)===start&&
              timetableOptionResources_(other,option.slot).every(resource=>!resources.has(resource)))){
              repairs.push({peer,left:left.slot,right:right.slot,
                displaced:[...new Set([...left.conflicts.keys(),...right.conflicts.keys()])]});
            }
          }
        }
        repairs.sort((a,b)=>a.displaced.length-b.displaced.length||job.costs[a.left]-job.costs[b.left]);
        for(const repair of repairs.slice(0,24)){
          const removed=repair.displaced.map(owner=>[owner,assignment[owner]]);
          removed.forEach(([owner])=>place(owner,-1));
          place(index,repair.left);
          const peer=jobs[repair.peer];
          const fits=dailyFits(peer,repair.right)&&capFits(peer,repair.right);
          if(fits){
            place(repair.peer,repair.right);nodes=0;
            if(insert(repair.displaced,new Set([index,repair.peer]),6))break;
            place(repair.peer,-1);
          }
          place(index,-1);
          removed.forEach(([owner,slot])=>place(owner,slot));
        }
      }
    }
    const cohorts=jobs.map(job=>[...new Set(job.resources.flatMap(resource=>{
      const name=resource.split('|').at(-1);
      return /^group:grade \d+ \d+[ab]$/.test(name)?[name.slice(0,-1)]:[];
    }))]);
    function refill(neighborhood){
      const restore=neighborhood.map(index=>[index,assignment[index]]);
      restore.forEach(([index])=>place(index,-1));
      let searched=0;
      function search(queue){
        if(!queue.length)return true;
        if(++searched>420)return false;
        let chosen, options;
        for(const index of queue){
          const job=jobs[index], available=job.options.flatMap((span,slot)=>span&&dailyFits(job,slot)&&capFits(job,slot)&&
            span.every(cell=>timetableOptionResources_(job,slot).every(resource=>!owners[cell].has(resource)))?[slot]:[]);
          if(!available.length)return false;
          if(!options||available.length<options.length){chosen=index;options=available;}
        }
        const prev=restore.find(([index])=>index===chosen)[1], remaining=queue.filter(index=>index!==chosen);
        options.sort((a,b)=>Number(b===prev)-Number(a===prev)||jobs[chosen].costs[a]-jobs[chosen].costs[b]||a-b);
        for(const slot of options){
          place(chosen,slot);
          if(search(remaining))return true;
          place(chosen,-1);
          if(searched>420)break;
        }
        return false;
      }
      if(search(neighborhood))return true;
      restore.forEach(([index,slot])=>place(index,slot));
      return false;
    }
    for(const [index,slot] of assignment.entries())if(slot<0&&jobs[index].length===1&&jobs[index].side===null){
      for(const candidate of alternatives(index,new Set()).filter(option=>!option.hard).slice(0,5)){
        const blockers=[...candidate.conflicts.keys()];
        const affected=new Set([...cohorts[index],...blockers.flatMap(owner=>cohorts[owner])]);
        const movable=jobs.flatMap((job,owner)=>assignment[owner]>=0&&!job.locked&&job.side===null&&job.length===1&&cohorts[owner].length===1&&
          affected.has(cohorts[owner][0])?[owner]:[]);
        const neighborhood=[...new Set([index,...blockers,...movable])];
        if(neighborhood.length<=80&&refill(neighborhood))break;
      }
    }
    const remaining=jobs.flatMap((job,index)=>assignment[index]<0?[index]:[]);
    if(remaining.length&&remaining.length<=6&&!unpaired.size){
      const belongs=(job,term)=>job.rows.every(row=>row.rotationTerm===term);
      for(const term of ['first','second']){
        const pending=remaining.filter(index=>belongs(jobs[index],term));
        if(!pending.length)continue;
        const affected=new Set(pending.flatMap(index=>cohorts[index]));
        const movable=job=>!job.locked&&job.side===null&&belongs(job,term);
        const local=jobs.flatMap((job,index)=>movable(job)?[index]:[]);
        for(const narrow of [true,false]){
          const active=new Set(local.filter(index=>!narrow||cohorts[index].some(cohort=>affected.has(cohort))));
          if(pending.some(index=>!active.has(index)))continue;
          for(const index of pending)for(const option of alternatives(index,new Set()).filter(item=>!item.hard).slice(0,3))
            for(const owner of option.conflicts.keys())if(movable(jobs[owner]))active.add(owner);
          const included=jobs.flatMap((job,index)=>active.has(index)||assignment[index]>=0?[index]:[]);
          const modelJobs=included.map(index=>active.has(index)?jobs[index]:
            {...jobs[index],locked:true,original:assignment[index],options:jobs[index].options.map((span,slot)=>slot===assignment[index]?span:null)});
          const model=timetablePlacementModel_(modelJobs,slots);
          if(model.bottleneck)continue;
          try{
            const restricted=modelJobs.map((job,index)=>({...job,options:model.eligible[index]}));
            const repaired=timetableSolveExactly_(restricted,slots,limits,()=>timetableMiniSatFactory_(96*1024*1024),
              null,null,parallel.first.p08Caps);
            if(!repaired.assignment)continue;
            included.forEach(index=>place(index,-1));
            included.forEach((index,row)=>place(index,repaired.assignment[row]));
            break;
          }catch(error){if(!String(error).includes('abort()'))throw error;}
        }
      }
    }
    best=[...assignment];
    bestWeight=jobs.reduce((sum,job,index)=>sum+(best[index]<0?job.weight:0),0)+unpaired.size;
  }
  if(!bestWeight&&parallel?.first.maxMoved==null&&rules.some(rule=>rule.mode==='preferred'&&staticKinds.has(rule.kind))){
    jobs.forEach((_,index)=>place(index,-1));
    best.forEach((slot,index)=>place(index,slot));
    for(let pass=0;pass<4;pass++){
      let improved=false;
      const priority=jobs.map((job,index)=>[index,job]).sort(([,a],[,b])=>
        Number(b.rows[0].type==='class')-Number(a.rows[0].type==='class')||
        Number(b.rows[0].teachers.length>1)-Number(a.rows[0].teachers.length>1));
      for(const [index,job] of priority){
        const from=assignment[index];
        if(job.locked||job.side!==null||!job.costs[from])continue;
        for(const [to,span] of job.options.entries()){
          if(!span||job.costs[to]>=job.costs[from])continue;
          const conflicts=new Set(span.flatMap(cell=>timetableOptionResources_(job,to).map(resource=>owners[cell].get(resource)))
            .filter(owner=>owner!==undefined&&owner!==index));
          if(conflicts.size>1)continue;
          const [other]=conflicts, swap=jobs[other], otherFrom=assignment[other];
          if(swap&&(swap.locked||swap.side!==null))continue;
          place(index,-1);
          if(swap)place(other,-1);
          const open=(item,slot)=>capFits(item,slot)&&item.options[slot].every(cell=>
            timetableOptionResources_(item,slot).every(resource=>!owners[cell].has(resource)));
          const fits=(item,slot)=>item.teachers.every(teacher=>{
            const day=slots[timetableOptionStart_(item,slot)].day;
            return [...dayJobs(teacher,day)].reduce((sum,owner)=>sum+timetableDailyWeight_(jobs[owner],teacher),0)<=limits.get(teacher).get(day);
          });
          if(open(job,to))place(index,to);
          if(assignment[index]===to&&fits(job,to)){
            if(swap){
              const budget=job.costs[from]+swap.costs[otherFrom]-job.costs[to];
              for(const [relocation,span] of swap.options.entries()){
                if(!span||swap.costs[relocation]>=budget||!open(swap,relocation))continue;
                place(other,relocation);
                if(fits(swap,relocation))break;
                place(other,-1);
              }
            }
            if(!swap||assignment[other]>=0){improved=true;break;}
          }
          place(index,-1);
          if(swap)place(other,-1);
          place(index,from);
          if(swap)place(other,otherFrom);
        }
      }
      if(!improved)break;
    }
    best=[...assignment];
  }
  const earlyCoreBlockers={}, earlyCoreExamples=[];
  if(!bestWeight&&parallel?.first.classesFirst&&parallel.first.maxMoved==null){
    jobs.forEach((_,index)=>place(index,-1));
    best.forEach((slot,index)=>place(index,slot));
    const lateCells=slots.map(slot=>days.get(slot.day)[slot.index].run>=2);
    const lateByJob=new Map(jobs.map(job=>{
      const core=job.rows.filter(row=>row.type==='class'&&timetableCore_(row.title,context(row).setup.coreSubjects))
        .reduce((sum,row)=>sum+(context(row).lateCoreWeights?.[row.title]??1),0);
      return [job,job.options.map(span=>span&&core*span.reduce((sum,cell)=>sum+Number(lateCells[cell]),0))];
    }));
    const late=(job,option)=>lateByJob.get(job)[option];
    const blockers=(job,option,index)=>new Set(job.options[option].flatMap(cell=>
      timetableOptionResources_(job,option).map(resource=>owners[cell].get(resource)))
      .filter(owner=>owner!==undefined&&owner!==index));
    const fixed=index=>jobs[index].locked||jobs[index].side!==null;
    const lateCore=()=>jobs.map((job,index)=>({job,index,amount:late(job,assignment[index])}))
      .filter(row=>row.amount&&!fixed(row.index)).sort((a,b)=>b.amount-a.amount);
    const earlier=(job,index)=>job.options.flatMap((span,option)=>span&&late(job,option)<late(job,assignment[index])?
      [{option,owners:[...blockers(job,option,index)]}]:[]).sort((a,b)=>
      a.owners.length-b.owners.length||job.costs[a.option]-job.costs[b.option]);
    for(let pass=0;pass<5;pass++){
      let improved=false;
      for(const {job,index} of lateCore()){
        const from=assignment[index];
        for(const {option,owners:displaced} of earlier(job,index)){
          if(displaced.length>4||displaced.some(fixed))continue;
          const previous=displaced.map(owner=>[owner,assignment[owner]]);
          const budget=late(job,from)+previous.reduce((sum,[owner,slot])=>sum+late(jobs[owner],slot),0)-late(job,option)-1;
          place(index,-1);
          previous.forEach(([owner])=>place(owner,-1));
          let nodes=0;
          const refill=(pending,remaining,protectedJobs,depth)=>{
            if(!pending.length)return true;
            if(++nodes>110)return false;
            const ranked=pending.map(owner=>{
              const other=jobs[owner];
              const options=other.options.flatMap((span,slot)=>{
                if(!span) return [];
                const displaced=[...blockers(other,slot,owner)];
                if(displaced.length>depth||displaced.some(item=>fixed(item)||protectedJobs.has(item)))return [];
                const restore=displaced.map(item=>[item,assignment[item]]);
                const balance=remaining-late(other,slot)+restore.reduce((sum,[item,original])=>sum+late(jobs[item],original),0);
                return balance>=0?[{slot,restore,balance}]:[];
              });
              return {owner,other,options};
            }).sort((a,b)=>a.options.length-b.options.length);
            const {owner,other,options}=ranked[0];
            protectedJobs.add(owner);
            for(const {slot,restore,balance} of options.sort((a,b)=>a.restore.length-b.restore.length||
              b.balance-a.balance||other.costs[a.slot]-other.costs[b.slot]).slice(0,10)){
              restore.forEach(([item])=>place(item,-1));
              if(dailyFits(other,slot)){
                place(owner,slot);
                if(refill([...pending.filter(item=>item!==owner),...restore.map(([item])=>item)],
                  balance,protectedJobs,depth-restore.length))return true;
                place(owner,-1);
              }
              restore.forEach(([item,original])=>place(item,original));
            }
            protectedJobs.delete(owner);
            return false;
          };
          if(dailyFits(job,option)){
            place(index,option);
            if(refill(displaced,budget,new Set([index]),3)){improved=true;break;}
            place(index,-1);
          }
          place(index,from);
          previous.forEach(([owner,slot])=>place(owner,slot));
        }
      }
      if(!improved)break;
    }
    for(const {job,index} of lateCore()){
      const choices=earlier(job,index);
      const reason=!choices.length?'No legal earlier slot under the lesson rules':
        choices.every(choice=>choice.owners.some(fixed))?'Every earlier option hits a locked placement or rotation':
        'Earlier options require a wider exchange or would exceed a daily teaching limit';
      const coreRows=job.rows.filter(row=>row.type==='class'&&timetableCore_(row.title,context(row).setup.coreSubjects)).length;
      earlyCoreBlockers[reason]=(earlyCoreBlockers[reason]||0)+coreRows*
        job.options[assignment[index]].reduce((sum,cell)=>sum+Number(lateCells[cell]),0);
      if(earlyCoreExamples.length<12){
        const candidate=choices.find(choice=>!choice.owners.some(fixed))||choices[0];
        const label=row=>row.title+' · '+row.groups.join(', ');
        const slot=candidate&&slots[timetableOptionStart_(job,candidate.option)];
        const conflicts=candidate?.owners.map(owner=>[...new Set(jobs[owner].rows.map(label))].join(' / '))||[];
        earlyCoreExamples.push({lesson:label(job.rows[0]),day:slot?.day,start:slot?.start,conflicts,reason});
      }
    }
    best=[...assignment];
  }
  if(preferExisting&&!bestWeight){
    jobs.forEach((_,index)=>place(index,-1));
    best.forEach((slot,index)=>place(index,slot));
    const cohorts=new Map(), optionsByStart=new Map();
    for(const [index,job] of jobs.entries()){
      if(job.locked||job.side!==null||job.length!==1||job.rows.length!==1||job.rows[0].type!=='class')continue;
      const cohort=job.resources.filter(resource=>resource.includes('|group:')).sort();
      if(!cohort.length)continue;
      const key=JSON.stringify([job.length,cohort]);
      if(!cohorts.has(key))cohorts.set(key,[]);
      cohorts.get(key).push(index);
      optionsByStart.set(index,new Map(job.options.flatMap((span,slot)=>span?[[timetableOptionStart_(job,slot),slot]]:[])));
    }
    const quality=(index,option)=>{
      const job=jobs[index],term=job.rows[0].rotationTerm;
      if(!timetableCore_(job.rows[0].title,parallel[term].setup.coreSubjects))return 0;
      return job.options[option].reduce((cost,cell)=>{
        const slot=slots[cell],periods=days.get(slot.day), late=periods[slot.index].run>=2;
        return cost+(slot.start==='p8'?10000:0)+(late?100:0)+slot.index;
      },0);
    };
    const tryCycle=indices=>{
      const previous=indices.map(index=>assignment[index]);
      const next=indices.map((index,i)=>optionsByStart.get(index).get(timetableOptionStart_(jobs[indices[(i+1)%indices.length]],previous[(i+1)%indices.length])));
      if(next.some(slot=>slot===undefined)||indices.reduce((sum,index,i)=>sum+quality(index,next[i])-quality(index,previous[i]),0)>=0)return false;
      indices.forEach(index=>place(index,-1));
      let fits=true;
      for(const [i,index] of indices.entries()){
        const job=jobs[index],slot=next[i];
        if(!dailyFits(job,slot)||job.options[slot].some(cell=>timetableOptionResources_(job,slot).some(resource=>owners[cell].has(resource)))){fits=false;break;}
        place(index,slot);
      }
      if(fits)return true;
      indices.forEach(index=>place(index,-1));
      indices.forEach((index,i)=>place(index,previous[i]));
      return false;
    };
    for(let pass=0;pass<5;pass++){
      let changed=false;
      for(const indexes of cohorts.values())for(const a of indexes){
        if(!quality(a,assignment[a]))continue;
        let moved=false;
        for(const b of indexes){
          if(b===a)continue;
          if(tryCycle([a,b])||indexes.some(c=>c!==a&&c!==b&&tryCycle([a,b,c]))){moved=true;break;}
        }
        changed=changed||moved;
      }
      if(!changed)break;
    }
    best=[...assignment];
  }
  let alignment;
  if(alignTerms&&!bestWeight){
    const families=new Map(), familyByJob=new Map();
    for(const [index,job] of jobs.entries()){
      if(job.side!==null||job.rows.some(row=>row.type!=='class'))continue;
      const key=JSON.stringify(job.rows.map(row=>JSON.stringify([row.title,[...row.groups].sort(),row.length])).sort());
      if(!families.has(key))families.set(key,{first:[],second:[],weight:job.weight});
      const family=families.get(key);
      family[job.rows[0].rotationTerm].push(index);
      familyByJob.set(index,family);
    }
    jobs.forEach((_,index)=>place(index,-1));
    best.forEach((option,index)=>place(index,option));
    const startOf=index=>timetableOptionStart_(jobs[index],assignment[index]);
    const unchanged=family=>{
      const starts=new Set(family.first.map(startOf));
      return family.second.filter(index=>starts.has(startOf(index))).length*family.weight;
    };
    const total=()=>[...families.values()].reduce((sum,family)=>sum+unchanged(family),0);
    const before=total();
    const blockers=(index,option)=>{
      const job=jobs[index];
      return [...new Set(job.options[option].flatMap(cell=>timetableOptionResources_(job,option)
        .map(resource=>owners[cell].get(resource))).filter(owner=>owner!==undefined&&owner!==index))];
    };
    for(let pass=0;pass<6;pass++){
      let improved=false;
      for(const [index,family] of familyByJob){
        const job=jobs[index], original=assignment[index], current=startOf(index);
        if(job.locked)continue;
        const wanted=new Set(family[job.rows[0].rotationTerm==='first'?'second':'first'].map(startOf));
        if(wanted.has(current))continue;
        const choices=job.options.flatMap((span,option)=>span&&wanted.has(timetableOptionStart_(job,option))?[option]:[])
          .sort((a,b)=>job.costs[a]-job.costs[b]||a-b);
        for(const option of choices){
          const conflicts=blockers(index,option);
          if(conflicts.length>1||conflicts.some(owner=>!familyByJob.has(owner)||jobs[owner].locked))continue;
          const [other]=conflicts, otherJob=jobs[other], otherOriginal=assignment[other];
          const affected=new Set([family,...(otherJob?[familyByJob.get(other)]:[])]);
          const score=()=>[...affected].reduce((sum,item)=>sum+unchanged(item),0);
          const previous=score();
          place(index,-1);
          if(otherJob)place(other,-1);
          let accepted=false;
          if(dailyFits(job,option)){
            place(index,option);
            if(!otherJob)accepted=score()>previous;
            else{
              const otherFamily=familyByJob.get(other);
              const peerStarts=new Set(otherFamily[otherJob.rows[0].rotationTerm==='first'?'second':'first'].map(startOf));
              const relocations=otherJob.options.flatMap((span,slot)=>span&&(timetableOptionStart_(otherJob,slot)===current||
                peerStarts.has(timetableOptionStart_(otherJob,slot)))?[slot]:[])
                .sort((a,b)=>otherJob.costs[a]-otherJob.costs[b]||a-b);
              for(const slot of relocations){
                if(blockers(other,slot).length||!dailyFits(otherJob,slot))continue;
                place(other,slot);
                if(score()>previous){accepted=true;break;}
                place(other,-1);
              }
            }
          }
          if(accepted){improved=true;break;}
          place(index,-1);
          place(index,original);
          if(otherJob)place(other,otherOriginal);
        }
      }
      if(!improved)break;
    }
    const compared=[...families.values()].reduce((sum,family)=>sum+Math.min(family.first.length,family.second.length)*family.weight,0);
    alignment={before:compared-before,after:compared-total()};
    best=[...assignment];
  }
  if(parallel?.first.handleBuild){
    const tally=new Map();
    jobs.forEach((job,index)=>{
      if(job.options[best[index]]?.some(cell=>slots[cell].start==='p8'))
        for(const [key,load] of job.cappedLoads)tally.set(key,(tally.get(key)||0)+load);
    });
    const caps=parallel.first.p08Caps;
    if(best.some(option=>option<0)||[...tally].some(([key,load])=>load>caps[key.split('|')[1]]*2)){
      const overflow=new Set([...tally].filter(([key,load])=>load>caps[key.split('|')[1]]*2).map(([key])=>key));
      const missingJobs=jobs.filter((_,index)=>best[index]<0);
      const repair=(canMove,canStart,target=null,maxUnplaced=null)=>{
        const included=jobs.flatMap((job,index)=>!target||best[index]>=0||target.has(index)?[index]:[]);
        const families=target?new Set(included.filter(index=>jobs[index].side!==null&&
          (target.has(index)||canMove(jobs[index],index))).map(index=>jobs[index].rotationKey)):null;
        const limited=included.map(index=>{
          const job=jobs[index];
          if(job.locked)return job;
          const preservePair=families&&job.side!==null&&!families.has(job.rotationKey);
          const movable=!preservePair&&canMove(job,index);
          const starts=new Map();
          const options=job.options.map((span,option)=>{
            if(!span)return null;
            if(option===best[index])return span;
            const start=timetableOptionStart_(job,option);
            if(!movable||!canStart(start))return null;
            if(!starts.has(start))starts.set(start,[]);
            starts.get(start).push(option);
            return null;
          });
          for(const candidates of starts.values()){
            candidates.sort((a,b)=>job.costs[a]-job.costs[b]||a-b);
            for(const option of candidates.slice(0,3))options[option]=job.options[option];
          }
          return {...job,side:preservePair?null:job.side,locked:!movable,original:best[index],options,
            maySkip:maxUnplaced!==null&&movable&&job.side===null};
        });
        // Optional blocks do not imply mandatory room, teacher or class coverage.
        const {eligible}=timetablePlacementModel_(limited,slots);
        if(!eligible||eligible.reduce((sum,options)=>sum+options.filter(Boolean).length,0)>6000)return false;
        limited.forEach((job,index)=>{job.options=eligible[index];});
        try{
          const repaired=timetableSolveExactly_(limited,slots,limits,()=>timetableMiniSatFactory_(96*1024*1024),null,null,caps,maxUnplaced);
          if(repaired.assignment){included.forEach((index,row)=>{best[index]=repaired.assignment[row];});return true;}
        }catch(error){if(!String(error).includes('abort()'))throw error;}
        return false;
      };
      const occupancy=slots.map(()=>new Map());
      const dailyOccupancy=new Map(), cappedOccupancy=new Map();
      const recordOwner=(map,key,index)=>{
        if(!map.has(key))map.set(key,[]);
        map.get(key).push(index);
      };
      const rotationKeys=new Set(missingJobs.filter(job=>job.side!==null).map(job=>job.rotationKey));
      const focus=new Set();
      const collectDependencies=()=>{
        for(const cell of occupancy)cell.clear();
        dailyOccupancy.clear();
        cappedOccupancy.clear();
        partners.clear();
        jobs.forEach((job,index)=>{
        const span=job.options[best[index]];
        if(span){
          const day=slots[span[0]].day;
          for(const teacher of job.teachers)recordOwner(dailyOccupancy,teacher+'|'+day,index);
          if(p08(span))for(const key of job.cappedLoads.keys())recordOwner(cappedOccupancy,key,index);
        }
        for(const cell of span||[])for(const resource of timetableOptionResources_(job,best[index]))occupancy[cell].set(resource,index);
        if(job.side!==null&&best[index]>=0)
          partners.set(job.rotationKey+'|'+timetableOptionStart_(job,best[index])+'|'+job.side,index);
        });
      };
      const dependenciesFor=(job,index,option)=>{
        const span=job.options[option], day=slots[span[0]].day;
        const direct=new Set(span.flatMap(cell=>timetableOptionResources_(job,option).map(resource=>occupancy[cell].get(resource))));
        direct.delete(undefined);
        direct.delete(index);
        if([...direct].some(owner=>jobs[owner].locked))return null;
        const dependencies=new Set(direct);
        const addCapacity=(owners,limit,load,weight)=>{
          const retained=owners.filter(owner=>owner!==index&&!direct.has(owner));
          if(load+retained.reduce((sum,owner)=>sum+weight(owner),0)<=limit)return true;
          const fixed=retained.filter(owner=>jobs[owner].locked);
          if(load+fixed.reduce((sum,owner)=>sum+weight(owner),0)>limit)return false;
          for(const owner of retained)if(!jobs[owner].locked)dependencies.add(owner);
          return true;
        };
        for(const teacher of job.teachers)if(!addCapacity(dailyOccupancy.get(teacher+'|'+day)||[],
          limits.get(teacher).get(day),timetableDailyWeight_(job,teacher),owner=>timetableDailyWeight_(jobs[owner],teacher)))return null;
        if(p08(span))for(const [key,load] of job.cappedLoads)if(!addCapacity(cappedOccupancy.get(key)||[],
          capFor(key),load,owner=>jobs[owner].cappedLoads.get(key)))return null;
        return [...dependencies];
      };
      const partners=new Map();
      collectDependencies();
      jobs.forEach((job,index)=>{
        const span=job.options[best[index]];
        if(!span||rotationKeys.has(job.rotationKey)&&job.side!==null||p08(span)&&
          [...job.cappedLoads.keys()].some(key=>overflow.has(key)))focus.add(index);
      });
      const reopen=(affected,index,next)=>{
        const job=jobs[index];
        if(job.locked||affected.has(index))return;
        affected.add(index);next.push(index);
        if(job.side!==null&&best[index]>=0){
          const peer=partners.get(job.rotationKey+'|'+timetableOptionStart_(job,best[index])+'|'+(1-job.side));
          if(peer!==undefined&&!affected.has(peer)&&!jobs[peer].locked){affected.add(peer);next.push(peer);}
        }
      };
      const expand=(affected,frontier,breadth)=>{
        const next=[];
        for(const index of frontier){
          const job=jobs[index], byStart=new Map();
          job.options.forEach((span,option)=>{
            if(!span||option===best[index])return;
            const blockers=dependenciesFor(job,index,option);
            if(!blockers)return;
            const start=timetableOptionStart_(job,option), cost=blockers.filter(owner=>!affected.has(owner)).length;
            if(!byStart.has(start)||byStart.get(start).cost>cost)byStart.set(start,{cost,blockers});
          });
          for(const choice of [...byStart.values()].sort((a,b)=>a.cost-b.cost).slice(0,breadth))
            choice.blockers.forEach(owner=>reopen(affected,owner,next));
        }
        return next;
      };
      let repaired=false;
      const affected=new Set(focus);
      let frontier=[...focus];
      for(const breadth of [3,3,2,2]){
        if(!frontier.length)break;
        frontier=expand(affected,frontier,breadth);
        const layers=[...new Set([...affected].map(index=>jobs[index].layer+1))].sort();
        const before=best.filter(option=>option<0).length;
        repaired=repair((job,index)=>affected.has(index),()=>true);
        backtracks.push({layers,blocks:affected.size,before,after:best.filter(option=>option<0).length});
        if(repaired)break;
      }
      if(!repaired&&!overflow.size){
        const before=best.filter(option=>option<0).length;
        const missingWeight=jobs.reduce((sum,job,index)=>sum+(best[index]<0?job.weight:0),0);
        if(repair((job,index)=>affected.has(index),()=>true,null,missingWeight-1)){
          collectDependencies();
          backtracks.push({layers:[...new Set([...affected].map(index=>jobs[index].layer+1))].sort(),
            blocks:affected.size,before,after:best.filter(option=>option<0).length});
          repaired=best.every(option=>option>=0);
        }
      }
      if(!repaired&&!overflow.size){
        // Progress can come from closing one gap while keeping the other unfinished blocks out
        // of the exact subproblem. A failing gap elsewhere must not reject a valid repair.
        let progress=0;
        for(const index of [...focus].filter(index=>best[index]<0&&jobs[index].side===null)){
          if(best[index]>=0)continue;
          const affected=new Set([index]);
          let frontier=[index];
          for(const breadth of [3,2,2]){
            frontier=expand(affected,frontier,breadth);
            const before=best.filter(option=>option<0).length;
            const placed=repair((job,id)=>affected.has(id),()=>true,new Set([index]));
            backtracks.push({layers:[...new Set([...affected].map(id=>jobs[id].layer+1))].sort(),
              blocks:affected.size,before,after:best.filter(option=>option<0).length});
            if(placed||!frontier.length)break;
          }
          if(best[index]>=0){
            if(++progress===3)break;
            collectDependencies();
          }
        }
      }
      const dayList=[...days.keys()];
      const neighborhoods=[...dayList.map(day=>[day]),...dayList.flatMap((day,index)=>
        dayList.slice(index+1).map(other=>[day,other]))].filter(neighborhood=>missingJobs.every(job=>
        job.options.some((span,option)=>span&&neighborhood.includes(slots[timetableOptionStart_(job,option)].day))));
      const latePressure=neighborhood=>jobs.reduce((score,job,index)=>{
        const span=job.options[best[index]];
        return score+Number(span?.some(cell=>neighborhood.includes(slots[cell].day)&&slots[cell].start==='p8')&&
          [...job.cappedLoads.keys()].some(key=>overflow.has(key)));
      },0);
      neighborhoods.sort((a,b)=>a.length-b.length||latePressure(b)-latePressure(a));
      for(const neighborhood of repaired?[]:neighborhoods){
        const repairDays=new Set(neighborhood);
        if(repair((job,index)=>best[index]<0||repairDays.has(slots[timetableOptionStart_(job,best[index])].day),
          start=>repairDays.has(slots[start].day)))break;
      }
      if(best.some(option=>option<0)&&!overflow.size){
        const pending=jobs.flatMap((job,index)=>best[index]<0?[index]:[]);
        const targets=new Map();
        for(const index of pending){
          const job=jobs[index], key=job.side===null?index:job.rotationKey;
          if(!targets.has(key))targets.set(key,new Set());
          targets.get(key).add(index);
        }
        for(const [key,target] of targets){
          const resources=new Set([...target].flatMap(index=>jobs[index].resources));
          const groups=new Set([...resources].filter(resource=>resource.includes('|group:')));
          const canMove=job=>job.side!==null&&job.rotationKey===key||job.resources.some(resource=>groups.has(resource));
          repair((job,index)=>target.has(index)||canMove(job),()=>true,target);
        }
      }
    }
  }
  if(parallel?.first.exhaustOpening&&(best.some(option=>option<0)||unpaired.size)){
    const selected=new Map(opening.flatMap(row=>row.groups.map(group=>
      [group+'|'+row.day+'|'+row.start,row.length])));
    const fixedRotation=jobs.map(job=>{
      if(!job.reserved)return job;
      const group=job.rows.find(row=>row.rotationTerm==='first')?.groups[0];
      const options=job.options.map((span,option)=>{
        if(!span)return null;
        const slot=slots[timetableOptionStart_(job,option)];
        return selected.get(group+'|'+slot.day+'|'+slot.start)===job.length?span:null;
      });
      const fixed=options.findIndex(Boolean), single=fixed>=0&&options.filter(Boolean).length===1;
      return {...job,options,locked:job.locked||single,original:single?fixed:job.original};
    });
    const {eligible,bottleneck}=timetablePlacementModel_(fixedRotation,slots);
    if(bottleneck)openingSearch='exhausted';
    if(eligible)try{
        fixedRotation.forEach((job,index)=>{job.options=eligible[index];});
        const exact=timetableSolveExactly_(fixedRotation,slots,limits,()=>timetableMiniSatFactory_(96*1024*1024),
          null,null,parallel.first.p08Caps);
        if(exact.assignment){best=exact.assignment;openingSearch='pass';}
        else if(exact.infeasible)openingSearch='exhausted';
      }catch(error){if(!String(error).includes('abort()'))throw error;}
    if(!openingSearch)openingSearch='incomplete';
  }
  if(repairAlternatives&&best.some(option=>option<0)){
    jobs.forEach((_,index)=>place(index,-1));
    best.forEach((slot,index)=>place(index,slot));
    for(const [index,slot] of best.entries())if(slot<0){
      const job=jobs[index], row=job.rows[0], choices=repairAlternatives(index,new Set());
      rotationDiagnostics.push({lesson:row.title+' · '+row.groups.join(', '),
        legalSlots:new Set(choices.map(choice=>timetableOptionStart_(job,choice.slot))).size,
        choices:choices.slice(0,3).map(choice=>({
          day:slots[timetableOptionStart_(job,choice.slot)].day,start:slots[timetableOptionStart_(job,choice.slot)].start,
          rooms:[...new Set(job.variants[choice.slot].rooms.filter(Boolean))],
          blockers:[...choice.conflicts].map(([owner,resources])=>({lessons:[...new Set(jobs[owner].rows.map(item=>
            item.title+' · '+(item.groups.join(', ')||item.teachers.join(', '))))],resources:[...resources],
            fixed:jobs[owner].locked,layer:jobs[owner].layer+1}))
        }))});
    }
  }
  const positions=new Map(jobs.flatMap((job,index)=>job.rows.map((row,member)=>{
    const option=job.variants[best[index]];
    return [row.id,option&&{...slots[option.start],roomId:option.rooms[member]}];
  })));
  const candidate={...result,rotationDiagnostics,alignment,earlyCoreBlockers,earlyCoreExamples,backtracks,opening,openingSearch,layerTrace,
    reservedSwaps:parallel?.first.handleBuild?jobs.filter(job=>job.side===0&&job.reserved).length:undefined,entries:entries.map(entry=>{
    if(entry.locked||entry.type!=='class'&&!entry.movableCommitment)return entry;
    const slot=positions.get(entry.id);
    if(!slot)return {...entry,day:null,start:null,issue:entry.issue||'No placement found within the repair search.'};
    const moved={...entry,day:slot.day,start:slot.start,roomId:slot.roomId};delete moved.issue;return moved;
  })};
  return !parallel&&timetableRequiredIssues_(candidate).size?result:candidate;
}
function timetableRotationTeacherPair_(first,second,rotation){
  const bySubject=new Map([first,second].map(row=>[row.title,row.teachers.map(scheduleTeacherKey_).sort()]));
  return JSON.stringify(rotation.map(subject=>bySubject.get(subject)));
}

function timetableMusicDramaLink_(bundle){
  return bundle.some(row=>row.title==='Music')&&bundle.some(row=>row.title==='Drama');
}

function timetableMusicDramaPartner_(title){
  return title==='Music'?'Drama':title==='Drama'?'Music':title;
}

function orientMusicDramaSwap_(first,second){
  const family=entries=>{
    const linked=new Map();
    for(const row of entries)if(row.type==='class'&&row.linkId){
      if(!linked.has(row.linkId))linked.set(row.linkId,[]);
      linked.get(row.linkId).push(row);
    }
    return [...linked.values()].filter(timetableMusicDramaLink_).flat();
  };
  const key=row=>JSON.stringify([row.title,row.groups.map(group=>group.replace(/(\d)[AB]$/i,'$1')).sort()]);
  const lanes=new Map();
  for(const row of family(first.entries)){
    const id=key(row), label=JSON.stringify(row.groups.slice().sort());
    lanes.set(id,lanes.has(id)&&lanes.get(id)!==label?null:label);
  }
  const changes=new Set(family(second.entries).filter(row=>!row.locked&&row.day==null&&
    lanes.get(key(row))===JSON.stringify(row.groups.slice().sort())&&row.groups.every(group=>/\d[AB]$/i.test(group)))
    .map(row=>row.id));
  const reverse=group=>group.replace(/(\d)([AB])$/i,(_,number,lane)=>number+(lane.toUpperCase()==='A'?'B':'A'));
  return {...second,entries:second.entries.map(row=>changes.has(row.id)?{...row,groups:row.groups.map(reverse),
    ...(row.cohortGroups?.length?{cohortGroups:row.cohortGroups.map(reverse)}:{})}:row)};
}

function timetableRotationPreview_(first,second,rotation,contexts,fromEmpty=false,checkOnly=false,rotationOnly=false,earlyCore=false){
  const problems=[];
  const bellSignature=setup=>JSON.stringify(setup.days.map(day=>[day.weekday,schedulePeriods_(setup,day).map(p=>[p.id,p.start,p.end,p.run])]));
  if(bellSignature(first.setup)!==bellSignature(second.setup))return {blocked:true,problems:['The two terms use different bell schedules. Align their school days before pairing lessons.']};
  const whole=(entry)=>entry.type==='class'&&!entry.linkId&&entry.groups.length===1&&rotation.includes(entry.title);
  const partner=title=>rotation[1-rotation.indexOf(title)];
  const key=(entry,title=entry.title)=>JSON.stringify([title,entry.groups.slice().sort(),entry.length]);
  const positionOrder=(a,b)=>a.day-b.day||String(a.start).localeCompare(String(b.start),undefined,{numeric:true});
  const order=(a,b)=>(fromEmpty?key(a).localeCompare(key(b)):positionOrder(a,b))||a.id.localeCompare(b.id);
  const asBundles=entries=>{
    const linked=new Map();
    for(const row of entries.filter(row=>row.type==='class'&&row.linkId).slice().sort(order)){
      if(!linked.has(row.linkId))linked.set(row.linkId,[]);
      linked.get(row.linkId).push(row);
    }
    return linked;
  };
  const bundleKey=bundle=>JSON.stringify(bundle.map(row=>key(row)).sort());
  const bundleQueue=new Map(), peers=new Map();
  const sharedBundles=entries=>[...asBundles(entries).values()].filter(bundle=>!rotationOnly||timetableMusicDramaLink_(bundle));
  for(const bundle of sharedBundles(second.entries)){
    const signature=bundleKey(bundle);
    if(!bundleQueue.has(signature))bundleQueue.set(signature,[]);
    bundleQueue.get(signature).push(bundle);
  }
  for(const bundle of sharedBundles(first.entries)){
    const swaps=timetableMusicDramaLink_(bundle);
    const opposite=row=>key(row,swaps?timetableMusicDramaPartner_(row.title):row.title);
    const matches=bundleQueue.get(JSON.stringify(bundle.map(opposite).sort()));
    const pinned=bundle.find(row=>row.locked&&row.day!=null);
    const sameTime=pinned?matches?.findIndex(rows=>rows.some(row=>row.day===pinned.day&&row.start===pinned.start))??-1:-1;
    const equivalent=matches?.splice(Math.max(0,sameTime),1)[0];
    if(!equivalent){problems.push('Linked group has no match in the second term: '+bundle.map(row=>row.title+' '+row.groups.join(', ')).join(' / '));continue;}
    const members=new Map(equivalent.map(row=>[key(row),row]));
    for(const row of bundle)peers.set(row.id,members.get(opposite(row)));
  }
  for(const bundles of bundleQueue.values())for(const bundle of bundles)
    problems.push('Linked group has no match in the first term: '+bundle.map(row=>row.title+' '+row.groups.join(', ')).join(' / '));
  const secondQueue=new Map();
  const needsPeer=entry=>entry.type==='class'&&!entry.linkId&&(!rotationOnly||whole(entry));
  for(const entry of second.entries.filter(needsPeer).slice().sort(order)){
    const id=key(entry);
    if(!secondQueue.has(id))secondQueue.set(id,[]);
    secondQueue.get(id).push(entry);
  }
  const matchBuckets=new Map();
  for(const entry of first.entries.filter(needsPeer).slice().sort(order)){
    const possible=secondQueue.get(key(entry,whole(entry)?partner(entry.title):entry.title));
    const sameTime=entry.locked&&entry.day!=null?possible?.findIndex(candidate=>
      candidate.day===entry.day&&candidate.start===entry.start)??-1:-1;
    const sameRoom=possible?.findIndex(candidate=>candidate.roomId===entry.roomId)??-1;
    const replacement=possible?.splice(Math.max(0,sameTime>=0?sameTime:sameRoom),1)[0];
    if(!replacement){
      problems.push(entry.title+' · '+entry.groups.join(', ')+' has no matching lesson of the same length in the second term.');
      continue;
    }
    peers.set(entry.id,replacement);
    if(!whole(entry))continue;
    const id=JSON.stringify([entry.length,timetableRotationTeacherPair_(entry,replacement,rotation)]);
    if(!matchBuckets.has(id))matchBuckets.set(id,[[],[]]);
    matchBuckets.get(id)[rotation.indexOf(entry.title)].push(entry);
  }
  for(const rows of secondQueue.values())for(const row of rows)problems.push(row.title+' · '+row.groups.join(', ')+' has no matching lesson in the first term.');
  for(const [signature,[left,right]] of matchBuckets){
    if(left.length!==right.length){
      const duration=JSON.parse(signature)[0];
      const example=left[0]||right[0];
      problems.push('The swap for '+example.teachers.join(', ')+' and '+peers.get(example.id).teachers.join(', ')+
        ' has '+left.length+' and '+right.length+' blocks of '+duration+' periods. Balance this teacher pairing in Classes.');
    }
  }
  if(problems.length)return {blocked:true,problems:[...new Set(problems)]};
  const work=[], starts=new Map();
  const add=(entry,term,block,slot,rotationSide=null,rotationTeacherPair='')=>work.push({...entry,id:term+'-'+entry.id,rotationId:entry.id,rotationTerm:term,
    rotationBlock:block,rotationSide,rotationTeacherPair,day:slot.day,start:slot.start});
  const independent=(entry,term)=>add(entry,term,term+'-class-'+(entry.linkId||entry.id),
    fromEmpty&&!entry.locked?{day:null,start:null}:entry);
  for(const entry of first.entries){
    if(entry.type!=='class'){add(entry,'first','fixed-first-'+entry.id,entry);continue;}
    if(rotationOnly&&!peers.has(entry.id)){independent(entry,'first');continue;}
    const block=entry.linkId?'class-link-'+entry.linkId:'class-entry-'+entry.id;
    const side=whole(entry)?rotation.indexOf(entry.title):null;
    const other=peers.get(entry.id);
    if(!starts.has(block))starts.set(block,fromEmpty&&!entry.locked&&!other.locked?{day:null,start:null}:
      fromEmpty&&!entry.locked?other:entry);
    const start=starts.get(block);
    for(const row of [entry,other])if(row.locked&&(row.day!==start.day||row.start!==start.start))
      problems.push(row.title+' · '+row.groups.join(', ')+' has a different locked time from its linked block.');
    const teacherPair=side===null?'':timetableRotationTeacherPair_(entry,other,rotation);
    add(entry,'first',block,start,side,teacherPair);
    add(other,'second',block,start,side,teacherPair);
  }
  const pairedSecond=new Set([...peers.values()].map(row=>row.id));
  for(const entry of second.entries){
    if(entry.type!=='class')add(entry,'second','fixed-second-'+entry.id,entry);
    else if(rotationOnly&&!pairedSecond.has(entry.id))independent(entry,'second');
  }
  if(problems.length)return {blocked:true,problems:[...new Set(problems)]};
  const result=repairTimetableBlocks_({setup:first.setup,entries:work},contexts.first.roomBlocks,contexts,checkOnly,
    rotationOnly&&!earlyCore,earlyCore&&!fromEmpty);
  if(result.witness)return {witness:result.witness};
  if(result.browserModel)return {browserModel:result.browserModel};
  if(result.searchFailed)return {blocked:true,searchFailed:true,problems:[result.searchFailed]};
  if(contexts.first.openingOnly&&result.opening)return {opening:result.opening};
  if(result.unsupportedRules)return {blocked:true,problems:result.unsupportedRules};
  if(result.bottleneck){
    const {kind,resource,required,available,lessons,blocks,coverage}=result.bottleneck;
    const label=[...new Set(lessons.map(row=>row.title+' · '+(row.groups.join(', ')||row.teachers.join(', '))))].join('; ');
    const reason=kind==='capacity'?'A shared resource ('+resource+') needs '+required+' periods across only '+available+' legal slots.':
      kind==='linked-resource'?'Lessons that must run together require the same '+resource+'.':
      kind==='locked-conflict'?'Two fixed blocks require the same resource ('+resource+') at the same time.':
      kind==='locked-slot'?'A fixed block has an invalid time under the current rules.':
      kind==='exact-infeasible'?'There is no complete timetable for these '+blocks+' linked lessons and fixed commitments under the current rules.':
      kind==='exhausted'?'All legal placements for these blocks were checked. None satisfies the rules together.':
      'A block has no time that satisfies the fixed commitments, availability and locked swap rules.';
    const period=coverage?SCHEDULE_DAYS[coverage.slot.day]+' '+coverage.slot.start.toUpperCase():'';
    return {blocked:true,provenInfeasible:true,bottleneck:result.bottleneck,problems:[reason,
      'This check uses the current class links and approved room options.',
      ...(coverage?[period+' cannot cover every required class in both terms.',
        ...coverage.meetings.map(row=>(row.rotationTerm==='first'?'First Term':'Second Term')+' · '+period+' · '+row.title)]:[]),
      ...(label?[label]:[])]};
  }
  if(checkOnly)return {preflight:result.preflight,fromEmpty};
  const unresolved=result.entries.filter(e=>(e.type==='class'||e.movableCommitment)&&e.day===null);
  const recover=(source,term)=>{
    const positions=new Map(result.entries.filter(e=>e.rotationTerm===term).map(row=>[row.id,[row.day,row.start,row.roomId]]));
    return {...source,entries:source.entries.map(row=>{
      const position=positions.get(term+'-'+row.id);
      if(!position||row.type!=='class'&&!row.movableCommitment)return row;
      const locked=row.locked||position[0]!==null&&(source.setup.rules||[]).some(rule=>
        rule.mode==='locked'&&rule.kind==='slot'&&timetableRuleMatches_(rule,row));
      return {...row,day:position[0],start:position[1],roomId:position[2]??row.roomId,locked};
    })};
  };
  const plans=[recover(first,'first'),recover(second,'second')];
  const invalid=plans.flatMap(plan=>[...timetablePlacementIssues_(plan).values()]);
  if(invalid.length)return {blocked:true,problems:[...new Set(invalid)]};
  const lessonMoves=[];
  if(rotationOnly){
    const lists=plans.map(plan=>plan.entries.filter(row=>row.type==='class'&&row.day!==null&&!whole(row)));
    const buckets=new Map();
    lists.forEach((rows,index)=>rows.forEach(row=>{
      const id=key(row);
      if(!buckets.has(id))buckets.set(id,[[],[]]);
      buckets.get(id)[index].push(row);
    }));
    const at=row=>[row.day,row.start];
    for(const [left,right] of buckets.values()){
      const still=[];
      for(const row of left.slice().sort(positionOrder)){
        const match=right.findIndex(peer=>peer.day===row.day&&peer.start===row.start);
        if(match>=0)right.splice(match,1);
        else still.push(row);
      }
      right.sort(positionOrder);
      for(let index=0;index<Math.max(still.length,right.length);index++){
        const a=still[index],b=right[index],row=a||b;
        lessonMoves.push({subject:row.title,groups:row.groups,periods:row.length,
          first:a?at(a):null,second:b?at(b):null});
      }
    }
    lessonMoves.sort((a,b)=>a.groups.join(' ').localeCompare(b.groups.join(' '),undefined,{numeric:true})||
      a.subject.localeCompare(b.subject)||(a.first?.[0]??9)-(b.first?.[0]??9));
  }
  const roomChanges=plans.flatMap((plan,index)=>{
    const original=new Map((index===0?first:second).entries.map(row=>[row.id,row.roomId||'']));
    const context=index===0?contexts.first:contexts.second;
    const roomName=id=>context.catalog?.rooms.find(room=>room.id===id)?.name||id;
    return plan.entries.filter(row=>row.type==='class'&&row.day!==null&&(row.roomId||'')!==original.get(row.id))
      .map(row=>({term:index===0?'first':'second',subject:row.title,groups:row.groups,
        from:roomName(original.get(row.id)),to:roomName(row.roomId)}));
  });
  const lookup=new Map(result.entries.map(row=>[row.id,row]));
  const pairGroups=new Map();
  for(const row of first.entries.filter(whole)){
    const placed=lookup.get('first-'+row.id);
    if(placed.day===null)continue;
    const groupKey=JSON.stringify([placed.day,placed.start,row.length,timetableRotationTeacherPair_(row,peers.get(row.id),rotation)]);
    if(!pairGroups.has(groupKey))pairGroups.set(groupKey,[]);
    pairGroups.get(groupKey).push(row);
  }
  const matched=new Set();
  const rotationPairs=[...pairGroups.values()].filter(rows=>rows.length===2&&rows[0].title!==rows[1].title).map(rows=>{
    rows.forEach(row=>matched.add(row.id));
    const {day,start,length}=lookup.get('first-'+rows[0].id);
    return {day,start,length,groups:rows.map(row=>row.groups.join(', ')),first:rows.map(row=>row.title),
      second:rows.map(row=>peers.get(row.id).title)};
  });
  const unpaired=first.entries.filter(row=>row.type==='class'&&peers.has(row.id)).filter(row=>{
    const a=lookup.get('first-'+row.id), b=lookup.get('second-'+peers.get(row.id).id);
    if(a.day===null||a.day!==b.day||a.start!==b.start)return true;
    return whole(row)&&!matched.has(row.id);
  });
  return {plans,fromEmpty,mathsCutoffEnabled:first.setup.mathsCutoffEnabled!==false||second.setup.mathsCutoffEnabled!==false,
    pairedSlots:rotationPairs.length,rotationPairs,roomChanges,lessonMoves,alignment:result.alignment,earlyCoreBlockers:result.earlyCoreBlockers,
    earlyCoreExamples:result.earlyCoreExamples,
    diagnostics:result.rotationDiagnostics||[],reservedSwaps:result.reservedSwaps,backtracks:result.backtracks||[],
    opening:result.opening||[],openingSearch:result.openingSearch,layerTrace:result.layerTrace||[],
    unresolved:unresolved.map(row=>({term:row.rotationTerm,subject:row.title,group:row.groups.join(', '),periods:row.length})),
    unmatchedSlots:unpaired.map(row=>row.title+' · '+row.groups.join(', '))};
}

function prepareTimetableRotationTerm_(draft,policy,fromEmpty){
  if(!fromEmpty)return timetableApplyHardPolicy_(draft,policy);
  let sequence=0;
  const pinnedLinks=new Set(draft.entries.filter(entry=>entry.type==='class'&&entry.locked&&entry.day!==null&&entry.linkId)
    .map(entry=>entry.linkId));
  const pinned=draft.entries.filter(entry=>entry.type==='class'&&entry.day!==null&&
    (entry.locked||pinnedLinks.has(entry.linkId))).map(entry=>({...entry,locked:true}));
  const rules=timetableClassRules_(draft.setup.rules||[],policy,draft.catalog.subjects);
  const prepared=timetableApplyHardPolicy_({...draft,setup:{...draft.setup,...policy.bells,rules},entries:pinned},policy);
  const queue=timetablePreparedLessons_(prepared,()=> 'rotation-class-'+(++sequence));
  return {...prepared,entries:[...prepared.entries,...queue.pending],
    preparationIssues:[...queue.skipped].map(([reason,count])=>count+' '+reason+'.')};
}

function timetableRotationPlanSignature_(plans,rotation,rotationOnly=false){
  const classes=plan=>plan.entries.filter(entry=>entry.type==='class');
  const isSwap=entry=>!entry.linkId&&entry.groups.length===1&&rotation.includes(entry.title);
  const signature=(entries,swap,musicDrama=false)=>JSON.stringify(entries.map(entry=>JSON.stringify([
    musicDrama?timetableMusicDramaPartner_(entry.title):swap&&isSwap(entry)?rotation[1-rotation.indexOf(entry.title)]:entry.title,
    [...entry.groups].sort(),entry.day,entry.start,entry.length
  ])).sort());
  const compared=plan=>rotationOnly?classes(plan).filter(isSwap):classes(plan).filter(row=>
    !row.linkId||!['Music','Drama'].includes(row.title));
  if(signature(compared(plans[0]),true)!==signature(compared(plans[1]),false))return false;
  const staffTimes=plan=>JSON.stringify(classes(plan).filter(isSwap).map(row=>JSON.stringify([
    row.title,row.day,row.start,row.length,row.teachers.map(scheduleTeacherKey_).sort()
  ])).sort());
  if(staffTimes(plans[0])!==staffTimes(plans[1]))return false;
  const musicDrama=(plan,swap)=>{
    const bundles=new Map();
    for(const row of classes(plan).filter(row=>row.linkId)){
      if(!bundles.has(row.linkId))bundles.set(row.linkId,[]);
      bundles.get(row.linkId).push(row);
    }
    return signature([...bundles.values()].filter(timetableMusicDramaLink_).flat(),false,swap);
  };
  if(musicDrama(plans[0],true)!==musicDrama(plans[1],false))return false;
  const times=new Map();
  for(const entry of classes(plans[0]).filter(isSwap)){
    const slot=JSON.stringify([entry.day,entry.start,entry.length]);
    if(!times.has(slot))times.set(slot,[]);
    times.get(slot).push(entry.title);
  }
  return [...times.values()].every(pair=>pair.length===2&&pair[0]!==pair[1]);
}

function timetablePlacementSignature_(plan){
  return JSON.stringify(plan.entries.map(row=>JSON.stringify([row.type,row.title,
    [...row.groups].sort(),[...row.teachers].sort(),row.day,row.start,row.length,row.roomId||'',row.locked===true])).sort());
}

function saveTimetableRotationDrafts(year,terms,name,rotation,previews,lockSubjects=[]){
  requireSchoolPlannerEditor_();
  const label=String(name||'').trim();
  if(!label||label.length>70||!Array.isArray(terms)||terms.length!==2||terms[0]===terms[1]||
    !Array.isArray(rotation)||rotation.length!==2||rotation[0]===rotation[1]||!Array.isArray(previews)||previews.length!==2)
    throw Error('Choose two terms, two rotation subjects and one draft name.');
  if(!Array.isArray(lockSubjects)||lockSubjects.length>20||lockSubjects.some(title=>typeof title!=='string'||!title.trim()))
    throw Error('Choose the subjects whose placements should be locked.');
  const rotationOnly=lockSubjects.length>0;
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(),saved=store.getProperties();
    const drafts=terms.map((term,index)=>{
      requireSchoolTerm_(year,term,saved);
      const preview=previews[index], source=preview.draftId||'';
      const current=getScheduleDraft(year,term,source);
      if(preview.revision!==current.revision)throw Error('The source draft changed. Run a new shared preview before saving.');
      const policy=timetableHardPolicy_(saved,year,term);
      if(!policy)throw Error('The timetable setup changed. Run a new shared preview before saving.');
      const expected=prepareTimetableRotationTerm_(current,policy,false);
      const hard=setup=>JSON.stringify([...new Set((setup.rules||[]).filter(rule=>['locked','required'].includes(rule.mode)&&
        !(rule.kind==='pattern'&&policy.coreSubjects.includes(rule.subject?.toLowerCase()))&&
        !(rule.kind==='avoid-slot'&&policy.mathsSubjects.includes(rule.subject)&&policy.afterMathsSlots.includes(rule.slot)&&
          String(rule.grade)==='8'&&rule.day==null&&!rule.teacher&&!rule.group))
        .map(rule=>JSON.stringify(rule,Object.keys(rule).sort())))].sort());
      const draft=normalizeScheduleDraft_(preview);
      if(lockSubjects.some(title=>!current.catalog.subjects.some(subject=>subject.label===title)))
        throw Error('Choose subjects from the saved Classes allocations.');
      if(hard(expected.setup)!==hard(draft.setup))throw Error('The required rules changed. Run a new preview before saving.');
      const movableIds=new Set(preview.entries.filter(row=>row.type!=='class'&&row.movableCommitment).map(row=>row.id));
      const meetingIdentity=row=>JSON.stringify([row.id,row.title,row.type,row.length,row.roomId||'',row.teachers.map(scheduleTeacherKey_).sort()]);
      const approvedMeetings=new Map(policy.meetings.map(row=>[row.id,row]));
      const actualMeetings=draft.entries.filter(row=>row.type!=='class');
      const actualById=new Map(actualMeetings.map(row=>[row.id,row]));
      if(movableIds.size){
        for(const id of movableIds){
          const row=actualById.get(id), approved=approvedMeetings.get(id);
          if(!row||!approved||meetingIdentity(row)!==meetingIdentity(approved)||row.day===null||
            row.day===policy.lifeDay&&['p1',policy.lifeSlot].includes(row.start))
            throw Error('A rescheduled meeting is missing, changed attendees or has an invalid time.');
        }
      }
      const missingRail=policy.meetings.filter(row=>row.title==='RAIL · RAIL OG'&&!actualById.has(row.id));
      const singleRail=missingRail.length===1&&actualMeetings.filter(row=>row.title==='RAIL · RAIL OG'&&movableIds.has(row.id)).length===1;
      const draftPolicy={...policy,meetings:policy.meetings.filter(row=>!movableIds.has(row.id)&&!(singleRail&&row===missingRail[0]))};
      const issues=[...timetableRequiredIssues_(draft).values(),...timetablePolicyOutputIssues_(draft,draftPolicy,current.catalog)];
      if(issues.length)throw Error(issues[0]);
      if(scheduleVariants_(saved,year,term).some(item=>item.name.toLowerCase()===label.toLowerCase()))
        throw Error('A draft already uses that name in '+term+'.');
      const id='draft-'+Utilities.getUuid(),key=scheduleVariantKey_(year,term,id);
      return {draft,key,id,term};
    });
    if(!timetableRotationPlanSignature_(drafts.map(item=>item.draft),rotation,rotationOnly))
      throw Error('The lessons no longer match across both terms. Run a new shared preview.');
    for(const {draft} of drafts){
      const lockedTitles=new Set([...rotation,...lockSubjects]);
      const bundles=Map.groupBy(draft.entries.filter(row=>row.type==='class'&&row.linkId),row=>row.linkId);
      const lockedLinks=new Set([...bundles].filter(([,rows])=>timetableMusicDramaLink_(rows)||
        rows.some(row=>lockedTitles.has(row.title))).map(([id])=>id));
      for(const row of draft.entries)if(row.type==='class'&&(lockedTitles.has(row.title)||lockedLinks.has(row.linkId)))row.locked=true;
    }
    const archive={}, writes={};
    for(const {key,draft} of drafts){
      const revision=Utilities.getUuid();
      archive[key]=scheduleDraftWrites_(key,{...draft,setup:{...draft.setup,straightSwapMode:'locked'}},revision,true);
      writes[key]=revision;
      writes[key+'|name']=label;
    }
    try{
      store.setProperties(Object.assign({},writes,...Object.values(archive)));
      return drafts.map(({term,id})=>({term,id,name:label}));
    }catch(error){
      if(!/property storage quota/i.test(String(error)))throw error;
      for(const key of [...Object.keys(writes),...Object.values(archive).flatMap(Object.keys)])store.deleteProperty(key);
    }
    const payload=JSON.stringify(archive);
    const file=DriveApp.createFile('Periodic Table timetable drafts '+year+' '+Utilities.getUuid()+'.json',payload,MimeType.PLAIN_TEXT);
    try{
      if(file.getBlob().getDataAsString()!==payload)throw Error('Drive did not verify the draft file.');
      for(const {key} of drafts)writes[key+'|archive']=file.getId();
      store.setProperties(writes);
    }catch(error){
      for(const key of Object.keys(writes))store.deleteProperty(key);
      file.setTrashed(true);
      throw error;
    }
    return drafts.map(({term,id})=>({term,id,name:label}));
  }finally{lock.releaseLock();}
}

function previewTimetableRotationSwap(year,firstTerm,secondTerm,firstId,secondId,rotation,mode='locked',fromEmpty=false,timing={}){
  requireSchoolPlannerEditor_();
  if(!['locked','preferred','open'].includes(mode))throw Error('Choose Locked, Preferred or Open.');
  if(firstTerm===secondTerm||!firstTerm||!secondTerm||(!fromEmpty&&(!firstId||!secondId))||!Array.isArray(rotation)||rotation.length!==2||rotation[0]===rotation[1])
    throw Error('Choose two different terms and two rotation subjects. Choose drafts if you want to use their lesson placements.');
  const saved=PropertiesService.getScriptProperties().getProperties();
  const searchSeed=fromEmpty&&Number.isInteger(timing.searchSeed)?timing.searchSeed>>>0:0;
  const sources=[[firstTerm,firstId],[secondTerm,secondId]].map(([term,id])=>{
    let current=getScheduleDraft(year,term,id);
    const savedPolicy=timetableHardPolicy_(saved,year,term);
    const benchmark=fromEmpty&&timing.handleBuild===true&&id?current:null;
    const lifeLocks=benchmark?.entries.filter(entry=>entry.type==='class'&&entry.title==='Life Skills'&&
      entry.locked&&entry.day===savedPolicy?.lifeDay&&entry.start===savedPolicy?.lifeSlot);
    const policy=benchmark&&savedPolicy?{...savedPolicy,setupRules:benchmark.setup.rules,
      meetings:benchmark.entries.filter(entry=>entry.type!=='class')}:savedPolicy;
    if(!policy)throw Error('Set up and validate the timetable rules for both terms first.');
    if(rotation.some(title=>!current.catalog.subjects.some(course=>course.label===title)))
      throw Error('Choose two rotation subjects that appear in both terms.');
    const setup={...current.setup,...(fromEmpty&&policy.setupRules&&!benchmark?{...policy.linkedSetup,rules:policy.setupRules}:{})};
    if(Array.isArray(timing.preferences))setup.rules=[...(setup.rules||[]).filter(rule=>rule.mode!=='preferred'),
      ...normalizeTimetableRules_(timing.preferences.filter(rule=>rule.mode==='preferred'),setup)];
    if(lifeLocks?.length){
      const unassigned=new Map(lifeLocks.filter(row=>!row.teachers.length).map(row=>[row.groups[0],row.roomId]));
      const subjects=current.catalog.subjects.map(course=>course.label!=='Life Skills'?course:{...course,
        groups:course.groups.map(group=>unassigned.has(group.label)?{...group,assigned:[]}:group)});
      current={...current,catalog:{...current.catalog,subjects}};
      policy.rooms={...policy.rooms};
      for(const row of lifeLocks.filter(entry=>!entry.teachers.length)){
        const key=timetablePolicyClassKey_(row);
        policy.rooms[key]=[...new Set([...(policy.rooms[key]||[]),row.roomId])];
      }
    }
    if(benchmark){
      const roomById=new Map(current.catalog.rooms.map(room=>[room.id,room]));
      policy.rooms={...policy.rooms};
      for(const entry of benchmark.entries){
        if(entry.type!=='class'||!['Arabic Social Studies','Islamic Studies'].includes(entry.title)||
          !entry.groups.every(group=>/^Grade 0?6 /.test(group)))continue;
        const room=roomById.get(entry.roomId),key=timetablePolicyClassKey_(entry);
        if(room?.teaching===false||!room||!Number.isInteger(policy.seats[key])||room.capacity<policy.seats[key])continue;
        policy.rooms[key]=[...new Set([...(policy.rooms[key]||[]),room.id])];
      }
    }
    const prepared=prepareTimetableRotationTerm_({...current,setup,entries:fromEmpty&&(searchSeed||!id)?lifeLocks||[]:current.entries},policy,fromEmpty===true);
    const omittedIds=new Set(fromEmpty&&timing.railOnce===true?prepared.entries.filter(entry=>
      entry.type!=='class'&&entry.title==='RAIL · RAIL OG').slice(1).map(entry=>entry.id):[]);
    prepared.entries=prepared.entries.filter(entry=>!omittedIds.has(entry.id));
    const originallyLocked=new Set(benchmark?.entries.filter(entry=>entry.locked).map(entry=>entry.id));
    const movable=fromEmpty&&timing.moveSundayOpeningMeetings===true?prepared.entries.filter(entry=>
      entry.type!=='class'&&!originallyLocked.has(entry.id)):[];
    const movableIds=new Set(movable.map(entry=>entry.id));
    if(movableIds.size)prepared.entries=prepared.entries.map(entry=>movableIds.has(entry.id)?
      {...entry,day:null,start:null,locked:false,movableCommitment:{day:policy.lifeDay,slots:[policy.lifeSlot],
        ...(entry.title==='Subject Leader Meeting'?{allowedDays:[3,4]}:{})}}:entry);
    if(timing.workCommitments===true){
      const added=workingScheduleEntries_(year,term,saved,prepared.entries).pending.filter(entry=>
        entry.teachers.length===1&&timetableWork_(prepared.setup,entry)&&!timetableContact_(prepared.setup,entry));
      prepared.entries.push(...added.map(entry=>({...entry,movableCommitment:{day:policy.lifeDay,slots:[policy.lifeSlot]}})));
    }
    prepared.setup.contactLeaders=current.catalog.teachers.filter(t=>current.catalog.leaders.includes(t.id)).map(t=>scheduleTeacherKey_(t.name));
    const roomBlocks=new Map(current.catalog.rooms.map(room=>[room.id,
      new Set(roomYearSetting_(saved,'blocked|'+roomPlanYear_(year)+'|'+term+'|'+room.id)||[])]));
    const rules=prepared.setup.rules;
    const roomChoices=new Map(prepared.entries.filter(entry=>entry.type==='class'&&!entry.locked).map(entry=>
      [entry.id,timetableRoomOptions_(year,term,saved,{...current.catalog,rules},entry,policy)]));
    const issues=fromEmpty?[...prepared.preparationIssues,...timetablePolicyInputIssues_(prepared,policy,current.catalog)]:
      timetablePolicyOutputIssues_(prepared,policy,current.catalog);
    return {policy:{...policy,meetings:policy.meetings.filter(entry=>!movableIds.has(entry.id)&&!omittedIds.has(entry.id))},catalog:current.catalog,draft:prepared,setup:prepared.setup,rules,roomBlocks,roomChoices,searchSeed,classesFirst:movableIds.size>0,
      handleBuild:timing.handleBuild===true,p08Caps:timing.p08Caps,coreDailyPattern:timing.handleBuild===true,
      openingOnly:timing.handleBuild===true&&timing.openingOnly===true,
      exhaustOpening:timing.handleBuild===true&&timing.exhaustOpening===true,
      witnessOnly:timing.handleBuild===true&&timing.witnessOnly===true,witnessEntries:timing.witnessOnly===true?benchmark?.entries:[],
      groupedBuild:fromEmpty&&timing.groupedBuild===true,
      solverEngine:timing.solverEngine,
      browserSolution:timing.browserSolution,
      traceGroup:timing.handleBuild===true?timing.traceGroup:'',
      avoidedOpenings:timing.handleBuild===true?timing.avoidedOpenings:[],
      inputIssues:issues.map(issue=>term+' · '+issue)};
  });
  const inputIssues=sources.flatMap(source=>source.inputIssues);
  if(inputIssues.length)return {mode,blocked:true,status:'setup',problems:inputIssues};
  if(mode==='open'&&timing.checkOnly!==true){
    const plans=sources.map((source,index)=>previewTimetableRules(year,[firstTerm,secondTerm][index],{
      ...source.draft,setup:{...source.draft.setup,straightSwapMode:'open'}
    },false));
    const gaps=plans.map(plan=>plan.entries?.filter(entry=>entry.type==='class'&&entry.day===null)
      .reduce((sum,row)=>sum+row.length,0)??null);
    const issues=plans.map(plan=>plan.setupIssues||plan.ruleIssues||[]);
    return {mode,independent:true,gaps,issues,complete:gaps.every(gap=>gap===0)&&issues.every(list=>!list.length)};
  }
  const [a,b]=sources;
  const diagnostic=timing.rotationOnly===true;
  const earlyCore=diagnostic&&timing.earlyCore===true&&!fromEmpty;
  if(earlyCore)for(const source of sources)source.roomChoices.clear();
  const secondDraft=fromEmpty?orientMusicDramaSwap_(a.draft,b.draft):b.draft;
  const result=timetableRotationPreview_(a.draft,secondDraft,rotation,{first:a,second:b},fromEmpty===true,
    timing.checkOnly===true,diagnostic&&!earlyCore,earlyCore);
  if(a.witnessOnly&&result.witness)return {witness:result.witness,status:result.witness.passed?'witness-pass':'witness-fail'};
  if(result.browserModel)return result;
  if(a.openingOnly&&result.opening)return {opening:result.opening,status:'opening'};
  if(result.blocked)return {...result,mode,diagnostic,status:result.provenInfeasible?'infeasible':result.searchFailed?'search-limit':'setup'};
  if(result.preflight)return {...result,mode,diagnostic,status:'checked'};
  const issues=result.plans.map((plan,i)=>[...new Set([
    ...timetableRequiredIssues_(plan).values(),...timetablePolicyOutputIssues_(plan,sources[i].policy,sources[i].catalog)
  ])]);
  const complete=!result.unresolved.length&&!result.unmatchedSlots.length&&!issues.some(rows=>rows.length)&&
    (mode!=='locked'||timetableRotationPlanSignature_(result.plans,rotation));
  return {...result,mode,issues,complete,diagnostic,status:complete?'complete':'search-limit',
    fingerprints:complete?result.plans.map(plan=>Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,timetablePlacementSignature_(plan))).slice(0,14)):[],
    metrics:result.plans.map((plan,index)=>timetableCoreByPeriod_(plan,sources[index].policy.coreSubjects)),
    blocked:mode==='locked'&&!complete,independent:mode==='preferred'&&!complete};
}

function previewTimetableHandleOption(year,terms,rotation,seed,options={}){
  requireSchoolPlannerEditor_();
  if(!Array.isArray(terms)||terms.length!==2||!Number.isInteger(seed)||seed<1||seed>60)
    throw Error('Choose two semesters and a valid starting point.');
  const saved=PropertiesService.getScriptProperties().getProperties();
  const caps=Number(year)===2027?{Arabic:12,Science:10,English:6,Maths:6}:{};
  const benchmarkIds=terms.map(term=>listTimetableReviewDrafts(year,term).find(draft=>draft.name==='P08 Caps Review')?.id);
  if(benchmarkIds.some(id=>!id))throw Error('P08 Caps Review must exist in both semesters.');
  const previous=Array.isArray(options.regressFrom)?options.regressFrom.slice(0,6).filter(row=>
    typeof row?.group==='string'&&row.group.length<=80&&Number.isInteger(row.day)&&row.day>=0&&row.day<=6&&
    /^p\d{1,2}$/.test(row.start)):[];
  const preview=previewTimetableRotationSwap(year,...terms,...benchmarkIds,rotation,'locked',true,
    {searchSeed:previous.length?seed+271:seed,handleBuild:true,p08Caps:caps,avoidedOpenings:previous,
      openingOnly:options.openingOnly===true,exhaustOpening:options.exhaustOpening===true,
      witnessOnly:options.witnessOnly===true,traceGroup:options.traceEnglish===true?'Grade 8 6':'',
      workCommitments:options.workCommitments===true&&!options.witnessOnly,
      moveSundayOpeningMeetings:options.flexibleMeetings===true,
      railOnce:options.railOnce===true,preferences:options.preferences,groupedBuild:options.groupedBuild===true,
      solverEngine:options.solverEngine,browserSolution:options.browserSolution});
  if(preview.browserModel)return preview;
  if(options.witnessOnly===true)return {seed,status:preview.status,witness:preview.witness,problems:preview.problems||[]};
  if(options.openingOnly===true)return {seed,status:preview.status,opening:preview.opening||[],problems:preview.problems||[]};
  const blockedGroups=new Set((preview.unresolved||[]).flatMap(row=>row.group.split(', ')));
  const regressionOpening=(preview.rotationPairs||[]).slice().sort((a,b)=>
    Number(b.groups.some(group=>blockedGroups.has(group)))-Number(a.groups.some(group=>blockedGroups.has(group)))||
    a.day-b.day||a.start.localeCompare(b.start,undefined,{numeric:true})).slice(0,6)
    .map(row=>({group:row.groups.find(group=>blockedGroups.has(group))||row.groups[0],day:row.day,start:row.start}));
  const summary={seed,status:preview.status,problems:[...(preview.problems||[]),...(preview.issues||[]).flat()].slice(0,12),
    gaps:(preview.unresolved||[]).reduce((total,row)=>total+row.periods,0),
    unplaced:preview.unresolved||[],unmatched:preview.unmatchedSlots?.length||0,
    diagnostics:preview.diagnostics||[],reservedSwaps:preview.reservedSwaps,backtracks:preview.backtracks||[],
    regressionOpening,changedOpenings:previous.length,pairedSwaps:preview.pairedSlots,
    opening:preview.opening||[],openingSearch:preview.openingSearch,layerTrace:preview.layerTrace||[],
    traceLessons:options.traceEnglish===true?preview.plans?.map((plan,index)=>({term:terms[index],
      lessons:plan.entries.filter(row=>row.title==='English'&&row.groups.includes('Grade 8 6'))
        .map(row=>({day:row.day,start:row.start,length:row.length})),
      meetings:plan.entries.filter(row=>row.type!=='class'&&row.teachers.length>1&&row.day!=null).length,
      individualCommitments:plan.entries.filter(row=>row.movableCommitment&&row.teachers.length===1&&row.day!=null).length})):undefined};
  const breaches=(preview.metrics||[]).flatMap((rows,index)=>Object.entries(caps).flatMap(([subject,cap])=>{
    const count=rows.find(row=>row.period===8)?.subjects?.[subject]||0;
    return count>cap?[terms[index]+' '+subject+' P08 '+count+' exceeds '+cap]:[];
  }));
  if(breaches.length)return {...summary,status:preview.complete?'cap':summary.status,problems:[...summary.problems,...breaches]};
  if(!preview.complete)return summary;
  const registry=roomRegistry_(saved),scenario=year===2026?'current':Number(year)===2027?'all':String(year);
  const plans=preview.plans.map((plan,index)=>{
    const term=terms[index],targets=roomPlanGroups_(scenario,term,saved);
    const wholeClassRotation=[...new Set(preview.rotationPairs.map(row=>row.groups.join(' / ')))].map(group=>({
      group,pass:true,detail:'Same bell slots in both semesters.'
    }));
    return {...plan,term,year:Number(year),scenario,targets,wholeClassRotation,
      roomEvents:roomDraft_(scenario,term,saved,targets,registry.assignments,plan).events};
  });
  return {...summary,plans,caps,signature:preview.fingerprints.join(':'),metrics:preview.metrics};
}
function getStagingTimetableSolverAssets(){
  requireStagingPilotAccess_();
  requireSchoolPlannerEditor_();
  return JSON.parse(HtmlService.createHtmlOutputFromFile('TimetableSolverWorker').getContent());
}

function requirePlanTransferOwner_(){
  requireSchoolPlannerEditor_();
  const caller=Session.getActiveUser().getEmail();
  if(!caller||caller.toLowerCase()!==Session.getEffectiveUser().getEmail().toLowerCase())
    throw new Error('The portal owner must export or import a school-year plan.');
}

function planTransferRecord_(key,year){
  const parts=key.split('|');
  if(['SCHEDULE-year-limits','AY-link','AY-setup','AY-structure','AY-roster','AY-classes','AY-eligibility','AY-rows',
    'AY-combinations','AY-subject-groups','AY-working-group','AY-pitch-duty','AY-duty-locations',
    'AY-pickup-locations','ROOM-resource','ROOM-assignment','RESOURCE-staff'].includes(parts[0]))
    return parts[1]===String(year);
  return parts[0]==='ANALYTICS'&&['size','blocked','enrollment','cap'].includes(parts[1])&&parts[2]===String(year);
}

function planTransferMainKey_(key,year){
  const [kind,scope,term,part,...rest]=key.split('|');
  return kind==='SCHEDULE'&&scope===String(year)&&/^S[1-9]\d?$/.test(term||'')&&!rest.length&&
    (part===undefined||/^(?:count|archive|\d+)$/.test(part));
}

function planTransferRecords_(saved,year,includeMain=false){
  return Object.fromEntries(Object.entries(saved).filter(([key])=>planTransferRecord_(key,year)||
    includeMain&&(planTransferMainKey_(key,year)||key==='SCHEDULE-classes-room-defaults|'+year))
    .sort(([a],[b])=>a.localeCompare(b)));
}

function planTransferHash_(value){
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value));
}

function planTransferClassShape_(state){
  return planTransferCanonicalClasses_(Object.fromEntries(Object.entries(state.semesters||{}).map(([term,subjects])=>
    [term,subjects.map(subject=>[subject.id,subject.groups.map(group=>
      [group.row,group.grade,group.name,group.periods,group.assigned,group.members||[]])])])));
}

function planTransferCanonicalClasses_(semesters){
  return Object.fromEntries(Object.entries(semesters).map(([term,subjects])=>[term,subjects.map(([subject,groups])=>
    [subject,groups.filter(([,grade,,,assigned])=>grade||assigned.length)
      .map(([row,grade,name,periods,assigned,members])=>[row,grade,name,periods,[...assigned].sort(),[...members].sort()])
      .sort((a,b)=>String(a[0]).localeCompare(String(b[0])))])
    .sort((a,b)=>a[0].localeCompare(b[0]))]));
}

function exportSchoolYearPlan(year){
  requirePlanTransferOwner_();
  const saved=PropertiesService.getScriptProperties().getProperties();
  const state=schoolYearState_(year,saved), terms=schoolTermIds_(state.structure);
  if(!state.semesters)throw new Error('Set up this school year before exporting.');
  const plan={version:1,year,records:planTransferRecords_(saved,year),
    classes:planTransferClassShape_(state),mains:{},roomDefaults:null,buildPolicies:{}};
  for(const term of terms){
    const policy=timetableHardPolicy_(saved,year,term);
    if(policy)plan.buildPolicies[term]=policy;
    const draft=readScheduleDraft_(saved,scheduleVariantKey_(year,term,''));
    if(!draft.revision||!draft.entries.length)throw new Error('Save a Main Timetable for '+term+' before exporting.');
    plan.mains[term]={setup:draft.setup,entries:draft.entries};
  }
  const file=saved['SCHEDULE-classes-room-defaults|'+year];
  if(file)plan.roomDefaults=JSON.parse(DriveApp.getFileById(file).getBlob().getDataAsString());
  return JSON.stringify(plan);
}

function importTimetableBuildSetup(year,raw){
  requirePlanTransferOwner_();
  if(typeof raw!=='string'||raw.length>4000000)throw Error('Choose a plan file under 4 MB.');
  const plan=JSON.parse(raw);
  if(plan.version!==1||String(plan.year)!==String(year)||Number(year)<=FIRST_ALLOCATION_YEAR)
    throw Error('Choose a setup export for the selected planning year.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(),saved=store.getProperties();
    const state=schoolYearState_(year,saved),terms=schoolTermIds_(state.structure);
    if(!plan.classes||JSON.stringify(planTransferCanonicalClasses_(plan.classes))!==JSON.stringify(planTransferClassShape_(state)))
      throw Error('Classes differ between the export and this year. Reconcile the allocations before importing build rules.');
    if(terms.length<2||terms.some(term=>!plan.buildPolicies?.[term]))
      throw Error('The export must include validated build rules for every semester.');
    const payloads={};
    for(const term of terms){
      const policy=plan.buildPolicies[term],source=plan.mains?.[term];
      if(!source?.entries?.length||!policy.bells||!policy.rooms||!policy.linked||!policy.seats||!Array.isArray(policy.meetings)||
        !Array.isArray(policy.coreSubjects)||!Array.isArray(policy.contactResponsibilities)||!Array.isArray(policy.mathsSubjects)||
        !Array.isArray(policy.afterMathsSlots))throw Error(term+' is missing build setup or its validation timetable.');
      const draft=getScheduleDraft(year,term,'');
      const accepted=normalizeScheduleDraft_(source);
      const meetings=accepted.entries.filter(entry=>entry.type!=='class');
      const identity=entry=>JSON.stringify([entry.id,entry.title,entry.type,entry.length,entry.roomId||'',
        entry.teachers.map(scheduleTeacherKey_).sort()]);
      const expected=new Set(policy.meetings.map(identity));
      const present=new Set(meetings.map(identity));
      const omitted=policy.meetings.filter(entry=>!present.has(identity(entry)));
      if(meetings.some(entry=>!expected.has(identity(entry))||entry.day==null)||
        omitted.some(entry=>entry.title!=='RAIL · RAIL OG')||
        (omitted.length&&meetings.filter(entry=>entry.title==='RAIL · RAIL OG').length!==1))
        throw Error(term+' · The validation timetable has different commitments or attendees.');
      const {rules,linkFamilies,subjectLinks,mathsLinks,mathsCutoffEnabled}=accepted.setup;
      const validated={...policy,meetings,setupRules:rules,
        linkedSetup:{linkFamilies,subjectLinks,mathsLinks,mathsCutoffEnabled}};
      const issues=timetablePolicyOutputIssues_(accepted,validated,draft.catalog);
      if(issues.length)throw Error(term+' · '+issues[0]);
      payloads['SCHEDULE-hard-policy|'+year+'|'+term]=validated;
    }
    if(plan.roomDefaults)payloads['SCHEDULE-classes-room-defaults|'+year]=plan.roomDefaults;
    const writes={},files=[];
    try{
      for(const [key,payload] of Object.entries(payloads)){
        const data=JSON.stringify(payload),file=DriveApp.createFile('Timetable Setup '+key+'.json',data,MimeType.PLAIN_TEXT);
        files.push(file);
        if(file.getBlob().getDataAsString()!==data)throw Error('Drive could not verify the build setup.');
        writes[key]=file.getId();
      }
      store.setProperties(writes);
    }catch(error){
      for(const key of Object.keys(writes)){
        if(Object.hasOwn(saved,key))store.setProperty(key,saved[key]);else store.deleteProperty(key);
      }
      for(const file of files)file.setTrashed(true);
      throw error;
    }
    return {terms};
  }finally{lock.releaseLock();}
}

function planTransferInspect_(year,raw,saved){
  if(typeof raw!=='string'||raw.length>4000000)throw new Error('Choose a plan file under 4 MB.');
  const plan=JSON.parse(raw);
  if(plan.version!==1||String(plan.year)!==String(year)||!plan.records||!plan.mains||!plan.classes)
    throw new Error('This file does not contain a plan for the selected school year.');
  if(Number(year)<=FIRST_ALLOCATION_YEAR)throw new Error('Choose a planning year after the base year.');
  const before=planTransferRecords_(saved,year,true);
  const after={...saved};
  for(const key of Object.keys(before))delete after[key];
  for(const [key,value] of Object.entries(plan.records)){
    if(!planTransferRecord_(key,year)||typeof value!=='string'||Utilities.newBlob(value).getBytes().length>8500)
      throw new Error('The file contains an unsupported setup record.');
    if(key.startsWith('ROOM-assignment|')){
      if(value&&!/^[\w-]{1,100}$/.test(value))throw new Error('The file has an invalid room assignment.');
    }else if(!key.startsWith('AY-link|'))JSON.parse(value);
    after[key]=value;
  }
  const state=schoolYearState_(year,after), terms=schoolTermIds_(state.structure);
  if(planTransferHash_(JSON.stringify(planTransferClassShape_(state)))!==
    planTransferHash_(JSON.stringify(planTransferCanonicalClasses_(plan.classes))))
    throw new Error('The Classes allocations differ on this portal. Check the existing year structure and roster before importing.');
  if(Object.keys(plan.mains).length!==terms.length||terms.some(term=>!plan.mains[term]))
    throw new Error('The plan needs a Main Timetable for each active semester.');
  const mains=Object.fromEntries(terms.map(term=>[term,normalizeScheduleDraft_(plan.mains[term])]));
  const report=terms.map(term=>{
    const draft=mains[term], expected=(state.semesters[term]||[]).filter(s=>!s.breakDuty)
      .reduce((sum,s)=>sum+effectiveGroups_(state,s,term).filter(group=>group.grade&&group.assigned.length)
        .reduce((n,group)=>n+group.periods,0),0);
    const unplaced=draft.entries.filter(entry=>entry.day==null).reduce((sum,entry)=>sum+entry.length,0);
    if(!draft.entries.length||unplaced||timetableRequiredIssues_(draft).size)
      throw new Error(term+' has an unplaced block or a required-rule conflict.');
    const mainKey=scheduleVariantKey_(year,term,'');
    return {term,teaching:draft.entries.filter(entry=>entry.type==='class').reduce((sum,entry)=>sum+entry.length,0),
      total:draft.entries.reduce((sum,entry)=>sum+entry.length,0),expected,
      meetings:draft.entries.filter(entry=>entry.id.startsWith('working-')&&entry.teachers.length>1).length,
      previous:readScheduleDraft_(saved,mainKey).entries.length};
  });
  return {plan,before,mains,report,state,
    token:planTransferHash_(raw+'\n'+JSON.stringify(before))};
}

function previewSchoolYearPlanImport(year,raw){
  requirePlanTransferOwner_();
  const {before,plan,report,state,token}=planTransferInspect_(year,raw,PropertiesService.getScriptProperties().getProperties());
  return {year,token,semesters:report,staff:state.teachers.length,existingRecords:Object.keys(before).length,
    incomingRecords:Object.keys(plan.records).length,roomGroups:Object.values(plan.roomDefaults||{})
      .reduce((sum,groups)=>sum+Object.keys(groups).length,0)};
}

function importSchoolYearPlan(year,raw,token){
  requirePlanTransferOwner_();
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties();
    const {plan,before,mains,report,token:expected}=planTransferInspect_(year,raw,store.getProperties());
    if(token!==expected)throw new Error('The saved plan or import file changed. Preview it again.');
    const folder=DriveApp.createFolder('Periodic Table plan transfer '+year+' '+Utilities.getUuid());
    const saveFile=(name,data)=>{
      const value=JSON.stringify(data);
      const file=folder.createFile(name,value,MimeType.PLAIN_TEXT);
      if(file.getBlob().getDataAsString()!==value)throw new Error('Drive did not verify the transfer file.');
      return file.getId();
    };
    saveFile('Previous school year records.json',before);
    const writes={...plan.records};
    if(plan.roomDefaults)writes['SCHEDULE-classes-room-defaults|'+year]=saveFile('Classes room defaults.json',plan.roomDefaults);
    const mainPayloads={};
    for(const [term,draft] of Object.entries(mains)){
      const key=scheduleVariantKey_(year,term,''), revision=Utilities.getUuid();
      writes[key]=revision;
      mainPayloads[key]=scheduleDraftWrites_(key,draft,revision,true);
    }
    const archive=saveFile('Main Timetables.json',mainPayloads);
    for(const key of Object.keys(mainPayloads))writes[key+'|archive']=archive;
    try{
      for(const key of Object.keys(before))if(!Object.hasOwn(writes,key))store.deleteProperty(key);
      store.setProperties(writes);
      const readback=store.getProperties();
      for(const item of report){
        const draft=readScheduleDraft_(readback,scheduleVariantKey_(year,item.term,''));
        if(draft.entries.length!==mains[item.term].entries.length)throw new Error('Main Timetable readback failed.');
      }
    }catch(error){
      for(const key of Object.keys(writes))if(!Object.hasOwn(before,key))store.deleteProperty(key);
      store.setProperties(before);
      throw error;
    }
    return {year,semesters:report,backup:folder.getUrl()};
  }finally{lock.releaseLock();}
}

function listTimetableReviewDrafts(year,term){
  requireSchoolPlannerEditor_();
  const saved=PropertiesService.getScriptProperties().getProperties();
  requireSchoolTerm_(year,term,saved);
  return scheduleVariants_(saved,year,term);
}

function importTimetableReviewDrafts(year,raw,name){
  requirePlanTransferOwner_();
  const label=String(name||'').trim(), targetYear=Number(year);
  if(!/^\d{4}$/.test(String(year))||!label||label.length>70||typeof raw!=='string'||raw.length>1000000)
    throw new Error('Choose a school year, draft name and valid timetable file.');
  const bundle=JSON.parse(raw);
  if(bundle.format!=='timetable-review-pair'||bundle.year!==targetYear||
      !Array.isArray(bundle.terms)||bundle.terms.length!==2||
      new Set(bundle.terms.map(item=>item.term)).size!==2||
      !Array.isArray(bundle.rotation)||bundle.rotation.length!==2||new Set(bundle.rotation).size!==2)
    throw new Error('Choose a paired timetable review file for this year.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getScriptProperties(), saved=store.getProperties(), payload={}, pointers={};
    const records=bundle.terms.map(({term,draft:input})=>{
      requireSchoolTerm_(targetYear,term,saved);
      if(scheduleVariants_(saved,targetYear,term).some(item=>item.name.toLowerCase()===label.toLowerCase()))
        throw new Error('A draft already uses that name in '+term+'.');
      const draft=normalizeScheduleDraft_(input,true);
      if(draft.entries.some(row=>row.day===null)||timetableRequiredIssues_(draft).size)
        throw new Error('The review file contains unplaced blocks or required rule failures.');
      const life=draft.entries.filter(row=>row.title==='Life Skills');
      const meetings=draft.entries.filter(row=>row.type!=='class');
      if(life.length!==18||new Set(life.flatMap(row=>row.groups)).size!==18||
        life.some(row=>row.day!==0||row.start!=='p2'||!row.locked)||
        meetings.length!==9||meetings.some(row=>row.day===0&&row.start==='p2'))
        throw new Error('The review file must contain the 18 locked Sunday P02 Life Skills blocks and nine meetings.');
      const tally=timetableCoreByPeriod_(draft,['english','maths','maths essential','maths enriched','science','arabic']);
      if(tally.map(row=>row.total).join()!=='90,90,90,90,90,90,72,72')
        throw new Error('The review file does not cover all class slots.');
      const p08=tally[7].subjects;
      if(Object.entries({Arabic:12,Science:10,English:6,Maths:6}).some(([subject,cap])=>(p08[subject]||0)>cap))
        throw new Error('The review file exceeds a P08 subject cap.');
      const id='draft-'+Utilities.getUuid(), key=scheduleVariantKey_(targetYear,term,id), revision=Utilities.getUuid();
      payload[key]=scheduleDraftWrites_(key,draft,revision,true);
      pointers[key]=revision;
      pointers[key+'|name']=label;
      return {term,id,key,draft,p08};
    });
    if(!timetableRotationPlanSignature_(records.map(record=>record.draft),bundle.rotation))
      throw new Error('The two semesters do not preserve the locked rotations.');
    const file=DriveApp.createFile('Timetable review drafts '+targetYear+' '+Utilities.getUuid()+'.json',
      JSON.stringify(payload),MimeType.PLAIN_TEXT);
    try{
      for(const {key} of records)pointers[key+'|archive']=file.getId();
      for(const {key,draft} of records){
        const restored=readScheduleDraft_(pointers,key);
        if(restored.entries.length!==draft.entries.length)throw new Error('Could not verify the draft archive.');
      }
      store.setProperties(pointers);
    }catch(error){
      for(const key of Object.keys(pointers))store.deleteProperty(key);
      file.setTrashed(true);
      throw error;
    }
    return records.map(({term,id,p08})=>({term,id,name:label,p08}));
  }finally{lock.releaseLock();}
}
const COVER_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
const COVER_SHEETS = {
  'Cover setup': ['Setting', 'Value', 'Instructions'],
  'Teachers': ['Teacher ID', 'Teacher', 'Department', 'Role', 'S1 load', 'S2 load', 'Source note'],
  'Timetable': ['Teacher ID', 'Semester', 'Day', 'Period', 'Type', 'Class or commitment', 'Section', 'Room'],
  'Absences': ['Date', 'Teacher ID', 'Period (blank = all)'],
  'Availability': ['Date', 'Teacher ID', 'Period (blank = all)', 'Status'],
  'Cover proposal': ['Date', 'Period', 'Absent teacher', 'Class', 'Section', 'Room', 'Cover teacher', 'Weekly load before', 'Weekly load after', 'Reason', 'Review flag'],
  'Cover log': ['Date', 'Week of', 'Semester', 'Period', 'Absent ID', 'Absent teacher', 'Class', 'Section', 'Room', 'Cover ID', 'Cover teacher', 'Weekly load after', 'Reason', 'Review flag', 'Confirmed at', 'Status'],
  'Weekly load': ['Teacher', 'Department', 'Role', 'Scheduled', 'Confirmed cover', 'Proposed cover', 'Projected total', 'All-time confirmed cover']
};

function writeRows_(sheet, start, rows) {
  if (!rows.length) return;
  const last = start + rows.length - 1;
  if (last > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), last - sheet.getMaxRows());
  // Text IDs retain leading zeroes in the roster, timetable, and ledger.
  const idColumns = {'Teachers': [1], 'Timetable': [1], 'Cover log': [5, 10], 'Portal cover records': [2]}[sheet.getName()] || [];
  for (const column of idColumns) sheet.getRange(start, column, rows.length, 1).setNumberFormat('@');
  const safe = rows.map(row => row.map(value => typeof value === 'string' && value.startsWith('=') ? "'" + value : value));
  sheet.getRange(start, 1, rows.length, rows[0].length).setValues(safe);
}

function coverSheet_(name) {
  const sheet = coverStore_.getSheetByName(name);
  if (!sheet) throw new Error('Cover storage is missing the '+name+' table.');
  return sheet;
}

function coverWorkbookRows_(name) {
  const sheet = coverSheet_(name);
  const count = sheet.getLastRow() - 1;
  return count > 0 ? sheet.getRange(2, 1, count, COVER_SHEETS[name].length).getValues() : [];
}

const COVER_PORTAL_EVENTS='Portal cover records';
let coverEventCache_;

function coverEvents_(){
  if(coverEventCache_)return coverEventCache_;
  const sheet=coverStore_.getSheetByName(COVER_PORTAL_EVENTS);
  const count=sheet?sheet.getLastRow()-1:0;
  coverEventCache_=count>0?sheet.getRange(2,1,count,5).getValues().map(([kind,key,transaction,by,value])=>
    {
      const row=JSON.parse(value);
      return {kind,key:kind==='Teachers'&&row?coverRecordKey_(kind,row):String(key),transaction,by,row};
    }):[];
  return coverEventCache_;
}

function coverRecordKey_(kind,row){
  if(kind==='Teachers')return String(row[0]);
  if(kind==='Timetable')return coverKey_(row[0],row[1],row[2],row[3]);
  const date=coverDate_(row[0]);
  return kind==='Cover log'?coverKey_(date,row[2],row[3],row[4],row[9]):coverKey_(date,row[1],row[2]);
}

function coverRows_(name){
  const rows=coverWorkbookRows_(name);
  if(!['Absences','Availability','Cover log','Teachers','Timetable'].includes(name))return rows;
  const records=new Map(rows.filter(row=>row[0]).map(row=>[coverRecordKey_(name,row),row]));
  for(const item of coverEvents_()){
    if(item.kind!==name)continue;
    if(item.row)records.set(item.key,item.row);
    else records.delete(item.key);
  }
  return [...records.values()].map(row=>['Teachers','Cover log'].includes(name)?row.map(iqraDisplayName_):row);
}

function writeCoverEvents_(records,transaction){
  if(!records.length)return;
  let sheet=coverStore_.getSheetByName(COVER_PORTAL_EVENTS);
  if(!sheet)sheet=coverStore_.insertSheet(COVER_PORTAL_EVENTS);
  if(!sheet.getLastRow())writeRows_(sheet,1,[['Record type','Record key','Confirmation ID','Changed by','Record']]);
  const email=Session.getActiveUser().getEmail().toLowerCase();
  writeRows_(sheet,sheet.getLastRow()+1,records.map(({kind,key,row})=>
    [kind,key,transaction,email,JSON.stringify(row)]));
  coverEventCache_=null;
}

function withCoverLock_(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const result = work();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function coverDate_(value) {
  const iso = value instanceof Date ? Utilities.formatDate(value, 'Asia/Bahrain', 'yyyy-MM-dd') : String(value).trim();
  const date = new Date(iso + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
    throw new Error('Enter a valid date in YYYY-MM-DD format.');
  }
  return iso;
}

function dateWithOffset_(iso, offset) {
  const date = new Date(iso + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function coverKey_(...parts) {
  return parts.join('|');
}

function manualCoverProvider_(selection, teachers) {
  if(typeof selection!=='string')return null;
  if(selection.startsWith('manual:hr:'))return teachers.get(selection)?.hrProfile?{id:selection,kind:'other'}:null;
  let name, id, kind;
  if(selection==='manual:self'){
    const email=Session.getActiveUser().getEmail().toLowerCase();
    if(!email||!email.includes('@'))return null;
    name=email.split('@')[0].split(/[._-]+/).filter(Boolean).map(part=>part[0].toUpperCase()+part.slice(1)).join(' ');
    id='manual:self:'+Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,email));
    kind='self';
  }else if(selection.startsWith('manual:other:')){
    name=selection.slice('manual:other:'.length).normalize('NFKC').trim().replace(/ +/g,' ');
    if(!/^[\p{L}][\p{L}\p{M} .’'\-]{0,79}$/u.test(name))throw new Error('Enter a valid cover provider name of up to 80 characters.');
    id='manual:other:'+encodeURIComponent(name.toLowerCase());
    kind='other';
  }else return null;
  const words=value=>String(value).normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}]+/gu)?.sort().join(' ');
  const match=[...teachers.values()].find(person=>(!person.manual||kind==='other'&&(person.manual==='self'||person.hrProfile))&&words(person.name)===words(name));
  if(match)return {id:match.id,kind};
  if(!teachers.has(id))teachers.set(id,{id,name,department:'',departmentLabel:'',role:'Regular',scheduled:0,load:0,confirmed:0,history:0,manual:kind});
  return {id,kind};
}

function coverSplitIdentity_(slot, detail) {
  const subject=String(detail?.subject||slot?.label||'').toLowerCase().replace(/\s+[678]$/,'');
  const group=String(detail?.group??slot?.section??'').trim();
  const published=detail?.group!=null;
  const grade=Number(detail?.grade||group.match(/^Grade ([678])\b/i)?.[1]||String(slot?.label||'').match(/\s([678])$/)?.[1]);
  const section=group.replace(/^Grade [678]\s+/i,'');
  if(/^visual arts?$/.test(subject)&&grade>6){
    const half=section.match(published?/^([1-6])([12])$/:/^([1-6])([AB])$/i);
    if(half)return {key:'art:'+grade+':'+half[1],half:half[2].toUpperCase()};
  }
  if(/^(pe|physical education)$/.test(subject)&&grade>=6&&grade<=8){
    const half=section.match(published||/^\d{2}$/.test(section)?/^([1-6])([12])$/:/^([1-6])([AB])$/i);
    if(half)return {key:'pe:'+grade+':'+half[1],half:half[2].toUpperCase()};
  }
  if(/^(music|drama)$/.test(subject)&&grade>=6&&grade<=8){
    const number=section.match(published?/^[12]([1-6])$/:/^([1-6])[AB]?$/i);
    if(number)return {key:'rotation:'+grade+':'+number[1],half:subject};
  }
  return null;
}

function readCoverPlan_(options = {}) {
  const settings = coverRows_('Cover setup');
  const week = coverDate_(options.week || settings[0][1]);
  const semester = Number(options.semester || settings[1][1]);
  if (new Date(week + 'T00:00:00Z').getUTCDay() !== 0 ||
      (!options.requireSchedule&&!options.roster?![1,2].includes(semester):!Number.isInteger(semester)||semester<1||semester>99)) {
    throw new Error('Choose a Sunday and an available semester in Cover setup.');
  }
  const dates = COVER_DAYS.map((day, index) => dateWithOffset_(week, index));
  const teachers = new Map();
  for (const [rawId, name, department, role, s1, s2] of options.roster||coverRows_('Teachers')) {
    if ([rawId, name, department, role, s1, s2].every(value => value === '')) continue;
    const id = String(rawId).trim();
    const scheduled = semester === 1 ? s1 : s2;
    if (!id || !name || teachers.has(id) || !['Cover', 'Regular', 'Leader', 'Principal', 'Excluded', 'Inactive'].includes(role)
        || !Number.isInteger(scheduled) || scheduled < 0) {
      throw new Error('Check the teacher ID, role and semester load for ' + (name || id || 'a blank roster entry') + '.');
    }
    teachers.set(id, {id, name, department: String(department).trim().toLowerCase(), departmentLabel: department,
      role, scheduled, load: scheduled, confirmed: 0, history: 0});
  }

  for(const person of options.hrProfiles||[])teachers.set(person.id,{id:person.id,name:person.name,department:'',departmentLabel:'',
    role:'Regular',scheduled:0,load:0,confirmed:0,history:0,manual:'other',hrProfile:person});
  const manualSelf=manualCoverProvider_('manual:self',teachers);
  const manualSelections=new Map((options.nominations||[]).map(([key,id])=>[key,
    id.startsWith('manual:combine:')?id:manualCoverProvider_(id,teachers)?.id||id]));
  const manualReplacement=manualCoverProvider_(options.manualReplacement,teachers);
  const resolveProvider=selection=>manualCoverProvider_(selection,teachers)?.id||selection;
  const outsideHelpers=[...new Set((options.outsideHelpers||[]).map(resolveProvider))]
    .map(id=>teachers.get(id)).filter(teacher=>teacher?.manual==='other');
  const handovers=new Map([...(options.handovers||[]).map(([absent,provider,limit])=>[absent,{provider:resolveProvider(provider),limit}]),
    ...(options.savedHandovers||[]).map(([absent,provider,limit])=>[absent,{provider,limit}])]);
  const periodBlocks=new Map();
  for(const [provider,periods] of options.periodBlocks||[]){
    const id=resolveProvider(provider);
    periodBlocks.set(id,new Set([...(periodBlocks.get(id)||[]),...periods]));
  }
  for(const [id,periods] of options.savedPeriodBlocks||[])
    periodBlocks.set(id,new Set([...(periodBlocks.get(id)||[]),...periods]));
  const timetable = new Map();
  for (const [id, term, day, period, type, label, section, room] of options.timetable||coverRows_('Timetable')) {
    if (Number(term) !== semester) continue;
    const key = coverKey_(id, day, period);
    if (!teachers.has(String(id)) || !COVER_DAYS.includes(day) || !Number.isInteger(period) || period < 1 || period > 8
        || !['Class', 'Blocked', 'SL duty'].includes(type) || timetable.has(key)) {
      throw new Error('Check the timetable entry for ' + [id, day, period].join(' / ') + '.');
    }
    timetable.set(key, {type, label, section, room});
  }

  function datedEntries(name) {
    const result = new Map();
    for (const [rawDate, rawId, period, status] of coverRows_(name).concat(options[name] || [])) {
      if ([rawDate, rawId, period, status].every(value => value === '' || value === undefined)) continue;
      const date = coverDate_(rawDate);
      if (date < week || date > dates[4]) continue;
      const id = String(rawId).trim();
      if (!teachers.has(id) || (period !== '' && (!Number.isInteger(period) || period < 1 || period > 8))
          || (name === 'Availability' && !['Available', 'Unavailable'].includes(status))) {
        throw new Error('Check the ' + name + ' entry for ' + date + ' / ' + id + '.');
      }
      for (const slot of period === '' ? [1, 2, 3, 4, 5, 6, 7, 8] : [period]) {
        const key = coverKey_(date, slot, id);
        const value = name === 'Absences' ? 'Absent' : status;
        if (result.has(key) && result.get(key) !== value) throw new Error('Conflicting availability for ' + key + '.');
        result.set(key, value);
      }
    }
    return result;
  }

  const absences = datedEntries('Absences');
  const availability = datedEntries('Availability');
  const booked = new Map();
  const covered = new Set();
  const inherited=new Map();
  const dailyCounts = new Map();
  if (options.date) {
    const day = COVER_DAYS[dates.indexOf(options.date)];
    for (const [key,slot] of timetable) {
      const [id,slotDay] = key.split('|');
      if (slotDay===day && slot.type==='Class') dailyCounts.set(id,(dailyCounts.get(id)||0)+1);
    }
  }
  for (const row of coverRows_('Cover log')) {
    if (row[15] !== 'Confirmed') continue;
    if(options.replacing&&coverRecordKey_('Cover log',row)===coverRecordKey_('Cover log',options.replacing))continue;
    const date = coverDate_(row[0]);
    const [, , term, period, absentId, , , , , coverId] = row;
    const teacher = teachers.get(String(coverId));
    if (teacher) teacher.history++;
    if (!dates.includes(date)) continue;
    if (Number(term) !== semester) throw new Error('This week already has confirmed cover in a different semester.');
    const key = coverKey_(date, period, coverId);
    const absentKey = coverKey_(date, period, absentId);
    const pair=row[16]?.pair||'';
    if ((booked.has(key)&&(!pair||booked.get(key)!==pair)) || covered.has(absentKey)) throw new Error('Duplicate confirmed cover for ' + date + ' P' + period + '.');
    const day = COVER_DAYS[dates.indexOf(date)];
    const commitment = timetable.get(coverKey_(coverId, day, period));
    const combined=row[16]?.combined===true;
    if (!options.replacing&&(absences.has(key) || availability.get(key) === 'Unavailable' ||
        (commitment && !combined && !(teacher && teacher.role === 'Leader' && commitment.type === 'SL duty')))) {
      throw new Error('Confirmed cover conflicts with availability for ' + key + '. Void the affected Cover log row and rebuild.');
    }
    const firstCoverAtTime = !booked.has(key);
    booked.set(key,pair);
    covered.add(absentKey);
    const absent=String(absentId);
    if(date===options.date&&handovers.get(absent)?.provider===String(coverId))
      inherited.set(absent,(inherited.get(absent)||0)+1);
    if (teacher&&!combined) {
      if (date===options.date && firstCoverAtTime) {
        dailyCounts.set(teacher.id,(dailyCounts.get(teacher.id)||0)+1);
      }
      teacher.confirmed++;
      teacher.load++;
    }
  }

  const jobs = [];
  if(options.replacing){
    const [rawDate,,,period,id,,label,section,room]=options.replacing;
    const date=coverDate_(rawDate), teacher=teachers.get(String(id));
    if(!teacher)throw new Error('The absent teacher is missing from the cover roster.');
    jobs.push({date,day:COVER_DAYS[dates.indexOf(date)],period:Number(period),teacher,department:teacher.department,label,section,room});
  }else{
  dates.forEach((date, index) => {
    if(options.date&&date!==options.date)return;
    const day = COVER_DAYS[index];
    for (let period = 1; period <= 8; period++) {
      for (const teacher of teachers.values()) {
        const key = coverKey_(date, period, teacher.id);
        if (!absences.has(key) || covered.has(key)) continue;
        const slot = timetable.get(coverKey_(teacher.id, day, period));
        if (slot && slot.type === 'Class') jobs.push({date, day, period, teacher, department: teacher.department, ...slot});
      }
    }
  });
  }

  const roster = Array.from(teachers.values()).filter(teacher => !teacher.manual&&!['Inactive','Excluded'].includes(teacher.role))
    .sort((a, b) => a.history - b.history || a.name.localeCompare(b.name));
  const scheduledIds=new Set([...timetable.keys()].map(key=>key.split('|')[0]));
  const departmentKey=job=>coverKey_(job.teacher.id,job.period);
  const departmentRequired=job=>options.departmentOnly?.has(departmentKey(job))===true;
  function companion(job,teacher){
    const absentKey=coverKey_(job.teacher.id,job.day,job.period), availableKey=coverKey_(teacher.id,job.day,job.period);
    const slot=timetable.get(availableKey);
    if(slot?.type!=='Class')return null;
    const first=coverSplitIdentity_(job,options.details?.get(absentKey));
    const second=coverSplitIdentity_(slot,options.details?.get(availableKey));
    return first&&second&&first.key===second.key&&first.half!==second.half?slot:null;
  }
  function exclusion(job,teacher,combine=false,selfSelected=false) {
    const key = coverKey_(job.date, job.period, teacher.id);
    const slot = timetable.get(coverKey_(teacher.id, job.day, job.period));
    if(teacher.role==='Excluded')return {kind:'Teachers',reason:'Excluded from taking cover in the cover roster.'};
    if(teacher.role==='Inactive')return {kind:'Teachers',reason:'Inactive in the cover roster.'};
    if(teacher.id===job.teacher.id)return {kind:'Absences',reason:'This is the absent teacher.'};
    if(options.excluded?.has(teacher.id))return {kind:'Date exclusion',reason:'Excluded from taking cover for this date.'};
    if(teacher.hrProfile&&!teacher.hrProfile.availability[COVER_DAYS.indexOf(job.day)]?.includes(job.period))
      return {kind:'Availability',reason:'This period is outside the HR helper’s saved availability.'};
    if(periodBlocks.get(teacher.id)?.has(job.period))return {kind:'Cover setup',reason:'Blocked from taking cover in this period.'};
    if(departmentRequired(job)&&(!job.department||teacher.department!==job.department))
      return {kind:'Department',reason:job.department?
        'This lesson requires cover from '+job.teacher.departmentLabel+'.':'The absent teacher has no department recorded.'};
    if(absences.has(key))return {kind:'Absences',reason:'Recorded absent during this period.'};
    if(booked.has(key))return {kind:'Cover log',reason:'Already confirmed to cover another lesson in this period.'};
    if(availability.get(key)==='Unavailable')return {kind:'Availability',reason:'Marked unavailable during this period.'};
    const explicitlyAvailable=availability.get(key)==='Available'||periodBlocks.has(teacher.id);
    if(!selfSelected&&teacher.role==='Principal'&&!explicitlyAvailable)return {kind:'Availability',reason:'The Principal needs an explicit availability record for this period.'};
    if(!selfSelected&&options.requireSchedule&&!teacher.manual&&!scheduledIds.has(teacher.id)&&!explicitlyAvailable)
      return {kind:'Availability',reason:'No entries in the approved timetable for this teacher. Explicit availability is required.'};
    if(combine)return companion(job,teacher)?null:{kind:'Timetable',reason:'No matching split class in this period.'};
    if(slot&&!(slot.type==='SL duty'&&teacher.role==='Leader'))return {kind:'Timetable',
      reason:(slot.type==='Class'?'Teaching ':slot.type==='Blocked'?'Protected commitment: ':'Subject leader duty: ')+slot.label+'.'};
    if(teacher.dailyRemaining===0) return {kind:'Load',reason:'This teacher has reached their daily contact limit.'};
    if(teacher.loadAtStart>=27&&['Cover','Leader'].includes(teacher.role))
      return {kind:'Load',reason:'This teacher has reached the 27-period cover limit.'};
    return null;
  }
  for(const teacher of teachers.values()){
    teacher.loadAtStart=teacher.load;
    teacher.deficit=options.deficits?.get(teacher.id)||0;
    const dailyCap=teacher.manual==='other'?(COVER_DAYS[dates.indexOf(options.date)]==='Thu'?6:8):teacher.deficit>0?7:6;
    teacher.dailyRemaining=options.date ? Math.max(0,dailyCap-(dailyCounts.get(teacher.id)||0)) : Infinity;
  }
  const jobsByKey=new Map(jobs.map(job=>[departmentKey(job),job]));
  const peSets=new Map(), primary=new Map(), pairKeys=new Map();
  if(options.combinePE){
    for(const job of jobs){
      const split=coverSplitIdentity_(job,options.details?.get(coverKey_(job.teacher.id,job.day,job.period)));
      if(!split?.key.startsWith('pe:'))continue;
      const key=coverKey_(job.date,job.period,split.key);
      if(!peSets.has(key))peSets.set(key,[]);
      peSets.get(key).push({job,half:split.half});
    }
    for(const [key,items] of peSets)if(items.length===2&&items[0].half!==items[1].half){
      primary.set(items[1].job,items[0].job);pairKeys.set(items[0].job,key);
    }
  }
  const leaders=jobs.filter(job=>!primary.has(job));
  const fixed=new Map(), reserved=new Map(), manualLoads=new Map(), rejected=[], accepted=[];
  const timeKey=(job,teacher)=>coverKey_(job.date,job.period,teacher.id);
  const siblings=new Map([...primary].map(([sibling,first])=>[first,sibling]));
  const requestsFor=(job,provider)=>[job,siblings.get(job)].filter(other=>other&&handovers.get(other.teacher.id)?.provider===provider);
  const meetsLimit=(job,provider)=>requestsFor(job,provider).every(other=>
    (inherited.get(other.teacher.id)||0)<handovers.get(other.teacher.id).limit);
  const markInherited=(job,provider)=>{for(const other of requestsFor(job,provider))
    inherited.set(other.teacher.id,(inherited.get(other.teacher.id)||0)+1);};
  for(const [key,selection] of [...manualSelections].reverse()){
    const combine=selection.startsWith('manual:combine:'),id=combine?selection.slice('manual:combine:'.length):selection;
    const selfSelected=(options.nominations||[]).some(pair=>pair[0]===key&&pair[1]==='manual:self');
    const nominatedJob=jobsByKey.get(key), job=primary.get(nominatedJob)||nominatedJob, teacher=teachers.get(id);
    if(!job||!teacher||fixed.has(job))continue;
    const time=timeKey(job,teacher);
    const sibling=siblings.get(job);
    const block=exclusion(job,teacher,combine,selfSelected)||(sibling?exclusion(sibling,teacher,combine,selfSelected):null);
    if(block||reserved.has(time)||!meetsLimit(job,id)||(!combine&&(manualLoads.get(id)||0)>=teacher.dailyRemaining)||(!combine&&['Cover','Leader'].includes(teacher.role)&&
      teacher.loadAtStart+(manualLoads.get(id)||0)>=27)){
      rejected.push(teacher.name+' · period '+job.period+': '+(block?.reason||'A conflicting assignment, cover limit or handover limit prevents this selection.'));
      continue;
    }
    const companionSlot=combine?companion(job,teacher):null;
    fixed.set(job,{teacher,combined:combine,room:companionSlot?.room||'',reason:combine?
      'Combined with '+companionSlot.label+(companionSlot.room?' in '+companionSlot.room:''):
      teacher.manual?'External availability confirmed manually':'Selected manually'});
    reserved.set(time,job);
    if(!combine)manualLoads.set(id,(manualLoads.get(id)||0)+1);
    markInherited(job,id);
    accepted.push(key);
  }
  if(options.combinePE)for(const job of leaders){
    if(fixed.has(job)||pairKeys.has(job))continue;
    const split=coverSplitIdentity_(job,options.details?.get(coverKey_(job.teacher.id,job.day,job.period)));
    if(!split?.key.startsWith('pe:'))continue;
    const teacher=roster.find(t=>!reserved.has(timeKey(job,t))&&!exclusion(job,t,true)&&meetsLimit(job,t.id));
    if(!teacher)continue;
    const slot=companion(job,teacher);
    fixed.set(job,{teacher,combined:true,room:slot.room,reason:'Combined with '+slot.label});
    reserved.set(timeKey(job,teacher),job);
    markInherited(job,teacher.id);
  }
  for(const job of leaders){
    if(fixed.has(job))continue;
    const sibling=siblings.get(job);
    for(const id of new Set([handovers.get(job.teacher.id)?.provider,handovers.get(sibling?.teacher.id)?.provider])){
      const teacher=teachers.get(id);
      if(!teacher||reserved.has(timeKey(job,teacher))||!meetsLimit(job,id)||exclusion(job,teacher)||sibling&&exclusion(sibling,teacher)||(manualLoads.get(id)||0)>=teacher.dailyRemaining||
        (['Cover','Leader'].includes(teacher.role)&&teacher.loadAtStart+(manualLoads.get(id)||0)>=27))continue;
      fixed.set(job,{teacher,reason:'Schedule handover'});
      reserved.set(timeKey(job,teacher),job);
      manualLoads.set(id,(manualLoads.get(id)||0)+1);
      markInherited(job,id);
      break;
    }
  }
  const automaticJobs=leaders.filter(job=>!fixed.has(job));
  for(const [id,count] of manualLoads)teachers.get(id).load+=count;
  const automatic=optimizeCover_(automaticJobs,roster,(job,teacher)=>!exclusion(job,teacher)&&!reserved.has(timeKey(job,teacher))&&
    !requestsFor(job,teacher.id).length&&
    ![...primary].some(([sibling,leader])=>leader===job&&exclusion(sibling,teacher)),manualLoads);
  for(const [id,count] of manualLoads)teachers.get(id).load-=count;
  const choices=new Map(automaticJobs.map((job,index)=>[job,automatic[index]]));
  const openJobs=automaticJobs.filter(job=>!choices.get(job));
  const outsideJobs=openJobs.filter(job=>!departmentRequired(job)&&!(siblings.has(job)&&departmentRequired(siblings.get(job))));
  const outsideByDay=new Map();
  for(const job of outsideJobs){
    if(!outsideByDay.has(job.date))outsideByDay.set(job.date,new Map());
    const periods=outsideByDay.get(job.date);
    periods.set(job.period,(periods.get(job.period)||0)+1);
  }
  const outsideNeed=[...outsideByDay].map(([date,periods])=>{
    const jobs=[...periods.values()].reduce((sum,count)=>sum+count,0);
    const simultaneous=Math.max(...periods.values());
    return {date,jobs,simultaneous,minimum:simultaneous};
  });
  const external=outsideHelpers.length?optimizeCover_(outsideJobs,outsideHelpers,(job,teacher)=>
    !exclusion(job,teacher)&&!reserved.has(timeKey(job,teacher))&&!requestsFor(job,teacher.id).length&&
    !(siblings.has(job)&&exclusion(siblings.get(job),teacher)),manualLoads):[];
  outsideJobs.forEach((job,index)=>{
    if(external[index])choices.set(job,{...external[index],reason:'Outside helper · available period'});
  });

  const proposals = jobs.map(job => {
    const leader=primary.get(job)||job,pair=pairKeys.get(leader)||'';
    const choice = fixed.get(leader)||choices.get(leader);
    const teacher = choice && choice.teacher;
    const before = teacher ? teacher.load : '';
    if(teacher&&!choice.combined&&job===leader)teacher.load++;
    const after = teacher ? teacher.load : '';
    const flags = [];
    if (!teacher) flags.push('UNFILLED');
    if (after === 27 && teacher?.manual!=='other'&&!choice?.combined&&job===leader) flags.push('AT 27');
    if (after > 27 && teacher?.manual!=='other'&&!choice?.combined&&job===leader) flags.push('OVER 27');
    if (teacher && teacher.role === 'Principal') flags.push('PRINCIPAL');
    if(choice?.combined||pair)flags.push('COMBINED');

    return {job, teacher, before, after, pair, pairFollower:job!==leader, combined:Boolean(choice?.combined),combinedRoom:choice?.room||'',reason: choice ? (pair?'Combined PE halves':choice.reason) : departmentRequired(job)?
      'No eligible cover in '+(job.teacher.departmentLabel||'the required department')+'.':'No eligible cover', flag: flags.join(' / ')};
  });
  function evidence(index){
    const {job,teacher,reason}=proposals[index];
    return {date:job.date,day:job.day,period:job.period,label:job.label,section:job.section,
      absent:{id:job.teacher.id,name:job.teacher.name},chosen:teacher?.name||'',reason,
      teachers:[...teachers.values()].filter(person=>!person.manual||person.id===teacher?.id||person.id===manualReplacement?.id).map(person=>{
        const block=candidateBlock(job,person);
        const competing=block?null:proposals.find((proposal,n)=>n!==index&&proposal.job.date===job.date&&
          proposal.job.period===job.period&&proposal.teacher?.id===person.id);
        return {id:person.id,name:person.name,...(block||(competing?
          {kind:'Proposal',reason:'Proposed for '+competing.job.label+' in this period.'}:
          {kind:'Eligible',reason:'Eligible for this period.'}))};
      }).sort((a,b)=>a.name.localeCompare(b.name))};
  }
  function candidateBlock(job,teacher){
    const reservedJob=reserved.get(timeKey(job,teacher));
    const otherManual=(manualLoads.get(teacher.id)||0)-(reservedJob&&!fixed.get(reservedJob)?.combined?1:0);
    const leader=primary.get(job)||job;
    return exclusion(job,teacher)||[...primary].filter(([sibling,first])=>first===leader&&sibling!==job).map(([sibling])=>exclusion(sibling,teacher)).find(Boolean)||
      (otherManual>=teacher.dailyRemaining?{kind:'Load',reason:'This teacher has reached their daily contact limit.'}:null)||
      (!meetsLimit(leader,teacher.id)&&fixed.get(leader)?.teacher.id!==teacher.id?{kind:'Cover setup',reason:'This provider has reached the schedule handover limit.'}:null)||(['Cover','Leader'].includes(teacher.role)&&teacher.loadAtStart+otherManual>=27?
      {kind:'Load',reason:'This teacher has reached the 27-period cover limit with other manual selections.'}:null);
  }
  const candidates=proposals.map(({job},index)=>evidence(index).teachers
    .filter(person=>(person.kind==='Eligible'||person.kind==='Proposal')&&(!teachers.get(person.id).manual||person.id===proposals[index].teacher?.id||person.id===manualReplacement?.id))
    .map(person=>({id:person.id,name:person.name,competing:person.kind==='Proposal'})));
  const combinedCandidates=proposals.map(({job})=>roster.flatMap(teacher=>{
    const slot=companion(job,teacher);
    return slot&&!exclusion(job,teacher,true)?[{id:'manual:combine:'+teacher.id,teacherId:teacher.id,name:teacher.name,lesson:slot.label,room:slot.room}]:[];
  }));
  return {week, semester, mode:options.deficits?'deficit':'productive', date:options.date||'', excluded:[...(options.excluded||[])].sort(),
    departmentOnly:[...(options.departmentOnly||[])].sort(), departmentKey, proposals, roster:roster.concat(outsideHelpers), evidence,candidates,combinedCandidates,rejected,
    outsideNeed, outsideRestricted:openJobs.length-outsideJobs.length,
    manualSelf:proposals.map(({job})=>Boolean(manualSelf&&!exclusion(job,teachers.get(manualSelf.id),false,true))),
    manualReplacement:manualReplacement&&teachers.get(manualReplacement.id),
    pairLeaders:proposals.map(({job})=>departmentKey(primary.get(job)||job)),
    handovers:options.handovers||[],periodBlocks:options.periodBlocks||[],
    savedHandovers:[...handovers].map(([absent,{provider,limit}])=>[absent,provider,limit]),
    savedPeriodBlocks:[...periodBlocks].map(([provider,periods])=>[provider,[...periods]]),
    handoverResults:[...handovers].map(([absent,{provider,limit}])=>({absent:teachers.get(absent)?.name||absent,
      provider:teachers.get(provider)?.name||provider,limit,assigned:proposals.filter(p=>p.job.teacher.id===absent&&p.teacher?.id===provider).length,
      lessons:jobs.filter(job=>job.teacher.id===absent).length})),
    nominations:(options.nominations||[]).filter(([key])=>accepted.includes(key))};
}

function proposalValues_(plan) {
  return plan.proposals.map(({job, teacher, before, after, reason, flag, combined, combinedRoom}) =>
    [job.date, job.period, job.teacher.name, job.label, String(job.section), String(combined?combinedRoom:job.room), teacher ? teacher.name : '', before, after, reason, flag]
  );
}

function planToken_(plan) {
  const rows = plan.proposals.map(({job, teacher, before, after, reason, flag}) =>
    [job.date, job.period, job.teacher.id, job.teacher.name, job.label, job.section, job.room,
      teacher ? teacher.id : '', teacher ? teacher.name : '', before, after, reason, flag]
  );
  return JSON.stringify([plan.week, plan.semester, plan.date, plan.mode, plan.excluded, plan.departmentOnly, plan.nominations,plan.handovers,plan.periodBlocks, rows, plan.dutyProposals||[]]);
}

function proposalDigest_(plan) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, planToken_(plan)));
}

/** Minimum-cost flow schedules the whole week, including competing classes in the same period. */
function optimizeCover_(jobs, roster, eligible, manualLoads = new Map()) {
  const graph = [[], []];
  const source = 0;
  const sink = 1;
  const zero = () => [0, 0, 0, 0, 0, 0, 0, 0];
  // Compare counts of unfilled, principal, overload, leader, outside-department,
  // and same-department assignments in that order, then compare overall load.
  const cost = (index, amount = 1) => zero().map((value, i) => i === index ? amount : value);
  const vertex = () => graph.push([]) - 1;
  function edge(from, to, price) {
    const forward = {to, remaining: 1, price, reverse: graph[to].length};
    graph[to].push({to: from, remaining: 0, price: price.map(x => -x), reverse: graph[from].length});
    graph[from].push(forward);
    return forward;
  }

  const teacherNodes = new Map(roster.map(teacher => [teacher.id, vertex()]));
  const timeNodes = new Map();
  const opportunities = new Map(roster.map(teacher => [teacher.id, 0]));
  const choices = jobs.map(job => {
    const node = vertex();
    edge(source, node, zero());
    edge(node, sink, cost(0));
    return roster.filter(teacher => eligible(job, teacher)).map(teacher => {
      const key = [teacher.id, job.date, job.period].join('|');
      if (!timeNodes.has(key)) {
        const timeNode = vertex();
        timeNodes.set(key, timeNode);
        edge(timeNode, teacherNodes.get(teacher.id), zero());
        opportunities.set(teacher.id, opportunities.get(teacher.id) + 1);
      }
      const same = job.department && job.department === teacher.department;
      const tier = {Principal: [1, 'Principal'], Leader: [3, 'Subject leader'],
        Cover: [-1, 'Designated cover']}[teacher.role] ||
        (same ? [5, 'Same department'] : [4, 'Other department']);
      const price=cost(tier[0]);
      price[7]=price[6];
      for(let index=6;index>2;index--) price[index]=price[index-1];
      price[2]=teacher.deficit>0?-1:0;
      return {teacher, reason:teacher.deficit>0?'Outstanding deficit · '+tier[1]:tier[1],
        edge: edge(node, timeNodes.get(key), price)};
    });
  });

  for (const teacher of roster) {
    for (let index = 0; index < Math.min(opportunities.get(teacher.id),(teacher.dailyRemaining??Infinity)-(manualLoads.get(teacher.id)||0)); index++) {
      const before = teacher.load + index;
      if (before >= 27 && ['Cover', 'Leader'].includes(teacher.role)) break;
      const price = cost(7, before);
      if (before >= 27 && teacher.role === 'Regular' && teacher.manual!=='other') price[3] = 1;
      edge(teacherNodes.get(teacher.id), sink, price);
    }
  }

  function isLower(left, right) {
    if (!right) return true;
    for (let i = 0; i < left.length; i++) {
      if (left[i] !== right[i]) return left[i] < right[i];
    }
    return false;
  }

  for (let remaining = jobs.length; remaining > 0; remaining--) {
    const distance = [];
    const parent = [];
    const queued = new Set([source]);
    const queue = [source];
    distance[source] = zero();
    // Residual edges allow a tentative assignment to move when it blocks a better solution.
    for (let head = 0; head < queue.length; head++) {
      const from = queue[head];
      queued.delete(from);
      if (from === sink) continue;
      graph[from].forEach((arc, index) => {
        if (!arc.remaining || arc.to === source) return;
        const candidate = distance[from].map((value, i) => value + arc.price[i]);
        if (!isLower(candidate, distance[arc.to])) return;
        distance[arc.to] = candidate;
        parent[arc.to] = [from, index];
        if (!queued.has(arc.to)) {
          queued.add(arc.to);
          queue.push(arc.to);
        }
      });
    }
    for (let node = sink; node !== source;) {
      const [from, index] = parent[node];
      const arc = graph[from][index];
      arc.remaining--;
      graph[node][arc.reverse].remaining++;
      node = from;
    }
  }
  return choices.map(options => options.find(option => !option.edge.remaining));
}

let coverStore_;

function coverAccess_() {
  const email=Session.getActiveUser().getEmail().toLowerCase();
  if (!email) throw new Error('Open Cover with your school account.');
  const raw=PropertiesService.getScriptProperties().getProperty('COVER_PORTAL_STORE');
  if(!raw)throw new Error('Cover storage has not been set up.');
  const config=JSON.parse(raw);
  if(!Array.isArray(config.editors)||!config.editors.includes(email))throw new Error('Cover edit access is required.');
  return config;
}

function openCoverWorkbook_() {
  coverStore_=SpreadsheetApp.openById(coverAccess_().id);
  coverEventCache_=null;
}

const COVER_LEAVE_TYPES = [
  ['compensation','Compensation leave / time off in lieu'],
  ['annual','Annual leave'], ['personal','Personal leave'], ['unpaid','Unpaid leave'],
  ['sick','Sick leave'], ['medical','Medical appointment or treatment'],
  ['occupational','Work injury or occupational illness'],
  ['compassionate','Compassionate or bereavement leave'],
  ['emergency','Emergency leave'], ['family','Family or dependent care leave'],
  ['maternity','Maternity leave'], ['paternity','Paternity leave'],
  ['parental','Parental or adoption leave'], ['pregnancy-loss','Pregnancy loss leave'],
  ['marriage','Marriage leave'], ['religious','Religious observance or pilgrimage leave'],
  ['study','Study or examination leave'], ['professional','Professional development leave'],
  ['official','Official school business'], ['field-trip','Field trip'], ['competition','School competition'],
  ['jury','Court, jury or civic duty'],
  ['military','Military or national service leave'], ['sabbatical','Sabbatical or career break'],
  ['administrative','Administrative leave'], ['other','Other authorised leave']
];

const COVER_DEFICIT_EXEMPT = new Set(['official','field-trip','competition']);

function coverDeficitPolicy_() {
  const saved = PropertiesService.getScriptProperties().getProperty('COVER-deficit-policy');
  const policy = JSON.parse(saved || '{}');
  const selected = Array.isArray(policy) ? policy : policy.included || [];
  const included = COVER_LEAVE_TYPES.map(([id])=>id)
    .filter(id=>selected.includes(id)&&!COVER_DEFICIT_EXEMPT.has(id));
  return {types:COVER_LEAVE_TYPES, included, exempt:[...COVER_DEFICIT_EXEMPT],
    baseline:Array.isArray(policy) ? {} : policy.baseline || {}, coverCredit:1, dutyCredit:0.5};
}

function saveCoverDeficitLeaveTypes(included, baseline) {
  coverAccess_();
  if (!Array.isArray(included)) throw new Error('Choose the leave categories to save.');
  const allowed = new Set(COVER_LEAVE_TYPES.map(([id])=>id));
  if (included.some(id=>!allowed.has(id))) throw new Error('Check the selected leave categories.');
  if (!baseline || typeof baseline !== 'object') throw new Error('Reload Cover setup before saving.');
  const weeklyCount = value => {
    if (value === '' || value == null) return null;
    const count = Number(value);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Enter a whole number of duties, zero or more.');
    return count;
  };
  PropertiesService.getScriptProperties().setProperty('COVER-deficit-policy',JSON.stringify({
    included:[...new Set(included)].filter(id=>!COVER_DEFICIT_EXEMPT.has(id)),
    baseline:{teacher:weeklyCount(baseline.teacher),leader:weeklyCount(baseline.leader)}
  }));
  return coverDeficitPolicy_();
}

function loadPlannerCover() {
  openCoverWorkbook_();
  const settings = coverRows_('Cover setup');
  const today = Utilities.formatDate(new Date(), 'Asia/Bahrain', 'yyyy-MM-dd');
  const offset = new Date(today + 'T00:00:00Z').getUTCDay();
  return {
    today,
    deficitPolicy:coverDeficitPolicy_(),
    hrHelpers:hrEmergencyCoverProfiles_(),
    week: settings[0][1] ? coverDate_(settings[0][1]) : dateWithOffset_(today, -offset),
    semester: Number(settings[1][1]) === 2 ? 2 : 1,
    teachers: coverOperationalData_(Number(settings[1][1])===2?2:1).roster.filter(row => row[0]&&row[3]!=='Inactive').map(row => [String(row[0]), row[1], row[2]])
      .sort((a, b) => a[1].localeCompare(b[1]))
  };
}

const PUBLISHED_COVER_STAFF_IDS = ['0103','1005','2526','9702','1857','1752','1720','1411','2514','2421','2520','1629','2623',
    '1315','2525','2417','1858','2627','2418','2112','2259','1310','1601','2614','2602','2523','2522','2501','2503','2323'];

function coverOperationalData_(semester){
  const saved=PropertiesService.getScriptProperties().getProperties(),term='S'+semester;
  const [names,subjects,records]=PUBLISHED_TIMETABLE;
  const ids=PUBLISHED_COVER_STAFF_IDS;
  const state=schoolYearState_(FIRST_ALLOCATION_YEAR,saved);
  const directory=new Map([...state.teachers,...state.deletedTeachers].map(teacher=>[teacher.id,teacher]));
  const roster=coverRows_('Teachers').filter(row=>row[0]).map(row=>{
    const [id,name]=row,staff=directory.get('staff:'+ids.indexOf(String(id)));
    return staff?[id,staff.name||name,row[2],staff.deleted?'Inactive':row[3],...row.slice(4)]:row;
  });
  const rosterIds=new Set(roster.map(row=>String(row[0])));
  const timetable=new Map(coverRows_('Timetable').filter(row=>Number(row[1])===semester&&row[0]).map(row=>[
    coverKey_(row[0],row[2],row[3]),row.slice()
  ]));
  const rooms=new Map(defaultRooms_().map(room=>[room.id,room]));
  for(const [key,value] of Object.entries(saved))if(key.startsWith('ROOM-resource|')){
    const room=JSON.parse(value);rooms.set(room.id,{...room,...numberedRoomManifestFields_(room)});
  }
  const details=new Map();
  const excluded=new Set();
  for(const item of coverEvents_())if(item.kind==='Timetable'){
    if(item.row)excluded.delete(item.key);else excluded.add(item.key);
  }
  let added=0,outside=0;
  for(const [grade,group,subjectIndex,teacher] of records[term]){
    if(!grade||!rosterIds.has(ids[teacher]))continue;
    const subject=subjects[subjectIndex],groupKey=[term,subject,grade,group].join('|');
    const roomId=saved['ROOM-assignment|current|'+groupKey]??PUBLISHED_ROOM_ASSIGNMENTS[groupKey];
    const room=rooms.get(roomId)?.name||'';
    for(const slot of PUBLISHED_GROUP_SLOTS[groupKey]||[]){
      const day=COVER_DAYS[Math.floor(slot/8)],period=slot%8+1,key=coverKey_(ids[teacher],day,period);
      const existing=timetable.get(key);
      if(!existing&&excluded.has(coverKey_(ids[teacher],semester,day,period)))continue;
      if(existing&&existing[4]!=='Class')continue;
      if(!existing){timetable.set(key,[ids[teacher],semester,day,period,'Class',subject+' '+grade,group,room]);added++;}
      else if(!existing[7]&&room)existing[7]=room;
      details.set(key,{grade,subject,group});
    }
  }
  for(const [key,row] of timetable)if(row[2]==='Thu'&&Number(row[3])>6){timetable.delete(key);outside++;}
  return {roster,timetable:[...timetable.values()],details,added,outside};
}

function approvedCoverSchedules_(){
  return coverEvents_().filter(item=>item.kind==='Approved timetable').map(item=>item.row);
}

function coverSourceForDate_(semester,date){
  const approved=approvedCoverSchedules_().filter(plan=>plan.semester===semester&&plan.start<=date&&plan.end>=date).at(-1);
  if(!approved)return [1,2].includes(semester)&&date>='2026-08-30'&&date<='2027-08-28'?coverOperationalData_(semester):null;
  const items=coverEvents_().filter(item=>item.kind==='Approved lesson'&&item.transaction===approved.transaction);
  const base=coverRows_('Teachers'),byId=new Map(base.map(row=>[String(row[0]),row]));
  const details=new Map(items.filter(item=>item.row.grade).map(item=>[
    coverKey_(item.row.slot[0],item.row.slot[2],item.row.slot[3]),{grade:item.row.grade,subject:item.row.subject}
  ]));
  const counts=new Map();
  for(const {row:{slot}} of items)if(slot[4]==='Class')counts.set(slot[0],(counts.get(slot[0])||0)+1);
  const roster=approved.roster.map(([id,name,department,role])=>{
    const existing=byId.get(id);
    const load=counts.get(id)||0;
    return [id,iqraDisplayName_(name),existing?.[2]||department,existing?.[3]||role,load,load];
  });
  for(const row of base)if(!roster.some(person=>person[0]===String(row[0])))roster.push([
    String(row[0]),row[1],row[2],row[3],0,0
  ]);
  return {roster,timetable:items.map(item=>item.row.slot),details,approved,added:0,outside:0};
}

function getCoverSemesterChoices(date){
  requireSchoolPlannerEditor_();
  openCoverWorkbook_();
  const saved=PropertiesService.getScriptProperties().getProperties(), day=coverDate_(date);
  const approved=approvedCoverSchedules_().filter(plan=>plan.start<=day&&plan.end>=day);
  const years=[...new Set(approved.map(plan=>plan.year))];
  const calendarYear=Number(day.slice(0,4));
  const year=years[0]??(Number(day.slice(5,7))>=8?calendarYear:calendarYear-1);
  return schoolStructure_(year,saved).terms.filter(term=>!term.archived&&
    (!approved.length||approved.some(plan=>plan.year===year&&plan.semester===Number(term.id.slice(1)))))
    .map(term=>[Number(term.id.slice(1)),term.name]);
}

function publishTimetableForCover(year,term,start,end){
  openCoverWorkbook_();
  allocationYear_(year);
  if(year===CONTINGENCY_PLAN)throw new Error('Choose a school year for the live timetable.');
  return withCoverLock_(()=>{
    start=coverDate_(start);end=coverDate_(end);
    const saved=PropertiesService.getScriptProperties().getProperties();
    requireSchoolTerm_(year,term,saved);
    if(start>end||new Date(start+'T00:00:00Z').getUTCDay()!==0||
      new Date(end+'T00:00:00Z').getUTCDay()!==4)throw new Error('Choose a Sunday start date and a Thursday finish date.');
    const semester=Number(term.slice(1));
    if(approvedCoverSchedules_().some(plan=>plan.semester===semester&&plan.start<=end&&plan.end>=start)){
      throw new Error('An approved timetable already covers these dates.');
    }
    const draft=readScheduleDraft_(saved,scheduleDraftKey_(year,term));
    const state=schoolYearState_(year,saved);
    if(!state.semesters||!draft.entries.length||draft.entries.some(entry=>entry.day===null))throw new Error('Place all lessons and meetings in the draft first.');
    const normal=normalizeScheduleDraft_(draft);
    const ruleIssues=timetableRequiredIssues_(normal);
    if(ruleIssues.size)throw new Error('Resolve required timetable rules first. '+ruleIssues.values().next().value);
    if(normal.setup.days.some(day=>day.weekday>4||schedulePeriods_(normal.setup,day).length>8)){
      throw new Error('Cover currently supports Sunday to Thursday and up to eight periods a day.');
    }
    const existing=coverRows_('Teachers');
    const publishedNames=PUBLISHED_TIMETABLE[0];
    const canonical=name=>String(iqraDisplayName_(name)).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    const current=new Map();
    const portalRoster=state.teachers.filter(teacher=>!/^New\s+\d+$/i.test(teacher.name));
    const people=portalRoster.map(teacher=>{
      const original=publishedNames[Number(teacher.id.split(':')[1])];
      const match=existing.find(row=>[teacher.name,original].filter(Boolean).some(name=>canonical(name)===canonical(row[1])));
      const id=match?String(match[0]):teacher.id;
      const source=state.semesters[term].filter(section=>effectiveGroups_(state,section,term).some(group=>group.assigned.includes(teacher.id)));
      const department=match?.[2]||source.find(section=>section.groups.some(group=>group.grade))?.label||'';
      current.set(canonical(teacher.name),id);
      current.set(canonical(scheduleTeacherKey_(teacher.name)),id);
      if(original){
        current.set(canonical(original),id);
        current.set(canonical(scheduleTeacherKey_(original)),id);
      }
      return [id,teacher.name,department,match?.[3]||'Regular'];
    });
    for(const [id,name] of existing)if(id&&!current.has(canonical(name)))current.set(canonical(name),String(id));
    const scenario=roomPlanYear_(year);
    const {rooms,assignments} = roomRegistry_(saved);
    const roomNames = new Map(rooms.map(room=>[room.id,room.name]));
    const roomEvents = roomDraft_(scenario,term,saved,roomPlanGroups_(scenario,term,saved),assignments,normal).events;
    const roomByEntry = new Map(roomEvents.map(entry=>[entry.id,roomNames.get(entry.room)||'']));
    const transaction=Utilities.getUuid(),events=[];
    const expected=new Map(),placed=new Map();
    for(const section of state.semesters[term])for(const group of effectiveGroups_(state,section,term)){
      if(group.grade)expected.set(coverKey_(canonical(section.label),canonical('Grade '+group.grade+' '+coverGradeGroup_(section.id,group))),group.periods);
    }
    for(const entry of normal.entries){
      const day=normal.setup.days.find(day=>day.weekday===entry.day);
      const periods=schedulePeriods_(normal.setup,day);
      const span=scheduleSpan_(periods,entry.start,entry.length);
      const group=entry.groups.join(', ');
      const grade=Number(group.match(/^Grade (\d+)\b/i)?.[1])||null;
      if(entry.type==='class')for(const name of entry.groups){
        const groupName=/^(Music|Drama|Maths Essential|Maths Enriched)$/i.test(entry.title)?
          name.replace(/^(Grade [678] \d+)[AB]$/i,'$1'):name;
        const key=coverKey_(canonical(entry.title),canonical(groupName));
        placed.set(key,(placed.get(key)||0)+entry.length);
      }
      for(const teacher of entry.teachers){
        const id=current.get(canonical(teacher));
        if(!id)throw new Error('Match '+teacher+' to a teacher in the portal or Cover roster first.');
        for(const block of span){
          const period=periods.indexOf(block)+1;
          const slot=[id,semester,COVER_DAYS[entry.day],period,entry.type==='class'?'Class':'Blocked',
            entry.title,group,roomByEntry.get(entry.id)||''];
          events.push({kind:'Approved lesson',key:coverKey_(transaction,id,entry.day,period),row:{slot,grade,subject:entry.title}});
        }
      }
    }
    for(const [key,periods] of expected)if(placed.get(key)!==periods){
      throw new Error('The draft does not match the planned weekly periods for every teaching group. Check the Timetable report before approving it.');
    }
    if([...placed.keys()].some(key=>!expected.has(key)))throw new Error('The draft has lessons without a matching class or group.');
    events.push({kind:'Approved timetable',key:transaction,row:{transaction,year,semester,start,end,roster:people,setup:normal.setup}});
    writeCoverEvents_(events,transaction);
    return {year,semester,start,end,entries:events.length-1};
  });
}

function coverGradeGroup_(subject,group){
  if(group.subjectGroup)return group.name;
  if((subject==='PE'||subject==='Visual Art'&&group.grade>6)&&!group.members)return group.name.replace(/^(\d+)([12])$/,
    (_match,number,half)=>number+(half==='1'?'A':'B'));
  if(subject==='Music'||subject==='Drama')return group.name.replace(/^[12](\d+)$/,'$1');
  return group.name;
}

function coverPlannerWorkspace(week,semester){
  openCoverWorkbook_();
  const start=coverDate_(week),end=dateWithOffset_(start,4);
  if(!Number.isInteger(semester)||semester<1||semester>99)throw new Error('Choose a semester.');
  const data=coverSourceForDate_(semester,start)||([1,2].includes(semester)?coverOperationalData_(semester):null);
  const dated=kind=>coverRows_(kind).filter(row=>row[0]&&coverDate_(row[0])>=start&&coverDate_(row[0])<=end)
    .map(row=>[coverDate_(row[0]),...row.slice(1)]);
  return {absence:dated('Absences'),availability:dated('Availability'),
    roster:(data?.roster||[]).map(row=>row.slice(0,6)),timetable:data?.timetable||[],
    added:data?.added||0,outside:data?.outside||0,approved:data?.approved||null,
    history:dated('Cover log').map(row=>({key:coverRecordKey_('Cover log',row),row:row.slice(0,14).concat(row[15])}))};
}

function savePlannerCoverRecord(kind,previous,record){
  openCoverWorkbook_();
  return withCoverLock_(()=>{
    if(!['Absences','Availability','Teachers','Timetable','Cover log'].includes(kind)||(!record&&!previous)){
      throw new Error('Choose a cover record.');
    }
    const normalize=row=>['Absences','Availability','Cover log'].includes(kind)?[coverDate_(row[0]),...row.slice(1)]:row;
    const published=kind==='Teachers'?coverOperationalData_(1).roster:kind==='Timetable'?
      coverOperationalData_(Number((previous||record)[1])).timetable:null;
    const rows=(published||coverRows_(kind)).map(normalize);
    const previousKey=previous?coverRecordKey_(kind,previous):null;
    const prior=rows.find(row=>coverRecordKey_(kind,row)===previousKey);
    const comparable=row=>kind==='Cover log'?row.slice(0,14).concat(row[15]):kind==='Teachers'?row.slice(0,6):row;
    if(previous&&(!prior||JSON.stringify(comparable(prior))!==JSON.stringify(previous)))throw new Error('This record changed. Refresh before saving.');
    if(kind==='Cover log'){
      if(!prior||prior[15]!=='Confirmed'||record)throw new Error('Choose confirmed cover to void.');
      const row=prior.slice();row[15]='Voided';
      writeCoverEvents_([{kind,key:previousKey,row}],Utilities.getUuid());
      return true;
    }
    if(kind==='Teachers'&&!record)throw new Error('Set the teacher to Inactive to keep their history.');
    if(record){
      const roster=new Set(coverRows_('Teachers').map(row=>String(row[0])));
      if(kind==='Teachers'){
        const [id,name,department,role,s1,s2]=record;
        if(!/^[\w:-]{1,50}$/.test(id)||!String(name).trim()||String(name).length>100||String(department).length>90||
          !['Cover','Regular','Leader','Principal','Excluded','Inactive'].includes(role)||
          ![s1,s2].every(load=>Number.isInteger(load)&&load>=0&&load<=60)){
          throw new Error('Enter a teacher ID, name, role and two weekly loads.');
        }
      if(previous&&id!==String(previous[0]))throw new Error('Keep the teacher ID so cover history stays linked.');
      }else if(kind==='Timetable'){
        const [id,term,day,period,type,label,section,room]=record;
        if(!roster.has(id)||![1,2].includes(term)||!COVER_DAYS.includes(day)||!Number.isInteger(period)||
          period<1||period>(day==='Thu'?6:8)||!['Class','Blocked','SL duty'].includes(type)||
          !String(label).trim()||[label,section,room].some(value=>String(value).length>120))throw new Error('Check the teacher, day, period and lesson or duty.');
      }else{
        const [rawDate,id,period,status]=record,date=coverDate_(rawDate);
        const day=new Date(date+'T00:00:00Z').getUTCDay();
        if(day>4||!roster.has(id)||(period!==''&&(!Number.isInteger(period)||period<1||period>(day===4?6:8)))||
          (kind==='Availability'&&!['Available','Unavailable'].includes(status)))throw new Error('Check the date, teacher, period and status.');
      }
    }
    const key=record?coverRecordKey_(kind,record):null;
    if(key!==previousKey&&key&&rows.some(row=>coverRecordKey_(kind,row)===key))throw new Error('A record already exists for this teacher and time.');
    const events=[];
    if(previousKey&&previousKey!==key)events.push({kind,key:previousKey,row:null});
    if(record)events.push({kind,key,row:record});
    writeCoverEvents_(events,Utilities.getUuid());
    return true;
  });
}

function getCoverAnalytics(start,end,semester){
  openCoverWorkbook_();
  start=coverDate_(start);end=coverDate_(end);
  if(!Number.isInteger(semester)||semester<1||semester>99||start>end||end>dateWithOffset_(start,370)){
    throw new Error('Choose a semester and a date range of up to 371 days.');
  }
  const roster=new Map(coverOperationalData_(semester).roster.map(row=>[String(row[0]),row]));
  const sources=new Map();
  function sourceFor(date){
    const week=dateWithOffset_(date,-new Date(date+'T00:00:00Z').getUTCDay());
    if(!sources.has(week)){
      const data=coverSourceForDate_(semester,week);
      if(data)for(const row of data.roster)roster.set(String(row[0]),row);
      sources.set(week,data?{...data,lessons:new Map(data.timetable.filter(row=>row[4]==='Class')
        .map(row=>[coverKey_(row[0],row[2],row[3]),row]))}:null);
    }
    return sources.get(week);
  }
  const dates=(row)=>row[0]&&coverDate_(row[0])>=start&&coverDate_(row[0])<=end;
  const demand=new Map(),absences=coverRows_('Absences').filter(dates);
  const classKey=(date,period,id)=>coverKey_(date,period,String(id));
  for(const [rawDate,id,period] of absences){
    const date=coverDate_(rawDate),day=COVER_DAYS[new Date(date+'T00:00:00Z').getUTCDay()];
    const data=sourceFor(date);
    if(!data)continue;
    for(const slot of period===''?[1,2,3,4,5,6,7,8]:[Number(period)]){
      const key=coverKey_(id,day,slot),session=data.lessons.get(key);
      if(!session)continue;
      demand.set(classKey(date,slot,id),{date,id:String(id),period:slot,label:session[5],
        grade:data.details.get(key)?.grade||Number(String(session[5]).match(/(?:^|\s)([678])(?:\s|$)/)?.[1])||null,
        cause:period===''?'Whole-day absence':'Part-day absence',cover:'',flags:''});
    }
  }
  const logged=coverRows_('Cover log').filter(row=>dates(row)&&Number(row[2])===semester);
  const activeAbsences=new Set(absences.flatMap(([rawDate,id,period])=>
    (period===''?[1,2,3,4,5,6,7,8]:[Number(period)]).map(slot=>classKey(coverDate_(rawDate),slot,id))));
  const snapshots=new Map(coverEvents_().filter(item=>item.kind==='Demand'&&item.row&&
    item.row.semester===semester&&item.row.date>=start&&item.row.date<=end).map(item=>[item.key,item.row]));
  for(const [key,item] of snapshots)if(activeAbsences.has(key)){
    demand.set(key,{...item,cover:'',flags:''});
  }
  const voidedRecords=[];
  for(const row of logged){
    if(row[15]==='Voided'){
      voidedRecords.push({recordKey:coverRecordKey_('Cover log',row),date:coverDate_(row[0]),period:row[3],
        absentId:String(row[4]),absent:row[5],lesson:row[6],coverId:String(row[9]),teacher:row[10],flags:String(row[13]||'')});
      continue;
    }
    if(row[15]!=='Confirmed')continue;
    const date=coverDate_(row[0]),day=COVER_DAYS[new Date(date+'T00:00:00Z').getUTCDay()];
    const key=classKey(date,row[3],row[4]),match=demand.get(key)||snapshots.get(key);
    demand.set(key,{date,id:String(row[4]),period:row[3],label:row[6],
      grade:match?.grade||sourceFor(date)?.details.get(coverKey_(row[4],day,row[3]))?.grade||null,
      cause:match?.cause||'Confirmed without matching absence record',cover:String(row[9]),flags:String(row[13]||''),
      absentName:row[5],coverName:row[10],recordKey:coverRecordKey_('Cover log',row)});
  }
  const dimensions={teachers:new Map(),coverTeachers:new Map(),departments:new Map(),providerDepartments:new Map(),
    grades:new Map(),school:new Map(),weeks:new Map(),causes:new Map(),periods:new Map(),subjects:new Map()};
  const add=(dimension,label,covered)=>{
    const set=dimensions[dimension],row=set.get(label)||[label,0,0];
    row[1]++;if(covered)row[2]++;
    set.set(label,row);
  };
  let filled=0,cross=0,above=0,principal=0;
  const decisions=[];
  for(const item of demand.values()){
    const absent=roster.get(item.id),provider=roster.get(item.cover),covered=Boolean(item.cover);
    const dept=absent?.[2]||'Department unknown',providerDept=provider?.[2]||'Department unknown';
    const day=new Date(item.date+'T00:00:00Z').getUTCDay();
    add('teachers',absent?.[1]||item.absentName||item.id,covered);
    add('departments',dept,covered);
    add('grades',item.grade?'Grade '+item.grade:'Grade unknown',covered);
    add('school','Middle School Cover',covered);
    add('weeks',dateWithOffset_(item.date,-day),covered);
    add('causes',item.cause,covered);
    add('periods',(COVER_DAYS[day]||'Other')+' P'+item.period,covered);
    add('subjects',item.label||'Subject unknown',covered);
    decisions.push({date:item.date,period:item.period,lesson:item.label,grade:item.grade?'Grade '+item.grade:'Grade unknown',
      absentId:item.id,coverId:item.cover||'',recordKey:item.recordKey||'',
      absent:absent?.[1]||item.absentName||item.id,department:dept,
      teacher:provider?.[1]||item.coverName||item.cover,providerDepartment:providerDept,cause:item.cause,
      covered,crossDepartment:covered&&Boolean(absent?.[2]&&provider?.[2]&&dept!==providerDept),flags:item.flags});
    if(covered){
      filled++;add('coverTeachers',provider?.[1]||item.coverName||item.cover,true);add('providerDepartments',providerDept,true);
      if(absent?.[2]&&provider?.[2]&&dept!==providerDept)cross++;
      if(item.flags.includes('OVER 27'))above++;
      if(item.flags.includes('PRINCIPAL'))principal++;
    }
  }
  return {required:demand.size,filled,open:demand.size-filled,voided:voidedRecords.length,
    voidedRecords:voidedRecords.sort((a,b)=>b.date.localeCompare(a.date)||a.period-b.period).slice(0,2000),cross,above,principal,
    decisions:decisions.sort((a,b)=>b.date.localeCompare(a.date)||a.period-b.period).slice(0,2000),
    decisionTotal:decisions.length,
    weeksWithoutSource:[...sources.values()].filter(source=>!source).length,
    groups:Object.fromEntries(Object.entries(dimensions).map(([key,set])=>[key,[...set.values()]
      .sort((a,b)=>key==='weeks'?a[0].localeCompare(b[0]):b[1]-a[1]||a[0].localeCompare(b[0]))]))};
}

function coverTimetableCheck_(semester) {
  const term='S'+semester;
  const [names,subjects,timetable]=PUBLISHED_TIMETABLE;
  const normalize=name=>String(name).toLowerCase().replace(/[^a-z0-9]/g,'');
  const published=new Set();
  for(const [grade,group,subject,teacher] of timetable[term]||[]){
    if(!grade)continue;
    for(const slot of PUBLISHED_GROUP_SLOTS[[term,subjects[subject],grade,group].join('|')]||[]){
      published.add(coverKey_(normalize(names[teacher]),COVER_DAYS[Math.floor(slot/8)],slot%8+1));
    }
  }
  const roster=new Map(coverRows_('Teachers').map(row=>[String(row[0]),normalize(row[1])]));
  const workbook=new Set(coverRows_('Timetable').filter(row=>Number(row[1])===semester&&row[4]==='Class')
    .map(([id,,day,period])=>coverKey_(roster.get(String(id)),day,period)));
  const shared=[...workbook].filter(slot=>published.has(slot)).length;
  return {shared,workbookOnly:workbook.size-shared,publishedOnly:published.size-shared};
}

function webCoverPlan_(input) {
  const date = input.date ? coverDate_(input.date) : '';
  const weekday = date ? new Date(date+'T00:00:00Z').getUTCDay() : 0;
  if(date&&weekday>4)throw new Error('Choose a school day from Sunday to Thursday.');
  const week = date ? dateWithOffset_(date,-weekday) : coverDate_(input.week);
  const semester = Number(input.semester);
  if (!Number.isInteger(semester)||semester<1||semester>99) throw new Error('Choose a semester.');
  let absences = input.absences || [];
  if (!Array.isArray(absences) || absences.length > 250) throw new Error('Enter up to 250 absences per proposal.');
  for (const row of absences) {
    if(!Array.isArray(row)||row.length!==3) throw new Error('Check each absence date, teacher and period.');
    const absenceDate = coverDate_(row[0]);
    if (date&&absenceDate!==date) throw new Error('Every absence must use the selected cover date.');
    if (absenceDate < week || absenceDate > dateWithOffset_(week, 4)) throw new Error('Every absence must fall within the selected school week.');
  }
  if (date) {
    const store=PropertiesService.getScriptProperties();
    const approved=reviewWorkflowRecords_(store,'REVIEW-leave|').filter(item=>
      item.date===date && ['Approved','HR approved'].includes(item.status) && item.cover?.input?.semester===semester);
    const keys=new Set(absences.map(row=>JSON.stringify(row)));
    absences=absences.slice();
    for(const item of approved)for(const row of item.cover.input.absences){
      const key=JSON.stringify(row);
      if(!keys.has(key)){absences.push(row);keys.add(key);}
    }
  }
  const data=coverSourceForDate_(semester,date || week);
  if(!data)throw new Error('Approve a timetable for the selected date before building cover.');
  const exclude=input.exclude??[];
  const roster=new Set(data.roster.map(row=>String(row[0])));
  const hrProfiles=hrEmergencyCoverProfiles_();
  const hrIds=new Set(hrProfiles.map(person=>person.id));
  const {handovers,periodBlocks}=validateCoverSetup_(input,roster,weekday===4?6:8,hrIds);
  if(!Array.isArray(exclude)||exclude.length>roster.size||exclude.some(id=>!roster.has(id))||exclude.length&&!date)
    throw new Error('Choose valid teachers to exclude for the selected date.');
  const departmentOnly=input.departmentOnly??[];
  const validKeys=new Set([...roster].flatMap(id=>Array.from({length:8},(_,i)=>coverKey_(id,i+1))));
  if(!Array.isArray(departmentOnly)||departmentOnly.length>validKeys.size||
    departmentOnly.some(key=>!validKeys.has(key))||departmentOnly.length&&!date)
    throw new Error('Choose valid periods for department cover.');
  const nominations=input.nominations??[];
  if(!Array.isArray(nominations)||nominations.length>validKeys.size||nominations.length&&!date||
    nominations.some(pair=>!Array.isArray(pair)||pair.length!==2||!validKeys.has(pair[0])||
      !(roster.has(pair[1])||hrIds.has(pair[1])||pair[1]==='manual:self'||typeof pair[1]==='string'&&(
        pair[1].startsWith('manual:other:')&&pair[1].length<=160||pair[1].startsWith('manual:combine:')&&roster.has(pair[1].slice('manual:combine:'.length)))))||
    new Set(nominations.map(pair=>pair[0])).size!==nominations.length)
    throw new Error('Choose valid teachers and periods for manual cover.');
  if(input.mode && !['productive','deficit'].includes(input.mode))throw new Error('Choose Productive or Deficit cover.');
  const outsideHelpers=input.outsideHelpers??[];
  if(!Array.isArray(outsideHelpers)||outsideHelpers.length>60||outsideHelpers.length&&!date||
    outsideHelpers.some(id=>!hrIds.has(id)&&(typeof id!=='string'||!id.startsWith('manual:other:')||id.length>160)))
    throw new Error('Choose up to 60 outside helpers for the selected date.');
  const store=PropertiesService.getScriptProperties();
  const deficits=input.mode==='deficit'?new Map(calculateReviewDeficits_(reviewWorkflowRecords_(store,'REVIEW-credit|'))
    .map(({staff,periods})=>[staff,periods])):undefined;
  const plan=readCoverPlan_({week,semester,date,excluded:new Set(exclude),Absences:absences,deficits,outsideHelpers,hrProfiles,
    departmentOnly:new Set(departmentOnly),nominations,handovers,periodBlocks,combinePE:input.combinePE===true,roster:data.roster,timetable:data.timetable,details:data.details,requireSchedule:Boolean(data.approved)});
  plan.dutyProposals=planDutyCover_(store,data,plan,absences,deficits);
  return plan;
}

function dutyAbsenceWindows_(setup, day) {
  let period=0, breakNumber=0;
  const blocks=scheduleDayBlocks_(setup,day);
  const windows=new Map();
  for(const [index,block] of blocks.entries()){
    if(block.type==='period')period++;
    if(block.type==='break'){
      breakNumber++;
      if(period&&blocks.slice(index+1).some(next=>next.type==='period')){
        windows.set('Break '+breakNumber,[period,period+1]);
      }
    }
  }
  return windows;
}

function dutyTimeMissed_(periods, window) {
  return Boolean(periods&&(periods.has('')||window?.every(period=>periods.has(period))));
}

function dutyCoverRecords_() {
  const records=new Map();
  for(const event of coverEvents_())if(event.kind==='Duty cover')records.set(event.key,event.row);
  return records;
}

function planDutyCover_(store, data, plan, absences, deficits, editKey='') {
  if (!data.approved) return [];
  const year=data.approved.year, term='S'+plan.semester, saved=store.getProperties();
  const {state,people,rules}=dutyPlanningContext_(year,saved);
  const groups=state.semesters[term].filter(section=>section.breakDuty).flatMap(section=>section.groups);
  const places=new Map(groups.flatMap(group=>group.locations.map(location=>[coverKey_(group.name,location.name),location])));
  const rosterByName=new Map(data.roster.map(([id,name,,role])=>[scheduleTeacherKey_(name),{id:String(id),role}]));
  const roster=people.flatMap(person=>{
    const cover=rosterByName.get(scheduleTeacherKey_(person.name));
    return cover?[{...person,cover}]:[];
  });
  const byId=new Map(roster.map(person=>[person.id,person]));
  const weekKey=coverKey_('REVIEW-duty',year,term,plan.week);
  const weekly=JSON.parse(saved[weekKey]||'null');
  const weeklyRows=weekly?.status==='Ready to post'?Array.from({length:weekly.chunks},(_,i)=>JSON.parse(saved[weekKey+'#'+i]||'[]')).flat():null;
  const rows=weeklyRows||groups.flatMap(group=>group.locations.map(location=>({slot:group.name,location:location.name,teacher:location.teacher})));
  const duties=rows.concat(groups.flatMap(group=>group.assigned.filter(id=>!group.locations.some(location=>location.teacher===id))
    .map(teacher=>({slot:group.name,location:'Unspecified location',teacher}))));
  const counts=new Map(), occupied=new Set(), existing=dutyCoverRecords_();
  const assign=(id,slot)=>{counts.set(id,(counts.get(id)||0)+1);occupied.add(coverKey_(id,slot));};
  for(const row of duties)if(row.teacher)assign(row.teacher,row.slot);
  for(const [key,row] of existing)if(key!==editKey&&row?.week===plan.week)assign(row.teacherId,row.slot);
  const periodIndex=records=>{
    const index=new Map();
    for(const [date,id,period] of records){
      if(!date) continue;
      const key=coverKey_(coverDate_(date),id);
      if(!index.has(key))index.set(key,new Set());
      index.get(key).add(period===''?'':Number(period));
    }
    return index;
  };
  const missed=periodIndex(coverRows_('Absences').concat(absences));
  const unavailable=periodIndex(coverRows_('Availability').filter(row=>row[3]==='Unavailable'));
  // Earlier approved snapshots have no bell setup. Use their saved timetable's setup.
  const setup=data.approved.setup||readScheduleDraft_(saved,scheduleDraftKey_(year,term)).setup;
  const windows=new Map(setup.days.map(day=>[day.weekday,dutyAbsenceWindows_(setup,day)]));
  const weekdayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday'];
  const proposals=[];
  for(const row of duties) {
    const absent=byId.get(row.teacher);
    const [dayName,duty]=row.slot.split(' · ');
    const index=weekdayNames.indexOf(dayName);
    if(!absent||index<0)continue;
    const date=dateWithOffset_(plan.week,index);
    const key=coverKey_(date,row.slot,row.location,row.teacher);
    const window=windows.get(index)?.get(duty);
    if((plan.date&&date!==plan.date)||(editKey?key!==editKey:
      !dutyTimeMissed_(missed.get(coverKey_(date,absent.cover.id)),window)||existing.get(key)))continue;
    const location=places.get(coverKey_(row.slot,row.location));
    const eligible=roster.filter(person=>{
      const rule=rules[person.id], dateKey=coverKey_(date,person.cover.id);
      return !['Inactive','Excluded'].includes(person.cover.role)&&!plan.excluded.includes(person.cover.id)&&
        !dutyTimeMissed_(missed.get(dateKey),window)&&!dutyTimeMissed_(unavailable.get(dateKey),window)&&!occupied.has(coverKey_(person.id,row.slot))&&
        !rule.excluded&&!rule.blocked?.includes(row.location)&&(!rule.only?.length||rule.only.includes(row.location))&&
        !dutyExemptionError_(rule,location,counts.get(person.id)||0,false);
    }).sort((a,b)=>(deficits?.get(b.cover.id)||0)-(deficits?.get(a.cover.id)||0)||
      (counts.get(a.id)||0)-(counts.get(b.id)||0)||a.name.localeCompare(b.name));
    const teacher=eligible[0];
    if(teacher)assign(teacher.id,row.slot);
    proposals.push({key,week:plan.week,date,semester:plan.semester,slot:row.slot,location:row.location,absent:absent.name,
      ...(editKey?{candidates:eligible.map(person=>({id:person.id,name:person.name,coverId:person.cover.id}))}:{}),
      teacher:teacher?.name||'',teacherId:teacher?.id||'',coverId:teacher?.cover.id||''});
  }
  return proposals;
}

function validateCoverSetup_(input,roster,maxPeriod,hrIds=new Set()){
  const handovers=input?.handovers??[],periodBlocks=input?.periodBlocks??[];
  const provider=id=>roster.has(id)||hrIds.has(id)||id==='manual:self'||typeof id==='string'&&id.startsWith('manual:other:')&&id.length<=160;
  if(!Array.isArray(handovers)||handovers.length>roster.size||handovers.some(r=>!Array.isArray(r)||r.length!==3||
    !roster.has(r[0])||r[0]===r[1]||!provider(r[1])||!Number.isInteger(r[2])||r[2]<1||r[2]>maxPeriod)||
    new Set(handovers.map(r=>r[0])).size!==handovers.length)throw new Error('Choose one valid cover provider and period limit for each schedule handover.');
  if(!Array.isArray(periodBlocks)||periodBlocks.length>100||periodBlocks.some(r=>!Array.isArray(r)||r.length!==2||!provider(r[0])||
    !Array.isArray(r[1])||r[1].length>maxPeriod||r[1].some(p=>!Number.isInteger(p)||p<1||p>maxPeriod)))
    throw new Error('Check the cover provider and blocked periods in Cover setup.');
  return {handovers,periodBlocks};
}

function previewPlannerCover(input) {
  openCoverWorkbook_();
  return withCoverLock_(() => {
    const plan = webCoverPlan_(input);
    return {
      token: proposalDigest_(plan),
      rows: proposalValues_(plan),
      duties:plan.dutyProposals,
      outsideNeed:plan.outsideNeed,outsideRestricted:plan.outsideRestricted,
      departmentKeys:plan.proposals.map(({job})=>plan.departmentKey(job)),
      teacherIds:plan.proposals.map(({teacher})=>teacher?.id||''),pairLeaders:plan.pairLeaders,
      candidates:plan.candidates,nominations:plan.nominations,rejected:plan.rejected,manualSelf:plan.manualSelf,combinedCandidates:plan.combinedCandidates,handoverResults:plan.handoverResults,
      timetableCheck:coverTimetableCheck_(plan.semester),
      loads: plan.roster.map(t => [t.name, t.scheduled, t.confirmed, t.load - t.scheduled - t.confirmed, t.load,
        t.manual==='other'?'':t.load>27?'Compensation review':t.load===27?'At limit':''])
    };
  });
}

function inspectPlannerCover(input,token,index) {
  openCoverWorkbook_();
  return withCoverLock_(()=>{
    const plan=webCoverPlan_(input);
    if(proposalDigest_(plan)!==token)throw new Error('Cover or availability changed. Build a fresh proposal.');
    if(!Number.isInteger(index)||index<0||index>=plan.proposals.length)throw new Error('Choose a lesson in the proposal.');
    return plan.evidence(index);
  });
}

function confirmPlannerCover(input, token) {
  openCoverWorkbook_();
  return withCoverLock_(() => {
    const transaction='confirm:'+String(token);
    const prior=coverEvents_().find(item=>item.transaction===transaction&&item.kind==='Confirmation');
    if(prior)return prior.row;
    const plan = webCoverPlan_(input);
    if (proposalDigest_(plan) !== token) throw new Error('Cover or availability changed. Build and review a fresh proposal.');
    const assigned = plan.proposals.filter(row => row.teacher);
    const duties=plan.dutyProposals.filter(row=>row.teacherId);
    if (!assigned.length&&!duties.length) throw new Error('There are no assignments to confirm.');
    if(assigned.some(row=>row.flag.includes('OVER 27')&&!row.combined&&!row.pairFollower)&&input.over27Consent!==true)
      throw new Error('Record the teachers’ acceptance of the above-limit lessons before confirming.');
    const events=[];
    const saved=new Set(coverRows_('Absences').map(row=>coverRecordKey_('Absences',row)));
    for (const row of input.absences||[]){
      const key=coverRecordKey_('Absences',row);
      if(!saved.has(key))events.push({kind:'Absences',key,row});
      saved.add(key);
    }
    const now = new Date().toISOString();
    const metadata=coverSourceForDate_(plan.semester,plan.date || plan.week).details;
    const knownAbsences=coverRows_('Absences').concat(input.absences||[]);
    for(const {job} of plan.proposals){
      const key=coverKey_(job.date,job.period,job.teacher.id);
      const detail=metadata.get(coverKey_(job.teacher.id,job.day,job.period));
      const allDay=knownAbsences.some(row=>row[0]&&coverDate_(row[0])===job.date&&String(row[1])===job.teacher.id&&row[2]==='');
      events.push({kind:'Demand',key,row:{date:job.date,id:job.teacher.id,period:job.period,
        semester:plan.semester,label:job.label,grade:detail?.grade||null,
        cause:allDay?'Whole-day absence':'Part-day absence'}});
    }
    for(const {job,teacher,after,reason,flag,combined,combinedRoom,pair,pairFollower} of assigned){
      const row=
      [job.date, plan.week, plan.semester, job.period, job.teacher.id, job.teacher.name, job.label,
        job.section, combined?combinedRoom:job.room, teacher.id, teacher.name, after, reason, flag, now, 'Confirmed',
        {departmentOnly:plan.departmentOnly.includes(plan.departmentKey(job)),excluded:plan.excluded,combined:combined||pairFollower,pair,originalRoom:job.room,
          handovers:plan.savedHandovers,periodBlocks:plan.savedPeriodBlocks,
          ...(flag.includes('OVER 27')&&!combined&&!pairFollower?{over27Consent:true}:{})}];
      events.push({kind:'Cover log',key:coverRecordKey_('Cover log',row),row});
    }
    for(const row of duties)events.push({kind:'Duty cover',key:row.key,row:{...row,revision:Utilities.getUuid(),excluded:plan.excluded}});
    const result={count:assigned.length+duties.length,open:plan.proposals.length-assigned.length+plan.dutyProposals.length-duties.length};
    events.push({kind:'Confirmation',key:transaction,row:result});
    writeCoverEvents_(events,transaction);
    return result;
  });
}

function coverChangeKey_(row){
  return coverKey_(coverDate_(row[0]),row[2],row[3],row[4]);
}

function coverRevision_(row){
  return row[14] instanceof Date?row[14].toISOString():String(row[14]||'');
}

function coverReplacementPlan_(key,revision,rules,manualReplacement){
  const row=coverRows_('Cover log').find(item=>coverRecordKey_('Cover log',item)===key);
  if(!row||row[15]!=='Confirmed'||coverRevision_(row)!==revision)
    throw new Error('This assignment changed. Refresh Cover history and try again.');
  if(row[16]?.pair)throw new Error('This PE assignment is linked to the other half. Void both halves before rebuilding the pair.');
  const date=coverDate_(row[0]),semester=Number(row[2]);
  const week=dateWithOffset_(date,-new Date(date+'T00:00:00Z').getUTCDay());
  const data=coverSourceForDate_(semester,date);
  if(!data)throw new Error('No timetable is available for checking cover on this date.');
  const saved=row[16]||null;
  const rosterIds=new Set(data.roster.map(person=>String(person[0])));
  const requested=Array.isArray(rules?.exclude)?rules.exclude.filter(id=>rosterIds.has(id)):[];
  const excluded=[...new Set([...(saved?.excluded||[]),...requested])];
  const departmentOnly=saved?.departmentOnly===true||rules?.departmentOnly===true;
  const hrProfiles=hrEmergencyCoverProfiles_();
  const {periodBlocks}=validateCoverSetup_({periodBlocks:rules?.periodBlocks},
    rosterIds,new Date(date+'T00:00:00Z').getUTCDay()===4?6:8,new Set(hrProfiles.map(person=>person.id)));
  const plan=readCoverPlan_({week,semester,date,replacing:row,excluded:new Set(excluded),manualReplacement,hrProfiles,
    savedHandovers:saved?.handovers,savedPeriodBlocks:saved?.periodBlocks,periodBlocks,
    departmentOnly:new Set(departmentOnly?[coverKey_(row[4],row[3])]:[]),roster:data.roster,timetable:data.timetable,details:data.details,
    requireSchedule:Boolean(data.approved)});
  return {row,plan,saved,departmentOnly,excluded};
}

function getConfirmedCoverOptions(key,revision,rules){
  openCoverWorkbook_();
  return withCoverLock_(()=>{
    const {row,plan,saved,departmentOnly}=coverReplacementPlan_(key,revision,rules);
    return {departmentOnly,departmentLocked:saved?.departmentOnly===true,originalRulesKnown:Boolean(saved),manualSelf:plan.manualSelf[0],
      candidates:plan.candidates[0].filter(person=>person.id!==String(row[9])),
      combinedCandidates:plan.combinedCandidates[0].filter(person=>person.teacherId!==String(row[9])||!saved?.combined),
      changes:coverEvents_().filter(event=>event.kind==='Cover change'&&event.key===coverChangeKey_(row))
        .map(event=>({...event.row,changedBy:event.by}))};
  });
}

function replaceConfirmedCover(key,revision,id,rules,note){
  openCoverWorkbook_();
  return withCoverLock_(()=>{
    const {row,plan,saved,departmentOnly,excluded}=coverReplacementPlan_(key,revision,rules,id);
    const selfSelected=id==='manual:self'&&plan.manualSelf[0];
    const combined=plan.combinedCandidates[0].find(person=>person.id===id);
    const teacher=plan.manualReplacement||plan.roster.find(person=>person.id===(combined?.teacherId||id));
    id=teacher?.id;
    if((id===String(row[9])&&Boolean(combined)===Boolean(saved?.combined))||!combined&&!selfSelected&&!plan.candidates[0].some(person=>person.id===id))
      throw new Error('That teacher is no longer eligible. Refresh the available teachers and choose again.');
    const load=teacher.loadAtStart+(combined?0:1);
    const threshold=teacher.manual!=='other'&&!combined?(load>27?'OVER 27':load===27?'AT 27':''):'';
    if(threshold==='OVER 27'&&rules?.over27Consent!==true)
      throw new Error('Record the teacher’s acceptance before saving this above-limit lesson.');
    const flags=[threshold,...(teacher.role==='Principal'?['PRINCIPAL']:[]),...(combined?['COMBINED']:[])].filter(Boolean).join(' / ');
    const now=new Date().toISOString();
    const originalRoom=saved?.originalRoom??row[8];
    const next=[...row.slice(0,8),combined?combined.room:originalRoom,id,teacher.name,load,
      combined?'Combined with '+combined.lesson:'Changed in Cover history',flags,now,'Confirmed',
      {departmentOnly,excluded,combined:Boolean(combined),originalRoom,handovers:plan.savedHandovers,periodBlocks:plan.savedPeriodBlocks,
        ...(threshold==='OVER 27'?{over27Consent:true}:{})}];
    const previous=row.slice();
    next[0]=previous[0]=coverDate_(row[0]);
    next[1]=previous[1]=plan.week;
    previous[15]='Replaced';
    writeCoverEvents_([
      {kind:'Cover log',key,row:previous},
      {kind:'Cover log',key:coverRecordKey_('Cover log',next),row:next},
      {kind:'Cover change',key:coverChangeKey_(row),row:{at:now,from:row[10],fromId:String(row[9]),to:teacher.name,toId:id,
        note:String(note||'').trim().slice(0,240)}}
    ],Utilities.getUuid());
    return {teacher:teacher.name};
  });
}

function readPlannerCoverHistory(week,withDetails=false) {
  openCoverWorkbook_();
  const start = coverDate_(week);
  const end = dateWithOffset_(start, 4);
  const changes=new Map();
  for(const event of coverEvents_())if(event.kind==='Cover change')changes.set(event.key,(changes.get(event.key)||0)+1);
  const lessons=coverRows_('Cover log')
    .filter(row => row[0] && coverDate_(row[0]) >= start && coverDate_(row[0]) <= end)
    .map(row => ({cells:[coverDate_(row[0]),row[3],row[5],row[6],row[10],row[11],row[15]],
      key:coverRecordKey_('Cover log',row),revision:coverRevision_(row),changes:changes.get(coverChangeKey_(row))||0}))
  if(!withDetails)return lessons.sort((a,b)=>a.cells[0].localeCompare(b.cells[0])||a.cells[1]-b.cells[1]).map(item=>item.cells);
  const duties=[...dutyCoverRecords_().values()].filter(row=>row?.week===start).map(row=>({
    kind:'duty',key:row.key,revision:row.revision||'',changes:row.changes||0,
    cells:[row.date,row.slot.split(' · ')[1],row.absent,row.location,row.teacher,'','Confirmed']
  }));
  return lessons.concat(duties).sort((a,b)=>a.cells[0].localeCompare(b.cells[0])||
    Number(a.kind==='duty')-Number(b.kind==='duty')||a.cells[1]-b.cells[1]);
}

function weeklyCoverCompensation_(week,semester,store) {
  if(![1,2].includes(semester)||new Date(week+'T00:00:00Z').getUTCDay()!==0)
    throw new Error('Choose a Sunday and semester.');
  const source=coverSourceForDate_(semester,week);
  if(!source)return {rows:[],timetableAvailable:false};
  const saved=new Map();
  for(const event of coverEvents_())if(event.kind==='Teaching compensation'&&event.row?.week===week&&event.row.semester===semester)
    saved.set(event.row.staff,event.row);
  const end=dateWithOffset_(week,4);
  const counts=new Map(), seen=new Set();
  const reviewed=new Set(reviewWorkflowRecords_(store,'REVIEW-credit|').filter(row=>row.kind==='cover').map(row=>row.id));
  for(const row of coverRows_('Cover log')){
    if(row[15]!=='Confirmed'||Number(row[2])!==semester||row[16]?.combined)continue;
    const date=coverDate_(row[0]),staff=String(row[9]);
    if(date<week||date>end||staff.startsWith('manual:'))continue;
    const ref=row[16]?.pair?'pair:'+row[16].pair:coverRecordKey_('Cover log',row);
    const id=coverKey_('cover',staff,date,ref);
    if(seen.has(id))continue;
    seen.add(id);
    const tally=counts.get(staff)||{confirmed:0,completed:0};
    tally.confirmed++;
    if(reviewed.has(id))tally.completed++;
    counts.set(staff,tally);
  }
  const rows=source.roster.flatMap(([staff,name,,,s1,s2])=>{
    const scheduled=semester===1?s1:s2;
    const {confirmed=0,completed=0}=counts.get(String(staff))||{};
    const record=saved.get(String(staff)), verified=record?.verified??null, settled=record?.settled??0;
    if(scheduled+confirmed<27&&verified===null)return [];
    const payable=verified===null?null:Math.max(0,verified+completed-27);
    return [{staff:String(staff),name,scheduled,confirmed,completed,verified,settled,payable,
      outstanding:payable===null?null:Math.max(0,payable-settled),revision:record?.revision||''}];
  });
  return {rows,timetableAvailable:true};
}

function getWeeklyTeachingCompensation(week,semester) {
  const {store,admin}=reviewWorkflowAccess_();
  if(!admin)return {restricted:true};
  openCoverWorkbook_();
  return withCoverLock_(()=>weeklyCoverCompensation_(coverDate_(week),semester,store));
}

function saveWeeklyTeachingCompensation(input) {
  const {store,admin}=reviewWorkflowAccess_();
  if(!admin)throw new Error('Only administrators can record teaching compensation.');
  const week=coverDate_(input.week),semester=Number(input.semester), staff=String(input.staff);
  const {verified,settled}=input;
  if(!Number.isInteger(verified)||verified<0||verified>40||!Number.isInteger(settled)||settled<0)
    throw new Error('Enter whole teaching period counts.');
  openCoverWorkbook_();
  return withCoverLock_(()=>{
    const result=weeklyCoverCompensation_(week,semester,store);
    const row=result.rows.find(item=>item.staff===staff);
    if(!row||row.revision!==input.revision)throw new Error('This record changed. Refresh and try again.');
    if(settled>Math.max(0,verified+row.completed-27))throw new Error('Compensated periods cannot exceed verified periods above 27.');
    const key=coverKey_(week,semester,staff), revision=Utilities.getUuid();
    writeCoverEvents_([{kind:'Teaching compensation',key,row:{week,semester,staff,verified,settled,revision}}],revision);
    return weeklyCoverCompensation_(week,semester,store);
  });
}

function confirmedDutyCoverOptions_(key,revision) {
  const row=dutyCoverRecords_().get(key);
  if(!row||(row.revision||'')!==revision)throw new Error('This assignment changed. Refresh Cover history.');
  const semester=row.semester||[1,2].find(term=>coverSourceForDate_(term,row.date)?.approved);
  const source=semester&&coverSourceForDate_(semester,row.date);
  if(!source?.approved)throw new Error('No approved timetable covers this duty date.');
  const options=planDutyCover_(PropertiesService.getScriptProperties(),source,
    {week:row.week,date:row.date,semester,excluded:row.excluded||[]},[],undefined,key)[0];
  if(!options)throw new Error('This duty no longer matches the rota.');
  return {row,candidates:options.candidates.filter(person=>person.id!==row.teacherId)};
}

function getConfirmedDutyCoverOptions(key,revision) {
  openCoverWorkbook_();
  return withCoverLock_(()=>({candidates:confirmedDutyCoverOptions_(key,revision).candidates}));
}

function replaceConfirmedDutyCover(key,revision,id) {
  openCoverWorkbook_();
  return withCoverLock_(()=>{
    const {row,candidates}=confirmedDutyCoverOptions_(key,revision);
    const teacher=candidates.find(person=>person.id===id);
    if(!teacher)throw new Error('That staff member is no longer eligible for this duty. Refresh the list.');
    const next={...row,teacher:teacher.name,teacherId:teacher.id,coverId:teacher.coverId,
      revision:Utilities.getUuid(),changes:(row.changes||0)+1};
    writeCoverEvents_([{kind:'Duty cover',key,row:next},{kind:'Duty cover change',key,
      row:{from:row.teacher,to:teacher.name,at:new Date().toISOString()}}],next.revision);
    return {teacher:teacher.name};
  });
}


function dutyPlanningContext_(year, saved) {
  allocationYear_(year);
  const state = schoolYearState_(year, saved);
  if (!state.semesters) throw new Error('Set up this school year first.');
  const people = state.teachers;
  const rules = Object.fromEntries(people.map(({id}) => [
    id, JSON.parse(saved['DUTY-rule|' + year + '|' + id] || '{}')
  ]));
  return {state, people, rules};
}

function getDutyPlanningRules(year) {
  const {state, rules} = dutyPlanningContext_(year, PropertiesService.getScriptProperties().getProperties());
  const locations = [...new Set(Object.values(state.semesters).flatMap(sections =>
    sections.filter(section => section.breakDuty).flatMap(section =>
      section.groups.flatMap(group => group.locations.map(location => location.name)))))].sort();
  return {rules, locations};
}

function saveStaffDutyExemptions(year, id, exemptions) {
  return saveDutyPlanningRule_(year, id, exemptions, true);
}

function saveDutyPlanningRule(year, id, input) {
  return saveDutyPlanningRule_(year, id, input, false);
}

function saveDutyPlanningRule_(year, id, input, exemptionsOnly) {
  requireSchoolPlannerEditor_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties();
    const {people, rules} = dutyPlanningContext_(year, store.getProperties());
    if (exemptionsOnly) input = {...rules[id], insideOnly:input.insideOnly, maxDuties:input.maxDuties};
    if (!people.some(person => person.id === id)) throw new Error('Choose an active staff member.');
    const list = values => [...new Set((Array.isArray(values) ? values : [])
      .map(value => String(value).trim()).filter(value => value && value.length <= 60))].slice(0, 60);
    const blocked = list(input.blocked);
    const preferred = list(input.preferred);
    const only = list(input.only);
    if (blocked.some(name => preferred.includes(name) || only.includes(name)))
      throw new Error('A location cannot be both blocked and preferred or allowed.');
    const maxDuties = input.maxDuties == null || input.maxDuties === '' ? null : Number(input.maxDuties);
    if (maxDuties !== null && (!Number.isSafeInteger(maxDuties) || maxDuties < 0))
      throw new Error('Enter a whole number of duties, 0 or more, or leave it blank.');
    const rule = {blocked, preferred, only, excluded: input.excluded === true,
      insideOnly: input.insideOnly === true, maxDuties,
      breakPreference: ['1','2'].includes(input.breakPreference) ? input.breakPreference : '',
      timing: ['before-class','after-class','before-free','after-free'].includes(input.timing) ? input.timing : ''};
    store.setProperty('DUTY-rule|' + year + '|' + id, JSON.stringify(rule));
    return rule;
  } finally { lock.releaseLock(); }
}

function dutyExemptionError_(rule, location, count, alreadyAssigned) {
  if (rule.insideOnly && location?.setting !== 'inside')
    return 'This staff member can only be assigned to a location marked Inside.';
  if (!alreadyAssigned && rule.maxDuties != null && count >= rule.maxDuties)
    return 'This staff member has reached their weekly duty limit.';
  return '';
}

function checkManualDutyExemption_(saved, year, state, term, group, id, location) {
  const rule = JSON.parse(saved['DUTY-rule|' + year + '|' + id] || '{}');
  if (!rule.insideOnly && rule.maxDuties == null) return '';
  const count = state.semesters[term].filter(section => section.breakDuty)
    .flatMap(section => section.groups).filter(item => item.assigned.includes(id)).length;
  return dutyExemptionError_(rule,location,count,group.assigned.includes(id));
}

function buildDutyRoster_(year, saved, timetableOverride = {}, weeklyTargets = new Map()) {
  const {state, people, rules} = dutyPlanningContext_(year, saved);
  const changes = [], preview = [], warnings = [], revisions = [];
  const aliases = new Map(people.flatMap(person => [...scheduleTeacherAliases_(person.name)].map(alias => [alias, person.id])));
  for (const term of ['S1','S2']) {
    const draft = timetableOverride[term] || readScheduleDraft_(saved, scheduleDraftKey_(year, term));
    revisions.push(draft.revision);
    const occupied = new Set(), hasClasses = new Set();
    const days = new Map(draft.setup.days.filter(day => day.mode !== 'off').map(day => [
      day.weekday, scheduleDayBlocks_(draft.setup, day)
    ]));
    for (const entry of draft.entries) {
      if (entry.type !== 'class' || entry.day == null) continue;
      const day = draft.setup.days.find(item => item.weekday === entry.day);
      if (!day || !days.has(entry.day)) continue;
      for (const name of entry.teachers) {
        const id = aliases.get(scheduleTeacherKey_(name));
        if (!id) continue;
        for (const block of scheduleSpan_(schedulePeriods_(draft.setup, day), entry.start, entry.length)) {
          occupied.add(JSON.stringify([id, entry.day, block.id]));
          hasClasses.add(JSON.stringify([id, entry.day]));
        }
      }
    }
    if (!occupied.size && people.some(({id}) => rules[id].timing))
      warnings.push(term + ': no saved classes to score timing preferences.');
    const duties = state.semesters[term].filter(section => section.breakDuty);
    const loads = new Map(people.map(({id}) => [id, 0]));
    for (const section of duties) for (const group of section.groups)
      for (const id of group.assigned) loads.set(id, (loads.get(id) || 0) + 1);
    for (const {id,name} of people) {
      const rule = rules[id];
      const count = loads.get(id);
      if (rule.maxDuties != null && count > rule.maxDuties)
        warnings.push(term + ' · ' + name + ' has ' + count + ' duties. Weekly limit ' + rule.maxDuties + '.');
      if (rule.insideOnly) {
        const affected = duties.flatMap(section => section.groups).filter(group => group.assigned.includes(id) &&
          !group.locations.some(location => location.teacher === id && location.setting === 'inside'));
        if (affected.length) warnings.push(term + ' · ' + name + ' needs an Inside location for ' +
          affected.map(group => group.name).join(', ') + '.');
      }
    }
    for (const section of duties) for (const group of section.groups) {
      const day = section.dismissalDuty ? group.row - 1 : Math.floor((group.row - 1) / 2);
      const number = section.dismissalDuty ? 0 : (group.row - 1) % 2 + 1;
      const blocks = days.get(day) || [];
      const breakBlock = blocks.filter(block => block.type === 'break')[number - 1];
      const pivot = number ? blocks.indexOf(breakBlock) : blocks.length;
      const before = pivot >= 0 ? blocks.slice(0, pivot).reverse().find(block => block.type === 'period') : null;
      const after = pivot >= 0 ? blocks.slice(pivot + 1).find(block => block.type === 'period') : null;
      const placed = new Set(group.locations.map(location => location.teacher).filter(Boolean));
      const eligible = new Set(section.teachers);
      const available = people.filter(({id}) => eligible.has(id) && !placed.has(id) && !rules[id].excluded);
      const vacancies = group.locations.filter(location => !location.teacher);
      const candidates = new Map(vacancies.map(location => [location.id, available.flatMap(({id}) => {
        const rule = rules[id];
        if (dutyExemptionError_(rule, location, loads.get(id), group.assigned.includes(id)) ||
            rule.blocked?.includes(location.name) ||
            rule.only?.length && !rule.only.includes(location.name)) return [];
        const adjacent = rule.timing?.startsWith('before-') ? after : before;
        const known = adjacent && hasClasses.has(JSON.stringify([id, day]));
        const inClass = known && occupied.has(JSON.stringify([id, day, adjacent.id]));
        const timingMatch = known && rule.timing && (rule.timing.endsWith('-class') === inClass);
        const target=weeklyTargets.get(id), load=loads.get(id)||0;
        const baselineWeight=target?.baseline!=null && load<target.baseline ? 30 : 0;
        const extraWeight=target?.baseline!=null && load>=target.baseline &&
          (load-target.baseline)*0.5<target.deficit ? 15 : 0;
        const score = baselineWeight + extraWeight + (rule.preferred?.includes(location.name) ? 12 : 0) +
          (group.assigned.includes(id) ? 8 : 0) +
          (rule.breakPreference === String(number) ? 3 : 0) +
          (rule.timing && timingMatch ? 3 : 0) - (loads.get(id) || 0);
        return [{id, score}];
      }).sort((a,b) => b.score - a.score || a.id.localeCompare(b.id))]));
      const matches = new Map();
      function assign(location, seen) {
        for (const {id} of candidates.get(location.id)) {
          if (seen.has(id)) continue;
          seen.add(id);
          const displaced = matches.get(id);
          if (!displaced || assign(displaced, seen)) {
            matches.set(id, location);
            return true;
          }
        }
        return false;
      }
      for (const location of vacancies.slice().sort((a,b) => candidates.get(a.id).length - candidates.get(b.id).length))
        assign(location, new Set());
      const proposed = new Map([...matches].map(([id, location]) => [location.id, id]));
      for (const location of vacancies) {
        const teacher = proposed.get(location.id) || '';
        preview.push({term, slot:group.name, location:location.name, teacher});
        if (teacher && !group.assigned.includes(teacher)) loads.set(teacher, (loads.get(teacher) || 0) + 1);
      }
      if (proposed.size) changes.push({term, subject:section.id, row:group.row,
        assigned:[...new Set([...group.assigned,...proposed.values()])],
        locations:group.locations.map(location => proposed.has(location.id) ?
          {...location,teacher:proposed.get(location.id)} : location)});
    }
  }
  const payload = JSON.stringify({revisions, rules, changes, preview});
  const token = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, payload));
  return {changes, preview, warnings, token};
}

function previewDutyRoster(year) {
  const {preview, warnings, token} = buildDutyRoster_(year, PropertiesService.getScriptProperties().getProperties());
  return {preview, warnings, token};
}

function applyDutyRoster(year, token) {
  requireSchoolPlannerEditor_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties(), saved = store.getProperties();
    const proposal = buildDutyRoster_(year, saved);
    if (!token || token !== proposal.token) throw new Error('The rota or rules changed. Generate a new preview.');
    const writes = {}, rows = {};
    for (const {term, subject, row, assigned, locations} of proposal.changes) {
      const key = schoolYearSectionKey_(year, term, subject);
      if (!rows[key]) rows[key] = JSON.parse(saved[key] || '{}');
      rows[key][row] = assigned;
      writes[breakDutyLocationsKey_(year, term, subject) + '|' + row] = JSON.stringify(locations);
    }
    for (const [key, groups] of Object.entries(rows)) writes[key] = JSON.stringify(groups);
    if (Object.keys(writes).length) store.setProperties(writes);
    return schoolYearState_(year, {...saved,...writes});
  } finally { lock.releaseLock(); }
}

// Review-only workflow. The workflow store is separate from confirmed Cover and the semester rota.
const REVIEW_WORKFLOW_CONFIG = 'REVIEW-workflow-config';

function reviewWorkflowAccess_() {
  const email = String(Session.getActiveUser().getEmail()).toLowerCase();
  if (!email.endsWith('@bayanschool.edu.bh')) throw new Error('Sign in with your school account.');
  const store = PropertiesService.getScriptProperties();
  const config = JSON.parse(store.getProperty(REVIEW_WORKFLOW_CONFIG) || '{}');
  const principal = email === (config.principal || 'tim.maxwell@bayanschool.edu.bh');
  const admin = principal || (config.admins || []).includes(email);
  return {store, config, email, principal, admin};
}

function reviewWorkflowRecords_(store, prefix) {
  return Object.entries(store.getProperties()).filter(([key]) => key.startsWith(prefix) && !key.includes('#'))
    .map(([, value]) => JSON.parse(value));
}

function getReviewWorkflow() {
  const {store, email, principal, admin, config} = reviewWorkflowAccess_();
  return {principal, admin, linked:Boolean(config.staff?.[email]), types:COVER_LEAVE_TYPES,
    requests:reviewWorkflowRecords_(store,'REVIEW-leave|').filter(item => admin || item.email === email)
      .sort((a,b) => b.date.localeCompare(a.date)),
    duties:admin ? reviewWorkflowRecords_(store,'REVIEW-duty|').map(({week,year,term,status,total,open}) =>
      ({week,year,term,status,total,open})).sort((a,b)=>b.week.localeCompare(a.week)) : []};
}

function submitReviewLeave(input) {
  const {store, config, email} = reviewWorkflowAccess_();
  const staff = config.staff?.[email];
  if (!staff) throw new Error('Ask an administrator to link your profile to your Cover roster ID.');
  const date = coverDate_(input.date);
  const weekday = new Date(date+'T00:00:00Z').getUTCDay();
  if (weekday > 4) throw new Error('Choose a school day.');
  const type = String(input.type);
  if (!COVER_LEAVE_TYPES.some(([id])=>id===type)) throw new Error('Choose a leave type.');
  const max = weekday === 4 ? 6 : 8;
  const periods = input.allDay === true ? [''] : [...new Set(Array.isArray(input.periods) ? input.periods.map(Number) : [])].sort((a,b)=>a-b);
  if (!periods.length || (periods[0] !== '' && periods.some(period => !Number.isInteger(period) || period < 1 || period > max)))
    throw new Error('Choose valid periods for this school day.');
  return withCoverLock_(() => {
    const duplicate = reviewWorkflowRecords_(store,'REVIEW-leave|').find(item =>
      item.email===email && item.date===date && item.status!=='Rejected' &&
      (item.periods.includes('') || periods.includes('') || periods.some(period=>item.periods.includes(period))));
    if (duplicate) throw new Error('You already have a request for one or more of these periods.');
    const item = {id:Utilities.getUuid(),email,staff:String(staff),date,type,periods,status:'Pending',revision:1};
    store.setProperty('REVIEW-leave|'+item.id,JSON.stringify(item));
    return item;
  });
}

function reviewCoverInput_(item) {
  const approved = approvedCoverSchedules_().filter(plan => plan.start <= item.date && plan.end >= item.date);
  const terms = [...new Set(approved.map(plan => plan.semester))];
  if (terms.length !== 1) throw new Error(terms.length ? 'Two semesters have published timetables for this date.' :
    'Publish the timetable for this leave date before preparing cover.');
  const semester = terms[0], source = coverSourceForDate_(semester,item.date);
  if (!source?.approved || !source.approved.roster.some(([id])=>String(id)===item.staff))
    throw new Error('The staff profile is missing from the published timetable for this date.');
  return {date:item.date,semester,absences:item.periods.map(period=>[item.date,item.staff,period])};
}

function reviewLeaveDecision(id, revision, action) {
  const {store, email, principal, admin} = reviewWorkflowAccess_();
  if (!['Approve','Reject','HR approve','Retry draft'].includes(action)) throw new Error('Choose a valid action.');
  if (['HR approve','Retry draft'].includes(action) ? !admin : !principal)
    throw new Error('You do not have permission for this decision.');
  return withCoverLock_(() => {
    const key = 'REVIEW-leave|'+id, item = JSON.parse(store.getProperty(key) || 'null');
    if (!item || item.revision !== revision) throw new Error('This request changed. Refresh and try again.');
    if (action === 'HR approve' && !['Pending','Rejected','Approved'].includes(item.status) ||
        ['Approve','Reject'].includes(action) && item.status !== 'Pending' ||
        action === 'Retry draft' && !['Approved','HR approved'].includes(item.status))
      throw new Error('This action is unavailable for the current request status.');
    if (action === 'HR approve' && reviewWorkflowRecords_(store,'REVIEW-leave|').some(other=>
      other.id!==item.id && other.staff===item.staff && other.date===item.date &&
      ['Approved','HR approved'].includes(other.status) &&
      (other.periods.includes('') || item.periods.includes('') || item.periods.some(period=>other.periods.includes(period)))))
      throw new Error('An approved request already covers one or more periods in this request.');
    if (action !== 'Retry draft') {
      item.status = {'Approve':'Approved','Reject':'Rejected','HR approve':'HR approved'}[action];
      item.history = [...(item.history || []), {action,by:email,at:new Date().toISOString()}];
    }
    if (item.status !== 'Rejected') {
      try {
        openCoverWorkbook_();
        const input = reviewCoverInput_(item);
        const sameDay = reviewWorkflowRecords_(store,'REVIEW-leave|').filter(other=>
          other.id!==item.id && other.date===item.date && ['Approved','HR approved'].includes(other.status));
        const plan = webCoverPlan_({...input,absences:[...input.absences,...sameDay.flatMap(other=>
          other.periods.map(period=>[other.date,other.staff,period]))]});
        const duties=plan.dutyProposals||[];
        item.cover = {input, token:proposalDigest_(plan), rows:plan.proposals.length,
          open:plan.proposals.filter(row=>!row.teacher).length,duties:duties.length,
          openDuties:duties.filter(row=>!row.teacherId).length};
      } catch (error) {
        item.cover = {issue:error.message};
      }
    }
    item.revision++;
    store.setProperty(key,JSON.stringify(item));
    return item;
  });
}

function getReviewLeaveCover(id) {
  const {store, admin} = reviewWorkflowAccess_();
  if (!admin) throw new Error('Cover review access is required.');
  const item = JSON.parse(store.getProperty('REVIEW-leave|'+id) || 'null');
  if (!item?.cover?.input || !['Approved','HR approved'].includes(item.status))
    throw new Error('This request has no cover draft yet.');
  // Regenerate against current availability. The existing Cover screen is the confirmation boundary.
  return item.cover.input;
}

function calculateReviewDeficits_(records) {
  const balances = new Map(), seen = new Set();
  for (const row of records.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.sequence-b.sequence)) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    const previous=balances.get(row.staff)||0;
    balances.set(row.staff,Math.max(0,previous+row.units));
  }
  return [...balances].map(([staff,halfPeriods])=>({staff,periods:halfPeriods/2}));
}

function previewWeeklyDutyReview(year, term, week) {
  const {store, admin} = reviewWorkflowAccess_();
  if (!admin) throw new Error('Duty review access is required.');
  week = coverDate_(week);
  if (new Date(week+'T00:00:00Z').getUTCDay() !== 0 || !['S1','S2'].includes(term))
    throw new Error('Choose a Sunday and semester.');
  return withCoverLock_(() => draftWeeklyDutyReview_(store,year,term,week));
}

function draftWeeklyDutyReview_(store,year,term,week) {
  const key = ['REVIEW-duty',year,term,week].join('|');
  const current = JSON.parse(store.getProperty(key) || 'null');
  const saved=store.getProperties(), coverConfig=JSON.parse(saved.COVER_PORTAL_STORE||'{}');
  const warnings=[];
  const override={};
  if (coverConfig.id) {
    coverStore_=SpreadsheetApp.openById(coverConfig.id);
    coverEventCache_=null;
    const plan=approvedCoverSchedules_().filter(item=>item.semester===Number(term.slice(1)) &&
      item.year===year && item.start<=week && item.end>=dateWithOffset_(week,4)).at(-1);
    if (plan) {
      const savedDraft=readScheduleDraft_(saved,scheduleDraftKey_(year,term));
      const names=new Map(plan.roster.map(([id,name])=>[String(id),name]));
      const entries=coverEvents_().filter(event=>event.kind==='Approved lesson' && event.transaction===plan.transaction)
        .flatMap(({row:{slot}})=>{
          const day=COVER_DAYS.indexOf(slot[2]), person=names.get(String(slot[0]));
          const daySetup=savedDraft.setup.days.find(item=>item.weekday===day);
          const block=daySetup&&schedulePeriods_(savedDraft.setup,daySetup)[Number(slot[3])-1];
          return person && slot[4]==='Class' && block ?
            [{type:'class',day,start:block.id,length:1,teachers:[person]}] : [];
        });
      override[term]={setup:savedDraft.setup,revision:plan.transaction,entries};
    }
  }
  if (!override[term]) warnings.push('No published timetable covers this week. Timing preferences use the saved planning timetable where available.');
  const weeklyTargets=new Map();
  if (override[term]) {
    const plan=approvedCoverSchedules_().find(row=>row.transaction===override[term].revision);
    const policy=coverDeficitPolicy_();
    const names=new Map(plan.roster.map(([id,name,,role])=>[scheduleTeacherKey_(name),{id:String(id),role}]));
    for (const {id,name} of schoolYearState_(year,saved).teachers) {
      const person=names.get(scheduleTeacherKey_(name));
      if (!person) continue;
      weeklyTargets.set(id,{baseline:policy.baseline[person.role==='Leader'?'leader':'teacher'],
        deficit:0});
    }
  }
  const proposal = buildDutyRoster_(year,saved,override,weeklyTargets);
  const rows = proposal.preview.filter(row=>row.term===term);
  const base = schoolYearState_(year,store.getProperties()).semesters[term]
    .filter(section=>section.breakDuty).flatMap(section=>section.groups.flatMap(group=>
      group.locations.filter(location=>location.teacher).map(location=>
        ({term,slot:group.name,location:location.name,teacher:location.teacher}))));
  const result = {week,year,term,status:'Draft for review',total:base.length+rows.length,
    open:rows.filter(row=>!row.teacher).length,warnings:[...warnings,...proposal.warnings],revision:(current?.revision||0)+1};
  // Store individual rows in chunks to stay below the Apps Script property value limit.
  const combined = [...base,...rows];
  const writes = {[key]:JSON.stringify({...result,chunks:Math.ceil(combined.length/25)})};
  for(let index=0;index<combined.length;index+=25) writes[key+'#'+index/25]=JSON.stringify(combined.slice(index,index+25));
  store.setProperties(writes);
  return {...result,rows:combined};
}

function prepareNextWeekDutyReview_() {
  const store=PropertiesService.getScriptProperties();
  const config=JSON.parse(store.getProperty(REVIEW_WORKFLOW_CONFIG)||'{}');
  const today=Utilities.formatDate(new Date(),'Asia/Bahrain','yyyy-MM-dd');
  if (new Date(today+'T00:00:00Z').getUTCDay()!==4 || !config.weeklyDuty?.enabled) return;
  const {year,term}=config.weeklyDuty;
  const week=dateWithOffset_(today,3);
  const key=['REVIEW-duty',year,term,week].join('|');
  return withCoverLock_(()=>store.getProperty(key) ? null : draftWeeklyDutyReview_(store,year,term,week));
}

function configureReviewStaff(email, staffId, administrator) {
  const {store, principal} = reviewWorkflowAccess_();
  if (!principal) throw new Error('Only the principal can link profiles or configure administrators.');
  email = String(email).trim().toLowerCase();
  staffId = String(staffId).trim();
  if (!/^[a-z0-9._-]+@bayanschool\.edu\.bh$/.test(email)) throw new Error('Enter a school email address.');
  openCoverWorkbook_();
  return withCoverLock_(() => {
    const config=JSON.parse(store.getProperty(REVIEW_WORKFLOW_CONFIG)||'{}');
    const staff=config.staff||{};
    if (staffId && !coverRows_('Teachers').some(row=>String(row[0])===staffId && row[3]!=='Inactive'))
      throw new Error('Choose an active Cover roster ID.');
    if (staffId && Object.entries(staff).some(([account,id])=>account!==email && String(id)===staffId))
      throw new Error('This staff profile is already linked to another account.');
    if (staffId) staff[email]=staffId;
    else delete staff[email];
    const admins=new Set(config.admins||[]);
    if (administrator===true) admins.add(email);
    else admins.delete(email);
    store.setProperty(REVIEW_WORKFLOW_CONFIG,JSON.stringify({...config,staff,admins:[...admins]}));
    return true;
  });
}

function reviewDeficitTotals() {
  const {store, admin}=reviewWorkflowAccess_();
  if (!admin) throw new Error('Only administrators can review deficit balances.');
  return calculateReviewDeficits_(reviewWorkflowRecords_(store,'REVIEW-credit|'));
}

function recordReviewedDeficitEntry(input) {
  const {store, admin, email}=reviewWorkflowAccess_();
  if (!admin) throw new Error('Only administrators can record reviewed credits.');
  const date=coverDate_(input.date), reference=String(input.reference||'').trim();
  const staff=String(input.staff||'').trim(), kind=String(input.kind||'');
  if (!staff || !reference || reference.length>160 || !['cover','duty','leave'].includes(kind))
    throw new Error('Provide the staff ID and a unique reference for the completed work.');
  openCoverWorkbook_();
  return withCoverLock_(() => {
    const roster=coverRows_('Teachers').find(row=>String(row[0])===staff);
    if (!roster) throw new Error('Choose a staff member from the Cover roster.');
    const id = coverKey_(kind,staff,date,reference), key='REVIEW-credit|'+id;
    if (store.getProperty(key)) throw new Error('This entry has already been recorded.');
    const policy=coverDeficitPolicy_();
    let units=kind==='cover'?-2:kind==='duty'?-1:2;
    if (kind==='leave') {
      const request=JSON.parse(store.getProperty('REVIEW-leave|'+reference)||'null');
      const period=Number(input.period);
      if (!request || request.staff!==staff || request.date!==date ||
          !['Approved','HR approved'].includes(request.status) || !policy.included.includes(request.type) ||
          !(request.periods.includes('')||request.periods.includes(period)) ||
          !coverRows_('Cover log').some(row=>row[15]==='Confirmed' && coverDate_(row[0])===date &&
            String(row[4])===staff && row[3]===period))
        throw new Error('Only a covered period on an eligible approved leave request can create a deficit.');
      const lessonKey='REVIEW-credit|leave|'+staff+'|'+date+'|'+period;
      if (store.getProperty(lessonKey)) throw new Error('This leave period is already recorded.');
      store.setProperty(lessonKey,JSON.stringify({id:lessonKey,date,staff,units:2,kind:'leave',
        leaveType:request.type,request:reference,sequence:Date.now(),by:email}));
      return reviewDeficitTotals();
    }
    if (kind==='cover') {
      const completed=coverRows_('Cover log').find(row=>row[15]==='Confirmed' &&
        coverDate_(row[0])===date && String(row[9])===staff &&
        (row[16]?.pair ? 'pair:'+row[16].pair : coverRecordKey_('Cover log',row))===reference);
      if (!completed) throw new Error('Choose a currently confirmed cover record and verify it was completed.');
    } else {
      const baseline=policy.baseline[roster[3]==='Leader'?'leader':'teacher'];
      if (baseline == null) throw new Error('Set the weekly duty baseline for this role first.');
      const completed=Number(input.completedThisWeek);
      if (!Number.isSafeInteger(completed) || completed<=baseline)
        throw new Error('Only completed duties above the weekly baseline earn credit.');
      const week=dateWithOffset_(date,-new Date(date+'T00:00:00Z').getUTCDay());
      const already=reviewWorkflowRecords_(store,'REVIEW-credit|').filter(row=>
        row.staff===staff && row.week===week && row.kind==='duty').length;
      if (already>=completed-baseline) throw new Error('All eligible extra duties for this week already have credit.');
    }
    const week=dateWithOffset_(date,-new Date(date+'T00:00:00Z').getUTCDay());
    store.setProperty(key,JSON.stringify({id,date,week,kind,staff,units,sequence:Date.now(),by:email}));
    return reviewDeficitTotals();
  });
}

function configureWeeklyDutyReview(year, term, enabled) {
  const {store, principal}=reviewWorkflowAccess_();
  if (!principal) throw new Error('Only the principal can configure weekly preparation.');
  allocationYear_(year);
  if (!['S1','S2'].includes(term)) throw new Error('Choose a semester.');
  return withCoverLock_(() => {
    const config=JSON.parse(store.getProperty(REVIEW_WORKFLOW_CONFIG)||'{}');
    const triggers=ScriptApp.getProjectTriggers().filter(trigger=>trigger.getHandlerFunction()==='prepareNextWeekDutyReview_');
    if (enabled && !triggers.length)
      ScriptApp.newTrigger('prepareNextWeekDutyReview_').timeBased().onWeekDay(ScriptApp.WeekDay.THURSDAY)
        .atHour(7).inTimezone('Asia/Bahrain').create();
    if (!enabled) triggers.forEach(trigger=>ScriptApp.deleteTrigger(trigger));
    store.setProperty(REVIEW_WORKFLOW_CONFIG,JSON.stringify({...config,weeklyDuty:{year,term,enabled:enabled===true}}));
    return true;
  });
}

function getWeeklyDutyReview(year, term, week) {
  const {store, admin}=reviewWorkflowAccess_();
  if (!admin) throw new Error('Duty review access is required.');
  const key=['REVIEW-duty',year,term,coverDate_(week)].join('|');
  const record=JSON.parse(store.getProperty(key)||'null');
  if (!record) throw new Error('Prepare this week’s duty draft first.');
  const rows=Array.from({length:record.chunks},(_,index)=>JSON.parse(store.getProperty(key+'#'+index)||'[]')).flat();
  return {...record,rows};
}

function getWeeklyStaffWorkload(year, term, date) {
  allocationYear_(year);
  if (!['S1','S2'].includes(term)) throw new Error('Choose a semester.');
  openCoverWorkbook_();
  const day=coverDate_(date), week=dateWithOffset_(day,-new Date(day+'T00:00:00Z').getUTCDay());
  const end=dateWithOffset_(week,4), semester=Number(term.slice(1));
  const saved=PropertiesService.getScriptProperties().getProperties();
  const state=schoolYearState_(year,saved);
  if(!state.semesters)throw new Error('This school year has no allocation plan yet.');
  const timetable=approvedCoverSchedules_().filter(plan=>plan.year===year && plan.semester===semester &&
    plan.start<=week && plan.end>=end).at(-1);
  const coverAvailable=Boolean(timetable)||year===FIRST_ALLOCATION_YEAR&&week>='2026-08-30'&&end<='2027-08-28';
  const dutyKey=coverKey_('REVIEW-duty',year,term,week), weekly=JSON.parse(saved[dutyKey]||'null');
  const approvedDuty=weekly?.status==='Ready to post';
  const rota=approvedDuty?Array.from({length:weekly.chunks},(_,i)=>JSON.parse(saved[dutyKey+'#'+i]||'[]')).flat():null;
  const duty=rota||state.semesters[term].filter(section=>section.breakDuty).flatMap(section=>section.groups.flatMap(group=>
    [...group.locations.filter(location=>location.teacher).map(location=>({teacher:location.teacher,slot:group.name,location:location.name})),
      ...group.assigned.filter(id=>!group.locations.some(location=>location.teacher===id))
        .map(teacher=>({teacher,slot:group.name,location:'Unspecified location'}))]));
  const directory=new Map([...state.teachers,...state.deletedTeachers].map(person=>[person.id,person]));
  const names=new Map([...directory.values()].map(({id,name})=>[scheduleTeacherKey_(name),id]));
  const idByCover=new Map(PUBLISHED_COVER_STAFF_IDS.map((id,index)=>[id,'staff:'+index]));
  for(const [rawId,name] of (coverAvailable?(timetable?.roster||coverRows_('Teachers')):[])){
    const id=String(rawId), match=directory.has(id)?id:names.get(scheduleTeacherKey_(name));
    if(match)idByCover.set(id,match);
  }
  const loads=new Map();
  const load=(id,name)=>{
    if(!loads.has(id))loads.set(id,{id,name:directory.get(id)?.name||name||id,breaks:0,pickup:0,
      dutyCover:0,cover:0,missed:0,byTitle:[],records:[]});
    return loads.get(id);
  };
  const inWeek=date=>date>=week&&date<=end;
  const logs=coverAvailable?coverRows_('Cover log').filter(row=>Number(row[2])===semester &&
    row[15]==='Confirmed' && inWeek(coverDate_(row[0]))):[];
  const missed=new Set(), taken=new Set();
  const markMissed=(person,date,period,row)=>{
    const key=coverKey_(person.id,date,period);
    if(missed.has(key))return;
    missed.add(key);person.missed++;
    person.records.push({kind:'Missed lesson',date,period,label:row});
  };
  const absences=new Map();
  const addAbsence=(date,id,period)=>{
    if(!inWeek(date))return;
    const key=coverKey_(String(id),date);
    if(!absences.has(key))absences.set(key,new Set());
    absences.get(key).add(period===''?'':Number(period));
  };
  if(timetable) {
    for(const [date,id,period] of coverRows_('Absences')){
      addAbsence(coverDate_(date),id,period);
    }
    for(const request of reviewWorkflowRecords_(PropertiesService.getScriptProperties(),'REVIEW-leave|'))
      if(inWeek(request.date)&&['Approved','HR approved'].includes(request.status))
        for(const period of request.periods)addAbsence(request.date,request.staff,period);
    for(const item of coverEvents_().filter(event=>event.kind==='Approved lesson'&&event.transaction===timetable.transaction)){
      const [id,,weekday,period,type,title]=item.row.slot, date=dateWithOffset_(week,COVER_DAYS.indexOf(weekday));
      const person=load(idByCover.get(String(id))||String(id));
      const contact=type==='Class';
      const away=absences.get(coverKey_(String(id),date));
      if(contact&&(away?.has('')||away?.has(Number(period))))
        markMissed(person,date,period,title);
      person.byTitle.push({title,contact});
    }
  }
  for(const row of logs){
    const date=coverDate_(row[0]), absent=String(row[4]), provider=String(row[9]), period=row[3];
    markMissed(load(idByCover.get(absent)||absent,row[5]),date,period,row[6]);
    const person=load(idByCover.get(provider)||provider,row[10]);
    const slot=coverKey_(person.id,date,period);
    if(taken.has(slot))continue;
    taken.add(slot);
    person.cover++;
    person.records.push({kind:'Lesson cover',date,period,label:row[6],key:coverRecordKey_('Cover log',row)});
  }
  const coveredDuties=new Map((coverAvailable?[...dutyCoverRecords_()]:[])
    .filter(([,row])=>row&&Number(row.semester||semester)===semester&&row.week===week&&inWeek(row.date)));
  const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday'];
  const coverById=new Map([...idByCover].map(([cover,id])=>[id,cover]));
  const windows=new Map((timetable?.setup?.days||[]).map(day=>[day.weekday,dutyAbsenceWindows_(timetable.setup,day)]));
  for(const row of duty) {
    if(!row.teacher)continue;
    const field=/pickup/i.test(row.slot)?'pickup':'breaks';
    const [weekday,slot]=row.slot.split(' · ');
    const dayIndex=weekdays.indexOf(weekday), date=dateWithOffset_(week,dayIndex);
    const replacement=dayIndex>=0&&coveredDuties.get(coverKey_(date,row.slot,row.location,row.teacher));
    const away=absences.get(coverKey_(coverById.get(row.teacher)||row.teacher,date));
    const missed=dutyTimeMissed_(away,windows.get(dayIndex)?.get(slot));
    if(!replacement&&!missed)load(row.teacher)[field]++;
    load(row.teacher).records.push({kind:replacement?'Duty covered by somebody else':missed?'Missed duty':'Rota duty',
      label:row.slot+' · '+row.location});
  }
  for(const row of coveredDuties.values()){
    const id=idByCover.get(String(row.coverId))||row.teacherId;
    if(!id)continue;
    const person=load(id,row.teacher);
    person.dutyCover++;
    person.records.push({kind:'Duty cover',date:row.date,label:row.slot+' · '+row.location});
  }
  return {year,term,week,end,timetable:Boolean(timetable),coverAvailable,
    dutyStatus:approvedDuty?'Reviewed weekly rota':weekly?'Draft rota pending review · using semester rota':'Semester rota · no reviewed weekly rota',
    rows:[...loads.values()]};
}

function saveWeeklyDutyReview(year, term, week, revision, index, teacher) {
  const {store, admin}=reviewWorkflowAccess_();
  if (!admin) throw new Error('Duty review access is required.');
  return withCoverLock_(() => {
    const record=getWeeklyDutyReview(year,term,week);
    if (record.revision!==revision) throw new Error('This duty draft changed. Reopen the draft.');
    const row=record.rows[index];
    if (!row) throw new Error('Choose a duty row.');
    const {state,people,rules}=dutyPlanningContext_(year,store.getProperties());
    const sections=state.semesters[term].filter(section=>section.breakDuty);
    const group=sections.flatMap(section=>section.groups).find(group=>group.name===row.slot);
    const place=group?.locations.find(location=>location.name===row.location);
    if (!place) throw new Error('This location has changed. Prepare a new draft.');
    if (teacher) {
      if (!people.some(person=>person.id===teacher)) throw new Error('Choose an active staff member.');
      if (record.rows.some((other,i)=>i!==index&&other.slot===row.slot&&other.teacher===teacher))
        throw new Error('This staff member already has a location in this slot.');
      const slots=new Set(record.rows.filter(other=>other.teacher===teacher).map(other=>other.slot));
      for(const duty of sections.flatMap(section=>section.groups))
        if (duty.assigned.includes(teacher)&&!duty.locations.some(location=>location.teacher===teacher))slots.add(duty.name);
      const error=dutyExemptionError_(rules[teacher],place,slots.size,slots.has(row.slot));
      if (error) throw new Error(error);
    }
    row.teacher=teacher||'';
    const {rows,...meta}=record;
    meta.open=rows.filter(item=>!item.teacher).length;
    meta.status='Draft for review';
    delete meta.reviewedBy;
    delete meta.reviewedAt;
    meta.revision++;
    const key=['REVIEW-duty',year,term,record.week].join('|');
    const chunk=Math.floor(index/25);
    store.setProperties({[key]:JSON.stringify(meta),[key+'#'+chunk]:JSON.stringify(rows.slice(chunk*25,chunk*25+25))});
    return {...meta,rows};
  });
}

function approveWeeklyDutyReview(year, term, week, revision) {
  const {store, admin,email}=reviewWorkflowAccess_();
  if (!admin) throw new Error('Duty review access is required.');
  return withCoverLock_(() => {
    const record=getWeeklyDutyReview(year,term,week);
    if (record.revision!==revision) throw new Error('This duty draft changed. Reopen the draft.');
    if (record.open) throw new Error('Fill or resolve the open duty locations before marking this rota ready.');
    const {state,rules}=dutyPlanningContext_(year,store.getProperties());
    const groups=state.semesters[term].filter(section=>section.breakDuty).flatMap(section=>section.groups);
    const counts=new Map(), assigned=new Set();
    for(const row of record.rows) {
      const place=groups.find(group=>group.name===row.slot)?.locations.find(location=>location.name===row.location);
      const rule=rules[row.teacher];
      const key=coverKey_(row.slot,row.teacher);
      if (!place || !rule || assigned.has(key)) throw new Error('Check the assignment for '+row.slot+' · '+row.location+'.');
      assigned.add(key);
      const count=counts.get(row.teacher)||0;
      const issue=dutyExemptionError_(rule,place,count,false);
      if (issue) throw new Error(row.slot+' · '+row.location+' · '+issue);
      counts.set(row.teacher,count+1);
    }
    const {rows,...metadata}=record;
    const result={...metadata,status:'Ready to post',reviewedBy:email,
      reviewedAt:new Date().toISOString(),revision:record.revision+1};
    store.setProperty(['REVIEW-duty',year,term,record.week].join('|'),JSON.stringify(result));
    return {...result,rows};
  });
}

function createLeaveIntakeForm() {
  const {store, principal}=reviewWorkflowAccess_();
  if (!principal) throw new Error('Only the principal can create the leave form.');
  return withCoverLock_(() => {
    const saved=store.getProperty('REVIEW-leave-form');
    const form=saved ? FormApp.openById(saved) : FormApp.create('Bahrain Bayan School · Staff leave request',false);
    if (!saved) {
      store.setProperty('REVIEW-leave-form',form.getId());
      form.setDescription('Submit a separate request for each school day. A submission is sent for review.');
      form.setCollectEmail(true);
      form.setAllowResponseEdits(false);
      form.setPublishingSummary(false);
      form.addDateItem().setTitle('Leave date').setIncludesYear(true).setRequired(true);
      form.addListItem().setTitle('Leave type').setChoiceValues(COVER_LEAVE_TYPES.map(([,label])=>label)).setRequired(true);
      form.addMultipleChoiceItem().setTitle('Time away').setChoiceValues(['All day','Selected periods']).setRequired(true);
      form.addCheckboxItem().setTitle('Periods missed').setChoiceValues(Array.from({length:8},(_,index)=>'P'+(index+1)));
      form.setConfirmationMessage('Your request was submitted for review.');
    }
    const typeField=form.getItems(FormApp.ItemType.LIST).find(item=>item.getTitle()==='Leave type');
    if(!typeField)throw new Error('The connected form is missing its Leave type dropdown.');
    const typeList=typeField.asListItem();
    const labels=COVER_LEAVE_TYPES.map(([,label])=>label);
    if(JSON.stringify(typeList.getChoices().map(choice=>choice.getValue()))!==JSON.stringify(labels))
      typeList.setChoiceValues(labels);
    const installed=ScriptApp.getProjectTriggers().some(trigger=>trigger.getHandlerFunction()==='receiveLeaveFormResponse_' &&
      trigger.getTriggerSourceId()===form.getId());
    if (!installed) ScriptApp.newTrigger('receiveLeaveFormResponse_').forForm(form).onFormSubmit().create();
    const links={editUrl:form.getEditUrl(),respondUrl:form.getPublishedUrl()};
    store.setProperty('REVIEW-leave-form-links',JSON.stringify(links));
    return links;
  });
}

function receiveLeaveFormResponse_(event) {
  const store=PropertiesService.getScriptProperties();
  if (!event?.source || event.source.getId()!==store.getProperty('REVIEW-leave-form')) return;
  const response=event.response, id=response.getId();
  const email=String(response.getRespondentEmail()||'').trim().toLowerCase();
  const config=JSON.parse(store.getProperty(REVIEW_WORKFLOW_CONFIG)||'{}');
  if (!email.endsWith('@bayanschool.edu.bh') || !config.staff?.[email]) return;
  const fields=new Map(response.getItemResponses().map(item=>[item.getItem().getTitle(),item.getResponse()]));
  const rawDate=fields.get('Leave date');
  if(!rawDate)return;
  const date=coverDate_(rawDate);
  const weekday=new Date(date+'T00:00:00Z').getUTCDay();
  const type=COVER_LEAVE_TYPES.find(([,label])=>label===fields.get('Leave type'))?.[0];
  const allDay=fields.get('Time away')==='All day';
  const periods=allDay?['']:[...new Set((fields.get('Periods missed')||[]).map(value=>Number(String(value).slice(1))))].sort((a,b)=>a-b);
  if (!type || weekday>4 || !periods.length || (!allDay && periods.some(period=>!Number.isInteger(period)||period<1||period>(weekday===4?6:8)))) return;
  return withCoverLock_(() => {
    const key='REVIEW-leave|form:'+id;
    if(store.getProperty(key))return;
    const duplicate=reviewWorkflowRecords_(store,'REVIEW-leave|').some(item=>item.email===email && item.date===date &&
      item.status!=='Rejected' && (item.periods.includes('') || allDay || periods.some(period=>item.periods.includes(period))));
    if(duplicate)return;
    store.setProperty(key,JSON.stringify({id:'form:'+id,email,staff:String(config.staff[email]),date,type,periods,
      status:'Pending',revision:1,source:'Google Form'}));
  });
}

function getLeaveIntakeLinks() {
  const {store,principal}=reviewWorkflowAccess_();
  const id=store.getProperty('REVIEW-leave-form');
  if (!id) return {principal,respondUrl:''};
  const links=JSON.parse(store.getProperty('REVIEW-leave-form-links')||'{}');
  return {principal,respondUrl:links.respondUrl||'',editUrl:principal?(links.editUrl||''):''};
}

function reviewedLoadTotals_(store, staffIds) {
  const totals=new Map();
  const seen=new Set();
  for(const item of reviewWorkflowRecords_(store,'REVIEW-credit|')) {
    if((staffIds && !staffIds.has(String(item.staff))) || seen.has(item.id))continue;
    seen.add(item.id);
    if(!totals.has(String(item.staff)))totals.set(String(item.staff),{leave:0,cover:0,duty:0});
    const row=totals.get(String(item.staff));
    if(item.units>0)row.leave+=item.units/2;
    else if(item.kind==='duty')row.duty-=item.units/2;
    else row.cover-=item.units/2;
  }
  return totals;
}

function reviewedLoadBalance_(row) {
  const net=row.leave-row.cover-row.duty;
  return {...row,deficit:Math.max(0,net),surplus:Math.max(0,-net)};
}

function getTeacherProfileBalance(year, teacherId) {
  const {store,admin}=reviewWorkflowAccess_();
  if(!admin)return {restricted:true};
  const state=schoolYearState_(allocationYear_(year===CONTINGENCY_PLAN?year:Number(year)),store.getProperties());
  if(!state.teachers?.some(teacher=>teacher.id===teacherId))throw new Error('Choose a teacher in this school year.');
  const ids=new Set([teacherId]);
  const original=String(teacherId).match(/^staff:(\d+)$/);
  const coverId=original && PUBLISHED_COVER_STAFF_IDS[Number(original[1])];
  if(coverId)ids.add(coverId);
  const rows=[...reviewedLoadTotals_(store,ids).values()];
  const combined={leave:0,cover:0,duty:0};
  for(const row of rows)for(const key of Object.keys(combined))combined[key]+=row[key];
  return {...reviewedLoadBalance_(combined),hasActivity:rows.length>0};
}

function getCoverBalanceAnalytics() {
  const {store,admin}=reviewWorkflowAccess_();
  if (!admin) throw new Error('Only administrators can view balance analytics.');
  openCoverWorkbook_();
  const people=new Map(coverRows_('Teachers').map(row=>[String(row[0]),row[1]]));
  return [...reviewedLoadTotals_(store)].map(([id,row])=>({
    name:people.get(id)||id,...reviewedLoadBalance_(row)
  })).sort((a,b)=>a.name.localeCompare(b.name));
}

function profileObservationStaff_(year,personId) {
  const email=String(Session.getActiveUser().getEmail()||'').toLowerCase();
  if(!email.endsWith('@bayanschool.edu.bh'))throw new Error('Sign in with your school account.');
  const state=schoolYearState_(allocationYear_(Number(year)),PropertiesService.getScriptProperties().getProperties());
  if(!state.teachers?.some(teacher=>teacher.id===personId))throw new Error('Choose a teacher in this school year.');
}

function getProfileObservations(year, personId, draft) {
  profileObservationStaff_(year,personId);
  return portalObservationRuntime_().profileObservations(personId,draft||null);
}

function openProfileObservation(year,personId,visitId,request) {
  profileObservationStaff_(year,personId);
  return portalObservationRuntime_().scopedProfileObservationEditor(personId,visitId,request||null);
}

function runObservationWorkspace(request) {
  const email=String(Session.getActiveUser().getEmail()||'').toLowerCase();
  if(!email.endsWith('@bayanschool.edu.bh'))throw new Error('Sign in with your school account.');
  return portalObservationRuntime_().periodicTableStudio(request||null);
}

function getPortalPermissionDirectory(year) {
  const {store,config,admin}=reviewWorkflowAccess_();
  if(!admin)throw new Error('Only administrators can open Permissions.');
  const selected=allocationYear_(Number(year));
  const saved=store.getProperties();
  const state=schoolYearState_(selected,saved);
  const staff=state.teachers||[];
  const names=new Map(staff.map(person=>[person.id,person.name]));
  const leaders=new Set(Object.values(state.semesters||{}).flatMap(sections=>sections
    .filter(section=>section.id==='Subject Leader')
    .flatMap(section=>section.groups.flatMap(group=>group.assigned))));
  const principal=config.principal||'tim.maxwell@bayanschool.edu.bh';
  const administrators=new Set([principal,...(config.admins||[])]);
  let studio;
  try {studio=portalObservationRuntime_().periodicTableStudioPermissions(null);}
  catch(error){studio={users:[],error:error.message};}
  const studioUsers=new Map(studio.users.map(item=>[item.email,item]));
  const profileLinks=config.portalProfiles||{};
  const accounts=new Set([...administrators,...Object.keys(config.staff||{}),...Object.keys(profileLinks),...studioUsers.keys()]);
  const users=[...accounts].sort().map(email=>{
    const coverId=config.staff?.[email];
    const number=coverId?PUBLISHED_COVER_STAFF_IDS.indexOf(String(coverId)):-1;
    const mapped=number>=0?'staff:'+number:coverId;
    const paired=studioUsers.get(email);
    const personId=paired?.personId || (names.has(profileLinks[email])?profileLinks[email]:names.has(mapped)?mapped:'');
    return {email,personId,name:names.get(personId)||'',studioRole:paired?.role||'',
      portalRole:administrators.has(email)?'Administrator':leaders.has(personId)?'Subject Leader':'School account'};
  });
  return {users,staff:staff.map(({id,name})=>({id,name})),studioRevision:studio.revision,studioError:studio.error||'',canLink:principal===Session.getActiveUser().getEmail().toLowerCase()};
}

function updatePortalObservationPermission(change) {
  const {admin}=reviewWorkflowAccess_();
  if(!admin)throw new Error('Only administrators can manage permissions.');
  if(!change||!['save','remove'].includes(change.action))throw new Error('Choose a permission change.');
  portalObservationRuntime_().periodicTableStudioPermissions(change);
  return true;
}

function linkPortalPermissionProfile(year,account,personId) {
  const {store,principal}=reviewWorkflowAccess_();
  if(!principal)throw new Error('Only the principal can link school accounts to People profiles.');
  const email=String(account||'').trim().toLowerCase();
  if(!/^[a-z0-9._-]+@bayanschool\.edu\.bh$/.test(email))throw new Error('Enter a school email address.');
  return withCoverLock_(()=>{
    const config=JSON.parse(store.getProperty(REVIEW_WORKFLOW_CONFIG)||'{}');
    const staff=schoolYearState_(allocationYear_(Number(year)),store.getProperties()).teachers||[];
    if(!staff.some(person=>person.id===personId))throw new Error('Choose an existing staff profile.');
    const links=config.portalProfiles||{};
    if(Object.entries(links).some(([key,id])=>key!==email&&id===personId))
      throw new Error('This staff profile already has a school account.');
    links[email]=personId;
    store.setProperty(REVIEW_WORKFLOW_CONFIG,JSON.stringify({...config,portalProfiles:links}));
    return true;
  });
}
