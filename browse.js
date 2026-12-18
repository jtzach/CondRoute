/* CondRouteBench photo explorer. Images come from public preview bundles on demand. */
(() => {
  'use strict';
  const get = name => document.getElementById('gl-' + name);
  const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const fmt = n => n.toLocaleString('en-US');
  const sources = ['Seoul','SANPO','WalkScapes'];
  const names = {Seoul:'Seoul', SANPO:'SANPO-Real', WalkScapes:'WalkScapes'};
  const perPage = 12, modal = get('dialog');
  const metadata = {
    Seoul: ['Lieu et al. (2026)', 'CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    SANPO: ['Waghmare et al. (2025)', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
    WalkScapes: ['© 2026 Kacper Chabros et al.', 'CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0/']
  };
  const labels = {
    width15: ['Width < 1.5 m', v => v[0] < 1.5],
    width20: ['Width ≥ 2 m', v => v[0] >= 2],
    run: ['Running slope > 3°', v => v[1] > 3],
    cross: ['Cross slope > 2°', v => v[2] > 2],
    surface: ['Pavement grades B–D', v => v[3] !== 'A'],
    green: ['Greenery ≥ 15%', v => v[0] >= 15],
    car: ['Vehicles ≥ 1%', v => v[1] >= 1],
    people: ['People ≥ 1%', v => v[2] >= 1],
    quiet: ['People < 1%', v => v[2] < 1],
    park: ['Greenery ≥ 15%, vehicles < 1%', v => v[0] >= 15 && v[1] < 1]
  };
  const sets = [['Seoul',['width15','width20','run','cross','surface']],['Visual',['green','car','people','quiet','park']]];
  const desc = (s,id) => {
    const file = id.split('/').pop().split('.')[0];
    if(s === 'SANPO') return 'Frame ' + file + ' · ' + id.slice(0,6);
    if(s === 'WalkScapes') return 'PL ' + file.replace(/^poland_/, '');
    return file;
  };
  const records = {};
  sources.forEach(s => {
    records[s] = gallery[s].map(([id,v,a]) => ({s,id,v,a,title:desc(s,id)}));
    // Keep pictures from each compressed preview bundle together on each page.
    if(s === 'WalkScapes') records[s].sort(({a},{a:b}) => {
      if(!a || !b) return Number(!a) - Number(!b);
      return a[0].localeCompare(b[0]) || Number(a[1].slice(1))-Number(b[1].slice(1));
    });
  });
  const all = [];
  for(let i=0; i<Math.max(...sources.map(s=>records[s].length)); i+=4) {
    const group=sources.map(s=>records[s].slice(i,i+4));
    if(!i)group[0].sort((a,b)=>Number(!a.a)-Number(!b.a));
    for(let n=0;n<4;n++)for(const row of group)if(row[n])all.push(row[n]);
  }
  const sourcesEl = get('sources'), search = get('search'), cond = get('condition'), assignment = get('assignment');
  const cards = get('cards'), pages = get('pages'), arrows = get('top');
  let chosen = '', rows = [], page = 1, index = -1;
  const sourceBtns = ['',...sources].map(s => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.source = s;
    button.innerHTML = (names[s] || 'All photos') + ' <small>' + fmt((records[s] || all).length) + '</small>';
    button.onclick = () => { chosen=s; setOptions(); draw(1); };
    sourcesEl.append(button);
    return button;
  });
  for(let n=1;n<=10;n++){
    const num = String(n).padStart(2,'0');
    assignment.add(new Option('Map '+num,'map_'+num));
  }
  function setOptions(){
    const keep = cond.value;
    sourceBtns.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.source===chosen)));
    cond.replaceChildren(new Option('Any condition',''));
    for (const [group,keys] of sets) {
      if(chosen && (chosen==='Seoul') !== (group==='Seoul')) continue;
      const opt = document.createElement('optgroup');
      opt.label = group==='Seoul' ? 'Seoul measurements' : 'Visible share of image';
      for(const k of keys) opt.append(new Option(labels[k][0],k));
      cond.append(opt);
    }
    if([...cond.options].some(o=>o.value===keep)) cond.value=keep;
  }
  function matches(r,q){
    const type = assignment.value;
    if(type==='pool' && r.a || type==='mapped' && !r.a || type.startsWith('map_') && r.a?.[0]!==type) return false;
    if(cond.value){
      const key = cond.value;
      if((r.s==='Seoul') !== sets[0][1].includes(key) || !labels[key][1](r.v)) return false;
    }
    return !q || (r.id+' '+r.title+' '+names[r.s]).toLowerCase().includes(q);
  }
  function save(current){
    const params=new URLSearchParams();
    if(chosen || current) params.set('source',current?.s || chosen);
    if(current) params.set('id',current.id);
    else {
      if(search.value.trim()) params.set('q',search.value.trim());
      if(cond.value) params.set('condition',cond.value);
      if(assignment.value) params.set('assignment',assignment.value);
      if(page>1) params.set('page',String(page));
    }
    try{history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))}catch(e){/* Offline file URLs may block history updates. */}
  }
  function reset(){
    search.value=cond.value=assignment.value=chosen='';
    setOptions();
    draw(1);
  }
  get('reset').addEventListener('click',reset);
  assignment.onchange=cond.onchange=()=>draw(1);
  search.oninput=()=>draw(1);
  function magnitude(value){
    if(value===0) return '0%';
    if(value<.1) return '<0.1%';
    if(value<1 && value>=.95) return '<1%';
    if(value<15 && value>=14.95) return '<15%';
    return Number(value.toFixed(1))+'%';
  }
  function mapName(a){ return 'Map '+a[0].slice(-2)+' · '+a[1] }
  function brief({s,v}){
    return s==='Seoul'
      ? [['Width',v[0]+' m'],['Cross slope',v[2]+'°']]
      : [['Green',magnitude(v[0])],['Vehicles',magnitude(v[1])],['People',magnitude(v[2])]];
  }
  const lazy = 'IntersectionObserver' in window ? new IntersectionObserver(items=>{
    for(const item of items) if(item.isIntersecting){
      const img=item.target;
      lazy.unobserve(img);
      if(img.isConnected) window.condImage(img,img.dataset.source,img.dataset.id);
    }
  },{rootMargin:'200px 0px'}) : null;
  function makeCard(r,i){
    const b = document.createElement('button'), fields=brief(r);
    b.type='button';
    b.className='gl-card';
    b.setAttribute('aria-haspopup','dialog');
    b.dataset.index=i;
    b.innerHTML='<span class="gl-frame"><img alt="" decoding="async"><span class="gl-badge">'+names[r.s]+'</span><span class="gl-expand" aria-hidden="true">⤢</span></span>'+
      '<span class="gl-body"><span class="gl-title"><strong>'+esc(r.title)+'</strong><small>'+(r.a?mapName(r.a):'Photo pool')+'</small></span>'+
      '<span class="gl-labels">'+fields.map(([name,value])=>'<span>'+name+' <b>'+esc(value)+'</b></span>').join('')+'</span></span>';
    b.onclick=()=>open(i);
    const img=b.querySelector('img');
    img.dataset.source=r.s;
    img.dataset.id=r.id;
    if(lazy) lazy.observe(img);
    else window.condImage(img,r.s,r.id);
    return b;
  }
  function jump(target){
    draw(target);
    document.querySelector('#gallery .gl-controls').scrollIntoView({block:'start'});
    const go=pages.querySelector('[aria-current]');
    if(go) go.focus({preventScroll:true});
  }
  function pager(container,label,target,title,current=false){
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;
    b.disabled=target<1 || target>Math.ceil(rows.length/perPage);
    b.setAttribute('aria-label',title);
    if(current)b.setAttribute('aria-current','page');
    b.onclick=()=>jump(target);
    container.append(b);
  }
  function draw(target,update=true){
    const q=search.value.trim().toLowerCase();
    rows=(records[chosen] || all).filter(r=>matches(r,q));
    const total=Math.ceil(rows.length/perPage);
    page=Math.max(1,Math.min(target,total));
    const start=(page-1)*perPage, end=Math.min(start+perPage,rows.length);
    get('count').textContent=rows.length?fmt(start+1)+'–'+fmt(end)+' of '+fmt(rows.length)+(rows.length===1?' photo':' photos'):'No photos found';
    lazy?.disconnect();
    cards.replaceChildren(); arrows.replaceChildren(); pages.replaceChildren();
    rows.slice(start,end).forEach((r,i)=>cards.append(makeCard(r,start+i)));
    if(!rows.length){
      cards.innerHTML='<div class="gl-empty">No photographs match these filters.<br><button type="button">Show all photos</button></div>';
      cards.querySelector('button').onclick=reset;
    }
    if(total>1){
      for(const host of [arrows,pages]) pager(host,'←',page-1,'Previous page');
      const list=[1,page-1,page,page+1,total].filter((n,i,a)=>n>=1 && n<=total && a.indexOf(n)===i);
      let prev=0;
      for(const n of list){
        if(n>prev+1)pages.append('…');
        pager(pages,n,n,'Page '+n,n===page);
        prev=n;
      }
      for(const host of [arrows,pages]) pager(host,'→',page+1,'Next page');
    }
    if(update) save();
  }
  function detail(r){
    const [a,b,c,grade]=r.v;
    const seoul=r.s==='Seoul';
    const note=seoul?'Width and slopes were measured in the field. Three raters graded the pavement by majority vote.':'These values are shares of image pixels from '+(r.s==='SANPO'?'human-labeled masks.':'human-refined masks.');
    const facts=seoul ? [
      ['Clear width','A1 requires 1.5 m, A2 needs 2 m',a+' m',a>=2?'Both pass':a>=1.5?'A1 only':'Below both',a<2],
      ['Running slope','A3 requires ≤ 3°',b+'°',b<=3?'Within limit':'Over limit',b>3],
      ['Cross slope','A4 requires ≤ 2°',c+'°',c<=2?'Within limit':'Over limit',c>2],
      ['Pavement','A2 and A5 prefer grade A','Grade '+grade,grade==='A'?'Preferred':'Less preferred',grade!=='A']
    ] : [
      ['Greenery','C1 and C5 prefer ≥ 15%',magnitude(a),a>=15?'At least 15%':'Below 15%',a<15],
      ['Motor vehicles','C2 and C5 prefer < 1%',magnitude(b),b<1?'Below 1%':'At least 1%',b>=1],
      ['People and riders','C3 prefers < 1%, C4 prefers ≥ 1%',magnitude(c),c<1?'C3 preference':'C4 preference',false]
    ];
    const [author,license,url]=metadata[r.s];
    let links='';
    if(r.a){
      const p=new URLSearchParams({source:r.s,map:r.a[0],edge:r.a[1]});
      links+='<a href="index.html?'+esc(p)+'">Explore '+mapName(r.a)+' →</a>';
    }
    if(seoul) links+='<a href="seoul/index.html#'+encodeURIComponent(r.id)+'">Find in Seoul atlas →</a>';
    if(!links) links='<a href="personas.html">Explore the personas →</a>';
    return '<p class="gl-eyebrow">'+names[r.s]+' · '+(seoul?'Accessibility':'Visual comfort')+'</p>'+
      '<h2 id="gl-name">'+esc(r.title)+'</h2><p>'+note+'</p>'+
      '<ul class="gl-facts">'+facts.map(([name,rule,value,meaning,warn])=>'<li><span>'+name+'<small>'+esc(rule)+'</small></span><strong'+(warn?' class="gl-under"':'')+'>'+esc(value)+'<small>'+esc(meaning)+'</small></strong></li>').join('')+'</ul>'+
      (!r.a?'<p>Used in the image evaluation. Outside the first route assignment.</p>':'')+
      '<div class="gl-links">'+links+'</div>'+
      (r.s!=='Seoul'?'<details><summary>Original photo ID</summary><code>'+esc(r.id)+'</code></details>':'')+
      '<p class="gl-cite">'+author+' · <a href="'+url+'">'+license+'</a><br>Resized preview · <a href="#credits" id="gl-credit-jump">Credits and terms</a></p>';
  }
  function centerImage(){
    const viewport=get('visual');
    viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
  }
  function zoom(enabled){
    modal.classList.toggle('gl-large',enabled);
    get('zoom').setAttribute('aria-pressed',String(enabled));
    get('zoom').textContent=enabled?'Details':'Enlarge';
    centerImage();
    modal.scrollTop=0;
  }
  function open(i){
    const r=rows[i];
    if(!r)return;
    index=i;
    const img=get('image');
    img.alt=names[r.s]+' · '+r.title+'. '+brief(r).map(([field,value])=>field+' '+value).join(', ');
    window.condImage(img,r.s,r.id);
    get('detail').innerHTML=detail(r);
    get('credit-jump').onclick=e=>{e.preventDefault(); goCredits=true; modal.close()};
    get('position').textContent=fmt(i+1)+' / '+fmt(rows.length);
    get('prev').disabled=i===0;
    get('next').disabled=i+1===rows.length;
    if(!modal.open)modal.showModal();
    centerImage();
    modal.scrollTop=0;
    save(r);
  }
  let goCredits=false;
  get('close').onclick=()=>modal.close();
  get('prev').onclick=()=>open(index-1);
  get('next').onclick=()=>open(index+1);
  get('zoom').onclick=get('visual').onclick=()=>zoom(!modal.classList.contains('gl-large'));
  modal.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      open(index+(e.key==='ArrowRight'?1:-1));
    }else if(e.key==='Escape' && modal.classList.contains('gl-large')){
      e.preventDefault(); zoom(false);
    }
  });
  modal.addEventListener('click',e=>{
    if(e.target!==modal) return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)modal.close();
  });
  modal.addEventListener('close',()=>{
    zoom(false);
    const goal=Math.floor(index/perPage)+1;
    if(goal!==page)draw(goal);
    else save();
    if(goCredits){goCredits=false; location.hash='credits'}
    else {
      const card=cards.querySelector('[data-index="'+index+'"]');
      if(card){
        card.focus({preventScroll:true});
        card.scrollIntoView({block:'nearest'});
      }
    }
    index=-1;
  });
  const url=new URLSearchParams(location.search);
  chosen=sources.find(s=>s.toLowerCase()===(url.get('source')||'').toLowerCase())||'';
  setOptions();
  const id=url.get('id');
  const goal=id?(records[chosen]||all).findIndex(r=>r.id===id):-1;
  if(goal>=0){
    draw(Math.floor(goal/perPage)+1,false);
    open(goal);
  }else{
    search.value=url.get('q')||id||'';
    for(const [name,select] of [['condition',cond],['assignment',assignment]]){
      if([...select.options].some(o=>o.value===url.get(name)))select.value=url.get(name);
    }
    draw(parseInt(url.get('page'),10)||1,false);
  }
})();

