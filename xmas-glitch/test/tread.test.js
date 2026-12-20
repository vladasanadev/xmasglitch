import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {footfall,gaitAt,stride} from '../src/adventure/stride.js'
import {newBody,JOG,WALK,RUN} from '../src/adventure/motion.js'
import {roadMesh} from '../src/render/relief.js'
import {Street} from '../src/render/ground.js'

test('heel strike locations stay the same across simulation intervals and turns',()=>{
 for(const speed of [WALK,JOG,RUN]){
  for(const yaw of [0,Math.PI,2.317]){
   const paths=[30,60,120].map(fps=>{
    const body={...newBody(0,0,0),speed,heading:yaw,floor:{kind:'street'}}
    let hits=[]
    for(let frame=0;frame<fps*5;frame++){
     const d=speed/fps
     body.x+=Math.sin(yaw)*d;body.z+=Math.cos(yaw)*d
     const at=stride(body,d)
     if(at)hits.push(at)
    }
    return hits
   })
   assert.ok(paths[0].length>=9)
   for(const path of paths){
    assert.equal(path.length,paths[0].length)
    for(const [i,at]of path.entries()){
     assert.equal(at.side,i%2?1:-1)
     assert.ok(Math.hypot(at.x-paths[0][i].x,at.z-paths[0][i].z)<.0001)
     if(i>=2)assert.ok(Math.abs(Math.hypot(at.x-path[i-2].x,at.z-path[i-2].z)-gaitAt(speed).length)<.0001)
    }
   }
  }
 }
})

test('paired landings leave separate prints in only the active world, and reset clears their timing',()=>{
 const body={...newBody(4,0,3),age:1.27}
 const pair=[new Street({uniforms:{}},{uniforms:{}}),new Street({uniforms:{}},{uniforms:{}})]
 const a=pair[1].step(body,footfall(body,1,true)),b=pair[1].step(body,footfall(body,-1,true))
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>.25)
 assert.equal(pair[0].uniforms.printTime.value[0],-12)
 assert.equal(pair[1].uniforms.printTime.value[0],Math.fround(1.27))
 pair[1].reset()
 assert.ok(pair[1].uniforms.prints.value.every(p=>p.y===-1000))
 assert.ok(pair[1].uniforms.printTime.value.every(t=>t<0))
})

test('surface height streams cover all three matching normal layers at both resolutions',()=>{
 for(const size of [1024,512]){
  const bytes=gunzipSync(readFileSync(new URL('../public/surfaces/road-'+size+'.vol',import.meta.url)))
  const n=size*size
  assert.equal(bytes.length,n*3)
  for(let k=0;k<3;k++){
   let v=0,min=255,max=0
   for(let i=k*n;i<(k+1)*n;i++){
    v=(v+bytes[i])&255
    min=Math.min(min,v);max=Math.max(max,v)
   }
   assert.ok(max-min>102)
  }
 }
 assert.equal(roadMesh('walk',false),null)
 assert.ok(roadMesh('street',false).index.count>roadMesh('street',true).index.count)
 assert.equal(roadMesh('platform',false).index.count*2,roadMesh('concourse',false).index.count)
})
