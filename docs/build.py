"""Build the portable and optional local-photo viewers."""
from pathlib import Path
import json,sys,os
here=Path(__file__).parent.resolve()
D=here.parent/'supplement'
sys.path.insert(0,str(D))
from fields import sources,record,reference,access,vis
from run_remote import rows,read
from queries import gold,pro
import data.pilot as g
def data(local=False):
    available={s:{'reference':reference(s)} for s in sources}
    for s,ms in read('results/demo_inputs.json').items():
        available[s].update(ms)
    people={k:dict(**p,**gold[k]) for k,p in pro.items()}
    maps={k:dict(graph=v['graph'],start=v['query']['start'],goal=v['query']['goal']) for k,v in g.graphs.items()}
    assigned={};evidence={}
    for s in sources:
        assign=g.assignment(s,0)
        assigned[s]={m:{e:assign[m,e] for e in g.times[m]} for m in g.graphs}
        evidence[s]={}
        for i in assign.values():
            if s=='Seoul':
                r=access[i]
                extra=[float(r['width']),abs(float(r['running_slope'])),abs(float(r['cross_slope'])),r['damage']]
            else:
                extra=[round(float(vis[i][k])*100,4) for k in ('green','vehicle','people')]
            evidence[s][i]=dict(ref=extra,flags={a:v[i] for a,v in available[s].items()},photo=os.path.relpath(sources[s][i],here).replace(chr(92),'/') if local else None)
    return dict(maps=maps,people=people,assigned=assigned,evidence=evidence,ky=json.loads((here/'kypseli.json').read_text()),local=local)
def build(local=False):
    template=(here/'template.html').read_text(encoding='utf-8')
    payload=json.dumps(data(local),separators=(',',':'),allow_nan=False).replace('</','<\\/')
    for token,value in [('STYLE','style.css'),('ENGINE','engine.js'),('APP','app.js')]:
        template=template.replace('@@'+token+'@@',(here/value).read_text(encoding='utf-8'))
    return template.replace('@@DATA@@',payload).replace('@@ATLAS@@','../supplement/seoul/index.html' if local else 'seoul/index.html?geometry').replace('@@LINK@@','Seoul photo atlas' if local else 'Seoul coverage maps').encode('utf-8')
if __name__=='__main__':
    for local in ([False,True] if '--photos' in sys.argv else [False]):
        out=here/('local_photos.html' if local else 'index.html')
        b=build(local)
        if '--check' in sys.argv:assert out.read_bytes()==b
        else:out.write_bytes(b)
        print(out.name,len(b))

