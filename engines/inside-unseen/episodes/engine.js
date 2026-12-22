import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,camPath,ss,clamp,lerp,rnd} from '/core.js';
const R=.4,Lr=1.32,SP=.98,B=.4,FIRE=[0,540,180,360],CR=.32; // crank radius, rod, spacing, bore radius, firing offsets (order 1-3-4-2), crown above pin
const HY=R+Lr+CR+R*2/9; // chamber roof: about 10:1 compression
const X=(i)=>(i-1.5)*SP,mod=(a,m)=>((a%m)+m)%m,rad=Math.PI/180;
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),E=new THREE.Group();sc.add(E);S.sc.fog.near=12;
  const steel=M.steel(),dark=M.dark(),iron=M.iron(),alu=new THREE.MeshStandardMaterial({color:0xcfd6de,metalness:.75,roughness:.36});
  // floor
  const fl=mesh(sc,new THREE.CircleGeometry(16,64),new THREE.MeshStandardMaterial({color:0x0a121c,metalness:0,roughness:1}),0,-1.42,0);fl.rotation.x=-Math.PI/2;
  const gr=new THREE.GridHelper(24,48,0x1f5f86,0x12324a);gr.position.y=-1.41;gr.material.transparent=true;gr.material.opacity=.5;sc.add(gr);
  // crankshaft
  const crank=new THREE.Group();E.add(crank);const jr=.15,pr=.135;
  for(let i=0;i<5;i++)cyl(crank,jr,.2,steel,(i-2)*SP,0,0,'x');
  for(let i=0;i<4;i++){const s=(i==0||i==3)?1:-1;cyl(crank,pr,.34,steel,X(i),s*R,0,'x');for(const q of[-1,1]){const sh=new THREE.Shape();sh.absarc(0,R,.21,0,Math.PI);sh.lineTo(-.2,0);sh.absarc(0,-.08,.42,Math.PI*1.03,Math.PI*1.97);sh.lineTo(.21,R);const g=new THREE.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,curveSegments:20});g.rotateY(Math.PI/2);const m=mesh(crank,g,iron,X(i)+q*.26-.065,0,0);m.scale.y=s;if(s<0)m.material=iron.clone(),m.material.side=THREE.DoubleSide}}
  cyl(crank,.62,.14,dark,2*SP+.36,0,0,'x');const teeth=mesh(crank,new THREE.TorusGeometry(.64,.03,8,90),steel,2*SP+.36,0,0);teeth.rotation.y=Math.PI/2;for(let k=0;k<8;k++)cyl(crank,.045,.18,steel,2*SP+.36,.4*Math.cos(k*Math.PI/4),.4*Math.sin(k*Math.PI/4),'x');
  cyl(crank,.2,.2,dark,-2*SP-.4,0,0,'x');box(crank,.21,.06,.41,M.brass(),-2*SP-.4,.0,0);
  // cylinders: piston, rod, liner, gas, valves
  const liner=xray(C.cyan,.7,.03),N=170,cy=[];
  const lift=(c,m)=>{const a=mod(c-m+360,720)-360;return Math.abs(a)<92?.15*Math.cos(a/92*Math.PI/2)**2:0};
  const lobe=(()=>{const s=new THREE.Shape();for(let k=0;k<=90;k++){const a=k/90*Math.PI*2,q=(a>Math.PI?a-2*Math.PI:a)/rad,r=.115+(Math.abs(q)<46?.15*Math.cos(q/46*Math.PI/2)**2:0);const x=r*Math.sin(a),y=-r*Math.cos(a);k?s.lineTo(x,y):s.moveTo(x,y)}const g=new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false});g.translate(0,0,-.06);g.rotateY(Math.PI/2);return g})(); // lobe points down (-y) at angle 0
  const camY=HY+.62,camZ=.24,cams=[-1,1].map(q=>{const g=new THREE.Group();g.position.set(0,camY,q*camZ);E.add(g);cyl(g,.05,4*SP+.5,steel,-.1,0,0,'x');cyl(g,.4,.12,dark,-2*SP-.4,0,0,'x');for(let k=0;k<5;k++)cyl(g,.07,.14,M.brass(),-2*SP-.4,.24*Math.cos(k*1.2566),.24*Math.sin(k*1.2566),'x');return g});
  const colI=new THREE.MeshStandardMaterial({color:0x4fb4ff,metalness:.6,roughness:.3,emissive:0x1a6fd0,emissiveIntensity:.25}),colX=new THREE.MeshStandardMaterial({color:0xff8b3d,metalness:.6,roughness:.3,emissive:0xd04a10,emissiveIntensity:.25});
  for(let i=0;i<4;i++){const g=new THREE.Group();g.position.x=X(i);E.add(g);
    const lg=new THREE.CylinderGeometry(B+.03,B+.03,1.34,44,1,true);mesh(g,lg,liner,0,HY-.67,0);for(const y of[HY,HY-1.34]){const o=mesh(g,new THREE.TorusGeometry(B+.03,.009,8,60),M.glow(0x3fbdf0,.9),0,y,0);o.rotation.x=Math.PI/2}
    const p=new THREE.Group();g.add(p);const prof=[[0,CR],[B-.05,CR],[B-.01,CR-.02],[B-.01,CR-.07],[B-.035,CR-.075],[B-.035,CR-.1],[B-.01,CR-.105],[B-.01,CR-.14],[B-.035,CR-.145],[B-.035,CR-.17],[B-.01,CR-.175],[B-.01,-.16],[B-.05,-.16],[B-.05,CR-.2]].map(q=>new THREE.Vector2(q[0],q[1]));const pm=alu.clone();pm.side=THREE.DoubleSide;mesh(p,new THREE.LatheGeometry(prof,56),pm);cyl(p,.075,.6,steel,0,0,0,'x');
    const rod=new THREE.Group();g.add(rod);const rs=new THREE.Shape();rs.moveTo(-.075,.14);rs.lineTo(-.045,Lr-.1);rs.lineTo(.045,Lr-.1);rs.lineTo(.075,.14);const rgm=new THREE.ExtrudeGeometry(rs,{depth:.09,bevelEnabled:true,bevelSize:.012,bevelThickness:.012});rgm.translate(0,0,-.045);rgm.rotateY(Math.PI/2);mesh(rod,rgm,steel);cyl(rod,.2,.17,steel,0,0,0,'x');cyl(rod,.115,.17,steel,0,Lr,0,'x');
    const gas=mesh(g,new THREE.CylinderGeometry(B-.015,B-.015,1,40),new THREE.MeshBasicMaterial({color:0x4aa8ff,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    const pos=new Float32Array(N*3),pgm=new THREE.BufferGeometry();pgm.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(pgm,new THREE.PointsMaterial({size:.05,map:dot,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));pts.frustumCulled=false;g.add(pts);const seed=[...Array(N)].map(()=>[Math.sqrt(rnd())*.93,rnd()*6.283,rnd(),rnd()*6.283,.5+rnd()]);
    const val=[-1,1].map(q=>{const v=new THREE.Group();v.position.set(0,HY,q*.19);g.add(v);const m=q<0?colI:colX;const vp=[[0,0],[.155,0],[.155,.018],[.05,.07],[.022,.16],[.022,.52],[0,.52]].map(a=>new THREE.Vector2(...a));mesh(v,new THREE.LatheGeometry(vp,32),m);cyl(v,.085,.07,m,0,.46,0);
      const pts=[];for(let k=0;k<=70;k++){const u=k/70;pts.push(V(.066*Math.cos(u*31.4),u,.066*Math.sin(u*31.4)))}const sp=mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,.012,6),dark,0,HY+.13,q*.19);return {v,sp}});
    cams.forEach((c,k)=>{const l=mesh(c,lobe,steel,X(i),0,0);l.userData=[i,k?270:450]});cams.forEach((c,k)=>{const l=c.children[c.children.length-1];l.rotation.x=((k?270:450)+FIRE[i])/2*rad});
    cyl(g,.05,.5,M.paint(0xf3f3ee),0,HY+.34,0);cyl(g,.065,.12,steel,0,HY+.08,0,'y',.065,6);const sk=mesh(g,new THREE.SphereGeometry(.045,16,12),M.glow(0xbfe6ff,3),0,HY-.03,0);
    // ports
    const port=(q,m)=>tube(g,[V(0,HY+.03,q*.19),V(0,HY+.18,q*.4),V(0,HY+.24,q*.75),V(0,HY+(q<0?.42:.02),q*1.05)],.115,m,40);port(-1,xray(0x4fb4ff,.8,.05));port(1,xray(0xff8b3d,.8,.05));
    const L=new THREE.PointLight(0xffa040,0,3.2,1.5);L.position.set(0,HY-.25,.0);g.add(L);
    const flow=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:.055,map:dot,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));flow.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(60*3),3));flow.frustumCulled=false;g.add(flow);
    cy.push({p,rod,gas,pts,pos,seed,val,sk,L,flow})}
  // intake plenum, exhaust collector
  cyl(E,.2,4*SP,xray(0x4fb4ff,.7,.04),0,HY+.5,-1.12,'x');cyl(E,.15,4*SP,xray(0xff8b3d,.7,.04),0,HY-.02,1.12,'x');
  // timing belt
  const bx=-2*SP-.4;const beltP=[];const q0=Math.PI;for(let k=0;k<=10;k++){const a=Math.PI+.25+k/10*(Math.PI-.5);beltP.push(V(bx,.22*Math.sin(a),.22*Math.cos(a)))}for(let k=0;k<=8;k++){const a=-.1+k/8*1.65;beltP.push(V(bx,camY+.42*Math.sin(a),camZ+.42*Math.cos(a)))}for(let k=0;k<=8;k++){const a=Math.PI/2+.02+k/8*1.65;beltP.push(V(bx,camY+.42*Math.sin(a),-camZ+.42*Math.cos(a)))}
  tube(E,beltP,.03,M.rubber(),220,true);
  // solid skin
  const sh=new Shell(E,V(1,0,0),{k:.6,base:.02}),pa=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});const add=(w,h,d,x,y,z,m,e)=>{sh.add(new THREE.BoxGeometry(w,h,d),m,e).position.set(x,y,z)};
  const LX=4*SP+.12;add(LX,1.72,1.06,0,HY-.86,0,pa(0x5d6875,.8,.45));add(LX,1.05,1.36,0,.0-.02,0,pa(0x4c5663,.8,.5));add(LX,.5,1.0,0,-.86,0,pa(0x20262e,.5,.5));add(LX,.5,1.12,0,HY+.26,0,pa(0xaab4bf,.85,.35));add(LX,.56,.98,0,HY+.8,0,pa(0xb3201c,.35,.35));
  for(let i=0;i<4;i++){add(.16,.06,.9,X(i)+.24,HY+1.1,0,pa(0xd9dde2,.8,.3),false);add(.16,.06,.9,X(i)-.24,HY+1.1,0,pa(0xd9dde2,.8,.3),false)}
  const ribs=[];for(let i=0;i<9;i++){const g=sh.add(new THREE.BoxGeometry(.05,1.3,.07),pa(0x6b7683,.8,.45),false);g.position.set(-LX/2+.25+i*.43,HY-.95,.55);g.children[1].visible=false}
  for(let i=0;i<4;i++){const c=sh.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,HY+.2,.5),V(0,HY+.2,.8),V(0,HY,1.1)]),20,.13,16),pa(0x8a5a3c,.8,.4),false);c.position.x=X(i)}{const c=sh.add(new THREE.CylinderGeometry(.17,.17,4*SP,28).rotateZ(Math.PI/2),pa(0x8a5a3c,.8,.4),false);c.position.set(0,HY-.02,1.12)}
  // crank angle over time (monotone cubic through keys)
  const wt=w=>D.C.find(c=>c[2]==w&&c[0]>T[7]);const w1=wt('One,')[0],w4=wt('two.')[0],dw=(w4-w1)/3;
  const K=[[0,-2700],[3.6,-560],[T[2]+.1,360],[T[3]-.15,534],[T[3]+.15,541],[T[4]-.25,712],[T[4]+.3,721],[T[5]-.1,742],[T[6]-.2,898],[T[7]-.15,1078],[w1,1440],[w1+dw,1620],[w1+2*dw,1800],[w4,1980],[T[8],1980+360*(T[8]-w4)],[T[9],4900],[D.end+.5,6400]];
  const sl=K.slice(1).map((k,i)=>(k[1]-K[i][1])/(k[0]-K[i][0])),tg=K.map((k,i)=>i==0?sl[0]:i==K.length-1?sl[i-1]:Math.min((sl[i-1]+sl[i])/2,3*Math.min(sl[i-1],sl[i])));
  const TH=(t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,a=u*u;return (2*a*u-3*a+1)*K[i][1]+(a*u-2*a+u)*h*tg[i]+(-2*a*u+3*a)*K[i+1][1]+(a*u-a)*h*tg[i+1]};
  window.TH=TH;const cA=new THREE.Color();
  const update=(t)=>{
    const th=TH(t);crank.rotation.x=-0+th*rad;cams.forEach(c=>c.rotation.x=-th/2*rad*1);
    const solo=ss(T[2]-.3,T[2]+.4,t)*(1-ss(T[7]-.1,T[7]+.6,t));
    cy.forEach((c,i)=>{const cc=mod(th-FIRE[i],720),phi=(th+((i==0||i==3)?0:180))*rad,py=R*Math.cos(phi)+Math.sqrt(Lr*Lr-(R*Math.sin(phi))**2),kz=R*Math.sin(phi),ky=R*Math.cos(phi);
      c.p.position.y=py;c.rod.position.set(0,ky,kz);c.rod.rotation.x=Math.atan2(-kz,py-ky);
      const y0=py+CR,h=HY-y0;c.gas.position.y=y0+h/2;c.gas.scale.y=h;
      const pw=cc<180,ex=cc>=180&&cc<360,inn=cc>=360&&cc<540,co=cc>=540,dim=(i==0?1:1-.75*solo);let col,op,sz=.05;
      if(pw){const u=cc/180;cA.set(0xfff0b8).lerp(new THREE.Color(0xff5a10),ss(0,.7,u)).multiplyScalar(lerp(1.5,.55,ss(0,1,u)));op=lerp(.85,.3,ss(0,1,u));sz=lerp(.13,.07,u)}
      else if(ex){cA.set(0xff7a3a).lerp(new THREE.Color(0x8a8f98),(cc-180)/180).multiplyScalar(.5);op=.22;sz=.06}
      else if(inn){cA.set(0x4aa8ff);op=.2*clamp((cc-360)/60)}
      else{cA.set(0x4aa8ff).lerp(new THREE.Color(0xb06bff),(cc-540)/180);op=.2+.4*((cc-540)/180)}
      c.gas.material.color.copy(cA);c.gas.material.opacity=op*dim;c.pts.material.color.copy(cA).multiplyScalar(1.5);c.pts.material.opacity=(inn?clamp((cc-360)/50):1)*dim*.9;c.pts.material.size=sz;
      const sp=pw?3.2:co?1.4:.8;c.seed.forEach((s,k)=>{const r=s[0]*(B-.04),a=s[1]+t*sp*s[4]*.5,f=mod(s[2]+.12*Math.sin(t*sp*s[4]+s[3]),1);c.pos[k*3]=r*Math.cos(a);c.pos[k*3+1]=y0+.02+f*Math.max(.02,h-.04);c.pos[k*3+2]=r*Math.sin(a)});c.pts.geometry.attributes.position.needsUpdate=true;
      const li=lift(cc,450),le=lift(cc,270);[li,le].forEach((l,k)=>{c.val[k].v.position.y=HY-l;c.val[k].sp.scale.y=.3-l+.02});
      const fp=c.flow.geometry.attributes.position,on=li>.02||le>.02;c.flow.visible=on;if(on){const q=li>.02?-1:1;c.flow.material.color.set(q<0?0x5cc0ff:0xff9a5a).multiplyScalar(1.6);c.flow.material.opacity=dim*clamp(Math.max(li,le)*12);for(let k=0;k<60;k++){const s=c.seed[k];let u=mod(s[2]+t*.9,1);if(q>0)u=1-u;const w=(s[0]-.5)*.12,z=u<.8?lerp(1.05,.3,u/.8):lerp(.3,.22,(u-.8)/.2),y=u<.8?HY+.24-.06*(u/.8)**2:lerp(HY+.18,HY-.12,(u-.8)/.2);fp.setXYZ(k,Math.sin(s[1])*.07,y+w,q*z)}fp.needsUpdate=true}
      const fl=cc<26?1-cc/26:0;c.L.intensity=(pw?lerp(9,1,cc/180):0)*dim;c.sk.visible=(cc>712||cc<14);c.sk.scale.setScalar(1+fl*2)});
    const sX=lerp(-LX/2-.3,LX/2+.3,t<T[1]?1:t<T[1]+.55?1-ss(T[1],T[1]+.55,t):ss(T[1]+1.0,T[1]+2.7,t));sh.set(sX);sh.strength(t<T[1]?.8:lerp(.9,.35,solo));
    const x1=X(0);
    camPath(cam,t<T[1]-.1?[[0,V(-3.0,2.5,3.6),V(-.75,1.35,0),40],[3.6,V(-1.0,2.6,4.6),V(-.25,1.25,0),42,3.5]]:[[0,V(-6.6,4.0,7.6),V(-.1,.85,0),42],[T[2]+.1,V(x1-1.2,2.35,3.0),V(x1,1.62,0),36,1.9],[T[3]+1.2,V(x1+.7,1.9,2.75),V(x1,1.65,0),34,2.2],[T[4]+.1,V(x1+.25,2.05,2.0),V(x1,1.92,0),34,1.2],[T[5]+.7,V(x1+.9,1.5,3.5),V(x1,1.15,0),38,1.0],[T[6]+.7,V(x1-1.1,2.5,3.0),V(x1,1.6,0),36,1.6],[T[7]+1.4,V(1.6,3.0,9.4),V(0,1.2,0),42,1.6],[T[8]+1.0,V(3.4,.1,4.0),V(.35,.25,0),42,1.9],[T[9]+.2,V(-6.0,3.7,7.4),V(0,.95,0),42,2.2]],t,.07)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.28,t)*(1-ss(b-.22,b,t)),x1=X(0),p=cy[0].p.position.y;
    o.head('25 TIMES\nA SECOND',k(-.4,3.5),['#fff','#ffb43a'],290,150);o.head('SLOW MOTION',k(T[1]+2.4,T[2]+.2),'#7fe3ff',290,110);
    o.head('1. INTAKE',k(T[2]+.2,T[3]-.05),'#6cc4ff',290,130);o.head('2. COMPRESSION',k(T[3]+.05,T[4]-.05),'#c79bff',290,130);o.head('SPARK',k(T[4]+.1,T[5]-.1),'#fff',290,170);o.head('3. POWER',k(T[5],T[6]-.05),'#ffb43a',290,150);o.head('4. EXHAUST',k(T[6]+.05,T[7]-.05),'#ff9a5a',290,130);
    o.label(V(x1,HY-.1,-.19),'INTAKE VALVE',-250,190,k(T[2]+.5,T[2]+2.4));o.label(V(x1,p+.1,B),'PISTON',-250,190,k(T[2]+1.8,T[3]-.1));o.label(V(x1,p+CR,.2),'ABOUT 10x SMALLER',160,330,k(T[3]+2.4,T[4]-.1),'#c79bff');
    o.label(V(x1,HY-.1,.19),'EXHAUST VALVE',270,250,k(T[6]+.4,T[7]-.4),'#ff9a5a');
    if(t>T[7]+.4&&t<T[8]-.1)for(let i=0;i<4;i++){const cc=mod(TH(t)-FIRE[i],720),on=cc<180;o.label(V(X(i),HY+1.12,0),String(i+1),0,-95,k(T[7]+.4,T[8]-.1)*(on?1:.45),on?'#ffb43a':'#5f8fa8')}
    o.head('ONE IS ALWAYS\nPUSHING',k(T[7]+3.3,T[8]-.05),['#fff','#ffb43a'],250,110);
    o.label(V(-.49,0,.2),'CRANKSHAFT',230,170,k(T[8]+1.2,T[9]-.6),'#7fe3ff');o.head('WHAT\'S NEXT?',k(T[9]+.1,D.end+1),'#7fe3ff',290,140)};
  return {update,over}};
