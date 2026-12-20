import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Rig} from '../src/player/camera.js'
import {Adventure} from '../src/adventure/game.js'

test('the opening inherits the portrait and hands off to the normal game lens',()=>{
 for(const aspect of [16/9,9/16]){
  const g=new Adventure(),rig=new Rig(),lens={},cam=new T.PerspectiveCamera(55,aspect,.058,500)
  g.age=7
  rig.update(cam,g,lens,0,true,false)
  const start=cam.clone()
  rig.firstBell(g)
  rig.update(cam,g,lens,0,false,false)
  assert.ok(start.position.distanceTo(cam.position)<1e-6)
  assert.ok(start.quaternion.angleTo(cam.quaternion)<1e-6)
  for(let n=0;n<120;n++){
   const p=cam.position.clone()
   g.advance(1/60,{})
   rig.update(cam,g,lens,1/60,false,false)
   assert.ok(p.distanceTo(cam.position)<.089)
   assert.ok(lens.focusDepth>.88)
  }
  assert.equal(rig.opening,null)
  const normal=new T.PerspectiveCamera(55,aspect,.058,500)
  new Rig().update(normal,g,{},1/60,false,false)
  assert.ok(normal.position.distanceTo(cam.position)<1e-6)
 }
})

test('movement, look input and reduced motion override the opening camera',()=>{
 for(const mode of ['walk','look','reduced']){
  const g=new Adventure(),rig=new Rig(),cam=new T.PerspectiveCamera()
  rig.firstBell(g)
  if(mode==='look')rig.look(.1,.08)
  for(let n=0;n<(mode==='reduced'?1:20);n++){
   g.advance(1/60,mode==='walk'?{z:-1}:{})
   rig.update(cam,g,{},1/60,false,mode==='reduced')
  }
  assert.equal(rig.opening,null)
  if(mode==='walk')assert.ok(g.z<14.5)
 }
})
