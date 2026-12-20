import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {reachAt,lastArrival} from '../src/render/pulse.js'
import {Seam} from '../src/render/seam.js'

test('the light travels out from Mei and has passed every lamp before the seam is retired',()=>{
 const p=new T.Vector4(13,4,-7,0)
 for(const d of [0,.32,1,5,15,40,53,120]){
  let previous=0
  for(let i=0;i<=56;i++){
   p.w=i/100
   const q=reachAt(p,13,4,-7+d)
   assert.ok(q>=previous&&q<=1)
   assert.ok(q>=reachAt(p,13+d,4,-7+d))
   assert.equal(reachAt(p,13,4,-7+d,true),reachAt(p,13,4,-7,true))
   previous=q
  }
  p.w=lastArrival-.0001
  assert.equal(reachAt(p,13,4,-7+d),1)
 }
 p.w=.147
 assert.equal(reachAt(p,13,4,-7),1)
 assert.equal(reachAt(p,13,4,6),0)
})

test('the seam writes a complete depth image and releases its shutter target after the wave',()=>{
 const current=new T.WebGLRenderTarget(11,19)
 const cam=new T.Camera()
 const draw=[]
 const renderer={setRenderTarget(t){this.target=t},render(object,camera){draw.push([this.target,object,camera])}}
 for(const backing of [null,new T.WebGLRenderTarget(4,4,{depthBuffer:false})]){
  const seam=new Seam(T.HalfFloatType,()=>({material:{}}),{},backing)
  const t=seam.target
  if(backing)assert.equal(t,backing)
  assert.ok(t.depthBuffer&&t.depthTexture.isDepthTexture)
  assert.equal(seam.pass.material.depthFunc,T.AlwaysDepth)
  for(const [x,y]of [[901,623],[467,831],[1234,678]]){
   current.setSize(x,y)
   assert.equal(seam.fold(renderer,cam,current,.245),t)
   assert.equal(t.width,x)
   assert.equal(t.height,y)
   assert.deepEqual(draw.pop(),[t,seam.pass,cam])
   assert.equal(seam.fold(renderer,cam,current,lastArrival),current)
   assert.equal(draw.length,0)
  }
  t.dispose()
 }
 current.dispose()
})
