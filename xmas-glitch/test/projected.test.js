import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {profile,chooseProfile} from '../src/world/turning.js'
import {crossedBody} from '../src/render/pulse.js'

test('narrow shafts retain their diameter and their finish through lens changes',()=>{
 const rod=new T.CylinderGeometry(.5,.5,1,9)
 const mesh=new T.InstancedMesh(rod,new T.MeshBasicMaterial(),2)
 const cam=new T.PerspectiveCamera()
 const data=mesh.userData
 rod.setAttribute('finish',new T.InstancedBufferAttribute(new Float32Array(8),4))
 mesh.setMatrixAt(0,new T.Matrix4().makeScale(.111,11,.11))
 mesh.setMatrixAt(1,new T.Matrix4().makeScale(.17,4,.094))
 data.profile=profile(rod,mesh)
 data.streetBox=new T.Box3(new T.Vector3(-.2,0,-.21),new T.Vector3(.2,11,0))
 cam.position.set(0,2,8)
 chooseProfile(mesh,cam,825,.49)
 assert.equal(mesh.geometry,rod)
 assert.equal(data.reflected,data.profile.far)
 assert.equal(data.reflected.attributes.finish,rod.attributes.finish)
 cam.position.z=15
 chooseProfile(mesh,cam,825,.49)
 assert.equal(mesh.geometry,data.profile.far)
 assert.ok(mesh.geometry.index.count<rod.index.count)
 cam.position.z=12.8
 chooseProfile(mesh,cam,825,.49)
 assert.equal(mesh.geometry,data.profile.far)
 chooseProfile(mesh,cam,1731,.49)
 assert.equal(mesh.geometry,rod)
})

test('the rear exposure keeps Mei until the new wave covers her moving limbs',()=>{
 const eye=new T.Vector3(.28,.92,0),body=new T.Vector3()
 assert.equal(crossedBody(eye,body,.086),false)
 assert.equal(crossedBody(eye,body,.17),true)
 body.z=-4
 assert.equal(crossedBody(eye,body,.17),false)
 assert.equal(crossedBody(eye,body,.264),true)
 for(let i=0;i<=57;i++){
  const t=i*.01
  for(let speed=0;speed<33;speed++){
   body.z=speed*t*.671
   if(!crossedBody(eye,body,t))continue
   const furthest=new T.Vector3(-.58,2.15,body.z+.67).distanceTo(eye)
   assert.ok(t>.039+.071*Math.sqrt(furthest))
  }
 }
})
