'use strict';
// What you're supposed to be doing, and the little box on the right that keeps saying so. The page behind it is in the book (pages.js).

const qCoin=q=>q.rw.coin?fmt(q.rw.coin)+' coin':'';
const qProj={'The bridge':'bridge','The smelter':'smelter','The stable':'stable','Tobb\'s steps':'stair','The bakery':'bakery','School':'school','The last shift':'winch','The bell':'bell'};

const qTouch=()=>document.body.classList.contains('touch'); // fingers or a keyboard. It got lost in a move once, and for two days nobody with a phone could jump
const mainQ=t=>{ const q=nextQ(); return !!q&&S.qAcc&&q.t===t; };
// ---- the little box ------------------------------------------------------
const TRACK=(()=>{ const KEY='hardground.fold'; let shut=false,seen='',last=''; try{ shut=localStorage.getItem(KEY)==='1'; }catch(e){}
  const now=()=>[S.quest,S.qAcc,S.bq,S.fq,WANTS.pell(),WANTS.abner(),shedAsk(),S.sh,Object.keys(S.oj).filter(k=>S.oj[k].s>0).map(k=>k+S.oj[k].s)].join();
  function show(){ const e=$('task'),b=$('tfold'); e.classList.toggle('shut',shut); b.setAttribute('aria-expanded',!shut); b.setAttribute('aria-label',b.title=shut?'Show quests':'Hide quests'); $('tq').tabIndex=shut?-1:0; under(); }
  function fold(v){ shut=v; seen=now(); $('task').classList.remove('news'); show(); try{ localStorage.setItem(KEY,shut?'1':'0'); }catch(e){} }
  function init(){ $('tfold').onclick=()=>{ fold(!shut); $('tfold').blur(); SND.ui(); }; $('tq').onclick=()=>{ $('tq').blur(); UI.hot('quest!'); }; seen=now(); show(); addEventListener('resize',fit); }
  // On a small screen, late in the game, everybody wants something and the list gets longer than the window. Then it's a shorter list, and it says how many more there are.
  function fit(){ const e=$('task'),k=$('keys').getBoundingClientRect(),end=Math.min(e.offsetLeft<k.right&&k.height?k.top-6:innerHeight-6,phone()?innerHeight*.61:1e4); for(let n=6;n>=0;n--){ const t=trackHTML(n,phone()?1:innerHeight<560?2:0); if(t!==fit.t)$('tq').innerHTML=fit.t=t; if(e.offsetTop+e.offsetHeight<=end)break; } under(); }
  // On anything held upright the box is where the messages go, so it leaves some room and the messages go underneath it.
  const phone=()=>innerWidth<900&&innerHeight>innerWidth;
  const under=()=>{ const e=$('task'),t=$('toasts').style,b=e.offsetTop+e.offsetHeight+9,up=phone(),on=!shut&&e.offsetWidth>0,w=2*(e.offsetLeft-innerWidth/2)-16; t.top=up&&on&&b>innerHeight*.29?Math.min(b,innerHeight*.64)+'px':''; t.width=!up&&on&&w<560?Math.max(340,w)+'px':''; }; // in a narrow window they get narrower, too
  // Paper isn't a lamp. It gets darker when everything else does.
  let lit=1; function dim(v){ if(Math.abs(v-lit)>.012||v===1&&lit!==1){ lit=v; $('task').style.filter=v===1?'':`brightness(${v.toFixed(2)}) sepia(${((1-v)*.5).toFixed(2)})`; } }
  // t: what it should say. A gold dot turns up if the box is put away and somebody wants something new.
  function set(t){ if(t!==last){ last=t; fit(); } const k=now(); if(!shut)seen=k; else if(k!==seen)$('task').classList.add('news'); }
  return {init,set,fold,dim,shut:()=>shut}; })();
