const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function buildFrontend({ write = false } = {}) {
  const source = path.join(__dirname, 'frontend');
  for (const name of ['Index', 'StudioIndex']) {
    const template = fs.readFileSync(path.join(source, name + '.template.html'), 'utf8');
    const html = template.replace(/<!-- source:([\w.-]+\.(?:js|css|gs)) -->/g,
      (_,asset) => fs.readFileSync(path.join(asset==='timetable-classes.gs'?path.join(__dirname,'server'):source,asset),'utf8'));
    assert.ok(!html.includes('<!-- source:'),'Unresolved frontend asset in '+name);
    const file = path.join(__dirname, name + '.html');
    if (write) fs.writeFileSync(file, html);
    else assert.equal(html, fs.readFileSync(file,'utf8'),
      name+'.html is out of date. Run node allocation-planner/build-frontend.cjs --write.');
  }
}

if (require.main === module) {
  buildFrontend({ write:process.argv.includes('--write') });
  console.log('Both Apps Script HTML files match their frontend sources.');
}

module.exports = { buildFrontend };
