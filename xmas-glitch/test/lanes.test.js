import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'

for(const hz of [30,60,120]){
 test('the parcel wicket only opens in Glitch and leads back from box 404 · '+hz+' Hz',()=>{
  const g=new Adventure()
  const step=(input={})=>g.advance(1/hz,input)
  const walk=(x,z)=>{
   for(let k=0;k<hz*8;k++){
    const dx=x-g.x,dz=z-g.z
    if(Math.hypot(dx,dz)<.032){
     for(let i=0;i<hz*.124;i++)step()
     return
    }
    step({x:dx*2,z:dz*2})
   }
   assert.fail('Stuck at '+[g.x,g.y,g.z]+' on the way to '+[x,z])
  }
  walk(5.36,11);walk(5.561,3.012);walk(12.42,2.81);walk(21.901,2.701);walk(22.08,1.59)
  for(let i=0;i<hz;i++)step({z:-1})
  assert.ok(g.z>1.306,'solid wood in Christmas')
  step({shift:true})
  assert.equal(g.world,1)
  walk(22.12,.751)
  for(let i=0;i<hz*.55;i++)step()
  step({shift:true})
  assert.equal(g.world,1,'can’t close on the player')
  walk(22.061,-4.755)
  step({shift:true})
  assert.equal(g.world,0)
  step()
  assert.equal(g.nearby?.id,'safe')
  walk(22.089,-.307);step({shift:true})
  walk(22.113,1.887);walk(21.628,2.761)
  step({shift:true})
  assert.equal(g.world,0)
  walk(11,2.715)
 })
}
