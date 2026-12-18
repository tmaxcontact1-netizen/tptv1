
function periodicTableStudio(request) {
  const user=currentUser_();
  if(!request)return HtmlService.createHtmlOutputFromFile('Index').getContent();
  if(request.method==='studioLinkedPerson')return studioLinkedPerson(request.argument);
  if(request.method!=='rpc'||!request.argument||typeof request.argument.path!=='string')
    throw new Error('This Studio action is unavailable from the workspace.');
  const call=request.argument;
  if(['shared-observation','teacher-sign'].includes(call.path))
    throw new Error('Use the teacher’s private invitation link for that action.');
  if(call.path==='bootstrap'&&call.body===undefined){
    return {ok:true,data:{email:user,webAppUrl:'https://script.google.com/a/macros/bayanschool.edu.bh/s/AKfycbxlZJkwX7hSji90P5ATyW7X8HUF-EeTrYFaM_Vs8e-jM3uYttnW-7WcGv1DPfgf44NkwA/exec',
      domain:user.split('@')[1],canImport:user===PropertiesService.getScriptProperties().getProperty('TBO_OWNER')}};
  }
  return rpc(call);
}

function periodicTableStudioPermissions(change) {
  const user=currentUser_();
  const data=studioManage_('administration',undefined,user).data;
  if(!data.isAdmin)throw new Error('Only Studio administrators can manage observation access.');
  if(change){
    const result=studioManage_('administration',change,user);
    if(!result.ok)throw new Error(result.error);
    return {revision:result.data.revision,users:result.data.users};
  }
  const props=PropertiesService.getScriptProperties().getProperties();
  const prefix='STUDIO-PEOPLE-LINK|';
  const people=new Map(Object.entries(props).filter(([key])=>key.startsWith(prefix))
    .map(([key,id])=>[id,key.slice(prefix.length)]));
  const teachers=studioManage_('teachers',undefined,user).data.teachers;
  const matches=new Map();
  for(const teacher of teachers){
    const email=String(teacher.email||'').toLowerCase();
    if(!email||teacher.archived||!people.has(teacher.id))continue;
    if(matches.has(email))matches.set(email,'');
    else matches.set(email,people.get(teacher.id));
  }
  return {revision:data.revision,users:data.users.map(item=>({...item,personId:matches.get(item.email)||''}))};
}
