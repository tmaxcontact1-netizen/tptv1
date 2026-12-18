
function migrateObservationStudioSettings(){
  const {store,email,principal}=reviewWorkflowAccess_();
  if(!principal)throw new Error('Only the principal can migrate the Studio.');
  const settings=ObservationStudio.portalObservationMigrationSettings();
  if(settings.TBO_OWNER!==email||settings.TBO_DOMAIN!=='bayanschool.edu.bh')
    throw new Error('The Studio owner and school account must match.');
  if(Object.values(settings).some(value=>/data:image\//i.test(value)))
    throw new Error('Studio settings contain unexpected image data. The migration has stopped.');
  SpreadsheetApp.openById(settings.TBO_INDEX).getSheetByName('Visits').getLastRow();
  DriveApp.getFolderById(settings.TBO_FOLDER).getName();
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    if(store.getProperty('OBSERVATION|TBO_OWNER'))
      throw new Error('Studio settings are already in the portal.');
    portalStudioProperties_(store).getScriptProperties().setProperties(settings);
    return {transferred:Object.keys(settings).length,profileLinks:Object.keys(settings)
      .filter(key=>key.startsWith('STUDIO-PEOPLE-LINK|')).length};
  }finally{lock.releaseLock();}
}
