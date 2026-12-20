import {strict as assert} from 'node:assert'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {overcoat} from '../src/player/outerwear.js'
import {paths} from '../src/world/footpaths.js'

function slots(asset){
 const raw=readFileSync(new URL('../public/art/'+asset+'.glb',import.meta.url))
 const data=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)))
 return data.skins[0].joints.map(j=>data.nodes[j].name.replaceAll(':',''))
}
function binding(joints,cut){
 const p=new T.Group()
 const mesh=new T.SkinnedMesh(new T.BoxGeometry())
 p.add(mesh)
 const bones=joints.map(s=>Object.assign(new T.Bone(),{name:s}))
 mesh.bind(new T.Skeleton(bones))
 overcoat(mesh,{},{},{},cut)
 return p.getObjectByName('Winter overcoat').geometry
}
test('the clerk and the customers have the same coat deformation despite different joint order',()=>{
 const names=['echo','resident'].map(slots)
 assert.notDeepEqual(names[0],names[1])
 for(let cut of [0,1,2]){
  const [staff,visitor]=names.map(order=>binding(order,cut).attributes)
  const count=staff.position.count
  assert.equal(count,visitor.position.count)
  for(let i=0;i<count;i++){
   let sum=0
   for(let k=0;k<4;k++){
    const weight=staff.skinWeight.getComponent(i,k)
    sum+=weight
    if(!weight)continue
    const bone=names[0][staff.skinIndex.getComponent(i,k)]
    assert.equal(bone,names[1][visitor.skinIndex.getComponent(i,k)])
    if(staff.position.getX(i)>.348&&weight>.75)assert.equal(bone,'LeftForeArm')
   }
   assert.ok(Math.abs(sum-1)<1e-6)
  }
 }
})
test('the opening sight line stays clear of pedestrians throughout their walk',()=>{
 for(const {curve}of paths)for(let i=0;i<240;i++){
  const {x,z}=curve.getPointAt(i/240)
  if(z>12.53&&z<18.71)assert.ok(Math.abs(x)>3.26)
 }
})
