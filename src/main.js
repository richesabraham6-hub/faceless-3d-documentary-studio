import * as THREE from 'three';
import './style.css';

const DURATION = 120;
const stage = document.querySelector('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(stage.clientWidth, stage.clientHeight);
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101a2b');
scene.fog = new THREE.Fog('#101a2b', 13, 35);
const camera = new THREE.PerspectiveCamera(42, stage.clientWidth / stage.clientHeight, .1, 100);
camera.position.set(0, 4, 10);
scene.add(new THREE.HemisphereLight(0xc9e4ff, 0x263044, 2));
const sun = new THREE.DirectionalLight(0xffd6a0, 3);
sun.position.set(-4, 8, 5); sun.castShadow = true; scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({color:'#294b42'}));
ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
const standMat = new THREE.MeshStandardMaterial({color:'#24344d'});
for(let i=0;i<12;i++){
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2+(i%3)*.25,5),standMat);
  stand.position.set(-7+i*1.25,.6,-7); stand.castShadow=true; scene.add(stand);
}
for(const x of [-6,6]){
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,6,8),new THREE.MeshStandardMaterial({color:'#9aa8ba',metalness:.6}));
  pole.position.set(x,3,-5); scene.add(pole);
  const lamp = new THREE.PointLight(0xb8d9ff,35,18); lamp.position.set(x,6.2,-5); scene.add(lamp);
}

// Stylised placeholder footballer assembled from simple geometry.
const player = new THREE.Group(); scene.add(player);
const skin = new THREE.MeshStandardMaterial({color:'#986344'});
const shirt = new THREE.MeshStandardMaterial({color:'#e8e9ee'});
const shorts = new THREE.MeshStandardMaterial({color:'#202a3b'});
const bootMat = new THREE.MeshStandardMaterial({color:'#10131a'});
function capsule(r,l,m){const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,10),m);o.castShadow=true;return o;}
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,6,12),shirt); torso.position.y=1.75; torso.castShadow=true; player.add(torso);
const head = new THREE.Mesh(new THREE.SphereGeometry(.34,24,18),skin); head.position.y=2.55; player.add(head);
const hair = new THREE.Mesh(new THREE.SphereGeometry(.345,24,12,0,Math.PI*2,0,Math.PI*.48),new THREE.MeshStandardMaterial({color:'#171717'})); hair.position.y=2.62; player.add(hair);
const shortsMesh = new THREE.Mesh(new THREE.BoxGeometry(.72,.38,.38),shorts); shortsMesh.position.y=1.12; player.add(shortsMesh);
const legs=[], arms=[];
for(const side of [-1,1]){
 const leg=capsule(.13,.72,shorts); leg.position.set(side*.2,.55,0); player.add(leg); legs.push(leg);
 const boot=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.38),bootMat); boot.position.set(side*.2,.12,.12); player.add(boot);
 const arm=capsule(.105,.65,shirt); arm.position.set(side*.53,1.75,0); arm.rotation.z=side*-.35; player.add(arm); arms.push(arm);
}
const ball = new THREE.Mesh(new THREE.SphereGeometry(.22,24,18),new THREE.MeshStandardMaterial({color:'#f4f5f7'}));
ball.castShadow=true; scene.add(ball);

const chapters=[['CHAPTER 01','A dream begins'],['CHAPTER 02','Leaving home'],['CHAPTER 03','The breakthrough'],['CHAPTER 04','A new level'],['CHAPTER 05','A global icon'],['CHAPTER 06','The legacy']];
const scrub=document.querySelector('#scrub'), playButton=document.querySelector('#play');
let playing=true, start=performance.now(), paused=0;
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;

function seek(t){
 t=THREE.MathUtils.clamp(t,0,DURATION);
 const chapter=Math.min(5,Math.floor(t/20)), stride=Math.sin(t*7.5);
 player.position.set(Math.sin(t*.38)*1.4,Math.abs(Math.sin(t*7.5))*.06,0);
 player.rotation.y=Math.sin(t*.55)*.28;
 legs[0].rotation.x=stride*.65; legs[1].rotation.x=-stride*.65;
 arms[0].rotation.x=-stride*.45; arms[1].rotation.x=stride*.45;
 ball.position.set(1.1+Math.sin(t*2.4)*.8,.23+Math.abs(Math.sin(t*2.4))*.12,.3);
 ball.rotation.set(t*3,0,t*2);
 camera.position.set(Math.sin(t*.22)*1.2,3.8+Math.sin(t*.5)*.25,10);
 camera.lookAt(0,1.25,0);
 document.querySelector('#chapter').textContent=chapters[chapter][0];
 document.querySelector('#scene-title').textContent=chapters[chapter][1];
 document.querySelector('#timecode').textContent=`${fmt(t)} / 02:00`;
 document.querySelector('#time-label').textContent=fmt(t);
 scrub.value=t; renderer.render(scene,camera);
}
function loop(now){if(playing)seek(((now-start)/1000)%DURATION);requestAnimationFrame(loop);}
playButton.onclick=()=>{playing=!playing;playButton.textContent=playing?'Pause':'Play';if(playing)start=performance.now()-paused*1000;else paused=Number(scrub.value);};
scrub.oninput=()=>{playing=false;playButton.textContent='Play';paused=Number(scrub.value);seek(paused);};
window.addEventListener('resize',()=>{camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight);});
seek(0);requestAnimationFrame(loop);
