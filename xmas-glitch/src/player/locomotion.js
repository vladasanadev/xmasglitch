// Author short, loopable actions on the measured bind skeleton. Positions stay
// in asset units and gait phases are driven by horizontal metres travelled.
import * as T from 'three'
import {clamp,smooth,TAU,mix} from '../adventure/math.js'
const q=()=>new T.Quaternion(),v=()=>new T.Vector3()
const euler=new T.Euler()
const legs=['Left','Right']
export function skeleton(body){
 const nodes={},deltas={},target={}
 body.updateMatrixWorld()
 body.traverse(m=>{
  if(!m.isBone)return
  const name=m.name
  nodes[name]={name,parent:m.parent.name,bind:m.getWorldQuaternion(q()),local:m.quaternion.clone(),position:m.position.clone(),point:m.getWorldPosition(v())}
  deltas[name]=q();target[name]=q()
 })
 const parentBind=body.getObjectByName('Hips').parent.getWorldQuaternion(q())
 const hip=nodes.Hips.position
 const scale=body.getObjectByName('Hips').parent.getWorldScale(v()).y
 function author(name,duration,n,pose,loops=true){
  const times=[],hips=[],frames={}
  for(const key in nodes)frames[key]=[]
  const rot=(bone,x=0,y=0,z=0)=>deltas[bone].setFromEuler(euler.set(x,y,z,'YXZ'))
  const at=(x,y,z)=>hips.push(hip.x+x/scale,hip.y+y/scale,hip.z+z/scale)
  for(let k=0;k<=n;k++){
   const t=loops&&k===n?0:k/n
   times.push(duration*k/n)
   for(const key in nodes)deltas[key].identity()
   pose(t,rot,at,nodes,deltas)
   for(const key in nodes){
    const bone=nodes[key],base=nodes[bone.parent],parent=target[bone.parent]||parentBind
    if(!base||!deltas[key].equals(identity))target[key].copy(deltas[key]).multiply(bone.bind)
    else target[key].copy(parent).multiply(bone.local)
    frames[key].push(...q().copy(parent).invert().multiply(target[key]).toArray())
   }
  }
  return new T.AnimationClip(name,duration,[
   new T.VectorKeyframeTrack('Hips.position',times,hips),
   ...Object.entries(frames).map(([key,data])=>new T.QuaternionKeyframeTrack(key+'.quaternion',times,data))
  ])
 }
 return author
}
const identity=q()
function rest(t,rot,at){
 const a=t*TAU
 const breathe=.56*Math.sin(3*a)+.26*Math.sin(6*a+.8)+.18*Math.sin(2*a)
 const shift=Math.sin(a+.27)
 const gaze=.094*Math.sin(2*a)+.052*Math.sin(a)+.027*Math.cos(5*a)
 at(.017*shift,-.017+.003*shift,.006*Math.cos(a))
 rot('Hips',.011,.073-.045*shift,-.033*shift)
 rot('Spine02',-.017+.01*breathe,.058-.027*shift,-.024*shift)
 rot('Spine01',-.016-.014*breathe,.051+.026*Math.sin(2*a),.014*shift)
 rot('Spine',-.029-.023*breathe,.04+.037*Math.sin(2*a),.03*shift)
 rot('neck',.017+.023*breathe,gaze*.47,-.021*shift)
 rot('Head',.041+.03*Math.sin(2*a+.52)+.016*breathe,gaze,.022*Math.sin(3*a+.6)-.033*shift)
 for(const [i,id]of legs.entries()){
  const side=i?-1:1,flex=.5-.5*side*shift,move=-side*.119
  rot(id+'UpLeg',move-.083*flex,.13*side,-.082*side-.021*shift)
  rot(id+'Leg',move+.091*flex,.078*side,-.081*side-.021*shift)
  rot(id+'Foot',.004,.059*side,-.001)
  rot(id+'Shoulder',.016,.047+.032*Math.sin(2*a),.014*breathe*side)
  rot(id+'Arm',.038+side*.079+.026*Math.sin(a*3),.053*side,side*(-.205-.026*breathe))
  rot(id+'ForeArm',-.194+.119*side+.019*breathe,.13*side,side*(-.419+.013*breathe))
  rot(id+'Hand',-.171+side*.096+.029*breathe,.197*side,-side*.293)
 }
}
function gait(fast){
 // For the stance interval, ankle.z goes backwards at the same speed as
 // the character goes forwards. Solve the knee from the two measured links.
 const contact=fast?.337:.567
 const cycle=fast?2.078:1.39
 const reach=cycle*.5*contact
 const knee=v(),ankle=v(),hip=v(),temp=v(),original=v(),dir=v()
 function aim(map,key,start,end,bindA,bindB){
  map[key].setFromUnitVectors(original.subVectors(bindB,bindA).normalize(),temp.subVectors(end,start).normalize())
 }
 return (t,rot,at,nodes,deltas)=>{
  const a=t*TAU
  const contactTime=(t%.5)*2
  const orbital=Math.cos(contactTime*TAU)
  const pelvisY=fast?-.064+.043*Math.cos((contactTime-.858)*TAU):-.08-.026*Math.cos((contactTime-.05)*TAU)
  const shift=(fast?.019:.035)*Math.sin(a)
  const sway=-.11*Math.cos(a-.24)
  at(shift,pelvisY,0)
  rot('Hips',0,sway,-.036*Math.sin(a))
  rot('Spine02',fast?.095:.032,-sway*.27,.031*Math.sin(a))
  rot('Spine01',fast?.149:.052,-sway*.73,.053*Math.sin(a))
  rot('Spine',fast?.167:.061,-sway*1.05,.062*Math.sin(a))
  rot('neck',.045+.017*orbital,-sway*.66,.032*Math.sin(a))
  rot('Head',.054+.025*orbital,-sway*.358,.016*Math.sin(a))
  for(const [i,id]of legs.entries()){
   const side=i?-1:1,phase=(t+i*.5)%1,u=(phase-contact)/(1-contact)
   const link=id+'UpLeg',mid=id+'Leg',base=id+'Foot'
   const A=nodes[link].point,B=nodes[mid].point,C=nodes[base].point,H=nodes.Hips.point
   hip.copy(A).sub(H).applyQuaternion(deltas.Hips).add(H);hip.x+=shift;hip.y+=pelvisY
   let z,h,foot
   if(u<0){
    const c=phase/contact
    z=reach-phase*cycle
    const toe=smooth((c-.62)/.38),heel=1-smooth(c/.19)
    foot=toe*(fast?.69:.446)-heel*.204
    h=toe*(fast?.118:.078)+heel*.033
   }else{
    const t2=u*u,t3=t2*u
    z=reach*(6*t2-4*t3-1)-cycle*(1-contact)*(u-3*t2+2*t3)
    const bend=Math.sin(Math.PI*u)
    foot=(fast?1.327:.581)*bend*(1.-u)+mix(fast?.69:.446,-.204,smooth(u))
    h=mix(fast?.118:.078,.033,u)+(fast?.304:.117)*bend*bend*(1.14-u)
   }
   ankle.set(side*(.109+.019*Math.sin(a)),C.y+h,z-.014)
   dir.subVectors(ankle,hip)
   const l1=A.distanceTo(B),l2=B.distanceTo(C)
   const span=Math.min(l1+l2-.0004,dir.length())
   dir.normalize()
   const half=(l1*l1-l2*l2+span*span)/(2*span)
   const bend=Math.sqrt(Math.max(.00001,l1*l1-half*half))
   knee.set(.036*side,0,1).addScaledVector(dir,-dir.z).normalize().multiplyScalar(bend)
   knee.addScaledVector(dir,half).add(hip)
   ankle.copy(hip).addScaledVector(dir,span)
   aim(deltas,link,hip,knee,A,B)
   aim(deltas,mid,knee,ankle,B,C)
   rot(base,foot,side*.045,0)
   const arm=side*Math.cos(a+.391)
   rot(id+'Shoulder',.011,-sway,side*.021*orbital)
   rot(id+'Arm',(fast?.48:.327)*arm+(fast?.396:.119),side*.057,-.163*side)
   rot(id+'ForeArm',(fast?.583:.377)*arm-(fast?.748:.394),-side*(fast?.27:.099),-side*.507)
   rot(id+'Hand',(fast?.572:.343)*arm-(fast?.662:.364),-.043*side,-.447*side)
  }
 }
}
// Feet stay fixed on the two ribbed plates. The body anticipates each
// change of speed and looks over the left shoulder as the signal passes.
function balance(t,rot,at,nodes,deltas){
 const time=t*12.47,a=t*TAU
 const accel=smooth((time-.7)/1.09)*(1-smooth((time-3.64)/1.44))
 const brake=smooth((time-9.6)/.84)*(1-smooth((time-11.59)/.803))
 const breeze=smooth((time-1.44)/2.37)*(1-smooth((time-10.322)/1.54))
 const lean=.044+.303*accel-.173*brake+.167*breeze+.017*Math.sin(a*13)
 const bank=.048*Math.sin(a*5+.83)+.031*Math.sin(a*9.1)
 const look=smooth((time-5.319)/1.11)*(1-smooth((time-7.6)/1.386))
 const drop=.072+.116*accel+.139*brake+.136*breeze+.013*Math.sin(a*9.21)
 const move=v().set(.018+bank,-drop,-.017-.152*lean)
 at(...move.toArray())
 rot('Hips',lean*.23,-.419,-bank*.74)
 rot('Spine02',lean*.39,-.317,-bank*.91)
 rot('Spine01',lean*.69,-.211+.183*look,-bank)
 rot('Spine',lean,-.128+.324*look,-bank*.61)
 rot('neck',lean*.48,.047+.419*look,-.017)
 rot('Head',.113+.149*look+.028*Math.sin(a*8),.114+.526*look+.061*Math.sin(a*4),.037+bank)
 for(const [i,id]of legs.entries()){
  const side=i?-1:1
  const link=id+'UpLeg',mid=id+'Leg',base=id+'Foot'
  const A=nodes[link].point,B=nodes[mid].point,C=nodes[base].point,H=nodes.Hips.point
  const hip=A.clone().sub(H).applyQuaternion(deltas.Hips).add(H).add(move)
  const boot=v().set(side*.236,C.y,side*.247)
  const dir=boot.clone().sub(hip),l1=A.distanceTo(B),l2=B.distanceTo(C)
  const reach=Math.min(l1+l2-.0001,dir.length())
  dir.normalize()
  const line=(l1*l1-l2*l2+reach*reach)/(2*reach)
  const height=Math.sqrt(Math.max(.00001,l1*l1-line*line))
  const knee=v().set(i?-.78:.182,0,1).projectOnPlane(dir).normalize().multiplyScalar(height).addScaledVector(dir,line).add(hip)
  boot.copy(hip).addScaledVector(dir,reach)
  deltas[link].setFromUnitVectors(B.clone().sub(A).normalize(),knee.clone().sub(hip).normalize())
  deltas[mid].setFromUnitVectors(C.clone().sub(B).normalize(),boot.clone().sub(knee).normalize())
  rot(base,0,i?-.624:.119,0)
  const fan=bank*(i?1:-1)
  rot(id+'Shoulder',lean*.86,-.084,side*(.041+fan))
  rot(id+'Arm',i?.119+lean:-.12-.55*lean,side*.074,side*(-.038+(i?.432:.118)*breeze+.27*brake+fan*1.941))
  rot(id+'ForeArm',i?-.44-.159*breeze:-.758-.281*look,-.188*side,side*(-.284+(i?.48:.079)*breeze+.147*brake+fan))
  rot(id+'Hand',i?-.271:-.79,side*.034,side*(-.368+(i?.48:.079)*breeze+fan))
 }
}
export const riderClip=body=>skeleton(body)('Balance',12.47,196,balance,false)
export function locomotion(body){
 const author=skeleton(body)
 return {idle:author('Breathe',10.8,92,rest),walk:author('Walk',1,38,gait(false)),jog:author('Jog',1,38,gait(true))}
}
