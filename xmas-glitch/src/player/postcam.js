import {clamp,smooth} from '../adventure/math.js'
import {TRACK,TERMINUS} from '../adventure/postline.js'
import {REQUEST,STOP_Z} from '../adventure/lastpost.js'

export function postCam(cam,g,rig,lens,reduced){
 const r=g.rider,s=r.from,vertical=cam.aspect<.93
 if(!r.sat||r.arriving){
  // Reverse-shot on the punch. The cut also covers waiting at the halt.
  const side=r.arriving?-s:s
  const x=side*TERMINUS,z=STOP_Z[side>0?1:0],p=smooth(r.time/REQUEST)
  const eye=vertical?1.218:1.272
  const a=reduced?.212:.412-.321*p
  cam.position.set(x+side*a,1.723+.086*p,z-eye)
  cam.lookAt(x,1.641,z-.194)
  cam.fov=vertical?67:48
  lens.focusDepth=Math.hypot(eye-.178,a)
  lens.aperture=3.44
  return
 }
 if(!rig.postView||rig.postView.world!==g.world){
  rig.postView={world:g.world}
  rig.yaw=g.world?-s*1.721:-s*2.698
  rig.pitch=g.world?.128:-.087
 }
 const shear=reduced?0:g.tram.speed*.004
 if(!g.world){
  // Sitting behind the brass rail. Both pairs of doors are fully glazed.
  cam.position.set(g.x-s*.198,2.049+shear*Math.sin(g.x*1.84),TRACK-.247)
  cam.rotation.set(-rig.pitch,-rig.yaw,shear*.45*Math.sin(g.x*1.742),'YXZ')
  cam.fov=vertical?79:61
  lens.aperture=.384;lens.focusDepth=5.628
 }else{
  // Keep the roof camera inside the wire corridor through the two alleys.
  const square=smooth((13.53-Math.abs(g.x))/5.176)
  const radius=(vertical?2.96:3.415)+square*.764
  const p=clamp(rig.pitch,-.171,.451)
  const dx=-Math.sin(rig.yaw)*radius,dz=Math.cos(rig.yaw)*radius
  const bound=1.433+2.83*square
  const z=clamp(dz,-bound,bound)
  const ratio=Math.min(1,(24.51-Math.abs(g.x))/Math.max(.1,Math.abs(dx)))
  cam.position.set(g.x+dx*ratio,g.y+1.162+p*radius+shear*Math.sin(g.x*1.031),TRACK+z)
  cam.lookAt(g.x-.314*s,g.y+1.064,TRACK)
  cam.fov=vertical?73:55
  lens.aperture=.493;lens.focusDepth=Math.hypot(dx*ratio,z)
 }
}
