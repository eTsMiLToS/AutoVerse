import * as T from './vendor/three.module.min.js'
import {box,glow,material,mesh,texture} from './shapes.js'

export function gallery(scene,cars){
  // Synthetic studio lighting reflected in the metallic paint.
  const env=texture((ctx,w,h)=>{
    ctx.fillStyle='#444b58'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#ffffff'
    for(let i=0;i<8;i++)ctx.fillRect(i*128,270,99,140)
    ctx.fillRect(0,135,w,25)
  },1024,512)
  env.mapping=T.EquirectangularReflectionMapping
  scene.environment=env
  scene.environmentIntensity=1.08
  scene.add(new T.HemisphereLight(0xfffaff,0x8290aa,.76))
  const sun=new T.DirectionalLight(0xffedd9,1.85)
  sun.position.set(-9,22,9)
  sun.target.position.set(0,0,6)
  scene.add(sun.target)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:26,bottom:-26,near:.1,far:60})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.018
  sun.shadow.bias=-.0002
  scene.add(sun)
  const steel=material(0x333943,.38,.55)
  const strip=glow(0xf6faff), accent=glow(0xcaff51)
  const tiles=texture(ctx=>{
    ctx.fillStyle='#535864'
    ctx.fillRect(0,0,512,512)
    ctx.strokeStyle='#171a20'
    ctx.lineWidth=4
    ctx.strokeRect(0,0,512,512)
  })
  tiles.wrapS=tiles.wrapT=T.RepeatWrapping
  tiles.repeat.set(17,32)
  box(scene,material(0xffffff,.48,.28,{map:tiles}),0,-.06,0,34,.12,64).receiveShadow=true
  const shadow=texture(ctx=>{
    const g=ctx.createRadialGradient(256,256,40,256,256,255)
    g.addColorStop(0,'#000e')
    g.addColorStop(1,'#0000')
    ctx.fillStyle=g
    ctx.fillRect(0,0,512,512)
  })
  cars.forEach(({root,name},i)=>{
    const {x,z}=root.position
    const sign=texture(ctx=>{
      ctx.fillStyle=['#243452','#44312d','#264441'][i%3]
      ctx.fillRect(0,0,1024,512)
      ctx.fillStyle='#ffffff14'
      for(let j=0;j<20;j++){
        ctx.beginPath()
        ctx.ellipse(850,330,350+j*17,110+j*9,-.6,0,7)
        ctx.strokeStyle="#ffffff22"
        ctx.lineWidth=5
        ctx.stroke()
      }
      ctx.fillStyle='#caff51'
      ctx.font='bold 34px monospace'
      ctx.fillText(String(i+1).padStart(2,"0")+'   /   COLLECTION',70,178)
      ctx.fillStyle='white'
      ctx.font='italic bold 128px Arial'
      ctx.fillText(name.toUpperCase(),60,320,897)
    },1024,512)
    const panel=mesh(scene,new T.PlaneGeometry(7,3.5),new T.MeshBasicMaterial({map:sign}),Math.sign(x)*16.55,3,z)
    panel.rotation.y=-Math.sign(x)*Math.PI/2
    mesh(scene,new T.CylinderGeometry(3.38,3.42,.09,96),steel,x,.045,z).receiveShadow=true
    for(const y of [.093,7.6]){
      mesh(scene,new T.TorusGeometry(3.31,y>1?.067:.018,8,96),y>1?strip:accent,x,y,z).rotation.x=Math.PI/2
    }
    mesh(scene,new T.PlaneGeometry(6.3,3.4),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),x,.098,z).rotation.x=-Math.PI/2
  })
}
