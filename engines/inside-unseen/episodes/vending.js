import {THREE,V,M,C,Shell,xray,mesh,box,cyl,tube,camPath,ss,clamp,lerp,rnd,person} from '/core.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// 1 unit = 50 cm. Spiral pitch p: one turn moves everything in it by exactly p. A bag stands midway between two turns of wire.
const TAU=Math.PI*2,p=.163,R=.13,NT=7,ZF=.36,CZ0=ZF-6*p-.25*p,YAW=-Math.atan(.25*p/R),SY=i=>1.05+.5*i,SX=j=>-.78+.29*j,HI=2,HJ=2,HX=SX(HJ),HY=SY(HI),YL=.80,XL=-.93,XR=.50,BIN=.44;
const KIND=[['CHIPS','#c8321f','#ffd23a'],['NUTS','#1f6fb5','#f2efe4'],['POPCORN','#d99a12','#fff6d8'],['PRETZEL','#6b3fa8','#ffb0d8'],['CRACKERS','#23875a','#ffe27a']];
export default (S,D)=>{
  const {sc,cam}=S,T=D.T.map(x=>x[0]),steel=M.steel(),dark=M.dark(),iron=M.iron();S.sc.environmentIntensity=.42;S.sc.fog.near=15;
  const cw=(w,n=0)=>D.C.filter(c=>c[2].toLowerCase().includes(w))[n][0],G=new THREE.Group();sc.add(G);
  const fl=mesh(sc,new THREE.CircleGeometry(16,64),new THREE.MeshStandardMaterial({color:0x101722,metalness:0,roughness:.9}),0,-.03,0);fl.rotation.x=-Math.PI/2;const gr=new THREE.GridHelper(24,30,0x3a3f86,0x1d2450);gr.position.y=-.02;gr.material.transparent=true;gr.material.opacity=.5;sc.add(gr);
  // ---- snacks: pillow bags with crimped ends, drawn labels
  const tex=k=>{const [w,a,b]=KIND[k],c=document.createElement('canvas');c.width=384;c.height=512;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,384,512);x.fillStyle=b;x.globalAlpha=.9;x.beginPath();x.ellipse(192,300,150,104,-.18,0,TAU);x.fill();x.globalAlpha=1;x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=3;for(let i=0;i<20;i++){x.beginPath();x.moveTo(i*20,0);x.lineTo(i*20,34);x.moveTo(i*20,478);x.lineTo(i*20,512);x.stroke()}
    x.save();x.translate(192,150);x.rotate(-.06);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font=`800 ${w.length>6?82:108}px "Saira Condensed"`;x.fillText(w,0,0);x.restore();
    const R0=(()=>{let s=k*97+5;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();for(let i=0;i<9;i++){x.save();x.translate(110+R0()*165,255+R0()*90);x.rotate(R0()*6);x.fillStyle=x.strokeStyle=a;x.lineWidth=9;x.beginPath();if(k==0)x.ellipse(0,0,31,21,0,0,TAU),x.fill();else if(k==1)x.ellipse(-9,0,15,12,0,0,TAU),x.ellipse(11,0,15,12,0,0,TAU),x.fill();else if(k==2)x.arc(-9,0,12,0,TAU),x.arc(9,-5,13,0,TAU),x.arc(3,10,12,0,TAU),x.fill();else if(k==3)x.arc(-9,0,13,0,TAU),x.moveTo(24,0),x.arc(11,0,13,0,TAU),x.stroke();else x.rect(-19,-19,38,38),x.fill();x.restore()}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const bagG=(()=>{const P=[],U=[],I=[],nu=16,nv=22,W=.118,H=.15;for(const s of[1,-1]){const o=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv*2-1,av=Math.abs(v),e=clamp((.9-av)/.55),th=.046*Math.sqrt(Math.max(0,1-u*u*u*u))*Math.sqrt(e)*(1+.10*Math.sin(u*7+v*5)*e);const zig=av>.985?.004*(i%2?1:-1):0;P.push(u*W*(1-.10*e),v*H+zig,s*(th+.0012));U.push(s>0?i/nu:1-i/nu,j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;s>0?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g})();
  const bm=KIND.map((_,k)=>new THREE.MeshStandardMaterial({map:tex(k),metalness:.25,roughness:.36,side:THREE.DoubleSide}));
  const kind=(i,j)=>(i==HI&&j==HJ)?0:[[1,2,4,3,0],[3,0,1,2,4],[4,1,0,2,3],[2,4,3,0,1],[0,3,2,4,1]][i][j];
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,YAW,0)),one=V(1,1,1);
  // near = same shelf as the hero; those can be hidden for the side view
  const inst=[0,1].map(near=>KIND.map((_,k)=>{const L=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(!(i==HI&&j==HJ)&&kind(i,j)==k&&(+(j>HJ))==near)for(let n=0;n<NT;n++)L.push(V(SX(j),SY(i)+.155,ZF-n*p));const m=new THREE.InstancedMesh(bagG,bm[k],L.length||1);m.count=L.length;L.forEach((v,n)=>m.setMatrixAt(n,m4.compose(v,q4,one)));m.frustumCulled=false;G.add(m);return m}));
  // ---- spirals, trays, motors
  const cp=[];for(let k=0;k<=NT*24;k++){const a=k/24*TAU;cp.push(V(R*Math.cos(a),R*Math.sin(a),p*a/TAU))}cp.push(V(R*.7,.0,p*NT+.004));const cg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp),NT*36,.0075,7);
  const cm=new THREE.MeshStandardMaterial({color:0xaeb8c4,metalness:.9,roughness:.3}),hm=new THREE.MeshStandardMaterial({color:0xffb52a,metalness:.65,roughness:.3,emissive:0xff8a10,emissiveIntensity:.12});
  const co=[],hero=new THREE.Group();hero.position.set(HX,HY+.15,CZ0);G.add(hero);mesh(hero,cg,hm);cyl(hero,.02,.1,steel,0,0,-.05,'z');const hub=cyl(hero,.05,.03,hm,0,0,-.02,'z');box(hero,.19,.02,.012,hm,.05,0,-.004);
  const trays=[];for(let i=0;i<5;i++){const t=box(G,1.46,.018,1.24,new THREE.MeshStandardMaterial({color:0x7d8aa0,metalness:.5,roughness:.45,transparent:true,opacity:.42,depthWrite:false}),HX,SY(i),-.17);trays.push(t);box(G,1.46,.05,.014,iron,HX,SY(i)-.012,.45);for(let j=0;j<5;j++)if(!(i==HI&&j==HJ)){const c=mesh(G,cg,cm,SX(j),SY(i)+.15,CZ0);c.rotation.z=rnd()*0;co.push([c,j])}}
  const mg=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++){const h=i==HI&&j==HJ,m=new THREE.MeshStandardMaterial({color:h?0x4a5666:0x39424e,metalness:.4,roughness:.45,emissive:0xff7a10,emissiveIntensity:0});const b=mesh(G,new RoundedBoxGeometry(.19,.22,.1,3,.02),m,SX(j),SY(i)+.15,CZ0-.12);if(!h)cyl(G,.045,.07,dark,SX(j)-.0,SY(i)+.11,CZ0-.2,'z');if(h)mg.push(m)}
  // motor gears, seen from the back
  const gear=(n,r,d,mt)=>{const s=new THREE.Shape();for(let k=0;k<n;k++)for(const [u,q] of[[0,.86],[.2,.86],[.34,1.1],[.66,1.1],[.8,.86]]){const a=(k+u)/n*TAU,rr=r*q+(q>1?0:.0);k+u?s.lineTo(rr*Math.cos(a),rr*Math.sin(a)):s.moveTo(rr,0)}const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});return new THREE.Mesh(g,mt)};
  const g1=gear(24,.085,.02,hm),g2=gear(8,.0283,.024,steel);g1.position.set(HX,HY+.17,CZ0-.20);g2.position.set(HX,HY+.17-.1133,CZ0-.202);G.add(g1,g2);box(g1,.02,.12,.004,M.glow(0xffffff,.9),0,0,-.003);
  // ---- cabinet
  const sh=new Shell(G,V(1,0,0),{k:.55,base:.014,color:0x8a7bff}),pc=(c=0x4a2f9a)=>new THREE.MeshStandardMaterial({color:c,metalness:.2,roughness:.38});const add=(w,h,d,x,y,z,m,r=.03)=>{const g=sh.add(new RoundedBoxGeometry(w,h,d,4,r),m);g.position.set(x,y,z);return g};
  add(.05,3.6,1.72,-.985,1.85,0,pc());add(.05,3.6,1.72,.985,1.85,0,pc());add(2.0,.1,1.72,0,3.62,0,pc());add(2.0,3.6,.05,0,1.85,-.86,pc(0x2a1c5a));add(2.0,.12,1.72,0,.12,0,pc(0x2a1c5a));
  add(.46,3.36,.1,.755,1.9,.83,pc(0x5a3bb8));add(1.52,.22,.1,-.23,3.45,.83,pc(0xe0951a));add(1.52,.13,.1,-.23,.83+.02,.86,pc(0x5a3bb8),.02);add(1.52,.18,.1,-.23,.26,.83,pc(0x5a3bb8),.02);add(.04,2.6,1.2,.53,2.1,.05,pc(0x3a2a7a),.01);
  for(const x of[-.85,.85])for(const z of[-.65,.65])cyl(G,.05,.1,dark,x,.02,z);
  const gl=box(G,1.5,2.42,.02,M.glass(0xbfd8ff,.07),-.23,2.12,.85);
  // bin and flap
  box(G,1.42,.02,.62,iron,-.23,BIN-.03,.50);const flap=new THREE.Group();flap.position.set(-.23,.77,.87);G.add(flap);box(flap,1.36,.36,.02,M.glass(0xffd9a0,.2),0,-.19,0);
  // control panel
  const PN=new THREE.Group();PN.position.set(.755,0,.885);G.add(PN);const cv=document.createElement('canvas');cv.width=320;cv.height=160;const cx=cv.getContext('2d'),ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;const scr=mesh(PN,new THREE.PlaneGeometry(.34,.17),new THREE.MeshBasicMaterial({map:ct,toneMapped:false}),0,2.75,.006);let last='';const screen=(s,c)=>{if(s+c==last)return;last=s+c;cx.fillStyle='#04120c';cx.fillRect(0,0,320,160);cx.fillStyle=c;cx.font='800 92px "Saira Condensed"';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s,160,86);ct.needsUpdate=true};
  const keys=[];for(let r=0;r<4;r++)for(let c=0;c<3;c++){const m=new THREE.MeshStandardMaterial({color:0xaab4c4,metalness:.3,roughness:.4,emissive:0xffa020,emissiveIntensity:0});const k=mesh(PN,new RoundedBoxGeometry(.085,.075,.03,2,.012),m,(c-1)*.11,2.52-r*.1,.012);keys.push(k)}
  box(PN,.3,.2,.03,dark,0,1.92,.01);box(PN,.022,.12,.036,M.glow(0xffb43a,1),.0,1.92,.012);const cup=box(PN,.3,.2,.03,dark,0,1.12,.0);box(PN,.26,.02,.12,steel,0,1.03,.05);
  const coinG=new THREE.CylinderGeometry(.052,.052,.012,40).rotateX(Math.PI/2),coins=[...Array(4)].map(()=>{const g=new THREE.Group();mesh(g,coinG,M.brass());mesh(g,new THREE.TorusGeometry(.043,.004,8,36),M.brass(),0,0,.007);G.add(g);return g});
  // ---- the light curtain
  const post=[[XL,1],[XR,-1]].map(([x])=>{const m=mesh(G,new RoundedBoxGeometry(.04,.05,.36,2,.01),new THREE.MeshStandardMaterial({color:0x20262e,metalness:.4,roughness:.4}),x,YL,.63);return m});
  const NB=9,BZ=k=>.49+k*.035,ba=[];for(let k=0;k<NB;k++){const g=new THREE.CylinderGeometry(.0045,.0045,1,8).rotateZ(Math.PI/2);g.translate(.5,0,0);const m=M.glow(0xff4fd0,1.35);m.transparent=true;m.blending=THREE.AdditiveBlending;m.depthWrite=false;const b=mesh(G,g,m,XL,YL,BZ(k));const h=mesh(G,new THREE.CylinderGeometry(.018,.018,1,10).rotateZ(Math.PI/2).translate(.5,0,0),new THREE.MeshBasicMaterial({color:0xff2fb8,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),XL,YL,BZ(k));const e=mesh(G,new THREE.SphereGeometry(.011,10,8),M.glow(0xff4fd0,1.4),XL+.022,YL,BZ(k)),r=mesh(G,new THREE.SphereGeometry(.011,10,8),M.glow(0x4dffa0,1.3),XR-.022,YL,BZ(k));ba.push({b,h,e,r})}
  const sheet=mesh(G,new THREE.PlaneGeometry(XR-XL,.32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2fb8,transparent:true,opacity:.1,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),(XL+XR)/2,YL,.63);
  // ---- hero snacks
  const bags=[...Array(NT)].map(()=>{const g=new THREE.Group();g.rotation.order='XYZ';mesh(g,bagG,bm[0]);G.add(g);return g});
  const arrow=(()=>{const g=new THREE.Group();G.add(g);const mm=M.glow(0xffd23a,1.1);mm.transparent=true;const P=[];for(let k=0;k<=40;k++){const a=.6-k/40*4.6;P.push(V(.185*Math.cos(a),.185*Math.sin(a),0))}tube(g,P,.009,mm,70);const q=mesh(g,new THREE.ConeGeometry(.028,.065,18),mm),d=P[40].clone().sub(P[39]).normalize();q.position.copy(P[40]);q.quaternion.setFromUnitVectors(V(0,1,0),d);g.mm=mm;return g})();arrow.position.set(HX,HY+.15,ZF+.12);
  const pp=person(sc,0x8fa0b8);pp.scale.setScalar(2);pp.position.set(-1.46,0,1.75);pp.rotation.y=2.5;
  const inL=new THREE.PointLight(0xfff0dc,1.5,3.6,1.3);inL.position.set(-.2,3.3,.62);G.add(inL);const inL2=new THREE.PointLight(0xfff0dc,.7,2.4,1.4);inL2.position.set(-.8,1.9,.7);G.add(inL2);
  // ---- story times
  const J=.94,jam=.95,tF=cw('and drops')-.35,tS=cw('catches')+.0,tD=T[7]+.15,tR=cw('it falls')-.25,g0=4.2,pay=cw('money back'),mot=cw('and a motor');
  const turns=t=>t<T[1]-.02?lerp(.42,J,ss(-.5,jam,t)):t<mot?0:t<T[3]-.05?-.62+.62*clamp((t-mot)/(T[3]-.05-mot)):t<T[5]-.05?ss(T[3]+.15,cw('by one gap')+.45,t):t<T[8]-.05?lerp(1.25,1+J,ss(T[5]-.5,tS,t)):lerp(1+J,2.62,clamp((t-T[8]-.1)/(tR+.25-T[8])));
  // bag states; q = seconds since the event
  const slot=(b,z)=>{b.position.set(HX,HY+.158,z);b.rotation.set(0,YAW,0)};
  const hang=(b,z,q)=>{const u=ss(0,.32,q),s=Math.exp(-2.6*Math.max(0,q-.2))*Math.sin(11*Math.max(0,q-.2));b.position.set(HX+.012*u,HY+.158-.075*u,z+.055*u);b.rotation.set(.62*u+.16*s,YAW*(1-u),-.30*u-.05*s)};
  const drop=(b,z,q,h)=>{h?hang(b,z,9):slot(b,z);const r0=b.rotation.x,rz=b.rotation.z,y0=b.position.y,tip=h?0:.28,f=Math.max(0,q-tip),yb=BIN+.045,tl=Math.sqrt(2*(y0-yb)/g0),k=ss(0,.3,q);if(!h){b.position.z+=.03*k;b.position.y-=.05*k;b.rotation.x=.55*k}
    const u=clamp(f/tl);b.position.y-=.5*g0*Math.min(f,tl)**2;b.position.z=lerp(b.position.z,.60,u);b.rotation.x=lerp(h?r0:.55*k,Math.PI*-.5+TAU*.0+0,ss(.05,1,u)*(f>0?1:0));b.rotation.z=lerp(rz,.12,u);b.rotation.y*=1-u;if(f>tl){const w=f-tl;b.position.y=yb+.09*Math.abs(Math.sin(w*9))*Math.exp(-w*5)}else b.position.y=Math.max(b.position.y,yb)};
  const pulse=(a,b,t,r=.3)=>ss(a,a+r,t)*(1-ss(b-r,b,t)),bx=new THREE.Box3();
  const update=(t)=>{
    const hook=t<T[1]-.02,n=turns(t),st=t<T[1]?0:t<T[5]-.05?1:2;hero.rotation.z=-TAU*n;g1.rotation.z=-TAU*n;g2.rotation.z=TAU*n*3+.39;
    // shake
    const sk=pulse(cw("don't shake"),cw('it may')-.02,t,.25);G.rotation.z=.012*sk*Math.sin(t*38);G.position.x=.02*sk*Math.sin(t*31);
    const sNear=!(t>T[3]-.05&&t<T[5]-.05),lone=!sNear;inst.forEach(q=>q.forEach(m=>m.visible=sNear));co.forEach(([c])=>c.visible=sNear);PN.visible=!hook&&(t<mot||t>pay-.6);
    bags.forEach((b,i)=>{b.visible=true;const z=ZF+(i-6+n)*p;slot(b,z);
      if(hook){if(i==6&&t>jam-.18)hang(b,z,t-jam+.18)}
      else if(st==1){if(i==6&&t>tF)drop(b,ZF+p,t-tF,0)}
      else{if(i==6)b.visible=false;if(i==5){if(t<T[7]-.05||t>cw('no break')-.05&&t<tR)t>tS-.15?hang(b,Math.min(z,ZF+J*p)+Math.max(0,n-1-J)*p*.35,t-tS+.15):0;else if(t<tR)b.visible=true,hang(b,z,9);else drop(b,ZF+(J+.3)*p,t-tR,1)}
        if(i==6&&t>T[7]-.05&&t<cw('no break')-.05){b.visible=true;const q=t-tD,y=1.62-.85*q-.12*q*q;b.position.set(HX+.02,Math.max(BIN+.05,y),.62);b.rotation.set(-.35-.75*q,.25,.35-.25*q)}}});
    if(t>T[9]-.05)bags[5].visible=false;
    // beams stop at the first snack that crosses them
    const cu=Math.max(pulse(T[6]+1.0,T[9]-.05,t,.5)),lit=cu>.01;let hit=false;sheet.visible=lit;post.forEach(m=>m.material.emissive?.set(0x000000));
    const bb=[];if(lit)bags.forEach(b=>{if(b.visible&&b.position.y<1.2&&b.position.y>.55){b.updateWorldMatrix(true,true);bx.setFromObject(b,true);if(bx.min.y<YL+.004&&bx.max.y>YL-.004)bb.push(bx.clone())}});
    ba.forEach((o,k)=>{const z=BZ(k);let L=XR-XL;bb.forEach(q=>{if(z>q.min.z&&z<q.max.z)L=Math.min(L,q.min.x+.03-XL)});const br=L<XR-XL-.01;hit||=br;for(const m of[o.b,o.h,o.e,o.r])m.visible=lit;const on=ss(k*.06,k*.06+.5,(t-T[6]-1.0));o.b.scale.x=o.h.scale.x=Math.max(.001,L*(br?1:on));o.b.material.opacity=cu;o.r.material.color.set(br?0xff3020:0x4dffa0).multiplyScalar(on>.95||br?1.5:.2)});sheet.material.opacity=.09*cu*(hit?.4:1);window.hit=hit;
    // screen, keys, coins
    const paid=t>T[2]+.55;screen(hook||t>T[5]&&t<T[8]?'C3':t<T[2]+.15?'HELLO':t<T[2]+.55?'PAID':t<pay?'C3':t<T[9]-.05?'REFUND':'HELLO',t>pay&&t<T[9]-.05?'#ffcf4a':'#4dffa0');keys.forEach((k,i)=>{const d=pulse(T[2]+.42+(i==2?0:.22),T[2]+.62+(i==2?0:.22),t,.08)*(i==2||i==5?1:0);k.position.z=.012-.012*d;k.material.emissiveIntensity=1.2*d});
    coins.forEach((c,i)=>{c.visible=false;const q=t-(T[2]-.35+i*.22);if(t>T[2]-.1&&i<2&&q<.55){c.visible=true;const u=clamp(q/.5);c.position.set(.755,1.92+.0*u,lerp(1.55,.87,u*u));c.rotation.set(0,Math.PI/2,q*7)}
      const w=t-(pay-.25+i*.17);if(t>pay-.4&&t<T[9]&&w>0){c.visible=true;const y0=1.24,yf=1.052+.012*i*0,tf=Math.sqrt(2*(y0-yf)/3);c.position.set(.755-.09+.06*i,Math.max(yf+(i%2)*.012,y0-1.5*w*w)+(w>tf?.03*Math.abs(Math.sin((w-tf)*14))*Math.exp(-(w-tf)*6):0),.955+.012*(i%2));c.rotation.set(-Math.PI/2*ss(0,tf,w)+.12*i,0,0)}});
    // look
    const full=t>T[1]-.02&&t<T[2]-.05,end=t>T[9]-.05;if(hook)sh.set(9),sh.set(9);if(full)sh.set(lerp(-1.3,1.3,ss(T[1]+.35,T[1]+1.75,t)));else sh.set(end?9:t>T[2]-.05&&t<mot-.02||t>pay-.4?-9:9);sh.strength(full?.9:end?.8:.4);
    pp.visible=end;gl.visible=full||end;mg[0].emissiveIntensity=.10*pulse(mot,T[3],t);hm.emissiveIntensity=.1+.25*pulse(T[1]+2.0,T[2],t)+.15*pulse(mot,T[4],t);cm.emissive.set(0x9fc0ff);cm.emissiveIntensity=.35*pulse(cw('steel spiral')-.2,T[2],t);
    trays.forEach((q,i)=>q.visible=i!=HI+1||!hook);
    arrow.visible=false;const ar=pulse(T[3]+.1,cw('by one gap')+.6,t);if(ar>.01){arrow.visible=true;arrow.mm.opacity=ar;arrow.rotation.z=-TAU*n}
    // camera
    if(hook)camPath(cam,[[0,V(.75,2.62,2.5),V(-.14,2.02,.35),32],[T[1],V(.30,2.35,2.05),V(-.17,2.02,.45),30,3.0]],t,.06);
    else if(full)camPath(cam,[[0,V(3.9,2.9,8.0),V(0,1.72,0),36],[cw('steel spiral')-.1,V(2.9,2.6,6.4),V(-.05,1.95,0),34,1.8],[T[2],V(1.7,2.75,3.4),V(-.2,2.12,.1),34,1.4]],t,.04);
    else if(t<mot-.02)camPath(cam,[[0,V(1.35,2.35,3.4),V(.70,2.25,.88),32],[mot,V(1.05,2.3,3.0),V(.72,2.26,.88),32,.8]],t,0);
    else if(t<T[3]-.05)camPath(cam,[[0,V(-1.2,2.75,-3.1),V(-.2,2.12,-.8),30],[T[3],V(-.65,2.5,-2.35),V(-.2,2.14,-.8),30,1.4]],t,.0);
    else if(t<T[4]-.05)camPath(cam,[[0,V(2.7,2.85,1.7),V(-.2,2.10,.0),32],[T[4],V(2.6,2.7,2.1),V(-.2,2.10,.12),30,2.6]],t,.0);
    else if(t<T[5]-.05){camPath(cam,[[0,V(2.3,2.5,2.7),V(-.15,2.10,.30),30],[tF+.35,V(2.2,2.4,2.9),V(-.15,2.02,.40),32,1.2],[tF+1.2,V(2.4,1.9,4.7),V(-.15,1.18,.45),36,.85]],t,0)}
    else if(t<T[6]-.05)camPath(cam,[[0,V(-1.7,2.45,2.4),V(-.2,2.10,.35),30],[T[6],V(-1.1,1.75,2.3),V(-.18,2.02,.48),30,2.6]],t,.03);
    else if(t<T[7]-.05)camPath(cam,[[0,V(-1.1,1.95,3.4),V(-.2,1.6,.4),36],[T[6]+1.4,V(-.7,2.5,5.9),V(-.21,1.0,.55),33,1.4],[T[7],V(.35,2.2,5.6),V(-.21,.98,.55),33,2.6]],t,0);
    else if(t<cw('no break')-.05)camPath(cam,[[0,V(.75,1.55,2.5),V(-.2,.90,.6),36],[cw('no break'),V(.55,1.35,2.35),V(-.2,.86,.6),36,1.6]],t,0);
    else if(t<T[8]-.05)camPath(cam,[[0,V(1.0,1.25,5.6),V(-.2,1.34,.5),38],[T[8],V(.5,1.45,5.0),V(-.2,1.38,.5),38,2.4]],t,0);
    else if(t<pay-.55)camPath(cam,[[0,V(1.2,2.75,2.3),V(-.15,2.10,.40),32],[tR+.05,V(1.3,2.6,2.6),V(-.15,2.02,.42),32,1.0],[tR+.8,V(1.7,1.9,4.7),V(-.15,1.15,.5),36,.75]],t,0);
    else if(t<T[9]-.05)camPath(cam,[[0,V(1.55,1.75,2.5),V(.72,1.04,.92),32],[T[9],V(1.3,1.65,2.3),V(.72,1.0,.92),32,1.4]],t,0);
    else camPath(cam,[[0,V(3.6,2.7,8.6),V(-.42,2.05,.5),42],[D.end+.5,V(2.7,3.0,9.4),V(-.42,2.1,.5),42,2.6]],t,0)};
  const over=(t,o)=>{const k=(a,b)=>ss(a,a+.25,t)*(1-ss(b-.2,b,t)),by=cw('by one gap');
    o.head('STUCK?',k(jam-.15,cw("don't shake")+.15),'#ffb43a',300,190);o.head("DON'T\nSHAKE IT",k(cw("don't shake")+.2,T[1]-.05),['#fff','#ff6a45'],290,150);
    o.head('A STEEL SPIRAL',k(cw('steel spiral')-.1,T[2]-.05),'#ffc23a',290,135);
    o.label(V(HX,HY+.24,CZ0-.17),'MOTOR',210,-330,k(mot+.25,T[3]-.1),'#ffb43a');
    const n=clamp(turns(t));o.head(`${n.toFixed(1)} TURN\n${n.toFixed(1)} GAP`,k(T[3]+.05,T[4]-.05),['#ffc23a','#fff'],280,140);
    o.head('SNAGGED',k(tS,T[6]-.05),'#ff6a45',290,160);
    o.head('INVISIBLE\nLIGHT',k(cw('invisible')-.1,T[7]-.05),['#fff','#ff7ad8'],290,150);
    o.label(V(XL,YL,.63),'SENDS',90,-250,k(T[6]+2.0,T[7]-.1),'#ff7ad8');o.label(V(XR,YL,.63),'CATCHES',-60,-330,k(T[6]+2.5,T[7]-.1),'#4dffa0');
    const nb=cw('no break');o.head('BEAM BROKEN',k(tD+.85,nb-.05),'#4dffa0',290,140);o.head('NOTHING FELL',k(nb+.1,T[8]-.05),'#ff6a45',290,140);
    o.head('KEEP TURNING',k(T[8]+.1,tR+.2),'#ffc23a',290,140);o.head('MONEY BACK',k(pay-.3,T[9]-.05),'#4dffa0',290,150);
    o.head('EVER LOST\nYOUR MONEY?',k(T[9]+.05,D.end+1),['#fff','#ffb43a'],270,145)};
  return {update,over}};
