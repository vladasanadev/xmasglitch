import * as T from 'three'

// For the small round stock in a cell, use the chord deviation of a
// coarser profile as an error budget. A lamppost can be ten metres tall
// and still have a shaft narrower than a pixel. Measure its diameter.
const models=new Map()
function createProfile(type){
 switch(type){
  case 'CylinderGeometry': return new T.CylinderGeometry(.515,.515,1,5)
  case 'SphereGeometry': return new T.SphereGeometry(.535,5,3)
  case 'TorusGeometry': return new T.TorusGeometry(.475,.033,4,17)
  case 'RoundedBoxGeometry': return new T.BoxGeometry()
 }
}
export function profile(source,mesh){
 const kind=source.type
 if(kind==='CylinderGeometry'&&source.parameters.radiusTop!==.5)return
 if(!models.has(kind))models.set(kind,createProfile(kind)||null)
 const model=models.get(kind)
 if(!model)return
 const g=new T.BufferGeometry()
 g.setIndex(model.index)
 g.name='Far '+kind
 for(const [id,value] of Object.entries(model.attributes))g.setAttribute(id,value)
 g.setAttribute('finish',mesh.geometry.attributes.finish)
 let width=0
 const m=mesh.instanceMatrix.array
 for(let i=0;i<m.length;i+=16){
  const a=Math.hypot(m[i],m[i+1],m[i+2])
  const b=Math.hypot(m[i+4],m[i+5],m[i+6])
  const c=Math.hypot(m[i+8],m[i+9],m[i+10])
  const d=kind==='CylinderGeometry'?Math.max(a,c):Math.max(a,b,c)
  width=Math.max(d,width)
 }
 // Apparent diameter below which the discrepancy at the silhouette
 // is less than about a pixel (a fraction of one with TAA).
 const limit=kind==='TorusGeometry'?55:kind==='RoundedBoxGeometry'?19:11
 return {near:mesh.geometry,far:g,ratio:width/limit}
}

export function chooseProfile(obj,cam,focal,mirrorHeight){
 const data=obj.userData,forms=data.profile
 const distance=data.streetBox.distanceToPoint(cam.position)
 // Include a deadband to avoid oscillation while the camera breathes.
 const threshold=(obj.geometry===forms.near?1.08:.94)*forms.ratio*focal
 obj.geometry=distance>threshold?forms.far:forms.near
 data.reflected=distance>threshold*mirrorHeight?forms.far:null
}
