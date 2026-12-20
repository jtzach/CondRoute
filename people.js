'use strict';
const q=new URLSearchParams(location.search);
const first=location.hash.slice(1);
let set=Object.hasOwn(sourceLabels,q.get('source'))?q.get('source'):first.startsWith('C')?'SANPO':first.startsWith('P')?'Kypseli':'Seoul';
const marks={optimal:'✓',correct_no_route:'∅',costlier:'+',constraint_violation:'!',false_no_route:'×',missing:'?'};
const sets={Seoul:['Seoul','A1 – A5','astra','The first draw assigns 336 of 514 Seoul photographs to ten synthetic maps. Width and slope are measured. Grade A denotes the best pavement class.'],SANPO:['SANPO-Real','C1 – C5','astra','The ten synthetic maps use 336 frames from real walks, each with a hand-labeled mask. Percentages describe the share of the image covered by vegetation, vehicles or people.'],WalkScapes:['WalkScapes (Poland)','C1 – C5','segformer_b0','These five visual requests use Polish photographs with human-refined masks. Percentages describe visible image area. The first draw uses 336 of the 405 photographs.'],Kypseli:['Kypseli (Athens)','P01 – P10','qwen3-vl-235b','Ten profiles and ten trips give 100 tasks on the mapped network. Numbers in parentheses are preference weights. Spatial priors provide the reference attributes.']};
const go=(person,method,map,time=false)=>'index.html?'+query({source:set,profile:person,method,map,show:time?'time':'time,'+person});
function cards(){
 const model=$('pickModel').value;
 const block=(p,method)=>{
   let right=0;
   const body=Object.keys(d.maps).map(m=>{
    const route=evaluate(d,set,m,p,method);
    if(['optimal','correct_no_route'].includes(route.status))right++;
    const key=method==='time'?'Dijkstra':names[model],desc=key+' · '+p+' · '+m.replace('_',' ')+' · '+alerts[route.status];
    return '<a class="'+route.status+'" aria-label="'+desc+'" title="'+desc+'" href="'+go(p,model,m,method==='time')+'"><small>'+m.slice(-2)+'</small>'+marks[route.status]+'</a>';
   }).join('');
   return '<div class="tripline"><span>'+(method==='time'?'Time only':'Persona')+' <strong>'+right+'/10</strong></span><div class="plays">'+body+'</div></div>';
 };
 $('cards').innerHTML=Object.entries(peopleFor(set)).map(([id,p],i)=>{
    const plan=explain(p);
    let list=Object.keys(d.maps);
    let diff=list.find(m=>{const a=evaluate(d,set,m,id,'reference'),b=evaluate(d,set,m,id,'time');return a.path.length&&a.path.join()!=b.path.join()})||list[0];
    if(id==='A1')diff='map_06';
    return '<article id="'+id+'" class="profile"><div><div class="title"><b style="background:'+personColor[i]+'">'+id+'</b><h2>'+p.name+'</h2></div><blockquote>“'+p.request+'”</blockquote><div class="rule"><b>Requires</b><span>'+(plan.must.join(' · ')||'No hard conditions')+'</span></div><div class="rule"><b>Prefers</b><span>'+plan.prefer.join(' · ')+'</span></div></div><div><div class="metric">'+names[model]+' · '+(set==='Kypseli'?'fixed weights':'weight 0.50')+'</div>'+block(id,'time')+block(id,model)+'<div class="cta"><a href="'+go(id,model,diff)+'">Compare on '+(set==='Kypseli'?'trip ':'map ')+diff.slice(-2)+' →</a><a href="results.html?'+query({source:set,profile:id,method:model,map:diff})+'">All methods →</a></div></div></article>'
 }).join('');
}
function chooseSet(next,requested){
 set=next;
 $('tabs').innerHTML=Object.entries(sets).map(([k,v])=>'<button aria-pressed="'+(set===k)+'" data-source="'+k+'">'+v[0]+' <span>'+v[1]+'</span></button>').join('');
 $('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{chooseSet(b.dataset.source);sync()});
 $('guideNote').textContent=sets[set][3];
 const options=modelsFor(set);
 opt($('pickModel'),options,Object.hasOwn(options,requested)?requested:sets[set][2]);
 cards();
}
function sync(){try{history.replaceState(null,'','?'+query({source:set,method:$('pickModel').value}))}catch{}}
chooseSet(set,q.get('method'));$('pickModel').onchange=()=>{cards();sync()};
if(first&&Object.hasOwn(peopleFor(set),first))requestAnimationFrame(()=>$(first).scrollIntoView());

