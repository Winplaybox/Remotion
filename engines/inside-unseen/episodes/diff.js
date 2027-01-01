import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,blob,limb,smin,camPath,ss,clamp,lerp,rnd} from '/core.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Rear axle along x, the car drives towards -z, 1 unit = 15 cm. Every angle comes from the two wheel angles:
// ring and carrier = their average, small gear = half their difference x 16/10, pinion = 4 x ring. Turns use the real circle geometry (the rear axle points at the centre of the turn).
const TAU=Math.PI*2,NS=16,NP=10,NR=40,NQ=10,WX=5,WR=2.2,MO=.11,M2=.085;
// straight bevel gear, axis +x, apex at the origin. g = pitch cone angle, A = cone distance, F = face width, bore radius, back plane
function bevel(N,g,A,F,mo,bore,back,front,a0=0){const P=[],prof=[[-.36,-1.2],[-.245,0],[-.13,.95],[.13,.95],[.245,0],[.36,-1.2]],sg=Math.sin(g),cg=Math.cos(g),n=N*prof.length,rg=[];
  const pt=(rho,h,a)=>{const k=rho/A*mo*h,r=rho*sg+k*cg,x=rho*cg-k*sg;return V(x,r*Math.cos(a),r*Math.sin(a))},R1=[],R2=[],B1=[],B2=[];
  for(let i=0;i<N;i++)for(const[u,h]of prof){const a=a0+(i+u)/N*TAU;R1.push(pt(A,h,a));R2.push(pt(A-F,h,a));B1.push(V(back,bore*Math.cos(a),bore*Math.sin(a)));B2.push(V(front,bore*Math.cos(a),bore*Math.sin(a)))}
  const rim=R1.map((p,i)=>{const r=A*sg-1.2*mo*cg,a=Math.atan2(p.z,p.y);return V(back,r*Math.cos(a),r*Math.sin(a))}),L=[B1,rim,R1,R2,B2,B1];
  for(let l=0;l<L.length-1;l++)for(let i=0;i<n;i++){const j=(i+1)%n,a=L[l][i],b=L[l][j],c=L[l+1][i],d=L[l+1][j];for(const p of[a,b,c,b,d,c])P.push(p.x,p.y,p.z)}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.computeVertexNormals();return q}
const lathe=(P,seg=64)=>{const g=new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(q[1],q[0])),seg);g.rotateZ(-Math.PI/2);return g}; // [x,radius]

export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron(),cw=(w,n=0)=>D.C.filter(c=>c[2].toLowerCase().includes(w))[n][0];
  sc.background.set(0x080d18);sc.environmentIntensity=.44;sc.fog.near=30;sc.fog.far=90;
  const mt=(c,mm=.45,r=.36,e=.08)=>new THREE.MeshStandardMaterial({color:c,metalness:mm,roughness:r,emissive:c,emissiveIntensity:e,side:THREE.DoubleSide});
  const mL=mt(0x2f8fff),mR=mt(0xff7a1e),mS=mt(0xe0a81c,.0,.85),mG=mt(0x2fae74),mPn=mt(0xc9d2dc,.85,.28,0),mark=M.glow(0xffffff,.95);
  const G=new THREE.Group();G.position.y=WR;sc.add(G); // axle height
  // ---- gears
  const gs=Math.atan(NS/NP),gp=Math.atan(NP/NS),A1=Math.hypot(NS,NP)*MO/2,gr=Math.atan(NR/NQ),gq=Math.atan(NQ/NR),A2=Math.hypot(NR,NQ)*M2/2,F1=.34,F2=.36;
  const DG=new THREE.Group();G.add(DG);
  const side=(s,m)=>{const g=new THREE.Group();DG.add(g);const q=new THREE.Group();g.add(q);if(s<0)q.rotation.y=Math.PI;mesh(q,bevel(NS,gs,A1,F1,MO,.2,.82,.42),m);cyl(q,.34,.28,m,.92,0,0,'x');const b=mesh(q,new THREE.BoxGeometry(.03,.22,.09),mark,1.065,.2,0);return g},sL=side(-1,mL),sR=side(1,mR);
  const shaft=(s,m)=>{const g=new THREE.Group();G.add(g);cyl(g,.2,WX-.6,m,s*(WX+.6)/2,0,0,'x');for(let k=0;k<3;k++)for(let a=0;a<2;a++)box(g,1.1,.05,.07,mark,s*(1.9+k*1.35),a?-.19:.19,0);return g},aL=shaft(-1,mL),aR=shaft(1,mR);
  const car=new THREE.Group();DG.add(car);mesh(car,bevel(NR,gr,A2,F2,M2,1.12,.78,.50),mG);for(let k=0;k<10;k++){const a=k/10*TAU;cyl(car,.06,.08,steel,.81,1.27*Math.cos(a),1.27*Math.sin(a),'x')}for(let k=0;k<2;k++){const b=mesh(car,new THREE.BoxGeometry(.02,.34,.09),mark,.795,0,0);b.position.set(.795,1.45*(k?-1:1),0)}
  const mC=mG.clone();cyl(car,.10,2.6,steel,0,0,0,'y');const sp=[0,1].map(k=>{const h=new THREE.Group();car.add(h);h.rotation.x=k*Math.PI;const a=new THREE.Group();h.add(a);a.rotation.z=Math.PI/2;const q=new THREE.Group();a.add(q);mesh(q,bevel(NP,gp,A1,F1,MO,.11,1.02,.60,Math.PI/NP),mS);for(const s of[0,1]){const b=mesh(q,new THREE.BoxGeometry(.02,.17,.07),mark,1.035,s?-.26:.26,0)}
    const arm=mesh(h,new RoundedBoxGeometry(.80,.12,.20,3,.04),mC,.18,1.235,0);return q});
  const cage=xray(0x4dffa0,.55,.02),cg=mesh(car,lathe([[.45,1.3],[-.95,1.3],[-1.02,1.2],[-1.02,.42]]),cage);
  const pin=new THREE.Group();DG.add(pin);const pi=new THREE.Group();pin.add(pi);pin.rotation.y=Math.PI/2;mesh(pi,bevel(NQ,gq,A2,F2,M2,.1,2.0,1.30),mPn);cyl(pi,.2,2.3,mPn,3.0,0,0,'x');for(let a=0;a<2;a++)box(pi,1.6,.04,.06,M.glow(0x2f8fff,.9),3.0,a?-.2:.2,0);
  const ds=new THREE.Group();pin.add(ds);cyl(ds,.34,10.4,M.iron(),9.2,0,0,'x');cyl(ds,.5,.3,steel,4.1,0,0,'x');box(ds,.5,.9,.22,steel,4.1,0,0);box(ds,.5,.22,.9,steel,4.5,0,0);for(let a=0;a<2;a++)box(ds,9,.05,.09,mark,9.2,a?-.34:.34,0);
  // ---- housing
  const sh=new Shell(G,V(1,0,0),{k:.55,base:.014}),hb=(x,y,z)=>{let d=(Math.hypot((x-.05)/1.0,y/1.06,z/1.06)-1.95);d=smin(d,limb(x,y,z,[-4.3,0,0],[4.3,0,0],.40,.40),.7);d=smin(d,limb(x,y,z,[0,0,-1.2],[0,0,-3.6],.95,.55),.5);return Math.max(d,z-1.72)};
  const castM=()=>new THREE.MeshStandardMaterial({color:0x5d6b7c,metalness:.55,roughness:.5});sh.add(blob(hb,[-4.9,-2.3,-4.3,4.9,2.3,2.0],.085),castM(),false);
  const cov=sh.add(new THREE.SphereGeometry(1.62,48,20,0,TAU,0,1.15).rotateX(Math.PI/2).scale(1,1,.55),new THREE.MeshStandardMaterial({color:0x8796a8,metalness:.7,roughness:.35}),false);cov.position.set(0,0,1.38);for(let k=0;k<12;k++){const a=k/12*TAU,b=sh.add(new THREE.CylinderGeometry(.085,.085,.14,6).rotateX(Math.PI/2),M.dark(),false);b.position.set(1.62*Math.cos(a),1.62*Math.sin(a),1.76);b.children[1].visible=false}
  // ---- the one-piece axle of line 2
  const one=new THREE.Group();G.add(one);const mO=mt(0xd8dee6,.7,.3,0),hv=[-1,1].map(s=>{const g=new THREE.Group();one.add(g);cyl(g,.24,WX,mO,s*WX/2,0,0,'x');for(let k=0;k<4;k++)for(let a=0;a<2;a++)box(g,.8,.05,.08,M.glow(0xff3b30,1),s*(.65+k*1.1),a?-.235:.235,0);return g});const cut=mesh(G,new THREE.TorusGeometry(.34,.035,10,40).rotateY(Math.PI/2),M.glow(0xffb43a,2));
  // ---- wheels
  const tyre=lathe([[-.52,1.35],[-.66,1.6],[-.62,2.0],[-.48,2.15],[.48,2.15],[.62,2.0],[.66,1.6],[.52,1.35]],72),trG=new THREE.BoxGeometry(.5,.1,.20);
  const wheel=(p,x,z,m,k=1)=>{const g=new THREE.Group();g.position.set(x,0,z);p.add(g);const w=new THREE.Group();g.add(w);mesh(w,tyre,new THREE.MeshStandardMaterial({color:0x1c2026,roughness:.8,side:THREE.DoubleSide}));const im=new THREE.InstancedMesh(trG,new THREE.MeshStandardMaterial({color:0x2c323a,roughness:.8}),72),q=new THREE.Matrix4();for(let i=0;i<72;i++){const a=i/72*TAU;q.makeRotationX(a);q.setPosition((i%2?.29:-.29),WR*.978*Math.cos(a),WR*.978*Math.sin(a));im.setMatrixAt(i,q)}w.add(im);
    mesh(w,lathe([[-.45,1.37],[.45,1.37]],64),mt(0x6b7683,.8,.35,0));for(let i=0;i<5;i++){const a=i/5*TAU,b=mesh(w,new RoundedBoxGeometry(.16,1.2,.34,2,.05),i?m:mark,0,.78*Math.cos(a),.78*Math.sin(a));b.rotation.x=a}cyl(w,.34,.5,m,0,0,0,'x');for(const s of[-1,1]){const t=mesh(w,new THREE.TorusGeometry(1.42,.05,8,64).rotateY(Math.PI/2),m,s*.53,0,0)}return{g,w}};
  const wL=wheel(G,-WX-.3,0,mL),wR=wheel(G,WX+.3,0,mR);
  // ---- car around it
  const CA=new THREE.Group();sc.add(CA);const prof=(P,w,bv)=>{const s=new THREE.Shape();s.moveTo(...P[0]);s.splineThru(P.slice(1).map(q=>new THREE.Vector2(...q)));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-2*bv,bevelEnabled:true,bevelSize:bv*.8,bevelThickness:bv,bevelSegments:5,curveSegments:60});g.translate(0,0,-(w-2*bv)/2);g.rotateY(Math.PI/2);return g}; // profile [forward, height]
  const lowS=new THREE.Shape();lowS.moveTo(-4.6,2.4);lowS.quadraticCurveTo(-5.0,4.0,-4.5,5.6);lowS.quadraticCurveTo(0,6.5,6,6.2);lowS.quadraticCurveTo(14,6.0,19,5.2);lowS.quadraticCurveTo(21.4,4.6,21.4,3.0);lowS.quadraticCurveTo(21.4,1.5,20.4,1.4);lowS.lineTo(19.6,1.4);lowS.absarc(17,2.2,2.75,-.3,Math.PI+.3,false);lowS.lineTo(2.6,1.4);lowS.absarc(0,2.2,2.75,-.3,Math.PI+.3,false);lowS.lineTo(-4.3,1.5);lowS.closePath();
  const lowG=new THREE.ExtrudeGeometry(lowS,{depth:11.0,bevelEnabled:true,bevelSize:.3,bevelThickness:.5,bevelSegments:5,curveSegments:30});lowG.translate(0,0,-5.5);lowG.rotateY(Math.PI/2);const topG=prof([[-3.6,5.9],[-1.2,8.2],[2.5,9.4],[7,9.5],[10.5,8.4],[14,6.1],[6,5.9]],9.6,.9),glG=prof([[-3.9,6.1],[-1.5,8.0],[2.5,8.95],[7,9.05],[10.3,8.0],[13.6,6.3],[6,6.0]],9.9,.8);
  const cx=xray(0x4fb8ff,.26,.002),paint=new THREE.MeshStandardMaterial({color:0xb92f2a,metalness:.35,roughness:.28}),glass=new THREE.MeshStandardMaterial({color:0x0d1620,metalness:.4,roughness:.12}),low=mesh(CA,lowG,cx),top=mesh(CA,topG,cx),gls=mesh(CA,glG,glass),trim=new THREE.Group();CA.add(trim);
  const lin=[lowG,topG].map(g=>{const l=new THREE.LineSegments(new THREE.EdgesGeometry(g,40),new THREE.LineBasicMaterial({color:C.cyan,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));CA.add(l);return l});
  for(const s of[-1,1]){mesh(trim,new RoundedBoxGeometry(2.5,.7,.3,3,.1),new THREE.MeshStandardMaterial({color:0xd01818,emissive:0xff1a10,emissiveIntensity:.9,roughness:.3}),s*4.1,4.9,4.85)}box(trim,2.4,.75,.1,M.paint(0xe8ebee),0,3.5,5.12);mesh(trim,new RoundedBoxGeometry(11.6,.9,.5,3,.2),M.paint(0x20262e),0,2.35,4.75);box(trim,9.0,.1,.1,M.paint(0x20262e),0,5.75,4.8);
  const rw=mesh(trim,new RoundedBoxGeometry(7.6,1.9,.12,3,.05),glass,0,7.35,2.72);rw.rotation.x=-.85;
  const fW=[-1,1].map(s=>{const w=wheel(CA,s*(WX+.2),-17,mt(0x8a95a3,.8,.35,0));w.g.position.y=WR;return w});
  const engB=new THREE.Group();CA.add(engB);const ex=xray(0xffa050,.7,.05);mesh(engB,new RoundedBoxGeometry(3.2,3.0,4.6,3,.2),ex,0,3.4,-17);for(let k=0;k<4;k++)cyl(engB,.5,.7,steel,0,4.1,-18.6+k*1.1);
  // ---- ground: straight road (scrolls) and a polar one that turns about the centre of the curve
  const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  const spk=(x,w,h,n)=>{for(let i=0;i<n;i++){const k=rnd();x.fillStyle=`rgba(${k>.5?'150,170,190':'0,0,0'},${.05+.13*rnd()})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*3,2+rnd()*3)}};
  const rt=canv(1024,1024,(x,w,h)=>{x.fillStyle='#1b222c';x.fillRect(0,0,w,h);spk(x,w,h,7000);x.fillStyle='#b9c2cb';for(const u of[.10,.90])x.fillRect(w*u-7,0,14,h);x.fillStyle='#d9a63a';x.fillRect(w*.5-8,0,16,h*.5)});rt.repeat.set(1,8);
  const road=mesh(sc,new THREE.PlaneGeometry(26,160),new THREE.MeshStandardMaterial({map:rt,roughness:.85,metalness:0}),0,0,-20);road.rotation.x=-Math.PI/2;const un=mesh(sc,new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({color:0x0e1620,roughness:1}),0,-.04,0);un.rotation.x=-Math.PI/2;
  const mkCurve=R0=>{const g=new THREE.Group();g.position.set(-R0,0,0);sc.add(g);const r=new THREE.Group();g.add(r);const am=new THREE.MeshStandardMaterial({color:0x1b222c,roughness:.85,side:THREE.DoubleSide});const a=mesh(r,new THREE.RingGeometry(Math.max(.5,R0-9.5),R0+9.5,160,1),am);a.rotation.x=-Math.PI/2;const wl=new THREE.MeshBasicMaterial({color:0x9aa6b2,side:THREE.DoubleSide});for(const q of[Math.max(.8,R0-9),R0+9]){const m=mesh(r,new THREE.RingGeometry(q-.09,q+.09,200,1),wl,0,.012,0);m.rotation.x=-Math.PI/2}
    const nd=Math.round(R0*TAU/5);for(let k=0;k<nd;k++){const m=mesh(r,new THREE.RingGeometry(R0-.1,R0+.1,6,1,k/nd*TAU,.5/nd*TAU),new THREE.MeshBasicMaterial({color:0xc9983a,side:THREE.DoubleSide}),0,.012,0);m.rotation.x=-Math.PI/2}
    const tr=[-1,1].map(s=>{const rr=R0+s*(WX+.3),m=new THREE.MeshBasicMaterial({color:new THREE.Color(s<0?0x2f9bff:0xff8a2a).multiplyScalar(1.15),transparent:true,opacity:.85,side:THREE.DoubleSide,toneMapped:false,depthWrite:false}),h=mesh(g,new THREE.RingGeometry(rr-.42,rr+.42,240,1,0,Math.PI*1.5),m,0,.03,0);h.rotation.x=Math.PI/2;return h});
    return{g,r,tr,R0,len(a){tr.forEach(h=>h.geometry.setDrawRange(0,Math.floor(clamp(a/(Math.PI*1.5))*240)*6))}}},c1=mkCurve(22),c2=mkCurve(11);
  const ice=mesh(sc,(()=>{const s=new THREE.Shape();for(let i=0;i<=60;i++){const a=i/60*TAU,r=1+.10*Math.sin(3*a+1)+.06*Math.sin(7*a);i?s.lineTo(4.6*r*Math.cos(a),6.2*r*Math.sin(a)):s.moveTo(4.6*r,0)}return new THREE.ShapeGeometry(s)})(),new THREE.MeshStandardMaterial({color:0x3f6f8c,metalness:0,roughness:.95,emissive:0x2a6a90,emissiveIntensity:.15}),WX+.5,.03,-.2);ice.rotation.x=-Math.PI/2;
  // ---- smoke, snow
  const mk=(n,size,col,add)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({size,map:dot,color:col,transparent:true,opacity:add?.9:.20,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.frustumCulled=false;sc.add(m);return{m,p,s:[...Array(n)].map(()=>[rnd(),rnd()*2-1,rnd()*2-1,rnd()]),set(i,x,y,z){p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z},up(){g.attributes.position.needsUpdate=true}}};
  const smo=mk(150,1.5,0xc8d2dc,0),snw=mk(260,.16,0xdff4ff,1);
  const sk=[-1,1].map(s=>{const m=mesh(c2.g,new THREE.RingGeometry(11+s*5.3-.38,11+s*5.3+.38,240,1,0,Math.PI*1.5),new THREE.MeshBasicMaterial({color:0x040506,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}),0,.026,0);m.rotation.x=Math.PI/2;return m});
  // direction arrows on the small gear
  const arw=(r,c)=>{const g=new THREE.Group(),m=M.glow(c,1.1);m.transparent=true;const P=[];for(let k=0;k<=30;k++){const a=.3+k/30*4.3;P.push(V(0,r*Math.cos(a),r*Math.sin(a)))}tube(g,P,.035,m,60);const q=mesh(g,new THREE.ConeGeometry(.1,.22,18),m),d=P[30].clone().sub(P[29]).normalize();q.position.copy(P[30]);q.quaternion.setFromUnitVectors(V(0,1,0),d);g.mm=m;return g};const aws=sp.map(q=>{const g=arw(.74,0xffffff);q.parent.add(g);g.position.x=1.0;return g});
  // ---- wheel speeds (turns per second): time, left, right
  const k1=(WX+.3)/22,k2=(WX+.3)/11,n0=.34,n5=.20,n6=.30,cutT=cw('in two'),addT=cw('and add'),ic=cw('put a wheel');
  const K=[[0,n0*(1-k1),n0*(1+k1)],[T[1]-.05,n0*(1-k1),n0*(1+k1)],[T[1]-.049,n0,n0],[T[2]-.05,n0,n0],[T[2]-.049,0,0],[T[3]-.05,0,0],[T[3]+.3,.26,.26],[T[4]-.05,.26,.26],[T[4],.26,.26],[cw('the inside'),n5,n5],[cw('slows down')+.5,n5*(1-k2),n5*(1+k2)],[T[6]-.05,n5*(1-k2),n5*(1+k2)],[T[6]-.049,n6*(1-k2),n6*(1+k2)],[T[7]-.05,n6*(1-k2),n6*(1+k2)],[T[7]-.049,0,0],[ic+.3,0,0],[ic+1.5,0,1.0],[D.end+2,0,1.0]];
  const dt=1/240,TB=[[0,0]];{let i=0;for(let n=1;n<(D.end+1)/dt;n++){const t=n*dt;while(i<K.length-2&&t>=K[i+1][0])i++;const u=clamp((t-K[i][0])/(K[i+1][0]-K[i][0])),l=TB[n-1];TB.push([l[0]+dt*TAU*lerp(K[i][1],K[i+1][1],u),l[1]+dt*TAU*lerp(K[i][2],K[i+1][2],u)])}}
  const ang=t=>{const x=clamp(t/dt,0,TB.length-2),n=Math.floor(x),u=x-n;return[lerp(TB[n][0],TB[n+1][0],u),lerp(TB[n][1],TB[n+1][1],u)]},pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t));
  const update=t=>{
    const i=T.findIndex((a,k)=>t>=(k?a-.05:-1)&&(k==9||t<T[k+1]-.05)),[a,b]=ang(t),f=(a+b)/2,d=(b-a)/2;
    sL.rotation.x=aL.rotation.x=wL.w.rotation.x=-a;sR.rotation.x=aR.rotation.x=wR.w.rotation.x=-b;car.rotation.x=-f;sp.forEach(q=>q.rotation.x=d*NS/NP);pi.rotation.x=ds.rotation.x=4*f;if(i==1||i==2)one.rotation.x=-a;
    // what is on stage
    const solid=i==9,mid=i>=3&&i<=5,gear=i==0||i>=3&&!solid||i==2&&t>addT+.2;DG.visible=gear;aL.visible=aR.visible=gear;
    one.visible=i==1||i==2&&t<addT+.55;const sep=i==2?ss(cutT,cutT+.45,t):0;hv[0].position.x=-.9*sep*1.3;hv[1].position.x=.9*sep*1.3;hv.forEach(h=>h.scale.x=1-.23*sep*0);cut.visible=i==2&&t>cutT-.25&&t<cutT+.45;cut.scale.setScalar(1+1.6*ss(cutT-.25,cutT+.45,t));
    const drop=i==2?ss(addT-.05,addT+.5,t):1;sh.g.position.y=7*(1-drop);sh.g.visible=i==2?t>addT-.05:!solid&&i!=1;sh.set(i==2?lerp(-5,5,ss(addT+.65,T[3]-.35,t)):30);sh.strength(i==2?.9:i==0?.35:mid?.30:.45);
    CA.visible=i==0||solid||i==3;const X=!solid;low.material=X?cx:paint;top.material=X?cx:paint;gls.visible=trim.visible=!X;lin.forEach(l=>l.visible=X);engB.visible=i==3||i==0;low.visible=top.visible=i!=3;lin.forEach(l=>l.visible=X&&i!=3);fW.forEach(w=>w.g.visible=i!=3);
    // ground
    const cur=i==0?c1:i==1||i==5||i==6?c2:null;c1.g.visible=cur==c1;c2.g.visible=cur==c2;road.visible=!cur&&i!=2;un.visible=true;
    const t0=i==0?-.9:T[i],[a0,b0]=ang(Math.max(0,t0)),run=((f-(a0+b0)/2)+(i==0?.9*n0*TAU:0))*WR;if(cur){const al=run/cur.R0;cur.r.rotation.y=-al;cur.len(al);cur.tr.forEach(h=>h.visible=i!=1);fW[0].g.rotation.y=Math.atan(17/(22-5.2));fW[1].g.rotation.y=Math.atan(17/(22+5.2));fW[0].w.rotation.x=-run/WR;fW[1].w.rotation.x=-run/WR*1.2;sk.forEach(h=>{h.visible=i==1;h.geometry.setDrawRange(0,Math.floor(clamp(al/(Math.PI*1.5))*240)*6)})}
    else{rt.offset.y=i>=7?.2:(f*WR)/20;fW.forEach(w=>{w.g.rotation.y=0;w.w.rotation.x=0})}
    c2.tr.forEach((h,q)=>h.visible=i>=5);
    ice.visible=i>=7;
    smo.m.visible=i==1&&t>cw('a tire')-.9;if(smo.m.visible){const g=ss(cw('a tire')-.9,cw('a tire')+.3,t);smo.s.forEach((q,k)=>{const u=(q[0]+t*.55)%1,l=k%5<3?-1:1;smo.set(k,l*5.3+q[1]*.6*(1+u),.25+2.3*u*q[3]*g-(g<.05?9:0),.6+u*(2.6+2*q[3])+q[2]*.3)});smo.up();smo.m.material.opacity=.20*g}
    const sn=i>=7?ss(ic+.5,ic+1.4,t):0;snw.m.visible=sn>.01;if(snw.m.visible){snw.s.forEach((q,k)=>{const u=(q[0]+t*1.15)%1,v=3.5+5*q[3];snw.set(k,WX+.3+q[1]*(.45+u),sn<q[3]*.8?-9:.1+v*.62*u-3.6*u*u*1.1,.7+v*u*.95)});snw.up()}
    // emphasis
    mS.emissiveIntensity=.06+.18*pulse(cw('small gears along')-.1,T[4],t)+.06*pulse(cw("those gears"),T[5],t)+.06*pulse(cw('and the small gears roll'),T[6]+.1,t);mG.emissiveIntensity=.08+.3*pulse(cw('this big ring')-.2,cw('and the ring'),t);mL.emissiveIntensity=.08+.3*pulse(cw('the inside'),cw('and the small gears roll'),t);mR.emissiveIntensity=.08+.25*pulse(ic+1,T[8],t);
    const ar=pulse(cw('and the small gears roll'),T[6]-.05,t);aws.forEach(g=>{g.visible=ar>.01;g.mm.opacity=ar;g.rotation.x=d*NS/NP});
    cage.uniforms.k.value=i==0?.25:.28;
    // camera; c = axle centre
    const Y=WR;
    if(i==0)camPath(cam,[[0,V(6,30,32),V(0,0,1.0),42],[cw('but one engine'),V(2,23,28),V(0,1.0,.6),42,2.6],[T[1],V(1.2,9.5,13.5),V(0,2.0,-1),42,1.6]],t,0);
    else if(i==1)camPath(cam,[[0,V(4,13,33),V(0,1.0,1),40],[cw('a tire'),V(-10.5,4.0,13),V(-3.6,1.3,.8),40,1.2]],t,0);
    else if(i==2)camPath(cam,[[0,V(1.5,5.6,11),V(0,Y,0),36],[addT+.7,V(4.0,5.2,10.5),V(0,Y-.1,0),36,1.2],[T[3],V(2.8,4.6,7.6),V(0,Y-.1,0),36,1.3]],t,0);
    else if(i==3)camPath(cam,[[0,V(-10,8.5,-15.5),V(0,Y+.1,-5),38],[cw('this big ring')+.1,V(-5.6,5.0,-4.9),V(.1,Y-.1,-.6),34,1.3],[T[4],V(-2.3,5.4,6.0),V(0,Y-.1,-.1),34,1.6]],t,0);
    else if(i==4)camPath(cam,[[0,V(-1.2,4.3,6.2),V(0,Y-.15,0),33],[cw('they just')+.2,V(1.6,4.6,7.2),V(0,Y-.15,0),36,1.6]],t,0);
    else if(i==5)camPath(cam,[[0,V(-11,7.5,14.5),V(-3.0,1.6,.3),40],[cw('and the small gears roll')+.1,V(-1.2,5.6,6.4),V(0,Y-.15,0),34,1.2],[T[6],V(-.2,6.1,5.7),V(0,Y-.15,0),34,1.4]],t,0);
    else if(i==6)camPath(cam,[[0,V(0,20,29),V(0,.5,1.4),40],[T[7],V(2,17,29),V(0,.8,1.2),40,2.9]],t,0);
    else if(i==7)camPath(cam,[[0,V(3,13,33),V(0,1.0,0),40],[ic+1.0,V(12.5,4.6,11),V(4.0,1.5,.4),38,1.3],[T[8],V(10.5,5.2,13.5),V(3.0,1.5,.3),38,1.4]],t,0);
    else if(i==8)camPath(cam,[[0,V(-11,4.4,10.5),V(-4.0,1.5,.2),38],[cw('and so do'),V(-3,12,32),V(0,1.2,0),40,1.1]],t,0);
    else camPath(cam,[[0,V(17,11,33),V(1.2,3.6,-4),39],[D.end+.5,V(20,9,29),V(1.4,3.6,-4),39,2]],t,0)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.22,t)*(1-ss(b-.18,b,t)),Y=WR,[a,b]=ang(t),e0=ang(T[1]);
    o.head('ONE WHEEL\nMUST OUTRUN IT',k(-.4,cw('but one engine')-.05),['#ff9a3a','#fff'],260,128);o.label(V(WX+.3,.1,1),'OUTSIDE',-20,260,k(.5,cw('but one engine')-.05),'#ff9a3a');o.label(V(-WX-.3,.1,1),'INSIDE',20,260,k(.5,cw('but one engine')-.05),'#6fb8ff');
    o.head('ONE ENGINE\nDRIVES BOTH',k(cw('but one engine'),T[1]-.05),['#fff','#ffb43a'],260,140);
    o.head('ONE SOLID AXLE',k(T[1]+.02,cw('a tire')-.05),'#fff',280,135);o.head('SKID!',k(cw('a tire')+.05,T[2]-.05),'#ff6a45',290,200);
    o.head('CUT IT IN TWO',k(T[2]+.3,addT-.05),'#ffb43a',280,140);o.head('DIFFERENTIAL',k(cw('the differential')-.15,T[3]-.05),'#7fe3ff',280,150);
    o.label(V(0,Y+.3,-3.2),'FROM THE ENGINE',-40,-330,k(T[3]+.15,cw('this big ring')+.15),'#dfe6ee');o.head('ONE BIG RING',k(cw('this big ring')+.2,cw('small gears along')-.05),'#4dffa0',280,140);o.head('CARRIED ALONG',k(cw('small gears along'),T[4]-.05),'#ffd94a',280,140);
    o.head('STRAIGHT ROAD',k(T[4]+.05,cw('those gears')-.05),'#fff',280,140);o.head('SMALL GEARS:\nNO SPIN',k(cw('those gears'),cw('they just')-.05),['#ffd94a','#fff'],260,135);o.head('SAME SPEED',k(cw('they just'),T[5]-.05),'#4dffa0',280,150);o.label(V(-1.9,Y+.2,0),'LEFT',-60,300,k(cw('they just')+.1,T[5]-.05),'#6fb8ff');o.label(V(1.9,Y+.2,0),'RIGHT',60,300,k(cw('they just')+.1,T[5]-.05),'#ff9a3a');
    o.label(V(-WX-.3,Y*2,0),'INSIDE WHEEL SLOWS',60,-330,k(cw('the inside'),cw('and the small gears roll')-.15),'#6fb8ff');o.head('NOW THEY ROLL',k(cw('and the small gears roll'),T[6]-.05),'#ffd94a',280,145);
    const u=ss(T[6]+.1,T[6]+1.9,t),pc=Math.round(k2*100*u);o.head(`INSIDE −${pc}%\nOUTSIDE +${pc}%`,k(T[6]+.05,T[7]-.05),['#6fb8ff','#ff9a3a'],250,140);
    o.head('ONE WEAKNESS',k(T[7]+.05,ic-.05),'#ff6a45',280,145);o.head('ALL THE SPIN',k(cw('and it takes')-.1,T[8]-.05),'#ff9a3a',280,150);o.label(V(WX-2.0,.05,3.4),'ICE',-180,-330,k(ic+.35,cw('and it takes')-.1),'#bfeaff');
    o.head('ZERO',k(T[8]+.05,cw('and so do')-.05),'#6fb8ff',290,200);o.head('GOING NOWHERE',k(cw('and so do'),T[9]-.05),'#fff',280,140);
    o.head('EVER BEEN\nSTUCK?',k(T[9]+.05,D.end+1),['#fff','#ffb43a'],250,160)};
  return {update,over}};
