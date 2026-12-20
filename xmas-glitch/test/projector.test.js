import * as T from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {City} from '../src/sets/city.js'
import {aurora} from '../src/sets/aurora.js'

test('both versions of the cinema actually point through the phone and then at the bench',()=>{
 for(const w of [0,1]){
  const scene=new T.Scene(),city=new City(scene,w,{surfaces:{}},null,{uniforms:{}})
  aurora(city)
  const lamp=city.lamphouse
  const {root,tick}=city.cells.find(c=>c.root.name==='Lamphouse')
  const game={age:3.71,flags:{}}
  const cone=new T.Ray()
  function distance(target){
   tick(game,root)
   root.updateMatrixWorld(true)
   cone.origin.copy(root.position)
   root.getWorldDirection(cone.direction)
   assert.ok(lamp.beam.dir.dot(cone.direction)>.9999)
   assert.ok(lamp.beam.span>cone.origin.distanceTo(target))
   return cone.distanceToPoint(target)
  }
  const phone=new T.Vector3(2.8,1.765,8),bench=new T.Vector3(-2.149,1.563,2.947)
  assert.ok(distance(phone)<.001)
  game.flags.call=true;game.age+=.033
  assert.ok(distance(bench)>1.1)
  game.age+=3
  assert.ok(distance(bench)<.006)
  game.flags.nell=true;game.age+=3
  assert.ok(distance(bench)>1.4)
 }
})
