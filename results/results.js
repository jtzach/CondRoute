(() => {
'use strict';
const area=document.getElementById('results'), d=window.CondRouteResults;
// Append route efficiency to both the displayed data and the CSV downloads.
// The published means are computed per planned decision before averaging.
for(const [key,values] of Object.entries(window.CondRouteEfficiency)){
 const [header,...records]=d.cols[key];
 if(records.length!==values.length)throw Error('Mismatched results for '+key);
 if(key==='intervals')header.push('difference_pp','low_pp','high_pp');
 else header.push('efficiency_pct');
 records.forEach((row,i)=>row.push(...(key==='intervals'?values[i]:[values[i]])));
}
const [routeKeys,...decisions]=d.cols.routes;
routeKeys.push('efficiency_pct');
for(const r of decisions){
 const event=r[routeKeys.indexOf('outcome')],excess=r[routeKeys.indexOf('excess')];
 const value=event==='optimal'||event==='correct_empty'?100:event==='costlier'?10000/(100+excess):0;
 r.push(Number(value.toFixed(5)));
}
const tabs=Object.fromEntries(Object.entries(d.cols).map(([k,[headers,...rows]])=>[k,rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]])))]));
const trackNames={Seoul:'Seoul',SANPO:'SANPO-Real',WalkScapes:'WalkScapes (Poland)',Kypseli:'Kypseli (Athens)'};
const views={
 SANPO:['Visual comfort','336 frames from 40 recordings with hand-drawn masks.','astra'],
 WalkScapes:['Visual comfort','405 Polish street scenes with human-refined masks.','segformer_b0'],
 Seoul:['Accessibility','514 sidewalk observations with field measurements and pavement grades.','astra'],
 Kypseli:['Mapped network','36 Mapillary images on a pedestrian network. Spatial priors provide the reference attributes.','qwen3-vl-235b']
};
const labels={time:'Dijkstra · time only',reference:'Reference inputs',astra:'GPT-6.3 Astra',mini:'GPT-5-mini',gpt5:'GPT-5',gemma:'Gemma 3 4B',hog_svm:'HOG + HSV / SVM',clip:'CLIP + logistic',segformer_b0:'SegFormer-B0',hog_transfer:'SVM from Poland',excess_rgb:'RGB rule · C1 only',segformer_jpeg:'SegFormer · JPEG',segformer_motor:'SegFormer · motor only',measured:'Measured geometry',keywords:'Keyword rules',templates:'Templates',gemma_unwrapped:'Gemma · remove fences',gemma_strict_repeat:'Gemma · strict repeat',direct:'GPT-5 · minimal',low:'GPT-5 · low',medium:'GPT-5 · medium',keyword_reference_images:'Rules + reference images','gemma3-4b-fbf':'Gemma 3 4B (FBF)','gpt-5':'GPT-5','gpt-5-mini':'GPT-5-mini','qwen3-vl-235b':'Qwen3-VL-235B',mini_svm:'GPT-5-mini + SVM',gemma_svm:'Gemma + SVM'};
function name(m){
 if(labels[m])return labels[m];
 for(const [key,text] of [['text:','Parser only · '],['joint:','Joint · '],['measured+','Geometry + ']])if(m.startsWith(key))return text+name(m.slice(key.length));
 const [key,rest]=m.split(' + ');return rest?name(key)+' + '+rest:m;
}
const outcomes={optimal:'Optimal path',correct_empty:'Correct no route',costlier:'Costlier path',violation:'Requirement violated',missed:'Feasible trip missed',on_impossible:'Path when none exists',schema:'Missing or malformed',disconnected:'Disconnected walk'};
const fields={green:'Greenery ≥ 15%',people:'People ≥ 1%',vehicle:'Vehicles ≥ 1%',wide15:'Width ≥ 1.5 m',wide20:'Width ≥ 2 m',gentle:'Running slope ≤ 3°',level:'Cross slope ≤ 2°',gradeA:'Pavement grade A'};
const sources=Object.keys(views);
const choices=s=>s==='Kypseli'?['time','qwen3-vl-235b','keyword_reference_images','gemma3-4b-fbf','gpt-5','gpt-5-mini']:['time','astra',...(s==='Seoul'?['measured']:['segformer_b0']),'hog_svm','clip','gpt5','mini','gemma'];
const people=s=>Object.keys(d.people).filter(p=>p.startsWith(s==='Kypseli'?'P':s==='Seoul'?'A':'C'));
const q=new URLSearchParams(location.search);
let s=sources.includes(q.get('source'))?q.get('source'):'SANPO', p=q.get('profile')||'',m=q.get('method')||views[s][2],map=q.get('map')||'map_01',ac=p||people(s)[0];
let tab=q.get('tab')||'Methods',lw=0.5,group='all';
const fmt=(x,n=1)=>x==null?'—':Number(x).toFixed(n),plus=x=>x>0?'+'+x:x;
const pc=(x,n=1)=>x==null?'—':fmt(x,n)+'%',pair=(x,n)=>n?x+' / '+n:'—';
const efficiency=r=>r.efficiency_pct===100?'100%':r.efficiency_pct===0?'0%':pc(r.efficiency_pct,r.efficiency_pct>=99.995?4:2);
const pp=x=>plus(fmt(x,2));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=id=>area.querySelector('#r-'+id);
const opt=(k,v,selected)=>'<option value="'+esc(k)+'" '+(k===selected?'selected':'')+'>'+esc(v)+'</option>';
const choose=(id,label,opts)=>'<label class="r-sel">'+label+'<select id="r-'+id+'">'+opts+'</select></label>';
const heading=(t,desc)=>'<h3>'+t+'</h3><p class="r-note">'+desc+'</p>';
const table=(heads,rows)=>'<div class="r-scroll" tabindex="0" role="region" aria-label="'+esc(heads.join(', '))+'"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const download=(k,label='Download CSV')=>'<button type="button" class="r-down" data-download="'+k+'">↓ '+label+'</button>';
const selected=(r)=>r.set===s;
const sourceRows=()=>tabs.primary.filter(selected);
const current=()=>p?tabs.profiles.filter(r=>selected(r)&&r.profile===p):sourceRows();
const chart=x=>'<div class="r-bar" aria-hidden="true"><div style="width:'+x+'%"></div></div>';
const delta=(r,b)=>'<span class="r-net '+(r.correct>b.correct?'r-gain':r.correct<b.correct?'r-loss':'')+'">'+plus(r.correct-b.correct)+'</span>';
function overview(){
 return sources.map(v=>{
 const rows=tabs.primary.filter(r=>r.set===v&&choices(v).includes(r.method)),t=rows.find(r=>r.method==='time'),best=Math.max(...rows.map(r=>r.correct));
 const lead=rows.filter(r=>r.correct===best).map(r=>name(r.method)).join(' & ');
 return '<button class="r-sample" data-source="'+v+'" aria-pressed="'+(v===s)+'"><span class="r-where">'+trackNames[v]+' <span>↘</span></span><small>'+views[v][0]+'</small><span class="r-tally">'+t.correct+' <i>→</i> <b>'+best+'</b><small> / '+t.n+'</small></span><small>'+lead+'</small></button>';
 }).join('');
}
function render(){
 if(!people(s).includes(p))p='';
 if(!choices(s).includes(m)&&m!=='reference'&&!(s==='Seoul'&&m.startsWith('measured+')&&sourceRows().some(r=>r.method===m)))m=views[s][2];
 if(!people(s).includes(ac))ac=people(s)[0];
 if(p)ac=p;
 area.innerHTML='<div class="r-intro"><div><div class="r-eyebrow">CondRouteBench &nbsp; / &nbsp; Results</div><h1>Which routes met the request?</h1></div><a class="r-replay" href="https://github.com/jtzach/CondRoute/raw/refs/heads/codex/condroute-revision-2026-12/CondRoute_replay.zip">↓ &nbsp; Full study &amp; replay</a></div>'+
 '<p class="r-lead">CondRouteBench covers 250 routing tasks and 1,291 street images. Choose a track. Each card compares the number of exact decisions for time-only Dijkstra and the main method with the most exact decisions across all profiles.</p><div class="cr-links"><a href="index.html#scoring">How efficiency works →</a><a href="tour/explorer/">Compare 800 scripted requests →</a><a href="tour/ablation/">See all ablations →</a><a href="tour/?chapter=7">Watch the results chapter →</a></div>'+
 '<div class="r-sources">'+overview()+'</div>'+
 '<section class="r-panel"><div class="r-head"><div><h2>'+trackNames[s]+' <span>·</span> '+views[s][0].toLowerCase()+'</h2><p class="r-note">'+views[s][1]+' '+(s==='Kypseli'?'Ten trips × ten personas.':'Ten synthetic maps × five personas. The first draw assigns 336 photos to 336 edges with preference weight 0.5.')+'</p></div>'+
 choose('profile','Persona',opt('','All '+people(s).length+' personas',p)+people(s).map(k=>opt(k,k+' · '+d.people[k].name,p)).join(''))+'</div>'+
 (p?'<p class="r-request">“'+esc(d.people[p].request)+'”</p>':'')+
 '<div class="r-body"><div id="r-rank"></div><div id="r-summary" aria-live="polite"></div></div>'+
 '<p class="r-note r-caption"><strong>Correct</strong> counts minimum-cost feasible paths, including ties, and correct no-route decisions. <strong>Route efficiency</strong> averages all planned decisions. Divide the minimum cost by the returned cost for each feasible walk. A detour costing 12 instead of 10 earns 83.3%. A correct no-route report earns 100%. Violations, missed routes and failed outputs earn 0%. '+(s==='Kypseli'?'The model rows use predicted street attributes and plans. Rules use reference attributes.':'All rows use Dijkstra. Time alone ignores the persona. The other rows use the authored request with different sources of street evidence.')+'</p></section>'+
 '<section class="r-panel" id="r-trips"></section>'+
 '<section class="r-panel"><div class="r-eyebrow">Track details</div><div id="r-nav" class="r-nav"></div><div id="r-detail"></div></section>'+
 '<footer class="r-foot"><strong>Research use</strong><span>Measurements and human annotations describe street features. The requests are authored and a solver computes reference paths. No independent panel graded routes.</span><a href="https://github.com/jtzach/CondRoute/tree/codex/condroute-revision-2026-12">Code &amp; attribution ↗</a></footer>';
 scores();trips();details();
}
function scores(){
 const rows=current().filter(r=>choices(s).includes(r.method)||r.method===m);
 const base=rows.find(r=>r.method==='time'),r=rows.find(r=>r.method===m);
 const order=choices(s);
 rows.sort((a,b)=>a.method==='time'?-1:b.method==='time'?1:b.correct-a.correct||order.indexOf(a.method)-order.indexOf(b.method));
 const more=['reference',...sourceRows().filter(a=>a.method.startsWith('measured+')).map(a=>a.method)];
 get('rank').innerHTML='<div class="r-rank-head"><strong>Select a method</strong><span>Correct</span><span>vs time</span><span>Efficiency</span></div>'+rows.map(a=>'<button class="r-line '+(a.method==='time'?'r-base':'')+'" data-method="'+a.method+'" aria-pressed="'+(a.method===m)+'"><span>'+name(a.method)+'</span>'+chart(100*a.correct/a.n)+'<b>'+a.correct+'<small> / '+a.n+'</small></b>'+(a.method==='time'?'<span class="r-net">—</span>':delta(a,base))+'<b class="r-eff">'+efficiency(a)+'</b></button>').join('')+
 choose('extra','Additional comparison',opt('','Reference'+(s==='Seoul'?' or geometry + grade':''),m)+more.map(v=>opt(v,name(v),m)).join(''));
 const ci=tabs.intervals.find(a=>selected(a)&&a.method===m&&a.control==='time');
 const uncertainty=p?'':s==='Kypseli'?'95% interval for exact matches, '+d.kyci[m].join(' to ')+' out of 100.':ci?'95% interval for the gain over time alone, '+plus(ci.low)+' to '+plus(ci.high)+' decisions.':'';
 const split=[['optimal','Optimal paths'],['correct_empty','Correct no route'],['costlier','Costlier paths'],['violation','Requirements violated'],['missed','Feasible trips missed'],['on_impossible','Paths on impossible trips'],['invalid','No usable output']].filter(([key])=>r[key]>0);
 get('summary').innerHTML='<div class="r-selected"><b>'+name(m)+'</b></div><div class="r-comparison"><div><strong>'+pc(100*r.correct/r.n,0)+'</strong>Exact decisions</div><div><strong>'+efficiency(r)+'</strong>Route efficiency</div></div>'+
 '<div class="r-stack" aria-hidden="true">'+split.map(([key])=>'<i class="r-'+key+'" style="width:'+100*r[key]/r.n+'%"></i>').join('')+'</div>'+
 '<div class="r-counts">'+split.map(([key,label])=>'<span><i class="r-'+key+'"></i>'+label+'</span><b>'+r[key]+'</b>').join('')+'</div>'+
 '<p class="r-summary-note">'+r.solvable+' of '+r.n+' tasks had a feasible route. '+(r.valid?'Across '+r.valid+' valid walks, mean excess cost was '+pc(r.excess,2)+'.':'No valid walks to price.')+'</p>'+
 '<p class="r-summary-note">'+(m==='time'?'The fastest route ignores the request. Use it as the baseline.':r.recover+' decisions improved over time alone and '+r.lost+' became incorrect.')+(m==='measured'?' Width and slopes are measured. Pavement is assumed grade A.':m.startsWith('measured+')?' The named model estimates pavement grade. Width and slopes come from measurements.':m==='reference'?' The reference uses the source labels and authored request.':'')+'</p>'+
 (uncertainty?'<p class="r-mini">'+uncertainty+' Resampled by '+(s==='Kypseli'?'trip.':'map.')+'</p>':'');
}
function trips(){
 const rows=tabs.routes.filter(r=>selected(r)&&r.method===m&&(!p||r.profile===p));
 const maps=Array.from(new Set(rows.map(r=>r.map))).sort();
 if(!maps.includes(map))map=maps[0];
 const row=rows.find(r=>r.map===map&&r.profile===ac),ky=s==='Kypseli';
 const display=v=>ky?'Trip '+v.slice(-2):'Map '+v.slice(-2);
 const cell=(k,j)=>{
  const t=rows.find(r=>r.profile===k&&r.map===j),key=t.outcome;
  const title=d.people[k].name+' · '+display(j)+' · '+outcomes[key]+' · '+efficiency(t)+' efficiency';
  return '<button aria-label="'+esc(title)+'" aria-pressed="'+(k===ac&&j===map)+'" title="'+esc(title)+'" class="r-tile r-'+key+'" data-cell="'+k+'|'+j+'">'+({optimal:'✓',correct_empty:'∅',costlier:'+',violation:'×',missed:'!',on_impossible:'×',schema:'?',disconnected:'?'})[key]+'</button>';
 };
 const target=m==='keyword_reference_images'?'reference':m;
 const href='index.html?'+new URLSearchParams({source:s,profile:ac,method:target,map}).toString();
 const all=p?[p]:people(s);
 const base=tabs.routes.find(r=>selected(r)&&r.method==='time'&&r.profile===ac&&r.map===map);
 get('trips').innerHTML='<div class="r-eyebrow">'+name(m)+'</div><h2>Every decision by persona</h2>'+
 '<p class="r-note">Select a square to inspect the outcome. Columns are '+(ky?'origin–destination pairs on the Athens network.':'the ten controlled maps.')+'</p>'+
 '<div class="r-task-layout"><div><div class="r-grid"><span>'+(ky?'Trip':'Map')+'</span>'+maps.map(v=>'<span>'+v.slice(-2)+'</span>').join('')+'<span>Right</span>'+
 all.map(k=>'<strong>'+k+'<span> · '+esc(d.people[k].name)+'</span></strong>'+maps.map(j=>cell(k,j)).join('')+'<b>'+rows.filter(r=>r.profile===k&&r.good).length+'/10</b>').join('')+
 '</div><div class="r-key">'+[['optimal','✓','Optimal'],['correct_empty','∅','Correct no route'],['costlier','+','Costlier'],['violation','×','Infeasible'],['missed','!','Missed'],['schema','?','Failed']].filter(([key])=>rows.some(r=>r.outcome===key||(r.outcome==='on_impossible'&&key==='violation'))).map(([k,icon,label])=>'<span><i class="r-'+k+'">'+icon+'</i>'+label+'</span>').join('')+'</div></div>'+
 '<article class="r-trip"><div class="r-eyebrow">'+display(map)+' &nbsp; / &nbsp; '+ac+'</div><h3>'+esc(d.people[ac].name)+'</h3><p>“'+esc(d.people[ac].request)+'”</p>'+
 '<p><b>'+name(m)+'</b> · '+outcomes[row.outcome]+(row.excess!=null?' ('+pc(row.excess,2)+' excess)':'')+' · <b>'+efficiency(row)+' efficiency</b></p>'+
 (m!=='time'?'<p><b>Time alone</b> · '+outcomes[base.outcome]+' · '+efficiency(base)+' efficiency</p>':'')+
 '<a class="r-link" href="'+href+'">'+(target===m?'Explore this route':'View reference route')+' →</a></article></div>';
}
function outcomesTable(rows){
 return table(['Method','Correct','Efficiency','Optimal','Valid','Excess','Costlier','Violations','Missed','Right no route','Wrong path¹','Failed'],rows.map(r=>[
  name(r.method),'<b>'+pair(r.correct,r.n)+'</b>',efficiency(r),pair(r.optimal,r.solvable),r.valid,pc(r.excess,2),r.costlier,r.violation,r.missed,r.correct_empty,r.on_impossible,r.invalid
 ]));
}
function methodTab(){
 const all=sourceRows(), ky=s==='Kypseli';
 let primary=all.filter(r=>!r.method.includes(':')&&!r.method.includes(' + ')&&!['direct','medium','low'].includes(r.method));
 return heading('Where did the methods lose trips?',s+' · All personas. Valid walks obey the reference constraints. Excess cost is the mean percentage above the best feasible cost across valid walks, including optima.')+
 outcomesTable(primary)+'<p class="r-note">Violations and missed trips count tasks that have a feasible path. ¹ A wrong path is a returned walk on an impossible trip. Failed counts missing or unusable outputs.</p>'+
 (ky?heading('Replace one module at a time','Only one model input is replaced by its reference counterpart. Both reference inputs recover all 100 decisions.')+
 outcomesTable(all.filter(r=>r.method.includes(' + ')))+
 '<p class="r-note">Using the same costs for search and scoring changed two GPT-5-mini routes in Kypseli and raised exact agreement from 48 to 49 out of 100. FBF is the archived field-by-field label.</p>':
 heading('What if we change the request parser?', 'Parser only uses predicted plans with reference images. Joint uses predicted plans and images. The SVM, CLIP and SegFormer joint rows use keyword rules. “Remove fences” is a diagnostic repeat with a markdown wrapper stripped.')+
 outcomesTable(all.filter(r=>r.method.includes(':')))+
 heading('Can a language model pick the route directly?', 'GPT-5 received eligible edges with reference costs. These trials vary reasoning effort and token limits. The reference row uses Dijkstra on the same costs. Failed includes malformed or disconnected outputs.')+
 outcomesTable(all.filter(r=>['reference','direct','medium','low'].includes(r.method))))+
 '<div class="r-downloads">'+download('primary','All method totals')+download('profiles','All persona scores')+download('routes','All route decisions')+'</div>';
}
function visionTab(){
 if(s==='Kypseli'){
 const metrics=Object.entries(d.ky);
 return heading('Kypseli image and request extraction','We compare image attributes with spatial priors. Requests are checked against 14 authored persona flags. Each image has 12 fields.')+
 table(['Model','Image accuracy','Macro F1','Exact images','Plan accuracy','Plan macro F1','Exact plans'],metrics.map(([n,v])=>{const a=v.modules.image,b=v.modules.persona;return [name(n),pc(100*a.accuracy),pc(100*a.macro_f1),pair(a.exact,a.n),pc(100*b.accuracy),pc(100*b.macro_f1),pair(b.exact,b.n)]}))+
 heading('Changing how images are combined','Twenty segments have two photos. Across ten trips we recomputed eleven ordered fields with rounded means and street context with the mode.')+
 table(['Model','Changed descriptions','Changed routes'],metrics.map(([n,v])=>[name(n),pair(v.aggregation.changed_descriptors,v.aggregation.multi_edges),pair(v.aggregation.changed_routes,100)]))+download('kyfields','Kypseli field metrics');
 }
 const all=tabs.fields.filter(selected), groups=[...new Set(all.map(a=>a.group))];
 const rows=all.filter(a=>a.group===group),records=tabs.records.filter(a=>selected(a)&&a.group===group), audit=d.audit[s];
 return heading('What did the models see?',s+' · '+(s==='Seoul'?'Width and slope thresholds refer to physical measurements. A false pass accepts an observation that fails the field test.':'Thresholds refer to visible pixel area in the street image. The vegetation rule only predicts the greenery flag.'))+
 (groups.length>1?choose('group','Photo subset',groups.map(v=>opt(v,v==='all'?'All photographs':v,group)).join('')):'')+
 table(['Method','Usable','All flags exact',...(s==='Seoul'?['Width conflicts']:[]),...new Set(rows.map(a=>fields[a.field]+' F1'))], records.map(r=>[name(r.method),pair(r.valid,r.n),pair(r.all_exact,r.n),...(s==='Seoul'?[r.width_conflicts??'—']:[]),...[...new Set(rows.map(a=>a.field))].map(k=>pc(rows.find(a=>a.method===r.method&&a.field===k)?.f1))]))+
 '<p class="r-note">F1 combines precision and recall on usable records. Exact counts require agreement on every predicted flag. '+(s==='Seoul'?'A width conflict accepts 2 m while rejecting 1.5 m. ':'')+'Astra’s single-image audit matched its batched output on '+audit.exact+' of '+audit.paired+' images across the full collection.</p>'+
 heading('False positives and false negatives','Fractions count false positives among recorded negatives and false negatives among recorded positives. Balanced accuracy averages sensitivity and specificity.')+
 table(['Method','Field','False positives','False negatives','Precision','Recall','F1','Accuracy','Balanced'],rows.map(r=>[name(r.method),fields[r.field],pair(r.fp,r.fp+r.tn),pair(r.fn,r.fn+r.tp),pc(r.precision),pc(r.recall),pc(r.f1),pc(r.accuracy),pc(r.balanced)]))+
 '<div class="r-downloads">'+download('fields','All field scores')+download('records','Output completeness')+'</div>';
}
function wordingTab(){
 const rows=tabs.language;
 return heading('How often did the parser recover the plan?','Across the three controlled tracks, we tested ten core requests, 30 paraphrases and 136 combinations of one requirement and one preference. Exact matches require the authored sets of both required conditions and preferences.')+
 table(['Parser','Core requests','Paraphrases','Combinations','All exact','Usable'],[...new Set(rows.map(r=>r.model))].map(k=>{
 const lines=rows.filter(r=>r.model===k),sum=f=>lines.reduce((t,v)=>t+v[f],0);
 return [name(k),...['original','paraphrase','pairs'].map(g=>{const r=lines.find(a=>a.group===g);return r?pair(r.exact,r.n):'—'}),pair(sum('exact'),sum('n')),pair(sum('valid'),sum('n'))];
 }))+'<p class="r-note">Astra processed the ten core requests first and the other 166 in a follow-up run. With reference street observations, its 30 paraphrases yielded 450 correct decisions out of 450. <a href="tour/ablation/#language">Compare route outcomes</a>. The two Gemma repeat rows score the same second responses, first strictly and then allowing an outer markdown code fence. Usable plans can contain conflicting conditions.</p>'+
 heading('Requirements versus preferences','The two components can each match independently. Unreadable records count as incorrect in both columns.')+
 table(['Parser','Request set','Usable','Requirements exact','Preferences exact'],rows.map(r=>[name(r.model),r.group,pair(r.valid,r.n),pair(r.hard_exact,r.n),pair(r.soft_exact,r.n)]))+download('language','Plan scores and missed IDs');
}
function repeatedTab(){
 const r=tabs.distribution.filter(a=>selected(a)&&a.weight===lw);
 const ci=tabs.intervals.filter(a=>selected(a)&&a.control==='time');
 return heading('Does the result depend on photo placement?',s+' · Each weight uses the same 100 assignments, including the first. The maps and photographs recur across draws. A weight of 0.5 adds up to 50% of a segment’s time for unmet preferences.')+
 choose('weight','Preference weight',[0.25,0.5,1].map(v=>opt(v,v.toFixed(2),lw)).join(''))+
 table(['Method','Mean efficiency','Minimum','Median / 50','Maximum','Median gain','Wins','Ties','Losses'],r.map(a=>[name(a.method),efficiency(a),a.minimum,'<b>'+a.median+'</b>',a.maximum,plus(a.median_net),a.wins,a.ties,a.losses]))+
 '<p class="r-note">Mean efficiency covers all 5,000 decisions per row. The count columns show exact decisions. A win means more correct decisions than time alone on the same assignment. Gains compare matched draws, so the median gain can differ from the difference of the two medians.</p>'+
 heading('Uncertainty on the first assignment','Fixed weight 0.5. We resampled the ten maps together with their five personas 10,000 times. Intervals describe paired differences in correct counts versus time alone.')+
 table(['Method','Gain','95% interval','Efficiency gain (pp)','95% interval (pp)'],ci.map(a=>[name(a.method),plus(a.net),plus(a.low)+' to '+plus(a.high),pp(a.difference_pp),fmt(a.low_pp,2)+' to '+fmt(a.high_pp,2)]))+
 '<p class="r-note">Efficiency gains compare the method and time alone in percentage points (pp).</p>'+
 '<div class="r-downloads">'+download('distribution','All weights')+download('intervals','All paired intervals')+'</div>';
}
function missingTab(){
 const subsets=tabs.fallback.filter(r=>(r.set===s||(s==='Seoul'&&r.set==='Gemma · Seoul'))&&['mini','gemma','mini_svm','gemma_svm','time','hog_svm','astra','segformer_b0','clip','gpt5'].includes(r.method));
 return heading('What happens if one photo has no prediction?', 'A missing input invalidates all five requests on its map in the main comparison. The fallback fills only missing vectors with held-out SVM predictions. No model is rerun.')+
 [...new Set(subsets.map(r=>r.set))].map(panel=>{
 const rows=subsets.filter(r=>r.set===panel),ids=[...new Set(rows.map(r=>r.method))];
 return '<h4>'+trackNames[s]+' · Maps grouped by '+(panel==='Gemma · Seoul'?'Gemma':'GPT-5-mini')+' completeness</h4>'+
 table(['Method','Correct','Efficiency','Complete maps','Efficiency','Incomplete maps','Efficiency','Failures across all maps'],ids.map(id=>{
 const by=k=>rows.find(r=>r.method===id&&r.group===k);
 return [name(id),...['all','complete','incomplete'].flatMap(k=>by(k)?[pair(by(k).correct,by(k).n),efficiency(by(k))]:['—','—']),by('all').invalid];
 }));
 }).join('')+
 '<p class="r-note">Each fraction counts correct decisions within that subset. Complete maps can differ in difficulty from incomplete maps. Across 150 tasks, the SVM fallback lifted GPT-5-mini from 49 to 66 correct decisions.</p>'+download('fallback','All fallback panels');
}
function costTab(){
 const amount=Object.values(d.billing).reduce((a,r)=>a+r.reported_USD,0);
 return heading('How much time does routing take?', 'With observations and requests in memory, the controlled Python solver took '+fmt(d.warm.median_ms,3)+' ms at the median and '+fmt(d.warm.p95_ms,3)+' ms at the 95th percentile across 15,000 decisions. The Kypseli implementation took 3.49 and 10.10 ms respectively.')+
 heading('Hosted inference · OpenRouter','All new runs cost $'+fmt(amount,2)+' in returned usage charges. Times sum service durations over attempts per item and exclude queue waits and retry delays. Rows include all three controlled tracks and the wording and route trials.')+
 table(['Model','Task','Items','Attempts','First usable','Final usable','Median (s)','P95 (s)','USD'],tabs.timing.map(r=>[name(r.model),r.set==='direct'?'Routing · '+(r.study==='diagnostic'?'minimal':r.study):r.study==='diagnostic'?'Language repeat':r.set,r.items,r.attempts,r.first_valid,r.last_valid,fmt(r.median_seconds,2),fmt(r.p95_seconds,2),'$'+fmt(r.USD,5)]))+
 heading('GPT-6.3 Astra · Codex','Astra used up to eight images per batch. Each compact language request used its own session. The ten core requests used CLI 0.178.0-alpha.5 and the 166 follow-up requests used 0.180.0-alpha.5.1. Times include session overhead. Codex costs were unavailable and are excluded from the OpenRouter total.')+
 table(['Task','Items','Sessions','Median per session (s)','Mean per item (s)'],Object.entries(d.astra).map(([k,a])=>[k.replace('single_','Single · '),a.items,a.sessions,fmt(a.median_request_seconds,2),fmt(a.mean_seconds_per_item,2)]))+
 heading('Local vision · CPU','Elapsed milliseconds per image including decoding. Separate 20-image probes reached peak process working sets of 336 MiB for the SVM including fitting from cached features and 794 MiB for frozen SegFormer.')+
 table(['Method','Study','Items','Decode median','Inference median','Total median','Total P95'],tabs.cpu.map(r=>[name(r.model),r.set,r.n,fmt(r.decode_median_ms),fmt(r.predict_median_ms),fmt(r.total_median_ms),fmt(r.total_p95_ms)]))+
 '<div class="r-downloads">'+download('timing','Hosted timings')+download('cpu','CPU timings')+'</div>';
}
function details(){
 const sections={Methods:methodTab,'Image errors':visionTab,...(s==='Kypseli'?{}:{'Language':wordingTab,'Repeated draws':repeatedTab,'Missing outputs':missingTab}),'Time & cost':costTab};
 if(!Object.hasOwn(sections,tab))tab='Methods';
 get('nav').innerHTML=Object.keys(sections).map(k=>'<button data-section="'+esc(k)+'" aria-pressed="'+(k===tab)+'">'+esc(k)+'</button>').join('');
 get('detail').innerHTML=sections[tab]();
}
function csv(key){
 if(!Object.hasOwn(d.cols,key))return;
 const cell=v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"';
 const content=d.cols[key].map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';
 const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='CondRoute-'+key+'.csv';area.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function focus(selector){area.querySelector(selector)?.focus({preventScroll:true});}
area.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.id==='r-extra'){m=el.value||views[s][2];scores();trips();focus('#r-extra');}
 if(el.id==='r-profile'){p=el.value;render();focus('#r-profile');}
 if(el.id==='r-weight'){lw=+el.value;details();focus('#r-weight');}
 if(el.id==='r-group'){group=el.value;details();focus('#r-group');}
});
area.addEventListener('click',ev=>{
 const el=ev.target.closest('button');
 if(!el)return;
 const a=el.dataset;
 if(a.source){s=a.source;p='';ac=people(s)[0];m=views[s][2];map='map_01';group='all';render();focus('.r-sample[aria-pressed=true]');}
 if(a.method){m=a.method;scores();trips();focus('.r-line[aria-pressed=true]');}
 if(a.cell){[ac,map]=a.cell.split('|');trips();focus('.r-tile[aria-pressed=true]');}
 if(a.section){tab=a.section;details();focus('[data-section][aria-pressed=true]');}
 if(a.download)csv(a.download);
});
render();
})();

