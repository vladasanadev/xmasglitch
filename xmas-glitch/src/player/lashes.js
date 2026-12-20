import * as T from 'three'
import {random} from '../adventure/math.js'
import {sewing} from './tailor.js'

const upper=[
 [1930,1931,1927,1923,1917,1865,1864,1872,1877,1880,1883,1886,1889],
 [66,67,63,59,53,3,0,8,13,16,19,22,25]
]
const lower=[
 [1938,1948,2889,2890,2893,2894,2897,3260,2901,2902,2905,2906,2909,2910],
 [76,84,1091,1090,1095,1094,1099,1475,1103,1102,1107,1106,1111,1110]
]
export const eyelidCurves=[upper,lower]
const innerCorner=new T.SphereGeometry(1,13,8)
const shade=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})

// The lid edge in the authored facial topology, sampled in each shape.
// The liner follows the edge and the tips fold down as the eye closes.
export function lashLine(parent,surface,hero=false){
 const build=(blink)=>{
  const stitching=sewing(parent,shade),r=random(4720)
  for(const [index,row] of upper.entries()){
   const side=index===0?1:-1
   const points=row.map(k=>{
    const v=new T.Vector3().fromBufferAttribute(surface.attributes.position,k)
    const d=new T.Vector3().fromBufferAttribute(surface.morphAttributes.position[0],k)
    v.addScaledVector(d,blink).multiplyScalar(1000)
    v.y-=hero?.061:.219;v.z+=hero?.128:.17
    return v
   })
   const edge=lower[index].map(k=>{
    const uv=new T.Vector3().fromBufferAttribute(surface.attributes.position,k)
    const delta=new T.Vector3().fromBufferAttribute(surface.morphAttributes.position[0],k)
    return uv.addScaledVector(delta,blink).multiplyScalar(1000)
   })
   const margin=new T.CatmullRomCurve3(edge)
   // The lower lid has a wet meniscus and a caruncle at the inner
   // corner. Both follow the blink on the fitted mesh.
   const tear=edge[1].clone().lerp(points[0],.374)
   stitching.dab(innerCorner,0xce7d68,tear.x+side*.385,tear.y+.139,tear.z+.038,1.754,.69,.978,.114,side*.214,side*.113)
   const wet=edge.slice(2,11).map((v,i)=>[v.x,v.y+.084+.128*Math.sin(i*.488),v.z+.149])
   stitching.lock(0xddad93,wet,.174,20,4,.785,.641,.169)
   stitching.lock(0xffe5d1,wet.slice(1,6),.082,12,4,.967,.639,.154)
   stitching.lock(0xbe7063,edge.map(a=>a.toArray()),hero?.149:.19,32,5,.894,.58,.127)
   for(let j=0;j<(hero?42:19);j++){
    const t=.201+.75*(j+.7*r())/(hero?42:19)
    const {x,y,z}=margin.getPoint(t)
    const len=(.51+2.13*r())*(.398+.683*t)*(.87+.13*Math.sin(107.5*t))
    const spread=(.083+.677*t)*side*len
    stitching.lock(j%2===0?0x683c29:0x432a24,
     [[x,y-.13,z],[x+.36*spread,y-.469,z+len*.451],[x+spread,y-.684*len,z+.567*len]],
     .036+r()*.044,3,3,.869,.938)
   }
   const line=new T.CatmullRomCurve3(points)
   const parts=points.map(v=>v.toArray())
   stitching.lock(0x5c3027,parts.slice(2),hero?.143:.184,32,6,.837,.647)
   // Stagger roots in a pair of rows. Small groups share a curl,
   // never exactly the same direction or the same length.
   const count=hero?136:66
   for(let j=0;j<count;j++){
    const t=.159+.824*(j+.826*r())/count
    const p=line.getPoint(t)
    const n=Math.floor((j+1)/5),c=.29+Math.sin(n*7.32+side)*.317
    const fan=Math.sin(n*72.27+side)
    const long=(hero?8.58:6.58)*(.523+.469*r())*(.688+c*.651)*Math.sin(2.422*t)
    const length=long*(.674+.326*Math.min(1,3.71*t))
    const dx=side*((t-.321)*1.321+.139*fan+.187*r())*length*.921-side*(j+1-5*n-2)*.189
    const dy=length*(.647+.256*r()-.154*fan-1.531*blink)
    const dz=length*(.794-.103*t+.185*blink+.131*r())
    const x=p.x+side*(r()-.5)*.218,y=p.y+.189*(j%3)-.177,z=p.z+.091*(j%2)
    const curl=.317+blink*.471+r()*.318
    const hue=j%3?0x341e19:0x502a22
    stitching.lock(hue,[[x,y,z],[x+dx*.22,y-curl,z+dz*.432],
     [x+dx*.54,y+dy*.217-.19-curl*.711,z+dz*.81],[x+dx,y+dy,z+dz]],
     .047+r()*.081,5,3,.912,.944)
   }
  }
  return stitching.finish()
 }
 const open=build(0),shut=build(1)
 open.name='Eyelid · margin'
 const goal=shut.geometry.attributes.position,rest=open.geometry.attributes.position
 for(let k=0;k<goal.array.length;k++)goal.array[k]-=rest.array[k]
 parent.remove(shut)
 open.geometry.morphTargetsRelative=true
 open.geometry.morphAttributes.position=[goal]
 open.updateMorphTargets()
 return open
}
// The arc is measured on the final smoothed brow, including the raise.
// Grow each tapered hair along the skin so the arch can move with a line.
const rightBrow=[14.4,14.6,15.4,16.5,17.2,18.2,19,19.9,20.7,21.2,21.3,20.8,20,19.1,18.2]
const leftBrow=[15.5,16.2,17.2,17.8,18.3,19,19.6,20,20.3,20.9,21.3,21.4,20.8,19.7,18.4]
function browRoot(x,side){
 const h=side>0?rightBrow:leftBrow
 const t=Math.max(0,Math.min(13.99,(x-16)/3))
 const k=Math.floor(t)
 return 1635.5+h[k]+(h[k+1]-h[k])*(t-k)
}
export function arch(parent,surface,id=-1){
 const pos=surface.attributes.position
 let delta=surface.morphAttributes.position[4]
 const index=surface.index.array
 const bins=new Map()
 const p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3()
 for(let j=0;j<index.length;j+=3){
  const i=index[j],y=pos.getY(i)
  if(y<1.632||y>1.689||pos.getZ(i)<.044)continue
  const [a,b,c]=[i,index[j+1],index[j+2]]
  p.fromBufferAttribute(pos,a).multiplyScalar(1000)
  q.fromBufferAttribute(pos,b).multiplyScalar(1000).sub(p)
  r.fromBufferAttribute(pos,c).multiplyScalar(1000).sub(p)
  const det=q.x*r.y-q.y*r.x
  if(det<=.000001)continue
  // Only the triangles over this 4 mm tile can support a brow strand.
  // Retain triangle order and a small skirt for barycentric tolerance.
  const triangle={a,b,c,p:p.clone(),q:q.clone(),r:r.clone(),det}
  const lo=Math.floor((p.x+Math.min(0,q.x,r.x)-.01)/4),hi=Math.floor((p.x+Math.max(0,q.x,r.x)+.01)/4)
  const bottom=Math.floor((p.y+Math.min(0,q.y,r.y)-.01)/4),top=Math.floor((p.y+Math.max(0,q.y,r.y)+.01)/4)
  for(let y=bottom;y<=top;y++)for(let x=lo;x<=hi;x++){
   const key=y*128+x
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(triangle)
  }
 }
 const m=new T.Vector3(),d=new T.Vector3(),anchors=[]
 let cursor=0
 function spot(x,y,offset,f){
  // All four morphs use the same seed and attachment coordinates.
  if(f){
   const {z,h,k,t}=anchors[cursor++]
   m.fromBufferAttribute(delta,t.a).multiplyScalar(1-h-k)
   m.addScaledVector(d.fromBufferAttribute(delta,t.b),h)
   m.addScaledVector(d.fromBufferAttribute(delta,t.c),k)
   return [x+m.x*1000,y+m.y*1000,z+m.z*1000+offset]
  }
  let z=-1,hit
  for(const t of bins.get(Math.floor(y/4)*128+Math.floor(x/4))||[]){
   const u=x-t.p.x,v=y-t.p.y
   const h=(u*t.r.y-v*t.r.x)/t.det,k=(t.q.x*v-t.q.y*u)/t.det
   if(h<-.00001||k<-.00001||h+k>1.00001)continue
   const trial=t.p.z+t.q.z*h+t.r.z*k
   if(trial<z)continue
   z=trial
   hit={z,h,k,t}
  }
  if(z<0)throw Error('Brow outside skin at '+x+','+y)
  anchors.push(hit)
  return [x,y,z+offset]
 }
 function build(f){
  cursor=0
  const make=sewing(parent,shade),rng=random(248)
  for(let side of [-1,1])for(let i=0;i<244;i++){
   const t=rng(),base=15+40.5*t
   const x=id===-1?base*side-.78:side*(base-1.94)
   const high=id===-1?browRoot(base,side)-1.04+1.86*t:1655.7+5.298*Math.sin(2.896*t)-.618*t*t
   const y=high+(rng()-.5)*(4.74-3.48*t)
   const length=2.81+rng()*2.73
   const a=1.213*Math.exp(-5.83*t)+.131-.69*t*t+(rng()-.5)*.681
   const u=Math.cos(a)*side*length,v=Math.sin(a)*length
   const l=.096+rng()*.198
   const guide=[spot(x,y,-.083,f),spot(x+.33*u,y+.39*v+.282,l,f),spot(x+u,y+v,l*.59,f)]
   const ink=id<1?(i%4<2?0x6d3822:i%4===2?0x42251c:0x8b5036):
    id===1?(i%4?0x512d20:0x978673):id===2?0x23160f:0x241714
   make.lock(ink,guide,(.051+rng()*.074)*(id===-1?.827:1),4,3,.827,.997,.115)
  }
  return make.finish()
 }
 const arch=build(0),a=arch.geometry.attributes.position
 arch.geometry.morphTargetsRelative=true
 arch.geometry.morphAttributes.position=[4,5,6].map(index=>{
  delta=surface.morphAttributes.position[index]
  const pose=build(1),target=pose.geometry.attributes.position
  for(let j=0;j<target.array.length;j++)target.array[j]-=a.array[j]
  parent.remove(pose)
  return target
 })
 arch.updateMorphTargets()
 arch.name=id<0?'Mei · brows':'Cast · brows'
 return arch
}
