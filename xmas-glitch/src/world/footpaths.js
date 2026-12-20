import * as T from 'three'
import {clamp,smooth} from '../adventure/math.js'
import {TRACK} from '../adventure/postline.js'
import {grade} from '../adventure/plan.js'

// Walkable loops with a measured arc length, in metres. A single path can
// carry two friends at different offsets without changing the stride.
const loops=[
 [[-2.35,9],[-2.52,6.62],[-3.245,4.561],[-2.459,3.754],[-1.291,4.83],[-1.104,9],[-1.427,10.643],[-2.196,11.783],[-3.064,12.123],[-3.652,11.69],[-2.719,10.493]],
 [[4.816,10.128],[5.371,12.222],[5.567,14.36],[4.856,15.086],[3.96,14.721],[3.688,12.456],[3.823,10.357],[4.223,7.04],[3.91,4.573],[4.583,3.146],[5.35,4.947]],
 [[-1.958,-.581],[-3.815,.043],[-4.974,-1.247],[-2.684,-1.988],[-1.493,-4.621],[-.718,-9.029],[1.198,-8.842],[2.647,-6.183],[2.252,-3.37],[1.193,.17]],
 [[-2.186,-16.44],[-2.741,-17.288],[-2.249,-20.138],[-1.418,-21.906],[1.474,-21.384],[2.041,-18.31],[1.76,-16.147],[.617,-16.432],[-.564,-16.964]],
 [[-4.482,-238.126],[-4.587,-232.467],[-2.655,-225.37],[.116,-224.693],[2.93,-225.83],[3.639,-232.415],[2.56,-238.19],[-.347,-242.363]],
 [[-6.18,14.534],[-6.64,11.176],[-7.273,7.53],[-7.1,5.041],[-8.95,4.76],[-9.64,2.426],[-8.636,.74],[-6.19,.204],[-5.07,3.916],[-6.447,6.044],[-6.135,10.54],[-5.015,13.28],[-5.316,15.369]],
 [[9.243,4.67],[9.495,8.62],[8.521,12.944],[8.33,16.432],[9.197,18.14],[10.536,17.32],[10.178,14.32],[10.589,10.55],[10.916,6.17],[10.38,3.417]],
 [[-5.2,20.173],[-1.375,19.617],[3.32,20.64],[6.52,19.48],[7.63,20.796],[5.242,22.397],[.17,21.482],[-5.749,21.781],[-6.192,20.972]],
 [[-9.63,-10.863],[-9.481,-12.421],[-8.374,-11.92],[-7.981,-10.947],[-6.968,-9.886],[-8.154,-9.644],[-9.017,-10.081]],
 [[3.742,-18.121],[4.071,-18.319],[5.342,-18.672],[6.129,-18.718],[6.144,-16.767],[5.629,-16.346],[5.424,-17.431],[3.684,-17.861],[3.241,-17.793]],
 [[6.921,-217.175],[6.561,-220.984],[4.827,-222.616],[3.722,-220.35],[4.32,-216.81],[5.638,-214.493]]
]
export const paths=loops.map((array,i)=>{
 const y=i===4||i===10?6:0
 const curve=new T.CatmullRomCurve3(array.map(([x,z])=>new T.Vector3(x,y,z)),true)
 curve.arcLengthDivisions=480
 const distance=curve.getLength()
 return {curve,y,distance}
})
// Route, distance along the path at the first ring, walking speed, parcel
// or umbrella, coat, and height. In Glitch people stop mid-stride.
export const procession=[
 [0,.483,.831,1,2,.933],[0,8.074,.831,0,4,1.043],
 [1,2.143,1.078,2,5,1.011],[1,11.41,1.078,0,3,.961],
 [2,2.382,1.142,3,1,1.014],[2,4.321,1.142,0,6,.889],[2,17.08,1.142,0,2,.975],
 [3,9.175,1.304,0,0,.931],[3,15.644,1.304,1,4,1.094],
 [4,3.134,1.326,1,5,.981],[4,17.89,1.326,0,1,1.077],[4,33.442,1.326,3,4,.994],
 [5,2.39,.966,0,4,1.039],[5,7.34,.966,3,2,.87],
 [6,7.41,1.246,1,3,.95],[7,19.2,1.261,0,7,1.053],
 [8,4.39,1.03,0,5,.911],[9,9.45,.985,0,7,.964],[10,2.57,1.199,0,1,.997]
]
// z, x, gaze, item, ground level override. Pairs by the stalls are
// customers or vendors. Keep their feet clear of seats and counter tops.
export const visitors=[
 [15.632,-6.89,.38,1],[9.417,-7.68,-1.56,1],
 [5.314,6.479,-.675,2],[-5.052,5.305,-.42,3],
 [-8.93,5.87,1.74,3],[-11.28,-5.51,.477,2],
 [-12.131,8.98,-2.884,1],[-18.47,-5.9,.994,3],
 [23.139,-7.33,2.617,2],[-3.02,15.27,.22,1,.089],[13.081,17.014,.71,0,.089],
 [-221.69,-8.31,.31,1,6],[-242.24,4.331,-1.31,3,6],[-245.1,-3.424,-1.154,1,6]
]
const axis=new T.Vector3(),head=new T.Vector3()
export function stroll(actor,g,w,seconds){
 const {loop,offset,speed,root,phase}=actor
 // A second pass through the same instant must keep the sidestep,
 // lean and foot plant. In particular it cannot re-evaluate avoidance
 // against a player who is free to circle the frozen figure.
 if(Math.abs(seconds-actor.when)<1e-6){
  actor.x=actor.px;actor.s=actor.pz
  root.position.set(actor.px,actor.py,actor.pz)
  root.rotation.y=actor.yaw
  actor.mixer.setTime(actor.steps%1)
  return [actor.yaw,actor.steps]
 }
 const {curve,distance}=loop
 const t=offset+seconds*speed
 const u=(t%distance)/distance
 const pos=curve.getPointAt(u,head)
 curve.getTangentAt(u,axis)
 // Turn the shoulders and take an extra step when sidestepping. Keep
 // a chosen side until the encounter ends to avoid popping across the lane.
 const x=pos.x-g.x,z=pos.z-g.z,d=Math.hypot(x,z)
 const dt=seconds-actor.when
 const continuous=!w&&dt>=0&&dt<.235
 if(!w){
  let move=0
  if(d<2.028&&Math.abs(g.y-pos.y)<1.69){
   const cross=axis.x*z-axis.z*x
   const preferred=actor.dodge??(cross>=0?1:-1)
   for(const sign of [preferred,-preferred]){
    const target=clamp(.968-cross*sign,0,1.18)*sign
    if(Math.abs(pos.z+axis.x*target-TRACK)>1.372&&!g.space.block(g,pos.x-axis.z*target,pos.y+.141,pos.z+axis.x*target,1.662,w,.301)){
     actor.dodge=sign;move=target*smooth((2.028-d)/1.26);break
    }
    if(actor.dodge)break
   }
  }else actor.dodge=null
  let shift=continuous?actor.across+clamp(move-actor.across,-3.28*dt,3.28*dt):move
  for(let j=0;j<6&&Math.abs(shift)>.001;j++){
   const px=pos.x-axis.z*shift,pz=pos.z+axis.x*shift
   if(Math.abs(pz-TRACK)>1.372&&!g.space.block(g,px,pos.y+.144,pz,1.662,w,.299)){
    pos.x=px;pos.z=pz;break
   }
   shift*=.57
  }
  actor.across=shift
 }
 let yaw=Math.atan2(axis.x,axis.z)
 let feet=t/(1.39*root.scale.z)+phase
 if(continuous){
  const dx=pos.x-actor.px,dz=pos.z-actor.pz
  const change=Math.atan2(dx,dz)-yaw
  const target=clamp(Math.atan2(Math.sin(change),Math.cos(change)),-.731,.731)
  if(dt>1e-4)actor.lean+=(target-actor.lean)*(1-Math.exp(-12.61*dt))
  yaw+=actor.lean
  feet=actor.steps+Math.min(Math.hypot(dx,dz),2.34*dt)/(1.39*root.scale.z)
 }
 if(!w){
  if(!continuous)actor.lean=0
  actor.steps=feet;actor.px=pos.x;actor.pz=pos.z;actor.when=seconds
 }
 actor.x=pos.x;actor.s=pos.z
 // Spread the 106 mm kerb rise over a half-step.
 if(pos.y===0)pos.y=(grade(pos.x,pos.z)*2+grade(pos.x-axis.x*.212,pos.z-axis.z*.212)+grade(pos.x+axis.x*.212,pos.z+axis.z*.212))*.25
 root.position.copy(pos)
 root.position.y-=.008
 root.rotation.y=yaw
 if(!w){actor.py=root.position.y;actor.yaw=yaw}
 actor.mixer.setTime(feet%1)
 return [yaw,feet]
}
