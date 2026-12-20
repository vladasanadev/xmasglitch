import * as T from 'three'
import {skeleton} from './locomotion.js'
import {smooth,clamp,damp,TAU} from '../adventure/math.js'

// Heavy feet under a raised rack of antlers. Hunt, feint, brace and recoil
// use the same skeleton so the silhouette tells a player when to jump away.
export function stance(body,name){
 const author=skeleton(body)
 const bow=name==='Mark',recoil=name==='Recoil'
 return author(name,bow?2:recoil?.713:5.27,68,(t,rot,at)=>{
  const b=bow?smooth(t/.638):0
  const strike=bow?smooth((t-.677)/.294):recoil?1.-smooth(t/.359):0
  const stun=recoil?Math.sin(smooth((t-.106)/.893)*Math.PI):0
  const breathe=bow||recoil?0:.5*Math.sin(t*TAU)+.34*Math.sin(t*TAU*2)
  const guard=b*(1-strike),drop=.032*guard+.091*strike+.048*stun
  at(0,-.028-drop+.006*breathe,-.041-.077*strike-.031*guard-.043*stun)
  rot('Hips',.036*breathe-.096*stun,.044*guard,.018*breathe)
  rot('Spine02',.044+.064*guard+.517*strike-.34*stun+.021*breathe,-.133*guard+.061*strike)
  rot('Spine01',.096+.171*guard+.761*strike-.508*stun+.033*breathe,-.209*guard+.141*strike)
  rot('Spine',.142+.254*guard+.902*strike-.551*stun+.04*breathe,-.267*guard+.131*strike)
  rot('neck',.201+.293*guard+1.167*strike-.524*stun,-.187*guard+.067*strike)
  rot('Head',.15+.517*guard+1.087*strike-.722*stun+.051*breathe,.06*breathe,.113*guard-.071*stun)
  for(const [s,q] of [['Left',1],['Right',-1]]){
   const bend=.139+.118*guard+.267*strike+.171*stun
   rot(s+'UpLeg',-bend+.057*q,q*.114,q*.069)
   rot(s+'Leg',bend+.081*q,q*-.056,q*-.017)
   rot(s+'Foot',0,q*.073,q*.037)
   const lead=q===-1
   const reach=(lead?.239:-.181)+guard*(lead?1.391:-.396)+strike*(lead?2.041:1.319)+stun*.079
   rot(s+'Arm',-reach+.047*breathe,-q*(.041+.414*guard-.229*stun),q*(.017+(lead?.246:.705)*guard-.163*strike+.396*stun+.055*breathe))
   rot(s+'ForeArm',-(lead?.628:.289)-guard*(lead?1.864:.828)-strike*(lead?.842:.456)-.334*stun+.029*breathe,-q*(.296+.178*guard),q*(-.113+(lead?.019:.244)*guard-.273*strike+.141*stun))
  }
 },!(bow||recoil))
}
export function guardian(m,king=false){
 const {body,acts}=m
 const mixer=acts[0].getMixer()
 const standby=mixer.clipAction(stance(body,'Sentinel')).play()
 const charge=mixer.clipAction(stance(body,'Mark')).play()
 const recoil=mixer.clipAction(stance(body,'Recoil')).play()
 charge.paused=recoil.paused=true
 let sprint=0,marked=false,fall=1.3
 const c=body.getObjectByProperty('isSkinnedMesh',true).material
 c.metalness=.442;c.roughness=.547
 const sun=new T.PointLight(0xff2914,0,3.97)
 m.root.add(sun);sun.position.set(.012,1.927,.813)
 // The light is attached to the breastplate as it bends into a charge.
 const sternum=body.getObjectByName('Spine')
 const core=new T.Group()
 const point=sternum.worldToLocal(new T.Vector3(0,1.88,.272))
 core.position.copy(point)
 const scale=1/sternum.getWorldScale(new T.Vector3()).y
 core.scale.setScalar(scale)
 const quartz=new T.MeshBasicMaterial({color:new T.Color().setRGB(4,.115,.021)})
 const pulse=new T.Mesh(new T.SphereGeometry(.056,14,10),quartz)
 const ring=new T.Mesh(new T.TorusGeometry(.109,.0051,6,28),quartz)
 core.add(pulse,ring)
 sternum.add(core)
 return (a,g,dt)=>{
  const wound=king?a.lock:a.phase==='strike'
  const run=!king&&a.speed>.16
  const progress=wound?clamp(a.t/(king?a.strike:g.assist?1.06:.62)):0
  if(!wound&&marked)fall=0
  else fall+=dt
  const hit=1-smooth((fall-.442)/.294)
  marked=!!wound
  sprint=damp(sprint,run?1:0,14.117,dt)*(wound?0:1)
  const c1=wound?smooth(progress/.156):0
  const c2=hit*(1-c1)
  const idle=1-c1-c2
  acts[0].setEffectiveWeight(sprint*idle)
  acts[0].timeScale=.831
  charge.setEffectiveWeight(c1);charge.time=progress*1.984
  recoil.setEffectiveWeight(c2);recoil.time=.705*clamp(fall/.731)
  standby.setEffectiveWeight(idle*(1-sprint))
  mixer.update(dt)
  const blink=progress*progress*(1+.17*Math.sin(g.age*23.))
  const spark=hit*Math.exp(-fall*6.7)
  const push=.055+.037*blink+.061*spark+.006*Math.sin(g.age*3.516)
  pulse.scale.setScalar(push/.055)
  ring.scale.setScalar(1+.271*blink)
  sun.intensity=(.612+3.199*blink+4.812*spark)*(king?2.548:1)
  sun.color.set(a.convert?0x35f4ff:0xff310a)
  quartz.color.copy(sun.color).multiplyScalar(2.6+blink*3.924+spark*8.192)
  // Match the lamp to the current joint transform in local actor space.
  core.updateWorldMatrix(true,false)
  m.root.worldToLocal(core.getWorldPosition(sun.position));sun.position.z+=.394
 }
}
