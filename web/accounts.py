"""Local account storage. Only explicit submissions are visible to teachers."""
import hashlib, json, os, re, secrets, sqlite3, time
from pathlib import Path
import classroom
from contextlib import closing

DB = Path(os.environ.get("ADAPTIVE_DB", Path(os.environ.get("LOCALAPPDATA", Path(__file__).resolve().parents[1] / "private")) / "AdaptiveLearn" / "classes.sqlite"))
DB.parent.mkdir(exist_ok=True,parents=True)
with closing(sqlite3.connect(DB)) as db, db:
    db.executescript("""
    CREATE TABLE IF NOT EXISTS users(
      name TEXT PRIMARY KEY, salt BLOB, digest BLOB, code TEXT UNIQUE, state TEXT);
    CREATE TABLE IF NOT EXISTS sessions(
      ticket TEXT PRIMARY KEY, owner TEXT, expiry INTEGER);
    CREATE TABLE IF NOT EXISTS submissions(
      code TEXT, learner TEXT, correct INTEGER, attempts INTEGER, levels TEXT,
      submitted TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(code,learner));
    """)
    db.executescript(classroom.SCHEMA)

def api(path, payload, ticket):
    now=int(time.time())
    with closing(sqlite3.connect(DB,timeout=8)) as db, db:
        db.row_factory=sqlite3.Row
        if path in ('register','login'):
            name=str(payload.get('name','')).strip().lower()
            password=payload.get('password','')
            if not re.fullmatch(r'[\w.-]{3,32}',name) or not isinstance(password,str) or not 8<=len(password)<=128:
                raise ValueError('Use a 3–32 character username and an 8–128 character password.')
            user=db.execute('SELECT * FROM users WHERE name=?',(name,)).fetchone()
            salt=user['salt'] if user else secrets.token_bytes(16)
            digest=hashlib.scrypt(password.encode(),salt=salt,n=16384,r=8,p=1,dklen=32)
            if path=='register':
                if user: raise ValueError('Username already taken.')
                code=secrets.token_hex(5).upper() if payload.get('teacher') is True else None
                db.execute('INSERT INTO users VALUES(?,?,?,?,NULL)',(name,salt,digest,code))
                if code: db.execute('INSERT INTO rooms VALUES(?,?,?,?,?)',(code,name,'Python fundamentals','',0))
            elif not user or not secrets.compare_digest(user['digest'],digest):
                raise ValueError('Incorrect username or password.')
            db.execute('DELETE FROM sessions WHERE expiry<=? OR ticket=?',(now,ticket))
            ticket=secrets.token_urlsafe(32)
            db.execute('INSERT INTO sessions VALUES(?,?,?)',(ticket,name,now+86400))
        if path=='logout':
            db.execute('DELETE FROM sessions WHERE ticket=?',(ticket,))
            return {}
        u=db.execute('SELECT users.* FROM users JOIN sessions ON owner=name WHERE ticket=? AND expiry>?',(ticket,now)).fetchone()
        if not u:
            if path=='me': return {}
            raise ValueError('Session expired. Sign in again.')
        if path in ('rooms','join','create','edit','post','assign','begin','answer','feedback'):
            return classroom.dispatch(db,u,path,payload)
        if path=='save':
            state=payload.get('state')
            if not isinstance(state,dict): raise ValueError('Invalid state.')
            db.execute('UPDATE users SET state=? WHERE name=?',(json.dumps(state),u['name']))
            return {}
        if path=='share':
            code=str(payload.get('code','')).upper().strip()
            if u['code'] or not db.execute('SELECT 1 FROM rooms WHERE code=?',(code,)).fetchone():
                raise ValueError('Check the class code.')
            c,n,m=(payload.get(k) for k in ('correct','attempts','levels'))
            if not (type(c)==type(n)==int and 0<=c<=n<=16 and n and isinstance(m,list) and len(m)==4 and all(type(x)==int and 0<=x<=2 for x in m)):
                raise ValueError('Invalid practice result.')
            db.execute('INSERT OR REPLACE INTO submissions(code,learner,correct,attempts,levels) VALUES(?,?,?,?,?)',(code,u['name'],c,n,json.dumps(m)))
            return {}
        roster=[dict(x) for x in db.execute('SELECT * FROM submissions WHERE code=? ORDER BY submitted DESC',(u['code'],))]
        return dict(name=u['name'],code=u['code'],ticket=ticket,roster=roster,rooms=classroom.rooms_for(db,u),state=json.loads(u['state'] or 'null'))




