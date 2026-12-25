import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,camPath,ss,clamp,lerp,rnd} from '/core.js';
// One planetary gear set on the x axis (engine on the left). Teeth: sun 18, planet 9, ring 36 -> ring held = exactly 3:1, carrier held = ring at -1/2
const NS=18,NP=9,NR=36,m0=.0556,RS=.5,RP=.25,RR=1.0,RC=.75,TAU=Math.PI*2,GW=.34;
const inv=a=>Math.tan(a)-a,A0=20*Math.PI/180;
function gearPts(N,tip,root,slim=.94){const rp=N*m0/2,rb=rp*Math.cos(A0),half=r=>(Math.PI/(2*N)+inv(A0)-inv(Math.acos(Math.min(1,rb/Math.max(r,rb)))))*slim,P=[];
  for(let k=0;k<N;k++){const c=k/N*TAU,L=[];for(let j=0;j<=6;j++){const r=lerp(root,tip,j/6);L.push([r,Math.max(.12/N,half(r))])}L.forEach(([r,h])=>P.push([r,c-h]));L.reverse().forEach(([r,h])=>P.push([r,c+h]))}
  return P.map(([r,a])=>new THREE.Vector2(r*Math.cos(a),r*Math.sin(a)))}
const ex=(s,d,b=.008)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:40});g.translate(0,0,-(d-2*b)/2);g.rotateY(Math.PI/2);return g};
const annulus=(r0,r1)=>{const s=new THREE.Shape();s.absarc(0,0,r1,0,TAU);const h=new THREE.Path();h.absarc(0,0,r0,0,TAU,true);s.holes.push(h);return s};
const lathe=(P,seg=72)=>{const g=new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(q[1],q[0])),seg);g.rotateZ(-Math.PI/2);return g}; // [x, radius]
const at=(a,r,x=0)=>V(x,r*Math.sin(a),-r*Math.cos(a));
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron();S.sc.environmentIntensity=.42;
  const TA=T[1]-.95,cw=(w,n=0)=>D.C.filter(c=>c[2].toLowerCase().includes(w))[n][0];
  const mt=(c,mm=.55,r=.38)=>new THREE.MeshStandardMaterial({color:c,metalness:mm,roughness:r,emissive:c,emissiveIntensity:0});
  const mSun=mt(0xf0a51e),mPl=mt(0x6fa9d8,.7,.32),mRing=mt(0xc8432c),mCar=mt(0x2fae74,.4,.45),mBand=mt(0x9aa4b0,.8,.35),mark=M.glow(0xffffff,.95);
  const gy=-2.2,fl=mesh(sc,new THREE.CircleGeometry(60,64),new THREE.MeshStandardMaterial({color:0x0b141f,metalness:0,roughness:1}),0,gy-.02,0);fl.rotation.x=-Math.PI/2;
  const gr=new THREE.GridHelper(90,90,0x1f5f86,0x12324a);gr.position.y=gy;gr.material.transparent=true;gr.material.opacity=.42;sc.add(gr);
  // ---- gears
  const G=new THREE.Group();sc.add(G);
  const sun=new THREE.Group();G.add(sun);{const s=new THREE.Shape(gearPts(NS,RS+.92*m0,RS-1.15*m0));mesh(sun,ex(s,GW+.06),mSun);const f=mesh(sun,ex(annulus(.17,.30),GW+.1,.01),M.dark());cyl(sun,.15,3.2,steel,-1.55,0,0,'x');mesh(sun,new THREE.BoxGeometry(.012,.15,.07),mark).position.copy(at(0,.385,GW/2+.04)).setX(GW/2+.036);sun.children[sun.children.length-1].rotation.x=Math.PI/2}
  const ring=new THREE.Group();G.add(ring);{const s=new THREE.Shape();s.absarc(0,0,1.2,0,TAU);s.holes.push(new THREE.Path(gearPts(NR,RR+1.15*m0,RR-.92*m0,1.04).reverse()));mesh(ring,ex(s,GW),mRing);
    for(let k=0;k<3;k++){const q=mesh(ring,new THREE.BoxGeometry(.012,.09,.05),mark),a=k*TAU/3;q.position.copy(at(a,1.13,GW/2+.004));q.rotation.x=a+Math.PI/2}}
  const dg=lathe([[-GW/2,1.2],[-1.42,1.2],[-1.42,.24],[-1.36,.24],[-1.36,1.13],[-GW/2,1.13]]),drumX=xray(0xff6a4a,.75,.04),drumS=mRing.clone();drumS.side=THREE.DoubleSide;const drum=mesh(ring,dg,drumX),drumB=mesh(ring,lathe([[-GW/2,1.2],[-.62,1.2],[-.62,1.13],[-GW/2,1.13]]),drumS);
  const car=new THREE.Group();G.add(car);const plan=[];
  for(let j=0;j<3;j++){const p=new THREE.Group();G.add(p);const s=new THREE.Shape(gearPts(NP,RP+.92*m0,RP-1.15*m0)),h=new THREE.Path();h.absarc(0,0,.085,0,TAU,true);s.holes.push(h);mesh(p,ex(s,GW),mPl);mesh(p,new THREE.BoxGeometry(.012,.07,.045),mark,GW/2+.006,0,-.15).rotation.x=Math.PI/2;plan.push(p);cyl(car,.075,GW+.34,steel,.05,Math.sin(j*TAU/3)*RC,-Math.cos(j*TAU/3)*RC,'x')}
  {// carrier: three-armed frame in front of the planets, joined to the output shaft
    const s=new THREE.Shape(),n=90;for(let k=0;k<=n;k++){const a=k/n*TAU,c=Math.max(0,Math.cos(a*1.5)**2),r=.2+.66*c**5;const d=Math.abs(((a*3/TAU+.5)%1)-.5)*TAU/3;const rr=Math.max(.19,d<.16?.86-.35*(d/.16)**4:lerp(.51,.19,clamp((d-.16)/.25)));k?s.lineTo(rr*Math.cos(a),rr*Math.sin(a)):s.moveTo(rr,0)}
    const g=ex(s,.07,.012);g.translate(GW/2+.10,0,0);mesh(car,g,mCar);for(let j=0;j<3;j++){const a=j*TAU/3;cyl(car,.1,.05,steel,GW/2+.15,Math.sin(a)*RC,-Math.cos(a)*RC,'x')}}
  const outS=cyl(car,.12,2.4,M.steel(),1.42,0,0,'x'),outX=cyl(car,.12,2.4,xray(0x8fe8b8,.9,.05),1.42,0,0,'x');
  const cdrum=new THREE.Group();car.add(cdrum);cyl(cdrum,.36,.3,mCar,.72,0,0,'x');mesh(cdrum,new THREE.BoxGeometry(.2,.02,.05),mark,.72,.362,0);
  // ---- brake bands (open rings that close on their drum)
  const band=(r,w,x)=>{const g=new THREE.Group();g.position.x=x;G.add(g);const s=new THREE.Shape(),g0=.13/r;s.absarc(0,0,r+.055,g0,TAU-g0,false);s.absarc(0,0,r,TAU-g0,g0,true);const mm=mBand.clone();const b=mesh(g,ex(s,w,.004),mm);const li=new THREE.Shape();li.absarc(0,0,r+.0,g0,TAU-g0,false);li.absarc(0,0,r-.018,TAU-g0,g0,true);mesh(g,ex(li,w-.02,0),M.matte(0x7a4a2a));
    const lugs=[-1,1].map(q=>{const l=box(g,w*.8,.1,.13,mm,0,0,0);l.position.copy(at(q*(g0+.03),r+.11));l.rotation.x=q*g0;return l});g.rotation.x=Math.PI;const pin=cyl(g,.04,.62,steel,0,0,0,'y');pin.position.copy(at(0,r+.13));
    return {g,mm,set(u){g.scale.set(1,lerp(1.075,1,u),lerp(1.075,1,u));mm.emissive.set(0xff5a14);mm.emissiveIntensity=.55*u}}};
  const b1=band(1.218,.3,-.42),b2=band(.378,.2,.72);
  // ---- clutch: friction plates turn with the sun shaft, steel plates with the ring drum
  const fr=[],st=[],mF=mt(0xa8683a,0,.8),mSt=mt(0x9fb0c0,.85,.3);for(let k=0;k<4;k++){const a=mesh(sun,ex(annulus(.36,.98),.035,.004),mF);const s=new THREE.Shape(),h=new THREE.Path();for(let i=0;i<30;i++)for(const[u,q]of[[0,1.05],[.5,1.05],[.5,1.115],[1,1.115]]){const a=(i+u)/30*TAU;i+u?s.lineTo(q*Math.cos(a),q*Math.sin(a)):s.moveTo(q,0)}h.absarc(0,0,.5,0,TAU,true);s.holes.push(h);const b=mesh(ring,ex(s,.035,.004),mSt);for(let j=0;j<8;j++){const q=mesh(a,new THREE.BoxGeometry(.04,.02,.42),M.matte(0x5e3618));q.position.copy(at(j*TAU/8,.7));q.rotation.x=j*TAU/8}fr.push(a);st.push(b)}
  cyl(sun,.36,.72,dark,-.72,0,0,'x');const pist=mesh(ring,ex(annulus(.3,1.08),.09,.01),mt(0xcfd6de,.8,.3));
  const NO=260,op=new Float32Array(NO*3),og=new THREE.BufferGeometry();og.setAttribute('position',new THREE.BufferAttribute(op,3));const oil=new THREE.Points(og,new THREE.PointsMaterial({color:new THREE.Color(0xffa52a).multiplyScalar(1.5),size:.075,map:dot,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));oil.frustumCulled=false;G.add(oil);const os=[...Array(NO)].map(()=>[rnd(),rnd()*TAU,rnd(),rnd()]);
  // ---- torque converter (blue) between engine and shaft
  const tc=new THREE.Group();G.add(tc);const tx=xray(0x58b8ff,.8,.04);mesh(tc,lathe([[-3.05,.2],[-3.05,.9],[-2.98,1.2],[-2.8,1.36],[-2.55,1.4],[-2.3,1.36],[-2.1,1.18],[-2.02,.9],[-2.02,.25]]),tx);for(let k=0;k<22;k++){const a=k/22*TAU,b=mesh(tc,new THREE.TorusGeometry(.3,.016,6,18,Math.PI*1.9),mt(0x3b7fc0,.6,.4));b.position.copy(at(a,.92,-2.55));b.rotation.set(a+Math.PI/2,0,0);b.scale.set(1.25,1,1)}cyl(tc,.22,.5,steel,-3.2,0,0,'x');
  // ---- case
  const sh=new Shell(G,V(1,0,0),{k:.6,base:.016}),al=()=>new THREE.MeshStandardMaterial({color:0x8f9aa6,metalness:.75,roughness:.42});
  sh.add(lathe([[-3.3,.5],[-3.3,1.86],[-3.18,1.86],[-3.18,1.72],[-2.1,1.62],[-1.85,1.5],[.55,1.48],[.62,1.62],[.74,1.62],[.8,1.4],[1.15,.95],[1.6,.62],[2.7,.42],[2.75,.5],[2.9,.5],[2.9,.16]],64),al());
  sh.add(new THREE.BoxGeometry(2.5,.5,1.7),new THREE.MeshStandardMaterial({color:0x2b333d,metalness:.6,roughness:.45})).position.set(-.65,-1.55,0);
  for(let k=0;k<14;k++){const a=k/14*TAU;const g=sh.add(new THREE.CylinderGeometry(.06,.06,.12,6).rotateZ(Math.PI/2),M.dark(),false);g.position.copy(at(a,1.76,-3.1));g.children[1].visible=false;if(k<10){const r=sh.add(new THREE.BoxGeometry(2.2,.1,.06),al(),false);const b=-.6+k/9*(Math.PI+1.2);r.position.copy(at(b,1.52,-.65));r.rotation.x=b-Math.PI/2+Math.PI/2+Math.PI/2;r.children[1].visible=false}}
  // ---- the car around it: 1 m = 5.8 units, nose to the left
  const CA=new THREE.Group();sc.add(CA);const cx=xray(0x4fd8ff,.7,.012);
  const side=(P,w,y=0)=>{const s=new THREE.Shape();s.moveTo(...P[0]);s.splineThru(P.slice(1).map(q=>new THREE.Vector2(...q)));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-1,bevelEnabled:true,bevelSize:.45,bevelThickness:.5,bevelSegments:4,curveSegments:30});g.translate(0,0,-(w-1)/2);return g};
  const lower=side([[-9.9,-.7],[-10.1,.6],[-9.6,1.7],[-6,2.4],[-3.2,2.7],[4,2.9],[12,2.9],[15,2.7],[15.6,1.6],[15.4,-.3],[14.4,-.9],[2,-1.1],[-9,-1.0]],9.6);mesh(CA,lower,cx);
  const top=side([[-3.2,2.8],[-.6,4.7],[1.4,5.6],[5,5.9],[8.6,5.5],[11.6,3.9],[13,2.9],[5,2.8]],7.6);mesh(CA,top,cx);
  for(const g of[lower,top]){CA.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,40),new THREE.LineBasicMaterial({color:0x4fd8ff,transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false})))}
  const wh=[];for(const x of[-5.7,10])for(const z of[-4.4,4.4]){const w=new THREE.Group();w.position.set(x,-.3,z);CA.add(w);mesh(w,new THREE.TorusGeometry(1.5,.4,14,48),new THREE.MeshStandardMaterial({color:0x1b2129,metalness:.1,roughness:.7}));for(let k=0;k<5;k++){const s=box(w,.22,1.25,.16,steel,0,0,0);s.position.set(Math.sin(k*TAU/5)*.65,Math.cos(k*TAU/5)*.65,0);s.rotation.z=-k*TAU/5}cyl(w,.3,.3,dark,0,0,0,'z');wh.push(w)}
  const prop=cyl(CA,.17,7.0,mCar,6.3,-.05,0,'x'),ax=cyl(CA,.13,8.6,steel,10,-.3,0,'z');mesh(CA,new THREE.SphereGeometry(.62,24,18),iron,10,-.2,0);
  {const e=new THREE.Group();CA.add(e);const g=new THREE.BoxGeometry(3.4,2.7,2.6);mesh(e,g,xray(0xffa050,.7,.05),-5.2,.3,0);for(let k=0;k<4;k++)cyl(e,.36,.5,steel,-6.4+k*.8,.9,0,'y');cyl(e,.16,3.2,dark,-5.2,-.55,0,'x')}
  // ---- direction arrows
  const arrow=(r,x,c,dir,span=1.5,a0=-.75-Math.PI/2)=>{const g=new THREE.Group();G.add(g);const mm=M.glow(c,1.15);mm.transparent=true;const p=[];for(let k=0;k<=30;k++)p.push(at(a0+Math.PI*0+span*k/30,r,x));if(dir<0)p.reverse();tube(g,p,.028,mm,60);const n=p.length-1,q=mesh(g,new THREE.ConeGeometry(.085,.2,20),mm);const d=p[n].clone().sub(p[n-1]).normalize();q.position.copy(p[n]).addScaledVector(d,.08);q.quaternion.setFromUnitVectors(V(0,1,0),d);g.mm=mm;return g};
  const aS=arrow(.32,.62,0xffc23a,1,3.6,-2.2),aO=arrow(.64,.34,0x4dffa0,1,1.5,Math.PI/2+.3),aR=arrow(1.1,.3,0xffd0c0,-1,1.5,Math.PI/2-.75);
  // ---- speeds in turns per second: sun, carrier. The ring follows from the teeth.
  const hold=cw('and it freezes'),lock=T[6]+.15,K=[[0,.5,1/6],[TA-.02,.5,1/6],[TA,.3,0],[T[2],.36,0],[hold-.1,.36,0],[hold+.3,.6,.2],[lock,.6,.2],[lock+.9,.2,.2],[lock+2,.36,.36],[T[7]-.02,.36,.36],[T[7],.44,.44*.4],[T[7]+.7,.46,0],[T[8]-.02,.46,0],[T[8],.4,.4],[D.end+1,.6,.6]];
  const dt=1/240,TB=[[0,0]];{let i=0;for(let n=1;n<(D.end+1)/dt;n++){const t=n*dt;while(i<K.length-2&&t>=K[i+1][0])i++;const u=ss(K[i][0],K[i+1][0],t),l=TB[n-1];TB.push([l[0]+dt*TAU*lerp(K[i][1],K[i+1][1],u),l[1]+dt*TAU*lerp(K[i][2],K[i+1][2],u)])}}
  const ang=t=>{const x=clamp(t/dt,0,TB.length-2),n=Math.floor(x),u=x-n;return[lerp(TB[n][0],TB[n+1][0],u),lerp(TB[n][1],TB[n+1][1],u)]};
  const pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t));window.ang=ang;
  const tO=T[5]+1.0,sq=lock-.15;
  const update=(t)=>{
    const [ts,tc0]=ang(t),ph=tc0;sun.rotation.x=ts;tc.rotation.x=ts;car.rotation.x=ph;
    plan.forEach((p,j)=>{const f=ph+j*TAU/3;p.position.copy(at(f,RC));p.rotation.x=f+Math.PI-Math.PI/NP+NS/NP*(f-ts)});
    ring.rotation.x=ph+(Math.PI*NP-Math.PI+NS*(ph-ts))/NR;
    const hook=t<TA,face=t>T[3]+9e9,carS=t>T[8]-.05;
    // bands and clutch
    const u1=hook?1:ss(hold-.45,hold+.25,t)*(1-ss(T[5]+.3,T[5]+1.0,t)),u2=ss(T[7]+.1,T[7]+.7,t)*(1-ss(T[8]-.05,T[8],t));b1.set(u1);b2.set(u2);b2.g.visible=cdrum.visible=t>T[7]-.05&&!carS;
    const cl=ss(tO+.7,sq,t)*(1-ss(T[7]-.02,T[7],t))+(carS?1:0),gap=lerp(.052,.0365,1),g2=lerp(.082,.0375,cl),x0=-.44;for(let k=0;k<4;k++){st[k].position.x=x0-(2*k)*g2;fr[k].position.x=x0-(2*k+1)*g2}pist.position.x=x0-8*g2-.03;
    const plOn=!hook&&(t>T[4]-9||1);mF.emissive.set(0xff7a1f);mF.emissiveIntensity=.5*pulse(sq-.3,T[6]+1.6,t);
    const oo=pulse(tO,T[6]+.8,t);oil.visible=oo>.01;if(oil.visible){const xp=pist.position.x-.05;os.forEach((q,i)=>{const u=clamp((t-tO)*1.1-q[3]*.9),r=lerp(.17,.34+.7*q[0],ss(.4,1,u)),a=q[1]+t*.6;const x=u<.4?lerp(-2.0,-1.38,u/.4):lerp(-1.36,Math.max(-1.35,xp),q[2]);op[i*3]=x;op[i*3+1]=r*Math.sin(a);op[i*3+2]=-r*Math.cos(a)});og.attributes.position.needsUpdate=true;oil.material.opacity=oo*.85}
    // shell
    const end=carS;if(hook)sh.set(-9+0),sh.set(9);else if(t<T[2])sh.set(lerp(-3.6,3.2,ss(TA+.3,T[1]+.5,t)));else sh.set(9);sh.strength(hook?.35:t<T[2]?.75:carS?.5:.22);
    CA.visible=carS;const inC=t>T[5]-.05&&t<T[6]+.05,eng=t>T[2]-.05&&t<cw('the sun')-.1;
    drumB.visible=!inC;drumX.uniforms.k.value=inC?.5:.3;outS.visible=eng||carS||t<T[1]+3||false;outX.visible=!outS.visible;tx.uniforms.k.value=eng?.8:.45;tc.visible=t<T[3]||inC||carS;
    fr.concat(st).forEach(o=>o.visible=true);
    // highlights: names on line 2, choice on line 3
    const wS=cw('one sun gear'),wP=cw('planets around'),wR=cw('and a ring'),c0=cw('which part');
    mSun.emissiveIntensity=.03+.35*pulse(wS,wP,t)+.3*pulse(T[2]+.1,T[2]+1.6,t)+.28*pulse(c0,c0+.45,t,.12);mPl.emissiveIntensity=.03+.4*pulse(wP,wR,t);mRing.emissiveIntensity=.06+.45*pulse(wR,T[2],t)+.35*pulse(c0+.8,c0+1.35,t,.12)+.12*u1;mCar.emissiveIntensity=.05+.4*pulse(c0+.4,c0+.85,t,.12)+.3*u2;drumS.emissiveIntensity=mRing.emissiveIntensity*.5;
    // arrows
    const s1=pulse(T[4]+.3,T[5]-.1,t),s2=pulse(T[6]+1.0,T[7]-.05,t),s3=pulse(T[7]+.6,T[8]-.05,t);aS.visible=s1+s2+s3>.01;aS.mm.opacity=Math.min(1,s1+s2+s3);aS.rotation.x=ts;aO.visible=s1+s2>.01;aO.mm.opacity=s1+s2;aO.rotation.x=ph-(s1>0?ang(T[4]+1.6)[1]:ang(T[6]+2.4)[1]);aR.visible=s3>.01;aR.mm.opacity=s3;aR.rotation.x=.35-.5*(ts-ang(T[7]+.6)[0]);
    wh.forEach(w=>w.rotation.z=ph/2.2*1);prop.rotation.x=ph;
    S.sc.fog.near=carS?50:13;S.sc.fog.far=carS?130:34;gr.material.opacity=carS?.3:.42;
    // camera
    if(hook)camPath(cam,[[0,V(3.0,1.5,1.7),V(.05,.42,-.05),34],[TA+.3,V(5.6,1.2,2.0),V(0,-.06,0),36,3.8]],t,.05);
    else if(t<T[2]-.05)camPath(cam,[[0,V(9.6,4.2,10.6),V(-.25,-.3,0),38],[T[1]+.75,V(6.7,1.7,2.6),V(0,-.12,0),34,1.2]],t,.05);
    else if(t<T[3]-.05)t<cw('the sun')-.1?camPath(cam,[[0,V(-7.2,2.3,4.4),V(-1.7,-.05,0),36],[T[2]+1.2,V(-6.2,2.3,5.4),V(-1.1,-.05,0),36,1.2]],t,.05):camPath(cam,[[0,V(5.2,1.3,2.5),V(0,-.05,0),32],[T[3],V(6.9,1.2,1.6),V(0,-.12,0),34,3.2]],t,.05);
    else if(t<T[4]-.05)camPath(cam,[[0,V(3.6,2.7,6.4),V(-.15,-.1,0),34],[T[4],V(3.1,2.0,5.0),V(-.2,0,.15),34,2.2]],t,.04);
    else if(t<T[5]-.05)camPath(cam,[[0,V(7.0,.6,-1.6),V(0,-.14,0),34],[T[4]+2.6,V(6.9,1.5,1.9),V(0,-.14,0),33,1.8]],t,.05);
    else if(t<T[6]-.05)camPath(cam,[[0,V(3.4,2.4,5.4),V(-.4,-.05,0),36],[T[5]+1.0,V(-2.9,1.6,5.6),V(-.85,-.05,0),32,.9],[T[6],V(-1.9,1.2,4.9),V(-.80,-.05,0),30,2.0]],t,.03);
    else if(t<T[7]-.05)camPath(cam,[[0,V(1.9,1.9,6.2),V(-.4,-.1,0),36],[T[6]+2.0,V(6.4,2.2,2.6),V(0,-.12,0),34,1.7]],t,.05);
    else if(t<T[8]-.05)camPath(cam,[[0,V(5.2,2.6,4.6),V(.2,-.1,0),34],[T[7]+2.7,V(7.0,.9,-1.8),V(0,-.12,0),34,1.9]],t,.05);
    else camPath(cam,[[0,V(7.5,4.2,11),V(-.2,0,0),38],[T[8]+2.4,V(-35,21,39),V(2.4,.2,0),42,1.9],[D.end+.5,V(-43,13,31),V(2.4,.4,0),38,3.4]],t,.0)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.28,t)*(1-ss(b-.22,b,t)),[ts,tc0]=ang(t),wS=cw('one sun gear'),wP=cw('planets around'),wR=cw('and a ring'),c0=cw('which part');
    o.head('THEY NEVER\nLET GO',k(-.4,TA),['#fff','#ffb43a'],290,150);
    o.label(at(1.2,.4,.2),'SUN',-250,-560,k(wS+.15,wP-.0),'#ffc23a');o.label(at(tc0+TAU/3,RC,.2),'PLANETS',150,-440,k(wP+.05,wR-.0),'#8cc8ff');o.label(at(2.2,1.12,.2),'RING',150,-330,k(wR+.1,T[2]-.1),'#ff7a5a');
    o.label(V(-1.75,.15,0),'FROM THE ENGINE',60,-420,k(T[2]+.15,T[2]+1.45),'#ffc23a');o.head('WHICH ONE\nDO YOU STOP?',k(c0-.1,T[3]-.05),['#fff','#ffb43a'],270,125);
    o.head('RING: STOPPED',k(hold,T[4]-.05),'#ff7a5a',290,130);o.label(V(-.42,.9,.95),'BAND',240,-330,k(T[3]+.3,T[4]-.1),'#ffb43a');
    const z1=ang(hold),i1=(ts-z1[0])/TAU,i2=(tc0-z1[1])/TAU;o.head(`ENGINE ${Math.max(0,i1).toFixed(1)} TURNS\nOUT ${Math.max(0,i2).toFixed(1)} TURNS`,k(T[4]+.1,T[5]-.02),['#ffc23a','#4dffa0'],270,118);
    o.label(V(-.75,.55,.8),'CLUTCH PLATES',0,-260,k(T[5]+1.5,T[6]-.1),'#7fe3ff');o.label(V(-1.7,.15,.05),'OIL',-90,330,k(tO+.4,T[6]-.1),'#ffb43a');
    const z2=ang(lock+2),j1=(ts-z2[0])/TAU,j2=(tc0-z2[1])/TAU;o.head('LOCKED\nTOGETHER',k(T[6]+.2,lock+1.95),['#fff','#7fe3ff'],270,140);o.head(`ENGINE ${Math.max(0,j1).toFixed(1)} TURNS\nOUT ${Math.max(0,j2).toFixed(1)} TURNS`,k(lock+2,T[7]-.05),['#ffc23a','#4dffa0'],270,118);
    o.label(V(.72,.36,.1),'FRAME: STOPPED',-60,-520,k(T[7]+.4,T[7]+2.2),'#4dffa0');o.head('REVERSE',k(cw("that's reverse")-.1,T[8]-.05),'#ff7a5a',290,165);
    o.head('SAME GEARS',k(T[8]+.2,T[9]-.05),'#fff',300,150);o.head('AUTOMATIC\nOR MANUAL?',k(T[9]+.05,D.end+1),['#ffb43a','#7fe3ff'],290,150)};
  return {update,over}};
