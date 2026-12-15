import {lounge} from './lounge.js'
import * as T from './vendor/three.module.min.js'
import {box,glow,material,mesh,texture} from './shapes.js'
import {motorsport} from './motorsport.js'

const dark=material(0x161b22), stone=material(0x414550), wood=material(0xa36742)
const white=glow(0xfff8ea), lime=glow(0xcaff51)
const glass=material(0x79aec4,.12,.3,{transparent:true,opacity:.18,depthWrite:false})
export function sign(scene,text,x,y,z,width,height,reverse=false){
  const map=texture((ctx,w,h)=>{
    ctx.fillStyle='#11161e'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#caff51'
    ctx.fillRect(0,0,18,h)
    ctx.fillStyle='white'
    ctx.font='italic bold 120px Arial'
    ctx.textAlign='center'
    ctx.fillText(text,w/2,h*.67,w*.9)
  },1024,256)
  const panel=mesh(scene,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}),x,y,z)
  if(reverse)panel.rotation.y=Math.PI
}

export function buildHall(scene){
  scene.background=new T.Color(0x899aa9)
  box(scene,dark,0,11,0,34,.25,64)
  box(scene,stone,0,5.5,-32,34,11,.3)
  box(scene,stone,0,5.5,32,34,11,.3)
  for(const s of [-1,1]){
    box(scene,dark,s*17,5.5,0,.25,11,64)
    for(let z=-30;z<=30;z+=2)box(scene,stone,s*16.76,5.5,z,.24,11,.16)
    box(scene,white,s*15.8,10.6,0,.15,.1,64)
    box(scene,white,s*3,10.6,0,.16,.1,64)
    box(scene,lime,s*2.7,.012,8,.035,.01,35)
    // Glass entrance with fixed panels and a sliding center pair.
    box(scene,glass,s*9.5,2.4,27,15,4.8,.12)
    box(scene,dark,s*2.1,2.4,27,.16,4.8,.24)
    box(scene,stone,s*10,7.9,27,20,6.2,.25)
    for(let i=5;i<17;i+=3)box(scene,dark,s*i,2.4,27,.07,4.8,.15)
  }
  box(scene,dark,0,4.7,27,34,.3,.45)
  sign(scene,'///  AUTOVERSE',0,3.54,27.28,4.2,.75)
  sign(scene,'EXIT',0,4.09,26.72,3,1,true)
  const doors=[-1,1].map(s=>{
    const door=new T.Group()
    scene.add(door)
    box(door,glass,0,1.8,0,2,3.6,.09)
    box(door,dark,-s*.98,1.8,0,.055,3.6,.1)
    box(door,white,0,1.1,0,2,.044,.11)
    door.position.set(s,0,27)
    return door
  })
  // Reception island, screen, brass lamp and a small potted plant.
  box(scene,wood,-3.9,.55,22,5,1.1,1.35)
  box(scene,dark,-3.9,1.15,22,5.2,.13,1.51)
  for(let i=0;i<32;i++)box(scene,wood,-6.32+i*.155,.54,22.72,.07,1.08,.12)
  sign(scene,'RECEPTION',-3.9,.62,22.81,2.88,.62)
  box(scene,dark,-4.55,1.46,22,.12,.5,.13)
  box(scene,dark,-4.55,1.7,22,1.05,.63,.1)
  box(scene,wood,-2,1.52,22,.055,.65,.055)
  mesh(scene,new T.SphereGeometry(.22),white,-2,1.91,22)
  mesh(scene,new T.CylinderGeometry(.28,.19,.41),stone,-5.95,1.42,22)
  for(let i=-2;i<=2;i++)mesh(scene,new T.SphereGeometry(1),material(0x387852),-5.95+i*.114,1.87,22).scale.set(.11,.49-Math.abs(i)*.07,.15)
  // A stylized host stands behind the counter.
  const suit=material(0x243450), skin=material(0xbc7955)
  box(scene,suit,-3.38,1.19,21.13,.53,.6,.31)
  box(scene,white,-3.38,1.36,21.3,.13,.23,.015)
  box(scene,lime,-3.22,1.36,21.3,.102,.056,.02)
  mesh(scene,new T.SphereGeometry(.19,24,16),skin,-3.38,1.65,21.13).scale.y=1.15
  mesh(scene,new T.SphereGeometry(.202),dark,-3.38,1.745,21.095).scale.y=.75
  for(const s of [-1,1]){
    mesh(scene,new T.SphereGeometry(.018),dark,-3.38+s*.07,1.66,21.307)
    box(scene,suit,-3.38+s*.313,1.24,21.19,.114,.46,.17).rotation.x=-.26
  }
  sign(scene,'01   /   SPORTS CARS',0,6.35,19,9,1.4)
  // 30 risers over 11 metres. Navigation interpolates height for smooth walking.
  box(scene,stone,0,5.75,-25.5,34,.5,13)
  box(scene,lime,0,5.75,-18.95,34,.045,.04)
  sign(scene,'02   /   MOTORSPORT',0,8.85,-31.79,14,2)
  sign(scene,'↑   MOTORSPORT',-5,5.39,-18.82,5,1)
  for(let i=0;i<30;i++){
    const z=-8-(i+.5)*11/30
    box(scene,stone,0,(i+1)*.1,z,4.6,(i+1)*.2,11/30)
    box(scene,white,0,(i+1)*.2-.045,z+.184,4.6,.025,.02)
  }
  for(const s of [-1,1]){
    box(scene,glass,s*9.65,6.58,-19,14.7,1.16,.08)
    box(scene,dark,s*9.65,7.16,-19,14.7,.08,.09)
    box(scene,white,s*2.3,4.12,-13.5,.09,.08,Math.hypot(11,6)).rotation.x=Math.atan2(6,11)
    for(let i=0;i<=10;i++)box(scene,dark,s*2.3,.57+i*.6,-8-i*1.1,.07,1.14,.07)
  }
  lounge(scene)
  motorsport(scene)
  return doors
}

export function height(z){
  return 6*T.MathUtils.clamp((-8-z)/11,0,1)
}
export function allowed(x,z,doors,cars,previous){
  if(Math.abs(x)>16.3||z>31.5||z< -31.4)return false
  if(Math.abs(z-27)<.4&&Math.abs(x)>doors[1].position.x-1.22)return false
  if(Math.abs(z-23.1)<2.13&&Math.abs(Math.abs(x-7.7)-2.7)<.94)return false
  if(Math.hypot(x-7.7,z-23.1)<1.32)return false
  if(Math.hypot(Math.abs(x-7.7)-4,z-23.1)<.61)return false
  if(Math.abs(x+3.9)<2.92&&Math.abs(z-22)<1.1)return false
  if(z< -8&&z> -19.35&&Math.abs(x)>2.02){
    if(Math.abs(x)<2.65||z< -18.98||previous.z<=-19.35)return false
  }
  if(z<=-19.35&&previous.z> -19.35&&Math.abs(x)>2.02)return false
  if(z<=-19.35)return ![-12,-5,5,12].some(cx=>Math.abs(x-cx)<3&&Math.abs(z+26)<1.85)
  return !cars.some(({root,open})=>Math.abs(x-root.position.x)<2.66&&Math.abs(z-root.position.z)<(open?2.75:1.36))
}
