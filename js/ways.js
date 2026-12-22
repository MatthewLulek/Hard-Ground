'use strict';
// How people get from one place to another without walking into a wall. The world is a grid of paces, and each pace is either open or it isn't.

const WN=480, WC=WN*WN, wOpen=new Int8Array(WC).fill(-1), wG=new Float32Array(WC), wFrom=new Int32Array(WC), wSeen=new Int32Array(WC); let wRun=0, wStamp='';
const wI=(x,z)=>clamp(Math.floor(z+HALF),0,WN-1)*WN+clamp(Math.floor(x+HALF),0,WN-1), wX=k=>k%WN-HALF+.5, wZ=k=>((k/WN)|0)-HALF+.5;
// Would somebody this wide fit here?
function fits(x,z,r=.45){ if(Math.abs(x)>HALF-2||Math.abs(z)>HALF-2)return false; if(groundY(x,z)<waterY(x,z)+.05)return false;
  for(const o of HOUSES){ if(!o.on)continue; const dx=x-o.x,dz=z-o.z; if(dx*dx+dz*dz<200&&Math.abs(dx*o.c-dz*o.s)<o.w+r&&Math.abs(dx*o.s+dz*o.c)<o.d+r)return false; }
  for(let a=(x-r+512)>>3;a<=(x+r+512)>>3;a++)for(let b=(z-r+512)>>3;b<=(z+r+512)>>3;b++){ const L=COL.get(a*4096+b); if(L)for(const o of L) if(o.on&&hyp(x-o.x,z-o.z)<o.r+r)return false; } return true; }
const wFree=k=>wOpen[k]<0?(wOpen[k]=fits(wX(k),wZ(k))?1:0):wOpen[k];
function clearLine(x1,z1,x2,z2,r=.42){ const d=hyp(x2-x1,z2-z1),n=Math.ceil(d/.35); for(let i=1;i<n;i++) if(!fits(lerp(x1,x2,i/n),lerp(z1,z2,i/n),r))return false; return true; }
function wNear(x,z,R=4){ const k=wI(x,z); if(wFree(k))return k; let b=-1,bd=1e9; for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){ const q=wI(x+i,z+j),d=hyp(wX(q)-x,wZ(q)-z); if(d<bd&&wFree(q)){ b=q;bd=d; } } return b; }
const wHeap=[]; const wPush=(k,f)=>{ let i=wHeap.length; wHeap.push([f,k]); while(i){ const p=(i-1)>>1; if(wHeap[p][0]<=f)break; wHeap[i]=wHeap[p]; i=p; } wHeap[i]=[f,k]; }, wPop=()=>{ const t=wHeap[0],l=wHeap.pop(); if(wHeap.length){ let i=0; for(;;){ let c=i*2+1; if(c>=wHeap.length)break; if(c+1<wHeap.length&&wHeap[c+1][0]<wHeap[c][0])c++; if(wHeap[c][0]>=l[0])break; wHeap[i]=wHeap[c]; i=c; } wHeap[i]=l; } return t[1]; };
// A list of turns from here to there, or null if you can't.
function wayTo(x,z,tx,tz,most=7000){ { let s=bridgeUp?'b':''; for(const o of HOUSES)s+=o.on?1:0; s+=CREW.length+Object.keys(S.proj).join()+Object.values(S.home).join()+(U.uTime.value/40|0); if(s!==wStamp){ wStamp=s; wOpen.fill(-1); } } // something was built, so look again
  const ok=fits(tx,tz,.4); if(ok&&fits(x,z,.36)&&clearLine(x,z,tx,tz))return [[tx,tz]]; const a=wNear(x,z),b=wNear(tx,tz); if(a<0||b<0)return null; if(a===b)return [[ok?tx:wX(b),ok?tz:wZ(b)]];
  wRun++; wHeap.length=0; const bx=b%WN,bz=(b/WN)|0,H=k=>{ const dx=Math.abs(k%WN-bx),dz=Math.abs(((k/WN)|0)-bz); return Math.max(dx,dz)+.4142*Math.min(dx,dz); }; wG[a]=0; wFrom[a]=-1; wSeen[a]=wRun*2; wPush(a,H(a)); let n=0,got=false;
  while(wHeap.length&&n<most){ const k=wPop(); if(k===b){ got=true; break; } if(wSeen[k]===wRun*2+1)continue; wSeen[k]=wRun*2+1; n++; const i=k%WN,j=(k/WN)|0; for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){ if(!u&&!v)continue; const p=i+u,q=j+v; if(p<1||q<1||p>=WN-1||q>=WN-1)continue; const m=q*WN+p; if(wSeen[m]===wRun*2+1||!wFree(m)||u&&v&&(!wFree(k+u)||!wFree(k+v*WN)))continue; const g=wG[k]+(u&&v?1.4142:1); if(wSeen[m]===wRun*2&&g>=wG[m])continue; wSeen[m]=wRun*2; wG[m]=g; wFrom[m]=k; wPush(m,g+H(m)); } }
  if(!got)return null; const P=[]; for(let k=b;k>=0;k=wFrom[k])P.push([wX(k),wZ(k)]); P.reverse(); if(ok&&clearLine(...P[P.length-1],tx,tz))P.push([tx,tz]);
  const W=[]; let c=[x,z],i=0; while(i<P.length-1){ let j=Math.min(P.length-1,i+24); while(j>i+1&&!clearLine(c[0],c[1],P[j][0],P[j][1]))j--; W.push(P[j]); c=P[j]; i=j; } if(!W.length)W.push(P[P.length-1]); return W; }
const wayLong=(x,z,W)=>{ let d=0; for(const w of W){ d+=hyp(w[0]-x,w[1]-z); [x,z]=w; } return d; };
// One step along the way. Anybody who stops getting anywhere looks for another way round, and after that finds something else to do. Gives back how fast they're going, or -1 when they're done.
function stroll(f,sp,dt,r=.35){ if(f.go!==f.goA){ f.goA=f.go; f.way=wayTo(f.x,f.z,f.go[0],f.go[1]); f.lost=0; f.tried=0; if(f.way)f.tmax=wayLong(f.x,f.z,f.way)/sp*1.6+5; } if(!f.way)return -1; f.tmax-=dt; const w=f.way[0],dx=w[0]-f.x,dz=w[1]-f.z,d=hyp(dx,dz); if(d<(f.way.length>1?.55:.4)){ f.way.shift(); if(!f.way.length)return -1; return stroll(f,sp,dt,r); } if(f.tmax<0)return -1;
  const q=angDiff(f.ry,Math.atan2(dx,dz)); f.ry+=q*Math.min(1,dt*5.5); const v=sp*clamp(1.35-Math.abs(q)*.75,.12,1),x=f.x,z=f.z; f.x+=Math.sin(f.ry)*v*dt; f.z+=Math.cos(f.ry)*v*dt; pushOut(f,r); const on=((f.x-x)*dx+(f.z-z)*dz)/d; f.lost=Math.max(0,(f.lost||0)+(on<v*dt*.35&&Math.abs(q)<1?dt:-dt*2)); if(f.lost>.45){ f.lost=0; if(++f.tried>2)return -1; f.way=wayTo(f.x,f.z,f.go[0],f.go[1]); if(f.way&&f.tried===2){ const a=rnd(TAU),k=wNear(f.x+Math.sin(a)*1.5,f.z+Math.cos(a)*1.5); if(k>=0)f.way.unshift([wX(k),wZ(k)]); } } return v; }
// Turnip follows you, but not through the inn.
function heel(m,pl,dt){ m.ht=(m.ht||0)-dt; if(m.ht<=0){ m.ht=.45; m.hw=clearLine(m.x,m.z,pl.x,pl.z,.5)?null:wayTo(m.x,m.z,pl.x,pl.z,1600); } const W=m.hw; if(W){ while(W.length>1&&hyp(W[0][0]-m.x,W[0][1]-m.z)<.8)W.shift(); if(W.length>1||hyp(W[0][0]-m.x,W[0][1]-m.z)>.8)return W[0]; } return [pl.x,pl.z]; }
