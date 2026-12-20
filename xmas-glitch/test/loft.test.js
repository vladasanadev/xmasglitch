import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {coveys,fly,advanceFlock,Loft} from '../src/world/loft.js'
import {wire} from '../src/world/garland.js'

test('wing paths avoid the street props and converge on a socket wire',()=>{
 const g=new Adventure()
 const furniture=g.space.parts.filter(o=>o.z> -22&&o.z<20&&o.top>.05&&o.realm!==1)
 for(const a of coveys()){
  for(let i=0;i<720;i++){
   const t=i/240
   for(const b of a.birds)fly(b,t)
   for(const b of a.birds){
    for(const c of a.birds)if(b!==c)assert.ok(b.pos.distanceTo(c.pos)>.704)
    const {x,y,z}=b.pos
    for(const o of furniture){
     if(Math.abs(o.x-x)>o.ex+.154||Math.abs(o.z-z)>o.ez+.154)continue
     assert.ok(o.top<=y+.062||o.y>y+.19,o.kind+' on flight path')
    }
    assert.ok(Number.isFinite(b.yaw+b.slope+b.bank+b.beat))
   }
  }
  for(const b of a.birds){
   assert.ok(b.pos.distanceTo(b.q)<.0001)
   const line=[3,2,0][a.i]
   assert.deepEqual(b.q.toArray(),wire(line,b.q.x))
  }
 }
})

test('doves hang between worlds, wait for the player and find their way back',()=>{
 const loft=Object.create(Loft.prototype),g=new Adventure()
 loft.reset()
 g.z=12.93;g.world=0
 for(let i=0;i<70;i++)loft.update(g,1/60,false)
 const a=loft.flocks[0],b=a.birds[1],mid=b.pos.clone()
 assert.ok(b.spread>.7)
 assert.ok(mid.y>1&&mid.y<6.6)
 assert.equal(loft.flocks[1].lift,0)
 g.world=1
 for(let i=0;i<90;i++)loft.update(g,1/30,false)
 assert.equal(b.pos.distanceTo(mid),0)
 g.world=0
 for(let i=0;i<600;i++)loft.update(g,1/30,false)
 assert.ok(b.pos.distanceTo(b.q)<.0001)
 g.x=-8
 for(let i=0;i<900;i++)advanceFlock(a,1/60,g)
 assert.equal(a.lift,0)
 for(const v of a.birds){
  assert.ok(v.pos.distanceTo(v.p)<.0001)
  assert.equal(v.spread,0)
 }
})
