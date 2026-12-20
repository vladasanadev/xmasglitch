import * as T from 'three'
import {postCam} from './postcam.js'
import {FirstBell} from './firstbell.js'
import {coverage} from './coverage.js'
import {clamp,mix,damp,smooth} from '../adventure/math.js'

const focus=new T.Vector3(),end=new T.Vector3(),forward=new T.Vector3(),tangent=new T.Vector3()
const line=new T.Vector3(),peek=new T.Vector3(),up=new T.Vector3(0,1,0)
export class Rig{
 constructor(){
  this.reset()
 }
 reset(){
  this.opening=null
  this.postView=null;this.eclipseTilt=0;this.yaw=.018;this.pitch=-.072;this.reach=1;this.height=null;this.hold=0;this.run=0
  this.arc=null;this.bank=null;this.zoom=3.72;this.photo=null;this.track=null;this.pair=0;this.side=0
 }
 firstBell(g){this.opening=new FirstBell(g,this)}
 look(dx,dy){
  this.yaw+=dx
  this.pitch=clamp(this.pitch+dy,-.761,1.176)
 }
 move(side,forward){
  const a=this.yaw
  return {x:side*Math.cos(a)+forward*Math.sin(a),z:side*Math.sin(a)-forward*Math.cos(a)}
 }
 menu(cam,g,lens,reduced){
  const t=reduced?0:g.age
  const vertical=cam.aspect<.89
  const dolly=.5+.5*Math.cos(t*.221)
  const a=vertical?-.321+.052*Math.cos(t*.143):.027+.041*Math.cos(t*.169)
  const dist=vertical?1.46+.074*dolly:1.098+.085*dolly
  const height=1.588+.022*Math.sin(t*.282)
  cam.fov=vertical?48:34.517
  const offset=vertical?.025:Math.min(.775,cam.aspect*.323)
  const lateral=dist*offset*Math.tan(cam.fov*Math.PI/360)
  cam.position.set(g.x+Math.sin(a)*dist,height,g.z+Math.cos(a)*dist)
  cam.lookAt(g.x-Math.cos(a)*lateral,vertical?1.704:1.567,g.z+Math.sin(a)*lateral)
  lens.aperture=vertical?4.613:6.643
  lens.focusDepth=(dist-.051)/Math.hypot(1,lateral/dist)
 }
 follow(cam,g,lens,dt,reduced=false){
  const {space}=g
  const narrow=cam.aspect<1,scope=this.photo
  const liftSky=g.world&&!scope&&!reduced&&!g.boss&&!g.rider?smooth(1-Math.abs(this.pitch+.072)/.28):0
  this.eclipseTilt=damp(this.eclipseTilt||0,liftSky,5,dt)
  const sx=Math.sin(this.yaw),cz=Math.cos(this.yaw),p=this.pitch-.151*this.eclipseTilt
  const sprint=g.speed>4.2||g.aboard?1:0
  this.run=damp(this.run,sprint,5,dt)
  const heightTarget=g.y+1.271-(g.crouch?.55:0)
  if(this.height==null||Math.abs(heightTarget-this.height)>1.83)this.height=heightTarget
  this.height=damp(this.height,heightTarget,g.ground?22:10,dt)
  tangent.set(cz,0,sx)
  forward.set(sx*Math.cos(p),-Math.sin(p),-cz*Math.cos(p))
  const targetY=clamp(this.height,g.y+.431,g.y+1.689)
  const dist=scope?scope.distance:this.zoom+(narrow?.89:0)+this.run*.66+(g.boss?1.44:0)
  // Open up a two-shot as the player walks towards the bench. The lens
  // can cross a shoulder without steering the player or altering controls.
  let shoulder=scope?scope.shoulder:narrow?.171:.713
  const dx=-2.16-g.x,dz=2.94-g.z
  const ahead=sx*dx-cz*dz,lateral=cz*dx+sx*dz
  const meet=!scope&&g.flags.call&&g.world===(g.ending?0:1)&&ahead>.061&&ahead<5.6&&Math.abs(lateral)<(narrow?3.29:2.65)
  if(meet){
   if(!this.side)this.side=lateral<-.221?-1:1
   if(this.side*lateral<-.96)this.side=-this.side
  }else if(Math.abs(this.pair)<.01)this.side=0
  const wish=meet?this.side*smooth((5.6-ahead)/2.614)*smooth((2.65-Math.abs(lateral))/1.46):0
  this.pair=damp(this.pair,wish,reduced?5:8,dt)
  const size=Math.abs(this.pair)
  const frame=scope?0:(narrow?.461:.68)*this.pair
  if(!scope)shoulder=shoulder*(1-size)+(narrow?2.079:2.154)*this.pair
  focus.set(g.x,Math.max(g.y+.191,targetY+(scope?.lift||0)),g.z)
  // Keep the sightline through a shop jamb wide enough for both
  // shoulders. Pull smoothly towards the centre when a wall is alongside.
  if(!scope&&Math.abs(shoulder)>.12){
   const clearance=space.cast(g,focus.x,focus.y,focus.z,focus.x+tangent.x*shoulder*1.63,focus.y,focus.z+tangent.z*shoulder*1.63,.191)
   shoulder*=.086+.914*smooth(clearance)
  }
  end.copy(focus).addScaledVector(forward,-dist).addScaledVector(tangent,shoulder)
  const hit=space.cast(g,focus.x,focus.y,focus.z,end.x,end.y,end.z,scope?.147:.201)
  let safe=hit<1?Math.max(.018,hit-.043/dist):1
  // Sample a fan on both sides of the boom. A ray that misses a nearby
  // corner by a millimetre must not place the lens metres behind it.
  if(!scope){
   const u=end.x-focus.x,v=end.z-focus.z
   for(let i=1;i<=12&&safe>.147*i/dist;i++){
    const c=Math.cos(.034*i),s=Math.sin(.034*i)
    for(let sign=-1;sign<=1;sign+=2){
     const r=space.cast(g,focus.x,focus.y,focus.z,focus.x+c*u+s*v*sign,end.y,focus.z+c*v-s*u*sign,.201)
     if(r<1)safe=Math.min(safe,Math.max(.018,r-.043/dist)+.147*i/dist)
    }
   }
  }
  const fraction=Math.min(safe,this.reach+8.19*dt/dist,damp(this.reach,safe,9.7,dt))
  this.reach=fraction
  cam.position.lerpVectors(focus,end,fraction)
  // Preserve a view past the shoulders when the boom cannot move
  // further back. Sweep a short arc up and out parallel to the wall.
  let tilt=p,open=0
  if(!scope){
   const clearance=cam.position.distanceTo(focus)
   open=1-smooth((clearance-.109)/2.164)
   if(open>.001){
    // Reserve the same screen side all the way around a corner. First
    // solve for available headroom, then add only the unobstructed lateral
    // component. A pillar should never flip the camera to the other side.
    const lift=(g.crouch?.597:1.009)*open
    const span=(1-smooth((clearance-.072)/1.16))*(narrow?.243:.641)
    line.copy(cam.position).addScaledVector(up,lift)
    const height=space.cast(g,focus.x,focus.y,focus.z,line.x,line.y,line.z,.132)
    if(height<1){
     line.lerpVectors(focus,line,height)
     if(line.distanceToSquared(focus)<cam.position.distanceToSquared(focus))line.copy(cam.position)
    }
    if(span>.003){
     // Back off a few centimetres to leave room to swing when the
     // shoulder would otherwise touch the end of the obstruction.
     peek.copy(line).addScaledVector(tangent,span)
     let side=space.cast(g,line.x,line.y,line.z,peek.x,peek.y,peek.z,.118)
     peek.lerpVectors(line,peek,side)
     // A diagonal can cut through a jamb even with both legs clear.
     // Only the secondary move may give way, never the whole eye ray.
     for(let i=0;i<6;i++){
      if(space.cast(g,focus.x,focus.y,focus.z,peek.x,peek.y,peek.z,.117)===1){line.copy(peek);break}
      peek.lerp(line,.42)
     }
    }
    cam.position.copy(line)
    const horiz=Math.hypot(focus.x-cam.position.x,focus.z-cam.position.z)
    const aim=Math.atan2(cam.position.y-focus.y,horiz+.19*open)-.089*open
    tilt=mix(p,aim,smooth(open*1.63))
   }
  }
  if(!reduced&&!scope){
   const b=Math.min(1,g.speed/3)*(g.ground?1:0)
   cam.position.y+=Math.sin(g.walk*4.1)*.013*b-g.land*.079
  }
  let offset=scope?0:Math.atan2(frame-shoulder*size,dist)*Math.min(1,this.reach*1.75)
  if(narrow&&meet){
   const vx=-2.16-cam.position.x,vz=2.94-cam.position.z
   const theta=Math.atan2(cz*vx+sx*vz,sx*vx-cz*vz)
   const edge=Math.atan(.438*cam.aspect)
   const attend=smooth((ahead-.061)/.871)*smooth((5.6-ahead)/1.39)*smooth((3.29-Math.abs(lateral))/.947)
   offset=mix(offset,clamp(offset,theta-edge,theta+edge),attend)
  }
  cam.fov=scope?scope.fov:(narrow?65:53.4)+this.run*4.08+(g.boost&&!reduced?1.8:0)+(narrow?8.66:17.8)*open
  if(!scope){
   // Constrain projection, leaving the player's yaw and movement intact.
   const x=focus.x-cam.position.x,z=focus.z-cam.position.z
   const theta=Math.atan2(cz*x+sx*z,sx*x-cz*z)
   const edge=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect*(.51+.09*open))
   // With a raised lens the subject is further from the focal plane than
   // its distance across the ground. Use the extra screen space to keep
   // the horizon stable as the lens passes over a tight obstruction.
   const allowance=Math.asin(Math.min(1,Math.tan(edge)*Math.sin(tilt)*Math.max(0,cam.position.y-focus.y)/Math.max(.042,Math.hypot(x,z))))
   const target=clamp(offset,theta-edge,theta+edge)
   const swing=this.arc==null?target:damp(this.arc,target,10.4,dt)
   offset=clamp(swing,theta-edge-allowance,theta+edge+allowance)
   this.arc=offset
  }
  if(!scope&&this.bank!==null&&open>.001){
   const rate=dt*(reduced?4.3:7.09)
   tilt=clamp(tilt,this.bank-rate,this.bank+rate)
  }
  this.bank=scope?null:tilt
  cam.rotation.set(-tilt,-this.yaw-offset,scope?.roll||0,'YXZ')
  lens.focusDepth=scope?.focus||Math.max(.2,cam.position.distanceTo(focus)-.157)
  lens.aperture=scope?scope.aperture:0
 }
 update(cam,g,lens,dt,menu,reduced){
  if(!g.rider)this.postView=null
  if(this.opening&&(menu||!this.opening.live(g,this,reduced)))this.opening=null
  if(menu)this.menu(cam,g,lens,reduced)
  else if(this.opening)this.opening.frame(cam,g,this,lens,dt)
  else if(g.rider&&!this.photo)postCam(cam,g,this,lens,reduced)
  else if(!this.photo&&!reduced&&g.watching){
   // Skim the first seal as the reply joins the current. Keep simulation,
   // DOF and both mirrors live, and hand control back at the first input.
   const t=g.age-g.launched
   const advance=smooth((t-.39)/6.35)
   const n=cam.aspect<.95
   const x=-.546+t*.401
   const z=39.812+.182*Math.cos((g.age+1.21)*.953)+.118*Math.sin(.55*(g.age+1.21))
   const track=.08*Math.cos((g.age+1.21)*.953)+.061*Math.sin(.55*(g.age+1.21))
   cam.position.set(x+.756+1.16*advance,-2.413+.231*advance,38.897+track-.277*advance)
   cam.lookAt(x-(n?.014:.077)-(n?.411:.763)*advance,-2.641+.213*advance,z+.187*advance)
   cam.fov=(n?Math.min(84,42.34/cam.aspect):34.902)+advance*4.41
   lens.aperture=8.124-advance*5.491
   lens.focusDepth=1.177+advance*1.266
  }
  else if(!g.dialogue||this.photo||!coverage(cam,g,lens,reduced))this.follow(cam,g,lens,dt,reduced)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
}
