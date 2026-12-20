import * as T from 'three'
import {GLASS,trainAngle} from '../adventure/globe.js'
import {benchMark} from './bench.js'
import {touching} from './reach.js'
import {reading} from './acting.js'
import {smooth,mix} from '../adventure/math.js'

const mark=new T.Vector3(),eye=new T.Vector3()
function lensAt(cam,lens,target,fov,aperture=5,trim=0){
 cam.position.copy(eye)
 cam.lookAt(target)
 cam.fov=2*Math.atan(Math.tan(fov*Math.PI/360)/Math.min(1,cam.aspect/.91))*180/Math.PI
 lens.focusDepth=Math.max(.16,eye.distanceTo(target)+trim)
 lens.aperture=aperture
 return true
}
function booth(out,a,x,y,z){
 const yaw=-.31,c=Math.cos(yaw),s=Math.sin(yaw)
 return out.set(a.x+c*x+s*z,y,a.z+c*z-s*x)
}
const trial=new T.Vector3(),alt=new T.Vector3()
// Choose the side at the cut and stay on it. If a wall is behind the
// listener, shorten the dolly until the lens fits in the room.
function close(cam,g,lens,p,face,side,life,dist=1.335,fov=31,level=0){
 const width=cam.aspect<1?.05:.123
 mark.set(p.x,p.y,p.z)
 let best=-1,angle=face
 for(const change of [side,-side,side*1.41,-side*1.41,0]){
  const t=face+change,j=dist*(1-.116*life)
  trial.set(p.x+j*Math.sin(t),p.y+.028+.079*life+level,p.z+j*Math.cos(t))
  const hit=g.space.cast(g,p.x,p.y,p.z,trial.x,trial.y,trial.z,.092)
  const safe=hit<1?hit*.95:1
  const score=safe-(change===side?.0:change===-side?.07:.269)
  if(score>best){best=score;eye.lerpVectors(mark,trial,safe);angle=t}
 }
 if(best<.406)return false
 const push=width*dist*(angle-face<0?1:-1)
 mark.x+=Math.cos(angle)*push;mark.z-=Math.sin(angle)*push
 return lensAt(cam,lens,mark,fov,8.61,-.092)
}
export function coverage(cam,g,lens,reduced){
 const {anchor:a,n,lines,time}=g.dialogue
 if(g.dialogue.globe){
  const phase=g.dialogue.globe
  const played=phase==='music'
  const key=phase==='key'||phase==='charged'
  const t=reduced?0:time
  const tilt=smooth((t-.151)/2.67)
  const width=smooth((.911-cam.aspect)/.472)
  const reveal=played?smooth((t-1.153)/1.48)*(1.-smooth((t-4.671)/1.83)):0
  const angle=trainAngle(t)
  const track=angle-.08
  const turn=played?mix(.059+.284*smooth(t/8.44),track,reveal):key?1.048+.083*tilt:-.137+.23*tilt
  const distance=mix((played?.871-.073*tilt:key?.817-.071*tilt:.743-.123*tilt)+width*.197,.519+width*.113,reveal)
  const y=mix(played?.113-.063*tilt:key?.009-.045*tilt:-.162-.031*tilt,-.024,reveal)
  const target=mix((played?-.076:key?-.297:-.254)-width*.046,-.072-.014*width,reveal)
  const offset=mix(played?-.048:key?-.225:-.184,-.011,reveal)
  const pose=[turn,distance,y,.145*reveal*Math.sin(angle),target,.145*reveal*Math.cos(angle),mix(played?42:key?38:37,14.2,reveal),offset]
  // Hold on the same glass through the initial fracture, then orbit
  // towards the handle. A quick reversal starts from the current lens.
  const before=lens.souvenir
  const previous=before?.owner===g.dialogue?before.phase===phase?before.previous:before.pose:null
  if(previous&&!reduced){
   const through=smooth((t-.113)/.793)
   for(let i=0;i<pose.length;i++)pose[i]=mix(previous[i],pose[i],through)
  }
  lens.souvenir={owner:g.dialogue,phase,previous,pose}
  eye.set(GLASS.x+Math.sin(pose[0])*pose[1],GLASS.y+pose[2],GLASS.z+Math.cos(pose[0])*pose[1])
  mark.set(GLASS.x+pose[3],GLASS.y+pose[4],GLASS.z+pose[5])
  return lensAt(cam,lens,mark,pose[6],played?6.35:6.14,pose[7])
 }
 const who=lines[n][0],move=reduced?0:1-Math.exp(-time*.447)
 if(touching(g)){
  eye.set(-1.077-.224*move,1.29+.051*move,3.329+.302*move)
  mark.set(-1.957,1.162+.056*move,3.511)
  return lensAt(cam,lens,mark,35,6.16,-.041)
 }
 if(['river','court','yard'].includes(a.id)){
  const x=a.x,z=a.z
  const river=a.id==='river'
  const s=river?-1:1
  const sign=(g.x-x>0?-1:1)
  eye.set(x+sign*(.316-.057*move),1.404-.063*move,z+s*(.496-.081*move))
  mark.set(x+(river?-.094:-.068),.735,z-s*.024)
  const portrait=smooth((.813-cam.aspect)/.342)
  eye.y+=.24*portrait;mark.y-=.031*portrait
  return lensAt(cam,lens,mark,39.73+6.83*portrait,4.31,.043)
 }
 if(a.id==='shipbell'){
  const side=g.x<a.x?1:-1
  if(!g.flags.ferryman){
   eye.set(a.x+side*.539,-.28,a.z-1.117+.123*move)
   mark.set(a.x,-.295,a.z-.009)
   return lensAt(cam,lens,mark,42,5.134)
  }
  eye.set(a.x+1.236,-1.109+.289*move,a.z+1.629)
  mark.set(-2.117-.522*move,-2.261,40.76)
  return lensAt(cam,lens,mark,39,4.029)
 }
 if(a.id==='phone'&&n===0){
  booth(mark,a,g.world?.025:-.017,g.world?1.408:1.489,g.world?-.047:-.083)
  booth(eye,a,.213-move*.079,1.614-move*.057,.706-.123*move)
  return lensAt(cam,lens,mark,g.world?49:39,6.42)
 }
 if(a.id==='gate'&&who!=='Mei'){
  if(n===2){
   // A shoulder-height shot looking up the newly opened stair.
   const side=g.x>.0?-1:1
   eye.set(side*(2.176-.442*move),1.807-.855*move,-18.65-2.875*move)
   mark.set(.0,2.514+.824*move,-23.853-2.671*move)
   return lensAt(cam,lens,mark,55,1.771)
  }
  // Stay between Mei and the lock even when she stands close to it.
  const side=g.x>.0?-1:1
  eye.set(side*(1.699-.291*move),2.142,-22.317-.283*move)
  mark.set(.061,1.856,-23.627)
  return lensAt(cam,lens,mark,43,4.116,-.082)
 }
 const staged=benchMark(g)
 if(who==='Mei'||a.id==='phone'){
  const p=staged??g
  const t=staged?staged.direction+Math.PI:Math.atan2(a.x-g.x,a.z-g.z)
  if(a.id==='nell'){
   const beat=reading(g.dialogue)
   const [height,off,distance,fov,level]=({
    recognition:[1.605,.397,1.086,35,.003],
    promise:[1.594,.374,1.17,31,-.159],
    river:[1.604,.416,1.099,31,.036],
    watch:[1.509,.633,1.235,38,.05]
   })[beat]||[1.582,.467,1.227,34,0]
   return close(cam,g,lens,{x:p.x,z:p.z,y:p.y+height},t,off,move,distance,fov,level)
  }
  return close(cam,g,lens,{x:p.x,z:p.z,y:p.y+1.57},t,.454,move,a.id==='phone'?.918:1.226,35)
 }
 if(['nell','after'].includes(a.id)){
  const direction=staged.direction
  return close(cam,g,lens,{x:-2.16,y:1.414,z:2.94},direction,-.486,move,1.269,32)
 }
 if(['porter','rook','bar'].includes(a.id)){
  const [x,y,z,facing]=a.id==='porter'?[-7.811,7.499,-226.714,1.41]:a.id==='bar'?[21.21,1.558,10.76,-1.74]:[17.63,1.642,-7.02,-.455]
  return close(cam,g,lens,{x,y,z},facing,.34,move,1.41,29.5)
 }
 return false
}

const crystal=new T.Vector3(),axis=new T.Vector3(),edge=new T.Vector3(),depth=new T.Vector3()
// The distance to a dialogue anchor works for a wide shot. With a moving
// subject rack focus to the nearer iris, even as the head leans in.
export function pullFocus(cam,g,cast,lens,reduced){
 const d=g.dialogue
 if(!d)return
 const speaker=d.lines[d.n][0]
 const note=reading(d)
 if(!note)return
 if(note==='listen'&&d.time<1.842&&!reduced){
  const clock=cast.clock
  clock.parent.updateWorldMatrix(true,false,true)
  clock.localToWorld(crystal.set(0,0,35))
  clock.getWorldDirection(axis)
  edge.set(-1,0,0).transformDirection(clock.matrixWorld)
  const p=smooth(d.time/1.842)
  eye.copy(crystal).addScaledVector(axis,.287-.043*p).addScaledVector(edge,.107-.054*p)
  mark.copy(crystal).addScaledVector(edge,.021-.026*p)
  lensAt(cam,lens,mark,27,4.327)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  return
 }
 const actor=speaker==='Mei'?cast.hero:speaker==='Yun'&&['nell','after'].includes(d.anchor.id)?cast.nell:null
 if(actor)focusEyes(cam,actor,lens,.007)
}
export function focusEyes(cam,actor,lens,offset=.014){
 let nearest=1e3
 for(const globe of actor.body.mouth.eyes){
  const z=-globe.getWorldPosition(depth).applyMatrix4(cam.matrixWorldInverse).z
  if(z>0)nearest=Math.min(nearest,z)
 }
 if(nearest<2.304)lens.focusDepth=Math.max(.161,nearest-offset)
}
