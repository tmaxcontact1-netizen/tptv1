
function portalObservationMigrationSettings(){
  const user=currentUser_();
  const store=PropertiesService.getScriptProperties();
  if(user!==store.getProperty('TBO_OWNER')||user!==String(Session.getEffectiveUser().getEmail()||'').toLowerCase())
    throw new Error('Only the original Studio owner can prepare this migration.');
  const settings=Object.fromEntries(Object.entries(store.getProperties()).filter(([key])=>
    /^(?:TBO_|STUDIO_|STUDIO-PEOPLE-LINK\|)/.test(key)));
  if(!settings.TBO_INDEX||!settings.TBO_FOLDER||!settings.TBO_DOMAIN)
    throw new Error('The legacy Studio storage configuration is incomplete.');
  return settings;
}
