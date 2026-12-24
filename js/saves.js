// Three places to keep a game, next to the one that saves by itself.
// They live in this browser. Inside Claude they also follow your account (see syncSlots).
const SLOT_KEY='hardground.slots.v1', SLOTS=[null,null,null], slotDoc=[null,null,null]; let slotArm='';
const slotOk=d=>!!(d&&d.v===1&&d.at>0&&(d.empty||d.s&&d.s.v===1)), slotGame=i=>SLOTS[i]&&!SLOTS[i].empty?SLOTS[i].s:null;
function keepSlots(){ try{ localStorage.setItem(SLOT_KEY,JSON.stringify(SLOTS)); return true; }catch(e){ return false; } }
function readSlots(){ try{ const a=JSON.parse(localStorage.getItem(SLOT_KEY)); for(let i=0;i<3;i++) if(slotOk(a[i])) SLOTS[i]=a[i]; }catch(e){} }
function setSlot(i,d){ SLOTS[i]=d; let ok=keepSlots(); if(slotDoc[i]){ ok=true; slotDoc[i].set(d).catch(()=>{}); } return ok; }
// Whichever copy of a slot is newer wins. A thrown-out slot leaves a note saying so, or it would come back from the other device.
async function syncSlots(col){ for(let i=0;i<3;i++){ const doc=col.doc('slot'+(i+1)),q=await doc.get(); if(!q.exists&&q.metadata&&q.metadata.fromCache)continue; const d=q.exists?JSON.parse(JSON.stringify(q.data())):null; slotDoc[i]=doc; if(slotOk(d)&&(!SLOTS[i]||d.at>SLOTS[i].at)){ SLOTS[i]=d; keepSlots(); } else if(SLOTS[i]&&(!slotOk(d)||SLOTS[i].at>d.at)) doc.set(SLOTS[i]).catch(()=>{}); } UI.refresh('menu'); }

// Not in the middle of a cutscene, a nap or a doorway.
const calm=()=>started&&!frozen&&!cine&&!trans&&!hire&&!restS&&!goldT;
const placeName=p=>{ if(!p)return 'Callowmere'; const [x,z]=p; if(hyp(x-HOME.x,z-HOME.z)<HOME.r+4)return 'the lot'; if(hyp(x-VIL.x,z-VIL.z)<44)return 'Callowmere'; const n=zoneOf(x,z); return n>=0?AREAS[n].n:'on the road'; };
const slotWhen=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function slotsHTML(){ const b=(act,i,cls,label,id)=>`<button class="buy ${cls}" data-act="${act}:${i}" id="b-${id||act}-${i}">${label}</button>`;
  return `<h4>Saved games</h4><p class="lead">It saves by itself as you go. These three are for when you want to be able to come back to something.</p>`+[0,1,2].map(i=>{ const s=slotGame(i),[a,k]=slotArm.split(':'),arm=+k===i?a:'';
    const T={save:['Save over this one?','Save over it'],load:['Go back to this one? The game you are in now will be gone, unless you saved it here first.','Go back'],toss:['Throw this one out? It does not come back.','Throw it out']}[arm];
    const text=T?T[0]:s?`Day ${s.day}, Mining ${s.skill}, ${fmt(coinOf(s))} coin. ${placeName(s.pos).replace(/^./,c=>c.toUpperCase())}.`:'Nobody is using this one.';
    const btns=T?b(arm,i,arm==='toss'?'bad':arm==='load'?'bl':'',T[1])+b('slotno',i,'no lt','Never mind'):s?b('load',i,'bl','Load')+b('save',i,'','Save')+b('toss',i,'no lt','Throw out'):b('save',i,'','Save');
    return `<div class="row slot"><div><h3>Save ${i+1}${s?`<small>${slotWhen(SLOTS[i].at)}</small>`:''}</h3><p>${text}</p></div><div class="sb">${btns}</div></div>`; }).join(''); }
// Returns true when the menu should be drawn again.
function slotAct(a,i){ const ask=slotArm!==`${a}:${i}`; if(a==='slotno'){ slotArm=''; SND.ui(); return true; } if(a!=='toss'&&!calm()){ UI.toast('Give it a second.','bad'); SND.no(); return false; }
  if(ask&&(a!=='save'||slotGame(i))){ slotArm=`${a}:${i}`; SND.ui(); return true; } slotArm='';
  if(a==='save'){ const ok=setSlot(i,{v:1,at:Date.now(),s:snapState()}); SND.buy(); UI.toast(ok?'Saved. Whatever happens next, this already happened.':'Saved, but only until you close this page. The browser would not keep it.',ok?'good':'bad'); }
  else if(a==='toss'){ setSlot(i,{v:1,at:Date.now(),empty:1}); SND.ui(); }
  else { const s=slotGame(i); if(!s)return true; loadGame(s); UI.banner('Hard Ground',`Day ${S.day}, again`); return false; }
  return true; }

// Put one game down and pick another one up. Everything the old one built has to go first.
function loadGame(d){ const set=S.set; SNAP.close(); endGlass(true); jtab='book'; pview=''; UI.close(); UI.settle(); endFish(); stopMine(); SM.on=false; SM.rk.length=0; if(seat)stand(); if(room)leaveRoom(true); walkTo=null; auto=false; UI.auto(false); keys.clear();
  SONGS.stop(); buff.song=buff.steady=0; cds.fill(0); keg=null; kegM.visible=false; gainAcc={}; gainT=0; chatQ=null; lotTold=false; if(growing){ growing.g.scale.y=1; growing=null; }
  clearCrew(); shrinkTown(); adopt(JSON.parse(JSON.stringify(d))); S.set=set; if(!S.pos){ PL.x=-3.5; PL.z=79.5; PL.ry=2.4; } applyState();
  for(const s of SK.live) if(s.on&&!zoneOpen(S,s.p.g)){ s.p.s=null; s.on=false; s.m.visible=false; s.t=rnd(4); }
  Object.assign(GIRL,{x:-12,z:77,r:[],q:[],at:'home',wait:1,quiet:12,seen:0,carry:false,hold:0,bend:0,sleep:false,best:1e9,chk:0});
  PL.v=PL.vx=PL.vz=0; PL.air=false; cam.yaw=PL.ry+Math.PI+.35; cam.pitch=.26; cam.snap=true; camT.set(PL.x,PL.y+1.5,PL.z); zoneNow=''; UI.drawMap(); UI.hud(true); POST.fade=1; tookBack(); save(true); }
