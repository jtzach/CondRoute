"""Replay route efficiency on saved requests and full-precision edge costs (offline)."""
import csv, io, itertools, math, sys, random
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
assert __debug__
sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
BASE=HERE.parent
sys.path.insert(0,str(BASE/'evaluation'))
import evaluate as e

def rows(name):
    with (BASE/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        yield from csv.DictReader(f)

def original(name):
    return rows('evaluation/results/'+name)

def save(suffix,records):
    records=iter(records)
    first=next(records)
    s=io.StringIO(newline='')
    wr=csv.DictWriter(s,fieldnames=first.keys(),lineterminator='\n')
    wr.writeheader()
    wr.writerow(first)
    wr.writerows(records)
    data=s.getvalue().encode()
    file=HERE/('language'+suffix+'.csv')
    if '--check' in sys.argv:
        assert file.read_bytes()==data,file
    else:
        file.write_bytes(data)
    print(file.name, s.getvalue().count('\n')-1, 'rows')

def f(x):
    return format(x,'.9f')

views=e.pictures(e.VISIONS)
requests=e.assignments(e.load_rows(BASE/'language/requests.jsonl'))
plans=list(original('parsed'))
assert len(plans)==6400 and all(r['observed']=='1' for r in plans)
@lru_cache(None)
def truth(s,p,m):
    c=e.costs(m,views[s,'reference',m],e.gold[p],e.WEIGHT)
    return c,e.route(m,c)

def assess(s,p,m,walk):
    c,ref=truth(s,p,m)
    status,exc=e.score(m,walk,c,ref)
    best=sum(c[a] for a in ref) if ref else None
    cost=sum(c[a] for a in walk) if exc is not None else None
    if status in e.GOOD:
        pct=100.
    elif status=='costlier':
        assert 0<best<cost
        pct=100*best/cost
        assert abs(100/(1+exc/100)-pct)<1.e-6
    else:
        pct=0.
    return status,exc,best,cost,pct,ref

# Results are cached by semantic plan, not by individual question. Expand
# the multiplicities in parsed.csv before computing each group mean.
blocks=defaultdict(list)
def unique():
    for r in original('decisions'):
        s,v,p,m,pid,expected=(r[k] for k in ('source','vision','profile','map','plan_id','outcome'))
        walk=None if expected.endswith('_failure') else tuple(r['path'].split())
        status,exc,best,cost,pct,ref=assess(s,p,m,walk)
        assert tuple(ref)==tuple(r['reference'].split())
        assert status==('schema' if walk is None else expected)
        assert exc==(float(r['excess']) if r['excess'] else None)
        blocks[s,v,p,pid].append((pct,status in e.GOOD,exc is not None))
        yield dict(**r,optimal_cost=best,returned_cost=cost,efficiency_pct=f(pct))

save('_decisions',unique())
enabled=defaultdict(set)
for s,v,p,pid in blocks:
    assert len(blocks[s,v,p,pid])==10
    enabled[s].add(v)
grouped=defaultdict(list)
refcases=defaultdict(list)
frames=defaultdict(list)
topics=defaultdict(list)
dist=defaultdict(list)
@lru_cache(None)
def filtered_cost(p,h,soft):
    out=[]
    for s in e.required_sources(p):
        for m in e.maps.times:
            walk=e.route(m,e.costs(m,views[s,'reference',m],dict(hard=h,soft=soft),e.WEIGHT))
            status,exc,best,cost,pct,ref=assess(s,p,m,walk)
            out.append((pct,status in e.GOOD,exc is not None))
    return out

n_expanded=0
for row in plans:
    name,q,l,p,pid=(row[k] for k in ('method','id','level','profile','plan_id'))
    answers=[]
    for s in e.required_sources(p):
        for v in sorted(enabled[s]):
            trip=blocks[s,v,p,pid]
            assert len(trip)==10
            n_expanded+=len(trip)
            if v=='reference':
                answers.extend(trip)
            subs=[s]
            if s in e.VISUAL: subs.append('visual')
            if v!='segformer_b0' and not v.startswith('measured'): subs.append('all')
            for (lev,prof),sub in itertools.product(e.groups(l,p),subs):
                grouped[name,v,lev,prof,sub].append((math.fsum(t[0] for t in trip),sum(t[1] for t in trip),sum(t[2] for t in trip)))
    for prof in (p,'all'):
        for lev in (l,'all'):
            refcases[name,prof,lev].extend(answers)
    for lev in (l,'all'):
        frames[name,lev,int(row['variant'])].extend(t[0] for t in answers)
    if l in ('3','4'):
        r=requests[q[:-1]+'4']
        mode='within' if ((p[0]=='A')==(r['topic'] in {'running','condition','cross','width'})) else 'outside'
        topics[name,mode,l].extend(answers)
        strata=[('all','all'),('distraction',r['distraction']),('position',r['position'])]
        filtered=answers
        if l=='4' and pid!='invalid':
            keys=e.WIDTH if p[0]=='A' else e.COMFORT
            h,soft=(tuple(sorted(set(row[k].split()) & keys)) for k in ('hard','soft'))
            filtered=filtered_cost(p,h,soft)
        for dim,val in strata:
            dist[name,dim,val,'L'+l].extend(answers)
            if l=='4': dist[name,dim,val,'L4_filtered'].extend(filtered)
print('Individual route decisions before overlapping subtotals:',n_expanded)
def aggregate():
    for r in original('routes'):
        key=tuple(r[k] for k in ('method','vision','level','profile','source'))
        block=grouped.pop(key)
        planned=int(r['planned'])
        assert len(block)*10==int(r['n'])==planned
        assert sum(t[1] for t in block)==int(r['correct'])
        assert sum(t[2] for t in block)==int(r['valid'])
        val=math.fsum(t[0] for t in block)
        assert 100*int(r['correct'])-1.e-8<=val<=100*(int(r['correct'])+int(r['costlier']))+1.e-8
        yield dict(**r,efficiency_sum=f(val),efficiency_pct=f(val/planned))
    assert not grouped
save('',aggregate())

def checked(items,n,correct):
    assert len(items)==int(n) and sum(t[1] for t in items)==int(correct)
    return f(math.fsum(t[0] for t in items)/len(items))
def diagnostics():
    for r in original('distractors'):
        for key in ('L3','L4','L4_filtered'):
            r[key+'_efficiency_pct']=checked(dist[r['method'],r['dimension'],r['value'],key],r['decisions'],r[key+'_correct'])
        yield r
save('_distractors',diagnostics())
def by_topic():
    for r in rows('inference/vocabulary'):
        a=topics[r['method'],r['added_topic'],r['level']]
        yield dict(**r,efficiency_pct=checked(a,r['n'],r['correct']))
save('_vocabulary',by_topic())
def transitions():
    for r in original('levels'):
        for k in ('before','after'):
            a=refcases[r['method'],r['profile'],r[k]]
            r['efficiency_'+k+'_pct']=checked(a,r['decisions'],r['correct_'+k])
        yield r
save('_levels',transitions())
def pairs():
    for r in original('paired'):
        def delta(drop=None):
            def value(k):
                a=[t[0] for p in sorted(e.gold) if p!=drop for t in refcases[r[k],p,r['level']]]
                if drop is None: assert len(a)==int(r['decisions'])
                return math.fsum(a)/len(a)
            return value('method')-value('control')
        ds=[delta(p) for p in e.gold]
        yield dict(**r,efficiency_delta_pp=f(delta()),efficiency_drop_min_pp=f(min(ds)),efficiency_drop_max_pp=f(max(ds)))
save('_paired',pairs())
def frame_intervals():
    rng=random.Random(18122026)
    samples=[rng.choices(range(20),k=20) for _ in range(10000)]
    for r in rows('inference/frame_sensitivity'):
        if r['metric']!='correct':continue
        def value(m,l,i):
            a=frames[m,l,i]
            assert len(a)==(600 if l=='all' else 150)
            return math.fsum(a)/len(a)
        v=[value(r['parser'],r['level'],i)-value(r['control'],r['control_level'],i) for i in range(1,21)]
        draws=sorted(math.fsum(v[i] for i in sample)/20 for sample in samples)
        r.update(metric='efficiency',delta_pp=f(math.fsum(v)/20),lower_pp=f(draws[249]),upper_pp=f(draws[9749]),min_frame_pp=f(min(v)),max_frame_pp=f(max(v)))
        yield r
save('_frames',frame_intervals())
