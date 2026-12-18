
function getProfileObservations(year, personId, draft) {
  const email=String(Session.getActiveUser().getEmail()||'').toLowerCase();
  if(!email.endsWith('@bayanschool.edu.bh'))throw new Error('Sign in with your school account.');
  const state=schoolYearState_(allocationYear_(Number(year)),PropertiesService.getScriptProperties().getProperties());
  if(!state.teachers?.some(teacher=>teacher.id===personId))throw new Error('Choose a teacher in this school year.');
  return ObservationStudio.profileObservations(personId,draft||null);
}
