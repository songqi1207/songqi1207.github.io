/* Winter Keepsake — original procedural Three.js diorama, no remote rendering dependencies. */
(() => {
'use strict';
const T=window.THREE, canvas=document.getElementById('scene');
if(!T){window.WinterWorld=null;return}
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){window.WinterWorld=null;return}
const opt={mobile:matchMedia('(max-width:700px)').matches,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
const scene=new T.Scene(); scene.background=new T.Color(0x071b16); scene.fog=new T.FogExp2(0x071b16,.055);
renderer.setPixelRatio(Math.min(devicePixelRatio||1,opt.mobile?1.55:2));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.43;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const camera=new T.PerspectiveCamera(39,innerWidth/innerHeight,.035,75);
let seed=281026;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), PI=Math.PI, R=PI*2;
function texCanvas(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tx}
function makeEnv(){const tx=texCanvas(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#718b89');g.addColorStop(.35,'#345c50');g.addColorStop(.55,'#102d28');g.addColorStop(1,'#071b17');c.fillStyle=g;c.fillRect(0,0,w,h);
for(const a of [[80,45,75,38,'#fff8dc'],[350,70,57,25,'#e4f7ee'],[234,112,18,44,'#eac29b'],[470,140,20,55,'#75ab9d']]){let [x,y,s,t,col]=a,g=c.createRadialGradient(x,y,1,x,y,Math.max(s,t));g.addColorStop(0,col);g.addColorStop(.17,col+'ce');g.addColorStop(1,col+'00');c.save();c.translate(x,y);c.scale(1,t/s);c.translate(-x,-y);c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2);c.restore();}
c.fillStyle='#f6eaac';c.fillRect(64,25,38,17);c.fillStyle='#dceee8';c.fillRect(343,52,30,9);});tx.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer);const rt=pm.fromEquirectangular(tx);scene.environment=rt.texture;scene.environmentIntensity=1;pm.dispose();}
makeEnv();
const hemi=new T.HemisphereLight(0xe1edf1,0x7b8b66,2.25);scene.add(hemi);
function dir(c,int,pos,shadow=false){const l=new T.DirectionalLight(c,int);l.position.copy(pos);scene.add(l);if(shadow){l.castShadow=true;l.shadow.mapSize.set(opt.mobile?1024:2048,opt.mobile?1024:2048);Object.assign(l.shadow.camera,{left:-4,right:4,top:5,bottom:-4,near:.1,far:17});l.shadow.normalBias=.025;l.shadow.bias=-.00035;l.target.position.set(0,1.2,0);scene.add(l.target)}return l}
const key=dir(0xffe6c5,3.75,V(-4,7,5),true);dir(0xb4ebed,2.05,V(3,4,-4));dir(0xffe6b7,.85,V(0,1,5));
const materials={};
const mat=(name,color,roughness=.75,metalness=0,extra={})=>materials[name]||(materials[name]=new T.MeshStandardMaterial({color,roughness,metalness,...extra}));
const gold=mat('gold',0xe0b877,.26,.88,{envMapIntensity:1.4}), darkGold=mat('aged gold',0x80552b,.36,.78), green=mat('velvet',0x0d4432,.77,.04), snowM=mat('snow',0xf4f3e6,.89,0), snowDim=mat('snow ice',0xd5e4db,.85,0), ice=mat('ice',0x8caeaa,.47,.08), woodDark=mat('dark walnut',0x4e3020,.83,0), wood=mat('oak',0x896044,.8,0), trim=mat('cream trim',0xd3b994,.74,0), roof=mat('shingles',0x503c32,.88,0), stone=mat('stone',0x857961,.95,0), lanternM=mat('lantern',0x4e402c,.34,.7), glassWarm=mat('warm windows',0xffbf62,.27,0,{emissive:0xff922a,emissiveIntensity:2.3}), pine=mat('evergreen',0x194632,.92,0), pine2=mat('forest',0x2d5c43,.91,0), berry=mat('berry',0xa0443b,.67,0);
const woodTx=texCanvas(256,128,(c,w,h)=>{c.fillStyle='#b78a63';c.fillRect(0,0,w,h);for(let i=0;i<3200;i++){const x=rand()*w,y=rand()*h,l=10+rand()*45;c.strokeStyle=rand()>.5?'#52372421':'#e6c19429';c.lineWidth=.3+rand();c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+(rand()-.5));c.stroke()}for(let i=0;i<12;i++){c.fillStyle='#5b3d2c45';c.fillRect(0,i*h/12,w,1.1)}});woodTx.wrapS=woodTx.wrapT=T.RepeatWrapping;wood.map=woodTx;wood.color.set(0xb9a18b);
const snowTx=texCanvas(128,128,(c,w,h)=>{c.fillStyle='#eeeee5';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){c.fillStyle=rand()>.5?'#ffffff38':'#a9b8b711';c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2)}});snowTx.wrapS=snowTx.wrapT=T.RepeatWrapping;snowTx.repeat.set(2,2);snowM.map=snowTx;
const cubeGeo=new T.BoxGeometry(1,1,1), sphereGeo=new T.IcosahedronGeometry(1,2), coneGeo=new T.ConeGeometry(1,1,10), cylGeo=new T.CylinderGeometry(1,1,1,16);
function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1,shadow=true){const ob=new T.Mesh(g,m);ob.position.set(x,y,z);ob.scale.set(sx,sy,sz);ob.castShadow=shadow;ob.receiveShadow=true;parent.add(ob);return ob}
function box(p,m,x,y,z,w,h,d,shadow=true){return mesh(p,cubeGeo,m,x,y,z,w,h,d,shadow)}
function ball(p,m,x,y,z,a,b,c,shadow=true){return mesh(p,sphereGeo,m,x,y,z,a,b,c,shadow)}
function cylinder(p,m,x,y,z,r,h,shadow=true){return mesh(p,cylGeo,m,x,y,z,r,h,r,shadow)}
function ring(p,m,r,t,y){const r0=mesh(p,new T.TorusGeometry(r,t,10,72),m,0,y,0);r0.rotation.x=-PI/2;return r0}
function lathe(p,m,profile){return mesh(p,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),96),m,0,0,0)}
const globe=new T.Group();scene.add(globe);
const village=new T.Group();globe.add(village);
const groundY=.88,RADIUS=2.26,CENTER=2.69;
const pedestal=new T.Group();globe.add(pedestal);
lathe(pedestal,green,[[0,.14],[1.7,.14],[1.99,.16],[2.04,.23],[2.01,.31],[1.88,.4],[1.79,.52],[1.74,.68],[1.76,.78],[1.88,.84],[1.86,.9],[0,.9]]);
lathe(pedestal,darkGold,[[0,.12],[1.97,.12],[2.07,.15],[2.1,.2],[2.06,.25],[1.97,.27],[0,.27]]);
lathe(pedestal,gold,[[0,.79],[1.89,.79],[1.97,.83],[2.01,.88],[1.97,.93],[1.88,.95],[0,.95]]);
ring(pedestal,gold,2.04,.023,.23);ring(pedestal,gold,1.88,.033,.36);ring(pedestal,gold,1.98,.025,.88);ring(pedestal,darkGold,1.93,.014,.91);ring(pedestal,gold,1.82,.014,.76);
const beadG=new T.SphereGeometry(.025,7,5),beads=new T.InstancedMesh(beadG,gold,112),dummy=new T.Object3D();
for(let i=0;i<112;i++){const a=i/112*R;dummy.position.set(Math.cos(a)*1.946,.85,Math.sin(a)*1.946);dummy.scale.set(1,1,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();beads.setMatrixAt(i,dummy.matrix)}pedestal.add(beads);
let nameTexture=null;let plateMesh;
function namePlate(s){if(nameTexture)nameTexture.dispose();nameTexture=texCanvas(1024,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#b99a62';c.lineWidth=5;c.beginPath();c.ellipse(w/2,h/2,w*.465,h*.4,0,0,R);c.stroke();c.strokeStyle='#aa885744';c.lineWidth=2;c.beginPath();c.ellipse(w/2,h/2,w*.45,h*.34,0,0,R);c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f8dfaa';c.font='48px Georgia, serif';c.fillText('WINTER KEEPSAKE',w/2,71);let fs=s.length>15?45:58;c.font=fs+'px "Songti SC",serif';c.fillText(s,w/2,145,w*.77);c.fillStyle='#e3bd7c';c.font='40px Georgia';c.fillText('✧',104,h/2);c.fillText('✧',w-104,h/2);});if(!plateMesh){const g=new T.PlaneGeometry(1.48,.39);plateMesh=mesh(pedestal,g,new T.MeshBasicMaterial({map:nameTexture,transparent:true,depthWrite:false}),0,.49,1.826,1,1,1,false);plateMesh.rotation.y=0}else{plateMesh.material.map=nameTexture;plateMesh.material.needsUpdate=true}}
namePlate('最特别的你');
/* velvety texture engraved into the pedestal: subtle gold ornaments */
const decoGeo=new T.TorusGeometry(.15,.009,6,24), ornaments=new T.Group();pedestal.add(ornaments);
for(let i=0;i<20;i++){const a=i/20*R;const g=new T.Group();g.position.set(Math.sin(a)*1.79,.54,Math.cos(a)*1.79);g.rotation.y=a;ornaments.add(g);if(Math.abs(Math.sin(a))<.38&&Math.cos(a)>0)continue;let p=mesh(g,decoGeo,darkGold,0,0,0,1,.6,1,false);p.rotation.z=PI/4;let q=mesh(g,decoGeo,darkGold,.085,0,.006,.6,.55,1,false);q.rotation.z=-PI/4}
const island=new T.Group();village.add(island);
lathe(island,snowDim,[[0,groundY-.12],[1.65,groundY-.12],[1.83,groundY-.08],[1.88,groundY+.01],[1.84,groundY+.09],[1.65,groundY+.11],[0,groundY+.11]]);
const terrain=mesh(island,new T.CircleGeometry(1.83,80),snowM,0,groundY+.112,0);terrain.rotation.x=-PI/2;terrain.castShadow=false;
const Y=groundY+.12;
function pile(x,z,a,b,c){ball(island,snowM,x,Y-.01,z,a,b,c,false)}
for(let i=0;i<38;i++){let a=rand()*R,r=1.55+rand()*.19;pile(Math.cos(a)*r,Math.sin(a)*r,.1+rand()*.15,.045+rand()*.07,.1+rand()*.15)}
/* cobblestone lane with irregular stones */
const pave=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),stone,175);pave.castShadow=true;pave.receiveShadow=true;let k=0;
for(let i=0;i<25;i++){let z=1.64-i*.13,x=.22+Math.sin(z*2.1)*.19;for(let j=0;j<7;j++){dummy.position.set(x+(j-3)*.075+(rand()-.5)*.025,Y+.004,z+(rand()-.5)*.05);dummy.scale.set(.03+rand()*.016,.012+rand()*.007,.046+rand()*.02);dummy.rotation.set(0,rand()*R,0);dummy.updateMatrix();pave.setMatrixAt(k,dummy.matrix);let color=new T.Color().setHSL(.10+rand()*.04,.17+rand()*.12,.4+rand()*.19);pave.setColorAt(k++,color)}}island.add(pave);
const glowTx=texCanvas(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'#fff3c9e0');g.addColorStop(.16,'#ffc56b71');g.addColorStop(.55,'#fbc27515');g.addColorStop(1,'#fbc27500');c.fillStyle=g;c.fillRect(0,0,w,h)});
function glow(p,x,y,z,s=.28){const ob=new T.Sprite(new T.SpriteMaterial({map:glowTx,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.7}));ob.position.set(x,y,z);ob.scale.set(s,s,1);p.add(ob);return ob}
function gable(p,m,w,h,d,y){const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});geo.translate(0,y,-d/2);return mesh(p,geo,m,0,0,0)}
const chimneys=[],trees=[];
function house(x,z,w,h,d,turn=0){const g=new T.Group();g.position.set(x,Y,z);g.rotation.y=turn;village.add(g);
box(g,stone,0,.055,0,w*1.055,.12,d*1.055);box(g,wood,0,h*.52,0,w,h,d);
const rh=w*.58,rw=Math.hypot(w*.57,rh),ra=Math.atan2(rh,w*.57);
gable(g,woodDark,w,rh,d,h);gable(g,trim,w*.91,rh*.88,d+.009,h+.015);
for(let side of [-1,1]){const rr=new T.Group();rr.position.set(side*w*.285,h+rh*.5,0);rr.rotation.z=-side*ra;g.add(rr);box(rr,roof,0,0,0,rw+.09,.07,d+.15);box(rr,snowM,0,.053,0,rw+.075,.085,d+.155);
for(let i=0;i<5;i++){let xx=(i-2)*rw/5;box(rr,snowDim,xx,.094,0,.013,.009,d+.127,false)}
for(let i=0;i<5;i++){let z2=(i-2)*d/5;ball(rr,snowM,side*(rw*.46),.063,z2,.055,.05,.10,false)}
}
for(let side of [-1,1]){const zf=side*(d/2+.011);box(g,woodDark,-w*.46,h/2,zf,.046,h,.028);box(g,woodDark,w*.46,h/2,zf,.046,h,.028);box(g,woodDark,0,h-.05,zf,w,.044,.025);box(g,woodDark,0,h+.12,zf,.045,rh*.75,.022);for(let j of [-1,1]){const beam=box(g,woodDark,j*w*.17,h+rh*.19,zf,.035,rh*.66,.018);beam.rotation.z=j*.66}}
for(let side of [-1,1]){let zf=side*(d/2+.018);for(let ix of [-1,1]){let xx=ix*w*.25,yy=h*.64,W=w*.22,H=h*.32;box(g,woodDark,xx,yy,zf,W*1.25,H*1.24,.04);box(g,glassWarm,xx,yy,zf+side*.02,W,H,.025,false);box(g,trim,xx,yy,zf+side*.035,.018,H,.014,false);box(g,trim,xx,yy,zf+side*.035,W,.018,.014,false);box(g,snowM,xx,yy-H*.66,zf+side*.035,W*1.4,.027,.07,false);glow(g,xx,yy,zf+side*.04,.32)}}
for(let side of [-1,1]){const xx=side*(w/2+.018);box(g,woodDark,xx,h*.65,0,.038,h*.36,d*.32);box(g,glassWarm,xx+side*.022,h*.65,0,.026,h*.28,d*.24,false);box(g,trim,xx+side*.04,h*.65,0,.02,.017,d*.24,false);box(g,trim,xx+side*.04,h*.65,0,.02,h*.28,.018,false);glow(g,xx+side*.04,h*.65,0,.28)}
box(g,woodDark,0,h*.225,d/2+.027,w*.23,h*.43,.05);box(g,trim,0,h*.445,d/2+.045,w*.26,.04,.06);box(g,glassWarm,0,h*.3,d/2+.056,w*.10,h*.11,.025,false);ball(g,gold,w*.075,h*.17,d/2+.063,.02,.02,.02,false);box(g,stone,0,.055,d/2+.1,w*.36,.08,.17);box(g,snowM,0,.099,d/2+.13,w*.37,.021,.145,false);
const chimneyX=w*.25,chimneyY=h+rh*.61;box(g,mat('brick',0x815b46,.9),chimneyX,chimneyY,.0,.16,.47,.18);
for(let i=0;i<5;i++)box(g,stone,chimneyX,chimneyY-.21+i*.085,.095,.164,.015,.014,false);
box(g,snowM,chimneyX,chimneyY+.25,0,.21,.055,.23);chimneys.push({g,x:chimneyX,y:chimneyY+.3});return g}
const memoryHouse=house(-.95,-.32,.67,.59,.65,.08);house(.40,-.96,.79,.79,.68,-.14);house(1.04,.26,.67,.62,.63,-.18);house(-1.06,.88,.48,.45,.44,.22);
/* Spruces made of irregular radial boughs with lumpy snow and lit ornaments. */
const foliageGeo=new T.ConeGeometry(1,1,7,1);const snowClumpGeo=new T.IcosahedronGeometry(1,1);const needle=new T.Object3D();const up=V(0,1,0);
function tree(x,z,h,hero=false){const g=new T.Group();g.position.set(x,Y,z);village.add(g);cylinder(g,woodDark,0,h*.10,0,.034*h,h*.22);
const count=hero?92:66,branches=new T.InstancedMesh(foliageGeo,pine,count),snows=new T.InstancedMesh(snowClumpGeo,snowM,count);branches.castShadow=true;branches.receiveShadow=true;snows.castShadow=true;snows.receiveShadow=true;
let n=0;const layers=hero?9:7;for(let l=0;l<layers;l++){let f=l/(layers-1),r=h*(.265*(1-f)+.021),yy=h*(.17+f*.68),num=Math.floor(count/layers)+(l<count%layers?1:0);for(let a=0;a<num;a++){let az=a/num*R+l*1.3+rand()*.17;let d=V(Math.sin(az),-.22-rand()*.17,Math.cos(az)).normalize(),len=r*(.85+rand()*.27),rr=.075*h*(1-f*.65);needle.position.set(d.x*len*.49,yy+d.y*len*.47,d.z*len*.49);needle.quaternion.setFromUnitVectors(up,d);needle.scale.set(rr,len*1.1,rr*.76);needle.updateMatrix();branches.setMatrixAt(n,needle.matrix);branches.setColorAt(n,new T.Color().setHSL(.38+rand()*.035,.36+rand()*.16,.16+rand()*.10));
needle.position.set(d.x*len*.54,yy+.022*h+d.y*len*.55,d.z*len*.54);needle.quaternion.identity();needle.scale.set(rr*(.66+rand()*.32),rr*.33,len*.37);needle.rotation.y=az;needle.updateMatrix();snows.setMatrixAt(n,needle.matrix);n++;
if(hero&&l<layers-1&&a%3===l%3){let bx=d.x*len*.92,by=yy+d.y*len*.91,bz=d.z*len*.92;ball(g,a%2?gold:berry,bx,by,bz,.025,.025,.025,false);glow(g,bx,by,bz,.13);}}}
g.add(branches,snows);mesh(g,new T.ConeGeometry(h*.065,h*.23,8),pine2,0,h*.905,0);ball(g,snowM,0,h*.91,0,h*.038,h*.11,h*.038);
if(hero){const star=new T.Shape();for(let i=0;i<10;i++){let a=PI/2+i*PI/5,r=i%2?.055:.137;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y)}star.closePath();const sg=new T.ExtrudeGeometry(star,{depth:.035,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:1});const sm=mesh(g,sg,mat('star',0xffd788,.2,.66,{emissive:0xffb853,emissiveIntensity:1.3}),0,h+.065,0);glow(g,0,h+.065,0,.5);}
trees.push(g);return g}
tree(0,.08,1.78,true);tree(-1.52,-.35,.98);tree(1.35,-.67,1.05);tree(-.30,-1.48,.95);tree(1.34,.91,.65);tree(-1.50,.62,.67);tree(.86,1.40,.53);
function lamp(x,z){const g=new T.Group();g.position.set(x,Y,z);village.add(g);cylinder(g,lanternM,0,.045,0,.063,.09);cylinder(g,lanternM,0,.27,0,.021,.43);box(g,lanternM,0,.48,0,.12,.04,.12);box(g,glassWarm,0,.55,0,.095,.12,.095,false);for(let a of [-1,1])for(let b of [-1,1])box(g,lanternM,a*.052,.55,b*.052,.009,.14,.009,false);box(g,lanternM,0,.625,0,.14,.035,.14);mesh(g,new T.ConeGeometry(.10,.08,4),lanternM,0,.68,0);ball(g,gold,0,.73,0,.022,.022,.022,false);glow(g,0,.55,0,.40);const l=new T.PointLight(0xffb55d,.5,1.2,2);l.position.set(0,.53,0);g.add(l)}
lamp(.49,1.39);lamp(-.41,1.14);lamp(.55,-.30);
for(let i=0;i<10;i++){let a=.53+i*.22,x=Math.sin(a)*1.7,z=Math.cos(a)*1.7;box(village,woodDark,x,Y+.10,z,.07,.20,.07,false);box(village,snowM,x,Y+.21,z,.086,.026,.086,false);if(i<9){let b=a+.22,nx=Math.sin(b)*1.7,nz=Math.cos(b)*1.7,rail=box(village,wood,(x+nx)/2,Y+.15,(z+nz)/2,.38,.034,.045,false);rail.rotation.y=-Math.atan2(nz-z,nx-x);}}
/* small gold gifts; principal gift has independent lid and ribbons */
const ribbon=mat('red ribbon',0x8e392e,.5,.25), goldPaper=mat('champagne paper',0xcfa56d,.45,.43), emeraldPaper=mat('emerald paper',0x1e6047,.55,.2);
function giftBox(x,z,w,h,m,main=false){const g=new T.Group();g.position.set(x,Y+.015,z);village.add(g);box(g,m,0,h/2,0,w,h,w);box(g,ribbon,0,h/2,w*.505,w*.15,h,.009);box(g,ribbon,0,h/2,-w*.505,w*.15,h,.009);box(g,ribbon,w*.505,h/2,0,.009,h,w*.15);box(g,ribbon,-w*.505,h/2,0,.009,h,w*.15);const lid=new T.Group();lid.position.y=h;g.add(lid);box(lid,m,0,.032,0,w*1.065,.064,w*1.065);box(lid,ribbon,0,.068,0,w*.16,.013,w*1.07,false);box(lid,ribbon,0,.068,0,w*1.07,.013,w*.16,false);const bowGeo=new T.TorusGeometry(w*.16,w*.025,8,18);
for(let s of [-1,1]){let b=mesh(lid,bowGeo,ribbon,s*w*.13,.105,0,1,.65,.7,false);b.rotation.z=s*.40;b.rotation.x=.15}ball(lid,gold,0,.105,0,w*.061,w*.045,w*.061,false);
if(main){g.userData.lid=lid;g.userData.h=h;g.userData.gift=true;g.userData.glow=glow(g,0,h*.72,.05,w*1.6);return g}return g}
const treasureGifts=[giftBox(-.35,1.42,.23,.22,goldPaper),giftBox(.64,1.15,.22,.19,emeraldPaper),giftBox(-.63,.43,.20,.18,goldPaper)];const mainGift=giftBox(.28,1.35,.34,.29,goldPaper,true);
const giftPos=mainGift.position.clone().add(V(0,.25,0));
const track=new T.Group();village.add(track);track.visible=false;
for(let i=0;i<13;i++){let z=1.58-i*.095,x=.1+Math.sin(i*.5)*.26;let b=ball(track,mat('footprints'+i,0xe6c78f,.8,0,{emissive:0x9b6c26,emissiveIntensity:.7}),x+(i%2?.07:-.07),Y+.018,z,.037,.008,.073,false);b.rotation.y=(i%2?.2:-.2)}
const mistTx=texCanvas(64,64,(c,w,h)=>{let g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'#e1dfd3a0');g.addColorStop(1,'#e1dfd300');c.fillStyle=g;c.fillRect(0,0,w,h)});
const smoke=[];for(let a of chimneys){for(let i=0;i<4;i++){let p=new T.Sprite(new T.SpriteMaterial({map:mistTx,transparent:true,opacity:.2,depthWrite:false}));a.g.add(p);smoke.push({p,a,i})}}
/* Separate miniature interior, staged behind a doorway transition. */
const room=new T.Group();room.position.x=18;scene.add(room);room.visible=false;
const roomWood=mat('room walnut',0x62432e,.81),roomWall=mat('room pine',0x9c6b44,.82),roomGreen=mat('room green',0x1a4536,.65);
box(room,roomWood,0,-.10,0,6,.2,6);box(room,roomWall,0,2,-2.5,6,4,.15);box(room,roomWall,-3,2,0,.15,4,5);box(room,roomWall,3,2,0,.15,4,5);
for(let i=0;i<15;i++){box(room,woodDark,0,.12+i*.245,-2.40,6,.014,.025,false)}
for(let i=0;i<12;i++)box(room,woodDark,-2.7+i*.49,.012,0,.012,.012,5.4,false);
box(room,woodDark,0,2.13,-2.32,2.2,2.1,.12);let windowPane=mat('frosted winter window',0x608e9e,.33,0,{emissive:0x375c75,emissiveIntensity:.9});box(room,windowPane,0,2.13,-2.23,2.0,1.9,.018,false);
box(room,trim,0,2.13,-2.15,.07,1.97,.09,false);box(room,trim,0,2.13,-2.15,2.08,.07,.09,false);
for(let i=0;i<4;i++){let x=-.77+i*.53,hh=.55+(i%2)*.45;mesh(room,new T.ConeGeometry(.23,hh,7),pine,x,1.25+hh*.5,-2.18,.8,1,.12,false)}
box(room,roomGreen,0,.026,.1,2.7,.025,2.15,false);box(room,gold,0,.045,-.92,2.65,.014,.035,false);box(room,gold,0,.045,1.12,2.65,.014,.035,false);
box(room,wood,1.65,.84,-1.1,1.5,.13,.78);for(let x of [1.03,2.27])for(let z of [-1.42,-.78])box(room,woodDark,x,.39,z,.09,.78,.09);
box(room,stone,-1.78,.55,-2.05,1.26,1.1,.65);box(room,woodDark,-1.78,.42,-1.70,.78,.66,.025);
box(room,wood,-1.78,1.14,-1.98,1.55,.13,.84);const emb=mat('fire embers',0xffb46c,.4,0,{emissive:0xff7221,emissiveIntensity:2});for(let i=0;i<6;i++)ball(room,emb,-2.04+i*.10,.22+rand()*.15,-1.66,.08,.18+rand()*.1,.04,false);
const hearth=new T.PointLight(0xffa44b,4,8,2);hearth.position.set(-1.78,.55,-1.2);room.add(hearth);const warmRoom=new T.PointLight(0xffd49a,9,10,2);warmRoom.position.set(.3,2.8,.8);room.add(warmRoom);
for(let i=0;i<3;i++){let x=1.12+i*.52;box(room,gold,x,1.36,-2.3,.39,.51,.08);box(room,roomGreen,x,1.36,-2.24,.31,.43,.018,false)}
for(let i=0;i<3;i++){let x=1.21+i*.28; cylinder(room,trim,x,.99,-1.12,.045,.22,false);glow(room,x,1.14,-1.12,.25)}
const roomLight=new T.PointLight(0xffbc70,3,6,2);roomLight.position.set(1.5,1.2,-1.1);room.add(roomLight);

/* thick clear optical shell and Fresnel highlights; real PBR transmission. */
const glassMat=new T.MeshPhysicalMaterial({color:0xf8fffd,metalness:0,roughness:.017,transmission:.99,thickness:.085,ior:1.47,envMapIntensity:1.65,clearcoat:1,clearcoatRoughness:.018,transparent:true,opacity:.68,depthWrite:false});
const glass=mesh(globe,new T.SphereGeometry(RADIUS,64,48),glassMat,0,CENTER,0,1,1,1,false);glass.receiveShadow=false;glass.renderOrder=8;
const rimMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{alpha:{value:1},color:{value:new T.Color(0xdeeee1)}},vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n; varying vec3 v; uniform float alpha; uniform vec3 color;void main(){vec3 nn=normalize(n);float f=1.-max(dot(nn,normalize(v)),0.);float fr=pow(f,4.1);float edge=pow(f,11.);float panel=exp(-pow((nn.x+.51+nn.y*.16)*19.,2.))*smoothstep(-.18,.66,nn.y)*(1.-smoothstep(.72,.97,nn.y));float strip=exp(-pow((nn.x-.67+nn.y*.17)*29.,2.))*smoothstep(-.08,.58,nn.y)*(1.-smoothstep(.70,.95,nn.y));float a=fr*.12+edge*.32+panel*.36+strip*.20;gl_FragColor=vec4(mix(color,vec3(1.,.93,.78),panel*.8),min(.65,a)*alpha);}'});
const rim=mesh(globe,new T.SphereGeometry(RADIUS+.005,64,48),rimMat,0,CENTER,0,1,1,1,false);rim.renderOrder=10;
ring(globe,gold,1.24,.017,.83);
/* floor with soft contact and the dark photographic studio environment */
const floorAlpha=texCanvas(256,256,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.105,w/2,h/2,w*.49);g.addColorStop(0,'#fff');g.addColorStop(.32,'#eee');g.addColorStop(.7,'#696969');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,h)});
const floorM=mat('studio floor',0x0c362a,.76,.09,{transparent:true,alphaMap:floorAlpha,depthWrite:false,opacity:.88});
const floor=mesh(scene,new T.PlaneGeometry(22,22),floorM,0,.095,0,1,1,1,false);floor.rotation.x=-PI/2;floor.receiveShadow=true;floor.renderOrder=-2;
const contactTx=texCanvas(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.09,w/2,h/2,w/2);g.addColorStop(0,'#00100dc0');g.addColorStop(.53,'#00100d67');g.addColorStop(1,'#00100d00');c.fillStyle=g;c.fillRect(0,0,w,h)});
const shadow=mesh(scene,new T.PlaneGeometry(5.9,5.9),new T.MeshBasicMaterial({map:contactTx,transparent:true,depthWrite:false}),0,.104,0,1,1,1,false);shadow.rotation.x=-PI/2;
const skyGeo=new T.BufferGeometry();let bgN=180,bgp=new Float32Array(bgN*3),bgs=new Float32Array(bgN);for(let i=0;i<bgN;i++){let a=rand()*R,r=8+rand()*13;bgp.set([Math.sin(a)*r,2+rand()*11,Math.cos(a)*r],i*3);bgs[i]=rand()*3+1}skyGeo.setAttribute('position',new T.BufferAttribute(bgp,3));skyGeo.setAttribute('scale',new T.BufferAttribute(bgs,1));
const stars=new T.Points(skyGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'attribute float scale; uniform float t; varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(scale*12./-p.z,1.,5.);a=.3+.4*sin(t*.6+position.x*5.);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.95,.83,.54,smoothstep(.5,.02,d)*max(.13,a));}'}));scene.add(stars);
const countSnow=opt.mobile?550:950,positions=new Float32Array(countSnow*3),ss=new Float32Array(countSnow),particles=[];
for(let i=0;i<countSnow;i++){let x,y,z;do{x=(rand()-.5)*RADIUS*2;y=(rand()-.5)*RADIUS*2;z=(rand()-.5)*RADIUS*2}while(x*x+y*y+z*z>RADIUS*RADIUS*.94||y<CENTER*-1+Y);particles.push({x,y:y+CENTER,z,v:.08+rand()*.23,p:rand()*R,vy:0,vx:0,vz:0,rest:0});positions.set([x,y+CENTER,z],i*3);ss[i]=.45+rand()*1.8}
const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));snowGeo.setAttribute('s',new T.BufferAttribute(ss,1));
const snowMat=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.NormalBlending,uniforms:{dpr:{value:renderer.getPixelRatio()},color:{value:new T.Color(0xfff7e7)},a:{value:1}},vertexShader:'attribute float s;uniform float dpr;varying float o;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*45.*dpr/-p.z,.65,10.*dpr);o=.33+s*.27;}',fragmentShader:'uniform vec3 color;uniform float a;varying float o;void main(){float d=length(gl_PointCoord-.5);float v=1.-smoothstep(.15,.5,d);gl_FragColor=vec4(color,v*o*a);}'});
const flakes=new T.Points(snowGeo,snowMat);flakes.renderOrder=12;scene.add(flakes);
/* Golden aurora and fireworks remain within 3D space. */
const aurora=new T.Group();scene.add(aurora);aurora.visible=false;
for(let k=0;k<3;k++){let verts=[],uv=[],idx=[],seg=120;for(let i=0;i<=seg;i++){let t=i/seg,a=-1.8+t*3.6,r=5.2+k*.85,x=Math.sin(a)*r,z=-Math.cos(a)*r-1.8,y=3.2+k*.65+Math.sin(t*PI*3+k)*.6;verts.push(x,y,z,x,y+.95+Math.sin(t*PI*4)*.35,z);uv.push(t,0,t,1);if(i<seg){let j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);const shader=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},tint:{value:new T.Color([0x62d8a0,0xecc576,0x689fca][k])}},vertexShader:'uniform float t;varying vec2 v;void main(){v=uv;vec3 p=position;p.y+=sin(uv.x*12.+t*.8)*.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float t;uniform vec3 tint;varying vec2 v;void main(){float a=sin(v.x*3.14159)*pow(sin(v.y*3.14159),1.3);a*=.45+.35*sin(v.x*30.+t*.7);gl_FragColor=vec4(tint,a*.5);}'});
aurora.add(new T.Mesh(geo,shader))}
let fireN=420,fp=new Float32Array(fireN*3),fc=new Float32Array(fireN*3),fdata=[],fireGeo=new T.BufferGeometry();for(let i=0;i<fireN;i++){let a=rand()*R,phi=Math.acos(2*rand()-1),vel=.75+rand()*2.2,g=i%5;fdata.push({a,phi,vel,g});let col=new T.Color().setHSL(.09+rand()*.08,.65,.64+rand()*.22);fc.set([col.r,col.g,col.b],i*3)}fireGeo.setAttribute('position',new T.BufferAttribute(fp,3).setUsage(T.DynamicDrawUsage));fireGeo.setAttribute('color',new T.BufferAttribute(fc,3));const fireMat=new T.PointsMaterial({size:.047,vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,map:glowTx});const fire=new T.Points(fireGeo,fireMat);fire.visible=false;scene.add(fire);
/* Physical photo frame, held in the same camera space. */
const photoGroup=new T.Group();scene.add(photoGroup);photoGroup.visible=false;
let photoTexture=null,photoLoadId=0;const photoMaterial=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true});const photoPlane=mesh(photoGroup,new T.PlaneGeometry(1.38,1.58),photoMaterial,0,0,0,1,1,1,false);photoPlane.castShadow=false;photoPlane.receiveShadow=false;photoPlane.renderOrder=18;
function makePhoto(url,caption=''){const seq=++photoLoadId;let img=new Image();img.crossOrigin='anonymous';function draw(image){if(seq!==photoLoadId)return;if(photoTexture)photoTexture.dispose();photoTexture=texCanvas(768,880,(c,w,h)=>{c.fillStyle='#f1e6ce';c.fillRect(0,0,w,h);c.fillStyle='#355a4a';c.fillRect(34,34,w-68,h-172);if(image){let sw=image.naturalWidth,sh=image.naturalHeight,tw=w-68,th=h-172,scale=Math.max(tw/sw,th/sh);c.save();c.beginPath();c.rect(34,34,tw,th);c.clip();c.drawImage(image,34+(tw-sw*scale)/2,34+(th-sh*scale)/2,sw*scale,sh*scale);c.restore()}c.fillStyle='#6d583e';c.textAlign='center';c.font='34px "KaiTi",serif';c.fillText(caption||'把每一个瞬间珍藏',w/2,h-62,w-85)});photoMaterial.map=photoTexture;photoMaterial.needsUpdate=true}
img.onload=()=>draw(img);img.onerror=()=>{if(url!=='memory.webp'){img.src='memory.webp'}else draw(null)};img.src=url||'memory.webp';}
makePhoto('memory.webp','愿这个冬天永远温暖');
let state='globe',yaw=.35,yawGoal=yaw,pitch=.13,wind=0,time=0,last=performance.now(),active=true,frame=0,camTween=null,giftTween=null,photoTween=null,fireStart=0,finalGlobe=false,photoT=0,awakeLight=0;
const clock=new T.Clock();const look=V(0,2.47,0),destLook=look.clone();let defaultDist;
function calcDist(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();let fov=camera.fov*PI/180,halfH=Math.atan(Math.tan(fov/2)*camera.aspect);let vertical=5.1/(2*Math.tan(fov/2))*(camera.aspect>1?1.30:1.25);let horizontal=4.85/(2*Math.tan(halfH))*(camera.aspect<.75?1.10:1.04);defaultDist=Math.max(vertical,horizontal)}
function orbitPosition(){return V(Math.sin(yaw)*defaultDist,2.45+Math.sin(pitch)*defaultDist,Math.cos(yaw)*defaultDist)}
function resize(){renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.55:2));snowMat.uniforms.dpr.value=renderer.getPixelRatio();calcDist();if(state==='globe'||state==='finale'){camera.position.copy(orbitPosition())}}
calcDist();camera.position.copy(orbitPosition());camera.lookAt(look);window.addEventListener('resize',resize);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function moveCamera(pos,target,dur,onDone){camTween={from:camera.position.clone(),look:look.clone(),to:pos.clone(),target:target.clone(),start:time,dur:opt.reduce?.05:dur,onDone}}
function projectPoint(p){const v=p.clone().project(camera);return {x:(v.x*.5+.5)*innerWidth,y:(-.5*v.y+.5)*innerHeight,z:v.z}}
function animate(tNow){if(!active)return;let elapsed=Math.max(.001,(tNow-last)/1000),dt=Math.min(.06,elapsed);last=tNow;time+=Math.min(.5,elapsed);wind*=Math.pow(.987,dt*60);yaw+=(yawGoal-yaw)*Math.min(1,dt*7);
if(camTween){let a=Math.min(1,(time-camTween.start)/camTween.dur),e=ease(a);camera.position.lerpVectors(camTween.from,camTween.to,e);look.lerpVectors(camTween.look,camTween.target,e);camera.lookAt(look);if(state==='entering'){glassMat.opacity=.68*Math.max(0,1-e*1.45);rimMat.uniforms.alpha.value=Math.max(0,1-e*1.45);if(e>.65){glass.visible=false;rim.visible=false}}if(a>=1){let fn=camTween.onDone;camTween=null;fn?.()}}
else if(state==='globe'||state==='finale'){camera.position.copy(orbitPosition());camera.lookAt(look)}
else if(state==='village'){camera.position.x+=(Math.sin(yaw)*.85+1.08-camera.position.x)*Math.min(1,dt*3);camera.lookAt(look)}
for(const o of smoke){let u=(time*.28+o.i*.25)%1;o.p.position.set(o.a.x+u*.17,o.a.y+u*.48,Math.sin(u*3+o.i)*.07);o.p.scale.setScalar(.10+u*.24);o.p.material.opacity=(1-u)*.22}
for(let i=0;i<trees.length;i++)trees[i].rotation.z=Math.sin(time*.9+i)*(.009+wind*.006);
glassWarm.emissiveIntensity=2.55+Math.sin(time*.7)*.16+(state==='globe'?awakeLight*.95:.4);
if(track.visible)track.children.forEach((m,i)=>{m.material.emissiveIntensity=.85+(opt.reduce?.45:.65+.55*Math.sin(time*3.5-i*.46))});hearth.intensity=3.8+Math.sin(time*6)*.42;
if(giftTween){let a=Math.min(1,(time-giftTween.start)/giftTween.dur),e=ease(a);const lid=mainGift.userData.lid;lid.position.y=mainGift.userData.h+e*.45;lid.position.x=e*.12;lid.rotation.z=-e*.65;lid.rotation.y=e*.40;mainGift.userData.glow.material.opacity=.7+e*.2;if(a>=1){let fn=giftTween.done;giftTween=null;fn?.()}}
if(photoGroup.visible){photoT+=dt;let target=camera.position.clone().lerp(look,.44);target.y+=.025;photoGroup.position.lerp(target,Math.min(1,dt*4));photoGroup.quaternion.copy(camera.quaternion);photoGroup.rotation.z=-.045+Math.sin(photoT*.8)*.013;let easeIn=photoTween?Math.min(1,(time-photoTween)/.85):1;let dist=target.distanceTo(camera.position),visH=2*dist*Math.tan(camera.fov*PI/360),visW=visH*camera.aspect;let sizeFactor=Math.min(visH*.57/1.58,visW*.72/1.38)*(.2+.8*ease(easeIn));photoGroup.scale.setScalar(sizeFactor);if(easeIn>=1)photoTween=null}
const radius=RADIUS*.94;for(let i=0;i<countSnow;i++){let p=particles[i],ang=wind*dt*.54;
if(p.rest>0&&wind<.45){p.rest-=dt;if(p.rest<=0){let r=rand()*1.6,a=rand()*R;p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;p.y=CENTER+Math.sqrt(radius*radius-r*r)*.91;} }
else{p.rest=0;let x=p.x,z=p.z;p.vx+=(Math.sin(time*1.4+p.p)*.045-z*wind*.20-p.vx)*Math.min(1,dt*2.6);p.vz+=(Math.cos(time*1.2+p.p)*.045+x*wind*.20-p.vz)*Math.min(1,dt*2.6);p.vy+=(-p.v*.82+wind*.11*Math.sin(p.p+time*.65)-p.vy)*Math.min(1,dt*1.45);p.x=x+p.vx*dt;p.z=z+p.vz*dt;p.y+=p.vy*dt;let ry=p.y-CENTER,len=Math.hypot(p.x,p.z,ry);if(len>radius){let k=radius/len;p.x*=k;p.z*=k;p.y=CENTER+ry*k;p.vx*=.45;p.vz*=.45;p.vy*=.4}if(p.y<Y+.04){p.y=Y+.04;p.vy=0;p.rest=2+rand()*7;}}
positions.set([p.x,p.y,p.z],i*3)}snowGeo.attributes.position.needsUpdate=true;stars.material.uniforms.t.value=time;
if(state==='finale'){aurora.children.forEach(m=>m.material.uniforms.t.value=time);const e=(time-fireStart)%4.6;for(let i=0;i<fireN;i++){let a=fdata[i],tt=Math.max(0,e-a.g*.23),r=a.vel*Math.min(tt,2.8);let bx=[-2.8,2.6,0,-4,4][a.g],by=[4.5,5,6,4,4.4][a.g];fp.set([bx+Math.cos(a.a)*Math.sin(a.phi)*r,by+Math.cos(a.phi)*r-.27*tt*tt,-2.8+Math.sin(a.a)*Math.sin(a.phi)*r],i*3)}fireGeo.attributes.position.needsUpdate=true;fireMat.opacity=Math.max(0,1-Math.max(0,e-1.5)/3)}
// Update shadows only when scene objects move, and cap the expensive globe render on mobile.
if(frame++===0)renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);requestAnimationFrame(animate)}
requestAnimationFrame(animate);
const ray=new T.Raycaster();function hit(x,y,object){ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);return ray.intersectObject(object,true).length>0}
window.WinterWorld={
 get state(){return state}, get renderer(){return renderer}, setName:namePlate, rotate(dx){if(state==='globe'||state==='village')yawGoal+=dx*.007},
 illuminate(){awakeLight=1;glassWarm.emissiveIntensity=3.2;hemi.intensity=2.5}, shake(){wind=Math.min(4.1,Math.max(wind,2.4)+.8);for(let p of particles){p.rest=0;p.vy=.45+rand()*.85;p.vx+=(rand()-.5)*.7;p.vz+=(rand()-.5)*.7}},
 enter(done){if(state!=='globe')return;state='entering';this.shake();setTimeout(()=>{if(state!=='entering')return;let pos=V(1.05,1.90,2.85),target=V(.25,1.39,.68);moveCamera(pos,target,2.15,()=>{state='village';look.copy(target);done?.()})},opt.reduce?50:750)},
 hunt(i,done){state='hunt';track.visible=true;const p=treasureGifts[i].position;const target=p.clone().add(V(0,.38,0));moveCamera(V(p.x*.45+1.65,2.35,p.z+2.34),target,1.5,done)},
 treasureScreen(i){const g=treasureGifts[Math.min(i,2)];return projectPoint(g.position.clone().add(V(0,.27,0)))},collect(i){treasureGifts[i].visible=false;this.shake()},
 memoryRoom(done){state='roomEntering';track.visible=false;moveCamera(V(-.85,1.57,.85),V(-.95,1.35,.05),1.6,()=>{const c=document.getElementById('curtain');c?.classList?.add('closed');setTimeout(()=>{if(state!=='roomEntering')return;room.visible=true;globe.visible=false;flakes.visible=false;camera.position.set(18,1.68,3.2);look.set(18,1.52,-.75);camera.lookAt(look);state='memories';c?.classList?.remove('closed');photoGroup.visible=true;photoGroup.position.copy(camera.position).lerp(look,.44);photoTween=time;photoT=0;renderer.shadowMap.needsUpdate=true;done?.()},opt.reduce?20:480)})},
 leaveRoom(done){state='leavingRoom';photoGroup.visible=false;const c=document.getElementById('curtain');c?.classList?.add('closed');setTimeout(()=>{if(state!=='leavingRoom')return;room.visible=false;globe.visible=true;flakes.visible=true;camera.position.set(-.85,1.57,.85);look.set(-.95,1.35,.05);camera.lookAt(look);c?.classList?.remove('closed');moveCamera(V(.68,1.85,2.48),V(.28,1.43,1.31),1.75,()=>{state='giftReady';done?.()})},opt.reduce?20:480)},
 giftScreen(){return projectPoint(giftPos)}, hitGift(x,y){return hit(x,y,mainGift)}, openGift(done){if(state!=='giftReady'&&state!=='village')return;state='gift';moveCamera(V(.68,1.85,2.48),V(.28,1.43,1.31),.65,()=>{giftTween={start:time,dur:opt.reduce?.05:1.4,done:()=>{state='giftOpen';done?.()}}})},
 photo(url,caption){makePhoto(url,caption);photoTween=time;}, letter(){state='letter';photoGroup.visible=false;moveCamera(V(.72,1.86,2.6),V(.22,1.45,1.15),.75)}, finalize(done){state='returning';photoGroup.visible=false;wind=2;look.copy(look);yawGoal=yaw=.18;moveCamera(orbitPosition(),V(0,2.47,0),2,()=>{glass.visible=rim.visible=true;glassMat.opacity=.68;rimMat.uniforms.alpha.value=1;state='finale';aurora.visible=true;fire.visible=true;fireStart=time;hemi.intensity=2.7;key.intensity=3.8;renderer.shadowMap.needsUpdate=true;done?.()})},
 reset(){state='globe';document.getElementById('curtain')?.classList?.remove('closed');room.visible=false;globe.visible=true;flakes.visible=true;track.visible=false;treasureGifts.forEach(g=>g.visible=true);camTween=giftTween=null;photoGroup.visible=false;aurora.visible=fire.visible=false;hemi.intensity=2.25;key.intensity=3.75;glass.visible=rim.visible=true;glassMat.opacity=.68;rimMat.uniforms.alpha.value=1;mainGift.userData.lid.position.set(0,mainGift.userData.h,0);mainGift.userData.lid.rotation.set(0,0,0);yawGoal=yaw=.35;look.set(0,2.47,0);camera.position.copy(orbitPosition());camera.lookAt(look);wind=0;for(let p of particles){p.rest=0;p.vy=0;p.vx=0;p.vz=0}awakeLight=0;renderer.shadowMap.needsUpdate=true},
 pause(){active=false}, resume(){if(!active){active=true;last=performance.now();requestAnimationFrame(animate)}}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)WinterWorld.pause();else WinterWorld.resume()});
})();
