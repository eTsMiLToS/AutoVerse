import * as T from './vendor/three.module.min.js'
import {box,glow,material,mesh,texture} from './shapes.js'

// All furniture shares one local origin so the seating area can be repositioned.
export function lounge(scene){
  const room=new T.Group()
  room.position.set(7.7,0,23.1)
  scene.add(room)
  const brass=material(0xc89152,.28,.8), linen=material(0xc8ac8c,.88)
  const base=material(0x302523), cushion=material(0x865235,.73)
  const marble=texture(ctx=>{
    ctx.fillStyle='#efe5d8'
    ctx.fillRect(0,0,512,512)
    for(let i=0;i<80;i++){
      ctx.strokeStyle='#80645120'
      ctx.beginPath()
      for(let x=0;x<512;x+=3)ctx.lineTo(x,8*i-.32*x+17*Math.sin(.033*x+i*.17)+4*Math.cos(x*.17))
      ctx.stroke()
    }
  })
  const stone=material(0xffffff,.26,.06,{map:marble})
  box(room,material(0x433d3b),0,.017,0,7.6,.03,4.7)
  for(const s of [-1,1]){
    box(room,base,s*2.7,.2,0,1.08,.32,3.55)
    box(room,linen,s*3.13,.65,0,.24,.92,3.6)
    for(let i=-1;i<=1;i++){
      box(room,linen,s*2.61,.425,i*1.1,.94,.21,1.08)
      box(room,cushion,s*2.88,.8,i*1.1,.21,.56,1.08).rotation.z=-s*.12
    }
    for(const z of [-1.76,1.76])box(room,linen,s*2.67,.62,z,1.15,.42,.18)
    mesh(room,new T.CylinderGeometry(.035,.035,3.8,12),brass,s*1.13,9.05,0)
    mesh(room,new T.TorusGeometry(1.13,.045,8,64),glow(0xffddb3),s*1.13,7.15,0).rotation.x=Math.PI/2
  }
  mesh(room,new T.CylinderGeometry(.58,.68,.43,48),brass,0,.25,0)
  mesh(room,new T.CylinderGeometry(1,1,.09,48),stone,0,.5,0)
  for(let i=0;i<3;i++)box(room,i===1?linen:base,-.32,.585+i*.055,0,.41,.05,.54).rotation.y=i*.22
  const leaves=material(0x286443,.6)
  for(const x of [-4,4]){
    mesh(room,new T.CylinderGeometry(.36,.24,.8,28),stone,x,.42,0)
    for(let j=0;j<12;j++){
      const a=j*2.4
      const leaf=mesh(room,new T.SphereGeometry(1,10,8),leaves,x+.21*Math.cos(a),1.25+.22*Math.sin(j),.25*Math.sin(a))
      leaf.scale.set(.18,.65,.1)
      leaf.rotation.set(Math.sin(a)*.67,a,Math.cos(a)*.53)
    }
  }
  box(scene,stone,-3.9,1.17,22,5.32,.14,1.57)
  box(scene,brass,-3.9,.13,22.79,5.07,.1,.06)
  box(scene,glow(0xffd798),-3.9,1.06,22.794,5.07,.032,.03)
  room.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
}
