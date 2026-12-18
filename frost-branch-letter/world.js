/* Original procedural crystalline botanical sculpture. Three.js/WebGL, no external CDN. */
window.FrostWorld = (() => {
'use strict';
const T=window.THREE, canvas=document.getElementById('world'), card=document.getElementById('card');
if(!T)return null;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});}catch(e){return null}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;renderer.setClearColor(0xf4f1eb,0);
try{
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,70);
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let seed=811;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const range=(a,b)=>a+(b-a)*rand(),lerp=(a,b,t)=>a+(b-a)*t;
function environment(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;let g=c.getContext('2d');
 let sky=g.createLinearGradient(0,0,0,512);sky.addColorStop(0,'#fafaff');sky.addColorStop(.4,'#dfdcd2');sky.addColorStop(.55,'#9d9890');sky.addColorStop(.75,'#554a42');sky.addColorStop(1,'#eeeae1');g.fillStyle=sky;g.fillRect(0,0,1024,512);
 for(let j=0;j<9;j++){let x=(j*137+37)%1024;g.fillStyle=j%3===0?'#27252d':j%3===1?'#fffefa':'#b9c9d0';g.fillRect(x,70+(j%2)*80,30+j%4*21,325-(j%3)*40)}
 g.fillStyle='#fff9e5';g.fillRect(80,35,170,150);g.fillStyle='#ffffff';g.fillRect(670,15,225,160);
 const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;
 const pmrem=new T.PMREMGenerator(renderer);let map=pmrem.fromEquirectangular(tex).texture;tex.dispose();pmrem.dispose();return map;
}
scene.environment=environment();
scene.add(new T.HemisphereLight(0xffffff,0x9d8d73,1.6));
const light=new T.DirectionalLight(0xfff8e8,2.2);light.position.set(-4,7,5);scene.add(light);
const rim=new T.DirectionalLight(0xc6e2ff,1.35);rim.position.set(5,3,-5);scene.add(rim);
const warm=new T.DirectionalLight(0xffc67b,.6);warm.position.set(2,1,4);scene.add(warm);
const mat=(color,props={})=>new T.MeshPhysicalMaterial({color,roughness:.15,metalness:.3,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.1,flatShading:true,...props});
const glass=mat(0xffffff,{vertexColors:true,metalness:.25,roughness:.09,transmission:.48,thickness:.45,ior:1.5,iridescence:.55,iridescenceIOR:1.36,iridescenceThicknessRange:[95,300],side:T.DoubleSide});
const darkGlass=mat(0x555954,{vertexColors:true,metalness:.26,roughness:.19,clearcoat:1,envMapIntensity:.62,side:T.DoubleSide});
const jewel=mat(0xeee9dd,{metalness:.24,roughness:.065,transmission:.45,thickness:.3,ior:1.52,iridescence:.45});
const silver=mat(0xdad8d1,{metalness:.78,roughness:.13});
const gold=mat(0xc2a16d,{metalness:.7,roughness:.23});
const pale=mat(0xdac7a6,{metalness:.06,roughness:.52,clearcoat:.1});
const white=mat(0xf2e8d4,{metalness:.04,roughness:.48,clearcoat:.1});
const roof=mat(0xb3966b,{metalness:.31,roughness:.29});
const lightMat=new T.MeshStandardMaterial({color:0xffedaf,emissive:0xffbc44,emissiveIntensity:.18,roughness:.25});
const berryMat=mat(0x9f1e16,{metalness:.04,roughness:.105,transmission:.12,thickness:.5,ior:1.46,clearcoat:1,envMapIntensity:1.4});
const green=mat(0x5f6556,{metalness:.36,roughness:.31});
function mesh(geo,m,parent,p){const o=new T.Mesh(geo,m);if(p)o.position.copy(p);parent.add(o);return o}
function rod(a,b,r,m,parent,r2=r){const d=b.clone().sub(a);const o=mesh(new T.CylinderGeometry(r2,r,d.length(),6),m,parent,a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());return o}
function line(points,r,m,parent){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(9,points.length*3),r,5,false),m,parent)}
function planeShadow(parent,size=4.4,opacity=.24){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'rgba(67,56,45,.65)');gr.addColorStop(.38,'rgba(94,83,65,.36)');gr.addColorStop(1,'rgba(94,83,65,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);const o=mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity,depthWrite:false}),parent);o.rotation.x=-Math.PI/2;o.position.y=-.015;return o}
function ring(parent,r,c=gold,y=0){let m=mesh(new T.TorusGeometry(r,.008,6,96),c,parent,v3(0,y,0));m.rotation.x=Math.PI/2;return m}
function arr(){return {p:[],c:[]}}
const leafFaces=[[0,1,6],[1,2,6],[2,3,6],[3,4,6],[4,5,6],[5,0,6],[0,7,1],[1,7,2],[2,7,3],[3,7,4],[4,7,5],[5,7,0]];
const crystalColors=[0xc7d6d6,0xf5ece0,0xfdf9f5,0xa6b7b9,0xe6ebeb,0xc7bdac,0xe6d6b6,0xe3edf0];
const smokyColors=[0x2f3737,0x49504c,0x555b50,0x888d81,0x313d3a,0x80786b];
function prism(buf,start,dir,len,width,thick,col){
 const a=dir.clone().normalize(),b=v3().crossVectors(a,v3(0,1,0));if(b.lengthSq()<.01)b.crossVectors(a,v3(1,0,0));b.normalize();
 const n=v3().crossVectors(b,a).normalize();
 const local=[[0,0,0],[.22,-.45,0],[.56,-.56,0],[1,0,0],[.64,.53,0],[.24,.31,0],[.48,0,.5],[.43,0,-.42]];
 const ps=local.map(([x,y,z])=>start.clone().addScaledVector(a,x*len).addScaledVector(b,y*width).addScaledVector(n,z*thick));
 let base=new T.Color(col);
 leafFaces.forEach((face,i)=>{let tint=base.clone().multiplyScalar(range(.75,1.13));for(let j of face){let p=ps[j];buf.p.push(p.x,p.y,p.z);buf.c.push(tint.r,tint.g,tint.b)}})
}
function bake(buf,material,parent){if(!buf.p.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));geo.computeVertexNormals();return mesh(geo,material,parent)}
function bough(parent,y,angle,len, density=1,twist=0){
 const group=new T.Group();group.position.y=y;group.rotation.y=angle;group.rotation.z=twist;parent.add(group);
 const pts=[v3(),v3(len*.23,-len*.015,0),v3(len*.52,-len*.11,.05),v3(len*.79,-len*.17,.065),v3(len,-len*.22,.10)];
 line(pts,Math.max(.012,len*.014),silver,group);const curve=new T.CatmullRomCurve3(pts),clear=arr(),smoke=arr(),jewels=arr();
 const n=Math.max(5,Math.round(len*7*density)),stems=[];
 for(let j=0;j<n;j++){
  let t=.13+j/(n-1)*.87,p=curve.getPoint(t);let scale=1.05-t*.49;
  for(let side of [-1,1]){
   const length=range(.24,.52)*scale*Math.min(1.35,len),tip=p.clone().add(v3(length*.56,range(-.18,.02),side*length*.85));
   if(j%2===0){let twig=rod(p,tip,.008,silver,group,.003);stems.push(twig);}
   for(let k=0;k<3;k++){
    let pos=p.clone().lerp(tip,.16+k*.23);
    let a=v3(range(.45,.9),range(-.61,.23),side*range(.35,1)).normalize();
    let isSmoke=rand()<.37, palette=isSmoke?smokyColors:crystalColors;
    let l=range(.29,.66)*scale*Math.min(1.16,len),w=l*range(.31,.58);
    prism(isSmoke?smoke:clear,pos,a,l,w,w*.54,palette[Math.floor(rand()*palette.length)]);
    if(rand()<.38)prism(clear,pos,v3(a.x*.8,a.y+.38,a.z*.5),l*.7,w*.45,w*.28,0xeae5d7);
   }
  }
  for(let k=0;k<2;k++)prism(clear,p,v3(1,range(-.22,.35),range(-.4,.4)),range(.22,.44)*scale,.10,.08,0xfaf9f4);
 }
 for(let j=0;j<4;j++){
  const p=curve.getPoint(range(.25,.96));if(rand()<.53){prism(jewels,p,v3(.4,-1,range(-.2,.2)),range(.12,.38),.065,.047,0xe9d6ad)}
 }
 // Merge static twig meshes within each moving branch to limit mobile draw calls.
 const verts=[];for(const twig of stems){twig.updateMatrix();let ge=twig.geometry.index?twig.geometry.toNonIndexed():twig.geometry;const a=ge.attributes.position;for(let j=0;j<a.count;j++){let p=v3(a.getX(j),a.getY(j),a.getZ(j)).applyMatrix4(twig.matrix);verts.push(p.x,p.y,p.z)}group.remove(twig);if(ge!==twig.geometry)ge.dispose();twig.geometry.dispose()}if(verts.length){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();mesh(g,silver,group)}
 bake(smoke,darkGlass,group);if(jewels.p.length){clear.p.push(...jewels.p);clear.c.push(...jewels.c)}bake(clear,glass,group);
 return {group,tip:curve.getPoint(.93),length:len,rest:twist};
}
function berry(parent,p,r=.16){let g=new T.Group();g.position.copy(p);parent.add(g);
 const geo=new T.SphereGeometry(r,28,20);let a=geo.attributes.position;
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);let f=1+.06*Math.cos(Math.atan2(z,x)*5)*Math.abs(y/r);a.setXYZ(i,x*f,y*.96,z*f)}geo.computeVertexNormals();
 const ball=mesh(geo,berryMat,g);ball.rotation.z=.12;rod(v3(0,r*.85,0),v3(.04,r*1.28,.025),.014,gold,g);
 const buf=arr();prism(buf,v3(.02,r*1.1,0),v3(1,.25,.1),r*.9,.09,.027,0x69735b);bake(buf,green,g);
 const star=mesh(new T.OctahedronGeometry(r*.3),new T.MeshBasicMaterial({color:0xffedab}),g,v3(0,0,r*.89));star.scale.set(.4,1,.22);
 return g;
}
const tree=new T.Group();scene.add(tree);
planeShadow(tree,5.3,.44);ring(tree,1.45,gold,.008);ring(tree,1.64,silver,.009);ring(tree,1.86,gold,.01);
const trunk=new T.Group();tree.add(trunk);
line([v3(0,0,0),v3(.045,1.2,.02),v3(-.07,2.5,-.02),v3(.02,3.7,.06),v3(0,5.3,0)],.071,silver,trunk);
line([v3(.04,0,.025),v3(.07,2,.05),v3(-.08,3.5,.06),v3(.01,5.3,.01)],.026,gold,trunk);
const branches=[];let activeBranch=null,fruitMesh=null;
for(let tier=0;tier<8;tier++){
 let y=.82+tier*.595, length=1.85-Math.pow(tier/7,.92)*1.42, count=tier<3?6:tier<6?5:4;
 for(let k=0;k<count;k++){
  let a=k*Math.PI*2/count+tier*.58+range(-.14,.14);
  if(tier===3&&k===2)a=-.80;
  let b=bough(trunk,y+range(-.14,.14),a,length*range(.79,1.12),1,range(-.11,.25));b.tier=tier; b.index=k;branches.push(b);
  if(tier===3&&k===2){activeBranch=b;fruitMesh=berry(b.group,b.tip.clone().add(v3(.045,.09,.06)),.19);}
  else if(tier<6&&rand()<.21)berry(b.group,b.tip.clone().multiplyScalar(.76).add(v3(0,-.06,.06)),range(.065,.105));
 }
}
// Batch the fixed boughs by tier/material while keeping the touched branch independent.
const tierGroups=[];
function mergeTier(items,tier){
 const batch=new Map(),pivot=.82+tier*.595,g=new T.Group();g.position.y=pivot;trunk.add(g);
 trunk.updateMatrixWorld(true);const inv=trunk.matrixWorld.clone().invert();
 for(const entry of items){entry.group.traverse(o=>{if(!o.isMesh)return;let mat=o.material;if(Array.isArray(mat))return;let a=batch.get(mat);if(!a){a={p:[],c:[]};batch.set(mat,a)}
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry,pos=geo.attributes.position,colors=geo.attributes.color,transform=inv.clone().multiply(o.matrixWorld);
   for(let j=0;j<pos.count;j++){let p=v3(pos.getX(j),pos.getY(j),pos.getZ(j)).applyMatrix4(transform);a.p.push(p.x,p.y-pivot,p.z);if(colors)a.c.push(colors.getX(j),colors.getY(j),colors.getZ(j));else a.c.push(1,1,1)}
   if(geo!==o.geometry)geo.dispose();
 });trunk.remove(entry.group)}
 for(let [mat,a] of batch){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));if(mat.vertexColors)geo.setAttribute('color',new T.Float32BufferAttribute(a.c,3));geo.computeVertexNormals();mesh(geo,mat,g)}
 return g;
}
for(let tier=0;tier<8;tier++)tierGroups.push(mergeTier(branches.filter(b=>b.tier===tier&&b!==activeBranch),tier));
const crown=arr();for(let j=0;j<12;j++){let a=j*.53;prism(crown,v3(0,4.9,0),v3(Math.cos(a)*.37,1,Math.sin(a)*.37),range(.32,.6),.17,.12,crystalColors[j%8])}bake(crown,glass,trunk);
const top=mesh(new T.OctahedronGeometry(.16),jewel,trunk,v3(0,5.44,0));top.scale.set(.55,1.55,.55);
const house=new T.Group();scene.add(house);planeShadow(house,5.4,.45);ring(house,2.12,gold,.009);
function box(w,h,d,m,p,group=house){return mesh(new T.BoxGeometry(w,h,d),m,group,p)}
function gable(w,h,d,m,group,p){const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();let o=mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),m,group,p);o.position.z-=d/2;return o}
function cottage(parent,scale=1,position=v3()){
 let g=new T.Group();g.position.copy(position);g.scale.setScalar(scale);parent.add(g);
 box(2.25,1.9,1.9,pale,v3(0,.95,0),g);gable(2.25,.96,1.9,pale,g,v3(0,1.9,0));
 for(let side of [-1,1]){let o=box(1.56,.09,2.14,roof,v3(side*.61,2.39,0),g);o.rotation.z=-side*.67;let snow=box(1.61,.065,2.19,white,v3(side*.61,2.47,0),g);snow.rotation.z=-side*.67;
 for(let i=0;i<12;i++){let yy=2.85-i*.065;let xx=side*(.03+i*.09);box(.025,.035,2.17,gold,v3(xx,yy,0),g)}
 }
 box(.32,.65,.34,pale,v3(.63,2.63,-.35),g);box(.43,.1,.44,white,v3(.63,2.98,-.35),g);
 // Broad gilded window, carved muntins, stone sill.
 box(1.12,.97,.06,gold,v3(-.27,1.18,.985),g);
 const window=box(1.0,.85,.075,lightMat,v3(-.27,1.18,1.02),g);
 for(let x of [-.75,-.27,.21])box(.042,.93,.08,pale,v3(x,1.18,1.07),g);
 for(let y of [.76,1.18,1.60])box(1.04,.04,.08,pale,v3(-.27,y,1.07),g);
 box(1.26,.11,.25,white,v3(-.27,.72,1.08),g);
 box(.47,1.19,.08,roof,v3(.74,.60,1.015),g);box(.06,.09,.06,gold,v3(.58,.61,1.07),g);
 for(let x of [-1.07,1.07]){box(.075,1.9,.07,gold,v3(x,.95,1),g)}
 for(let i=0;i<7;i++)box(2.15,.022,.045,roof,v3(0,.18+i*.25,.972),g);
 // side window
 box(.06,.69,.71,gold,v3(1.15,1.17,.12),g);box(.07,.58,.60,lightMat,v3(1.19,1.17,.12),g);box(.08,.61,.035,pale,v3(1.24,1.17,.12),g);box(.08,.035,.62,pale,v3(1.24,1.17,.12),g);
 box(2.65,.15,2.3,white,v3(0,.07,0),g);
 return {g,window}
}
const starScene=new T.Group();scene.add(starScene);
planeShadow(starScene,4,.22);
const starRoot=new T.Group();starScene.add(starRoot);
line([v3(-1.6,.1,0),v3(-1.1,1.2,0),v3(-.7,2.5,0),v3(-1.3,4.3,0),v3(-.4,5.9,0)],.075,silver,starRoot);
line([v3(1.6,.2,0),v3(.9,1.55,0),v3(.8,3.3,0),v3(1.5,4.5,0),v3(.7,5.6,0)],.065,silver,starRoot);
let bridgeBranch=bough(starRoot,2.88,-2.88,1.56,.64,-.72);bridgeBranch.group.position.x=1.72;

let socket=mesh(new T.OctahedronGeometry(.32),jewel,starRoot,v3(.02,5.33,.12));socket.scale.set(.7,1.15,.65);

starRoot.remove(bridgeBranch.group);starScene.add(bridgeBranch.group);starRoot.visible=false;line([v3(2.43,3.50,.03),v3(2.04,3.18,.02),v3(1.72,2.88,.0)],.027,silver,starScene);
const paper=new T.Group();scene.add(paper);planeShadow(paper,5,.65);
function paperTexture(){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');g.fillStyle='#f5ead4';g.fillRect(0,0,256,256);for(let k=0;k<18000;k++){let x=rand()*256,y=rand()*256;g.fillStyle=rand()<.5?'#a3896223':'#ffffff49';g.fillRect(x,y,.5+rand()*2,.5+rand()*2)}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);return t}
const paperMat=mat(0xf6e5c4,{map:paperTexture(),metalness:0,roughness:.86,clearcoat:0});
const paperEdge=mat(0xc3a77b,{metalness:.2,roughness:.5,clearcoat:0});
const book=new T.Group();book.position.y=.16;paper.add(book);
const leftHinge=new T.Group();book.add(leftHinge);const rightHinge=new T.Group();book.add(rightHinge);
function page(parent,sign){
 let x=sign*.87;
 box(1.74,.095,2.32,paperEdge,v3(x,0,0),parent);
 box(1.70,.048,2.28,paperMat,v3(x,.061,0),parent);
 for(let j=0;j<6;j++){let y=.005+j*.011;for(let z of [-1.165,1.165])box(1.68,.004,.006,gold,v3(x,y,z),parent)}
 // embossed perimeter and fine inner double line
 for(let i of [0,.055]){let w=1.48-i*2,d=2.02-i*2;for(let z of [-d/2,d/2])box(w,.003,.009,gold,v3(x,.088,z),parent);for(let x1 of [-w/2,w/2])box(.009,.003,d,gold,v3(x+x1,.088,0),parent)}
 for(let z of [-.91,.91]){let f=mesh(new T.OctahedronGeometry(.031),gold,parent,v3(x,.092,z));f.scale.set(1,.12,1)}
}
page(leftHinge,-1);page(rightHinge,1);rod(v3(0,.02,-1.17),v3(0,.02,1.17),.052,paperEdge,book);
const paperPop=new T.Group();paperPop.position.set(0,.245,-.05);paper.add(paperPop);
const housePaper=new T.Group();paperPop.add(housePaper);
const littleHouse=cottage(housePaper,.57,v3(0,0,-.05)).g;littleHouse.rotation.y=.12;
function firPaper(parent,pos,s){let g=new T.Group();g.position.copy(pos);g.scale.setScalar(s);parent.add(g);rod(v3(),v3(0,.9,0),.015,paperEdge,g);for(let j=0;j<3;j++){let y=.19+j*.18;let radius=.26-j*.064;let o=mesh(new T.ConeGeometry(radius,.48,4),paperMat,g,v3(0,y+.16,0));o.rotation.y=.785+j*.18;let line1=rod(v3(-radius,y-.05,0),v3(0,y+.4,0),.007,gold,g);line1.visible=j<2}}
firPaper(housePaper,v3(-.88,0,-.15),.94);firPaper(housePaper,v3(.87,0,-.30),.82);
const littleStar=new T.Group();paperPop.add(littleStar);littleStar.visible=false;
const starMat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.53,metalness:.08,clearcoat:.15,side:T.DoubleSide});
function foldedStar(parent){const buf=arr();let center=v3(0,1.02,.20),back=v3(0,1.02,-.12);
 const rimPoints=[];for(let i=0;i<16;i++){let a=Math.PI/2+i*Math.PI/8,r0=i%2?.39:i%4?.82:1.01;rimPoints.push(v3(Math.cos(a)*r0,1.02+Math.sin(a)*r0,0))}
 for(let i=0;i<16;i++){let col=new T.Color(i%2?0xe6c992:0xfff7db);let tint=col.multiplyScalar(i%4===1?.78:1);for(let p of [center,rimPoints[i],rimPoints[(i+1)%16],back,rimPoints[(i+1)%16],rimPoints[i]]){buf.p.push(p.x,p.y,p.z);buf.c.push(tint.r,tint.g,tint.b)}rod(rimPoints[i],rimPoints[(i+1)%16],.009,gold,parent)}
 bake(buf,starMat,parent);rod(v3(0,0,0),v3(0,.3,0),.022,paperEdge,parent);
 // small gold paper stars die-cut on a sweeping arch
 for(let j=0;j<5;j++){let a=.4+j*.60;let p=v3(Math.cos(a)*.94,.42+Math.sin(a)*.44,-.13);let o=mesh(new T.OctahedronGeometry(.053),gold,parent,p);o.scale.set(.8,1.4,.22)}
}
foldedStar(littleStar);
let paperOpened=false,foldValue=0;
const groups={tree,house,star:starScene,paper};Object.values(groups).forEach(g=>g.visible=false);
let active='none',targetSpin=.02,spin=.02,drag=0,dragTarget=0,drop=0,growth=1,age=performance.now(),last=age,bridge=0,bridgeTarget=0,lightLevel=0,lightTarget=0,fruitCollected=false,selected=false,stop=false,low=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=1,H=1;
function size(){W=card.clientWidth;H=card.clientHeight;renderer.setSize(W,H,false);let h=7.8,w=h*W/H;if(w<4.65){w=4.65;h=w*H/W}camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()}
new ResizeObserver(size).observe(card);size();
function show(name){if(!groups[name])return;active=name;Object.entries(groups).forEach(([key,g])=>g.visible=key===name);canvas.classList.add('on');age=performance.now();if(name==='tree'){growth=1;tree.scale.setScalar(1);tree.position.y=0}else if(name==='house'){lightLevel=0;lightTarget=0}else if(name==='star'){bridge=0;bridgeTarget=0}else if(name==='paper'){book.visible=false;paperPop.visible=false;foldValue=0;paperOpened=false}draw(age)}
function hide(){active='none';canvas.classList.remove('on');Object.values(groups).forEach(g=>g.visible=false)}
function setCamera(){let close=active==='tree'?1-Math.pow(1-Math.min(1,(performance.now()-age)/1100),3):0;let target=active==='house'?v3(0,1.35,0):active==='paper'?v3(0,.64,0):active==='tree'?v3(.55*close,2.95-.3*close,.15):v3(0,2.95,0);
 const camY=active==='house'?4.2:active==='paper'?6.1:3.8;camera.position.set(active==='house'?3.1:active==='paper'?1.4:.03,camY,10);camera.lookAt(target);camera.updateMatrixWorld();
 let h=active==='house'?5.8:active==='paper'?5.3:active==='tree'?7.8-.8*close:7.8,w=h*W/H;
 let minW=active==='house'?4.5:active==='paper'?4.1:active==='tree'?4.65-1.0*close:4.65;
 if(w<minW){w=minW;h=w*H/W}
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
}
function draw(now){
 if(active==='none'||stop)return;let dt=Math.min(.075,(now-last)/1000||.016);last=now;let t=(now-age)/1000;
 setCamera();
 if(active==='tree'){
  spin=lerp(spin,targetSpin,.065);trunk.rotation.y=spin;
  growth=low?1:Math.min(1,t/1.48);let e=1-Math.pow(1-growth,3);trunk.scale.set(.72+.28*e,.80+.20*e,.72+.28*e);
  for(let tier=0;tier<tierGroups.length;tier++){let part=low?1:Math.max(.03,Math.min(1,(growth-(tier/8)*.22)*1.4));tierGroups[tier].scale.setScalar(.12+.88*(1-Math.pow(1-part,3)))}activeBranch.group.scale.setScalar(.76+.24*e)
  drag=lerp(drag,dragTarget,.18);if(Math.abs(dragTarget)<.001){drag*=.94;drop=lerp(drop,0,.07)}
  activeBranch.group.rotation.z=activeBranch.rest+drag+Math.sin((now-age)*.01)*drop*.013;
  fruitMesh.visible=!fruitCollected;
 }
 if(active==='house'){lightLevel=lerp(lightLevel,lightTarget,.05);lightMat.emissiveIntensity=.13+lightLevel*2.8;house.rotation.y=Math.sin(now*.0004)*.027}
 if(active==='paper'){lightMat.emissiveIntensity=.45+foldValue*.65;book.visible=paperOpened;paperPop.visible=paperOpened&&foldValue>.015;leftHinge.rotation.z=-Math.PI*.91*(1-foldValue);paperPop.scale.set(1,Math.max(.03,foldValue),1);paperPop.rotation.x=(1-foldValue)*-Math.PI*.43}
 if(active==='star'){bridge=lerp(bridge,bridgeTarget,.10);bridgeBranch.group.rotation.z=-.72+bridge*.82;socket.rotation.y+=dt*.5;}
 renderer.render(scene,camera);
}
function frame(now){requestAnimationFrame(frame);if(document.hidden||now-last<30)return;draw(now)}
requestAnimationFrame(frame);
function project(obj,p){if(active!=='tree')return null;obj.updateWorldMatrix(true,false);let pos=obj.localToWorld(p.clone()).project(camera);return {x:(pos.x*.5+.5)*W,y:(-.5*pos.y+.5)*H}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop=true;card.dispatchEvent(new Event('worldlost'))});
return {show,hide,get active(){return active},point(which){return which==='berry'?project(fruitMesh,v3()):project(activeBranch.group,activeBranch.tip.clone().multiplyScalar(.62))},drag(v){dragTarget=v;drop=Math.abs(v)*3},release(){dragTarget=0},turn(v){targetSpin=Math.max(-.62,Math.min(.62,v))},collect(){fruitCollected=true;drop=3;drag=.12;dragTarget=0},bridge(v){bridgeTarget=v},light(v){lightTarget=v},paperChoice(route){housePaper.visible=route==='warm';littleStar.visible=route==='star';paperOpened=true;foldValue=0},fold(v){foldValue=v},reset(){fruitCollected=false;targetSpin=.02;spin=.02;drag=dragTarget=0;hide()},renderer};
}catch(error){try{renderer.dispose()}catch{}return null}
})();
