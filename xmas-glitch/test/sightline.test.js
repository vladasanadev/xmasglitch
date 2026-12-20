import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {batchBounds,Occluder} from '../src/render/sightline.js'

test('analytic projection matches sightlines to all eight corners from both sides of each wall',()=>{
 let seed=21311,hidden=0
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const point=new T.Vector3(),eye=new T.Vector3(),box=new T.Box3()
 for(const key of ['x','z']){
  const wall=new Occluder(key,-1.28,-11.13,7.89,-.16,8.364)
  for(let i=0;i<15000;i++){
   eye.set(rnd()*40-20,rnd()*20-5,rnd()*40-20)
   if(!wall.project(eye))continue
   box.min.set(rnd()*40-20,rnd()*14-2,rnd()*40-20)
   box.max.copy(box.min).add(point.set(rnd()*7,rnd()*4,rnd()*8))
   let blocked=true
   for(let j=0;j<8;j++){
    point.set((j&1?box.min:box.max).x,(j&2?box.min:box.max).y,(j&4?box.min:box.max).z)
    const t=(wall.plane-eye[key])/(point[key]-eye[key])
    if(t<=0||t>=1||Math.abs(point[key]-wall.plane)<=.002){blocked=false;break}
    point.lerp(eye,1-t)
    if(point[wall.side]<=wall.min||point[wall.side]>=wall.max||point.y<=wall.floor||point.y>=wall.top){
     blocked=false;break
    }
   }
   if(blocked)hidden++
   assert.equal(wall.behind(box),blocked)
  }
 }
 assert.ok(hidden>1350)
})

test('tight batch bounds enclose every vertex including sheared and mirrored instances',()=>{
 const geo=new T.BoxGeometry(4,2,1.432),p=geo.attributes.position
 const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial(),4)
 const M=new T.Matrix4()
 m.setMatrixAt(0,M.identity())
 m.setMatrixAt(1,M.makeRotationY(.922).scale(new T.Vector3(3.122,1.39,-.37)).setPosition(5,2,9))
 m.setMatrixAt(2,M.makeShear(.37,.04,.12,.098,.53,.056).setPosition(-8,2,-14))
 m.setMatrixAt(3,M.makeTranslation(3,-3,4))
 const bounds=batchBounds(m),brute=new T.Box3(),v=new T.Vector3()
 for(let j=0;j<4;j++){
  m.getMatrixAt(j,M)
  for(let i=0;i<p.count;i++)brute.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(M))
 }
 assert.ok(bounds.equals(brute))
})
