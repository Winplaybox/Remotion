// Shared look: studio lighting, solid -> x-ray scan reveal, labels, captions, bloom. Episodes only add geometry and motion.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {THREE};
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,u)=>a+(b-a)*u;
export const ss=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*u*(u*(6*u-15)+10)};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const rnd=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
export const C={bg:0x060b14,cyan:0x4fd8ff,hot:0xff7a1f,amber:0xffb43a,red:0xff3b30,green:0x4dffa0,white:0xf3f7ff};
export function makeStage(){
  const gl=document.createElement('canvas');gl.width=W;gl.height=H;
  const r=new THREE.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  r.setPixelRatio(1);r.setSize(W,H,false);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.92;r.localClippingEnabled=true;
  const sc=new THREE.Scene();sc.background=new THREE.Color(C.bg);sc.fog=new THREE.Fog(C.bg,14,46);
  const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.34;
  const key=new THREE.DirectionalLight(0xfff1dc,1.7);key.position.set(4,7,8);sc.add(key);
  const rim=new THREE.DirectionalLight(0x58b7ff,1.9);rim.position.set(-6,3,-7);sc.add(rim);
  const cam=new THREE.PerspectiveCamera(38,W/H,.05,120);
  return {r,sc,cam,gl,key,rim};
}
const std=(o)=>new THREE.MeshStandardMaterial(o);
export const M={
  steel:()=>std({color:0xb9c2cc,metalness:.95,roughness:.28}), dark:()=>std({color:0x39424e,metalness:.85,roughness:.42}),
  iron:()=>std({color:0x6d7681,metalness:.8,roughness:.5}), brass:()=>std({color:0xe0a944,metalness:.95,roughness:.25}),
  copper:()=>std({color:0xd9774a,metalness:.95,roughness:.3}), rubber:()=>std({color:0x15181d,metalness:0,roughness:.75}),
  red:()=>std({color:0xc92a22,metalness:.35,roughness:.35}), paint:(c)=>std({color:c,metalness:.2,roughness:.5}),
  matte:(c)=>std({color:c,metalness:0,roughness:.85}),
  glow:(c,k=2)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),toneMapped:false}),
  glass:(c=0x9fd8ff,o=.14)=>std({color:c,metalness:.1,roughness:.05,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}),
};
// x-ray skin: bright at grazing angles, nearly clear face-on
export function xray(color=C.cyan,k=.8,base=.035){
  return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,clipping:true,
    uniforms:{c:{value:new THREE.Color(color)},k:{value:k},b:{value:base}},
    vertexShader:`#include <clipping_planes_pars_vertex>
varying vec3 n,v;void main(){vec4 mv=vec4(position,1.);
#ifdef USE_INSTANCING
mv=instanceMatrix*mv;
#endif
vec4 mvPosition=modelViewMatrix*mv;n=normalize(normalMatrix*normal);v=normalize(-mvPosition.xyz);
#include <clipping_planes_vertex>
gl_Position=projectionMatrix*mvPosition;}`,
    fragmentShader:`#include <clipping_planes_pars_fragment>
varying vec3 n,v;uniform vec3 c;uniform float k,b;void main(){
#include <clipping_planes_fragment>
float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*(b+k*pow(f,2.6)),1.);}`});
}
// A shell that a scan plane turns from solid to x-ray. axis: unit vector; everything behind the plane is see-through.
export class Shell{
  constructor(parent,axis,opt={}){this.g=new THREE.Group();parent.add(this.g);this.ax=axis.clone();
    this.solid=new THREE.Plane(axis.clone(),0);this.clear=new THREE.Plane(axis.clone().negate(),0);this.x=xray(opt.color,opt.k,opt.base);this.x.clippingPlanes=[this.clear];this.mats=[];}
  add(geo,mat,edges=true){mat.clippingPlanes=[this.solid];mat.side=THREE.DoubleSide;this.mats.push(mat);const a=new THREE.Mesh(geo,mat),b=new THREE.Mesh(geo,this.x),g=new THREE.Group();g.add(a,b);
    if(edges){const l=new THREE.LineSegments(new THREE.EdgesGeometry(geo,28),new THREE.LineBasicMaterial({color:C.cyan,transparent:true,opacity:.5,clippingPlanes:[this.clear],blending:THREE.AdditiveBlending,depthWrite:false}));g.add(l);(this.lines??=[]).push(l.material)}
    this.g.add(g);return g;}
  set(p){this.solid.constant=-p;this.clear.constant=p;} // points with axis·x > p stay solid
  strength(s){this.x.uniforms.k.value=.8*s;this.x.uniforms.b.value=.035*s;(this.lines||[]).forEach(m=>m.opacity=.5*s)}
}
export const mesh=(p,geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m};
export const box=(p,w,h,d,mat,x,y,z)=>mesh(p,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
export const cyl=(p,r,h,mat,x,y,z,ax='y',r2=r,seg=40)=>{const g=new THREE.CylinderGeometry(r2,r,h,seg);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return mesh(p,g,mat,x,y,z)};
export const tube=(p,pts,r,mat,seg=80,closed=false)=>mesh(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed,'catmullrom',.1),seg,r,10,closed),mat);
export function person(p,color=0xffc27a){const g=new THREE.Group();p.add(g);const m=std({color,metalness:.05,roughness:.6}),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16);
  mesh(g,new THREE.SphereGeometry(.115,24,18),m,0,1.62,0);mesh(g,cap(.045,.06),m,0,1.48,0);const t=mesh(g,cap(.165,.36),m,0,1.17,0);t.scale.z=.68;const h=mesh(g,cap(.15,.1),m,0,.9,0);h.scale.z=.7;
  for(const s of[-1,1]){mesh(g,cap(.075,.72),m,s*.095,.44,0);mesh(g,cap(.05,.52),m,s*.235,1.1,.02).rotation.z=s*.09;const f=mesh(g,cap(.055,.12),m,s*.095,.045,.06);f.rotation.x=Math.PI/2}
  g.mat=m;return g;}
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,2,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(.5,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
export {dot};
export function sparks(p,n=140,color=0xffb050,size=.05){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:new THREE.Color(color).multiplyScalar(2),size,map:dot,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));pts.frustumCulled=false;p.add(pts);
  const d=[...Array(n)].map(()=>[rnd()*2-1,rnd()*1.6-.2,rnd()*2-1,.4+rnd()*1.4,rnd()]);
  pts.burst=(u,o,sp=1,g0=3,loop=false)=>{pts.visible=u>0&&(loop||u<1.6);if(!pts.visible)return;d.forEach((q,i)=>{const l=loop?((u*1.7+q[4])%1)*.5:u;a[i*3]=o.x+q[0]*l*q[3]*sp;a[i*3+1]=o.y+q[1]*l*q[3]*sp-g0*l*l*.5;a[i*3+2]=o.z+q[2]*l*q[3]*sp});g.attributes.position.needsUpdate=true;pts.material.opacity=loop?1:clamp(1.3-u)};return pts;}
// Organic shapes (hands, heads): naive surface nets over a signed distance function f(x,y,z); b=[x0,y0,z0,x1,y1,z1], h = cell size
export function blob(f,b,h){const nx=Math.ceil((b[3]-b[0])/h)+1,ny=Math.ceil((b[4]-b[1])/h)+1,nz=Math.ceil((b[5]-b[2])/h)+1,d=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)d[I(i,j,k)]=f(b[0]+i*h,b[1]+j*h,b[2]+k*h);
  const id=new Int32Array(d.length).fill(-1),P=[],Nn=[],T=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,x=0,y=0,z=0;const c=[];for(let q=0;q<8;q++)c.push(d[I(i+(q&1),j+(q>>1&1),k+(q>>2))]);
    for(let q=0;q<8;q++)for(const e of[1,2,4])if(!(q&e)&&(c[q]<0)!==(c[q|e]<0)){const u=c[q]/(c[q]-c[q|e]);x+=(q&1)+(e==1?u:0);y+=(q>>1&1)+(e==2?u:0);z+=(q>>2)+(e==4?u:0);n++}
    if(n){id[I(i,j,k)]=P.length/3;const X=b[0]+(i+x/n)*h,Y=b[1]+(j+y/n)*h,Z=b[2]+(k+z/n)*h,e=h*.5;P.push(X,Y,Z);const g=V(f(X+e,Y,Z)-f(X-e,Y,Z),f(X,Y+e,Z)-f(X,Y-e,Z),f(X,Y,Z+e)-f(X,Y,Z-e)).normalize();Nn.push(g.x,g.y,g.z)}}
  const quad=(a,b,c,e,fl)=>{if(Math.min(a,b,c,e)<0)return;fl?T.push(a,b,c,a,c,e):T.push(a,c,b,a,e,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=d[I(i,j,k)]<0;
    if(s!==(d[I(i+1,j,k)]<0))quad(id[I(i,j-1,k-1)],id[I(i,j,k-1)],id[I(i,j,k)],id[I(i,j-1,k)],s);
    if(s!==(d[I(i,j+1,k)]<0))quad(id[I(i-1,j,k-1)],id[I(i-1,j,k)],id[I(i,j,k)],id[I(i,j,k-1)],s);
    if(s!==(d[I(i,j,k+1)]<0))quad(id[I(i-1,j-1,k)],id[I(i,j-1,k)],id[I(i,j,k)],id[I(i-1,j,k)],s)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setIndex(T);return g;}
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
// distance to a limb from a to b (arrays) whose radius goes from r1 to r2
export const limb=(x,y,z,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],u=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return Math.hypot(px-bx*u,py-by*u,pz-bz*u)-lerp(r1,r2,u)};
// camera keys: [time, eye, target, fov]; eased between keys, slow drift while holding
export function camPath(cam,keys,t,drift=.05){let i=0;while(i<keys.length-1&&t>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1];
  const e=a[1].clone(),g=a[2].clone();let f=a[3]||38;if(b){const d=Math.min(b[0]-a[0],b[4]||1.5),u=ss(b[0]-d,b[0],t);e.lerp(b[1],u);g.lerp(b[2],u);f=lerp(f,b[3]||38,u)}
  const o=e.clone().sub(g),an=Math.sin(t*.45)*drift;o.applyAxisAngle(V(0,1,0),an);cam.fov=f;cam.position.copy(g).add(o);cam.lookAt(g);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
// ---------- 2D layer
const F='Saira Condensed';
export function overlay(ctx,cam,t){
  const P=(v)=>{const q=v.clone().project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H,q.z]};
  return {P,
   label(v,txt,dx,dy,u,col='#7fe3ff',sub){if(u<=0)return;const [x,y]=P(v),e=clamp(u);ctx.save();ctx.globalAlpha=e;ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=3;const X=x+dx,Y=y+dy;ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.stroke();ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();
     ctx.font=`800 50px "${F}"`;ctx.textBaseline='middle';const w=ctx.measureText(txt).width+44,h=sub?112:76,L=clamp(X-w/2,50,W-50-w),T=Y-h/2;ctx.beginPath();const a=Math.atan2(Y-y,X-x);ctx.moveTo(x+9*Math.cos(a),y+9*Math.sin(a));ctx.lineTo(lerp(x,X,e),lerp(y,dy>0?T:T+h,e));ctx.stroke();
     ctx.fillStyle='rgba(5,12,22,.86)';ctx.beginPath();ctx.roundRect(L,T,w,h,12);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(txt,L+w/2,T+(sub?38:41));if(sub){ctx.font=`700 34px "${F}"`;ctx.fillStyle=col;ctx.fillText(sub,L+w/2,T+82)}ctx.restore()},
   head(txt,u,col='#fff',y=300,size=128){if(u<=0)return;ctx.save();ctx.globalAlpha=clamp(u);ctx.font=`800 ${size}px "${F}"`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='rgba(3,8,16,.85)';ctx.lineWidth=18;txt.split('\n').forEach((l,i)=>{ctx.strokeText(l,W/2,y+i*size*.98);ctx.fillStyle=Array.isArray(col)?col[i]:col;ctx.fillText(l,W/2,y+i*size*.98)});ctx.restore()},
   caption(Cp){const c=Cp.find(c=>t>=c[0]&&t<c[1]);if(!c)return;const u=ss(c[0],c[0]+.12,t),s=.92+.08*u;ctx.save();ctx.translate(W/2,1400);ctx.scale(s,s);ctx.font=`800 84px "${F}"`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='rgba(2,6,12,.92)';ctx.lineWidth=20;const x=c[2].toUpperCase().replace(/[.,]$/,'');ctx.strokeText(x,0,0);ctx.fillStyle='#fff';ctx.fillText(x,0,0);ctx.restore()}}
}
export async function run(ep,data){
  await document.fonts.load(`800 80px "${F}"`);await document.fonts.load(`700 40px "${F}"`);
  const S=makeStage(),out=document.createElement('canvas');out.width=W;out.height=H;const ctx=out.getContext('2d',{willReadFrequently:true});document.body.append(out);
  const b=document.createElement('canvas');b.width=W/6;b.height=H/6;const bx=b.getContext('2d',{willReadFrequently:true});
  const vg=ctx.createRadialGradient(W/2,H*.46,H*.28,W/2,H*.5,H*.68);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
  const E=await ep(S,data);
  window.draw=(t)=>{E.update(t);S.r.render(S.sc,S.cam);ctx.globalCompositeOperation='source-over';ctx.drawImage(S.gl,0,0);
    bx.filter='brightness(.55) contrast(3.6) blur(6px)';bx.drawImage(S.gl,0,0,b.width,b.height);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42;ctx.drawImage(b,0,0,W,H);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);const o=overlay(ctx,S.cam,t);E.over(t,o,ctx);o.caption(data.C)};
  window.shot=(t,q=.92)=>{draw(t);return out.toDataURL('image/jpeg',q).slice(23)};window.ready=1;
}
