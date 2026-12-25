import {THREE,V,M,C,Shell,mesh,box,cyl} from '/core.js';
export default (S)=>{const {sc,cam}=S,g=new THREE.Group();sc.add(g);sc.background=new THREE.Color(0x07111f);
 const sh=new Shell(g,V(.8,-.35,.2).normalize(),{k:1.1,base:.05});const m=()=>new THREE.MeshStandardMaterial({color:0xc3ccd6,metalness:.85,roughness:.32});
 sh.add(new THREE.SphereGeometry(1.25,64,48),m(),false);sh.set(.0);const e=new THREE.Mesh(new THREE.TorusGeometry(1.25,.022,12,120),M.glow(0x4fd8ff,2.2));e.quaternion.setFromUnitVectors(V(0,0,1),V(.8,-.35,.2).normalize());g.add(e);
 const gear=(r,n,mat,x,y,z,w)=>{const s=new THREE.Shape();for(let k=0;k<n*4;k++){const a=k/(n*4)*6.2832,q=(k%4<2)?r:r*.84;k?s.lineTo(q*Math.cos(a),q*Math.sin(a)):s.moveTo(q,0)}const h=new THREE.Path();h.absarc(0,0,r*.36,0,6.2832);s.holes.push(h);const o=mesh(g,new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.012,bevelThickness:.012}),mat,x,y,z);return o};
 gear(.62,14,new THREE.MeshStandardMaterial({color:0xff8a2a,metalness:.4,roughness:.3,emissive:0xff5a10,emissiveIntensity:.35}),-.28,.12,.1,.18);const b=gear(.36,9,M.brass(),-.02,.86,.1,.18);b.rotation.z=.2;cyl(g,.1,.7,M.glow(0xfff0c8,1.6),-.28,.12,.15,'z');
 cam.fov=30;cam.position.set(-2.5,1.45,11.4);cam.lookAt(0,0,0);cam.updateProjectionMatrix();return{update(){},over(){}}};
