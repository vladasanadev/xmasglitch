import * as T from 'three'

export const DRY=1
// Reflect the camera around the local road tangent. The near plane fits that
// tangent so the undersides of the city never cover the wet street.
export class Mirror{
 constructor(hdr){
  this.target=new T.WebGLRenderTarget(4,4,{type:hdr?T.HalfFloatType:T.UnsignedByteType})
  this.target.texture.name='Street reflection'
  this.target.texture.generateMipmaps=true
  this.target.texture.minFilter=T.LinearMipmapLinearFilter
  this.camera=new T.PerspectiveCamera()
  this.normal=new T.Vector3()
  this.point=new T.Vector3()
  this.plane=new T.Plane()
  this.clip=new T.Vector4()
  this.corner=new T.Vector4()
  this.dir=new T.Vector3()
  this.enabled=true
  this.origin=new T.Vector3()
  this.pose=new T.Quaternion()
  this.ready=false;this.last=-Infinity
  this.uniforms={uMirror:{value:this.target.texture},uMirrorView:{value:new T.Matrix4()},uPlane:{value:this.normal},uMirrorEnabled:{value:1}}
 }
 resize(w,h){
  const k=Math.min(.49,Math.sqrt(286000/(w*h)))
  this.target.setSize(Math.floor(w*k),Math.floor(h*k))
  this.ready=false
 }
 // Wet stone uses a projection in world space. Preserve its matrix with
 // the last capture so the reflection is anchored even between updates.
 // Cut, landing, travelling and fast pans always take a fresh sample.
 reuse(cam,level,g,overlap=false){
  return this.ready&&this.enabled&&this.uniforms.uMirrorEnabled.value&&
   !g.aboard&&level===this.level&&g.age>=this.last&&g.age-this.last<(overlap?.067:.037)&&
   this.origin.distanceToSquared(cam.position)<.0144&&
   Math.abs(cam.quaternion.dot(this.pose))>.99981&&Math.abs(this.fov-cam.fov)<.621
 }
 render(r,scene,cam,level,g){
  const {camera:c,normal:n,point:o,clip:b,corner:q,dir,u}=this
  n.set(0,1,0)
  o.set(0,level,0)
  const height=n.dot(dir.subVectors(cam.position,o))
  this.uniforms.uMirrorEnabled.value=(this.enabled&&height>.15&&level!==-1&&!g.aboard)?1:0
  if(!this.uniforms.uMirrorEnabled.value)return
  this.ready=true;this.last=g.age;this.level=level;this.fov=cam.fov
  this.pose.copy(cam.quaternion);this.origin.copy(cam.position)
  cam.updateMatrixWorld()
  c.position.copy(cam.position).addScaledVector(n,-2*height)
  cam.getWorldDirection(dir).reflect(n).add(c.position)
  c.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n)
  c.lookAt(dir);c.far=cam.far;c.near=cam.near
  c.updateMatrixWorld()
  c.projectionMatrix.copy(cam.projectionMatrix)
  this.uniforms.uMirrorView.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  const p=c.projectionMatrix.elements
  const plane=this.plane.setFromNormalAndCoplanarPoint(n,o)
  plane.constant+=.048
  plane.applyMatrix4(c.matrixWorldInverse)
  b.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  q.set(Math.sign(b.x)/p[0],Math.sign(b.y)/p[5],-1,(1+p[10])/p[14])
  b.multiplyScalar(2/b.dot(q))
  p[2]=b.x;p[6]=b.y;p[10]=b.z+1;p[14]=b.w
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  r.setRenderTarget(this.target)
  const originals=[]
  scene.traverseVisible(obj=>{
   const distant=obj.userData.reflected||obj.userData.relief||obj.userData.needleLevels?.[4]||obj.userData.windowLevels?.[1]
   if(!distant||obj.geometry===distant)return
   originals.push([obj,obj.geometry])
   obj.geometry=distant
  })
  r.render(scene,c)
  for(const [object,geometry] of originals)object.geometry=geometry
 }
}
