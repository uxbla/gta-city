import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s);
const stage=$('#stage'),root=$('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9db7b8);
scene.fog=new THREE.Fog(0x9db7b8,105,290);
const camera=new THREE.PerspectiveCamera(58,16/9,.1,420);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
renderer.setSize(stage.clientWidth,stage.clientHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdceeff,0x59604a,1.65));
const sun=new THREE.DirectionalLight(0xffedcf,2.6);
sun.position.set(-65,95,45);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-100;sun.shadow.camera.right=100;
sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;
sun.shadow.bias=-.00025;
scene.add(sun);
const fill=new THREE.DirectionalLight(0xb8d8ff,.45);fill.position.set(45,25,-50);scene.add(fill);

const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const boxGeo=new THREE.BoxGeometry(1,1,1);
function cube(x,y,z,sx,sy,sz,material,parent=scene,shadow=true){
 const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);
 m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;
}
const grass=mat(0x637c58),asphalt=mat(0x30383a),sidewalk=mat(0xaaa99c),lineMat=mat(0xe7d7a3),concrete=mat(0x9b9b91);
cube(0,-.35,0,330,.6,330,grass);
for(let i=-3;i<=3;i++){
 const p=i*38;
 cube(p,.005,0,13,.12,330,asphalt);cube(0,.006,p,330,.12,13,asphalt);
 cube(p+7.8,.02,0,2.4,.2,330,sidewalk);cube(p-7.8,.02,0,2.4,.2,330,sidewalk);
 cube(0,.02,p+7.8,330,.2,2.4,sidewalk);cube(0,.02,p-7.8,330,.2,2.4,sidewalk);
 for(let n=-8;n<=8;n++){cube(p,.09,n*19,.16,.025,6,lineMat,scene,false);cube(n*19,.09,p,6,.025,.16,lineMat,scene,false)}
}
const buildingColors=[0x9b9d98,0xb8b0a1,0x777f80,0xc0b9a8,0x65777b,0xd0c9b9,0x8d8277];
const glassColors=[0x42616c,0x597783,0x324b58,0x8aa3a4];
let seed=7231;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let x=-135;x<=135;x+=19)for(let z=-135;z<=135;z+=19){
 if(Math.abs(x%38)<11||Math.abs(z%38)<11)continue;
 const w=9+rand()*5,d=9+rand()*5,h=10+rand()*34;
 const wall=mat(buildingColors[Math.floor(rand()*buildingColors.length)]);
 const b=cube(x,h/2,z,w,h,d,wall);
 const glass=mat(glassColors[Math.floor(rand()*glassColors.length)],.3,.12);
 for(let yy=2.8;yy<h-1.5;yy+=2.7){
  for(let xx=-w/2+1.2;xx<w/2-1;xx+=2.1){
   cube(x+xx,yy,z+d/2+.035,1.15,1.35,.07,glass,b.parent,false);
   cube(x+xx,yy,z-d/2-.035,1.15,1.35,.07,glass,b.parent,false);
  }
  for(let zz=-d/2+1.2;zz<d/2-1;zz+=2.1){
   cube(x+w/2+.035,yy,z+zz,.07,1.35,1.15,glass,b.parent,false);
   cube(x-w/2-.035,yy,z+zz,.07,1.35,1.15,glass,b.parent,false);
  }
 }
 cube(x,h+.12,z,w+.25,.25,d+.25,mat(0x777b76),scene,false);
}
function makeTree(x,z){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,2.6,8),mat(0x69503a));trunk.position.y=1.3;trunk.castShadow=true;g.add(trunk);
 const crownMat=mat(0x416b45);
 for(let i=0;i<4;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15+rand()*.35,1),crownMat);crown.position.set((rand()-.5)*1.1,2.8+rand()*1.2,(rand()-.5)*1.1);crown.castShadow=true;g.add(crown)}
 g.position.set(x,0,z);scene.add(g);
}
for(let i=0;i<100;i++){
 const x=(rand()-.5)*300,z=(rand()-.5)*300;
 if(Math.abs(x%38)>10&&Math.abs(z%38)>10)makeTree(x,z);
}
function makeLamp(x,z,rot=0){
 const g=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,5.4,8),mat(0x343b3d));pole.position.y=2.7;g.add(pole);
 const arm=cube(.55,5.25,0,1.2,.09,.1,mat(0x343b3d),g,false);
 const bulb=new THREE.Mesh(new THREE.BoxGeometry(.48,.14,.32),mat(0xffe9ad,.3));bulb.position.set(1.05,5.1,0);g.add(bulb);
 g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
}
for(let p=-114;p<=114;p+=38){makeLamp(p+9,-9);makeLamp(-9,p+9,Math.PI/2)}

const carPaint=c=>new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.48});
function makeCar(color,x,z,rotation=0){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.15,.68,4.35),carPaint(color));body.position.y=.78;body.castShadow=true;g.add(body);
 const hood=cube(0,1.08,1.25,2.05,.12,1.45,carPaint(color),g);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.82,2.15),mat(0x253b45,.24,.22));cabin.position.set(0,1.48,-.25);cabin.castShadow=true;g.add(cabin);
 const roof=cube(0,1.91,-.27,1.65,.12,1.75,carPaint(color),g);
 const windowMat=new THREE.MeshStandardMaterial({color:0x80a7b2,roughness:.15,metalness:.2,transparent:true,opacity:.72});
 for(const side of [-1,1])cube(side*.875,1.52,-.25,.035,.48,1.72,windowMat,g,false);
 for(const xx of [-1,1])for(const zz of [-1.4,1.4]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,16),mat(0x15191b,.95));wheel.rotation.z=Math.PI/2;wheel.position.set(xx,.42,zz);wheel.castShadow=true;g.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.25,12),mat(0x9ba3a2,.35,.7));hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);g.add(hub);
 }
 for(const xx of [-.72,.72]){cube(xx,.78,2.19,.38,.2,.05,mat(0xffe8bd,.25),g,false);cube(xx,.78,-2.19,.38,.2,.05,mat(0xc7352f,.25),g,false)}
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);return g;
}
const cars=[makeCar(0x315f83,4,4),makeCar(0xa64236,24,-12,.8),makeCar(0xc5a348,-27,23,-1.1),makeCar(0x52665b,48,42,Math.PI/2)];

function makePerson(){
 const person=new THREE.Group();
 const skin=mat(0xb77f5e),shirt=mat(0x263d56),pants=mat(0x252b32),shoe=mat(0x171b1f),hair=mat(0x211d1b);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.68,6,10),shirt);torso.position.y=1.48;torso.castShadow=true;person.add(torso);
 const pelvis=cube(0,.94,0,.58,.34,.34,pants,person);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.22,10),skin);neck.position.y=1.99;person.add(neck);
 const head=new THREE.Group();head.position.y=2.22;person.add(head);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.255,18,14),skin);face.scale.set(.88,1.12,.9);face.castShadow=true;head.add(face);
 const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.26,16,10,0,Math.PI*2,0,Math.PI*.55),hair);hairCap.position.y=.09;head.add(hairCap);
 const eyeMat=mat(0x17191a);
 for(const x of [-.095,.095]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),eyeMat);eye.position.set(x,.025,.218);head.add(eye)}
 const makeLimb=(x,y,len,r,material)=>{
  const pivot=new THREE.Group();pivot.position.set(x,y,0);
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,5,8),material);mesh.position.y=-len/2;mesh.castShadow=true;pivot.add(mesh);person.add(pivot);return pivot;
 };
 const arms=[makeLimb(-.48,1.76,.62,.13,shirt),makeLimb(.48,1.76,.62,.13,shirt)];
 const legs=[makeLimb(-.2,.86,.72,.16,pants),makeLimb(.2,.86,.72,.16,pants)];
 for(let i=0;i<2;i++){
  const foot=cube(i===0?-.2:.2,.08,.13,.28,.16,.48,shoe,person);foot.castShadow=true;
 }
 return {group:person,arms,legs,head};
}
const human=makePerson(),player=human.group;player.position.set(0,0,9);scene.add(player);
const state={drive:false,car:null,speed:0,heading:0,moveX:0,moveY:0,gas:false,brake:false,camYaw:0};
const clock=new THREE.Clock(),forward=new THREE.Vector3();
const joy=$('#joystick'),stick=$('#stick');let joyId=null;
function setJoy(e){
 const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=34,len=Math.hypot(dx,dy),k=Math.min(1,max/(len||1));
 state.moveX=dx*k/max;state.moveY=dy*k/max;stick.style.transform=`translate(${dx*k}px,${dy*k}px)`;
}
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);setJoy(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)setJoy(e)});
function releaseJoy(){joyId=null;state.moveX=state.moveY=0;stick.style.transform='translate(0,0)'}
joy.addEventListener('pointerup',releaseJoy);joy.addEventListener('pointercancel',releaseJoy);
function hold(id,key){
 const el=$('#'+id);el.addEventListener('pointerdown',e=>{e.preventDefault();state[key]=true;el.setPointerCapture(e.pointerId)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>state[key]=false));
}
hold('gasBtn','gas');hold('brakeBtn','brake');
let toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800)}
function nearestCar(){let best=null,distance=5;for(const car of cars){const d=car.position.distanceTo(player.position);if(d<distance){best=car;distance=d}}return best}
$('#enterBtn').addEventListener('click',()=>{
 if(state.drive){state.drive=false;player.visible=true;player.position.copy(state.car.position).add(new THREE.Vector3(2,0,0));state.car=null;state.speed=0;toast('Mashinadan tushdingiz')}
 else{const car=nearestCar();if(!car){toast('Mashina yoniga boring');return}state.drive=true;state.car=car;player.visible=false;toast('Mashina boshqaruvi yoqildi')}
 $('#enterBtn').textContent=state.drive?'TUSHISH':'MASHINA';$('#speedPanel').style.display=state.drive?'block':'none';
});
$('#lookBtn').addEventListener('click',()=>{state.camYaw+=Math.PI/2;toast('Kamera burildi')});
$('#mapBtn').addEventListener('click',()=>$('#mapOverlay').classList.remove('hidden'));
$('#closeMap').addEventListener('click',()=>$('#mapOverlay').classList.add('hidden'));

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 if(state.drive&&state.car){
  state.speed+=(state.gas?18:0)*dt-(state.brake?28:0)*dt-(state.gas?0:6)*dt;
  state.speed=THREE.MathUtils.clamp(state.speed,-5,38);
  state.car.rotation.y-=state.moveX*dt*(.65+Math.abs(state.speed)*.024);
  forward.set(Math.sin(state.car.rotation.y),0,Math.cos(state.car.rotation.y));
  state.car.position.addScaledVector(forward,state.speed*dt);
  const target=new THREE.Vector3(state.car.position.x-forward.x*9,5.4,state.car.position.z-forward.z*9);
  camera.position.lerp(target,1-Math.exp(-3.8*dt));camera.lookAt(state.car.position.x,1.1,state.car.position.z);
 }else{
  const moving=Math.abs(state.moveX)+Math.abs(state.moveY)>.08;
  if(moving){
   const angle=Math.atan2(state.moveX,-state.moveY)+camera.rotation.y;
   state.heading=angle;player.rotation.y=angle;
   const speed=5.0;player.position.x+=Math.sin(angle)*dt*speed;player.position.z+=Math.cos(angle)*dt*speed;
   const stride=Math.sin(clock.elapsedTime*10)*.62;
   human.legs[0].rotation.x=stride;human.legs[1].rotation.x=-stride;
   human.arms[0].rotation.x=-stride*.65;human.arms[1].rotation.x=stride*.65;
   human.head.rotation.y=Math.sin(clock.elapsedTime*1.5)*.025;
  }else{
   human.legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,8,dt));
   human.arms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,8,dt));
  }
  const target=new THREE.Vector3(player.position.x-Math.sin(state.heading+state.camYaw)*8,4.8,player.position.z-Math.cos(state.heading+state.camYaw)*8);
  camera.position.lerp(target,1-Math.exp(-4.5*dt));camera.lookAt(player.position.x,1.25,player.position.z);state.speed=0;
 }
 $('#speed').textContent=Math.round(Math.abs(state.speed)*3.6);
 renderer.render(scene,camera);
}
camera.position.set(0,5,0);animate();
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;
 camera.aspect=16/9;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
}
addEventListener('resize',resize);
setTimeout(()=>$('#loading').classList.add('done'),1100);
$('#speedPanel').style.display='none';
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
