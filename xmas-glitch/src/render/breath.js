import * as T from 'three'
import {clamp,smooth} from '../adventure/math.js'

// Short, overlapping volumes start in the moving mouth frame and travel
// independently once exhaled. Each world has its own history so the
// two exposures of a shift cannot advance one another's simulation.
const previous=new WeakMap(),source=new T.Vector3(),forward=new T.Vector3()
function volume(){
 return {p:new T.Vector3(),start:new T.Vector3(),velocity:new T.Vector3(),born:-99,range:11,
  c:0xaac3d9,speed:-1.095,growth:.124}
}
function exhale(field,body,root,g,cam,offset,force,real){
 const {node,point}=body.mouth
 if(!root.visible||cam.position.distanceToSquared(root.position)>147)return
 const {x,z}=root.position
 // Shops and occupied interiors have central heating.
 if((Math.abs(x)>12&&z>-24)||(z< -23.7&&z> -43)||(z< -222&&z> -304))return
 const state=previous.get(body)??[[],[]]
 previous.set(body,state)
 const lane=state[real],period=4.03+offset*.047
 const age=g.age+offset
 const n=force>.75?5:3
 const single=force>.75?.176:.271
 const jet=force>.75?.735:.57
 node.updateWorldMatrix(true,false)
 source.copy(point).applyMatrix4(node.matrixWorld)
 forward.set(0,0,1).transformDirection(node.matrixWorld)
 const train=g.aboard&&g.ride<13.45
 for(let j=0;j<n;j++){
  const t=(age+period-j*single)%period
  if(t>1.168)continue
  const v=lane[j]??=volume()
  const start=g.age-t
  if(Math.abs(start-v.born)>.01||source.distanceToSquared(v.start)>(2+g.speed*t)**2){
   v.start.copy(source).addScaledVector(forward,.029)
   v.velocity.copy(forward).multiplyScalar(jet*(.96+.164*Math.sin(j*43.4)))
   v.velocity.y-=.124
   v.velocity.x+=.064*Math.cos(32.73*j)
   v.born=start
  }
  const spread=Math.sqrt(t)
  v.radius=.026+.084*t+.017*spread
  v.h=.079+.201*t+.069*spread
  v.p.copy(v.start).addScaledVector(v.velocity,(1.-Math.exp(-2.896*t))*.42)
  v.p.x+=t*t*.186
  v.p.y+=.113*t*t-.362*v.h
  if(train)v.p.z+=4.11*t
  // Looking directly into an exhalation should leave wisps on the
  // near side of the lens, without a veil across both eyes.
  const towards=cam.position.distanceTo(source)
  const light=clamp(1.-Math.abs(cam.position.y-source.y)*.04)*(.391+.609*smooth((towards-1.018)/1.078))
  v.density=force*light*smooth(t/.163)*smooth((1.168-t)/.992)*.491
  v.c=real?0x9cc1cb:0xd0caca
  if(v.density>.002)field.breath.push(v)
 }
}
export function winterAir(g,cam,field,cast,crowd,realm){
 field.breath??=[]
 field.breath.length=0
 exhale(field,cast.hero.body,cast.hero.root,g,cam,0,.919,realm)
 if(!realm)for(const a of crowd.actors)
  if(!a.speaker)exhale(field,a.root,a.root,g,cam,a.phase,.589,realm)
}
