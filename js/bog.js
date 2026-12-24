'use strict';
// The murky pond in Pinescar, and the ice along the river up on Highshelf. Neither one was anybody's idea.
// The hole itself is dug in world.js (BOG), and what lives in it is in fishing.js.

const FROGS=[]; let bogT=0,croakT=4,bubT=1;
const BOG_SIGN=['The sign says NO SWIMMING. Under that, smaller, it says FINE.','The sign says NO SWIMMING. There are a lot of frogs here who can\'t read.'];
const BOG_WASH=['You wash your face in the murky pond. It was cleaner before.','You splash some of the pond on your face. A frog looks away.','You wash your face. Now it\'s green, but it\'s an even green.'];
const atBog=()=>bogD(PL.x,PL.z)<1.7;

// Where the edge of the water is, going out from the middle in one direction. k: how far past it, in shares of the whole.
const bank=(a,k=1)=>{ let lo=0,hi=BOG.r*1.7; for(let i=0;i<18;i++){ const m=(lo+hi)/2; if(bogD(BOG.x+Math.cos(a)*m,BOG.z+Math.sin(a)*m)<k)lo=m; else hi=m; } return [BOG.x+Math.cos(a)*lo,BOG.z+Math.sin(a)*lo]; };

// One frog, wherever you want one.
function frog(f,B=M4(),y0=0){ const at=(...a)=>B.clone().multiply(M4(...a)), gn=p=>C(0x5f7a2c).lerp(C(0x93a848),clamp((p.y-y0)*5)); f.add(ball(.09,2),(p,n)=>n.y<-.15?C(0xe0d8a0):gn(p),at(0,.065,0,-.25,0,0,1,.72,1.25)); f.add(ball(.062,2),gn,at(0,.1,.075,0,0,0,1.15,.8,1)); for(const s of [-1,1]){ f.add(ball(.026,1),gn,at(s*.036,.148,.075)); f.add(ball(.017,1),0xf0c23c,at(s*.044,.152,.088)); f.add(ball(.0095,0),0x14110f,at(s*.049,.153,.1)); f.add(ball(.05,1),gn,at(s*.085,.045,-.05,0,s*.5,0,.6,.6,1.3)); f.add(cyl(.012,.014,.08,5),gn,at(s*.055,.03,.075,.2,0,s*.3)); } }
function buildBog(){ const b=new Build(),r=RNG(313),at=(g,c,x,z,y=0,rx=0,ry=0,rz=0,s=1,o)=>b.add(g,c,M4(x,landY(x,z)+y,z,rx,ry,rz,s),o), W0=BOG.y;
  // cattails, in clumps, most of them on the side under the hill
  for(let i=0;i<15;i++){ const a=(i<10?-.9+r()*2.1:2+r()*2.6),[cx,cz]=bank(a,.86+r()*.2); for(let j=0,n=4+r()*6|0;j<n;j++){ const x=cx+(r()-.5)*1.7,z=cz+(r()-.5)*1.7,h=1+r()*1,y=Math.max(landY(x,z),W0-.5),lx=(r()-.5)*.2,lz=(r()-.5)*.2; b.add(cyl(.012,.02,h,4),0x6b7f34,M4(x,y+h/2,z,lx,0,lz)); if(r()<.62) b.add(cap(.036,.15,6),0x5f3c20,M4(x-lz*h*.5,y+h*1.02,z+lx*h*.5,lx,0,lz)); for(let q=0;q<2;q++) b.add(cone(.028,h*.9,3),[0x7f8f3a,0x5f7a30][q],M4(x+(r()-.5)*.16,y+h*.42,z+(r()-.5)*.16,(r()-.5)*.6,0,(r()-.5)*.6)); } }
  // pads. Every pad has a bite out of it, because pads do
  const pads=[]; for(let i=0;i<70&&pads.length<19;i++){ const a=r()*TAU,k=.3+r()*.52,[x,z]=bank(a,k),s=.24+r()*.24; if(W0-landY(x,z)<.3||pads.some(p=>hyp(p[0]-x,p[1]-z)<p[2]+s+.06))continue; pads.push([x,z,s]); const g=new THREE.CircleGeometry(s,11,.25,TAU-.5); g.rotateX(-Math.PI/2); b.add(g,p=>C(0x3f6326).lerp(C(0x7f8f3c),hyp(p.x-x,p.z-z)/s*.8),M4(x,W0+.022,z,0,r()*6,0)); b.add(cyl(s*.99,s*.9,.02,11),0x33501f,M4(x,W0+.006,z)); if(i%5===0){ for(let q=0;q<6;q++) b.add(cone(.035,.13,4),0xe9d9ae,M4(x+Math.cos(q*1.05)*.05,W0+.08,z+Math.sin(q*1.05)*.05,Math.sin(q*1.05)*.6,0,-Math.cos(q*1.05)*.6)); b.add(ball(.03,1),0xd9a02c,M4(x,W0+.08,z)); } }
  // a tree that lay down in it, and two that are thinking about it
  { const [x1,z1]=bank(2.55,1.28),[x2,z2]=bank(2.75,.42),y1=landY(x1,z1)+.3,y2=W0-.1,L=hyp(x2-x1,z2-z1); log(b,M4((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,0,-Math.atan2(z2-z1,x2-x1),0).multiply(M4(0,0,0,0,0,Math.atan2(y2-y1,L)-Math.PI/2)),{L:L*1.08,r:.33,seed:91,coat:1,caps:5}); }
  for(const [a,k,h,lean,yw] of [[.35,1.16,5.4,.16,2.2],[-1.75,1.2,4.2,-.22,.4]]){ const [x,z]=bank(a,k),m=M4(x,landY(x,z)-.2,z,0,yw,lean),grey=p=>C(0x6a6258).lerp(C(0x9a9184),vnoise(p.x*6+p.z*6,p.y*1.4)); const g=new THREE.CylinderGeometry(.07,.26,h,9,8).translate(0,h/2,0),P=g.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i); P.setX(i,P.getX(i)+Math.sin(y*.9+a)*.14); P.setZ(i,P.getZ(i)+Math.cos(y*.7)*.1); } g.computeVertexNormals(); b.add(g,grey,m); for(let q=0;q<7;q++){ const y=h*(.36+q*.085),l=1.25-q*.13,w=q*2.3; b.add(cyl(.014,.05,l,5),grey,m.clone().multiply(M4(Math.cos(w)*l*.44+Math.sin(y*.9+a)*.14,y+l*.2,Math.sin(w)*l*.44,Math.sin(w)*1.1,0,-Math.cos(w)*1.1))); } solid(x,z,.3); TREES.push({x,z,h:landY(x,z)+h}); }
  // stones and toadstools round the edge
  for(let i=0;i<24;i++){ const a=r()*TAU,[x,z]=bank(a,.98+r()*.26),s=.14+r()*.34; at(lump(s,i+5,.4,1,.7),(p,n)=>C(0x5f5b4e).lerp(C(0x6f8436),clamp(n.y*1.5-.45)).multiplyScalar(.85+.3*vnoise(p.x*5,p.z*5)),x,z,s*.1,0,r()*6,0,1,{flat:true}); } for(let i=0;i<18;i++){ const a=2.1+r()*2.3,[x,z]=bank(a,1.12+r()*.4),h=.09+r()*.13; at(cyl(.018,.026,h,6),0xe7dcc2,x,z,h/2); at(new THREE.SphereGeometry(.05+r()*.05,9,5,0,TAU,0,Math.PI/2),i%3?0xb8452c:0xcf9a45,x,z,h-.012,0,0,0,1); }
  { const m=mesh(b.done()); scene.add(m); CLIMBS.push([m,1.1]); }
  // somebody's boat. It got as far as this
  { const [x,z]=bank(-2.6,.8),o=mesh(boatGeo(),mat({side:THREE.DoubleSide,color:0x9a9a7c})); o.position.set(x,W0-.3,z); o.rotation.set(.34,2.3,-.17); o.scale.setScalar(.82); scene.add(o); CLIMBS.push([o,3]); }
  // the sign
  { const [x,z]=bank(3.35,1.36),s=sign('No swimming'),ry=Math.atan2(121-x,-6-z); put(s,x,z,ry); s.rotation.z=.07; scene.add(s); solid(x,z,.18); SPOTS.bogSign={x,z}; }
  // three frogs
  const fg=()=>{ const f=new Build(); frog(f); return mesh(f.done()); };
  const seats=pads.filter(p=>p[2]>.33).slice(0,3); for(const [x,z] of seats){ const m=fg(); m.scale.setScalar(1.15); m.position.set(x,W0+.03,z); m.rotation.y=r()*6; scene.add(m); FROGS.push({m,x,z,y:W0+.03,t:0,st:0,ry:m.rotation.y,k:FROGS.length}); }
  buildIce(); }

// Up top the river never quite freezes. It thinks about it, along the edges.
function buildIce(){ const b=new Build(),r=RNG(77),P=RIVER_TOP; for(let i=2;i<P.length-4;i++){ const p=P[i],q=P[i+1]; let dx=q.x-p.x,dz=q.z-p.z; const l=hyp(dx,dz)||1; dx/=l;dz/=l; for(const s of [-1,1]){ let w=.9; while(w<5&&landY(p.x-dz*w*s,p.z+dx*w*s)<p.y-.04)w+=.1; if(r()<.36)continue; const g=.3+Math.pow(r(),1.6)*1.15,sl=1.1+r()*1.1,x=p.x-dz*(w-g*.35)*s,z=p.z+dx*(w-g*.35)*s,n=8+r()*4|0,G=new THREE.CylinderGeometry(1,1.08,.09,n); const A=G.attributes.position; for(let k=0;k<A.count;k++){ const a=Math.atan2(A.getZ(k),A.getX(k)),d=hyp(A.getX(k),A.getZ(k)),j=.62+.55*vnoise(Math.cos(a)*1.7+i*3.1,Math.sin(a)*1.7+s*7); A.setX(k,Math.cos(a)*d*j*g*sl); A.setZ(k,Math.sin(a)*d*j*Math.min(g,.85)); } b.add(G,(v,nn)=>C(0x8cc4dc).lerp(C(0xe9f5fb),clamp(nn.y*.55+.5*vnoise(v.x*1.3,v.z*1.3))),M4(x,p.y+.015,z,0,Math.atan2(dx,dz)+Math.PI/2,0),{flat:true}); } }
  const m=mesh(b.done()); m.castShadow=false; scene.add(m); }

// ---- what goes on there --------------------------------------------------
function stepBog(dt){ const d=hyp(PL.x-BOG.x,PL.z-BOG.z); if(room||d>95)return; bogT-=dt; const nt=L.night;
  if(bogT<0){ bogT=.34; const a=rnd(TAU),[x,z]=bank(a,rnd(.1,1.15)); pSoft.emit(x,BOG.y+.25,z,{vx:rnd(-.25,.25)+.12*U.uWind.value,vy:.03,vz:rnd(-.25,.25),life:rnd(4,7),size:1.7,grow:.5,a:.1+.08*nt,c:nt>.5?BOGFOG2:BOGFOG}); }
  bubT-=dt; if(bubT<0){ bubT=rnd(1.2,3.6); const [x,z]=bank(rnd(TAU),rnd(.05,.7)); for(let i=0,n=2+Math.random()*4|0;i<n;i++) later(i*rnd(.09,.2),()=>{ const X=x+rnd(-.22,.22),Z=z+rnd(-.22,.22); pSoft.emit(X,BOG.y+.05,Z,{vy:.06,life:.5,size:.13,grow:.22,a:.75,c:BUBBLE}); if(d<20)SND.blup(.5*(1-d/20)); }); }
  croakT-=dt; const wake=nt>.4||L.rain>.3; if(croakT<0){ croakT=wake?rnd(1.6,5):rnd(9,22); const f=pick(FROGS); if(f&&!f.st&&d<34){ SND.croak((1-d/34)*(wake?1:.6),f.k); f.puff=1; if(wake&&Math.random()<.5){ const g=pick(FROGS); if(g!==f&&!g.st) later(rnd(.5,.9),()=>{ SND.croak((1-d/34)*.8,g.k); g.puff=1; }); } } }
  for(const f of FROGS){ const fd=hyp(f.x-PL.x,f.z-PL.z); f.t+=dt; f.puff=Math.max(0,(f.puff||0)-dt*2.2); if(f.st===0){ f.m.position.y=f.y; const s=1.15*(1+.16*Math.sin(f.puff*Math.PI)); f.m.scale.set(s,1.15,s); if(fd<3.4&&PL.v>.5&&f.t>1){ f.st=1; f.t=0; const a=Math.atan2(BOG.x-PL.x,BOG.z-PL.z)+rnd(-.6,.6); f.a=a; f.m.rotation.y=a; } }
    else if(f.st===1){ const u=f.t/.55; f.m.position.set(f.x+Math.sin(f.a)*u*1.3,f.y+Math.sin(Math.min(1,u)*Math.PI)*.55-Math.max(0,u-.85)*1.2,f.z+Math.cos(f.a)*u*1.3); f.m.rotation.x=lerp(-.5,.7,u); if(u>=1){ f.st=2; f.t=0; f.w=rnd(14,34); f.m.visible=false; splash(f.m.position.x,BOG.y+.04,f.m.position.z,.6); SND.plop(); } }
    else if(f.t>f.w&&fd>9){ f.st=0; f.t=0; f.m.visible=true; f.m.position.set(f.x,f.y,f.z); f.m.rotation.set(0,f.ry+rnd(-1,1),0); } } }
const BOGFOG=new THREE.Color(.62,.66,.5),BOGFOG2=new THREE.Color(.13,.17,.15),BUBBLE=new THREE.Color(.72,.74,.5);
function bogCtx(){ const s=SPOTS.bogSign; if(!s||hyp(s.x-PL.x,s.z-PL.z)>1.7)return null; return {label:'Read the sign',go:()=>{ PL.ry=Math.atan2(s.x-PL.x,s.z-PL.z); UI.note(BOG_SIGN[(S.st.sign=(S.st.sign|0)+1)%2?0:1]); SND.ui(); }}; }
