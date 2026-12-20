import * as T from 'three'
import {paint,gold,material} from './kit.js'

// Narrow satin ribbons follow the twist of a tied knot. Geometry is swept once
// around each of the two loops, then instanced on every parcel in the market.
function ribbon(points){
 const curve=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)))
 const v=[],n=[],uv=[],index=[]
 const h=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3(),a=new T.Vector3()
 const count=18
 for(let i=0;i<=count;i++){
  const t=i/count,P=curve.getPoint(t),d=curve.getTangent(t)
  h.set(.16,.21,1).applyAxisAngle(d,Math.sin(t*Math.PI*2.6)*.794).normalize()
  b.crossVectors(d,h).normalize()
  h.crossVectors(b,d).normalize()
  const width=.0375+.018*Math.sin(t*Math.PI)
  for(let j=0;j<6;j++){
   const e=j%3-1,q=j<3?1:-1
   p.copy(P).addScaledVector(h,e*width).addScaledVector(b,.011*e*e+q*.0024)
   v.push(...p)
   a.copy(b).addScaledVector(h,-e*.53).normalize().multiplyScalar(q)
   n.push(...a);uv.push(t,j/5)
  }
  if(i===count)continue
  const m=i*6
  for(let j of [0,1,2,5,4,3]){
   const k=m+j,l=m+[1,2,5,0,3,4][j]
   index.push(k,k+6,l,l,k+6,l+6)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);return g
}
const loop=ribbon([[0,.04,0],[.137,.175,.01],[.247,.13,-.013],[.223,.069,.012],[.082,.031,.013],[0,.044,.007]])
export const bowRibbon=loop
const tail=ribbon([[0,.03,0],[.24,.022,.037],[.394,.008,.04],[.479,.007,-.005],[.521,-.024,-.021],[.548,-.183,.021]])
const seal=paint(0xa22b24,.21),stock=paint(0xf7d8a4,.713),twine=paint(0x9c7541,.83)
const fabrics=[material(-2,0x791226,.18,.27),material(-3,0x185554,.134,.19),material(-3,0xe2c493,.229,.219),material(-2,0x9a1221,.212,.25),material(-3,0x1a2921,.196,.21),material(-2,0x24495a,.157,.3),material(-2,0xb28d60,.18,.14)]
const ribbons=[gold,paint(0xdbcaa4,.26),paint(0xa6261c,.225),paint(0x903126,.33)]
export function parcel(k,r,x,y,z,s,yaw=0,ratio=.81,decorated=true){
 const h=s*ratio,w=s,d=s*(.719+r()*.207)
 const j=Math.floor(r()*fabrics.length)
 const paper=fabrics[j],trim=ribbons[(j===2||j===6?2:0)+(r()>.61?1:0)]
 k.within(x,y,z,yaw,()=>{
  k.contact(0,0,0,w*2.47,d*2.61,1.18)
  k.round(paper,0,h*.491,0,w,h*.988,d)
  k.round(paper,0,h*.917,0,w*1.039,h*.17,d*1.041)
  const width=.073*s
  for(const q of [-1,1]){
   k.box(trim,q*w*.501,h*.416,0,.009,h*.847,width)
   k.box(trim,0,h*.416,q*d*.5,width,h*.86,.009)
   k.box(trim,q*w*.521,h*.917,0,.01,h*.177,width)
   k.box(trim,0,h*.917,q*d*.522,width,h*.176,.01)
  }
  k.box(trim,0,h+.002,0,w*1.04,.007,width)
  k.box(trim,0,h+.006,0,width,.007,d*1.043)
  if(!decorated)return
  for(const q of [-1,1]){
   const a=(q>0?0:Math.PI)+r()*.429
   k.piece(loop,trim,0,h+.006,0,s,s,s,0,a)
   if(s>.29)k.piece(tail,trim,0,h+.011,0,w,h,s,0,q>0?.147:-3.17)
  }
  k.round(trim,0,h+.062*s,0,s*.105,s*.086,s*.135,0,-.14,-.22)
  if(s>.318){
   const a=r()*.67-.47
   k.rod(twine,0,h+.047*s,0,s*.184,h+.037*s,d*.237,s*.007)
   k.box(stock,s*.189,h+.021*s,d*.274,s*.224,.005,s*.119,0,a,-.041)
   k.pole(seal,s*.142,h+.026*s,d*.264,s*.053,.009,s*.054)
  }
 })
 return h
}
