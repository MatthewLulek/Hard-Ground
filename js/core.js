'use strict';
// Shared helpers: maths, noise, geometry building, the material factory.

const TAU=Math.PI*2, V3=THREE.Vector3;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const angDiff=(a,b)=>{ let d=(b-a)%TAU; if(d>Math.PI)d-=TAU; if(d<-Math.PI)d+=TAU; return d; };
const hyp=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c); // the built-in one is very careful. We only need to know how far it is to the well
function RNG(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];

const PERM=(()=>{ const r=RNG(77),p=[...Array(256).keys()]; for(let i=255;i;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]];} return p.concat(p); })();
function noise(x,y){ const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
  const g=(i,j,dx,dy)=>{ const h=PERM[PERM[i&255]+(j&255)]&7; const a=h<4?dx:dy,b=h<4?dy:dx; return ((h&1)?-a:a)+((h&2)?-b:b)*.6; };
  return lerp(lerp(g(X,Y,fx,fy),g(X+1,Y,fx-1,fy),u),lerp(g(X,Y+1,fx,fy-1),g(X+1,Y+1,fx-1,fy-1),u),v); }
function fbm(x,y,o=4){ let s=0,a=.5,f=1; for(let i=0;i<o;i++){ s+=a*noise(x*f,y*f); a*=.5; f*=2.03; } return s; }
const ridge=(x,y,o=4)=>{ let s=0,a=.5,f=1; for(let i=0;i<o;i++){ s+=a*(1-Math.abs(noise(x*f,y*f))*1.7); a*=.5; f*=2.1; } return s; };

// ---- geometry ------------------------------------------------------------
const C=h=>new THREE.Color(h);
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
const _a=new V3(),_b=new V3(),_c=new V3();
// Merges coloured primitives into one buffer. color: hex, or fn(position,normal)->Color
class Build{
  constructor(){ this.k=0; this.P=this.N=this.C=null; }
  room(n){ const m=this.k+n,c=this.P?this.P.length/3:0; if(m<=c)return; const q=Math.max(m,Math.ceil(c*1.7),240); for(const a of ['P','N','C']){ const A=new Float32Array(q*3); if(this[a])A.set(this[a].subarray(0,this.k*3)); this[a]=A; } }
  one(x,y,z,nx,ny,nz,r,g,b){ this.room(1); const i=this.k++*3; this.P[i]=x;this.P[i+1]=y;this.P[i+2]=z; this.N[i]=nx;this.N[i+1]=ny;this.N[i+2]=nz; this.C[i]=r;this.C[i+1]=g;this.C[i+2]=b; }
  add(g,color,m,{flat=false,ao=0,jit=0}={}){
    const ix=g.index,Pa=g.attributes.position,Na=g.attributes.normal,p=Pa.array,q=Na?Na.array:null,n=ix?ix.count:Pa.count,I=ix?ix.array:null; this.room(n); const {P,N,C:K}=this,o=this.k*3,e=m?m.elements:null; let f=null; if(m&&!flat)f=_nm.getNormalMatrix(m).elements;
    let lo=1e9,hi=-1e9; for(let i=0;i<n;i++){ const a=(I?I[i]:i)*3,d=o+i*3,x=p[a],y=p[a+1],z=p[a+2]; if(e){ const w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]); P[d]=(e[0]*x+e[4]*y+e[8]*z+e[12])*w; P[d+1]=(e[1]*x+e[5]*y+e[9]*z+e[13])*w; P[d+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*w; } else { P[d]=x;P[d+1]=y;P[d+2]=z; } const h=P[d+1]; if(h<lo)lo=h; if(h>hi)hi=h;
      if(!flat){ const u=q[a],v=q[a+1],t=q[a+2]; if(f){ const X=f[0]*u+f[3]*v+f[6]*t,Y=f[1]*u+f[4]*v+f[7]*t,Z=f[2]*u+f[5]*v+f[8]*t,l=Math.sqrt(X*X+Y*Y+Z*Z)||1; N[d]=X/l;N[d+1]=Y/l;N[d+2]=Z/l; } else { N[d]=u;N[d+1]=v;N[d+2]=t; } } }
    if(flat)for(let i=0;i+2<n;i+=3){ const d=o+i*3,ax=P[d],ay=P[d+1],az=P[d+2],bx=P[d+3]-ax,by=P[d+4]-ay,bz=P[d+5]-az,cx=P[d+6]-ax,cy=P[d+7]-ay,cz=P[d+8]-az; let X=by*cz-bz*cy,Y=bz*cx-bx*cz,Z=bx*cy-by*cx; const l=Math.sqrt(X*X+Y*Y+Z*Z)||1; X/=l;Y/=l;Z/=l; for(let k=0;k<9;k+=3){ N[d+k]=X;N[d+k+1]=Y;N[d+k+2]=Z; } }
    const base=typeof color==='function'?null:C(color),s=hi-lo+1e-5; let j=1; for(let i=0;i<n;i++){ const d=o+i*3; if(i%3===0&&jit)j=1+(Math.random()-.5)*jit; let c=base; if(!c){ _a.set(P[d],P[d+1],P[d+2]); _b.set(N[d],N[d+1],N[d+2]); c=color(_a,_b); } const k=(1-ao*(1-(P[d+1]-lo)/s))*j; K[d]=c.r*k;K[d+1]=c.g*k;K[d+2]=c.b*k; }
    this.k+=n; return this; }
  done(){ const n=this.k*3,g=new THREE.BufferGeometry(),A=a=>new THREE.BufferAttribute(a?a.slice(0,n):new Float32Array(0),3); g.setAttribute('position',A(this.P)); g.setAttribute('normal',A(this.N)); g.setAttribute('color',A(this.C)); g.computeBoundingSphere(); return g; }
}
const _nm=new THREE.Matrix3();
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d), ball=(r,d=2)=>new THREE.IcosahedronGeometry(r,d), cyl=(a,b,h,s=8,o=false)=>new THREE.CylinderGeometry(a,b,h,s,1,o), cone=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s), cap=(r,l,s=8)=>new THREE.CapsuleGeometry(r,l,4,s);
// Box with softened corners, for hand-made looking things.
function rbox(w,h,d,r=.2){ const g=new THREE.BoxGeometry(w,h,d,3,3,3),P=g.attributes.position; for(let i=0;i<P.count;i++){ _a.fromBufferAttribute(P,i); const q=_b.set(_a.x/w*2,_a.y/h*2,_a.z/d*2); const l=q.length(); const s=lerp(1,1.25/Math.max(l,1e-3),r); if(l>1) P.setXYZ(i,_a.x*s,_a.y*s,_a.z*s); } g.computeVertexNormals(); return g; }
// A smooth tube through a stack of ovals: [height, half width, half depth, forward, sideways]. e: 2 is an oval, higher is squarer.
function loft(rows,n=14,e=2.35,arc){ const v=[],ix=[],full=!arc,m=full?n:n+1; for(const [y,rx,rz,cz=0,cx=0] of rows) for(let i=0;i<m;i++){ const a=full?i/n*TAU:-arc+2*arc*i/n,s=Math.sin(a),c=Math.cos(a); v.push(cx+Math.sign(s)*Math.pow(Math.abs(s),2/e)*rx,y,cz+Math.sign(c)*Math.pow(Math.abs(c),2/e)*rz); } const R=rows.length; for(let j=0;j<R-1;j++) for(let i=0;i<n;i++){ const a=j*m+i,b=j*m+(i+1)%m,c=a+m,d=b+m; ix.push(a,b,c,b,d,c); } if(full) for(const [j,f] of [[0,1],[R-1,0]]){ const [y,,,cz=0,cx=0]=rows[j],k=v.length/3; v.push(cx,y,cz); for(let i=0;i<n;i++){ const a=j*m+i,b=j*m+(i+1)%m; f?ix.push(k,b,a):ix.push(k,a,b); } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
// A ball pushed about: f moves each point of a unit ball.
function blob(f,d=3){ const g=new THREE.SphereGeometry(1,d*7,d*4),P=g.attributes.position; for(let i=0;i<P.count;i++){ _a.fromBufferAttribute(P,i); f(_a); P.setXYZ(i,_a.x,_a.y,_a.z); } g.computeVertexNormals(); const N=g.attributes.normal,w=d*7,h=d*4; for(let j=0;j<=h;j++){ const a=j*(w+1),b=a+w; for(const k of ['X','Y','Z']){ const m=(N['get'+k](a)+N['get'+k](b))/2; N['set'+k](a,m); N['set'+k](b,m); } } return g; }
function lump(r,seed=1,amp=.35,det=1,sq=1){ const g=ball(r,det),P=g.attributes.position; for(let i=0;i<P.count;i++){ _a.fromBufferAttribute(P,i); const n=1+amp*(noise(_a.x/r*1.3+seed*7.1,_a.y/r*1.3+_a.z/r*1.7+seed*3.3)*1.4); P.setXYZ(i,_a.x*n,_a.y*n*sq,_a.z*n); } g.computeVertexNormals(); return g; }

// ---- materials -----------------------------------------------------------
// One lit material for the whole world, so light, haze and drifting cloud
// shadow agree everywhere.
const U={ uTime:{value:0}, uSun:{value:new V3(0,1,0)}, uFogSun:{value:new THREE.Color()}, uCloud:{value:.5}, uMist:{value:0}, uPlayer:{value:new V3()}, uCam:{value:new V3()}, uNight:{value:0}, uWet:{value:0}, uH:{value:null}, uMask:{value:null}, uWind:{value:1}, uDeep:{value:0}, uGust:{value:new THREE.Vector4(1,0,0,-999)}, uMurk:{value:0}, uStorm:{value:0}, uClear:{value:0}, uSee:{value:0}, uCut:{value:new THREE.Vector4(0,0,0,6)}, uCutK:{value:0}, uFlash:{value:0}, uOver:{value:0}, uAurG:{value:0}, uAurP:{value:0}, uAN:{value:14}, uNz:{value:null}, uAT:{value:null}, uLow:{value:0}, uPx:{value:1e6}, uVn:{value:null}, uGn:{value:null}, uShd:{value:null}, uFlashD:{value:new V3(0,.3,1)} };
const GLSL_NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
uniform highp sampler2D uVn;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 q=texelFetch(uVn,ivec2(i)&1023,0);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}
float vnx(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float fbx(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vnx(p);p=p*2.03+17.1;a*=.5;}return s;}`;
// The four corners of every square of that noise, looked up instead of worked out. It's the same noise. It was being worked out about forty times for every dot on the screen. The table has an edge, five hundred squares out. Anything fine enough to walk off it gets vnx or fbx, which do it the long way.
const vnHash=(()=>{ const F=Math.fround,A=F(123.34),B=F(345.45),G=F(34.345),fr=v=>F(v-Math.floor(v)); return (x,y)=>{ let a=fr(F(x*A)),b=fr(F(y*B)); const d=F(F(a*F(a+G))+F(b*F(b+G))); a=F(a+d); b=F(b+d); return fr(F(a*b)); }; })();
const VNT=new Float32Array(1<<20); // one corner each, for anybody who wants to know what the ground looks like without asking the graphics card
// Every graphics card rounds a little differently, and out at the edges that adds up to a different meadow. So the card gets asked once, at the start, and everybody goes by what it said.
function vnAsk(){ const n=1024,h=n/2,B=new Uint8Array(n*n*4); let a=0,b=0; try{ const t=new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:GLSL_NOISE+'void main(){vec2 i=floor(gl_FragCoord.xy);i-=step(512.,i)*1024.;float v=floor(h21(i)*65535.+.5),a=floor(v/256.);gl_FragColor=vec4(a/255.,(v-a*256.)/255.,0.,1.);}'}));
    q.frustumCulled=false; renderer.setRenderTarget(t); renderer.render(q,new THREE.OrthographicCamera(-1,1,1,-1,0,1)); renderer.readRenderTargetPixels(t,0,0,n,n,B); renderer.setRenderTarget(null); t.dispose(); q.geometry.dispose(); q.material.dispose(); }catch(e){}
  for(let k=0;k<n*n;k++){ const v=VNT[k]=(B[k*4]*256+B[k*4+1])/65535; a+=v; b+=v*v; } a/=n*n; b/=n*n;
  if(!(Math.abs(a-.5)<.02&&Math.abs(b-1/3)<.02)) for(let y=0;y<n;y++)for(let x=0;x<n;x++) VNT[y*n+x]=vnHash(x>=h?x-n:x,y>=h?y-n:y); } // some browsers won't say, on principle. Then it gets worked out by hand
function vnFill(){ const n=1024,m=n-1,hf=THREE.DataUtils.toHalfFloat,B=new Uint16Array(n*n),d=new Uint16Array(n*n*4); for(let k=0;k<n*n;k++)B[k]=hf(VNT[k]); for(let y=0,k=0;y<n;y++){ const a=y*n,b=(y+1&m)*n; for(let x=0;x<n;x++,k+=4){ const x1=x+1&m; d[k]=B[a+x]; d[k+1]=B[a+x1]; d[k+2]=B[b+x]; d[k+3]=B[b+x1]; } } return d; }
function makeVnTex(){ vnAsk(); const t=new THREE.DataTexture(vnFill(),1024,1024,THREE.RGBAFormat,THREE.HalfFloatType); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.onUpdate=()=>{ t.image.data=null; }; t.needsUpdate=true; return t; }
function vnBack(){ const t=U.uVn.value; t.image.data=vnFill(); t.needsUpdate=true; }
function vnAt(x,y){ const i=Math.floor(x),j=Math.floor(y); let f=x-i,g=y-j; f*=f*(3-2*f); g*=g*(3-2*g); const a=i&1023,b=i+1&1023,c=(j&1023)*1024,d=(j+1&1023)*1024; return (VNT[c+a]*(1-f)+VNT[c+b]*f)*(1-g)+(VNT[d+a]*(1-f)+VNT[d+b]*f)*g; }
function fbAt(x,y){ let s=0,a=.5; for(let i=0;i<4;i++){ s+=a*vnAt(x,y); x=x*2.03+17.1; y=y*2.03+17.1; a*=.5; } return s; }
// A gust is a front that crosses the valley: which way (xy), how hard (z), how far it has come (w). Behind the front things lean, then come back.
const GLSL_GUST=`uniform vec4 uGust;
float gustAt(vec2 w){ float s=uGust.w-dot(w,uGust.xy)+5.*sin(dot(w,vec2(-uGust.y,uGust.x))*.09); return s<0.?0.:uGust.z*smoothstep(0.,13.,s)*exp(-max(s-13.,0.)*.02)*(.78+.22*sin(w.x*.23+w.y*.19+uTime*1.1)); }`;
// The northern lights: sheets hanging over the valley. Going up a line of sight, each step crosses the sheets a little higher, where they are fainter and another colour.
function makeNoiseTex(){ const N0=256,d=new Uint8Array(N0*N0*4); [[16,1],[16,2],[32,3],[64,4]].forEach(([per,seed],c)=>{ const r=RNG(seed*991),g=new Float32Array(per*per).map(()=>r()),s=N0/per; for(let y=0;y<N0;y++)for(let x=0;x<N0;x++){ const u=x/s,v=y/s,i=u|0,j=v|0,a=u-i,b=v-j,p=a*a*(3-2*a),q=b*b*(3-2*b),i1=(i+1)%per,j1=(j+1)%per; d[(y*N0+x)*4+c]=255*lerp(lerp(g[j*per+i],g[j*per+i1],p),lerp(g[j1*per+i],g[j1*per+i1],p),q); } }); const t=new THREE.DataTexture(d,N0,N0,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearFilter; t.needsUpdate=true; return t; }
const GLSL_AUR=`uniform sampler2D uNz;uniform int uAN;uniform float uAurP;
vec3 aurora(vec3 d,int n,float j){ if(d.y<.015)return vec3(0.); vec3 s=vec3(0.); float T=uTime; 
  for(int i=0;i<40;i++){ if(i>=n)break; float u0=(float(i)+j)/float(n),f=u0*sqrt(u0),wt=1.5*sqrt(u0),h=.95+f*1.6; vec2 q=d.xz*(h/(d.y+.17)); 
    vec4 w=texture2D(uNz,q*.021+vec2(T*.0011,-T*.0008)); vec2 b=q+(w.rg-.5)*7.5; 
    vec4 m=texture2D(uNz,b*.026+vec2(-T*.0016,T*.0007)); float e=1.-abs(m.r-.5)*2.,e2=1.-abs(m.g-.5)*2.; float a=pow(e,26.)*1.25+.7*pow(e2,32.); 
    float gate=smoothstep(.34,.6,texture2D(uNz,q*.021+vec2(T*.0009,.37)).g+.06);
    float ray=texture2D(uNz,b*.33+vec2(T*.006,0.)).b*.7+texture2D(uNz,b*.71-vec2(T*.011,0.)).a*.6; 
    float V=smoothstep(0.,.085,f)*(exp(-f*3.6)*1.25+exp(-f*1.4)*.26)*(1.-smoothstep(.8,1.,f));
    float ripple=.72+.45*sin(b.x*.9+b.y*.7-T*.55); 
    vec3 c=mix(vec3(.1,1.,.42),vec3(.06,.78,.72),smoothstep(.1,.34,f)); c=mix(c,vec3(.46,.24,1.),smoothstep(.26,.62,f)); c=mix(c,vec3(1.,.2,.55),smoothstep(.55,1.,f)*.75); c+=vec3(.95,.12,.42)*(1.-smoothstep(.02,.1,f))*.85*uAurP; 
    s+=c*a*gate*V*(.22+1.5*ray*ray)*ripple*wt; }
  s*=14./float(n)*smoothstep(.015,.2,d.y); float L=max(s.r,max(s.g,s.b)); s*=(1.-exp(-L*1.1))/max(L,.001); L=max(s.r,max(s.g,s.b)); s*=.55+.75*L; float g=dot(s,vec3(.33)); return max(mix(vec3(g),s,1.28),0.); }`;
const GLSL_FOG=`
#ifdef USE_FOG
 { vec3 vd=vWP-cameraPosition; float fd=length(vd); vd/=max(fd,.001);
   float low=exp(-max(vWP.y-1.,0.)*.075);
   float f=1.-exp(-pow(fd*fogDensity,1.35));
#ifdef FARHAZE
   f=min(f,mix(.46,.72,smoothstep(380.,560.,fd))-.26*smoothstep(20.,130.,vWP.y)+uWet*.3);
#endif
   f=max(f, uMist*low*(1.-exp(-fd*.02)));
   if(uMurk>.001) f=max(f, uMurk*mix(.9,1.,low)*(1.-exp(-pow(fd*.036,1.45)))*(.9+.2*vn(vWP.xz*.035+uTime*vec2(.06,.035))));
   float s=pow(max(dot(vd,uSun),0.),6.); vec3 fc=mix(fogColor,uFogSun,s*.7);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,clamp(f,0.,1.)); }
#endif`;
// Soft shadow edges. Same sixteen samples as before, but the graphics card takes them four at a time now, which it had been able to do all along.
{ const K=THREE.ShaderChunk,k='shadowmap_pars_fragment',a=K[k].indexOf('vec2 texelSize',K[k].indexOf('defined( SHADOWMAP_TYPE_PCF_SOFT )')),b=K[k].indexOf('( 1.0 / 9.0 );',a)+14; K[k]=(K[k].slice(0,a)+`vec2 sp=shadowCoord.xy*shadowMapSize+.5,sn=floor(sp),sf=sp-sn,w0=2.-sf,w1=1.+sf,ta=(sn-1.5+1./w0)/shadowMapSize,tb=(sn+.5+sf/w1)/shadowMapSize;
    if(uLow>1.5) shadow=texture(uShd,shadowCoord.xyz); else shadow=(texture(uShd,vec3(ta,shadowCoord.z))*w0.x*w0.y+texture(uShd,vec3(tb.x,ta.y,shadowCoord.z))*w1.x*w0.y+texture(uShd,vec3(ta.x,tb.y,shadowCoord.z))*w0.x*w1.y+texture(uShd,vec3(tb,shadowCoord.z))*w1.x*w1.y)/9.;`+K[k].slice(b)).replace('uniform sampler2D directionalShadowMap','uniform highp sampler2DShadow uShd;\nuniform float uLow;\nuniform sampler2D directionalShadowMap'); }
THREE.Material.prototype.onBeforeCompile=s=>{ s.uniforms.uShd=U.uShd; s.uniforms.uLow=U.uLow; };
// When something turns see-through, some of its dots go missing, at random. On the lower settings there aren't enough dots for that, and you can see every hole. So there they go missing by threes, in order, and leave a mark (gone) next to the color. Then the finish averages every three by three, which comes out smooth.
const GLSL_HOLES='float gone=0.; float holes(){ if(uPx<1e5){ gone=1.; vec2 q=mod(floor(gl_FragCoord.xy),3.); return (3.*mod(q.x+q.y,3.)+mod(q.x+2.*q.y,3.)+.5)/9.; } return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }';
// Thin things, far away. A thread that's narrower than a dot is there in one picture and gone in the next, so it breaks up into dashes, and the dashes crawl. So it doesn't get to be narrower than a dot. It gets dimmer instead, by the same amount.
// r: how thick it is really. d: how many dots it has to have. lit: 0 if it doesn't glow, 1 if it glows by itself, 2 if you can see through it, 3 for a plain colored light, 4 for a wire: nothing to dim, so it goes a little see-through instead. High has enough dots to go around, and never comes in here.
const THIN=([r,d,lit])=>({ vh:`uniform float uPx;varying float vThin;\n#if defined(USE_BATCHING)\n#define THINM (modelMatrix*batchingMatrix)\n#elif defined(USE_INSTANCING)\n#define THINM (modelMatrix*instanceMatrix)\n#else\n#define THINM modelMatrix\n#endif\n`,
  v:`vThin=1.; if(uPx<1e5){ mat4 tM=THINM; float tS=length(tM[0].xyz),tR=${r.toFixed(4)}*tS,tK=max(0.,${(d/2).toFixed(3)}*distance((tM*vec4(transformed,1.)).xyz,cameraPosition)/uPx-tR); transformed+=normalize(normal)*tK/tS; vThin=mix(1.,tR/(tR+tK),.85); }`, fh:'varying float vThin;', f:lit===2?'diffuseColor.a*=vThin;':lit===3?'diffuseColor.rgb*=vThin;':lit===4?'if(vThin<.97&&holes()>vThin) discard;':'', e:lit===1?'totalEmissiveRadiance*=vThin;':'' });
const _mk=new Map(); // everything that comes out the same gets worked out once
function mat(o={},x={}){
  if(x.thin){ const t=THIN(x.thin); x={...x,thin:null,pack:!/modelMatrix|gl_InstanceID|instanceMatrix/.test((x.v||'')+(x.vh||'')),vh:(x.vh||'')+t.vh,v:(x.v||'')+t.v,fh:(x.fh||'')+t.fh,f:(x.f||'')+t.f,e:(x.e||'')+t.e}; }
  const {base,...rest}=o; const K=base||THREE.MeshLambertMaterial; const m=new K({vertexColors:true,...rest}); const hk=[x.vh,x.vn,x.v,x.fh,x.f,x.e,x.l,x.up?1:0,x.sv,x.n].filter((v,i)=>i<8||v).join('\u0001'); if(!_mk.has(hk))_mk.set(hk,'k'+_mk.size); const key=_mk.get(hk); m.hooks=x;
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U,x.uni||{});
    s.vertexShader=s.vertexShader
      .replace('#include <common>',`#include <common>\nvarying vec3 vWP;uniform float uTime,uWind;uniform vec3 uPlayer,uCam;\n#ifdef USE_BATCHING\nattribute vec4 aCol;\n#endif\n${GLSL_GUST}\n${x.vh||''}`)
      .replace('#include <color_vertex>','#if defined(USE_BATCHING)&&defined(USE_COLOR)\nvColor=aCol.rgb*aCol.rgb*(1.+aCol.a*15.);\n#else\n#include <color_vertex>\n#endif')
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${x.vn||''}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\n${x.v||''}`)
      .replace('#include <shadowmap_vertex>',x.sv?x.sv+'\n#include <shadowmap_vertex>':'#include <shadowmap_vertex>')
      .replace('#include <fog_vertex>',`#include <fog_vertex>\nvec4 wp4=vec4(transformed,1.);\n#ifdef USE_BATCHING\nwp4=batchingMatrix*wp4;\n#endif\n#ifdef USE_INSTANCING\nwp4=instanceMatrix*wp4;\n#endif\nvWP=(modelMatrix*wp4).xyz;`);
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>',`#include <common>\nvarying vec3 vWP;uniform float uTime,uCloud,uMist,uNight,uWet,uDeep,uMurk,uAurG,uPx;uniform vec3 uSun,uFogSun;\n${GLSL_NOISE}\n${GLSL_HOL}\n${GLSL_HOLES}\n${x.fh||''}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\n${x.f||''}`)
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\n${x.up?'normal=normalize(vNormal);':''}${x.n||''}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n${x.e||''}`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\nif(uCloud>.004){float cs=vn(vWP.xz*.012+uTime*vec2(.02,.012));cs=smoothstep(.42,.66,cs)*uCloud;reflectedLight.directDiffuse*=1.-cs*.55;}\nif(uAurG>.004){ float aw=vn(vWP.xz*.021+uTime*vec2(.055,-.035)),av=vn(vWP.xz*.033-uTime*vec2(.03,.05)+7.); vec3 up=inverseTransformDirection(normal,viewMatrix); reflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(vec3(.08,.86,.6),vec3(.56,.26,1.),smoothstep(.4,.68,av))*uAurG*(.32+1.15*aw*aw)*(.45+.55*max(up.y,0.)); }\nif(uHol.x>.5&&vWP.x<-96.){ float hm=holM(vWP); if(hm>.002){ reflectedLight.directDiffuse*=1.-hm*mix(.9,.42,uDeep); reflectedLight.indirectDiffuse*=1.-hm*mix(.74,.12,uDeep); vec3 hl=texture2D(uHL,(vWP.xz+vec2(226.,54.))/132.).rgb; reflectedLight.indirectDiffuse+=diffuseColor.rgb*hl*hm*holW(vWP.xz)*(.3+.7*smoothstep(5.,-9.,vWP.y))*1.15; } }\n${x.l||''}`)
      .replace('#include <fog_fragment>',GLSL_FOG+'\nif(gone>.5) gl_FragColor.a*=.96;'); };
  m.customProgramCacheKey=()=>key; return m; }
const WORLD=()=>mat();               // plain vertex-coloured
let MAT_PLAIN, MAT_FLAT, MAT_GLOW;   // filled in by world.js
function mesh(g,m,cast=true,recv=true){ const o=new THREE.Mesh(g,m||MAT_PLAIN); o.castShadow=cast; o.receiveShadow=recv; return o; }
