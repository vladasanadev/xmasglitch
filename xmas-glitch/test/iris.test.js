import {test} from 'node:test'
import assert from 'node:assert/strict'
import {confusion} from '../src/render/iris.js'
import {Portrait} from '../src/render/portrait.js'
import * as T from 'three'

test('the far disc shrinks as focus moves back and halves two stops down',()=>{
 const slope=Math.tan(35*Math.PI/360)
 const radius=(distance,fstop)=>confusion(slope,distance,810,16/9,fstop)
 const near=radius(1,1.65)
 assert.ok(near>14&&near<18)
 assert.equal(near/2,radius(1,3.3))
 assert.ok(radius(2,1.65)<near*.5)
 assert.ok(radius(4,1.65)<4)
 assert.equal(confusion(slope,.01,2200,.51),23)
})
test('mirroring the dialogue framing keeps the same physical lens',()=>{
 const slope=Math.tan(35*Math.PI/360)
 const normal=confusion(slope,1.5,720,1.91)
 const phone=confusion(slope*.91/.46,1.5,720,.46)
 assert.ok(Math.abs(phone/normal-.46/.91)<.001)
})
test('the rear lamp has independent depth and leaves all render state intact',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera()
 const lights=new Portrait(scene,false)
 const targets=[],old={}
 let bound=old
 const r={getRenderTarget:()=>bound,setRenderTarget:t=>{bound=t},render:()=>targets.push(bound),shadowMap:{needsUpdate:true}}
 const g={x:-1.46,y:0,z:4.11,age:9,dialogue:{anchor:{id:'nell'},lines:[['Mei','Hello']],n:0}}
 lights.draw(r,scene,cam,g,false,1)
 assert.deepEqual(targets,[lights.target,lights.strip])
 assert.notEqual(lights.target.depthTexture,lights.strip.depthTexture)
 assert.ok(!lights.uniforms.uPortraitP.value.equals(lights.uniforms.uRearP.value))
 assert.equal(bound,old)
 assert.equal(scene.overrideMaterial,null)
 assert.ok(r.shadowMap.needsUpdate)
 targets.length=0
 lights.draw(r,scene,cam,{...g,dialogue:null},false,1)
 assert.deepEqual(targets,[lights.target])
 assert.equal(lights.uniforms.uStrip.value.w,0)
})
