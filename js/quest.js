'use strict';
// What you're supposed to be doing: the little box on the right, and the page behind it with everything that got said.

const QAT={ // where to go, in case nobody was listening
 'A job':'Lowfield. Take the road north out of the village and you\'ll walk into it. Copper is the orange kind.',
 'Rocks for money':'Wen\'s stall, in the village. He\'s the one looking at rocks.',
 'A camera':'Pell\'s bench, by the bird feeder, on the west side of the village.',
 'Sharper':'Marta\'s forge, in the village. Follow the noise.',
 'Sitting down':'Any fire will do. There\'s one in the middle of the village, and one near every place you dig.',
 'The gold part':'Anywhere there\'s a rock. When you swing, a mark runs along a bar. Strike again while it\'s in the gold.',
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

const qCoin=q=>q.rw.coin?fmt(q.rw.coin)+' coin':'';
const qBar=(n,a,b)=>`<div><span>${n}</span><div class="bar"><i style="width:${Math.min(99,a/b*100)}%"></i></div><span>${fmt(Math.min(a,b))} / ${fmt(b)}</span></div>`;
const qSaid=(who,L)=>`<div class="said">${L.map(t=>`<p>\u201c${esc(t)}\u201d</p>`).join('')}</div>`;
const qProj={'The bridge':'bridge','The smelter':'smelter','Tobb\'s steps':'stair','School':'school','The last shift':'winch','The bell':'bell'};

function questPage(){ const q=nextQ(),on=q&&S.qAcc; let t,sub,h='';
  if(spent()) h+=`<div class="tip">You're out of energy. Sit by a fire${S.home.shed?', or sleep at your place':''}, and then worry about this.</div>`;
  if(!q){ t='That was everything'; sub='Nobody needs anything from you.'; h+='<p class="lead">You can keep digging. People do.</p>'; }
  else if(!on){ t=`${NAMES[q.who]} wants a word`; sub='You haven\'t heard what about yet.'; h+=`<p class="lead">You\'ll find ${NAMES[q.who]} ${WHERE[q.who]}. On the map, that's the gold ring.</p><div class="acts"><button class="buy bl" data-act="qmap">Show me on the map</button></div>`; }
  else { const [a,b]=q.goal(S),p=qProj[q.t]&&PROJ.find(p=>p.id===qProj[q.t]),built=p&&has(S,p.id); t=q.t; sub=`${NAMES[q.who]} asked you, ${WHERE[q.who]}.`;
    h+=`<h4>What to do</h4><p class="lead do">${q.task}.</p>${b>1?`<div class="need">${qBar('So far',a,b)}</div>`:''}<p class="lead">${QAT[q.t]||''}</p><div class="acts"><button class="buy bl" data-act="qmap">Show me on the map</button></div>`;
    if(q.say.length) h+=`<h4>What ${NAMES[q.who]} said</h4>${qSaid(q.who,q.say)}`;
    if(p&&!built){ const next=project(); h+=`<h4>${p.name}</h4><p class="lead">${p.text}</p>`; if(next===p) h+=`<div class="need">${qBar('Coin',S.coin,p.coin)}${Object.keys(p.ore).map(k=>qBar(oreById[k].name,S.give[k]||0,p.ore[k])).join('')}</div>`; else h+=`<p class="lead">${next.name.replace(/^The/,'The')} comes first. That's how the list goes.</p>`; }
    const get=[qCoin(q),p?p.fx:''].filter(Boolean); if(get.length) h+=`<h4>What you get</h4>${get.map(g=>`<p class="lead">${g}</p>`).join('')}`; }
  { // whatever is next on the board, when nobody in particular asked for it
    const p=project(); if(p&&(S.quest>QB||S.quest===QB&&S.qAcc)&&!(on&&qProj[q.t]===p.id)) h+=`<h4>Next on the notice board: ${p.name.replace(/^The/,'the')}</h4><p class="lead">${p.fx}</p><div class="need">${qBar('Coin',S.coin,p.coin)}${Object.keys(p.ore).map(k=>qBar(oreById[k].name,S.give[k]||0,p.ore[k])).join('')}</div>`; }
  if(S.bq===1||S.bq===2){ const got=PELL_BIRDS.filter(k=>S.bd[k]); h+=`<h4>Pell\u2019s birds<small class="cnt">${got.length} of 6</small></h4><p class="lead">${S.bq===2?'That\'s all six. Pell will want to see them. She\'s on her bench, by the feeder.':'Pell would like one picture of each of these. There\'s no hurry. She said so.'}</p>${S.bq===1?`<ul class="list">${PELL_BIRDS.map(k=>`<li><b class="${S.bd[k]?'done':''}">${birdName(k).n}</b><small>${S.bd[k]?'Got it':PELL_HINT[k]}</small></li>`).join('')}</ul>`:''}<details class="old"><summary>What Pell said</summary>${qSaid('pell',PELL_SAY.first.slice(1))}</details>`; }
  const old=QUESTS.slice(0,S.quest).filter(o=>o.say.length).reverse(); if(old.length) h+=`<h4>${S.gen?'Things people asked whoever had the pick before you':'Things people asked you before'}</h4>${old.map(o=>`<details class="old"><summary>${o.t}<small>${NAMES[o.who]}</small></summary>${qSaid(o.who,o.say)}</details>`).join('')}`;
  return [t,sub,h,on||q?q.who:null]; }

// ---- the little box ------------------------------------------------------
const TRACK=(()=>{ const KEY='hardground.fold'; let shut=false,seen='',last=''; try{ shut=localStorage.getItem(KEY)==='1'; }catch(e){}
  const now=()=>S.quest+':'+S.qAcc+':'+S.bq;
  function show(){ const e=$('task'),b=$('tfold'); e.classList.toggle('shut',shut); b.setAttribute('aria-expanded',!shut); b.setAttribute('aria-label',b.title=shut?'Bring the quest back':'Put the quest away'); $('tq').tabIndex=shut?-1:0; }
  function fold(v){ shut=v; seen=now(); $('task').classList.remove('news'); show(); try{ localStorage.setItem(KEY,shut?'1':'0'); }catch(e){} }
  function init(){ $('tfold').onclick=()=>{ fold(!shut); $('tfold').blur(); SND.ui(); }; $('tq').onclick=()=>{ $('tq').blur(); UI.hot('quest'); }; seen=now(); show(); }
  // t: what it should say. A gold dot turns up if the box is put away and somebody wants something new.
  function set(t){ if(t!==last){ last=t; $('tq').innerHTML=t; } const k=now(); if(!shut)seen=k; else if(k!==seen)$('task').classList.add('news'); }
  return {init,set,fold,shut:()=>shut}; })();
