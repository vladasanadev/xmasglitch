import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure,chapters} from '../src/adventure/game.js'
import {journey} from './traveller.js'

for(const hz of [24,30,50,60,72,90,120,144]){
 test('full adventure via movement, interactions and shifts at '+hz+' Hz',()=>{
  for(let j=0;j<3;j++){
   const {g}=journey({hz,choose:j===1?1:0,assist:j===1&&hz%3===0,letters:j===2,reverse:!!((j+hz)%2)})
   assert.equal(g.ending,['home','open','all'][j]);assert.equal(g.letters,j===2?3:0)
   assert.equal(g.z,15);assert.ok(g.ground);assert.ok(!g.boss)
   const resumed=new Adventure({save:g.save()})
   assert.equal(resumed.ending,g.ending)
   assert.ok(resumed.floor)
  }
 })
}
test('no input ever moves the player and the town remains open for backtracking',()=>{
 const g=new Adventure()
 for(let i=0;i<60*100;i++)g.advance(.1)
 assert.deepEqual([g.x,g.y,g.z,g.world,g.shifts,g.falls],[0,0,15,0,0,0])
 for(const z of [1,-1]){
  for(let k=0;k<30;k++)g.advance(1/30,{z})
  g.advance(.15)
  if(z===1)assert.ok(g.z>18)
 }
 assert.ok(Math.abs(g.z-15)<.001)
 assert.equal(g.flags.call,undefined)
})
test('no shifting into the post office shutter, free in the open and while falling',()=>{
 const g=new Adventure()
 Object.assign(g,{world:1,x:21.08,y:.089,z:-5})
 g.advance(.016,{shift:true});assert.equal(g.world,1)
 g.x=22.44;g.advance(.016,{shift:true});assert.equal(g.world,0)
 g.cooldown=0;g.advance(.03,{jump:true})
 assert.ok(!g.ground);const v=g.vy
 g.advance(.016,{shift:true})
 assert.ok(g.vy>v);assert.equal(g.world,1)
 assert.ok(g.echo)
})
test('every checkpoint restores on a walkable floor and is clear at head height',()=>{
 for(const name in chapters){
  const g=new Adventure({save:{v:2,flags:{ticket:['endTrain','platform','choir','arena'].includes(name),arrived:['platform','choir','arena'].includes(name)},check:name}})
  assert.equal(g.check,name);assert.ok(g.floor,name)
  assert.ok(!g.space.block(g,g.x,g.y,g.z),name)
 }
})
test('death, a denied change and a reload retain case progress',()=>{
 const g=new Adventure();g.learn('stamp');g.learn('gate')
 g.lose('out');for(let j=0;j<13;j++)g.advance(.1)
 assert.equal(g.check,'clock');assert.equal(g.z,-20.96)
 assert.equal(g.falls,1)
 const fresh=new Adventure({save:g.save()});assert.equal(fresh.z,g.z);assert.ok(fresh.flags.stamp)
 const untrusted=new Adventure({save:{v:2,flags:{},check:'toString'}})
 assert.equal(untrusted.z,15)
})

test('the train climbs, returns to platform height and resumes on the correct side of the ride',()=>{
 const original=new Adventure()
 original.spawn('train')
 original.learn('ticket')
 const g=new Adventure({save:original.save()})
 assert.equal(g.check,'train');assert.equal(g.ride,0)
 let maximum=0
 for(let n=0;n<850;n++){
  g.advance(1/60)
  maximum=Math.max(maximum,g.y)
  assert.ok(g.aboard)
  assert.ok(Math.abs(g.floor.top-g.y)<.001)
  assert.ok(!g.space.block(g,g.x,g.y,g.z))
  assert.equal(g.falls,0)
 }
 assert.ok(maximum>12)
 assert.equal(g.check,'endTrain')
 assert.equal(g.y,6)
 const atEnd=new Adventure({save:g.save()})
 assert.equal(atEnd.ride,g.ride);assert.equal(atEnd.z,g.z)
 atEnd.advance(.04,{shift:true});assert.ok(atEnd.flags.arrived)
})

test('the moving gate and its lock block the actual opening even on a dialogue skip',()=>{
 for(const world of [0,1]){
  const g=new Adventure()
  Object.assign(g,{x:0,y:0,z:-21.35,world})
  Object.assign(g.flags,{call:true,nell:true,spring:true,stamp:true})
  g.act()
  assert.equal(g.dialogue?.anchor.id,'gate')
  g.next();g.next();g.next()
  assert.equal(g.flags.gate,true)
  assert.equal(g.events.filter(e=>e.name==='release').length,1)
  const blocked=x=>g.space.block(g,x,0,-24.59)?.kind
  assert.equal(blocked(0),'gate')
  assert.equal(blocked(2.2),'gate')
  for(let i=0;i<88;i++)g.advance(1/60)
  assert.equal(blocked(0),undefined)
  assert.equal(blocked(2.64),'gate')
  for(let i=0;i<65;i++)g.advance(1/60)
  assert.equal(blocked(2.64),undefined)
  const loaded=new Adventure({save:g.save()})
  assert.ok(loaded.flags.gate&&!loaded.space.block(loaded,0,0,-24.59))
 }
})

test('each ending leads back to Yun and saves the final conversation',()=>{
 for(const mode of [{},{choose:1},{letters:true}]){
  const {g}=journey(mode)
  assert.equal(g.objective.site.id,'after')
  for(let i=0;i<360&&g.nearby?.id!=='after';i++){
   const dx=-1.65-g.x,dz=3.7-g.z,d=Math.hypot(dx,dz)
   g.advance(1/60,{x:dx/d,z:dz/d})
  }
  assert.equal(g.nearby?.id,'after')
  g.advance(1/60,{action:true})
  assert.equal(g.dialogue.anchor.id,'after')
  while(g.dialogue)g.next()
  assert.equal(g.flags.farewell,true)
  const saved=new Adventure({save:g.save()})
  assert.equal(saved.objective.title,'Christmas morning')
  assert.equal(saved.objective.site,null)
  assert.equal(saved.ending,g.ending)
  assert.equal(saved.fragments,5)
 }
})
