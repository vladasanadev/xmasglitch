import * as T from 'three'
import {smooth} from '../adventure/math.js'

// Keep UV islands, ink and joint influences from the fitted coat. For the
// exposed arms, gather normals across seams and split long edges on the
// local cubic surface. The position test is independent of UV continuity.
function blend(x,y,z){
 const u=Math.abs(x)
 const limit=.169+Math.max(0,1.292-y)*.385
 const arm=smooth((u-limit)/.036)*smooth((1.473-y)/.045)*smooth((y-.953)/.066)
 const throat=smooth((y-1.384)/.046)*smooth((.061-u)/.025)*smooth((z+.059)/.061)*smooth((.063-z)/.028)
 return Math.max(arm,throat)
}
export function shoulders(mesh){
 const original=mesh.geometry
 const {position:p,normal,uv,skinIndex:j,skinWeight:w,zone}=original.attributes
 const n=p.count,indices=original.index.array
 const corners=new Map(),welded=[],weights=new Float32Array(n)
 const ab=new T.Vector3(),ac=new T.Vector3()
 for(let i=0;i<n;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const gain=weights[i]=blend(x,y,z)
  if(!gain)continue
  const key=Math.round(x*1e5)+':'+Math.round(y*1e5)+':'+Math.round(z*1e5)
  let point=corners.get(key)
  if(!point){
   point={pos:new T.Vector3(x,y,z),norm:new T.Vector3(),angle:0,neighbors:new Set()}
   corners.set(key,point)
  }
  welded[i]=point
 }
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),face=new T.Vector3()
 for(let t=0;t<indices.length;t+=3){
  const i=indices[t],j=indices[t+1],k=indices[t+2]
  if(weights[i]+weights[j]+weights[k]===0)continue
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k)
  face.crossVectors(ab.subVectors(b,a),ac.subVectors(c,a)).normalize()
  for(let s=0;s<3;s++){
   const o=welded[indices[t+s]]
   if(!o)continue
   const x=indices[t+(s+1)%3],y=indices[t+(s+2)%3]
   const first=ab.fromBufferAttribute(p,x).sub(o.pos)
   const second=ac.fromBufferAttribute(p,y).sub(o.pos)
   const angle=first.angleTo(second)
   if(angle>0&&Number.isFinite(angle)){
    o.norm.addScaledVector(face,angle);o.angle+=angle
   }
   if(welded[x])o.neighbors.add(welded[x])
   if(welded[y])o.neighbors.add(welded[y])
  }
 }
 for(const o of corners.values())o.norm.normalize()
 // A single conservative smoothing step leaves the deltoid and elbow
 // silhouettes in place while taking the hard edges off the scan.
 for(const o of corners.values()){
  a.set(0,0,0);b.set(0,0,0)
  let weight=0
  for(const m of o.neighbors){
   const value=1/Math.max(.004,o.pos.distanceTo(m.pos))
   a.addScaledVector(m.pos,value)
   b.addScaledVector(m.norm,value)
   weight+=value
  }
  o.newP=o.pos.clone();o.newN=o.norm.clone()
  if(weight>0){
   const k=blend(o.pos.x,o.pos.y,o.pos.z)
   o.newP.lerp(a.divideScalar(weight),.201*k)
   o.newN.lerp(b.normalize(),.441*k).normalize()
  }
 }
 const midpoint=new Map()
 function edge(i,j){
  if(weights[i]+weights[j]<.669)return -1
  const key=i<j?i*n+j:j*n+i
  if(midpoint.has(key))return midpoint.get(key).index
  const index=n+midpoint.size
  midpoint.set(key,{i,j,index});return index
 }
 const out=[]
 for(let t=0;t<indices.length;t+=3){
  const i=indices[t],j=indices[t+1],k=indices[t+2]
  const ab=edge(i,j),bc=edge(j,k),ca=edge(k,i)
  if(ab<0&&bc<0&&ca<0){out.push(i,j,k);continue}
  if(ab>=0&&bc>=0&&ca>=0){
   out.push(i,ab,ca,ab,j,bc,bc,k,ca,ab,bc,ca)
  }else if(ab>=0&&ca>=0)out.push(i,ab,ca,ab,j,k,ab,k,ca)
  else if(bc>=0&&ab>=0)out.push(j,bc,ab,bc,k,i,bc,i,ab)
  else if(ca>=0&&bc>=0)out.push(k,ca,bc,ca,i,j,ca,j,bc)
  else if(ab>=0)out.push(i,ab,k,ab,j,k)
  else if(bc>=0)out.push(j,bc,i,bc,k,i)
  else out.push(k,ca,j,ca,i,j)
 }
 const points=n+midpoint.size
 const pos=new T.Float32BufferAttribute(new Float32Array(points*3),3)
 const norm=new T.Float32BufferAttribute(new Float32Array(points*3),3)
 const coords=new T.Float32BufferAttribute(new Float32Array(points*2),2)
 const influences=new T.Uint16BufferAttribute(new Uint16Array(points*4),4)
 const powers=new T.Float32BufferAttribute(new Float32Array(points*4),4)
 const surface=new T.Uint8BufferAttribute(new Uint8Array(points),1)
 const ink=new T.Float32BufferAttribute(new Float32Array(points),1)
 for(let i=0;i<n;i++){
  const o=welded[i]
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(normal,i)
  if(o){a.copy(o.newP);b.lerp(o.newN,weights[i]).normalize()}
  pos.setXYZ(i,a.x,a.y,a.z);norm.setXYZ(i,b.x,b.y,b.z)
  coords.setXY(i,uv.getX(i),uv.getY(i))
  surface.setX(i,zone.getX(i));ink.setX(i,Math.abs(a.x)>.141?weights[i]:0)
  for(let k=0;k<4;k++){
   influences.setComponent(i,k,j.getComponent(i,k))
   powers.setComponent(i,k,w.getComponent(i,k))
  }
 }
 const bones=new Map()
 for(const {i,j:other,index}of midpoint.values()){
  a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,other);c.lerpVectors(a,b,.5)
  face.subVectors(b,a);ab.fromBufferAttribute(norm,i);ac.fromBufferAttribute(norm,other)
  const gain=.125*(weights[i]+weights[other])*.5
  c.addScaledVector(ab,-gain*face.dot(ab)).addScaledVector(ac,gain*face.dot(ac))
  pos.setXYZ(index,c.x,c.y,c.z)
  face.addVectors(ab,ac).normalize();norm.setXYZ(index,face.x,face.y,face.z)
  coords.setXY(index,(uv.getX(i)+uv.getX(other))*.5,(uv.getY(i)+uv.getY(other))*.5)
  surface.setX(index,zone.getX(i));ink.setX(index,Math.abs(c.x)>.141?(weights[i]+weights[other])*.5:0)
  bones.clear()
  for(const x of [i,other])for(let k=0;k<4;k++){
   const id=j.getComponent(x,k)
   bones.set(id,(bones.get(id)||0)+w.getComponent(x,k))
  }
  const sorted=Array.from(bones).sort((a,b)=>b[1]-a[1]).slice(0,4)
  const total=sorted.reduce((s,[,v])=>s+v,0)
  sorted.forEach(([id,v],k)=>{influences.setComponent(index,k,id);powers.setComponent(index,k,v/total)})
 }
 for(const [id,vals]of Object.entries({position:pos,normal:norm,uv:coords,skinIndex:influences,skinWeight:powers,zone:surface,arms:ink}))
  original.setAttribute(id,vals)
 original.setIndex(out)
 original.computeBoundingBox();original.computeBoundingSphere()
}
