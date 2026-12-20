import {media} from '../media.js'
import * as T from 'three'
import {MeshoptDecoder as codec} from 'three/addons/libs/meshopt_decoder.module.js'

const manifest=new Map()
const cut=(src,[start,len])=>src.subarray(start,start+len)
export async function loadForms(input){
 const res=input?new Response(input):await fetch(media('objects/market.vol'))
 if(!res.ok)throw Error('Town model archive is unavailable')
 const a=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 await codec.ready
 const n=new DataView(a).getUint32(0,true)
 const table=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,n)))
 const bytes=new Uint8Array(a,4+n)
 for(const [name,{id,dim,parts}]of Object.entries(table)){
  const solid=[]
  for(const {type,l,indices,vertices,n,m}of parts){
   const v=new Uint8Array(16*n),faces=new Uint32Array(m)
   codec.decodeVertexBuffer(v,n,16,cut(bytes,vertices))
   codec.decodeIndexBuffer(new Uint8Array(faces.buffer),m,4,cut(bytes,indices))
   const src=new DataView(v.buffer),xyz=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2)
   for(let i=0;i<n;i++){
    const j=16*i
    for(let e=0;e<3;e++){
     xyz[3*i+e]=src.getInt16(j+e*2,true)/65530
     normal[3*i+e]=src.getInt8(j+6+e)*dim[e]/127
    }
    uv[2*i]=src.getInt16(j+10,true)/8192
    uv[2*i+1]=src.getInt16(j+12,true)/8192
   }
   const geo=new T.BufferGeometry()
   geo.name=id
   geo.setAttribute('position',new T.BufferAttribute(xyz,3))
   geo.setAttribute('normal',new T.BufferAttribute(normal,3))
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
   geo.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(faces):faces,1))
   geo.computeBoundingSphere()
   solid.push({type,geo,l})
  }
  manifest.set(name,{dim,solid})
 }
}

// Origin at the centre of the footprint. The original dimensions are stored
// in metres, allowing an instance to scale uniformly or to fit a display case.
export function prop(k,name,x,y,z,height,yaw=0,options={}){
 const entry=manifest.get(name)
 if(!entry)throw Error('Unknown town object '+name)
 const {dim,solid}=entry
 const h=height||dim[1],w=options.width||dim[0]*h/dim[1],d=options.depth||dim[2]*h/dim[1]
 for(const {type,geo,l} of solid){
  const light=type!=='solid'
  const style=light?{color:new T.Color(options.glow||0xffdc94),layer:-1,scale:1,polish:0,light:options.lux||3.626}
    :{color:new T.Color(options.tint??0xffffff).multiplyScalar(options.gain??1),layer:-10-l,scale:1,polish:.27,light:0}
  k.piece(geo,style,x,y+h/2,z,w,h,d,options.rx||0,yaw,options.rz||0)
 }
 if(options.grounded)k.contact(x,y,z,w*1.79,d*1.839,.972)
 return {w,h,d}
}
