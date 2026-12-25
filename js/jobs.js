'use strict';
// The other side of the notice board. Twelve people want something, three of them at a time, and none of it is ore.
// This is how a favor works. What each of them wants, and what happens about it, is in favors.js.

const OJ={}; // the twelve favors, by who asked
const SETS=[['tillie','hob','odile'],['fitch','milo','gus'],['ilse','lyle','burt'],['oswin','minnie','amos']];
// S.oj has a line for every note somebody has taken down. s is how far along it is, and 9 is done. If there isn't a line, the note is still up there.
const JDONE=9, jdone=id=>!!S.oj[id]&&S.oj[id].s===JDONE, jat=(id,s)=>!!S.oj[id]&&S.oj[id].s===s, myJobs=()=>Object.keys(S.oj).filter(id=>OJ[id]&&!jdone(id)), doneN=()=>Object.keys(S.oj).filter(jdone).length;
// Nobody puts anything new up until the last three are done and there's somewhere new to go.
const jobSet=()=>SETS.findIndex((L0,z)=>zoneOpen(S,z)&&L0.some(id=>!jdone(id))), onBoard=()=>{ const z=jobSet(); return z<0?[]:SETS[z].filter(id=>!S.oj[id]); };

// ---- who is who ------------------------------------------------------------
const jname=f=>f.id||(f.per&&f.per.n?f.per.n.toLowerCase():''), folkBy=n=>FOLK.find(f=>jname(f)===n);
VILLAGERS.forEach((p,i)=>{ const id=p.n.toLowerCase(); NAMES[id]=p.n; if(!LOOK[id])LOOK[id]=rlook({long:0,bun:0,skirt:0,beard:0,apron:0,...p.look},i+1); }); NAMES.gil='Gil'; LOOK.gil=GIL.look; // so they can have their pictures taken
const knows=p=>S.met[p.n]||S.oj[p.n==='Gil'?'minnie':p.n.toLowerCase()];
// Does this person want you for something right now?
function jobFor(f){ const n=jname(f); if(n)for(const id in S.oj){ const J=OJ[id],j=S.oj[id]; if(J&&j.s<JDONE&&J.want&&J.want(j)===n)return id; } return null; }
const jobLab=(id,f)=>{ const J=OJ[id],l=J.lab; return typeof l==='function'?l(S.oj[id],f):l; };
function jobTalk(f){ const id=jobFor(f); if(!id||!jobLab(id,f))return false; PL.ry=Math.atan2(f.x-PL.x,f.z-PL.z); PL.vx=PL.vz=0; SND.ui(); OJ[id].talk(f,S.oj[id]); return true; }
// They stand there and tell you about it, instead of walking off in the middle.
function tell(f,id,lines,end,last){ f.hold=600; f.fx=PL.x; f.fz=PL.z; f.go=null; UI.say(id,lines,()=>{ f.hold=1.6; if(end)end(); },last); }
// What somebody says once you've done something for them. Some of the old lines aren't true anymore.
const jafter=n=>{ const J=OJ[n]; return J&&jdone(n)?[...(J.keep||[]).map(i=>{ const p=VILLAGERS.find(q=>q.n.toLowerCase()===n); return p.say[i]; }),...J.after(S.oj[n]).map(t=>typeof t==='function'?t():t)]:null; };
const idleOf=id=>[...IDLE[id],...(OJ[id]&&jdone(id)?OJ[id].after(S.oj[id]):[])];

// ---- taking a note down, and what happens after that -------------------------
function takeJob(id){ if(!onBoard().includes(id))return false; const J=OJ[id]; S.oj[id]={s:1}; dirty=1; SND.paper(); jobProps(id); marks(); UI.toast(J.task(S.oj[id])+'.','good'); save(true); return true; }
function setJob(id,s,x,quiet){ const j=S.oj[id],J=OJ[id]; if(!j||j.s===JDONE)return; j.s=s; if(x)Object.assign(j,x); dirty=1; jobProps(id); marks(); if(!quiet)later(.9,()=>{ if(jat(id,s))UI.toast(J.task(j)+'.','good'); }); save(true); }
function endJob(id){ const J=OJ[id],j=S.oj[id]; if(!j||j.s===JDONE)return; j.s=JDONE; j.d=S.day; dirty=1; jobProps(id); marks(); const g=J.gift(j); UI.banner('Done: '+J.t,`${J.by} gave you ${g.a}.`); SND.grand(); save(true);
  if(!onBoard().length&&!myJobs().length&&jobSet()<0) later(5.2,()=>{ const n=[1,2,3].find(z=>!zoneOpen(S,z)); UI.toast(n?'That was the last note on the board. There won\'t be any more until there\'s somewhere new to go.':'That was the last note on the board. Nobody needs anything. Somebody ought to write that down.','both'); }); }

// ---- the board ---------------------------------------------------------------
function noteHTML(id,i){ const J=OJ[id],j=S.oj[id],done=jdone(id),kid=id==='ilse'; return `<div class="nt${done?' dn':j?' my':''}${kid?' kid':''}" style="--r:${[-1.5,.9,-.6][i]}deg"><p>${J.note}</p><i>${J.by}</i>${done?'<em>Done</em>':j?`<small>You have this one. ${J.task(j)}.</small>`:`<button class="buy" data-act="job:${id}" id="b-job-${id}">I'll do it</button>`}</div>`; }
function jobsHTML(){ const z=jobSet(),nx=[1,2,3].find(q=>!zoneOpen(S,q)); if(z<0) return `<h4>Odd jobs</h4><p class="lead">${nx?`There aren't any. Everybody's been helped. They'll think of something else once there's a way to get to ${AREAS[nx].n.replace('The','the')}.`:'There aren\'t any. That was all of them. People keep coming over to look at the empty part.'}</p>`;
  const n=SETS[z].filter(jdone).length; return `<h4>Odd jobs<small class="cnt">${n?`${n} of 3 done`:''}</small></h4><p class="lead" style="padding-top:3px">None of it is rocks. They only come up once.</p><div class="cork">${SETS[z].map(noteHTML).join('')}</div>`; }
// The three of them, pinned to the real one. You can read them if you stand close, and nobody will think anything of it.
const PINNED=[]; let boardMark=null;
function noteTex(id){ const J=OJ[id],c=document.createElement('canvas'); c.width=256;c.height=316; const q=c.getContext('2d'),kid=id==='ilse'; q.fillStyle=kid?'#f3ead0':'#f8f0da'; q.fillRect(0,0,256,316); q.fillStyle='rgba(120,90,40,.09)'; for(let i=0;i<7;i++)q.fillRect(0,46+i*36,256,1.5); q.fillStyle=kid?'#8a3a2a':'#2c3f66'; let fs=kid?25:23,L0; const W=J.note.replace(/&\w+;/g,'').split(' '); for(;;fs--){ q.font=`700 ${fs}px Alegreya, Georgia, serif`; L0=['']; for(const w of W){ const t=L0[L0.length-1],u=t?t+' '+w:w; if(q.measureText(u).width>220)L0.push(w); else L0[L0.length-1]=u; } if(L0.length*fs*1.16<228||fs<13)break; } L0.forEach((t,i)=>q.fillText(t,18,52+i*fs*1.16)); q.font='italic 700 27px Alegreya, Georgia, serif'; q.textAlign='right'; q.fillText(J.by,238,296); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
function buildNotes(){ const g=new THREE.Group(),pin=new Build().add(ball(.03,1),0xc23a2b,M4(0,.265,.018)).done(); put(g,SPOTS.board.x,SPOTS.board.z-1.3,.15); scene.add(g); for(let i=0;i<3;i++){ const n=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.642),mat({vertexColors:false,map:noteTex(SETS[0][i])})); m.receiveShadow=true; n.add(m,mesh(pin)); n.position.set((i-1)*.6,1.51+[.02,-.03,.03][i],.088+i*.003); n.rotation.z=[.035,-.025,.02][i]; n.visible=false; g.add(n); PINNED.push({n,m,id:SETS[0][i],T:{[SETS[0][i]]:m.material.map}}); } }
function pinNotes(){ const z=jobSet(),up=onBoard(); PINNED.forEach((p,i)=>{ const id=z<0?null:SETS[z][i],on=!!id&&up.includes(id); p.n.visible=on; if(on&&p.id!==id){ p.id=id; p.m.material.map=p.T[id]||(p.T[id]=noteTex(id)); } }); }
// Everything a favor leaves lying around gets put where it belongs: a sheep, a kite, a sign.
function jobProps(id){ for(const k of id?[id]:Object.keys(OJ)) if(OJ[k].props)OJ[k].props(S.oj[k]||null); pinNotes(); }

// ---- where to go -------------------------------------------------------------
function jobSpots(){ const L0=[]; for(const id of myJobs()){ const J=OJ[id],p=J.at&&J.at(S.oj[id]); if(p)L0.push({x:p.x,z:p.z,id}); } if(onBoard().length&&S.quest>0)L0.push({x:SPOTS.board.x,z:SPOTS.board.z-1.3,id:''}); return L0; }
function paperIcon(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.rotate(-.12); c.fillStyle='#f8f0da'; c.strokeStyle='#10181a'; c.lineWidth=3; c.beginPath(); c.rect(-7,-8.5,14,17); c.stroke(); c.fill(); c.fillStyle='#8a7a58'; c.fillRect(-4,-2,8,1.7); c.fillRect(-4,1.6,8,1.7); c.fillStyle='#c23a2b'; c.beginPath(); c.arc(0,-6.5,2.6,0,TAU); c.fill(); c.restore(); }
// What the little box on the right says about it, and what the long page says.
const jobTasks=add=>{ for(const id of myJobs()){ const J=OJ[id],j=S.oj[id]; add(J.t,J.n?J.n(j):'',J.task(j)+'.'+(J.pic?J.pic(j):'')); } };
const jobPage=()=>myJobs().map(id=>{ const J=OJ[id],j=S.oj[id],n=J.n?J.n(j):''; return `<h4>${J.t}${n?`<small class="cnt">${n}</small>`:''}</h4><p class="lead do">${J.task(j)}.</p><p class="lead">${J.how(j)}</p>${J.pic?J.pic(j):''}<details class="old"><summary>What the note said</summary>${qSaid(id,[J.note])}</details>`; }).join('')+(onBoard().length?`<h4>On the notice board</h4><p class="lead">${onBoard().length===1?`${OJ[onBoard()[0]].by} still wants something.`:`${onBoard().length} people want something that isn\u2019t rocks: ${onBoard().map(id=>OJ[id].by).join(', ').replace(/, ([^,]*)$/,' and $1')}.`}</p>`:'');

// ---- a piece of paper, close up -----------------------------------------------
// While it's in front of you, the keyboard is for the paper.
const SHEET=(()=>{ let on=false,el,H={}; const $$=s=>[...el.querySelectorAll(s)];
  function open(html,h={}){ el=$('jp'); if(!el.onclick)el.onclick=e=>{ if(e.target===el||e.target.closest('.hx')){ SND.ui(); close(); return; } const b=e.target.closest('[data-j]'); if(b&&!b.disabled&&H.act){ const [a,k]=b.dataset.j.split(':'); H.act(a,k); } }; el.onsubmit=e=>e.preventDefault(); H=h; keys.clear(); stopMine(); walkTo=null; UI.close(); on=true; frozen=true; el.innerHTML=html; el.setAttribute('aria-label',h.name||'A piece of paper'); el.hidden=false; el.scrollTop=0; void el.offsetWidth; el.classList.add('on'); SND.paper(); focus(); }
  const touchy=()=>document.body.classList.contains('touch'), focus=()=>{ const f=!touchy()&&(el.querySelector('[data-j]')||el.querySelector('button')); if(f)f.focus({preventScroll:true}); };
  function draw(html){ if(!on)return; el.innerHTML=html; focus(); const n=el.querySelector('.ask'); if(n&&el.scrollHeight>el.clientHeight+4)n.scrollIntoView({block:'end'}); }
  function close(quiet){ if(!on)return; on=false; frozen=false; el.classList.remove('on'); SND.paper(); setTimeout(()=>{ if(!on){ el.hidden=true; el.innerHTML=''; } },260); if(el.contains(document.activeElement))$('c').focus({preventScroll:true}); const f=H.shut; H={}; if(f&&!quiet)f(); }
  function key(e){ if(e.code==='Escape'){ e.preventDefault(); if(!e.repeat){ SND.ui(); close(); } return; } if(e.key==='Tab'){ const f=$$('input,button:not([disabled])'),i=f.indexOf(document.activeElement); if(i<0||(e.shiftKey?i===0:i===f.length-1)){ e.preventDefault(); f[e.shiftKey?f.length-1:0].focus(); } return; } const typing=e.target.tagName==='INPUT'; if(typing){ if(e.key==='Enter'){ e.preventDefault(); const b=el.querySelector('.go'); if(b&&!e.repeat)b.click(); } return; }
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return; const n=/^(Digit|Numpad)([1-9])$/.exec(e.code); if(n){ const b=$$('.opts [data-j]')[n[2]-1]; if(b){ e.preventDefault(); b.click(); } return; } if(/^Arrow(Up|Down|Left|Right)$/.test(e.code)){ const f=$$('[data-j]'),i=f.indexOf(document.activeElement); if(f.length){ e.preventDefault(); f[(i+(/Up|Left/.test(e.code)?-1:1)+f.length)%f.length].focus(); } return; } if(e.code==='KeyE'){ const b=document.activeElement&&el.contains(document.activeElement)?document.activeElement:null; if(b&&b.tagName==='BUTTON'){ e.preventDefault(); b.click(); } } }
  return { open,draw,close,key,on:()=>on,el:()=>el }; })();
// One that gets filled in a line at a time. rows: what it's asking, and the things you could put. When there's nothing left to ask, foot says what you can do with it.
const HALF_DONE={};
function fillIn(o){ const P=HALF_DONE[o.id]=HALF_DONE[o.id]||[]; let fresh=-1; const line=(r,i)=>i<P.length?`<p class="ln${i===fresh?' new':''}">${r.l?`<b>${r.l}</b>`:''}${r.o[P[i]].replace(/\[(.*?)\]/g,'<s>$1</s>')}</p>`:r.l?`<p class="ln mt"><b>${r.l}</b></p>`:i===P.length?'<p class="ln mt"></p>':'';
  const html=()=>{ const r=o.rows[P.length]; return `<form class="pg ${o.cls}" autocomplete="off" novalidate><button type="button" class="hx" aria-label="Put it down">\u00d7</button>${o.head}<div class="lns">${o.rows.map(line).join('')}</div>${r?`<div class="ask">${r.ask?`<p>${r.ask}</p>`:''}<div class="opts">${r.o.map((t,i)=>`<button type="button" data-j="put:${i}"><b>${i+1}</b><span>${t.replace(/\[(.*?)\]/g,'<s>$1</s>')}</span></button>`).join('')}</div></div>`:o.foot(P)}</form>`; };
  SHEET.open(html(),{name:o.name,shut:o.shut,act(a,k){ if(a==='put'){ P.push(+k); fresh=P.length-1; SND.scribble(4); SHEET.draw(html()); fresh=-1; } else if(a==='over'){ P.length=0; SND.paper(); SHEET.draw(html()); } else if(a==='ok'){ const q=SHEET.el().querySelector('#jps'),t=q?q.value.trim().slice(0,+q.maxLength):''; const L0=P.slice(); delete HALF_DONE[o.id]; SHEET.close(true); o.done(L0,t); } }}); }

// ---- having your hands full ---------------------------------------------------
// k: what it is. at: where it sits on your front. hand: where your hands go, and the left one is the same thing on the other side.
const CARRY={k:'',m:null,at:[0,.2,.46],hand:[.27,.1,.42],say:''};
function takeUp(k,m,at,hand,say){ letGo(); Object.assign(CARRY,{k,m,at,hand,say}); m.position.set(...at); m.rotation.set(0,0,0); player.torso.add(m); }
function letGo(){ if(CARRY.m)CARRY.m.removeFromParent(); CARRY.k=''; CARRY.m=null; }
// Says so, and gives back true, if you're holding something.
const busyHands=()=>{ if(!CARRY.k)return false; UI.toast(CARRY.say,'bad'); SND.no(); walkTo=null; if(auto){ auto=false; UI.auto(false); } return true; };
function holdUp(){ const c=CARRY; if(!c.k)return; const P=player; if(c.m.parent!==P.torso)P.torso.add(c.m); c.m.visible=SELF.value>.35; const [x,y,z]=c.hand; reachArm(P,1,x,y,z,1,-.8,-.5,1); reachArm(P,-1,-x,y,z,-1,-.8,-.5,1); }
const jobPace=()=>CARRY.k==='box'?.8:jat('fitch',2)&&EWE.led?.6:1;

// ---- something that takes a second ---------------------------------------------
// You bend down, or you reach up, and then it's done.
function doing(k,d,fn){ if(PL.act||frozen)return; PL.act={k,t:0,d,fn}; PL.vx=PL.vz=0; walkTo=null; frozen=true; }
function stepDoing(dt){ const a=PL.act; if(!a)return; a.t+=dt; if(a.t>=a.d){ PL.act=null; frozen=false; a.fn(); } }
// How a body looks when it's doing one of these. The first few are yours. The rest are Hob, holding still.
function jobPose(P,st,dt){ const T=st.t||0,e=st.k,d=st.d||1,k=1-Math.exp(-14*dt),kf=1-Math.exp(-24*dt),br=Math.sin(U.uTime.value*1.6+P.ph); let hy=.93,fl=true; P.wk=0; P.wrist.rotation.x=0; P.torso.scale.set(1+br*.008,1+br*.006,1+br*.014); setR(P.hips,0,0,0,k); P.hips.position.x*=1-k; const legs=(a,b,c,q,z=.045)=>{ setR(P.lL,a,0,-z,k);setR(P.lR,b,0,z,k);setR(P.kL,c,0,0,k);setR(P.kR,q,0,0,k); }, down=s=>reachArm(P,s,s*.47,-.1,.04,s*.4,0,-1,k);
  if(e==='pick'){ const b=Math.sin(clamp(T/d)*Math.PI); hy=.93-.42*b; setLeg(P.lL,P.kL,P.tL,.16*b,hy-.14,0,kf); setLeg(P.lR,P.kR,P.tR,-.2*b,hy-.14,.02,kf); fl=false; setR(P.torso,.78*b,0,0,kf); setR(P.head,-.2*b,0,0,k); reachArm(P,1,.17,lerp(-.1,.05,b),lerp(.04,.58,b),1,-.3,-.4,kf); reachArm(P,-1,-.17,lerp(-.1,.05,b),lerp(.04,.58,b),-1,-.3,-.4,kf); }
  else if(e==='light'){ legs(0,0,.03,.03); const w=Math.sin(T*24)*.02*(T<d*.55?1:0); setR(P.torso,-.12,0,0,k); setR(P.head,-.42,0,0,k); reachArm(P,1,.1+w,1.13,.32,1,-.5,.1,kf); reachArm(P,-1,-.06,1.1,.34,-1,-.5,.1,kf); }
  else if(e==='author'){ legs(0,-.06,.03,.1,.05); setR(P.torso,-.05,.24,0,k); setR(P.head,-.13+br*.01,.46,.05,k*.6); reachArm(P,1,.04,.7,.215,1,-1,.15,kf); reachArm(P,-1,.17,.36,.25,-1,-.5,.1,kf); }
  else if(e==='sneeze'){ const up=smooth(0,.6,T)*(1-smooth(.62,.7,T)),dn=smooth(.62,.72,T)*(1-smooth(.95,1.5,T)); legs(-.1*dn,-.1*dn,.2*dn,.2*dn); setR(P.torso,-.22*up+.5*dn,0,0,kf); setR(P.head,-.5*up+.35*dn,0,0,kf); reachArm(P,1,.03,.85,.24,1,-.7,.1,k); down(-1); }
  else if(e==='shoe'){ const q=Math.sin(T*3)*.03; legs(-.62,.03,.75,.03,.05); P.tL.rotation.x=.35+q*3; fl=false; setR(P.torso,.42,0,.03,k); setR(P.head,.5,-.12,0,k); reachArm(P,-1,-.2,.02,.42,-1,-.2,-.3,k); down(1); }
  else if(e==='itch'){ const q=Math.sin(T*26)*.03; legs(0,0,.03,.03); setR(P.torso,.04,0,-.05,k); setR(P.head,.06,-.1,-.24,k); reachArm(P,1,.21,.95+q,.05+q,1,.3,.1,kf); down(-1); }
  else if(e==='look'){ legs(0,0,.03,.03); setR(P.torso,.05,0,0,k); setR(P.head,.2,0,0,k); reachArm(P,1,.1,.5,.36,1,-1,-.2,k); reachArm(P,-1,-.1,.5,.36,-1,-1,-.2,k); }
  else if(e==='toss'){ const w=smooth(0,.6,T)*(1-smooth(.66,.8,T)),o=smooth(.66,.8,T)*(1-smooth(1.1,1.5,T)); legs(-.1*w-.25*o,.25*w+.2*o,.1+.2*o,.2*w+.1); setR(P.torso,-.2*w+.34*o,.5*w-.35*o,0,kf); setR(P.head,-.1,-.3*w,0,k); reachArm(P,1,.24,lerp(lerp(.5,.98,w),.72,o),lerp(lerp(.3,-.26,w),.62,o),1,-.3,-.2,kf); reachArm(P,-1,-.25,.5,.35,-1,-.6,0,k); }
  else if(e==='ground'){ hy=.175; setLeg(P.lL,P.kL,P.tL,.735,.02,0,k); P.tL.rotation.x=-.25; P.lL.rotation.z=-.1; setLeg(P.lR,P.kR,P.tR,.42,.03,0,k); P.lR.rotation.z=.12; fl=false; setR(P.torso,-.12+br*.012,.04,0,k); reachArm(P,1,.21,.3,.43,1,-.2,0,k); reachArm(P,-1,-.46,-.02,-.3,-1,0,-1,k); setR(P.head,.12+Math.sin(U.uTime.value*.23+P.ph)*.05,Math.sin(U.uTime.value*.31+P.ph)*.1,0,k*.3); }
  P.hips.position.y=damp(P.hips.position.y,hy,15,dt); if(fl)for(const [l,q,t] of [[P.lL,P.kL,P.tL],[P.lR,P.kR,P.tR]]) t.rotation.x+=(clamp(-(l.rotation.x+q.rotation.x),-.8,.8)-t.rotation.x)*k; }

// ---- string ---------------------------------------------------------------------
// A rope for a sheep, a string for a kite. It's a handful of straight pieces, and it hangs the way string hangs.
function cord(n,r,c){ const m=new THREE.InstancedMesh(new Build().add(cyl(r,r,1,5),c,M4(0,0,0,Math.PI/2,0,0)).done(),wireMat,n); m.frustumCulled=false; m.castShadow=r>.012; m.visible=false; scene.add(m); return {m,n,set(a,b,sag=0){ const v=(i,o)=>{ const t=i/n; return o.set(lerp(a.x,b.x,t),lerp(a.y,b.y,t)-Math.sin(t*Math.PI)*sag,lerp(a.z,b.z,t)); }; for(let i=0;i<n;i++){ v(i,_a); v(i+1,_b); const l=Math.max(.001,_a.distanceTo(_b)); _c.copy(_b).sub(_a).normalize(); _qq.setFromUnitVectors(ZED,_c); _c.addVectors(_a,_b).multiplyScalar(.5); m.setMatrixAt(i,_m.compose(_c,_qq,_cs.set(1,1,l))); } m.instanceMatrix.needsUpdate=true; }}; }
const ZED=new V3(0,0,1), _cs=new V3();

// ---- what E does about it ---------------------------------------------------------
// The first list is for things that are plainly about the favor. The second is for when nothing better is going on.
function jobCtx(low){ for(const id in S.oj){ const J=OJ[id],j=S.oj[id]; if(!J||j.s===JDONE)continue; const f=low?J.low:J.ctx,c=f&&f(j); if(c)return c; } if(low||room)return null; let b=null,bd=3.3; for(const f of FOLK){ if(!f.P.root.visible)continue; const d=hyp(f.x-PL.x,f.z-PL.z); if(d>=bd||Math.abs(angDiff(PL.ry,Math.atan2(f.x-PL.x,f.z-PL.z)))>1.6&&d>1.1)continue; const id=jobFor(f); if(!id||!jobLab(id,f))continue; bd=d; b=[f,id]; } return b?{label:jobLab(b[1],b[0]),go:()=>jobTalk(b[0])}:null; }

// ---- once a frame -------------------------------------------------------------------
let jobT=0,jobZ='',jobSaid=0; const nearNow=(p,r)=>hyp(p.x-PL.x,p.z-PL.z)<r;
function stepJobs(dt){ stepDoing(dt); for(const id in OJ)if(OJ[id].step)OJ[id].step(dt,S.oj[id]||null); stepAmos(); holdUp(); if(!started)return;
  if(!boardMark&&badge){ boardMark=badge.clone(); boardMark.visible=false; scene.add(boardMark); } if(boardMark){ const b=SPOTS.board; boardMark.visible=onBoard().length>0&&(S.quest>0||S.qAcc)&&!cine; boardMark.position.set(b.x,groundY(b.x,b.z-1.3)+3.15+Math.sin(U.uTime.value*2.4)*.07,b.z-1.3); }
  if(badge)badge.material.visible=!SNAP.on&&!(cine&&cine.talk);
  jobT-=dt; if(jobT>0)return; jobT=.5; const k=[1,2,3].filter(z=>zoneOpen(S,z)).join(); if(k!==jobZ){ jobZ=k; jobProps(); }
  // somebody has put up new ones
  const z=jobSet(); if(z>=0&&z!==S.oz&&(z>0||S.quest>3)&&calm()&&!UI.isOpen()&&!UI.talking()&&!room&&!SNAP.on&&(jobSaid+=.5)>4){ jobSaid=0; S.oz=z; dirty=1; if(onBoard().length)UI.toast(z?'There are three new notes on the notice board.':'There are three odd jobs on the notice board. None of them are about rocks.','both'); } }
// A different game just got loaded, or the pick went to somebody else.
function dropJobs(){ letGo(); SHEET.close(true); if(PL.act||AMOS.on||SNOW.fly){ PL.act=null; PL.sat=AMOS.on=0; lampL.color.setHex(0xffc27a); if(SNOW.fly)SNOW.fly.m.removeFromParent(); SNOW.fly=null; frozen=false; } for(const k in HALF_DONE)delete HALF_DONE[k]; for(const f of FOLK){ f.jp=''; f.busy=0; f.tune=undefined; } jobZ=''; jobSaid=0; }

// ---- what people gave you --------------------------------------------------------------
const gifts=()=>SETS.flat().filter(jdone).map(id=>({id,...OJ[id].gift(S.oj[id])}));
const giftsHTML=()=>{ const L0=gifts(); return L0.length?`<h4>What people gave you<small class="cnt">${L0.length} of 12</small></h4><div class="keep">${L0.map(g=>`<div><b>${g.n}</b><p>${g.t}</p></div>`).join('')}</div>`:''; };
// Two boards and some nails. s: which wall. t: how far along it. y: how high.
function giftShelf(R,s,t,y,look){ const L0=gifts(); if(!L0.length)return; const [sx,sz,ry]=SIDES[s],W=1.62,d=.3,x=s<2?t:sx*(R.w/2-d/2-.02),z=s<2?sz*(R.d/2-d/2-.02):t,g=new THREE.Group(),b=new Build(); g.position.set(x,y,z); g.rotation.y=ry; for(const q of [0,.42]){ b.add(rbox(W,.045,d,.1),0x7a5637,M4(0,q,0)); for(const u of [-1,1]) b.add(rbox(.05,.13,d*.7,.2),0x5d412b,M4(u*W*.42,q-.08,-.03)); } SETS.flat().forEach((id,i)=>{ if(jdone(id))OJ[id].shape(b,M4(-W/2+.14+(i%6)*.268,(i<6?.42:0)+.023,.0),S.oj[id]); }); g.add(mesh(b.done())); R.wg[s].add(g); R.dyn.push(g); look(x-sx*.75,z-sz*.75,'Look at what people gave you',L0.map(q=>()=>{ if(OJ[q.id].play)OJ[q.id].play(S.oj[q.id]); return q.n+'. '+q.t; }),1.15); }
