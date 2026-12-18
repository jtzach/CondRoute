// The tour works from a local folder as well as over HTTP. All chapter and cue
// text is loaded by a plain script tag so playback needs no local file requests.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const player = $('player'), video = $('video'), surface = $('surface');
  const data = window.TOUR, seek = $('seek'), captions = $('captions');
  const nativeTrack = () => {
    // Cross-file <track> loads can be blocked on file://. The main player uses
    // the same timed text directly, including on an offline machine.
    if (location.protocol !== 'file:') {
      const el = document.createElement('track');
      Object.assign(el, {kind:'captions', label:'English', srclang:'en', src:'captions.vtt'});
      video.appendChild(el);
    }
  };
  if (!data || !Array.isArray(data.chapters) || !data.chapters.length ||
      !Array.isArray(data.cues) || !data.cues.length || !video.canPlayType) {
    nativeTrack();
    return;
  }
  const ordered = rows => rows.map(row => ({...row, start:Number(row.start)}))
    .filter(row => Number.isFinite(row.start)).sort((a,b) => a.start-b.start);
  const chapters = ordered(data.chapters), cues = ordered(data.cues);
  if (!chapters.length || !cues.length) return;
  const home = 'https://jtzach.github.io/CondRoute/';
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
  const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
  const duration = () => Number.isFinite(video.duration) && video.duration>0 ? video.duration : 300;
  const at = (rows,t) => {
    let a=0, b=rows.length;
    while (a<b) {
      const i=(a+b)>>1;
      if (rows[i].start<=t) a=i+1;
      else b=i;
    }
    return a-1;
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const setIcon = (id,icon,label,shortcut) => {
    const btn=$(id);
    btn.querySelector('use').setAttribute('href','#'+icon);
    btn.setAttribute('aria-label',label);
    btn.title=label+' ('+shortcut+')';
  };
  const showError = msg => {
    $('error').textContent=msg;
    $('error').hidden=!msg;
  };
  const fileError = () => showError('The video could not load. Check your connection, then reload the page or download the video.');
  const play = async () => {
    if (video.error) return fileError();
    try {
      if (video.ended) video.currentTime=0;
      await video.play();
      showError('');
    } catch (e) {
      if (e.name!=='AbortError') showError('Playback could not start. Press Play again or use Download video to open the MP4 directly.');
    }
  };
  const toggle = () => (video.paused || video.ended) ? play() : video.pause();
  const jump = (time,resume=false) => {
    video.currentTime=clamp(time,0,duration());
    sync();
    if (resume) play();
  };
  let chapter=-1, cue=-1, captionCue=-1, cc=false, following=true;
  let frame=0, idleTimer=0, fullNativeTrack=null, movingSeek=false;
  const tabs=[$('chapterTab'),$('textTab')], lists=[$('chapters'),$('transcript')];
  const rows = [chapters,cues].map((group,idx) => group.map((item,n) => {
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='entry '+(idx===0?'step':'lineCue');
    if (idx===0) {
      const pin=document.createElement('span');
      pin.className='pin';
      pin.setAttribute('aria-hidden','true');
      btn.append(pin);
    }
    const time=document.createElement('time'), text=document.createElement('span');
    time.dateTime='PT'+item.start+'S';
    time.textContent=clock(item.start);
    text.textContent=(idx===0?item.title:item.text)||'';
    btn.append(time,text);
    btn.addEventListener('click',() => {
      following=true;
      $('follow').hidden=true;
      jump(item.start,true);
    });
    lists[idx].append(btn);
    return btn;
  }));
  const ensureVisible = (idx,n,immediate=false) => {
    const el=rows[idx][n], parent=lists[idx];
    if (!el || parent.hidden || (idx===1 && !following)) return;
    const target=el.getBoundingClientRect(), box=parent.getBoundingClientRect();
    if (target.top<box.top || target.bottom>box.bottom) {
      parent.scrollTo({top:parent.scrollTop+target.top-box.top-(box.height-target.height)*.4,
        behavior:immediate||reduced.matches?'auto':'smooth'});
    }
  };
  const switchTab = idx => {
    tabs.forEach((tab,i) => {
      tab.tabIndex=i===idx?0:-1;
      tab.setAttribute('aria-selected',String(i===idx));
      lists[i].hidden=i!==idx;
    });
    following=true;
    $('follow').hidden=true;
    ensureVisible(idx,idx===0?chapter:cue,true);
  };
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>switchTab(i));
    tab.addEventListener('keydown',e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?1:1-i;
      switchTab(next);
      tabs[next].focus();
    });
  });
  const detachTranscript=() => {
    if (lists[1].scrollHeight<=lists[1].clientHeight) return;
    following=false;
    $('follow').hidden=false;
  };
  for (const type of ['wheel','touchmove']) lists[1].addEventListener(type,detachTranscript,{passive:true});
  lists[1].addEventListener('keydown',e => {
    if (['Tab','PageUp','PageDown','ArrowUp','ArrowDown','Home','End'].includes(e.key)) detachTranscript();
  });
  $('follow').addEventListener('click',()=>{
    following=true;
    $('follow').hidden=true;
    ensureVisible(1,cue);
  });
  const updateChapter=i => {
    chapter=i;
    const item=chapters[i];
    $('title').textContent=item.title;
    $('number').textContent='Chapter '+String(i+1).padStart(2,'0')+' of '+String(chapters.length).padStart(2,'0');
    $('summary').textContent=item.summary||'';
    $('summary').hidden=!item.summary;
    let url;
    try { url=new URL(item.url||home,home); } catch { url=new URL(home); }
    const local=item.url==='explorer/index.html';
    $('open').setAttribute('href',local?'explorer/index.html':(url.protocol==='https:'?url.href:home));
    $('openLabel').textContent=local?'Open request explorer':'Explore this view';
    rows[0].forEach((row,n)=>{
      row.classList.toggle('past',n<i);
      if (i===n) row.setAttribute('aria-current','true');
      else row.removeAttribute('aria-current');
    });
    ensureVisible(0,i);
  };
  const updateText=t => {
    const i=at(cues,t);
    if (i!==cue) {
      if (cue>=0) rows[1][cue].removeAttribute('aria-current');
      cue=i;
      if (i>=0) {
        rows[1][i].setAttribute('aria-current','true');
        ensureVisible(1,i);
      }
    }
    const active=cc && i>=0 && t<cues[i].end && !video.ended ? i : -1;
    if (active!==captionCue) {
      captionCue=active;
      captions.hidden=active<0;
      // Keep overlays clear of the route, scores and street-level evidence.
      const upper=[[6,12],[18,24],[53,63],[65,75],[95,98],[120,124],[143,151],[159,166],[198,207],[225,241],[253,276],[282,290],[290,299]];
      captions.classList.toggle('upper',active>=0 && upper.some(([a,b])=>cues[active].start>=a && cues[active].start<b));
      captions.textContent=active<0?'':cues[active].text;
    }
  };
  const sync = () => {
    const t=video.currentTime||0, d=duration();
    if (!movingSeek) seek.value=String(t);
    $('played').style.width=(100*t/d)+'%';
    const label=clock(t);
    if ($('elapsed').textContent!==label) $('elapsed').textContent=label;
    const i=Math.max(0,at(chapters,t));
    if (i!==chapter) updateChapter(i);
    const accessible=label+' of '+clock(d)+', '+chapters[i].title;
    if (seek.getAttribute('aria-valuetext')!==accessible) seek.setAttribute('aria-valuetext',accessible);
    updateText(t);
    // Keep a paused frame clear so the map and its labels remain readable.
    surface.classList.toggle('firstFrame',t<.05);
    surface.classList.toggle('hiddenOrb',!(video.ended || (video.paused && t<.05)));
  };
  const refresh = () => {
    sync();
    if (!video.paused && !video.ended) frame=requestAnimationFrame(refresh);
  };
  const metadata=() => {
    const d=duration();
    seek.max=String(d);
    $('duration').textContent=clock(Math.round(d));
    $('marks').replaceChildren();
    chapters.slice(1).forEach(item => {
      if (item.start>=d) return;
      const tick=document.createElement('i');
      tick.className='tick';
      tick.style.left=(100*item.start/d)+'%';
      $('marks').append(tick);
    });
    sync();
  };
  const showControls=() => {
    clearTimeout(idleTimer);
    player.classList.remove('idle');
    if (document.fullscreenElement===player && !video.paused) {
      idleTimer=setTimeout(()=>{
        if (!$('controls').matches(':hover') && !$('controls').querySelector(':focus-visible') && !video.paused) player.classList.add('idle');
      },3000);
    }
  };
  const playback=() => {
    const stopped=video.paused||video.ended;
    const label=video.ended?'Replay':stopped?'Play':'Pause';
    setIcon('toggle',stopped?'iPlay':'iPause',label,'K');
    surface.setAttribute('aria-label',label+' guided tour');
    cancelAnimationFrame(frame);
    refresh();
    showControls();
  };
  for (const event of ['play','pause','ended']) video.addEventListener(event,playback);
  for (const event of ['loadedmetadata','durationchange']) video.addEventListener(event,metadata);
  for (const event of ['timeupdate','seeking','seeked']) video.addEventListener(event,sync);
  video.addEventListener('error',fileError);
  video.querySelector('source').addEventListener('error',fileError);
  video.addEventListener('canplay',()=>showError(''));
  $('toggle').addEventListener('click',toggle);
  surface.addEventListener('click',()=>{
    if (player.classList.contains('idle') && matchMedia('(pointer:coarse)').matches) showControls();
    else toggle();
  });
  $('back').addEventListener('click',()=>jump(video.currentTime-10));
  $('forward').addEventListener('click',()=>jump(video.currentTime+10));
  seek.addEventListener('input',()=>{
    movingSeek=true;
    jump(seek.valueAsNumber);
  });
  for (const event of ['change','blur','pointercancel']) seek.addEventListener(event,()=>{movingSeek=false;sync()});
  const tip=$('tip');
  seek.addEventListener('pointermove',e => {
    const rect=seek.getBoundingClientRect(), x=clamp(e.clientX-rect.left,0,rect.width);
    const t=x/rect.width*duration(), i=Math.max(0,at(chapters,t));
    tip.hidden=false;
    tip.textContent=clock(t)+' · '+chapters[i].title;
    tip.style.left=clamp(x-tip.offsetWidth/2,0,Math.max(0,rect.width-tip.offsetWidth))+'px';
  });
  for (const event of ['pointerleave','pointerup','pointercancel']) seek.addEventListener(event,()=>{tip.hidden=true});
  const volumeState=() => {
    const volume=video.muted?0:video.volume;
    $('volume').value=String(volume);
    $('volume').setAttribute('aria-valuetext',Math.round(volume*100)+'%');
    $('level').style.width=(volume*100)+'%';
    setIcon('mute',volume>0?'iSound':'iMuted',volume>0?'Mute':'Unmute','M');
  };
  const mute=() => {
    if (video.volume===0) {
      video.volume=.65;
      video.muted=false;
    } else video.muted=!video.muted;
  };
  $('mute').addEventListener('click',mute);
  $('volume').addEventListener('input',e=>{
    video.volume=e.target.valueAsNumber;
    video.muted=video.volume===0;
  });
  video.addEventListener('volumechange',volumeState);
  const toggleCC=()=>{
    cc=!cc;
    $('cc').setAttribute('aria-pressed',String(cc));
    updateText(video.currentTime);
  };
  $('cc').addEventListener('click',toggleCC);
  $('speed').addEventListener('change',e=>video.playbackRate=Number(e.target.value));
  video.addEventListener('ratechange',()=>{
    $('speedText').textContent=video.playbackRate+'×';
    $('speed').value=String(video.playbackRate);
  });
  const fullscreen=async()=>{
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (player.requestFullscreen && document.fullscreenEnabled) await player.requestFullscreen();
      else if (video.webkitEnterFullscreen) {
        if (!fullNativeTrack && window.VTTCue) {
          fullNativeTrack=video.addTextTrack('captions','English','en');
          cues.forEach(c=>fullNativeTrack.addCue(new VTTCue(c.start,c.end,c.text)));
        }
        if (fullNativeTrack) fullNativeTrack.mode=cc?'showing':'disabled';
        video.webkitEnterFullscreen();
      }
    } catch { showError('Full screen is unavailable in this browser. You can still watch in the window.'); setTimeout(()=>showError(''),3500); }
  };
  video.addEventListener('webkitendfullscreen',()=>{
    if (fullNativeTrack) fullNativeTrack.mode='disabled';
  });
  $('expand').hidden=!(document.fullscreenEnabled || video.webkitEnterFullscreen);
  $('expand').addEventListener('click',fullscreen);
  document.addEventListener('fullscreenchange',()=>{
    const full=document.fullscreenElement===player;
    setIcon('expand',full?'iSmall':'iFull',full?'Exit full screen':'Full screen','F');
    showControls();
  });
  player.addEventListener('pointermove',showControls);
  player.addEventListener('focusin',showControls);
  let pointerFocus=false;
  document.addEventListener('pointerdown',()=>{pointerFocus=true},true);
  document.addEventListener('keydown',e=>{
    if (e.key==='Tab') pointerFocus=false;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('select,textarea,[contenteditable=true]')) return;
    const key=e.key.toLowerCase();
    if (key===' ' && !pointerFocus && e.target.closest('button,a')) return;
    if (key.startsWith('arrow') && e.target===$('volume')) return;
    const commands={
      ' ':toggle, k:toggle, j:()=>jump(video.currentTime-10), arrowleft:()=>jump(video.currentTime-10),
      l:()=>jump(video.currentTime+10), arrowright:()=>jump(video.currentTime+10),
      c:toggleCC, m:mute, f:fullscreen
    };
    if (!Object.hasOwn(commands,key)) return;
    e.preventDefault();
    if (e.repeat && !['arrowleft','arrowright','j','l'].includes(key)) return;
    showControls();
    commands[key]();
  });
  // Keep the native controls in place if enhancement cannot initialize.
  $('rail').hidden=$('copy').hidden=$('hint').hidden=false;
  metadata();
  volumeState();
  playback();
  const requested = Number(new URLSearchParams(location.search).get('chapter'));
  if (Number.isInteger(requested) && requested > 0 && requested <= chapters.length) {
    const move = () => jump(chapters[requested-1].start);
    if(video.readyState >= 1) move();
    else video.addEventListener('loadedmetadata',move,{once:true});
  }
  if (video.error || video.networkState===video.NETWORK_NO_SOURCE) fileError();
  video.controls=false;
  video.tabIndex=-1;
  $('controls').hidden=false;
  player.classList.add('ready');
})();
