'use strict';
const $=id=>document.getElementById(id);
const HALTE=['Blok M','Kejaksaan Agung','Bundaran Senayan','Gelora Bung Karno','Polda Metro Jaya','Bendungan Hilir','Karet Sudirman','Dukuh Atas 1','Tosari','Bundaran HI Astra','M.H. Thamrin','Kebon Sirih','Monumen Nasional','Harmoni','Sawah Besar','Mangga Besar','Olimo','Glodok','Kota'];
const GAP=320, START=8;
const stopS=HALTE.map((_,i)=>START+i*GAP);
const END=stopS[stopS.length-1];

const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=0.84;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x7a5260,130,390);scene.background=new THREE.Color(0x7a5260);
/* Dramatic dusk clouded sky dome matching reference photos */
let skyDome=null;
{const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const g=cv.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,512);
 [[0,'#3d2d42'],[.22,'#6e5066'],[.38,'#a97884'],[.47,'#e39a7c'],[.52,'#ffc488'],[.6,'#8a5a60'],[1,'#2a1f28']].forEach(a=>gr.addColorStop(a[0],a[1]));
 g.fillStyle=gr;g.fillRect(0,0,1024,512);
 const sg=g.createRadialGradient(512,282,8,512,282,210);
 sg.addColorStop(0,'rgba(255,244,205,0.95)');sg.addColorStop(0.22,'rgba(255,192,126,0.62)');sg.addColorStop(1,'rgba(235,140,115,0)');
 g.fillStyle=sg;g.fillRect(0,0,1024,512);
 let sd=77;const rr=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296;};
 for(let i=0;i<320;i++){const cx=rr()*1024,cy=45+rr()*225,rw=44+rr()*135,rh=10+rr()*26;
  const cg=g.createRadialGradient(cx,cy-rh*0.2,rh*0.18,cx,cy,rw);
  const warm=cy>175;
  cg.addColorStop(0,warm?'rgba(195,126,105,0.36)':'rgba(68,46,58,0.46)');
  cg.addColorStop(0.6,warm?'rgba(95,62,70,0.32)':'rgba(32,22,32,0.42)');
  cg.addColorStop(1,'rgba(36,24,44,0)');
  g.fillStyle=cg;g.beginPath();g.ellipse(cx,cy,rw,rh,0,0,Math.PI*2);g.fill();}
 const st=new THREE.CanvasTexture(cv);st.encoding=THREE.sRGBEncoding;
 skyDome=new THREE.Mesh(new THREE.SphereGeometry(370,32,18),new THREE.MeshBasicMaterial({map:st,side:THREE.BackSide,fog:false,depthWrite:false}));
 if(THREE.PMREMGenerator){
   const pm=new THREE.PMREMGenerator(renderer); pm.compileEquirectangularShader();
   const envRT=pm.fromEquirectangular(st);
   scene.environment=envRT.texture;
   pm.dispose();
 }
 /* Volumetric God Rays behind the corridor */
 const rayMat=new THREE.MeshBasicMaterial({color:0xffca8e,transparent:true,opacity:0.06,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 for(let ri=0;ri<4;ri++){
   const ray=new THREE.Mesh(new THREE.PlaneGeometry(11+ri*3,46),rayMat);
   ray.position.set(-18+ri*9,16,-26-ri*14);
   ray.rotation.set(0.18,-0.25,-0.52);
   scene.add(ray);
 }
 /* Rain-soaked wet puddle reflection sheen along the busway */
 const puddleTex=(()=>{
   const cv=document.createElement('canvas'); cv.width=512; cv.height=512; const g=cv.getContext('2d');
   g.fillStyle='#080d18'; g.fillRect(0,0,512,512);
   const r1=g.createRadialGradient(256,220,10,256,220,210);
   r1.addColorStop(0,'rgba(240,175,115,0.42)'); r1.addColorStop(0.45,'rgba(85,120,185,0.25)'); r1.addColorStop(1,'rgba(8,13,24,0)');
   g.fillStyle=r1; g.fillRect(0,0,512,512);
   for(let i=0;i<18;i++){
     g.fillStyle=`rgba(${160+Math.floor(Math.random()*80)},${150+Math.floor(Math.random()*60)},${180+Math.floor(Math.random()*60)},${0.08+Math.random()*0.14})`;
     g.beginPath(); g.ellipse(60+Math.random()*390,60+Math.random()*390,26+Math.random()*70,12+Math.random()*28,0,0,Math.PI*2); g.fill();
   }
   const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t;
 })();
 const wetMat=new THREE.MeshStandardMaterial({map:puddleTex,transparent:true,opacity:0.46,roughness:0.06,metalness:0.88,depthWrite:false});
 const wetStrip=window._wet=new THREE.Mesh(new THREE.PlaneGeometry(4.8,36),wetMat);
 wetStrip.rotation.x=-Math.PI/2; wetStrip.position.set(0,0.035,-12);
 scene.add(wetStrip);
 scene.add(skyDome);}
const camera=new THREE.PerspectiveCamera(65,1,0.1,440);
scene.add(new THREE.HemisphereLight(0xa0809c,0x261c22,0.6));
const sun=new THREE.DirectionalLight(0xffa860,1.35); sun.position.set(-18,16,-22); scene.add(sun);
const rimLight=new THREE.DirectionalLight(0x4a82dc,0.42); rimLight.position.set(18,14,22); scene.add(rimLight);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?82:64;camera.updateProjectionMatrix();}
addEventListener('resize',resize); resize();

/* ---------- geometri gabungan (hemat draw call) ---------- */
const UNIT=new THREE.BoxGeometry(1,1,1).toNonIndexed();
const UP=UNIT.attributes.position.array, UN=UNIT.attributes.normal.array;
const vmat=new THREE.MeshLambertMaterial({vertexColors:true});
const gmat=new THREE.MeshBasicMaterial({vertexColors:true});
const facadeKinds=(()=>{let k=41;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  const make=(kind)=>{const cv=document.createElement('canvas'),em=document.createElement('canvas');cv.width=cv.height=em.width=em.height=512;const g=cv.getContext('2d'),e=em.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,512,512);
    const lit=(x,y,w,h,p)=>{if(r()<p){const c=['#ffd893','#ffecc4','#ffc773','#cfe4ff'][r()*4|0];const gr=e.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c);gr.addColorStop(1,'#6a5230');e.fillStyle=gr;e.fillRect(x,y,w,h);}};
    if(kind===0){g.fillStyle='#9fb2c4';g.fillRect(0,0,512,512);
      for(let y=0;y<4;y++){for(let x=0;x<8;x++){const X=x*64,Y=y*128,gr=g.createLinearGradient(X,Y,X+64,Y+104),t=r()*22;gr.addColorStop(0,`rgb(${96+t},${134+t},${172+t})`);gr.addColorStop(.55,`rgb(${60+t},${94+t},${132+t})`);gr.addColorStop(1,`rgb(${108+t},${146+t},${178+t})`);
          g.fillStyle=gr;g.fillRect(X+3,Y+3,58,100);lit(X+3,Y+3,58,100,.3);g.fillStyle='rgba(220,235,250,.16)';g.beginPath();g.moveTo(X+8,Y+100);g.lineTo(X+30,Y+4);g.lineTo(X+40,Y+4);g.lineTo(X+18,Y+100);g.fill();}
        g.fillStyle='#4d5a68';g.fillRect(0,y*128+106,512,20);g.fillStyle='#d8e0ea';g.fillRect(0,y*128+104,512,3);}}
    else if(kind===1){g.fillStyle='#ded6c8';g.fillRect(0,0,512,512);for(let i=0;i<2600;i++){g.fillStyle=`rgba(90,70,50,${r()*.09})`;g.fillRect(r()*512,r()*512,2,2+r()*5);}
      for(let y=0;y<4;y++){const Y=y*128;g.fillStyle='#b9b0a2';g.fillRect(0,Y+112,512,10);
        for(let x=0;x<4;x++){const X=x*128+14;g.fillStyle='#8c857a';g.fillRect(X-4,Y+18,108,84);const gr=g.createLinearGradient(0,Y+22,0,Y+98);gr.addColorStop(0,'#7d9ab5');gr.addColorStop(1,'#2e3d50');g.fillStyle=gr;g.fillRect(X,Y+22,100,76);
          lit(X,Y+22,100,76,.28);g.fillStyle='#d9d5cc';g.fillRect(X+48,Y+22,4,76);g.fillRect(X,Y+44,100,3);if(r()<.4){g.fillStyle='rgba(235,225,205,.85)';g.fillRect(X,Y+22,48,20+r()*40);}
          g.fillStyle='#f1ece2';g.fillRect(X-8,Y+100,116,7);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(X-8,Y+107,116,6);
          if(r()<.28){g.fillStyle='#e8e8e6';g.fillRect(X+62,Y+104,34,18);g.strokeStyle='#777';g.lineWidth=2;g.beginPath();g.arc(X+73,Y+113,7,0,7);g.stroke();}}}}
    else{g.fillStyle='#e9ddc9';g.fillRect(0,0,512,512);for(let i=0;i<2200;i++){g.fillStyle=`rgba(80,60,40,${r()*.1})`;g.fillRect(r()*512,r()*512,2,3+r()*8);}
      for(let y=0;y<3;y++){const Y=y*170;g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,Y+158,512,8);
        for(let x=0;x<4;x++){const X=x*128+28;g.fillStyle='#6d4f3a';g.fillRect(X-6,Y+32,84,104);const gr=g.createLinearGradient(X,Y+38,X+72,Y+130);gr.addColorStop(0,'#88a4b8');gr.addColorStop(.5,'#33475a');gr.addColorStop(1,'#6b8497');g.fillStyle=gr;g.fillRect(X,Y+38,72,92);
          lit(X,Y+38,72,92,.32);g.fillStyle='#d8c9ad';g.fillRect(X+34,Y+38,4,92);g.fillStyle='#4a3526';for(let q=0;q<6;q++)g.fillRect(X+q*14,Y+100,3,30);g.fillRect(X-4,Y+100,80,4);
          g.fillStyle='#f4efe4';g.fillRect(X-10,Y+134,92,8);}}}
    const tx=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t;};
    return new THREE.MeshStandardMaterial({map:tx(cv),emissiveMap:tx(em),emissive:0xffffff,emissiveIntensity:.6,vertexColors:true,roughness:kind?.82:.14,metalness:kind?0:.55,envMapIntensity:kind?.45:1.25});};
  const shop=(()=>{const cv=document.createElement('canvas'),em=document.createElement('canvas');cv.width=em.width=1024;cv.height=em.height=256;const g=cv.getContext('2d'),e=em.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,1024,256);
    const names=['WARUNG NASI','APOTEK SEHAT','FOTO KOPI','TOKO MAJU','KOPI SENJA','BAKSO PAK DE','PONSEL JAYA','LAUNDRY'],cols=['#b3261e','#0f6b4f','#1b4f9c','#c97a10','#5b3a29','#8a1f4d','#14707a','#3b3f8f'];
    for(let i=0;i<4;i++){const X=i*256,j=(i*3+1)%8;g.fillStyle='#cfc4b0';g.fillRect(X,0,256,256);g.fillStyle=cols[j];g.fillRect(X+8,12,240,52);g.fillStyle='#fff';g.font='900 27px sans-serif';g.textAlign='center';g.fillText(names[j],X+128,48,224);
      e.fillStyle=cols[j];e.fillRect(X+8,12,240,52);e.fillStyle='#fff';e.font='900 27px sans-serif';e.textAlign='center';e.fillText(names[j],X+128,48,224);
      const gr=g.createLinearGradient(0,80,0,256);gr.addColorStop(0,'#3d4d5c');gr.addColorStop(1,'#1b222b');g.fillStyle=gr;g.fillRect(X+18,80,220,176);
      for(let q=0;q<26;q++){g.fillStyle=`hsl(${r()*360},55%,${40+r()*25}%)`;g.fillRect(X+28+(q%9)*23,150+Math.floor(q/9)*30,16,22);}
      e.fillStyle='#7a6440';e.fillRect(X+18,80,220,176);g.fillStyle='#9a9288';g.fillRect(X+18,80,220,16);for(let q=0;q<3;q++){g.fillStyle='#b9b2a6';g.fillRect(X+18+q*108,80,6,176);}}
    const tx=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t;};
    return new THREE.MeshStandardMaterial({map:tx(cv),emissiveMap:tx(em),emissive:0xffffff,emissiveIntensity:.5,vertexColors:true,roughness:.7});})();
  return[make(0),make(1),make(2),shop];})();
function Facade(){const p=[],n=[],c=[],u=[],col=new THREE.Color();
  const F=[[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],[1,0,0],2],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,0,0],2],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[0,0,1],0],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],[0,0,-1],0]];
  return{p,add(color,w,h,d,x,y,z,Tw,Th){col.set(color);for(const f of F){const W=(f[5]?d:w)/Tw,H=h/Th,uv=[[0,0],[W,0],[W,H],[0,H]];for(const i of[0,1,2,0,2,3]){const v=f[i];p.push(x+v[0]*w/2,y+v[1]*h/2,z+v[2]*d/2);n.push(...f[4]);u.push(...uv[i]);c.push(col.r,col.g,col.b);}}},
    mesh(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeBoundingSphere();return new THREE.Mesh(g,m);}};}
function Builder(){
  const p=[],n=[],c=[],col=new THREE.Color();
  return{
    box(color,w,h,d,x,y,z){col.set(color);for(let i=0;i<UP.length;i+=3){p.push(UP[i]*w+x,UP[i+1]*h+y,UP[i+2]*d+z);n.push(UN[i],UN[i+1],UN[i+2]);c.push(col.r,col.g,col.b);}return this;},
    quadX(color,x,y,z,h,w,dir){col.set(color);const a=[y-h/2,z-w/2],b=[y-h/2,z+w/2],c2=[y+h/2,z+w/2],d=[y+h/2,z-w/2];
      for(const v of dir<0?[a,b,c2,a,c2,d]:[a,c2,b,a,d,c2]){p.push(x,v[0],v[1]);n.push(dir,0,0);c.push(col.r,col.g,col.b);}return this;},
    geo(color,g,x,y,z){col.set(color);const G=g.index?g.toNonIndexed():g,P=G.attributes.position.array,N=G.attributes.normal.array;
      for(let i=0;i<P.length;i+=3){p.push(P[i]+x,P[i+1]+y,P[i+2]+z);n.push(N[i],N[i+1],N[i+2]);c.push(col.r,col.g,col.b);}return this;},
    rbox(color,w,h,d,x,y,z,r){return this.geo(color,rounded(w,h,d,r),x,y,z);},
    mesh(mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeBoundingSphere();return new THREE.Mesh(g,mat||vmat);}
  };
}
const RC={};
function rounded(w,h,d,r){r=Math.min(r||.1,w/2-.001,h/2-.001,d/2-.001);const k=[w,h,d,r].join();if(RC[k])return RC[k];
  const sh=new THREE.Shape(),a=w/2-r,b=h/2-r;sh.absarc(a,b,r,0,Math.PI/2);sh.absarc(-a,b,r,Math.PI/2,Math.PI);sh.absarc(-a,-b,r,Math.PI,Math.PI*1.5);sh.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);
  const g=new THREE.ExtrudeGeometry(sh,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.0001,bevelOffset:0,bevelSegments:2,curveSegments:3});g.translate(0,0,-(d-2*r)/2);return RC[k]=g;}
const radial=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv);})();
const shadowMat=new THREE.MeshBasicMaterial({map:radial,color:0x000000,transparent:true,opacity:.6,depthWrite:false});
function shadow(w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),shadowMat);m.rotation.x=-Math.PI/2;m.position.y=.05;return m;}
const glows={};
function glow(color,size,x,y,z){const m=glows[color]||(glows[color]=new THREE.SpriteMaterial({map:radial,color,blending:THREE.AdditiveBlending,transparent:true,opacity:.65,depthWrite:false}));const sp=new THREE.Sprite(m);sp.scale.set(size,size,1);sp.position.set(x,y,z);return sp;}
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pick=a=>a[Math.floor(rnd()*a.length)];

function textPlane(text,w,h,bg,fg){
  const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);
  const g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  let fs=cv.height*0.62;do{g.font='bold '+fs+'px sans-serif';fs-=2;}while(g.measureText(text).width>cv.width-24&&fs>10);
  g.fillText(text,cv.width/2,cv.height/2+2);
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
}

/* ---------- kota ---------- */
/* dunia: maju = -z. s = jarak = -z. Halte di median (kanan, x+). */
function leafGeo(r){const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.22*Math.sin(x*7.1+y*4.3)*Math.cos(z*6.7+x*2.9);p.setXYZ(i,x*k*1.08,y*k*.86,z*k*1.08);}g.computeVertexNormals();return g;}
const LEAF=leafGeo(1.3),LEAF2=leafGeo(.92);
const chunks=[]; const CH=80;
const leafTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');let k=3;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<190;i++){const a=r()*6.28,d=Math.sqrt(r())*108,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,L=11+r()*12,l=26+r()*30;g.save();g.translate(x,y);g.rotate(r()*6.28);
    g.fillStyle=`hsl(${88+r()*38},${38+r()*24}%,${l}%)`;g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(0,-L*.62,L,0);g.quadraticCurveTo(0,L*.62,-L,0);g.fill();
    g.strokeStyle=`hsla(90,40%,${l+18}%,.55)`;g.lineWidth=1.2;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.stroke();g.restore();}
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;})();
const crownGeo=(()=>{const p=[],n=[],u=[],c=[],q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),o=new THREE.Vector3(),m=new THREE.Vector3();let k=17;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<54;i++){const th=r()*6.28,ph=Math.acos(2*r()-1),rad=.55+r()*.5;o.set(Math.sin(ph)*Math.cos(th)*1.55,Math.cos(ph)*.95,Math.sin(ph)*Math.sin(th)*1.55).multiplyScalar(rad);
    q.setFromEuler(e.set((r()-.5)*2.4,r()*6.28,(r()-.5)*1.4));const S0=.62+r()*.3,sh=.62+.38*Math.max(0,Math.min(1,(o.y+1)/2))+(r()-.5)*.12;
    const Q=[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,-1,0,0],[1,1,1,1],[-1,1,0,1]];
    for(const a of Q){v.set(a[0]*S0,a[1]*S0,0).applyQuaternion(q).add(o);p.push(v.x,v.y,v.z);m.copy(v).setY(v.y*1.4+.5).normalize();n.push(m.x,m.y,m.z);u.push(a[2],a[3]);c.push(sh,sh,sh);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g;})();
const leafMat=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide,vertexColors:true,emissive:0x16260f});
/* normal daun selalu mengarah ke luar tajuk, termasuk sisi belakang */
leafMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack','vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack','vIndirectFront');};
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.5});
const trunkGeo=(()=>{const list=[new THREE.CylinderGeometry(.1,.2,2.8,8).translate(0,1.4,0)];
  for(let i=0;i<4;i++)list.push(new THREE.CylinderGeometry(.035,.08,1.5,5).translate(0,.75,0).rotateZ(.7).rotateY(i*1.7).translate(0,2.2+i*.14,0));
  const p=[],n=[];for(const g0 of list){const g=g0.toNonIndexed();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.computeBoundingSphere();return g;})();
const barkMat=new THREE.MeshLambertMaterial({color:0x6a4c38});
function forest(list,parent){if(!list.length)return;const L=new THREE.InstancedMesh(crownGeo,leafMat,list.length),T=new THREE.InstancedMesh(trunkGeo,barkMat,list.length),o=new THREE.Object3D(),col=new THREE.Color();
  list.forEach(([x,z,k],i)=>{const h=Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1,sc=k*(.86+h*.3);o.rotation.set(0,h*6.28,0);o.scale.setScalar(sc);o.position.set(x,0,z);o.updateMatrix();T.setMatrixAt(i,o.matrix);
    o.position.y=3.55*sc;o.updateMatrix();L.setMatrixAt(i,o.matrix);L.setColorAt(i,col.setHSL(.27+h*.05,.18,.78+h*.2));});
  L.customDepthMaterial=leafDepth;L.frustumCulled=T.frustumCulled=false;parent.add(L,T);}
for(let s0=-80;s0<END+240;s0+=CH){
  const b=Builder(), G=Builder(), zc=-(s0+CH/2), trees=[], F=[Facade(),Facade(),Facade(),Facade()];
  b.box('#3a3c42',14.6,.2,CH,-4.45,-.1,zc);          // jalan searah
  b.box('#8a3b32',3.5,.02,CH,0,.011,zc);             // jalur busway merah
  b.box('#e9c02c',.14,.03,CH,-1.85,.02,zc);
  b.box('#e9c02c',.14,.03,CH,1.82,.02,zc);
  b.box('#2f3136',13,.2,CH,13.6,-.1,zc);             // arah berlawanan
  b.box('#6f7a5c',4.2,.3,CH,4.95,.02,zc);            // median
  b.box('#b9b4a8',5,.3,CH,-14.2,.05,zc);             // trotoar
  b.box('#b9b4a8',5,.3,CH,22.6,.05,zc);
  b.box('#56704a',60,.1,CH,-46,-.2,zc); b.box('#56704a',60,.1,CH,55,-.2,zc);
  for(let s=s0;s<s0+CH;s+=8){for(const x of[-5.4,-8.7])b.box('#e8e8e8',.12,.02,3.2,x,.015,-(s+2));b.box('#e8e8e8',.12,.02,3.2,13.6,.015,-(s+2));}
  for(let s=s0;s<s0+CH;s+=16){
    const near=stopS.some(q=>Math.abs(q-s)<24);
    if(!near){trees.push([5,-s,1]);b.box('#8b857c',1.3,.16,1.3,5,.22,-s);}
    b.box('#777c85',.18,7,.18,-12,3.5,-(s+8));b.box('#777c85',1.8,.12,.12,-11.2,7,-(s+8));G.box('#ffe9a0',.6,.2,.35,-10.4,6.9,-(s+8));
  }
  for(const side of[-1,1]){
    let s=s0+2;
    while(s<s0+CH-4){
      const d=8+rnd()*9, tall=rnd()<(s<stopS[2]?.15:s<stopS[12]?.82:.1), h=tall?26+rnd()*40:5+rnd()*9, w=8+rnd()*7;
      if((side<0?[1,3,6,9,12,17,18]:[2,4,7,10,11,12]).some(i=>Math.abs(s+d/2-stopS[i]-(i===12?60:30))<(i===12?110:i===3?55:34))){s+=d;continue;}
      const x=(side>0&&s>stopS[13]?13:0)+(side<0?-18.5-w/2-rnd()*3:27+w/2+rnd()*3), z=-(s+d/2);
      const fx=x-side*(w/2+.03);
      if(tall){const t=rnd()<.68?0:1,col=t?pick(['#ffffff','#f3e2cf','#d9e2ea','#e9cbb8']):pick(['#ffffff','#d3f0ee','#e6e9ff','#c9d6e6','#fff0dc']);
        F[t].add(col,w,h,d-.8,x,h/2+.0,z,t?12.8:12,t?12.8:14);
        F[1].add('#d7d2cb',w+1.4,4.2,d-.6,x,2.1,z,12.8,12.8);
        b.box('#c9ced8',w+1.7,.25,d-.3,x,4.3,z).box('#7d8592',w+.25,.5,d-.55,x,h+.2,z).box('#aab1bc',w*.55,1.8,d*.45,x,h+1.3,z).box('#6d737f',w*.2,.7,d*.2,x+w*.25,h+.8,z+d*.2);
        if(rnd()<.5)b.box('#8d949e',.14,6,.14,x,h+4.8,z).box('#ff4d4d',.3,.3,.3,x,h+7.9,z);}
      else{const col=pick(['#ffffff','#ffd9bd','#e6f0d8','#cfe2f2','#ffeab0','#f4c9c9']),up=Math.max(2,h-3.4);
        F[2].add(col,w,up,d-.8,x,3.4+up/2,z,9.6,9.6);F[3].add('#ffffff',w+.04,3.4,d-.76,x,1.7,z,19.2,3.4);
        const awn=pick(['#b3362c','#1f5fa8','#d49a1c','#2c7a48']);b.box(awn,1.3,.12,d-1.2,fx-side*.65,3.35,z).box('#d9d2c4',w+.35,.28,d-.55,x,up+3.5,z);
        if(rnd()<.55){b.box('#9c4a38',w+.5,.35,d-.6,x,up+3.82,z).box('#a9533f',w*.7,.45,d-.7,x,up+4.2,z).box('#8a3f30',w*.35,.45,d-.75,x,up+4.62,z);}
        else b.rbox('#3b82c4',1.5,1.3,1.5,x+w*.2,up+4.3,z-d*.2,.5).box('#b9bcc2',1.1,.6,.9,x-w*.2,up+3.95,z+d*.2);}
      s+=d;
    }
  }
  b.box('#8f8782',.4,1.9,CH,-17.2,.95,zc);
  for(let s=s0;s<s0+CH;s+=2.5){b.box('#9aa3b0',.08,1,.08,-2.4,.5,-s);}
  b.box('#c9d6e4',.1,.1,CH,-2.4,1.02,zc);
  for(let s=s0;s<s0+CH;s+=7)trees.push([-15.9,-s,1.08]);
  for(let s=s0+4;s<s0+CH;s+=13)trees.push([24.2,-s,1]);
  // lintasan layang di median jauh
  if(s0<stopS[2]){b.box('#8b8791',5,.8,CH,20.5,9.6,zc); b.box('#5d5a66',.3,.9,CH,18.1,10.4,zc); b.box('#5d5a66',.3,.9,CH,22.9,10.4,zc);
  for(let s=s0;s<s0+CH;s+=20){b.box('#7d7984',1.1,9.4,1.4,20.6,4.7,-s);b.box('#7d7984',4.6,.9,1.6,20.5,8.9,-s);}}
  if(s0>=stopS[13]){b.box('#35606a',9,.05,CH,31.5,.03,zc).box('#8f8a80',.5,1,CH,26.8,.5,zc).box('#8f8a80',.5,1,CH,36.2,.5,zc);}
  for(let s=s0;s<s0+CH;s+=2){for(const bx of[-2.12,2.95])b.box(s%4?'#f2b600':'#17171b',.24,.55,2,bx,.3,-s-1);}
  if(!stopS.some(q=>Math.abs(q-s0-CH/2)<60))for(const q of[s0+20,s0+60]){G.box('#f2c200',.55,.02,3,0,.025,-q);}
  const m=b.mesh(); m.add(G.mesh(gmat));F.forEach((f,i)=>{if(f.p.length)m.add(f.mesh(facadeKinds[i]));});forest(trees,m);
  for(let s=s0;s<s0+CH;s+=16)m.add(glow(0xffc866,3.2,-10.4,6.8,-(s+8))); m.userData.s=s0+CH/2; scene.add(m); chunks.push(m);
}

/* aspal berbintik + marka tulisan */
const tile=(size,draw,rx,ry)=>{const cv=document.createElement('canvas');cv.width=cv.height=size;draw(cv.getContext('2d'),size);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t;};
const asphalt=tile(512,(g,N)=>{for(let i=0;i<16000;i++){const v=rnd()<.55?0:255;g.fillStyle=`rgba(${v},${v},${v},${.04+rnd()*.14})`;g.fillRect(rnd()*N,rnd()*N,1+rnd()*2,1+rnd()*2);}
  for(let i=0;i<10;i++){g.fillStyle=`rgba(0,0,0,${.05+rnd()*.07})`;g.fillRect(rnd()*N,rnd()*N,30+rnd()*90,40+rnd()*140);}
  for(const x of[.12,.3,.55,.74]){const gr=g.createLinearGradient(x*N-18,0,x*N+18,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.12)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x*N-18,0,36,N);}
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.3;for(let i=0;i<14;i++){let x=rnd()*N,y=rnd()*N;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=(rnd()-.5)*30;y+=rnd()*22;g.lineTo(x,y);}g.stroke();}},3,20);
const paving=tile(256,(g,N)=>{g.fillStyle='#b7ada0';g.fillRect(0,0,N,N);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=150+rnd()*45;g.fillStyle=(x>=3&&x<=4)?`rgb(${205+rnd()*20},${165+rnd()*18},60)`:`rgb(${v},${v-6},${v-14})`;g.fillRect(x*32+1.5,y*32+1.5,29,29);}
  for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.15})`;g.fillRect(rnd()*N,rnd()*N,2,2);}},2,160);
const turf=tile(256,(g,N)=>{g.fillStyle='#55723c';g.fillRect(0,0,N,N);for(let i=0;i<5000;i++){g.strokeStyle=`hsl(${80+rnd()*40},${35+rnd()*25}%,${22+rnd()*28}%)`;const x=rnd()*N,y=rnd()*N;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*4,y-3-rnd()*5);g.stroke();}},16,80);
const grounds=[[paving,5,-14.2,.215],[paving,5,22.6,.215],[turf,32,-32.7,.0],[turf,26,38.1,.0]].map(([map,w,x,y])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,320),new THREE.MeshLambertMaterial({map}));m.rotation.x=-Math.PI/2;m.position.set(x,y,0);m.receiveShadow=true;scene.add(m);return m;});
const grit=new THREE.Mesh(new THREE.PlaneGeometry(14.6,320),new THREE.MeshBasicMaterial({map:asphalt,transparent:true,opacity:.8,depthWrite:false}));
grit.rotation.x=-Math.PI/2;grit.position.set(-4.45,.028,0);scene.add(grit);
const busText=(()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=256;const g=cv.getContext('2d');g.fillStyle='#f3c331';g.font='900 62px sans-serif';g.textAlign='center';g.save();g.scale(1,3.4);g.fillText('BUS',64,58);g.restore();return new THREE.CanvasTexture(cv);})();
const marks=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,7),new THREE.MeshBasicMaterial({map:busText,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.04;scene.add(m);marks.push(m);}

/* menara bundar halte ASEAN */
{const t=new THREE.Group(),m=(r1,r2,h,y,mat)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,24),mat);o.position.y=y;t.add(o);};
 const c=new THREE.MeshLambertMaterial({color:0x9a8078}),d=new THREE.MeshLambertMaterial({color:0x2c3352}),w=new THREE.MeshBasicMaterial({color:0xfff1d0});
 m(1.5,1.9,14,7,c);for(const y of[5,10])m(1.85,1.85,.5,y,d);m(4.2,1.8,1.4,14.6,c);m(4.6,4.6,2,16.3,w);m(3,5,1.1,17.8,d);
 t.position.set(10,0,-(stopS[1]+6));scene.add(t);}

/* ---------- ikon sepanjang Koridor 1 ---------- */
{const C=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||20),S3=r=>new THREE.SphereGeometry(r,20,12);
 const at=(i,off,fn)=>{const b=Builder(),z=-(stopS[i]+(off===undefined?30:off));fn(b,z);scene.add(b.mesh());return z;};
 const label=(t,w,x,y,z,ry,bg)=>{const m=textPlane(t,w,w*.16,bg||'#14213f','#ffffff');m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);};
 const L=Math.PI/2,R=-Math.PI/2;
 /* Masjid Agung Al-Azhar */
 let z=at(1,30,(b,z)=>{b.box('#f2efe6',16,7,20,-30,3.5,z).box('#e4dfd2',17,.6,21,-30,7.2,z).geo('#f7f5ee',S3(5.5),-30,7.5,z).box('#c9a227',.3,2,.3,-30,14,z).geo('#f2efe6',C(.9,1.2,22),-23,11,z+11).geo('#c9d3d8',S3(1.5),-23,22.5,z+11);for(let k=-8;k<=8;k+=4)b.box('#3b5a55',.2,4,1.8,-21.9,2.5,z+k);});label('MASJID AGUNG AL-AZHAR',11,-21.7,6,z,L);
 /* Patung Pemuda Membangun */
 at(2,30,(b,z)=>{b.geo('#7fa8b8',C(9,9,.4),32,.3,z).geo('#d9d4c7',C(1.6,2.4,9),32,4.5,z).geo('#6b5537',C(.6,.8,3.6),32,10.8,z).geo('#6b5537',S3(.6),32,13.2,z).box('#6b5537',3,.4,.4,32,12,z).geo('#6b5537',C(1.3,.5,.6),32,14.4,z).geo('#ff9a2a',C(.1,.8,1.8),32,15.5,z);});
 /* Stadion Gelora Bung Karno */
 z=at(3,30,(b,z)=>{b.geo('#d6d9de',C(27,25,11,40),-55,5.5,z).geo('#b83a34',C(29,27.5,1.6,40),-55,12,z).geo('#eef0f3',C(31,29,.9,40),-55,13.4,z);for(let a=0;a<6.28;a+=.26)b.box('#8b93a1',.7,11,.7,-55+Math.cos(a)*27.4,5.5,z+Math.sin(a)*27.4);});label('GELORA BUNG KARNO',16,-23.5,5,z,L,'#8e1f1b');
 /* Polda Metro Jaya */
 z=at(4,30,(b,z)=>{b.box('#d9d2c3',14,14,30,36,7,z).box('#7a2e28',15,1,31,36,14.5,z);for(let y=3;y<13;y+=2.6)b.box('#33465c',.2,1.3,27,28.9,y,z);});label('POLDA METRO JAYA',14,28.7,13,z,R);
 /* Jembatan Simpang Susun Semanggi */
 z=at(4,GAP*.8,(b,z)=>{b.box('#a7a39a',90,1,9,0,7.4,z).box('#d9d5ca',90,1,.4,0,8.4,z+4.4).box('#d9d5ca',90,1,.4,0,8.4,z-4.4).box('#f2c200',90,.2,.1,0,7.1,z+4.55);for(const x of[-17,5.6,22.5])b.box('#938f86',1.1,7,3,x,3.5,z);});label('SEMANGGI',7,-4.5,7.5,z+4.65,0,'#0b6b3a');
 /* Wisma 46 */
 at(6,30,(b,z)=>{b.box('#4f7fb0',11,58,11,-32,29,z).box('#dfe6ee',11.4,.5,11.4,-32,40,z).geo('#7fa9d0',C(4,6,12,4),-32,64,z).geo('#e8edf4',C(.2,2.4,16,12),-30,76,z).box('#e8edf4',.8,30,6,-26.3,44,z);for(let y=4;y<56;y+=3)b.box('#b9d4ee',.1,.5,10,-26.45,y,z);});
 /* Patung Jenderal Sudirman */
 at(7,30,(b,z)=>{b.box('#3d3f45',4,5,4,29,2.5,z).box('#6b5537',1.1,2.4,.8,29,6.2,z).geo('#6b5537',C(.9,1.5,2.4,10),29,6,z).geo('#6b5537',S3(.45),29,7.9,z).box('#6b5537',1.3,.25,.25,28.3,7.6,z);});
 /* Bundaran HI: Monumen Selamat Datang */
 z=at(9,30,(b,z)=>{b.geo('#cfd4da',C(11,11.5,.8,32),-30,.4,z).geo('#4aa3c4',C(10,10,.2,32),-30,.85,z).geo('#d8d3c4',C(1.1,1.7,17),-30,9,z).geo('#d8d3c4',C(2.4,2.4,.6),-30,17.8,z);
   for(const k of[-.7,.7]){b.geo('#5a4a32',C(.35,.6,3),-30,19.6,z+k).geo('#5a4a32',S3(.42),-30,21.6,z+k).box('#5a4a32',.25,1.8,.25,-30,21.6,z+k*1.9);}
   b.geo('#f2c200',S3(.45),-30,22.6,z+1.3);for(let a=0;a<6.28;a+=.52){b.geo('#d8f1ff',C(.05,.3,3.5,6),-30+Math.cos(a)*6.5,2.6,z+Math.sin(a)*6.5);}});label('BUNDARAN HI',8,-18.8,1.8,z,L);
 /* Sarinah */
 z=at(10,30,(b,z)=>{b.box('#d8d6d0',14,22,30,36,11,z);for(let y=4;y<21;y+=3.4)b.box('#3f6f86',.2,2,28,28.9,y,z).box('#8fae6a',1,.4,30,28.6,y+1.4,z);});label('SARINAH',15,28,23.5,z,R,'#c4161c');
 /* Patung Arjuna Wijaya */
 at(11,30,(b,z)=>{b.box('#8d8a83',8,1.6,16,31,.8,z);for(let k=0;k<4;k++){const x=29+(k%2)*3,zz=z-2-k*2.2;b.rbox('#7a5c34',1,1.2,2.6,x,4,zz,.45).box('#7a5c34',.55,1.6,.7,x,5,zz-1.2).box('#7a5c34',.5,.6,1.1,x,5.8,zz-1.7);for(const l of[-.8,.8])b.box('#7a5c34',.25,1.9,.25,x,2.6,zz+l);}
   b.geo('#b8860b',C(1.4,1.4,.4),31,3,z+4).box('#7a5c34',3,1.6,2.4,31,3.6,z+4);for(const x of[30.3,31.7])b.geo('#6b4a2a',C(.3,.5,2.2),x,5.5,z+4).geo('#6b4a2a',S3(.4),x,7,z+4);});
 /* Monumen Nasional (timur jalan) dan Museum Nasional (barat) */
 at(12,60,(b,z)=>{b.box('#56704a',50,.2,120,54,.05,z).box('#d8d3c4',20,4,20,55,2,z).box('#cfc9b8',11,3,11,55,5.5,z).geo('#eeeade',C(1.5,2.8,46,4),55,30,z).box('#d8d3c4',7,1.6,7,55,53.5,z).geo('#f5b81f',C(.2,1.5,6,8),55,57.5,z);const tr=[];for(let k=-50;k<=50;k+=9)for(const x of[30,40])tr.push([x,z+k,1]);forest(tr,scene);});
 z=at(12,60,(b,z)=>{b.box('#f1ede2',12,9,34,-32,4.5,z).box('#d9d3c5',14,1,36,-32,9.5,z).geo('#c96f53',C(.1,9,4,4),-32,12,z);for(let k=-14;k<=14;k+=4)b.geo('#ffffff',C(.6,.6,8),-25,4,z+k);b.box('#d8d3c4',2,3,2,-20,1.5,z).rbox('#5d5248',1.2,1,2,-20,3.5,z,.45).box('#5d5248',.3,1.2,.3,-20,3.2,z-1.1);});label('MUSEUM NASIONAL',13,-24,8.6,z,L);
 /* Gerbang Pecinan Glodok */
 z=at(17,30,(b,z)=>{for(const k of[-7,7])b.geo('#b3201c',C(.55,.55,8),-19,4,z+k);b.box('#b3201c',1.2,1.4,17,-19,7.8,z).box('#1f6b4a',3.2,.5,20,-19,9,z).box('#d9a21b',1.8,.5,14,-19,9.8,z).box('#1f6b4a',2.6,.5,12,-19,10.5,z);for(let k=-6;k<=6;k+=2)b.geo('#ff3b30',S3(.45),-18.2,6.5,z+k);});label('PECINAN GLODOK',9,-18.3,7.8,z,L,'#8e1410');
 /* Stasiun Jakarta Kota */
 z=at(18,30,(b,z)=>{b.box('#eadfc4',16,10,50,-34,5,z).box('#8e5a3c',17,.8,51,-34,10.4,z).geo('#d8ccae',C(9,9,16,28).rotateZ(Math.PI/2),-34,10,z);for(let k=-21;k<=21;k+=6)b.box('#3a4a5a',.2,5,3,-25.9,3.2,z+k).geo('#3a4a5a',C(1.5,1.5,.2,16).rotateZ(Math.PI/2),-25.9,5.7,z+k);});label('STASIUN JAKARTA KOTA',18,-25.6,9,z,L,'#5a3420');
}

/* ---------- halte ---------- */
const stops=HALTE.map((name,i)=>{
  const s=stopS[i], b=Builder(), z=-s;
  b.box('#c9ccd1',2.7,.9,26,3.3,.45,z);
  b.box('#f2c200',.18,.04,26,2.04,.92,z);
  b.rbox('#e9edf3',3.3,.34,27.4,3.4,4.3,z,.16); b.box('#1668b8',3.34,.1,27.42,3.4,4.12,z); for(let k=-11;k<=11;k+=2.75)b.box('#9fc4e8',.04,1.5,.05,4.55,2.2,z+k); for(let k=-9;k<=9;k+=6)b.rbox('#3a4152',.5,.45,2,4.1,1.2,z+k,.1);
  for(let k=-12;k<=12;k+=4){b.box('#8d949e',.14,3.2,.14,4.5,2.5,z+k);}
  b.box('#7fb6d9',.08,1.5,25,4.6,2.2,z);
  b.box('#e53935',.12,2.6,.12,2.25,2.2,z-12.6);
  const g=new THREE.Group(); g.add(b.mesh());
  const sign=textPlane(name,5,.8,'#0b3d6e','#ffffff'); sign.rotation.y=-Math.PI/2; sign.position.set(2.9,3.7,z+3.5); sign.userData.keep=1; g.add(sign);
  const sign2=textPlane(name,3.2,.7,'#0b3d6e','#ffffff'); sign2.position.set(4.45,3.7,z+17.5); sign2.userData.keep=1; g.add(sign2);
  for(const x of[3.05,5.85]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.4,8),new THREE.MeshLambertMaterial({color:0x8b95a5}));post.position.set(x,1.7,z+17.45);post.userData.keep=1;g.add(post);}
  for(let k=-10;k<=10;k+=5){const l=new THREE.Mesh(new THREE.BoxGeometry(.3,.04,1.6),new THREE.MeshBasicMaterial({color:0xfff1c4}));l.position.set(3.2,3.96,z+k);g.add(l);g.add(glow(0xffd890,1.7,3.2,3.85,z+k));}
  const ad=textPlane(['ES TEH SEGAR','KOPI PAGI','BATIK KITA','BAKSO MANTAP'][i%4],3,1.1,['#0f9d8a','#7a4a2a','#8e2457','#d9542b'][i%4],'#ffffff');ad.rotation.y=-Math.PI/2;ad.position.set(4.5,2.3,z+4);g.add(ad);
  scene.add(g);
  const mark=new THREE.Mesh(new THREE.BoxGeometry(3,.04,1),new THREE.MeshBasicMaterial({color:0x33e07a,transparent:true,opacity:.75}));
  mark.position.set(0,.05,z); scene.add(mark);
  return{name,s,g,mark,done:false,waiting:[]};
});

/* ---------- lampu merah ---------- */
const lights=[1,3,4,6,8].map((i,k)=>{
  const s=stopS[i]+GAP*.55, b=Builder(), z=-s;
  for(let x=-11;x<=1.6;x+=1.1)b.box('#f4f4f4',.6,.02,3,x,.03,z-4);
  b.box('#f4f4f4',13.6,.02,.4,-4.5,.03,z);
  b.box('#444',.2,6,.2,2.6,3,z-1);b.box('#444',5,.18,.18,.2,6,z-1);b.box('#222',.7,1.9,.5,-1.9,5.2,z-1);
  scene.add(b.mesh());
  const lamps=[0xff2a2a,0xffc400,0x22e05a].map((c,j)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:c}));m.position.set(-1.9,5.8-j*.6,z-.7);scene.add(m);return{m,c};});
  return{s,lamps,t:k*5.3,state:'g',passed:false};
});
function lightState(t){const c=t%20;return c<10?'g':c<13?'y':'r';}

/* ---------- kendaraan ---------- */
const basic=c=>new THREE.MeshBasicMaterial({color:c});
function car(color){const b=Builder();b.rbox(color,1.85,.7,4.1,0,.72,0,.22).rbox(color,1.68,.66,2.2,0,1.3,.2,.28).box('#1b2c45',1.72,.36,1.8,0,1.36,.2).box('#1b2c45',1.5,.36,2.22,0,1.36,.2);
  for(const x of[-.86,.86])for(const z of[-1.35,1.35])b.geo('#121216',TYRE,x,.34,z).geo('#9aa0ab',HUB,x+Math.sign(x)*.02,.34,z);
  b.box('#ff3b30',.45,.14,.05,-.55,.82,2.06).box('#ff3b30',.45,.14,.05,.55,.82,2.06).box('#fff6c0',.45,.14,.05,-.55,.82,-2.06).box('#fff6c0',.45,.14,.05,.55,.82,-2.06).box('#eee',.5,.16,.04,0,.6,2.07);
  const m=b.mesh();m.add(shadow(2.8,5.2),glow(0xff3020,1,-.55,.82,2.1),glow(0xff3020,1,.55,.82,2.1));return m;}
function motor(){const b=Builder(),jk=pick(['#c62828','#1565c0','#222a38','#e9e6df']);
  for(const z of[-.68,.68])b.geo('#121216',TYRE,0,.32,z).geo('#aab0bb',HUB,0,.32,z);
  b.rbox(jk,.42,.34,1.05,0,.66,.08,.15).rbox('#15171d',.34,.14,.7,0,.86,.28,.06).rbox(jk,.5,.62,.22,0,.82,-.56,.09)
   .box('#9aa0ab',.08,.75,.08,0,.62,-.67).box('#1b1d22',.72,.06,.06,0,1.16,-.56).box('#777c85',.1,.1,.6,.22,.34,.55).box('#fff6c0',.2,.14,.05,0,1.02,-.69).box('#ff3b30',.2,.1,.05,0,.74,.63);
  const m=b.mesh(),r=person(true);r.position.set(0,.45,.28);m.add(r);
  const helm=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),new THREE.MeshLambertMaterial({color:pick([0x1b8f3a,0x1b8f3a,0xd32f2f,0x222222])}));helm.position.set(0,1.72,.28);m.add(helm,shadow(1,2),glow(0xff3020,.6,0,.74,.68));return m;}
const traffic=[];
const TYRE=new THREE.CylinderGeometry(.34,.34,.3,12).rotateZ(Math.PI/2),HUB=new THREE.CylinderGeometry(.17,.17,.32,8).rotateZ(Math.PI/2);
function otherBus(main,ad,adc){const b=Builder();b.rbox(main,2.5,2.45,11,0,1.83,0,.35).rbox('#1a2236',2.3,.35,10.9,0,.65,0,.12).rbox('#c9d2e0',1.9,.34,4.6,0,3.2,.8,.14)
   .rbox('#14233d',2.3,1.3,.1,0,2.18,-5.5,.04).box('#14233d',1.9,.9,.08,0,2.25,5.51).box('#ffc125',1.5,.24,.04,0,2.95,-5.52);
  for(const x of[-1.265,1.265]){for(let z=-4.4;z<=4.4;z+=1.47)b.box('#1d3456',.03,1,1.3,x,2.25,z).box('#5b7fae',.035,.18,1.3,x,2.62,z);b.box('#eef2f8',.035,.16,10.4,x,1.45,0).box('#2db7f5',.04,.08,10.4,x,1.3,0);
    for(const z of[-3.6,3.4])b.geo('#121216',TYRE,x*.93,.5,z).geo('#aab0bb',HUB,x*.98,.5,z);b.box('#14171d',.28,.5,.12,x*1.14,2.2,-5.35);}
  for(const x of[-.85,.85])b.box('#ff3b30',.4,.2,.05,x,1,5.52).box('#fff6c0',.4,.2,.05,x,1,-5.52);
  const m=b.mesh();m.add(shadow(3.8,13));const t=textPlane(ad,1.8,.6,adc,'#ffffff');t.position.set(0,1.45,5.54);m.add(t);return m;}
for(let i=0;i<26;i++){
  const opp=i>=18, m=i===4?otherBus('#e8ecf2','KOPI PAGI','#7a4a2a'):i===20?otherBus('#2760a8','ES TEH SEGAR','#0f9d8a'):i%3===0?motor():car(pick(['#d32f2f','#eeeeee','#263238','#1e88e5','#fbc02d','#9e9e9e','#2e7d32']));
  const lane=opp?pick([10.2,13.8,17]):pick([-4,-7.1,-10.2]);
  if(opp)m.rotation.y=Math.PI;
  m.userData.car=i!==4&&i!==20&&i%3!==0;scene.add(m);traffic.push({m,opp,x:lane,s:rnd()*260,v:opp?9+rnd()*5:4+rnd()*6,cool:0});
}
const intruder={m:motor(),on:false,s:0,x:0,v:6,out:false,next:14,hit:false};
intruder.m.visible=false;scene.add(intruder.m);

/* ---------- bus ---------- */
const bus=new THREE.Group(); scene.add(bus);
const ext=new THREE.Group(), cab=new THREE.Group(); bus.add(ext,cab);
{
  /* Photoreal PBR Hollow-Body 3-Axle TransJakarta Bus (REAL transparent glass + full 3D interior + detailed alloy wheels!) */
  const sideLowerTex=(()=>{
    const cv=document.createElement('canvas'); cv.width=1024; cv.height=160;
    const g=cv.getContext('2d');
    g.fillStyle='#dbe2ec'; g.fillRect(0,0,1024,160);
    g.fillStyle='#0c3f91';
    g.beginPath(); g.moveTo(0,0); g.lineTo(185,0); g.lineTo(135,160); g.lineTo(0,160); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(845,0); g.lineTo(1024,0); g.lineTo(1024,160); g.lineTo(785,160); g.closePath(); g.fill();
    [[300,'#104eab',24],[334,'#2db7f5',16],[358,'#0a2d6b',10],[620,'#2db7f5',18],[648,'#0c3f91',26]].forEach(([x,c,w])=>{
      g.fillStyle=c;
      g.beginPath(); g.moveTo(x,160); g.lineTo(x+w,160); g.lineTo(x+w+85,0); g.lineTo(x+85,0); g.closePath(); g.fill();
    });
    g.fillStyle='#0b1e3d'; g.fillRect(0,136,1024,24);
    g.fillStyle='#0c3f91'; g.font='900 32px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText('transjakarta',512,68);
    const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t;
  })();

  const logoTex=(()=>{
    const cv=document.createElement('canvas'); cv.width=128; cv.height=80; const g=cv.getContext('2d');
    g.fillStyle='#1d6fe8'; g.beginPath(); g.moveTo(16,66); g.lineTo(36,14); g.lineTo(54,14); g.lineTo(34,66); g.closePath(); g.fill();
    g.fillStyle='#38bdf8'; g.beginPath(); g.moveTo(44,66); g.lineTo(64,14); g.lineTo(82,14); g.lineTo(62,66); g.closePath(); g.fill();
    g.fillStyle='#e12d39'; g.beginPath(); g.moveTo(72,66); g.lineTo(92,14); g.lineTo(110,14); g.lineTo(90,66); g.closePath(); g.fill();
    const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t;
  })();

  const plateTex=(()=>{
    const cv=document.createElement('canvas'); cv.width=256; cv.height=80; const g=cv.getContext('2d');
    g.fillStyle='#f6c11e'; g.fillRect(0,0,256,80); g.strokeStyle='#111'; g.lineWidth=6; g.strokeRect(3,3,250,74);
    g.fillStyle='#111'; g.font='900 42px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText('B 7123 TJ',128,42);
    const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t;
  })();

  // Detailed Alloy Wheel Face Texture (realistic radial metallic brush, 10 ventilated holes, lug nuts, deep hub)
  const rimTex=(()=>{
    const cv=document.createElement('canvas'); cv.width=256; cv.height=256; const g=cv.getContext('2d');
    const cx=128, cy=128;
    // Rubber sidewall background
    g.fillStyle='#14171d'; g.fillRect(0,0,256,256);
    const tread=g.createRadialGradient(cx,cy,76,cx,cy,126);
    tread.addColorStop(0,'#1f232c'); tread.addColorStop(0.6,'#111318'); tread.addColorStop(1,'#090b0f');
    g.fillStyle=tread; g.beginPath(); g.arc(cx,cy,126,0,Math.PI*2); g.fill();
    // Sidewall molding ring
    g.strokeStyle='rgba(255,255,255,0.08)'; g.lineWidth=2; g.beginPath(); g.arc(cx,cy,104,0,Math.PI*2); g.stroke();
    // Outer alloy rim lip
    const lip=g.createRadialGradient(cx,cy,56,cx,cy,80);
    lip.addColorStop(0,'#697486'); lip.addColorStop(0.75,'#d4dce8'); lip.addColorStop(1,'#8c98ab');
    g.fillStyle=lip; g.beginPath(); g.arc(cx,cy,80,0,Math.PI*2); g.fill();
    // Inner dark dish
    g.fillStyle='#2a303c'; g.beginPath(); g.arc(cx,cy,66,0,Math.PI*2); g.fill();
    // 10 crisp alloy spokes
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      g.save(); g.translate(cx,cy); g.rotate(a);
      g.fillStyle='#c9d2e0'; g.beginPath(); g.roundRect(22,-6,46,12,3); g.fill();
      g.fillStyle='#131720'; g.beginPath(); g.arc(48,13,6.5,0,Math.PI*2); g.fill();
      g.restore();
    }
    // Center lug nut ring & hub cap
    g.fillStyle='#aeb8c7'; g.beginPath(); g.arc(cx,cy,28,0,Math.PI*2); g.fill();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      g.fillStyle='#3b4252'; g.beginPath(); g.arc(cx+Math.cos(a)*20,cy+Math.sin(a)*20,3.2,0,Math.PI*2); g.fill();
    }
    g.fillStyle='#181c24'; g.beginPath(); g.arc(cx,cy,12,0,Math.PI*2); g.fill();
    g.fillStyle='#94a3b8'; g.beginPath(); g.arc(cx,cy,6,0,Math.PI*2); g.fill();
    const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t;
  })();

  const mWhite=new THREE.MeshStandardMaterial({color:0xd2dae6,roughness:0.26,metalness:0.22,envMapIntensity:1.15});
  const mBlue=new THREE.MeshStandardMaterial({color:0x0c3c8c,roughness:0.22,metalness:0.42,envMapIntensity:1.3});
  const mDark=new THREE.MeshStandardMaterial({color:0x0c0f16,roughness:0.5,metalness:0.35});
  const mMetal=new THREE.MeshStandardMaterial({color:0xb8c4d4,roughness:0.18,metalness:0.9,envMapIntensity:1.4});
  const mTire=new THREE.MeshStandardMaterial({color:0x15181f,roughness:0.86,metalness:0.06});
  const mGlass=new THREE.MeshStandardMaterial({color:0x1a304d,roughness:0.04,metalness:0.75,transparent:true,opacity:0.24,depthWrite:false,envMapIntensity:1.6,side:THREE.DoubleSide});
  const mSideLower=new THREE.MeshStandardMaterial({map:sideLowerTex,roughness:0.24,metalness:0.28,envMapIntensity:1.2});

  const cGlass=new THREE.MeshBasicMaterial({color:0xbfe4ff,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide});
  const lit=c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.45});
  const liv=(()=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=96;const g=cv.getContext('2d');
    g.fillStyle='#eef2f8';g.fillRect(0,0,1024,96);g.fillStyle='#1146a8';g.fillRect(0,62,1024,34);g.fillRect(0,0,190,96);g.fillRect(850,0,174,96);
    g.lineWidth=17;for(let i=0;i<4;i++){g.strokeStyle=i%2?'#35a7e8':'#1146a8';g.beginPath();g.moveTo(560+i*62,-8);g.lineTo(630+i*62,48);g.lineTo(560+i*62,104);g.stroke();}
    g.fillStyle='#1146a8';g.font='italic 900 38px sans-serif';g.fillText('transjakarta',240,46);
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.2});})();
  // === 1. HOLLOW BUS SHELL (OPEN WINDOW BAND SO YOU SEE RIGHT THROUGH THE 3D CABIN!) ===
  // Floor deck & dark underbody
  const underBody=new THREE.Mesh(new THREE.BoxGeometry(2.26,0.44,10.7),mDark); underBody.position.set(0,0.62,0); ext.add(underBody);
  const cabinFloor=new THREE.Mesh(new THREE.BoxGeometry(2.42,0.12,10.85),new THREE.MeshStandardMaterial({color:0x2b303a,roughness:0.75})); cabinFloor.position.set(0,0.92,0); ext.add(cabinFloor);
  // Roof slab (with slight bevel)
  const roofSlab=new THREE.Mesh(rounded(2.52,0.34,11.0,0.14),mWhite); roofSlab.position.set(0,2.84,0); ext.add(roofSlab);
  // Left & Right LOWER body skirt panels (y = 0.56..1.48) — ABOVE y=1.48 IS COMPLETELY OPEN FOR GLASS!
  const wallGeo=new THREE.BoxGeometry(0.14,0.96,10.8);
  const wallL=new THREE.Mesh(wallGeo,mWhite); wallL.position.set(-1.19,1.02,0); ext.add(wallL);
  const wallR=new THREE.Mesh(wallGeo,mWhite); wallR.position.set(1.19,1.02,0); ext.add(wallR);
  // Side livery decals strictly on lower skirt (zero glass obstruction!)
  const sL=new THREE.Mesh(new THREE.PlaneGeometry(10.8,0.96),liv); sL.position.set(-1.268,1.02,0); sL.rotation.y=-Math.PI/2; ext.add(sL);
  const sR=new THREE.Mesh(new THREE.PlaneGeometry(10.8,0.96),liv); sR.position.set(1.268,1.02,0); sR.rotation.y=Math.PI/2; ext.add(sR);

  // Thin vertical structural window pillars around the open panoramic band
  for(const pz of [-5.42,-3.4,-1.4,0.6,2.6,4.5,5.42]){
    const w=Math.abs(pz)>5?0.16:0.09;
    for(const sx of [-1.21,1.21]){
      const p=new THREE.Mesh(new THREE.BoxGeometry(0.1,1.28,w),mDark);
      p.position.set(sx,2.10,pz); ext.add(p);
    }
  }
  // Upper window header trim rail (blue accent)
  for(const sx of [-1.25,1.25]){
    const hdr=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.14,10.9),mBlue); hdr.position.set(sx,2.70,0); ext.add(hdr);
  }
  // Rear solid blue wall (lower + upper frame with translucent rear window!)
  const rearLower=new THREE.Mesh(rounded(2.52,0.96,0.32,0.1),mBlue); rearLower.position.set(0,1.02,5.38); ext.add(rearLower);
  const rearGlass=new THREE.Mesh(new THREE.PlaneGeometry(2.18,1.18),cGlass); rearGlass.position.set(0,2.08,5.46); ext.add(rearGlass);

  const i0=ext.children.length;
  // === 2. FULL LIT 3D INTERIOR CABIN (VISIBLE FROM FRONT & BOTH SIDES!) ===
  // Warm interior ceiling LED strips (gives authentic glowing cabin look at dusk!)
  const ledCeilMat=new THREE.MeshBasicMaterial({color:0xfff1c9});
  for(const lx of [-0.55,0.55]){
    const strip=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.04,9.8),ledCeilMat);
    strip.position.set(lx,2.66,-0.1); ext.add(strip);
  }
  // Rows of 3D blue/orange passenger seats inside cabin
  const seatBlue=new THREE.MeshLambertMaterial({color:0x1452b8,emissive:0x0c3270});
  const seatOrange=new THREE.MeshLambertMaterial({color:0xe07b1a,emissive:0x6a3608});
  for(let sz=-2.6;sz<=4.2;sz+=1.35){
    for(const sx of [-0.82,0.82]){
      const cushion=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.1,0.44),sz%2<1?seatBlue:seatOrange);
      cushion.position.set(sx,1.32,sz); ext.add(cushion);
      const backR=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.56,0.1),seatBlue);
      backR.position.set(sx,1.62,sz+0.18); ext.add(backR);
    }
  }
  let n=0;for(let sz=-2.6;sz<=4.2;sz+=1.35)for(const sx of[-.82,.82])if(n++%4!==3){const p=person(true);p.material=p.material.clone();p.material.emissive=new THREE.Color(0x221c1a);p.position.set(sx,.95,sz);ext.add(p);}
  const floorGlow=new THREE.Mesh(new THREE.PlaneGeometry(2.2,10.4),new THREE.MeshBasicMaterial({color:0x8a7a62}));floorGlow.rotation.x=-Math.PI/2;floorGlow.position.y=.985;ext.add(floorGlow);
  // Yellow vertical grab handrails & overhead horizontal grab bars
  const poleMat=new THREE.MeshBasicMaterial({color:0xf5be18});
  for(let pz=-3.8;pz<=3.8;pz+=2.5){
    for(const px of [-0.36,0.36]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,1.72,6),poleMat);
      pole.position.set(px,1.82,pz); ext.add(pole);
    }
  }
  for(const px of [-0.36,0.36]){
    const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,8.4,6),poleMat);
    rail.rotation.x=Math.PI/2; rail.position.set(px,2.42,0.2); ext.add(rail);
  }
  // 3D Dashboard, Steering Wheel & Seated Driver (Indonesian RHD on right side!)
  const inDash=new THREE.Mesh(rounded(2.26,0.44,0.62,0.08),mDark); inDash.position.set(0,1.22,-4.98); ext.add(inDash);
  const inWhl=new THREE.Mesh(new THREE.TorusGeometry(0.24,0.028,8,20),mDark); inWhl.position.set(0.56,1.62,-4.78); inWhl.rotation.x=-0.52; ext.add(inWhl);
  const drvSeat=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.78,0.46),mDark); drvSeat.position.set(0.56,1.42,-4.32); ext.add(drvSeat);
  const drvTorso=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.6,0.28),new THREE.MeshLambertMaterial({color:0x1b3054})); drvTorso.position.set(0.56,1.68,-4.36); ext.add(drvTorso);
  const drvHead=new THREE.Mesh(new THREE.SphereGeometry(0.16,10,8),new THREE.MeshLambertMaterial({color:0xc99672})); drvHead.position.set(0.56,2.10,-4.36); ext.add(drvHead);
  const drvCap=new THREE.Mesh(new THREE.SphereGeometry(0.165,10,6,0,Math.PI*2,0,Math.PI*0.5),new THREE.MeshLambertMaterial({color:0x111827})); drvCap.position.set(0.56,2.12,-4.36); ext.add(drvCap);

  window._int=ext.children.slice(i0);
  // === 3. REAL TRANSPARENT PANORAMIC GLASS (Front + Left + Right) ===
  const wsGlass=new THREE.Mesh(new THREE.PlaneGeometry(2.32,1.28),cGlass);
  wsGlass.position.set(0,2.10,-5.48); wsGlass.rotation.y=Math.PI; ext.add(wsGlass);
  const sideGlassL=new THREE.Mesh(new THREE.PlaneGeometry(10.8,1.26),cGlass);
  sideGlassL.position.set(-1.255,2.10,0); sideGlassL.rotation.y=-Math.PI/2; ext.add(sideGlassL);
  const sideGlassR=new THREE.Mesh(new THREE.PlaneGeometry(10.8,1.26),cGlass);
  sideGlassR.position.set(1.255,2.10,0); sideGlassR.rotation.y=Math.PI/2; ext.add(sideGlassR);

  // Front blue bumper, brow, amber LED destination sign, wipers, smile grille, tri-LED headlights & mirrors
  const frontNose=new THREE.Mesh(rounded(2.54,0.88,0.8,0.14),mBlue); frontNose.position.set(0,0.86,-5.22); ext.add(frontNose);
  const brow=new THREE.Mesh(rounded(2.52,0.44,0.24,0.08),mDark); brow.position.set(0,2.84,-5.45); ext.add(brow);
  const dest=textPlane('1  BLOK M - KOTA',2.04,.35,'#0b0d12','#ffc125'); dest.position.set(0,2.84,-5.59); dest.rotation.y=Math.PI; ext.add(dest);
  for(const wx of [-0.46,0.42]){
    const wb=new THREE.Mesh(new THREE.BoxGeometry(0.76,0.04,0.03),mDark);
    wb.position.set(wx,1.42,-5.54); wb.rotation.z=wx<0?0.12:-0.12; ext.add(wb);
  }
  for(const sx of [-1,1]){
    const arm=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.06,0.07),mDark); arm.position.set(sx*1.36,2.24,-5.36); ext.add(arm);
    const mir=new THREE.Mesh(rounded(0.16,0.52,0.12,0.04),mDark); mir.position.set(sx*1.52,2.00,-5.38); ext.add(mir);
  }
  const grille=new THREE.Mesh(rounded(1.74,0.36,0.1,0.08),new THREE.MeshStandardMaterial({color:0x4b5568,roughness:0.3,metalness:0.75}));
  grille.position.set(0,0.98,-5.58); ext.add(grille);
  const fLogo=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.26),new THREE.MeshBasicMaterial({map:logoTex,transparent:true}));
  fLogo.position.set(0,0.99,-5.64); fLogo.rotation.y=Math.PI; ext.add(fLogo);
  const fPlate=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.18),new THREE.MeshBasicMaterial({map:plateTex}));
  fPlate.position.set(0,0.58,-5.61); fPlate.rotation.y=Math.PI; ext.add(fPlate);
  for(const sx of [-0.94,0.94]){
    for(let k=0;k<3;k++){
      const ld=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,8),new THREE.MeshBasicMaterial({color:0xf0f9ff}));
      ld.position.set(sx+(sx<0?k*0.13:-k*0.13),0.72+k*0.07,-5.61); ext.add(ld);
    }
    ext.add(glow(0xcdeeff,1.8,sx,0.78,-5.68));
    ext.add(glow(0xffe9b5,0.9,sx,0.78,-5.70));
  }
  for(const sx of [-0.95,0.95]){
    const tl=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.68,0.08),new THREE.MeshBasicMaterial({color:0xff2838}));
    tl.position.set(sx,1.15,5.58); ext.add(tl);
    ext.add(glow(0xff3020,1.65,sx,1.15,5.64));
  }
  const back=textPlane('TJ-001',1.2,.34,'#0c3c8c','#ffffff'); back.position.set(0,1.42,5.58); ext.add(back);

  for(const sx of[-1.29,1.29]){
    for(let z=-4.5;z<=4.5;z+=1.8){const l=new THREE.Mesh(new THREE.BoxGeometry(.04,.07,.16),new THREE.MeshBasicMaterial({color:0xffa726}));l.position.set(sx,.66,z);ext.add(l);}
    const r=new THREE.Mesh(rounded(.08,.12,10.9,.03),mWhite);r.position.set(sx*.96,2.9,0);ext.add(r);
  }
  // Roof AC Unit with 5 recessed circular fan vents + spinning fan blades inside!
  const ac=new THREE.Mesh(rounded(1.9,0.34,4.3,0.12),new THREE.MeshStandardMaterial({color:0xc4ccd8,roughness:0.32,metalness:0.25}));
  ac.position.set(0,3.14,0.2); ext.add(ac);
  window._acFans=[];
  [[-0.45,-1.05],[0.45,-1.05],[-0.45,0],[0.45,0],[0,1.08]].forEach(([fx,fz])=>{
    const housing=new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.30,0.09,18),mDark);
    housing.position.set(fx,3.31,0.2+fz); ext.add(housing);
    const rg=new THREE.Mesh(new THREE.TorusGeometry(0.30,0.032,8,20),mMetal);
    rg.rotation.x=Math.PI/2; rg.position.set(fx,3.35,0.2+fz); ext.add(rg);
    const blade=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.02,0.08),mMetal);
    blade.position.set(fx,3.34,0.2+fz); ext.add(blade);
    window._acFans.push(blade);
  });
  for(const hz of [-3.6,3.8]){
    const hatch=new THREE.Mesh(rounded(0.95,0.12,0.85,0.05),mWhite); hatch.position.set(0,3.04,hz); ext.add(hatch);
  }

  // === 4. DETAILED 3-AXLE ALLOY WHEELS (Beveled Rubber Tire + 10-Spoke Alloy Texture + 3D Rim Lip + Arch!) ===
  const wheelFaceMat=new THREE.MeshStandardMaterial({map:rimTex,roughness:0.28,metalness:0.75,envMapIntensity:1.3});
  [-3.6,2.05,3.35].forEach(wz=>{
    for(const sx of [-1.22,1.22]){
      const wg=new THREE.Group();
      // Main rubber tire tread cylinder
      const tire=new THREE.Mesh(new THREE.CylinderGeometry(0.48,0.48,0.34,28),mTire); tire.rotation.z=Math.PI/2; wg.add(tire);
      // Beveled tire shoulder torus rings
      for(const tx of [-0.14,0.14]){
        const sh=new THREE.Mesh(new THREE.TorusGeometry(0.41,0.072,10,28),mTire);
        sh.rotation.y=Math.PI/2; sh.position.x=tx; wg.add(sh);
      }
      // Crisp 10-spoke alloy wheel face cap on outer side
      const face=new THREE.Mesh(new THREE.CircleGeometry(0.46,28),wheelFaceMat);
      face.position.x=sx<0?-0.195:0.195; face.rotation.y=sx<0?-Math.PI/2:Math.PI/2; wg.add(face);
      // Metallic 3D outer rim ring
      const lip=new THREE.Mesh(new THREE.TorusGeometry(0.30,0.024,8,24),mMetal);
      lip.rotation.y=Math.PI/2; lip.position.x=sx<0?-0.198:0.198; wg.add(lip);
      wg.position.set(sx,0.48,wz); wg.rotation.order='YXZ'; wg.userData.front=wz<0; (window._wheels=window._wheels||[]).push(wg); ext.add(wg);
      // Dark curved wheel-arch liner above each wheel
      const arch=new THREE.Mesh(new THREE.TorusGeometry(0.54,0.055,8,16,Math.PI),mDark);
      arch.rotation.y=Math.PI/2; arch.position.set(sx<0?-1.24:1.24,0.50,wz); ext.add(arch);
    }
  });
  ext.add(shadow(4.2,13.6));
}
const doors=[-3.9,.4].map(z=>{const g=new THREE.Group();const l=new THREE.Mesh(new THREE.BoxGeometry(.06,1.9,.6),basic(0x25496f)),r=l.clone();l.position.z=-.31;r.position.z=.31;g.add(l,r);g.position.set(1.28,1.75,z);ext.add(g);return{l,r};});
/* kabin (sopir di kanan) */
{const b=Builder(),D='#23252e',M='#343845',T='#cfc8ba',A='#1668b8',Y='#f2c200';
 b.rbox(D,2.45,.52,.66,0,1.52,-5.12,.2).rbox(M,2.42,.08,.56,0,1.8,-5.17,.04).box(A,2.3,.025,.02,0,1.69,-4.78);
 b.rbox('#15161c',.74,.3,.3,.55,1.85,-5.0,.13).rbox(M,.56,.3,.24,-.1,1.72,-4.93,.08);
 for(const x of[-.92,.98])for(let k=0;k<5;k++)b.box('#0c0d11',.34,.012,.022,x,1.846,-5.36+k*.055);
 for(let k=0;k<8;k++)b.rbox(['#e53935','#43a047','#ffb300','#d9dde5'][k%4],.045,.035,.035,.98+(k%4)*.07,1.7-Math.floor(k/4)*.08,-4.77,.012);
 for(const x of[-.55,-.45]){b.rbox('#0c0d11',.085,.02,.085,x,1.85,-4.92,.01);}b.rbox('#d9dde5',.075,.14,.075,-.55,1.9,-4.92,.03);
 /* pilar ramping + atap */
 for(const x of[-1.23,1.23]){b.rbox(D,.08,1.7,.1,x,2.5,-5.42,.03).box(D,.06,1.5,.08,x,2.5,-3.0).rbox(M,.14,.12,5.6,x,1.66,-2.4,.05).box(T,.1,.66,5.6,x,1.28,-2.4).box(A,.11,.06,5.6,x,1.52,-2.4);}
 b.rbox(T,2.5,.2,.42,0,3.25,-5.22,.08).rbox(D,2.4,.06,.1,0,3.14,-5.03,.02).box(T,2.45,.08,5.8,0,3.34,-2.3).box('#3a3d46',2.42,.1,8,0,.9,-1.2);
 
 /* gantungan & pegangan kuning */
 for(const x of[-.55,.95]){b.box(Y,.035,.035,4,x,3.02,-2.2);}
 b.box(Y,.045,1.9,.045,-.98,2.2,-3.6);
 /* panel samping sopir */
 b.rbox(M,.24,.34,1.0,1.1,1.62,-4.3,.08);for(let k=0;k<4;k++)b.rbox(k%2?'#ffb300':'#5ad1ff',.05,.03,.08,1.05,1.81,-4.66+k*.17,.01);
 /* kursi penumpang */
 for(const x of[-.8,.8])for(let z=-2.6;z<2;z+=1)b.rbox('#1456a8',.56,.72,.18,x,1.42,z,.08).rbox('#e07b1a',.4,.14,.2,x,1.82,z,.05);
 for(const x of[-1.24,1.24]){
   b.box(D,.1,.95,6.4,x,1.42,-2.3).box(M,.14,.08,6.4,x,1.93,-2.3).box(T,.12,.42,6.4,x,3.1,-2.3).box(A,.125,.05,6.4,x,2.88,-2.3);
   for(const z of[-4.25,-3.05,-1.85,-.65,.55])b.box(D,.11,1.0,.11,x,2.42,z);
   b.box(D,.11,.05,6.4,x,2.62,-2.3);}
 cab.add(b.mesh());
 const gl=new THREE.MeshBasicMaterial({color:0x6f9cc4,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
 for(const x of[-1.24,1.24]){const p=new THREE.Mesh(new THREE.PlaneGeometry(6.4,.95),gl);p.rotation.y=Math.PI/2;p.position.set(x,2.42,-2.3);cab.add(p);}
 for(const x of[-.6,.6]){const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.02,3.6),new THREE.MeshBasicMaterial({color:0xfff0c8}));l.position.set(x,3.28,-2.6);cab.add(l);}
 }
const scr=document.createElement('canvas');scr.width=256;scr.height=160;const scrTex=new THREE.CanvasTexture(scr);
{const t=new THREE.Mesh(new THREE.PlaneGeometry(.46,.28),new THREE.MeshBasicMaterial({map:scrTex}));t.position.set(-.1,1.98,-4.86);t.rotation.set(-.15,.22,0);cab.add(t);
 const f=new THREE.Mesh(new THREE.BoxGeometry(.5,.32,.04),basic(0x0c0c10));f.position.set(-.1,1.98,-4.89);f.rotation.copy(t.rotation);cab.add(f);}
const lam=c=>new THREE.MeshLambertMaterial({color:c});
const clu=document.createElement('canvas');clu.width=256;clu.height=96;const cluTex=new THREE.CanvasTexture(clu);
{const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.195),new THREE.MeshBasicMaterial({map:cluTex}));m.position.set(.55,1.91,-4.83);m.rotation.x=-.25;cab.add(m);}
const wipers=[-.45,.55].map(x=>{const g=new THREE.Group(),a=new THREE.Mesh(new THREE.BoxGeometry(.025,.75,.015),basic(0x0b0b0f));a.position.y=.37;g.add(a);g.position.set(x,1.9,-5.42);g.rotation.z=1.45;cab.add(g);return g;});
const wheel=new THREE.Group();
wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.29,.042,14,48),lam(0x1b1c22)),new THREE.Mesh(new THREE.TorusGeometry(.29,.008,6,48),lam(0x8b93a5)));wheel.children[1].position.z=.04;
for(const a of[1.75,-1.75,0]){const sp=new THREE.Mesh(rounded(.075,.27,.04,.018),lam(0x454a58));sp.position.set(Math.sin(a)*.14,-Math.cos(a)*.14,0);sp.rotation.z=a;wheel.add(sp);}
{const hub=new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,.06,28),lam(0x2b2f3a));hub.rotation.x=Math.PI/2;wheel.add(hub);const lg=textPlane('TJ',.11,.07,'#2b2f3a','#5ad1ff');lg.position.z=.032;wheel.add(lg);}
const wheelBase=new THREE.Group();wheelBase.position.set(.55,1.86,-4.62);wheelBase.rotation.x=-.5;wheelBase.add(wheel);cab.add(wheelBase);
function limb(a,b,r1,r2,mat){const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,d.length(),8),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());cab.add(m);}
for(const k of[-1,1]){const V=(x,y,z)=>new THREE.Vector3(x,y,z),hand=V(.55+k*.265,1.91,-4.61),wrist=V(.55+k*.3,1.86,-4.5),elbow=V(.55+k*.43,1.62,-4.15);
 limb(wrist,hand,.035,.04,lam(0xb47a4c));limb(elbow,wrist,.07,.04,lam(0xb47a4c));limb(V(.55+k*.4,1.9,-3.7),elbow,.085,.075,lam(0x2455a4));
 const h=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),lam(0xb47a4c));h.position.copy(hand);h.scale.set(.85,1.15,.8);cab.add(h);
 for(let f=0;f<4;f++){const y=1.945-f*.026;limb(V(hand.x-k*.005,y,-4.62),V(hand.x-k*.048,y+.004,-4.655),.014,.011,lam(0xb47a4c));}
 limb(V(hand.x,1.925,-4.59),V(hand.x-k*.055,1.965,-4.6),.017,.012,lam(0xb47a4c));
 limb(V(.55+k*.29,1.867,-4.52),V(.55+k*.31,1.845,-4.46),.052,.052,lam(0xe9edf5));}

const beams=new THREE.Group();bus.add(beams);
for(const x of[-.8,.8]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,16),new THREE.MeshBasicMaterial({map:radial,color:0xffd690,transparent:true,opacity:.38,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.07,-13);beams.add(m);}

/* ---------- penumpang ---------- */
function person(sit){const b=Builder(),LG=[Builder(),Builder()],AR=[Builder(),Builder()],C=(r1,r2,h,n)=>new THREE.CylinderGeometry(r1,r2,h,n||10),O=(r,x,y,z)=>new THREE.SphereGeometry(r,14,10).scale(x||1,y||1,z||1);
  const shirt=pick(['#c94f4f','#3f74b5','#4d8c62','#7d5a96','#d98a3d','#e9e6df','#3c8c86','#2f3a56']),skin=pick(['#c68642','#e0ac69','#a9713f','#d99f70']),pant=pick(['#2b2f3d','#3b4a66','#4a4038','#22242a']),hair=pick(['#15100e','#2a1a12','#1b1b1f']),hy=sit?1.2:1.62,hip=sit?.45:.86,top=hip+.56;
  for(const x of[-.1,.1]){
    if(sit){b.geo(pant,C(.085,.075,.42).rotateX(Math.PI/2),x,hip,-.2).geo(pant,C(.07,.055,.42),x,.23,-.4);}
    else{LG[x<0?0:1].geo(pant,C(.088,.06,.8),0,-.4,0).geo('#1c1a1c',O(.085,.95,.6,1.6),0,-.8,-.04);}
    if(sit)b.geo('#1c1a1c',O(.085,.95,.6,1.6),x,.05,-.44);}
  b.geo(shirt,C(.19,.15,.5,14).scale(1,1,.68),0,hip+.27,0).geo(shirt,O(.19,1,.55,.68),0,hip+.52,0).geo(pant,O(.155,1,.7,.72),0,hip+.03,0);
  for(const x of[-.245,.245]){const q=sit?b:AR[x<0?0:1],ox=sit?0:x,oy=sit?0:top;q.geo(shirt,C(.06,.05,.3).rotateZ(x*.5),x-ox,top-.17-oy,0).geo(skin,C(.045,.035,.28).rotateX(sit?1.1:0),x*1.12-ox,top-.43-oy,sit?-.1:0).geo(skin,O(.045),x*1.14-ox,(sit?top-.5:top-.6)-oy,sit?-.23:0);}
  b.geo(skin,C(.055,.06,.1),0,top+.05,0).geo(skin,O(.135,.95,1.12,1),0,hy,0);
  for(const x of[-.045,.045])b.geo('#201714',O(.016),x,hy+.02,-.128);
  b.geo(skin,O(.022,1,1.2,1),0,hy-.02,-.135);
  if(rnd()<.3){const h=pick(['#b85c7a','#3d6e8f','#e4d8c8','#5b4a7a']);b.geo(h,O(.163,1,1.12,.95),0,hy+.03,.035).geo(h,C(.11,.2,.22,14),0,hy-.2,.03);}
  else{b.geo(hair,O(.147,1,.9,1),0,hy+.065,.028);if(rnd()<.4)b.geo(hair,O(.12,1,1.3,.6),0,hy-.06,.09);}
  if(!sit&&rnd()<.35)b.geo(pick(['#2a2a30','#7a4a2a','#1f5fa8']),O(.14,1,1.25,.7),0,hip+.3,.17);
  b.box(skin,.1,.1,.1,0,hy-.17,0);
  if(!sit&&Math.random()<.45)b.rbox(['#20242c','#7a3b2e','#2f5d50','#3a4a7a'][Math.random()*4|0],.3,.38,.16,0,top-.25,.19,.07);
  const m=b.mesh();if(!sit){const k=.92+Math.random()*.13;m.scale.set(k,k,k);const add=(B,x,y)=>{const o=B.mesh();o.position.set(x,y,0);m.add(o);return o;};
    m.userData={legs:[add(LG[0],-.1,.85),add(LG[1],.1,.85)],arms:[add(AR[0],-.245,top),add(AR[1],.245,top)],ph:Math.random()*6,px:0,pz:0};}
  return m;}
stops.forEach((st,i)=>{if(i===HALTE.length-1)return;const n=3+Math.floor(rnd()*6);
  for(let k=0;k<n;k++){const p=person();p.position.set(3.3+rnd()*.8,.9,-(st.s+(rnd()-.5)*20));p.rotation.y=-Math.PI/2;scene.add(p);st.waiting.push(p);}});

stops.forEach(st=>st.waiting.forEach((p,k)=>{p.position.set(3.85+(k%2)*.4,.9,-st.s+.5+k*1.25);p.rotation.y=Math.PI/2;}));
/* ---------- audio (Realistic Multi-Layer TransJakarta Bus Sound Engine) ---------- */
let ac,masterG,comp,eng,engSub,engMid,engFilt,engSubG,engG,engLfo,engLfoG,turboOsc,turboG,roadSrc,roadFilt,roadG,noiseBuf,muted=false;
let prevBrake=false,prevSpeed=0,prevGear=1,lastWipeSign=1,doorOpenSnd=false;

function makeNoiseBuffer(ctx,dur=2.0){
  const len=Math.floor(ctx.sampleRate*dur),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  let last=0;
  for(let i=0;i<len;i++){
    const w=Math.random()*2-1;
    last=(last+0.08*w)/1.08;
    d[i]=w*0.55+last*2.2;
  }
  return buf;
}

function initAudio(){
  if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return;}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=new A();
  noiseBuf=makeNoiseBuffer(ac,2.5);

  comp=ac.createDynamicsCompressor();
  comp.threshold.value=-18; comp.knee.value=16; comp.ratio.value=6; comp.attack.value=0.008; comp.release.value=0.18;
  masterG=ac.createGain(); masterG.gain.value=muted?0:0.9;
  comp.connect(masterG).connect(ac.destination);

  // Layer 1: Sub-bass diesel cylinder rumble
  engSub=ac.createOscillator(); engSub.type='triangle'; engSub.frequency.value=32;
  engSubG=ac.createGain(); engSubG.gain.value=0.0;
  const subF=ac.createBiquadFilter(); subF.type='lowpass'; subF.frequency.value=95;
  engSub.connect(subF).connect(engSubG).connect(comp); engSub.start();

  // Layer 2: Inline-6 diesel growl (detuned dual sawtooth + triangle)
  eng=ac.createOscillator(); eng.type='sawtooth'; eng.frequency.value=52;
  engMid=ac.createOscillator(); engMid.type='sawtooth'; engMid.frequency.value=52.6;
  engFilt=ac.createBiquadFilter(); engFilt.type='lowpass'; engFilt.frequency.value=180; engFilt.Q.value=2.4;
  engG=ac.createGain(); engG.gain.value=0.0;
  eng.connect(engFilt); engMid.connect(engFilt);
  engFilt.connect(engG).connect(comp);
  eng.start(); engMid.start();

  // Diesel firing pulse LFO (gives authentic dug-dug-dug idle thump)
  engLfo=ac.createOscillator(); engLfo.type='sine'; engLfo.frequency.value=13.5;
  engLfoG=ac.createGain(); engLfoG.gain.value=0.04;
  engLfo.connect(engLfoG).connect(engG.gain); engLfo.start();

  // Layer 3: Turbocharger spool whistle
  turboOsc=ac.createOscillator(); turboOsc.type='sine'; turboOsc.frequency.value=980;
  turboG=ac.createGain(); turboG.gain.value=0.0;
  turboOsc.connect(turboG).connect(comp); turboOsc.start();

  // Layer 4: Continuous road tire rumble & wind hum
  roadSrc=ac.createBufferSource(); roadSrc.buffer=noiseBuf; roadSrc.loop=true;
  roadFilt=ac.createBiquadFilter(); roadFilt.type='bandpass'; roadFilt.frequency.value=180; roadFilt.Q.value=0.7;
  roadG=ac.createGain(); roadG.gain.value=0.0;
  roadSrc.connect(roadFilt).connect(roadG).connect(comp); roadSrc.start();
}

function playNoiseBurst(freq,Q,dur,vol,type='bandpass',delay=0,dropTo=0){
  if(!ac||muted||!noiseBuf)return;
  const t=ac.currentTime+delay;
  const src=ac.createBufferSource(); src.buffer=noiseBuf;
  const f=ac.createBiquadFilter(); f.type=type; f.frequency.setValueAtTime(freq,t); f.Q.value=Q;
  if(dropTo>0) f.frequency.exponentialRampToValueAtTime(dropTo,t+dur);
  const g=ac.createGain(); g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(vol,t+0.015);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f).connect(g).connect(comp);
  src.start(t); src.stop(t+dur+0.03);
}

function beep(freq,dur,type='sine',vol=.12,delay=0){
  if(!ac||muted)return;
  const t=ac.currentTime+delay;
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(vol,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(comp); o.start(t); o.stop(t+dur+0.02);
}

// Authentic warm bell chime (TransJakarta Ding-Dong-Ding)
function bellNote(freq,dur,vol=0.14,delay=0){
  beep(freq,dur,'sine',vol,delay);
  beep(freq*2,dur*0.6,'sine',vol*0.28,delay);
  beep(freq*3,dur*0.3,'triangle',vol*0.1,delay);
}
function playTjChime(){bellNote(659.25,0.55,0.13,0);bellNote(523.25,0.75,0.14,0.22);bellNote(783.99,0.9,0.11,0.46);}

// Realistic dual-tone pneumatic bus AIR HORN
function horn(){
  if(!ac||muted)return;
  const t=ac.currentTime, dur=0.72;
  const freqs=[311.13,392.00,466.16]; // deep resonant brassy air-horn chord
  const hf=ac.createBiquadFilter(); hf.type='lowpass'; hf.frequency.setValueAtTime(1450,t);
  const hg=ac.createGain(); hg.gain.setValueAtTime(0.0001,t);
  hg.gain.linearRampToValueAtTime(0.24,t+0.035);
  hg.gain.setValueAtTime(0.22,t+dur-0.12);
  hg.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  hf.connect(hg).connect(comp);
  freqs.forEach((f,i)=>{
    const o=ac.createOscillator(); o.type=i===1?'sawtooth':'square';
    o.frequency.setValueAtTime(f*0.97,t);
    o.frequency.exponentialRampToValueAtTime(f,t+0.045);
    const og=ac.createGain(); og.gain.value=i===1?0.42:0.28;
    o.connect(og).connect(hf); o.start(t); o.stop(t+dur+0.05);
  });
  playNoiseBurst(1600,1.2,0.18,0.06,'highpass',0); // air valve hiss
}

// Pneumatic Air Brake Release ("psssshhhh!")
function playAirBrake(intensity=1){
  playNoiseBurst(2400,0.9,0.38+intensity*0.28,0.11*intensity,'bandpass',0,850);
  playNoiseBurst(4200,0.7,0.28,0.055*intensity,'highpass',0.02);
}

// Pneumatic Folding Door Open/Close + Safety Beep
function playDoorOpen(){
  playNoiseBurst(1900,1.1,0.52,0.13,'bandpass',0,700);
  playNoiseBurst(620,2.2,0.25,0.09,'lowpass',0.05);
  beep(125,0.12,'triangle',0.12,0.36);
}
function playDoorClose(){
  beep(880,0.09,'sine',0.07,0); beep(880,0.09,'sine',0.07,0.18); beep(880,0.09,'sine',0.07,0.36);
  playNoiseBurst(1800,1.0,0.48,0.12,'bandpass',0.42,650);
  beep(95,0.11,'triangle',0.15,0.82); // rubber door thud
}

// Realistic Heavy Metal + Body Crash Impact
function playCrashSfx(){
  playNoiseBurst(420,0.6,0.55,0.38,'lowpass',0,80);
  playNoiseBurst(2100,1.5,0.32,0.22,'bandpass',0.01,600);
  beep(72,0.38,'triangle',0.32,0);
  beep(190,0.22,'sawtooth',0.14,0.02);
}

// Crisp dashboard switch click & rubber wiper swish
function playSwitch(){beep(980,0.028,'triangle',0.07,0);beep(520,0.022,'sine',0.05,0.018);}
function playWiperSwish(){playNoiseBurst(1200,1.6,0.18,0.032,'bandpass',0,620);}

/* ---------- pengumuman halte dari rekaman pemain ---------- */
/* [mulai Indonesia, mulai Inggris, selesai] detik, sesuai slide video */
const CUE=[[2.3,34.8,63.4],[65.4,76.5,87.1],[87.3,98.4,109.5],[109.8,120.9,131.4],[131.6,142.7,153.7],[153.9,165,176],[176.5,187.6,198],[198.3,209.4,219.7],[220,231,241.2],[241.4,253,264.4],[265.8,276.9,287.4],[287.8,298.9,309.3],[309.6,320.7,331.4],[331.6,342.6,352.1],[353.6,364.8,375.2],[375.4,386.5,397],[397.4,408.5,418.9],[419.3,430.4,441],[441.3,463,482]];
let lang='both';try{lang=localStorage.getItem('tj_bahasa')||'both';}catch(e){}
let paI=0,voHold=false;
const VO=new Audio('vo.mp3');
let voEnd=0,voT=0,voBusy=false,kkDue=false,kkHold=false;
/* melodi Kicir-Kicir setelah pengumuman halte selesai */
const KK=new Audio('kk.mp3');
function stopVoice(){clearTimeout(voT);voBusy=kkDue=kkHold=false;VO.pause();KK.pause();}
function annDone(){if(!kkDue)return;kkDue=false;VO.pause();if(muted){voBusy=false;return;}KK.muted=false;KK.currentTime=0;KK.play().catch(()=>{voBusy=false;});}
KK.onended=()=>{voBusy=false;};
function playCue(k){stopVoice();voBusy=kkDue=true;paI=k;VO.muted=false;const [s,en,e]=CUE[k];voEnd=lang==='id'?en-.8:e;VO.currentTime=lang==='en'?en:s;VO.play().catch(()=>{});}
function paUI(){
  {const w=$('wipe').getBoundingClientRect(),b=$('rev');b.style.display=S.run&&w.width?'block':'none';b.style.left=(w.left-w.width-10)+'px';b.style.top=w.top+'px';b.style.width=b.style.height=w.width+'px';b.setAttribute('aria-pressed',!!S.rev);}
  if(S.paused&&!VO.paused){VO.pause();voHold=true;}else if(!S.paused&&voHold){voHold=false;if(!muted)VO.play().catch(()=>{});}
  if(S.paused&&!KK.paused&&!KK.muted){KK.pause();kkHold=true;}else if(!S.paused&&kkHold){kkHold=false;if(!muted)KK.play().catch(()=>{});}
  const on=S.run&&!VO.paused&&!VO.muted;$('pa').classList.toggle('on',on);if(!on)return;
  const [s,en,e]=CUE[paI],t=VO.currentTime,E=t>=en-.1,a=lang==='en'?en:s;
  $('palang').textContent=E?'EN':'ID';const txt=(E?'Bus stop: ':'Halte: ')+HALTE[paI];if($('patxt').textContent!==txt)$('patxt').textContent=txt;
  $('pabar').style.width=Math.min(100,Math.max(0,(t-a)/(voEnd-a)*100))+'%';}
VO.ontimeupdate=()=>{if(!VO.muted&&VO.currentTime>=voEnd)annDone();};
VO.onended=()=>{if(!VO.muted)annDone();};
function say(i){
  if(muted)return;
  if(voBusy&&i===paI)return; /* pengumuman halte yang sama masih jalan: jangan diulang */
  stopVoice();voBusy=true;paI=i;playTjChime();
  KK.muted=true;KK.play().then(()=>{if(KK.muted)KK.pause();}).catch(()=>{});
  /* buka kunci audio saat tap, lalu putar setelah bel */
  VO.muted=true;VO.play().then(()=>{if(VO.muted)VO.pause();}).catch(()=>{});
  voT=setTimeout(()=>{VO.muted=false;if(!muted)playCue(i);},900);
}
function updateEngineAudio(dt){
  if(!ac||!eng)return;
  const active=!muted && S.run;
  if(masterG) masterG.gain.setTargetAtTime(muted?0:0.9,ac.currentTime,0.04);
  if(!active){
    engG.gain.setTargetAtTime(0,ac.currentTime,0.08);
    engSubG.gain.setTargetAtTime(0,ac.currentTime,0.08);
    turboG.gain.setTargetAtTime(0,ac.currentTime,0.08);
    roadG.gain.setTargetAtTime(0,ac.currentTime,0.08);
    return;
  }
  const kmh=Math.abs(S.v*3.6);
  // Automatic 4-speed transmission RPM curve
  const gear=kmh<15?1:kmh<32?2:kmh<50?3:4;
  if(gear>prevGear && key.G){
    // Subtle shift puff when upshifting under throttle
    playNoiseBurst(1500,1.3,0.16,0.045,'bandpass',0,800);
  }
  prevGear=gear;
  const gearBase=[0,0,15,32,50][gear];
  const gearSpan=[1,16,18,19,26][gear];
  const rpmNorm=Math.min(1,Math.max(0,(kmh-gearBase)/gearSpan));

  const baseFreq=38+rpmNorm*44+(key.G?7:0)+(gear-1)*3;
  const tNow=ac.currentTime;
  eng.frequency.setTargetAtTime(baseFreq,tNow,0.06);
  engMid.frequency.setTargetAtTime(baseFreq*1.014,tNow,0.06);
  engSub.frequency.setTargetAtTime(baseFreq*0.52,tNow,0.06);
  engFilt.frequency.setTargetAtTime(140+rpmNorm*290+(key.G?160:0),tNow,0.08);
  engLfo.frequency.setTargetAtTime(11.5+rpmNorm*22,tNow,0.08);

  const load=key.G?1.0:0.42;
  engG.gain.setTargetAtTime(0.055+load*0.055+rpmNorm*0.025,tNow,0.07);
  engSubG.gain.setTargetAtTime(0.08+load*0.07,tNow,0.07);

  // Turbo whistle when accelerating
  const turboLv=(key.G && kmh>8)?Math.min(0.028,(rpmNorm*0.024)):0.0;
  turboOsc.frequency.setTargetAtTime(860+rpmNorm*1250+gear*90,tNow,0.12);
  turboG.gain.setTargetAtTime(turboLv,tNow,0.12);

  // Road tire rumble proportional to speed
  roadFilt.frequency.setTargetAtTime(120+kmh*4.8,tNow,0.1);
  roadG.gain.setTargetAtTime(Math.min(0.11,kmh*0.0018),tNow,0.1);

  // Trigger air-brake hiss when releasing brake or coming to a stop
  if((!key.B && prevBrake && prevSpeed>2.5)||(prevSpeed>0.6 && S.v<0.15)){
    playAirBrake(Math.min(1.1,0.55+prevSpeed/18));
  }
  prevBrake=!!key.B;
  prevSpeed=S.v;

  // Trigger subtle wiper rubber swish
  if(S.wipe){
    const ws=Math.sin(S.wipeT*3)>=0?1:-1;
    if(ws!==lastWipeSign){lastWipeSign=ws;playWiperSwish();}
  }

  // Trigger pneumatic door sounds
  const dOpenNow=S.doors>0.05;
  if(dOpenNow && !doorOpenSnd) playDoorOpen();
  if(!dOpenNow && doorOpenSnd) playDoorClose();
  doorOpenSnd=dOpenNow;
}

/* ---------- state ---------- */
const S={run:false,s:START,x:0,v:0,steer:0,score:0,money:0,comfort:100,pax:0,served:0,next:0,doors:0,boarding:null,time:0,cam:1,hits:0,lamp:true,wipe:false,wipeT:0,menuT:0,paused:false,crash:0,walkers:[]};
const key={L:0,R:0,G:0,B:0};
let msgT=0;
function msg(t,c='#fff',d=2.6){const e=$('msg'),[a,...r]=t.split('\n');e.innerHTML='';const h=document.createElement('b');h.textContent=a;e.append(h);if(r.length){const u=document.createElement('u');u.textContent=r.join(' ');e.append(u);}$('msg').style.opacity=1;msgT=d;}
function add(n){S.score=Math.max(0,S.score+n);}

function door(){
  if(!S.run||S.boarding)return;
  if(Math.abs(S.v)>.3){msg('Berhenti dulu sebelum buka pintu!','#ffb4b4');return;}
  const st=stops[S.next]; if(!st)return;
  const d=Math.abs(S.s-st.s);
  if(d>9){msg('Belum pas di halte. Sejajarkan dengan garis hijau.','#ffd166');return;}
  if(S.x<.25){msg('Kurang merapat! Geser ke KANAN ke arah halte.','#ffd166');return;}
  const last=S.next===HALTE.length-1;
  const off=last?S.pax:Math.min(S.pax,Math.floor(S.pax*(.2+Math.random()*.3)));
  const on=st.waiting.length;
  const gap=Math.max(0,Math.round((1.95-(S.x+1.25))*100));
  const q=d<2&&gap<30?'SEMPURNA':d<5&&gap<90?'BAGUS':'CUKUP';
  const pts=q==='SEMPURNA'?200:q==='BAGUS'?130:70;
  add(pts);
  S.boarding={t:0,st,off,on,dur:2.4+(on+off)*.22,offDone:0,onDone:0,q,pts};
  playTjChime();
  msg(`MERAPAT ${q}! +${pts}\nCelah ${gap} cm · Selisih henti ${d.toFixed(1)} m`,'#8cffb0',3.5);
}
function updateBoarding(dt){
  const b=S.boarding;if(!b)return;S.doors=Math.min(1,S.doors+dt*2);
  if(!b.go){b.go=1;const dz=[4.24,9.01],edge=S.x+.55,door=j=>-S.s+dz[j],gate=j=>-b.st.s+dz[j];
    for(let k=0;k<b.off;k++){const j=k%2,p=person();p.position.set(edge,.9,door(j));p.visible=false;scene.add(p);S.pax--;
      S.walkers.push({p,delay:.8+Math.floor(k/2)*.75,off:true,path:[[2.35,door(j)],[2.35,gate(j)],[3.15,gate(j)],[3.15,gate(j)-2.5-k*.35]]});}
    const t0=b.off?2.6+Math.floor(b.off/2)*.75:.8,q=b.st.waiting.splice(0).sort((m,n)=>m.position.z-n.position.z);
    q.forEach((p,k)=>{const j=k<Math.ceil(q.length/2)?0:1,n=j?k-Math.ceil(q.length/2):k;
      S.walkers.push({p,delay:t0+n*.7,off:false,path:[[3.45,p.position.z],[3.45,gate(j)],[2.35,gate(j)],[2.35,door(j)],[edge,door(j)]]});});}
  b.t+=dt;
  if(b.t>1.5&&!S.walkers.length){
    S.boarding=null;b.st.done=true;b.st.mark.visible=false;S.served++;S.next++;
    beep(500,.5,'sine',.15);
    if(S.next>=HALTE.length){finish();return;}
    msg('Pintu ditutup. Halte berikutnya: '+stops[S.next].name,'#fff',3);
    say(S.next);
  }
}
function updateWalkers(dt){
  for(let i=S.walkers.length-1;i>=0;i--){const w=S.walkers[i],p=w.p;
    if(w.delay>0){w.delay-=dt;continue;}p.visible=true;
    let step=dt*2.6;
    while(step>0&&w.path.length){const [x,z]=w.path[0],dx=x-p.position.x,dz=z-p.position.z,L=Math.hypot(dx,dz);
      if(L>.01)p.rotation.y=Math.atan2(-dx,-dz);
      if(L<=step){p.position.x=x;p.position.z=z;step-=L;w.path.shift();}else{p.position.x+=dx/L*step;p.position.z+=dz/L*step;step=0;}}
    if(!w.path.length){scene.remove(p);p.traverse(o=>o.geometry&&o.geometry.dispose());S.walkers.splice(i,1);if(!w.off){S.pax++;S.money+=3500;}}}
}
function crash(t){S.hits++;S.v*=.15;S.comfort=Math.max(0,S.comfort-18);add(-150);S.crash=1.2;playCrashSfx();msg(t+' −150','#ff8080');if(navigator.vibrate)navigator.vibrate(200);}

function update(dt){
  if(!S.run||S.paused)return;
  S.time+=dt;
  const locked=!!S.boarding;
  if(!locked&&S.doors>0)S.doors=Math.max(0,S.doors-dt*2);
  let acc=0;
  if(!locked&&S.doors===0&&key.G)acc=S.v<16.7?2.9:0;
  S.bk=key.B?Math.min(1,(S.bk||0)+dt*.8):0;
  if(S.rev&&!locked&&S.doors===0&&key.G)acc=S.v>-3?-1.6:0;
  if(key.B)acc=S.v>0?-(2.2+3.8*S.bk):S.v<0?2.2+3.8*S.bk:0;
  if(!key.G&&!key.B)acc=S.v>0?-.45:S.v<0?.45:0;
  const pv=S.v;S.v+=acc*dt;
  if((pv>0&&S.v<0)||(pv<0&&S.v>0)||(!S.rev&&pv>=0&&S.v<0)||(S.rev&&pv<=0&&S.v>0))S.v=0;
  if(S.bk>=1&&pv>13){S.comfort=Math.max(0,S.comfort-dt*7);if(Math.random()<dt*2)msg('Rem mendadak, penumpang oleng!','#ffd166',1.2);}
  const want=(key.R?1:0)-(key.L?1:0)||drag.val;
  S.steer+=(want-S.steer)*Math.min(1,dt*7);
  const oldS=S.s; S.s=Math.max(-5,S.s+S.v*dt);
  S.x+=S.steer*Math.min(2.6,S.v*.5)*dt;
  S.x=Math.max(-.7,Math.min(.65,S.x));

  for(const l of lights){
    l.t+=dt;l.state=lightState(l.t);
    const i=l.state==='r'?0:l.state==='y'?1:2;
    l.lamps.forEach((o,j)=>o.m.material.color.setHex(j===i?o.c:0x333333));
    if(!l.passed&&oldS+5.5<l.s&&S.s+5.5>=l.s){l.passed=true;if(l.state==='r'){add(-250);S.comfort=Math.max(0,S.comfort-5);msg('MENEROBOS LAMPU MERAH! −250','#ff6060');beep(1200,.6,'square',.1);}else{add(50);msg('Lewat lampu dengan tertib +50','#8cffb0',1.6);}}
  }
  const st=stops[S.next];
  if(st&&!S.boarding&&S.s>st.s+60){st.done=true;st.mark.visible=false;add(-300);msg('Halte '+st.name+' terlewat! −300','#ff8080',3);S.next++;if(S.next>=HALTE.length){finish();return;}say(S.next);}
  if(st&&S.run&&!S.boarding&&S.next>0&&!stops[S.next].near&&stops[S.next].s-S.s<=100&&stops[S.next].s-S.s>15){stops[S.next].near=true;say(S.next);}
  if(S.s>END+30){finish();return;}

  for(const t of traffic){
    let v=t.v;
    if(!t.opp){for(const l of lights)if(l.state!=='g'&&l.s-t.s>2&&l.s-t.s<10)v=0;
      if(Math.abs(t.x-S.x)<2.1&&S.s-t.s>5&&S.s-t.s<14)v=Math.min(v,S.v);}
    t.s+=(t.opp?-v:v)*dt;
    const rel=t.s-S.s;
    if(rel<-60){t.s=S.s+190+Math.random()*60;t.cool=0;}
    if(rel>260){t.s=S.s-50;if(Math.abs(t.x-S.x)<2.5)t.s=S.s+230;}
    t.m.position.set(t.x,0,-t.s);
    t.cool-=dt;
    if(!t.opp&&t.cool<=0&&Math.abs(t.x-S.x)<2&&Math.abs(t.s-S.s)<7.6){t.cool=4;crash('Tabrakan di luar jalur!');t.s=S.s+(t.s>S.s?22:-25);}
  }
  const it=intruder;
  if(!it.on){if(false&&S.v>5&&(!st||st.s-S.s>100)&&S.s<END-120){it.on=true;it.out=false;it.x=0;it.s=S.s+55;it.v=4+Math.random()*3;it.m.visible=true;msg('Ada motor nyelonong di busway! Tekan KLAKSON','#ffd166');}}
  else{
    it.s+=it.v*dt; if(it.out)it.x=Math.max(-4.2,it.x-dt*3.2);
    it.m.position.set(it.x,0,-it.s);
    if(!it.hit&&Math.abs(it.x-S.x)<1.6&&it.s-S.s<6.2&&it.s-S.s>-5){it.hit=true;crash('Menyenggol motor!');it.s=S.s+30;it.out=true;}
    if(it.s<S.s-25||it.s>S.s+130){it.on=false;it.hit=false;it.m.visible=false;it.next=14+Math.random()*18;}
  }
  updateBoarding(dt);updateWalkers(dt);
  S.crash=Math.max(0,S.crash-dt);
}

function doHorn(){if(!S.run)return;horn();const it=intruder;if(it.on&&!it.out&&it.s-S.s>0&&it.s-S.s<45){it.out=true;add(60);msg('Motornya minggir +60','#8cffb0',1.8);}}
function toggleCam(){S.cam=(S.cam+1)%4;Object.assign(orb,CAMS[S.cam]||{});}

/* ---------- tampilan ---------- */
const CAMS={0:{y:0,p:.24,d:15},2:{y:-1.15,p:.3,d:15},3:{y:3.14,p:.12,d:14}},orb={y:0,p:.24,d:15};
{const el=$('c');let id=null,px=0,py=0;
 el.addEventListener('pointerdown',e=>{if(S.cam===1)return;id=e.pointerId;px=e.clientX;py=e.clientY;el.setPointerCapture(id);});
 el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;orb.y-=(e.clientX-px)*.008;orb.p=Math.max(.05,Math.min(1.3,orb.p+(e.clientY-py)*.005));px=e.clientX;py=e.clientY;});
 for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{id=null;});}
function view(dt){
  const z=-S.s;
  bus.position.set(S.x,0,z+5.5); // S.s = posisi moncong bus
  bus.position.z=z+5.5;
  bus.rotation.y=-S.steer*Math.min(1,S.v/6)*.07;
  for(const d of doors){d.l.position.z=-.31-S.doors*.5;d.r.position.z=.31+S.doors*.5;}
  doors.forEach(d=>d.l.parent.visible=false);wheel.rotation.z=-S.steer*2.1;
  S.roll=(S.roll||0)-(S.run&&!S.paused?S.v*dt/.48:0);
  for(const w of window._wheels){w.rotation.x=S.roll;w.rotation.y=w.userData.front?-S.steer*.55:0;}
  const inside=S.cam===1;
  ext.visible=!inside;cab.visible=inside;
  const shake=S.crash>0?(Math.random()-.5)*S.crash*.2:0;
  if(inside){const bob=Math.sin(S.time*11)*Math.min(S.v,15)*.0006;camera.position.set(S.x+.55+shake-S.steer*.03,2.46+bob,z+1.78);camera.lookAt(S.x+.25+S.steer*1.2,1.72,z-18);}
  else{const c=Math.cos(orb.p)*orb.d,cz=z+5.5;camera.position.set(S.x+Math.sin(orb.y)*c+shake,1.6+Math.sin(orb.p)*orb.d,cz+Math.cos(orb.y)*c);camera.lookAt(S.x,1.6,cz);}
  for(const st of stops)if(st.gates){const o=Math.abs(st.s-S.s)<12?S.doors:0;for(const q of st.gates)q.p.position.z=q.z+q.k*o*.82;}
  grit.position.z=-(Math.round(S.s/64)*64)-90;grounds.forEach(m=>m.position.z=grit.position.z);
  marks.forEach((m,i)=>{m.position.z=-((Math.floor((S.s-20)/45)+i)*45+22);m.visible=!stops.some(q=>Math.abs(q.s+m.position.z)<20);});
  beams.visible=S.lamp;
  S.wipeT+=(S.wipe||Math.abs(Math.sin(S.wipeT*3))>.05)?dt:0;
  wipers.forEach(w=>w.rotation.z=1.45-Math.abs(Math.sin(S.wipeT*3))*2.3);
  if(!S.run&&S.time===0){S.menuT+=dt;const a=-2.45+Math.sin(S.menuT*.25)*.25;ext.visible=true;cab.visible=false;camera.position.set(S.x+Math.sin(a)*13,3.4,z+4+Math.cos(a)*13);const k=camera.aspect>1?4.2:0;camera.lookAt(S.x+.76*k,1.8,z+4-.65*k);}
  for(const c of chunks){const r=c.userData.s-S.s;c.visible=r>-90&&r<300;}
  for(const s of stops){const r=s.s-S.s;s.g.visible=r>-70&&r<280;for(const p of s.waiting)p.visible=s.g.visible;}
  updateEngineAudio(dt);
}
function hud(dt){
  hud2();
  $('score').textContent=S.score;$('pax').textContent=S.pax;$('hits').textContent=S.hits;$('nth').textContent=Math.min(S.next+1,HALTE.length)+' / '+HALTE.length;$('money').textContent='Rp'+S.money.toLocaleString('id-ID');$('comfort').textContent=Math.round(S.comfort)+'%';
  const st=stops[S.next];
  if(st){const d=st.s-S.s;$('next').textContent=st.name;$('dist').textContent=Math.abs(d)<2?'PAS!':Math.round(d)+' m';}
  const l=lights.find(l=>!l.passed&&l.s-S.s<90&&l.s>S.s);
  $('lamp').style.display=l?'block':'none';
  if(l){$('lamp').textContent='Lampu '+({g:'HIJAU',y:'KUNING',r:'MERAH'})[l.state]+' · '+Math.max(0,Math.round(l.s-S.s))+' m';$('lamp').style.background=({g:'#14853c',y:'#a67c00',r:'#c02222'})[l.state];}
  $('door').classList.toggle('ready',!!st&&!S.boarding&&S.v<.3&&Math.abs(st.s-S.s)<9&&S.x>=.25);
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0;}
}
function finish(){
  if(!S.run)return;S.run=false;
  const stars=S.served>=15&&S.comfort>=80?3:S.served>=11&&S.comfort>=50?2:1;
  let best=0;try{best=+localStorage.getItem('tj_best')||0;if(S.score>best)localStorage.setItem('tj_best',S.score);}catch(e){}
  $('title').textContent='Perjalanan selesai '+'★'.repeat(stars)+'☆'.repeat(3-stars);
  $('info').innerHTML=`Halte dilayani: <b>${S.served}/${HALTE.length}</b><br>Skor: <b>${S.score}</b>${S.score>best?' (rekor baru!)':' · rekor '+best}<br>Pendapatan tiket: <b>Rp${S.money.toLocaleString('id-ID')}</b><br>Kenyamanan: <b>${Math.round(S.comfort)}%</b>`;
  $('start').textContent='Main lagi';$('start').onclick=()=>location.reload();$('menu').style.display='flex';document.body.classList.add('m');
}

const lg=()=>document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));
document.querySelectorAll('#lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;try{localStorage.setItem('tj_bahasa',lang);}catch(e){}lg();});lg();
$('pa').onclick=stopVoice;
/* ---------- input ---------- */
$('start').onclick=()=>{initAudio();if(ac)ac.resume();$('menu').style.display='none';S.run=true;document.body.classList.remove('m');msg('Buka pintu di Blok M untuk menaikkan penumpang','#8cffb0',5);say(0);};
for(const [id,k] of [['gas','G'],['rem','B']]){
  const el=$(id),set=v=>e=>{e.preventDefault();key[k]=v;el.classList.toggle('on',!!v);};
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);set(1)(e);});
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>el.addEventListener(n,set(0)));
}
const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();fn();});
const drag={val:0,id:null,a:0,ang:0};
{const w=$('sw'),img=$('swi'),ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI;};
 const show=()=>{img.style.transform=`rotate(${drag.ang}deg)`;drag.val=drag.ang/110;};
 w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);drag.id=e.pointerId;drag.a=ang(e);});
 w.addEventListener('pointermove',e=>{if(e.pointerId!==drag.id)return;const a=ang(e);let d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;drag.a=a;drag.ang=Math.max(-110,Math.min(110,drag.ang+d));show();});
 const up=()=>{drag.id=null;};['pointerup','pointercancel','lostpointercapture'].forEach(n=>w.addEventListener(n,up));
 setInterval(()=>{if(drag.id===null&&drag.ang){drag.ang*=.8;if(Math.abs(drag.ang)<1)drag.ang=0;show();}},30);}
tap('pause',()=>{if(!S.run)return;S.paused=!S.paused;$('pause').classList.toggle('act',S.paused);if(S.paused)msg('Permainan dijeda','#fff',1e9);else msg('Lanjut!','#fff',1);});
tap('door',door);
function toggleRev(){if(!S.run||S.paused)return;if(Math.abs(S.v)>.3){msg('Berhenti dulu untuk ganti gigi','#ffb4b4',2);return;}
  initAudio();playSwitch();S.v=0;S.rev=!S.rev;msg(S.rev?'Gigi mundur: tekan GAS untuk mundur':'Gigi maju','#ffd54a',2);}
tap('rev',toggleRev);addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat)toggleRev();});
tap('lampbtn',()=>{initAudio();playSwitch();S.lamp=!S.lamp;$('lampbtn').classList.toggle('act',S.lamp);});
tap('wipe',()=>{initAudio();playSwitch();S.wipe=!S.wipe;$('wipe').classList.toggle('act',S.wipe);});tap('horn',doHorn);tap('cam',toggleCam);
tap('mute',()=>{muted=!muted;$('mute').classList.toggle('off',muted);if(muted)stopVoice();});
const MAP={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'G',KeyW:'G',ArrowDown:'B',KeyS:'B'};
addEventListener('keydown',e=>{if(MAP[e.code]){key[MAP[e.code]]=1;e.preventDefault();}if(e.repeat)return;if(e.code==='Space'){if(!S.paused)door();e.preventDefault();}if(e.code==='KeyH')doHorn();if(e.code==='KeyC')toggleCam();});
addEventListener('keyup',e=>{if(MAP[e.code])key[MAP[e.code]]=0;});
addEventListener('blur',()=>{key.L=key.R=key.G=key.B=0;drag.id=null;});
addEventListener('contextmenu',e=>e.preventDefault());


{let b=0;try{b=+localStorage.getItem('tj_best')||0;}catch(e){}
$('best').textContent=b+' PTS';$('lv').textContent=1+Math.floor(b/1000);
const T={depo:['Koridor 1','Blok M → Kota · 19 halte<br>Berhenti di garis hijau, merapat ke kanan, lalu buka pintu.'],
rank:['Papan Peringkat','Rekor di perangkat ini: <b>'+b+' PTS</b>'],
ctl:['Kontrol','Putar setir, injak gas dan rem. Tombol kamera: 4 sudut pandang.<br>Keyboard: panah/WASD, Spasi pintu, H klakson, C kamera.'],
set:['Pengaturan','Ketuk di sini untuk menyalakan/mematikan suara.'],
about:['Tentang','Patuhi lampu merah dan berhenti mulus di halte.']};
let cur='depo';
document.querySelectorAll('#menu nav button').forEach(n=>n.onclick=()=>{cur=n.dataset.t;document.querySelectorAll('#menu nav button').forEach(x=>x.classList.toggle('on',x===n));$('title').textContent=T[cur][0];$('info').innerHTML=T[cur][1];});
$('box').onclick=()=>{if(cur!=='set')return;muted=!muted;$('info').textContent=muted?'Suara: MATI':'Suara: NYALA';};}

/* ---------- panel: speedometer, peta, layar, parkir ---------- */
const ga=$('gauge').getContext('2d'), mp=$('map').getContext('2d'), sg=scr.getContext('2d'), cg=clu.getContext('2d');let hudN=0;
$('prog').innerHTML=HALTE.map(()=>'<i></i>').join('');
function dial(g,x,y,r,val,label){g.lineWidth=5;g.strokeStyle='#1d3358';g.beginPath();g.arc(x,y,r,Math.PI*.75,Math.PI*2.25);g.stroke();g.strokeStyle='#35c5ff';g.beginPath();g.arc(x,y,r,Math.PI*.75,Math.PI*(.75+1.5*val));g.stroke();
  const a=Math.PI*(.75+1.5*val);g.lineWidth=3;g.strokeStyle='#ff6a3d';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*(r-7),y+Math.sin(a)*(r-7));g.stroke();g.fillStyle='#9fb6da';g.font='11px sans-serif';g.textAlign='center';g.fillText(label,x,y+r*.75);}
function hud2(){
  if(hudN++%3)return;
  const kmh=Math.round(Math.abs(S.v)*3.6), gear=S.rev?'R':Math.abs(S.v)<.2?'N':kmh<15?1:kmh<28?2:kmh<44?3:4;
  const rpm=Math.abs(S.v)<.2?.22:Math.min(.95,.3+((kmh%15)/15)*.45+(key.G?.12:0));
  const G=ga;G.clearRect(0,0,200,200);
  const bg=G.createRadialGradient(100,100,20,100,100,98);bg.addColorStop(0,'#1c2b4d');bg.addColorStop(1,'#090f20');G.fillStyle=bg;G.beginPath();G.arc(100,100,97,0,7);G.fill();
  G.lineWidth=3;G.strokeStyle='#3d5f9a';G.stroke();
  const A=v=>Math.PI*.75+Math.PI*1.5*v;
  G.lineCap='round';G.lineWidth=8;G.strokeStyle='#1d2c4c';G.beginPath();G.arc(100,100,84,A(0),A(1));G.stroke();
  G.strokeStyle='#ff4d5e';G.beginPath();G.arc(100,100,84,A(.82),A(1));G.stroke();
  G.strokeStyle='#38c8ff';G.beginPath();G.arc(100,100,84,A(0),A(Math.min(1,kmh/80)+.001));G.stroke();
  G.textAlign='center';G.textBaseline='middle';G.font='bold 12px sans-serif';G.fillStyle='#b9c9ea';
  for(let v=0;v<=80;v+=20){const a=A(v/80);G.fillText(v,100+Math.cos(a)*66,100+Math.sin(a)*66);}
  G.lineWidth=5;G.strokeStyle='#ff8a2a';const a=A(Math.min(1,kmh/80));G.beginPath();G.moveTo(100+Math.cos(a)*70,100+Math.sin(a)*70);G.lineTo(100+Math.cos(a)*92,100+Math.sin(a)*92);G.stroke();
  G.fillStyle='#fff';G.font='800 46px sans-serif';G.fillText(kmh,100,100);G.font='600 11px sans-serif';G.fillStyle='#8fa6cf';G.fillText('KM/H',100,128);
  G.fillStyle=gear==='N'?'#1e7a4c':'#8a6a10';G.beginPath();G.roundRect?G.roundRect(84,150,32,30,8):G.rect(84,150,32,30);G.fill();G.fillStyle='#fff';G.font='800 20px sans-serif';G.fillText(gear,100,166);
  // panel instrumen di dasbor
  cg.fillStyle='#070b16';cg.fillRect(0,0,256,96);cg.textBaseline='alphabetic';dial(cg,52,50,38,rpm,'RPM');dial(cg,204,50,38,Math.min(1,kmh/80),'KM/H');
  cg.textAlign='center';cg.fillStyle=gear==='N'?'#5dff9a':'#ffd54a';cg.font='800 40px sans-serif';cg.fillText(gear,128,58);
  cg.fillStyle=S.doors>0?'#ff5252':'#27405f';cg.fillRect(104,72,20,8);cg.fillStyle=S.lamp?'#5dff9a':'#27405f';cg.fillRect(132,72,20,8);cluTex.needsUpdate=true;
  // peta berputar mengikuti setir
  mp.save();mp.fillStyle='#0b1730';mp.fillRect(0,0,120,120);mp.translate(60,80);mp.rotate(-S.steer*.25);
  mp.fillStyle='#16284a';for(let k=-4;k<5;k++){const y=((S.s*.14)%26)+k*26;mp.fillRect(-58,y,38,18);mp.fillRect(20,y,38,18);}
  mp.strokeStyle='#2a3d63';mp.lineWidth=16;mp.beginPath();mp.moveTo(0,-110);mp.lineTo(0,70);mp.stroke();mp.strokeStyle='#35c5ff';mp.lineWidth=4;mp.stroke();
  const Y=q=>-(q-S.s)*.14;
  stops.forEach(st=>{const y=Y(st.s);if(y>-100&&y<50){mp.fillStyle=st.done?'#6b7890':'#ffd54a';mp.beginPath();mp.arc(0,y,6,0,7);mp.fill();mp.strokeStyle='#0b1730';mp.lineWidth=2;mp.stroke();}});
  lights.forEach(l=>{const y=Y(l.s);if(y>-90&&y<40){mp.fillStyle={g:'#2ee06a',y:'#ffc400',r:'#ff3b3b'}[l.state];mp.fillRect(8,y-4,8,8);}});
  mp.fillStyle='#fff';mp.beginPath();mp.moveTo(S.x*2,-10);mp.lineTo(8+S.x*2,10);mp.lineTo(S.x*2,5);mp.lineTo(-8+S.x*2,10);mp.fill();mp.restore();
  mp.fillStyle='#fff';mp.font='bold 13px sans-serif';mp.fillText('U',106,16);
  // layar rute
  const st=stops[Math.min(S.next,stops.length-1)];
  sg.textBaseline='alphabetic';sg.fillStyle='#08142c';sg.fillRect(0,0,256,160);sg.fillStyle='#1456a8';sg.fillRect(0,0,256,34);
  sg.textAlign='center';sg.fillStyle='#fff';sg.font='bold 19px sans-serif';sg.fillText('KORIDOR 1',128,23);
  sg.font='bold 24px sans-serif';sg.fillStyle='#ffd54a';sg.fillText(st.name,128,72,244);
  sg.fillStyle='#fff';sg.font='18px sans-serif';sg.fillText(Math.max(0,Math.round(st.s-S.s))+' m · '+S.pax+' penumpang',128,106,244);
  sg.fillStyle=S.doors>0?'#ff6b6b':'#5dff9a';sg.fillText(S.doors>0?'PINTU TERBUKA':'PINTU TERTUTUP',128,140);scrTex.needsUpdate=true;
  // jam, progres, bantuan merapat
  const t=Math.floor(S.time),now=new Date();$('clock').textContent=String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+'  '+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  [...$('prog').children].forEach((e,i)=>e.className=i<S.next?'ok':i===S.next?'now':'');
  $('cbar').style.width=S.comfort+'%';
  const d=st.s-S.s, show=S.run&&d<35&&d>-10&&S.next<stops.length;
  $('park').style.display=show?'block':'none';
  if(show){const gap=Math.max(0,Math.round((1.95-(S.x+1.25))*100));$('pd').textContent=d.toFixed(1)+' m';$('pg').textContent=gap+' cm';
    $('bd').style.width=Math.max(4,100-Math.abs(d)*3)+'%';$('bg').style.width=Math.max(4,100-gap/3)+'%';
    $('bd').style.background=Math.abs(d)<2?'#2ee06a':Math.abs(d)<9?'#ffc400':'#ff5252';$('bg').style.background=gap<30?'#2ee06a':gap<150?'#ffc400':'#ff5252';}
}
const mirrorCam=new THREE.PerspectiveCamera(36,1.3,.3,120);
const mRT=new THREE.WebGLRenderTarget(480,360);mRT.texture.encoding=THREE.sRGBEncoding;mRT.texture.repeat.x=-1;mRT.texture.offset.x=1;
const mScene=new THREE.Scene(),mOrtho=new THREE.OrthographicCamera(-1,1,1,-1,0,1),mQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:mRT.texture,toneMapped:false,depthTest:false,fog:false}));mScene.add(mQuad);
function mirror(){
  const el=$('mirror');el.style.display=S.cam===1&&S.run?'block':'none';if(el.style.display==='none')return;
  const r=el.getBoundingClientRect();
  mirrorCam.aspect=r.width/r.height;mirrorCam.near=.2;mirrorCam.far=400;mirrorCam.fov=r.width<r.height?58:42;mirrorCam.updateProjectionMatrix();
  mirrorCam.position.set(S.x+1.6,2.3,-S.s+.2);mirrorCam.lookAt(S.x+.7,1.5,-S.s+10);
  ext.visible=true;cab.visible=false;
  const B=window._body,hid=(window._int||[]).filter(o=>o.visible);hid.forEach(o=>o.visible=false);
  
  renderer.setRenderTarget(mRT);renderer.render(scene,mirrorCam);renderer.setRenderTarget(null);
  if(B){B.m.map=B.m.emissiveMap=B.glass;}hid.forEach(o=>o.visible=true);ext.visible=false;cab.visible=true;
  renderer.setScissorTest(true);renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height);renderer.setScissor(r.left,innerHeight-r.bottom,r.width,r.height);
  renderer.render(mScene,mOrtho);renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);
}
/* ---------- animasi tambahan ---------- */
const peds=[];for(let i=0;i<16;i++){const p=person();const d=i%2?1:-1;p.position.set(-13-(i%4)*.8,.2,-(i*13));p.rotation.y=d>0?Math.PI:0;scene.add(p);peds.push({p,d,v:.8+Math.random()*.7});}
function walkAnim(p,dt,t){const u=p.userData;if(!u.legs)return;
  const sp=Math.hypot(p.position.x-u.px,p.position.z-u.pz)/Math.max(dt,.001);u.px=p.position.x;u.pz=p.position.z;
  const mv=sp>.15&&sp<8;if(mv)u.ph+=dt*sp*4.2;
  const a=mv?Math.sin(u.ph)*.6:0,idle=Math.sin(t*1.6+u.ph)*.05;
  u.legs[0].rotation.x=a;u.legs[1].rotation.x=-a;u.arms[0].rotation.x=-a*.8+idle;u.arms[1].rotation.x=a*.8-idle;
  p.rotation.z=mv?Math.sin(u.ph)*.025:idle*.3;p.scale.y=p.scale.x*(1+(mv?Math.abs(Math.cos(u.ph))*.018:idle*.12));}
const RN=700,rp=new Float32Array(RN*6),rg=new THREE.BufferGeometry();
for(let i=0;i<RN;i++){const x=Math.random()*40-20,y=Math.random()*16,z=Math.random()*50-40;rp.set([x,y,z,x+.04,y+.55,z],i*6);}
rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xbfd4ff,transparent:true,opacity:0,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
const birds=[];{const wm=new THREE.MeshBasicMaterial({color:0x241a2c,side:THREE.DoubleSide});
  for(let i=0;i<7;i++){const g=new THREE.Group(),w=[-1,1].map(k=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.2,k*1.1,0,.15,0,0,.25],3));const m=new THREE.Mesh(q,wm);g.add(m);return m;});scene.add(g);birds.push({g,w,i});}}
let lt=0,pv0=0,pitch=0,pv=0;
function life(dt){const t=lt+=dt;
  for(const q of peds){q.p.position.z+=q.d*q.v*dt;const r=-q.p.position.z-S.s;if(r<-30)q.p.position.z-=200;else if(r>175)q.p.position.z+=200;walkAnim(q.p,dt,t);}
  for(const st of stops)if(st.g.visible)for(const p of st.waiting)walkAnim(p,dt,t);
  for(const w of S.walkers)walkAnim(w.p,dt,t);
  /* hujan datang dan pergi tiap ~70 detik */
  rain.material.opacity=Math.max(0,Math.min(.42,Math.sin(t*.09-1.2)*1.2));rain.visible=rain.material.opacity>.01;
  if(rain.visible){for(let i=0;i<RN;i++){const k=i*6;let y=rp[k+1]-dt*17;if(y<0)y+=16;rp[k+1]=y;rp[k+4]=y+.55;}rg.attributes.position.needsUpdate=true;rain.position.set(S.x,0,-S.s);}
  for(const b of birds){const a=t*.12+b.i*.35;b.g.position.set(Math.sin(a)*26+b.i*1.5,19+Math.sin(a*3+b.i)*1.5+(b.i%3),-S.s-70+Math.cos(a)*18);b.g.rotation.y=a+Math.PI/2;
    const f=Math.sin(t*8+b.i*2)*.6;b.w[0].rotation.z=-f;b.w[1].rotation.z=f;}
  /* suspensi: bus menukik saat rem, miring saat belok */
  const acc=dt>0?(S.v-pv0)/dt:0;pv0=S.v;
  pv+=((Math.max(-6,Math.min(4,acc))*.0022-pitch)*60-pv*7)*dt;pitch+=pv*dt;
  ext.rotation.x=pitch;ext.rotation.z+=(S.steer*Math.min(1,S.v/8)*.022-ext.rotation.z)*Math.min(1,dt*5);
  ext.position.y=Math.sin(t*(S.v>1?13:27))*(S.v>1?.008:.003);
}
/* ---------- suasana: siang, senja, malam ---------- */
let lampGlowLevel=.5;
const hemi=scene.children.find(o=>o.isHemisphereLight),rays=[];scene.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===0xffca8e)rays.push(o);});
const duskSky=skyDome.material.map;
/* langit dengan awan fraktal */
const NZ=(()=>{const a=new Float32Array(65536);let k=12345;for(let i=0;i<65536;i++)a[i]=(k=(k*16807)%2147483647)/2147483647;
  const v=(x,y,w)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),t=fy*fy*(3-2*fy),at=(i,j)=>a[((j&255)<<8)|(((i%w)+w)%w&255)];
    return(at(xi,yi)*(1-u)+at(xi+1,yi)*u)*(1-t)+(at(xi,yi+1)*(1-u)+at(xi+1,yi+1)*u)*t;};
  return(x,y)=>{let s=0,m=.5,f=1;for(let o=0;o<5;o++){s+=m*v(x*8*f,y*8*f,8*f);f*=2;m*=.5;}return s;};})();
function sky(o){const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,H);
  o.grad.forEach(a=>gr.addColorStop(a[0],a[1]));g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(o.stars){g.fillStyle='#fff';let k=9;const r=()=>(k=(k*16807)%2147483647)/2147483647;for(let i=0;i<600;i++){g.globalAlpha=r();g.fillRect(r()*W,r()*230,1.4,1.4);}g.globalAlpha=1;}
  const sx=o.sun[0],sy=o.sun[1],sg=g.createRadialGradient(sx,sy,2,sx,sy,o.halo);sg.addColorStop(0,o.sunC);sg.addColorStop(.06,o.sunC);sg.addColorStop(.09,o.glow);sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(0,0,W,H);
  const img=g.getImageData(0,0,W,H),d=img.data,L=o.light,D=o.dark;
  for(let y=0;y<H*.52;y++){const v=y/H,fade=Math.min(1,(.52-v)*9),persp=1/(.62-v);
    for(let x=0;x<W;x++){const u=x/W,n=NZ(u,v*1.7+persp*.04),c=Math.max(0,Math.min(1,(n-o.cover)*3.4))*fade;if(!c)continue;
      const lit=Math.max(0,Math.min(1,.5+(n-NZ(u,v*1.7+persp*.04+.035))*5)),i=(y*W+x)*4,a=c*o.alpha;
      for(let q=0;q<3;q++)d[i+q]=d[i+q]*(1-a)+(D[q]+(L[q]-D[q])*lit)*a;}}
  g.putImageData(img,0,0);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;return t;}
const TIMES={
  siang:{sky:sky({grad:[[0,'#2b6cc0'],[.3,'#6ba6e0'],[.48,'#cfe4f4'],[.56,'#c4d6e2'],[1,'#8a9aa6']],sun:[760,110],halo:190,sunC:'rgba(255,255,245,1)',glow:'rgba(255,248,220,.55)',cover:.5,alpha:.92,light:[255,255,255],dark:[168,184,204]}),fog:0xbfd4e4,hs:0xdcecff,hg:0x6e665a,h:.62,sun:0xfff0d6,s:1.5,r:.18,x:.84,env:.75,win:0,lamp:0},
  senja:{sky:sky({grad:[[0,'#27315f'],[.26,'#6a5a8c'],[.42,'#d9808a'],[.5,'#ffc07a'],[.56,'#a9707a'],[1,'#35283a']],sun:[520,238],halo:260,sunC:'rgba(255,246,210,1)',glow:'rgba(255,170,100,.75)',cover:.47,alpha:.88,light:[255,178,128],dark:[82,62,96]}),fog:0x9a6e74,hs:0xb894ac,hg:0x2e2228,h:.66,sun:0xffac66,s:1.4,r:.4,x:.9,env:.85,win:.75,lamp:.5},
  malam:{sky:sky({grad:[[0,'#040918'],[.34,'#0f1b3e'],[.5,'#33375e'],[.56,'#1c1f36'],[1,'#0a0c16']],stars:true,sun:[300,120],halo:80,sunC:'rgba(238,240,255,1)',glow:'rgba(150,170,230,.3)',cover:.56,alpha:.6,light:[74,82,126],dark:[14,18,38]}),fog:0x171f3c,hs:0x4a5c94,hg:0x16141e,h:.6,sun:0x8ea6e0,s:.42,r:.35,x:.98,env:.5,win:1.15,lamp:.7}};
const pmrem=new THREE.PMREMGenerator(renderer);for(const k in TIMES)TIMES[k].envTex=pmrem.fromEquirectangular(TIMES[k].sky).texture;
function setTime(n){const t=TIMES[n]||TIMES.senja;if(!TIMES[n])n='senja';
  if(window._wet)window._wet.visible=n==='malam';skyDome.material.map=t.sky;skyDome.material.needsUpdate=true;scene.fog.color.setHex(t.fog);scene.background.setHex(t.fog);
  hemi.color.setHex(t.hs);hemi.groundColor.setHex(t.hg);hemi.intensity=t.h;sun.color.setHex(t.sun);sun.intensity=t.s;rimLight.intensity=t.r;renderer.toneMappingExposure=t.x;
  rays.forEach(o=>o.visible=false);
  scene.environment=t.envTex;facadeKinds.forEach(m=>{m.emissiveIntensity=t.win;});
  for(const k in glows){const red=+k===0xff3020;glows[k].opacity=red?Math.max(.12,t.lamp*.55):t.lamp*.6;}
  lampGlowLevel=t.lamp;
  document.querySelectorAll('#time button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===n));
  try{localStorage.setItem('tj_waktu',n);}catch(e){}}
document.querySelectorAll('#time button').forEach(b=>b.onclick=()=>setTime(b.dataset.t));
{let n='senja';try{n=localStorage.getItem('tj_waktu')||n;}catch(e){}setTime(n);}
/* ---------- realisme: bayangan, cat mengilap, aspal, semak ---------- */
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;scene.add(sun.target);
const shiny=new Map();
function gloss(o){const f=m=>{if(!m.isMeshLambertMaterial||m===leafMat||m===barkMat)return m;let n=shiny.get(m);if(!n){n=new THREE.MeshStandardMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,emissive:m.emissive,emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity*.6,transparent:m.transparent,opacity:m.opacity,side:m.side,alphaTest:m.alphaTest,roughness:.3,metalness:.22,envMapIntensity:.85});shiny.set(m,n);}return n;};
  o.traverse(q=>{if(q.isMesh&&!q.isInstancedMesh)q.material=Array.isArray(q.material)?q.material.map(f):f(q.material);});}
let shT=9,glossed=false,sN=0,sT=0;
function shadows(){scene.traverse(o=>{if(!o.isMesh||o.userData.sh)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
  if(m.isMeshBasicMaterial||m.isShaderMaterial||m.transparent&&m.opacity<.9)return;o.userData.sh=1;o.receiveShadow=true;
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.castShadow=o.geometry.boundingSphere.radius<90;m.needsUpdate=true;});}
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(let i=0;i<5200;i++){const v=Math.random()<.5?0:235;g.fillStyle=`rgba(${v},${v},${v},${.1+Math.random()*.3})`;g.fillRect(Math.random()*256,Math.random()*256,1.6,1.6);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,50);t.anisotropy=4;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(28,200),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.y=.035;scene.add(m);return m;})();
const NB=60,bush=new THREE.InstancedMesh(crownGeo,leafMat,NB),pot=new THREE.InstancedMesh(new THREE.BoxGeometry(.7,.35,1.5),new THREE.MeshLambertMaterial({color:0x9a958c}),NB),mt=new THREE.Object3D();
bush.frustumCulled=pot.frustumCulled=false;bush.userData.sh=1;scene.add(bush,pot);let bushAt=1e9;
function placeBush(){const base=Math.floor(S.s/6);if(base===bushAt)return;bushAt=base;
  for(let i=0;i<NB;i++){const k=base-6+i,z=-k*6;mt.position.set(-11.8,.37,z);mt.scale.set(1,1,1);mt.updateMatrix();pot.setMatrixAt(i,mt.matrix);
    mt.position.y=.75;const s=.27+((k*37)%7+7)%7*.018;mt.rotation.set(0,k*2.4,0);mt.scale.set(s,s,s*1.35);mt.updateMatrix();bush.setMatrixAt(i,mt.matrix);}
  bush.instanceMatrix.needsUpdate=pot.instanceMatrix.needsUpdate=true;}
const sunDir=new THREE.Vector3();
function realism(dt){
  if(!glossed&&window._body){glossed=true;traffic.forEach(t=>gloss(t.m));gloss(ext);window._body.m=shiny.get(window._body.m)||window._body.m;}
  if((shT+=dt)>1){shT=0;shadows();}
  if(S.run&&!S.paused&&sun.castShadow){sN++;sT+=dt;if(sN>=90){if(sT/sN>.042)sun.castShadow=false;sN=sT=0;}}
  placeBush();grain.position.z=-Math.round(S.s/4)*4-70;
  const n=skyDome.material.map===duskSky;sunDir.set(-18,n?17:30,n?-20:-10);
  sun.target.position.set(S.x,0,-S.s-14);sun.position.copy(sun.target.position).add(sunDir);}
/* kabin: plastik dan logam memantulkan cahaya lingkungan */
{const map=new Map();for(const o of[cab,wheelBase])o.traverse(q=>{if(!q.isMesh||!q.material.isMeshLambertMaterial&&q.material!==vmat)return;let m=map.get(q.material);
  if(!m){m=new THREE.MeshStandardMaterial({color:q.material.color,vertexColors:q.material.vertexColors,roughness:.48,metalness:.12,envMapIntensity:.55});map.set(q.material,m);}q.material=m;});}
/* ---------- pintu asli bisa terbuka + interior ---------- */
const DZ=[-1.26,3.51],uOpen={value:0},leaves=[],riders=[];let fitted=false;
function fitBus(){const B=window._body,src=[];ext.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(ext.matrixWorld).invert();
  ext.traverse(o=>{if(o.isMesh&&o.visible&&o.material===B.m)src.push(o);});if(!src.length)return false;
  src.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);src.length=1;
  const rect=(z0,z1)=>'(vD.z>'+z0.toFixed(3)+'&&vD.z<'+z1.toFixed(3)+')';
  const patch=(mat,mesh,test)=>{const M={value:new THREE.Matrix4().multiplyMatrices(inv,mesh.matrixWorld)};
    mat.onBeforeCompile=s=>{s.uniforms.uM=M;s.uniforms.uOpen=uOpen;
      s.vertexShader='uniform mat4 uM;varying vec3 vD;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=(uM*vec4(transformed,1.)).xyz;');
      s.fragmentShader='uniform float uOpen;varying vec3 vD;\n'+s.fragmentShader.replace('void main() {','void main() {\n'+test);};
    mat.customProgramCacheKey=()=>test;mat.needsUpdate=true;};
  const Y='vD.x>.95&&vD.y>.38&&vD.y<2.82';
  for(const o of src){
    DZ.forEach(c=>[-1,1].forEach(side=>{const mat=B.m.clone();mat.side=THREE.DoubleSide;const l=o.clone(false);l.material=mat;l.visible=false;o.parent.add(l);
      patch(mat,o,'if(!('+Y+'&&'+rect(c+(side<0?-.585:0),c+(side<0?0:.585))+'))discard;');l.userData.sh=1;
      const q=new THREE.Quaternion();o.parent.getWorldQuaternion(q);const sc=o.parent.getWorldScale(new THREE.Vector3()),eq=new THREE.Quaternion();ext.getWorldQuaternion(eq);q.premultiply(eq.invert()).invert();
      leaves.push({l,p:l.position.clone(),side,q,sc,mat});}));
    patch(B.m,o,'if(uOpen>.01&&'+Y+'&&('+DZ.map(c=>rect(c-.585,c+.585)).join('||')+'))discard;');}
  /* interior */
  const b=Builder(),F='#565c66',SE='#1f5fbf',P='#f4c20d';
  b.box(F,2.08,.08,10.5,0,.86,0).box('#d9dde3',2.2,.06,10.2,0,3.12,0).box('#fffbe8',.18,.03,9,-.55,3.08,0).box('#fffbe8',.18,.03,9,.55,3.08,0).box('#2a2f3a',1.9,.45,.4,0,1.25,-5.15);
  const seats=[];for(const z of[-3.6,-2.7,.0,.9,1.8,4.7])seats.push([.72,z]);for(let z=-3.6;z<=4.8;z+=.93)seats.push([-.72,z]);
  for(const [x,z]of seats)b.rbox(SE,.56,.12,.5,x,1.35,z,.05).rbox(SE,.56,.7,.1,x,1.73,z+.27,.05).box('#9aa1ac',.08,.45,.08,x,1.1,z);
  for(const z of DZ)for(const d of[-.66,.66])b.box(P,.05,2.2,.05,.9,1.98,z+d);
  b.box(P,.04,.04,8.6,-.45,2.72,0).box(P,.04,.04,8.6,.45,2.72,0);
  const room=b.mesh();room.material=room.material.clone();room.material.emissive.setHex(0x2a2a2e);room.userData.sh=1;ext.add(room);
  const sit=(x,z,y)=>{const p=person(true);p.position.set(x,y,z);p.material=p.material.clone();p.material.emissive.setHex(0x222224);p.userData.sh=1;ext.add(p);return p;};
  seats.forEach(([x,z],i)=>riders[(i*7)%seats.length]=sit(x,z,.93));
  sit(.55,-4.45,.93);
  return true;}
function busAnim(){
  if(!fitted){if(!window._body||!glossed)return;fitted=fitBus();if(!fitted)return;}
  const k=S.doors;uOpen.value=k;
  for(const d of leaves){d.l.visible=k>.01;d.mat.map=d.mat.emissiveMap=window._body.m.map;
    d.l.position.copy(d.p).add(new THREE.Vector3(.09*Math.min(1,k*3),0,d.side*.56*k).applyQuaternion(d.q).divide(d.sc));}
  riders.forEach((p,i)=>p.visible=i<S.pax);}
let last=performance.now(),fN=0,fT=0,low=false;
function loop(now){const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;
  if(S.run&&!low){fN++;fT+=Math.min(raw,.2);if(fN>=90){if(fT/fN>1/38){low=true;renderer.setPixelRatio(1);resize();}fN=fT=0;}}update(dt);view(dt);if(!S.paused)life(dt);paUI();intruder.m.visible=intruder.on;busAnim();realism(dt);
  const B=S.boarding,bd=$('board');bd.style.display=B?'block':'none';if(B){const a=S.walkers.filter(w=>w.off).length,n=S.walkers.length-a;bd.textContent=B.st.name+': turun '+(B.off-a)+'/'+B.off+', naik '+(B.on-n)+'/'+B.on;}hud(dt);if(window._acFans){const tF=performance.now()*0.008;window._acFans.forEach((b,i)=>b.rotation.y=tF*(i%2?1.2:-1.1));}if(typeof intruder!=='undefined'&&intruder.m)intruder.m.visible=intruder.on;if(!S.run){const ot=performance.now()*0.00022;camera.position.set(-9.4+Math.sin(ot*0.9)*1.6,3.45+Math.sin(ot*0.6)*0.45,-START-11.8+Math.cos(ot*0.9)*1.8);camera.lookAt(0,1.75,-START+0.5);}if(skyDome)skyDome.position.set(camera.position.x,0,camera.position.z);renderer.render(scene,camera);mirror();requestAnimationFrame(loop);}
requestAnimationFrame(loop);
window.__tj={S,key,stops,door,toggleCam};