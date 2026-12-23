import sys,itertools,json
from pathlib import Path
root=Path('Phases')
sys.path.insert(0,str(root/'Phase 3/Source Code'))
from engine import Policy,State,explain,eligible
rows=[]
for phase in [2,3]:
    for method,weights in json.loads(next((root/f'Phase {phase}').rglob('policies.json')).read_text()).items():
        p=Policy(weights)
        for m,r,b in itertools.product(itertools.product(range(3),repeat=4),range(3),range(17)):
            s=State(m,r,b)
            a=p.action(s)
            cf=explain(p,s)['counterfactual'] if a is not None else None
            rows.append([phase,method,dict(m=m,r=r,b=b),a,eligible(s),cf and cf['new_action_id']])
print(json.dumps(rows))
