"""AdaptiveLearn: cooperative tabular RL in a reproducible educational simulator.
Python standard library only. Simulated mastery is not measured human learning.
"""
from dataclasses import dataclass
import random
TOPICS=('Variables','Conditionals','Loops','Functions')
LEVELS=('Low','Medium','High')
DIFFICULTIES=('Easy','Medium','Hard')
PREREQS=((),(0,),(0,),(1,2))
COSTS=(1,2,3)
BUDGET=16
ACTIONS=12

@dataclass(frozen=True)
class State:
    mastery: tuple
    recent: int=1  # 0 incorrect, 1 diagnostic/neutral, 2 correct
    budget: int=BUDGET
    @property
    def done(self): return min(self.mastery)==2 or self.budget<=0
    def key(self): return ''.join(map(str,self.mastery))+f':{self.recent}:{(self.budget+3)//4}'

def eligible(s):
    if s.done: return []
    return [3*t+d for t in range(4) if s.mastery[t]<2 and all(s.mastery[p]>=1 for p in PREREQS[t]) for d,c in enumerate(COSTS) if c<=s.budget]

def action_name(a): return f'{TOPICS[a//3]} / {DIFFICULTIES[a%3]}'

def profile(seed, scenario=None):
    r=random.Random(seed)
    group=scenario or ('Foundation','Mixed','Advanced')[r.randrange(3)]
    weights={'Foundation':(0.75,0.22,0.03),'Mixed':(0.43,0.42,0.15),'Advanced':(0.18,0.45,0.37)}[group]
    m=[r.choices((0,1,2),weights)[0] for _ in range(4)]
    for t in range(4):
        if any(m[p]<1 for p in PREREQS[t]): m[t]=min(m[t],1)
    if min(m)==2: m[r.randrange(4)]=1
    return State(tuple(m)),r.uniform(.78,1.15),group

def transition(s,a,rng,ability,lam=.08,beta=.6,answer=None):
    assert a in eligible(s), 'invalid or terminal action'
    t,d=divmod(a,3); m=s.mastery[t]
    # Difficulty-dependent correctness and learning probability; ability is latent.
    p=((.86,.65,.43),(.95,.85,.68))[m][d]
    correct=(rng.random()<min(.98,p*ability)) if answer is None else bool(answer)
    # Independent draw keeps the simulator's RNG schedule identical per step.
    u=rng.random()
    if answer is not None:
        # Interactive demo: a correct response updates the mastery estimate by one level.
        gain=int(correct)
    elif not correct:
        gain=0
    elif m==0:
        gain=1+int(d==2 and u<.68)
    else:
        gain=int(u<(.40,.87,.99)[d])
    mm=list(s.mastery); mm[t]=min(2,m+gain)
    ns=State(tuple(mm),2 if correct else 0,s.budget-COSTS[d])
    delta=(sum(mm)-sum(s.mastery))/8
    reward=delta-lam*COSTS[d]/BUDGET+beta*int(min(mm)==2)
    return ns,reward,correct

class LearningPathAgent:
    """Select eligible topic using the maximum shared Q-value over difficulty."""
    def choose(self,valid,values):
        topics=sorted({a//3 for a in valid})
        return max(topics,key=lambda t:max(values[a] for a in valid if a//3==t))
class PracticeAgent:
    """Choose difficulty conditioned on selected topic using the same shared Q-table."""
    def choose(self,topic,valid,values):
        return max((a for a in valid if a//3==topic),key=lambda a:values[a])

class Policy:
    def __init__(self,q=None):
        self.q=q if q is not None else {}; self.path=LearningPathAgent(); self.practice=PracticeAgent()
    def values(self,s): return self.q.get(s.key(),[0.0]*12)
    def action(self,s,rng=None,epsilon=0):
        valid=eligible(s)
        if not valid: return None
        if epsilon and rng.random()<epsilon: return rng.choice(valid)
        v=self.values(s); t=self.path.choose(valid,v)
        return self.practice.choose(t,valid,v)
    def update(self,s,a,r,target,alpha,gamma):
        v=self.q.setdefault(s.key(),[0.0]*12); v[a]+=alpha*(r+gamma*target-v[a])

class Baseline:
    def __init__(self,kind): self.kind=kind
    def action(self,s,*args):
        v=eligible(s)
        if not v:return None
        ts=sorted({a//3 for a in v})
        t=ts[0] if self.kind=='Fixed' else min(ts,key=lambda t:s.mastery[t])
        d=1 if self.kind=='Fixed' else (0 if s.mastery[t]==0 else 1 if s.recent!=2 else 2)
        return max(a for a in v if a//3==t and a%3<=d)

def explain(policy,s):
    a=policy.action(s)
    if a is None: return None
    t,d=divmod(a,3); vals=policy.values(s); v=eligible(s)
    order=sorted(v,key=lambda z:(-vals[z],z)); alternative=next((z for z in order if z!=a),None)
    rule={'action':action_name(a),'topic':TOPICS[t],'difficulty':DIFFICULTIES[d], 'mastery':LEVELS[s.mastery[t]], 'prerequisites':[TOPICS[p] for p in PREREQS[t]],'q':vals[a], 'alternative':action_name(alternative) if alternative is not None else None,'alternative_q':vals[alternative] if alternative is not None else None,'margin':vals[a]-vals[alternative] if alternative is not None else None,'seen_state':s.key() in policy.q,'tie':alternative is not None and abs(vals[a]-vals[alternative])<1e-10}
    cf=None
    # Search single-level changes to one mastery feature, re-run the exact policy.
    for i in [t]+[i for i in range(4) if i!=t]:
        for delta in (1,-1):
            m=list(s.mastery); m[i]+=delta
            if not 0<=m[i]<=2:continue
            h=State(tuple(m),s.recent,s.budget); new=policy.action(h)
            if new is not None and new!=a:
                cf={'feature':TOPICS[i],'from':LEVELS[s.mastery[i]],'to':LEVELS[m[i]],'new_action':action_name(new),'new_action_id':new,'state':h.key(),'seen_state':h.key() in policy.q};break
        if cf:break
    return {'rule':rule,'counterfactual':cf,'action_id':a}

def train(algorithm,seed,episodes,lam,beta=.6,alpha=.18,gamma=.96):
    rng=random.Random(seed); policy=Policy(); history=[]
    for ep in range(episodes):
        s,ability,_=profile(100000000+seed*100000+ep)
        env_rng=random.Random(rng.randrange(2**63)); eps=max(.06,.9*(1-ep/(episodes*.8)))
        a=policy.action(s,rng,eps); total=0; n=0; start=sum(s.mastery)
        while a is not None:
            ns,r,_=transition(s,a,env_rng,ability,lam,beta); total+=r;n+=1
            na=policy.action(ns,rng,eps)
            target=0 if na is None else (max(policy.values(ns)[z] for z in eligible(ns)) if algorithm=='Q-Learning' else policy.values(ns)[na])
            policy.update(s,a,r,target,alpha,gamma); s,a=ns,na
        history.append({'episode':ep+1,'reward':total,'success':int(min(s.mastery)==2),'gain':(sum(s.mastery)-start)/8,'steps':n})
    return policy,history

def evaluate(policy,seed,count,lam,beta=.6,trace=False):
    rows=[]; traces=[]
    for k in range(count):
        sid=seed*100000+k; group=('Foundation','Mixed','Advanced')[k%3]
        s,ability,_=profile(sid,group); start=s; rng=random.Random(sid+91337); total=0;n=0; corrects=0
        while not s.done:
            a=policy.action(s); e=explain(policy,s) if trace and isinstance(policy,Policy) else None
            ns,r,correct=transition(s,a,rng,ability,lam,beta); total+=r;n+=1;corrects+=int(correct)
            if e:traces.append({'learner':sid,'step':n,'mastery':list(s.mastery),'budget':s.budget,'recent':s.recent,'topic_agent':TOPICS[a//3],'practice_agent':DIFFICULTIES[a%3],'correct':correct,'reward':r,'after':list(ns.mastery),'explanation':e})
            s=ns
        rows.append({'learner':sid,'group':group,'initial_mastery':sum(start.mastery)/8,'final_mastery':sum(s.mastery)/8,'gain':(sum(s.mastery)-sum(start.mastery))/8,'success':int(min(s.mastery)==2),'steps':n,'time_used':BUDGET-s.budget,'reward':total,'correct_rate':corrects/n if n else 0})
    return rows,traces
