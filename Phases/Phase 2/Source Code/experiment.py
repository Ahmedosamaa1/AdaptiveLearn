"""Train, validate and evaluate the project; writes reproducible JSON and CSV evidence."""
from engine import *
import argparse,csv,json,time,statistics as st
from pathlib import Path
METRICS=('initial_mastery','final_mastery','gain','success','steps','time_used','reward','correct_rate')
METHODS=('Fixed','Rule-based','Q-Learning','SARSA')
def save_csv(path,rows):
    with path.open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def save_json(path,x):path.write_text(json.dumps(x,indent=2),encoding='utf-8')
def means(rows):return {m:st.mean(r[m] for r in rows) for m in METRICS}
def run(phase,out,progress=None):
    out.mkdir(parents=True,exist_ok=True); t0=time.perf_counter(); beta=.6
    tuning=[];lam=.08
    report=progress or (lambda *args,**kwargs: None)
    if phase==3:
        for candidate in (.04,.08,.12):
            report('validation',weight=candidate)
            p,_=train('Q-Learning',9,2500,candidate,beta)
            val,_=evaluate(p,8801,180,candidate,beta)
            tuning.append({'lambda':candidate,**means(val)})
        lam=max(tuning,key=lambda x:(x['success'],x['gain'],-x['time_used']))['lambda']
        save_csv(out/'validation.csv',tuning)
        report('validated',weight=lam)
    seeds=[21] if phase==2 else [21,42,63]; episodes=2500 if phase==2 else 8500; count=180 if phase==2 else 300
    raw=[]; summaries=[]; hist=[]; models={}; all_models={}; traces={}; xai_counts={}; timing=[]
    for seed in seeds:
        policies={m:Baseline(m) for m in METHODS[:2]}
        for m in METHODS[2:]:
            report('training',method=m,seed=seed)
            t=time.perf_counter();p,h=train(m,seed,episodes,lam,beta);elapsed=time.perf_counter()-t
            report('trained',method=m,seed=seed,episodes=len(h),states=len(p.q))
            policies[m]=p; timing.append({'method':m,'seed':seed,'seconds':elapsed,'states':len(p.q)})
            hist.extend({'method':m,'seed':seed,**r} for r in h)
            all_models.setdefault(m,{})[str(seed)]=p.q
            if seed==seeds[0]:models[m]=p.q
        for m,p in policies.items():
            rows,tt=evaluate(p,(9000 if phase==2 else 19000)+seed,count,lam,beta,trace=isinstance(p,Policy)); raw.extend({'method':m,'seed':seed,**r} for r in rows)
            report('evaluated',method=m,seed=seed,count=len(rows),completed=sum(row['success'] for row in rows))
            summaries.append({'method':m,'seed':seed,**means(rows)})
            if tt:
                # Check actual logged decisions and counterfactual replay for every explanation.
                qok=0; cfcount=0; cfok=0; seen=0; cfseen=0
                for r in tt:
                    s=State(tuple(r['mastery']),r['recent'],r['budget']);e=r['explanation'];a=e['action_id']; vv=p.values(s)
                    qok+=int(a in eligible(s) and a==p.action(s) and abs(vv[a]-max(vv[z] for z in eligible(s)))<1e-9)
                    seen+=int(e['rule']['seen_state']); cf=e['counterfactual']
                    if cf:
                        cfcount+=1; mm=list(s.mastery);mm[TOPICS.index(cf['feature'])]=LEVELS.index(cf['to']);h=State(tuple(mm),s.recent,s.budget)
                        cfok+=int(p.action(h)==cf['new_action_id'] and p.action(h)!=a);cfseen+=int(cf['seen_state'])
                xai_counts.setdefault(m,[]).append({'seed':seed,'decisions':len(tt),'rule_agreement':qok,'seen_states':seen,'counterfactuals':cfcount,'counterfactual_agreement':cfok,'counterfactual_seen':cfseen})
                if seed==seeds[0]:
                    # full first held-out learner, plus a valid counterfactual example from another learner if needed
                    traces[m]=[r for r in tt if r['learner']==tt[0]['learner']]
                    if not any(r['explanation']['counterfactual'] for r in traces[m]):
                        extra=next((r for r in tt if r['explanation']['counterfactual']),None)
                        if extra:traces[m].append(extra)
    summary=[]; groups=[]
    for m in METHODS:
        rr=[r for r in raw if r['method']==m]; sr=[r for r in summaries if r['method']==m]
        summary.append({'method':m,**means(rr),'success_sd':st.stdev(r['success'] for r in sr) if len(sr)>1 else 0,'gain_sd':st.stdev(r['gain'] for r in sr) if len(sr)>1 else 0})
        for g in ('Foundation','Mixed','Advanced'):groups.append({'method':m,'group':g,**means([r for r in rr if r['group']==g])})
    result={'phase':phase,'lambda':lam,'beta':beta,'seeds':seeds,'episodes_per_seed':episodes,'learners_per_seed':count,'summary':summary,'groups':groups,'validation':tuning,'xai':xai_counts,'timing':timing,'elapsed_seconds':time.perf_counter()-t0}
    for name,rows in [('episode_results.csv',raw),('per_seed.csv',summaries),('learning_curves.csv',hist),('comparison.csv',summary),('by_learner_group.csv',groups),('training_time.csv',timing)]:save_csv(out/name,rows)
    save_json(out/'summary.json',result);save_json(out/'policies.json',models);save_json(out/'all_seed_policies.json',all_models);save_json(out/'decision_traces.json',traces)
    if progress is None: print(json.dumps(result,indent=2))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--phase',type=int,choices=[2,3],default=2);a.add_argument('--out',type=Path,default=Path('results'));args=a.parse_args();run(args.phase,args.out)
