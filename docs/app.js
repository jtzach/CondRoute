const $=id=>document.getElementById(id);
const names={time:"Travel time only",reference:"Reference observations",astra:"GPT-6.3 Astra",gpt5:"GPT-5",mini:"GPT-5-mini",gemma:"Gemma 3 4B",hog_svm:"HOG + HSV / SVM",clip:"CLIP + logistic",segformer_b0:"SegFormer-B0","gpt-5":"GPT-5","gpt-5-mini":"GPT-5-mini","qwen3-vl-235b":"Qwen3-VL-235B","gemma3-4b-fbf":"Gemma 3 4B (FBF)"};
const sourceLabels={Seoul:'Seoul · accessibility',SANPO:'SANPO · visual comfort',WalkScapes:'WalkScapes · Poland',Kypseli:'Kypseli · Athens'};
const note={Seoul:'Sidewalk measurements from Seoul, assigned to synthetic streets. Compare the fastest path with a width-constrained walk.',SANPO:'Real walking footage with human-drawn masks, assigned to synthetic street segments. Pick a preference to see the trade-off.',WalkScapes:'Polish street photographs with human-refined masks, assigned to synthetic streets. The same ten maps support a second visual test.',Kypseli:'Ten trips on a mapped network in Athens. These are stored results from the original study, scored against spatial priors.'};
const alerts={optimal:'Reference optimum',costlier:'Feasible, with extra cost',constraint_violation:'Requirement violated',false_no_route:'Feasible route missed',correct_no_route:'Correctly reports no route',missing:'Incomplete image records'};
const opt=(id,items,val)=>{$(id).replaceChildren(...Object.entries(items).map(([v,t])=>new Option(t,v)));if(val&&val in items)$(id).value=val;};
const kv=(entries,f)=>Object.fromEntries(entries.map(f));
const get=id=>$(id).value;
let s,m,k,a,w,g,ky,edge,active,fast,ref,changes={},zoom=1,coords={};
function source(){
  s=get('source');ky=s==='Kypseli';
  opt('map',kv(Object.keys(d.maps),v=>[v,(ky?'Trip ':'Map ')+v.slice(-2)]),s==='Seoul'?'map_06':ky?'map_02':'map_03');
  const people=ky?d.ky.people:d.people;
  opt('profile',kv(Object.keys(people).filter(v=>ky||v[0]===(s==='Seoul'?'A':'C')),v=>[v,v+' · '+people[v].name]));
  const avail=ky?Object.keys(d.ky.trips.map_01.routes.P01):['time',...Object.keys(Object.values(d.evidence[s])[0].flags)];
  opt('model',Object.fromEntries(Object.entries(names).filter(([v])=>avail.includes(v))),ky?'qwen3-vl-235b':s==='Seoul'?'time':'astra');
  $('weight').hidden=ky;$('subtitle').textContent=note[s];
  $('mapLabel').firstElementChild.textContent=ky?'Trip':'Map';
  change();
}
function change(){
  m=get('map');k=get('profile');a=get('model');
  g=ky?{...d.ky.trips[m],graph:d.ky.graph}:d.maps[m];
  opt('edge',kv(g.graph.edges,e=>[e.id,e.id+'  ·  '+e.src+' to '+e.dst]));
  changes={};zoom=1;edge=null;draw();
}
function dur(p){return p.length?p.reduce((total,x)=>total+g.graph.edges.find(e=>e.id===x).duration_min,0).toFixed(1):'—'}
function draw(){
  w=Number(get('penalty'));$('lambda').textContent=w.toFixed(2);
  active=evaluate(d,s,m,k,a,w,changes);fast=evaluate(d,s,m,k,'time',w);ref=evaluate(d,s,m,k,'reference',w);
  if(!edge)edge=active.fails[0]||fast.fails[0]||fast.path.find(e=>!ref.path.includes(e))||active.path[0]||ref.path[0]||g.graph.edges[0].id;
  $('edge').value=edge;
  $('location').textContent=(ky?'KYPSELI  ·  TRIP ':'SYNTHETIC MAP ')+m.slice(-2);
  $('trip').textContent=g.start+'  →  '+g.goal;
  $('mapnote').textContent=g.graph.nodes.length+' nodes · '+g.graph.edges.length+' segments · Select a segment to inspect it.';
  const human=(ky?d.ky.people:d.people)[k];
  $('pname').textContent=k+'  /  '+human.name.toUpperCase();$('request').textContent='“'+human.request+'”';
  $('verdict').textContent=alerts[active.status]+(Object.keys(changes).length?' · Edited':'');
  $('stats').textContent=active.fails.length?('Failed on '+active.fails.join(', ')+'. '+(ref.path.length?'A feasible path takes '+dur(ref.path)+' minutes.':'No reference path meets all requirements.')):active.status==='missing'?'A required record was unavailable after retries. This is a pipeline failure.':active.path.length?dur(active.path)+' minutes · '+active.path.length+' segments · '+active.excess.toFixed(1)+'% excess cost':(ref.path.length?'A reference path takes '+dur(ref.path)+' minutes.':'No path meets all requirements.');
  const efficiency=r=>r.status==='correct_no_route'||r.status==='optimal'?100:r.status==='costlier'?100/(1+r.excess/100):0;
  $('comparison').innerHTML=[['Selected',active],['Reference',ref],['Fastest',fast]].map(([label,r])=>'<tr><td>'+label+'</td><td>'+dur(r.path)+'</td><td>'+(r.excess==null?(r.fails.length?'Infeasible':'—'):r.excess.toFixed(1)+'%')+'</td><td>'+efficiency(r).toFixed(1)+'%</td></tr>').join('');
  $('explain').textContent='Efficiency divides the best feasible cost by the returned cost. A correct no-route answer earns 100%. Invalid decisions earn zero. Excess cost applies only to feasible walks. '+(ky?'The original weights are fixed.':'The penalty applies to time spent on less preferred segments.');
  mapDraw();details();
}
function mapDraw(){
  const nodes=g.graph.nodes,edges=g.graph.edges;
  let xx=nodes.map(n=>n.x),yy=nodes.map(n=>n.y),xmin=Math.min(...xx),xmax=Math.max(...xx),ymin=Math.min(...yy),ymax=Math.max(...yy);
  coords=kv(nodes,n=>[n.id,[50+565*(n.x-xmin)/(xmax-xmin),45+352*(ymax-n.y)/(ymax-ymin)]]);
  const xy=e=>[...coords[e.src],...coords[e.dst]];
  const line=(e,c,z,extra='')=>{let [x,y,X,Y]=xy(e);return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+z+'" stroke-linecap="round" '+extra+'/>'};
  let svg=edges.map(e=>line(e,'#b7c9c7',ky?1.9:2.6)).join('');
  const chosen=edges.find(e=>e.id===edge);
  svg+=line(chosen,'#f3c45f',18,'opacity=".65"');
  for(const [path,c,z,ex] of [[ref.path,'#13877b',ky?9:12,''],[active.path,'#fff',ky?6:8,''],[active.path,'#d85016',ky?4:5,''],[fast.path,'#304d82',2.7,'stroke-dasharray="3,7"']]){
    svg+=edges.filter(e=>path.includes(e.id)).map(e=>line(e,c,z,ex)).join('');
  }
  for(const n of nodes){
    const [x,y]=coords[n.id],main=n.id===g.start||n.id===g.goal;
    svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(main?13:ky?2.9:5.1)+'" fill="'+(main?'#102f33':'white')+'" stroke="'+(main?'white':'#547370')+'" stroke-width="'+(main?2.8:1.55)+'"/>';
    if(main)svg+='<text x="'+x+'" y="'+(y+4.4)+'" style="fill:white" text-anchor="middle">'+(n.id===g.start?'S':'G')+'</text>';
    else if(!ky)svg+='<text x="'+(x+6)+'" y="'+(y-8)+'" style="paint-order:stroke;stroke:#f5f8f6;stroke-width:3">'+n.id+'</text>';
  }
  const [x,y,X,Y]=xy(chosen),xc=(x+X)/2,yc=(y+Y)/2;
  svg+='<g pointer-events="none"><rect x="'+(xc-20)+'" y="'+(yc-10)+'" rx="4" width="40" height="21" fill="#ffd47f"/><text x="'+xc+'" y="'+(yc+5)+'" text-anchor="middle">'+edge+'</text></g>';
  svg+=edges.map(e=>line(e,'transparent',16,'class="hit" data-id="'+e.id+'"')).join('');
  $('plot').innerHTML=svg;
  $('plot').querySelectorAll('.hit').forEach(el=>{el.onclick=()=>{edge=el.dataset.id;draw()}});
  const vw=680/zoom,vh=440/zoom;
  $('plot').setAttribute('viewBox',[Math.max(0,Math.min(680-vw,xc-vw/2)),Math.max(0,Math.min(440-vh,yc-vh/2)),vw,vh].join(' '));
}
function details(){
  const e=g.graph.edges.find(f=>f.id===edge);
  $('seg').textContent=edge+' · '+e.duration_min.toFixed(1)+' minutes';
  const panel=$('details');
  if(ky){
    const z=d.ky.truth[edge];
    panel.innerHTML='<div><p class="metric">Spatial priors</p><p>Image anchors · '+(d.ky.images[edge].join(', ')||'None')+'</p><p class="note">These attributes came from the original benchmark. The external photograph datasets do not validate them.</p></div><div>'+Object.entries(z).map(([l,x])=>'<div class="field"><span>'+l.replaceAll('_',' ')+'</span><b>'+x+'</b></div>').join('')+'</div>';return;
  }
  const id=d.assigned[s][m][edge],v=d.evidence[s][id],raw=v.ref;
  const labels=s==='Seoul'?['Width ≥ 1.5 m','Width ≥ 2 m','Running slope ≤ 3°','Cross slope ≤ 2°','Pavement grade A']:['Greenery ≥ 15%','Vehicles ≥ 1%','People ≥ 1%'];
  const actual=s==='Seoul'?raw[0]+' m wide · '+raw[1]+'° along · '+raw[2]+'° across · Grade '+raw[3]:raw.map((v,j)=>v.toFixed(2)+'% '+['greenery','vehicles','people'][j]).join(' · ');
  const truth=v.flags.reference,bits=changes[edge]??v.flags[a];
  const edit=a!=='time'&&a!=='reference'&&bits!=null;
  panel.innerHTML='<div>'+(v.photo?'<img alt="Photograph assigned to '+edge+'" src="'+encodeURI(v.photo)+'">':'<p class="metric">'+(s==='Seoul'?'Field measurements':'Annotated image area')+'</p>')+'<p class="note">'+actual+'</p><p class="note">'+s+' · '+id+'</p></div><div><div class="field"><b>Observation</b><span></span><b>Reference</b>'+(edit?'<b>Model</b>':'')+'</div>'+labels.map((l,i)=>'<div class="field"><span>'+l+'</span><b>'+(truth[i]==='1'?'Yes':'No')+'</b>'+(edit?'<button aria-label="Toggle '+l+'" data-toggle="'+i+'" class="'+(bits[i]===truth[i]?'ok':'bad')+'">'+(bits[i]==='1'?'Yes':'No')+'</button>':'')+'</div>').join('')+'<p class="note">'+(edit?'Toggle an estimate to recompute the route. Edits are local and temporary.':bits==null&&a!=='time'?'No complete prediction for this segment.':'Select a visual model above to test a different observation.')+'</p></div>';
  panel.querySelectorAll('button').forEach(el=>el.onclick=()=>{let index=+el.dataset.toggle,b=bits.split('');b[index]=b[index]==='1'?'0':'1';if(s==='Seoul'&&index===1&&b[1]==='1')b[0]='1';if(s==='Seoul'&&index===0&&b[0]==='0')b[1]='0';changes[edge]=b.join('');if(changes[edge]===v.flags[a])delete changes[edge];draw();panel.querySelector('[data-toggle="'+index+'"]').focus({preventScroll:true})});
}
opt('source',sourceLabels,'Seoul');source();
$('source').onchange=source;
for(const id of ['map','profile','model'])$(id).onchange=change;
$('edge').onchange=()=>{edge=get('edge');draw()};
$('penalty').oninput=draw;
$('reset').onclick=()=>{$('source').value='Seoul';$('penalty').value='.5';source()};
$('plus').onclick=()=>{zoom=Math.min(3,zoom*1.35);mapDraw()};
$('minus').onclick=()=>{zoom=Math.max(1,zoom/1.35);mapDraw()};
$('fit').onclick=()=>{zoom=1;mapDraw()};
$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();

