import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {titleAct} from '../src/player/acting.js'
import {focusEyes} from '../src/player/coverage.js'
import {Fringe,focusLayer} from '../src/render/fringe.js'

test('the nearer cornea sets focus in the lens frame, even off axis',()=>{
 const camera=new T.PerspectiveCamera()
 const eyes=[new T.Group(),new T.Group()]
 const actor={body:{mouth:{eyes}}},lens={focusDepth:.331}
 for(const angle of [-.65,0,1.17,Math.PI]){
  camera.position.set(1.214,1.785,15.689)
  camera.rotation.set(-.38,angle,0,'YXZ')
  camera.updateMatrixWorld()
  for(const flip of [-1,1]){
   for(const [j,e] of eyes.entries()){
    const side=flip*(j?1:-1)
    e.position.set(.43+side*.026,-.034,-1.124+side*.032).applyMatrix4(camera.matrixWorld)
   }
   focusEyes(camera,actor,lens)
   assert.ok(Math.abs(lens.focusDepth-1.078)<1e-5)
  }
 }
})

test('the title performance is continuous and respects reduced motion',()=>{
 for(const aspect of [.462,1.,1.777,2.4]){
  const camera=new T.PerspectiveCamera(37,aspect)
  const at=(t,quiet=false)=>titleAct(t,camera,quiet,{})
  assert.ok(Math.abs(at(2).look)<.001)
  assert.ok(at(6).look<-.51)
  assert.ok(at(4).yaw>at(6).yaw)
  assert.ok(at(7).drop>at(2).drop)
  assert.deepEqual(at(.19,true),at(7.19,true))
  const last=at(13.9199),start=at(0)
  for(const k of Object.keys(last)){
   if(k==='camera')continue
   assert.ok(Number.isFinite(last[k])&&Math.abs(last[k]-start[k])<.001,k)
  }
 }
})

test('transparent foreground respects the opaque depth and restores shared layers',()=>{
 const stage=new Fringe(T.HalfFloatType),scene=new T.Scene(),cam=new T.PerspectiveCamera()
 const hair=new T.Mesh(),key=new T.PointLight(),flakes=new T.Mesh()
 const depth=hair.material.userData.strandDepth={opaque:{value:null},layer:{value:0}}
 const rain=flakes.material.userData.weatherDepth={value:null}
 hair.layers.set(1)
 scene.add(hair,key,flakes)
 stage.attach(scene)
 const mask=hair.layers.mask
 stage.separate()
 assert.equal(hair.layers.mask,1<<focusLayer)
 assert.ok(key.layers.test(hair.layers))
 stage.restore()
 assert.equal(hair.layers.mask,mask)
 let alpha=1,fail=false
 const input={width:17,height:31,depthTexture:{}}
 const r={
  shadowMap:{needsUpdate:true},
  getClearAlpha:()=>alpha,getClearColor:color=>color.set(0x231913),
  setClearColor:(color,a)=>{alpha=a},setRenderTarget:()=>{},
  render(){
   assert.ok(cam.layers.test(hair.layers))
   assert.equal(cam.layers.mask,1<<focusLayer)
   assert.equal(alpha,0)
   assert.equal(depth.opaque.value,input.depthTexture)
   assert.equal(rain.value,input.depthTexture)
   if(fail)throw Error('interrupted')
  }
 }
 stage.composite(r,scene,cam,input,true)
 assert.equal(stage.enabled.value,1)
 assert.equal(stage.map.value,stage.target.texture)
 assert.equal(stage.target.width,17)
 assert.equal(stage.target.height,31)
 stage.composite(r,scene,cam,input,false)
 assert.equal(stage.enabled.value,0)
 fail=true
 assert.throws(()=>stage.composite(r,scene,cam,input,true),/interrupted/)
 assert.equal(alpha,1)
 assert.equal(r.shadowMap.needsUpdate,true)
 assert.equal(depth.opaque.value,null)
 assert.equal(rain.value,null)
 assert.equal(cam.layers.mask,1)
})

test('the lower teeth follow the hinge while the tongue can rise independently',async()=>{
 const {dentition}=await import('../src/player/dentition.js')
 const skull=new T.Group(),surface=new T.BufferGeometry()
 const attributes=()=>new T.BufferAttribute(new Float32Array(700*3),3)
 const rest=attributes()
 rest.setXYZ(558,0,1.56,.091)
 rest.setXYZ(685,0,1.5598,.093)
 surface.setAttribute('position',rest)
 surface.morphAttributes.position=[attributes(),attributes(),attributes()]
 surface.morphAttributes.position[1].setXYZ(685,0,-.034,-.018)
 const update=dentition(skull,surface)
 const arch=skull.getObjectByName('Upper arch'),low=skull.getObjectByName('Lower arch')
 const tip=skull.getObjectByName('Tongue')
 const v=Array(8).fill(0)
 update(v)
 assert.ok(!low.visible&&!arch.visible&&!tip.visible)
 v[1]=.26
 update(v)
 assert.ok(low.visible&&tip.visible&&arch.visible)
 assert.ok(low.position.y<-.006)
 const tongue=tip.position.clone(),upper=arch.position.clone()
 update(v,.92)
 assert.ok(tip.position.y-tongue.y>.002)
 assert.ok(upper.equals(arch.position))
 for(const m of [low,tip,arch]){
  m.geometry.computeBoundingBox()
  assert.ok(Number.isFinite(m.geometry.boundingBox.min.y))
  assert.ok(m.geometry.boundingBox.max.z<.095)
 }
})
