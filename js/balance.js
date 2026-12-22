'use strict';
// Every number that shapes progression lives here. No drawing, no DOM.

const ORES = [
  { id:'copper', name:'Copper',     zone:0, skill:1,   hp:9,      val:2,      col:0xd9793f, glow:0,   pitch:0 },
  { id:'tin',    name:'Tin',        zone:0, skill:22,  hp:32,     val:6,      col:0xc9d3d6, glow:0,   pitch:2 },
  { id:'iron',   name:'Iron',       zone:1, skill:50,  hp:170,    val:21,     col:0xb0563f, glow:0,   pitch:-3 },
  { id:'silver', name:'Silver',     zone:1, skill:80,  hp:1000,    val:80,     col:0xe8f1ff, glow:.08, pitch:5 },
  { id:'gold',   name:'Gold',       zone:2, skill:115, hp:12000,   val:310,    col:0xffc23d, glow:.16, pitch:3 },
  { id:'sky',    name:'Skysteel',   zone:2, skill:155, hp:130000,  val:1250,   col:0x7cc4ff, glow:.3,  pitch:7 },
  { id:'ember',  name:'Emberstone', zone:3, skill:200, hp:2.2e6,  val:5200,   col:0xff6a33, glow:.9,  pitch:-5 },
  { id:'star',   name:'Starheart',  zone:3, skill:245, hp:2e7, val:22000,  col:0xc9a4ff, glow:1.2, pitch:10 },
];
const oreById = Object.fromEntries(ORES.map((o,i)=>[o.id,Object.assign(o,{i})]));

const PICKS = [
  { name:"Your father's pick",  dmg:1,      cost:0,       col:0x7d756b },
  { name:'Reforged pick',       dmg:2.2,    cost:48,      col:0x9a7d63 },
  { name:'Bronze pick',         dmg:5,      cost:320,     col:0xc98a4b },
  { name:'Pit-iron pick',       dmg:12,     cost:1600,    col:0x8b929c },
  { name:'Cold-forged pick',    dmg:30,     cost:7500,    col:0xa9b7c4 },
  { name:'Silver-shod pick',    dmg:78,     cost:34000,   col:0xe6eefb },
  { name:'Highshelf steel',     dmg:210,    cost:150000,  col:0x9fb4c9 },
  { name:'Goldline pick',       dmg:580,    cost:650000,  col:0xffcf5e },
  { name:'Skysteel pick',       dmg:1650,   cost:2.8e6,   col:0x86cbff, glow:.4 },
  { name:'Ember-tempered pick', dmg:4900,   cost:1.2e7,   col:0xff7a3d, glow:.8 },
  { name:'Starheart pick',      dmg:15500,  cost:5.5e7,   col:0xcfaeff, glow:1 },
  { name:'The pick you give away', dmg:52000,  cost:2.6e8,   col:0xfff2cf, glow:1.2 },
];

// Repeatable upgrades bought with coin.
const UPG = {
  edge: { who:'marta', name:'Whetstone',      max:999, cost:l=>15*Math.pow(1.5,l),  fx:'Marta makes it pointier. You hit 15% harder.' },
  pack: { who:'wen',   name:'Bigger pack',    max:30,  cost:l=>25*Math.pow(1.75,l), fx:'Holds half again as much ore. Nobody has asked your back about it.' },
  boots:{ who:'wen',   name:'Hobnail boots',  max:8,   cost:l=>45*Math.pow(3,l),    fx:'You walk 8% faster. People can hear you coming.' },
  pail: { who:'wen',   name:'Lunch pail',     max:15,  cost:l=>35*Math.pow(2.1,l),  fx:'A sandwich and an apple. You have more energy to spend before you need to sit down.' },
  lamp: { who:'wen',   name:'Brighter lamp',  max:12,  cost:l=>90*Math.pow(2.6,l),  fx:'Lights up more of the dark. You see veins from farther off, and rich ones turn up more often. So do moths.' },
  sack: { who:'wen',   name:'Seam wedges',    max:25,  cost:l=>120*Math.pow(2.35,l),fx:'You hammer them into the cracks. Every vein gives 15% more ore.' },
  bait: { who:'wen',   name:'Better worms',   max:10,  cost:l=>160*Math.pow(2.7,l), fx:'Rarer fish bite more often, and everything bites a little sooner. The worms were not told.' },
  crew: { who:'odile', name:'Take on a hand', max:8,   cost:l=>420*Math.pow(4.8,l), fx:'Another miner goes to work and gives you a cut. This is called business. Each one earns the same.' },
  train:{ who:'odile', name:'Teach the crew', max:999, cost:l=>900*Math.pow(1.62,l),fx:'You show them how you do it. The whole crew earns 15% more, every time.' },
};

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
  { id:'bridge', name:'The east bridge', coin:320,    ore:{copper:24,tin:12},  opens:'Pinescar',   fx:'Opens Pinescar, across the river. Iron and silver.', text:'The river took the old one nine years ago. There have been eleven meetings about it.' },
  { id:'smelter',name:'The smelter',     coin:3800,   ore:{iron:45},                               fx:'Bring your ore here and smelt it yourself. Wen pays twice as much for bars.', text:'It is a big oven for rocks. Some birds live in it. They have been told.' },
  { id:'stable', name:'The stable',      coin:22000,  ore:{iron:80,silver:20},                     fx:'Turnip the mule. Load her up out of your pack, and she runs it to Wen or the smelter and comes back to you.', text:'There is a mule on the next farm. She has had four owners and bitten all of them. They will let her go cheap.' },
  { id:'stair',  name:'The old stair',   coin:70000,  ore:{silver:110},        opens:'Highshelf',  fx:'Opens Highshelf, above the falls. Gold and skysteel.', text:'Four hundred steps, cut by hand. A number of rocks have since fallen on the first sixty.' },
  { id:'bakery', name:'The bakery',      coin:4e5,    ore:{gold:80},                               fx:'You start the day with bread. Half again as much energy, and your first hit on every vein is three times as hard.', text:'Odile bakes in an oven the size of a hat. She would like a bigger one. She has mentioned it.' },
  { id:'school', name:'The schoolhouse', coin:1.8e6,  ore:{gold:130,sky:50},                       fx:'Children move back to Callowmere, and you learn mining twice as fast. Nobody can explain the second part.', text:'There are eleven children in the valley. They know a great deal about beetles.' },
  { id:'winch',  name:'The hollow winch',coin:7e6,    ore:{sky:150},           opens:'The Hollow', fx:'Opens the Hollow. Emberstone and starheart.', text:'The company nailed it shut after the last shift and put up a sign that says NOTICE. That is all it says. Your father was on that shift.' },
  { id:'bell',   name:'The bell',        coin:4e8,    ore:{copper:114,tin:114,iron:114,silver:114,gold:114,sky:114,ember:114,star:114}, fx:'Callowmere gets a bell.', text:'The company sold the old one for sixty coin. The new one needs some of everything you ever dug up.' },
];

const Z_OPEN = [null,'bridge','stair','winch'];

const newWeather=()=>1+(Math.random()*999983|0); // which days the rare weather falls on
function freshState(){
  return { v:1, coin:0, earned:0, pack:{}, bars:{}, heap:{}, trip:null, who:null, skill:1, pick:0,
    up:Object.fromEntries(Object.keys(UPG).map(k=>[k,0])),
    energy:100, pledge:true,
    proj:{}, give:{}, keep:[], journal:[], quest:0, qAcc:false, qp:0,
    gen:0, home:{}, goods:{}, ht:{}, rod:0, fish:{}, log:{}, fp:0, abn:0, abx:0, skulls:0, sc:[], gk:[], qv:1, cam:0, ph:[], bd:{}, bq:0, yt:0, hc:0, gs:3, gi:0, sn:0, ws:newWeather(), jobs:null, jd:0, day:1, hour:7.5, met:{},
    st:{ swings:0, trues:0, veins:0, rests:0, best:0, played:0, songs:0, mined:{} },
    set:{ music:.6, sfx:.8, amb:.5, rays:.6, quality:'auto', shake:true, sens:1 }, at:0 };
}
const has = (S,id)=>!!S.proj[id];
const zoneOpen = (S,z)=>!Z_OPEN[z] || has(S,Z_OPEN[z]);

const genMul = S=>Math.pow(6,S.gen);
const skillMul = S=>1+.01*(S.skill-1);     // one per cent a level, just for having done it before

const blow = S=>PICKS[S.pick].dmg*Math.pow(1.15,S.up.edge)*skillMul(S)*(1+.05*S.keep.length)*genMul(S);
const trueMul   = S=>2;
const STREAK=100, streakMul = n=>1+.1*(Math.min(n,10)-1)+.01*Math.max(0,n-10); // ten per cent a strike up to ten, then one per cent each, all the way to a hundred
const swingTime = S=>1.15;
const bandWidth = S=>.2; // the gold part is the same size for everybody, always
// Energy. A swing takes some, harder rock takes more, and a true strike takes half. At nothing you stop, and go and sit down.
const SWING_E   = [2,2,2.5,3,4.5,6,8,10], swingCost=o=>SWING_E[o.i];
const energyMax = S=>Math.round((100+18*S.up.pail)*(has(S,'bakery')?1.5:1)*(S.home&&S.home.garden?1.1:1));
const packCap   = S=>Math.round(20*Math.pow(1.5,S.up.pack));
const walkSpeed = S=>7.4*(1+.08*S.up.boots);
const seeRange  = S=>38+9*S.up.lamp;
const richOdds  = S=>.05+.014*S.up.lamp;
const oreYield  = S=>1+.15*S.up.sack;
const rawValue  = (S,o)=>o.val*Math.pow(3,S.gen), barValue = (S,o)=>2*rawValue(S,o); // a rock, and the same rock after you have smelted it
const oreValue  = (S,o)=>o.val*(has(S,'smelter')?2:1)*Math.pow(3,S.gen);    // the going rate, which everybody else (fish, eggs, odd jobs, Zoe) is paid by
const abilPow   = (S,a)=>a.pow*(1+Math.max(0,S.skill-a.skill)/70);
const bestOre   = S=>{ let b=ORES[0]; for(const o of ORES) if(S.skill>=o.skill && zoneOpen(S,o.zone)) b=o; return b; };
// Every hand earns the same, and every lesson is worth the same again: no steps, no surprises.
const handRate  = S=>bestOre(S).val*0.25*Math.pow(1.15,S.up.train)*Math.pow(3,S.gen);
const crewRate  = S=>S.up.crew*handRate(S);

const upCost = (S,k)=>Math.round(UPG[k].cost(S.up[k]));
function skillChance(S,o){ const d=S.skill-o.skill; return S.skill>=300?0 : d<25?1 : d<45?.7 : d<70?.3 : .06; }
const skillTint = (S,o)=>{ const d=S.skill-o.skill; return d<0?'#ff5a4d':d<25?'#ff9a3d':d<45?'#ffe04d':d<70?'#6fdc6a':'#a9a9a9'; };

const UNITS=['','k','M','B','T','Qa','Qi','Sx'];
function fmt(n){ if(n<1000) return n<10&&n%1? n.toFixed(1) : String(Math.floor(n));
  let i=0; while(n>=1000&&i<UNITS.length-1){n/=1000;i++;} return (n>=100?n.toFixed(0):n>=10?n.toFixed(1):n.toFixed(2))+UNITS[i]; }

// Rates keep a decimal, so equal raises look equal.
const fmtR=n=>n<1000&&n%1?n.toFixed(1):fmt(n);
if(typeof module!=='undefined') module.exports={ORES,PICKS,UPG,ABIL,PROJ,freshState,has,zoneOpen,blow,trueMul,swingTime,energyMax,swingCost,packCap,walkSpeed,richOdds,oreYield,oreValue,rawValue,barValue,abilPow,bestOre,handRate,crewRate,upCost,skillChance,fmt};
