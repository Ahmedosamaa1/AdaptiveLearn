const localToken = null;
let training = null,
  runs = {};
function lab(d) {
  let content = Object.entries(d.summary.xai)
    .map(([method, arr]) => {
      let count = (key) => arr.reduce((n, x) => n + x[key], 0);
      return (
        "<div><h3>" +
        method +
        "</h3><p>Rule agreement " +
        count("rule_agreement") +
        " / " +
        count("decisions") +
        " · Counterfactual agreement " +
        count("counterfactual_agreement") +
        " / " +
        count("counterfactuals") +
        " · Seen states " +
        pct(count("seen_states") / count("decisions")) +
        "</p></div>"
      );
    })
    .join("");
  return (
    '<div class="sp">' +
    panel(
      "Explanation checks",
      content +
        "<small>Agreement checks whether each explanation matches the policy and its replay. It does not measure how helpful the explanation is to a learner.</small>",
    ) +
    "</div>"
  );
}
const trials = {};
const methods = ['Q-Learning','SARSA'];
const number = value => value.toLocaleString('en-US');
const duration = run => ((run.end || Date.now()) - run.start)/1000;
function trainingPanel(){
 if(!localToken)return '<div class="inset"><b>Offline mode · Saved results</b><p>Open Start AdaptiveLearn.cmd and choose Experiments in the new tab to watch Python train both policies.</p></div>';
 const r=trials[exp];
 return `<section class="labLive"><div class="between">
 <div><div class="eyebrow">Phase ${exp} &nbsp; / &nbsp; Local Python</div><h2>${r?.done?'Training complete':r?.error?'Run interrupted':training?'Training in progress':'Live training'}</h2></div>
 <div class="row wraprow"><b id="runClock">${r?duration(r).toFixed(1)+' s':''}</b>
 <button class="primary" onclick="trainNow()" ${training?'disabled':''}>${icon(training?'Activity':'Play',20)}${training?'Training Phase '+training+'…':'Test & train Phase '+exp}</button></div></div>
 <div id="runLive">${progressView(exp)}</div>
 <details class="runlog" ${r?.expanded?'open':''} ontoggle="if(this.isConnected && trials[exp])trials[exp].expanded=this.open"><summary>Execution log <span id="runCount">${r?' · '+r.log.length:''}</span></summary><div id="runEvents">${r?r.log.join(''):'Start a run to see the request and Python events.'}</div></details></section>`;
}
function progressView(id){
 const u=phases[id].summary,r=trials[id],k=u.seeds.length;
 const jobs=r?.jobs||[],evaluated=r?.evaluated||0;
 const total=k*u.learners_per_seed*4;
 const chain=[['MonitorPlay','Website',r?.connected?'Request received':'POST /run/'+id],
 ['Cpu','Python',r?.tests?r.tests+' tests passed':r?.done?'Run returned':'Engine tests'],
 ['SlidersHorizontal','Settings',r?.weight?'λ = '+r.weight:(id===3?'Validate λ':'Fixed λ')],
 ['Layers','Train & evaluate',jobs.length+' / '+(k*2)+' trained'],
 ['ChartNoAxesCombined','Dashboard',r?.done?'Results loaded':'Update charts']];
 const stage=r?.step??-1;
 let output='<div class="runpath">'+chain.map(([ic,title,detail],i)=>{
 const status=i<stage?'passed':i===stage?(r.error?'broken':'current'):'';
 return `<div class="runstage ${status}"><span>${icon(status==='passed'?'CircleCheck':status==='broken'?'X':ic,23)}</span><div><b>${title}</b><small>${detail}</small></div></div>`
 }).join('')+'</div>';
 output+='<div class="runmeters">'+methods.map((m,i)=>{
 const count=jobs.filter(x=>x.method===m).reduce((a,x)=>a+x.episodes,0);
 const target=k*u.episodes_per_seed;
 return `<div><div class="between"><b>${m}</b><span>${number(count)} / ${number(target)}</span></div><div class="runmeter"><i style="width:${count/target*100}%;background:${i?'#80e5c7':'#ff9861'}"></i></div><small>Training episodes · ${number(u.episodes_per_seed)} per seed</small></div>`
 }).join('')+`<div><div class="between"><b>Evaluation</b><span>${number(evaluated)} / ${number(total)}</span></div><div class="runmeter"><i style="width:${evaluated/total*100}%;background:#ffe299"></i></div><small>Simulated runs · 4 methods</small></div></div>`;
 output+=`<div class="runnote" role="status">${r?.error||r?.message||'Run the tests, train both algorithms and send the new results back to this page.'}</div>`;
 if(r?.done){
 output+='<div class="finished">'+methods.map((m,i)=>{
 const row=u.summary.find(x=>x.method===m);
 return `<div><small>${m} · all learners</small><strong>${pct(row.success)}</strong><small>Previous ${pct(r.previous[i])} · Reward ${num(row.reward)}</small></div>`
 }).join('')+`<button class="readout" onclick="tryRun(${id})">Use trained policies ${icon('ArrowRight')}</button></div>`
 }
 return output
}
function tryRun(id){
 popup('Use trained policies',`<p>Start a new Mixed simulation with the latest Phase ${id} table from seed 21. This replaces the current learner session. Export the session first if you need it.</p>`+
 methods.map(m=>btn('Start with '+m,"start('Mixed','"+m+"','Simulation',"+id+")",'Play','choice')).join('')+btn('Export current session','saveTrace()','Download'))
}
function reportRun(id,message){
 const r=trials[id]; r.message=message;
 r.log.unshift('<div><time>+'+duration(r).toFixed(2)+' s</time>'+message+'</div>');
 if((page!==2&&page!==11)||exp!==id||!$('runLive'))return;
 const next=document.createElement('div');
 next.innerHTML=progressView(id);
 const shown=$('runLive');
 if(!r.done && shown.querySelector('.runmeters')){
   shown.querySelector('.runpath').replaceWith(next.querySelector('.runpath'));
   for(const selector of ['.runmeters span','.runmeter i','.runnote']){
     const current=shown.querySelectorAll(selector);
     next.querySelectorAll(selector).forEach((el,i)=>{
       if(el.tagName==='I')current[i].style.width=el.style.width;
       else current[i].textContent=el.textContent;
     });
   }
 }else shown.replaceChildren(...next.childNodes);
 $('runCount').textContent=' · '+r.log.length;
 $('runEvents').innerHTML=r.log.join('');
}
function receive(id,data){
 const r=trials[id],m=data.method;
 switch(data.event){
 case 'connected':r.step=1;r.connected=true;return reportRun(id,'Python received POST /run/'+id+' · Running test_engine.py');
 case 'tests':r.step=2;r.tests=data.count;return reportRun(id,data.count+' engine tests passed.');
 case 'validation':return reportRun(id,'Validation · Testing λ = '+data.weight+' on seed 9 before final training.');
 case 'validated':r.weight=data.weight;return reportRun(id,'Validation selected λ = '+data.weight+'.');
 case 'training':r.step=3;r.weight??=phases[id].summary.lambda;return reportRun(id,'Training '+m+' · Seed '+data.seed+' · '+number(phases[id].summary.episodes_per_seed)+' episodes');
 case 'trained':r.jobs.push(data);return reportRun(id,m+' · Seed '+data.seed+' · '+number(data.episodes)+' episodes complete · '+data.states+' states learned');
 case 'evaluated':r.evaluated+=data.count;return reportRun(id,'Evaluation · '+m+' · Seed '+data.seed+' · '+data.completed+' of '+data.count+' learners completed all topics.');
 case 'returning':r.step=4;return reportRun(id,'Python is returning the Q-tables, scores and training curves.');
 case 'failed':r.error=data.reason;throw Error();
 case 'result':finishRun(id,data.payload);return;
 default:throw Error()
 }
}
function finishRun(id,result){
 const r=trials[id],u=result.summary;
 if(u.phase!==id||!result.models.SARSA||!result.models['Q-Learning'])throw Error();
 const same=u.summary.every((v,i)=>Math.abs(v.success-phases[id].summary.summary[i].success)<1e-9);
 phases[id]=result;
 r.step=5;r.done=true;r.end=Date.now();r.connected=true;r.weight=u.lambda;
 r.jobs=u.timing.map(t=>({...t,episodes:u.episodes_per_seed}));
 r.evaluated=u.seeds.length*u.learners_per_seed*u.summary.length;
 runs[id]='Completed at '+new Date().toLocaleTimeString()+' · '+(r.tests?r.tests+' engine tests passed · ':'')+'Completion rates '+(same?'match the previous run with fixed seeds.':'differ from the previous run.');
 reportRun(id,runs[id]);
}
async function trainNow(){
 if(training||!localToken)return;
 const id=training=exp;
 delete runs[id];
 const r=trials[id]={start:Date.now(),step:0,log:[],jobs:[],evaluated:0,previous:methods.map(m=>phases[id].summary.summary.find(x=>x.method===m).success)};
 render();
 reportRun(id,'Sending a training request to the local Python server…');
 const tick=setInterval(()=>{if((page===2||page===11)&&exp===id&&$('runClock'))$('runClock').textContent=duration(r).toFixed(1)+' s'},100);
 try{
 const response=await fetch('/run/'+id,{method:'POST',headers:{'X-Session':localToken}});
 if(!response.ok){
 r.error=({409:'Another tab is training. Wait for that run to finish.',403:'Session expired. Refresh this page and retry.'})[response.status]||'Python returned HTTP '+response.status+'. Check the server window.';
 throw Error()
 }
 if(response.headers.get('Content-Type')?.includes('application/json')){
 reportRun(id,'The previous server version is running. Reopen Start AdaptiveLearn.cmd for live progress.');
 finishRun(id,await response.json());
 }else{
 const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
 let buffer='';
 while(true){
 const {value,done}=await reader.read();
 if(done)break;
 buffer+=value;
 let end;
 while((end=buffer.indexOf('\n'))>=0){
 const line=buffer.slice(0,end);buffer=buffer.slice(end+1);
 if(line)receive(id,JSON.parse(line));
 }
 }
 if(!r.done)throw Error()
 }
 }catch{
 r.error||='Connection interrupted. Open Start AdaptiveLearn.cmd and use the new tab.';
 reportRun(id,r.error);
 }finally{
 r.end??=Date.now();clearInterval(tick);training=null;
 if((page===2||page===11))render();else toast(r.error||'Phase '+id+' training finished');
 }
}


