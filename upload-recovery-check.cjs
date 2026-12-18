const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const folderId = 'school-folder';
const permissions = [
  { type: 'user', role: 'owner', emailAddress: 'owner@bayanschool.edu.bh' },
  { id: 'school', type: 'domain', role: 'reader', domain: 'bayanschool.edu.bh', allowFileDiscovery: false }
];
const files = new Map();
const quarantined = [];
let drift = false;
let loseResponse = false;
let writes = 0;
const Drive = {
  Permissions: { list: id => ({ permissions: drift && id !== folderId
    ? [...permissions, { type: 'anyone', role: 'reader' }] : permissions }) },
  Files: {
    get(id) {
      if (id === folderId) return { id, mimeType: 'application/vnd.google-apps.folder', capabilities: { canAddChildren: true } };
      if (!files.has(id)) throw Error('Missing fixture');
      return files.get(id);
    },
    create(metadata, bytes) {
      if (files.has(metadata.id)) throw Error('ID reserved by an earlier attempt');
      const file = { ...metadata, size: bytes.length, webViewLink: 'https://drive.google.com/file/d/' + metadata.id };
      files.set(file.id, file);
      writes++;
      if (loseResponse) throw Error('Drive committed but its response was lost');
      return file;
    },
    update(change, id) {
      Object.assign(files.get(id), change);
      quarantined.push(id);
    }
  }
};
const env = vm.createContext({ Drive, Utilities: { newBlob: bytes => bytes }, console });
vm.runInContext(fs.readFileSync(path.join(__dirname, 'Uploads.gs'), 'utf8'), env);
const pdf = { name: 'sample.pdf', mimeType: 'application/pdf', bytes: [37, 80, 68, 70, 45] };
const metadata = { studioRequest: 'stable-request', sha256: 'fixture-digest' };
const folder = env.periodicUploadFolder_(folderId);
const reserveAfterQuarantine = () => quarantined.push('replace-receipt');
const save = id => env.writeVerifiedPortalUpload_(folder, id, pdf, metadata, reserveAfterQuarantine);

const first = save('original');
assert.equal(save('original').url, first.url);
assert.equal(writes, 1);
loseResponse = true;
assert.equal(save('response-lost').id, 'response-lost');
assert.equal(writes, 2);
loseResponse = false;
drift = true;
assert.throws(() => save('bad-sharing'), /school-only Viewer/);
assert.deepEqual(quarantined, ['bad-sharing', 'replace-receipt']);
assert.equal(files.get('bad-sharing').trashed, true);
assert.throws(() => save('original'), /school-only Viewer/);
assert.equal(files.get('original').trashed, undefined);
drift = false;
assert.throws(() => env.writeVerifiedPortalUpload_(folder, 'original', pdf,
  { ...metadata, sha256: 'different-file' }, reserveAfterQuarantine), /school-only Viewer/);
assert.equal(writes, 3);
console.log('Verified upload create, same-ID retry, lost Drive response, sharing drift and quarantining.');
