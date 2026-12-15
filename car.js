import * as T from './vendor/three.module.min.js'
import {box,glow,material,mesh,skin,texture} from './shapes.js'

const rubber=material(0x101116,.84), trim=material(0x24262a,.33,.6)
const rim=material(0xbcc0c5,.22,.85), light=glow(0xf6ffff), red=glow(0xff2633)
const glass=material(0x5f8296,.13,.35,{transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false})
const weave=texture(ctx=>{
  ctx.fillStyle='#25262b'
  ctx.fillRect(0,0,512,512)
  ctx.fillStyle='#45464a'
  for(let i=0;i<64;i++)
    for(let j=0;j<64;j++) ctx.fillRect(i*8,j*8+(i%2)*4,7,3)
})
const leather=material(0xffffff,.75,0,{map:weave})
leather.name="seat"
rim.name="rim"
function wheel(parent,x,s,spokes){
  const z=s*.92
  mesh(parent,new T.TorusGeometry(.313,.092,14,48),rubber,x,.41,z)
  mesh(parent,new T.CylinderGeometry(.29,.29,.19,40),trim,x,.41,z).rotation.x=Math.PI/2
  mesh(parent,new T.TorusGeometry(.265,.017,8,48),rim,x,.41,s*1.022)
  for(let i=0;i<spokes;i++){
    const a=2*Math.PI*i/spokes
    box(parent,rim,x+.137*Math.cos(a),.41+.137*Math.sin(a),s*1.025,.265,.034,.024).rotation.z=a+.13
  }
  mesh(parent,new T.CylinderGeometry(.074,.074,.04,20),rubber,x,.41,s*1.04).rotation.x=Math.PI/2
}
function cockpit(root){
  box(root,leather,-.73,.69,0,.39,.2,1.66)
  box(root,trim,0,.45,0,1.5,.27,.25)
  const screen=texture(ctx=>{
    ctx.fillStyle='#09101a'
    ctx.fillRect(0,0,512,512)
    ctx.fillStyle='#caff51'
    ctx.font='bold 80px Arial'
    ctx.fillText('P   000',102,275)
    for(let i=0;i<27;i++)ctx.fillRect(40+i*16,325,9,24)
  })
  mesh(root,new T.PlaneGeometry(.46,.19),new T.MeshBasicMaterial({map:screen}),-.517,.79,0).rotation.y=Math.PI/2
  mesh(root,new T.TorusGeometry(.18,.022,10,40),rubber,-.43,.78,.43).rotation.y=Math.PI/2
  box(root,trim,-.43,.76,.43,.045,.06,.34)
  for(const s of [-1,1]){
    box(root,leather,.21,.37,s*.43,.56,.14,.56)
    box(root,leather,.51,.71,s*.43,.15,.78,.54).rotation.z=-.16
    box(root,rubber,.57,1.12,s*.43,.16,.22,.32)
  }
}
export function makeCar(name,color,type){
  const root=new T.Group(), hinges=[]
  const roof=[1.29,1.39,1.23][type], nose=[-2.32,-2.17,-2.43][type]
  // Painted racing stripes are part of the UV texture and follow the hood.
  const map=texture(ctx=>{
    ctx.fillStyle='white'
    ctx.fillRect(0,0,512,512)
    ctx.fillStyle='#303137'
    if(type===0)for(const y of [216,262])ctx.fillRect(0,y,512,34)
    if(type===2)ctx.fillRect(0,185,512,32)
  })
  const paint=material(color,.23,.55,{side:T.DoubleSide})
  const striped=paint.clone()
  striped.map=map
  box(root,rubber,0,.2,0,4.36,.13,1.76)
  cockpit(root)
  // Each end wraps from one sill over the fenders to the opposite sill.
  function body(rows){
    skin(root,striped,rows.map(([x,h,w])=>[
      [x,.23,-w*.94],[x,h-.12,-w],[x,h,-w*.86],[x,h-.025,-w*.55],
      [x,h-.025,w*.55],[x,h,w*.86],[x,h-.12,w],[x,.23,w*.94]
    ]))
  }
  body([[nose,.48,.78],[nose+.17,.61,.92],[-1.42,.84,.97],[-.84,.85,.93]])
  body([[.81,.86,.93],[1.39,.91,.98],[2.12,type===1 ? .96:.81,.91],[2.23,.65,.82]])
  box(root,paint,nose+.06,.413,0,.13,.35,1.56)
  box(root,paint,2.18,.45,0,.11,.43,1.64)
  box(root,rubber,nose-.015,.366,0,.05,.18,1.06)
  box(root,trim,nose+.08,.217,0,.29,.065,1.8)
  box(root,red,2.245,.575,0,.035,.057,1.49)
  const front=type===1?-.42:-.29
  const rear=type===1 ? .81:.59
  const line=(x,y,w)=>[[x,y,-w],[x,y,w]]
  skin(root,glass,[line(-.99,.81,.85),line(front,roof,.66)])
  skin(root,glass,[line(rear,roof,.66),line(1.37,.88,.86)])
  box(root,type===2?trim:paint,(front+rear)/2,roof,0,rear-front,.055,1.36)
  for(const s of [-1,1]){
    for(const x of [-1.42,1.39])wheel(root,x,s,[7,10,5][type])
    box(root,trim,nose-.012,.517,s*.57,.08,.096,.42)
    box(root,light,nose-.056,.53,s*.57,.02,.034,.384)
    box(root,trim,0,.215,s*.91,1.98,.09,.13)
    for(const [x,y,b] of [[-.99,.81,front],[1.37,.88,rear]]){
      const pillar=mesh(root,new T.CylinderGeometry(.035,.045,1,10),paint)
      const start=new T.Vector3(x,y,s*.85), end=new T.Vector3(b,roof,s*.66)
      pillar.position.lerpVectors(start,end,.5)
      pillar.scale.y=start.distanceTo(end)
      pillar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    }
    // Children use hinge-local coordinates. Opposing signs mirror the two doors.
    const door=new T.Group()
    door.position.set(-.84,0,s*.899)
    root.add(door)
    hinges.push({door,s})
    box(door,paint,.824,.55,0,1.643,.59,.071)
    box(door,leather,.824,.55,-s*.05,1.63,.52,.039)
    box(door,trim,1.41,.757,s*.045,.19,.035,.028)
    box(door,trim,.17,.885,s*.125,.22,.095,.23)
    skin(door,glass,[[[0,.84,0],[1.65,.84,0]],[[front+.84,roof,-s*.24],[rear+.84,roof,-s*.24]]])
    if(type===2)box(root,trim,1.86,.943,s*.64,.09,.31,.05)
  }
  if(type===2)box(root,trim,1.87,1.1,0,.37,.058,2.08)
  return {name,root,paint,striped,hinges,open:false,matte:false}
}
