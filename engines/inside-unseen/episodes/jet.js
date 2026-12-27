import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,dot,camPath,ss,clamp,lerp,rnd} from '/core.js';
// High-bypass two-shaft turbofan. 1 unit = 1 m, front is -x, air flows to +x. Fan radius 1.4, splitter .60: the areas at the splitter give about 9.6 to 1.
const TAU=Math.PI*2,NF=18,GR=3.3; // fan blades, inner shaft : outer shaft speed
const lathe=(P,seg=96)=>{const g=new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(q[1],q[0])),seg);g.rotateZ(-Math.PI/2);return g}; // [x, radius]
const at=(a,r,x=0)=>V(x,r*Math.cos(a),r*Math.sin(a));
const tab=(K,x)=>{let i=0;while(i<K.length-2&&x>=K[i+1][0])i++;const a=K[i],b=K[i+1],u=clamp((x-a[0])/(b[0]-a[0])),w=u*u*(3-2*u);return a.slice(1).map((v,j)=>lerp(v,b[j+1],w))};
// One blade. A = slope of the mean line (angle from the axis, + leans with the spin) at the front and rear edge, for hub and tip. The front edge of a rotor blade leads.
function blade({r0,r1,c0,c1,A0,A1,th=.1,nr=8,ns=12,sweep=0,k=1}){
  const P=[],I=[],Cc=[],row=ns*2;
  for(let i=0;i<=nr;i++){const u=i/nr,r=lerp(r0,r1,u),ch=lerp(c0,c1,u)*(k>1?1+.35*Math.sin(Math.PI*Math.min(1,u*1.15)):1),a=lerp(A0[0],A1[0],u),b=lerp(A0[1],A1[1],u);
    const M=[[0,0]];for(let j=1;j<=ns;j++){const g=lerp(a,b,(j-.5)/ns);M.push([M[j-1][0]+Math.cos(g)*ch/ns,M[j-1][1]+Math.sin(g)*ch/ns])}
    const mx=M[ns][0]/2,my=M[ns][1]/2,pt=(j,s)=>{const q=j/ns,g=lerp(a,b,q),t=th*ch*(2.6*Math.sqrt(q)*(1-q)+.16*q*(1-q)+.05*(q>0&&q<1?1:.0))*.5*lerp(1,.55,u);const x=M[j][0]-mx-Math.sin(g)*t*s+sweep*u*u*(k>1?1:0),y=M[j][1]-my+Math.cos(g)*t*s;const an=y/r;P.push(x,r*Math.cos(an),r*Math.sin(an));Cc.push(q)};
    for(let j=0;j<ns;j++)pt(j,1);for(let j=ns;j>0;j--)pt(j,-1)}
  for(let i=0;i<nr;i++)for(let j=0;j<row;j++){const p=i*row+j,q=i*row+(j+1)%row;I.push(p,q,p+row,q,q+row,p+row)}
  const c=P.length/3;let sx=0,sy=0,sz=0;for(let j=0;j<row;j++){sx+=P[(nr*row+j)*3]/row;sy+=P[(nr*row+j)*3+1]/row;sz+=P[(nr*row+j)*3+2]/row}P.push(sx,sy,sz);Cc.push(.5);for(let j=0;j<row;j++)I.push(nr*row+j,nr*row+(j+1)%row,c);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('q',new THREE.Float32BufferAttribute(Cc,1));g.setIndex(I);g.computeVertexNormals();return g}
const rowOf=(p,g,n,mat,x)=>{const m=new THREE.InstancedMesh(g,mat,n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(x,0,0);o.rotation.set(i/n*TAU,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;p.add(m);return m};
const D2=Math.PI/180,NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}`;
// ---- air paths: [x, inner radius, outer radius]
const BY=[[-5.2,.40,1.22],[-3.4,.42,1.26],[-2.2,.50,1.33],[-1.5,.60,1.38],[-1.1,.66,1.40],[-.5,.74,1.42],[.3,.86,1.42],[1.0,.88,1.38],[1.62,.86,1.27],[2.6,.80,1.24],[5.5,.62,1.32]];
const CO=[[-5.2,0,.38],[-3.0,.02,.40],[-2.1,.12,.48],[-1.5,.41,.57],[-1.0,.445,.59],[-.5,.43,.535],[-.25,.28,.46],[.45,.355,.41],[.56,.34,.45],[.9,.34,.45],[1.0,.345,.45],[1.3,.36,.49],[2.15,.42,.72],[2.7,.27,.60],[5.5,.0,.62]];
const flow=(tb,vel)=>{const x0=tb[0][0],x1=tb[tb.length-1][0],n=400,t=[0];for(let i=1;i<=n;i++)t.push(t[i-1]+(x1-x0)/n/tab(vel,lerp(x0,x1,(i-.5)/n))[0]);return{T:t[n],x:s=>{let a=0,b=n;while(b-a>1){const m=(a+b)>>1;t[m]<=s?a=m:b=m}return lerp(x0,x1,(a+(s-t[a])/(t[b]-t[a]))/n)}}};
const fB=flow(BY,[[-5.2,1.5],[-2,1.9],[-1.2,2.4],[1.0,2.6],[1.7,3.6],[5.5,3.4]]),fC=flow(CO,[[-5.2,1.3],[-1.5,1.4],[-.3,1.0],[.45,.55],[.9,.7],[1.1,1.5],[2.6,2.0],[3,3.2],[5.5,3.4]]);

export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),cw=(w,n=0)=>D.C.filter(c=>c[2].toLowerCase().includes(w))[n][0];
  sc.background.set(0x07101c);sc.environmentIntensity=.42;const steel=M.steel(),dark=M.dark();
  const mt=(c,mm=.6,r=.36,e=c)=>new THREE.MeshStandardMaterial({color:c,metalness:mm,roughness:r,emissive:e,emissiveIntensity:0,side:THREE.DoubleSide});
  const E=new THREE.Group();sc.add(E);
  // ---- fan shaft parts (gold when named): fan, spinner, booster, last turbine wheels, long shaft
  const LP=new THREE.Group(),HP=new THREE.Group(),ST=new THREE.Group();E.add(LP,HP,ST);
  const mFan=mt(0x71839a,.75,.34,0xffa030),mLP=mt(0xb98a3c,.7,.36,0xffa030),mHP=mt(0x7fa3c8,.8,.32,0x4f9fff),mSt=mt(0x46566a,.7,.5),mHPT=mt(0xc7793a,.6,.4,0xff4a10),mLPT=mt(0xc0924a,.65,.38,0xff8a20);
  mFan.onBeforeCompile=s=>{s.vertexShader='attribute float q;varying float vq;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvq=q;');s.fragmentShader='varying float vq;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.86,.9,.95),diffuseColor.rgb,smoothstep(.05,.09,vq));')};
  const fan=rowOf(LP,blade({r0:.36,r1:1.385,c0:.44,c1:.56,A0:[-34*D2,-4*D2],A1:[-66*D2,-56*D2],th:.055,nr:16,ns:14,k:2,sweep:.05}),NF,mFan,-1.5);
  mesh(LP,lathe([[-2.28,0],[-2.26,.05],[-2.16,.13],[-1.98,.235],[-1.78,.33],[-1.62,.385],[-1.30,.42],[-1.28,.3]]),mt(0x222b36,.4,.4));
  {const p=[];for(let k=0;k<=70;k++){const u=k/70,x=lerp(-2.22,-1.86,u),r=tab([[-2.28,0],[-2.26,.05],[-2.16,.13],[-1.98,.235],[-1.78,.33]],x)[0]+.012;p.push(at(u*TAU*1.1,r,x))}tube(LP,p,.022,M.glow(0xf3f7ff,.9),120)}
  const hubLP=mt(0x8a6a34,.7,.4,0xffa030);mesh(LP,lathe([[-1.28,.40],[-.98,.435],[-.55,.42],[-.52,.2]]),hubLP);
  for(let k=0;k<3;k++){const x=-.96+k*.16;rowOf(LP,blade({r0:.43-.004*k,r1:.588-.02*k,c0:.075,c1:.075,A0:[-48*D2,-20*D2],A1:[-58*D2,-38*D2],th:.1,nr:3,ns:6}),44,mLP,x);rowOf(ST,blade({r0:.43-.004*k,r1:.585-.02*k,c0:.06,c1:.06,A0:[42*D2,6*D2],A1:[36*D2,6*D2],th:.09,nr:2,ns:5}),52,mSt,x+.08)}
  const shaftS=cyl(LP,.10,3.6,mt(0xd9a24a,.85,.28,0xffa030),.35,0,0,'x'),flg=mesh(LP,lathe([[-1.25,.3],[-1.2,.18],[-1.1,.10]]),shaftS.material);
  for(let k=0;k<6;k++){const x=1.42+k*.135,h=.37+.01*k,tp=.505+.042*k;rowOf(LP,blade({r0:h,r1:tp,c0:.085,c1:.08,A0:[34*D2,-52*D2],A1:[8*D2,-62*D2],th:.12,nr:4,ns:8}),46,mLPT,x);rowOf(ST,blade({r0:h,r1:tp-.015,c0:.06,c1:.06,A0:[-6*D2,56*D2],A1:[-4*D2,50*D2],th:.12,nr:3,ns:6}),44,mSt,x-.068);mesh(LP,lathe([[x-.03,.10],[x-.035,h],[x+.035,h],[x+.03,.10]],72),mLPT)}
  // ---- core shaft: compressor, combustor, first turbine wheels
  const N=10,cx0=-.27,dx=.072;const hR=x=>tab(CO,x)[0],tR=x=>tab(CO,x)[1];
  for(let k=0;k<N;k++){const x=cx0+k*dx,c=.046-.0012*k;rowOf(HP,blade({r0:hR(x),r1:tR(x)-.004,c0:c,c1:c,A0:[-48*D2,-18*D2],A1:[-60*D2,-42*D2],th:.1,nr:4,ns:6}),26+k*3,mHP,x);rowOf(ST,blade({r0:hR(x+.036),r1:tR(x+.036),c0:c*.7,c1:c*.7,A0:[44*D2,8*D2],A1:[38*D2,8*D2],th:.09,nr:2,ns:5}),40+k*4,mSt,x+.036)}
  const drG=lathe([[-.34,.15],[-.32,.28],...[...Array(12)].map((_,k)=>[-.3+k*.068,hR(-.3+k*.068)-.002]),[.5,.33],[.52,.16],[.95,.16],[.97,.335],[1.29,.355],[1.31,.14]]),mDr=mt(0x4d6078,.8,.4,0x4f9fff),dX=xray(0x4f9fff,.5,.02),drum=mesh(HP,drG,mDr),drumX=mesh(HP,drG,dX);
  for(let k=0;k<2;k++){const x=1.04+k*.17;rowOf(HP,blade({r0:.345+.008*k,r1:.448+.025*k,c0:.095,c1:.095,A0:[38*D2,-58*D2],A1:[24*D2,-64*D2],th:.16,nr:4,ns:9}),40,mHPT,x);rowOf(ST,blade({r0:.345,r1:.45+.02*k,c0:.08,c1:.08,A0:[0,60*D2],A1:[0,58*D2],th:.17,nr:3,ns:8}),30,mSt,x-.085)}
  const ogv=rowOf(ST,blade({r0:.74,r1:1.42,c0:.26,c1:.28,A0:[24*D2,0],A1:[18*D2,0],th:.07,nr:5,ns:8}),40,mt(0x56687e,.7,.42),-.45);
  mesh(ST,lathe([[2.22,.40],[2.45,.34],[2.8,.17],[3.05,.03],[3.06,0]]),mt(0x6d6a66,.7,.45,0xff5a10));
  // ---- combustor: liner with rows of holes, fuel nozzles, fire
  const lin=xray(0xff9a50,.55,.02);mesh(ST,lathe([[.52,.40],[.55,.462],[.9,.468],[.97,.452]]),lin);mesh(ST,lathe([[.52,.39],[.55,.328],[.9,.328],[.97,.342]]),lin);
  for(let k=0;k<18;k++){const a=k/18*TAU,p=[at(a,.60,.50),at(a,.50,.47),at(a,.415,.49),at(a,.395,.55)];tube(ST,p,.011,M.brass(),16);const c=cyl(ST,.024,.03,M.brass(),0,0,0,'x');c.position.copy(at(a,.395,.55))}
  const fire=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},g:{value:1},l:{value:1}},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float t,g,l;varying vec3 p;${NOISE}void main(){float a=atan(p.z,p.y),x=(p.x-.555)/.43;if(x<0.||x>1.)discard;float n=ns(vec2(a*14.,x*5.-t*7.))*.6+.4*ns(vec2(a*31.,x*11.-t*13.));float j=.5+.5*cos(a*18.);float e=pow(j,mix(3.,.25,smoothstep(0.,.5,x)))*smoothstep(.0,.07,x)*(1.-smoothstep(.75,1.,x)*.6);float v=clamp(e*(n*1.5),0.,1.)*l;vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.62,.18),smoothstep(.25,.85,v));c=mix(c,vec3(.35,.5,1.),(1.-smoothstep(0.,.13,x))*.6);gl_FragColor=vec4(c*v*.52*g,1.);}`});
  for(const r of[.36,.395,.43])mesh(ST,lathe([[.55,r],[.99,r]],120),fire);
  const fl=new THREE.PointLight(0xff7a20,0,2.6,1.6);fl.position.set(.9,0,0);E.add(fl);
  // ---- casings
  const cas=xray(0x7fc8ff,.42,.010);mesh(ST,lathe([[-1.1,.60],[-.5,.55],[-.28,.475],[.45,.42],[.5,.50],[.56,.56],[.92,.56],[1.0,.47],[1.35,.50],[2.2,.735],[2.3,.73]]),cas);
  const nac=new Shell(E,V(1,0,0),{k:.62,base:.014}),pw=()=>new THREE.MeshStandardMaterial({color:0x6f8296,metalness:.35,roughness:.36});
  nac.add(lathe([[-2.36,1.40],[-2.42,1.45],[-2.45,1.52],[-2.42,1.60],[-2.32,1.67]]),M.steel(),false);
  nac.add(lathe([[-2.32,1.67],[-1.9,1.76],[-1.2,1.81],[-.4,1.80],[.5,1.68],[1.2,1.48],[1.62,1.31],[1.62,1.285],[1.0,1.40],[.3,1.44],[-1.1,1.43],[-1.7,1.41],[-2.1,1.38],[-2.36,1.40]]),pw(),false);
  const cowl=new Shell(E,V(1,0,0),{k:.5,base:.010});cowl.add(lathe([[-1.1,.605],[-1.02,.66],[-.5,.735],[.3,.85],[1.0,.87],[1.7,.84],[2.3,.75],[2.72,.61]]),new THREE.MeshStandardMaterial({color:0x8a949e,metalness:.7,roughness:.4}),false);
  // ---- moving air, seeded evenly over the inlet area, so the split comes from the geometry
  const sg=new THREE.OctahedronGeometry(1,1);sg.scale(.085,.0085,.0085);const air=(n,f,tb)=>{const m=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),n);m.frustumCulled=false;m.setColorAt(0,new THREE.Color(1,1,1));E.add(m);return{m,n,f,tb,p:[...Array(n)].map((_,i)=>[(i*.61803399)%1,(i+.5)/n,rnd()*TAU,.6+rnd()*.7])}};
  const aB=air(1150,fB,BY),aC=air(420,fC,CO);aC.p.forEach(q=>{q[1]=rnd()});
  const o3=new THREE.Object3D(),col=new THREE.Color(),SW=[[-5.2,0],[-1.6,0],[-1.2,.22],[-.6,.34],[-.3,.36],[5.5,.36]],SC2=[[-5.2,0],[-1.6,0],[-1,.4],[.5,1.5],[.95,1.7],[2.2,2.4],[5.5,2.5]],HOT=[[-5.2,.16,.50,.95],[-1,.16,.50,.95],[-.3,.30,.42,1.0],[.45,.75,.36,.95],[.56,1.0,.42,.12],[1.0,1.2,.55,.14],[1.4,1.1,.36,.08],[2.3,.85,.24,.06],[5.5,.35,.10,.05]];
  const run=(A,t,k,br)=>{A.m.visible=br>.01;if(!A.m.visible)return;const core=A===aC;for(let i=0;i<A.n;i++){const q=A.p[i],s=((q[0]+t*k/A.f.T)%1)*A.f.T,x=A.f.x(s),[a,b]=tab(A.tb,x),r=Math.sqrt(lerp(a*a,b*b,q[1]*.94+.03)),w=tab(core?SC2:SW,x)[0],x2=x+.05,[a2,b2]=tab(A.tb,x2),r2=Math.sqrt(lerp(a2*a2,b2*b2,q[1]*.94+.03)),p=at(q[2]+w,r,x),z=at(q[2]+tab(core?SC2:SW,x2)[0],r2,x2).sub(p).normalize();
      o3.position.copy(p);o3.quaternion.setFromUnitVectors(V(1,0,0),z);const l=core&&x>-.6&&x<2.4?.55:1;o3.scale.set(q[3]*l*(x>1.6?1.5:1),l*.9+.1,l*.9+.1);o3.updateMatrix();A.m.setMatrixAt(i,o3.matrix);
      const f=ss(-5.2,-4,x)*(1-ss(3.6,5.4,x))*br;if(core){const h=tab(HOT,x);col.setRGB(h[0]*f*.9,h[1]*f*.9,h[2]*f*.9)}else col.setRGB(.13*f,.62*f,1.0*f);A.m.setColorAt(i,col)}A.m.instanceMatrix.needsUpdate=true;A.m.instanceColor.needsUpdate=true};
  // ---- the airliner around it (57 m long); this engine hangs under one wing
  const PL=new THREE.Group();sc.add(PL);PL.position.set(6,2.9,-9.7);const px=xray(0x4fd8ff,.62,.014),FR=2.9;
  const eln=(g,op=.22)=>PL.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,30),new THREE.LineBasicMaterial({color:C.cyan,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false})));
  mesh(PL,lathe([[-24,0],[-23.6,.7],[-22.6,1.5],[-20.8,2.3],[-18,2.8],[-15,FR],[16,FR],[22,2.4],[28,1.3],[32.5,.35],[32.8,0]],48),px);
  const wing=(P,h,y,mir)=>{const s=new THREE.Shape(P.map(q=>new THREE.Vector2(q[0],q[1]*mir))),g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2});g.rotateX(Math.PI/2);g.translate(0,y,0);mesh(PL,g,px);eln(g)};
  for(const m of[1,-1]){wing([[-7.5,2.2],[6.5,2.2],[7.2,9.7],[15.5,29],[13.8,29.5],[-.6,9.7]],.45,-1.0,m);wing([[25,.8],[29.8,.8],[32.6,9.6],[30.8,9.8]],.2,.7,m)}
  {const s=new THREE.Shape([[21,2.2],[28.6,1.6],[32,10.2],[29,10.4]].map(q=>new THREE.Vector2(...q))),g=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.1,bevelThickness:.1});g.translate(0,0,-.15);mesh(PL,g,px);eln(g)}
  const win=new THREE.InstancedMesh(new THREE.BoxGeometry(.28,.42,.05),M.glow(0xffd58a,1.1),92);for(let i=0;i<92;i++){o3.position.set(-17+(i%46)*.78,.55,(i<46?1:-1)*2.86);o3.quaternion.identity();o3.scale.set(1,1,1);o3.updateMatrix();win.setMatrixAt(i,o3.matrix)}PL.add(win);
  // the other engine: outline, fan disc and glow
  const e2=new THREE.Group();PL.add(e2);e2.position.set(-6,-2.9,-9.7);mesh(e2,lathe([[-2.45,1.52],[-1.9,1.76],[-1.2,1.81],[.5,1.68],[1.62,1.3]],48),px);const f2=new THREE.InstancedMesh(fan.geometry,mFan,NF);for(let i=0;i<NF;i++){fan.getMatrixAt(i,o3.matrix);f2.setMatrixAt(i,o3.matrix)}f2.frustumCulled=false;e2.add(f2);mesh(e2,lathe([[.55,.4],[.99,.4]],40),M.glow(0xff8a30,1));
  const pylS=new Shell(E,V(1,0,0),{k:.6,base:.014});{const s=new THREE.Shape([[-1.2,1.78],[.2,2.45],[5.2,1.95],[5.6,1.4],[2.4,.86],[1.4,1.2]].map(q=>new THREE.Vector2(...q))),g=new THREE.ExtrudeGeometry(s,{depth:.36,bevelEnabled:true,bevelSize:.05,bevelThickness:.05});g.translate(0,0,-.18);pylS.add(g,pw(),false)}
  // clouds sliding past
  const NC=260,cp=new Float32Array(NC*3),cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(cp,3));const cl=new THREE.Points(cg,new THREE.PointsMaterial({color:0x3c6f9c,size:6,map:dot,transparent:true,opacity:.10,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));cl.frustumCulled=false;sc.add(cl);const cs=[...Array(NC)].map(()=>[rnd()*200,-13-rnd()*10,(rnd()-.5)*150]);
  // ---- close-up: turbine blades with film cooling. x = flow, y = span, spin toward +z
  const H=new THREE.Group();sc.add(H);const BH=1.5,mean=(q)=>{let x=0,z=0;for(let j=0;j<40;j++){const s=(j+.5)/40;if(s>q)break;const g=lerp(40,-64,s)*D2;x+=Math.cos(g)/40;z+=Math.sin(g)/40}return[x,z]};
  const MQ=[...Array(41)].map((_,i)=>mean(i/40+1e-6)),mq=q=>{const x=clamp(q)*40,i=Math.min(39,Math.floor(x));return[lerp(MQ[i][0],MQ[i+1][0],x-i),lerp(MQ[i][1],MQ[i+1][1],x-i)]};
  // surface point: s in -1..1 around the nose (negative = hollow side, facing -z), off = distance from the metal
  const sf=(s,y,off=0)=>{const q=Math.abs(s)**1.15,g=lerp(40,-64,q)*D2,t=.205*(1.9*Math.sqrt(q)*(1-q)+.35*q*(1-q)+.055*Math.sqrt(q)),sg=s<0?-1:1,[mx,mz]=mq(q);let nx=-Math.sin(g)*sg,nz=Math.cos(g)*sg;const w=ss(.10,0,Math.abs(s));nx=lerp(nx,-Math.cos(g),w);nz=lerp(nz,-Math.sin(g),w);const l=Math.hypot(nx,nz);return V(mx-Math.sin(g)*t*sg+nx/l*off-.38,y,mz+Math.cos(g)*t*sg+nz/l*off)};
  const skin=(off,a=-1,b=1,ns=96,ny=20)=>{const P=[],U=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=ns;i++){const s=lerp(a,b,i/ns),p=sf(s,j/ny*BH,off);P.push(p.x,p.y,p.z);U.push(s,j/ny)}for(let j=0;j<ny;j++)for(let i=0;i<ns;i++){const p=j*(ns+1)+i;I.push(p,p+1,p+ns+1,p+1,p+ns+2,p+ns+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  const HR=[-.52,-.27,-.07,.05,.24],NH=11,mB=mt(0x9a8f86,.75,.36,0xff3a08),mN=mt(0x8a7f78,.75,.4,0xff3a08),bg=skin(0),tip=(()=>{const s=[];for(let i=0;i<=90;i++){const p=sf(lerp(-1,1,i/90),0);s.push(new THREE.Vector2(p.x,-p.z))}const g=new THREE.ShapeGeometry(new THREE.Shape(s));g.rotateX(-Math.PI/2);g.translate(0,BH,0);return g})();
  const PZ=.74,hB=[];for(const k of[-1,0,1,2]){const g=new THREE.Group();g.position.z=k*PZ;H.add(g);const m=k==0?mB:mN;mesh(g,bg,m);mesh(g,tip,m);box(g,1.16,.09,PZ-.02,mt(0x3a3f47,.6,.5),.02,-.045,0);
    const s=new THREE.Shape();[[.20,0],[.13,-.10],[.24,-.17],[.11,-.27],[.18,-.34],[.07,-.46],[-.07,-.46],[-.18,-.34],[-.11,-.27],[-.24,-.17],[-.13,-.10],[-.20,0]].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const rg=new THREE.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false});rg.rotateY(Math.PI/2);rg.translate(-.43,-.09,0);mesh(g,rg,k==0?xray(0x7fc8ff,.8,.05):mt(0x5f6670,.8,.4));hB.push(g)}
  const hm=new THREE.MeshBasicMaterial({color:0x0a0504}),hg=new THREE.SphereGeometry(.017,12,8),hol=new THREE.InstancedMesh(hg,hm,HR.length*NH);{let n=0;HR.forEach((s,r)=>{for(let j=0;j<NH;j++){o3.position.copy(sf(s,(j+.5+(r%2)*.5)/(NH+.5)*BH*.94+.04,.001));o3.quaternion.identity();o3.scale.setScalar(1);o3.updateMatrix();hol.setMatrixAt(n++,o3.matrix)}})}H.add(hol);
  const film=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},u:{value:0}},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float t,u;varying vec2 q;${NOISE}float tr(float d,float r,float o){if(d<0.)return 0.;float y=(q.y*${BH.toFixed(2)}-.04)/${(BH*.94).toFixed(4)}*${(NH+.5).toFixed(1)}-o;float f=abs(fract(y)-.5+(ns(vec2(d*6.-t*2.2,floor(y)*3.7))-.5)*.35*smoothstep(0.,.4,d));float w=mix(.13,.62,smoothstep(0.,.35,d));return smoothstep(w,w*.35,f)*(1.-.45*smoothstep(.2,1.,d))*(.72+.28*ns(vec2(d*16.-t*7.,y*2.)))*step(d,u*1.15);}
void main(){float a=0.;if(q.x<0.){a=max(tr(-q.x-.07,0.,0.),max(tr(-q.x-.27,0.,.5),tr(-q.x-.52,0.,0.)));}else{a=max(tr(q.x-.05,0.,.5),tr(q.x-.24,0.,0.));}if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.05,.42,1.),vec3(.45,.88,1.),a*a),a*.78*smoothstep(0.,.08,u));}`});
  const fm=mesh(H,skin(.018),film);
  // hot gas around the blades, cool air rising through the root
  const NG=620,gm=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),NG);gm.frustumCulled=false;gm.setColorAt(0,col);H.add(gm);const gs=[...Array(NG)].map(()=>[rnd(),rnd(),rnd(),.7+rnd()*.8,Math.floor(rnd()*3)-1]);
  const chan=(k,v,y)=>{ // between blade k (its bulging side) and blade k+1 (its hollow side); v across the gap
    const x=k,q=clamp(x);let a=sf(Math.pow(q,1/1.15)||.001,y,.05),b=sf(-Math.pow(q,1/1.15)||-.001,y,.05);b.z+=PZ;const p=a.lerp(b,v);if(x<0){p.x+=x*Math.cos(40*D2);p.z+=x*Math.sin(40*D2)}if(x>1){p.x+=(x-1)*Math.cos(64*D2);p.z-=(x-1)*Math.sin(64*D2)}return p};
  const NR2=150,rp=new Float32Array(NR2*3),rg2=new THREE.BufferGeometry();rg2.setAttribute('position',new THREE.BufferAttribute(rp,3));const rise=new THREE.Points(rg2,new THREE.PointsMaterial({color:new THREE.Color(0x3fb8ff).multiplyScalar(1.4),size:.05,map:dot,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));rise.frustumCulled=false;H.add(rise);const rs=[...Array(NR2)].map(()=>[rnd(),rnd(),rnd()]);
  // ---- shaft speed on screen, turns per second (strongly slowed down)
  const K=[[0,.34],[T[3],.3],[T[4]-.1,.22],[T[4]+.4,.085],[T[8]-.1,.085],[T[8]+.4,.13],[T[9],.13],[T[9]+1,.36],[D.end+1,.36]],TB=[0],dt=1/120;for(let n=1;n<(D.end+1)/dt;n++)TB.push(TB[n-1]+dt*TAU*tab(K,n*dt)[0]);const ang=t=>TB[Math.min(TB.length-1,Math.round(t/dt))];
  const pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t)),TS=T[1]+.55,tE=T[6],tHe=T[8]-.05,cool=cw('leaks')+.1,sh1=cw('one long shaft'),fly=T[9]+1.0;
    const update=(t)=>{
    const th=ang(t),hero=t>=T[6]+.75&&t<tHe,end=t>=T[9]-.05,core=t>=T[4]+.05&&t<T[6]+.75,back=t>=tHe&&!end;
    LP.rotation.x=th;HP.rotation.x=th*GR;f2.rotation.x=th;E.visible=!hero;H.visible=hero;PL.visible=(t>T[1]-.05&&t<T[2]-.05)||end;ogv.visible=!core;fan.visible=t<T[4]+.05||!core;hB[0].visible=false;
    // scan
    const s=t<T[1]-.05?9:lerp(-2.7,5.9,ss(TS,TS+1.35,t));nac.set(s);cowl.set(s);pylS.set(s);nac.strength(core?.22:back?.35:t<T[1]-.05?.75:.8);cowl.strength(core?.18:.45);cas.uniforms.k.value=core?.25:.42;
    pylS.g.visible=!core&&!back&&t>T[1]-.05&&!(t>T[2]-.05&&t<T[9]-.05);
    fire.uniforms.t.value=t;const lit=core?ss(cw('add fuel')+.25,cw('add fuel')+.7,t):1;fire.uniforms.l.value=lit;fire.uniforms.g.value=core?1:.9;fl.intensity=lit*(core?2.2:1.5);fl.position.x=core?.8:1.0;
    const showS=back||end;drum.visible=!showS;drumX.visible=showS;
    mFan.emissiveIntensity=.0+.05*pulse(T[2]+.1,T[2]+1.6,t)+.14*(back?ss(cw('the fan',1)-.2,cw('the fan',1)+.3,t):0);shaftS.material.emissiveIntensity=back?.15+.5*ss(sh1-.1,sh1+.35,t):.15;mLPT.emissiveIntensity=.10*lit+(back?.35*pulse(T[8]+.1,sh1+.3,t):0);mHPT.emissiveIntensity=.35*lit;mHP.emissiveIntensity=core?.10+.18*pulse(cw('where rows'),T[5],t):.03;
    hubLP.emissiveIntensity=.08;const gh=back?ss(sh1-.35,sh1+.05,t):0;for(const m of[mHP,mSt,mHPT]){m.transparent=gh>0;m.depthWrite=gh<.5;m.opacity=1-.84*gh}if(back)fire.uniforms.g.value=lerp(.9,.3,gh);
    // air
    const bA=core?.0:back?.32:1,cA=core?1:back?.9:1;run(aB,t,1.15,bA*(t>T[3]-.05&&t<T[4]?.75:.95));run(aC,t,core?.55:1.0,cA*(core&&lit<1?1:1));
    if(core&&lit<1){/* before ignition the air behind the nozzles stays cool */for(let i=0;i<aC.n;i++){aC.m.getMatrixAt(i,o3.matrix);const x=o3.matrix.elements[12];if(x>.5){col.setRGB(lerp(.5,1,lit),lerp(.4,.4,lit),lerp(.9,.1,lit)).multiplyScalar(.7);aC.m.setColorAt(i,col)}}aC.m.instanceColor.needsUpdate=true}
    // hero blade
    if(hero){const u=ss(cool,T[8]-1.1,t);film.uniforms.t.value=t;film.uniforms.u.value=u;fm.visible=u>.001;const hot=.36+.04*Math.sin(t*5);mB.emissiveIntensity=lerp(hot,.03,ss(cool+.5,T[8]-.9,t));mN.emissiveIntensity=lerp(hot,.16,ss(cool+.5,T[8]-.9,t))*.8;
      gs.forEach((q,i)=>{const s=((q[0]+t*.52)%1)*2.7-.95,p=chan(s,q[1],q[2]*BH*.96+.02),n=chan(s+.03,q[1],q[2]*BH*.96+.02).sub(p).normalize();p.z+=q[4]*PZ;o3.position.copy(p);o3.quaternion.setFromUnitVectors(V(1,0,0),n);o3.scale.set(q[3],.9,.9);o3.updateMatrix();gm.setMatrixAt(i,o3.matrix);const f=ss(-.95,-.5,s)*(1-ss(1.35,1.75,s))*.8;col.setRGB(1.1*f,.36*f,.07*f);gm.setColorAt(i,col)});gm.instanceMatrix.needsUpdate=true;gm.instanceColor.needsUpdate=true;
      const ru=ss(cool-.8,cool-.1,t);rise.visible=ru>.01;rise.material.opacity=ru;rs.forEach((q,i)=>{const y=(q[0]+t*.9)%1;rp[i*3]=-.32+q[1]*.64;rp[i*3+1]=lerp(-.6,-.02,y);rp[i*3+2]=(q[2]-.5)*.14});rg2.attributes.position.needsUpdate=true}
    cl.visible=end||(t>T[1]-.05&&t<T[2]-.05);if(cl.visible){cs.forEach((q,i)=>{cp[i*3]=((q[0]+t*16)%200)-90;cp[i*3+1]=q[1];cp[i*3+2]=q[2]});cg.attributes.position.needsUpdate=true}
    S.sc.fog.near=end?70:16;S.sc.fog.far=end?190:46;
    // camera
    if(t<T[1]-.05)camPath(cam,[[0,V(-6.0,1.5,3.3),V(-1.35,-.12,.0),36],[T[1]-.05,V(-6.3,1.2,5.0),V(-.5,-.12,0),37,3.9]],t,.03);
    else if(t<T[2]-.05)camPath(cam,[[0,V(-11.5,.6,9.0),V(.2,.35,0),36],[T[2],V(-8.6,2.2,11.6),V(.1,.15,0),33,2.3]],t,.0);
    else if(t<T[3]-.05)camPath(cam,[[0,V(7.6,2.4,6.4),V(.45,-.1,0),36],[T[3]-.2,V(9.0,1.5,3.0),V(.7,-.1,0),35,3.4]],t,.02);
    else if(t<T[4]+.05)camPath(cam,[[0,V(4.9,1.3,5.0),V(.75,-.05,0),30],[T[3]+1.35,V(-7.6,1.2,2.2),V(-1.5,-.12,0),37,.01],[T[4]+.05,V(-6.5,.4,1.0),V(-1.5,-.08,0),37,1.9]],t,.0);
    else if(t<T[6]+.75)camPath(cam,[[0,V(-3.0,1.0,2.3),V(-.8,-.03,0),36],[T[4]+1.9,V(-1.5,.75,2.5),V(-.1,-.03,0),32,1.7],[T[5]+.25,V(-.45,.75,2.3),V(.5,-.02,0),32,1.0],[T[6]-.1,V(.1,.6,2.1),V(.72,-.02,0),31,1.3],[T[6]+.72,V(.8,.5,1.35),V(1.08,.12,.2),29,.75]],t,.0);
    else if(hero)camPath(cam,[[0,V(-1.6,1.7,-4.9),V(.0,.68,.3),33],[cool,V(-2.9,1.3,-4.1),V(-.04,.70,.12),32,1.6],[T[8]-.2,V(-.9,1.25,-4.2),V(.02,.76,.05),29,2.8]],t,.0);
    else if(back)camPath(cam,[[0,V(5.2,1.5,3.4),V(1.4,-.05,0),32],[sh1,V(3.6,1.6,5.6),V(.5,-.05,0),37,1.2],[T[9]-.3,V(-4.6,1.4,5.2),V(-.55,-.1,0),37,1.6]],t,.0);
    else camPath(cam,[[0,V(-7.0,1.4,3.6),V(-.9,-.1,0),36],[fly+1.5,V(-54,13,17),V(-3,1.2,-7.6),38,2.0],[D.end+.6,V(-64,10,5),V(-3,1.6,-9.5),37,2.4]],t,.0)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.26,t)*(1-ss(b-.2,b,t)),cf=cw('the fan',1),L=(v,x,X,Y,u,c,q)=>{const p=o.P(v);o.label(v,x,X-p[0],Y-p[1],u,c,q)};
    o.head('MOST AIR\nMISSES THE FIRE',k(-.4,T[1]-.05),['#fff','#ffb43a'],290,132);
    o.head('ABOUT 9 IN 10\nGO AROUND',k(TS+.5,T[2]-.05),['#7fe3ff','#fff'],280,138);
    L(at(.3,1.12,2.0),'GOES AROUND',800,330,k(T[2]+.3,cw("that's most")-.0),'#7fe3ff');L(at(.2,.47,.75),'THROUGH THE FIRE',290,330,k(T[2]+.9,cw("that's most")-.0),'#ff9a4a');o.head('MOST OF\nTHE PUSH',k(cw("that's most")-.05,T[3]-.05),['#fff','#7fe3ff'],290,150);
    o.head('WHY BURN\nANYTHING?',k(T[3]+.05,T[3]+1.35),['#fff','#ffb43a'],290,150);L(at(.5,.95,-1.6),'FAN',800,330,k(T[3]+1.75,T[4]),'#ffc23a');
    L(at(.5,.46,-.05),'COMPRESSOR',540,380,k(cw('where rows'),T[5]-.05),'#8cc8ff');L(at(.55,.40,.75),'BURNER',540,380,k(cw('add fuel')+.3,T[6]-.05),'#ff9a4a','burns nonstop');
    o.head("ABOVE THE METAL'S\nMELTING POINT",k(cw('than the melting')-.15,T[7]-.05),['#fff','#ff6a3a'],280,124);
    L(sf(-.27,1.0),'TINY HOLES',760,340,k(cw('from tiny')-.1,cw('and wraps')),'#7fe3ff');o.head('A BLANKET\nOF COOL AIR',k(cw('and wraps'),T[8]-.05),['#7fe3ff','#fff'],280,140);
    L(at(.6,.70,1.95),'LAST WHEELS',540,380,k(T[8]+.2,sh1),'#ffc23a');L(V(.0,.1,.0),'ONE LONG SHAFT',540,380,k(sh1+.15,cf+.1),'#ffc23a');L(at(.4,1.2,-1.5),'FAN',400,380,k(cf+.1,T[9]),'#ffc23a');
    o.head('FIRE TURNS\nTHE FAN',k(T[9],cw('the fan moves')),['#ffb43a','#fff'],290,150);o.head('WINDOW\nOR AISLE?',k(cw('window')-.1,D.end+1),['#ffb43a','#7fe3ff'],290,155)};
  return {update,over}};
