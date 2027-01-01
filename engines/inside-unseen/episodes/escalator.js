import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,person,camPath,ss,clamp,lerp} from '/core.js';
const P=.405,RISE=3.0,A=Math.PI/6,HW=.5,OFF=.36; // step pitch, height, slope, half width, half distance between upper and return run
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron();S.sc.fog.near=30;S.sc.fog.far=70;
  // centre line: flat, curve, slope, curve, flat -> offset both ways and joined by half circles = one closed loop
  const Rb=1.5,cl=[];const flat=1.55,DIP=.21,ER=OFF-DIP/2,push=(x,y,a)=>cl.push([x,y,a]);const cx=Rb*Math.sin(A),cyy=Rb*(1-Math.cos(A)),sl=(RISE-2*cyy)/Math.sin(A);
  for(let k=0;k<=20;k++)push(-flat+flat*k/20,0,0);for(let k=1;k<=20;k++){const a=A*k/20;push(Rb*Math.sin(a),Rb*(1-Math.cos(a)),a)}
  for(let k=1;k<=60;k++)push(cx+sl*Math.cos(A)*k/60,cyy+sl*Math.sin(A)*k/60,A);const ex=cx+sl*Math.cos(A),ey=cyy+sl*Math.sin(A);
  for(let k=1;k<=20;k++){const a=A*(1-k/20);push(ex+Rb*(Math.sin(A)-Math.sin(a)),ey+Rb*(Math.cos(a)-Math.cos(A)),a)}const tx=ex+cx;for(let k=1;k<=20;k++)push(tx+flat*k/20,RISE,0);
  const off=(q,s)=>[q[0]-Math.sin(q[2])*s,q[1]+Math.cos(q[2])*s];const loop=[];
  const X1=tx+flat,X0=-flat,cT=X1-1.02,cB=X0+1.02;cl.forEach(q=>{const o=off(q,OFF);loop.push([o[0],o[1]-DIP*(ss(cT+.4,X1-.04,o[0])+1-ss(X0+.04,cB-.12,o[0])),0])});for(let k=1;k<24;k++){const u=k/24,a=Math.PI/2-u*Math.PI;loop.push([X1+ER*Math.cos(a),RISE-DIP/2+ER*Math.sin(a),-Math.PI*u])}
  [...cl].reverse().forEach(q=>loop.push([...off(q,-OFF),-Math.PI]));for(let k=1;k<24;k++){const u=k/24,a=-Math.PI/2-u*Math.PI;loop.push([X0+ER*Math.cos(a),-DIP/2+ER*Math.sin(a),-Math.PI-Math.PI*u])}loop.push([...loop[0].slice(0,2),-2*Math.PI]);
  const len=[0];for(let i=1;i<loop.length;i++)len.push(len[i-1]+Math.hypot(loop[i][0]-loop[i-1][0],loop[i][1]-loop[i-1][1]));const LT=len[len.length-1],NS=Math.round(LT/P),pit=LT/NS;
  const at=(s)=>{s=((s%LT)+LT)%LT;let a=0,b=len.length-1;while(b-a>1){const m=(a+b)>>1;len[m]<=s?a=m:b=m}const u=(s-len[a])/(len[b]-len[a]||1);return [0,1,2].map(k=>lerp(loop[a][k],loop[b][k],u))};
  // step: grooved tread, curved riser, chain axle at the origin, trailer wheels low at the front
  const TY=.075,tx0=-.36,tx1=.045,merge=(gs)=>{const pos=[],nor=[];gs.forEach(g=>{g=g.index?g.toNonIndexed():g;pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)});const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return o};
  const gb=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),gc=(r,h,x,y,z)=>new THREE.CylinderGeometry(r,r,h,20).rotateX(Math.PI/2).translate(x,y,z);
  const body=[gb(tx1-tx0,.02,HW*2-.04,(tx0+tx1)/2,TY-.02,0)];const NR=26;for(let k=0;k<NR;k++)body.push(gb(tx1-tx0,.022,.017,(tx0+tx1)/2,TY,(k-(NR-1)/2)*(HW*2-.06)/NR));
  const TW=[-.26,-.17];for(let k=0;k<7;k++){const u=(k+.5)/7,x=tx0+.09*u*u,y=TY-.02-.235*u;body.push(gb(.014,.04,HW*2-.04,x,y,0))}
  for(const s of[-1,1])body.push(gb(.34,.03,.025,-.17,TY-.055,s*.4),gb(.03,.24,.025,-.262,-.06,s*.4));
  const edge=[];for(const s of[-1,1])edge.push(gb(tx1-tx0,.026,.03,(tx0+tx1)/2,TY+.001,s*(HW-.035)));edge.push(gb(.03,.026,HW*2-.04,tx0+.015,TY+.001,0));
  const Inst=(geo,mat,n=NS)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;sc.add(m);return m};
  const bM=new THREE.MeshStandardMaterial({color:0x97a3b0,metalness:.75,roughness:.42}),iB=Inst(merge(body),bM),iE=Inst(merge(edge),new THREE.MeshStandardMaterial({color:0xffc21a,metalness:.1,roughness:.55}));
  const wA=new THREE.MeshStandardMaterial({color:0x2fb9f2,metalness:.3,roughness:.4,emissive:0x1590d0,emissiveIntensity:.5}),wB=new THREE.MeshStandardMaterial({color:0xff8a2a,metalness:.3,roughness:.4,emissive:0xff5a10,emissiveIntensity:.45});
  const iA=Inst(merge([gc(.05,.05,0,0,.56),gc(.05,.05,0,0,-.56),gc(.014,1.2,0,0,0)]),wA),iT=Inst(merge([gc(.045,.045,TW[0],TW[1],.47),gc(.045,.045,TW[0],TW[1],-.47)]),wB);
  const NL=NS*3,iC=Inst(merge([gb(.125,.045,.018,0,0,.61),gb(.125,.045,.018,0,0,-.61)]),new THREE.MeshStandardMaterial({color:0x7f8b98,metalness:.9,roughness:.35}),NL);
  const hero=new THREE.InstancedMesh(merge(body),new THREE.MeshStandardMaterial({color:0xff5a45,metalness:.4,roughness:.4,emissive:0xff2a18,emissiveIntensity:.35}),1);hero.frustumCulled=false;sc.add(hero);
  // tracks: loci of the two wheel sets
  const lociA=[],lociT=[];for(let k=0;k<260;k++){const q=at(k/260*LT);lociA.push([q[0],q[1]]);lociT.push([q[0]+TW[0]*Math.cos(q[2])-TW[1]*Math.sin(q[2]),q[1]+TW[0]*Math.sin(q[2])+TW[1]*Math.cos(q[2])])}
  const tA=M.glow(0x2fb9f2,.8),tB=M.glow(0xff8a2a,.8);for(const z of[.56,-.56])tube(sc,lociA.map(p=>V(p[0],p[1]-.0,z+Math.sign(z)*.02)),.012,tA,520,true);for(const z of[.47,-.47])tube(sc,lociT.map(p=>V(p[0],p[1],z+Math.sign(z)*.035)),.012,tB,520,true);
  // sprockets, motor, drive chain
  const spr=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);sc.add(g);for(const z of[.61,-.61]){const s=new THREE.Shape();const n=18;for(let k=0;k<n*4;k++){const a=k/(n*4)*Math.PI*2,r=(k%4<2)?ER-.008:ER-.045;k?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r,0)}for(let k=0;k<5;k++){const h=new THREE.Path();h.absarc(.155*Math.cos(k*1.2566),.155*Math.sin(k*1.2566),.05,0,6.283);s.holes.push(h)}const e=mesh(g,new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),M.brass(),0,0,z-.015)}cyl(g,.05,1.3,steel,0,0,0,'z');return g};
  const s1=spr(X1,RISE-DIP/2),s0=spr(X0,-DIP/2);
  const mx=X1-.95,my=RISE-.98;const mot=new THREE.Group();mot.position.set(mx,my,-.1);sc.add(mot);cyl(mot,.2,.62,M.paint(0x2c78b0),0,0,0,'z');for(let k=0;k<9;k++)cyl(mot,.215,.018,M.paint(0x255f8c),0,0,-.26+k*.065,'z');cyl(mot,.09,.14,steel,0,0,.42,'z');const dr=.15;cyl(s1,dr,.03,iron,0,0,.7,'z');
  {const a=[mx,my],b=[X1,RISE-DIP/2],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/d,(b[0]-a[0])/d];tube(sc,[V(a[0]+n[0]*.09,a[1]+n[1]*.09,.6),V(b[0]+n[0]*dr,b[1]+n[1]*dr,.6),V(b[0]+(b[0]-a[0])/d*dr,b[1]+(b[1]-a[1])/d*dr,.6),V(b[0]-n[0]*dr,b[1]-n[1]*dr,.6),V(a[0]-n[0]*.09,a[1]-n[1]*.09,.6),V(a[0]-(b[0]-a[0])/d*.09,a[1]-(b[1]-a[1])/d*.09,.6)],.016,M.brass(),120,true).position.z=.1}
  // truss
  const trM=xray(0x6fb6ff,.55,.03);for(const z of[.74,-.74]){const lo=[],hi=[];cl.forEach(q=>{const a=off(q,-OFF-.32),b=off(q,OFF+.02);lo.push(V(a[0],a[1],z));hi.push(V(b[0],b[1],z))});tube(sc,lo,.03,trM,120);tube(sc,hi,.03,trM,120);for(let k=0;k<cl.length;k+=10){const j=Math.min(cl.length-1,k+10);tube(sc,[lo[k],hi[j]],.016,trM,2);tube(sc,[lo[k],hi[k]],.016,trM,2)}}
  // balustrade glass + handrail (own loop)
  const rail=[];cl.forEach(q=>rail.push([q[0],q[1]+OFF+TY+.98]));const rx1=X1-.05,rx0=X0+.05;const hr=[];rail.filter(q=>q[0]>rx0+.2&&q[0]<rx1-.2).forEach(q=>hr.push(q));const top=hr.length;for(let k=1;k<12;k++){const a=Math.PI/2-k/12*Math.PI;hr.push([rx1-.2+.34*Math.cos(a),RISE+OFF+TY+.98-.34+.34*Math.sin(a)])}[...rail].reverse().filter(q=>q[0]>rx0+.2&&q[0]<rx1-.2).forEach(q=>hr.push([q[0],q[1]-.68]));for(let k=1;k<12;k++){const a=-Math.PI/2-k/12*Math.PI;hr.push([rx0+.2+.34*Math.cos(a),OFF+TY+.98-.34+.34*Math.sin(a)])}
  const hrM=new THREE.MeshStandardMaterial({color:0x1b2027,metalness:.1,roughness:.5});const hc=[];for(const z of[.62,-.62]){const c=new THREE.CatmullRomCurve3(hr.map(p=>V(p[0],p[1],z)),true,'catmullrom',.1);hc.push(c);mesh(sc,new THREE.TubeGeometry(c,300,.034,10,true),hrM);
    const g=new THREE.BufferGeometry(),v=[];const lo=hr.slice(0,top);for(let k=0;k<lo.length-1;k++){const a=lo[k],b=lo[k+1],h=.86;v.push(a[0],a[1],z,b[0],b[1],z,b[0],b[1]-h,z,a[0],a[1],z,b[0],b[1]-h,z,a[0],a[1]-h,z)}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();mesh(sc,g,new THREE.MeshBasicMaterial({color:0x5fc8ff,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}))}
  const hm=Inst(new THREE.BoxGeometry(.07,.012,.072),M.glow(0xbfeaff,.9),48);
  // solid world: floors, skirt cladding -> x-ray
  const sh=new Shell(sc,V(1,0,0),{k:.55,base:.018}),pm=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
  for(const z of[.8,-.8]){const s=new THREE.Shape();cl.forEach((q,k)=>{const b=off(q,OFF+.1);k?s.lineTo(b[0],b[1]):s.moveTo(b[0],b[1])});s.lineTo(X1+.42,RISE+OFF+.1);s.lineTo(X1+.42,RISE-.72);[...cl].reverse().forEach(q=>{const b=off(q,-OFF-.36);s.lineTo(b[0],b[1])});s.lineTo(X0-.42,-.72);s.lineTo(X0-.42,OFF+.1);const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});sh.add(g,pm(0xa9b3be,.85,.36)).position.z=z}
  const FY=OFF+TY+.012;for(const q of[-1,1]){const g=new THREE.BufferGeometry(),v=[],pt=k=>{const b=off(cl[k],OFF+TY+.03);return b};for(let k=0;k<cl.length-1;k++){const a=pt(k),b=pt(k+1),z0=q*.51,z1=q*.83;v.push(a[0],a[1],z0,b[0],b[1],z0,b[0],b[1],z1,a[0],a[1],z0,b[0],b[1],z1,a[0],a[1],z1)}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();sh.add(g,pm(0x5b6673,.7,.45),false)}
  const fl=(x0,x1,y,h=.05,d=1.6)=>sh.add(new THREE.BoxGeometry(x1-x0,h,d),pm(0x7e8893,.8,.4)).position.set((x0+x1)/2,y-h/2,0);fl(cT+.12,X1+.45,RISE+FY);fl(X0-.45,cB-.12,FY);
  const slab=(x0,x1,y)=>sh.add(new THREE.BoxGeometry(x1-x0,.3,4.4),pm(0x4a5564,.05,.8)).position.set((x0+x1)/2,y-.15,0);slab(X1+.45,X1+3.6,RISE+FY);slab(X0-3.6,X0-.45,FY);
  const cm=new THREE.MeshStandardMaterial({color:0xffc21a,metalness:.3,roughness:.4}),teeth=(x,y,s)=>{const g=[];for(let k=0;k<NR-1;k++){const z=(k-(NR-2)/2)*(HW*2-.06)/NR;g.push(gb(.13,.012,.011,x-s*.03,y-.004,z))}g.push(gb(.1,.022,HW*2,x+s*.07,y+.002,0));mesh(sc,merge(g),cm)};teeth(cT,RISE+OFF+TY+.006,1);teeth(cB,OFF+TY+.006,-1);
  // riders
  const ppl=[[.9,0xffa65c,.12],[4.1,0x7fd1c0,-.16],[6.6,0xe9dcc8,.1]].map(([o,c,z])=>{const p=person(sc,c);p.rotation.y=Math.PI/2;p.userData=[o,z];return p});
  const gl=new THREE.PointLight(0x6fcfff,3,7,1.4);gl.position.set((X0+X1)/2,RISE/2-1.0,.6);sc.add(gl);
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),zz=V(0,0,1),one=V(1,1,1),pv=V(0,0,0);
  const spd=(t)=>.42*t;const topLen=len[cl.length-1];let hp=[0,0,0];const HI=5;
  const update=(t)=>{
    const s=spd(t);for(let k=0;k<NS;k++){const p=at(s+k*pit);m4.compose(pv.set(p[0],p[1],0),q4.setFromAxisAngle(zz,p[2]),one);[iB,iE,iA,iT].forEach(i=>i.setMatrixAt(k,m4))}
    // one red step that the camera can follow around the turn
    const tf=T[7]+1.0,hs=(topLen-.25)+spd(t-tf);const hk=Math.round((hs-s)/pit),show=t>T[7]-.6&&t<T[9];hero.visible=show;if(show){const p=at(s+hk*pit);hp=p;m4.compose(pv.set(p[0],p[1],0),q4.setFromAxisAngle(zz,p[2]),V(1.004,1.004,1.004));hero.setMatrixAt(0,m4);hero.instanceMatrix.needsUpdate=true}
    for(let k=0;k<NL;k++){const a=at(s+(k+.5)*LT/NL),b=at(s+(k+.62)*LT/NL);m4.compose(pv.set(a[0],a[1],0),q4.setFromAxisAngle(zz,Math.atan2(b[1]-a[1],b[0]-a[0])),one);iC.setMatrixAt(k,m4)}
    [iB,iE,iA,iT,iC].forEach(i=>i.instanceMatrix.needsUpdate=true);s1.rotation.z=-s/ER;s0.rotation.z=-s/ER;mot.rotation.z=-s/ER*(dr/.09);
    const HL=hc[0].getLength();for(let k=0;k<24;k++)for(let j=0;j<2;j++){const u=((s/HL+k/24)%1+1)%1,p=hc[j].getPointAt(u),d=hc[j].getTangentAt(u);m4.compose(p.add(pv.set(-d.y*.031,d.x*.031,0)),q4.setFromAxisAngle(zz,Math.atan2(d.y,d.x)),one);hm.setMatrixAt(k*2+j,m4)}hm.instanceMatrix.needsUpdate=true;
    ppl.forEach(p=>{const L=topLen+2.2,k=Math.round((((p.userData[0]+s)%L+L)%L-(s%pit+pit)%pit)/pit)*0,u=((p.userData[0]+s)%L+L)%L-1.1;let x,y;if(u<.2){x=X0+u;y=FY-.01}else if(u>topLen-.2){x=X1+(u-topLen);y=RISE+FY-.01}else{const q=at(s+Math.round((u-s)/pit)*pit);const w=at(u);x=q[0]-.17;y=q[1]+TY+.01;const e=Math.min(ss(.2,.6,u),1-ss(topLen-.6,topLen-.2,u));x=lerp(w[0]-.17,x,1);y=lerp(w[1]+TY+.01,y,1)}p.position.set(x,y,p.userData[1]);const f=clamp((u+1.0)/.5)*clamp((topLen+1.0-u)/.5);p.scale.setScalar(Math.max(.001,f));p.visible=!(t>T[3]-.2&&t<T[5]+.3)&&!(t>T[6]-.1&&t<T[7]+.2)});
    const wx=t<T[1]+.1?-6:lerp(X0-4.2,X1+4,ss(T[1]+.1,T[1]+2.3,t));sh.set(wx);sh.strength(lerp(1,.35,ss(T[3]-.4,T[3],t)*(1-ss(T[8]-.3,T[8],t))));
    const TT=(x,y,z)=>V(cT+x,RISE+FY+y,z),mxx=ex*.5+cx*.5,myy=(ey+cyy)/2+OFF;
    let H=V(hp[0],hp[1],0);
    if(t>T[7]+.55&&t<T[8]-.05){const f=ss(T[7]+.55,T[7]+1.5,t);cam.fov=40;const g=V(lerp(cT+.5,X1-.1,f),lerp(RISE+.25,RISE-.12,f),0);cam.position.set(g.x+.35,g.y+.45,3.5);cam.lookAt(g);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
    else camPath(cam,t<T[1]+.05?[[0,TT(-2.0,1.25,.3),TT(.12,-.12,0),44],[T[1],TT(-1.25,.85,.22),TT(.12,-.1,0),44,3.4]]:t<T[7]+.55?[[0,V(mxx-10,myy+4.6,13.5),V(mxx,myy+.1,0),42],[T[2]+.2,V(mxx-7,myy+2.6,20),V(mxx,myy-.2,0),42,2.4],[T[3]-1.2,V(mxx-2,myy+1.2,24),V(mxx,myy-.2,0),42,2.6],[T[3]+.4,V(mxx-.5,myy+.35,3.0),V(mxx+.05,myy-.12,0),40,1.7],[T[4]+.8,V(mxx+.45,myy+.05,2.55),V(mxx+.05,myy-.05,0),40,1.4],[T[5]+.9,V(tx+.15,RISE+1.15,3.7),V(tx+.3,RISE+.2,0),40,1.8],[T[6]+.5,TT(-.75,.42,.62),TT(-.02,-.02,.08),38,1.5],[T[7]+.4,TT(-.62,.5,.9),TT(.02,-.02,0),38,1.8]]:[[0,V(mxx+4,myy+1.6,23.5),V(mxx,myy-.1,0),42],[T[9]+.3,V(mxx-9,myy+4,13.5),V(mxx,myy,0),42,4]],t,.05)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.28,t)*(1-ss(b-.22,b,t)),mxx=ex*.5+cx*.5,myy=(ey+cyy)/2;
    o.head('WHERE DO THE\nSTAIRS GO?',k(-.4,T[1]-.05),['#fff','#ffc21a'],290,140);o.head('UPSIDE DOWN',k(T[1]+1.5,T[2]+.1),'#ff6a55',280,140);o.head('ONE GIANT LOOP',k(T[2]+.4,T[3]+.1),'#7fe3ff',280,125);
    const p=at(spd(t)+Math.round((topLen*.5-spd(t))/pit)*pit);
    o.label(V(p[0],p[1],.58),'WHEEL SET 1',150,-330,k(T[3]+2.1,T[4]-.1),'#5cc8ff');o.label(V(p[0]+TW[0],p[1]+TW[1],.5),'WHEEL SET 2',-190,190,k(T[3]+2.5,T[4]-.1),'#ff9a45');
    o.head('ALWAYS LEVEL',k(T[4]+1.0,T[5]+.1),'#4dffa0',290,135);o.head('STAIRS\nMELT FLAT',k(T[5]+1.5,T[6]-.05),['#fff','#7fe3ff'],290,140);o.label(V(cT,RISE+OFF+TY,.25),'METAL COMB',60,-300,k(T[6]+.6,T[7]-.1),'#ffc21a');
    if(t>T[7]+.6)o.label(V(hp[0]-.1*Math.cos(hp[2]),hp[1],.5),'SAME STEP',-120,-330,k(T[7]+.7,T[8]-.15),'#ff6a55');o.head('SHARE THIS',k(T[9]+.1,D.end+1),'#7fe3ff',290,140)};
  return {update,over}};
