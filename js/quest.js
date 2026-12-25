'use strict';
// What you're supposed to be doing: the little box on the right, and the page behind it with everything that got said.

const QAT={ // where to go, in case nobody was listening
 'A job':'Lowfield. Take the road north out of the village and you\'ll walk into it. Copper is the orange kind.',
 'Rocks for money':'Wen\'s stall, in the village. He\'s the one looking at rocks.',
 'A camera':'Pell\'s bench, by the bird feeder, on the west side of the village.',
 'Three pictures':()=>`${qTouch()?'The camera button opens it. Tap the picture to take one, and pinch to zoom.':'C opens the camera. E or a click takes the picture, and scrolling zooms in.'} Anything counts. A fence counts.`,
 'Sharper':'Marta\'s forge, in the village. Follow the noise.',
 'Sitting down':'Any fire will do. There\'s one in the middle of the village, and one near every place you dig.',
 'The gold part':'Anywhere there\'s a rock. When you swing, a mark runs along a bar. Strike again while it\'s in the gold.',
 'Doing nothing':'The dock is at the end of the south road, where the lake starts. He\'s the one on the barrel. He won\'t get up.',
 'Three fish':()=>`Stand by the water and ${qTouch()?'tap the button':'press E'} to throw the line in. Leave it alone until the bobber goes under, and then ${qTouch()?'tap':'press E'} again. Any water will do, and so will any fish.`,
 'The bridge':'The list is on the notice board, in the village. What\'s left of the bridge is at the end of the east road.',
 'Iron':'Pinescar. It\'s across the bridge, and it\'s mostly trees.',
 'Help wanted':'Odile, outside the inn. She\'ll be the one holding a plate.',
 'The smelter':'The list is on the notice board. The smelter is right there in the village, with the birds in it.',
 'Tobb\'s steps':'The list is on the notice board. The stair is north of Lowfield, under some rocks.',
 'Lost and found':'They turn up inside the veins. Any kind of vein, anywhere. There\'s no trick to it. You just keep breaking rocks.',
 'School':'The list is on the notice board, in the village.',
 'The last shift':'The list is on the notice board. The Hollow is out at the end of the west road, behind a very good fence.',
 'Lights at the bottom':'The bottom of the Hollow. Starheart is the purple kind.',
 'The bell':'The list is on the notice board. It wants some of everything.' };

const qTouch=()=>document.body.classList.contains('touch'), qHow=t=>typeof QAT[t]==='function'?QAT[t]():QAT[t]||'';
const qCoin=q=>q.rw.coin?fmt(q.rw.coin)+' coin':'';
const qBar=(n,a,b)=>`<div><span>${n}</span><div class="bar"><i style="width:${Math.min(99,a/b*100)}%"></i></div><span>${fmt(Math.min(a,b))} / ${fmt(b)}</span></div>`;
const qSaid=(who,L)=>`<div class="said">${L.map(t=>`<p>\u201c${esc(t)}\u201d</p>`).join('')}</div>`;
const qProj={'The bridge':'bridge','The smelter':'smelter','Tobb\'s steps':'stair','School':'school','The last shift':'winch','The bell':'bell'};

// The other things people asked you for. There's no hurry about any of it. This is what the little box says about them, under the thing you're supposed to be doing.
const mainQ=t=>{ const q=nextQ(); return !!q&&S.qAcc&&q.t===t; };
function sideTasks(){ let h=''; const add=(t,n,x)=>{ h+=`<div class="t2"><h3>${t}${n?` <b>${n}</b>`:''}</h3>${n?`<span class="more">${x}</span>`:`<span class="bit">${x}</span>`}</div>`; };
  for(const [t,on] of [['Three pictures',S.cam&&!S.bq],['Three fish',S.fq===1]]) if(on&&!mainQ(t)){ const q=QUESTS[qAt(t)],[a,b]=q.goal(S); add(t,a>=b?'':`${a} / ${b}`,(a>=b?q.back:q.task)+'.'); }
  if(S.bq===2)add('Pell\u2019s birds','','All six. Go and show her.'); else if(S.bq===1){ const L0=PELL_BIRDS.filter(k=>!S.bd[k]); add('Pell\u2019s birds',`${6-L0.length} / 6`,`Still to photograph: ${L0.map(k=>birdName(k).n.toLowerCase().replace('american','American')).join(', ')}.`); }
  if(S.fq===2){ const L0=twelveLeft(),n=L0.length,r=L0.filter(f=>f.tier).length; add('Abner\u2019s twelve',n?`${12-n} / 12`:'',n?`Still in the lake: ${[n-r&&`${n-r} common`,r&&`${r} rare`].filter(Boolean).join(', ')}.`:'You had all twelve. Go and tell Abner they\u2019re real.'); }
  jobTasks(add); return h; }

function questPage(){ const q=nextQ(),on=q&&S.qAcc; let t,sub,h='';
  if(spent()) h+=`<div class="tip">You're out of energy. Sit by a fire${S.home.shed?', or sleep at your place':''}, and then worry about this.</div>`;
  if(!q){ t='That was everything'; sub='Nobody needs anything from you.'; h+='<p class="lead">You can keep digging. People do.</p>'; }
  else if(!on){ t=`${NAMES[q.who]} wants a word`; sub='You haven\'t heard what about yet.'; h+=`<p class="lead">You\'ll find ${NAMES[q.who]} ${WHERE[q.who]}. On the map, that's the gold ring.</p><div class="acts"><button class="buy bl" data-act="qmap">Show me on the map</button></div>`; }
  else { const [a,b]=q.goal(S),k=qBack(q),p=qProj[q.t]&&PROJ.find(p=>p.id===qProj[q.t]),built=p&&has(S,p.id); t=q.t; sub=`${NAMES[q.who]} asked you, ${WHERE[q.who]}.`;
    h+=`<h4>What to do</h4><p class="lead do">${k?q.back:q.task}.</p>${b>1&&!k?`<div class="need">${qBar('So far',a,b)}</div>`:''}<p class="lead">${k?'':qHow(q.t)}</p><div class="acts"><button class="buy bl" data-act="qmap">Show me on the map</button></div>`;
    if(q.say.length) h+=`<h4>What ${NAMES[q.who]} said</h4>${qSaid(q.who,q.say)}`;
    if(p&&!built){ const next=project(); h+=`<h4>${p.name}</h4><p class="lead">${p.text}</p>`; if(next===p) h+=`<div class="need">${qBar('Coin',S.coin,p.coin)}${Object.keys(p.ore).map(k=>qBar(oreById[k].name,S.give[k]||0,p.ore[k])).join('')}</div>`; else h+=`<p class="lead">${next.name.replace(/^The/,'The')} comes first. That's how the list goes.</p>`; }
    const get=[qCoin(q),p?p.fx:''].filter(Boolean); if(get.length) h+=`<h4>What you get</h4>${get.map(g=>`<p class="lead">${g}</p>`).join('')}`; }
  { // whatever is next on the board, when nobody in particular asked for it
    const p=project(); if(p&&(S.quest>QB||S.quest===QB&&S.qAcc)&&!(on&&qProj[q.t]===p.id)) h+=`<h4>Next on the notice board: ${p.name.replace(/^The/,'the')}</h4><p class="lead">${p.fx}</p><div class="need">${qBar('Coin',S.coin,p.coin)}${Object.keys(p.ore).map(k=>qBar(oreById[k].name,S.give[k]||0,p.ore[k])).join('')}</div>`; }
  for(const [t,on2] of [['Three pictures',S.cam&&!S.bq],['Three fish',S.fq===1]]) if(on2&&!mainQ(t)){ const o=QUESTS[qAt(t)],[a,b]=o.goal(S); h+=`<h4>${t}<small class="cnt">${a} of ${b}</small></h4><p class="lead do">${a>=b?o.back:o.task}.</p>${a>=b?'':`<p class="lead">${qHow(t)}</p>`}<p class="lead">You get ${qCoin(o)}.</p>`; }
  if(S.bq===1||S.bq===2){ const got=PELL_BIRDS.filter(k=>S.bd[k]); h+=`<h4>Pell\u2019s birds<small class="cnt">${got.length} of 6</small></h4><p class="lead">${S.bq===2?'That\'s all six. Pell will want to see them. She\'s on her bench, by the feeder.':'Pell would like one picture of each of these. There\'s no hurry. She said so.'}</p>${S.bq===1?`<ul class="list">${PELL_BIRDS.map(k=>`<li><b class="${S.bd[k]?'done':''}">${birdName(k).n}</b><small>${S.bd[k]?'Got it':PELL_HINT[k]}</small></li>`).join('')}</ul>`:''}<details class="old"><summary>What Pell said</summary>${qSaid('pell',PELL_SAY.birds)}</details>`; }
  if(S.fq===2){ const L0=TWELVE(),n=12-twelveLeft().length; h+=`<h4>Abner\u2019s twelve<small class="cnt">${n} of 12</small></h4><p class="lead">${n===12?'You had all twelve. He\u2019s by the dock, and he\u2019ll be glad to hear they\u2019re real.':'Abner says there are six common fish and six rare ones in the lake. He would like somebody to catch one of each, so he can stop wondering. The extremely rare ones don\u2019t count, and neither does the river. There\u2019s no hurry. It\u2019s a lake.'}</p>${n<12?`<ul class="list lake">${L0.map(f=>`<li><b class="${S.log[f.id]?'done':''}" style="color:${TIERC[f.tier]}">${f.n}</b><small>${S.log[f.id]?'Got it':ABN_SAY[f.id]}</small></li>`).join('')}</ul><p class="lead"><b style="color:${TIERC[0]}">White</b> is common. <b style="color:${TIERC[1]}">Blue</b> is rare.</p>`:''}<details class="old"><summary>What Abner said</summary>${qSaid('abner',ABNER.twelve)}</details>`; }
  h+=jobPage();
  const old=QUESTS.slice(0,S.quest).filter(o=>o.say.length&&!S.qx.includes(o.t)).reverse(); if(old.length) h+=`<h4>${S.gen?'Things people asked whoever had the pick before you':'Things people asked you before'}</h4>${old.map(o=>`<details class="old"><summary>${o.t}<small>${NAMES[o.who]}</small></summary>${qSaid(o.who,o.say)}</details>`).join('')}`;
  return [t,sub,h,on||q?q.who:null]; }

// ---- the little box ------------------------------------------------------
const TRACK=(()=>{ const KEY='hardground.fold'; let shut=false,seen='',last=''; try{ shut=localStorage.getItem(KEY)==='1'; }catch(e){}
  const now=()=>[S.quest,S.qAcc,S.bq,S.fq,WANTS.pell(),WANTS.abner(),Object.keys(S.oj).map(k=>k+S.oj[k].s)].join();
  function show(){ const e=$('task'),b=$('tfold'); e.classList.toggle('shut',shut); b.setAttribute('aria-expanded',!shut); b.setAttribute('aria-label',b.title=shut?'Bring the quest back':'Put the quest away'); $('tq').tabIndex=shut?-1:0; under(); }
  function fold(v){ shut=v; seen=now(); $('task').classList.remove('news'); show(); try{ localStorage.setItem(KEY,shut?'1':'0'); }catch(e){} }
  function init(){ $('tfold').onclick=()=>{ fold(!shut); $('tfold').blur(); SND.ui(); }; $('tq').onclick=()=>{ $('tq').blur(); UI.hot('quest'); }; seen=now(); show(); addEventListener('resize',fit); }
  // On a small screen, late in the game, everybody wants something and the list gets longer than the window. Then it only says how many. If that's still too long it only says who. After that, the other things can wait on the page behind it.
  function fit(){ const e=$('task'),k=$('keys').getBoundingClientRect(),end=Math.min(e.offsetLeft<k.right&&k.height?k.top-6:innerHeight-6,phone()?innerHeight*.61:1e4); e.classList.remove('tight','slim','tiny'); for(const c of ['tight','slim','tiny']){ if(e.offsetTop+e.offsetHeight<=end)break; e.classList.add(c); } under(); }
  // On anything held upright the box is where the messages go, so it leaves some room and the messages go underneath it.
  const phone=()=>innerWidth<900&&innerHeight>innerWidth;
  const under=()=>{ const e=$('task'),t=$('toasts').style,b=e.offsetTop+e.offsetHeight+9,up=phone(),on=!shut&&e.offsetWidth>0,w=2*(e.offsetLeft-innerWidth/2)-16; t.top=up&&on&&b>innerHeight*.29?Math.min(b,innerHeight*.64)+'px':''; t.width=!up&&on&&w<560?Math.max(340,w)+'px':''; }; // in a narrow window they get narrower, too
  // t: what it should say. A gold dot turns up if the box is put away and somebody wants something new.
  function set(t){ if(t!==last){ last=t; $('tq').innerHTML=t; fit(); } const k=now(); if(!shut)seen=k; else if(k!==seen)$('task').classList.add('news'); }
  return {init,set,fold,shut:()=>shut}; })();
