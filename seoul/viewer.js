'use strict';
(()=>{
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const teal='#00796d', orange='#be4b21', ink='#132e32';
const titles={G1:'Yonsei Severance',G2:'Siloam Center',G3:'Sinchon Montessori',G4:'Seoul Senior Tower'};
let site,d,i,layer='all',w,h,cx=0,cy=0,scale=1,thumb=null,drag=null,thumbBox=null;
const extents=pts=>[0,1].map(k=>[Math.min(...pts.map(p=>p[k])),Math.max(...pts.map(p=>p[k]))]);
const xy=p=>[(p[0]-cx)*scale+w/2,h/2-(p[1]-cy)*scale];
const world=(x,y)=>[(x-w/2)/scale+cx,(h/2-y)/scale+cy];
const round=(v,n=1)=>v.toFixed(n);
function fit(){
 const pts=layer==='all'?d.points.map(x=>x.xy):Object.values(d.example).flatMap(x=>x.segments.flatMap(t=>t.slice(0,2)));
 const [[a,b],[c,e]]=extents(pts);
 cx=(a+b)/2;cy=(c+e)/2;
 scale=Math.min((w-85)/(b-a+12),(h-66)/(e-c+12));
 render();
}
function resize(){
 const box=canvas.getBoundingClientRect();
 w=box.width;h=box.height;
 const p=Math.min(window.devicePixelRatio||1,3);
 canvas.width=Math.round(w*p);canvas.height=Math.round(h*p);
 ctx.setTransform(p,0,0,p,0,0);
 if(d)fit();
}
function zoom(f,x=w/2,y=h/2){
 const point=world(x,y);
 scale=Math.max(.15,Math.min(32,scale*f));
 cx=point[0]-(x-w/2)/scale;cy=point[1]+(y-h/2)/scale;
 render();
}
function line(a,b,color,lw,dash=[]){
 ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.setLineDash(dash);ctx.beginPath();
 ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([]);
}
function circle(x,y,r,c,outline='white',border=1){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
 if(border){ctx.lineWidth=border;ctx.strokeStyle=outline;ctx.stroke()}
}
function rect(x,y,width,height,r,color){
 ctx.beginPath();ctx.roundRect(x,y,width,height,r);ctx.fillStyle=color;ctx.fill();
}
function words(x,y,t,col=ink,sz=12){
 ctx.font='600 '+sz+'px "Segoe UI", Arial, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.fillStyle=col;ctx.fillText(t,x,y);
}
function layerLines(lines,color,lw){
 ctx.beginPath();
 for(const [a,b] of lines){ctx.moveTo(...xy(a));ctx.lineTo(...xy(b))}
 ctx.lineWidth=lw;ctx.strokeStyle=color;ctx.stroke();
}
function route(){
 const ex=d.example[layer],segs=ex.segments;
 layerLines(segs,'#fff',8);
 ctx.lineCap='butt';
 const groups=[];
 for (const [a,b,ok] of segs) {
  if(!groups.length||groups.at(-1).ok!==ok)groups.push({ok,p:[a]});
  groups.at(-1).p.push(b);
 }
 for (const g of groups){
  ctx.beginPath();ctx.moveTo(...xy(g.p[0]));
  for(const p of g.p.slice(1))ctx.lineTo(...xy(p));
  ctx.strokeStyle=g.ok?teal:ink;ctx.lineWidth=g.ok?6:4;
  ctx.setLineDash(g.ok?[]:[7,4]);ctx.stroke();
 }
 ctx.setLineDash([]);ctx.lineCap='round';
 for(const [p,tag] of [[segs[0][0],'S'],[segs.at(-1)[1],'T']]){
  const [x,y]=xy(p);circle(x,y,12,ink,'white',2);words(x,y,tag,'white',13);
 }
}
function drawSelected(){
 const p=d.points[i],[x,y]=xy(p.xy);
 if(x<0||x>w||y<0||y>h)return;
 if(p.status==='candidate'){
  const q=xy(p.projection);
  line([x,y],q,ink,1.5,[3,2]);circle(...q,3,teal);
 }
 circle(x,y,9,'white',ink,2);circle(x,y,5.3,orange,'white',1);
 const withThumb=thumb&&thumb.complete&&thumb.naturalWidth;
 const bw=withThumb?94:82,bh=withThumb?90:22;
 // Place the preview where it obscures the fewest other points, especially on a phone.
 const opts=[];
 for(const a of [x+17,x-bw-17]){
  if(a<4||a+bw>w-4)continue;
  for(const off of [-.5,.18,-1.18]){
   const b=Math.max(9,Math.min(h-bh-26,y+bh*off));
   let score=0;
   for(const v of d.points){
    const [u,t]=xy(v.xy);
    if(u>=a-6&&u<=a+bw+6&&t>=b-6&&t<=b+bh+6)score++;
   }
   if(a+bw>w-53&&b<130)score+=500;
   if(a<53&&b<56)score+=500;
   if(a<140&&b+bh>h-44)score+=500;
   opts.push([score,a,b]);
  }
 }
 if(!opts.length)return;
 const [,bx,by]=opts.sort((l,r)=>l[0]-r[0])[0];
 thumbBox=[bx,by,bw,bh];
 line([x+(bx>x?9:-9),y],[bx>x?bx:bx+bw,Math.max(by+5,Math.min(by+bh-5,y))],ink,1.3);
 ctx.shadowColor='#122e4333';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
 rect(bx,by,bw,bh,7,ink);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 if(withThumb){
  const k=Math.min((bw-6)/thumb.naturalWidth,(bh-22)/thumb.naturalHeight);
  const tw=k*thumb.naturalWidth,th=k*thumb.naturalHeight;
  ctx.drawImage(thumb,bx+(bw-tw)/2,by+3+(bh-22-th)/2,tw,th);
 }
 words(bx+bw/2,by+bh-10,p.id,'white',11.5);
}
function render(){
 if(!d||!w||!h)return;
 thumbBox=null;
 ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';
 layerLines(d.context,'#d1dce3',Math.min(5,1.15+scale*.42));
 layerLines(d.network,layer==='all'?'#8799a6':'#bfced6',Math.min(4,1.3+scale*.3));
 if(layer==='all')layerLines(d.network.filter(t=>t[2]),teal,5.4);
 const pins=$('pins').checked;
 if(pins)for(const p of d.points){
  const [x,y]=xy(p.xy);
  circle(x,y,Math.min(5.2,2.95+scale*.5),layer==='all'?orange:'#b247138c','white',.85)
 }
 if(layer!=='all')route();
 if(pins)drawSelected();
 const len=[.5,1,2,5,10,20,25,50,100,200,500].filter(v=>v*scale<=w*.21&&v*scale<=124).at(-1)||.5;
 const l=len*scale;
 rect(8,h-43,l+18,36,5,'#fffffff2');line([17,h-14],[17+l,h-14],ink,2);
 words(17+l/2,h-27,len+' m',ink,11);
}
function controls(){
 for(const b of document.querySelectorAll('#layers button')){
   b.setAttribute('aria-pressed',String(b.dataset.layer===layer));
   b.disabled=b.dataset.layer!=='all'&&!d.example;
   b.title=b.disabled?'No qualifying pair of junctions at this site':'';
 }
 $('routeKey').hidden=layer==='all';
 const survey=layer==='all';
 let pct,sections;
 if(survey){
  pct=d.counts.supported_pct;
  $('measure').textContent='Local support across the graph';
  sections=[[pct,true],[100-pct,false]];
  const n=d.alternatives.with_alternative;
  const paths=n>0? n.toLocaleString('en-US')+' junction pairs have alternatives. No pair has full support on both paths.':'No junction pair qualified for the comparison.';
  $('statText').textContent=Math.round(d.counts.supported_m).toLocaleString('en-US')+' m of '+round(d.counts.length_m/1000,2)+' km near retained photos. '+paths;
 }else{
  const path=d.example[layer];
  pct=100*path.supported/path.length;
  sections=path.segments.map(([a,b,ok])=>[100*Math.hypot(a[0]-b[0],a[1]-b[1])/path.length,ok]);
  $('measure').textContent=(layer==='first'?'Shortest':'Alternative')+' path · '+round(path.length)+' m';
  $('statText').textContent=round(path.supported)+' m supported from S to T. The remaining '+round(path.length-path.supported)+' m lack local observations. The two paths are illustrative.';
 }
 $('percent').textContent=round(pct)+'%';
 $('bar').replaceChildren(...sections.map(([pct,ok])=>{const el=document.createElement('i');el.className=ok?'on':'off';el.style.width=pct+'%';return el}));
}
function attachPhoto(img,id,onError){
 img.addEventListener('error',onError,{once:true});
 Promise.resolve().then(()=>window.condImage(img,'Seoul',id)).then(src=>{
  if(!src)onError();
 }).catch(onError);
}
function updateLarge(){
 const dlg=$('large'),im=dlg.querySelector('img'),note=dlg.querySelector('.stage span');
 const preview=$('image'),p=d.points[i];
 if(preview.hidden){
  im.hidden=true;im.removeAttribute('src');note.hidden=false;note.textContent=$('missing').textContent;
 }else{
  note.hidden=true;im.alt=preview.alt;im.src=preview.src;im.hidden=false;
 }
 dlg.querySelector('p').textContent=p.id+' · '+titles[site]+' · '+round(p.width,2)+' m wide · '+round(p.run)+'° along · '+round(p.cross)+'° across · Grade '+p.grade;
}
function showPhoto(p){
 // A separate element per selection keeps late downloads from replacing a newer image.
 const img=new Image(),preview=$('preview'),note=$('missing');
 thumb=null;img.id='image';img.hidden=true;
 img.alt='Sidewalk survey at '+d.title+', '+p.id+', measured width '+round(p.width,2)+' metres';
 $('image').replaceWith(img);
 preview.disabled=true;preview.title='Loading photograph';note.textContent='Loading photograph…';note.hidden=false;
 if($('large').open)updateLarge();
 img.addEventListener('load',()=>{
  if(!img.isConnected)return;
  img.hidden=false;thumb=img;preview.disabled=false;preview.title='Enlarge photograph';note.hidden=true;
  if($('large').open)updateLarge();
  render();
 },{once:true});
 attachPhoto(img,p.id,()=>{
  if(!img.isConnected)return;
  preview.disabled=false;preview.title='Retry photograph';
  note.textContent='The photograph could not load. Select here to retry.';
  if($('large').open)updateLarge();
 });
 const first=Math.max(0,Math.min(d.points.length-7,i-3)),buttons=[];
 for(let n=first;n<first+7;n++){
  const id=d.points[n].id;
  const b=document.createElement('button');b.title=id;b.setAttribute('aria-label','View '+id);b.setAttribute('aria-pressed',String(n===i));
  const pic=new Image();pic.alt='';pic.hidden=true;
  pic.addEventListener('load',()=>{pic.hidden=false},{once:true});
  attachPhoto(pic,id,()=>{b.textContent=String(n+1)});
  b.append(pic);b.onclick=()=>choose(n);buttons.push(b);
 }
 $('thumbs').replaceChildren(...buttons);
}
function centerIfOffscreen(){
 const [x,y]=xy(d.points[i].xy);
 if(x<16||y<16||x>w-16||y>h-16)[cx,cy]=d.points[i].xy;
}
function choose(index,pan=true){
 i=(index+d.points.length)%d.points.length;
 const p=d.points[i];$('photo').value=p.id;
 $('count').textContent=(i+1)+' / '+d.points.length;
 const med=round(p.offset)+' m';
 const [label,why]={
  candidate:['Retained location','Nearest mapped pedestrian link is '+med+' away. Its unbranched path receives up to 10 m of support on either side.'],
  crossing:['Crossing excluded','Closest link is a crossing ('+med+'). Sidewalk measurements do not establish crossing conditions.'],
  ambiguous:['Multiple possible paths','Nearest link is '+med+' away. Another chain is '+round(p.other)+' m away, within the 3 m ambiguity band.'],
  far:['Beyond 10 m','Nearest mapped pedestrian link is '+med+' away. A street may lack a separately mapped sidewalk.'],
  duplicate:['Repeated GPS location','Another photograph at these coordinates is already represented in the screen.']
 }[p.status];
 $('status').textContent=label;$('status').dataset.retained=p.status==='candidate'?'yes':'no';$('reason').textContent=why;
 const grade={A:'Very good',B:'Good',C:'Fair',D:'Poor',E:'Very poor'}[p.grade];
 $('labels').innerHTML=[['Sidewalk width',round(p.width,2)+' m'],['Pavement',p.grade+' <small>'+grade+'</small>'],['Running slope',round(p.run)+'°'],['Cross slope',round(p.cross)+'°']].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('');
 $('coords').textContent=round(p.lat,6)+'° N   ·   '+round(p.lon,6)+'° E';
 showPhoto(p);
 if(pan){$('pins').checked=true;centerIfOffscreen()}
 history.replaceState(null,'','#'+site+'/'+p.id);
 render();
}
function area(s,id=null){
 site=s;d=atlas[s];layer='all';$('pins').checked=true;
 for(const b of $('sites').children)b.setAttribute('aria-pressed',String(b.dataset.site===site));
 $('photo').replaceChildren(...d.points.map((p,n)=>new Option(p.id+'  ·  '+(n+1),p.id)));
 controls();i=0;thumb=null;fit();
 const index=d.points.findIndex(p=>p.id===id);
 const first=d.points.findIndex(p=>p.status==='candidate');
 choose(index>=0?index:first>=0?first:0,false);
}
function enlarge(){
 if($('preview').disabled)return;
 if($('image').hidden){showPhoto(d.points[i]);return}
 updateLarge();$('large').showModal();
}
for(const [s,g] of Object.entries(atlas)){
 const b=document.createElement('button');
 b.dataset.site=s;b.title=g.title;
 b.innerHTML='<b>'+s+'</b><span>'+titles[s]+'<small>'+g.points.length+' photos · '+g.counts.candidate+' retained</small></span>';
 $('sites').append(b);b.onclick=()=>area(s);
}
for(const b of document.querySelectorAll('#layers button')){
 b.onclick=()=>{layer=b.dataset.layer;$('pins').checked=layer==='all';controls();fit()}
}
$('pins').onchange=render;
$('back').onclick=()=>choose(i-1);$('next').onclick=()=>choose(i+1);
$('prevLarge').onclick=$('back').onclick;$('nextLarge').onclick=$('next').onclick;
$('large').addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(i+(e.key==='ArrowRight'?1:-1))}
});
$('photo').onchange=()=>choose($('photo').selectedIndex);
$('preview').onclick=enlarge;$('method').onclick=()=>$('about').showModal();
$('increase').onclick=()=>zoom(1.5);$('decrease').onclick=()=>zoom(1/1.5);$('reset').onclick=fit;
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.min(.5,Math.max(-.5,-e.deltaY*.002))),e.offsetX,e.offsetY)},{passive:false});
function hit(x,y){
 if(!$('pins').checked)return -1;
 if(thumbBox){
  const [a,b,c,e]=thumbBox;
  if(x>=a&&x<=a+c&&y>=b&&y<=b+e)return -2;
 }
 let pick=-1,r=12;
 d.points.forEach((p,n)=>{const [a,b]=xy(p.xy),g=Math.hypot(a-x,b-y);if(g<r){r=g;pick=n}});
 return pick;
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);drag={x:e.offsetX,y:e.offsetY,cx,cy};$('tooltip').hidden=true
};
canvas.onpointermove=e=>{
 const x=e.offsetX,y=e.offsetY;
 if(drag){
  cx=drag.cx-(x-drag.x)/scale;cy=drag.cy+(y-drag.y)/scale;render();return;
 }
 const n=hit(x,y),tt=$('tooltip');
 canvas.style.cursor=n!==-1?'pointer':'grab';
 tt.hidden=n<0;
 if(n>=0){tt.textContent=d.points[n].id;tt.style.left=Math.max(48,Math.min(w-48,x))+'px';tt.style.top=Math.max(30,y-12)+'px'}
};
canvas.onpointerup=e=>{
 const n=hit(e.offsetX,e.offsetY);
 if(drag&&Math.hypot(e.offsetX-drag.x,e.offsetY-drag.y)<6){
  if(n>=0)choose(n);if(n===-2)enlarge();
 }
 drag=null;
};
canvas.onpointercancel=()=>{drag=null};canvas.onpointerleave=()=>{$('tooltip').hidden=true};
canvas.onkeydown=e=>{
 switch(e.key){
  case '+':case '=':zoom(1.4);break; case '-':zoom(1/1.4);break;
  case 'ArrowUp':cy+=40/scale;break;case 'ArrowDown':cy-=40/scale;break;
  case 'ArrowLeft':cx-=40/scale;break;case 'ArrowRight':cx+=40/scale;break;
  case 'Home':fit();break;default:return;
 }e.preventDefault();render();
};
resize();
function navigate(){
 const [initial,code]=location.hash.slice(1).split('/');
 if(Object.hasOwn(atlas,initial)){area(initial,code);return}
 const group=Object.keys(atlas).find(k=>atlas[k].points.some(p=>p.id===initial));
 area(group||'G1',initial);
}
navigate();window.addEventListener('hashchange',navigate);
new ResizeObserver(resize).observe(canvas);
})();
