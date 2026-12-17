"""Rebuild the mapped-case records from a supplied historical replay root."""
import sys,json,collections
from pathlib import Path
here=Path(__file__).parent.resolve()
root=Path(sys.argv[1]).resolve()
sys.path.insert(0,str(root/'pilot'))
import evaluation as ev
from evaluation import v,read
from analysis import revision_analysis as a
from condroute.schemas import RoutingRequest
bench='kypselibench'
models=['gemma3-4b-fbf','gpt-5','gpt-5-mini','qwen3-vl-235b']
result=dict(people={},trips={})
exact=collections.Counter()
for f in sorted((root/'input'/bench).glob('map_*')):
    m=f.name;graph=v.Graph.from_spec(v.io.load_graph(f));spec=read(f/'graph.json')
    props=v.io.load_ground_truth_conditions(f)
    images=read(f/'edge_images.json')
    if not result.get('graph'):
        result['graph']=spec
        result['images']=images
        result['truth']={e:{k:t[k] for k in a.BENCH_FIELDS[bench]} for e,t in read(f/'edge_conditions_ground_truth.json').items()}
    assert result['graph']['nodes']==spec['nodes'] and spec['edges']==result['graph']['edges']
    assert images==result['images']
    observed={n:a.load_edge_properties(root/('output-'+n)/bench/m/'edge_properties.jsonl') for n in models}
    out={}
    for k,gt in sorted(read(f/'routes_ground_truth.json').items()):
        p=v.load_persona(f,k);gold=p.routing_request
        if k not in result['people']:result['people'][k]={'name':read(f/'personas'/(k+'.json'))['name'],'request':p.query_text}
        ref=ev.optimal(graph,gold,props)
        out[k]={}
        for n in ['reference','time']+models:
            req=gold if n=='reference' else gold.model_copy(update={'hard_constraints':[],'soft_preferences':[]}) if n=='time' else RoutingRequest.model_validate(read(root/('output-'+n)/bench/m/k/'routing_request.json'))
            path=v._v5_dijkstra(graph,req,observed.get(n,props))
            if not path['path_edges']:path['explanation']='No feasible route under constraints.'
            r=ev.measure(graph,gold,props,ref,path)
            exact[n]+=int(path['path_edges']==ref['path_edges'])
            out[k][n]={'path':path['path_edges'],'status':r['status'],'best':r['reference_cost'],'excess':r['excess_pct'],'fails':r.get('violating_edges',[])}
    result['trips'][m]={'start':gold.start,'goal':gold.goal,'routes':out}
print(exact)
assert [exact[k] for k in models]==[62,57,49,72]
dest=here/'kypseli.json'
text=json.dumps(result,separators=(',',':'),sort_keys=True,allow_nan=False)
if '--check' in sys.argv:assert dest.read_text()==text
else:dest.write_text(text)

