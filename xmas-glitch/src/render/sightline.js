import * as T from 'three'

// Two independent tests. Tight world boxes reject batches outside the lens.
// Solid walls can also reject a batch, but only when all eight corners
// project inside ONE uninterrupted rectangle of actual masonry.
const shapeBox=new WeakMap(),scratch=new T.Box3(),inst=new T.Matrix4()
function localBox(g){
 let b=shapeBox.get(g.attributes.position)
 if(b)return b
 if(!g.boundingBox)g.computeBoundingBox()
 b=g.boundingBox
 shapeBox.set(g.attributes.position,b)
 return b
}
export function batchBounds(mesh){
 const bounds=new T.Box3(),b=localBox(mesh.geometry).clone()
 for(const g of mesh.userData.windowLevels||[])b.union(localBox(g))
 if(!mesh.isInstancedMesh)return bounds.copy(b)
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,inst)
  bounds.union(scratch.copy(b).applyMatrix4(inst))
 }
 return bounds
}

function interval(lo,hi,a,b,cut,next){
 const l=lo<0?lo*b:lo*a,h=hi>0?hi*b:hi*a
 return l>cut&&h<next
}
export class Occluder{
 constructor(axis,plane,left,right,floor,top){
  this.axis=axis;this.side=axis==='x'?'z':'x'
  this.plane=plane;this.min=left+.016;this.max=right-.016
  this.floor=floor+.018;this.top=top-.018
 }
 project(eye){
  const k=this.axis,side=this.side
  this.offset=this.plane-eye[k]
  this.low=this.min-eye[side];this.high=this.max-eye[side]
  this.bottom=this.floor-eye.y;this.upper=this.top-eye.y
  this.origin=eye
  return Math.abs(this.offset)>.02
 }
 behind(box){
  const {axis,side,origin:eye,offset:h}=this
  const lo=box.min[axis],hi=box.max[axis]
  if(h>0?lo<=this.plane+.002:hi>=this.plane-.002)return false
  const a=h/((h>0?hi:lo)-eye[axis]),b=h/((h>0?lo:hi)-eye[axis])
  if(!interval(box.min[side]-eye[side],box.max[side]-eye[side],a,b,this.low,this.high))return false
  return interval(box.min.y-eye.y,box.max.y-eye.y,a,b,this.bottom,this.upper)
 }
}

export function walls(space){
 const list=[]
 for(const o of space.parts){
  const {kind,x,z,y,top,hx,hz}=o
  // Shop glazing, doors and the station apertures stay permeable. The
  // back wall of each recessed living room is 3.031 m into the house.
  if(kind==='hotel'||kind==='shopUpper'){
   list.push(new Occluder('x',x+o.side*(3.041-hx),z-hz,z+hz,y,top))
   for(let s of [-1,1])list.push(new Occluder('z',z+s*(hz-.047),x-hx,x+hx,y,top))
  }
  if(kind==='shopWall'||kind==='blockWall'){
   if(hz>hx)list.push(new Occluder('x',x,z-hz,z+hz,y,top))
   else list.push(new Occluder('z',z,x-hx,x+hx,y,top))
  }
 }
 return list
}

function fixed(city){
 for(const c of city.cells){
  if(c.tick||c.dynamic||c.root.userData.borne)continue
  c.root.updateMatrixWorld(true)
  for(const o of c.root.children){
   if(!o.userData.rigid||!o.userData.owned||!o.isInstancedMesh||o.material!==city.mat)continue
   const box=batchBounds(o).applyMatrix4(o.matrixWorld).expandByScalar(.023)
   o.userData.flightBox=box.clone().expandByScalar(2.927)
   o.userData.streetBox=box
   // The mesh is immutable and its world transform is already current.
   o.matrixAutoUpdate=false
   o.matrixWorldAutoUpdate=false
   if(o.userData.profile)(c.turned??=[]).push(o)
  }
 }
}
const origin=new T.Vector3()
export class Sightline{
 constructor(view){
  this.planes=walls(view.space)
  for(const city of view.cities)fixed(city)
  const renderer=view.renderer,raw=renderer.renderBufferDirect
  const clip=new T.Matrix4(),lens=new T.Frustum(),blocking=[]
  const mirror=view.mirrors.map(m=>m.camera)
  const scene=view.scene
  this.enabled=true
  const shadowLens=new T.Frustum(),shadowClip=new T.Matrix4()
  let checking=null,shadowCamera=null
  scene.onBeforeRender=(r,s,camera)=>{
   shadowCamera=null
   if(!this.enabled||camera!==view.camera&&camera!==mirror[0]&&camera!==mirror[1]){
    checking=null;return
   }
   checking=camera
   lens.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   origin.setFromMatrixPosition(camera.matrixWorld)
   blocking.length=0
   if(view.phase>.72&&origin.z> -37&&origin.z<54){
    for(const wall of this.planes)if(wall.project(origin))blocking.push(wall)
   }
  }
  // Keep the ordinary object list. Shadow, portrait and cube cameras see
  // all eligible casters, including the ones outside the player's lens.
  renderer.renderBufferDirect=function(cam,scene,geo,mat,o,group){
   if(cam===checking&&o.userData.streetBox){
    const box=view.phase>.72?o.userData.streetBox:o.userData.flightBox
    if(!lens.intersectsBox(box))return
    for(let i=0;i<blocking.length;i++)if(blocking[i].behind(box))return
   }
   // The directional depth pass also benefits from the exact world box.
   // Never use eye-space wall occlusion for a light camera.
   if(this===renderer&&checking&&cam.isOrthographicCamera&&mat.isMeshDepthMaterial&&o.userData.streetBox){
    if(cam!==shadowCamera){
     shadowLens.setFromProjectionMatrix(shadowClip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
     shadowCamera=cam
    }
    if(!shadowLens.intersectsBox(o.userData.streetBox))return
   }
   raw.call(this,cam,scene,geo,mat,o,group)
  }
 }
}
