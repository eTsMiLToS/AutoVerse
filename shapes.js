import * as T from './vendor/three.module.min.js'

export const material = (color, roughness=.5, metalness=.1, more={}) =>
  new T.MeshStandardMaterial({color,roughness,metalness,...more})
export const glow = color => new T.MeshBasicMaterial({color})
export function mesh(parent,geometry,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,mat)
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
const cube=new T.BoxGeometry()
export function box(parent,mat,x,y,z,w,h,d){
  const part=mesh(parent,cube,mat,x,y,z)
  part.scale.set(w,h,d)
  return part
}
export function texture(draw,w=512,h=512){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  return map
}
// A sequence of cross-sections forms a smooth, UV-mapped surface.
export function skin(parent,mat,rows){
  const vertices=[], uv=[], indices=[], n=rows[0].length
  rows.forEach((row,i)=>row.forEach((point,j)=>{
    vertices.push(...point)
    uv.push(i/(rows.length-1),j/(n-1))
    const k=i*n+j
    if(i && j) indices.push(k-n-1,k-n,k, k-n-1,k,k-1)
  }))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(parent,geo,mat)
}
