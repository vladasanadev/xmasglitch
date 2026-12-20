import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Adventure} from '../src/adventure/game.js'
import {TAU} from '../src/adventure/math.js'
import {GLASS} from '../src/adventure/globe.js'
import {City} from '../src/sets/city.js'
import {squareProp} from '../src/sets/square.js'
import {lanternPanels} from '../src/sets/star.js'
import {rotation} from '../src/sets/receiver.js'
import {lustre,stringPegs} from '../src/sets/lustre.js'
import {ornamentMould} from '../src/render/silvering.js'

test('the star closes at each shared edge and has no inward paper faces',()=>{
 const faces=lanternPanels(),fittings=new Map()
 assert.equal(faces.length,26)
 assert.equal(faces.filter(f=>f.base.length===4).length,18)
 for(const {base,tip,dir} of faces){
  assert.ok(base.length===4||base.length===3)
  for(const [i,p] of base.entries()){
   const q=base[(i+1)%base.length]
   const n=q.clone().sub(p).cross(tip.clone().sub(p))
   assert.ok(n.dot(dir)>0)
   const key=[p.toArray().join(),q.toArray().join()].sort().join('|')
   fittings.set(key,(fittings.get(key)||0)+1)
  }
 }
 assert.equal(fittings.size,48)
 for(const n of fittings.values())assert.equal(n,2)
})

test('the cordon leaves a full circle of two-way player access',()=>{
 const g=new Adventure()
 for(const world of [0,1])for(let i=0;i<360;i++){
  const a=TAU*i/360
  g.world=world
  g.x=-5.5+4.168*Math.sin(a);g.z=-5.5+4.168*Math.cos(a)
  g.y=g.space.support(g,g.x,.25,g.z).top
  assert.equal(g.space.block(g,g.x,g.y,g.z),null)
  assert.equal(g.space.block(g,g.x,g.y,g.z,1.78,1-world),null)
  assert.equal(g.nearby?.id,'tree')
  assert.ok(g.space.block(g,-5.5+3.54*Math.sin(a),1.46,-5.5+3.54*Math.cos(a)))
 }
})

function display(w){
 const game=new Adventure()
 const city=new City(new T.Scene(),w,{surfaces:{}},game.space,{uniforms:{}})
 const bough={hooks:[],needles:[]}
 city.cell(-5.5,-5.5,4,4,(k,f,r)=>{
  k.local(-5.5,0,-5.5)
  squareProp(k,f,r,{kind:'tree'},w,bough)
 })
 lustre(city,bough)
 return {...bough,cell:city.cells.at(-1)}
}
test('the two ratchets complete full turns and clear the glass at every angle',()=>{
 const {cell}=display(1)
 for(const [index,key] of ['Counterweight','Upper ratchet'].entries()){
  const drum=cell.root.getObjectByName(key)
  const volume=new T.Box3().setFromObject(drum,true)
  assert.ok(volume.min.y>GLASS.y+GLASS.r+.027,'Lowest moving part '+volume.min.y)
  const turns=index?12:24,rate=index?.278:.466
  const offset=rotation(0,-1,index)
  const sign=index?1:-1
  let last=offset
  for(let j=1;j<=600;j++){
   const t=turns/rate*j/600
   cell.tick({age:t},cell.root)
   const theta=drum.rotation.y
   assert.ok((theta-last)*sign>0)
   last=theta
  }
  assert.ok(Math.abs(last-offset-sign*TAU)<1e-7)
  assert.ok(Math.abs(rotation(3,2,index)-rotation(3,-1,index)-sign*TAU*2/turns)<1e-6)
 }
})
test('hanging glass uses four nearby bulbs and strings visit distinct branches',()=>{
 const {cell,hooks,needles}=display(0)
 const pegs=stringPegs(hooks)
 assert.equal(pegs.length,new Set(pegs).size)
 assert.ok(pegs.length>=80)
 for(const p of pegs)assert.ok(needles.includes(p.tip))
 let count=0
 cell.root.traverse(o=>{
  if(o.material?.name==='Mercury glass'){
   count+=o.count
   const m=new T.Matrix4(),v=new T.Vector4(),p=new T.Vector3(),u=new T.Vector3()
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);p.setFromMatrixPosition(m)
    for(const name of ['setA','setB','setC','setD']){
     v.fromBufferAttribute(o.geometry.getAttribute(name),i)
     assert.ok(Math.abs(v.w)>.3)
     assert.ok(u.copy(v).distanceTo(p)<1.6)
    }
   }
  }
 })
 assert.ok(count>94)
 for(let i=0;i<3;i++){
  const g=ornamentMould(28,20,i)
  assert.equal(g.attributes.position.count,g.attributes.normal.count)
  assert.ok(g.attributes.position.array.every(Number.isFinite))
  assert.ok(g.attributes.normal.array.every(Number.isFinite))
 }
})
