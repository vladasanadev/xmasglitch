import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {random,clamp} from '../adventure/math.js'
import {handhold,wrapGlove} from '../player/grip.js'
import {luggage} from './luggage.js'
import {overcoat} from '../player/outerwear.js'
import {locomotion} from '../player/locomotion.js'
import {paths,stroll,procession,visitors} from './footpaths.js'
import {grade} from '../adventure/plan.js'
import {fitFace} from '../player/faces.js'
import {DRY} from '../render/mirror.js'

const cloth=[0x10393b,0x32334f,0xa01e27,0x4c191e,0x875324,0x0d1825,0x0b2c22,0x7f675c]
const dim=new T.Color(0x233645)
const q=new T.Quaternion(),rot=new T.Euler(),tmp=new T.Vector3()
const shadow=new T.CircleGeometry(.5,24)
const two=Math.PI*2
function linked(actor,key){
 const bone=actor.root.getObjectByName(key)
 const a=bone.parent.getWorldQuaternion(new T.Quaternion())
 const b=a.clone().invert(),base=a.clone().multiply(bone.quaternion)
 return (x,y,z)=>{
  q.setFromEuler(rot.set(x,y,z,'YXZ'))
  bone.quaternion.copy(b).multiply(q).multiply(base)
 }
}
function resident(data,assets,idx,settings,r,role=null){
 const root=clone(data.scene),shell=root.getObjectByProperty('isSkinnedMesh',true)
 const [s,x,yaw,id=0,base=0]=settings
 if(id===2||id===3)wrapGlove(root,shell)
 const style=(idx*3+Math.floor(s*.4))&7
 const hue=new T.Color(cloth[style])
 const co={value:hue.clone()},decay={value:0}
 const m=shell.material.clone()
 m.onBeforeCompile=shader=>{
  shader.uniforms.coat=co;shader.uniforms.fracture=decay
  shader.vertexShader='uniform float fracture; varying vec3 rest;\n'+shader.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    rest=position;
    transformed.x+=fracture*sin(floor(position.y*36.)*9.1)*.07;`)
  shader.fragmentShader='uniform vec3 coat;uniform float fracture;varying vec3 rest;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 c=diffuseColor.rgb;
    float wool=smoothstep(.027,.124,c.r-c.g)*(1.-smoothstep(.29,.67,c.g/max(.002,c.r)));
    diffuseColor.rgb=mix(c,coat*(.15+c.r*2.47),wool);
    float scan=fract(rest.y*143.);
    diffuseColor.rgb*=1.-fracture*.75;
    totalEmissiveRadiance+=fracture*step(.845,scan)*vec3(.14,.7,.85);`)
 }
 m.customProgramCacheKey=()=> 'citizen'
 shell.material=m;shell.receiveShadow=true;shell.castShadow=true
 shell.frustumCulled=true
 shell.boundingSphere=new T.Sphere(shell.worldToLocal(new T.Vector3(0,.941,0)),1.33/shell.getWorldScale(tmp).y)
 const actor={root,s,x,yaw,id,base,hue,co,decay,phase:r()*two,pace:.843+.24*r()}
 actor.neck=linked(actor,'neck');actor.head=linked(actor,'Head')
 actor.step=[]
 for(let sign of [-1,1]){
  actor.step.push({grip:handhold(root,id,sign)})
 }
 actor.prop=luggage(actor.root,id,style)
 const contact=new T.Mesh(shadow,new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 d;void main(){d=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 d;void main(){gl_FragColor=vec4(.012,.013,.021,.76*exp(-16.*dot(d,d))*(1.-smoothstep(.32,.49,length(d))));}'}))
 root.add(contact);contact.layers.set(DRY);contact.rotation.x=-Math.PI/2;contact.scale.set(1.81,1.57,1);contact.position.y=.033
 actor.face=fitFace(root,assets.faces,role??(1+idx*7%4),idx+13,role!=null)
 overcoat(shell,assets.surfaces,co,decay,role===2?2:idx%3,role!=null)
 const scale=.823+r()*.233
 root.scale.set(scale*(.81+r()*.52),scale,scale)
 return actor
}
function passing(a,g,w,tick){
 const [angle,feet]=stroll(a,g,w,tick)
 const f=feet*two,bob=.5-.5*Math.cos(f*2),breathe=Math.sin(tick*.942+a.phase)
 const look=clamp(1-Math.hypot(a.x-g.x,a.s-g.z)*.153)
 const gaze=Math.atan2(g.x-a.x,g.z-a.s)-angle
 const yaw=clamp(Math.atan2(Math.sin(gaze),Math.cos(gaze)),-.896,.896)
 a.neck(.041+.033*bob,look*yaw*.51,.039*breathe)
 a.head(-.041+.047*breathe,look*yaw*.426+.136*breathe,.018)
 const prop=a.prop
 prop.position.y=(a.id===1?1.142:a.id===2?1.164:1.019)+.026*bob
 prop.rotation.y=.039*Math.sin(f)
 if(a.id===2){
  prop.rotation.z=-.066+.041*breathe
  prop.rotation.x=-.086-.043*Math.sin(f)
 }else if(a.id===3)prop.rotation.x=.29*Math.cos(f)
 if(a.id)for(const {grip}of a.step)grip?.(prop)
}
function pose(a,g,w){
 const {s,x,yaw,id,pace,phase,head,neck,base,prop,root}=a
 const tick=a.speaker?g.age:g.marketTime,t=tick*pace+phase
 a.co.value.copy(w?dim:a.hue)
 a.decay.value=w?(Math.sin(g.age*3+phase)>.94?.86:.082):0
 if(a.loop)return passing(a,g,w,tick)
 a.mixer.setTime(t%10.8)
 const breathe=.023*Math.sin(t*2.53)
 const turn=clamp(1-Math.hypot(g.x-x,g.z-s)*.071)
 let headYaw=.33*Math.cos(t*.93)
 if(w||a.speaker){
  const toward=Math.atan2(g.x-x,g.z-s)-yaw
  headYaw=clamp(Math.atan2(Math.sin(toward),Math.cos(toward)),-1.021,1.021)*turn
 }
 root.position.set(x,(base||grade(x,s))+.009,s)
 root.rotation.y=yaw
 head(breathe*.8,headYaw*.59,-.027)
 neck(-.036+.071*Math.cos(t*1.34),headYaw*.41,.06*Math.sin(t*.91))
 prop.position.y=(id===1?1.204:id===2?1.176:1.087)+.009*Math.sin(t*2.53)
 prop.rotation.y=.053*Math.sin(t*.971)
 if(id===2){
  prop.rotation.z=-.074+.033*Math.sin(t*.837)
  prop.rotation.x=-.112+.018*Math.sin(t*.824)
 }else if(id===3)prop.rotation.x=.114*Math.sin(t*1.2)
 for(const {grip}of a.step)grip?.(prop)
}

// A dialogue cut can put the lens inside a passer-by. Reserve the narrow
// cone in front of the speaking face and the space immediately behind the
// player's shoulders. Photographers can still frame the crowd deliberately.
const ray=new T.Vector3()
function inFrame(a,g,cam,focus,cinema,photo){
 if(a.speaker)return true
 const eye=cam.position,dx=a.x-eye.x,dz=a.s-eye.z
 const d2=dx*dx+dz*dz
 if(d2<.296&&eye.y<a.root.position.y+2.17)return false
 if(photo)return true
 const behind=dx*ray.x+dz*ray.z
 if(cinema){
  if(behind>-.44&&behind<focus+.44&&Math.abs(dx*ray.z-dz*ray.x)<(a.id===2?1.23:.798))return false
 }else{
  if(Math.abs(a.root.position.y-g.y)>1.74)return true
  const u=g.x-eye.x,v=g.z-eye.z
  const t=clamp((dx*u+dz*v)/Math.max(.0001,u*u+v*v))
  if(t>.001&&Math.hypot(dx-u*t,dz-v*t)<(a.id===1?.546:.43))return false
 }
 return true
}

export class Crowd{
 *build(scene,a){
  const r=random(4814)
  const {idle,walk}=locomotion(a.resident.scene),staff=locomotion(a.echo.scene).idle
  function act(o,clip){
   o.mixer=new T.AnimationMixer(o.root)
   o.mixer.clipAction(clip).play()
   scene.add(o.root);return o
  }
  this.actors=[]
  for(const [i,spot]of visitors.entries()){
   this.actors.push(act(resident(a.resident,a,i,spot,r),idle))
   yield
  }
  this.speakers={}
  for(const [speaker,x,y,z,angle,id,color]of [
   ['rook',17.63,.089,-7.02,-.455,0,0x275848],
   ['bar',21.21,.089,10.76,-1.74,0,0x88222e],
   ['porter',-7.811,6,-226.714,1.41,3,0x233963]]){
   const o=resident(a.echo,a,this.actors.length,[z,x,angle,id,y],r,{rook:1,bar:3,porter:2}[speaker])
   o.speaker=speaker;o.hue.set(color)
   o.root.name=speaker;o.root.scale.setScalar(speaker==='rook'?1.02:.985)
   if(speaker==='porter')o.root.scale.x=1.171
   act(o,staff);this.speakers[speaker]=o;this.actors.push(o)
   yield
  }
  for(const [n,[j,offset,speed,id,style,height]] of procession.entries()){
   const loop=paths[j],p=loop.curve.getPointAt((offset%loop.distance)/loop.distance)
   const o=resident(a.resident,a,n+34,[p.z,p.x,0,id],r)
   act(o,walk)
   o.offset=offset;o.speed=speed;o.loop=loop
   o.hue.set(cloth[style])
   o.root.scale.set(height*(.897+r()*.235),height,height)
   o.root.name='Commuter '+(n+1)
   this.actors.push(o)
   yield
  }
 }
 update(g,w,cam,lens,menu,photo){
  cam.getWorldDirection(ray);ray.y=0;ray.normalize()
  for(const a of this.actors){
   const d=Math.hypot(g.x-a.x,g.z-a.s)
   const span=a.loop?Math.abs(g.z-(a.loop.y?-233:0))<48:d<39
   a.root.visible=span&&(!(a.speaker||a.loop?.y)||!w)
   if(a.root.visible){
    pose(a,g,w)
    a.root.visible=inFrame(a,g,cam,lens.focusDepth,g.dialogue||menu,photo)
    if(a.root.visible)a.face(g,true,cam.position.distanceTo(a.root.position))
   }
  }
 }
}
