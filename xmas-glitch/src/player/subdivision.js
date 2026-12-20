// Subdivide the original quadrilateral topology, keeping the first n
// vertices in place in the index layout. The lash line and ear fittings
// can follow their original anchors through the expression shapes.
import * as T from 'three'
import {anchorJaw} from './mandible.js'
import {expressionShapes} from './articulation.js'

const cache=new WeakMap()
function layout(g){
 const n=g.attributes.position.count,base=g.index.array
 const f=base.length/6
 const faces=new Uint16Array(f*4),lines=new Map(),edges=[],quads=new Uint16Array(f*24)
 const fan=Array.from({length:n},()=>({cells:[],links:[],bound:[]}))
 let p=0
 for(let i=0;i<f;i++){
  const a=i*6,j=i*4
  faces[j]=base[a];faces[j+1]=base[a+1];faces[j+2]=base[a+2];faces[j+3]=base[a+4]
  const pieces=[]
  for(let k=0;k<4;k++){
   const x=faces[j+k],y=faces[j+(k+1)%4]
   const id=x<y?x*n+y:y*n+x
   if(!lines.has(id)){
    lines.set(id,edges.length);edges.push({x,y,u:i,v:-1})
    fan[x].links.push(y);fan[y].links.push(x)
   }else edges[lines.get(id)].v=i
   fan[x].cells.push(n+i);pieces.push(n+f+lines.get(id))
  }
  for(let k=0;k<4;k++){
   const a=faces[j+k],b=pieces[k],c=n+i,d=pieces[(k+3)%4]
   quads[p++]=a;quads[p++]=b;quads[p++]=c
   quads[p++]=c;quads[p++]=d;quads[p++]=a
  }
 }
 for(const {x,y,v} of edges)if(v===-1){
  fan[x].bound.push(y);fan[y].bound.push(x)
 }
 // One linear set of Catmull-Clark weights applies to the rest mesh,
 // UVs and expression offsets. So the lid and lip seams close together.
 function refine(src,uv=false){
  const w=src.itemSize,arr=src.array,count=n+f+edges.length
  const dst=new Float32Array(count*w)
  const scale=src.normalized?1/65535:1
  for(let l=0;l<w;l++){
   for(let i=0;i<f;i++){
    const j=i*4
    dst[(n+i)*w+l]=(arr[faces[j]*w+l]+arr[faces[j+1]*w+l]+arr[faces[j+2]*w+l]+arr[faces[j+3]*w+l])*scale*.25
   }
   for(let i=0;i<edges.length;i++){
    const e=edges[i],q=(arr[e.x*w+l]+arr[e.y*w+l])*scale
    dst[(n+f+i)*w+l]=e.v===-1||uv?q*.5:(q+dst[(n+e.u)*w+l]+dst[(n+e.v)*w+l])*.25
   }
   for(let i=0;i<n;i++){
    const around=fan[i],s=around.links.length,x=arr[i*w+l]*scale
    let out=x
    if(!uv&&around.bound.length===2){
     out=(x*6+(arr[around.bound[0]*w+l]+arr[around.bound[1]*w+l])*scale)/8
    }else if(!uv&&s>2&&around.cells.length===s){
     let sum=0
     for(let j=0;j<s;j++)sum+=arr[around.links[j]*w+l]*scale+dst[around.cells[j]*w+l]
     out=x*(1-2/s)+sum/(s*s)
    }
    dst[i*w+l]=out
   }
  }
  return new T.BufferAttribute(dst,w)
 }
 if(n+f+edges.length>65535)throw Error('Portrait topology out of range')
 return {index:new T.BufferAttribute(quads,1),uv:refine(g.attributes.uv,true),refine}
}

export function portraitSurface(base,hero=false){
 if(!cache.has(base.index))cache.set(base.index,layout(base))
 const {index,uv,refine}=cache.get(base.index)
 const shape=new T.BufferGeometry(),pos=refine(base.attributes.position)
 shape.setIndex(index);shape.setAttribute('position',pos);shape.setAttribute('uv',uv)
 shape.computeVertexNormals();shape.computeBoundingSphere()
 shape.morphTargetsRelative=true
 shape.morphAttributes.position=[];shape.morphAttributes.normal=[]
 const rest=shape.attributes.normal.array
 const pinned=hero?anchorJaw(shape):null
 for(const target of [...base.morphAttributes.position,...expressionShapes(base,hero)]){
  const offset=refine(target)
  if(pinned)for(let j=0;j<pinned.length;j++){
   if(pinned[j]===1)continue
   for(let k=0;k<3;k++)offset.array[j*3+k]*=pinned[j]
  }
  const moved=pos.clone()
  for(let j=0;j<pos.array.length;j++)moved.array[j]+=offset.array[j]
  const pose=new T.BufferGeometry()
  pose.setAttribute('position',moved);pose.setIndex(index)
  pose.computeVertexNormals()
  const norm=pose.attributes.normal
  for(let j=0;j<rest.length;j++)norm.array[j]-=rest[j]
  shape.morphAttributes.position.push(offset)
  shape.morphAttributes.normal.push(norm)
 }
 return shape
}
