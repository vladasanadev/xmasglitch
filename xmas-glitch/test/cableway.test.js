import test from 'node:test'
import assert from 'node:assert/strict'
import {rope} from '../src/sets/cableway.js'

test('the support cable meets both terminal sheaves and the trolley follows its tangent',()=>{
 for(const river of [false,true]){
  const {run,height,slope,rise}=rope(river)
  assert.equal(height(-run),rise)
  assert.equal(height(run),rise)
  assert.equal(height(0),0)
  for(let x=-run;x<=run;x+=.47){
   assert.ok(Math.abs(slope(x)-Math.atan((height(x+.001)-height(x-.001))/.002))<1e-8)
   for(const axle of [-.623,.623]){
    const rim=height(x)+axle*Math.sin(slope(x))
    const line=height(x+axle*Math.cos(slope(x)))
    assert.ok(Math.abs(line-rim)<.006)
   }
  }
 }
})
