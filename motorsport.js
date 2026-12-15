import * as T from './vendor/three.module.min.js'
import {box,glow,material,mesh} from './shapes.js'
const black=material(0x12141a),silver=material(0xcccccc,.24,.8)
function axle(group,x,y,z,r,width){
  mesh(group,new T.CylinderGeometry(r,r,width,36),black,x,y,z).rotation.x=Math.PI/2
  mesh(group,new T.CylinderGeometry(r*.55,r*.55,width+.018,28),silver,x,y,z).rotation.x=Math.PI/2
  mesh(group,new T.CylinderGeometry(r*.4,r*.4,width+.03,28),black,x,y,z).rotation.x=Math.PI/2
}
function formula(group,paint){
  for(const s of [-1,1]){
    for(const x of [-1.6,1.52]){
      axle(group,x,.39,s*.94,.39,.39)
      box(group,black,x,.34,0,.11,.08,1.82)
    }
    box(group,paint,.47,.42,s*.52,1.75,.41,.42)
    box(group,black,1.99,.74,s*.62,.44,.63,.055)
    box(group,paint,-2.14,.28,s*.97,.53,.27,.055)
  }
  box(group,black,0,.17,0,3.8,.11,1.4)
  box(group,paint,.52,.52,0,2.95,.65,.79)
  box(group,paint,-1.49,.46,0,1.75,.28,.37).rotation.z=.22
  box(group,black,-2.15,.18,0,.52,.12,2)
  box(group,paint,1.99,1,0,.48,.12,1.3)
  box(group,black,-.19,.87,0,.67,.1,.51)
  mesh(group,new T.ConeGeometry(.33,.86,12),paint,.65,1,0)
  mesh(group,new T.TorusGeometry(.36,.037,8,28),black,-.19,1,0).rotation.x=Math.PI/2
}
function bike(group,paint){
  for(const s of [-1,1]){
    axle(group,s*.89,.355,0,.35,.2)
    box(group,silver,-.75,.69,s*.12,.07,.87,.06).rotation.z=-.36
  }
  box(group,black,.47,.41,0,1,.12,.19)
  box(group,black,0,.57,0,.71,.58,.43)
  box(group,paint,.57,.99,0,.86,.17,.36).rotation.z=.32
  box(group,black,.25,.96,0,.52,.095,.35)
  box(group,silver,-.61,1.12,0,.09,.08,.77)
  for(const [x,y,w,h] of [[-.26,.99,.42,.23],[-.42,.66,.29,.42],[-.78,1.07,.23,.22]]){
    mesh(group,new T.SphereGeometry(1,24,16),paint,x,y,0).scale.set(w,h,.28)
  }
  box(group,glow(0xffffff),-1,1.07,0,.04,.09,.26)
  box(group,black,-.76,1.29,0,.08,.34,.36).rotation.z=-.65
}
export function motorsport(scene){
  for(const x of [-12,-5,5,12]){
    const group=new T.Group()
    group.position.set(x,6.14,-26)
    scene.add(group)
    const paint=material(x<0?0xff3924:0x36c8fb,.22,.46)
    if(Math.abs(x)===5)formula(group,paint)
    else bike(group,paint)
    box(group,black,0,-.074,0,5.75,.148,3.3)
    box(group,glow(0xcaff51),0,-.07,1.66,5.75,.04,.02)
  }
}
