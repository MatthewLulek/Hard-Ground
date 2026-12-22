'use strict';
// The valley of Callowmere: ground, water, sky, plants, buildings.

const HALF=240, SEG=240, N=SEG+1, CELL=2;
const HT=new Float32Array(N*N), WAT=new Float32Array(N*N).fill(-99), GRS=new Float32Array(N*N);
const VIL={x:-8,z:72,r:42,y:6}, LAKE={x:80,z:160,r:60}, FALLS={x:64,z:-116};
const AREAS=[ {n:'Lowfield',x:-22,z:4,r:44}, {n:'Pinescar',x:128,z:-4,r:50}, {n:'Highshelf',x:4,z:-140,r:46}, {n:'The Hollow',x:-160,z:12,r:36} ];
const HOME={x:-54,z:146,r:19,pond:[7.5,8.5]}, TRAP={x:149,z:-40}, BENCH={x:113,z:101,ry:-.3};
const CAMPS=[[121,7],[11,-143],[-147,23]]; // a fire to sit by at each digging area past the village
const CLEARINGS=[...CAMPS.map(c=>[...c,6.5]),[HOME.x,HOME.z,25],[TRAP.x,TRAP.z,11],[BENCH.x,BENCH.z,8]]; // kept free of trees and veins
const BRIDGE={x1:38,z1:35,x2:67,z2:22,y:6.6,w:2.3};

function curve(pts,step=1.5){ const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],p[2],p[1])),false,'centripetal'); return c.getSpacedPoints(Math.ceil(c.getLength()/step)); }
const RIVER_TOP=curve([[24,-154,45.3],[42,-140,45.2],[55,-130,45],[62,-124,44.8]]);
const RIVER=curve([[65.6,-113.5,14.6],[65,-104,14.4],[63.5,-88,12.6],[53,-58,9.6],[47,-22,7.2],[55,6,5.4],[52,29,4.2],[53,52,2.8],[60,80,.9],[66,97,.05],[72,112,.01],[78,130,0]]);
RIVER.W=7; RIVER_TOP.W=3.3; const poolW=k=>1+.75*Math.exp(-k/9); // half-widths of the water; it opens into a pool under the falls
const PATHS={
  north:curve([[-8,72,6],[-13,44,6.4],[-17,14,7.2],[-30,-20,9],[-50,-46,14],[-76,-70,22],[-85,-98,31],[-64,-121,39],[-34,-130,45],[2,-134,46]]),
  east:curve([[-8,72,6],[-3,65.5,6],[2.6,56.6,6],[9,51.4,6],[18,47,6.05],[28,41,6.2],[37,35.6,6.5],[68,21.5,6.5],[90,10,8],[128,-4,9.5]]),
  west:curve([[-8,72,6],[-40,71,6.4],[-72,60,8],[-100,48,9],[-122,36,4],[-138,26,-3],[-154,14,-10]]),
  home:curve([[3,88,5.8],[3,106,5.6],[-9,121,5.5],[-26,132,5.5],[-37,140,5.5]]),
  lakeside:curve([[90,10,8],[101,34,7.6],[108,62,6.2],[111,84,4.6],[112.5,98,3.4]]),
  trap:curve([[128,-4,9.5],[139,-20,10],[147,-32,10.2]]),
  south:curve([[-8,72,6],[3,88,5.8],[7,103,5.2],[17,116,3.2],[26.5,122.5,1.9],[31.6,127.6,1.2]]),
};
function near(P,x,z,max){ let b=1e9,k=0; for(let i=0;i<P.length;i++){ const dx=P[i].x-x; if(dx>max||dx<-max)continue; const dz=P[i].z-z,d=dx*dx+dz*dz; if(d<b){b=d;k=i;} } return [Math.sqrt(b),P[k].y,k]; }

const DOCK={x1:31.9,z1:127.9,x2:47,z2:143,y:1.05,w:1.5};
// Every building stands on a level patch: x, z, radius.
const PADS=[[-47,101,7.5],[-38,42,5.5],[22,90,6],[23,64.5,5.5],[-7,103,5],[-37,56,6],[-36,88,5.5],[17,100,5.5],[28,76,5.5],[-20,98,7.5],[10,61,5.5],[-25,63,5.5],[-66,100,5],[HOME.x,HOME.z,HOME.r],[TRAP.x,TRAP.z,8],[BENCH.x,BENCH.z,3.5],...CAMPS.map(c=>[...c,3.6])];
function shapeLand(){
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const x=i*CELL-HALF,z=j*CELL-HALF,k=j*N+i;
    const wob=fbm(x*.013+9,z*.013)*40;
    let h=7+fbm(x*.011,z*.011)*9+fbm(x*.045+4,z*.045)*1.8;
    const m=smooth(-48,-205,z+wob*.7); h+=m*68+m*m*ridge(x*.014,z*.014)*46+m*m*70*Math.exp(-((x-30)**2+(z+232)**2)/3600);
    const e=smooth(158,236,Math.max(Math.abs(x),z)+wob*.45); h+=e*46*(.55+ridge(x*.018+3,z*.018)*.8)*(1-.9*Math.exp(-Math.pow(Math.abs(x-70)/82,3))*smooth(60,150,z)); // a low pass south of the lake, so you can see out
    const disc=(cx,cz,r,bl,y,rough=1)=>{ const d=hyp(x-cx,z-cz)+fbm(x*.05,z*.05)*8; const t=1-smooth(r,r+bl,d); h=lerp(h,y+fbm(x*.06+20,z*.06)*rough,t); };
    disc(-22,4,34,26,8,3.4); disc(128,-4,42,26,10,4.5); disc(4,-140,42,18,46.4,2.6); disc(VIL.x,VIL.z,34,22,VIL.y,.5);
    disc(-160,12,33,20,-10,2); disc(66,-108,9,9,13,.5); disc(-66,100,12,26,13,1);
    for(const p in PATHS){ const [d,y]=near(PATHS[p],x,z,16); if(d<16) h=lerp(h,y,1-smooth(2.4,p==='north'||p==='west'?13:10,d)); }
    let w=-99,g=1;
    { // The channel: a bed, then a bank that always stands above the water, then whatever the land was doing.
      const [d0,y,q]=near(RIVER,x,z,34),d=d0/poolW(q); if(d0<34){ const bank=y+.75,low=d<6.4?lerp(y-1.9,bank,smooth(2.2,6.2,d)):lerp(bank,h,smooth(8.5,24,d)); h=h>bank?Math.max(low,lerp(y-1.9,h,smooth(2.3,4.6+Math.max(6,(h-y)*.95),d))):low; if(d<7.4) w=y; } }
    { const [d,y,q]=near(RIVER_TOP,x,z,12); if(d<12){ if(q===RIVER_TOP.length-1) h=lerp(y-1.7,h,smooth(.6,5,d)); // over the lip
      else { const bank=y+.9,low=d<4?lerp(y-1.7,bank,smooth(.8,3.2,d)):lerp(bank,h,smooth(5.4,10,d)); h=h>bank?Math.max(low,lerp(y-1.7,h,smooth(1,8,d))):low; } if(d<4.4&&q<RIVER_TOP.length-1) w=y; } }
    const ld=hyp(x-LAKE.x,z-LAKE.z)+fbm(x*.03,z*.03)*26; h=lerp(h,Math.min(h,1.6),1-smooth(LAKE.r+4,LAKE.r+26,ld)); h=lerp(h,-7,1-smooth(LAKE.r-24,LAKE.r+3,ld)); if(ld<LAKE.r+14) w=Math.max(w,0);
    HT[k]=h; WAT[k]=w; }
  for(const [px,pz,r] of PADS){ const y=landY(px,pz); for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const d=hyp(i*CELL-HALF-px,j*CELL-HALF-pz); if(d<r+7) HT[j*N+i]=lerp(HT[j*N+i],y,1-smooth(r,r+7,d)); } }
  { const [px,pz]=HOME.pond; for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const d=hyp(i*CELL-HALF-HOME.x-px,j*CELL-HALF-HOME.z-pz); if(d<6.5) HT[j*N+i]-=2.5*(1-smooth(1.6,5.6,d)); } } // the hole that comes with the lot
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const x=i*CELL-HALF,z=j*CELL-HALF,k=j*N+i,h=HT[k]; let g=1;
    const n=normalAt(x,z); g*=smooth(.78,.9,n.y); g*=smooth(36,29,h+fbm(x*.05,z*.05)*8); g*=smooth(WAT[k]+.25,WAT[k]+1,h);
    let pd=99; for(const p in PATHS) pd=Math.min(pd,near(PATHS[p],x,z,8)[0]); g*=smooth(1.6,3.4,pd+fbm(x*.2,z*.2)*2);
    const v=hyp(x-VIL.x,z-VIL.z); g*=lerp(1,.0,1-smooth(7,14,v+fbm(x*.15,z*.15)*7)); g*=lerp(1,.45,1-smooth(18,34,v));
    g*=1-.5*(1-smooth(34,56,hyp(x-128,z+4))); g*=smooth(40,54,hyp(x+160,z-12)); g*=offDeck(x,z); GRS[k]=g; }
}
// No grass growing up through planks.
function offDeck(x,z){ for(const D of [BRIDGE,DOCK]){ const dx=D.x2-D.x1,dz=D.z2-D.z1,L=hyp(dx,dz),t=((x-D.x1)*dx+(z-D.z1)*dz)/L,s=Math.abs((x-D.x1)*dz-(z-D.z1)*dx)/L; if(t>-4.6&&t<L+4.6&&s<D.w+2.2) return 0; } return 1; }
function grid(A,x,z){ const u=clamp((x+HALF)/CELL,0,SEG-.001),v=clamp((z+HALF)/CELL,0,SEG-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;
  // Same triangle split as the mesh, so feet meet the ground.
  return a+b<1 ? A[k]+(A[k+1]-A[k])*a+(A[k+N]-A[k])*b : A[k+N+1]+(A[k+N]-A[k+N+1])*(1-a)+(A[k+1]-A[k+N+1])*(1-b); }
const landY=(x,z)=>grid(HT,x,z);
function normalAt(x,z){ const e=1.6; return new V3(landY(x-e,z)-landY(x+e,z),2*e,landY(x,z-e)-landY(x,z+e)).normalize(); }
const ROOMX=280, ROOMY=300;
const waterY=(x,z)=>{ if(x>ROOMX)return -99; const i=clamp(Math.round((x+HALF)/CELL),0,SEG),j=clamp(Math.round((z+HALF)/CELL),0,SEG); return WAT[j*N+i]; };
const RAMP=1.7; // the deck meets the road on a short slope at each end
function onBridge(x,z){ const dx=BRIDGE.x2-BRIDGE.x1,dz=BRIDGE.z2-BRIDGE.z1,L=hyp(dx,dz),t=((x-BRIDGE.x1)*dx+(z-BRIDGE.z1)*dz)/(L*L),s=Math.abs((x-BRIDGE.x1)*dz-(z-BRIDGE.z1)*dx)/L; return t>-RAMP/L&&t<1+RAMP/L&&s<BRIDGE.w?t:-1; }
const onDock=(x,z)=>{ const dx=DOCK.x2-DOCK.x1,dz=DOCK.z2-DOCK.z1,L=hyp(dx,dz),t=((x-DOCK.x1)*dx+(z-DOCK.z1)*dz)/(L*L),s=Math.abs((x-DOCK.x1)*dz-(z-DOCK.z1)*dx)/L; return t>-.12&&t<1&&s<DOCK.w; };
const BLEN=hyp(BRIDGE.x2-BRIDGE.x1,BRIDGE.z2-BRIDGE.z1); let bridgeUp=false;
const DECKS=[]; // porches
function groundY(x,z){ if(x>ROOMX)return ROOMY; let y=landY(x,z); for(const q of DECKS) if(q.on()&&Math.abs(x-q.x)<q.w&&Math.abs(z-q.z)<q.d) y=Math.max(y,q.y); if(bridgeUp){ const t=onBridge(x,z); if(t!==-1){ const e=RAMP/BLEN,q=t<0?-t/e:t>1?(t-1)/e:0; y=Math.max(y,q?lerp(BRIDGE.y,y-.02,q):BRIDGE.y+Math.sin(t*Math.PI)*.9); } } if(onDock(x,z)) y=Math.max(y,DOCK.y); return y; }

// ---- colliders -----------------------------------------------------------
const COL=new Map(), ck=(x,z)=>((x+512)>>3)*4096+((z+512)>>3);
function solid(x,z,r,top){ const o={x,z,r,top,on:true}; // top: low things you can hop over
  for(let a=((x-r+512)>>3);a<=((x+r+512)>>3);a++)for(let b=((z-r+512)>>3);b<=((z+r+512)>>3);b++){ const k=a*4096+b; if(!COL.has(k))COL.set(k,[]); COL.get(k).push(o); } return o; }
const HOUSES=[];   // oriented boxes
function solidBox(x,z,w,d,ry){ const o={x,z,w:w/2,d:d/2,c:Math.cos(ry),s:Math.sin(ry),on:true}; HOUSES.push(o); return o; }
function pushOut(p,r){ const L=COL.get(ck(p.x,p.z)); if(L) for(const o of L){ if(!o.on||o.top!==undefined&&p.air&&p.y>o.top)continue; const dx=p.x-o.x,dz=p.z-o.z,d=hyp(dx,dz),m=r+o.r; if(d<m&&d>1e-4){ p.x=o.x+dx/d*m; p.z=o.z+dz/d*m; } }
  for(const o of HOUSES){ if(!o.on)continue; const dx=p.x-o.x,dz=p.z-o.z; if(dx*dx+dz*dz>160)continue; let u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c; const pu=o.w+r-Math.abs(u),pv=o.d+r-Math.abs(v); if(pu>0&&pv>0){ if(pu<pv)u+=Math.sign(u)*pu; else v+=Math.sign(v)*pv; p.x=o.x+u*o.c+v*o.s; p.z=o.z-u*o.s+v*o.c; } } }

// ---- ground --------------------------------------------------------------
const GLSL_GROUND=`
uniform sampler2D uH;
vec4 gH(vec2 w){return texture2D(uH,((w+240.)/2.+.5)/241.);}
vec3 grassCol(vec2 w){ float a=fb(w*.022),b=vn(w*.11); vec3 c=mix(vec3(.105,.2,.03),vec3(.26,.33,.055),smoothstep(.3,.68,a)); c=mix(c,vec3(.36,.33,.09),smoothstep(.56,.8,fb(w*.04+31.))*.6); return c*(.82+.36*b); }`;
const TREES=[]; // {x,z,h} for birds and shade checks
let scene, landTex;

function makeGround(){
  const g=new THREE.BufferGeometry(),P=new Float32Array(N*N*3),NN=new Float32Array(N*N*3),I=new Uint32Array(SEG*SEG*6);
  const half=new Uint16Array(N*N*4),hf=THREE.DataUtils.toHalfFloat;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const k=j*N+i,x=i*CELL-HALF,z=j*CELL-HALF; P[k*3]=x;P[k*3+1]=HT[k];P[k*3+2]=z; const n=normalAt(x,z); NN[k*3]=n.x;NN[k*3+1]=n.y;NN[k*3+2]=n.z;
    let pd=9; for(const p in PATHS) pd=Math.min(pd,near(PATHS[p],x,z,9)[0]); const v=hyp(x-VIL.x,z-VIL.z);
    const path=Math.max(1-smooth(.9,3.2,pd),1-smooth(5,12,v)); half[k*4]=hf(HT[k]); half[k*4+1]=hf(GRS[k]); half[k*4+2]=hf(path); half[k*4+3]=hf(WAT[k]<-50?-50:WAT[k]); }
  let q=0; for(let j=0;j<SEG;j++)for(let i=0;i<SEG;i++){ const a=j*N+i; I[q++]=a;I[q++]=a+N;I[q++]=a+1;I[q++]=a+1;I[q++]=a+N;I[q++]=a+N+1; }
  g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(NN,3)); g.setIndex(new THREE.BufferAttribute(I,1));
  landTex=new THREE.DataTexture(half,N,N,THREE.RGBAFormat,THREE.HalfFloatType); landTex.minFilter=landTex.magFilter=THREE.LinearFilter; landTex.needsUpdate=true; U.uH.value=landTex;
  const m=mat({vertexColors:false},{ fh:GLSL_GROUND+'\nvarying vec3 vNW;', vh:'varying vec3 vNW;', v:'vNW=normal;', f:`
    vec2 w=vWP.xz; vec4 H=gH(w); float n1=fb(w*.18),n2=vn(w*1.7),n3=vn(w*6.); vec3 nn=normalize(vNW); float st=1.-nn.y;
    vec3 g=grassCol(w)*(.86+.2*n3);
    vec3 dirt=mix(vec3(.25,.155,.082),vec3(.42,.29,.165),n1)*(.78+.3*n2)*(.9+.2*n3);
    float band=vn(vec2(vWP.y*.9+n1*2.5,w.x*.03+w.y*.03));
    vec3 rock=mix(vec3(.17,.155,.15),vec3(.4,.36,.32),band*.65+n1*.45); rock=mix(rock,vec3(.42,.3,.2),smoothstep(.55,.8,fb(w*.05+7.))*.45); rock*=.72+.42*vn(vec2(w.x+w.y,vWP.y*2.4)*.8);
    vec3 c=g; float pine=1.-smoothstep(38.,66.,length(w-vec2(128.,-4.))); c=mix(c,mix(vec3(.17,.13,.06),vec3(.13,.17,.045),n1)*(.8+.4*n2),pine*.72);
    float shore=1.-smoothstep(.1,1.5,vWP.y-H.a+n1*.7); c=mix(c,vec3(.46,.38,.24)*(.8+.3*n2),shore);
    float path=smoothstep(.36,.62,H.b+(n1-.5)*.7+(n2-.5)*.2); c=mix(c,dirt,path);
    c=mix(c,rock,smoothstep(.17,.34,st+(n1-.5)*.16));
    float hol=1.-smoothstep(34.,50.,length(w-vec2(-160.,12.))+n1*8.); c=mix(c,mix(vec3(.05,.055,.085),vec3(.12,.11,.17),n1)*(.7+.5*n2),hol);
    float sn=smoothstep(47.,58.,vWP.y+n1*18.)*smoothstep(.5,.2,st+(n2-.5)*.1); c=mix(c,vec3(.8,.86,.95),sn);
    c*=mix(1.,.62,smoothstep(.35,-.5,vWP.y-H.a)*step(-40.,H.a)); c*=1.-.28*uWet;
    diffuseColor.rgb=c;`, l:'' });
  const o=mesh(g,m,true,true); o.castShadow=false; scene.add(o); return o; }

// Trodden earth: no grass, dirt colour.
function bare(x,z,r){ const D=landTex.image.data,hf=THREE.DataUtils.toHalfFloat; for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const d=hyp(i*CELL-HALF-x,j*CELL-HALF-z); if(d<r+2){ const k=j*N+i,t=smooth(r-1,r+2,d); GRS[k]*=t; D[k*4+1]=hf(GRS[k]); if(t<.9) D[k*4+2]=hf(Math.max(.8*(1-t),0)); } } landTex.needsUpdate=true; }

// ---- fields of grass and flowers, always centred on the camera -----------
const FIELDS=[];
function field({geo,count,size,seed,flower=0,crop=null}){
  const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',geo.attributes.position); g.setAttribute('normal',geo.attributes.normal); g.setAttribute('color',geo.attributes.color); if(geo.index)g.setIndex(geo.index);
  const r=RNG(seed),o=new Float32Array(count*4),q=new Float32Array(count*2); for(let i=0;i<count;i++){ o[i*4]=r();o[i*4+1]=r();o[i*4+2]=r();o[i*4+3]=r(); q[i*2]=r();q[i*2+1]=r(); }
  g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4)); g.setAttribute('aQ',new THREE.InstancedBufferAttribute(q,2)); g.instanceCount=count;
  const m=mat({side:THREE.DoubleSide},{ up:1, uni:{uS:{value:size}}, vh:`attribute vec4 aO;attribute vec2 aQ;uniform float uS;varying float vTip;${GLSL_NOISE}\n${GLSL_GROUND}`,
    vn:'objectNormal=vec3(0.,1.,0.);',
    v:`vec2 w=uCam.xz+mod(aO.xy*uS-uCam.xz+uS*.5,uS)-uS*.5; vec4 H=gH(w); float d=length(w-uCam.xz);
      float edge=1.-smoothstep(uS*.34,uS*.49,d); float dens=H.g;
      ${flower?`dens*=smoothstep(.54,.66,fb(w*.045+${flower.toFixed(1)}));`:''}
      float s=step(aQ.x*.98+.01,dens)*edge; float tall=mix(.62,1.35,aO.w)*(.75+.7*vn(w*.07)); s*=${flower?'mix(.8,1.25,aO.w)':'tall'};
      float a=aO.z*6.283,ca=cos(a),sa=sin(a); vec3 p=position; vTip=clamp(p.y*${flower?'1.6':'1.45'},0.,1.);
      p.xz=mat2(ca,-sa,sa,ca)*p.xz; p*=vec3(mix(1.,1.2,aQ.y)*sign(s),1.,mix(1.,1.2,aQ.y)*sign(s)); p.y*=s;
      float gust=vn(w*.06-uTime*vec2(.55,.3))*uWind; vec2 bend=vec2(.8,.45)*(gust*.55-.08)+vec2(sin(uTime*2.3+w.x*1.3+w.y),cos(uTime*1.9+w.y*1.7))*.05*uWind;
      vec2 pd=w-uPlayer.xz; float pl=1.-smoothstep(.2,1.15,length(pd)); bend+=normalize(pd+.001)*pl*.9; p.xz+=bend*p.y*p.y*1.5; p.y*=1.-pl*.45;
      transformed=vec3(w.x,H.r-.04,w.y)+p;
      vec3 gc=grassCol(w); ${flower?`vColor=mix(gc*.9,color,step(.02,color.r+color.b)); float pickc=fract(aQ.y*7.+floor(vn(w*.03)*4.)*.31); if(color.b>.3) vColor=color.r*(pickc<.3?vec3(.95,.86,.8):pickc<.52?vec3(.98,.62,.08):pickc<.74?vec3(.34,.3,.86):vec3(.86,.13,.16));`:`vColor=mix(gc*.78,gc*1.42+vec3(.05,.055,.01),vTip*vTip)*mix(.88,1.14,aO.w);`}
      #ifdef USE_COLOR
      #endif`,
    fh:'varying float vTip;', l:`float bk=pow(max(dot(normalize(vWP-cameraPosition),uSun),0.),3.)*vTip; reflectedLight.directDiffuse*=1.+bk*1.6;` });
  // position is overwritten in the shader, so vColor must be set after three's own assignment
  const old=m.onBeforeCompile; m.onBeforeCompile=s=>{ old(s); const V=s.vertexShader; const i=V.indexOf('#include <color_vertex>'); s.vertexShader=V.replace('#include <color_vertex>','vColor=vec3(1.);'); if(i<0) console.warn('no color chunk'); };
  const o2=new THREE.Mesh(g,m); o2.frustumCulled=false; o2.receiveShadow=true; scene.add(o2); FIELDS.push(o2); o2.userData.full=count; return o2; }
function bladeGeo(){ const p=[],n=[],c=[],I=[]; const r=RNG(5); for(let b=0;b<4;b++){ const a=r()*TAU,ox=(r()-.5)*.5,oz=(r()-.5)*.5,h=.3+r()*.36,w=.026+r()*.014,le=(r()-.5)*.3,k=p.length/3,dx=Math.cos(a),dz=Math.sin(a);
    for(let s=0;s<3;s++){ const t=s/3,ww=w*(1-t*.55),l=le*t*t; p.push(ox-dx*ww-dz*l,h*t,oz-dz*ww+dx*l, ox+dx*ww-dz*l,h*t,oz+dz*ww+dx*l); } p.push(ox-dz*le,h,oz+dx*le);
    for(let s=0;s<2;s++) I.push(k+s*2,k+s*2+1,k+s*2+2,k+s*2+1,k+s*2+3,k+s*2+2); I.push(k+4,k+5,k+6); }
  for(let i=0;i<p.length/3;i++){n.push(0,1,0);c.push(1,1,1);} const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); g.setIndex(I); return g; }
function flowerGeo(){ const b=new Build(),st=0x000000; for(let i=0;i<3;i++){ const x=(i-1)*.27+.03,z=((i*7)%3-1)*.24,h=.36+i*.1; b.add(box(.018,h,.018),0x001800,M4(x,h/2,z)); for(let k=0;k<5;k++){ const a=k/5*TAU; { const P=new THREE.CircleGeometry(.05,5); P.scale(.8,1.25,1); P.translate(0,.05,0); P.rotateX(.95); P.rotateY(Math.PI/2-a); b.add(P,p=>new THREE.Color().setScalar(hyp(p.x-x,p.z-z)<.03?.62:1),M4(x,h,z)); } } b.add(ball(.026,0),0x7a7a2a,M4(x,h+.02,z)); } return b.done(); }

// ---- trees ---------------------------------------------------------------
function leafTex(){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'),r=RNG(12); x.translate(64,64);
  for(let i=0;i<46;i++){ const a=r()*TAU,d=Math.sqrt(r())*44,l=11+r()*9,v=170+r()*85|0; x.save(); x.rotate(a); x.translate(d,0); x.rotate((r()-.5)*2.4); x.fillStyle=`rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-l,0); x.quadraticCurveTo(0,-l*.62,l,0); x.quadraticCurveTo(0,l*.62,-l,0); x.fill(); x.restore(); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.generateMipmaps=true; t.anisotropy=4; return t; }
function canopyGeo(blobs,cards,sz,seed){ const r=RNG(seed),p=[],n=[],u=[],c=[]; const ctr=new V3(); blobs.forEach(b=>ctr.add(new V3(b[0],b[1],b[2]))); ctr.multiplyScalar(1/blobs.length); let lo=1e9,hi=-1e9; blobs.forEach(b=>{lo=Math.min(lo,b[1]-b[3]);hi=Math.max(hi,b[1]+b[3]);});
  const q=new THREE.Quaternion(),e=new THREE.Euler(); for(let i=0;i<cards;i++){ const b=blobs[i%blobs.length]; const th=r()*TAU,ph=Math.acos(2*r()-1),d=b[3]*(.72+.34*r()); const o=new V3(Math.sin(ph)*Math.cos(th),Math.cos(ph)*.85,Math.sin(ph)*Math.sin(th)).multiplyScalar(d).add(new V3(b[0],b[1],b[2]));
    const nn=o.clone().sub(ctr).normalize().lerp(o.clone().sub(new V3(b[0],b[1],b[2])).normalize(),.55).normalize(); e.set(r()*6,r()*6,r()*6); q.setFromEuler(e); const s=sz*(.75+.55*r()); const X=new V3(s,0,0).applyQuaternion(q),Y=new V3(0,s,0).applyQuaternion(q); const sh=lerp(.58,1.12,(o.y-lo)/(hi-lo))*(.9+.2*r());
    const v=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]; for(const [a,b2] of v){ p.push(o.x+X.x*a+Y.x*b2,o.y+X.y*a+Y.y*b2,o.z+X.z*a+Y.z*b2); n.push(nn.x,nn.y,nn.z); u.push(a*.5+.5,b2*.5+.5); c.push(sh,sh,sh); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); g.computeBoundingSphere(); return g; }
function trunkGeo(h,r0,col,limbs,seed,birch){ const b=new Build(),r=RNG(seed); const bark=p=>birch?C(vnoise(p.y*7,p.x*3)>.62?0x3a332c:0xe6e0d2):C(col).multiplyScalar(.8+.4*vnoise(p.x*9+p.z*9,p.y*1.2)); const g=new THREE.CylinderGeometry(r0*.45,r0,h,8,6),P=g.attributes.position; for(let i=0;i<P.count;i++){ const y=(P.getY(i)+h/2)/h,f=1+Math.pow(1-y,5)*1.1; P.setXYZ(i,P.getX(i)*f+Math.sin(y*3+seed)*r0*.6*y,P.getY(i)+h/2,P.getZ(i)*f+Math.cos(y*2.3+seed)*r0*.5*y); } g.computeVertexNormals(); b.add(g,bark);
  for(let i=0;i<limbs;i++){ const a=i/limbs*TAU+r(),l=h*(.34+.2*r()),y=h*(.58+.3*r()); const m=M4(0,y,0,0,a,-.85-.3*r()).multiply(M4(0,l/2,0)); b.add(cyl(r0*.12,r0*.3,l,5),bark,m); } return b.done(); }
const vnoise=(a,b)=>noise(a,b)*.6+.5;
// Layers of drooping, jagged skirts on a trunk. The options turn it into different trees.
function pineGeo(seed,{L=7,R0=2.25,R1=.42,H0=2.1,H1=1.5,rise=6.6,base=1.5,droop=.34,seg=14,dark=0x1b3d2a,light=0x5b8a4a,bark=0x4c3423,tw=.3}={}){ const b=new Build(),r=RNG(seed); b.add(cyl(tw*.4,tw,base+2.4,7),bark,M4(0,(base+2.4)/2-.4,0)); for(let i=0;i<L;i++){ const t=i/(L-1),R=lerp(R0,R1,Math.pow(t,.85))*(1+(r()-.5)*.12),H=lerp(H0,H1,t),y=base+t*rise,g=new THREE.ConeGeometry(R,H,seg,2,true),P=g.attributes.position; for(let k=0;k<P.count;k++){ const yy=(P.getY(k)+H/2)/H; const a=Math.atan2(P.getZ(k),P.getX(k)); const j=Math.round((a+Math.PI)/TAU*seg)%seg; const z=(j%2?.72:1.1)*(1+.16*Math.sin(j*5.3+seed+i)); const f=lerp(z,1,yy); P.setXYZ(k,P.getX(k)*f,P.getY(k)-(1-yy)*(j%2?0:droop),P.getZ(k)*f); } g.computeVertexNormals(); g.rotateY(r()*6);
    b.add(g,(p,n)=>{ const rr=hyp(p.x,p.z)/R; return C(dark).lerp(C(light),clamp(rr*.75+t*.25)).multiplyScalar(.75+.35*t); },M4((r()-.5)*.08,y+H/2-.6,(r()-.5)*.08)); } return pineNormals(b.done(),base-.2); }
function pineNormals(g,from){ const Nn=g.attributes.normal,P=g.attributes.position; for(let i=0;i<P.count;i++){ if(P.getY(i)>from&&hyp(P.getX(i),P.getZ(i))>.36){ _a.set(P.getX(i),1.1,P.getZ(i)).normalize().lerp(_b.fromBufferAttribute(Nn,i),.35).normalize(); Nn.setXYZ(i,_a.x,_a.y,_a.z); } } return g; }
// An old one: long bare reddish trunk, a few dead stubs, flat clouds of needles up top.
function oldPineGeo(seed){ const b=new Build(),r=RNG(seed),bark=p=>C(0x7d4b30).lerp(C(0xa9683f),clamp(p.y/8)).multiplyScalar(.8+.4*vnoise(p.x*8+p.z*8,p.y*1.6)); const lean=.35,X=y=>lean*Math.pow(y/9,2)*2; const g=new THREE.CylinderGeometry(.16,.4,9.4,8,8),P=g.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i)+4.7; P.setXYZ(i,P.getX(i)+X(y),y-.4,P.getZ(i)); } g.computeVertexNormals(); b.add(g,bark); for(let i=0;i<5;i++){ const y=2.6+i*.72,a=r()*TAU; b.add(cyl(.02,.06,.9+r()*.5,5),0x8d7a68,M4(X(y),y,0,0,a,-1.25).multiply(M4(0,.55,0))); }
  [[0,8.9,0,1.5],[1.25,7.7,.5,1.35],[-1.1,7.9,-.6,1.3],[.2,7,1.35,1.15],[-.5,6.5,1,1],[.9,6.4,-1.1,1.1]].forEach(([x,y,z,s],k)=>{ const q=lump(s,seed+k*3,.4,2,.42); b.add(cyl(.05,.09,hyp(x,z)+.3,5),bark,M4(X(y)+x*.5,y-.35,z*.5,0,-Math.atan2(z,x),Math.PI/2-.35)); b.add(q,(p,n)=>C(0x1f4a2c).lerp(C(0x86a648),clamp(n.y*.6+.45)).multiplyScalar(.85+.3*vnoise(p.x*5,p.z*5)),M4(X(y)+x,y,z)); }); return b.done(); }
function snagGeo(seed){ const b=new Build(),r=RNG(seed),c=p=>C(0x8b8178).multiplyScalar(.75+.45*vnoise(p.x*7+p.z*7,p.y*1.4)); b.add(cyl(.1,.34,6.4,7),c,M4(0,2.9,0,.03,0,.05)); b.add(cone(.13,.9,5),c,M4(-.33,6.4,.1,.1,0,.25)); for(let i=0;i<9;i++){ const y=1.6+i*.5,a=i*2.4+r(),l=1.5-i*.11; b.add(cyl(.015,.055,l,5),c,M4(-.05*y*.5,y,0,0,a,-1.15-r()*.5).multiply(M4(0,l/2,0))); } return b.done(); }

const SWAY=k=>`float ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;\n#endif\nfloat sw=max(position.y-1.,0.)*${k}; transformed.x+=(sin(uTime*1.1+ph)+.5*sin(uTime*2.7+ph*2.+position.y))*sw*uWind; transformed.z+=cos(uTime*.9+ph*1.3)*sw*.7*uWind;`;
const LEAF_L=`{float bk=pow(max(dot(normalize(vWP-cameraPosition),uSun),0.),2.);reflectedLight.indirectDiffuse*=1.45;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.95,.4)*bk*.5*max(uSun.y+.12,0.)*(1.-uNight);}`;
let leafMat, pineMat, LEAFT;
function scatter(geo,mt,list,cast=true){ // split across the map so off-screen parts are skipped
  const B={}; for(const t of list){ const k=((t.x+240)/96|0)+'_'+((t.z+240)/96|0); (B[k]=B[k]||[]).push(t); }
  const out=[]; for(const k in B){ const L=B[k],m=new THREE.InstancedMesh(geo,mt,L.length); L.forEach((t,i)=>{ m.setMatrixAt(i,M4(t.x,t.y,t.z,t.rx||0,t.ry||0,t.rz||0,t.s,t.sy||t.s,t.s)); if(t.c) m.setColorAt(i,t.c); t.m=m; t.i=i; }); m.castShadow=cast; m.receiveShadow=true; m.computeBoundingSphere(); scene.add(m); out.push(m); } return out; }

const SITER={smelter:9.5,stable:8.6,bakery:9.2,school:9.5,bell:8.5,winch:8.5,bridge:7,stair:8}, onSite=(x,z)=>{ for(const k in SITES) if(hyp(x-SITES[k].x,z-SITES[k].z)<(SITER[k]||8)) return true; return false; }; // leave room for what gets built
function clear(x,z,pad=3){ // open ground, away from paths, houses, water
  for(const p in PATHS) if(near(PATHS[p],x,z,pad+3)[0]<pad+1.4) return false;
  if(hyp(x-VIL.x,z-VIL.z)<36) return false; for(const [cx,cz,cr] of CLEARINGS) if(hyp(x-cx,z-cz)<cr) return false; if(onSite(x,z)) return false; { const dx=x-BENCH.x,dz=z-BENCH.z,d=hyp(dx,dz); if(d<52&&(dx*Math.sin(BENCH.ry)+dz*Math.cos(BENCH.ry))>d*.79) return false; } if(landY(x,z)<waterY(x,z)+.7) return false; const [rd,,rk]=near(RIVER,x,z,14); if(rd<8.6*poolW(rk)||near(RIVER_TOP,x,z,8)[0]<6.4) return false; return true; }

function plantTrees(){
  LEAFT=leafTex();
  leafMat=mat({map:LEAFT,alphaTest:.42,side:THREE.DoubleSide},{up:1,v:SWAY('.018'),l:LEAF_L});
  leafMat.shadowSide=THREE.DoubleSide; pineMat=mat({side:THREE.DoubleSide},{up:1,v:SWAY('.012'),l:LEAF_L});
  const r=RNG(2024),oak=[],oak2=[],birch=[],pine=[],bush=[],rocks=[],logs=[]; const greens=[0x5f8f2c,0x7aa336,0x4d8234,0x8fae3c,0x6c9a30],warm=[0xd99a2b,0xc9682a,0xe0b440,0xb84f2a];
  for(let i=0;i<5200;i++){ const x=r()*470-235,z=r()*470-235,y=landY(x,z),n=normalAt(x,z); if(n.y<.8||y>62) continue; const f=fbm(x*.017+50,z*.017)+.1; if(!clear(x,z,3)) continue;
    const pz=hyp(x-128,z+4),lz=hyp(x+22,z-4),hz=hyp(x+160,z-12),sz=hyp(x-4,z+140); if(hz<56||sz<40&&r()<.93) continue; if(lz<38&&r()<.9) continue; if(z>84&&x>-60&&x<30&&z<128&&r()<.8) continue; if(hyp(x+66,z-100)<30) continue;
    const e={x,y:y-.12,z,ry:r()*6.3}; const isP=pz<78||y>20||x>150||f<-.12;
    const okd=(L,d)=>!L.some(t=>hyp(t.x-x,t.z-z)<d);
    if(isP){ if((pz<44&&r()<.62)||r()<.35||!okd(pine,2.9)||pine.length>620)continue; { const k=r(); e.v=pz<82?(k<.32?0:k<.56?1:k<.76?2:k<.93?3:4):(k<.72?0:k<.94?1:3); } e.s=.8+r()*.85; if(e.v===2)e.s=.85+r()*.5; e.sy=e.s*(.9+r()*.35); e.c=C(0xffffff).multiplyScalar(.82+r()*.34); if(y>40)e.c.lerp(C(0xbfd3ea),.35); pine.push(e); solid(x,z,.45*e.s); TREES.push({x,z,h:y+(e.v===3?2.6:7)*e.s}); }
    else if(f>.03||r()<.09){ if(!okd(oak,5.2)||!okd(oak2,5.2)||!okd(birch,3.4))continue; const k=r(); e.s=.85+r()*.6; if(k<.27){ e.c=C(r()<.75?pick2(warm,r):pick2(greens,r)); birch.push(e); solid(x,z,.3); } else { e.c=C(r()<.09?pick2(warm,r):pick2(greens,r)); (k<.65?oak:oak2).push(e); solid(x,z,.55*e.s); } TREES.push({x,z,h:y+6*e.s,oak:1,r:k<.27?.17*e.s:.4*e.s}); }
    else if(r()<.16&&GRS[0]!==undefined&&grid(GRS,x,z)>.5){ e.s=.5+r()*.6; e.c=C(pick2(greens,r)).multiplyScalar(.8); bush.push(e); } }
  // a few set by hand, for shade and framing
  [[-34,58,1.35,0x7aa336],[14,86,1.25,0xd99a2b],[-27,98,1.3,0x5f8f2c],[33.5,57.5,1.1,0x8fae3c],[24,122,1.2,0xc9682a]].forEach(([x,z,s,c],i)=>{ oak.push({x,y:landY(x,z)-.1,z,ry:i*2,s,c:C(c)}); solid(x,z,.7*s); TREES.push({x,z,h:landY(x,z)+6*s,oak:1,r:.42*s}); });
  const O1=canopyGeo([[0,5.6,0,2.1],[1.7,4.6,.5,1.6],[-1.6,4.8,-.4,1.65],[.3,4.7,1.7,1.5],[-.2,4.5,-1.7,1.5],[.4,6.8,.2,1.4]],150,.92,3), O2=canopyGeo([[0,6.2,0,1.9],[1.3,5,1,1.5],[-1.4,5.3,.7,1.45],[.2,4.9,-1.5,1.5],[.1,7.6,0,1.25]],130,.88,8), B1=canopyGeo([[0,5.4,0,1.2],[.5,4.1,.3,1.05],[-.4,6.6,-.1,.95],[-.5,3.7,-.3,.8]],86,.66,5), BU=canopyGeo([[0,.55,0,.85],[.7,.4,.2,.6],[-.6,.45,-.2,.65]],46,.55,9);
  scatter(O1,leafMat,oak); scatter(trunkGeo(5.2,.42,0x5b4230,5,1),MAT_PLAIN,oak.map(t=>({...t,c:null}))); scatter(O2,leafMat,oak2); scatter(trunkGeo(5.8,.36,0x5f4733,4,3),MAT_PLAIN,oak2.map(t=>({...t,c:null})));
  scatter(B1,leafMat,birch); scatter(trunkGeo(6.2,.17,0,3,6,true),MAT_PLAIN,birch.map(t=>({...t,c:null}))); { const kinds=[[pineGeo(4),pineMat],[pineGeo(9,{L:11,R0:1.32,R1:.22,H0:1.5,H1:1.1,rise:9.4,base:.9,droop:.5,seg:12,dark:0x17393c,light:0x5d9488,bark:0x54433a,tw:.24}),pineMat],[oldPineGeo(6),pineMat],[pineGeo(12,{L:4,R0:1.25,R1:.4,H0:1.3,H1:1.1,rise:2.3,base:.35,droop:.2,seg:12,dark:0x3a6a2c,light:0x9ec455,tw:.12}),pineMat],[snagGeo(3),MAT_PLAIN]]; kinds.forEach(([g,m],v)=>{ const L0=pine.filter(t=>t.v===v); if(L0.length)scatter(g,m,L0.map(t=>v===4?{...t,c:null}:t)); }); } scatter(BU,leafMat,bush);
  // boulders
  for(let i=0;i<520;i++){ const x=r()*460-230,z=r()*460-230,y=landY(x,z); if(!clear(x,z,1.5)||y>70)continue; const s=.25+Math.pow(r(),3)*2.1; const hz=hyp(x+160,z-12)<48; rocks.push({x,y:y-.12*s,z,ry:r()*6,rx:r()*.4,s,sy:s*(.6+r()*.4),c:hz?C(0x6a6590):y>42?C(0xcfd6e2):C(0xffffff).multiplyScalar(.8+.3*r())}); if(s>.7)solid(x,z,s*.92); }
  for(const p of RIVER) if(r()<.8){ const a=r()*TAU,d=3.6+r()*2.4,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d; if(onBridge(x,z)!==-1)continue; const s=.3+r()*.8; rocks.push({x,y:landY(x,z)-.05,z,ry:r()*6,s,sy:s*.62,c:C(0xd9dde0).multiplyScalar(.75+.3*r())}); }
  const rg=new Build().add(lump(1,3,.42,1,.85),(p,n)=>C(0x6f6a64).lerp(C(0x7f8f4a),clamp(n.y*1.4-.75)*.55).multiplyScalar(.8+.35*vnoise(p.x*3,p.z*3)),null,{flat:true,ao:.35}); scatter(rg.done(),MAT_PLAIN,rocks);
}
const pick2=(a,r)=>a[r()*a.length|0];

// ---- water ---------------------------------------------------------------
let waterMat, fallMat, skyU;
function makeWater(){
  // River water is drawn in the river's own terms: how far across, how far along. The pattern slides along, so it can only go downstream.
  const V=`varying vec3 vW,vR;varying vec2 vF;attribute vec2 flow;attribute vec3 rs;void main(){vW=position;vF=flow;vR=rs;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  waterMat=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{...U,uTop:skyU.uTop,uHor:skyU.uHor,uSunC:skyU.uSunC,fogDensity:{value:.004},uFogC:skyU.uHor}, vertexShader:V, fragmentShader:`
    varying vec3 vW,vR;varying vec2 vF;uniform float uTime,uNight,uMist,uWet;uniform vec3 uSun,uTop,uHor,uSunC,uFogSun;uniform float fogDensity;uniform sampler2D uH;${GLSL_NOISE}
    float lake(vec2 p){return vn(p*.55+uTime*.35)*.55+vn(p*1.3-uTime*.45)*.3+vn(p*3.1+uTime*.8)*.15;}
    float riv(vec2 q){return vn(vec2(q.x*.8,q.y*.3))*.55+vn(vec2(q.x*2.1+7.,q.y*.75))*.3+vn(vec2(q.x*4.6,q.y*1.9))*.15;}
    float wisp(vec2 q){float a=fb(vec2(q.x*.85,q.y*.13));float l=1.-abs(a-.47)*9.;float br=smoothstep(.36,.62,vn(vec2(q.x*.45+3.,q.y*.1)));return smoothstep(.25,.95,l)*br;}
    void main(){ vec2 w=vW.xz; float R=vR.z,land=texture2D(uH,((w+240.)/2.+.5)/241.).r,dep=vW.y-land; if(dep<-.12) discard;
      float e=.35; vec2 q=vec2(vR.x,vR.y-uTime*2.3),q2=vec2(vR.x+31.,vR.y-uTime*3.1);
      float a0=lake(w); vec3 nl=vec3((a0-lake(w+vec2(e,0.)))*.32/e,0.,(a0-lake(w+vec2(0.,e)))*.32/e);
      vec2 F=length(vF)>.01?normalize(vF):vec2(0.,1.),A=vec2(-F.y,F.x); float r0=riv(q),dx=(r0-riv(q+vec2(e,0.)))*.5/e,dy=(r0-riv(q+vec2(0.,e)))*.62/e; vec3 nr=vec3(A.x*dx+F.x*dy,0.,A.y*dx+F.y*dy);
      vec3 n=normalize(vec3(0.,1.,0.)+mix(nl,nr,R)*(1.+uWet*.8));
      vec3 v=normalize(cameraPosition-vW); float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.2); vec3 r=reflect(-v,n); r.y=abs(r.y);
      vec3 sky=mix(uHor,uTop,pow(clamp(r.y,0.,1.),.55)); float sp=pow(max(dot(r,uSun),0.),260.)*9.+pow(max(dot(r,uSun),0.),24.)*.35; sky+=uSunC*sp;
      vec3 shal=vec3(.16,.42,.38),deep=vec3(.012,.085,.115); float day=dot(uHor+uTop,vec3(.33)); vec3 body=mix(shal,deep,smoothstep(0.,4.5,dep))*(.1+day*.95); body*=1.+R*(r0-.5)*.35;
      vec3 c=mix(body,sky,fr); vec2 ed=mix(w*1.8+uTime*.5,vec2(q.x*2.,q.y*.9),R); float pd=step(8.,vR.x)*(1.-R),dq=dep*(1.+pd*1.6); if(pd>.5) c=mix(mix(shal*.7,deep,smoothstep(0.,2.2,dq))*(.1+day*.95),sky,fr); float fo=smoothstep(.42,.0,dq+(vn(ed)-.5)*.5)*(1.-pd*.55);
      float fall=exp(-max(vR.y,0.)*.16)*R; fo=max(fo,R*(max(wisp(q)*.62,wisp(q2)*.38)+fall*smoothstep(.35,.7,fb(vec2(q.x*.9,q.y*.5)))*.9));
      c=mix(c,(uHor+uSunC*.35)*.95+.04,clamp(fo,0.,1.)*.8); float al=clamp(smoothstep(-.1,.9,dep)*.72+fr*.5+fo*.5,0.,.97);
      float fd=length(cameraPosition-vW),f=1.-exp(-pow(fd*fogDensity,1.35)); f=max(f,uMist*(1.-exp(-fd*.02))); float s=pow(max(dot(-v,uSun),0.),6.); c=mix(c,mix(uHor,uFogSun,s*.85),f); gl_FragColor=vec4(c,al); }` });
  const p=[],f=[],rs=[],I=[]; const quad=(P,w,mouth)=>{ const k0=p.length/3; let along=0; P.forEach((q,i)=>{ const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)]; let dx=b.x-a.x,dz=b.z-a.z; const l=hyp(dx,dz)||1; dx/=l;dz/=l; if(i) along+=hyp(q.x-P[i-1].x,q.z-P[i-1].z); const still=mouth?1-smooth(P.length-15,P.length-3,i):1; for(let s=-1;s<=1;s++){ p.push(q.x-dz*w(i)*s,q.y,q.z+dx*w(i)*s); f.push(dx,dz); rs.push(w(i)*s,along,still); } if(i) for(let s=0;s<2;s++){ const k=k0+i*3+s; I.push(k-3,k,k-2,k-2,k,k+1); } }); };
  quad(RIVER.filter(q=>q.z<118),i=>RIVER.W*poolW(i),true); quad(RIVER_TOP,()=>RIVER_TOP.W);
  const k0=p.length/3,R=30,S=64; for(let i=0;i<=R;i++)for(let s=0;s<=S;s++){ const a=s/S*TAU,r=i/R*(LAKE.r+30); p.push(LAKE.x+Math.cos(a)*r,-.02,LAKE.z+Math.sin(a)*r); f.push(0,0); rs.push(0,0,0); if(i&&s){ const k=k0+i*(S+1)+s; I.push(k-S-2,k-S-1,k,k-S-2,k,k-1); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('flow',new THREE.Float32BufferAttribute(f,2)); g.setAttribute('rs',new THREE.Float32BufferAttribute(rs,3)); g.setIndex(I); waterMat.side=THREE.DoubleSide; const o=new THREE.Mesh(g,waterMat); o.frustumCulled=false; o.renderOrder=2; scene.add(o);
  // falls
  fallMat=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:{...U,uHor:skyU.uHor,uSunC:skyU.uSunC,fogDensity:waterMat.uniforms.fogDensity}, vertexShader:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fragmentShader:`varying vec2 vU;varying vec3 vW;uniform float uTime,fogDensity;uniform vec3 uHor,uSunC;${GLSL_NOISE}
    void main(){ float y=vU.y,x=vU.x; float n=vn(vec2(x*13.,y*7.-uTime*3.4))*.6+vn(vec2(x*31.,y*19.-uTime*6.))*.4; float ed=smoothstep(0.,.18,x)*smoothstep(1.,.82,x); vec3 c=mix(vec3(.2,.42,.48),vec3(1.),smoothstep(.3,.75,n+y*.18)); c*=(uHor*.9+uSunC*.32); float a=ed*(.55+.45*n); float f=1.-exp(-pow(length(cameraPosition-vW)*fogDensity,1.35)); gl_FragColor=vec4(mix(c,uHor,f),a*smoothstep(0.,.04,y)); }` });
  const fp=[],fu=[],fi=[]; for(let i=0;i<=20;i++){ const t=i/20,y=lerp(44.9,14.2,Math.pow(t,1.7)),ox=lerp(61.5,65,Math.pow(t,.6)),oz=lerp(-124.6,-112.5,Math.pow(t,.42)); for(let s=0;s<=6;s++){ const a=(s/6-.5)*lerp(6,8.4,t); fp.push(ox+a*.93,y,oz-a*.36+Math.cos((s/6-.5)*3)*.9); fu.push(s/6,1-t); if(i&&s){const k=i*7+s;fi.push(k-8,k-1,k-7,k-7,k-1,k);} } }
  const fg=new THREE.BufferGeometry(); fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3)); fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2)); fg.setIndex(fi); const fm=new THREE.Mesh(fg,fallMat); fm.renderOrder=3; scene.add(fm); }

// ---- sky -----------------------------------------------------------------
const farTop=(a,ring)=>(ring?70:34)+ridge(Math.cos(a)*4+ring*9,Math.sin(a)*4,5)*(ring?110:64)*(.5+Math.max(0,-Math.sin(a))*.9+Math.exp(-(((a-1.45)/.5)**2))*(ring?.42:.1))+(ring?0:-12)*Math.exp(-(((a-1.45)/.5)**2));
function makeSky(){
  skyU={ uTop:{value:C(0x3f7fd0)}, uHor:{value:C(0xcfe3ee)}, uSunC:{value:C(0xfff0d0)}, uStars:{value:0}, uCover:{value:.45}, uAur:{value:0}, uMoon:{value:new V3(0,1,0)}, uPhase:{value:0}, uS0:{value:new V3(0,1,0)}, uS1:{value:new V3()}, uSt:{value:-1} };
  const m=new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, uniforms:{...U,...skyU}, vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, fragmentShader:`varying vec3 vD;uniform vec3 uTop,uHor,uSunC,uSun,uFogSun,uMoon;uniform vec3 uS0,uS1;uniform float uTime,uStars,uCover,uAur,uWet,uPhase,uSt;${GLSL_NOISE}
    void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.75,y),.62)); float s=max(dot(d,uSun),0.); c=mix(c,uFogSun,pow(s,6.)*.85*exp(-y*2.6)); c+=uSunC*(smoothstep(.99935,.99965,s)*9.+pow(s,1400.)*14.+pow(s,90.)*.5+pow(s,12.)*.14)*(1.-uStars)*(1.-uWet*.9);
      float disc=0.;vec3 moonc=vec3(0.);
      if(uStars>.01){ vec3 q=d*170.; vec2 g=floor(vec2(atan(d.z,d.x)*120.,d.y*170.)); vec2 gf=fract(vec2(atan(d.z,d.x)*120.,d.y*170.))-.5; float r=h21(g); float tw=.65+.35*sin(uTime*(1.+r*3.)+r*90.); float st=smoothstep(.985,1.,r)*smoothstep(.32,.0,length(gf-(vec2(h21(g+3.),h21(g+7.))-.5)*.5))*tw; float mw=fb(vec2(d.x*3.+d.y*2.,d.z*3.))*smoothstep(.55,.0,abs(d.x*.6+d.z*.5-.1)); c+=uStars*smoothstep(.02,.3,y)*(vec3(.95,.97,1.1)*st*2.6+vec3(.12,.13,.22)*mw*.6);
        float mo=dot(d,uMoon); if(mo>.985){ // a big near moon, lit from the side it ought to be
          vec3 rx=normalize(cross(vec3(0.,1.,0.),uMoon)),ry=cross(uMoon,rx); vec2 m=vec2(dot(d,rx),dot(d,ry))/.082; float r2=dot(m,m); disc=smoothstep(1.,.965,r2); if(r2<1.){ vec3 nn=vec3(m,sqrt(1.-r2)); float lit=smoothstep(-.06,.3,dot(nn,normalize(vec3(sin(uPhase),.12,cos(uPhase))))); float sea=fb(m*1.7+4.2),cr=0.; for(int i=0;i<7;i++){ float fi=float(i); vec2 cp=vec2(h21(vec2(fi,1.7)),h21(vec2(fi,8.1)))*1.5-.75; float cd=length(m-cp)/(.07+.13*h21(vec2(fi,3.3))); cr+=smoothstep(1.,.8,cd)*(-.16)+smoothstep(.22,0.,abs(cd-1.))*.14; } moonc=vec3(1.0,.985,.93)*(.86-.42*smoothstep(.42,.66,sea)+cr)*(lit*1.75+.035)*(.72+.28*nn.z); } }
        c=mix(c,moonc,disc*uStars); float fullness=.45+.55*max(cos(uPhase),0.); c+=uStars*(1.-disc)*fullness*(vec3(.42,.47,.62)*pow(max(mo,0.),420.)*.55+vec3(.2,.25,.4)*pow(max(mo,0.),60.)*.42+vec3(.05,.065,.11)*pow(max(mo,0.),9.));
        if(uSt>0.){ vec3 A=normalize(uS0+uS1*max(uSt-.22,0.)),Bb=normalize(uS0+uS1*uSt); vec3 ab=Bb-A; float h=clamp(dot(d-A,ab)/dot(ab,ab),0.,1.); float w=length(d-A-ab*h); c+=uStars*vec3(1.,1.05,1.25)*exp(-w*w*260000.)*h*h*5.*smoothstep(1.,.75,uSt); }
        if(uAur>.01){ vec2 a=d.xz/(y+.25); float ba=fb(vec2(a.x*1.4+uTime*.03,a.y*.5)); float cu=smoothstep(.06,.0,abs(ba-.5))*smoothstep(.08,.35,y)*smoothstep(.95,.4,y)*smoothstep(.2,-.6,d.z); c+=uAur*cu*mix(vec3(.1,.9,.5),vec3(.45,.25,.95),smoothstep(.2,.6,y))*(.6+.4*vn(vec2(a.x*18.,uTime*.6)))*.55; } }
      vec2 p=d.xz/(y+.13)*.75; float cl=fb(p*1.15+uTime*vec2(.012,.006)); cl+=.35*fb(p*3.6-uTime*.01)-.17; float cv=smoothstep(1.-uCover,1.-uCover+.32,cl)*smoothstep(.015,.2,y); float li=fb(p*1.15+uSun.xz*.22+uTime*vec2(.012,.006)); vec3 cc=mix(uHor*1.02+uSunC*.22,mix(uTop,uHor,.45)*.72,smoothstep(.35,.95,li)); cc+=uSunC*pow(s,5.)*.5*(1.-cv*.6); if(uStars>.01) cc+=uStars*vec3(.16,.19,.28)*pow(max(dot(d,uMoon),0.),14.); c=mix(c,cc,cv*.88*(1.-disc*uStars*.45));
      gl_FragColor=vec4(c,0.); }` }); // alpha 0 marks open sky for the sun shafts
  const o=new THREE.Mesh(new THREE.SphereGeometry(900,48,24),m); o.frustumCulled=false; o.renderOrder=-10; scene.add(o);
  // far ranges
  const b=[],col=[],ix=[]; const S=420,H=[0,.2,.38,.54,.68,.8,.9,1],Q=H.length; for(let ring=0;ring<2;ring++){ const k0=b.length/3,lo=C(ring?0x4a6580:0x4b6650),hi=C(ring?0x54708c:0x6a7768),snow=C(0xf4f8ff); for(let i=0;i<=S;i++){ const a=(i%S)/S*TAU,R=ring?560:390,h=farTop(a,ring),x=Math.cos(a),z=Math.sin(a); for(let j=0;j<Q;j++){ const t=H[j],y=j?h*t:-30,rg=ridge(x*13+j*.35+ring*5,z*13-j*.35,3),r=R*(1+t*.1)-(j&&j<Q-1?rg*(ring?44:26)*(1-t*.55):0),sn=smooth(-9,9,y-(ring?84:88)+(fbm(x*21+3,z*21+j*.5)-.5)*46-(rg-.4)*26); b.push(x*r,y,z*r); const q=lo.clone().lerp(hi,t).lerp(snow,j>2?sn:0); col.push(q.r,q.g,q.b); if(i&&j){ const k=k0+i*Q+j; ix.push(k-Q-1,k-1,k-Q,k-Q,k-1,k); } } } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(b,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(ix); g.computeVertexNormals(); const mm=mat({side:THREE.DoubleSide}); mm.defines={FARHAZE:1}; const mo=new THREE.Mesh(g,mm); scene.add(mo); }
