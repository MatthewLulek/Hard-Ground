'use strict';
// Every number that shapes progression lives here. No drawing, no DOM.

// A price is a price. A copper rock was two coin on the first day and it will be two coin on the last one. Bars are double. Farther from home, everything is worth more.
const ORES = [
  { id:'copper', name:'Copper',     zone:0, skill:1,   hp:90,      val:2,    col:0xd9793f, glow:0,   pitch:0 },
  { id:'tin',    name:'Tin',        zone:0, skill:22,  hp:260,     val:5,    col:0xc9d3d6, glow:0,   pitch:2 },
  { id:'iron',   name:'Iron',       zone:1, skill:50,  hp:900,     val:12,   col:0xb0563f, glow:0,   pitch:-3 },
  { id:'silver', name:'Silver',     zone:1, skill:80,  hp:2500,    val:20,   col:0xe8f1ff, glow:.08, pitch:5 },
  { id:'gold',   name:'Gold',       zone:2, skill:115, hp:8000,    val:40,   col:0xffc23d, glow:.16, pitch:3 },
  { id:'sky',    name:'Skysteel',   zone:2, skill:155, hp:22000,   val:60,   col:0x7cc4ff, glow:.3,  pitch:7 },
  { id:'ember',  name:'Emberstone', zone:3, skill:200, hp:50000,   val:100,  col:0xff6a33, glow:.9,  pitch:-5 },
  { id:'star',   name:'Starheart',  zone:3, skill:245, hp:120000,  val:150,  col:0xc9a4ff, glow:1.2, pitch:10 },
];
const oreById = Object.fromEntries(ORES.map((o,i)=>[o.id,Object.assign(o,{i})]));

const PICKS = [
  { name:"Your father's pick",  dmg:10,     cost:0,       col:0x7d756b },
  { name:'Reforged pick',       dmg:20,     cost:40,      col:0x9a7d63 },
  { name:'Bronze pick',         dmg:35,     cost:200,     col:0xc98a4b },
  { name:'Pit-iron pick',       dmg:60,     cost:600,     col:0x8b929c },
  { name:'Cold-forged pick',    dmg:100,    cost:1600,    col:0xa9b7c4 },
  { name:'Silver-shod pick',    dmg:170,    cost:3800,    col:0xe6eefb },
  { name:'Highshelf steel',     dmg:280,    cost:8000,   col:0x9fb4c9 },
  { name:'Goldline pick',       dmg:450,    cost:15000,   col:0xffcf5e },
  { name:'Skysteel pick',       dmg:700,    cost:26000,   col:0x86cbff, glow:.4 },
  { name:'Ember-tempered pick', dmg:1100,   cost:42000,   col:0xff7a3d, glow:.8 },
  { name:'Starheart pick',      dmg:1700,   cost:65000,   col:0xcfaeff, glow:1 },
  { name:'The pick you give away', dmg:2500, cost:100000, col:0xfff2cf, glow:1.2 },
];

// Repeatable upgrades bought with coin. What each step costs is written down, and so is what you get. Nobody has to do any arithmetic.
const PACKS=[20,30,40,60,80,100,130,160,200,250,300,400,500];
const UPG = {
  edge: { who:'marta', name:'Whetstone',      cost:[15,20,30,40,55,75,100,140,200,280,400,550,800,1200,1800,2600,3800,5500,8000,12000,18000,26000,38000,55000,80000], fx:'Marta makes it pointier. Each time, you hit harder by a tenth of whatever the pick could do when it was new.' },
  melt: { who:'marta', name:'Bigger crucible',cost:[250,600,1200,2500,4500,8000,14000,24000,40000], fx:'It is a pot for melted rock. One more bar comes out of every heat, and always three times as many if you hit the gold.' },
  pack: { who:'wen',   name:'Bigger pack',    cost:[25,50,100,180,300,500,900,1500,2500,4000,6500,10000], fx:'Holds more. Nobody has asked your back about it.' },
  boots:{ who:'wen',   name:'Hobnail boots',  cost:[50,150,400,1000,2200,4500,8000,14000], fx:'You walk 8% faster. People can hear you coming.' },
  pail: { who:'wen',   name:'Lunch pail',     cost:[40,90,200,450,900,1800,3200,5500,9000,14000], fx:'A sandwich and an apple. You have 20 more energy to spend before you need to sit down.' },
  sack: { who:'wen',   name:'Seam wedges',    cost:[100,250,500,1000,2000,3500,6000,10000,16000,24000], fx:'You hammer them into the cracks. Every vein gives one more ore, and rich ones give three.' },
  lamp: { who:'wen',   name:'Brighter lamp',  cost:[100,250,600,1500,3200,6500,11000,18000], fx:'Lights up more of the dark. You see veins from farther off, and rich ones turn up more often. So do moths.' },
  bait: { who:'wen',   name:'Better worms',   cost:[150,400,900,2000,4000,7500,13000,20000], fx:'Rarer fish bite more often, and everything bites a little sooner. The worms were not told.' },
  crew: { who:'odile', name:'Take on a hand', cost:[300,500,800,1400,2200,3200,5000,8000], fx:'Another miner goes to work and gives you a cut. This is called business. Each one earns the same.' },
  train:{ who:'odile', name:'Teach the crew', cost:[500,1200,2500,5000,9000,14000,20000], fx:'You show them how you do it. After that, every hand sends you one more coin a second.' },
};
for(const u of Object.values(UPG)) u.max=u.cost.length;

// Two things Marta doesn't do any more. Anybody who had them gets back what they paid.
const GONE_UP={ grip:l=>40*Math.pow(1.95,l), haft:l=>55*Math.pow(2.25,l) };

const ABIL = [
  { id:'over',  name:'Overhand',      skill:6,   cd:9,  pow:6,  fx:'One very big hit.' },
  { id:'steady',name:'Steady hands',  skill:28,  cd:45, pow:1,  fx:'You stop thinking about it. For 10 seconds every swing is a true strike.' },
  { id:'song',  name:'Work song',     skill:60,  cd:60, pow:1,  fx:'Oswin plays the trombone he built. It is not good. For 15 seconds you swing 60% faster and the crew works twice as fast.' },
  { id:'ground',name:'Groundbreaker', skill:105, cd:18, pow:7,  fx:'You jump up and come down. Every vein nearby takes the hit.' },
  { id:'keg',   name:'Powder keg',    skill:170, cd:30, pow:26, fx:'A barrel of gunpowder. Light it and walk away. Everything close by gets hit.' },
];

const PROJ = [
  { id:'bridge', name:'The east bridge', coin:300,    ore:{copper:24,tin:12},  opens:'Pinescar',   fx:'Opens Pinescar, across the river. Iron and silver.', text:'The river took the old one nine years ago. There have been eleven meetings about it.' },
  { id:'smelter',name:'The smelter',     coin:1000,   ore:{iron:45},                               fx:'Bring your ore here and smelt it yourself. A bar is worth twice what the rock was. Marta can make the crucible bigger, one bar at a time.', text:'It is a big oven for rocks. Some birds live in it. They have been told.' },
  { id:'stable', name:'The stable',      coin:2500,  ore:{iron:80,silver:20},                     fx:'Turnip the mule. Load her up out of your pack, and she runs it to Wen or the smelter and comes back to you.', text:'There is a mule on the next farm. She has had four owners and bitten all of them. They will let her go cheap.' },
  { id:'stair',  name:'The old stair',   coin:6000,  ore:{silver:110},        opens:'Highshelf',  fx:'Opens Highshelf, above the falls. Gold and skysteel.', text:'Four hundred steps, cut by hand. A number of rocks have since fallen on the first sixty.' },
  { id:'bakery', name:'The bakery',      coin:10000,    ore:{gold:80},                               fx:'You start the day with bread. Half again as much energy, and your first hit on every vein is three times as hard.', text:'Odile bakes in an oven the size of a hat. She would like a bigger one. She has mentioned it.' },
  { id:'school', name:'The schoolhouse', coin:20000,  ore:{gold:130,sky:50},                       fx:'Children move back to Callowmere, and you learn mining twice as fast. Nobody can explain the second part.', text:'There are eleven children in the valley. They know a great deal about beetles.' },
  { id:'winch',  name:'The hollow winch',coin:50000,    ore:{sky:150},           opens:'The Hollow', fx:'Opens the Hollow. Emberstone and starheart.', text:'The company nailed it shut after the last shift and put up a sign that says NOTICE. That is all it says. Your father was on that shift.' },
  { id:'bell',   name:'The bell',        coin:200000,    ore:{copper:114,tin:114,iron:114,silver:114,gold:114,sky:114,ember:114,star:114}, fx:'Callowmere gets a bell.', text:'The company sold the old one for sixty coin. The new one needs some of everything you ever dug up.' },
];

// ---- from before things had one price ------------------------------------
// Money used to run to nine figures. This turns the old kind into the new kind so that it still buys whatever it was about to buy.
const OLD_MONEY=[[1,1],[48,40],[320,300],[3800,1000],[22000,2500],[70000,6000],[4e5,14000],[1.8e6,28000],[7e6,50000],[5.5e7,100000],[4e8,200000],[4e10,400000]];
const newMoney=c=>{ if(!(c>=1))return 0; const T=OLD_MONEY; let i=0; while(i<T.length-2&&c>T[i+1][0])i++; const [a,x]=T[i],[b,y]=T[i+1],t=Math.min(1,Math.log(c/a)/Math.log(b/a)); return Math.round(x*Math.pow(y/x,t)); };
const coinOf=d=>d.ec>=2?d.coin:newMoney(d.coin);
function recount(S){ if(S.ec>=2)return; S.ec=2; const u=S.up,old=20*Math.pow(1.5,u.pack|0),was=S.coin; S.coin=newMoney(S.coin); S.earned=newMoney(S.earned); S.st.best=0; if(was>=100)S.recount=[Math.floor(was),S.coin];
  const to={edge:l=>l<8?l:7+Math.round((l-7)*.55),pack:l=>l<7?l:6+Math.round((l-6)*.3),pail:l=>Math.ceil(l*.66),lamp:l=>Math.ceil(l*.66),sack:l=>Math.ceil(l*.6),bait:l=>Math.ceil(l*.8),train:l=>Math.ceil(l/3)}; for(const k in to)u[k]=Math.min(UPG[k].max,to[k](u[k]|0)); u.melt=0;
  const k=Math.min(1,PACKS[u.pack]/old); if(k<1) for(const o of [S.pack,S.bars,S.heap,S.trip&&S.trip.o,S.trip&&S.trip.b]) for(const q in o||{}) o[q]=Math.max(1,Math.floor(o[q]*k)); }

const Z_OPEN = [null,'bridge','stair','winch'];

const newWeather=()=>1+(Math.random()*999983|0); // which days the rare weather falls on
function freshState(){
  return { v:1, coin:0, earned:0, pack:{}, bars:{}, heap:{}, trip:null, who:null, skill:1, pick:0,
    up:Object.fromEntries(Object.keys(UPG).map(k=>[k,0])),
    energy:100, pledge:true,
    proj:{}, give:{}, keep:[], journal:[], quest:0, qAcc:false, qp:0,
    gen:0, home:{}, goods:{}, ht:{}, rod:0, fish:{}, log:{}, fp:0, abn:0, abx:0, skulls:0, sc:[], gk:[], qv:4, qx:[], sh:0, ev:0, cam:0, ph:[], bd:{}, bq:0, p3:0, fq:0, sw:0, lb:0, yt:0, pk:0, hb:0, hc:0, gs:3, gi:0, sn:0, ec:2, ws:newWeather(), oj:{}, oz:-1, trk:'', hv:{}, day:1, hour:7.5, met:{},
    st:{ swings:0, trues:0, veins:0, rests:0, best:0, played:0, songs:0, sky:{}, mined:{} },
    set:{ music:.6, sfx:.8, amb:.5, rays:.6, quality:'auto', shake:true, sens:1 }, at:0 };
}
const has = (S,id)=>!!S.proj[id];
const zoneOpen = (S,z)=>!Z_OPEN[z] || has(S,Z_OPEN[z]);

const genMul = S=>Math.pow(5,S.gen);
const skillMul = S=>1+.01*(S.skill-1);     // one per cent a level, just for having done it before

const blow = S=>Math.round(PICKS[S.pick].dmg*(1+.1*S.up.edge)*skillMul(S)*(1+.05*S.keep.length)*genMul(S));
const trueMul   = S=>2;
const STREAK=100, streakMul = n=>1+.1*(Math.min(n,10)-1)+.01*Math.max(0,n-10); // ten per cent a strike up to ten, then one per cent each, all the way to a hundred
const swingTime = S=>1.15;
const bandWidth = S=>.2; // the gold part is the same size for everybody, always
// Energy. A swing takes some, harder rock takes more, and a true strike takes half. At nothing you stop, and go and sit down.
const SWING_E   = [2,3,4,4,6,9,13,18], swingCost=o=>SWING_E[o.i];
const energyMax = S=>Math.round((100+20*S.up.pail)*(has(S,'bakery')?1.5:1)*(S.home&&S.home.garden?1.1:1));
const packCap   = S=>PACKS[S.up.pack];
const walkSpeed = S=>7.4*(1+.08*S.up.boots);
const seeRange  = S=>40+10*S.up.lamp;
const richOdds  = S=>.05+.02*S.up.lamp;
const RICH=3, veinOre = (S,rich)=>(3+Math.floor(Math.random()*4)+S.up.sack)*(rich?RICH:1); // three to six, and one more for every wedge
const rawValue  = o=>o.val, barValue = o=>2*o.val; // a rock, and the same rock after you have smelted it
const meltN     = S=>1+S.up.melt, GOLD=3; // bars in a heat, and how many times that you get for hitting the gold
const abilPow   = (S,a)=>a.pow*(1+Math.max(0,S.skill-a.skill)/70);
const bestOre   = S=>{ let b=ORES[0]; for(const o of ORES) if(S.skill>=o.skill && zoneOpen(S,o.zone)) b=o; return b; };
// Every hand earns the same: a coin a second, and one more for every lesson. There are only so many places to dig.
const handRate  = S=>1+S.up.train;
const crewRate  = S=>S.up.crew*handRate(S);
const crewRoom  = S=>has(S,'stair')?8:has(S,'bridge')?6:3;
const SKULL_PAY = [40,150,500,1200]; // what Zoe gives you for one, by where it came from

const upCost = (S,k)=>UPG[k].cost[S.up[k]];
function skillChance(S,o){ const d=S.skill-o.skill; return S.skill>=300?0 : d<25?1 : d<45?.7 : d<70?.3 : .06; }
const skillTint = (S,o)=>{ const d=S.skill-o.skill; return d<0?'#ff5a4d':d<25?'#ff9a3d':d<45?'#ffe04d':d<70?'#6fdc6a':'#a9a9a9'; };

// Whole numbers, with commas.
const fmt=n=>Math.floor(n+1e-6).toLocaleString('en-US');
if(typeof module!=='undefined') module.exports={newMoney,recount,coinOf,ORES,PICKS,UPG,PACKS,ABIL,PROJ,freshState,has,zoneOpen,blow,trueMul,swingTime,energyMax,swingCost,packCap,walkSpeed,richOdds,RICH,veinOre,rawValue,barValue,meltN,GOLD,abilPow,bestOre,handRate,crewRate,crewRoom,upCost,skillChance,fmt};
