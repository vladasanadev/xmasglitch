import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {cars,axle,onStreet,toCar} from '../src/adventure/traffic.js'
import {interceptor,suspension} from '../src/sets/relay.js'
import {roadWheel} from '../src/sets/motors.js'
import {Kit} from '../src/world/kit.js'
import {LightField} from '../src/render/surfaces.js'

const centre=m=>new T.Vector3().setFromMatrixPosition(m)
const part=(mesh,i)=>{const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m}
function kit(i,w){
 const [x,z,yaw,mail,on,dark]=cars[i]
 const root=new T.Group(),field=new LightField(w,{})
 const k=new Kit(root,new T.MeshBasicMaterial(),field).local(x,0,z,yaw)
 return {root,field,k,o:{x,z,yaw,mail,on,dark}}
}
test('every compressor turns on its own shaft and every emitter rises with the hull',()=>{
 for(const i of cars.keys()){
  const {root,field,k,o}=kit(i,1)
  interceptor(k,()=>.5,o);k.flush()
  const rotor=root.children.find(m=>m.geometry.name==='Air compressor')
  assert.equal(rotor?.count,4)
  const bearings=Array.from({length:4},(_,j)=>part(rotor,j))
  const lamps=field.sources.map(l=>l.y)
  assert.ok(lamps.length>=8)
  for(const [j,b]of bearings.entries()){
   const p=centre(b)
   const [x,z]=toCar(p.x,p.z,i)
   assert.ok(Math.abs(Math.abs(x)-axle.relay-.051)<.00002)
   assert.ok(Math.abs(Math.abs(z)-axle.pods)<.00002)
   assert.ok(Math.abs(x-((j<2?-1:1)*(axle.relay+.051)))<.00002)
  }
  const at=t=>root.userData.suspended({age:t},{position:new T.Vector3(o.x,1,o.z)})
  for(let n=1;n<60;n++){
   const t=n*.272
   at(t)
   const h=suspension(t,o.x,o.z)
   assert.ok(Math.abs(h)<.028)
   assert.equal(root.position.y,h)
   field.sources.forEach((lamp,j)=>assert.equal(lamp.y,lamps[j]+h))
   for(const [j,b]of bearings.entries()){
    const m=part(rotor,j)
    assert.ok(centre(b).distanceTo(centre(m))<1e-5)
    assert.ok(Math.abs(m.determinant()-1)<1e-5)
    assert.ok(!m.equals(b))
   }
  }
  at(11.71)
  const a=part(rotor,0)
  at(11.71)
  assert.ok(a.equals(part(rotor,0)),'a paused frame must not drift')
 }
})
test('tread touches the pavement at its own printed position across levels of detail',()=>{
 for(const i of cars.keys()){
  const {root,k}=kit(i,0)
  for(const side of [-1,1])for(const z of [axle.front,axle.rear]){
   roadWheel(k,side,z,{color:new T.Color(),layer:-5.2,scale:1,polish:.8,light:0},false)
  }
  k.flush()
  const band=root.children.find(m=>m.geometry.name==='Turned BufferGeometry')
  assert.equal(band.count,4)
  const queue=new Set()
  for(let j=0;j<band.count;j++){
   const m=part(band,j),p=centre(m)
   const [x,z]=toCar(p.x,p.z,i)
   const u=Math.sign(x)*axle.width,d=z>0?axle.front:axle.rear
   const [a,b]=onStreet(u,d,i)
   assert.ok(Math.hypot(a-p.x,b-p.z)<.00001)
   queue.add(u+','+d)
   for(const g of band.userData.windowLevels){
    g.computeBoundingBox()
    assert.ok(Math.abs(g.boundingBox.clone().applyMatrix4(m).min.y)<.006)
   }
  }
  assert.equal(queue.size,4)
 }
})
