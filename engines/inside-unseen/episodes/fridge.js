import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,camPath,ss,clamp,lerp,rnd,blob,smin} from '/core.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// 1 unit = 50 cm. Larder fridge: cold plate (evaporator) on the inner back wall, coils (condenser) and pump outside at the back
const HW=.65,FH=3.0,ZB=-.65,ZI=-.50,EZ=-.445,CZ=-.80,CP=V(.12,.33,-.42),AX=.43;
const hot=new THREE.Color(0xff3a12),warm=new THREE.Color(0xffa030),cold=new THREE.Color(0x2f8dff),cool=new THREE.Color(0x8fd0ff),mild=new THREE.Color(0xb7a2ff);
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron();S.sc.environmentIntensity=.4;S.sc.fog.near=16;
  const cw=(w)=>D.C.find(c=>c[2].toLowerCase().startsWith(w))[0];
  // floor
  const fl=mesh(sc,new THREE.CircleGeometry(16,64),new THREE.MeshStandardMaterial({color:0x101a24,metalness:0,roughness:.9}),0,-.06,0);fl.rotation.x=-Math.PI/2;const gr=new THREE.GridHelper(24,30,0x24577a,0x173850);gr.position.y=-.055;gr.material.transparent=true;gr.material.opacity=.55;sc.add(gr);
  // ---- cabinet
  const sh=new Shell(sc,V(0,-1,0),{k:.6,base:.018}),pc=()=>new THREE.MeshStandardMaterial({color:0x4f9e97,metalness:.15,roughness:.35}),wh=()=>new THREE.MeshStandardMaterial({color:0x8c999f,metalness:0,roughness:.6});
  const add=(w,h,d,x,y,z,m,r=.03)=>{const g=sh.add(new RoundedBoxGeometry(w,h,d,4,r),m);g.position.set(x,y,z);return g};
  const cabD=.55-ZB;for(const s of[-1,1])add(.09,FH,cabD,s*(HW-.045),FH/2,(ZB+.55)/2,pc());add(HW*2,.1,cabD,0,FH-.05,(ZB+.55)/2,pc());add(HW*2-.1,.1,.75,0,.13,.17,pc());add(HW*2-.1,2.3,.1,0,1.8,ZB+.06,wh(),.02);add(HW*2-.1,.06,.55,0,.66,-.38,wh(),.02);add(HW*2-.1,.5,.04,0,.42,-.11,wh(),.015);
  const door=new THREE.Group();door.position.set(-HW,0,.56);sc.add(door);const dadd=(...a)=>{const g=add(...a);door.add(g);return g};dadd(HW*2,FH-.12,.13,HW,FH/2+.05,.07,pc(),.06);dadd(HW*2-.12,FH-.3,.05,HW,FH/2+.05,-.02,wh(),.02);
  const han=new THREE.Group();door.add(han);cyl(han,.022,.7,steel,HW*2-.13,1.75,.21);for(const y of[1.45,2.05])cyl(han,.018,.09,steel,HW*2-.13,y,.17,'z');
  for(const y of[.75,1.55])box(door,1.0,.13,.03,M.glass(0xbfe6ff,.22),HW,y,-.2),box(door,1.0,.02,.18,M.glass(0xbfe6ff,.25),HW,y-.07,-.12);
  for(const x of[-.5,.5])cyl(sc,.04,.1,dark,x,-.01,.4);for(const x of[-.5,.5])cyl(sc,.04,.1,dark,x,-.01,-.5);box(sc,1.2,.05,.5,iron,0,.045,-.42);
  // ---- food
  const F=new THREE.Group();sc.add(F);const SH=[.98,1.56,2.14];SH.forEach(y=>{box(F,1.1,.025,.84,M.glass(0xaee0ff,.16),0,y-.013,.03);box(F,1.1,.03,.02,M.glow(0x8fd8ff,.5),0,y-.013,.45)});
  const fm=(c,r=.5)=>new THREE.MeshStandardMaterial({color:c,metalness:0,roughness:r,emissive:0xff5a10,emissiveIntensity:0}),foods=[];const f=(m)=>{foods.push(m);return m};
  const lab=(()=>{const c=document.createElement('canvas');c.width=256;c.height=384;const x=c.getContext('2d');x.fillStyle='#dfe6ea';x.fillRect(0,0,256,384);x.fillStyle='#2467b8';x.fillRect(0,210,256,174);x.beginPath();x.moveTo(0,230);x.quadraticCurveTo(70,150,130,205);x.quadraticCurveTo(200,250,256,180);x.lineTo(256,384);x.lineTo(0,384);x.fill();x.fillStyle='#12396b';x.font='800 96px "Saira Condensed"';x.textAlign='center';x.fillText('MILK',128,118);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
  const MK=V(.2,SH[1]+.2,.16),mk=new THREE.Group();mk.position.set(MK.x,SH[1],MK.z);F.add(mk);const mm=fm(0xd6dde0);mm.map=lab;mm.color.set(0xffffff);const mm2=f(fm(0xb8c4cc));f(mm);box(mk,.22,.33,.22,mm,0,.165,0);{const s=new THREE.Shape();s.moveTo(-.11,0);s.lineTo(.11,0);s.lineTo(.012,.1);s.lineTo(.012,.14);s.lineTo(-.012,.14);s.lineTo(-.012,.1);const g=new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:false});g.translate(0,.33,-.11);mesh(mk,g,mm2)}
  const ap=f(fm(0xc4251c,.35)),gp=f(fm(0x6aa32e,.35)),or=f(fm(0xe07b1c,.6));[[-.42,SH[1]+.085,.2,ap],[-.24,SH[1]+.085,.27,ap],[-.33,SH[1]+.085,.05,gp],[-.12,SH[1]+.085,.08,ap]].forEach(q=>{const g=mesh(F,blob((x,y,z)=>{const r=Math.hypot(x,z);return Math.hypot(r-.035,y)-.05-.004*y*10*.1},[-.12,-.09,-.12,.12,.09,.12],.012),q[3],q[0],q[1]-.03,q[2]);cyl(F,.006,.05,M.paint(0x3a2414),q[0],q[1]+.03,q[2])});
  const wm=f(fm(0xc8322c)),wg=f(fm(0x2f7a34));{const g=mesh(F,new THREE.SphereGeometry(.24,40,20,0,6.283,Math.PI/2,Math.PI/2),wg,-.22,SH[0]+.24,.1);g.material.side=THREE.DoubleSide;const c=mesh(F,new THREE.CircleGeometry(.222,40),wm,-.22,SH[0]+.241,.1);c.rotation.x=-Math.PI/2;const r=mesh(F,new THREE.RingGeometry(.218,.24,40),M.paint(0xb9cf9a),-.22,SH[0]+.242,.1);r.rotation.x=-Math.PI/2;for(let k=0;k<12;k++){const s=mesh(F,new THREE.SphereGeometry(.011,8,6),M.paint(0x15100c),-.22+.14*Math.cos(k*.5236),SH[0]+.244,.1+.14*Math.sin(k*.5236));s.scale.y=.4}}
  const gl=f(fm(0x2c7d4a,.15));{const pr=[[0,0],[.075,0],[.08,.02],[.08,.27],[.03,.38],[.03,.47],[0,.47]].map(a=>new THREE.Vector2(...a));mesh(F,new THREE.LatheGeometry(pr,28),gl,.36,SH[0],.12);mesh(F,new THREE.LatheGeometry(pr,28),f(fm(0xb5501e,.15)),.17,SH[0],.2)}
  const eg=f(fm(0xd9b48c,.6));box(F,.5,.05,.2,f(fm(0x6b7680,.8)),.2,SH[2]+.025,.24);for(let i=0;i<5;i++)for(let j=0;j<2;j++){const m=mesh(F,new THREE.SphereGeometry(.043,18,14),eg,.02+i*.09,SH[2]+.07,.195+j*.09);m.scale.y=1.28}
  {const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.3,0);s.lineTo(.3,.12);s.lineTo(0,.12);const c=new THREE.Shape();c.moveTo(0,0);c.lineTo(.32,-.1);c.lineTo(.32,.1);const g=new THREE.ExtrudeGeometry(c,{depth:.13,bevelEnabled:false});g.rotateX(-Math.PI/2);mesh(F,g,f(fm(0xdf9f28)),.12,SH[2],-.12)}
  // drawer with greens
  const DR=new THREE.Group();F.add(DR);box(DR,1.08,.3,.05,M.glass(0xbfe6ff,.25),0,.40,.47);for(let k=0;k<7;k++)mesh(DR,new THREE.SphereGeometry(.105,18,14),k%2?or:gp,-.42+k*.14,.31,.18+.12*(k%3));
  // the oldest thing: a bowl of fuzz
  const OLD=V(-.34,SH[2],.2);{const pr=[[0,.01],[.07,.0],[.13,.05],[.155,.13],[.145,.13],[.12,.06],[0,.03]].map(a=>new THREE.Vector2(...a));const b=f(fm(0x3a68a8,.3));b.side=THREE.DoubleSide;mesh(F,new THREE.LatheGeometry(pr,36),b,OLD.x,OLD.y,OLD.z);mesh(F,blob((x,y,z)=>Math.hypot(x,(y-.0)*1.35,z)-.128-.012*Math.sin(x*47)*Math.sin(z*43)-.006*Math.sin(x*110+y*70)*Math.sin(z*120),[-.17,0,-.17,.17,.14,.17],.008),fm(0x6f9a4a,1),OLD.x,OLD.y+.085,OLD.z);
    const hm=M.matte(0x8fb069);for(let k=0;k<120;k++){const a=rnd()*6.283,p=rnd()*1.3,n=V(Math.sin(p)*Math.cos(a),Math.cos(p)*.75,Math.sin(p)*Math.sin(a));const h=cyl(F,.0022,.05,hm,OLD.x+n.x*.148,OLD.y+.085+n.y*.148,OLD.z+n.z*.148,'y',.0012,5);h.quaternion.setFromUnitVectors(V(0,1,0),n.normalize())}}
  // ---- refrigerant circuit: one closed path in four sections
  const fil=(P,r)=>{const o=[P[0].clone()];for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],d1=Math.min(r,a.distanceTo(b)/2),d2=Math.min(r,c.distanceTo(b)/2),p=b.clone().lerp(a,d1/a.distanceTo(b)),q=b.clone().lerp(c,d2/c.distanceTo(b));for(let k=0;k<=8;k++){const u=k/8;o.push(p.clone().multiplyScalar((1-u)**2).addScaledVector(b,2*u*(1-u)).addScaledVector(q,u*u))}}o.push(P[P.length-1].clone());return o};
  const serp=(x0,x1,y0,n,dy,z)=>{const o=[];for(let i=0;i<n;i++){const y=y0-i*dy;o.push(V(i%2?x1:x0,y,z),V(i%2?x0:x1,y,z))}return o};
  const HEAD=V(CP.x+.27,AX,CP.z);
  const NC=9,dC=.225,NE=7,dE=.24,cE=serp(.5,-.5,2.62,NC,dC,CZ),eE=serp(-.45,.45,2.62,NE,dE,EZ);const cEnd=cE[cE.length-1],eEnd=eE[eE.length-1];
  const secC=fil([HEAD,V(.60,AX,CP.z),V(.60,AX,CZ),V(.60,2.62,CZ),...cE,V(-.5,.50,CZ)],.11);
  const CX=-.36,CZ2=-.66,hel=[];for(let k=0;k<=90;k++){const u=k/90;hel.push(V(CX+.12*Math.cos(Math.PI+u*Math.PI*8),.30-.0+u*.2-.1,CZ2+.12*Math.sin(Math.PI+u*Math.PI*8)))}
  const secK=[...fil([V(-.5,.40,CZ),V(-.5,.16,CZ),V(CX-.12,.12,CZ2-.05),hel[0]],.05),...hel.slice(1),...fil([hel[90],V(CX-.17,.46,CZ2),V(-.575,.62,-.575),V(-.575,2.62,-.575),V(-.56,2.62,EZ),V(-.46,2.62,EZ)],.05).slice(1)];
  const secE=fil([...eE,V(.52,eEnd.y,EZ),V(.52,.80,EZ),V(.52,.80,-.60),V(.52,.52,-.60),V(CP.x+.02,.60,CP.z-.12),V(CP.x+.02,.5,CP.z-.08)],.1);
  const RR=[.026,.0085,.036],SEC=[secC,secK,secE],PP=[],PS=[];SEC.forEach((s,i)=>s.forEach(p=>{PP.push(p);PS.push(i)}));const L=[0];for(let i=1;i<PP.length;i++)L.push(L[i-1]+PP[i].distanceTo(PP[i-1]));
  const bC=L[PS.lastIndexOf(0)],bK=L[PS.lastIndexOf(1)],LT=L[L.length-1];const evE=L[PP.findIndex((p,i)=>PS[i]==2&&p.y<eEnd.y-.12)];
  const find=(A,s)=>{let a=0,b=A.length-1;while(b-a>1){const m=(a+b)>>1;A[m]<=s?a=m:b=m}return[a,(s-A[a])/(A[b]-A[a]||1)]},at=(s,o=V(0,0,0))=>{const[a,u]=find(L,clamp(s,0,LT));return o.copy(PP[a]).lerp(PP[a+1],u)};
  // vapour share along the path: gas from the pump, condenses in the lower coils, boils away in the evaporator
  const gasF=(s)=>s<bC?1-ss(bC*.30,bC*.80,s):s<bK?.0+.12*ss(bC+(bK-bC)*.4,bK,s):.15+.85*ss(bK,evE-.4,s);
  const spd=(s)=>s>bC&&s<bK?1.7:lerp(.34,1.0,gasF(s));const TA=[0];for(let i=1;i<L.length;i++)TA.push(TA[i-1]+(L[i]-L[i-1])/spd((L[i]+L[i-1])/2));const TT=TA[TA.length-1];
  const sAt=(q)=>{q=((q%TT)+TT)%TT;const[a,u]=find(TA,q);return lerp(L[a],L[a+1],u)};
  const colAt=(s,c)=>{if(s<bC){const u=s/bC;c.copy(hot).lerp(warm,ss(.15,.85,u))}else if(s<bK)c.copy(warm).lerp(cold,ss(.25,.9,(s-bC)/(bK-bC)));else c.copy(cold).lerp(mild,ss(bK+(evE-bK)*.6,LT-.2,s));return c};
  const tb=(pts,r,m,seg)=>mesh(sc,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.1),seg,r,12),m);
  const xC=xray(0xff7a3a,.9,.05),xE=xray(0x59b8ff,.9,.05);const tC=tb(secC,RR[0],xC,900);const capM=new THREE.MeshStandardMaterial({color:0xd9774a,metalness:.7,roughness:.3,emissive:0xff8a3a,emissiveIntensity:.15});tb(secK,RR[1],capM,900);tb(secE,RR[2],xE,700);
  // wires across the outside coils, filter
  const wG=new THREE.Group(),wM=new THREE.MeshStandardMaterial({color:0x5a6673,metalness:.7,roughness:.45});for(let k=0;k<17;k++)cyl(wG,.0055,NC*dC,wM,-.46+k*.0575,2.62-(NC-1)*dC/2,CZ-.03);sc.add(wG);cyl(sc,.036,.11,M.copper(),-.5,.45,CZ,'y',.036);
  // ---- pump
  const PU=new THREE.Group();PU.position.copy(CP);sc.add(PU);const dome=[[0,-.26],[.2,-.26],[.27,-.2],[.29,-.05],[.29,.06],[.25,.2],[.15,.28],[0,.30]].map(a=>new THREE.Vector2(...a));const dg=new THREE.LatheGeometry(new THREE.SplineCurve(dome).getPoints(40),48);dg.scale(1.06,1,.86);const dX=xray(0x7fd0ff,.8,.03);mesh(PU,dg,dX);const dS=sh.add(dg.clone(),new THREE.MeshStandardMaterial({color:0x20262e,metalness:.4,roughness:.4}),false);dS.position.copy(CP);
  const ay=AX-CP.y;const st=cyl(PU,.17,.14,new THREE.MeshStandardMaterial({color:0x7d8791,metalness:.6,roughness:.5,transparent:true,opacity:.55}),-.03,-.12,0);for(let k=0;k<12;k++){const a=k/12*6.283;const w=mesh(PU,new THREE.TorusGeometry(.035,.013,8,20),M.copper(),-.03+.13*Math.cos(a),-.045,.13*Math.sin(a));w.rotation.y=-a;w.rotation.x=0}
  const rot=new THREE.Group();rot.position.set(-.03,0,0);PU.add(rot);cyl(rot,.022,.30,steel,0,-.07,0);cyl(rot,.075,.02,iron,.012,ay-.045,0);const CRk=.042;cyl(rot,.014,.09,M.brass(),CRk,ay,0);
  const rodL=.115,rod=box(PU,rodL,.02,.028,steel,0,ay,0),big=cyl(PU,.026,.03,steel,0,ay,0),pis=cyl(PU,.05,.055,new THREE.MeshStandardMaterial({color:0xffc04a,metalness:.4,roughness:.35}),0,ay,0,'x');const bore=xray(0xbfe8ff,1.0,.05);const x0=-.03+rodL-CRk-.035,xH=-.03+rodL+CRk+.040;cyl(PU,.056,xH-x0,bore,(x0+xH)/2,ay,0,'x');cyl(PU,.075,.022,new THREE.MeshStandardMaterial({color:0x8b96a2,metalness:.6,roughness:.4,transparent:true,opacity:.55}),xH+.012,ay,0,'x');
  const NG=70,gp3=new Float32Array(NG*3),gc3=new Float32Array(NG*3),gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(gp3,3));gg.setAttribute('color',new THREE.BufferAttribute(gc3,3));const gpts=new THREE.Points(gg,new THREE.PointsMaterial({size:.017,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));gpts.frustumCulled=false;PU.add(gpts);const gs=[...Array(NG)].map(()=>[rnd(),rnd()*6.283,Math.sqrt(rnd()),rnd()]);
  // ---- moving refrigerant
  const mkPts=(n,size)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Points(g,new THREE.PointsMaterial({size,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.frustumCulled=false;sc.add(m);return{m,p,c,s:[...Array(n)].map(()=>[rnd()*2-1,rnd()*2-1,rnd()*2-1,rnd(),rnd()*6.283,rnd()]),up(){g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}};
  const NR=1500,ref=mkPts(NR,.03),heat=mkPts(420,.05),air=mkPts(420,.06),mist=mkPts(420,.07),hero=mkPts(34,.17);
  // ---- boiling close-up: first run of the cold coil, liquid pool with bubbles
  const BY=2.62,BX0=-.45,BX1=.45,liq=new THREE.Group();sc.add(liq);{const g=new THREE.CylinderGeometry(.033,.033,.86,24,1,true,Math.PI*.5+.35,Math.PI*2-Math.PI-.7+.0);g.rotateZ(Math.PI/2);}
  const lq=mesh(liq,(()=>{const s=new THREE.Shape();const a=.18;s.absarc(0,0,.0325,Math.PI-a,2*Math.PI+a);const g=new THREE.ExtrudeGeometry(s,{depth:.88,bevelEnabled:false,curveSegments:20});g.rotateY(Math.PI/2);return g})(),new THREE.MeshStandardMaterial({color:0x1e78e8,metalness:0,roughness:.1,transparent:true,opacity:.55,emissive:0x0c48c0,emissiveIntensity:.6,depthWrite:false}),-.44,BY,EZ);
  const NB=130,bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({color:0x9fd0ff,metalness:.1,roughness:.08,transparent:true,opacity:.5,emissive:0x2f7ff0,emissiveIntensity:.3}),NB);bub.frustumCulled=false;sc.add(bub);const bs=[...Array(NB)].map(()=>[rnd(),rnd(),rnd()*2-1,.5+rnd()]);
  const NF=900,fro=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshStandardMaterial({color:0xcfe8ff,metalness:0,roughness:.4,emissive:0x4a90d0,emissiveIntensity:.15}),NF);fro.frustumCulled=false;sc.add(fro);const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),eu=new THREE.Euler();for(let i=0;i<NF;i++){const s=bK+.02+rnd()*(evE-bK-.5),p=at(s),a=Math.PI*(.75+rnd()*1.5);const vert=0;p.y+=Math.cos(a)*-.037;p.z+=Math.sin(a)*.037;if(Math.abs(p.x)>.44)p.x+=(rnd()-.5)*.05;const z=.0025+rnd()*.004;m4.compose(p,q4.setFromEuler(eu.set(rnd()*6,rnd()*6,0)),V(z,z*1.6,z));fro.setMatrixAt(i,m4)}
  // ---- pressure dial by the thin tube
  const dial=(()=>{const g=new THREE.Group();const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#0c1622';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.lineWidth=34;[['#2f8dff',.75,1.25],['#ffb43a',1.25,1.75],['#ff4a2a',1.75,2.25]].forEach(([k,a,b])=>{x.strokeStyle=k;x.beginPath();x.arc(256,256,200,a*Math.PI,b*Math.PI);x.stroke()});x.fillStyle='#fff';x.font='800 74px "Saira Condensed"';x.textAlign='center';x.fillText('PRESSURE',256,400);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;mesh(g,new THREE.CircleGeometry(.13,48),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));mesh(g,new THREE.TorusGeometry(.132,.011,10,56),steel);g.n=new THREE.Group();g.n.position.z=.006;g.add(g.n);box(g.n,.012,.095,.004,M.glow(0xffffff,1.1),0,.04,0);cyl(g.n,.014,.01,steel,0,0,0,'z');sc.add(g);return g})();dial.position.set(-.16,.60,-.90);dial.rotation.y=Math.PI;
  const inL=new THREE.PointLight(0xdff2ff,1.2,3.2,1.4);inL.position.set(0,2.6,.3);sc.add(inL);const rl=new THREE.PointLight(0xff7a30,0,4,1.4);rl.position.set(0,1.8,-1.6);sc.add(rl);const bl=new THREE.DirectionalLight(0xdfeaff,.0);bl.position.set(-3,4,-8);sc.add(bl);
  const c1=new THREE.Color(),v1=V(0,0,0),v2=V(0,0,0),pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t));
  const src=[MK,V(-.42,SH[1]+.1,.2),V(-.2,SH[1]+.1,.2),V(-.22,SH[0]+.2,.1),V(.36,SH[0]+.25,.12),V(.2,SH[2]+.08,.24),V(.25,SH[2]+.08,-.1)];
  const th=(t)=>{const f0=6.2,w=Math.PI*2/.72;return t<T[5]-.2?t*f0:t<T[6]?(T[5]-.2)*f0+(t-T[5]+.2)*w:(T[5]-.2)*f0+(T[6]-T[5]+.2)*w+(t-T[6])*f0};
  const update=(t)=>{
    const hook=t<T[1]-.02,end=t>T[9]-.08;
    door.rotation.y=-(hook?1.85:end?1.9*ss(T[9]+.05,T[9]+1.3,t):0);
    const p=hook?4:end?-9:lerp(-3.2,.2,ss(T[1]+.25,T[1]+2.2,t));if(hook)sh.set(9);else if(end)sh.set(-9);else sh.set(p);
    const inside=pulse(T[2]-.2,T[9]-.1,t,.4);const mac=t>T[2]+1.1&&t<T[3]||t>T[5]-.1&&t<T[6]-.1,bo=t>T[3]-.1&&t<T[4]-.05;DR.visible=!mac;tC.visible=wG.visible=!bo;F.visible=!bo;sh.strength(hook?.7:mac?.16:lerp(.6,.38,inside));dX.uniforms.k.value=(end||(!hook&&p<-.6))?0:mac?.42:.8;dX.uniforms.b.value=dX.uniforms.k.value*.04;
inL.intensity=end?.75*ss(T[9],T[9]+.8,t):.9;
    const back=t>T[2]-.1&&t<T[3]||t>T[5]-.1&&t<T[8]+9&&!end;bl.intensity=back?.7:0;
    const showC=!end&&!(t>T[1]&&t<T[1]+.6);[ref.m].forEach(m=>m.visible=showC);
    // refrigerant
    const fast=.62,sz=t>T[2]+1&&t<T[3]?.022:t>T[3]-.1&&t<T[4]?.014:.036;ref.m.material.size=sz;const boil=pulse(T[3]-.3,T[4]+.2,t,.3);
    for(let i=0;i<NR;i++){const q=ref.s[i],s=sAt(i/NR*TT+t*fast),g=gasF(s),r=(s<bC?RR[0]:s<bK?.003:RR[2])*.72;at(s,v1);const j=(.55+.45*g);ref.p[i*3]=v1.x+q[0]*r*j;ref.p[i*3+1]=v1.y+q[1]*r*j-(1-g)*r*.3+g*r*.4*Math.sin(t*9+q[4])*.6;ref.p[i*3+2]=v1.z+q[2]*r*j;colAt(s,c1);const k=(g>.5?.95:1.15)*(bo&&s<bC?0:boil>0&&s>bK?1-.4*boil:1)*(t>T[8]&&!end?.38:1);ref.c[i*3]=c1.r*k;ref.c[i*3+1]=c1.g*k;ref.c[i*3+2]=c1.b*k}ref.up();
    capM.emissiveIntensity=.15+.9*pulse(T[2]+1.2,T[3]-.1,t);
    // hook: cold air spills out of the front, more heat rises at the back
    mist.m.visible=hook||end;if(mist.m.visible){const a=hook?1:ss(T[9]+.4,T[9]+1.2,t);mist.s.forEach((q,i)=>{const u=(q[3]+t*.28*(.7+q[5]*.6))%1,x=q[0]*.52,y0=.5+q[5]*2.0,z=.45+u*1.5,y=Math.max(.02+q[5]*.12,y0-2.6*u*u*(.6+.4*q[5]));mist.p[i*3]=x;mist.p[i*3+1]=y;mist.p[i*3+2]=z;const k=a*.55*Math.sin(Math.PI*u)*(end?.12:1);mist.c[i*3]=.25*k;mist.c[i*3+1]=.7*k;mist.c[i*3+2]=1.4*k});mist.up()}
    const hb=hook?1.0:Math.max(pulse(T[1]+1.9,T[2]+.1,t),ss(T[6]+.9,T[6]+2.2,t)*(1-ss(T[8]+3.9,T[8]+4.1,t))*(t>T[8]?.45:1));air.m.visible=hb>.01;if(air.m.visible){air.s.forEach((q,i)=>{const u=(q[3]+t*.33*(.7+q[5]*.6))%1,sy=.8+q[5]*1.85;air.p[i*3]=q[0]*.5+.08*Math.sin(t*2+q[4]+u*5);air.p[i*3+1]=sy+u*u*.5+u*.75;air.p[i*3+2]=CZ-.05-u*(.35+.5*Math.abs(q[2]))+.04*Math.sin(t*3+q[4]);const k=hb*Math.sin(Math.PI*u)**.8;air.c[i*3]=1.7*k;air.c[i*3+1]=lerp(.75,.32,u)*k;air.c[i*3+2]=.10*k});air.up()}
    rl.intensity=hb*3.2;
    // heat leaving the food
    const hf=Math.max(pulse(T[1]+1.6,T[2]+.1,t),pulse(T[4]+.7,T[5]-.05,t,.5));heat.m.visible=hf>.01;const hg=pulse(T[4]+.3,T[5],t,.5);foods.forEach(m=>m.emissiveIntensity=.22*hg*(1-.75*ss(T[4]+1.4,T[5]-.4,t)));
    if(heat.m.visible){heat.s.forEach((q,i)=>{const a=src[i%src.length],u=(q[3]+t*.62*(.75+q[5]*.5))%1,v=ss(0,1,u);const run=Math.round(clamp((2.62-a.y-.05+q[1]*.35)/dE,0,NE-1)),ty=2.62-run*dE;heat.p[i*3]=a.x+q[0]*.09+q[2]*.16*v+.03*Math.sin(t*4+q[4]);heat.p[i*3+1]=lerp(a.y+q[1]*.1,ty,v)+.1*Math.sin(Math.PI*u);heat.p[i*3+2]=lerp(a.z+.06*q[2],EZ,v);const k=hf*Math.min(1,u*6,(1-u)*7);heat.c[i*3]=1.7*k;heat.c[i*3+1]=.62*k;heat.c[i*3+2]=.10*k});heat.up()}
    // boiling
    const bz=!end&&!hook&&t>T[2]+2.6&&t<T[5];lq.visible=bub.visible=bz;fro.visible=!end&&(hook||t>T[1]+1.2);if(bz){for(let i=0;i<NB;i++){const q=bs[i],u=(q[1]+t*.9*q[3])%1,x=BX0+((q[0]+t*.06)%1)*.88,r=(.0025+.009*u)*(.7+.5*q[3])*Math.min(1,(1-u)*8);const y=BY-.026+u*.038,w=Math.sqrt(Math.max(0,.031**2-(y-BY)**2))-r*.6;m4.makeScale(r,r,r);m4.setPosition(x+.004*Math.sin(t*9+i),y,EZ+q[2]*Math.max(0,w));bub.setMatrixAt(i,m4)}bub.instanceMatrix.needsUpdate=true}
    // pump: crank turns, rod follows, piston squeezes
    const a=th(t),px=CRk*Math.cos(a),pz=CRk*Math.sin(a),sx=px+Math.sqrt(rodL*rodL-pz*pz);rot.rotation.y=-a;pis.position.x=-.03+sx-.02+.02;big.position.set(-.03+px,ay,pz);rod.position.set(-.03+(px+sx)/2,ay,pz/2);rod.rotation.y=Math.atan2(pz,sx-px);
    const face=-.03+sx+.0275,vol=(xH-face),vmax=xH-(-.03+rodL-CRk+.0275),cq=clamp(1-(vol-.012)/(vmax-.012)),out=Math.sin(a)<0; // moving toward the head while sin(a)<0
    gs.forEach((q,i)=>{const n=out?(cq>.72?1-(cq-.72)/.28*.85:1):clamp((1-cq)*1.05);const on=q[3]<n;const r=.044*q[2];gp3[i*3]=on?face+.004+q[0]*Math.max(.004,vol-.008):9;gp3[i*3+1]=ay+r*Math.cos(q[1]+t*2*q[3]);gp3[i*3+2]=r*Math.sin(q[1]+t*2*q[3]);c1.copy(mild).lerp(hot,out?ss(.15,.75,cq):0).multiplyScalar(out?1.0+.1*cq:.9);gc3[i*3]=c1.r;gc3[i*3+1]=c1.g;gc3[i*3+2]=c1.b});gg.attributes.position.needsUpdate=gg.attributes.color.needsUpdate=true;gpts.visible=!end;
    // dial
    dial.visible=t>T[2]+1.1&&t<T[3]-.05;const dq=ss(cw('and its pressure')-.75,cw('and its pressure')+.45,t);dial.n.rotation.z=lerp(-1.95,1.85,dq)+.03*Math.sin(t*13);dial.scale.setScalar(Math.max(.01,ss(T[2]+1.1,T[2]+1.6,t)));
    // one packet of milk heat makes the whole trip
    const ht=(t-(T[8]+.35))/3.3;hero.m.visible=t>T[8]&&t<T[9];const s0=bK+(evE-bK)*.62;if(hero.m.visible){hero.s.forEach((q,i)=>{const u=clamp(ht-i*.006,-.01,1);let k=u>0?1:.8;if(u<.16){v1.copy(MK);at(s0,v2);v1.lerp(v2,ss(0,.16,u));v1.x+=q[0]*.07*(1-u*4);v1.y+=q[1]*.07*(1-u*4)}else if(u<.42)at(lerp(s0,LT,(u-.16)/.26),v1);else if(u<.76)at(lerp(0,bC*.52,(u-.42)/.34),v1);else{at(bC*.52,v1);const w=(u-.76)/.24;v1.x+=q[0]*.4*w;v1.y+=w*1.1+q[1]*.25*w;v1.z-=w*(.7+.35*q[2]);k=1-w*.25}hero.p[i*3]=v1.x;hero.p[i*3+1]=v1.y;hero.p[i*3+2]=v1.z;k*=.8;hero.c[i*3]=2.6*k;hero.c[i*3+1]=1.0*k;hero.c[i*3+2]=.12*k});hero.up();mm.emissiveIntensity=.5*(1-ss(.0,.25,ht))}else if(t>T[8])mm.emissiveIntensity=0;
    // camera
    if(hook)camPath(cam,[[0,V(6.3,2.7,4.0),V(0,1.62,.5),42],[T[1],V(7.7,2.4,-1.3),V(0,1.62,.2),44,3.8]],t,0);
    else if(t<T[2]-.1)camPath(cam,[[0,V(2.7,2.1,7.4),V(0,1.5,0),38],[T[2]-.2,V(4.9,2.7,4.4),V(0,1.55,-.1),40,2.6]],t,.04);
    else if(t<T[3]-.1)camPath(cam,[[0,V(-3.4,1.9,-6.2),V(-.05,1.45,-.4),40],[T[2]+1.7,V(-.75,.70,-2.45),V(-.29,.37,-.72),36,1.6],[T[3],V(-.5,.62,-2.2),V(-.28,.39,-.72),36,2.4]],t,.04);
    else if(t<T[4]-.05)camPath(cam,[[0,V(-.75,2.74,.12),V(-.36,2.60,EZ),32],[T[4]-.3,V(-.05,2.70,.02),V(-.08,2.612,EZ),30,2.8]],t,.03);
    else if(t<T[5]-.1)camPath(cam,[[0,V(.55,2.35,3.6),V(0,1.66,-.05),36],[T[5],V(2.2,2.15,2.4),V(.02,1.72,-.15),36,3.0]],t,.03);
    else if(t<T[6]-.1)camPath(cam,[[0,V(1.5,1.15,-2.3),V(.12,.40,-.42),36],[T[5]+1.5,V(.62,.80,-1.45),V(.17,.41,-.42),32,1.5]],t,.05);
    else if(t<T[7]-.1)camPath(cam,[[0,V(2.4,1.6,-4.4),V(.0,1.6,-.8),38],[T[6]+2.2,V(-1.7,1.5,-4.9),V(0,1.75,-.9),40,2.2],[T[7],V(-4.3,2.2,-4.6),V(0,1.75,-.9),42,2.0]],t,.03);
    else if(t<T[8]-.1)camPath(cam,[[0,V(-1.6,1.0,-3.0),V(-.12,1.15,-.8),38],[T[7]+1.6,V(-5.6,2.4,-4.3),V(0,1.5,-.35),40,1.5]],t,.04);
    else if(!end)camPath(cam,[[0,V(5.2,2.2,1.9),V(0,1.5,-.2),40],[T[8]+3.6,V(5.0,2.3,-3.4),V(0,1.65,-.55),41,3.0]],t,.0);
    else camPath(cam,[[0,V(1.7,2.3,7.2),V(-.1,1.55,0),40],[T[9]+2.4,V(.35,2.72,2.1),V(-.24,2.18,.1),34,1.5]],t,.03);
  };
  const over=(t,o,ctx)=>{const k=(a,b)=>ss(a,a+.28,t)*(1-ss(b-.22,b,t));
    o.head('YOUR KITCHEN\nGETS HOTTER',k(-.4,T[1]-.05),['#fff','#ff6a45'],270,135);
    const kk=k(-.4,T[1]-.05);if(kk>0){const u=.35+.55*ss(.2,T[1]-.4,t),X=118,Y0=1180,Y1=640;ctx.save();ctx.globalAlpha=kk;ctx.fillStyle='rgba(5,12,22,.86)';ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(X-26,Y1-20,52,Y0-Y1+20,26);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(X,Y0+22,48,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ff4a2a';ctx.beginPath();ctx.arc(X,Y0+22,35,0,7);ctx.fill();const y=lerp(Y0,Y1,u);ctx.beginPath();ctx.roundRect(X-13,y,26,Y0-y+20,13);ctx.fill();ctx.fillStyle='#fff';for(let i=1;i<7;i++)ctx.fillRect(X+32,lerp(Y0-20,Y1,i/7),18,4);ctx.restore()}
    o.head('IT MOVES HEAT',k(T[1]+1.9,T[2]-.05),'#ffb43a',280,140);
    o.label(V(-.5,.42,CZ-.04),'LIQUID IN',-60,-330,k(T[2]+2.0,T[2]+3.4),'#ffb43a');o.label(V(CX+.05,.36,CZ2-.12),'THIN TUBE',-330,150,k(T[2]+2.2,T[3]-.1),'#ff9a5a');o.head('PRESSURE CRASHES',k(cw('and its pressure')-.2,T[3]-.05),'#5cb6ff',225,118);
    o.head('BOILING BELOW\nFREEZING',k(T[3]+.7,T[4]-.05),['#fff','#7fd0ff'],280,135);
    o.head('HEAT LEAVES\nTHE FOOD',k(T[4]+1.2,T[5]-.1),['#ffb43a','#fff'],280,130);o.label(V(.3,2.38,EZ),'COLD COIL',150,-190,k(T[4]+.1,T[4]+1.25),'#7fd0ff');
    o.label(V(CP.x+.08,AX+.04,CP.z-.03),'PISTON',-190,-300,k(T[5]+1.7,T[6]-.1),'#ffc04a');o.head('SQUEEZED = HOT',k(T[5]+2.0,T[6]-.05),'#ff6a45',280,135);
    o.label(V(-.3,1.27,CZ-.03),'OUTSIDE COILS',-60,-260,k(T[6]+1.0,T[7]-1.2),'#ff9a5a');o.head('HEAT OUT',k(T[6]+2.6,T[7]-.1),'#ff8a3a',280,150);
    o.head('GAS TO LIQUID',k(T[7]+.1,T[7]+1.5),'#ffb43a',280,140);o.head('ONE LOOP',k(T[7]+1.7,T[8]-.1),'#7fe3ff',280,150);
    o.label(MK,'YOUR MILK',210,-330,k(T[8]+.05,T[8]+1.5),'#ffb43a');o.head('HEAT FROM\nYOUR MILK',k(T[8]+2.5,T[9]-.1),['#fff','#ffb43a'],280,140);
    o.head('WHAT IS\nTHAT?',k(T[9]+1.5,D.end+1),['#fff','#9ad66a'],280,150)};
  return {update,over}};
