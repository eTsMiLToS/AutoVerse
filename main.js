import * as T from './vendor/three.module.min.js'
import {makeCar} from './car.js'
import {gallery} from './gallery.js'

const ui=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({antialias:true})
const canvas=renderer.domElement
document.body.prepend(canvas)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.025,80)
camera.rotation.order='YXZ'
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',resize)
resize()
const cars=[makeCar('Ion GT','#427aff',0),makeCar('Vela S','#ff5024',1),makeCar('Apex R','#41dcb6',2)]
cars.forEach(({root},i)=>{
  root.position.set((i-1)*9,.09,0)
  scene.add(root)
})
gallery(scene,cars)

// Walking pose is kept separately so leaving inspection restores the visitor.
const walker=new T.Vector3(-3.1,1.57,4.35)
const walk={yaw:-.62,pitch:-.135}
let selected=null,near=null,inside=false,side=1,pose=walk,distance=5
const keys=new Set()
const clamp=T.MathUtils.clamp
function refresh(){
  const car=selected||near
  document.querySelector('h1').textContent=car?.name||'Explore'
  ui('mode').textContent=inside?(side===1?'DRIVER':'PASSENGER'):selected?'EXTERIOR   /   SCROLL TO ZOOM':car?'0'+(cars.indexOf(car)+1)+'   /   03':'WALK TO A VEHICLE'
  ui('inspect').hidden=!!selected||!near
  ui('actions').hidden=!selected
  document.querySelector('footer').textContent=selected?'Mouse drag   /   '+(inside?'Look around':'Orbit')+'     ·     Esc   /   Exit':'WASD   /   Walk     ·     Mouse drag   /   Look'
  if(!selected)return
  ui('view').textContent=(inside?'Exterior':'Interior')+' · C'
  ui('seat').hidden=!inside
  ui('door').textContent=(car.open?'Close':'Open')+' doors · F'
  ui('finish').textContent=car.matte?'Matte':'Metallic'
  for(const button of ui('palette').children)
    button.setAttribute('aria-pressed',car.paint.color.getHexString()===button.value.slice(1))
}
function changeView(interior){
  inside=interior
  camera.fov=inside?78:60
  camera.updateProjectionMatrix()
  document.querySelector('h1').hidden=inside
  side=1
  pose=inside?{yaw:Math.PI/2,pitch:-.36}:{yaw:-.83,pitch:.22}
  distance=5
  refresh()
}
function inspect(){
  if(!selected&&!near)return
  selected=selected?null:near
  changeView(false)
  if(!selected){
    pose=walk
    // Move clear if a door swung into the stored walking position.
    if(near.open && Math.abs(walker.x-near.root.position.x)<2.65 && Math.abs(walker.z)<2.8)
      walker.z=Math.sign(walker.z)*2.8
  }
}
ui('inspect').onclick=ui('exit').onclick=inspect
ui('view').onclick=()=>changeView(!inside)
ui('seat').onclick=()=>{side*=-1;refresh()}
ui('door').onclick=()=>{selected.open=!selected.open;refresh()}
ui('finish').onclick=()=>{
  selected.matte=!selected.matte
  for(const mat of [selected.paint,selected.striped]){
    mat.roughness=selected.matte ? .88:.23
    mat.metalness=selected.matte ? .02:.55
  }
  refresh()
}
for(const [name,color] of Object.entries({Orange:'#ff5024',Blue:'#427aff',Mint:'#41dcb6',Pearl:'#eeeeeb',Graphite:'#303039',Gold:'#ffbb22'})){
  const button=document.createElement('button')
  button.title=name
  button.setAttribute('aria-label',name)
  button.style.background=button.value=color
  button.onclick=()=>{
    selected.paint.color.set(color)
    selected.striped.color.set(color)
    refresh()
  }
  ui('palette').append(button)
}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  keys.add(e.code)
  if(e.code==='KeyE'||(selected&&e.code==='Escape'))inspect()
  else if(selected){
    if(e.code==='KeyC')ui('view').click()
    if(e.code==='KeyQ'&&inside)ui('seat').click()
    if(e.code==='KeyF')ui('door').click()
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>keys.clear())
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  const orbit=selected&&!inside
  pose.yaw-=e.movementX*.005
  pose.pitch=clamp(pose.pitch-e.movementY*.005,orbit ? .04:-1.25,1.25)
  if(inside)pose.yaw=clamp(pose.yaw,.05,Math.PI-.05)
}
canvas.onwheel=e=>{distance=clamp(distance+e.deltaY*.004,3.55,5.75)}

function move(dt){
  const axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b))
  const step=new T.Vector3(axis('D','A'),0,axis('S','W')).normalize()
  step.applyAxisAngle(new T.Vector3(0,1,0),walk.yaw).multiplyScalar(dt*3.6)
  // Resolve each axis separately so visitors slide along obstacles.
  for(const axis of ['x','z']){
    const next=walker.clone()
    next[axis]+=step[axis]
    if(Math.abs(next.x)>14.2||Math.abs(next.z)>8.45)continue
    if(cars.some(c=>Math.abs(next.x-c.root.position.x)<2.65&&Math.abs(next.z)<(c.open?2.75:1.36)))continue
    walker.copy(next)
  }
  const closest=cars.reduce((a,b)=>Math.abs(a.root.position.x-walker.x)<Math.abs(b.root.position.x-walker.x)?a:b)
  const target=Math.hypot(walker.x-closest.root.position.x,walker.z)<5.5?closest:null
  if(target!==near){near=target;refresh()}
}
const clock=new T.Clock()
function frame(){
  const dt=Math.min(.05,clock.getDelta())
  for(const car of cars)for(const {door,s} of car.hinges)
    door.rotation.y=T.MathUtils.damp(door.rotation.y,car.open?-s*1.12:0,6,dt)
  if(!selected){
    move(dt)
    camera.position.copy(walker)
    camera.rotation.set(walk.pitch,walk.yaw,0)
  }else if(inside){
    camera.position.set(.22,1.16,.43*side).add(selected.root.position)
    camera.rotation.set(pose.pitch,pose.yaw,0)
  }else{
    const center=selected.root.position.clone()
    center.y=.56
    camera.position.setFromSphericalCoords(distance,Math.PI/2-pose.pitch,pose.yaw).add(center)
    camera.lookAt(center)
  }
  renderer.render(scene,camera)
}
refresh()
renderer.setAnimationLoop(frame)
