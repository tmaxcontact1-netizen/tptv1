
/** Staff profile adapter. Studio remains the source of access, templates and records. */
function profileObservations(personId, draft) {
  const user=currentUser_();
  const link=observationPersonLink(personId);
  if(!link.teacherId)return {linked:false,canLink:link.canLink};
  const teacher=studioManage_('teachers',undefined,user).data.teachers.find(item=>item.id===link.teacherId);
  if(!teacher)throw new Error('The linked Studio record is unavailable.');
  if(draft){
    if(teacher.archived)throw new Error('This Studio record is archived.');
    if(!['tbo','probation'].includes(draft.type)||typeof draft.key!=='string'||
      typeof draft.subject!=='string'||draft.subject.length>500||!studioDateValid_(draft.date))
      throw new Error('Check the observation type, date and subject.');
    const body={teacherId:teacher.id,teacher:teacher.name,requireTeacher:true,protocol:draft.type,
      creationKey:draft.key,date:draft.date,subject:draft.subject.trim()||teacher.subject||''};
    if(draft.type==='probation'){
      const {schema,revision}=studioTemplates_().probation;
      body.templateRevision=revision;
      body.probation={startDate:'',observer:'',reviewPurpose:'',strengths:'',growth:'',actionPlan:'',recommendation:'',
        extensionDuration:'',newReviewDate:'',summaryComments:'',status:'Draft',
        domains:Object.fromEntries(schema.domains.map(domain=>[domain.id,{rating:'',evidence:'',followUp:''}])),
        acknowledgements:schema.acknowledgements.map(()=>({name:'',signature:'',date:''}))};
    }
    const result=rpc({path:'visits',body});
    if(!result.ok)throw new Error(result.error||'Could not start the observation.');
    return {id:result.data.id};
  }
  const sheet=indexSheet_();
  const rows=sheet.getLastRow()>1?sheet.getRange(2,1,sheet.getLastRow()-1,4).getValues():[];
  const records=[];
  for(const [,fileId,summaryText,cacheText] of rows){
    if(!summaryText)continue;
    const summary=JSON.parse(summaryText);
    if(summary.deleted||summary.demoRemoved||summary.meta?.teacherId!==teacher.id)continue;
    const cache=cacheText?JSON.parse(cacheText):null;
    const state=cache?.id===summary.id&&cache.revision===summary.revision?cache:studioReadRecord_(fileId).state;
    if(state.deleted||state.deletedVisit||state.demoRemoved)continue;
    records.push({id:summary.id,date:state.meta.date||'',subject:state.meta.subject||'',
      type:state.protocol==='probation'?'Probation review':'Trust Based Observation',
      status:state.workflow?.stage||'In Progress'});
  }
  records.sort((a,b)=>b.date.localeCompare(a.date));
  return {linked:true,archived:!!teacher.archived,subject:teacher.subject||'',records,
    today:Utilities.formatDate(new Date(),'Asia/Riyadh','yyyy-MM-dd')};
}
