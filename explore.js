'use strict';
const param=new URLSearchParams(location.search);
const color={time:'#334f74'},lineWidth=680, lineHeight=400;
const escapes=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let s,m,people,k,method,g,ky,rows,weights,edge,changes={},zoom=1,selected=new Set();
const keys=()=>Object.keys(people),order=()=>['time',...keys()];
const label=id=>id==='time'?'Dijkstra · time only':id+' · '+people[id].name;
const duration=path=>path.length?pretty(path.reduce((t,e)=>t+weights[e].duration_min,0)):'—';
// For a feasible path, 1 + excess/100 is returned cost / optimum.
function efficiency(route){
  if(route.status==='optimal'||route.status==='correct_no_route')return '100%';
  if(route.status!=='costlier')return '0%';
  const score=10000/(100+route.excess);
  return score>=99.995?'&lt;100%':score.toFixed(score>=99.95?2:1)+'%';
}
const tidy=id=>id==='time'?'Dijkstra':id;
const direct=()=>({source:s,map:m,profile:k,method:method});
const toResults=()=> 'results.html?'+query(direct());
function source(preset=false){
  s=$('source').value;ky=s==='Kypseli';people=peopleFor(s);
  keys().forEach((id,i)=>color[id]=personColor[i]);
  $('mapLabel').textContent=ky?'Trip':'Map';
  const base=ky?'map_04':s==='Seoul'?'map_06':'map_03';
  opt($('map'),Object.fromEntries(Object.keys(d.maps).map(x=>[x,(ky?'Trip ':'Map ')+x.slice(-2)])),preset&&Object.hasOwn(d.maps,param.get('map'))?param.get('map'):base);
  const mm=modelsFor(s),asked=param.get('method');
  opt($('model'),mm,preset&&Object.hasOwn(mm,asked)?asked:'reference');
  k=preset&&Object.hasOwn(people,param.get('profile'))?param.get('profile'):(ky?'P02':s==='SANPO'?'C4':keys()[0]);
  selected=new Set(['time',k,k===keys()[2]?keys()[1]:keys()[2]]);
  if(preset&&param.has('show')){
    const checked=param.get('show').split(',').filter(x=>order().includes(x));
    if(checked.length)selected=new Set(checked);
  }
  document.querySelectorAll('[data-track]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.track===s)));
  $('weight').hidden=ky;$('subtitle').textContent=note[s];
  if(preset&&['0','0.25','0.5','1'].includes(param.get('weight')))$('penalty').value=param.get('weight');
  if(preset&&asked==='time')selected=new Set(['time']);
  refresh(preset?param.get('edge'):null);
}
function refresh(startEdge=null){
  m=$('map').value;method=$('model').value;
  g=ky?{...d.ky.trips[m],graph:d.ky.graph}:d.maps[m];
  weights=Object.fromEntries(g.graph.edges.map(e=>[e.id,e]));
  edge=Object.hasOwn(weights,startEdge)?startEdge:null;
  opt($('edge'),Object.fromEntries(g.graph.edges.map(e=>[e.id,e.id+' · '+e.src+' → '+e.dst])),edge);
  changes={};zoom=1;draw();
}
function sync(){
  const url=location.pathname+'?'+query({...direct(),edge,show:[...selected].join(','),weight:$('penalty').value})+location.hash;
  try{history.replaceState(null,'',url)}catch{}
}
function choose(person){
  if(person!=='time'){k=person;edge=null;zoom=1}
  selected.add(person);draw();
}
function draw(){
  const w=+$('penalty').value;
  rows={time:evaluate(d,s,m,k,'time',w)};
  for(let id of keys())rows[id]=evaluate(d,s,m,id,method,w,changes);
  const active=rows[k],fast=rows.time,person=people[k],plans=explain(person);
  if(!edge)edge=active.fails[0]||fast.fails[0]||fast.path.find(e=>!active.path.includes(e))||active.path[0]||fast.path[0]||g.graph.edges[0].id;
  $('location').textContent=(ky?'Kypseli trip ':'Synthetic map ')+m.slice(-2);
  $('trip').textContent=g.start+' → '+g.goal;
  $('choices').innerHTML=order().map(id=>{
    const route=rows[id];
    let detail=alerts[route.status]||route.status;
    if(route.status==='costlier')detail='+'+pretty(route.excess)+'% cost';
    const title=id==='time'?'Dijkstra · time only <small>(vs '+k+')</small>':people[id].name;
    return '<div class="choice '+(id===k?'focus':'')+'" style="--clr:'+color[id]+'"><label class="tick"><input type="checkbox" aria-label="Show '+label(id)+'" data-pick="'+id+'" '+(selected.has(id)?'checked':'')+'></label><button class="selectPerson" data-role="'+id+'" aria-pressed="'+(k===id)+'"><span class="pTitle">'+(id==='time'?'<b>↗</b>':'<b>'+id+'</b>')+title+'</span><span class="duration">'+duration(route.path)+'</span><span class="state '+route.status+'">'+detail+'</span><span class="route-eff" aria-label="Route efficiency '+efficiency(route)+'">'+efficiency(route)+'</span></button></div>';
  }).join('');
  $('choices').querySelectorAll('input').forEach(el=>el.onchange=()=>{
    if(el.checked)selected.add(el.dataset.pick);else selected.delete(el.dataset.pick);
    mapDraw();strip();sync();
  });
  $('choices').querySelectorAll('button').forEach(el=>el.onclick=()=>{
    if(el.dataset.role==='time'){
      selected=new Set(['time']);mapDraw();strip();sync();
      $('choices').querySelectorAll('input').forEach(box=>box.checked=box.dataset.pick==='time');
      $('verdict').textContent=judgement(k,fast,true);
      $('pname').textContent='Time only · checked for '+k;
      return;
    }
    const id=el.dataset.role;choose(id);
    $('choices').querySelector('[data-role="'+id+'"]').focus({preventScroll:true});
  });
  $('pname').textContent=k+' / '+person.name+(Object.keys(changes).length?' · Edited estimates':'');
  $('request').textContent='“'+person.request+'”';
  $('verdict').textContent=selected.size===1&&selected.has('time')?judgement(k,fast,true):judgement(k,active,false);
  $('rules').innerHTML='<p><b>Requires</b> '+(plans.must.join(' and ')||'No hard conditions')+'</p><p><b>Prefers</b> '+plans.prefer.join(' · ')+'</p>';
  $('toResults').href=toResults();$('profileLink').href='personas.html?'+query({source:s,method})+'#'+k;
  if(ky)$('rules').innerHTML='<p><b>Requires</b> '+(plans.must.join(' and ')||'No hard conditions')+'</p>';
  $('mapnote').textContent=g.graph.nodes.length+' nodes · '+g.graph.edges.length+' segments · Select a street';
  mapDraw();inspect();sync();
}
function judgement(id,r,time){
  const before=time?'For '+id+', the '+duration(r.path)+' min fastest walk ':'';
  if(r.fails.length)return (time?before+'fails':'The route fails')+' on '+r.fails.join(', ')+'. '+(r.ref.length?'The reference walk takes '+duration(r.ref)+' min.':'No reference walk meets all requirements.');
  if(r.status==='missing')return 'A required prediction is missing. This map cannot be evaluated for this model.';
  if(!r.path.length)return r.ref.length?'The model misses a feasible walk of '+duration(r.ref)+' min.':'No path satisfies every requirement. Reporting no route is correct.';
  if(time)return before+(r.status==='optimal'?'also has the best preference cost.':'costs '+pretty(r.excess)+'% more than the optimum after penalties.');
  const delta=Number(duration(r.path))-Number(duration(rows.time.path));
  let difference=delta>.049?pretty(delta)+' min longer than the fastest walk. ':'As quick as the time-only walk. ';
  return difference+(r.status==='optimal'?'Lowest feasible cost.':'Feasible, '+pretty(r.excess)+'% above the lowest cost.')+(rows.time.fails.length?' Time alone violates '+id+' on '+rows.time.fails.join(', ')+'.':'');
}
function mapDraw(){
  const {nodes,edges}=g.graph;
  const ids=order().filter(i=>selected.has(i));
  $('legend').innerHTML=ids.length?ids.map(i=>'<span class="legendKey">'+dot(color[i],tidy(i))+(rows[i].path.length?'':' · —')+'</span>').join(''):'Select a route to display';
  const xs=nodes.map(n=>n.x),ys=nodes.map(n=>n.y),lo=Math.min(...xs),hi=Math.max(...ys);
  const xy=Object.fromEntries(nodes.map(n=>[n.id,[46+570*(n.x-lo)/(Math.max(...xs)-lo),33+334*(hi-n.y)/(hi-Math.min(...ys))]]));
  const line=(e,c,width,offset=0,attrs='')=>{
    let [x,y]=xy[e.src],[a,b]=xy[e.dst],l=Math.hypot(a-x,b-y)||1,ox=offset*(b-y)/l,oy=-offset*(a-x)/l;
    return '<line x1="'+(x+ox)+'" y1="'+(y+oy)+'" x2="'+(a+ox)+'" y2="'+(b+oy)+'" stroke="'+c+'" stroke-width="'+width+'" stroke-linecap="round" '+attrs+'/>';
  };
  let svg=edges.map(e=>line(e,'#b8ccc7',ky?1.8:2.4)).join('');
  svg+=line(weights[edge],'#ffd472',ky?12:19,0,'opacity=".84"');
  for(const e of edges){
    const traces=ids.filter(i=>rows[i].path.includes(e.id));
    if(!traces.length)continue;
    const step=Math.min(ky?4.8:6.7,(ky?12:19)/traces.length);
    traces.forEach((v,i)=>{svg+=line(e,color[v],step*.86,step*(i-(traces.length-1)/2),v==='time'?'stroke-dasharray="7 6"':'')});
  }
  for(const n of nodes){
    const [x,y]=xy[n.id],main=n.id===g.start||n.id===g.goal;
    svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(main?14:ky?2.45:5.2)+'" fill="'+(main?'#102f33':'white')+'" stroke="'+(main?'#fff':'#547370')+'" stroke-width="'+(main?3:1.55)+'"/>';
    if(main)svg+='<text x="'+x+'" y="'+(y+4.4)+'" style="fill:white" text-anchor="middle">'+(n.id===g.start?'S':'G')+'</text>';
    else if(!ky)svg+='<text x="'+(x+6)+'" y="'+(y-8)+'" style="paint-order:stroke;stroke:#f5f8f6;stroke-width:3">'+n.id+'</text>';
  }
  const [x,y]=xy[weights[edge].src],[X,Y]=xy[weights[edge].dst],xc=(x+X)/2,yc=(y+Y)/2;
  svg+='<g pointer-events="none"><rect x="'+(xc-20)+'" y="'+(yc-10)+'" rx="5" width="40" height="21" fill="#ffce6b"/><text x="'+xc+'" y="'+(yc+5)+'" text-anchor="middle">'+edge+'</text></g>';
  svg+=edges.map(e=>line(e,'transparent',ky?9:15,0,'class="hit" data-id="'+e.id+'"')).join('');
  $('plot').innerHTML=svg;
  $('plot').querySelectorAll('.hit').forEach(el=>{el.onclick=()=>pickEdge(el.dataset.id)});
  const vw=lineWidth/zoom,vh=lineHeight/zoom;
  $('plot').setAttribute('viewBox',[Math.max(0,Math.min(lineWidth-vw,xc-vw/2)),Math.max(0,Math.min(lineHeight-vh,yc-vh/2)),vw,vh].join(' '));
}
function pickEdge(id){edge=id;mapDraw();inspect();sync()}
const photosFor=id=>ky?d.ky.images[id]:[d.assigned[s][m][id]];
function strip(){
  const list=[...new Set([edge,...rows[k].path,...rows.time.path,...Object.keys(weights)])].slice(0,5);
  const html=list.map(e=>{
    const title=photosFor(e)[0],visible=!ky||d.kyPics;
    return '<button class="pic '+(e===edge?'chosen':'')+'" title="Inspect '+e+'" data-seg="'+e+'">'+(visible?'<img alt="Street view for '+e+'">':'<span class="anchor">'+title+'</span>')+'<span class="photolabel">'+e+'</span></button>';
  }).join('');
  $('strip').innerHTML=html;
  $('strip').querySelectorAll('button').forEach(b=>{
    const el=b.querySelector('img');if(el)condImage(el,s,photosFor(b.dataset.seg)[0]);
    b.onclick=()=>{pickEdge(b.dataset.seg);$('inspect').scrollIntoView({block:'start'})};
  });
}
function inspect(){
  strip();$('edge').value=edge;
  const e=weights[edge],panel=$('details'),id=photosFor(edge)[0];
  $('seg').textContent=edge+' · '+e.src+' → '+e.dst+' · '+pretty(e.duration_min)+' min';
  const ids=order().filter(key=>rows[key].path.includes(edge));
  let chips='<div class="chips">'+(ids.map(h=>'<span>'+dot(color[h],tidy(h))+'</span>').join('')||'No listed route uses this street.')+'</div>';
  const images=photosFor(edge).map(i=>'<button class="preview" title="Enlarge photograph"><img alt="Street photograph for '+edge+'" data-photoid="'+escapes(i)+'"><span>Enlarge ↗</span></button>').join('');
  if(ky){
    const attrs=d.ky.truth[edge];
    panel.innerHTML='<div>'+(d.kyPics?images:'')+'<h3>Kypseli · Mapillary image IDs</h3><p>'+photosFor(edge).join(' · ')+'</p><p>The 36 Mapillary observations are reused across 153 segments. Spatial priors determine the reference attributes.'+(d.kyPics?'':' Individual photographer links are missing from the archive, so this public view shows their IDs.')+'</p>'+chips+'</div><div class="kytruth">'+Object.entries(attrs).map(([field,value])=>'<div class="field"><span>'+field.replaceAll('_',' ')+'</span><strong>'+String(value).replaceAll('_',' ')+'</strong></div>').join('')+'</div>';
  }else{
    const v=d.evidence[s][id],raw=v.ref,truth=v.flags.reference,bits=changes[edge]??v.flags[method],isRef=method==='reference',editable=!isRef&&bits!=null;
    const labels=s==='Seoul'?['Width ≥ 1.5 m','Width ≥ 2 m','Running slope ≤ 3°','Cross slope ≤ 2°','Pavement grade A']:['Greenery ≥ 15%','Vehicles ≥ 1%','People ≥ 1%'];
    const values=s==='Seoul'?[raw[0]+' m',raw[0]+' m',raw[1]+'°',raw[2]+'°',raw[3]]:raw.map(x=>pretty(x,2)+'%');
    const name=s==='SANPO'?'Frame '+id.split('/').pop().split('.')[0]:id;
    const credit=s==='Seoul'?'Lieu et al. · CC0':s==='WalkScapes'?'© 2026 Chabros et al. · CC BY-NC 4.0':'Waghmare et al. · CC BY 4.0';
    const link=s==='Seoul'?'seoul/index.html#'+id:'photos.html?'+query({source:s,id});
    const note=method.startsWith('measured')?'Width and slopes are measured. '+(method==='measured'?'Pavement is fixed at A.':'Only the pavement grade is predicted.'):'';
    panel.innerHTML='<div>'+images+'<div class="byline"><a href="'+link+'">'+s+' · '+name+' ↗</a><a href="photos.html#credits">'+credit+'</a></div></div><div><h3>Which routes use this street?</h3>'+chips+'<table class="fields"><thead><tr><th>Condition</th><th>Observed</th><th>Reference</th>'+(isRef?'':'<th>Input</th>')+'</tr></thead><tbody>'+labels.map((l,i)=>{
      const fixed=method.startsWith('measured')&&(i<4||method==='measured');
      const value=bits==null?'—':bits[i]==='1'?'Yes':'No';
      const cell=editable&&!fixed?'<button aria-label="Toggle '+l+'" data-toggle="'+i+'" class="'+(bits[i]===truth[i]?'ok':'bad')+'">'+value+'</button>':value;
      return '<tr><td>'+l+'</td><td>'+values[i]+'</td><td>'+(truth[i]==='1'?'Yes':'No')+'</td>'+(isRef?'':'<td>'+cell+'</td>')+'</tr>'}).join('')+'</tbody></table><p class="hint">'+note+' '+(isRef?'Choose a model above to compare its predictions with the reference.':bits==null?'The model returned no complete prediction.':method==='measured'?'':'Toggle an input to recalculate every persona’s path. These edits are temporary.')+'</p>'+(Object.keys(changes).length?'<button id="undo" class="outline">Restore original estimates</button>':'')+'</div>';
    panel.querySelectorAll('[data-toggle]').forEach(el=>el.onclick=()=>{
      let i=+el.dataset.toggle,b=bits.split('');b[i]=b[i]==='1'?'0':'1';
      if(s==='Seoul'&&i===1&&b[1]==='1')b[0]='1';
      if(s==='Seoul'&&i===0&&b[0]==='0')b[1]='0';
      changes[edge]=b.join('');if(changes[edge]===v.flags[method])delete changes[edge];
      draw();panel.querySelector('[data-toggle="'+i+'"]').focus({preventScroll:true});
    });
    if($('undo'))$('undo').onclick=()=>{changes={};draw()};
  }
  panel.querySelectorAll('img[data-photoid]').forEach(img=>{
    condImage(img,s,img.dataset.photoid);
    img.parentNode.onclick=()=>{condImage($('large'),s,img.dataset.photoid);$('large').alt=img.alt;$('caption').textContent=s+' · '+edge+' · '+img.dataset.photoid;$('light').showModal()};
  });
}
opt($('source'),sourceLabels,param.get('source')||'Seoul');source(true);
$('source').onchange=()=>source();
document.querySelectorAll('[data-track]').forEach(btn=>btn.addEventListener('click',()=>{
  if(btn.dataset.track===s)return;
  $('source').value=btn.dataset.track;
  source();
}));
for(let id of ['map','model'])$(id).onchange=()=>refresh();
$('penalty').onchange=()=>draw();
$('all').onclick=()=>{selected=new Set(order());draw()};
$('pair').onclick=()=>{selected=new Set(['time',k]);draw()};
$('edge').onchange=()=>pickEdge($('edge').value);
for(let [id,by] of [['next',1],['prev',-1]])$(id).onclick=()=>{const a=Object.keys(weights);pickEdge(a[(a.indexOf(edge)+by+a.length)%a.length])};
$('reset').onclick=()=>{$('source').value='Seoul';$('penalty').value='0.5';source()};
$('plus').onclick=()=>{zoom=Math.min(3.2,zoom*1.35);mapDraw()};
$('minus').onclick=()=>{zoom=Math.max(1,zoom/1.35);mapDraw()};
$('fit').onclick=()=>{zoom=1;mapDraw()};
$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();
$('lightClose').onclick=()=>$('light').close();
for(let box of document.querySelectorAll('dialog'))box.onclick=e=>{if(e.target===box)box.close()};

