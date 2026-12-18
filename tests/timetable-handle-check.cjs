const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('allocation-planner/frontend/timetable-and-reports.js','utf8');
const body=source.slice(source.indexOf('      const shortlist=element'),source.indexOf('      const check=pill',source.indexOf('      const shortlist=element')));
const code=`
const element=(tag,text)=>({tag,textContent:text,children:[],append(...nodes){this.children.push(...nodes);},
replaceChildren(...nodes){this.children=nodes;},setAttribute(){},querySelector(){return this.caption||={};}});
const pill=(text,disabled,action)=>({text,disabled,action});
const workforceTable=(title,headers,rows)=>({title,headers,rows,querySelectorAll(){return rows.map(row=>({insertCell(){return {append(value){row.push(value);}};} }));}});
const timetablePullHandle=action=>Object.assign(element('button'),{action});
const analysisPercent=(points,weights)=>points/weights*100;
const scheduleDays=['Sunday','Monday','Tuesday','Wednesday','Thursday'];
const term={value:'S2'},firstTerm='S1',first={value:'Social Studies English'},second={value:'Design/Digital Technology'},strength={value:'locked'},year=2027;
const scoreTimetablePlan=plan=>({points:plan.score,weights:100,required:{failed:0}});
const stressAuditTimetable=()=>({findings:[]});
const calls=[],retries=[]; const moveOpening={},railOnce={},commonTiming={};
const report={drafts:[{label:'2027–28 · P08 Caps Review',year,score:70,entries:[]}],rooms:[]};
const google={script:{run:{withSuccessHandler(resolve){return {
withFailureHandler(){return {getScheduleAnalysis(){resolve(JSON.stringify(report));},
previewTimetableHandleOption(year,terms,rotation,seed,options){
if(options.openingOnly){resolve({seed,opening:[{day:0,start:'p1',groups:['Grade 8 '+seed]}]});return;}
if(options.regressFrom){retries.push(options.regressFrom);}
else{
  calls.push(seed);
  if(seed===3){resolve({seed,status:'search-limit',gaps:14,unmatched:7,
    regressionOpening:[{group:'Grade 8 6',day:1,start:'p5'}]});return;}
}
resolve({seed,signature:String(seed),plans:[{score:seed},{score:seed}]});
}};}};}}}};
`+body+`
(async()=>{
for(let i=0;i<9;i++){
await handle.action();
assert.equal(table.children[0].rows[0][1],'Option '+String(10+i*3).padStart(2,'0'));
if(i===0){assert.equal(openingsView.children[0].rows.length,10);assert.equal(gaps.children[0].rows.length,11);}
assert.ok(table.children[0].rows.length<=10);
if(i===3){assert.equal(handle.disabled,false);table.children[0].rows[0][5].action();assert.equal(table.children[0].rows.length,9);}

}
assert.equal(handle.querySelector().textContent,'Pull Bonus Round');
await handle.action();assert.equal(handle.disabled,true);
await handle.action();assert.deepEqual(calls,Array.from({length:37},(_,i)=>i+1));
assert.deepEqual(JSON.parse(JSON.stringify(retries)),[[{group:'Grade 8 6',day:1,start:'p5'}]]);
reset.action();assert.equal(handle.disabled,false);assert.equal(table.children[0].rows.length,0);
console.log('Pull 01 presents all ten distinct openings. Later pulls retain and rank the shortlist, ending after one bonus.');
})();
`;
vm.runInNewContext(code,{assert,console}).catch(error=>{console.error(error);process.exitCode=1;});




