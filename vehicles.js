import * as T from './vendor/three.module.min.js'

// Normalized museum axes: front -X, driver +Z, distances in metres.
// Seat rows store longitudinal position, eye height and lateral offset.
export const specs=[
  {id:'m4',name:'BMW M4',length:4.78,doors:/^(Driver|Passenger)_Door$/,pivot:[-.84,.86],
    body:/^Material_692$/,trim:/^Material_(847|849|850)$/,rim:/^Material_753$/,wing:'spoiler',
    seats:[[.08,1.10,.39],[.88,1.10,.26]]},
  {id:'gt500',name:'Mustang GT500',length:4.83,doors:/^GT500Door(Glass)?[LR]$/,pivot:[-.74,.86],
    body:/^carpaint$/,trim:/^seat$/,rim:/^glossblack$/,wheel:/GT500Wheel(Ft|Bk)/,wing:'GT500Wing',
    seats:[[.18,1.08,.37]]},
  {id:'c8',name:'Corvette C8',length:4.65,doors:/^(Left|Right)_Door_\d+_\d+$/,pivot:[-.83,.85],
    body:/^Body_Color$/,trim:/^Seats_Adjust/,rim:/^(Painted_Black|material.003)$/,wheel:/Wheel_/,
    seats:[[.08,.96,.36]]},
  {id:'centenario',name:'Centenario',length:4.89,doors:/^Empty00[12]_(16|20)$/,pivot:[-.86,.83],
    body:/^Carbon_R$/,trim:/^(material_19|CUIR)$/,rim:/^CRBN_JANTE$/,scissor:true,
    seats:[[.22,.93,.35]]}
]
export function configure(car){
  for(const mat of car.body){
    mat.color.copy(car.paint.color)
    mat.roughness=car.matte ? .83 : .22
    mat.metalness=car.matte ? .04 : .52
  }
  for(const m of car.cabin)m.color.set(car.leather)
  for(const m of car.rims)m.color.set(car.alloy)
  if(car.wing)car.wing.visible=car.showWing
}

export function prepare(car,i){
  car.spec=specs[i]
  car.seats=[[.22,1.16,.43]]
  car.body=[car.paint,car.striped]
  car.leather='#49362e'
  car.alloy='#c1c6ce'
  car.showWing=true
  car.cabin=[]
  car.rims=[]
  // Separate paintable parts so a change never propagates to another car.
  car.root.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=!o.material.transparent
    if(o.material.name==='seat'||o.material.name==='rim'){
      o.material=o.material.clone()
      if(o.material.name==='seat'){
        o.material.map=null
        car.cabin.push(o.material)
      }else car.rims.push(o.material)
    }
  })
  configure(car)
}

let loader
async function importModel(car){
  const spec=car.spec
  if(!loader){
    const [{GLTFLoader},{MeshoptDecoder}]=await Promise.all([
      import('./vendor/GLTFLoader.js'),import('./vendor/meshopt_decoder.module.js')])
    loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  }
  const {scene:model}=await loader.loadAsync(new URL('./assets/'+spec.id+'.glb',import.meta.url).href)
  const bounds=new T.Box3().setFromObject(model,true)
  const center=bounds.getCenter(new T.Vector3())
  const mount=new T.Group()
  mount.rotation.y=-Math.PI/2
  mount.scale.setScalar(spec.length/(bounds.max.z-bounds.min.z))
  model.position.sub(new T.Vector3(center.x,bounds.min.y,center.z))
  mount.add(model)
  const stage=new T.Group()
  stage.add(mount)
  stage.updateMatrixWorld(true)
  const body=[],cabin=[],rims=[],parts=[],hinges=[]
  model.traverse(o=>{
    if(spec.doors.test(o.name))parts.push(o)
    if(!o.isMesh)return
    const name=o.material.name
    o.castShadow=!o.material.transparent
    if(o.material.transparent&&/glass|windshield|Material_699|material_31/i.test(name)){
      o.material.opacity=.19
      o.material.depthWrite=false
    }
    let inWheel=false
    for(let p=o.parent;p;p=p.parent)if(spec.wheel?.test(p.name))inWheel=true
    const list=spec.body.test(name)?body:spec.trim.test(name)?cabin:
      spec.rim.test(name)&&(!spec.wheel||inWheel)?rims:null
    if(list){
      const m=o.material=o.material.clone()
      m.map=null
      m.vertexColors=false
      if(list===rims){m.metalness=.8;m.roughness=.3}
      list.push(m)
    }
  })
  // attach() keeps each panel in place while changing its rotation origin.
  for(const s of [-1,1]){
    const door=new T.Group()
    door.position.set(spec.pivot[0],spec.scissor ? .42 : 0,s*spec.pivot[1])
    stage.add(door)
    for(const part of parts){
      const c=new T.Box3().setFromObject(part,true).getCenter(new T.Vector3())
      if(Math.sign(c.z)===s)door.attach(part)
    }
    if(!door.children.length)throw Error('Door mapping missing '+spec.id)
    hinges.push({door,s,scissor:spec.scissor})
  }
  if(!body.length||!cabin.length||!rims.length)throw Error('Material mapping missing '+spec.id)
  car.root.clear()
  car.root.add(stage)
  Object.assign(car,{body,cabin,rims,hinges,wing:spec.wing&&model.getObjectByName(spec.wing),seats:spec.seats,loaded:true})
  configure(car)
}
export function requestModel(car,refresh){
  if(!car.spec||car.pending)return
  car.pending=importModel(car).catch(error=>{
    car.failed=true
    console.warn('Using procedural substitute',error)
  }).finally(refresh)
}
