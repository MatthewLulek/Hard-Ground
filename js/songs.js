'use strict';
// The music. Four songs, a lighter take of three of them, and Oswin. Six more for when the sky does something.
// All of it is recorded, and all of it is in music/. Who played what is in music/credits.txt.
// This decides which one you hear, and when to leave you alone with the birds.
// If the recordings aren't there, audio.js still knows the old songs by heart and plays those.

const SONGS=(()=>{
  const LOCAL=location.protocol==='file:', now=()=>performance.now()/1000, between=(a,b)=>a+Math.random()*(b-a);
  // What plays where. They take turns: the whole band, a rest, then the same song without the tune, a rest, the band again.
  const BOOK={ title:['title'], encore:['title'], day:['day','day_light'], night:['night','night_light'], hollow:['hollow','hollow_light'],
    aurora:['aurora','aurora_village'], stars:['stars','stars_box'], storm:['storm','storm_light'], fog:['fog','fog_light'] };
  const REST={ title:[5,6], encore:[60,90], day:[45,90], night:[45,90], hollow:[30,60], aurora:[45,90], stars:[45,90], storm:[10,20], fog:[45,90] };
  // The northern lights have two songs, and so do the stars. Those keep taking turns from one night to the next, so somebody has to remember whose turn it is (sung).
  const sky=p=>p==='day'||p==='night'||rare(p), rare=p=>p==='storm'||p==='fog'||pair(p), pair=p=>p==='aurora'||p==='stars'; let sung={};
  // How loud, with the slider all the way up. The title has the room to itself, so it gets to be louder.
  // The storm song has to be heard over a storm.
  const LOUD={ title:.73, song:.35, light:.255, band:.73, storm:1.32 }, loud=n=>(n==='title'?LOUD.title:n.startsWith('work')?LOUD.band:n.endsWith('light')?LOUD.light:LOUD.song)*(n.startsWith('storm')?LOUD.storm:1);
  // Moments that happen to other things, too: somebody hitting a rock at the start of the title song, and the loudest part of the storm.
  const HITS={ title:[.36,2.08,3.78,5.47,7.17,8.87,10.54], storm:[111.46] };

  let m=.6, place='', cur=null, quiet=0, turn=0, last=now(), hour0=0, hourT=0, skip=0, stuck=false, woken=false, hush=false, back=0, hit=0;
  const T={}, held={};                             // every recording so far, and where each place's song was when you walked off
  const API={ onWake:null, onHit:null, onFlash:null };

  // ---- one <audio> to a song, so a song you walk away from can pick up where it was
  const FIXED=(()=>{ try{ const a=new Audio(); a.volume=.5; return a.volume!==.5; }catch(e){ return false; } })(); // phones that won't let a page turn itself down
  function get(n){ if(T[n])return T[n]; const a=new Audio(); a.preload='auto'; const t=T[n]={n,a,v:0,rise:1,fall:1,g:null,bad:false,ours:false}; a.addEventListener('error',()=>{ if(a.getAttribute('src'))lose(t); }); return t; }
  function load(n){ const t=get(n); if(!t.a.getAttribute('src')) t.a.src=`music/${n}.mp3`; return t; }
  function lose(t){ t.bad=true; if(cur===t){ cur=null; quiet=1; } if(B.el===t)stop(); }
  function put(t){ const k=clamp(t.v*t.v*loud(t.n)*m), c=SND.ctx(); if(FIXED&&!LOCAL&&c&&!t.g){ try{ t.g=c.createGain(); c.createMediaElementSource(t.a).connect(t.g); t.g.connect(c.destination); }catch(e){ t.g=null; } } if(t.g)t.g.gain.value=k; else if(Math.abs(t.a.volume-k)>.0005||k===0) t.a.volume=k; }
  function play(t){ if(document.hidden){ t.ours=true; return; } t.ours=false; put(t); const p=t.a.play(); if(p)p.then(()=>{ stuck=false; },e=>{ if(e.name==='NotAllowedError')stuck=true; else if(e.name!=='AbortError')lose(t); }); }
  function rest(t){ if(!t.a.paused){ t.a.pause(); t.ours=true; } }

  // ---- which song, and when
  // A song about the sky wants some sky left, or it won't start. These are the seconds it asks for.
  const NEED={ day:60, night:60, aurora:150, stars:110, fog:120, fog_light:72 };
  // The storm song has a storm in it, and that one ends CLEAR seconds after it starts. So the last time through waits for its moment, and it clears up for both of them.
  // Before that there's room for the whole song, and then for the quiet one, if the storm is long enough. LONG is how long they take, and some air.
  const CLEAR=136.4, LONG={ storm:236, storm_light:166 };
  function choose(L0){ if(place==='storm'){ const o=stormLeft()+2; if(o<=CLEAR)return o>CLEAR-15?'storm':''; const n=L0[turn%2]; return o>CLEAR+LONG[n]?n:o>CLEAR+LONG.storm_light?'storm_light':''; }
    const n=L0[(pair(place)?sung[place]|0:turn)%L0.length],need=NEED[n]||NEED[place]; return sky(place)&&skyLeft(place,need)<need?'':n; }
  function start(){ const L0=BOOK[place]; if(!L0)return; const h=held[place]; held[place]=null;
    if(h&&now()-h.at<150&&!T[h.n].bad&&!T[h.n].a.ended){ cur=T[h.n]; cur.rise=1/3; turn=h.turn; play(cur); return; } // you weren't gone long
    const n=choose(L0); if(!n){ quiet=.25; return; }
    let t=load(n); if(t.bad)t=load(L0[0]); if(t.bad){ quiet=5; return; } if(pair(place))sung[place]=(sung[place]|0)+1;
    cur=t; t.p=place; t.v=1; t.rise=1; hit=0; try{ if(t.a.currentTime>0)t.a.currentTime=0; }catch(e){} play(t); }
  function drop(s){ if(!cur)return; cur.fall=1/s; if(cur.p!=='storm')held[cur.p]={n:cur.n,at:now(),turn}; cur=null; } // a storm doesn't wait for you, so its song can't either
  function move(p){ const was=place; place=p; if(p==='title'||p==='none')stop(.6);
    if(was==='encore'&&cur)return;                                                    // it's the last song. Let them finish it
    if(cur&&BOOK[p]&&BOOK[p].includes(cur.n))return;
    // Nearly done anyway? The ones about the sky get to finish, even if the sky is done. It would be rude, after all that. A storm doesn't let anybody finish.
    const slow=sky(was)&&sky(p)&&!skip, storm=p==='storm'; if(cur&&slow&&cur.a.duration-cur.a.currentTime<(rare(cur.p)?100:storm?6:45)){ turn=0; return; }
    const s=slow?storm?6:9:p==='title'?1.6:was==='title'?3:2.6, had=!!cur; drop(s); turn=0; quiet=(had?s:0)+(slow?storm?between(3,5):between(5,9):p==='title'?.7:was==='title'?2:1.4);
    if(sky(was)&&sky(p))for(const k in held)if(sky(k))held[k]=null; // a new day gets a new start
    if(rare(p))load(BOOK[p][pair(p)?(sung[p]|0)%2:0]); } // somebody should go and wake up the band

  // Every frame. p: where you are, or what the sky is doing. h: what time it is, so it can tell when you've slept through some. n: whose turn it is, out of your save.
  function tick(p,h,n){ sung=n||sung; const t=now(),dt=Math.min(1,t-last); last=t; if(dt<=0)return;
    skip=Math.max(0,skip-dt); const ago=t-hourT,d=Math.abs(h-hour0); if(ago>.25||p!==place){ if(Math.min(d,24-d)>.02+ago*.1)skip=.8; hour0=h; hourT=t; }
    if(p!==place)move(p); stepBand(dt); if(back>0)back-=dt; hush=B.on||back>0||m<=.01;
    if(cur&&cur.a.ended){ const was=cur.p,late=sky(was)&&was!==place; cur=null; turn=was===place?turn+1:0; quiet=late?was==='storm'?between(14,22):between(6,12):between(...REST[place]||[30,60]); }
    // Something else stopped it: a headset, a phone call. Let it go, and come back with another one later.
    if(cur){ cur.gone=cur.a.paused&&!cur.ours&&!stuck&&!hush?(cur.gone||0)+dt:0; if(cur.gone>60){ cur.gone=0; cur=null; quiet=between(20,40); } }
    if(!cur&&!hush&&BOOK[place]&&!(skip>0&&place!=='title')){ quiet-=dt; if(quiet<=0)start(); }
    for(const n in T){ const q=T[n]; if(q===B.el)continue; const up=q===cur&&!hush; if(up){ if(q.ours&&!stuck&&!document.hidden)play(q); q.v=Math.min(1,q.v+dt*q.rise); } else if(q.v>0)q.v=Math.max(0,q.v-dt*(q===cur?2.2:q.fall)); if(!q.a.paused){ put(q); if(q.v<=0&&!up)rest(q); } }
    if(cur&&HITS[cur.n]&&!cur.a.paused){ const s=cur.a.currentTime,q=HITS[cur.n],f=cur.n==='title'?API.onHit:API.onFlash; while(hit<q.length&&s>=q[hit]-.03){ if(f&&s<q[hit]+.25)f(hit); hit++; } } }

  // ---- Oswin ---------------------------------------------------------------
  // The Work song in six pieces, one each time you call for it. There's no pick in the recording. That's you.
  // The first beat comes at LEAD, so everybody can breathe in, and the last one is beat number LAST.
  const BEAT=.72, LEAD=.55, LAST=20, LEN=15, CUT=18.4, B={ on:false,n:0,buf:{},asked:{},src:null,g:null,el:null,t0:0,seen:0,still:0,wait:0,fails:0 };
  const lag=()=>{ const c=SND.ctx(); return c?(c.baseLatency||0)+(c.outputLatency||0):0; };
  // seconds into the piece. A sound started now is heard at the same time as this part of it.
  const pos=()=>!B.on?0:B.src?SND.ctx().currentTime-B.t0:B.el.a.currentTime>0?B.el.a.currentTime+lag():0;
  function ready(n){ const c=SND.ctx(); if(LOCAL||!c||B.asked[n])return; B.asked[n]=1; fetch(`music/work${n}.mp3`).then(r=>{ if(!r.ok)throw new Error(r.status); return r.arrayBuffer(); }).then(b=>new Promise((y,x)=>c.decodeAudioData(b,y,x))).then(b=>{ for(const k in B.buf) if(+k!==1&&+k!==B.n){ delete B.buf[k]; delete B.asked[k]; } B.buf[n]=b; }).catch(()=>{ B.fails++; if(B.fails<4)setTimeout(()=>delete B.asked[n],20000); }); }
  function band(n){ stop(); const c=SND.ctx(); if(m<=.01||!c||c.state!=='running')return false; const b=B.buf[n];
    if(b){ B.src=c.createBufferSource(); B.g=c.createGain(); B.src.buffer=b; B.g.gain.value=loud('work')*m; B.src.connect(B.g); B.g.connect(c.destination); const t=c.currentTime+.02; B.t0=t+(b.duration>CUT+.012?.023:0); B.src.start(t); B.seen=-9; B.still=0; B.wait=.5; } // some browsers leave the MP3's bit of empty tape on the front
    else { const t=load('work'+n); if(t.bad)return false; t.v=1; try{ if(t.a.currentTime>0)t.a.currentTime=0; }catch(e){} B.el=t; B.seen=0; B.still=1; B.wait=1.5; play(t); }
    B.on=true; B.n=n; return true; }
  function stop(s=.12){ if(!B.on)return; B.on=false; back=1.2; if(B.src){ const c=SND.ctx(),g=B.g,q=B.src; g.gain.setTargetAtTime(0,c.currentTime,s/3); setTimeout(()=>{ try{ q.stop(); }catch(e){} g.disconnect(); },s*1000+80); } if(B.el){ rest(B.el); B.el.ours=false; B.el.v=0; } B.src=B.g=B.el=null; }
  // It also watches the clock. If the sound isn't getting anywhere (no speakers, slow connection), nobody should have to stand there waiting for a beat.
  function stepBand(dt){ if(!B.on)return; const p=pos(); if(p>=CUT||B.el&&B.el.a.ended){ stop(); back=1.4; if(cur)cur.rise=1/3; return; } if(p>B.seen+1e-4){ B.seen=p; B.still=0; B.wait=.5; } else { B.still+=dt; B.wait-=dt; if(B.wait<0)stop(); } }
  const going=()=>B.on&&B.still<.15&&SND.ctx().state==='running';
  // The first beat that is at least s seconds off, and how long until a given beat.
  const beat=s=>{ if(!going())return null; const k=Math.max(0,Math.ceil((pos()+s-LEAD)/BEAT-1e-6)); return k>LAST?null:k; }, until=k=>LEAD+k*BEAT-pos();
  // The one bad note he starts with, on its own, for when you talk to him.
  function toot(){ const c=SND.ctx(); if(B.on||m<=.01||!c||c.state!=='running')return; const b=B.buf[1]; if(b){ const q=c.createBufferSource(),g=c.createGain(),t=c.currentTime; q.buffer=b; g.gain.setValueAtTime(LOUD.band*m*2.2,t); g.gain.setValueAtTime(LOUD.band*m*2.2,t+.4); g.gain.linearRampToValueAtTime(0,t+.52); q.connect(g); g.connect(c.destination); q.start(t,0,.54); } else if(LOCAL){ const t=load('work1'); if(t.bad)return; try{ if(t.a.currentTime>0)t.a.currentTime=0; }catch(e){} t.v=1.45; t.fall=1; play(t); setTimeout(()=>{ if(B.el!==t){ t.a.pause(); t.v=0; } },510); } else ready(1); }

  // ---- browsers won't make a sound until you have touched something
  function wake(){ SND.start(); if(!woken){ woken=true; for(const n of [...new Set(Object.values(BOOK).flat()),1,2,3,4,5,6].map(n=>+n?'work'+n:n)){ const t=get(n); if(!t.a.getAttribute('src')){ const p=t.a.play(); if(p)p.catch(()=>{}); t.a.pause(); } } } if(stuck&&cur){ stuck=false; play(cur); } if(API.onWake){ const f=API.onWake; API.onWake=null; f(); } }
  for(const e of ['pointerup','touchend','click','keydown']) addEventListener(e,()=>wake(),true);
  // Nobody is listening to a tab they can't see.
  document.addEventListener('visibilitychange',()=>{ const c=SND.ctx(); if(document.hidden){ for(const n in T)rest(T[n]); if(c&&c.state==='running')c.suspend(); } else { last=now(); if(c&&c.state==='suspended'&&woken)c.resume(); if(B.el&&B.el.ours)play(B.el); } });

  return Object.assign(API,{ tick,ready,band,stop,beat,until,pos,toot,going, on:()=>B.on, piece:()=>B.on?B.n:0, LEN, BEAT, LAST,
    open(){ place='title'; if(m>.01)start(); },                    // as early as possible. If the browser says no, it waits for the first click
    awake:()=>woken||cur&&!stuck&&!cur.a.paused,
    vol(v){ v=clamp(+v||0); if(v===m)return; const was=m; m=v; if(!cur&&(was<=.01||v>.01))quiet=Math.min(quiet,.3); if(B.g)B.g.gain.value=loud('work')*m; if(B.el)put(B.el); },
    lost:p=>!!(BOOK[p]&&T[BOOK[p][0]]&&T[BOOK[p][0]].bad),
    // Whose key everything else should be in. The storm song ends up in the same one as the day song.
    key:()=>!cur||hush?place:cur.n==='storm'&&cur.a.currentTime>CLEAR?'day':cur.p,
    what:()=>({ place,song:cur&&cur.n,v:cur&&cur.v,quiet,turn,stuck,woken,hush,back,skip,held:Object.keys(held).filter(k=>held[k]),band:B.on?B.n:0 }), tracks:T }); })();
