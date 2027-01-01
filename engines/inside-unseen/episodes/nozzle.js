import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,blob,limb,smin,camPath,ss,clamp,lerp,rnd} from '/core.js';
// 1 unit = 5 cm. The nozzle is built lying flat (spout towards -x, hose at +x) in group N, which is then tipped so the spout points down into the car.
// Mechanism after US patent 4,031,930: flow past a narrow ring gap makes suction; the suction chamber is vented by a thin tube that ends in a hole at the spout tip;
// hole covered -> diaphragm rises -> latch pin rises -> balls fall inwards -> plunger (the lever's pivot) drops -> spring shuts the main valve although the hand still squeezes.
const TAU=Math.PI*2,TIP=.62,VX=2.1,FX=.9,FY0=-.95,HX=3.6,LIFT=.19,DY=.92;
const SP=[[3.75,.38,0,.25],[3.1,.38,0,.30],[2.55,.38,0,.33],[2.16,.34,0,.33],[VX,.08,0,.27]],DN=[[VX,-.07,0,.25],[1.98,-.27,0,.27],[1.5,-.27,0,.27],[.95,-.08,0,.31],[.42,0,0,.31],[.14,0,0,.215],[-.15,0,0,.26],[-.6,0,0,.18],[-1.3,-.01,0,.165],[-2.0,-.16,0,.165],[-3.0,-.61,0,.165],[-4.0,-1.08,0,.165]];
// tube of changing radius; attribute s = length along it. tb = table [s,volume,point,radius]
function flowTube(A,seg=160,rad=22,cap=1){const C3=new THREE.CatmullRomCurve3(A.map(a=>V(a[0],a[1],a[2])),false,'centripetal'),P=[],S=[],I=[],tb=[];let s=0,vol=0,pp=null,n=V(0,0,1);
  for(let i=0;i<=seg;i++){const u=i/seg,q=u*(A.length-1),k=Math.min(A.length-2,Math.floor(q)),f=q-k,e=f*f*(3-2*f),r=lerp(A[k][3],A[k+1][3],e),p=C3.getPoint(u),t=C3.getTangent(u);if(pp){const d=p.distanceTo(pp);s+=d;vol+=d*r*r}pp=p;
    n.sub(t.clone().multiplyScalar(n.dot(t))).normalize();const b=t.clone().cross(n);tb.push([s,vol,p,r,n.clone(),b.clone(),t]);for(let j=0;j<rad;j++){const a=j/rad*TAU;P.push(p.x+r*(Math.cos(a)*n.x+Math.sin(a)*b.x),p.y+r*(Math.cos(a)*n.y+Math.sin(a)*b.y),p.z+r*(Math.cos(a)*n.z+Math.sin(a)*b.z));S.push(s)}}
  for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*rad+j,b=i*rad+(j+1)%rad;I.push(a,b,a+rad,b,b+rad,a+rad)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('s',new THREE.Float32BufferAttribute(S,1));g.setIndex(I);g.computeVertexNormals();return{g,tb,L:s,Vol:vol}}
const look=(tb,key,x)=>{let a=0,b=tb.length-1;while(b-a>1){const m=(a+b)>>1;tb[m][key]<=x?a=m:b=m}const A=tb[a],B=tb[b],u=clamp((x-A[key])/Math.max(1e-6,B[key]-A[key]));return{s:lerp(A[0],B[0],u),p:A[2].clone().lerp(B[2],u),r:lerp(A[3],B[3],u),n:A[4],b:A[5],t:A[6]}};
// liquid: cut off above world height h, shown only for a<s<b, streaks travel with ph
const liq=(al=.5,o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{h:{value:99},a:{value:-9},b:{value:99},ph:{value:0},t:{value:0},al:{value:al},k:{value:1},dp:{value:new THREE.Color(o.dp||0xb9780c)},hi:{value:new THREE.Color(o.hi||0xffd873)}},
  vertexShader:`attribute float s;varying float vs;varying vec3 w,n;void main(){vs=s;vec4 W=modelMatrix*vec4(position,1.);w=W.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*W;}`,
  fragmentShader:`uniform float h,a,b,ph,t,al,k;uniform vec3 dp,hi;varying float vs;varying vec3 w,n;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){if(w.y>h||vs<a||vs>b)discard;vec3 e=normalize(cameraPosition-w);float f=1.-abs(dot(normalize(n),e));
 if(h<90.&&!gl_FrontFacing){vec3 P=cameraPosition+(w-cameraPosition)*((h-cameraPosition.y)/(w.y-cameraPosition.y));float m=.5+.5*sin(P.x*7.+t*2.6+2.5*ns(P.xz*2.+t*.5))*sin(P.z*6.-t*2.+2.*ns(P.zx*2.-t*.4));if(cameraPosition.y>h){gl_FragColor=vec4(mix(dp*1.25,hi*.95,.25+.5*m*m),min(1.,al*1.5));return;}}
 float q=atan(n.z,n.y),st=k<.05?.4:ns(vec2(vs*2.2-ph*2.2,q*2.6))*.6+.4*ns(vec2(vs*6.-ph*6.,q*6.));vec3 c=mix(dp,hi,pow(f,1.6)*.8)+hi*smoothstep(.45,.95,st)*.32*k;gl_FragColor=vec4(c,al*(.75+.5*f+.25*st));}`});
const noS=(g)=>{g.setAttribute('s',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count),1));return g};
const lathe=(P,a0=0,a1=TAU,seg=56)=>new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(q[0],q[1])),seg,a0,a1);
const spring=(r,turns,w=.022)=>{const p=[];for(let i=0;i<=turns*20;i++){const a=i/20*TAU;p.push(V(r*Math.cos(a),i/(turns*20),r*Math.sin(a)))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),turns*26,w,7)};

export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron(),cw=(w,n=0)=>D.C.filter(c=>c[2].toLowerCase().includes(w))[n][0];
  sc.environmentIntensity=.42;sc.fog.near=22;sc.fog.far=60;
  const N=new THREE.Group();N.position.set(1.0,3.0,0);N.rotation.z=TIP;sc.add(N);N.updateMatrixWorld(true);const L=(x,y,z=0)=>N.localToWorld(V(x,y,z)),dir=(x,y,z=0)=>V(x,y,z).applyAxisAngle(V(0,0,1),TIP);
  // ---- ground
  const gr=new THREE.GridHelper(60,48,0x1f5f86,0x12324a);gr.position.y=-5.6;gr.material.transparent=true;gr.material.opacity=.4;sc.add(gr);const fl=mesh(sc,new THREE.CircleGeometry(50,48),new THREE.MeshStandardMaterial({color:0x0b141f,roughness:1}),0,-5.62,0);fl.rotation.x=-Math.PI/2;
  // ---- nozzle body (smooth casting), spout, hose, guard: all in the scan shell
  const sh=new Shell(sc,V(1,0,0),{k:.5,base:.012}),SN=new THREE.Group();sh.g.add(SN);SN.position.copy(N.position);SN.rotation.copy(N.rotation);
  const put=(geo,mat,edges=false)=>{const g=sh.add(geo,mat,edges);SN.add(g);return g},red=()=>new THREE.MeshStandardMaterial({color:0xa8261f,metalness:.15,roughness:.42}),met=()=>new THREE.MeshStandardMaterial({color:0xb4bec8,metalness:.9,roughness:.3}),blk=()=>new THREE.MeshStandardMaterial({color:0x1b2026,metalness:.1,roughness:.65});
  const body=(x,y,z)=>{let d=limb(x,y,z,[.15,0,0],[1.4,-.05,0],.40,.50);d=smin(d,limb(x,y,z,[1.4,-.05,0],[2.3,.12,0],.50,.56),.25);d=smin(d,limb(x,y,z,[2.3,.25,0],[3.7,.38,0],.54,.40),.25);d=smin(d,Math.max(Math.hypot(x-FX,z)-.50,Math.abs(y-.86)-.50),.16);d=smin(d,Math.max(Math.hypot(x-VX,z)-.40,Math.abs(y-.62)-.44),.16);d=smin(d,limb(x,y,z,[FX,-.3,0],[FX,-.66,0],.26,.24),.14);return smin(d,limb(x,y,z,[VX,-.3,0],[VX,-.56,0],.22,.17),.14)};
  put(blob(body,[-.45,-1.1,-.75,4.25,1.55,.75],.05),red());
  const spA=[[.1,0,0,.25],[-.5,0,0,.235],[-1.3,-.01,0,.21],[-2.0,-.16,0,.21],[-3.0,-.61,0,.21],[-4.02,-1.09,0,.21]];put(flowTube(spA,120,30).g,met());
  put(new THREE.CylinderGeometry(.33,.33,.22,36).rotateZ(Math.PI/2),met(),true).position.set(-.15,0,0);
  put(new THREE.CylinderGeometry(.36,.36,.14,36),met(),true).position.set(VX,1.08,0);put(new THREE.CylinderGeometry(.42,.45,.12,40),met(),true).position.set(FX,1.38,0);
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.35,-.35,0),V(.2,-1.1,0),V(.5,-1.85,0),V(1.5,-2.05,0),V(3.0,-1.95,0),V(3.95,-1.5,0),V(4.1,-.4,0),V(3.9,.25,0)],false,'centripetal'),90,.085,12),blk());
  const he=L(3.7,.38),hd=dir(1,0),hose=new THREE.CatmullRomCurve3([he,he.clone().addScaledVector(hd,.8),V(6.5,5.9,0),V(7.6,4.4,-.3),V(7.9,1,-.6),V(8,-5,-1)],false,'centripetal');sh.add(new THREE.TubeGeometry(hose,90,.30,18),blk(),false);
  put(new THREE.CylinderGeometry(.42,.42,.35,8).rotateZ(Math.PI/2),met(),true).position.set(3.85,.38,0);
  // ---- lever: pivot end on the plunger, far end in the hand
  const lev=new THREE.Group();N.add(lev);const lm=new THREE.MeshStandardMaterial({color:0xd5dbe2,metalness:.75,roughness:.32});{const s=new THREE.Shape();s.moveTo(-.12,-.06);s.lineTo(-.12,.05);s.lineTo(1.2,.0);s.lineTo(2.85,.0);s.quadraticCurveTo(3.0,-.05,2.95,-.14);s.lineTo(1.2,-.13);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.24,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.translate(0,0,-.12);mesh(lev,g,lm);cyl(lev,.06,.42,M.brass(),0,0,0,'z')}
  // ---- main valve: disc, seat, stem, spring
  const mV=new THREE.MeshStandardMaterial({color:0x58b6ff,metalness:.3,roughness:.35,emissive:0x1060ff,emissiveIntensity:.2}),val=new THREE.Group();N.add(val);mesh(val,lathe([[0,-.03],[.24,-.03],[.33,.03],[.33,.09],[.1,.11],[.1,.2],[0,.2]]),mV);cyl(val,.045,1.04,steel,0,-.5,0);
  const seat=mesh(N,lathe([[.25,-.05],[.25,-.12],[.42,-.12],[.42,.0],[.33,.0],[.25,-.05]]),M.brass(),VX,0,0);const mSp=new THREE.MeshStandardMaterial({color:0xdfe6ee,metalness:.85,roughness:.25,emissive:0xffa030,emissiveIntensity:0}),spv=mesh(N,spring(.2,6,.026),mSp,VX,.11,0);
  // ---- narrow gap: cone in a ring
  const gapG=new THREE.Group();N.add(gapG);const ringM=M.brass(),RQ=[[.235,.10],[.235,-.02],[.33,-.10],[.38,-.10],[.38,.14],[.33,.14],[.235,.10]];ringM.side=THREE.DoubleSide;ringM.emissive.set(0x6a4408);gapG.add(new THREE.Mesh(lathe(RQ,Math.PI/2,Math.PI).rotateZ(Math.PI/2).translate(.14,0,0),ringM));
  for(const q of[1,-1]){const c=mesh(gapG,new THREE.ShapeGeometry(new THREE.Shape(RQ.map(a=>new THREE.Vector2(.14-a[1],q*a[0])))),new THREE.MeshBasicMaterial({color:0xc98f30,side:THREE.DoubleSide}),0,0,.002);c.renderOrder=3}
  const cq=new THREE.SplineCurve([[.001,.16],[.09,.12],[.165,.03],[.17,-.03],[.10,-.13],[.001,-.17]].map(a=>new THREE.Vector2(...a))).getPoints(40).map(a=>[a.x,a.y]),cone=mesh(gapG,lathe(cq).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0xe8eef5,metalness:.35,roughness:.3,emissive:0x8a9ab0,emissiveIntensity:.25}),.12,0,0);cone.renderOrder=3;
  // ---- suction chamber, rubber disc, pin, balls, plunger
  const xC=xray(0xc08cff,.8,.05);mesh(N,lathe([[.40,DY-.06],[.40,DY+.34],[.30,DY+.42],[0,DY+.44]]),xC,FX,0,0);mesh(N,new THREE.TorusGeometry(.40,.03,10,48).rotateX(Math.PI/2),steel,FX,DY,0);
  const mD=new THREE.MeshStandardMaterial({color:0xff4d6d,metalness:0,roughness:.5,emissive:0xff1040,emissiveIntensity:.18,side:THREE.DoubleSide}),P0=[];for(let i=0;i<=16;i++){const r=.39*i/16;P0.push([r,1-ss(.17,.39,r)])}const mem=mesh(N,lathe(P0),mD,FX,DY,0),plate=cyl(N,.17,.045,mD,FX,DY,0);
  const pin=new THREE.Group();N.add(pin);pin.position.set(FX,DY,0);const mP=new THREE.MeshStandardMaterial({color:0xffc13a,metalness:.7,roughness:.25,emissive:0xff9a10,emissiveIntensity:.2});cyl(pin,.072,.38,mP,0,-.20,0);cyl(pin,.034,.24,mP,0,-.50,0);
  const mG=new THREE.MeshStandardMaterial({color:0x35c98a,metalness:.35,roughness:.4,side:THREE.DoubleSide,emissive:0x0a6a40,emissiveIntensity:.35}),plg=new THREE.Group();N.add(plg);plg.position.x=FX;mesh(plg,lathe([[.085,.70],[.15,.70],[.15,.16],[.085,.16],[.085,.70]],.75,TAU-1.5),mG);cyl(plg,.15,1.14,mG,0,-.41,0);const balls=[0,Math.PI,Math.PI*1.5].map(a=>{const b=mesh(plg,new THREE.SphereGeometry(.058,20,14),M.steel());b.a=a;return b});
  mesh(N,lathe([[.158,.545],[.158,.30],[.27,.30],[.27,.62],[.20,.62],[.158,.545]],.75,TAU-1.5),M.dark(),FX,0,0);
  const sleeve=mesh(N,new THREE.CylinderGeometry(.19,.19,.62,32,1,true),xray(0x7fffc0,.6,.03),FX,-.1,0);
  // ---- thin tube from the hole at the tip, and the suction passage from the gap
  const off=[[-3.86,-1.015],[-3.0,-.61],[-2.0,-.16],[-1.3,-.01],[-.6,0]].map(p=>V(p[0],p[1],.115)),air=new THREE.CatmullRomCurve3([V(-3.9,-1.05,.19),...off,V(-.32,.10,.16),V(-.12,.62,.14),V(.18,1.06,.08),V(.56,1.22,0)],false,'centripetal'),xA=xray(0x7fe9ff,1.15,.12);const aT=mesh(N,new THREE.TubeGeometry(air,200,.042,12),xA);aT.renderOrder=4;xA.depthTest=false;
  const suc=new THREE.CatmullRomCurve3([V(.13,.24,0),V(.16,.45,0),V(.3,.75,0),V(.56,1.03,0)],false,'centripetal'),xS=xray(0xc08cff,1.1,.10),sT=mesh(N,new THREE.TubeGeometry(suc,50,.045,12),xS);sT.renderOrder=4;
  const HL=V(-3.9,-1.05,.205),hole=new THREE.Group();hole.position.copy(HL);N.add(hole);mesh(hole,new THREE.CircleGeometry(.045,24),new THREE.MeshBasicMaterial({color:0x000000}));const hm=M.glow(0x7fe9ff,1.6),hr=mesh(hole,new THREE.TorusGeometry(.06,.014,10,32),hm);const HW=L(HL.x,HL.y,HL.z);
  // ---- fuel inside the nozzle
  const up=flowTube(SP,60),dn=flowTube(DN,260),lU=liq(.42),lD=liq(.42),uM=mesh(N,up.g,lU),dM=mesh(N,dn.g,lD);uM.renderOrder=1;dM.renderOrder=1;
  // ---- filler neck, tank, falling stream
  const tp=L(-4.0,-1.08),td=dir(-3.0,-1.36).normalize(),mo=tp.clone().addScaledVector(td,-1.75),nk=[mo,tp.clone().addScaledVector(td,-.6),tp.clone().addScaledVector(td,.35),V(tp.x-.85,tp.y-1.35,0),V(tp.x-1.05,-2.5,0)],nA=nk.map((p,i)=>[p.x,p.y,p.z,[.50,.42,.40,.38,.38][i]]),neck=flowTube(nA,120,30),xN=xray(0x8fb6d8,.75,.03);xN.clippingPlanes=[sh.clear];const neckM=mesh(sc,neck.g,xN);
  const TY0=-4.5,TY1=-2.35,TC=V(tp.x-.9,(TY0+TY1)/2,0),tankS=new THREE.Shape();{const w=3.0,d=2.2,r=.55;tankS.moveTo(-w+r,-d);tankS.lineTo(w-r,-d);tankS.quadraticCurveTo(w,-d,w,-d+r);tankS.lineTo(w,d-r);tankS.quadraticCurveTo(w,d,w-r,d);tankS.lineTo(-w+r,d);tankS.quadraticCurveTo(-w,d,-w,d-r);tankS.lineTo(-w,-d+r);tankS.quadraticCurveTo(-w,-d,-w+r,-d)}
  const tg=(k,h)=>{const g=new THREE.ExtrudeGeometry(tankS,{depth:h-.5,bevelEnabled:true,bevelSize:.25,bevelThickness:.25,bevelSegments:5,curveSegments:10});g.rotateX(-Math.PI/2);g.translate(0,-h/2+.25,0);g.scale(k,1,k);return g},xT=xray(0x8fb6d8,.6,.02);xT.clippingPlanes=[sh.clear];const tk=mesh(sc,tg(.92,TY1-TY0),xT,TC.x,TC.y,0);const tl=new THREE.LineSegments(new THREE.EdgesGeometry(tk.geometry,35),new THREE.LineBasicMaterial({color:C.cyan,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));tk.add(tl);
  const lT=liq(.62),tf=mesh(sc,noS(tg(.905,TY1-TY0-.08)),lT,TC.x,TC.y,0),lN=liq(.55),nf=mesh(sc,flowTube(nA.map(a=>[a[0],a[1],a[2],a[3]-.03]),120,30).g,lN);tf.renderOrder=0;nf.renderOrder=3;
  const stA=[[tp.x,tp.y,0,.15],[tp.x+td.x*.5,tp.y+td.y*.5-.02,0,.14],[tp.x-.80,tp.y-1.35,0,.12],[tp.x-1.0,-2.5,0,.11],[tp.x-1.02,TY0,0,.10]],stG=flowTube(stA,100,16),lS=liq(.75),stM=mesh(sc,stG.g,lS);stM.renderOrder=2;
  // the stream stops at the surface: shown only above it
  lS.fragmentShader=lS.fragmentShader.replace('if(w.y>h||','if(w.y<h||').replace('if(h<90.&&!gl_FrontFacing)','if(false)');
  // ---- car side: body panel with a filler opening, open flap, wheel, lamp. The panel is the plane x = mo.x
  const PX=mo.x+.10,pn=new THREE.Shape();pn.moveTo(-9,-3.9);pn.lineTo(-9,3.6);pn.quadraticCurveTo(-4,4.2,1,4.0);pn.quadraticCurveTo(5.0,3.7,6.2,2.9);pn.quadraticCurveTo(7.0,1.8,6.9,-.6);pn.quadraticCurveTo(6.8,-3.4,6.1,-3.9);pn.lineTo(3.2,-3.9);pn.absarc(0,-4.4,3.1,.16,Math.PI-.16,false);pn.lineTo(-9,-3.9);
  const ho=new THREE.Path();ho.absarc(0,mo.y-.1,.95,0,TAU,true);pn.holes.push(ho);const pg=new THREE.ExtrudeGeometry(pn,{depth:.12,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:3,curveSegments:40});pg.rotateY(Math.PI/2);pg.translate(PX-.2,0,0);
  const paint=()=>new THREE.MeshStandardMaterial({color:0x2f86c4,metalness:.35,roughness:.3});const panel=sh.add(pg,paint(),true);panel.children[1].material=(()=>{const m=xray(C.cyan,.35,.008);m.clippingPlanes=[sh.clear];return m})();
  const cupG=new THREE.CylinderGeometry(.95,.55,.5,40,1,true).rotateZ(-Math.PI/2);sh.add(cupG,blk(),false).position.set(PX-.35,mo.y-.1,0);
  const flap=new THREE.Group();const fg=sh.add(new THREE.CylinderGeometry(.93,.93,.07,48).rotateZ(Math.PI/2).translate(0,0,-.95),paint(),true);fg.position.set(PX+.1,mo.y-.1,-.95);fg.rotation.y=-1.95;
  const wh=new THREE.Group();wh.position.set(PX-.55,-4.4,0);wh.rotation.y=Math.PI/2;sc.add(wh);mesh(wh,new THREE.TorusGeometry(2.0,.62,18,64),new THREE.MeshStandardMaterial({color:0x14181d,roughness:.8}));cyl(wh,1.45,.2,dark,0,0,.1,'z');for(let k=0;k<7;k++){const a=k/7*TAU,b=box(wh,.3,1.3,.16,steel,Math.sin(a)*.8,Math.cos(a)*.8,.28);b.rotation.z=-a}cyl(wh,.35,.3,steel,0,0,.28,'z');wh.visible=false;
  const lamp=sh.add(new THREE.BoxGeometry(.1,.75,1.5),new THREE.MeshStandardMaterial({color:0xc01818,roughness:.25,emissive:0xff1010,emissiveIntensity:.35}),true);lamp.position.set(PX+.1,1.7,-5.6);
  // ---- hand
  const skin=new THREE.MeshStandardMaterial({color:0xc98a62,roughness:.6}),xH=xray(0xffb98a,.5,.02),fing=(x,y,z)=>{let d=9;for(let i=0;i<4;i++){const X=2.42+.37*i,r=.165-.012*Math.abs(i-1);const e=Math.min(limb(x,y,z,[X,.35,-.66],[X,-.58,-.68],r+.03,r),limb(x,y,z,[X,-.58,-.68],[X,-1.02,-.22],r,r),limb(x,y,z,[X,-1.02,-.22],[X,-1.0,.22],r,r*.95),limb(x,y,z,[X,-1.0,.22],[X,-.74,.5],r*.95,r*.8));d=i?smin(d,e,.05):e}return d};
  const palm=(x,y,z)=>{let d=limb(x,y,z,[2.5,.66,-.52],[3.55,.72,-.5],.34,.36);d=smin(d,limb(x,y,z,[3.3,.8,-.6],[4.9,1.55,-2.5],.38,.42),.3);d=smin(d,limb(x,y,z,[2.9,.95,-.3],[2.72,.98,.35],.22,.19),.2);return smin(d,limb(x,y,z,[2.72,.98,.35],[2.3,.62,.66],.19,.15),.12)};
  const fb=blob(fing,[2.1,-1.35,-1.0,3.9,.75,.8],.05),pb=blob(palm,[1.95,.1,-3.1,5.5,2.1,1.0],.06),hF=mesh(N,fb,skin),hP=mesh(N,pb,skin),slv=mesh(N,new THREE.CylinderGeometry(.62,.55,1.5,28),new THREE.MeshStandardMaterial({color:0x2d3f66,roughness:.9}),5.15,1.67,-2.8);slv.quaternion.setFromUnitVectors(V(0,1,0),V(1.6,.75,-1.9).normalize());
  // ---- particles: fuel, air, suction
  const mk=(n,size,col)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({size,map:dot,color:new THREE.Color(col).multiplyScalar(1.4),transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.frustumCulled=false;m.renderOrder=6;N.add(m);return{m,p,s:[...Array(n)].map(()=>[rnd(),rnd()*TAU,Math.sqrt(rnd()),rnd()]),set(i,v){p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z},up(){g.attributes.position.needsUpdate=true}}};
  const pf=mk(240,.055,0xffd070),pa=mk(46,.10,0xaef4ff),pi=mk(40,.07,0xaef4ff),ps=mk(26,.085,0xd0a8ff);const far=V(0,-99,0);
  const arrow=(c)=>{const g=new THREE.Group(),m=M.glow(c,1.1);m.transparent=true;m.depthTest=false;mesh(g,new THREE.ConeGeometry(.075,.15,20),m,0,.1,0).renderOrder=7;cyl(g,.028,.2,m,0,-.06,0).renderOrder=7;g.mm=m;N.add(g);return g},av=[-.2,0,.2].map(x=>{const a=arrow(0xd0a8ff);a.px=x;return a}),aS=arrow(0xffa030),aP=arrow(0x4dffa0);
  // ---- story clock
  const pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t)),sq=T[2]+.12,tCov=cw('and gas covers')+.75,tLift=cw('so the suction'),tPin=T[6]+.25,tSlip=cw('and the lever'),tShut=cw('valve shut')-.15,hm1=HW.y;
  const level=t=>t<T[1]-.02?lerp(hm1-2.0,hm1-.22,clamp(t/(T[1]))):t<T[4]-.05?-3.9+.03*t:t<tCov+.4?(()=>{const u=clamp((t-T[4])/(tCov-T[4]));return u<.38?lerp(-3.5,TY1-.05,u/.38):lerp(TY1-.05,hm1+.02,(u-.38)/.62)+.2*ss(tCov,tCov+.4,t)})():hm1+.22;
  const update=t=>{
    const hook=t<T[1]-.02,scanS=!hook&&t<T[2]-.05,end=t>=T[9]-.05;
    // shell
    if(scanS)sh.set(lerp(-6.5,7.5,ss(T[1]+.1,T[1]+1.25,t)));else sh.set(end?lerp(7.5,-6.5,ss(T[9]-.1,T[9]+.9,t)):30);
    const mech=!hook&&!scanS&&!end;sh.strength(hook?.55:mech?.5:.8);panel.visible=!hook&&!mech;fg.visible=lamp.visible=panel.visible;tl.material.opacity=scanS||end?0:.35;const ins=hook||mech||scanS&&t>T[1]+.72||end&&t<T[9]+.45;wh.visible=!ins;[aT,sT,hole,tk,tf,nf,neckM].forEach(m=>m.visible=ins);
    // hand: open just before the squeeze of line 3, otherwise closed
    const qz=mech&&t<T[3]?ss(sq-.25,sq+.2,t):1,sol=(scanS&&t<T[1]+1.0)||(end&&t>T[9]+.55);for(const h of[hF,hP])h.material=sol?skin:xH;slv.visible=sol;hP.visible=sol||hook&&false||t<T[4]&&!hook&&!scanS||t>T[7]-.05;hF.visible=hP.visible;
    // mechanism
    const lift=t<T[9]?.45*ss(tLift+.1,tLift+1.2,t)+.55*ss(tPin,tPin+.9,t):1,inn=ss(.72,.95,lift),slip=t<tSlip?0:.3*ss(tSlip+.1,cw('its grip')+.5,t)+.7*ss(tShut-.12,tShut+.06,t);
    const hy=lerp(-1.06,-.635,qz),Fy=FY0-.325*slip,an=Math.atan2(hy-Fy,HX-FX),ly=Fy+(VX-FX)*Math.tan(an);hF.position.y=lerp(-.16,.02,qz);hF.position.y+=0;
    lev.position.set(FX,Fy,0);lev.rotation.z=an;plg.position.y=Fy-FY0;const op=clamp((ly+1.0)/LIFT);val.position.set(VX,LIFT*op,0);spv.scale.y=(.92-.11-LIFT*op);spv.position.y=.11+LIFT*op;mSp.emissiveIntensity=.7*pulse(T[7]-.05,T[7]+2.0,t);mV.emissiveIntensity=.15+.6*pulse(tShut-.2,tShut+1.3,t);
    const dy=.20*lift+.006*Math.sin(t*40)*pulse(tLift,tLift+1.1,t);mem.scale.y=Math.max(.002,dy);plate.position.y=DY+dy;pin.position.y=DY+dy;balls.forEach(b=>{const r=lerp(.132,.088,inn);b.position.set(Math.cos(b.a)*r,.60,Math.sin(b.a)*r)});
    mD.emissiveIntensity=.15+.5*pulse(cw('this rubber'),T[6]+.4,t);mP.emissiveIntensity=.15+.6*pulse(T[6]+.1,T[7],t);lm.emissive.set(0x4dffa0);lm.emissiveIntensity=.25*pulse(tSlip,T[7],t);
    // flow
    const on=t>=T[2]-.05&&t<sq?0:t<tShut?1:0,t0=t>=T[2]-.05&&t<T[3]?sq:-9,st=t>=tShut?t-tShut:-1;[lU,lD,lT,lN,lS].forEach(m=>m.uniforms.t.value=t);const ph=t<tShut?t*2.2:tShut*2.2;lU.uniforms.ph.value=ph*.6;lD.uniforms.ph.value=ph;lS.uniforms.ph.value=ph*1.5;lU.uniforms.k.value=Math.max(.1,on);lT.uniforms.k.value=lN.uniforms.k.value=0;
    lD.uniforms.a.value=st<0?-9:st*9;lD.uniforms.b.value=t0>0?(t<t0?-1:(t-t0)*9):99;const h=level(t);lT.uniforms.h.value=Math.min(h,TY1-.06);lN.uniforms.h.value=h;lS.uniforms.h.value=Math.max(h,-9);lS.uniforms.a.value=st<0?-9:st*9-dn.L*.5;lS.uniforms.b.value=t0>0?(t-t0)*9-dn.L:99;stM.visible=t0<0||t>t0+.5;if(!ins)stM.visible=false;
    pf.m.visible=on>0&&!!ins;if(pf.m.visible){pf.s.forEach((q,i)=>{const o=look(dn.tb,1,((q[0]+t*.42)%1)*dn.Vol);if(t0>0&&o.s>(t-t0)*9)return pf.set(i,far);const r=o.r*.82*(Math.abs(o.p.x-.13)<.12?lerp(.86,1,q[2]):q[2]);pf.set(i,o.p.addScaledVector(o.n,r*Math.cos(q[1])).addScaledVector(o.b,r*Math.sin(q[1])))});pf.up()}
    // air up the thin tube, into the chamber, out through the suction passage
    const cov=h>HW.y-.02,af=on&&!cov&&(t0<0||t>sq+.9);const blk=t>=tCov&&t<tShut;pa.m.visible=!!(ins&&(af||blk));if(pa.m.visible){pa.s.forEach((q,i)=>{const u=(i/46+(af?t*.55:tCov*.55))%1;if(blk&&u<clamp((t-tCov)*.9))return pa.set(i,far);pa.set(i,air.getPoint(clamp(u)))});pa.up()}
    pi.m.visible=!!(ins&&af&&t>=T[1]&&t<T[4]);if(pi.m.visible){pi.s.forEach((q,i)=>{const u=(q[0]+t*1.1)%1,R=(1-u)*.55;pi.set(i,V(HL.x+Math.cos(q[1])*R*.7,HL.y-.0+Math.sin(q[1])*R*.7,HL.z+.03+R*.8*q[2]))});pi.up()}
    ps.m.visible=!!(ins&&on&&t>cw('that makes')-.2);if(ps.m.visible){ps.s.forEach((q,i)=>ps.set(i,suc.getPoint(1-((i/26+t*.9)%1))));ps.up()}
    const va=clamp(on*(.5+1.3*ss(tCov+.1,tCov+1.0,t))*(t>T[2]+2?1:hook||scanS?.5:0));xC.uniforms.k.value=.55+.7*va;xC.uniforms.b.value=.03+.10*va;xS.uniforms.k.value=.6+.8*va;
    const hp=.5+.5*Math.sin(t*7);hr.scale.setScalar(1+.25*hp*(hook||t>T[1]&&t<T[2]||t>T[3]&&t<T[5]?1:.2));hm.color.set(cov?0xff5a30:0x7fe9ff).multiplyScalar(1.5);
    const a5=pulse(tLift+.1,tPin+.9,t);av.forEach(a=>{a.visible=a5>.01;a.mm.opacity=a5;a.position.set(FX+a.px,DY+.10+dy+.06*hp,.02)});const a7=pulse(T[7],tShut+.9,t);aS.visible=a7>.01;aS.mm.opacity=a7;aS.rotation.z=Math.PI;aS.position.set(VX+.33,.52-.08*hp,.2);const a6=pulse(tSlip+.1,T[7]+.1,t);aP.visible=a6>.01;aP.mm.opacity=a6;aP.rotation.z=Math.PI;aP.position.set(FX-.34,-.45-.08*hp,.2);
    // camera
    const tip=HW,ms=L(1.2,.25);
    if(hook)camPath(cam,[[0,V(tip.x+1.4,tip.y+1.5,11.2),V(tip.x+.15,tip.y-.9,0),38],[cw('so how does'),V(tip.x+.5,tip.y+1.2,5.6),V(tip.x+.05,tip.y+.02,0),34,1.7],[T[1],V(tip.x+.3,tip.y+1.0,4.9),V(tip.x+.05,tip.y+.05,0),34,1.5]],t,0);
    else if(scanS)camPath(cam,[[0,V(13.0,5.8,10.5),V(.5,1.6,-.3),36],[T[1]+1.15,V(5.4,3.6,11.5),V(-.5,1.6,0),36,1.1],[T[2],V(tip.x+.9,tip.y+.5,3.3),V(tip.x+.1,tip.y+.05,.1),30,1.25]],t,0);
    else if(t<T[3]-.05)camPath(cam,[[0,L(1.9,.3,8.6),L(1.7,-.25),34],[cw('a narrow')+.2,L(.05,.35,3.7),L(.30,-.22),32,1.1],[T[3],L(.35,.6,3.9),L(.36,-.16),32,1.2]],t,0);
    else if(t<T[4]-.05)camPath(cam,[[0,V(tip.x+.5,tip.y+.3,3.0),V(tip.x+.15,tip.y+.08,.1),32],[cw('up a thin')+.1,L(-1.9,.5,6.3),L(-1.6,-.05),34,1.2],[T[4],L(-.1,.9,4.6),L(.15,.62),32,1.0]],t,0);
    else if(t<T[5]-.05)camPath(cam,[[0,V(tip.x+2.2,1.2,13.8),V(tip.x+.1,-1.75,0),38],[cw('and gas covers')+.35,V(tip.x+.5,tip.y+1.3,4.4),V(tip.x+.0,tip.y+.0,0),34,1.2]],t,0);
    else if(t<T[6]-.05)camPath(cam,[[0,L(-1.2,.9,6.4),L(-1.0,.25),34],[tLift+.25,L(.5,1.3,3.3),L(.82,.98),30,1.1]],t,0);
    else if(t<T[7]-.05)camPath(cam,[[0,L(.9,.9,3.1),L(.95,.62),31],[tSlip+.15,L(1.1,.1,5.6),L(.95,-.48),32,.9]],t,0);
    else if(t<cw("even if")-.1)camPath(cam,[[0,L(2.3,.55,4.3),L(2.0,.1),32],[tShut+.9,L(2.2,.3,4.0),L(1.9,.02),32,1.2]],t,0);
    else if(t<T[8]-.05)camPath(cam,[[0,L(2.3,.1,7.4),L(2.2,-.3),34],[T[8],L(2.6,-.2,6.6),L(2.3,-.35),34,1.8]],t,0);
    else if(!end)camPath(cam,[[0,V(3.2,3.4,15.5),V(-.1,1.7,0),38],[cw('just a straw')+.35,V(tip.x+.6,tip.y+1.3,4.6),V(tip.x+.15,tip.y+.15,0),34,1.25],[T[9],V(tip.x+.2,tip.y+1.1,4.2),V(tip.x+.15,tip.y+.15,0),34,1.5]],t,0);
    else camPath(cam,[[0,V(6.0,4.2,13.5),V(.4,1.7,0),38],[T[9]+1.3,V(13.0,5.6,10.5),V(.9,2.7,-.2),38,1.3],[D.end+.6,V(13.6,5.2,9.4),V(.9,2.9,-.2),37,1.8]],t,0)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.22,t)*(1-ss(b-.18,b,t));
    o.head("IT CAN'T SEE\nYOUR TANK",k(-.4,cw('so how does')-.05),['#fff','#ffb43a'],270,140);o.head('SO HOW DOES\nIT STOP?',k(cw('so how does'),T[1]-.05),['#fff','#7fe3ff'],270,140);
    o.head('ONE TINY HOLE',k(cw('hole')-.1,T[2]-.05),'#7fe3ff',290,140);o.label(HW,'THE HOLE',170,-420,k(cw('right at'),T[2]-.05),'#7fe3ff');
    o.head('SQUEEZE',k(T[2]+.02,cw('a narrow')-.1),'#fff',290,160);o.label(L(.13,-.2,.08),'NARROW GAP',-40,190,k(cw('a narrow')+.25,T[3]-.1),'#ffb43a');o.label(L(.22,.6),'SUCTION',-170,-330,k(cw('that makes')+.1,T[3]-.1),'#d0a8ff');
    o.head('IT SIPS AIR',k(T[3]+.05,T[4]-.05),'#7fe3ff',290,150);o.label(L(-1.3,0,.1),'THIN TUBE',120,-430,k(cw('up a thin')+.1,T[4]-.35),'#7fe3ff');
    o.head('TANK FILLS',k(T[4]+.02,cw('and gas covers')-.05),'#ffb43a',290,150);o.head('HOLE COVERED',k(cw('and gas covers')+.35,T[5]-.05),'#ff7a4a',290,145);
    o.head('NO MORE AIR',k(T[5]+.02,tLift+.1),'#fff',290,150);o.label(L(FX+.15,DY+.02,.3),'RUBBER DISC',60,390,k(tLift+.5,T[6]-.05),'#ff7a92');o.label(L(FX,DY+.3),'SUCTION PULLS',0,-390,k(tLift+.7,T[6]-.05),'#d0a8ff');
    o.label(L(FX,.78,.08),'PIN',260,-330,k(T[6]+.2,tSlip-.05),'#ffc13a');o.head('LEVER LOSES GRIP',k(tSlip+.05,T[7]-.05),'#4dffa0',290,122);o.label(L(FX,-.75,.15),'PIVOT DROPS',-260,90,k(tSlip+.3,T[7]-.05),'#4dffa0');
    o.label(L(VX+.2,.6,.1),'SPRING',170,-360,k(T[7]+.1,tShut-.05),'#ffb43a');o.head('CLICK!',k(tShut+.05,cw('even if')-.05),'#fff',300,220);o.label(L(VX-.2,.03,.25),'VALVE SHUT',-260,190,k(tShut+.1,cw('even if')-.1),'#7fc6ff');
    o.head('STILL SQUEEZING',k(cw('even if')+.0,T[8]-.05),'#ffb98a',290,130);
    o.head('NO COMPUTER',k(T[8]+.02,cw('just a straw')-.05),'#fff',290,145);o.head('JUST A\nCOVERED STRAW',k(cw('just a straw'),T[9]-.05),['#fff','#7fe3ff'],270,140);
    o.head('STOP AT\nTHE CLICK?',k(T[9]+.05,D.end+1),['#fff','#ffb43a'],270,155)};
  return {update,over}};
