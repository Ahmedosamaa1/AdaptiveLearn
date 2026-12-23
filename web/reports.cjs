// Run from the project root with Node and Playwright. Source data stays in Phases/.
const fs=require('fs'),{chromium}=require('playwright'),{pathToFileURL}=require('url')
const read=f=>fs.readFileSync(f,'utf8'), b64=f=>fs.readFileSync(f).toString('base64')
const per=v=>(v*100).toFixed(1)+'%', num=v=>(+v).toFixed(3)
const pad=n=>String(n).padStart(2,'0')
const names=['','RL_Phase_1','Phase_2_Implementation_Report','Phase_3_Final_Report']
const titles=['','Project proposal','Implementation','Final evaluation']
const team=['احمد اسامه محمد شعبان','احمد وليد احمد','فريد محمد فريد الشرقاوى','احمد خالد سالم','حسن محمد احمد حسن','عمر عادل عبدالعظيم عبدالصمد']

const table=(head,rows,selected=-1)=>'<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(i===selected?'best':'')+'">'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const stats=arr=>'<div class="stat">'+arr.map(([v,l])=>'<div><b>'+v+'</b><span>'+l+'</span></div>').join('')+'</div>'
const box=(title,body,cls='box')=>'<div class="'+cls+'">'+(title?'<h2>'+title+'</h2>':'')+body+'</div>'
const block=(title,body,cls)=>box(title,'<p>'+body+'</p>',cls)
const note=(t,b)=>block(t,b,'note')
const pair=(a,b)=>'<div class="two">'+a+b+'</div>'
const flow=arr=>'<div class="flow">'+arr.map(([name,desc],i)=>'<div><span>0'+(i+1)+'</span><b>'+name+'</b><small>'+desc+'</small></div>').join('')+'</div>'
const pipeline=flow([['Observe the learner','Read mastery, feedback and remaining time.'],['Choose an activity','Select a topic, then choose its difficulty.'],['Update the profile','Record the outcome, cost and shared reward.']])
function chart(root,n){
 const size=n===2?250:500, series={}
 for(const line of read(root+'learning_curves.csv').trim().split(/\r?\n/).slice(1)){
 const [method,seed,ep,reward]=line.split(','),a=((series[method]??={})[seed]??=[]),j=Math.floor((ep-1)/size)
 a[j]=(a[j]||0)+Number(reward)/size
 }
 const sets=Object.values(series).map(seeds=>{
 let rows=Object.values(seeds)
 return rows[0].map((_,i)=>{let y=rows.reduce((s,r)=>s+r[i],0)/rows.length
 return [y,Math.sqrt(rows.reduce((s,r)=>s+(r[i]-y)**2,0)/Math.max(1,rows.length-1))]})
 })
 const min=Math.floor(Math.min(...sets.flat().map(([v,d])=>v-d))*10)/10,max=Math.ceil(Math.max(...sets.flat().map(([v,d])=>v+d))*10)/10
 const y=v=>145-130*(v-min)/(max-min), x=i=>53+571*i/(sets[0].length-1)
 let svg='<svg class="plot" viewBox="0 0 645 176" font-size="13" fill="#e1efea">'+[0,1,2,3,4].map(i=>'<path stroke="#45605f" d="M52 '+(15+i*32.5)+'h574"/><text x="5" y="'+(20+i*32.5)+'">'+(max-(max-min)*i/4).toFixed(2)+'</text>').join('')
 sets.forEach((arr,j)=>{
 const points=sign=>arr.map(([v,sd],i)=>x(i)+','+y(v+sign*sd))
 const c=['#ff965d','#7be3c3'][j]
 svg+='<polygon fill="'+c+'" opacity=".17" points="'+points(1).concat(points(-1).reverse()).join(' ')+'"/><polyline points="'+points(0).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="3"/>'
 })
 for(let i=0;i<sets[0].length;i++)if(i%4===0||i===sets[0].length-1)svg+='<text x="'+x(i)+'" y="167" text-anchor="middle">'+((i+1)*size)+'</text>'
 return box('Training reward','<div class="legend"><span style="color:#ff965d">Q-Learning</span>Episodes<span style="color:#7be3c3">SARSA</span></div>'+svg+'</svg><small>Mean cumulative reward in '+size+'-episode windows. '+(n===2?'One training seed.':'Bands show ±1 sample standard deviation across three seeds.')+'</small>','dark')
}
function compose(n,logo,art){
 const pages=[],final=n===3,proposal=n===1,count=[0,3,7,9][n]
 const root='Phases/Phase '+n+'/Experimental Results/'
 const data=proposal?null:JSON.parse(read(root+'summary.json')),rows=data?.summary,best=final?2:3
 const add=(label,title,body,cls='')=>{
 const i=pages.length+1
 pages.push(`<section class="${cls}"><header>${logo}<div class="cap">Phase 0${n} &nbsp; / &nbsp; ${titles[n]}</div></header><main>${title?`<div class="heading"><div><div class="kicker">${pad(i-1)} &nbsp; / &nbsp; ${label}</div><h1>${title}</h1></div>${art[n]}</div>`:''}${body}</main><footer><span>Reinforcement Learning &nbsp; / &nbsp; Idea 19 &nbsp; / &nbsp; Phase 0${n}</span><b>${pad(i)} &nbsp; / &nbsp; ${pad(count)}</b></footer></section>`)
 }
 add('','',`<div class="cover"><div><div class="kicker">${['','Project proposal','Implementation report','Final project report'][n]}</div><h1>AdaptiveLearn</h1><p>Personalized Learning Path Recommendation Through Adaptive Decision-Making</p></div>${art[n]}<strong>0${n}</strong></div>`+
 '<div class="team"><h2>Project team</h2>'+table(['No.','Student full name'],team.map((name,i)=>[pad(i+1),'<span dir="rtl" lang="ar">'+name+'</span>']))+'</div>'+
 (proposal?block('Research focus','Two agents use reinforcement learning to recommend Python exercises. Each recommendation includes an explanation of how the learner’s progress affected the choice.','note'):stats([[data.episodes_per_seed.toLocaleString('en-US'),'Episodes per training seed'],[data.seeds.length*data.learners_per_seed,'Test runs per method'],[per(rows[best].success),rows[best].method+' completion']]))+
 '<div class="small"><b>Reinforcement Learning &nbsp; / &nbsp; Multi-Agent Systems &nbsp; / &nbsp; Explainable AI</b>'+(proposal?'':'<br>All reported results come from simulated learners. The team did not conduct a human study.')+'</div>')
 const curriculum='<div class="courses">'+['Variables','Conditionals','Loops','Functions'].map((x,i)=>'<div class="course">'+art[i]+'<b>'+x+'</b></div>').join('')+'</div>'
 const problem=block('The problem with a fixed sequence','A learner who understands variables may still struggle with loops. A fixed sequence can waste study time on familiar material or introduce functions before the learner understands the prerequisites.')
 const objectives=block('Research objectives','Use recent responses and topic mastery to identify gaps. Choose exercises that improve long-term mastery within a fixed study budget. Show the learner why each activity was selected and what change would lead to a different recommendation.')
 const roles=pair(block('Learning Path Agent','The first agent checks prerequisites and compares the best available exercise for each eligible topic. It selects the topic with the highest attainable Q-value.'),block('Practice Agent','The second agent compares Easy, Medium and Hard exercises for that topic. It selects the highest-scoring affordable option from the same Q-table.'))
 if(proposal){
 add('Project description','Personalized Python practice',problem+curriculum+objectives+pipeline+roles+note('Proposed scope','A diagnostic quiz initializes the learner profile. Simulated learners with different starting knowledge and learning rates provide a controlled test environment. Both agents share the learner state and reward.'))
 add('Technical approach','Learning and evaluation',
 block('A cooperative decision problem','The proposed system models a study session as a finite episode with an approximate Markov state. Centralized tabular Q-learning explores combinations of topics and difficulty levels in simulation.')+
 table(['Element','Proposed design'],[['State','Low, Medium or High mastery for each topic, recent performance and a grouped measure of the remaining study budget.'],['Joint action','One eligible topic and one difficulty level. Prerequisites rule out invalid choices before the agents select an action.'],['Reward','Normalized mastery gain, minus a time penalty, plus a bonus for reaching all mastery targets.'],['Episode','Start with diagnosis. Stop when the learner meets all targets or spends the entire budget.']])+
 box('Shared reward','<div class="formula">r = mastery gain − λ × time cost + β × completion</div><small>Completion is 1 when all targets are met and 0 otherwise. Validation profiles will guide the choice of reward weights.</small>','dark')+
 pair(block('Policy evidence','Show the mastery gap, prerequisites, selected difficulty and learned Q-value alongside the strongest eligible alternative.'),block('Counterfactual replay','Change one mastery level and run the policy again. If the action changes, show which topic or difficulty the policy would select.'))+
 note('Expected outcomes','A dashboard will show the adaptive path and its explanations. Compare the learned policy with fixed and rule-based baselines using equal budgets, repeated seeds and held-out profiles. Track final mastery, gain, time, activity count and completion. Check each explanation against the policy. Better learning and efficiency remain hypotheses to test.'))
 return pages
 }
 add('Project overview','System architecture',problem+objectives+pipeline+roles+
 box('Curriculum and prerequisites',table(['Topic','Minimum prerequisite','Difficulty'],[['Variables','None','Easy / Medium / Hard'],['Conditionals','Variables at Medium','Easy / Medium / Hard'],['Loops','Variables at Medium','Easy / Medium / Hard'],['Functions','Conditionals and Loops at Medium','Easy / Medium / Hard']])+'<small>The Python engine trains a shared policy on synthetic learners. The explanation layer reads its decisions directly. Evaluation records the results of each activity.</small>'))
 add('Technical implementation','Cooperative RL design',
 table(['Component','Implementation'],[['State','Four mastery scores (0, 1 or 2), latest feedback (incorrect, neutral or correct) and budget bin ceil(b / 4). The eligibility check uses the exact remaining budget.'],['Topic selection','Choose one of four topics. Exclude topics at High mastery and those with unmet prerequisites.'],['Difficulty selection','Easy, Medium and Hard cost 1, 2 and 3 units. Exclude any option that exceeds the remaining budget.'],['Joint action','a = 3 × topic index + difficulty index. The two agents share 12 action values per observed state.'],['Termination','Stop when all four topics reach High or the 16 units run out.']])+
 box('Shared reward','<div class="formula">r = (new mastery sum − old mastery sum) / 8 − λ × cost / 16 + β × completion</div><small>λ = 0.08 and β = 0.6. Completion equals 1 only when the learner reaches High in every topic.</small>','dark')+
 box('Two ways to update the shared table','<h3>Q-Learning · off-policy</h3><div>Q(s,a) ← Q(s,a) + α [r + γ max Q(s′,a′) − Q(s,a)]</div><p>Use the highest eligible next value, even when exploration chooses another action.</p><br><h3>SARSA · on-policy</h3><div>Q(s,a) ← Q(s,a) + α [r + γ Q(s′,a′) − Q(s,a)]</div><p>Use the next action sampled by the same ε-greedy policy. Both methods use zero future value at termination.</p><small>α = 0.18 and γ = 0.96. Exploration falls from 0.90 to a floor of 0.06 over the first 80% of training. Evaluation uses ε = 0. Unseen values start at zero. Ties favor the lowest action index.</small>')+
 note('How the simulator updates mastery','Before ability adjustment, the chance of a correct Easy / Medium / Hard response is 0.86 / 0.65 / 0.43 at Low and 0.95 / 0.85 / 0.68 at Medium. A correct response at Low adds one level, with a 0.68 chance of an extra level on Hard. At Medium, the chance of advancing after a correct answer is 0.40 / 0.87 / 0.99. Incorrect answers leave mastery unchanged.'),'compact')

 add('Experimental protocol','Reproducible evaluation',
 block('Simulated learner profiles','Foundation, Mixed and Advanced learners start with different distributions of topic mastery. Each learner has a hidden ability multiplier sampled uniformly from 0.78 to 1.15. The team chose the response probabilities as simulator assumptions. They have not been calibrated against student data.')+
 table(['Setting','Evaluation design'],[['Training seeds',data.seeds.join(', ')],['Training episodes',data.episodes_per_seed.toLocaleString('en-US')+' per algorithm per seed.'],['Held-out profiles',data.learners_per_seed+' per seed, '+data.learners_per_seed*data.seeds.length+' per method, split evenly across three groups.'],['Four methods','Fixed follows topic order at Medium difficulty. Rule-based prioritizes the weakest eligible topic and adapts difficulty. Q-Learning and SARSA use their trained tables.'],['Paired comparison','Methods share starting profiles, random draw streams, a 16-unit budget, the reward function and action constraints. Test feedback never updates the Q-table.']])+
 (final?box('Choosing the time penalty','<p>For each λ, Q-Learning trained for 2,500 episodes on seed 9 and ran on 180 independent validation profiles. Selection prioritized completion, then mastery gain, then lower time. Both final policies used λ = 0.08.</p>'+table(['λ','Completion','Mastery gain','Mean time'],data.validation.map(v=>[v.lambda.toFixed(2),per(v.success),per(v.gain),v.time_used.toFixed(2)]),1)):note('Single-seed protocol','Each algorithm trains for 2,500 episodes on seed 21. The 180 test profiles are independent of training. Phase 3 will repeat the evaluation with more seeds, validate the time penalty separately and introduce diagnostic and interactive practice modes.'))+
 block('What the metrics measure','Completion is the share of episodes that reach High in every topic. Mastery gain is the change in the sum of mastery scores divided by eight. Cumulative reward adds the undiscounted step rewards. The evaluation also records final mastery, units spent, activity count and correct response rate.'),final?'compact':'')
 const winner=rows[best]
 add('Experimental results','Policy performance',
 stats([[per(winner.success),'Best completion'],[per(winner.gain),'Mean mastery gain'],[winner.time_used.toFixed(2),'Mean units spent']])+
 box('Completion rate', '<div class="bars">'+rows.map((v,j)=>'<div><span>'+v.method+'</span><i><em style="background:'+['#83bfe1','#fdc35f','#ff8950','#74e5bd'][j]+';width:'+per(v.success)+'"></em></i><b>'+per(v.success)+'</b></div>').join('')+'</div><small>Figure 1. Each policy faced the same '+(final?900:180)+' held-out profiles. Higher completion is better.</small>','dark')+
 table(['Policy','Complete','Final mastery','Gain','Reward','Units'],rows.map(v=>[v.method,per(v.success),per(v.final_mastery),per(v.gain),num(v.reward),v.time_used.toFixed(2)]),best)+
 block(winner.method+' led this evaluation',winner.method+' achieved '+per(winner.success)+' completion and '+num(winner.reward)+' average cumulative reward. It exceeded the fixed baseline by '+((winner.success-rows[0].success)*100).toFixed(1)+' percentage points and the rule-based baseline by '+((winner.success-rows[1].success)*100).toFixed(1)+' points. It used '+(rows[0].time_used-winner.time_used).toFixed(2)+' fewer units on average than the fixed baseline.')+
 note('How to interpret the comparison',final?'Across three runs, the sample standard deviation of completion was 3.0 percentage points for each RL method. Phase 3 used a different test set from Phase 2, so additional training alone cannot explain the change in ranking. These results do not establish statistical significance.':'SARSA finished ahead of Q-Learning on this single seed. Exploration and initialization can change the ranking. Phase 3 repeats the comparison with more seeds and separate test profiles.')+
 '<div class="small">Data files &nbsp; / &nbsp; episode_results.csv, comparison.csv, per_seed.csv and training_time.csv</div>')
 const traces=JSON.parse(read(root+'decision_traces.json')),first=traces['Q-Learning'][0]
 const fidelity=Object.entries(data.xai).map(([name,arr])=>{
 const total=k=>arr.reduce((a,r)=>a+r[k],0).toLocaleString('en-US')
 return [name,total('rule_agreement')+' / '+total('decisions'),total('counterfactual_agreement')+' / '+total('counterfactuals'),total('counterfactual_seen')+' / '+total('counterfactuals')]
 })
 add('Explainable AI','Explaining agent decisions',
 pair(block('01  /  Rule-based evidence','The explanation records the mastery gap, prerequisites, difficulty and strongest eligible alternative. The agents first maximize the best score per topic, then select its difficulty. Ties and unseen states are flagged.'),block('02  /  Counterfactual replay','Change one mastery score by ±1, hold the other observations fixed and reapply eligibility. Report the first changed nonterminal action, or say none exists. An unseen state uses fallback values.'))+
 box('Learner '+first.learner+'  ·  Activity 1','<p>Both policies start with mastery ['+first.mastery.join(', ')+'] and a budget of '+first.budget+' units. The scores below come from decision_traces.json.</p>','dark')+
 Object.entries(traces).map(([name,[v]])=>{
 const r=v.explanation.rule,c=v.explanation.counterfactual
 return box(name+'   /   '+r.action,'<p>The chosen action scored <b>'+num(r.q)+'</b>. The next eligible option, '+r.alternative+', scored '+num(r.alternative_q)+'. The margin was '+num(r.margin)+' using full-precision scores. The learner answered '+(v.correct?'correctly':'incorrectly')+' and received a reward of '+num(v.reward)+'.</p><p><b>Replay</b> &nbsp; Changing '+c.feature+' from '+c.from+' to '+c.to+' selects <b>'+c.new_action+'</b>. '+(c.seen_state?'Training included this state.':'This state uses fallback values.')+'</p>')
 }).join('')+
 box('Explanation fidelity',table(['Algorithm','Rule agreement','Replay agreement','Replay state seen'],fidelity)+'<small>Rule checks compare the logged choice with the best eligible action. Replay checks repeat each counterfactual. Coverage equals returned counterfactuals divided by decisions. Agreement verifies consistency, but cannot establish comprehension, trust or causal learning effects.</small>'),'compact')
 const evidence=table(['Requirement','Implementation evidence'],[['Two agents','LearningPathAgent and PracticeAgent share state and reward.'],['Two RL methods','Q-Learning and SARSA training logs and saved Q-tables.'],['Evaluation','Completion, reward, gain, time, steps and per-learner CSV files.'],['Two XAI methods','Policy evidence and single-feature replay in decision_traces.json.'],['Offline demo','Policy switching, simulation, explanations and JSON export.'+(final?' Phase 3 adds diagnosis and practice.':'')],['Reproducibility','Python sources, instructions, 8 engine tests and 60 original browser parity checks.']])
 const refs='<div class="small"><b>References</b> &nbsp; Course handouts for Reinforcement Learning Project Phases 1, 2 and 3. Sutton, R. S., &amp; Barto, A. G. (2018). <i>Reinforcement Learning: An Introduction</i> (2nd ed.). MIT Press. The corresponding phase folder contains the source code and experimental evidence.</div>'
 if(!final){
 add('Progress & deliverables','Implementation status',chart(root,n)+evidence+note('Next steps for Phase 3','Repeat the comparison across training and test seeds. Tune reward weights on independent validation data and study differences by learner group. Add the diagnostic, interactive practice and final validation report. The Phase 2 simulation prototype is functional.')+refs,'compact')
 return pages
 }
 add('Robustness & learning curves','Learning curves and groups',chart(root,n)+
 block('Reading the training curve','Figure 2 includes exploratory actions. Exploration and stochastic transitions can make the curves rise or fall from one window to the next. The evaluation uses the greedy policy on separate test profiles.')+
 box('Completion by starting profile',table(['Method','Foundation','Mixed','Advanced'],rows.map(r=>[r.method,...['Foundation','Mixed','Advanced'].map(g=>per(data.groups.find(x=>x.group===g&&x.method===r.method).success))]),2)+'<small>Figure 3. Each method ran on 300 held-out learners per group. Entries show the share reaching High mastery in all four topics.</small>')+
 note('Foundation learners had the largest gaps','Q-Learning reached 69.0% completion for Foundation learners, 82.0% for Mixed and 91.7% for Advanced. Foundation learners start with more gaps to close within the same 16 units. Random outcomes also constrain completion. These subgroup results describe simulator behavior and cannot establish fairness.'))
 add('Working demonstration','The learner workspace',
 '<div><img class="shot" src="data:image/png;base64,'+b64('web/screenshots/desktop.png')+'"><small>Figure 4. The current AdaptiveLearn.html workspace runs the exported seed-21 policies locally.</small></div>'+
 block('Run a session','Choose Q-Learning or SARSA and a starting profile in New session. Run the simulation one step at a time or automatically. Open Decisions to inspect the two agents, Q-values and counterfactual. Try practice or the eight-question diagnostic, then export the session as JSON.')+
 table(['Original Phase 3 tests','Observed result'],[['Python engine','8 tests passed for masking, termination, coordination, updates, transitions, reproducibility, explanations and evaluation.'],['Policy parity','60 browser cases matched Python, with 30 per algorithm.'],['Browser interaction','Both policies, step and auto-run, export, diagnosis and practice passed. No page overflow at 390 px.']])+
 '<div class="small">The original AdaptiveLearn_Phase_3.html test loaded HTML directly into Chromium because local file navigation was blocked. Both versions include the policy data locally and require no external API.</div>','tight')
 add('Final deliverables','Implementation status',evidence+
 block('Limitations and next steps','The simulator covers four topics and uses assumed transition probabilities. Budget bins and hidden ability leave the observed state only partly informative. Sparse Q-tables can produce unseen counterfactual states. Practice uses a small repeated question bank and a simple answer-based mastery estimate. It has not been validated as a test.</p><p>Future work should expand the question bank, calibrate the mastery model and evaluate usability and learning with consenting students.')+
 note('Conclusion','Q-Learning led the final comparison. Both RL methods exceeded the fixed curriculum in simulated completion. A human study would be needed to measure actual learning gains.')+
 box('Reproduce Phase 3','<code>python -m unittest -v test_engine<br>python experiment.py --phase 3 --out results</code><small>Run both commands in the Phase 3 Source Code folder. The README explains how to rebuild the standalone demonstration and find the saved evidence.</small>','dark')+refs,'compact')
 return pages
}
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 await p.goto(pathToFileURL('AdaptiveLearn.html').href)
 const [logo,art]=await p.evaluate(()=>[document.querySelector('.brand').outerHTML,[0,1,2,3].map(printArt)])
 
 for(let n=1;n<=3;n++){
 const pages=compose(n,logo,art)
 const fonts=['dm','barlow'].map(f=>'@font-face{font-family:'+f+';src:url(data:font/woff2;base64,'+b64('web/assets/'+f+'.woff2')+');font-weight:'+(f==='dm'?'100 900':'700')+'}').join('')
 await p.setContent('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AdaptiveLearn · Phase 0'+n+' · '+titles[n]+'</title><style>'+fonts+read('web/reports.css')+'</style></head><body style="--tone:'+['','#146651','#225e82','#87471a'][n]+';--pale:'+['','#d9edda','#d6edf8','#ffedb9'][n]+'">'+pages.join('')+'</body></html>')
 await p.evaluate(()=>document.fonts.ready)
 const fit=await p.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>{
 const m=s.querySelector('main'),f=s.querySelector('footer'),room=()=>f.getBoundingClientRect().top-m.getBoundingClientRect().bottom
 if(room()<23)s.classList.add('compact')
 if(room()<23)s.classList.add('tight')
 let z=100
 while(room()<23&&z>85){m.style.zoom=--z+'%'}
 if(room()>42)m.style.gap=Math.min(32,parseFloat(getComputedStyle(m).gap)+(room()-30)/(m.children.length-1))+'px'
 return Math.floor(room())
 }))
 console.log(n,fit)
 await p.pdf({path:'Phases/Phase '+n+'/'+names[n]+'.pdf',printBackground:true,preferCSSPageSize:true,tagged:true})
 }
}finally{await browser.close()}
})()

