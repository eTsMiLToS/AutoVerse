import {buildHall,allowed,height} from './hall.js'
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
const models=[
  ['Ion GT','#427aff',0],['Vela S','#ff5024',1],
  ['Apex R','#41dcb6',2],['Nova RS','#edeff2',0],
  ['Sol GT','#ffbb22',1],['Pulse X','#cf2545',2],
  ['Vento','#a377ff',1],['Orbit S','#52abe8',0],
  ['Flux R','#caff51',2],['Luna GT','#cbc6b9',1]
]
const cars=models.map(spec=>makeCar(...spec))
cars.forEach(({root},i)=>{
  root.position.set(i%2?9:-9,.09,16-8*Math.floor(i/2))
  root.rotation.y=i%2?0:Math.PI
  scene.add(root)
})
gallery(scene,cars)
const doors=buildHall(scene)
const walker=new T.Vector3(0,1.62,31)
const walk={yaw:0,pitch:.065}
let selected=null,near=null,inside=false,side=1,pose=walk,distance=5,zone=''
const keys=new Set()
const clamp=T.MathUtils.clamp
function refresh(){
  const car=selected||near
  const upstairs=walker.z<=-19.35
  document.querySelector('h1').textContent=car?.name||zone
  document.querySelector('header span').textContent=upstairs?'02 / MOTORSPORT':'01 / MOTOR GALLERY'
  ui('guide').hidden=!!selected
  ui('mode').textContent=inside?(side===1?'DRIVER':'PASSENGER'):selected?'EXTERIOR   /   SCROLL TO ZOOM':car?String(cars.indexOf(car)+1).padStart(2,'0')+'   /   10':upstairs?'FORMULA   /   SUPERBIKES':zone==='Reception'?'M   /   OPEN DIRECTORY':'W   /   WALK FORWARD'
  ui('inspect').hidden=!!selected||(!near&&zone!=='Reception')
  ui('inspect').textContent=near?'E   Inspect vehicle':'E   Ask the manager'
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
  if(!selected&&!near&&zone==='Reception')return showMap()
  if(!selected&&!near)return
  selected=selected?null:near
  changeView(false)
  if(!selected){
    pose=walk
    // Move clear if a door swung into the stored walking position.
    if(near.open && Math.abs(walker.x-near.root.position.x)<2.65 && Math.abs(walker.z-near.root.position.z)<2.8)
      walker.z=near.root.position.z+Math.sign(walker.z-near.root.position.z)*2.8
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
  if(e.code==='KeyM'&&!selected){
    if(directory.open)directory.close()
    else showMap()
    return
  }
  if(directory.open)return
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

// Reception directory also provides shortcuts for a short classroom demo.
const directory=document.querySelector('dialog')
function showMap(){
  keys.clear()
  directory.showModal()
}
ui('guide').onclick=showMap
ui('close').onclick=()=>directory.close()
function stop(label,x,z,yaw=0,pitch=-.12){
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=()=>{
    walker.set(x,1.62,z)
    Object.assign(walk,{yaw,pitch})
    directory.close()
    updateLocation()
  }
  ui('stops').append(button)
}
stop('Reception',-3.9,25.6,0,-.18)
stop('Entrance',0,31,0,.065)
cars.forEach(({name,root:{position:p}},i)=>{
  const s=Math.sign(p.x)
  stop((i+1)+' · '+name,p.x-s*3.35,p.z+3.45,-s*.77,-.16)
})
stop('Staircase',0,-4,0,.24)
stop('Motorsport',1.8,-20.3,-.67,-.17)
stop('Balcony',0,-19.58,Math.PI,-.32)
stop('Superbikes',9,-22.6,-.72,-.18)

function updateLocation(){
  const upstairs=walker.z<=-19.35
  const onSteps=Math.abs(walker.x)<2.35&&walker.z< -8&&!upstairs
  walker.y=1.62+(upstairs?6:onSteps?height(walker.z):0)
  const nextZone=upstairs?'Motorsport':onSteps?'Upstairs':walker.z>27?'Welcome':walker.z>19&&walker.x<1.6&&walker.x> -7?'Reception':'Sports cars'
  let target=null,range=5.35
  if(!upstairs&&!onSteps)for(const car of cars){
    const p=car.root.position
    const d=Math.hypot(walker.x-p.x,walker.z-p.z)
    if(d<range){target=car;range=d}
  }
  if(target!==near||zone!==nextZone){near=target;zone=nextZone;refresh()}
}
function move(dt){
  const entering=Math.abs(walker.z-27)<3.15&&Math.abs(walker.x)<2.6
  doors.forEach((door,i)=>{
    door.position.x=T.MathUtils.damp(door.position.x,(i?1:-1)*(entering?3.05:1),7,dt)
  })
  const axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b))
  const step=new T.Vector3(axis('D','A'),0,axis('S','W')).normalize()
  step.applyAxisAngle(new T.Vector3(0,1,0),walk.yaw).multiplyScalar(dt*5.4)
  // Resolve each axis separately so visitors slide along obstacles.
  for(const axis of ['x','z']){
    const next=walker.clone()
    next[axis]+=step[axis]
    if(allowed(next.x,next.z,doors,cars,walker))walker.copy(next)
  }
  updateLocation()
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
    camera.position.set(.22,1.16,.43*side).applyQuaternion(selected.root.quaternion).add(selected.root.position)
    camera.rotation.set(pose.pitch,pose.yaw+selected.root.rotation.y,0)
  }else{
    const center=selected.root.position.clone()
    center.y=.56
    camera.position.setFromSphericalCoords(distance,Math.PI/2-pose.pitch,pose.yaw+selected.root.rotation.y).add(center)
    camera.lookAt(center)
  }
  renderer.render(scene,camera)
}
refresh()
renderer.setAnimationLoop(frame)
