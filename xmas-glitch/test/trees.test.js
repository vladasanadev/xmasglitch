import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {boulevard,buildPlan,grade} from '../src/adventure/plan.js'
import {seedOak} from '../src/world/oak.js'

test('the trees along the avenue clear the lamps, shops and market awnings',()=>{
 const town=buildPlan(),Y=new T.Vector3(0,1,0),world=new T.Vector3()
 for(const [id,[x,z,s,a]] of boulevard.entries()){
  const origin=new T.Vector3(x,grade(x,z),z)
  const {geo,detail,cables}=seedOak(id)
  const {position,normal}=geo.attributes
  assert.equal(detail.at(-1),geo.index.count)
  assert.ok(detail.every((d,i)=>!i||d>detail[i-1]))
  assert.ok(cables.length>158)
  for(let i=0;i<position.count;i++){
   const magnitude=world.fromBufferAttribute(normal,i).length()
   assert.ok(Math.abs(magnitude-1)<.001)
   world.fromBufferAttribute(position,i).multiplyScalar(s).applyAxisAngle(Y,a).add(origin)
   if(world.y<.31)continue
   const obj=town.block({},world.x,world.y,world.z,.002,0,.04)
   assert.ok(!obj||obj.kind==='oak','Tree '+id+' touches '+obj?.kind)
  }
 }
})
