import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,person,sparks,camPath,ss,clamp,lerp,rnd,W} from '/core.js';
const FL=3.3,TOP=24.2,GX=1.62,GR=.34,GZ=.34; // floor height, machine level, governor centre/radius/depth
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron();
  // ---- hoistway
  const num=(n)=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.font='800 210px "Saira Condensed"';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#8fb6cf';x.fillText(n,128,138);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.6})};
  const wall=M.matte(0x243140),slab=M.matte(0x33465a),strip=M.glow(0x3a8fc0,.9);
  box(sc,3.9,40,.2,wall,.1,10,-1.35);
  for(let i=-3;i<9;i++){const y=i*FL;box(sc,3.9,.22,.34,slab,.1,y,-1.1);box(sc,.05,2.2,.05,strip,-1.62,y+1.6,-1.2);const n=mesh(sc,new THREE.PlaneGeometry(1.1,1.1),num(i+4),0,y+1.75,-1.24);
    for(const s of[-1,1]){box(sc,.26,.09,.5,iron,s*1.3,y+.9,-.02);box(sc,.26,.09,.5,iron,s*1.3,y+2.5,-.02)}}
  const rail=new THREE.MeshStandardMaterial({color:0x8d97a3,metalness:.6,roughness:.5});for(const s of[-1,1]){box(sc,.13,46,.035,rail,s*1.1,8,0);box(sc,.035,46,.22,rail,s*1.18,8,0)}
  // ---- machine: traction sheave, motor, beams
  const top=new THREE.Group();sc.add(top);box(top,4.4,.2,.25,dark,.2,TOP-.72,.45);box(top,4.4,.2,.25,dark,.2,TOP-.72,-.45);
  const sheave=new THREE.Group();sheave.position.set(0,TOP,-.18);top.add(sheave);cyl(sheave,.55,.34,steel,0,0,0,'z');for(let k=0;k<6;k++)box(sheave,.12,.86,.36,dark,0,0,0).rotation.z=k*Math.PI/6;cyl(top,.3,.9,M.paint(0x2f6f9e),0,TOP,-.85,'z');
  // ---- hoist ropes: intact (car side) + cut ends
  const rz=[-.4,-.31,-.22,-.13,-.04,.05],ropeM=rz.map(()=>new THREE.MeshStandardMaterial({color:0xc6ccd4,metalness:.9,roughness:.35,emissive:0x4fd8ff,emissiveIntensity:0}));
  const ropes=rz.map((z,i)=>{const g=new THREE.CylinderGeometry(.021,.021,1,10);g.translate(0,.5,0);return mesh(sc,g,ropeM[i],.0,0,z)});
  const up=rz.map((z,i)=>mesh(sc,ropes[i].geometry,ropeM[i],0,0,z));
  const whip=rz.map((z,i)=>{const m=mesh(sc,new THREE.BufferGeometry(),ropeM[i]);return m});
  const whipGeo=(i,yt,L,a,sg)=>{const p=[];for(let k=0;k<=8;k++){const u=k/8;p.push(V(Math.sin(u*2.6+a*3+i)*u*a*.5*sg,yt+sg*-1*0+ (sg>0?1:-1)*L*u*(1-.25*a*u),rz[i]+Math.cos(u*3+i*2)*u*a*.25))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),24,.021,7)};
  // ---- car
  const car=new THREE.Group();sc.add(car);
  const sh=new Shell(sc,V(0,-1,0),{k:.75}),panel=()=>new THREE.MeshStandardMaterial({color:0xaeb8c4,metalness:.9,roughness:.33});
  const add=(w,h,d,x,y,z)=>{const g=sh.add(new THREE.BoxGeometry(w,h,d),panel());g.position.set(x,y,z)};
  add(1.86,2.36,.04,0,1.18,-.8);add(.04,2.36,1.6,-.93,1.18,0);add(.04,2.36,1.6,.93,1.18,0);add(1.86,.06,1.64,0,2.39,0);add(.92,2.3,.04,-.465,1.15,.8);add(.92,2.3,.04,.465,1.15,.8);
  box(car,1.9,.09,1.66,dark,0,-.045,0);const beam=M.paint(0x2c6f9c);
  box(car,2.0,.16,.16,beam,0,2.72,-.18);for(const s of[-1,1])box(car,.09,3.05,.16,beam,s*1.0,1.25,-.0);
  box(car,.34,.12,.7,steel,0,2.86,-.18);const hitch=M.brass();rz.forEach(z=>cyl(car,.035,.18,hitch,0,2.98,z));
  box(car,1.2,.03,.7,M.glow(0xfff0d0,.95),0,2.33,0);const pl=new THREE.PointLight(0xffe2b8,1.5,4,1.6);pl.position.set(0,2.0,.2);car.add(pl);
  box(car,.05,.62,.22,M.paint(0x11161d),.88,1.25,.45);for(let i=0;i<8;i++)cyl(car,.022,.02,M.glow(i==5?0xffb43a:0x6fdcff,1.6),.85,1.03+Math.floor(i/2)*.13,.4+(i%2)*.09,'x');
  tube(car,[V(-.88,.95,-.7),V(-.88,.95,.6)],.018,steel);tube(car,[V(-.8,.95,-.74),V(.8,.95,-.74)],.018,steel);
  const P=[person(car,0xffa65c),person(car,0x7fd1c0),person(car,0xe9dcc8)];P[0].position.set(-.48,0,.12);P[0].rotation.y=.35;P[1].position.set(.42,0,-.28);P[1].rotation.y=-.5;P[2].position.set(.12,0,.38);P[2].scale.setScalar(.94);
  // ---- safety gear under the car
  const sg=new THREE.Group();sg.position.y=-.3;car.add(sg);box(sg,1.8,.14,.12,M.paint(0xd6952b),0,0,.0);
  const wedges=[],hx=xray(C.cyan,.45,.02);const wm=new THREE.MeshStandardMaterial({color:0xe8792a,metalness:.15,roughness:.6,emissive:0xff4a10,emissiveIntensity:0});
  for(const s of[-1,1]){for(const q of[-1,1]){box(sg,.3,.42,.07,hx,s*1.05,0,q*.2);const sh2=new THREE.Shape();sh2.moveTo(0,-.17);sh2.lineTo(.085,-.17);sh2.lineTo(.045,.17);sh2.lineTo(0,.17);const g=new THREE.ExtrudeGeometry(sh2,{depth:.16,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(.08,0,0);const w=mesh(sg,g,wm,s*1.08,0,0);w.scale.z=q;w.userData=q;wedges.push(w)}}
  const shaft=cyl(sg,.035,2.1,steel,0,.02,.27,'x');const lever=new THREE.Group();lever.position.set(.98,.02,.3);sg.add(lever);const levM=new THREE.MeshStandardMaterial({color:0x4fd8ff,metalness:.4,roughness:.3,emissive:0x18a7e0,emissiveIntensity:.6});box(lever,.34,.055,.055,levM,.16,0,.04);cyl(lever,.045,.12,steel,.3,0,.04,'z');
  for(const s of[-1,1]){const l=box(sg,.05,.05,.24,levM,s*1.0,.02,.16)}
  // ---- governor + rope loop
  const gov=new THREE.Group();gov.position.set(GX,TOP+.35,GZ);sc.add(gov);box(sc,1.0,.1,.7,dark,GX,TOP-.18,GZ-.1);box(sc,.12,.5,.1,dark,GX,TOP+.1,GZ-.22);
  const ring=new THREE.Shape();const rr=.56;ring.absarc(0,0,rr,0,Math.PI*2);const hole=new THREE.Path();for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,r=(i%6<3)?.485:.445;i?hole.lineTo(r*Math.cos(a),r*Math.sin(a)):hole.moveTo(r,0)}ring.holes.push(hole);const rg=new THREE.ExtrudeGeometry(ring,{depth:.08,bevelEnabled:false});const ringM=new THREE.MeshStandardMaterial({color:0x7b8794,metalness:.85,roughness:.35,emissive:0xff3b20,emissiveIntensity:0});mesh(gov,rg,ringM,0,0,.05);
  const spin=new THREE.Group();gov.add(spin);const wheelM=M.brass();const wg=new THREE.TorusGeometry(GR,.035,12,60);mesh(spin,wg,wheelM,0,0,-.05);cyl(spin,GR-.02,.05,M.iron(),0,0,-.05,'z');for(let k=0;k<5;k++){const h=cyl(spin,.07,.06,M.dark(),.2*Math.cos(k*1.2566),.2*Math.sin(k*1.2566),-.05,'z')}cyl(spin,.05,.3,steel,0,0,0,'z');
  const flyM=new THREE.MeshStandardMaterial({color:0xff8a2a,metalness:.5,roughness:.3,emissive:0xff5a10,emissiveIntensity:.35}),fly=[0,1].map(k=>{const p=new THREE.Group();const a=k*Math.PI;p.position.set(.27*Math.cos(a),.27*Math.sin(a),.09);p.rotation.z=a;spin.add(p);const s=new THREE.Shape();s.absarc(-.27,0,.36,.05,1.95);s.absarc(-.27,0,.2,1.95,.05,true);const g=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.008,bevelThickness:.008});const i=new THREE.Group();p.add(i);mesh(i,g,flyM);cyl(i,.03,.12,steel,.03,.03,.03,'z');return i});
  const grM=new THREE.MeshStandardMaterial({color:0x9fe8ff,metalness:.5,roughness:.4,emissive:0x2fc0f5,emissiveIntensity:.55});
  const g0=new THREE.CylinderGeometry(.015,.015,34,8);mesh(sc,g0,grM,GX-GR,TOP+.35-17,GZ-.05);mesh(sc,g0,grM,GX+GR,TOP+.35-17,GZ-.05);
  const clipB=[...Array(26)].map((_,i)=>[box(sc,.06,.05,.06,M.brass(),GX-GR,0,GZ-.05),box(sc,.06,.05,.06,M.brass(),GX+GR,0,GZ-.05)]); // beads that make rope travel visible
  const sp=sparks(sc,170),sp2=[sparks(sc,130,0xffb050,.022),sparks(sc,130,0xffb050,.022)];const flash=new THREE.PointLight(0xffb060,0,7,1.5);sc.add(flash);
  // ---- motion: fall distance as a function of time (slow motion)
  const Y0=13.4,tc=T[2]+1.15,tr=T[4]+3.55,ts=T[6]+1.15; // cut, governor trips, car stops
  const fall=(t)=>{if(t<T[1]-.05){return t<.4?0:Math.min(3.6,.93*(t-.4)**2)}if(t<tc)return 0;const vt=.95,a=vt/(tr-tc);if(t<tr)return .5*a*(t-tc)**2;const d1=.5*a*(tr-tc)**2;if(t<T[6])return d1+vt*(t-tr)*.55;const d2=d1+vt*.55*(T[6]-tr),u=clamp((t-T[6])/(ts-T[6]));return d2+vt*.55*(ts-T[6])*(u-u*u/2)};
  const spinA=(t)=>-Math.min(fall(t),fall(tr))/GR*1.0;
  const L=(i)=>T[i];
  const update=(t)=>{
    const f=fall(t),y=Y0-f,hook=t<T[1]-.05,cut=hook?t>.4:t>tc,tcut=hook?.4:tc;car.position.y=y;sh.g.position.y=y;
    // scan: x-ray in the hook, solid at line 2, scanned open during it
    const wantX=hook?1:ss(T[1]+.5,T[1]+2.4,t);sh.set(-(y+2.6)+ (hook?9:wantX*2.9)); // axis is -y: solid while -y > p
    sh.strength(!hook&&t>T[5]+1&&t<T[7]?.45:1);
    sheave.rotation.z=0;
    const yt=y+3.05;rz.forEach((z,i)=>{ropes[i].visible=!cut;ropes[i].position.set(0,yt,z);ropes[i].scale.y=TOP-yt;const a=cut?clamp((t-tcut)*1.6):0;up[i].visible=false;whip[i].visible=cut;
      if(cut){whip[i].geometry.dispose();const wob=a*(1+.35*Math.sin(t*5+i))*(1/(1+Math.max(0,t-tcut-1)*.25));whip[i].geometry=whipGeo(i,yt-.02,1.15+i*.06,wob,1);whip[i].userData=1}
      const n=t>T[1]+2&&t<T[2]?ss(T[1]+2.2+i*.22,T[1]+2.4+i*.22,t)*(1-ss(T[1]+4,T[1]+4.3,t)):0;const one=i==2?ss(T[1]+4,T[1]+4.4,t)*(1-ss(T[2],T[2]+.3,t)):0;ropeM[i].emissiveIntensity=n*.9+one*2.2});
    const tripped=ss(tr-1.5,tr,t);fly.forEach(q=>q.rotation.z=-.0+tripped*-.27);flyM.emissiveIntensity=.35+tripped*1.1;ringM.emissiveIntensity=t>tr?1.2*Math.max(0,1-(t-tr)*.5)+.15:0;
    spin.rotation.z=hook?-f/GR:spinA(t);const travel=Math.min(f,fall(tr))*(hook?1:1);
    clipB.forEach(([a,b],i)=>{const h=i*1.25,m=32.5;a.position.y=TOP-(((h+travel)%m+m)%m)+.2;b.position.y=TOP-(((h-travel)%m+m)%m)+.2});
    const pull=hook?0:ss(T[5]+2.1,T[5]+3.1,t);lever.rotation.z=pull*.55;shaft.rotation.x=0;const cl=hook?0:ss(T[5]+3.0,T[6]+.35,t);
    wedges.forEach(w=>{const q=w.userData;w.position.y=lerp(-.16,.02,cl);w.position.z=q*lerp(.075,.02,cl)});wm.emissiveIntensity=cl*.3*(t<ts+2.5?1:Math.max(.25,1-(t-ts-2.5)*.4));
    const o=V(0,(hook?TOP-6.5:y+3.4),-.18);sp.burst(cut?t-tcut:0,V(0,yt+1.1,-.18),1.5,2);
    const br=!hook&&t>T[6]+.05&&t<ts+.35;[-1,1].forEach((s,i)=>{sp2[i].visible=false;if(br)sp2[i].burst(t-T[6],V(s*1.08,y-.3,.08),1.6,-2,true)});flash.intensity=(cut&&t-tcut<.35?40*(1-(t-tcut)/.35):0)+(br?2.6+1.4*Math.sin(t*70):0);flash.position.set(br?1:0,br?y-.3:yt+1,.8);
    P.forEach((p,i)=>{const free=(hook?ss(.5,1.5,t):ss(tc+.1,tc+1,t)*(1-ss(T[6],ts,t)));p.position.y=free*(.05+.02*Math.sin(t*2.2+i*2));p.rotation.x=0});
    // camera keyed to the car or the governor
    const c=(x,yy,z)=>V(x,y+yy,z),g=(x,yy,z)=>V(GX+x,TOP+.35+yy,GZ+z);
    if(hook)camPath(cam,[[0,c(2.6,4.6,6.9),c(0,1.9,0),42],[4.7,c(-2.2,1.6,6.6),c(0,1.45,0),42,4.4]],t,.0);
    else if(t<T[3]+.4)camPath(cam,[[0,c(-3.0,2.6,7.4),c(0,1.7,0),40],[T[1]+3.3,c(-1.7,4.9,4.1),c(0,3.5,-.1),40,1.8],[T[2]+.2,c(1.9,5.4,4.4),c(.05,3.5,-.1),40,1.6]],t,.05);
    else if(t<T[5]+.9)camPath(cam,[[0,g(-2.4,1.2,4.8),g(-.75,-1.1,0),42],[T[3]+3.4,g(-.55,.35,2.75),g(0,-.02,0),40,2.6],[T[4]+2.2,g(.25,.12,2.35),g(0,-.06,0),38,1.6],[T[5]+.9,g(-.4,-1.0,2.6),g(-.35,-1.4,0),40,.9]],t,.05);
    else if(t<T[7])camPath(cam,[[0,c(3.0,.4,3.2),c(1.05,-.15,.1),40],[T[6]-.1,c(.12,-.86,1.15),c(1.09,-.24,.03),34,1.5]],t,.04);
    else camPath(cam,[[0,c(3.2,-.4,6.4),c(0,1.0,0),40],[T[8]-.2,c(-2.7,2.4,7.6),c(0,1.7,0),40,5.2]],t,.03);
  };
  const over=(t,o)=>{const y=car.position.y,k=(a,b)=>ss(a,a+.3,t)*(1-ss(b-.25,b,t));
    o.head('ALL CABLES\nCUT',k(.4,4.6),['#fff','#ff5a45'],290,150);
    o.label(V(0,y+4.3,-.04),'STEEL ROPES',250,-150,k(T[1]+2.1,T[2]-1.6));o.label(V(0,y+4.5,-.22),'1 ROPE CAN HOLD IT',220,-190,k(T[1]+3.9,T[2]+.1),'#7fe3ff');
    o.head('CUT THEM ALL',k(T[2]+.35,T[3]+.2),'#ff5a45',300,130);
    o.label(V(GX,TOP+.35,GZ+.1),'GOVERNOR',-120,-330,k(T[3]+3.5,T[4]+.6));o.label(V(GX-GR,TOP-1.2,GZ),'ROPE TIED TO THE CAR',-60,260,k(T[3]+.9,T[3]+3.4));
    o.label(V(GX,TOP+.62,GZ+.15),'WEIGHTS SWING OUT',0,-380,k(T[4]+1.7,tr),'#ffb43a');o.head('JAMMED',k(tr,T[5]+.75),'#ff5a45',330,150);
    o.label(V(1.25,y-.25,.34),'LEVER',120,-330,k(T[5]+1.7,T[6]));o.label(V(1.08,y-.3,.08),'STEEL WEDGES',-150,-420,k(T[6]+.05,T[7]-.05),'#ffb43a');
    o.head('CAR LOCKED',k(T[7]+.2,T[7]+2.6),'#4dffa0',300,140);o.head('ELEVATOR\nOR STAIRS?',k(T[8]+.1,D.end+1),['#fff','#7fe3ff'],290,140);
    };
  return {update,over};
};
