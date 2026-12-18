
function scopedProfileObservationEditor(personId, visitId, request) {
  const user=currentUser_();
  const teacherId=observationPersonLink(personId).teacherId;
  if(!teacherId||typeof visitId!=='string'||!/^[a-f0-9-]{36}$/i.test(visitId))
    throw new Error('Choose an observation from this staff profile.');
  const sheet=indexSheet_();
  const cell=sheet.getRange('A2:A').createTextFinder(visitId).matchEntireCell(true).findNext();
  const summary=cell?JSON.parse(sheet.getRange(cell.getRow(),3).getValue()):null;
  if(!summary||summary.meta?.teacherId!==teacherId||summary.deleted||summary.demoRemoved)
    throw new Error('This observation is unavailable for this staff member.');
  if(request===null || request===undefined)return HtmlService.createHtmlOutputFromFile('Index').getContent();
  const path=request.path, body=request.body;
  if(body===undefined){
    if(path==='studio')return {ok:true,data:{records:[],warnings:[],total:0,truncated:false}};
    if(path==='administration')return {ok:true,data:{email:user,isAdmin:studioAccess_().users.some(item=>item.email===user&&item.role==='administrator')}};
    if(path==='teachers'){
      const data=studioManage_('teachers',undefined,user).data;
      return {ok:true,data:{teachers:data.teachers.filter(item=>item.id===teacherId),revision:data.revision,canManage:false}};
    }
    if(path==='templates')return rpc({path});
  }
  const sameVisit='visits/'+visitId;
  if(path===sameVisit){
    if(body&&['teacherLink','visitRestore','visitDelete','visitPurge'].includes(body.op))
      throw new Error('Manage the observation record in Observation Studio.');
    return rpc({path,body,knownRevision:request.knownRevision});
  }
  if((path==='join'||path==='export-visit')&&body?.id===visitId)return rpc({path,body:{id:visitId}});
  if(path==='guide-defaults')return rpc({path,body});
  if(path==='bootstrap'&&body===undefined){
    const result=rpc({path});
    if(result.ok)result.data.canImport=false;
    return result;
  }
  throw new Error('This action is available in the standalone Observation Studio.');
}
