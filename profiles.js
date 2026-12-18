'use strict';
const names={reference:'Reference observations',astra:'GPT-6.3 Astra',gpt5:'GPT-5',mini:'GPT-5-mini',gemma:'Gemma 3 4B',segformer_b0:'SegFormer-B0',hog_svm:'HOG + HSV / SVM',clip:'CLIP + logistic',measured:'Measured geometry only','measured+astra':'Geometry + Astra grade','measured+gpt5':'Geometry + GPT-5 grade','measured+mini':'Geometry + Mini grade','measured+gemma':'Geometry + Gemma grade','measured+hog_svm':'Geometry + SVM grade','measured+clip':'Geometry + CLIP grade','gpt-5':'GPT-5','gpt-5-mini':'GPT-5-mini','qwen3-vl-235b':'Qwen3-VL-235B','gemma3-4b-fbf':'Gemma 3 4B (FBF)'};
const sourceLabels={Seoul:'Seoul · accessibility',SANPO:'SANPO · visual comfort',WalkScapes:'WalkScapes · Poland',Kypseli:'Kypseli · Athens'};
const note={Seoul:'Seoul measurements on a synthetic map. Which detours make the walk accessible? Try the wheelchair and gentle-gradient profiles together.',SANPO:'Human-annotated walking footage on a synthetic map. Compare streets with more greenery, fewer vehicles or different levels of activity.',WalkScapes:'Polish street photographs with human-refined masks on a synthetic map. Compare visual preferences on the same ten layouts.',Kypseli:'Original Athens network, ten trips and ten personas. Stored model runs use fixed weights. Reference conditions come from spatial priors.'};
const alerts={optimal:'Optimal',costlier:'Extra cost',constraint_violation:'Violation',false_no_route:'Missed route',correct_no_route:'No route ✓',missing:'Missing data'};
const peopleFor=s=>s==='Kypseli'?d.ky.people:Object.fromEntries(Object.entries(d.people).filter(([k])=>k[0]===(s==='Seoul'?'A':'C')));
const modelsFor=s=>{let ids=s==='Kypseli'?Object.keys(d.ky.trips.map_01.routes.P01):Object.keys(Object.values(d.evidence[s])[0].flags);return Object.fromEntries(Object.entries(names).filter(([id])=>ids.includes(id)))};
const keyText={wide15:'width ≥ 1.5 m',wide20:'width ≥ 2 m',gentle:'running slope ≤ 3°',level:'cross slope ≤ 2°',gradeA:'pavement grade A',green:'greenery ≥ 15%',fewVehicles:'vehicles < 1%',fewPeople:'people < 1%',manyPeople:'people ≥ 1%'};
const explain=p=>p.hard?{must:p.hard.map(i=>keyText[i]),prefer:p.soft.map(i=>keyText[i])}:{must:p.h.map(i=>(i.attribute+' '+(i.op==='!='?'≠':'=')+' '+i.value).replaceAll('_',' ')),prefer:p.p.map(i=>(i.attribute+' = '+i.prefer+' (×'+i.weight+')').replaceAll('_',' '))};
const opt=(el,items,val)=>{el.replaceChildren(...Object.entries(items).map(([v,t])=>new Option(t,v)));if(Object.hasOwn(items,val))el.value=val};
const $=id=>document.getElementById(id);
const query=o=>new URLSearchParams(o).toString();
const mapID=i=>'map_'+String(i).padStart(2,'0');
const dot=(color,txt)=>'<span class="dot" style="--c:'+color+'"></span>'+txt;
const personColor=['#00796d','#8b509e','#c04e1c','#4469af','#997000','#2783a0','#b14069','#657d32','#805326','#5946ae'];
const pretty=(n,p=1)=>Number(n).toFixed(p);

