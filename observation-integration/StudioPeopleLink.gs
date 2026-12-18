
// Person links keep the Periodic Table staff ID and the existing Studio history ID.
function observationPersonLink(personId, teacherId) {
  const user = currentUser_();
  const admin = studioAccess_().users.some(item => item.email === user && item.role === 'administrator');
  if (typeof personId !== 'string' || !/^[a-zA-Z0-9:_-]{1,150}$/.test(personId))
    throw new Error('Open Observations from a People profile.');
  const props = PropertiesService.getScriptProperties();
  const key = 'STUDIO-PEOPLE-LINK|' + personId;
  if (teacherId === undefined || teacherId === null)
    return {teacherId:props.getProperty(key) || '', canLink:admin};
  if (!admin) throw new Error('Only Studio administrators can link staff records.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const teacher = studioTeacher_(teacherId);
    const links = props.getProperties();
    if (links[key] && links[key] !== teacher.id)
      throw new Error('This staff record is already linked. Refresh to open its observations.');
    if (Object.entries(links).some(([other,id]) => other !== key && other.startsWith('STUDIO-PEOPLE-LINK|') && id === teacher.id))
      throw new Error('That Studio record is already linked to another staff member.');
    props.setProperty(key,teacher.id);
    return {teacherId:teacher.id,canLink:true};
  } finally {
    lock.releaseLock();
  }
}

function studioLinkedPerson(teacherId) {
  currentUser_();
  if (typeof teacherId !== 'string' || !teacherId || teacherId.length > 150) return '';
  const prefix = 'STUDIO-PEOPLE-LINK|';
  const match = Object.entries(PropertiesService.getScriptProperties().getProperties())
    .find(([key,id]) => key.startsWith(prefix) && id === teacherId);
  return match ? match[0].slice(prefix.length) : '';
}
