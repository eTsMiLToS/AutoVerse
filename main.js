import {specs,prepare,configure,requestModel} from './vehicles.js'
import {buildHall,allowed,height} from './hall.js'
import * as T from './vendor/three.module.min.js'
import {makeCar} from './car.js'
import {gallery} from './gallery.js'

const ui=id=>document.getElementById(id)
let dirty=true
const renderer=new T.WebGLRenderer({antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const canvas=renderer.domElement
document.body.prepend(canvas)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.025,80)
camera.rotation.order='YXZ'
function resize(){
  dirty=true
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
const cars=models.map(([name,color,type],i)=>{
  const car=makeCar(specs[i]?.name||name,color,type)
  prepare(car,i)
  return car
})
cars.forEach(({root},i)=>{
  root.position.set(i%2?9:-9,.09,16-8*Math.floor(i/2))
  root.rotation.y=i%2?0:Math.PI
  scene.add(root)
})
gallery(scene,cars)
const doors=buildHall(scene)
const walker=new T.Vector3(0,1.62,31)
const walk={yaw:0,pitch:.065}
const offset=new T.Vector3()
let seatIndex=0
let selected=null,near=null,inside=false,side=1,pose=walk,distance=5,zone=''
const keys=new Set()
const clamp=T.MathUtils.clamp
function refresh(){
  dirty=true
  renderer.shadowMap.needsUpdate=true
  const car=selected||near
  const upstairs=walker.z<=-19.35
  document.querySelector('h1').textContent=car?.name||zone
  document.querySelector('header span').textContent=upstairs?'02 / MOTORSPORT':'01 / MOTOR GALLERY'
  ui('help').hidden=!inside
  ui('guide').hidden=!!selected
  ui('mode').textContent=inside?['DRIVER','PASSENGER','REAR LEFT','REAR RIGHT'][seatIndex]:selected?'EXTERIOR   /   SCROLL TO ZOOM':car?String(cars.indexOf(car)+1).padStart(2,'0')+'   /   10':upstairs?'FORMULA   /   SUPERBIKES':zone==='Lounge'?'01   /   GUEST AREA':zone==='Reception'?'M   /   OPEN DIRECTORY':'W   /   WALK FORWARD'
  ui('inspect').hidden=!!selected||(!near&&zone!=='Reception')
  ui('inspect').textContent=near?'E   Inspect vehicle':'E   Ask the manager'
  ui('actions').hidden=!selected
  document.querySelector('footer').textContent=selected?'Mouse drag   /   '+(inside?'Look around':'Orbit')+'     ·     Esc   /   Exit':'WASD   /   Walk     ·     Mouse drag   /   Look'
  ui('status').textContent=car?.spec?(car.loaded?'GLB  /  '+car.seats.length*2+' SEATS':car.failed?'SUBSTITUTE MODEL':'LOADING MODEL…'):''
  if(!selected)return
  ui('wing').hidden=!car.wing
  ui('wing').textContent=car.showWing?'Remove spoiler':'Fit spoiler'
  ui('leather').value=car.leather
  ui('alloy').value=car.alloy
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
  seatIndex=0
  offset.set(0,0,0)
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
ui('seat').onclick=()=>{
  seatIndex=(seatIndex+1)%(selected.seats.length*2)
  side=seatIndex%2?-1:1
  pose.yaw=Math.PI/2-(seatIndex>=2?side*.75:0)
  pose.pitch=seatIndex>=2?-.12:-.36
  offset.set(0,0,0)
  refresh()
}
ui('wing').onclick=()=>{
  selected.showWing=!selected.showWing
  configure(selected)
  refresh()
}
for(const id of ['leather','alloy'])ui(id).oninput=e=>{
  dirty=true
  selected[id]=e.target.value
  configure(selected)
}
ui('door').onclick=()=>{selected.open=!selected.open;refresh()}
ui('finish').onclick=()=>{
  selected.matte=!selected.matte
  configure(selected)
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
    configure(selected)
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
stop('Lounge',7.7,26.35,0,-.27)
stop('Staircase',0,-4,0,.24)
stop('Motorsport',1.8,-20.3,-.67,-.17)
stop('Balcony',0,-19.58,Math.PI,-.32)
stop('Superbikes',9,-22.6,-.72,-.18)

function updateLocation(){
  const upstairs=walker.z<=-19.35
  const onSteps=Math.abs(walker.x)<2.35&&walker.z< -8&&!upstairs
  walker.y=1.62+(upstairs?6:onSteps?height(walker.z):0)
  const nextZone=walker.z>20&&walker.z<27&&walker.x>3&&walker.x<13?'Lounge':upstairs?'Motorsport':onSteps?'Upstairs':walker.z>27?'Welcome':walker.z>19&&walker.x<1.6&&walker.x> -7?'Reception':'Sports cars'
  let target=null,range=5.35
  if(!upstairs&&!onSteps)for(const car of cars){
    const p=car.root.position
    const d=Math.hypot(walker.x-p.x,walker.z-p.z)
    if(d<range){target=car;range=d}
  }
  // The initial hall stays lightweight. Stream one exhibit at a time near the visitor.
  if(target)requestModel(target,refresh)
  const next=cars.find(c=>c.spec&&!c.pending&&walker.distanceTo(c.root.position)<15)
  if(next&&!cars.some(c=>c.pending&&!c.loaded&&!c.failed))requestModel(next,refresh)
  if(target!==near||zone!==nextZone){near=target;zone=nextZone;refresh()}
}
function move(dt){
  const entering=Math.abs(walker.z-27)<3.15&&Math.abs(walker.x)<2.6
  doors.forEach((door,i)=>{
    if(Math.abs(Math.abs(door.position.x)-(entering?3.05:1))>.001)dirty=true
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
// Stop submitting draw calls once all camera and hinge motion has settled.
const lastCamera=new T.Matrix4()
const clock=new T.Clock()
function frame(){
  const dt=Math.min(.05,clock.getDelta())
  for(const car of cars)for(const {door,s,scissor} of car.hinges){
    const axis=scissor?'z':'y'
    const goal=car.open?(scissor?1.12:-s*1.03):0
    if(Math.abs(door.rotation[axis]-goal)>.005)renderer.shadowMap.needsUpdate=true
    door.rotation[axis]=T.MathUtils.damp(door.rotation[axis],goal,6,dt)
  }
  if(!selected){
    move(dt)
    camera.position.copy(walker)
    camera.rotation.set(walk.pitch,walk.yaw,0)
  }else if(inside){
    const [x,y,z]=selected.seats[Math.floor(seatIndex/2)]
    const held=k=>Number(keys.has('Key'+k))
    const step=new T.Vector3(held('D')-held('A'),held('R')-held('V'),held('S')-held('W'))
    step.applyAxisAngle(new T.Vector3(0,1,0),pose.yaw)
    offset.addScaledVector(step,dt*.48).clamp(new T.Vector3(-.26,-.19,-.28),new T.Vector3(.2,.09,.28))
    camera.position.set(x,y,z*side).add(offset).applyQuaternion(selected.root.quaternion).add(selected.root.position)
    camera.rotation.set(pose.pitch,pose.yaw+selected.root.rotation.y,0)
  }else{
    const center=selected.root.position.clone()
    center.y=.56
    camera.position.setFromSphericalCoords(distance,Math.PI/2-pose.pitch,pose.yaw+selected.root.rotation.y).add(center)
    camera.lookAt(center)
  }
  camera.updateMatrix()
  if(dirty||renderer.shadowMap.needsUpdate||!camera.matrix.equals(lastCamera)){
    renderer.render(scene,camera)
    lastCamera.copy(camera.matrix)
    dirty=false
  }
}
refresh()
renderer.setAnimationLoop(frame)
