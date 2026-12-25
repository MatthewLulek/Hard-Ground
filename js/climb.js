'use strict';
// What you can get up on. Anything solid and low enough keeps a height map of its own top, taken from the real shape, so your feet meet the rock and not a circle drawn around it.

const TQ=.2, TOPT=new Map(), TOPD=[], STEP=.4, HOP=.3, NONE=-1e6; // STEP: what you can walk up. HOP: how much help you get at the edge of a jump.
const tileOf=(i,j)=>((i/40|0)*4096+(j/40|0)), OFF=2560; // sample points every TQ, forty to a tile
function putTop(i,j,y,D){ if(D){ const a=i-D.i,b=j-D.j; if(a<0||b<0||a>=D.n||b>=D.m)return; const k=b*D.n+a; if(y>D.h[k])D.h[k]=y; return; } i+=OFF;j+=OFF; const t=tileOf(i,j); let T=TOPT.get(t); if(!T){ T=new Float32Array(1600).fill(NONE); TOPT.set(t,T); } const k=(j%40)*40+i%40; if(y>T[k])T[k]=y; }
const _t=[new V3(),new V3(),new V3()];
// Every upward face of a shape, dropped onto the grid. max: ignore anything higher than this off the ground.
function addTop(geo,M,max=1e9,D){ geo=Pool.shape(geo); const P=geo.attributes.position,I=geo.index,n=I?I.count:P.count; for(let t=0;t<n;t+=3){ for(let k=0;k<3;k++){ _t[k].fromBufferAttribute(P,I?I.getX(t+k):t+k); if(M)_t[k].applyMatrix4(M); } const [a,b,c]=_t,ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z,ny=uz*vx-ux*vz; if(ny<=1e-7)continue; const nx=uy*vz-uz*vy,nz=ux*vy-uy*vx; if(ny/Math.hypot(nx,ny,nz)<.12)continue; if(max<1e8&&Math.max(a.y,b.y,c.y)>landY(a.x,a.z)+max)continue;
    const i0=Math.ceil(Math.min(a.x,b.x,c.x)/TQ),i1=Math.floor(Math.max(a.x,b.x,c.x)/TQ),j0=Math.ceil(Math.min(a.z,b.z,c.z)/TQ),j1=Math.floor(Math.max(a.z,b.z,c.z)/TQ); for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){ const x=i*TQ-a.x,z=j*TQ-a.z,u=(uz?1:1)*(x*vz-z*vx)/(ux*vz-uz*vx),w=(z*ux-x*uz)/(ux*vz-uz*vx); if(u<-1e-3||w<-1e-3||u+w>1.001)continue; putTop(i,j,a.y+u*uy+w*vy,D); } } }
// For things that come and go: a small map of their own, and a way to ask whether they are there.
function topMap(x,z,r,on){ const D={x,z,r,on,i:Math.floor((x-r)/TQ),j:Math.floor((z-r)/TQ)}; D.n=D.m=Math.ceil(2*r/TQ)+2; D.h=new Float32Array(D.n*D.m).fill(NONE); TOPD.push(D); return D; }
function meshTop(o,max,D){ o.updateWorldMatrix(true,true); o.traverse(q=>{ if((q.isMesh||q._pool)&&!q.isInstancedMesh&&q.geometry)addTop(q.geometry,q.matrixWorld,max,D); }); }
const topAt=(i,j)=>{ i+=OFF;j+=OFF; const T=TOPT.get(tileOf(i,j)); return T?T[(j%40)*40+i%40]:NONE; };
const dynAt=(D,i,j)=>{ const a=i-D.i,b=j-D.j; return a<0||b<0||a>=D.n||b>=D.m?NONE:D.h[b*D.n+a]; };
const mixTop=(h0,h1,h2,h3,a,b,g)=>{ if(h0===NONE&&h1===NONE&&h2===NONE&&h3===NONE)return NONE; return (Math.max(h0,g)*(1-a)+Math.max(h1,g)*a)*(1-b)+(Math.max(h2,g)*(1-a)+Math.max(h3,g)*a)*b; };
// How high the top of whatever is here is, or NONE.
let topG=0; function propAt(x,z){ if(x>ROOMX)return NONE; const X=x/TQ,Z=z/TQ,i=Math.floor(X),j=Math.floor(Z),a=X-i,b=Z-j; let g=topG,y=mixTop(topAt(i,j),topAt(i+1,j),topAt(i,j+1),topAt(i+1,j+1),a,b,g);
  for(const D of nearD) if(D.on()) y=Math.max(y,mixTop(dynAt(D,i,j),dynAt(D,i+1,j),dynAt(D,i,j+1),dynAt(D,i+1,j+1),a,b,g));
  const L=COL.get(ck(x,z)); if(L)for(const o of L) if(o.on&&o.top!==undefined&&!o.hf&&o.top>y&&hyp(x-o.x,z-o.z)<o.r+.06) y=o.top; for(const o of nearH){ const dx=x-o.x,dz=z-o.z; if(o.on&&Math.abs(dx*o.c-dz*o.s)<o.w&&Math.abs(dx*o.s+dz*o.c)<o.d) y=Math.max(y,o.top); } return y; }
let nearD=[],nearH=[],ndT=0; function lookTops(x,z){ topG=groundY(x,z); if((ndT=(ndT+1)%6)===1||nearD.x===undefined||hyp(nearD.x-x,nearD.z-z)>1){ nearD=TOPD.filter(D=>hyp(D.x-x,D.z-z)<D.r+2.5); nearD.x=x;nearD.z=z; nearH=HOUSES.filter(o=>o.top!==undefined&&hyp(o.x-x,o.z-z)<6); } }
const floorAt=(x,z,reach)=>{ const g=groundY(x,z),p=propAt(x,z); return p>g&&p<=reach?p:g; };
// Keeps you out of whatever is too tall to step up on, and lets you slide along it.
const RING=[...Array(16)].map((_,i)=>[Math.cos(i/16*TAU),Math.sin(i/16*TAU)]);
function bump(p,r,px,pz){ const reach=p.y+(p.air?HOP:STEP); if(propAt(p.x,p.z)>reach){ if(propAt(px,pz)<=reach){ p.x=px;p.z=pz; } else { const y=propAt(p.x,p.z); if(y-p.y<1.7){ p.y=y; p.air=false; p.vy=0; } return; } }
  for(let n=0;n<2;n++){ let sx=0,sz=0,m=0; for(const [c,s] of RING){ let d=r; if(propAt(p.x+c*r,p.z+s*r)>reach) d=propAt(p.x+c*r*.55,p.z+s*r*.55)>reach?r*.45:r*.78; if(d<r){ const k=r-d; sx-=c*k; sz-=s*k; m=Math.max(m,k); } } const l=hyp(sx,sz); if(!m||l<1e-4)return; const x=p.x+sx/l*m*.8,z=p.z+sz/l*m*.8; if(propAt(x,z)>reach)return; p.x=x;p.z=z; } }

// Low things that were put down before anybody thought of climbing on them.
const CLIMBS=[]; // [mesh, how high to look]
function layTops(){ for(const [m,max] of CLIMBS) meshTop(m,max); CLIMBS.length=0; }

// A mushroom gives you more back than you put in.
function capBounce(p,y0){ if(L.deep<.2||p.vy>-1)return false; for(const q of MUSH){ const h=q.y+1.92*q.s; if(p.y<=h&&y0>=h-.3&&hyp(q.x-p.x,q.z-p.z)<.74*q.s+.1){ p.y=h; p.vy=Math.min(10.5,Math.max(7.4,-p.vy*.92)); p.boing=(p.boing|0)+1; SND.shroom(ringS(q)); if(!q.busy){ rang(q); q.busy=1; ringing.push({q,t:0}); } for(let i=0;i<9;i++) pAdd.emit(q.x+rnd(-.6,.6)*q.s,h,q.z+rnd(-.6,.6)*q.s,{vx:rnd(-.9,.9),vy:rnd(.4,1.8),vz:rnd(-.9,.9),drag:.8,life:rnd(1,2),size:.13,c:SPORE}); return true; } } return false; }
// You can jump over a fire. You can also not make it.
let hotT=0; function onFire(p){ hotT=Math.max(0,hotT-.016); for(const F of SPOTS.fires){ const d=hyp(p.x-F.x,p.z-F.z); if(d<.95&&p.y-landY(F.x,F.z)<.75){ const a=d>.05?Math.atan2(p.x-F.x,p.z-F.z):p.ry; p.air=true; p.vy=5.6; p.fly=[Math.sin(a)*5,Math.cos(a)*5]; for(let i=0;i<12;i++) pAdd.emit(p.x+rnd(-.3,.3),p.y+.2,p.z+rnd(-.3,.3),{vx:rnd(-1,1),vy:rnd(1,3),vz:rnd(-1,1),grav:3,life:rnd(.4,.9),size:.1,c:SPARK2}); SND.whoosh(); if(hotT<=0){ UI.toast(pick(HOT_SAY),'bad'); hotT=3; } return true; } } return false; }
const HOT_SAY=["That's a fire.","Still a fire.","You landed in the fire. You didn't stay."];
