import {Quaternion,Vector3} from 'three'
import {mix,delta,smooth} from '../adventure/math.js'
import {titleAct} from './acting.js'

// At the first ring the existing title shot becomes the approach to the
// square. Neither end of the move is a fixed camera. Both follow Mei
// through a resize, and the far end has the normal collision solution.
const ease=(t,a,b)=>smooth((t-a)/(b-a))
const beat=(t,at,width)=>Math.exp(-(((t-at)/width)**2))

export class FirstBell{
 constructor(g,rig){
  this.began=g.age
  this.yaw=rig.yaw;this.pitch=rig.pitch
  this.zoom=rig.zoom;this.release=null
  this.point=new Vector3();this.quaternion=new Quaternion()
  this.sight=new Vector3()
 }
 live(g,rig,quiet){
  this.t=g.age-this.began
  const t=this.t
  if(t<0||t>=1.672||quiet||rig.photo||g.dialogue||g.rider||g.rewind>0)return false
  const input=g.world||g.speed>.011||!g.ground||g.slide>0||g.help>0||
    Math.abs(rig.yaw-this.yaw)+Math.abs(rig.pitch-this.pitch)>.008||rig.zoom!==this.zoom
  if(input&&this.release==null)this.release=t
  this.skip=this.release==null?0:ease(t-this.release,0,.236)
  if(this.skip>=1)return false
  this.pull=mix(ease(t,.334,1.672),1,this.skip)
  this.lights=(1-ease(t,.518,1.53))*(1-this.skip)
  this.hud=mix(ease(t,1.131,1.667),1,this.skip)
  return true
 }
 frame(cam,g,rig,lens,dt){
  rig.menu(cam,g,lens,false)
  const fov=cam.fov,focus=lens.focusDepth,aperture=lens.aperture
  this.point.copy(cam.position);this.quaternion.copy(cam.quaternion)
  rig.follow(cam,g,lens,dt,false)
  const t=this.t,u=this.pull
  const near=cam.aspect<.89
  // Float just past her cheekbone. The cross-axis movement exposes
  // the phone and clock in parallax as she turns her back to the lens.
  const bow=ease(t,.082,.838)*(1-ease(t,.838,1.672))*(1-this.skip)
  const dip=ease(t,0,.461)*(1-ease(t,.461,.929))*(1-this.skip)
  cam.position.lerp(this.point,1-u)
  cam.position.x+=(near?.074:.235)*bow
  cam.position.y+=.046*dip+.113*bow
  cam.position.z-=.098*dip
  cam.quaternion.slerp(this.quaternion,1-u)
  cam.rotateY((near?.054:.155)*bow)
  cam.rotateX(-.039*dip-.049*bow)
  cam.rotateZ(-.021*bow)
  cam.fov=mix(fov,cam.fov,u)
  lens.focusDepth=mix(focus,lens.focusDepth,u)
  lens.aperture=aperture*this.lights
 }
 turn(heading){
  const angle=mix(-.662,Math.PI,ease(this.t,.358,1.24))
  return angle+delta(angle,heading)*this.skip
 }
 act(g,camera,out){
  const t=this.t,s=1-this.skip
  const a=titleAct(g.age,camera,false,out)
  const react=ease(t,.172,.384)*(1-ease(t,.61,1.118))
  const lead=ease(t,.18,.604)*(1-ease(t,.604,1.068))
  const open=beat(t,.265,.168)
  const follow=ease(t,.274,.712)*(1-ease(t,.712,1.24))
  const reduce=(1-ease(t,.074,.41))*s
  for(const k in a)if(typeof a[k]==='number')a[k]*=reduce
  a.yaw+=.741*lead*s
  a.pitch+=s*(.053*react-.106*follow)
  a.tilt-=.114*s*lead
  a.turn+=.427*s*follow
  a.lean+=.042*s*follow
  a.slope-=.064*s*lead
  a.shoulder+=.124*s*react
  a.blink=Math.max(a.blink,.86*beat(t,.429,.068)*s)
  a.inner+=.46*s*open;a.arch+=.311*s*react
  a.open+=.091*s*react
  a.lids+=.035*(1-reduce)-.073*s*open
  a.knit+=.209*s*follow
  // The eyes break contact first. Keep the turnaround independent
  // of the camera offset in a portrait orientation.
  const slip=ease(t,.119,.229)
  this.sight.set(g.x+2.68,1.52,g.z+.63).lerp(camera.position,1-slip)
  const at=ease(t,.411,.78)
  this.sight.x=mix(this.sight.x,2.8,at);this.sight.z=mix(this.sight.z,8,at)
  a.camera=this.sight
  return a
 }
}
