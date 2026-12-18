// No dependencies, permissions or network services. This browser remembers three small things:
//  - 'complete'  the film was finished once, which unlocks the chapter library
//  - 'resume'    where you stopped, so a refresh continues instead of starting over
//  - 'muted'     whether you turned the music off
// The film runs on its own clock. The music is a separate playlist (see story.music),
// so any song can play behind the film without affecting its timing.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const app=$('app'),canvas=$('screen'),score=$('score'),seek=$('seek');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const assets={},key='radhee.cinema.v3.complete',saveKey='radhee.cinema.v3.resume',muteKey='radhee.cinema.v3.muted';
  const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const store={
    get(k){try{return localStorage.getItem(k)}catch{return null}},
    set(k,v){try{localStorage.setItem(k,v)}catch{}},
    del(k){try{localStorage.removeItem(k)}catch{}}
  };
  const playlist=(story.music&&story.music.tracks)||[];
  const MASTER=(story.music&&story.music.volume)||.85,FADE_IN=2.5,FADE_OUT=3.5;
  let mode='cover',playing=false,ready=false,done=store.get(key)==='yes',t=0,from=0,to=story.duration;
  let time0=0,offset=0,frame=-100,redraw=true,hideTimer,statusTimer,lastSave=0;
  let renderer,resume=null;
  // Music state: which song, where to start it, and whether music should be running.
  let track=0,pendingTime=0,startAt=0,wantMusic=false,musicDead=false,failed=0,fadeStart=0;
  score.muted=store.get(muteKey)==='yes';

  function button(id,icon,label){
    const b=$(id);
    b.querySelector('use').setAttribute('href','#'+icon);
    b.setAttribute('aria-label',label);b.title=label;
  }
  function notice(s,keep=false){
    clearTimeout(statusTimer);$('status').textContent=s;$('status').hidden=false;
    if(!keep)statusTimer=setTimeout(()=>$('status').hidden=true,3200);
  }
  function hideNotice(){clearTimeout(statusTimer);$('status').hidden=true}
  function resize(){
    const r=app.getBoundingClientRect();
    // Bound GPU memory both for high-DPI phones and a 4K monitor.
    const scale=Math.min(2.5,devicePixelRatio||1,Math.sqrt(2500000/(r.width*r.height)));
    canvas.width=Math.max(1,Math.round(r.width*scale));canvas.height=Math.max(1,Math.round(r.height*scale));redraw=true;
  }
  function reveal(){
    app.classList.remove('idle');clearTimeout(hideTimer);
    if(playing)hideTimer=setTimeout(()=>{
      if(playing&&!seek.matches(':active')&&!document.querySelector(':focus-visible'))app.classList.add('idle');
    },2700);
  }

  // ---------- Saved position ----------
  function readResume(){
    try{
      const r=JSON.parse(store.get(saveKey)||'null');
      if(r&&Number.isFinite(r.t)&&r.t>=3&&r.t<=story.duration-4)
        return {t:r.t,track:Number.isInteger(r.track)&&r.track>=0?r.track:0,mt:Number.isFinite(r.mt)&&r.mt>0?r.mt:0};
    }catch{}
    return null;
  }
  function forget(){resume=null;store.del(saveKey)}
  // Only the whole film is remembered. Replaying a single chapter never overwrites it.
  function remember(){
    if(!ready||mode!=='play'||from!==0||to!==story.duration)return;
    const now=playing?Math.min(to,continuous()):t;
    if(now<3||now>to-4){forget();return}
    resume={t:now,track,mt:musicTime()};
    store.set(saveKey,JSON.stringify(resume));
  }
  function updateCover(){
    if(!ready)return;
    $('start').querySelector('span').textContent=resume?'Continue from '+fmt(resume.t):'Begin our journey';
    $('restart').hidden=!resume;
    $('links').hidden=$('restart').hidden&&$('browse').hidden;
  }

  function display(next){
    mode=next;app.dataset.screen=mode;
    $('cover').hidden=mode!=='cover';$('shade').hidden=mode!=='cover';
    $('player').hidden=mode!=='play';$('library').hidden=mode!=='library';
    $('openChapters').hidden=!done;$('browse').hidden=!done;
    $('home').disabled=mode==='cover';
    $('home').title=mode==='cover'?'Suraj & Vaishno':'Return to cover';
    if(mode==='library')$('library').scrollTop=0;
    hideNotice();updateCover();
    reveal();redraw=true;
  }
  function setUI(){
    button('toggle',playing?'pause':'play',playing?'Pause':'Play');
    reveal();
  }

  // ---------- Music ----------
  function musicTime(){return score.getAttribute('src')?(+score.currentTime||0):pendingTime}
  function loadTrack(i,at=0){
    if(!playlist.length)return;
    track=((i%playlist.length)+playlist.length)%playlist.length;
    score.volume=0;startAt=at;fadeStart=performance.now();
    score.src=playlist[track];
  }
  function musicPlay(){
    wantMusic=true;
    if(!playlist.length||musicDead)return;
    if(!score.getAttribute('src')){loadTrack(track,pendingTime);pendingTime=0}
    fadeStart=performance.now();mix();
    const p=score.play();
    if(p&&p.catch)p.catch(()=>{});
  }
  function musicStop(){wantMusic=false;score.pause()}
  function restartMusic(){
    track=0;pendingTime=0;startAt=0;
    if(score.getAttribute('src')){score.pause();score.removeAttribute('src');score.load()}
  }
  // Soft fade at the start and end of every song, and a gentle fade-in after every pause.
  function mix(){
    if(!score.getAttribute('src'))return;
    const d=score.duration,c=score.currentTime||0;
    let v=MASTER*Math.min(1,(performance.now()-fadeStart)/1600);
    if(isFinite(d)&&d>0)v*=Math.min(1,c/FADE_IN,(d-c)/FADE_OUT);
    score.volume=Math.max(0,Math.min(1,v));
  }
  setInterval(mix,100);
  score.addEventListener('loadedmetadata',()=>{
    if(startAt>0){try{score.currentTime=Math.min(startAt,Math.max(0,score.duration-3))}catch{}}
    startAt=0;
  });
  score.addEventListener('playing',()=>{failed=0});
  // A song that is missing or cannot be decoded is skipped. If none work the film plays silently.
  score.addEventListener('error',()=>{
    if(!score.getAttribute('src'))return;
    if(++failed>=playlist.length){
      musicDead=true;notice('The music files were not found, so the film will play without music.');return;
    }
    loadTrack(track+1);
    if(wantMusic)musicPlay();
  });
  score.addEventListener('ended',()=>{
    loadTrack(track+1);
    if(wantMusic)musicPlay();
  });
  function updateMusic(){button('music',score.muted?'mute':'sound',score.muted?'Turn on music':'Mute music')}
  function music(){
    score.muted=!score.muted;store.set(muteKey,score.muted?'yes':'no');
    updateMusic();
    if(mode!=='play')notice(score.muted?'Music off':'Music will start with the film.');
  }

  // ---------- Film clock ----------
  function continuous(){return offset+(performance.now()-time0)/1000}
  function halt(){
    if(playing)t=Math.min(to-.01,continuous());
    playing=false;setUI();
  }
  function pause(){halt();musicStop()}
  function play(){
    if(!ready)return;
    offset=t;time0=performance.now();
    playing=true;hideNotice();setUI();musicPlay();
  }
  function toggle(){
    if(mode!=='play')return;
    if(playing){pause();remember()}else play();
  }
  // at = where in the film to start. fresh = also restart the playlist and forget the saved spot.
  function begin(s=0,e=story.duration,at=s,fresh=false){
    if(!ready)return;
    pause();
    if(fresh){forget();restartMusic()}
    t=at;from=s;to=e;seek.min=from;seek.max=to;
    display('play');info();play();
  }
  function go(target){
    t=Math.max(from,Math.min(to-.01,target));offset=t;time0=performance.now();
    info();redraw=true;reveal();
  }
  function finish(){
    // The music keeps playing softly on the final screen.
    halt();
    if(to===story.duration){
      done=true;forget();
      store.set(key,'yes');
    }
    display('library');
  }
  function toCover(){remember();pause();display('cover')}
  function narration(x){
    const [, ,heading,body,time]=story.shots[shotAt(x)];
    const title=/[.!?…!”]$/.test(heading)?heading:heading+'.';
    return [time,title,body].filter(Boolean).join(' ');
  }
  function info(){
    const active=story.chapters.filter(c=>t>=c[0]).pop();
    if($('now').textContent!==active[1])$('now').textContent=active[1];
    $('elapsed').textContent=fmt(t-from)+' / '+fmt(to-from);
    seek.value=t;seek.style.setProperty('--done',(100*(t-from)/(to-from))+'%');
    seek.setAttribute('aria-valuetext',fmt(t-from)+' of '+fmt(to-from));
    const line=narration(t);
    if($('transcript').textContent!==line)$('transcript').textContent=line;
  }
  function animate(now){
    requestAnimationFrame(animate);
    if(!ready||document.hidden||mode==='library')return;
    if(!redraw&&now-frame<1000/32)return;
    if(mode==='cover'){
      if(redraw||!motion.matches)renderer(motion.matches?0:now/1000,'cover');
    }else if(playing||redraw){
      if(playing)t=continuous();
      if(t>=to-.01)return finish();
      renderer(t,'play',to);info();
      if(playing&&now-lastSave>1000){lastSave=now;remember()}
    }
    frame=now;redraw=false;
  }
  // After a refresh the film returns to the same frame, paused. One tap carries on
  // (browsers only allow music to start after a tap).
  function restoreSession(){
    from=0;to=story.duration;seek.min=from;seek.max=to;
    t=resume.t;offset=t;
    display('play');info();setUI();
    notice('Welcome back. Tap anywhere to continue from '+fmt(t)+'.',true);
  }

  function menu(){
    story.chapters.forEach(([s,title,art],i)=>{
      const e=story.chapters[i+1]?.[0]??story.duration;
      const b=document.createElement('button');
      b.innerHTML='<canvas aria-hidden="true" width="380" height="248"></canvas><span>'+title+'</span><small>'+fmt(e-s)+'</small>';
      const img=assets[art],c=b.querySelector('canvas'),ctx=c.getContext('2d');
      const w=img.width,h=(['night','mandap'].includes(art)?img.height:Math.floor(img.height/2))-8;
      const sc=Math.max(c.width/w,c.height/h);
      ctx.drawImage(img,0,4,w,h,(c.width-w*sc)/2,(c.height-h*sc)/2,w*sc,h*sc);
      if(art==='mandap'){
        const frame=document.createElement('canvas');
        frame.width=640;frame.height=360;
        Cinema(frame,assets)(255.12);
        ctx.drawImage(frame,146,6,350,228,0,0,c.width,c.height);
      }
      b.onclick=()=>begin(s,e);$('list').append(b);
    });
    story.flowers.forEach((message,i)=>{
      const b=document.createElement('button');
      b.style.color=['#f9b0bd','#ffa566','#ffeead','#fab5e0','#e99baf'][i];
      b.setAttribute('aria-label','Open flower '+(i+1));b.setAttribute('aria-pressed','false');
      b.innerHTML='<svg viewBox="-24 -24 48 48" aria-hidden="true">'+Array.from({length:7},(_,j)=>'<ellipse cy="-10" rx="6" ry="11" transform="rotate('+360*j/7+')" />').join('')+'<circle r="6" fill="#b24b40"/><circle r="4" fill="#ffdf80"/></svg>';
      b.onclick=()=>{
        for(let f of $('flowers').children)f.setAttribute('aria-pressed','false');
        b.setAttribute('aria-pressed','true');$('note').textContent=message;
      };
      $('flowers').append(b);
    });
  }
  updateMusic();
  $('music').onclick=music;
  $('home').onclick=toCover;
  $('start').onclick=()=>resume?begin(0,story.duration,resume.t):begin(0,story.duration,0,true);
  $('restart').onclick=$('all').onclick=()=>begin(0,story.duration,0,true);
  $('toggle').onclick=toggle;
  $('replay').onclick=()=>begin(from,to,from,from===0&&to===story.duration);
  $('browse').onclick=$('openChapters').onclick=()=>{remember();halt();display('library')};
  seek.oninput=()=>go(+seek.value);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){remember();pause()}});
  window.addEventListener('pagehide',remember);
  document.addEventListener('keydown',e=>{
    reveal();
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&mode==='library')toCover();
    if(e.key.toLowerCase()==='m')music();
    if(mode!=='play'||e.target===seek)return;
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();go(t+(e.key==='ArrowLeft'?-5:5));
    }
  });
  app.addEventListener('pointermove',reveal);
  app.addEventListener('focusin',reveal);
  $('player').addEventListener('click',e=>{
    if(e.target!==$('player'))return;
    if(app.classList.contains('idle')&&e.pointerType!=='mouse'){reveal();return}
    toggle();
  });
  $('full').hidden=!document.fullscreenEnabled;
  $('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await app.requestFullscreen();
    }catch{notice('Full screen is unavailable in this browser.')}
  };
  document.addEventListener('fullscreenchange',()=>{
    const full=!!document.fullscreenElement;
    button('full',full?'small':'wide',full?'Leave full screen':'Full screen');resize();
  });
  window.addEventListener('resize',resize);
  async function load(){
    display('cover');resize();$('browse').hidden=true;
    const names=["blessing", "bus", "dawn", "door", "gallery", "glance", "home", "mandap", "mirror", "night", "office", "pack", "prayer", "proposal", "return", "ride", "stars", "steps", "thread", "tiffin", "trip", "turns", "vows"];
    const pictures=names.map(name=>new Promise((res,rej)=>{
      const im=new Image();im.onload=()=>{assets[name]=im;res()};im.onerror=()=>rej(new Error('assets/'+name+'.webp'));
      im.src='assets/'+name+'.webp';
    }));
    const fonts=['Poem','Verse','Sans'].map(font=>document.fonts.load('24px '+font));
    try{
      await Promise.all([...pictures,...fonts]);
      renderer=Cinema(canvas,assets);renderer(0,'cover');
      menu();$('browse').hidden=!done;ready=true;$('start').disabled=false;
      resume=readResume();
      if(resume){
        // Pick the same song and the same spot inside it.
        const tr=playlist.length?resume.track%playlist.length:0;
        if(tr!==resume.track)resume.mt=0;
        track=tr;pendingTime=resume.mt;
        restoreSession();
      }else updateCover();
      requestAnimationFrame(animate);
    }catch(err){
      notice('Could not load the film. Extract the entire ZIP and open index.html with Live Server. '+err.message,true);
    }
  }
  load();
})();
