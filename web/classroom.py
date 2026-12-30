"""Class membership, server-scored quizzes and adaptive homework."""
import json
import random
import secrets
import sys
import time
from pathlib import Path

phase = Path(__file__).resolve().parents[1] / 'Phases' / 'Phase 3'
sys.path.insert(0, str(phase / 'Source Code'))
from engine import State, Policy, TOPICS, DIFFICULTIES

models = json.loads((phase / 'Experimental Results' / 'policies.json').read_text())
policy = Policy(models['Q-Learning'])

SCHEMA = """
CREATE TABLE IF NOT EXISTS rooms(
 code TEXT PRIMARY KEY, teacher TEXT, title TEXT, description TEXT, cover INTEGER);
CREATE TABLE IF NOT EXISTS members(
 code TEXT, learner TEXT, joined INTEGER, PRIMARY KEY(code,learner));
CREATE TABLE IF NOT EXISTS posts(
 id INTEGER PRIMARY KEY, code TEXT, author TEXT, body TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS tasks(
 id INTEGER PRIMARY KEY, code TEXT, title TEXT, due INTEGER, topic INTEGER,
 kind TEXT, config TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS attempts(
 task INTEGER, learner TEXT, record TEXT, finished INTEGER, PRIMARY KEY(task,learner));
INSERT OR IGNORE INTO rooms SELECT code,name,'Python fundamentals','',0 FROM users WHERE code IS NOT NULL;
"""

def require(test, message='This action is unavailable for this account.'):
    if not test:
        raise ValueError(message)

def field(p, key, limit, optional=False):
    v = p.get(key, '')
    require(isinstance(v,str) and len(v.strip()) <= limit and (optional or v.strip()),
            'Check the ' + key + ' field.')
    return v.strip()

def valid_levels(m):
    return isinstance(m,list) and len(m)==4 and all(type(x)==int and 0<=x<=2 for x in m)

def next_question(record, topic, task):
    log = record['log']
    levels = record['levels']
    st = State(tuple(levels), 1 if not log else (2 if log[-1]['correct'] else 0), record['budget'])
    action = policy.action(st)
    if topic >= 0:
        scores = policy.values(st)[3*topic:3*topic+3]
        d = max(range(3),key=lambda i:scores[i]) if len(set(scores))>1 else levels[topic]
        action = 3*topic + d
    if action is None:
        action = 3*(len(log)%4)+2
    t,d=divmod(action,3)
    # Independent parameters for every question, including repeat attempts on a topic.
    x=2+((task+len(log)*3)%13)
    y=2+len(log)
    prompts=[
        (f'x = {x}\nprint(x + {y})',x+y),
        (f'x = {x}\nx *= {y}\nprint(x - 1)',x*y-1),
        (f'a, b = {x}, {y}\na, b = b, a + b\nprint(a * b)',y*(x+y)),
        (f'x = {x}\nprint(1 if x > {y} else 0)',int(x>y)),
        (f'x = {x}\nprint(x + 1 if x % 2 else x - 1)',x+1 if x%2 else x-1),
        (f'x = {x}\nif x > {y} and x % 2:\n    x *= 2\nelse:\n    x += {y}\nprint(x)',x*2 if x>y and x%2 else x+y),
        (f'print(len(range({x})))',x),
        (f'print(sum(range(1, {x}, 2)))',sum(range(1,x,2))),
        (f'print(sum(i * i for i in range({x}) if i % 2))',sum(i*i for i in range(x) if i%2)),
        (f'def add(n):\n    return n + {y}\nprint(add({x}))',x+y),
        (f'def f(n, k={y}):\n    return n * k\nprint(f({x}) + 1)',x*y+1),
        (f'def f(n):\n    return n * 2 - {y}\nprint(f(f({x})))',4*x-3*y)]
    code,answer=prompts[action]
    opts=[answer,answer+1,answer-1,answer+2]
    random.SystemRandom().shuffle(opts)
    return dict(prompt='What does this code print?',snippet=code,options=list(map(str,opts)),
                key=opts.index(answer),topic=t,difficulty=d)

def public_record(data, finished):
    if finished:
        return dict(log=data['log'],feedback=data.get('feedback',''),finished=finished,score=sum(x['correct'] for x in data['log']))
    return dict(index=len(data['log']),question={k:v for k,v in data['question'].items() if k!='key'})

def rooms_for(db,u):
    name=u['name']
    rooms=[]
    for r in db.execute('''SELECT * FROM rooms WHERE teacher=? OR code IN
                         (SELECT code FROM members WHERE learner=?) ORDER BY rowid DESC''',(name,name)):
        code=r['code']
        owner=r['teacher']==name
        members=db.execute('SELECT learner FROM members WHERE code=? ORDER BY learner',(code,)).fetchall()
        room=dict(r, count=len(members),students=[x[0] for x in members] if owner else [])
        room['posts']=[dict(x) for x in db.execute('SELECT * FROM posts WHERE code=? ORDER BY id DESC LIMIT 80',(code,))]
        room['tasks']=[]
        for t in db.execute('SELECT * FROM tasks WHERE code=? ORDER BY due,id',(code,)):
            item={k:t[k] for k in t.keys() if k!='config'}
            item['size']=len(json.loads(t['config'])) if t['kind']=='Quiz' else 4
            item['grades']=[]
            for a in db.execute('SELECT * FROM attempts WHERE task=? AND (? OR learner=?)',(t['id'],owner,name)):
                data=json.loads(a['record'])
                if owner and a['finished']:
                    item['grades'].append(dict(learner=a['learner'],**public_record(data,a['finished'])))
                elif not owner:
                    item['mine']=public_record(data,a['finished'])
            room['tasks'].append(item)
        room['shared']=[dict(x) for x in db.execute('SELECT * FROM submissions WHERE code=? ORDER BY submitted DESC',(code,))] if owner else []
        rooms.append(room)
    return rooms

def dispatch(db,u,path,p):
    name=u['name']
    now=int(time.time())
    db.execute('BEGIN IMMEDIATE')
    if path=='rooms':
        return dict(rooms=rooms_for(db,u))
    code=field(p,'code',10,True).upper()
    if path=='create':
        require(u['code'])
        code=secrets.token_hex(5).upper()
        db.execute('INSERT INTO rooms VALUES(?,?,?,?,?)',(code,name,'','',0))
    room=db.execute('SELECT * FROM rooms WHERE code=?',(code,)).fetchone()
    require(room,'Class code not found.')
    owner=room['teacher']==name
    if path=='join':
        require(not u['code'])
        db.execute('INSERT OR IGNORE INTO members VALUES(?,?,?)',(code,name,now))
    member=db.execute('SELECT 1 FROM members WHERE code=? AND learner=?',(code,name)).fetchone()
    require(owner or member)
    if path in ('edit','create'):
        require(owner)
        cover=p.get('cover')
        require(type(cover)==int and 0<=cover<=3)
        db.execute('UPDATE rooms SET title=?,description=?,cover=? WHERE code=?',
                   (field(p,'title',60),field(p,'description',240,True),cover,code))
    elif path=='post':
        db.execute('INSERT INTO posts(code,author,body,created) VALUES(?,?,?,?)',(code,name,field(p,'body',800),now))
    elif path=='assign':
        require(owner)
        topic,due,kind=p.get('topic'),p.get('due'),p.get('kind')
        require(type(due)==int and now<due<now+366*86400*5,'Choose a future deadline within five years.')
        require(type(topic)==int and -1<=topic<4 and kind in ('Adaptive','Quiz'))
        config=[]
        if kind=='Quiz':
            qs=p.get('questions')
            require(isinstance(qs,list) and 1<=len(qs)<=10 and topic>=0,'Choose a topic and add 1–10 questions.')
            for q in qs:
                require(isinstance(q,dict))
                key=q.get('key')
                opts=[field(q,'opt'+str(i),120) for i in range(3)]
                require(type(key)==int and key in range(3) and len(set(opts))==3,'Use three different answers.')
                config.append(dict(prompt=field(q,'prompt',500),snippet='',options=opts,key=key,topic=topic,difficulty=None))
        db.execute('INSERT INTO tasks(code,title,due,topic,kind,config,created) VALUES(?,?,?,?,?,?,?)',
                   (code,field(p,'title',90),due,topic,kind,json.dumps(config),now))
    elif path=='feedback':
        require(owner and type(p.get('id'))==int)
        learner=field(p,'learner',32)
        row=db.execute('''SELECT record FROM attempts JOIN tasks ON tasks.id=attempts.task
                        WHERE tasks.code=? AND task=? AND learner=? AND finished IS NOT NULL''',
                       (code,p['id'],learner)).fetchone()
        require(row,'No graded submission found.')
        data=json.loads(row['record'])
        data['feedback']=field(p,'body',800)
        db.execute('UPDATE attempts SET record=? WHERE task=? AND learner=?',
                   (json.dumps(data),p['id'],learner))
    elif path in ('begin','answer'):
        require(member and type(p.get('id'))==int)
        task=p['id']
        t=db.execute('SELECT * FROM tasks WHERE id=? AND code=?',(task,code)).fetchone()
        require(t and t['due']>now,'Assignment closed.')
        row=db.execute('SELECT * FROM attempts WHERE learner=? AND task=?',(name,task)).fetchone()
        require(not row or not row['finished'],'Already submitted.')
        cfg=json.loads(t['config'])
        if not row:
            require(path=='begin')
            state=json.loads(u['state'] or '{}')
            levels=state.get('s',{}).get('m') if state.get('mode')=='Practice' and isinstance(state.get('s'),dict) else None
            data=dict(levels=levels if valid_levels(levels) else [0]*4,budget=16,log=[])
        else:
            data=json.loads(row['record'])
        if path=='answer':
            q=data.pop('question')
            answer=p.get('answer')
            require(p.get('index')==len(data['log']) and type(answer)==int and 0<=answer<len(q['options']),'Reload the current question.')
            ok=answer==q['key']
            data['log'].append(dict(q,answer=answer,correct=ok))
            if not cfg:
                i=q['topic']
                data['levels'][i]=min(2,data['levels'][i]+int(ok))
                data['budget']-=q['difficulty']+1
        i=len(data['log'])
        finished=now if i==(len(cfg) or 4) else None
        if not finished and 'question' not in data:
            data['question']=cfg[i] if cfg else next_question(data,t['topic'],task)
        db.execute('INSERT OR REPLACE INTO attempts VALUES(?,?,?,?)',(task,name,json.dumps(data),finished))
    elif path!='join':
        raise ValueError('Unknown action.')
    return dict(code=code,rooms=rooms_for(db,u))

