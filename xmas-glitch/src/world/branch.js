import * as T from 'three'

// A small spatial hash of the real branch volumes. It is only used at
// assembly, before the LOD changes and the wind start moving the needles.
const scale=2.5
const cell=(x,y,z)=>x+256*y+65536*z
export class Sprays{
 constructor(needles,bulbs){
  this.map=new Map()
  const C=new T.Vector3()
  for(const m of needles){
   const h=m.elements,s=Math.hypot(h[0],h[1],h[2])
   for(let i=0;i<6;i++){
    const t=.117+i*.171
    C.set(t,.019*t*t-.06*Math.sin(3.836*t),.017*Math.sin(t*4.89)).applyMatrix4(m)
    const radius=(1.161-.667*t)*s
    this.put(C,.17*radius,.112*radius,.17*radius)
   }
  }
  for(const b of bulbs)this.put(b.P,.041,.063,.041,3.71)
 }
 put({x,y,z},w,h,d,gain=1){
  const code=cell(Math.floor(scale*x),Math.floor(scale*y),Math.floor(scale*z))
  const group=this.map.get(code)||[]
  group.push({x,y,z,w,h,d,gain})
  this.map.set(code,group)
 }
 around(p,r,h){
  const out=[]
  const a=Math.floor((p.x-r)*scale),b=Math.floor((p.x+r)*scale)
  const j=Math.floor((p.y-h)*scale),k=Math.floor((p.y+h)*scale)
  const g=Math.floor((p.z-r)*scale),f=Math.floor((p.z+r)*scale)
  for(let z=g;z<=f;z++)for(let y=j;y<=k;y++)for(let x=a;x<=b;x++){
   const entries=this.map.get(cell(x,y,z))
   if(entries)out.push(...entries)
  }
  return out
 }
}

// Preserve the hook's place along the tip, but let the dresser reach a
// little further out and let out cord when there is a branch in the way.
export function settle(stand,peg,centre,r,h){
 const near=stand.around(centre,r+.502,h+.529)
 const crown=new T.Vector3().setFromMatrixPosition(peg.tip)
 const reach=new T.Vector3().setFromMatrixColumn(peg.tip,0)
 const angle=Math.atan2(peg.z,peg.x)
 const ex=Math.cos(angle),ez=Math.sin(angle)
 const offset=new T.Vector3()
 const res={fix:new T.Vector3(),cost:Infinity,hang:new T.Vector3()}
 for(let i=0;i<5;i++){
  const t=.612+.111*i
  offset.copy(crown).addScaledVector(reach,t)
  for(let from=0;from<4;from++){
   const x=offset.x+ex*from*.058,z=offset.z+ez*from*.058
   for(let q=0;q<5;q++){
    const y=centre.y+.071*(1-q)
    if(y-h<1.476||offset.y-y-h*1.308<.063)continue
    let cost=Math.abs(q-1)*.046+from*.102+Math.abs(i-2)*.036
    for(let j=0;j<near.length&&cost<res.cost;j++){
     const b=near[j],a=(x-b.x)/(r+b.w),c=(y-b.y)/(h+b.h),d=(z-b.z)/(r+b.d)
     cost+=Math.max(0,1.214-(a*a+c*c+d*d))*b.gain
    }
    if(cost>=res.cost)continue
    res.fix.copy(offset)
    res.cost=cost
    res.hang.set(x,y,z)
   }
  }
 }
 if(!Number.isFinite(res.cost))return null
 return res
}
