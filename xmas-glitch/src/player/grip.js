import * as T from 'three'

// Analytic two-link arm solve in the character's bind frame. Height and
// width can vary independently per pedestrian without losing palm contact.
const world=new T.Matrix4(),local=new T.Matrix4()
const at=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3()
const direction=new T.Vector3(),normal=new T.Vector3(),offset=new T.Vector3()
const scale=new T.Vector3(),quat=new T.Quaternion(),delta=new T.Quaternion(),parent=new T.Quaternion()
const aim=new T.Vector3(),palm=new T.Vector3()
function rotate(bone,rest,target){
 delta.setFromUnitVectors(rest.axis,aim.copy(target).normalize())
 quat.copy(parent).invert().multiply(delta).multiply(rest.rotation)
 bone.quaternion.copy(quat)
 parent.multiply(quat)
}
export function handhold(root,id,sign){
 if(!id||id!==1&&id!==4&&sign<0)return null
 const prefix=sign>0?'Left':'Right'
 const joints=['Arm','ForeArm','Hand'].map(k=>root.getObjectByName(prefix+k))
 root.updateMatrixWorld(true)
 const bind=joints.map((o,i)=>{
  const axis=i===2?new T.Vector3(.034*sign,-.096,.034):
    joints[i+1].getWorldPosition(new T.Vector3()).sub(o.getWorldPosition(new T.Vector3()))
  const length=axis.length()
  return {axis:axis.normalize(),length,rotation:o.getWorldQuaternion(new T.Quaternion())}
 })
 const sizing=id===4?root.getWorldScale(new T.Vector3()).y:1
 const a=bind[0].length/sizing,b=bind[1].length/sizing
 return prop=>{
  const [arm,forearm,hand]=joints
  arm.parent.updateWorldMatrix(true,false)
  world.copy(root.matrixWorld).invert()
  local.multiplyMatrices(world,arm.parent.matrixWorld)
  local.decompose(at,parent,scale)
  at.copy(arm.position).applyMatrix4(local)
  const carry=id===1
  if(id===4){
   // A bare reach. The authored prop is the wrist frame in actor space.
   palm.copy(prop.position)
   offset.copy(prop.direction)
  }else if(carry){
   // The thumbs lie along the side of the carton and the fingers wrap under it.
   palm.set(.153*sign,-.132,.034)
   offset.set(-.077*sign,.006,.084)
  }else{
   palm.set(-.008,.017,.0)
   offset.set(-.045,.017,.085)
  }
  if(id===4)wrist.copy(palm)
  else{
   offset.normalize().multiplyScalar(bind[2].length).applyQuaternion(prop.quaternion)
   palm.applyQuaternion(prop.quaternion).add(prop.position)
   wrist.copy(palm).sub(offset)
  }
  direction.subVectors(wrist,at)
  const d=T.MathUtils.clamp(direction.length(),Math.abs(a-b)+.002,a+b-.001)
  direction.normalize()
  const m=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(.0,a*a-m*m))
  normal.set(sign*(carry?.863:.841),-.972,-.688)
  normal.addScaledVector(direction,-normal.dot(direction)).normalize()
  elbow.copy(direction).multiplyScalar(m).addScaledVector(normal,h)
  wrist.copy(direction).multiplyScalar(d).sub(elbow)
  rotate(arm,bind[0],elbow)
  rotate(forearm,bind[1],wrist)
  rotate(hand,bind[2],offset)
  if(prop.twist){
   const turn=delta.setFromAxisAngle(direction.copy(offset).normalize(),prop.twist)
   quat.copy(parent).invert().multiply(turn).multiply(parent)
   hand.quaternion.multiply(quat)
  }
 }
}

// The winter glove uses a single hand joint. Curl its bind mesh around
// a 28 mm shaft in a temporary neutral pose, then return the coordinates
// to bind space. The same pose serves both the lantern and the parasol.
const fitted=new WeakMap()
export function wrapGlove(root,mesh){
 const source=mesh.geometry
 if(fitted.has(source)){mesh.geometry=fitted.get(source);return}
 const hand=root.getObjectByName('LeftHand'),arm=root.getObjectByName('LeftArm')
 const index=mesh.skeleton.bones.indexOf(hand)
 const pose=[arm,hand.parent,hand],rot=pose.map(b=>b.quaternion.clone())
 const grip=handhold(root,2,1),handle=new T.Object3D()
 const hip=root.getObjectByName('Hips'),bind=hand.matrixWorld.clone().invert()
 hip.position.y-=4.6
 handle.position.set(.297,1.176,.236)
 grip(handle);root.updateMatrixWorld(true)
 const direct=hand.matrixWorld.clone().multiply(bind),inverse=direct.clone().invert()
 const out=source.clone(),p=out.attributes.position
 const skin=out.attributes.skinIndex,blend=out.attributes.skinWeight
 const center=handle.position,v=new T.Vector3(),joint=new T.Vector3()
 for(let j=0;j<p.count;j++){
  let f=0
  for(let t=0;t<4;t++)if(skin.getComponent(j,t)===index)f+=blend.getComponent(j,t)
  if(f<.01)continue
  v.fromBufferAttribute(p,j).applyMatrix4(direct).sub(center)
  const d=.87*v.z-.482*v.x,across=.87*v.x+.482*v.z
  const a=T.MathUtils.clamp((d+.005)/.037,-1.6,3.48)
  const radius=T.MathUtils.clamp(.036+across*.613,.012,.055)
  joint.set(radius*Math.cos(a),v.y*.74-.006,radius*Math.sin(a))
  v.lerp(joint,T.MathUtils.smoothstep(d,-.088,-.006)*f)
  v.add(center).applyMatrix4(inverse)
  p.setXYZ(j,v.x,v.y,v.z)
 }
 hip.position.y+=4.6
 for(let j=0;j<pose.length;j++)pose[j].quaternion.copy(rot[j])
 root.updateMatrixWorld(true)
 out.computeVertexNormals()
 mesh.geometry=out;fitted.set(source,out)
}
