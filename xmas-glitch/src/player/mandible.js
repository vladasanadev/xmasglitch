import {Vector3} from 'three'
import {smooth} from '../adventure/math.js'

// The only open contour below the chin belongs to the base of the head.
// Trace it in triangle order until the split UV seam at the nape. Keep
// the one-to-one indices, including the recess below the ear. Angular
// sorting would take a shortcut across the jaw and turn that fold inside out.
export function jawline(g){
 const {position:p}=g.attributes,index=g.index.array
 const edges=new Map()
 const n=p.count
 for(let i=0;i<index.length;i+=3){
  for(let j=0;j<3;j++){
   const a=index[i+j],b=index[i+(j+1)%3]
   if(p.getY(a)>1.57||p.getY(b)>1.57)continue
   if(!edges.delete(b*n+a))edges.set(a*n+b,[a,b])
  }
 }
 const next=new Map(edges.values()),prev=new Map()
 let start=-1
 for(const [a,b]of next){
  prev.set(b,a)
  if(start<0||p.getY(a)<p.getY(start))start=a
 }
 function path(walk){
  const ring=[]
  let i=start
  for(let j=0;j<n&&walk.has(i);j++){
   i=walk.get(i)
   ring.push(i)
   if(p.getZ(i)<-.06&&Math.abs(p.getX(i)+.0008)<.0017)return ring
  }
  throw Error('Missing head boundary')
 }
 return [...path(prev).reverse(),start,...path(next)]
}

// Limit motion at the seam under the mandible. The mouth, chin and chin
// crease stay mobile. Use distance along the surface so smiling cannot
// tug on the far side of the neck through a fold under the ear.
export function anchorJaw(g){
 const {position:p}=g.attributes,index=g.index.array
 const joints=jawline(g),n=p.count
 const neighbors=Array.from({length:n},()=>[])
 for(let i=0;i<index.length;i+=3){
  for(let j=0;j<3;j++){
   const a=index[i+j],b=index[i+(j+1)%3]
   if(p.getY(a)>1.6||p.getY(b)>1.6)continue
   neighbors[a].push(b);neighbors[b].push(a)
  }
 }
 const dist=new Float64Array(n).fill(.042)
 const work=joints.slice()
 for(const i of joints)dist[i]=0
 for(let k=0;k<work.length;k++){
  const a=work[k]
  for(const b of neighbors[a]){
   const len=Math.hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b),p.getZ(a)-p.getZ(b))
   const d=dist[a]+len
   if(d>=dist[b]-.000001)continue
   dist[b]=d;work.push(b)
  }
 }
 const gain=new Float32Array(n)
 for(let i=0;i<n;i++)gain[i]=smooth(dist[i]/.042)
 return gain
}

// Smooth curvature on the joined mesh in bind space. The UV islands
// remain separate. Re-splitting at the same vertices preserves both
// materials and the original index layout used for eye and mouth rigging.
export function smoothJaw(head,body,start,loop,faces){
 const {position:p,normal:n}=head.attributes,total=p.count
 const lower=body.position,base=lower.count-loop.length
 const border=new Map(loop.map((j,k)=>[k+base,j]))
 const point=new Map(),links=new Map()
 function insert(a,b){
  if(!point.has(a)){
   const v=a<total?new Vector3().fromBufferAttribute(p,a):new Vector3().fromBufferAttribute(lower,a-total)
   point.set(a,v);links.set(a,new Set())
  }
  links.get(a).add(b)
 }
 const triangles=[]
 function add(a,b,c){
  insert(a,b);insert(a,c);insert(b,a);insert(b,c);insert(c,a);insert(c,b)
  triangles.push(a,b,c)
 }
 const list=head.index.array
 for(let i=0;i<list.length;i+=3){
  const a=list[i],b=list[i+1],c=list[i+2]
  if(Math.min(p.getY(a),p.getY(b),p.getY(c))<1.585)add(a,b,c)
 }
 const link=i=>border.get(i)??i+total
 for(let i=0;i<faces.length;i+=3)if(faces[i]>=start) add(link(faces[i]),link(faces[i+1]),link(faces[i+2]))
 const temp=new Map(),weight=new Map(),normals=new Map()
 for(const [id,v] of point){
  const f=smooth((v.y-1.45)/.028)*(1-smooth((v.y-1.547)/.025))*
   smooth((v.z+.059)/.034)*(1-smooth((v.z-.009)/.033))
  if(f>0){
   weight.set(id,f)
   normals.set(id,new Vector3())
   temp.set(id,new Vector3())
  }
 }
 for(let i=0;i<9;i++){
  for(const [id,f] of weight){
   const v=point.get(id),q=temp.get(id).setScalar(0)
   let sum=0
   for(const j of links.get(id)){
    const other=point.get(j)
    const w=1./Math.max(.002,v.distanceTo(other))
    q.addScaledVector(other,w);sum+=w
   }
   q.divideScalar(sum).lerp(v,1-f*.58)
  }
  for(const [id,v] of temp)point.get(id).copy(v)
 }
 const face=new Vector3(),side=new Vector3()
 for(let i=0;i<triangles.length;i+=3){
  const a=triangles[i],b=triangles[i+1],c=triangles[i+2]
  if(!(weight.has(a)||weight.has(b)||weight.has(c)))continue
  face.subVectors(point.get(b),point.get(a)).cross(side.subVectors(point.get(c),point.get(a)))
  normals.get(a)?.add(face);normals.get(b)?.add(face);normals.get(c)?.add(face)
 }
 const prior=new Vector3()
 for(const [id,v] of temp){
  const k=id<total?id:id-total,attr=id<total?p:lower,axis=id<total?n:body.normal
  attr.setXYZ(k,v.x,v.y,v.z)
  const u=normals.get(id).normalize()
  u.lerp(prior.fromBufferAttribute(axis,k),1-weight.get(id)).normalize()
  axis.setXYZ(k,u.x,u.y,u.z)
 }
 for(const [i,j] of border){
  lower.setXYZ(i,p.getX(j),p.getY(j),p.getZ(j))
  body.normal.setXYZ(i,n.getX(j),n.getY(j),n.getZ(j))
 }
}
