import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Rime,settle,sheltered} from '../src/player/rime.js'

const outdoors={x:0,y:0,z:15,world:0,speed:0,ground:true,land:0}
function evolve(state,g,seconds,hz=60){
 for(let i=0;i<Math.round(seconds*hz);i++)settle(state,g,1/hz)
}
test('crossing a doorway or changing worlds preserves then melts the build-up',()=>{
 const e=new Rime().exposure
 evolve(e,outdoors,32)
 assert.ok(e.x>.85&&e.y<.24)
 const w={...outdoors,world:1},high=e.x
 evolve(e,w,.125)
 assert.ok(e.x>high*.91&&e.y<.33)
 evolve(e,w,10)
 assert.ok(e.x<.008&&e.w>.96&&e.y>.959)
 const paused=e.toArray()
 settle(e,outdoors,0)
 assert.deepEqual(e.toArray(),paused)
 evolve(e,{...w,x:17,z:8},40)
 assert.ok(e.y<.032&&e.w<.001)
})
test('dry interiors, landing shock, and snow carried into the train',()=>{
 for(const [x,z] of [[-17,-4],[18,-7],[20,11],[8,-229],[0,-29],[1,-284]])assert.ok(sheltered({x,y:0,z}))
 for(const [x,z] of [[0,8],[4,-43],[15,2],[8,16.3],[2.21,-126]])assert.equal(sheltered({x,y:0,z}),false)
 const e=new Rime().exposure,o=e.clone()
 evolve(e,outdoors,6)
 evolve(o,outdoors,6,23)
 assert.ok(Math.abs(o.x-e.x)<.00001)
 evolve(e,{...outdoors,land:.943},.25)
 assert.ok(e.x<o.x*.51)
})
