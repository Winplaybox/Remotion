import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,camPath,ss,clamp,lerp,rnd,blob,smin,limb} from '/core.js';
const PW=1.42,PH=2.94,PT=.16,NX=14,NY=29,DX=1.27/(NX-1),DY=2.72/(NY-1); // 1 unit = 50 mm; about 4.5 mm between grid lines, as on a real phone
const TAP=[.155,-.33],SIG=.105; // tap point, width of the charge dip
const gx=i=>(i-(NX-1)/2)*DX,gy=j=>((NY-1)/2-j)*DY,dip=(x,y,p)=>Math.exp(-((x-p[0])**2+(y-p[1])**2)/(2*SIG*SIG));
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s};
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel();S.sc.environmentIntensity=.42;
  const cw=(w)=>D.C.find(c=>c[2].toLowerCase().startsWith(w))[0],tTap=T[4]+(cw('it pulls')-T[4])-.25,tOpen=cw('and the app opens'),tNose=T[9]+1.0;
  const G=new THREE.Group();sc.add(G);
  // ---- body skin: frame + back, scanned from solid to x-ray
  const sh=new Shell(sc,V(0,1,0),{k:.7,base:.02}),fr=rr(PW,PH,.21);fr.holes.push(rr(PW-.07,PH-.07,.18));
  const fg=new THREE.ExtrudeGeometry(fr,{depth:PT-.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,curveSegments:14});fg.translate(0,0,-PT/2+.02);
  const frame=sh.add(fg,new THREE.MeshStandardMaterial({color:0xd8c7a6,metalness:.85,roughness:.3}));
  const back=sh.add(new THREE.ExtrudeGeometry(rr(PW-.05,PH-.05,.19),{depth:.025,bevelEnabled:false,curveSegments:14}),new THREE.MeshStandardMaterial({color:0x35557c,metalness:.4,roughness:.35}));
  const bump=sh.add(new THREE.ExtrudeGeometry(rr(.46,.5,.12),{depth:.05,bevelEnabled:true,bevelSize:.01,bevelThickness:.01}),new THREE.MeshStandardMaterial({color:0x2a4567,metalness:.6,roughness:.35}));bump.position.set(-.4,1.13,0);
  for(const y of[.35,.62])box(sc,.02,.18,.05,steel,PW/2+.015,y,0);
  // ---- insides on the board layer
  const bd=new THREE.Group();G.add(bd);const pcb=M.paint(0x14513c),chipM=M.paint(0x1a2029),cov=new THREE.MeshStandardMaterial({color:0x9aa6b3,metalness:.7,roughness:.45});
  box(bd,.62,1.72,.05,M.paint(0x20262f),-.27,-.2,0);box(bd,.56,1.66,.056,M.paint(0x2b3542),-.27,-.2,0);
  box(bd,.52,1.7,.02,pcb,.38,-.2,0);box(bd,1.24,.5,.02,pcb,0,1.0,0);box(bd,1.24,.24,.02,pcb,0,-1.24,0);
  [[.38,.35,.34,.34],[.38,-.12,.3,.24],[.36,-.55,.22,.22],[.45,-.85,.24,.16],[.3,1.0,.3,.24],[.0,1.08,.18,.16]].forEach(([x,y,w,h],i)=>{box(bd,w,h,.035,i%2?cov:chipM,x,y,.025)});
  for(let k=0;k<46;k++)box(bd,.02+rnd()*.03,.018,.014,k%3?cov:M.brass(),.16+rnd()*.44,-1.0+rnd()*1.55,.016);
  for(const q of[[-.5,1.22],[-.3,1.02]]){cyl(bd,.085,.07,M.dark(),q[0],q[1],0,'z');cyl(bd,.05,.02,M.glass(0x4fa8ff,.6),q[0],q[1],.04,'z')}
  cyl(bd,.1,.05,steel,.45,-1.24,.02,'z');
  const chip=new THREE.Group();chip.position.set(-.1,-1.24,.03);bd.add(chip);const chM=new THREE.MeshStandardMaterial({color:0x1b222d,metalness:.3,roughness:.4,emissive:0x4dffa0,emissiveIntensity:0});box(chip,.26,.17,.04,chM,0,0,0);for(let k=0;k<9;k++)for(const s of[-1,1])box(chip,.012,.03,.012,M.brass(),-.11+k*.0275,s*.097,-.012);
  // ---- display with a live screen
  const cv=document.createElement('canvas');cv.width=540;cv.height=1120;const cx=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const sW=1.33,sH=2.76,ux=x=>(x/sW+.5)*540,uy=y=>(.5-y/sH)*1120;const cols=['#ff6b5a','#ffb43a','#3ecf8e','#4fa8ff','#a77bff','#ff7ac0','#2fc6d6','#f3d14b'];
  const IC=[];for(let r=0;r<5;r++)for(let c=0;c<4;c++)IC.push([ux(TAP[0])+(c-2)*118,uy(TAP[1])+(r-3)*142+(r==4?90:0)]);
  const icon=(x,y,s,i)=>{cx.fillStyle=cols[(i*3+1)%8];cx.beginPath();cx.roundRect(x-s/2,y-s/2,s,s,s*.25);cx.fill();cx.strokeStyle=cx.fillStyle='rgba(255,255,255,.94)';cx.lineWidth=s*.07;cx.lineCap='round';cx.beginPath();const q=s*.22;
    if(i%5==0){cx.arc(x,y,q,0,7);cx.stroke()}else if(i%5==1){cx.moveTo(x-q,y+q);cx.lineTo(x-q*.2,y-q*.6);cx.lineTo(x+q*.4,y+q*.3);cx.lineTo(x+q,y-q);cx.stroke()}else if(i%5==2){cx.roundRect(x-q,y-q*.8,q*2,q*1.5,q*.4);cx.stroke()}else if(i%5==3){for(let k=-1;k<2;k++){cx.moveTo(x-q,y+k*q*.75);cx.lineTo(x+q,y+k*q*.75)}cx.stroke()}else{cx.moveTo(x-q*.6,y-q);cx.lineTo(x+q,y);cx.lineTo(x-q*.6,y+q);cx.closePath();cx.fill()}};
  let last=-1;const draw=(op,press,m)=>{const key=op*1000+press*10+m*7777;if(Math.abs(key-last)<1e-4)return;last=key;const g=cx.createLinearGradient(0,0,540,1120);g.addColorStop(0,'#16306b');g.addColorStop(.55,'#3b3f94');g.addColorStop(1,'#a14a86');cx.fillStyle=g;cx.fillRect(0,0,540,1120);
    cx.fillStyle='#fff';cx.textAlign='center';cx.font='700 104px "Saira Condensed"';cx.fillText('10:24',270,140);cx.font='700 32px "Saira Condensed"';cx.fillText('Thursday',270,188);
    IC.forEach((p,i)=>icon(p[0],p[1],i==14?82*(1-.14*press):82,i==14?4:i+1-(i%5==3?1:0)));
    if(op>0){const p=IC[14],w=lerp(82,560,op),h=lerp(82,1140,op),X=lerp(p[0],270,op),Y=lerp(p[1],560,op);cx.save();cx.beginPath();cx.roundRect(X-w/2,Y-h/2,w,h,lerp(20,40,op));cx.clip();const q=cx.createLinearGradient(0,0,0,1120);q.addColorStop(0,'#0f2f3a');q.addColorStop(1,'#0c7f78');cx.fillStyle=q;cx.fillRect(0,0,540,1120);cx.globalAlpha=ss(.35,1,op);
      cx.fillStyle='#ffb43a';cx.beginPath();cx.roundRect(90,170,360,360,40);cx.fill();cx.fillStyle='#ff6b5a';cx.beginPath();cx.arc(270,350,110,0,7);cx.fill();cx.fillStyle='#0f2f3a';cx.beginPath();cx.arc(270,350,30,0,7);cx.fill();
      cx.fillStyle='#fff';cx.font='800 60px "Saira Condensed"';cx.fillText('NOW PLAYING',270,625);for(let k=0;k<27;k++){const h=20+70*Math.abs(Math.sin(k*.9+m*5)*Math.cos(k*.37+m*3));cx.fillRect(68+k*15,740-h/2,8,h)}
      cx.beginPath();cx.arc(270,900,72,0,7);cx.fill();cx.fillStyle='#0c7f78';cx.fillRect(245,868,18,64);cx.fillRect(277,868,18,64);cx.restore()}tex.needsUpdate=true};
  const scr=mesh(G,(()=>{const g=new THREE.ShapeGeometry(rr(sW,sH,.15),14),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/sW+.5,p.getY(i)/sH+.5);return g})(),new THREE.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,side:THREE.DoubleSide}));
  const scrB=mesh(G,new THREE.ShapeGeometry(rr(sW+.02,sH+.02,.15),14),new THREE.MeshBasicMaterial({color:0x05080d,side:THREE.DoubleSide}));
  // ---- touch grid: diamonds on two layers
  const strip=(n,len,pitch,vert)=>{const s=[];const w=pitch*.40;for(let k=0;k<n;k++){s.push(k)}const pos=[];const tri=(a,b,c)=>pos.push(...a,0,...b,0,...c,0);const P=(u,v)=>vert?[v,u]:[u,v];for(let k=0;k<n;k++){const c=(k-(n-1)/2)*pitch+pitch/2;tri(P(c-w,0),P(c,-w),P(c+w,0));tri(P(c-w,0),P(c+w,0),P(c,w))}tri(P(-len/2,-.006),P(len/2,-.006),P(len/2,.006));tri(P(-len/2,-.006),P(len/2,.006),P(-len/2,.006));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g};
  const gc=new THREE.Group(),gr=new THREE.Group();G.add(gc,gr);const mk=(c)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,toneMapped:false});
  const cG=strip(NY,2.74,DY,true),rG=strip(NX,1.29,DX,false);const colM=[...Array(NX)].map((_,i)=>{const m=mk(0x35b6ff);mesh(gc,cG,m,gx(i),0,0);return m}),rowM=[...Array(NY)].map((_,j)=>{const m=mk(0xffa02e);mesh(gr,rG,m,0,gy(j),0);return m});
  const flex=mk(0xffa02e);const fx=mesh(G,new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0xc8752c,metalness:.3,roughness:.5,side:THREE.DoubleSide}));
  // ---- glass
  const glass=mesh(G,new THREE.ExtrudeGeometry(rr(PW-.075,PH-.075,.175),{depth:.028,bevelEnabled:false,curveSegments:14}),new THREE.MeshStandardMaterial({color:0xaee2ff,metalness:.1,roughness:.04,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));
  const gEdge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rr(PW-.075,PH-.075,.175).getPoints(14).map(p=>V(p.x,p.y,.028))),new THREE.LineBasicMaterial({color:0x9fe4ff,transparent:true,opacity:.8}));G.add(gEdge);
  // ---- charge pillars (map view) and charge dots (macro view)
  const NN=NX*NY,pil=new THREE.InstancedMesh(new THREE.BoxGeometry(DX*.5,DY*.5,1).translate(0,0,.5),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.1,roughness:.45}),NN);pil.frustumCulled=false;G.add(pil);const cA=new THREE.Color(),cHi=new THREE.Color(0x2fb4ff),cLo=new THREE.Color(0xff1608),cSc=new THREE.Color(0xffa02e),m4=new THREE.Matrix4();
  const NP=16,near=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)if(Math.abs(gx(i)-TAP[0])<.62&&Math.abs(gy(j)-TAP[1])<.62)near.push([gx(i),gy(j)]);
  const nd=near.length*NP,dp=new Float32Array(nd*3),dc=new Float32Array(nd*3),dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('color',new THREE.BufferAttribute(dc,3));
  const pts=new THREE.Points(dg,new THREE.PointsMaterial({size:.03,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));pts.frustumCulled=false;G.add(pts);const sd=[...Array(nd)].map(()=>[rnd()*2-1,rnd()*2-1,rnd(),rnd()*6.28,rnd()]);
  const cross=new THREE.Group();G.add(cross);const crM=M.glow(0x4dffa0,1.5);{const r=mesh(cross,new THREE.TorusGeometry(.13,.009,8,48),crM);for(let k=0;k<4;k++){const a=k*Math.PI/2;box(cross,k%2?.014:.12,k%2?.12:.014,.014,crM,.13*Math.cos(a),.13*Math.sin(a),0)}}
  // ---- hand (organic surface). The fingertip pad rests at the origin, the glass is z = 0
  const n0=[0,-.02,.158],n1=[0,-.36,.40],n2=[0,-.70,.90],n3=[0,-1.42,1.18],W0=[-.34,-2.35,1.25];
  const hand=(x,y,z)=>{let d=limb(x,y,z,n0,n1,.150,.158);d=smin(d,limb(x,y,z,n1,n2,.160,.176),.05);d=smin(d,limb(x,y,z,n2,n3,.176,.205),.05);
    d=smin(d,limb(x,y,z,[-.05,-1.5,1.15],[-.2,-2.2,1.2],.27,.27),.16);d=smin(d,limb(x,y,z,[-.52,-1.5,1.2],[-.42,-2.2,1.22],.25,.25),.2);
    for(let k=0;k<3;k++){const X=-.33-k*.27,o=k*.05;let e=limb(x,y,z,[X+.05,-1.42-o,1.2],[X,-1.0-o,.93+o*.6],.185-k*.012,.165-k*.012);e=smin(e,limb(x,y,z,[X,-1.0-o,.93+o*.6],[X+.02,-1.32-o,.66+o],.162-k*.012,.15-k*.012),.04);d=smin(d,e,.035)}
    let th=limb(x,y,z,[.02,-2.0,1.0],[.2,-1.6,.74],.2,.165);th=smin(th,limb(x,y,z,[.2,-1.6,.74],[.0,-1.22,.62],.16,.14),.05);d=smin(d,th,.08);
    d=smin(d,limb(x,y,z,W0,[-.36,-3.9,1.45],.29,.36),.22);
    return Math.max(d,-z)};
  const skin=new THREE.MeshStandardMaterial({color:0xc98d68,metalness:0,roughness:.55}),H=new THREE.Group();sc.add(H);const hb=[-1.2,-3.2,-.02,.55,.25,1.85];
  const hg=blob(hand,hb,.028),hS=mesh(H,hg,skin),hx=xray(0xffb27a,.75,.05),hX=mesh(H,hg,hx);
  const nail=mesh(H,blob((x,y,z)=>{const q=(y+.115)*-.58+(z-.225)*.42,u=(y+.115)*.68+(z-.225)*.73;return Math.max(Math.hypot(x/.098,q/.13,(u-.02)/.09)-1,-1)*.05},[-.13,-.35,.05,.13,.1,.42],.01),new THREE.MeshStandardMaterial({color:0xe9b79a,metalness:0,roughness:.25}));
  // ---- wool glove over the same hand
  const knit=(x,y,z)=>{const u=(-y*.75+z*.45);return .011*Math.sin(u*62)*Math.cos(Math.atan2(x,z-.2-u*.55)*12)};
  const gl=mesh(H,blob((x,y,z)=>hand(x,y,z)-.055-knit(x,y,z),[-1.3,-3.2,-.08,.65,.32,1.95],.022),new THREE.MeshStandardMaterial({color:0x9c2430,metalness:0,roughness:.95}));
  // ---- head with a cold nose
  const HD=new THREE.Group();sc.add(HD);const head=(x,y,z)=>{ // nose tip at the origin, face looks to -z
    let d=(Math.hypot(x/1.36,(y-.62)/1.72,(z-2.02)/1.66)-1)*1.36;d=smin(d,limb(x,y,z,[0,-.62,1.12],[0,-.7,1.6],.42,.6),.5);
    d=smin(d,limb(x,y,z,[0,.62,.62],[0,.03,.21],.13,.205),.16);for(const s of[-1,1]){d=smin(d,Math.hypot(x-s*.17,y+.02,z-.36)-.13,.08);d=smin(d,limb(x,y,z,[s*.2,.78,.55],[s*.75,.72,.82],.1,.1),.18);d=smin(d,(Math.hypot((x-s*1.36)/.16,(y-.42)/.42,(z-2.0)/.27)-1)*.16,.08)}
    const lip=limb(x,y,z,[-.27,-.42,.70],[.27,-.42,.70],.09,.09);d=smin(d,lip,.08);d=Math.max(d,-(limb(x,y,z,[-.32,-.42,.56],[.32,-.42,.56],.035,.035)));
    d=smin(d,limb(x,y,z,[0,-.8,2.3],[0,-2.2,2.7],.72,.78),.3);return d};
  mesh(HD,blob(head,[-1.75,-2.0,-.05,1.75,2.5,3.9],.05),new THREE.MeshStandardMaterial({color:0xc98d68,metalness:0,roughness:.6}));
  const hat=(x,y,z)=>{const d=(Math.hypot(x/1.47,(y-.62)/1.86,(z-2.05)/1.78)-1)*1.47;const p=y-1.12-(z-2)*-.12;const b=Math.max(d-.09,Math.abs(p-.14)-.17);return Math.min(Math.max(d-.012*Math.sin(Math.atan2(x,z-2)*46),-p),b-.01*Math.sin(Math.atan2(x,z-2)*46),Math.hypot(x,y-2.72,z-2.05)-.34-.03*Math.sin(x*30)*Math.sin(y*30)*Math.sin(z*30))};
  mesh(HD,blob(hat,[-1.8,.7,.0,1.8,3.2,4.1],.045),new THREE.MeshStandardMaterial({color:0x2f7fc4,metalness:0,roughness:.95}));
  for(const s of[-1,1]){mesh(HD,new THREE.SphereGeometry(.13,24,18),M.paint(0xf4f4f0),s*.44,.52,.50).scale.set(1,1,.8);mesh(HD,new THREE.SphereGeometry(.07,20,14),M.paint(0x1c140f),s*.45,.5,.41).scale.set(1,1,.6)}
  const red=mesh(HD,new THREE.SphereGeometry(.1,20,14),M.paint(0xe0604a),0,.03,.1);red.visible=false;
  const spot=new THREE.PointLight(0xffe2c0,0,6,1.5);sc.add(spot);const tl=new THREE.PointLight(0x4fc8ff,0,2.2,1.6);G.add(tl);
  // ---------------------------------------------------------------- motion
  const pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t));
  const update=(t)=>{
    const hook=t<T[2];
    // e: how far the layers are pulled apart
    const e=hook?.55:t<T[3]?ss(T[2]+1.5,T[2]+3.4,t):t<T[5]-.6?lerp(1,.42,ss(T[4]-.9,T[4]-.1,t)):t<T[6]+.4?ss(T[5]-.7,T[5]+.1,t)*.58+.42:1-ss(T[7]-.45,T[7]+.05,t);
    const zG=lerp(.052,.62,e),zC=lerp(.044,.36,e),zR=lerp(.036,.25,e),zD=lerp(.03,.02,e),zB=lerp(-.035,-.36,e),zK=lerp(-.075,-.62,e);
    glass.position.z=gEdge.position.z=zG;gc.position.z=zC;gr.position.z=zR;scr.position.z=zD;scrB.position.z=zD-.006;bd.position.z=zB;back.position.z=zK;bump.position.z=zK-.04;
    sh.set(4);if(!hook){const p=lerp(1.75,-1.75,ss(T[2]+.3,T[2]+2.0,t));sh.ax.y=-1;sh.solid.normal.set(0,-1,0);sh.clear.normal.set(0,1,0);sh.set(-p)}else{sh.solid.normal.set(0,1,0);sh.clear.normal.set(0,-1,0)}
    const map=pulse(T[5]-.25,T[7]-.05,t,.5),macro=t>=T[4]-.2&&t<T[5]+.1,late=t>T[7]-.5;
    sh.strength(map>.5||macro?.4:.8);
    const op=pulse(tOpen,T[8]-.05,t,.45)+(t>tNose+.12?ss(tNose+.12,tNose+.6,t):0),press=(t>T[7]-.2&&t<tOpen?1:0);draw(op,press,op>.99?Math.round(t*10)/10%7:0);
    const under=!hook&&t<T[2]+1.4||late;scr.material.opacity=under?1:t<T[3]?lerp(1,.8,ss(T[2]+1.4,T[2]+2,t)):lerp(.8,.16,ss(T[3]-.3,T[3]+.4,t));if(hook)scr.material.opacity=.85;scr.material.opacity*=1-.8*map;scr.material.color.setScalar(late?.95:.8);scrB.visible=t<T[6]-.05||late;
    // finger
    const gloveOn=t>T[8]-.15&&t<T[9]-.1;let hz=3,hy=0;
    if(hook){hz=.012*Math.max(0,1-ss(0,.25,t));hy=0}
    else if(t<T[7]+.2&&t>T[4]-1){const u=ss(tTap-.75,tTap,t);hz=lerp(2.2,0,u);}
    else if(t<T[8]-.1&&t>T[7]){hz=1.9*ss(T[7]+.25,T[7]+.9,t)}
    else if(gloveOn){const c=(q)=>pulse(q,q+.62,t,.2);hz=.55*(1-Math.max(ss(T[8]+.2,T[8]+.6,t)*(1-ss(T[8]+1.6,T[8]+1.9,t)),c(T[8]+2.2),c(T[8]+2.95),ss(T[8]+3.65,T[8]+3.85,t)))+(gloveOn?.05:0)}
    const pr=hook?ss(.05,.7,t)*.6+.4*Math.abs(Math.sin(t*3.2)):0;H.visible=hz<2.15&&(hook||t>tTap-.8&&t<T[9]-.1);H.position.set(TAP[0],TAP[1]-.0,zG+.028+hz);H.scale.set(1+pr*.03,1+pr*.012,1-pr*.03);
    gl.visible=gloveOn;hS.visible=nail.visible=!gloveOn&&map<.4;hX.visible=!gloveOn&&map>.02;hx.uniforms.k.value=.55*map;hx.uniforms.b.value=.03*map;
    const w=gloveOn?0:clamp(1-hz/.35);// electrical touch strength; wool keeps it near zero
    // grid look
    const cI=t<T[3]-.1?(hook?1:ss(T[2]+1.6,T[2]+2.6,t)):1,sc0=T[6]+.1,sr=pulse(sc0,T[6]+3.0,t,.2),sj=((t-sc0)/1.25*NY)%NY;
    colM.forEach((m,i)=>{const on=t<T[3]-.1?cI:t<T[3]+3?Math.max(.12,ss(T[3]+.02+i*.03,T[3]+.2+i*.03,t)):1;m.opacity=(late&&!gloveOn?.0:.62)*on*(1-.55*map);m.color.setHex(0x35b6ff).multiplyScalar(on)});
    rowM.forEach((m,j)=>{const on=t<T[3]-.1?cI:t<T[3]+3?Math.max(.1,ss(T[3]+.62+j*.017,T[3]+.8+j*.017,t)):1,h=sr*Math.exp(-((j-sj)**2)/1.2);m.opacity=(late&&!gloveOn?.0:.62)*on*(1-.55*map)+h*.5;m.color.setHex(0xffa02e).multiplyScalar(on*(1+h*1.6))});
    if(gloveOn){const q=pulse(T[8],T[9],t,.35);colM.forEach(m=>m.opacity=.0*q);rowM.forEach(m=>m.opacity=0)}
    // flex cable grid -> chip
    fx.visible=!late&&(t>T[2]+1.5||hook);if(fx.visible){fx.geometry.dispose();const c=new THREE.CatmullRomCurve3([V(0,-1.36,zR),V(0,-1.44,zR-.03),V(0,-1.45,lerp(zR,zB,.55)),V(0,-1.42,zB+.03),V(-.05,-1.33,zB+.03)]).getPoints(24),p=[];for(let k=0;k<24;k++){const a=c[k],b=c[k+1],q=.13;p.push(a.x-q,a.y,a.z,a.x+q,a.y,a.z,b.x+q,b.y,b.z,a.x-q,a.y,a.z,b.x+q,b.y,b.z,b.x-q,b.y,b.z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();fx.geometry=g}
    chM.emissiveIntensity=sr*(.35+.35*Math.abs(Math.sin(t*22)));
    // pillars
    const found=ss(T[6]+2.9,T[6]+3.5,t);pil.visible=map>.01;if(pil.visible){let n=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const d=dip(gx(i),gy(j),TAP)*w,h=.30*(1-.86*d)*map*(1+.02*Math.sin(t*6+i*1.7+j*2.3)),s=sr*Math.exp(-((j-sj)**2)/1.2);m4.makeScale(1,1,Math.max(.004,h));m4.setPosition(gx(i),gy(j),zC+.005);pil.setMatrixAt(n,m4);cA.copy(cHi).lerp(cLo,clamp(d*1.6)).lerp(cSc,clamp(s*1.3)).multiplyScalar(.42+.3*d+s*.9);pil.setColorAt(n++,cA)}pil.instanceMatrix.needsUpdate=true;pil.instanceColor.needsUpdate=true}
    glass.material.opacity=.13*(1-.75*map);
    cross.visible=found>0&&t<T[7]-.1;cross.position.set(TAP[0],TAP[1],zC+.31);cross.scale.setScalar(lerp(3.2,1,found));
    // charge dots
    const dv=hook?1:t<T[3]?0:t<T[5]+.3?ss(T[3]+1.7,T[3]+2.5,t)*(1-ss(T[5]-.2,T[5]+.25,t)):0;pts.visible=dv>0;pts.material.opacity=dv;pts.material.size=hook?.034:.036;
    if(dv>0){const theft=hook?ss(T[1]-.1,T[1]+.5,t):ss(tTap-.1,tTap+.5,t),gap=zC-zR;near.forEach((q,a)=>{const d=dip(q[0],q[1],TAP)*theft*(hook?1:w);for(let k=0;k<NP;k++){const o=a*NP+k,s=sd[o];let x=q[0]+s[0]*.026,y=q[1]+s[1]*.026,z=zR+gap*(.12+.76*(.5+.5*Math.sin(t*2.2*(.6+s[4])+s[3])));let r=.12,g=.55,b=1.0;if(s[2]<d*.92){const u=((t*(.85+.5*s[4])+s[3])%1.0),v=ss(0,1,u);const a1=ss(0,.45,u),a2=Math.max(0,(u-.35)/.65);x=lerp(x,TAP[0]+s[0]*.06,a1);y=lerp(y,TAP[1]-.02+s[1]*.05,a1)-.62*a2*a2;z=lerp(z,zG+.12,a1)+.62*a2;r=2.8;g=1.5;b=.3;const f=u>.85?(1-u)/.15:1;r*=f;g*=f;b*=f}dp[o*3]=x;dp[o*3+1]=y;dp[o*3+2]=z;dc[o*3]=r;dc[o*3+1]=g;dc[o*3+2]=b}});dg.attributes.position.needsUpdate=dg.attributes.color.needsUpdate=true}
    const gh=hook?ss(T[1]-.25,T[1]+.35,t):macro?ss(tTap-.15,tTap+.35,t):0;skin.transparent=gh>0;skin.opacity=1-.86*gh;skin.depthWrite=gh<.5;skin.side=THREE.FrontSide;if(hook||macro){hX.visible=gh>.01;hx.uniforms.k.value=.8*gh;hx.uniforms.b.value=.05*gh;nail.visible=gh<.5}
    tl.intensity=(hook?ss(T[1]-.1,T[1]+.5,t):0)*.12+(macro?w*.12:0);tl.position.set(TAP[0]+.1,TAP[1]-.1,zG-.12);
    // head
    const hd=t>T[9]-.1;HD.visible=hd;const nz=lerp(1.5,0,ss(T[9]-.1,tNose,t))+.32*pulse(tNose+.45,D.end+2,t,.5);HD.position.set(TAP[0],TAP[1],zG+.03+Math.max(0,nz));HD.rotation.x=0;spot.intensity=hd?5:0;spot.position.set(3,1.5,-.3);
    // camera
    const X=TAP[0],Y=TAP[1];
    if(t<T[2]-.02)camPath(cam,[[0,V(X+2.55,Y+.75,1.55),V(X-.02,Y-.12,.50),36],[T[1]+.1,V(X+1.25,Y+.42,.62),V(X-.0,Y-.02,.46),34,1.5],[T[2],V(X+1.05,Y+.6,.75),V(X,Y,.46),34,1.6]],t,.04);
    else if(t<T[4]-.1)camPath(cam,[[0,V(3.0,1.3,5.6),V(0,.05,0),39],[T[2]+2.8,V(-5.2,1.7,5.2),V(0,-.05,.0),39,2.0],[T[3]+.5,V(-1.3,-1.5,3.6),V(.05,-.1,.25),38,1.1],[T[3]+2.2,V(X-.75,Y-.62,1.15),V(X,Y,.3),36,1.5]],t,.05);
    else if(t<T[5]-.1)camPath(cam,[[0,V(X+2.3,Y+.55,1.5),V(X,Y-.12,.62),40],[tTap+.1,V(X+1.35,Y+.3,.72),V(X,Y-.03,.36),36,1.3],[T[5],V(X+1.2,Y+.5,.85),V(X,Y-.02,.36),36,2.0]],t,.03);
    else if(t<T[7]-.5)camPath(cam,[[0,V(X+1.5,Y+1.9,2.1),V(X-.02,Y-.02,.42),38],[T[6]+.9,V(-2.0,-3.1,4.4),V(.0,-.22,.1),40,1.4],[T[6]+3.2,V(X-.35,Y+.75,2.75),V(X,Y+.02,.4),38,1.5]],t,.05);
    else if(t<T[8]-.1)camPath(cam,[[0,V(1.1,.35,5.0),V(.05,-.1,.05),38],[T[8]-.2,V(-.6,.5,6.2),V(0,-.05,0),38,2.6]],t,.03);
    else if(t<T[9]-.1)camPath(cam,[[0,V(2.7,.5,3.4),V(.1,-.32,.35),39],[T[8]+2.0,V(-2.0,.3,3.9),V(.1,-.38,.3),39,1.2]],t,.04);
    else camPath(cam,[[0,V(5.9,.9,2.4),V(0,.0,1.05),42],[D.end-.4,V(5.0,.55,2.5),V(0,-.05,.75),40,2.2]],t,.02);
  };
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.28,t)*(1-ss(b-.22,b,t)),X=TAP[0],Y=TAP[1],zG=glass.position.z,zC=gc.position.z,zR=gr.position.z;
    o.head("IT CAN'T FEEL\nYOU PRESS",k(-.4,T[1]-.1),['#fff','#ff6a55'],290,140);o.head('A TINY THEFT',k(T[1]+.1,T[2]-.05),'#ffc21a',290,150);
    o.label(V(.45,1.1,zG),'COVER GLASS',-60,-200,k(T[2]+2.7,T[3]-.1));o.label(V(-.3,-.2,zC),'TOUCH GRID',-190,-60,k(T[2]+3.0,T[3]-.1),'#ffc21a');o.label(V(-.3,-1.2,0),'DISPLAY',190,190,k(T[2]+3.3,T[3]-.1),'#a77bff');
    o.head('COLUMNS',k(T[3]-.05,T[3]+.66),'#5cc8ff',290,150);o.head('+ ROWS',k(T[3]+.66,T[3]+1.6),'#ffb43a',290,150);o.label(V(gx(6),gy(17),(zC+zR)/2),'POCKET OF CHARGE',60,-330,k(T[3]+2.6,T[4]-.1),'#7fe3ff');
    o.head('YOU CONDUCT\nELECTRICITY',k(T[4],tTap),['#fff','#7fe3ff'],290,125);o.head('CHARGE STOLEN',k(tTap+.2,T[5]-.1),'#ffc21a',290,135);
    o.label(V(X,Y,zC+.06),'WEAK SPOT',220,-300,k(T[5]+.6,T[6]-.05),'#ff6a55');
    o.head('100+ CHECKS\nA SECOND',k(T[6]+.9,T[6]+3.0),['#ffb43a','#fff'],290,130);o.label(V(-.1,-1.24,bd.position.z+.05),'TOUCH CHIP',170,170,k(T[6]+1.1,T[6]+2.9),'#4dffa0');
    o.head('FOUND YOU',k(T[6]+3.3,T[7]-.4),'#4dffa0',290,150);
    o.head('WOOL BLOCKS IT',k(T[8]+.5,T[8]+2.1),'#ff6a55',290,130);o.head('NO TOUCH',k(T[8]+2.3,T[9]-.1),'#ff6a55',290,150);
    o.head('NOSE WORKS TOO',k(tNose+.1,D.end+1),'#4dffa0',290,130)};
  return {update,over}};
