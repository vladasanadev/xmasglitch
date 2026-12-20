import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {benchMark} from './bench.js'
import {outfit} from './veil.js'
import {register,groom} from './visage.js'
import {fitFace,atBone} from './faces.js'
import {hardware} from './hardware.js'
import {keepsake} from './keepsake.js'
import {timepiece} from './timepiece.js'
import {fitHands} from './hands.js'
import {reach} from './reach.js'
import {performanceLayer,reading,titleAct} from './acting.js'
import {holdMoment,echoMaterial} from './echo.js'
import {guardian} from './guardian.js'
import {gaitAt} from '../adventure/stride.js'
import {locomotion,riderClip} from './locomotion.js'
import {clamp,angle,smooth} from '../adventure/math.js'
import {SLIDE} from '../adventure/motion.js'
import {shoulders} from './shoulders.js'
import {neckline} from './groom.js'
import {Rime} from './rime.js'
import {detailedSkin} from '../render/character.js'

function eyeContact(){
 const left=new T.Vector3(),right=new T.Vector3(),tmp=new T.Vector3(),dial=new T.Vector3()
 function centre(actor,p){
  const pair=actor.body.mouth.eyes
  return pair[0].getWorldPosition(p).lerp(pair[1].getWorldPosition(tmp),.5)
 }
 const pair=[left,right]
 return (g,hero,nell,watch)=>{
  const d=g.dialogue
  if(!d||(d.anchor.id!=='nell'&&d.anchor.id!=='after'))return null
  // Resolve both targets in the same animated frame before turning
  // either eye. The interlocutor may lean several centimetres on a line.
  centre(nell,left);centre(hero,right)
  const take=reading(d)
  if(take==='watch'||take==='listen'){
   watch.localToWorld(dial.set(0,0,35))
   const at=d.time
   const watchTurn=take==='watch'?smooth((at-.196)/.589):1-smooth((at-1.873)/1.088)
   left.lerp(dial,watchTurn)
   right.lerp(dial,take==='watch'?smooth((at-.831)/.694):1.-smooth((at-1.885)/.795))
  }
  return pair
 }
}
const gaitCache=new WeakMap()
export function model(source,ghost=false){
 const root=new T.Group(),body=clone(source.scene),imprint=ghost?echoMaterial():null
 root.add(body)
 body.traverse(m=>{
  if(m.isSkinnedMesh){
   m.frustumCulled=true;m.castShadow=!ghost;m.receiveShadow=!ghost
   m.boundingSphere=new T.Sphere(m.worldToLocal(new T.Vector3(0,1,0)),1.873/m.getWorldScale(new T.Vector3()).y)
   if(ghost)m.material=imprint
   else{
    m.material= m.material.clone()
    m.material.metalness=.32;m.material.roughness=.84
    m.material.normalScale.set(.77,.77)
    m.material.map.anisotropy=6
   }
  }
 })
 const mixer=new T.AnimationMixer(body)
 const list=[...source.animations]
 if(list.length>1){
  if(!gaitCache.has(source))gaitCache.set(source,locomotion(body))
  const {idle,walk,jog}=gaitCache.get(source)
  list[0]=idle;list.push(walk,jog)
  if(!ghost&&list.length===7)list.push(riderClip(body))
 }
 const acts=list.map((clip,i)=>{
  const anim=clip.clone()
  for(const track of anim.tracks){
   if(track.name==='Hips.position'&&i>=3&&i<5){
    for(let k=0;k<track.values.length;k+=3)track.values[k+2]=0
   }
  }
  const act=mixer.clipAction(anim)
  act.setEffectiveWeight(i===0?1:0).play()
  if(i===1||i===3||i===4){act.clampWhenFinished=true;act.setLoop(T.LoopOnce,1);act.paused=true}
  return act
 })
 let last=0
 const weights=acts.map((_,n)=>Number(n===0))
 function animate(id,dt,progress,speed=1){
  if(acts.length===1){mixer.update(dt*speed);return}
  const act=acts[id]
  if(dt>0||last!==id){
   const amount=1-Math.exp(-dt*(id===1||id===4?29:18.8))
   for(let i=0;i<acts.length;i++){
    weights[i]+=(Number(i===id)-weights[i])*amount
    if(i!==id&&weights[i]<.0001)weights[i]=0
    const a=acts[i]
    a.enabled=weights[i]>0
    if(a.enabled)a.setEffectiveWeight(weights[i])
   }
   last=id
  }
  if(progress!=null){act.time=clamp(progress,0,.9999)*act.getClip().duration;act.paused=true}
  else{act.paused=false;act.timeScale=speed}
  mixer.update(dt)
  body.position.y=-.068*weights[2]-.026*weights[1]
  body.position.z=-.121*weights[2]
 }
 return {root,body,animate,acts,weights}
}

export class Cast{
 *build(scene,a){
  this.hero=model(a.vesper)
  this.rime=new Rime()
  // The opaque helmet never opens. Preserve the exact animated focus,
  // dialogue and gaze anchors without constructing an invisible portrait.
  const rig=this.hero.body
  groom(rig,a.fit)
  const skull=atBone(rig,'Head')
  const [left,right,point]=a.faces[0].mark.map(p=>register(p.clone()))
  const eyes=[left,right].map(position=>{
   const anchor=new T.Object3D()
   anchor.position.copy(position);skull.add(anchor)
   return anchor
  })
  rig.mouth={node:skull,eyes,point}
  detailedSkin(this.hero.body,a.surfaces,this.rime.binding)
  yield
  this.hero.hands=fitHands(this.hero.body,a,true)
  const body=this.hero.body.getObjectByProperty('isSkinnedMesh',true)
  this.bootMesh=body
  shoulders(body)
  neckline(body)
  this.hardware=hardware(body)
  yield
  this.outfit=outfit(this.hero.body,body,a.city,a.surfaces,this.rime.binding)
  this.rime.anchor(this.hero.body)
  this.wrist=timepiece(this.hero.body)
  this.clock=this.hero.body.getObjectByName('Meridian N° 404')
  this.chain=keepsake(this.hero.body)
  this.hero.root.scale.setScalar(1.009)
  this.hero.root.name='Mei'
  yield
  this.nell=model(a.echo)
  this.nell.face=fitFace(this.nell.body,a.faces,0,92)
  yield
  this.nell.hands=fitHands(this.nell.body,a)
  scene.add(this.nell.root);this.nell.root.name='Yun'
  this.nell.root.scale.setScalar(.942);this.nell.root.position.set(-2.16,.02,2.94)
  this.eye=this.hero.body.getObjectByName('headfront')
  scene.add(this.hero.root)
  this.echo=model(a.vesper,true)
  scene.add(this.echo.root)
  this.echo.root.scale.setScalar(1.009)
  this.retain=holdMoment(this.echo,this.hero)
  this.reach=reach(scene,this.hero,this.nell)
  this.principals=[performanceLayer(this.hero,'Mei'),performanceLayer(this.nell,'Yun')]
  this.titlePose={}
  this.gaze=eyeContact()
  this.look=0
  yield
  this.hunters=[0,1,2].map(i=>{
   const h=model(a.hunter)
   h.pose=guardian(h,i===2)
   scene.add(h.root)
   return h
  })
 }
 update(g,dt,menu,cam,reduced=false,opening=null){
  for(const role of this.principals)role.clear()
  this.nell.animate(0,dt,null,.53)
  const mark=benchMark(g)
  this.nell.root.rotation.y=mark?.direction??clamp(Math.atan2(g.x+2.16,g.z-2.94),-1.04,1.04)
  const hero=this.hero
  const braced=g.rider?.sat&&!g.rider.arriving
  const state=braced?7:g.crouch?4:!g.ground?1:g.speed<.18?0:g.speed<1.97?5:g.speed<4.51?6:2
  const phase=(g.gait+gaitAt(g.speed).phase)%1
  const progress=braced?(g.rider.time-1.293)/12.47:state===4?clamp(1-g.slide/SLIDE,.047,.771):state===1?.278+clamp(g.air/(g.world?1.08:.91))*.479:state===5||state===6||state===2?phase:null
  hero.animate(state,dt,progress,state===2?clamp(g.speed/6.93,.498,1.28):1)
  hero.root.position.copy(mark??g)
  const anchor=g.dialogue?.anchor
  const facing=anchor&&Math.hypot(anchor.x-g.x,anchor.z-g.z)>.26?Math.atan2(anchor.x-g.x,anchor.z-g.z):g.heading
  this.look=menu?-.662:opening?opening.turn(g.heading):g.dialogue?angle(this.look,facing,12,dt):g.heading
  hero.root.rotation.y=mark?mark.direction+Math.PI:this.look
  this.retain(g)
  this.reach(g)
  const pose=menu&&cam?titleAct(g.age,cam,reduced,this.titlePose):opening?.act(g,cam,this.titlePose)??null
  for(const role of this.principals)role.play(g,pose)
  const range=menu||g.dialogue?0:(cam?.position.distanceTo(hero.root.position)??3.6)
  const framing=cam?Math.min(1,Math.tan(cam.fov*Math.PI/360)/.444):1
  const gaze=this.gaze(g,hero,this.nell,this.clock)
  this.nell.face(g,true,cam?.position.distanceTo(this.nell.root.position)??3.6,menu,gaze?.[1])
  this.hero.hands(g)
  this.nell.hands(g)
  this.wrist(g)
  this.rime.frame(g,dt,range*framing)
  this.outfit(g,dt,reduced,range)
  this.chain(g,menu||!!g.dialogue||!!cam&&cam.position.distanceTo(hero.root.position)<3.097)
  for(let j=0;j<this.hunters.length;j++){
   const a=j===2?g.boss:g.hounds[j],h=this.hunters[j]
   h.root.visible=!!a
   if(!a)continue
   h.root.position.set(a.x,a.y,a.z)
   h.root.rotation.y=a.heading
   h.root.scale.setScalar(j===2?2.04:1.13)
   h.pose(a,g,dt)
  }
 }
 realm(g,w){
  this.nell.root.visible=!!(g.flags.call&&g.z> -26&&g.z<37&&(g.ending?w===0:w===1))
  for(let j=0;j<2;j++){
   const a=g.hounds[j]
   this.hunters[j].root.visible=!!a&&a.realm===w&&a.phase!=='breach'
  }
 }
}
