import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Bag,sole} from '../src/foley.js'
import manifest from '../src/samples.json' with {type:'json'}
import {random} from '../src/adventure/math.js'

test('each surface uses the full set of takes with no adjacent repeat',()=>{
 let cursor=0
 for(let [start,len] of Object.values(manifest).flat().sort((a,b)=>a[0]-b[0])){
  assert.ok(start>=cursor&&len>.041)
  cursor=start+len
 }
 for(let takes of Object.values(manifest)){
  const bag=new Bag(takes.length,random(773))
  let previous=-1
  for(let n=0;n<250;n++){
   let set=new Set()
   for(let i=0;i<takes.length;i++){
    const next=bag.take()
    assert.ok(next>=0&&next<takes.length)
    if(takes.length>1)assert.notEqual(next,previous)
    set.add(next);previous=next
   }
   assert.equal(set.size,takes.length)
  }
 }
})
test('step material follows rugs, floorboards, train carriage and weather',()=>{
 assert.equal(sole(17.9,-5,0,'shopFloor'),'carpet')
 assert.equal(sole(-20.1,-6,0,'shopFloor'),'carpet')
 assert.equal(sole(-17,-8,0,'shopFloor'),'oak')
 assert.equal(sole(17.9,-5,1,'shopFloor'),'iron')
 assert.equal(sole(0,-81,1,'car'),'iron')
 assert.equal(sole(0,-284,0,'choirFloor'),'stone')
 assert.equal(sole(2,13,1,'street'),'wet')
 const materials=new Set()
 for(let i=0;i<50;i++)materials.add(sole(0,i*.3,0,'street'))
 assert.deepEqual([...materials].sort(),['snow','stone'])
})
