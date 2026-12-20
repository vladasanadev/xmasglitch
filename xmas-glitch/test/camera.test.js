import * as T from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Rig} from '../src/player/camera.js'
import {Adventure} from '../src/adventure/game.js'

// Eyes immediately beside the awning, post office jambs, telephone box,
// tree, gatehouse, shop windows and right shoulder of the counter.
const marks=[[7.42,-10.013],[6.499,-8.663],[7.56,-5.753],[7.289,-11.169],
 [6.975,-11.167],[2.74,7.05],[1.79,8.018],[12.62,-6.941],[11.34,-7.53],
 [11.174,-6.235],[-11.382,-4.63],[-12.75,-5.3],[3.729,7.18],[5.613,-5.182],
 [14.038,-5.585],[21.962,-7.818],[11.293,-3.699],[11.114,10.213]]
function sweep({aspects,realms,steps,turn}){
 const g=new Adventure(),rig=new Rig(),cam=new T.PerspectiveCamera(52,1,.058,2793)
 const shoulder=new T.Vector3(),previous=new T.Quaternion()
 for(const aspect of aspects)for(const world of realms)for(const [x,z]of marks){
  cam.aspect=aspect
  const y=g.space.support(g,x,.24,z,world)?.top||0
  assert.ok(!g.space.block(g,x,y,z,1.61,world))
  Object.assign(g,{x,z,y,world})
  rig.reset()
  for(let i=0;i<steps;i++){
   if(!turn)rig.reset()
   rig.yaw=i/steps*Math.PI*2
   rig.pitch=turn?.05:[-.26,.04,.37][i%3]
   rig.update(cam,g,{},1/60,false,false)
   const mark=[x,z,i,aspect,world].join(' ')
   shoulder.set(x,y+1.367,z)
   assert.ok(shoulder.distanceTo(cam.position)>.68,'lens in shoulder '+mark)
   shoulder.project(cam)
   assert.ok(Math.max(Math.abs(shoulder.x),Math.abs(shoulder.y))<.89,'lost subject '+mark)
   assert.ok(Math.abs(shoulder.z)<1,'clipped '+mark)
   if(i&&turn)assert.ok(previous.angleTo(cam.quaternion)<.19,'jump cut '+mark)
   previous.copy(cam.quaternion)
  }
 }
}
test('close framing survives orientation and reality changes at the market',()=>{
 sweep({aspects:[16/9,393/852,4/3],realms:[0,1],steps:52})
})
test('a complete orbit by a wall or corner never snaps to the other shoulder',()=>{
 sweep({aspects:[16/9,393/852],realms:[0,1],steps:320,turn:true})
})
