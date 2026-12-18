const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
require('./build-server.cjs').buildServer();
require('./build-frontend.cjs').buildFrontend();

const productionUrl = 'https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycby6A2JE_rovzL2Kv2UNuQQNuJpauX9dCdqcFyHO2fI_g2k5o_w74AU0okIBmL22jhrR/exec';
const stagingUrl = process.argv[2];
const staffPilot = process.argv.includes('--staff-pilot');
assert.ok(/^https:\/\/script\.google\.com\/(?:a\/macros\/bayanschool\.edu\.bh\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(stagingUrl || ''),
  'Pass the isolated staging web app exec URL.');
assert.notEqual(stagingUrl.split('/').at(-2),productionUrl.split('/').at(-2),'Use a staging deployment.');
const root = __dirname;
const output = path.resolve(root,'../outputs/periodic-staging');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const files = ['Code.gs','Uploads.gs','StudioNative.gs','Index.html','StudioIndex.html','appsscript.json'];
const sources = Object.fromEntries(files.map(name=>[name,read(name).replaceAll(productionUrl,stagingUrl)]));
const main = vm.runInNewContext(sources['Code.gs']+'\n({published:PUBLISHED_TIMETABLE,coverIds:PUBLISHED_COVER_STAFF_IDS});');
const [names,...timetable] = main.published;
const stagingNames = names.map((_,index)=>'Staging Teacher '+String(index+1).padStart(2,'0'));
const coverIds = main.coverIds.map((_,index)=>'staging-cover-'+String(index+1).padStart(2,'0'));
function replace(source, target, replacement) {
  assert.ok(source.includes(target),'Expected staging replacement was not found.');
  return source.replace(target,()=>replacement);
}

let code = sources['Code.gs'].replace(/^const PUBLISHED_TIMETABLE = .*;$/m,
  ()=> 'const PUBLISHED_TIMETABLE = '+JSON.stringify([stagingNames,...timetable])+';');
code = code.replace(/const PUBLISHED_COVER_STAFF_IDS = \[[\s\S]*?\];/,
  ()=> 'const PUBLISHED_COVER_STAFF_IDS = '+JSON.stringify(coverIds)+';');
code = replace(code,".setTitle('The Periodic Table')",".setTitle('The Periodic Table - Staging')");
code = replace(code,"return HtmlService.createHtmlOutputFromFile('Index').setTitle('The Periodic Table - Staging')",
  "return stagingHome_().setTitle('The Periodic Table - Staging')");
code = code.replace(/function getProductionStorageLinks\(\) \{[\s\S]*?^\}/m,
  'function getProductionStorageLinks() { return []; }');
for (const [index,name] of names.entries()) code = code.replaceAll(name,stagingNames[index]);
code += '\n'+read('staging-bootstrap.gs');
sources['Code.gs'] = code;
sources['Index.html'] = replace(sources['Index.html'],'>The Periodic Table</button>','>The Periodic Table - Staging</button>');
sources['Uploads.gs'] = replace(sources['Uploads.gs'],/const PERIODIC_UPLOAD_FOLDER_ID = '[^']+';\n/.exec(sources['Uploads.gs'])[0],'');
sources['Uploads.gs'] = replace(sources['Uploads.gs'],'id = PERIODIC_UPLOAD_FOLDER_ID','id = stagingUploadFolder_()');
let studio = sources['StudioNative.gs'];
studio = replace(studio,/var STUDIO_UPLOAD_FOLDER_ID_='[^']+';\n/.exec(studio)[0],'');
studio = replace(studio,'periodicUploadFolder_(STUDIO_UPLOAD_FOLDER_ID_)','periodicUploadFolder_(stagingUploadFolder_())');
studio = replace(studio,"const initial=[owner,...(domain==='bayanschool.edu.bh'?['creche.turner@bayanschool.edu.bh','amy.pearson@bayanschool.edu.bh']:[]),...JSON.parse(props.getProperty('STUDIO_DESIGNATED_USERS')||'[]')];",
  'const initial=[owner];');
studio = studio.replaceAll('MailApp.sendEmail(', 'blockStagingMail_(');
assert.ok(!studio.includes('MailApp.sendEmail('),'Staging email sending is still enabled.');
sources['StudioNative.gs'] = studio;
const manifest = JSON.parse(sources['appsscript.json']);
manifest.webapp.access = staffPilot ? 'DOMAIN' : 'MYSELF';
if (staffPilot) {
  // Apps Script also exposes public functions directly through google.script.run.
  // Check the signed-in account at every entry point, including direct record links.
  for (const name of files.filter(name => name.endsWith('.gs'))) {
    sources[name] = sources[name].replace(/^(function\s+([\w$]+)\([^\n]*?\)\s*\{)/gm,
      (declaration, opening, fn) => fn.endsWith('_') ? declaration : opening + 'requireStagingPilotAccess_();');
  }
}
sources['appsscript.json'] = JSON.stringify(manifest,null,2)+'\n';
const combined = [sources['Code.gs'],sources['Uploads.gs'],sources['StudioNative.gs']].join('\n\n');
new vm.Script(combined,{filename:'staging server bundle'});
if (staffPilot) {
  const context = vm.createContext({PropertiesService: {getScriptProperties: () => ({getProperty: () => null})}});
  vm.runInContext(combined, context);
  for (const [name, entry] of Object.entries(context)) {
    if (typeof entry === 'function' && !name.endsWith('_')) {
      assert.match(entry.toString(), /\{requireStagingPilotAccess_\(\);/, 'Unguarded staging entry point: '+name);
    }
  }
}
for (const name of files.filter(name=>name.endsWith('.gs'))) new vm.Script(sources[name],{filename:name});
assert.ok(!Object.values(sources).some(source=>source.includes(productionUrl)),'Production portal URL remains in staging.');
if (process.argv.includes('--check')) {
  console.log('Staging source substitutions verified.');
} else {
  fs.mkdirSync(output,{recursive:true});
  for (const name of files) fs.writeFileSync(path.join(output,name),sources[name]);
  fs.writeFileSync(path.join(output,'server-paste.txt'),combined);
  console.log(output);
}
