import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bc0c8);
scene.fog=new THREE.Fog(0x9bc0c8,65,190);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,260);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=false;
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9efff,0x59604b,2.0));
const sun=new THREE.DirectionalLight(0xffedc8,2.2);sun.position.set(-35,65,25);scene.add(sun);
const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const grass=mat(0x567b55),asphalt=mat(0x30383b),sidewalk=mat(0x929895),white=mat(0xe5e4d7),yellow=mat(0xe9c65b);
const boxGeo=new THREE.BoxGeometry(1,1,1);
function cube(x,y,z,sx,sy,sz,material,parent=scene){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
cube(0,-.28,0,210,.5,210,grass);
const roadMat=asphalt;
for(let i=-2;i<=2;i++){
 const p=i*34;
 cube(p,.005,0,12,.12,210,roadMat);cube(0,.006,p,210,.12,12,roadMat);
 cube(p+7,.01,0,2,.16,210,sidewalk);cube(p-7,.01,0,2,.16,210,sidewalk);
 cube(0,.01,p+7,210,.16,2,sidewalk);cube(0,.01,p-7,210,.16,2,sidewalk);
 for(let n=-5;n<=5;n++){cube(p,.085,n*18, .16,.025,6,yellow);cube(n*18,.085,p,6,.025,.16,yellow)}
}
const buildingMats=[0x8b9ba0,0xc0b7a4,0x777f89,0xb2a28d,0x697d83,0xd0c8b7].map(c=>mat(c));
const windowMats=[mat(0x526e78),mat(0x8ca8ae),mat(0x394d59)];
let seed=23;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let x=-90;x<=90;x+=17)for(let z=-90;z<=90;z+=17){
 if(Math.abs(x%34)<10||Math.abs(z%34)<10)continue;
 const w=8+rand()*5,d=8+rand()*5,h=8+rand()*24;
 const b=cube(x,h/2,z,w,h,d,buildingMats[Math.floor(rand()*buildingMats.length)]);
 b.position.x=x+(rand()-.5)*2;b.position.z=z+(rand()-.5)*2;
 const win=windowMats[Math.floor(rand()*windowMats.length)];
 for(let yy=3;yy<h-1;yy+=3)for(let xx=-w/2+1;xx<w/2-0.5;xx+=2.2){
  cube(b.position.x+xx,yy,b.position.z+d/2+.025,1,.95,.06,win);
  cube(b.position.x+xx,yy,b.position.z-d/2-.025,1,.95,.06,win);
 }
}
function makeTree(x,z){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.4,5),mat(0x76513a));trunk.position.y=1.2;g.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,1),mat(0x39764b));crown.position.y=3;g.add(crown);g.position.set(x,0,z);scene.add(g)}
for(let i=0;i<55;i++){let x=(rand()-.5)*190,z=(rand()-.5)*190;if(Math.abs(x%34)>9&&Math.abs(z%34)>9)makeTree(x,z)}
function makeCar(color,x,z,rotation=0){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.2,.75,4.1),mat(color,.65));body.position.y=.8;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.8,2),mat(0x253b48,.4));cabin.position.set(0,1.48,-.15);g.add(cabin);
 const glass=new THREE.Mesh(new THREE.BoxGeometry(1.72,.5,1.9),mat(0x7fa5b3,.3));glass.position.set(0,1.55,-.15);g.add(glass);
 for(const xx of [-1,1])for(const zz of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x15191c));w.rotation.z=Math.PI/2;w.position.set(xx,.43,zz);g.add(w)}
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);return g;
}
const cars=[makeCar(0x3977a8,4,4),makeCar(0xb64e43,24,-12,.8),makeCar(0xd4b44c,-27,23,-1.1),makeCar(0x586b61,48,42,Math.PI/2)];
const player=new THREE.Group();
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.85,3,6),mat(0x263f69));torso.position.y=1.25;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),mat(0xc58f68));head.position.y=2.12;player.add(head);
const legMat=mat(0x202c39);
for(const x of [-.23,.23]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.6,2,5),legMat);leg.position.set(x,.48,0);player.add(leg)}
player.position.set(0,0,9);scene.add(player);
const state={drive:false,car:null,speed:0,heading:0,moveX:0,moveY:0,gas:false,brake:false,camYaw:0};
const v=new THREE.Vector3(),clock=new THREE.Clock();
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');
let joyId=null;
function setJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=35,len=Math.hypot(dx,dy),k=Math.min(1,max/(len||1));state.moveX=dx*k/max;state.moveY=dy*k/max;stick.style.transform=`translate(${dx*k}px,${dy*k}px)`}
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);setJoy(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)setJoy(e)});
function releaseJoy(){joyId=null;state.moveX=state.moveY=0;stick.style.transform='translate(0,0)'}
joy.addEventListener('pointerup',releaseJoy);joy.addEventListener('pointercancel',releaseJoy);
function hold(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();state[key]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>state[key]=false))}
hold('gasBtn','gas');hold('brakeBtn','brake');
let toastTimer;function toast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900)}
function nearestCar(){let best=null,dist=5;for(const c of cars){const d=c.position.distanceTo(player.position);if(d<dist){best=c;dist=d}}return best}
document.querySelector('#enterBtn').addEventListener('click',()=>{
 if(state.drive){state.drive=false;player.visible=true;player.position.copy(state.car.position).add(new THREE.Vector3(2,0,0));state.car=null;state.speed=0;toast('Siz mashinadan tushdingiz');}
 else{const c=nearestCar();if(!c){toast('Mashina yoniga boring');return}state.drive=true;state.car=c;player.visible=false;toast('Mashina boshqaruvi yoqildi')}
 document.querySelector('#enterBtn').textContent=state.drive?'TUSHISH':'MASHINA';
 document.querySelector('#speedPanel').style.display=state.drive?'block':'none';
});
document.querySelector('#lookBtn').addEventListener('click',()=>{state.camYaw+=Math.PI/2;toast('Kamera yo‘nalishi o‘zgardi')});
document.querySelector('#mapBtn').addEventListener('click',()=>document.querySelector('#mapOverlay').classList.remove('hidden'));
document.querySelector('#closeMap').addEventListener('click',()=>document.querySelector('#mapOverlay').classList.add('hidden'));
const forward=new THREE.Vector3();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(state.drive&&state.car){
  state.speed+=(state.gas?19:0)*dt-(state.brake?30:0)*dt-(state.gas?0:8)*dt;
  state.speed=THREE.MathUtils.clamp(state.speed,-5,36);
  state.car.rotation.y-=state.moveX*dt*(.65+Math.abs(state.speed)*.025);
  forward.set(Math.sin(state.car.rotation.y),0,Math.cos(state.car.rotation.y));
  state.car.position.addScaledVector(forward,state.speed*dt);
  camera.position.lerp(new THREE.Vector3(state.car.position.x-forward.x*8,5.2,state.car.position.z-forward.z*8),1-Math.exp(-4*dt));
  camera.lookAt(state.car.position.x,1.2,state.car.position.z);
 }else{
  const moving=Math.abs(state.moveX)+Math.abs(state.moveY)>.08;
  if(moving){const angle=Math.atan2(state.moveX,-state.moveY)+camera.rotation.y;state.heading=angle;player.rotation.y=angle;player.position.x+=Math.sin(angle)*dt*5.4;player.position.z+=Math.cos(angle)*dt*5.4}
  const target=new THREE.Vector3(player.position.x-Math.sin(state.heading+state.camYaw)*7,4.4,player.position.z-Math.cos(state.heading+state.camYaw)*7);
  camera.position.lerp(target,1-Math.exp(-5*dt));camera.lookAt(player.position.x,1.1,player.position.z);
  state.speed=0;
 }
 document.querySelector('#speed').textContent=Math.round(Math.abs(state.speed)*3.6);
 renderer.render(scene,camera);
}
camera.position.set(0,5,0);animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.45))});
setTimeout(()=>document.querySelector('#loading').classList.add('done'),900);
document.querySelector('#speedPanel').style.display='none';
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
