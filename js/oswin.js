'use strict';
// Oswin. He wants to play the trombone. He doesn't have one, so he builds one.
// What it sounds like is in music/work1.mp3 and the five after it (see songs.js). This is what it looks like.

const SONG_AT=ABIL.find(a=>a.id==='song').skill, hasHorn=()=>S.skill>=SONG_AT||S.st.songs>0, isOswin=f=>!!f.per&&f.per.n==='Oswin';

// Said the first six times you call for the song. The band grows a little every time.
const SONG_SAY=["Oswin finished his trombone. He'd like to show you.","Some people heard about it and came over. One of them has a tuba.","There's a trumpet now. Nobody remembers asking him.","That's a second trumpet. They travel in pairs.","That's a second trombone. It was only a matter of time."];
const SONG_DONE="He got the ending right. He'd like everybody to know.";
const OSWIN_SAY=[()=>hasHorn()?"I have a trombone now. I built it. You may have heard.":"I'm learning the trombone. I don't have a trombone yet.",()=>hasHorn()?"There are seven positions on a trombone. I've found four.":"I'm just doing the breathing."];
const OSWIN_MORE=()=>!hasHorn()?["I can already hold it. Watch. That's where it would go.","I wrote to a man in the city who has one. He wrote back that he's using it.","I'm just doing the breathing.","I'm going to build one. I need some copper, and then I need to find out how a trombone works."]
  :["There are seven positions on a trombone. I've found four.","It used to be the pump out of the old mine. Some days it still thinks so.","My mother says she can hear it from her house. That's all she says.","You have to blow and move your arm. I'm working on doing them on the same day.","I asked if I should get paid for this. Everybody said no at the same time. It was the best they've ever sounded.",
    ...((S.st.songs|0)>5?["I got the ending right. I've been walking around ever since."]:["I know where the ending is. I just don't get there when everybody else does."])];

// ---- the trombone: copper pipe, a tin funnel, and some string --------------
// Its own space: the mouthpiece is at zero, the slide goes out along z, and the funnel sits up on his left.
const HORN={grip:[.05,-.035,.15],hand:[.03,-.035,.12]};
function trombone(){ const CU=0xb8693a,BR=0xc99b42,TN=0xa3adb0,ST=0x6b5136,b=new Build(),s=new Build(),V=p=>new V3(...p);
  const pipe=(B,pts,r,c)=>B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)),pts.length*5,r,7),c), rod=(B,p,q,r,c)=>{ const a=V(p),d=V(q).sub(a),n=d.length(); const g=cyl(r,r,n,7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize())); g.translate((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2); B.add(g,c); };
  const bow=(x,y,z,r,back,n=7)=>[...Array(n)].map((_,i)=>{ const a=-Math.PI/2+Math.PI*i/(n-1); return [x,y+r+Math.sin(a)*r,z+back*Math.cos(a)*r]; });
  b.add(cone(.02,.05,9),BR,M4(0,0,.012,Math.PI/2,0,0)); b.add(cyl(.021,.021,.01,9),BR,M4(0,0,-.012,Math.PI/2,0,0)); rod(b,[0,0,.03],[0,0,.62],.009,TN); rod(b,[.085,-.01,.12],[.085,-.01,.62],.009,TN);
  // round the side of his head, back over the shoulder, up, and forward again to the funnel
  pipe(b,[[.085,-.01,.12],[.088,-.008,.05],[.115,0,-.02],[.175,.004,-.085],[.218,.006,-.15],[.226,.006,-.24],...bow(.226,.006,-.33,.065,-1),[.226,.136,-.24],[.226,.136,-.1],[.226,.136,.05]],.0125,CU);
  { const P=[[.0125,0],[.015,.06],[.021,.12],[.033,.17],[.056,.215],[.088,.248],[.122,.268]],q=[...P,[.126,.27],...P.slice().reverse().map(([r,y])=>[Math.max(.004,r-.006),y+.004])].map(([r,y])=>new THREE.Vector2(r,y)); const g=new THREE.LatheGeometry(q,18); b.add(g,(p,n)=>C(TN).multiplyScalar(.82+.3*clamp(n.y*.5+.5)),M4(.226,.136,.04,Math.PI/2,0,0)); b.add(new THREE.TorusGeometry(.123,.005,5,20),0x7f898c,M4(.226,.136,.309)); }
  rod(b,[.0,0,.05],[.085,-.01,.13],.008,BR); rod(b,[.226,.006,-.2],[.226,.136,-.2],.007,BR); rod(b,[.085,-.01,.14],[.226,.13,.09],.006,ST); // braces, and a stick
  for(const [x,y,z] of [[.226,.136,.045],[.226,.006,-.22],[.088,-.008,.06]]) for(let i=0;i<3;i++) b.add(new THREE.TorusGeometry(.0155,.0045,5,9),i%2?0xd8c9a0:0xc4b184,M4(x,y,z+i*.009)); // string
  rod(s,[0,0,.09],[0,0,.64],.0135,BR); rod(s,[.085,-.01,.16],[.085,-.01,.64],.0135,CU); pipe(s,[[0,0,.635],[0,0,.65],[.006,-.001,.672],[.0425,-.005,.69],[.079,-.009,.672],[.085,-.01,.65],[.085,-.01,.635]],.0135,BR); rod(s,[-.012,.001,.12],[.095,-.011,.17],.0085,ST); s.add(ball(.017,1),0xb5452f,M4(.0425,-.005,.705));
  const g=new THREE.Group(),sl=mesh(s.done()); g.add(mesh(b.done()),sl); g.slide=sl; return g; }
// One for playing and one for his back, and a rope to hang it from.
function giveHorn(f){ const P=f.P,A=trombone(),K=trombone(); A.position.set(0,.848,.205); P.torso.add(A); K.rotation.order='ZXY'; K.rotation.set(-Math.PI/2+.06,0,.3); K.position.set(-.13,.4,-.215); P.torso.add(K);
  const R=[[-.09,.17,.11],[.03,.234,.16],[.12,.228,.158],[.26,.25,.174],[.4,.28,.19],[.5,.288,.186],[.58,.255,.162],[.64,.19,.135],[.7,.13,.11]],at=y=>{ let k=0; while(k<R.length-2&&y>R[k+1][0])k++; const t=clamp((y-R[k][0])/(R[k+1][0]-R[k][0])); return [lerp(R[k][1],R[k+1][1],t),lerp(R[k][2],R[k+1][2],t)]; };
  const pts=[...Array(22)].map((_,i)=>{ const a=i/22*TAU,y=.36+.3*Math.sin(a),[rx,rz]=at(y); return new V3((rx+.012)*Math.sin(a),y,(rz+.014)*Math.cos(a)); }); const rope=mesh(new Build().add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),66,.011,6,true),0x8d7748).done()); P.torso.add(rope); f.horn={A,K,rope,e:0,tilt:0,beat:-9}; }

// ---- playing it ----------------------------------------------------------
// p: seconds into the piece. The body goes with the beat. The arm does what it can.
const SLIDE=[0,.13,.05,.2,.02,.16,.09,.21,.06,.18,.0,.11]; const _g=new V3(),_hx=new THREE.Euler();
function hornPose(P,st,dt){ const k=1-Math.exp(-14*dt),kf=1-Math.exp(-26*dt),h=st.h,b=(st.p-.55)/SONGS.BEAT,i=Math.floor(b),q=b-i,on=b>-.75,end=b>=20,last=end&&b<(st.n===6?23.1:21.3),done=end&&!last&&!(st.late&&b>st.late&&b<st.late+.7); const dip=on&&!end?.5+.5*Math.cos(q*TAU):0;
  P.wk=0; P.wrist.rotation.x=0; P.torso.scale.set(1+.02*dip,1,1+.05*dip); setR(P.hips,0,Math.sin(b*Math.PI/2)*.07*(end?0:1),0,k); P.hips.position.x*=1-k;
  setR(P.lL,-.09-.1*dip,0,-.1,k);setR(P.lR,-.05-.1*dip,0,.1,k);setR(P.kL,.16+.2*dip,0,0,k);setR(P.kR,.1+.2*dip,0,0,k); P.hips.position.y=damp(P.hips.position.y,.915-.035*dip,20,dt); for(const [l,n,t] of [[P.lL,P.kL,P.tL],[P.lR,P.kR,P.tR]]) t.rotation.x+=(clamp(-(l.rotation.x+n.rotation.x),-.7,.7)-(t===P.tR&&!end?.22*(1-dip):0)-t.rotation.x)*Math.min(1,k*1.5);
  setR(P.torso,last?-.2:done?.04:-.05-.05*dip,0,end?0:Math.sin(b*Math.PI)*.05,k); setR(P.head,last?-.1:done?.12:0,done?Math.sin(st.p*1.3)*.5:0,0,k);
  h.tilt=damp(h.tilt,last?-.42:done?.75:.1-(on?.17*Math.exp(-4*q):0),last||done?7:16,dt); h.e=damp(h.e,done?0:last?.03+.012*Math.sin(st.p*34):SLIDE[((i%12)+12)%12]*(q<.5||i%3?1:.5),19,dt);
  const A=h.A; A.position.y=.848-(done?.17:0)*clamp(h.tilt*1.4); A.rotation.set(h.tilt-P.head.rotation.x*.3,0,0); A.slide.position.z=h.e; _hx.copy(A.rotation);
  const to=(v,e)=>_g.set(v[0],v[1],v[2]+e).applyEuler(_hx).add(A.position); to(HORN.grip,0); reachArm(P,1,_g.x,_g.y,_g.z,1,-1,.05,kf); to(HORN.hand,h.e); reachArm(P,-1,_g.x,_g.y,_g.z,-1,-.9,0,kf); }
const LATE={1:21.5,2:22.3,3:21.85,4:22.6,5:21.3}; // when he comes in after everybody has stopped
// Returns what he's doing, if it's this.
function stepOswin(f,dt){ const own=hasHorn(); if(own&&!f.horn)giveHorn(f); const h=f.horn; if(!h)return null; const B=SONGS.piece(),p=B?SONGS.pos():-1; let play=null;
  if(f.toot!==undefined){ f.toot+=dt; if(f.toot>1)f.toot=undefined; } if(f.tune!==undefined){ f.tune+=dt; if(f.tune>4)f.tune=undefined; }
  if(own&&B&&f.P.root.visible){ play={mode:'horn',p,n:B,h,late:LATE[B]}; const d=hyp(PL.x-f.x,PL.z-f.z); f.go=null; f.t=Math.max(f.t,1.2); if(d<45)f.ry+=angDiff(f.ry,Math.atan2(PL.x-f.x,PL.z-f.z))*Math.min(1,dt*4);
    const b=Math.floor((p-.55)/SONGS.BEAT); if(b!==h.beat){ h.beat=b; if(b>=0&&b<=20&&d<28&&(b%2===0||B>2)){ const a=f.ry,s=f.P.o.size||1,L0=.226*s,F=.62*s; UI.float(f.x+Math.sin(a)*F+Math.cos(a)*L0,f.P.root.position.y+2.02*s,f.z+Math.cos(a)*F-Math.sin(a)*L0,b%4?'\u266a':'\u266b','coin'); } } }
  else if(own&&f.tune!==undefined&&f.P.root.visible){ play={mode:'horn',p:.55+f.tune,n:0,h}; f.go=null; }
  else if(own&&f.toot!==undefined&&f.P.root.visible){ play={mode:'horn',p:f.toot<.62?.02+Math.max(0,f.toot)*.7:.5,n:0,h}; f.go=null; }
  h.A.visible=own&&!!play; h.K.visible=h.rope.visible=own&&!play; if(own&&play)h.rope.visible=true; return play; }
