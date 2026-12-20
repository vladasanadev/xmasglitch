import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dendrite,snow} from '../src/render/weather.js'
import {raindrop} from '../src/render/downpour.js'

test('each of the six dendrite spines has two closed branches',()=>{
 const g=dendrite(),p=g.attributes.position,n=g.attributes.normal,index=g.index.array
 assert.equal(p.count,18*8)
 const links=new Map()
 for(let i=0;i<index.length;i+=3){
  for(let j=0;j<3;j++){
   const a=index[i+j],b=index[i+(j+1)%3]
   const line=Math.min(a,b)*p.count+Math.max(a,b)
   links.set(line,(links.get(line)||0)+(a<b?1:-1))
  }
 }
 for(const order of links.values())assert.equal(order,0)
 for(let i=0;i<p.count;i++)assert.ok(new T.Vector3().fromBufferAttribute(n,i).length()>.97)
})
test('weather tracks motion across a cut, camera pause, reduced motion and a shift',()=>{
 const cam=new T.PerspectiveCamera(),u={}
 for(const key of ['uPulse','uBaked','uIrradiance','uLights','uFlux'])u[key]={value:new T.Vector4()}
 const g={x:0,y:0,z:10,speed:2,vx:0,vz:-2}
 const model=snow(false)
 const coarse=model.getObjectByName('Weather • distant')
 const detailed=model.getObjectByName('Dendritic snow')
 const fine=model.getObjectByName('Drizzle • last metre')
 const near=model.getObjectByName('Weather • focal plane')
 assert.equal(near.material.uniforms.dolly,model.uniforms.dolly)
 assert.equal(near.material.userData.weatherDepth,near.material.uniforms.nearDepth)
 assert.ok(!near.layers.test(coarse.layers))
 assert.ok(model.children.every(o=>o.isMesh&&o.geometry.isInstancedBufferGeometry))
 assert.ok(fine.material.vertexShader.includes(raindrop))
 cam.position.set(0,1.61,12)
 model.track(cam,.016,false)
 assert.equal(model.uniforms.dolly.value.length(),0)
 model.bindWeather({uniforms:u},g,0)
 assert.ok(detailed.visible&&!fine.visible)
 cam.position.z-=.08
 model.track(cam,.016,false)
 const v=model.uniforms.dolly.value.z
 assert.ok(v<0)
 model.track(cam,0,false)
 assert.equal(model.uniforms.dolly.value.z,v)
 const n=coarse.geometry.instanceCount
 model.track(cam,.016,true)
 model.bindWeather({uniforms:u},g,1)
 assert.ok(fine.visible&&!detailed.visible)
 assert.ok(coarse.geometry.instanceCount<n)
 assert.equal(model.uniforms.dolly.value.length(),0)
})
