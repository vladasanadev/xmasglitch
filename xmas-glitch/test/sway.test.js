import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {copperHair} from '../src/player/coiffure.js'
import {HairMotion} from '../src/player/sway.js'

test('the loose guides keep length and clear the eyes through a stop, pivot and landing',()=>{
 const skull=new T.Group(),head=new T.Group(),root=new T.Group()
 root.add(head);head.add(skull);head.position.y=1.55;skull.position.y=-1.55
 const motion=new HairMotion()
 copperHair(skull,{value:new T.Vector4()},null,motion)
 const prev=new T.Vector3(),point=new T.Vector3()
 const tips=motion.locks.map(l=>l.rest.at(-1))
 assert.equal(tips.length,11)
 for(const fps of [30,60,120]){
  let travel=0
  for(let j=0;j<fps*4;j++){
   const t=j/fps,z=t<1?7*t:t<2?7:7-(t-2)*6
   const y=Math.max(0,-8*((t-2.712)**2-.17))
   root.position.set(0,y,z)
   root.rotation.y=t<1?0:Math.min(Math.PI,(t-1)*14)
   head.rotation.set(.081*Math.sin(23*t)+.334*Math.sin(t*4),.51*Math.sin(7*t),.144*Math.cos(t*5))
   const g={age:t+.12,x:0,y,z,speed:t<1?7.1:t<2?0:6,world:t>2?1:0}
   motion.tick(skull,g,t>2?.81:0)
   for(const l of motion.locks){
    assert.equal(l.offset[0].lengthSq(),0)
    for(let i=0;i<l.rest.length;i++){
     const at=point.copy(l.rest[i]).add(l.offset[i])
     if(i){
      const s=at.distanceTo(prev)/l.spacing[i]
      assert.ok(s>.9&&s<1.068,'length changed by '+s+' at '+t)
     }
     if(at.y>1.617&&at.y<1.655)assert.ok(Math.abs(at.x)>.049)
     assert.ok(at.y>1.489)
     assert.ok(l.offset[i].length()<.034)
     travel=Math.max(travel,l.offset[i].length())
     prev.copy(at)
    }
   }
  }
  assert.ok(travel>.018)
 }
 motion.tick(skull,{age:0},0)
 for(const lock of motion.locks)assert.ok(lock.offset.every(v=>v.lengthSq()===0))
})
