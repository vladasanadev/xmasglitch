import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {quay as q} from '../src/adventure/quay.js'

for(const hz of [30,60,120])for(const realm of [0,1]){
 test('A return trip on the night ferry in world '+realm+' at '+hz+' Hz',()=>{
  const g=new Adventure()
  const tick=(input={})=>g.advance(1/hz,input)
  function walk(x,z){
   for(let n=0;n<hz*10;n++){
    const a=x-g.x,b=z-g.z
    tick({x:a*2.6,z:b*2.6})
    if(g.ground&&Math.hypot(a,b)<.039){
     for(let j=0;j<hz*.16;j++)tick()
     return
    }
   }
   assert.fail([g.x,g.y,g.z]+' stopped before '+[x,z])
  }
  if(realm)tick({shift:true})
  walk(q.entry,21);walk(q.entry,31.67)
  assert.equal(g.floor.kind,'pier')
  assert.equal(g.y,q.landing)
  walk(q.gang,31.7)
  walk(q.gang,36.144)
  assert.equal(g.floor.kind,'ferry')
  assert.ok(Math.abs(g.y-q.deck)<1e-5)
  tick({shift:true});tick()
  assert.equal(g.world,1-realm)
  walk(q.gang,31.492)
  walk(q.entry,31.406)
  walk(q.entry,24.31);walk(1,21.33)
  assert.ok(g.ground&&g.y===0)
  assert.equal(g.falls,0)
 })
}

function onboard(hz=60,assist=false){
 const g=new Adventure({assist})
 Object.assign(g,{x:q.gang,z:36.144,y:q.deck,ground:true})
 const frame=input=>g.advance(1/hz,input||{})
 frame()
 assert.equal(g.nearby?.id,'shipbell')
 return [g,frame]
}
for(const hz of [30,60,120]){
 test('A call and answer across the river at '+hz+' Hz',()=>{
  const [g,tick]=onboard(hz)
  g.learn('river')
  assert.equal(g.objective.site.id,'shipbell')
  tick({action:true})
  assert.ok(g.signalUntil>g.age+11)
  assert.equal(g.objective.title,'Switch to Glitch')
  tick({shift:true})
  assert.equal(g.world,1)
  assert.equal(g.nearby.label,'Answer with a long ring')
  for(let i=0;i<hz*.93;i++)tick()
  tick({action:true})
  assert.equal(g.flags.ferryman,true)
  assert.equal(g.signalUntil,0)
  assert.equal(g.letters,1)
  assert.deepEqual(g.events.filter(v=>v.name==='toll').map(v=>v.value),[3,1])
  for(let i=0;i<hz;i++)tick()
  assert.ok(g.watching)
  tick({action:true})
  assert.ok(!g.watching&&!g.dialogue)
  tick({action:true})
  assert.equal(g.dialogue.lines.length,2)
  g.next();g.next(1)
  assert.ok(g.crossing&&!g.dialogue)
  tick({x:1})
  assert.equal(g.crossing,false)
  const h=new Adventure({save:g.save()})
  assert.equal(h.flags.ferryman,true)
  assert.equal(h.letters,1)
  assert.equal(h.fragments,0)
  assert.equal(h.watching,false)
  assert.equal(h.objective.site.id,'phone')
 })
}
test('Glitch first, timing out and returning to the deck',()=>{
 for(const assist of [false,true]){
  const [g,tick]=onboard(60,assist)
  tick({shift:true})
  tick({action:true})
  assert.equal(g.dialogue.lines[0][0],'The brass plate')
  g.next()
  for(let i=0;i<60;i++)tick()
  tick({shift:true});tick({action:true})
  for(let i=0;i<60*13;i++)tick()
  assert.equal(g.signalUntil>g.age,assist)
  tick({shift:true});tick({action:true})
  if(assist){
   assert.ok(g.flags.ferryman)
   for(let i=0;i<60*7;i++)tick()
   assert.ok(!g.crossing)
   tick({action:true})
   assert.equal(g.dialogue.lines.length,3)
  }else assert.equal(g.dialogue.lines[0][0],'The brass plate')
  assert.equal(g.letters,0)
 }
})
