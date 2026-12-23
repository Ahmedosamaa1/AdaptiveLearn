from pathlib import Path
import base64,csv,json,statistics,io,zipfile
read=lambda f:Path(f).read_text(encoding="utf8")
encode=lambda data:base64.b64encode(data).decode()
def load_results(res,i):
    get=lambda f:json.loads(read(res/(f+'.json')))
    d=dict(summary=get('summary'),models=get('policies'))
    for f in ['by_learner_group','per_seed','training_time']+(['validation'] if i==3 else []):
        d[f]=list(csv.DictReader(read(res/(f+'.csv')).splitlines()))
    curves=d['curves']={}
    for row in csv.DictReader(read(res/'learning_curves.csv').splitlines()):
        curves.setdefault(row['method'],{}).setdefault((int(row['episode'])-1)//100,[]).append(float(row['reward']))
    for k,v in curves.items():curves[k]=[round(statistics.mean(x),5) for x in v.values()]
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
        for p in sorted(res.glob('*')):
            if p.suffix in ('.csv','.txt','.json'):z.writestr(zipfile.ZipInfo(p.name),p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
    d['evidence']=encode(buf.getvalue())
    return d
