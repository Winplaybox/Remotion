import {THREE,V,M,C,xray,Shell,mesh,box,cyl,tube,dot,camPath,ss,clamp,lerp,rnd} from '/core.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// 1 unit = 25 cm. Front of the toilet is -x, wall side +x, up is y. Water levels, the filling of the drain tube and the siphon come from a small flow model (weir flow, then gravity siphon).
const TAU=Math.PI*2,G0=39.2,R=.118,YW=.895,YD=.525;
// loft rows: y, front x, back x, half width, squareness of the back
const OUT=[[0,-.58,1.0,.46,3.4],[.22,-.54,.98,.42,3.4],[.6,-.60,.97,.42,3.4],[.95,-.92,.98,.52,3.4],[1.25,-1.25,1.0,.66,3.4],[1.48,-1.40,1.02,.73,3.4],[1.58,-1.42,1.02,.74,3.4],[1.63,-1.39,1.0,.71,3.4],[1.645,-1.33,.96,.67,3.4],[1.63,-1.26,.36,.58,2.2],[1.58,-1.235,.31,.56,2]];
const INN=[[1.58,-1.235,.31,.56,2],[1.45,-1.22,.27,.545,2],[1.2,-1.10,.17,.49,2],[.9,-.91,.05,.38,2],[.65,-.73,-.06,.27,2],[.45,-.60,-.12,.185,2],[.32,-.52,-.17,.12,2],[.27,-.42,-.27,.05,2]];
const rowAt=(A,q)=>{const n=A.length-1,i=Math.min(n-1,Math.floor(q)),u=q-i,p=k=>A[clamp(k,0,n)];return A[0].map((_,j)=>{const a=p(i-1)[j],b=p(i)[j],c=p(i+1)[j],d=p(i+2)[j];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)})};
const ring=(r,th,k=1)=>{const cx=Math.min(-.35,(r[1]+r[2])/2+(r[4]>2.5?-.25:0)),c=Math.cos(th),s=Math.sin(th),n=c>0?r[4]:2,pw=v=>Math.sign(v)*Math.abs(v)**(2/n);return[cx+k*(c>0?(r[2]-cx)*pw(c):(cx-r[1])*c),r[0],k*r[3]*(c>0?pw(s):s)]};
function loft(rows,k=1,sub=6,seg=84,cap=false){const P=[],I=[],n=(rows.length-1)*sub;for(let i=0;i<=n;i++){const r=rowAt(rows,i/sub);for(let j=0;j<seg;j++)P.push(...ring(r,j/seg*TAU,k))}
  for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg;I.push(a,b,c,b,d,c)}
  if(cap){const l=n*seg,q=P.length/3;let x=0;for(let j=0;j<seg;j++)x+=P[(l+j)*3]/seg;P.push(x,P[l*3+1],0);for(let j=0;j<seg;j++)I.push(l+j,l+(j+1)%seg,q)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
// ---- the drain tube
const TP=[[-.36,.43],[-.18,.40],[0,.455],[.15,.63],[.28,.85],[.39,.985],[.50,1.013],[.61,.96],[.70,.81],[.74,.58],[.745,.25],[.745,-.3],[.745,-1.05]].map(p=>V(p[0],p[1],0));
const TC=new THREE.CatmullRomCurve3(TP,false,'centripetal'),SN=260,PT=TC.getSpacedPoints(SN),LT=TC.getLength(),sOf=i=>i/SN*LT;
let ic=0;PT.forEach((p,i)=>{if(p.y>PT[ic].y)ic=i});const SC=sOf(ic),sDip=sOf(Math.round(SN*.09)),SE=sOf(PT.findIndex((p,i)=>i>ic&&p.y<0));
const at=(s,o=V(0,0,0))=>{const q=clamp(s/LT)*SN,i=Math.min(SN-1,Math.floor(q));return o.copy(PT[i]).lerp(PT[i+1],q-i)};
const tan=(s)=>at(s+.02).sub(at(s-.02)).normalize();
// ---- flow model, real seconds
const area=(y)=>{let i=0;while(i<INN.length-2&&INN[i+1][0]>y)i++;const a=INN[i],b=INN[i+1],u=clamp((a[0]-y)/(a[0]-b[0]));return Math.PI/4*(lerp(a[2]-a[1],b[2]-b[1],u))*2*lerp(a[3],b[3],u)};
function sim(qin,dur){const dt=.004,o=[],ev={};let h=YW,a=0,b=SC,st=0,ph=0,tr=0;for(let t=0;t<dur;t+=dt){const H=Math.max(0,h-YW),v=.55*Math.sqrt(2*G0*Math.max(.05,h));let q=0;
    if(st==0){q=Math.min(.68*H**1.5,.12);ph+=dt*2.2;if(H>.205){st=1;ev.p=t}}
    if(st==1){ph+=v*dt;b=Math.min(LT,b+v*dt);q=Math.PI*R*R*v*Math.min(1,.4+.6*(b-SC)/(LT-SC));if(b>=LT&&!ev.f)ev.f=t;if(h<YD-.03){st=2;ev.b=t;a=sDip}}
    if(st==2){ph+=v*dt;a=Math.min(LT+.1,a+v*.8*dt);if(a>LT&&!ev.e)ev.e=t}
    tr=lerp(tr,st==0&&H>.004?clamp(q/.03,.0,1):0,.02);h+=dt*(qin(t)-q)/area(h);o.push([h,a,b,st,ph,tr])}
  return{o,ev,get:t=>{const q=clamp(t/dt,0,o.length-1),i=Math.min(o.length-2,Math.floor(q));return o[i].map((x,k)=>k==3?x:lerp(x,o[i+1][k],q-i))}}}
const FT=.30,POUR=3.0,bucketS=sim(t=>t>FT&&t<FT+POUR?.165:0,6.5),cupS=sim(t=>t>FT&&t<FT+.85?.021:0,5),tankS=sim(t=>t>.25&&t<2.95?.17*Math.min(1,(t-.25)*4):0,6);
// ---- water: a mesh cut at its surface; the inside of the cut is painted as the rippling surface
function water(kind,o={}){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{K:{value:kind},h:{value:9},a:{value:0},b:{value:9},sc:{value:SC},t:{value:0},ph:{value:0},rr:{value:0},sw:{value:0},al:{value:1},dp:{value:new THREE.Color(o.deep||0x0868d0)},hi:{value:new THREE.Color(o.hi||0x7ff0ff)}},
  vertexShader:`attribute float s;uniform float rr;varying float vs;varying vec3 w,n,e;varying vec2 q;void main(){vs=s;vec3 p=position+normal*rr;vec4 W=modelMatrix*vec4(p,1.);w=W.xyz;n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w);q=vec2(atan(normal.y,normal.z),0.);gl_Position=projectionMatrix*viewMatrix*W;}`,
  fragmentShader:`uniform float K,h,a,b,sc,t,ph,sw,al;uniform vec3 dp,hi;varying float vs;varying vec3 w,n,e;varying vec2 q;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){bool lvl=true;float fr=0.;
 if(K<.5){if(w.y>h)discard;}
 else if(K<1.5){float j=(ns(vec2(q.x*1.6+3.,t*7.))-.5)*.16;bool low=w.y<h&&vs<sc,full=vs>a+(a>.05?j:0.)&&vs<b+(b<9.&&b<${LT.toFixed(3)}?j:0.);if(!low&&!full)discard;lvl=low&&!full;if(full)fr=max(a>.05?smoothstep(.22,.0,vs-a):0.,b<${LT.toFixed(3)}?smoothstep(.2,.0,b-vs):0.);}
 else{if(vs<a||vs>b||w.y<h-.03)discard;fr=.25;}
 vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(e)));
 if(!gl_FrontFacing&&K<1.5){vec3 c=vec3(.42,.80,.98);if(lvl){vec3 P=cameraPosition+(w-cameraPosition)*((h-cameraPosition.y)/(w.y-cameraPosition.y));vec2 d=P.xz-vec2(-.42,0.);float r=length(d),g=atan(d.y,d.x);float m=ns(P.xz*9.+vec2(t*.7,-t*.5))*.5+.5*ns(vec2(g*2.+sw*4./(r+.2)-t*sw*5.,r*14.));c=mix(vec3(.05,.34,.78),vec3(.42,.84,1.),smoothstep(.2,.85,m));c+=smoothstep(.76,.86,m)*.35;}gl_FragColor=vec4(c,al);return;}
 float st=K<.5?ns(vec2(w.x*7.+t*.4,w.y*9.-t*.8)):ns(vec2(vs*7.-ph*7.,q.x*2.2))*.65+.35*ns(vec2(vs*19.-ph*19.,q.x*5.));
 vec3 c=mix(dp,hi,pow(f,1.7)*.85)+hi*smoothstep(.55,.9,st)*(K<.5?.14:.42);c+=max(0.,dot(N,normalize(vec3(.4,.7,.7))))*vec3(.05,.12,.18);c=mix(c,vec3(.80,.95,1.),fr*(.35+.5*st));gl_FragColor=vec4(c,al);}`,transparent:!!o.tr})}
const setS=(g,f)=>{const n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i);g.setAttribute('s',new THREE.BufferAttribute(a,1));return g};
const pipe=(pts,r,seg=120,len=1,rad=18)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),seg,r,rad);return setS(g,i=>Math.floor(i/(rad+1))/seg*len)};

export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),cw=(w,n=0)=>D.C.filter(c=>c[2].toLowerCase().includes(w))[n][0];
  sc.background.set(0x071018);sc.environmentIntensity=.40;sc.fog.near=13;sc.fog.far=30;
  // ---- room: tiles, wall behind the tank
  const tile=(bg,ln,n,off)=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=ln;x.fillRect(0,0,512,512);const w=512/n;for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){const k=rnd()*14-7;x.fillStyle=`rgb(${bg.map(v=>v+k|0).join()})`;x.fillRect(i*w+(off&&j%2?w/2:0)+3,j*w+3,w-6,w-6)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  const ft=tile([30,52,66],'#0c1a24',4,0);ft.repeat.set(8,8);const flM=new THREE.MeshStandardMaterial({map:ft,metalness:.1,roughness:.55,transparent:true});const fl=mesh(sc,new THREE.CircleGeometry(12,64),flM,0,-.005,0);fl.rotation.x=-Math.PI/2;
  const wt=tile([34,74,84],'#143039',4,1);wt.repeat.set(6,3);const wl=mesh(sc,new THREE.PlaneGeometry(18,9),new THREE.MeshStandardMaterial({map:wt,metalness:.05,roughness:.6}),1.42,4.45,0);wl.rotation.y=-Math.PI/2;
  // ---- china
  const por=()=>new THREE.MeshStandardMaterial({color:0xa9b4b8,metalness:.05,roughness:.22}),sh=new Shell(sc,V(1,0,0),{k:.62,base:.012,color:0x58cfff});
  sh.add(loft([...OUT,...INN.slice(1)],1,6,96,true),por(),false);
  const tk=sh.add(new RoundedBoxGeometry(.70,1.50,1.66,5,.07),por());tk.position.set(.93,2.40,0);const tl=sh.add(new RoundedBoxGeometry(.80,.12,1.78,4,.05),por());tl.position.set(.92,3.20,0);
  const hinge=new THREE.Group();hinge.position.set(.33,1.72,0);sc.add(hinge);const eg=(k,hole)=>{const s=new THREE.Shape(),r=[0,-1.42,.30,.72,2.4],pts=(k,rr)=>[...Array(72)].map((_,i)=>{const p=ring(rr,i/72*TAU,k);return new THREE.Vector2(p[0]-.33,p[2])});s.setFromPoints(pts(1,r));if(hole)s.holes.push(new THREE.Path().setFromPoints(pts(1,[0,-1.17,.10,.47,2])));const g=new THREE.ExtrudeGeometry(s,{depth:k,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:30});g.rotateX(Math.PI/2);return g};
  const seat=sh.add(eg(.03,1),por(),false);seat.position.set(.33,1.715,0);const lid=sh.add(eg(.035,0),por(),false);hinge.add(lid);lid.position.y=.075;for(const z of[-.3,.3])cyl(sc,.035,.14,steel,.35,1.74,z,'z');
  // ---- tank works: handle, arm, chain, flapper, overflow, fill valve
  const hd=new THREE.Group();hd.position.set(.545,2.88,.56);sc.add(hd);cyl(hd,.05,.07,steel,0,0,0,'x');const hb=mesh(hd,new THREE.CapsuleGeometry(.028,.26,6,12),steel,-.045,0,-.14);hb.rotation.x=Math.PI/2;
  const TK=new THREE.Group();sc.add(TK);const arm=new THREE.Group();arm.position.set(.66,2.88,.56);TK.add(arm);const FX=.90,ae=V(FX-.66,.02,-.56);tube(arm,[V(0,0,0),V(.10,0,-.12),ae],.016,M.brass(),20);
  const red=new THREE.MeshStandardMaterial({color:0xe2402c,metalness:0,roughness:.5,emissive:0x661008,emissiveIntensity:.5}),flap=new THREE.Group();flap.position.set(FX+.17,1.76,0);TK.add(flap);cyl(flap,.17,.035,red,-.17,.0,0);mesh(flap,new THREE.SphereGeometry(.12,24,12,0,TAU,Math.PI/2,Math.PI/2),red,-.17,-.0,0);
  const chain=[...Array(16)].map((_,i)=>{const m=mesh(TK,new THREE.TorusGeometry(.024,.007,6,12),M.steel());m.rotation.y=i%2*1.57;return m});
  cyl(TK,.05,.95,M.paint(0xd8dde0),FX+.12,2.2,-.34);cyl(TK,.045,1.15,M.paint(0x2f6fa8),FX,2.28,-.62);const fltM=M.paint(0x25303c),flt=cyl(TK,.12,.22,fltM,FX,2.6,-.62);cyl(TK,.2,.05,dark,FX,1.70,0);
  const wT=water(0,{tr:1}),tw=mesh(TK,setS(new THREE.BoxGeometry(.60,1.42,1.56),()=>0),wT,.93,2.39,0);wT.uniforms.al.value=.5;wT.depthWrite=false;
  // ---- drain tube and floor pipe
  const tubeG=(r,m,p,seg)=>{const q=mesh(sc,new THREE.TubeGeometry(p,seg,r,28),m);return q};const xT=xray(0xffa63a,.95,.03);const TW=tubeG(R+.02,xT,TC,220);
  const xP=xray(0x9fb6d0,.8,.03);const pp=cyl(sc,.215,1.15,xP,.745,-.60,0);pp.material=xP;const flg=mesh(sc,new THREE.TorusGeometry(.235,.03,10,40),M.iron(),.745,-.02,0);flg.rotation.x=Math.PI/2;
  // ---- water bodies
  const wB=water(0),bw=mesh(sc,setS(loft(INN,.985,6,84,true),()=>0),wB),wU=water(1),uw=mesh(sc,(()=>{const g=new THREE.TubeGeometry(TC,260,R,26);return setS(g,i=>Math.floor(i/27)/260*LT)})(),wU);
  const off=[];for(let s=SC-.12;s<LT;s+=.05){const p=at(s),t=tan(s);p.x+=t.y*.078;p.y-=t.x*.078;off.push(p)}const wK=water(2),kw=mesh(sc,pipe(off,.028,140,LT-SC+.12),wK);
  // rim channel and jet, fed by the tank
  const rimP=s=>[...Array(26)].map((_,i)=>{const p=ring([1.50,-1.29,.36,.60,2],s*i/25*Math.PI*.97,1);return V(...p)}),duct=V(FX,1.64,0),rP=[1,-1].map(s=>[duct,V(.62,1.55,s*.10),...rimP(s).slice(1)]),jP=[duct,V(.62,1.42,.30),V(.12,1.12,.52),V(-.35,.70,.42),V(-.66,.46,.22),V(-.68,.42,.04),V(-.52,.42,0)];
  const wJ=water(2),wR=water(2),jw=mesh(sc,pipe(jP,.055,120),wJ);const rw=rP.map(p=>mesh(sc,pipe(p,.034,140),wR));const xJ=xray(0x6fe0ff,.8,.03);[xJ,xT,xP].forEach(m=>m.clippingPlanes=[sh.clear]);mesh(sc,pipe(jP,.075,120),xJ);
  // ---- bucket and cup: pivot at the pouring lip
  const vessel=(r0,r1,h,m,lx,ly,c)=>{const g=new THREE.Group();g.position.set(lx,ly,0);sc.add(g);const pr=[[0,0],[r0,0],[r1,h],[r1+.025,h],[r1+.025,h-.035],[r1+.004,h-.05]].map(a=>new THREE.Vector2(...a));const b=mesh(g,new THREE.LatheGeometry(pr,48),m,-r1,-h,0);m.side=THREE.DoubleSide;const w=water(0),q=mesh(g,(()=>{const G=new THREE.CylinderGeometry(r1-.02,r0-.02,h-.04,48);return setS(G,()=>0)})(),w,-r1,-h/2,0);
    if(c){const hG=new THREE.TorusGeometry(r1+.03,.012,8,40,Math.PI),hh=mesh(g,hG,steel,-r1,-.06,0);hh.rotation.set(-1.0,0,0);g.hh=hh}g.w=w;return g};
  const bk=vessel(.32,.42,.92,new THREE.MeshStandardMaterial({color:0xe8552b,metalness:.05,roughness:.4}),-1.02,2.62,1),cu=vessel(.12,.16,.36,new THREE.MeshStandardMaterial({color:0xf2b632,metalness:.05,roughness:.4}),-.82,1.98);
  const strm=(lx,ly,v,yb,r)=>{const P=[];const te=Math.sqrt(2*(ly-yb)/G0);for(let i=0;i<=24;i++){const u=i/24*te;P.push(V(lx+v*u,ly-.5*G0*u*u,0))}const w=water(2);const m=mesh(sc,pipe(P,r,80,1),w);m.position.y=-.02;m.te=te;m.v=v;m.lx=lx;m.w=w;return m};
  const s1=strm(-1.02,2.62,1.75,.45,.075),s2=strm(-.82,1.98,.95,.55,.024);s1.scale.z=1.5;
  // ---- particles
  const mk=(n,size,dt=false)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Points(g,new THREE.PointsMaterial({size,map:dot,vertexColors:true,transparent:true,depthWrite:false,depthTest:dt,blending:THREE.AdditiveBlending,toneMapped:false}));m.frustumCulled=false;m.renderOrder=5;sc.add(m);return{m,n,p,c,s:[...Array(n)].map(()=>[rnd()*2-1,rnd()*2-1,rnd(),rnd(),rnd()*TAU]),set(i,x,y,z,r,G,b){p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;c[i*3]=r;c[i*3+1]=G;c[i*3+2]=b},up(){g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}};
  const flo=mk(260,.035),spl=mk(240,.05,true),rim=mk(420,.05,true),gas=mk(260,.10),bead=mk(26,.16);
  const NB=70,bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({color:0xeaf8ff,metalness:.1,roughness:.08,transparent:true,opacity:.6,emissive:0x9fd8ff,emissiveIntensity:.12,depthTest:false}),NB);bub.frustumCulled=false;bub.renderOrder=6;sc.add(bub);const bs=[...Array(NB)].map(()=>[rnd(),rnd()*2-1,rnd()*2-1,.5+rnd()*.9]),m4=new THREE.Matrix4();
  const NA=9,arr=[...Array(NA)].map(()=>{const m=M.glow(0xffffff,1);m.transparent=true;m.depthTest=false;const g=new THREE.ConeGeometry(.062,.12,20);const q=mesh(sc,g,m);q.renderOrder=7;return q});
  const pl=new THREE.PointLight(0x9fe0ff,0,3,1.5);pl.position.set(-.4,1.9,.3);sc.add(pl);
  // ---- story clock
  const E=bucketS.ev,E4=tankS.ev,fast=cw('but pour fast'),fill=cw('and water fills'),shove=cw('the air gets'),gulp=cw('until the tube'),T7=T[7]+.45,kf=(K,t)=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;return lerp(K[i][1],K[i+1][1],clamp((t-K[i][0])/(K[i+1][0]-K[i][0])))};
  const K3=[[fast-.15,.0],[fill-.1,E.p-.02],[shove+.1,lerp(E.p,E.f,.42)],[T[5]-.1,E.f],[T[6]-.05,FT+POUR-.15],[gulp+.25,E.b],[gulp+1.9,E.e],[T[7]+.2,E.e+.3]];
  const state=t=>{ // -> [level,a,b,stage,phase,trickle], pour clock, which pour
    if(t<T[1]-.02)return[bucketS.get(t+.95),t+.95,1];if(t<T[3]-.05)return[[YW,0,SC-.4,0,0,0],-1,0];if(t<T[4]-.05){const q=t-T[3]-.25;return[cupS.get(Math.max(0,q)),q,2]}
    if(t<T[7]-.05){const q=kf(K3,t);return[bucketS.get(q),q,1]}if(t<T[8]-.05){const q=Math.max(0,t-T7);return[tankS.get(q),q,3]}
    return[[lerp(.52,YW,ss(T[8]-.1,T[8]+1.15,t)),0,SC-.4,0,0,0],-1,0]};
  const pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t)),v1=V(0,0,0),up=V(0,1,0);
  const update=t=>{
    const hook=t<T[1]-.02,full=!hook&&t<T[2]-.05,end=t>=T[9]-.05,top=t>=T[6]-.05&&t<gulp-.05,tank=t>=T[7]-.05&&t<T[8]-.05,seal=t>=T[8]-.05&&!end;
    const [[h,a,b,st,ph,tr],pc,wh]=state(t);
    // shell
    if(full)sh.set(lerp(-1.6,1.6,ss(T[1]+.75,T[2]-.05,t)));else sh.set(end||top?-9:9);sh.strength(hook?.7:tank?.62:full?.85:.42);
    flM.opacity=full?lerp(1,.10,ss(T[1]+1.2,T[2],t)):end||top?1:.10;flM.depthWrite=end||top;fl.renderOrder=-1;wl.visible=true;
    const xv=!end&&!top;TW.visible=pp.visible=flg.visible=xv&&(!full||t>T[1]+1.7);xT.uniforms.k.value=t>T[2]-.05&&t<T[3]?1.15:.8;TK.visible=xv&&(hook||tank||t<T[2]+.2&&t>T[1]+1.9);wT.uniforms.h.value=lerp(3.0,1.80,tank?ss(-.12,1.12,(t-T7-.1)/2.9):0);wT.uniforms.t.value=t;flt.position.y=wT.uniforms.h.value>2.05?wT.uniforms.h.value-.02:2.03;
    // handle, arm, chain, flapper
    const hp=tank?pulse(T7-.22,T7+.75,t,.2):0,fo=tank?ss(T7-.08,T7+.15,t)*(1-ss(T7+2.7,T7+3.0,t)):0;hd.rotation.x=-.42*hp;arm.rotation.x=.30*hp;flap.rotation.z=-1.05*fo;
    const A=ae.clone().applyAxisAngle(V(1,0,0),arm.rotation.x).add(arm.position),B=V(-.17,.03,0).applyAxisAngle(V(0,0,1),flap.rotation.z).add(flap.position);chain.forEach((m,i)=>{const u=(i+.5)/16;m.position.copy(A).lerp(B,u);m.position.x+=.10*fo*(1-hp)*Math.sin(Math.PI*u)});
    // water bodies
    [wB,wU,wK,wJ,wR].forEach(m=>{m.uniforms.t.value=t;m.uniforms.ph.value=ph});wB.uniforms.h.value=wU.uniforms.h.value=h;wB.uniforms.sw.value=wh==1&&st>0||wh==3&&pc>.4?1:0;wU.uniforms.a.value=st==2?a:0;wU.uniforms.b.value=st==0?-1:b;uw.visible=xv&&(!full||t>T[1]+1.7);bw.visible=true;
    kw.visible=xv&&tr>.02;const cf=wh==2?(pc-.55)*2.0:wh==1||wh==3?9:0;wK.uniforms.a.value=wh==2?Math.max(0,(pc-1.75)*1.6):0;wK.uniforms.b.value=cf;wK.uniforms.h.value=-9;wK.uniforms.rr.value=.012*tr;
    // bucket / cup
    const bOn=wh==1&&t<T[6]-.05,cOn=wh==2;bk.visible=bOn;cu.visible=cOn;s1.visible=bOn&&!0;s2.visible=cOn;
    if(bOn){const u=clamp((pc-.02)/POUR);bk.rotation.z=-lerp(lerp(.7,1.12,ss(-.1,.12,pc)),1.95,u)*(1-.35*ss(POUR+.0,POUR+.5,pc));bk.position.x=-1.02-1.5*ss(POUR+.02,POUR+.45,pc);bk.w.uniforms.h.value=pc>POUR+.02?-9:2.60-.02*u;bk.w.uniforms.t.value=t;const w=s1.w.uniforms;w.t.value=t;w.ph.value=pc*5;w.h.value=h;w.a.value=clamp((pc-POUR)/s1.te);w.b.value=clamp(pc/s1.te);w.rr.value=.02*(1-u)-.01}
    if(cOn){const u=clamp(pc/.85);cu.rotation.z=-lerp(lerp(.5,1.15,ss(-.35,.05,pc)),1.95,u)*(1-.5*ss(1.0,1.5,pc));cu.w.uniforms.h.value=pc>.87?-9:1.96;const w=s2.w.uniforms;w.t.value=t;w.ph.value=pc*5;w.h.value=h;w.a.value=clamp((pc-.85)/s2.te);w.b.value=clamp(pc/s2.te);cu.w.uniforms.t.value=t}
    // splash where the stream lands
    const hit=bOn?pc>.28&&pc<POUR+.3:cOn?pc>.28&&pc<1.15:false;spl.m.visible=hit;if(hit){const s=bOn?s1:s2,tf=Math.sqrt(2*(s.position.y+(bOn?2.62:1.98)-h)/G0),X=s.lx+s.v*tf,k=bOn?1:.4;spl.s.forEach((q,i)=>{const u=(q[2]+pc*2.6*(.7+q[3]*.6))%1,r=u*.34*k*(.4+q[3]);spl.set(i,X+Math.cos(q[4])*r,h+.01+(.42*k*u*(1-u)*3*q[3]),Math.sin(q[4])*r*.8,.5*(1-u),.85*(1-u),1.1*(1-u))});spl.up()}
    // particles riding the full tube
    const fl0=xv&&st>0;flo.m.visible=fl0;if(fl0){flo.s.forEach((q,i)=>{const s=(q[2]*LT+ph)%LT,on=s>(st==2?a:0)&&s<b;if(!on)return flo.set(i,0,-9,0,0,0,0);at(s,v1);const T_=tan(s),r=R*.8;flo.set(i,v1.x-T_.y*q[0]*r,v1.y+T_.x*q[0]*r,q[1]*r,.75,1.05,1.25)});flo.up()}
    // bubbles: air driven out of the tube, then air gulped in at the end
    const ex=wh==1&&st==1&&b<LT&&!hook,gu=xv&&!hook&&!tank&&wh==1&&(st==2||st==1&&h<YD+.0);bub.visible=ex||gu;if(bub.visible){bs.forEach((q,i)=>{let s,r=.016+.02*q[3];if(ex){s=b-.02+q[0]*.30+.05*Math.sin(t*9+i);if(s<SC+.02||s>LT)r=0}else{const u=(q[0]+t*1.1*q[3])%1;s=lerp(sDip-.05,Math.min(LT,Math.max(a+.12,sDip+.25)),u);r*=1.25*Math.sin(Math.PI*u)**.5}at(clamp(s,0,LT),v1);const T_=tan(clamp(s,.03,LT-.03));m4.makeScale(r,r,r);m4.setPosition(v1.x-T_.y*q[1]*.075,v1.y+T_.x*q[1]*.075,q[2]*.07);bub.setMatrixAt(i,m4)});bub.instanceMatrix.needsUpdate=true}
    // arrows ride the siphon: warm on the falling side, pale on the lifted side
    const ar=pulse(T[5]+.05,T[6]-.05,t,.35);arr.forEach((m,i)=>{m.visible=ar>.01;if(!m.visible)return;const s=(i/NA*(LT-.25)+ph)%(LT-.25)+.05;at(s,v1);const T_=tan(s);m.position.copy(v1);m.quaternion.setFromUnitVectors(up,T_);const dn=s>SC;m.material.color.set(dn?0xffb02e:0xffffff);m.material.opacity=ar*Math.min(1,s*6,(LT-.2-s)*6);m.scale.setScalar(dn?1.15:.85)});
    // a bead traces the shape of the drain
    const bu=clamp((t-cw('the drain climbs')+.15)/(cw('then drops')+.75-cw('the drain climbs')));bead.m.visible=t>T[2]&&t<T[3]-.05;if(bead.m.visible){const c0=cw('over a hump')+.35,s0=t<c0?lerp(.0,SC,ss(cw('the drain climbs')-.45,c0+.1,t)):lerp(SC,SE+.55,((t-c0)/(T[3]-.1-c0))**1.7);bead.s.forEach((q,i)=>{at(Math.max(0,s0-i*.022),v1);const k=(1-i/26)*pulse(T[2]+.4,T[3],t);bead.set(i,v1.x,v1.y,0,1.5*k,.75*k,.15*k)});bead.up()}
    // tank flush: jet and rim
    const q4=wh==3?pc:-1,jo=q4>.02&&q4<3.1;jw.visible=jo;rw.forEach(m=>m.visible=jo);wJ.uniforms.h.value=wR.uniforms.h.value=-9;wJ.uniforms.b.value=clamp(q4/.3);wR.uniforms.b.value=clamp(q4/.45);wJ.uniforms.a.value=wR.uniforms.a.value=clamp((q4-2.8)/.3);if(jo)wJ.uniforms.ph.value=wR.uniforms.ph.value=q4*1.6;
    const rs=q4>.3&&q4<3.2?1:0;rim.m.visible=rs>0;if(rs){rim.s.forEach((q,i)=>{const u=(q[2]+t*1.5*(.75+q[3]*.5))%1,y=lerp(1.47,h,u*u*.6+u*.4),r=rowAt(INN,(()=>{let k=0;while(k<INN.length-2&&INN[k+1][0]>y)k++;return k+clamp((INN[k][0]-y)/(INN[k][0]-INN[k+1][0]))})()),p=ring(r,q[4]+u*1.3,.965),k=rs*(.35+.65*q[3]);rim.set(i,p[0],y,p[2],.45*k,.85*k,1.1*k)});rim.up()}
    // sewer gas held back by the water
    const go=seal?ss(T[8]+.5,T[8]+1.6,t):0;gas.m.visible=go>.01;if(gas.m.visible){gas.s.forEach((q,i)=>{const u=q[2],s=lerp(LT-.05,SC-.10,ss(0,1,clamp(u*1.0+.10*Math.sin(t*1.4+q[4])))*go);at(s,v1);const T_=tan(s),w=v1.y<0?.17:.085;const x=v1.x-T_.y*(q[0]*w),y=v1.y+T_.x*q[0]*w,k=(y<h+.02&&s<SC+.02?0:.55)*go;gas.set(i,x+.02*Math.sin(t*2+i),y+.02*Math.cos(t*2.3+i),q[1]*w,.35*k,.85*k,.12*k)});gas.up()}
    // lid
    S.key.intensity=full?1.7-1.0*ss(T[1]+.6,T[1]+1.3,t):1.7;hinge.rotation.z=end?-1.72*(1-ss(T[9]+.95,T[9]+1.75,t))+.03*Math.exp(-6*Math.max(0,t-T[9]-1.75))*Math.sin(28*Math.max(0,t-T[9]-1.75))*-1*(t>T[9]+1.75):-1.72;pl.intensity=top?1.0:0;
    // camera
    if(hook)camPath(cam,[[0,V(-3.0,3.2,7.9),V(-.22,1.36,0),42],[T[1],V(1.0,2.5,8.2),V(-.18,1.22,0),40,3.6]],t,0);
    else if(full)camPath(cam,[[0,V(-6.4,3.4,5.6),V(-.05,1.62,0),36],[T[2],V(-3.6,2.8,7.2),V(0,1.45,0),36,2.3]],t,.0);
    else if(t<T[3]-.05)camPath(cam,[[0,V(3.6,2.2,5.6),V(.12,.72,0),36],[cw('over a hump')+.3,V(2.0,1.7,4.8),V(.26,.62,0),34,2.0],[T[3],V(1.4,1.1,5.6),V(.30,.42,0),34,1.3]],t,0);
    else if(t<T[4]-.05)camPath(cam,[[0,V(-1.0,2.1,5.2),V(-.30,1.06,0),43],[T[4],V(.9,1.75,4.7),V(.10,.78,0),38,2.4]],t,0);
    else if(t<fill-.12)camPath(cam,[[0,V(-2.6,3.2,5.4),V(-.35,1.55,0),38],[fill,V(-2.0,2.7,5.6),V(-.25,1.42,0),38,.9]],t,0);
    else if(t<T[5]-.05)camPath(cam,[[0,V(1.9,1.65,3.3),V(.36,.62,0),33],[T[5]-.5,V(2.3,.8,4.3),V(.42,.06,0),36,2.6]],t,0);
    else if(t<T[6]-.05)camPath(cam,[[0,V(.2,1.3,6.2),V(.12,.62,0),35],[T[6],V(1.5,1.5,5.6),V(.18,.62,0),35,4.4]],t,0);
    else if(top)camPath(cam,[[0,V(-2.9,4.2,1.5),V(-.42,1.05,0),34],[gulp,V(-2.0,4.0,.9),V(-.44,.8,0),32,1.0]],t,0);
    else if(t<T[7]-.05)camPath(cam,[[0,V(-.5,1.1,3.9),V(.05,.62,0),30],[T[7],V(1.0,1.2,4.6),V(.30,.55,0),32,2.0]],t,0);
    else if(tank)camPath(cam,[[0,V(-3.2,3.7,4.6),V(.62,2.30,.05),34],[T7+1.4,V(-3.4,3.2,7.0),V(0,1.55,0),38,1.2]],t,.03);
    else if(seal)camPath(cam,[[0,V(-.8,1.7,5.0),V(.12,.70,0),34],[T[9],V(1.2,1.2,4.4),V(.30,.55,0),34,2.8]],t,0);
    else camPath(cam,[[0,V(-5.6,3.7,4.4),V(-.02,1.75,0),36],[D.end,V(-5.9,3.0,5.6),V(-.02,1.62,0),36,2.4]],t,0)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.25,t)*(1-ss(b-.2,b,t));
    o.head('ONE BUCKET',k(-.4,cw('and it flushes')-.05),'#ff9a5a',250,150);o.head('IT FLUSHES\nITSELF',k(cw('and it flushes'),T[1]-.05),['#fff','#6fe0ff'],240,140);
    o.head('NO MOTOR',k(T[1]+.02,T[2]-.05),'#fff',250,140);o.head('NO POWER',k(cw('no power'),T[2]-.05),'#ffb43a',385,140);
    o.label(at(SC).add(V(0,R,0)),'THE HUMP',60,-330,k(cw('over a hump'),T[3]-.05),'#ffb43a');
    o.head('ONE CUP',k(T[3]+.05,cw('no flush')-.05),'#fff',270,150);o.head('NO FLUSH',k(cw('no flush'),T[4]-.05),'#ff6a45',270,150);
    o.head('POUR FAST',k(T[4],fill-.1),'#ff9a5a',250,150);o.head('THE TUBE FILLS',k(fill,shove+.15),'#6fe0ff',250,130);o.label(at(Math.min(state(t)[0][2]+.12,LT-.75)),'AIR OUT',-270,0,k(fill+.5,shove+.75),'#fff');
    o.head('SIPHON',k(cw("that's a siphon")-.05,T[6]-.05),'#6fe0ff',270,190);o.label(V(.745,.40,0),'FALLS',-190,60,k(T[5]+.35,T[6]-.1),'#ffb43a');o.label(at(SC*.55),'GETS PULLED UP',110,-400,k(cw('the rest up')-.1,T[6]-.1),'#fff');
    o.head('SUCKED DOWN',k(T[6]+.05,gulp-.05),'#ffb43a',250,140);o.head('GURGLE',k(cw("that's the gurgle")-.35,T[7]-.05),'#6fe0ff',270,180);o.label(at(sDip+.25),'AIR GETS IN',-120,-400,k(gulp+.35,T[7]-.1),'#fff');
    o.head('SAME TRICK',k(T[7]+.1,cw('with a whole')-.05),'#fff',250,145);o.head('A WHOLE TANK',k(cw('with a whole'),T[8]-.05),'#6fe0ff',250,140);
    o.label(at(sDip+.18),'WATER SEAL',-120,-420,k(cw('and the water left')+.5,T[9]-.05),'#6fe0ff');o.label(V(.745,.35,0),'SEWER SMELL',40,-560,k(cw('it blocks')-.05,T[9]-.05),'#a8f07a');
    o.head('LID UP\nOR DOWN?',k(T[9]+.05,D.end+1),['#fff','#6fe0ff'],250,150)};
  return {update,over}};
