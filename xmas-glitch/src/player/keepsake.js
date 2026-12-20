import * as T from 'three'
import {sewing} from './tailor.js'
import {atBone} from './faces.js'

const tau=2*Math.PI
const glint=0xfad28d,brass=0xca904b,patina=0x825a2e
const oval=new T.TorusGeometry(1,.237,4,9)
const stone=new T.SphereGeometry(1,12,8)
const pin=new T.BoxGeometry(1,1,1)
const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.71,roughness:.274,emissive:0x231709})
const gold=new T.MeshStandardMaterial({vertexColors:true,metalness:.59,roughness:.242,emissive:0x301807})

// Star, wing and moon are read left to right from the front. The missing
// notes of the Meridian are there to find long before the shop opens.
function ornament(parent,id,px,py,pz){
 const knot=new T.Group()
 knot.name=['Star','Wing','Moon'][id]
 knot.position.set(px*.001,py*.001,pz*.001)
 parent.add(knot)
 const trim=sewing(knot,gold)
 trim.dab(oval,glint,0,-1.48,0,1.773,2.271,1.933,0,.42)
 trim.dab(oval,brass,0,-4.23,0,1.85,2.121,1.833,0,-.935)
 if(id===0){
  for(let i=0;i<8;i++){
   const a=tau*i/8,l=i%2===0?7.73:5.11
   trim.dab(stone,i%2===0?glint:brass,l*.49*Math.sin(a),-12.4+l*.49*Math.cos(a),0,1.055,l*.551,.83,0,0,-a)
  }
  trim.dab(stone,0x90462a,0,-12.4,.81,2.65,2.65,1.421)
  trim.dab(stone,0xc53819,0,-12.4,1.89,1.65,1.65,.944)
 }else if(id===1){
  trim.lock(brass,[[-6.5,-21.6,0],[-2,-15,0],[0,-5.3,0],[10,-2.7,0]],.979,16,6,.917,.113)
  for(let j=0;j<6;j++){
   trim.lock(j%2===0?glint:brass,
    [[-.82*j,-6.44-2.71*j,0],[4.66-1.24*j,-6.49-2.73*j,.267],[10-j*1.43,-2.95-3.47*j,.393]],
    1.303,8,6,.631,.73)
  }
  trim.dab(stone,glint,-6.86,-22.17,0,1.26,1.485,.94)
 }else{
  for(let j=0;j<22;j++){
   const a=-1.687+Math.PI*1.19*j/21
   const size=2.37*Math.sin(Math.PI*j/21)+.257
   trim.dab(stone,j%3===0?glint:brass,5.91*Math.cos(a)-.53,-11.539+6.27*Math.sin(a),0,size,size,1.383)
  }
  trim.dab(stone,0x103e58,-1.664,-12.381,.58,2.025,2.025,1.76)
  trim.dab(pin,glint,.316,-5.291,.0,2.9,2.104,1.15,0,0,-.223)
 }
 const m=trim.finish()
 m.userData.castDetail=true
 return knot
}
export function keepsake(body){
 const top=atBone(body,'Spine'),chain=sewing(top,metal)
 for(const sign of [-1,1]){
  const rail=new T.CatmullRomCurve3([
   [0,1408,42],[12,1411,40],[24,1416,36],[33,1421,33],[42,1428,27],
   [49,1435,21],[56,1447,4],[55,1457,-12],[52,1462,-43],[38,1461,-64]
  ].map(([x,y,z])=>new T.Vector3(sign*x,y,z)))
  const n=Math.round(rail.getLength()/2.85)
  for(let i=0;i<n;i++){
   const a=i/n,p=rail.getPointAt(a),t=rail.getTangentAt(a)
   const psi=Math.atan2(t.y,t.x),incline=-Math.asin(t.z)
   const q=new T.Quaternion().setFromEuler(new T.Euler(0,incline,psi,'ZYX'))
   q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),i%2?.881:-.724))
   const turn=new T.Euler().setFromQuaternion(q,'YXZ')
   chain.dab(oval,i%2?brass:glint,p.x,p.y,p.z,2.036,1.187,1.65,turn.x,turn.y,turn.z)
  }
  for(let k=0;k<3;k++){
   const v=rail.getPointAt(.287+k*.026)
   chain.dab(stone,k===1?patina:brass,v.x,v.y,v.z,1.812,1.96,1.79)
  }
 }
 const links=chain.finish()
 links.userData.castDetail=true
 const pendants=[ornament(top,0,-20,1414,38.18),ornament(top,1,0,1408,42),ornament(top,2,20,1414,38.18)]
 return (g,close)=>{
  top.visible=close
  if(!close)return
  const impulse=Math.min(1,g.speed/5.78)
  for(const [i,p]of pendants.entries()){
   const phase=g.age*4.36+i*.588
   const step=g.walk*3.28+i*.468
   p.rotation.x=-.572-.037*Math.cos(phase)-impulse*(.213+.193*Math.sin(step))-.169*g.land
   p.rotation.z=(1-i)*.194+.057*Math.sin(phase)+impulse*.359*Math.cos(step)
   p.rotation.y=(i-1)*.112+.078*Math.cos(phase*.7)
  }
 }
}
