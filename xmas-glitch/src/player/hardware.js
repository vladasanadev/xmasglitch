import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {random} from '../adventure/math.js'

// Sample the coat in the bind pose. Measurements below are in millimetres.
// A small 2D index keeps construction proportional to the number of fittings.
// The barycentric skin weights of the attachment point stay with each stitch.
function patterns(surface){
 const {position:p,skinIndex:j,skinWeight:w}=surface.attributes
 const tris=surface.index.array
 const lookup=new Map(),cell=(x,y)=>Math.floor(x/14)+Math.floor(y/14)*128
 for(let k=0;k<tris.length;k+=3){
  const a=tris[k],b=tris[k+1],c=tris[k+2]
  const y=1000*p.getY(a)
  if(y<951||y>1500)continue
  const x=1000*p.getX(a),u=p.getX(b)*1000,v=p.getY(b)*1000,h=p.getX(c)*1000,i=p.getY(c)*1000
  if(Math.abs(x)>204)continue
  const det=(v-i)*(x-h)+(h-u)*(y-i)
  if(Math.abs(det)<1e-5)continue
  const face={a,b,c,x,y,u,v,h,i,delta:1/det}
  for(let l=Math.floor(Math.min(x,u,h)/14);l<=Math.floor(Math.max(x,u,h)/14);l++)
   for(let m=Math.floor(Math.min(y,v,i)/14);m<=Math.floor(Math.max(y,v,i)/14);m++){
    const slot=l+m*128
    if(!lookup.has(slot))lookup.set(slot,[])
    lookup.get(slot).push(face)
   }
 }
 const cache=new Map()
 function sample(x,y,sign){
  const key=x+' '+y+' '+sign
  if(cache.has(key))return cache.get(key)
  let found,deep=-1e3
  for(const {a,b,c,x:s,y:t,u,v,h,i,delta}of lookup.get(cell(x,y))||[]){
   const l=((v-i)*(x-h)+(h-u)*(y-i))*delta
   const m=((i-t)*(x-h)+(s-h)*(y-i))*delta
   const n=1-l-m
   if(Math.min(l,m,n)<-.00001)continue
   const z=(l*p.getZ(a)+m*p.getZ(b)+n*p.getZ(c))*1000*sign
   if(z>deep){
    found=[[a,l],[b,m],[c,n]]
    deep=z
   }
  }
  if(!found)return null
  const ids=new Map()
  for(const [id,coeff]of found)for(let t=0;t<4;t++){
   const bone=j.getComponent(id,t)
   ids.set(bone,(ids.get(bone)||0)+Math.max(0,coeff)*w.getComponent(id,t))
  }
  const list=[...ids].sort((a,b)=>b[1]-a[1]).slice(0,4)
  while(list.length<4)list.push([0,0])
  const sum=list.reduce((acc,p)=>acc+p[1],0)
  const hit={z:deep*sign,ids:list.map(p=>p[0]),weights:list.map(p=>p[1]/sum)}
  cache.set(key,hit)
  return hit
 }
 return sample
}

const ink=[0x231c18,.05,.853],ox=[0x481711,.06,.565],garnet=[0x672118,.08,.641]
const bronze=[0xa57143,.753,.364],edge=[0xd5a45f,.786,.267],gun=[0x554334,.707,.384]
const piping=[0xb79469,0,.814]
const cube=new T.BoxGeometry(),slab=new RoundedBoxGeometry(1,1,1,1,.147)
const button=new T.SphereGeometry(.5,14,8)
const washer=new T.TorusGeometry(.419,.08,6,18)
const stitch=new T.SphereGeometry(.5,6,4)
const colour=new T.Color(),axis=new T.Euler(),turn=new T.Quaternion()
const scratch=new T.Vector3(),scale=new T.Vector3(),normal=new T.Vector3()
const material=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1})
material.customProgramCacheKey=()=> 'brass-stitch'
material.onBeforeCompile=s=>{
 s.vertexShader='attribute vec2 finishQuality; varying vec2 vPatina;\n'+s.vertexShader
  .replace('#include <begin_vertex>','#include <begin_vertex>\n vPatina=finishQuality;')
 s.fragmentShader='varying vec2 vPatina;\n'+s.fragmentShader
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=vPatina.y;')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=vPatina.x;')
}

export function hardware(body){
 const project=patterns(body.geometry)
 const position=[],ns=[],index=[],colors=[],quality=[],weights=[],ids=[]
 const rand=random(6612)
 let sign=1
 function fitting(shape,finish,x,y,w,h,d,rise=0,angle=0,bed=null){
  const anchor=bed??project(x,y,sign)
  if(!anchor)return
  const left=project(x-4,y,sign),right=project(x+4,y,sign),top=project(x,y+4,sign),bottom=project(x,y-4,sign)
  const yaw=left&&right?Math.atan((left.z-right.z)*.125):0
  const tilt=top&&bottom?Math.atan((top.z-bottom.z)*.125):0
  turn.setFromEuler(axis.set(tilt,yaw+(sign<0?Math.PI:0),angle*sign,'YXZ'))
  const offset=position.length/3
  const {position:p,normal:n}=shape.attributes
  colour.set(finish[0]).multiplyScalar(.862+rand()*.243)
  scale.set(w,h,d)
  for(let j=0;j<p.count;j++){
   scratch.fromBufferAttribute(p,j).multiply(scale).applyQuaternion(turn)
   normal.fromBufferAttribute(n,j).divide(scale).normalize().applyQuaternion(turn)
   position.push(.001*(x+scratch.x),.001*(y+scratch.y),.001*(anchor.z+scratch.z+sign*rise))
   ns.push(normal.x,normal.y,normal.z)
   colors.push(colour.r,colour.g,colour.b)
   quality.push(finish[1],finish[2]+.073*rand())
   ids.push(...anchor.ids);weights.push(...anchor.weights)
  }
  if(shape.index)for(const j of shape.index.array)index.push(offset+j)
  else for(let j=0;j<p.count;j++)index.push(offset+j)
 }
 function stud(x,y,d,r=0){
  const at=project(x,y,sign)
  if(!at)return
  fitting(button,ink,x,y,d+1.86,d+1.86,3,r+.12,0,at)
  fitting(button,bronze,x,y,d,d,2.96,r+1.35,0,at)
  fitting(washer,edge,x,y,d,d,d*.873,r+2.077,0,at)
  fitting(button,gun,x,y,d*.32,d*.32,1,r+2.7,0,at)
 }
 // Oxidised nickel teeth alternate either side of the black lining.
 for(let i=0;i<101;i++){
  const x=(i%2?1:-1)*1.467,y=1061+i*2.397
  fitting(cube,ink,x*1.113,y,4.346,5.386,2.06,.566)
  fitting(cube,i%3===0?gun:bronze,x,y,3.133,1.763,1.52,1.814)
 }
 fitting(slab,gun,.28,1303,10.18,15.79,5.287,2.65)
 fitting(slab,bronze,.28,1303,5.87,12.39,4.651,4.491)
 fitting(washer,edge,1,1293.5,8.87,14,7,5.165,.128)
 fitting(slab,bronze,2.76,1281.1,6.343,18.41,1.916,5.337,.147)
 fitting(slab,gun,2.76,1281.1,2.026,11.06,.92,6.343,.147)
 // Snap on the right lapel. A tucked tab on the left catches the light.
 for(const side of [-1,1]){
  stud(side*133,1366,7.477)
  stud(side*99.37,1111.6,8.863)
  for(let i=0;i<41;i++){
   const y=1112.7+i*5.793,x=side*(78.1+.052*(y-1200)+2.937*Math.sin(y*.037)+(side<0?7:0))
   fitting(stitch,piping,x,y,.786,3.7,1.11,.328,.052)
  }
 }
 fitting(slab,ox,100.3,1348.3,21.62,31.14,5.41,1.682,.018)
 fitting(slab,garnet,99.3,1348.3,18.41,28.381,4.76,2.89,.018)
 stud(99.2,1349,9.137,4.817)
 for(let i=0;i<6;i++){
  for(const side of [-1,1])fitting(stitch,piping,99.3+side*7.33,1337.47+i*4.386,.807,2.81,1.52,5.591)
 }
 stud(-107,1353.1,13.47)
 // Roll the back facing into a pair of reinforced, adjustable side tabs.
 sign=-1
 for(const side of [-1,1]){
  for(let i=0;i<16;i++){
   const x=side*(58+i*4.14),y=1129+side*x*.082
   fitting(cube,ox,x,y,5.79,21,4,2,side*.082)
   for(const j of [-1,1])fitting(stitch,piping,x,y+j*7.623,2.54,.738,1.06,4.137,side*.082)
  }
  stud(side*64,1134.4,8.99,3.67)
  for(const [x,y,w,h]of [[84,1136,3.6,28],[103,1137.31,3.6,28],[93,1124,21.63,3.6],[93,1149,21.63,3.6],[89,1136,19,2.74]])
   fitting(slab,bronze,x*side,y,w,h,4.762,6.313,side*.071)
  stud(side*124,1404.16,6.897)
 }
 const geo=new T.BufferGeometry()
 for(const [key,arr,size]of [['position',position,3],['normal',ns,3],['color',colors,3],['finishQuality',quality,2],['skinWeight',weights,4]])
  geo.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
 geo.setIndex(index)
 const mesh=new T.SkinnedMesh(geo,material)
 mesh.position.copy(body.position);mesh.scale.copy(body.scale);mesh.quaternion.copy(body.quaternion)
 mesh.bindMode=body.bindMode;mesh.bind(body.skeleton,body.bindMatrix)
 mesh.name='Oxidised brass · closures'
 mesh.receiveShadow=mesh.castShadow=true
 mesh.userData.character=true
 mesh.boundingSphere=body.boundingSphere?.clone()??null
 mesh.layers.set(1)
 body.parent.add(mesh)
 return mesh
}
