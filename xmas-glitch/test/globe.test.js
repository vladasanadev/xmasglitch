import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {moulds,bearing} from '../src/sets/souvenir.js'
import {trainAngle,GLASS} from '../src/adventure/globe.js'

const atTree=(g,w=0,x=-5.38,z=-1.421)=>{
 Object.assign(g,{x,z,y:0,world:w})
 g.y=g.space.support(g,x,.251,z)?.top??0
 assert.equal(g.space.block(g,x,g.y,z),null)
 assert.equal(g.nearby?.id,'tree')
 g.act()
}
for(const hz of [30,60,120])test('Wind across two worlds at '+hz+' Hz, without relocating the player',()=>{
 const g=new Adventure()
 atTree(g)
 const tick=(input={})=>g.advance(1/hz,input)
 const wait=()=>{for(let j=0;j<hz;j++)tick({x:.92,z:-1})}
 assert.equal(g.dialogue.globe,'tag')
 tick({shift:true})
 assert.equal(g.dialogue.globe,'key')
 tick({shift:true})
 assert.equal(g.world,1)
 tick({action:true})
 assert.ok(g.flags.primed&&!g.flags.globe)
 wait()
 tick({shift:true})
 assert.equal(g.dialogue.globe,'music')
 assert.ok(g.flags.globe)
 assert.equal(g.fragments,0)
 tick({action:true})
 assert.equal(g.dialogue,null)
 assert.deepEqual([g.x,g.y,g.z,g.world,g.shifts],[-5.38,0,-1.421,0,2])
 assert.equal(g.events.filter(e=>e.name==='souvenir').length,1)
})
test('Wind, walk away, then reload and revisit in either reality',()=>{
 const g=new Adventure()
 atTree(g,1,-9.547,-5.5)
 g.next()
 g.next()
 assert.ok(!g.dialogue)
 const saved=g.save()
 const a=new Adventure({save:saved})
 atTree(a,1)
 assert.equal(a.dialogue.globe,'charged')
 const b=new Adventure({save:saved})
 atTree(b,0)
 assert.equal(b.dialogue.globe,'music')
 assert.ok(b.flags.globe)
 b.next()
 const c=new Adventure({save:b.save()})
 atTree(c,0)
 assert.equal(c.dialogue.lines[0][0],'Two window seats')
})
test('Change your mind without winding or spending a fragment',()=>{
 const g=new Adventure()
 atTree(g,1)
 g.turnGlass()
 assert.equal(g.dialogue.globe,'tag')
 g.next()
 assert.equal(g.fragments,0)
 assert.ok(!g.flags.primed&&!g.flags.globe&&!g.dialogue)
})

test('the wheels touch both rails throughout the turn and the spring starts at rest',()=>{
 assert.equal(trainAngle(0),-.814)
 for(let j=0;j<1200;j++){
  const t=j/120
  const a=trainAngle(t),b=trainAngle(t+1/120)
  assert.ok(b>a&&b-a<.5381/120)
  for(let side=0;side<2;side++)for(let axle=-1;axle<=1;axle++){
   const {x,y,z}=bearing(axle,side)
   const u=x*Math.cos(a)+z*Math.sin(a),v=z*Math.cos(a)-x*Math.sin(a)
   assert.ok(Math.abs(Math.hypot(u,v)-[.128,.155][side])<1e-9)
   assert.ok(Math.abs(y-.0071+.094)<1e-9)
  }
 }
})
test('no piece of the village crosses the glass and every filing is solid',()=>{
 const g=moulds(),p=g.village.attributes.position
 for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getY(i),p.getZ(i))<GLASS.r)
 assert.equal(g.snow.index.count,257*8*3)
 for(const mesh of [g.village,g.train,g.key,...g.stand]){
  for(const attr of Object.values(mesh.attributes))assert.ok(attr.array.every(Number.isFinite))
  assert.ok(mesh.index.array.every(v=>v<mesh.attributes.position.count))
 }
})
