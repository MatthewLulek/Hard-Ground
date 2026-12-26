'use strict';
// The field book. Everything you know is in here, in your own handwriting. Other people have their own paper, and that's in papers.js.
// On a wide screen it lies open, two pages at a time. On a phone you get one page, and you turn it.

const BOOKP={}; // the pages, by name. Each one gives back a left side (l) and a right side (r): t title, x what goes next to it, ix little index tabs, h a heading of its own, b the page, f what stays at the bottom
const SMALLW=new Set(['a','an','and','at','by','for','from','in','of','on','or','the','to','with']);
const titled=t=>String(t).replace(/'/g,'\u2019').split(' ').map((w,i)=>i&&SMALLW.has(w)?w:w.replace(/^[a-z]/,c=>c.toUpperCase())).join(' ');
const bigFirst=t=>t.replace(/^./,c=>c.toUpperCase()), idOf=k=>String(k).replace(/\W/g,'-'), outOf=(a,b)=>`${fmt(a)}<s>/</s>${fmt(b)}`;

// ---- things you can draw with one pencil -------------------------------------
const INKS={ // line drawings, 24 to a side
 quest:'<path d="M12 3.500v10.500" stroke-width="3.600"/><path d="M12 19.600v.2" stroke-width="4"/>', inv:'<path d="M5 9h14l1.400 11H3.600z"/><path d="M8.500 9V7a3.500 3.500 0 0 1 7 0v2"/>', jour:'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 9h6M9 13h6"/>',
 album:'<rect x="3.500" y="5" width="17" height="14" rx="1.500"/><path d="M4 17l5-5 4 4 3-3 4 4"/><path d="M15.500 9v.1" stroke-width="3"/>', log:'<path d="M2.500 12c4-6.500 11-6.500 14.500-1l4.500-3.500v9L17 13c-3.500 5.500-10.500 5.500-14.500-1z"/><path d="M7.300 11v.1" stroke-width="2.800"/>',
 map:'<path d="M3.500 6l5.500-2 6 2 5.500-2v14l-5.500 2-6-2-5.500 2z"/><path d="M9 4v14M15 6v14"/>', menu:'<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.400"/><circle cx="8.500" cy="17" r="2.400"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>', check:'<path d="M5 12.500l4.500 4.500L19.500 5.500"/>', next:'<path d="M9 5l7 7-7 7"/>', back:'<path d="M15 5l-7 7 7 7"/>', to:'<path d="M3 12.600c5-1 10-1 16-.6M14 6.500l6 5.500-5.500 6"/>', pin:'<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><path d="M12 10v.1" stroke-width="3"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>' };
const ink=(k,w=2.3)=>`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true" stroke-width="${w}">${INKS[k]}</svg>`;
const COINPIC='<svg class="cn" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#a8741a"/><circle cx="10" cy="9" r="8" fill="#f6bd4a"/><path d="M10 4l3 5-3 5-3-5z" fill="#a8741a"/></svg>';
const tick=on=>`<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path class="b" d="M4 4.600l15.600-.8.6 15.800-15.800.6z"/>${on?'<path class="c" d="M7 11.500l4.200 5L21 2.500"/>':''}</svg>`;
// A red pencil goes around whatever you're looking at. One is for a line, and one is for a thing.
const PENCIL=['<svg class="rg" viewBox="0 0 474 58" preserveAspectRatio="none" aria-hidden="true"><path d="M30 12C130-2 380-1 448 13c22 8 18 30-14 36-90 12-310 11-404 1C2 44 0 24 34 11c30-8 90-9 140-9"/></svg>','<svg class="rg rd" viewBox="0 0 110 124" preserveAspectRatio="none" aria-hidden="true"><path d="M52 4C16 2-4 34 4 72c6 34 36 50 62 46 34-4 48-38 42-70C102 16 78 2 40 8"/></svg>'];

// ---- the parts of a page -------------------------------------------------------
const lb=t=>`<span class="lb">${t}</span>`;
const line1=o=>`<button class="li1${o.on?' on':''}${o.dn?' dn':''}" data-act="${o.act}" id="ln-${idOf(o.act)}" aria-pressed="${!!o.on}">${o.on?PENCIL[0]:''}${o.ico===undefined?tick(o.dn):o.ico}<b>${o.t}</b>${o.pin?`<em title="Tracked">${ink('pin',2.6)}</em>`:''}${o.n===''?'':'<i></i>'}<span${o.hot?' class="hot"':''}>${o.n||''}</span></button>`;
const thing=o=>`<button class="cl${o.on?' on':''}" data-act="${o.act}" id="cl-${idOf(o.act)}" aria-pressed="${!!o.on}" aria-label="${o.al||''}">${o.on?PENCIL[1]:''}<span class="pi">${o.pic}</span>${o.c?`<b>${o.c}</b>`:''}<span class="nm">${o.t}</span></button>`;
const fld=(n,v,c='')=>v||v===0?`<div class="fd ${c}">${lb(n)}<div>${v}</div></div>`:'';
const hatch=(p,c='')=>`<span class="hb ${c}"><i style="width:${(clamp(p)*100).toFixed(1)}%"></i></span>`;
const need1=(n,a,b)=>`<div class="nd${a>=b?' ok':''}"><b>${n}</b>${hatch(a/b)}<span>${a>=b?ink('check',3.4):outOf(Math.min(a,b),b)}</span></div>`;
// What something takes. A few things get a bar each. A lot of things have to share.
const needs1=L0=>`<div class="wd">${lb('Needs')}<div class="nds ${L0.length>4?'many':'wid'}">${L0.map(n=>need1(...n)).join('')}</div></div>`;
const words=L0=>L0.map(t=>`<p>${t}</p>`).join('');
const btn2=(label,act,c='',x='')=>`<button class="bt ${c}" data-act="${act}" id="b-${idOf(act)}" ${x}>${label}</button>`;
const price=(act,c,l='')=>btn2(`${l}${COINPIC}${fmt(c)}`,act,'pr hot'+(S.coin<c?' no':''),`data-c="${c}"`); // it has to know from the start. A button that finds out later turns red for a moment first
// Something taped to the page. w and h are whatever the page says they are.
const TAPES=['rgba(246,189,74,.8)','rgba(156,207,230,.85)','rgba(185,215,154,.88)','rgba(240,168,140,.85)'];
const taped=(inner,cap='',r=3,c='',t=0)=>`<figure class="tpd ${c}" style="--r:${r}deg;--t:${TAPES[t%4]}">${inner}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
const faceOf=(who,r=4)=>LOOK[who]?taped(`<img src="${UI.face(who)}" alt="${NAMES[who]||''}">`,'',r,'fc'):'';
const pager=(id,n,m,a='Newer',b='Older')=>m>1?`<div class="pgr">${btn2(ink('back',2.6),`pg:${id}:-1`,n?'':'no',`aria-label="${a}"${n?'':' disabled'}`)}<span>${n+1}<s>/</s>${m}</span>${btn2(ink('next',2.6),`pg:${id}:1`,n<m-1?'':'no',`aria-label="${b}"${n<m-1?'':' disabled'}`)}</div>`:'';

// ---- the book ---------------------------------------------------------------------
const BOOK=(()=>{ const TABS=[['quest','Quests','#f6bd4a'],['inv','Pack','#9ccfe6'],['jour','Journal','#b9d79a'],['album','Album','#f0a88c'],['log','Fish','#8fd0c6'],['map','Map','#d8cfb4'],['menu','Menu','#c9bbe2']];
  // You don't have an album until you have a camera, and you don't have fish until somebody lends you a rod.
  const tabs=()=>TABS.filter(([k])=>k==='album'?S.cam:k==='log'?S.rod:1), mine=k=>TABS.some(t=>t[0]===k);
  let k='',one=false,u=16,side=0,V=null,was0=''; const at={}; // at: where you left off, for every page. sel what's circled, ix which index tab, and page numbers
  const st=key=>at[key]||(at[key]={sel:'',ix:'',alt:'',arm:'',pg:{},y:[0,0]});
  function init(){ const p=$('panel'); p.innerHTML='<div class="fb"><nav class="tabs" role="tablist" aria-label="Pages"></nav><button class="x" id="px" aria-label="Close"></button><div class="cv"><div class="pgs" id="body"></div></div></div>'; $('px').innerHTML=ink('x',2.8); $('px').onclick=()=>UI.close(); p.querySelector('.tabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b)UI.open(b.dataset.tab); }); swipes(p.firstElementChild); addEventListener('resize',fit); fit();
    if(document.fonts&&document.fonts.load)for(const f of ['400 20px Kalam','700 20px Kalam','700 20px "Archivo Narrow"','500 20px "Archivo Narrow"'])document.fonts.load(f).catch(()=>{}); }
  // One number decides how big everything is. A phone held upright gets one page. Held sideways it's a very small book, but it's still a book.
  function fit(){ const W=innerWidth,H=innerHeight,p=$('panel'),was=one+'/'+u,thumb=matchMedia('(pointer:coarse)').matches; one=H>=500?W<760||W<H*1.04:W<560; u=one?clamp(Math.min(W/30,H/47),12,18):clamp(Math.min(W*.0125,H<950?H*.02:19+(H-950)*.011),thumb?12.4:11.5,24); u=Math.round(u*20)/20; p.classList.toggle('one',one); p.classList.toggle('short',!one&&H<500); p.style.setProperty('--u',u+'px'); p.style.setProperty('--g',Math.round(u*1.5)+'px'); if(k&&was!==one+'/'+u)draw(); }
  const page=(p,s)=>{ const back=(to,t,id)=>`<button class="bkl" data-act="${to}" id="${id}">${ink('back',2.8)}${t}</button>`;
    return `<article class="pp ${s?'r':'l'} ${p.c||''}">${one&&s&&!V.solo?back('flip',V.l.t,'b-flip'):p.up?back(p.up[1],p.up[0],'b-up'):''}${p.h!==undefined?p.h:`<header class="tp"><h2${s?'':' id="ph"'}>${p.t}</h2>${p.x?`<span class="x1">${p.x}</span>`:''}</header>`}${p.ix?`<div class="ix" role="tablist">${p.ix.map(([id,t,n])=>`<button data-act="ix:${id}" id="ix-${id}" role="tab" aria-selected="${id===p.on}" class="${id===p.on?'on':''}">${t}${n!==undefined?`<small>${n}</small>`:''}</button>`).join('')}</div>`:''}<div class="sv" data-s="${s}">${p.b}</div>${p.f?`<footer class="ft">${p.f}</footer>`:''}</article>`; };
  // turn: 1 is forward, -1 is back, 0 is the same page with something new on it. keep: which sides stay scrolled where they were, 1 for the left and 2 for the right.
  function draw(turn=0,keep=3){ if(!k)return; const p=$('panel'),b=$('body'),w=p.firstElementChild,q=st(k),a=document.activeElement,f=a&&p.contains(a)?a.id:''; if(was0===k)for(const e of b.querySelectorAll('.sv'))q.y[e.dataset.s]=e.scrollTop; was0=k; V=BOOKP[k](q,one);
    p.dataset.th=V.th||(mine(k)?'':'plain'); w.classList.toggle('solo',!!V.solo); w.classList.toggle('full',!!V.full); if(side&&(!V.r||V.solo||V.full))side=0;
    b.innerHTML=(V.full?[page(V.l,0)]:one||V.solo?[page(side?V.r:V.l,side)]:[page(V.l,0),page(V.r,1)]).join(''); { const h=b.querySelector('h2'); if(h){ if(!h.id)h.id='ph'; p.setAttribute('aria-labelledby',h.id); } }
    marksTabs(); if(V.after)V.after(b,one); for(const e of b.querySelectorAll('.sv')){ const n=+e.dataset.s; e.scrollTop=keep&1<<n?q.y[n]:0; e.onscroll=()=>more(e); more(e); }
    PHOTOS.fill(b); afford(); if(f&&$(f)&&!$(f).disabled)$(f).focus({preventScroll:true}); if(turn)leaf(turn); }
  const more=e=>e.classList.toggle('mo',e.scrollHeight-e.clientHeight-e.scrollTop>6);
  function marksTabs(){ const n=$('panel').querySelector('.tabs'),on=mine(k); n.hidden=!on; if(!on)return; const t=tabs().map(([q,l,c])=>`<button data-tab="${q}" id="tab-${q}" role="tab" aria-selected="${q===k}" class="${q===k?'on':''}" style="--c:${c}">${ink(q)}<span>${l}</span></button>`).join(''); if(n.last!==t){ n.last=t; const f=document.activeElement&&n.contains(document.activeElement)?document.activeElement.id:''; n.innerHTML=t; if(f&&$(f))$(f).focus({preventScroll:true}); } }
  // The page goes over. There isn't anything on the back of it. That's what the back of a page is for.
  function leaf(d){ if(REDUCE)return; const b=$('body'),e=document.createElement('div'); for(const q of b.querySelectorAll('.leaf'))q.remove(); e.className='leaf '+(d>0?'fw':'bw'); b.append(e); setTimeout(()=>e.remove(),420); }
  function afford(){ const b=$('panel'); if(!k)return; b.querySelectorAll('[data-c]').forEach(q=>q.classList.toggle('no',S.coin<+q.dataset.c)); b.querySelectorAll('[data-coin]').forEach(q=>{ const t=fmt(S.coin); if(q.textContent!==t)q.textContent=t; }); }
  const ord=q=>TABS.findIndex(t=>t[0]===q);
  function show(q,to){ const was=k,p=$('panel'),s=st(q); k=q; side=0; s.arm=''; if(!was&&q!=='jour'&&q!=='log'){ s.ix=''; if(q==='quest')s.sel=''; } /* it opens where you'd want it to */ if(q==='album')s.sel=''; if(q==='map')s.on=''; if(q==='inv')s.alt=''; if(to==='mule'){ s.alt='mule'; if(one)side=1; } else if(q==='map')s.on=to||''; else if(to!==undefined){ s.sel=to; s.ix=''; if(one)side=1; }
    const turn=was&&was!==q&&mine(was)&&mine(q)?Math.sign(ord(q)-ord(was)):0; document.body.classList.add('reading'); p.hidden=false; if(!was){ p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } draw(turn,0); if(was)SND.paper(); }
  function hide(){ k=was0=''; V=null; document.body.classList.remove('reading'); $('panel').hidden=true; $('body').innerHTML=''; }
  // What you can do to a page. Gives back true when it was about the book and not about the world.
  function act(a,arg){ if(!V)return false; const s=st(k); if(a==='none'||a==='none2')return true;
    if(a==='sel'){ const same=s.sel===arg&&!s.alt&&(!one||side); s.sel=arg; s.alt=s.arm=''; if(k==='album')SND.paper(); else if(!same)SND.scribble(2); const t=one&&V.r&&!side&&k!=='album'?1:0; if(t)side=1; draw(t,1); const r=$('body').querySelector('.l .rg'); if(r&&!same)r.classList.add('rgn'); return true; }
    if(a==='flip'){ side=side?0:1; SND.paper(); draw(side?1:-1,1); return true; }
    if(a==='ix'){ const I=V.l.ix||[],n=q=>I.findIndex(t=>t[0]===q),d=one&&!side?Math.sign(n(arg)-n(V.l.on)):0; s.ix=arg; s.sel=''; if(one)side=0; if(d)SND.paper(); else SND.ui(); draw(d,0); return true; }
    if(a==='pg'){ const [id,d]=arg.split(':'); s.pg[id]=Math.max(0,(s.pg[id]|0)+ +d); SND.paper(); draw(+d,2); return true; }
    if(a==='alt'){ s.alt=s.alt===arg&&!(one&&!side)?'':arg; SND.paper(); const t=one&&s.alt&&!side?1:0; if(t)side=1; draw(t,1); return true; }
    if(a==='trk'){ S.trk=arg==='main'?'':arg; dirty=1; SND.scribble(3); draw(); return true; }
    if(a==='find'){ UI.open('map',arg); return true; }
    if(a==='tab'){ UI.open(arg); return true; }
    if(a==='zoom'){ ATLAS.zoom(+arg?1.6:1/1.6); return true; }
    return false; }
  // The next page, wherever that is. On a phone that's the rest of a list, then the next index tab, then the next bookmark. If you're looking at one thing, it's the next thing.
  function go(d){ if(!V)return; const s=st(k),q=V.pages; if(V.swipe){ const id=V.swipe[d>0?1:0]; if(id){ s.sel=id; s.arm=''; SND.paper(); draw(d,0); } return; }
    if(one&&side){ if(d<0||s.alt){ if(d<0)act('flip'); return; } const L0=[...V.l.b.matchAll(/data-act="sel:([^"]+)"/g)].map(m=>m[1]),n=L0[L0.indexOf(s.sel)+1]; if(n){ s.sel=n; SND.paper(); draw(1,0); } return; }
    if(q&&(d>0?(s.pg[q[0]]|0)<q[1]-1:(s.pg[q[0]]|0)>0)){ act('pg',q[0]+':'+d); return; } if(one&&V.l.ix){ const n=V.l.ix[V.l.ix.findIndex(t=>t[0]===V.l.on)+d]; if(n){ act('ix',n[0]); return; } } step(d); }
  function step(d){ if(!mine(k))return; const T=tabs(),i=T.findIndex(t=>t[0]===k),n=T[(i+d+T.length)%T.length]; UI.open(n[0]); }
  // The arrow keys turn pages and go up and down a list. W, A, S and D still mean you'd like to leave.
  function key(e){ const c=e.code; if(!V)return false; if(c==='ArrowLeft'||c==='ArrowRight'){ if(k==='map'&&ATLAS.close()){ ATLAS.pan(c==='ArrowLeft'?-60:60,0); return true; } const d=c==='ArrowLeft'?-1:1; if(e.shiftKey||!V.pages)step(d); else go(d); return true; }
    if(c==='ArrowUp'||c==='ArrowDown'){ if(k==='map'&&ATLAS.close()){ ATLAS.pan(0,c==='ArrowUp'?-60:60); return true; } const L0=[...$('body').querySelectorAll('.l .li1,.l .cl')],i=L0.findIndex(q=>q.classList.contains('on')),d=c==='ArrowUp'?-1:1; if(!L0.length||one&&side){ const e2=$('body').querySelector(one?'.sv':'.l .sv'); if(e2)e2.scrollBy({top:d*70}); return true; } const n=L0[clamp(i<0?0:i+d,0,L0.length-1)]; if(n&&(i<0||n!==L0[i])){ const id=n.id; act('sel',n.dataset.act.slice(4)); if($(id)){ $(id).focus({preventScroll:true}); $(id).scrollIntoView({block:'nearest'}); } } return true; }
    if((c==='PageUp'||c==='PageDown')&&V.pages){ const s=st(k),d=c==='PageUp'?-1:1,n=s.pg[V.pages[0]]|0; if(n+d>=0&&n+d<V.pages[1])act('pg',V.pages[0]+':'+d); return true; } return false; }
  // A finger that goes sideways turns the page. A finger that goes up and down is only reading.
  function swipes(el){ let q=null; const slide=(x,t)=>{ const b=$('body').style; b.transition=t||''; b.transform=x?`translateX(${x.toFixed(1)}px)`:''; };
    el.addEventListener('touchstart',e=>{ const t=e.touches[0]; swiped=0; q=e.touches.length===1&&!e.target.closest('input,canvas')?{x:t.clientX,y:t.clientY,dx:0,dy:0,way:0}:null; },{passive:true});
    el.addEventListener('touchmove',e=>{ if(!q)return; if(e.touches.length>1){ q=null; slide(0); return; } const t=e.touches[0]; q.dx=t.clientX-q.x; q.dy=t.clientY-q.y; if(!q.way&&hyp(q.dx,q.dy)>9)q.way=Math.abs(q.dx)>1.4*Math.abs(q.dy)?1:-1; if(q.way>0){ if(e.cancelable)e.preventDefault(); if(!REDUCE)slide(clamp(q.dx,-110,110)*.3); } },{passive:false});
    el.addEventListener('touchcancel',()=>{ if(q)slide(0,'transform .16s'); q=null; });
    el.addEventListener('touchend',()=>{ const o=q; q=null; if(!o||o.way<1)return; slide(0,'transform .16s'); if(Math.abs(o.dx)>46){ swiped=1; setTimeout(go,30,o.dx<0?1:-1); } });
    el.addEventListener('click',e=>{ if(swiped&&e.detail){ swiped=0; e.stopPropagation(); e.preventDefault(); } },true); } let swiped=0; // a swipe that ends on a button wasn't about the button
  // Somebody stamps the page. It means it's done. The page usually gets drawn again right after, so the stamp waits for that.
  let wet=''; function stamp(t){ wet=t; setTimeout(press1,0); }
  function press1(){ const b=$('body'),t=wet; wet=''; if(!t||!k)return; const e=document.createElement('div'); e.className='stp'; e.textContent=t; e.setAttribute('aria-hidden','true'); (b.querySelector('.pp.r')||b.querySelector('.pp')).append(e); setTimeout(()=>e.remove(),1250); }
  // Fills a page until it's full, and says how many pages that makes. Nobody has to scroll through their own diary.
  function fill(box,L0,html,pg){ if(!L0.length)return 1; const H=box.clientHeight; box.innerHTML=L0.map(html).join(''); const top=box.getBoundingClientRect().top,E=[...box.children]; let cut=[0],y0=E[0].getBoundingClientRect().top; E.forEach((e,i)=>{ const r=e.getBoundingClientRect(); if(r.bottom-y0>H+3&&i>cut[cut.length-1]){ cut.push(i); y0=r.top; } }); pg=Math.min(pg,cut.length-1); E.forEach((e,i)=>{ if(i<cut[pg]||i>=(cut[pg+1]===undefined?1e9:cut[pg+1]))e.remove(); }); return cut.length; }
  return { init,draw,show,hide,act,key,go,afford,stamp,fill,fit,st,mine,side:()=>side,one:()=>one,u:()=>u,view:()=>V,turn(n){ side=n; }, forget(){ for(const q in at)delete at[q]; } }; })();
