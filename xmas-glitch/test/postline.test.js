import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {TRACK,WIDTH,LENGTH,TERMINUS,CLEARANCE} from '../src/adventure/postline.js'
import {RADIUS,HEIGHT} from '../src/adventure/space.js'
import {paths,visitors} from '../src/world/footpaths.js'

function time(g,seconds,fn=()=>{},hz=60){
 for(let j=0;j<Math.round(seconds*hz);j++){
  g.advance(1/hz,fn(j/hz)||{})
  const {x,y,z,world,space}=g
  const collision=space.block(g,x,y,z,g.crouch?.85:HEIGHT,world)
  assert.ok(!collision,[x,y,z,world,collision?.kind,g.tram.x].join(', '))
 }
}

test('both mailcars fit the street and the approaches to both platforms',()=>{
 const g=new Adventure()
 for(const w of [0,1])for(let i=0;i<200;i++){
  const x=-TERMINUS+2*TERMINUS*i/199
  for(const o of g.space.near(x,TRACK,LENGTH*.5,WIDTH*.5+.11)){
   if(o.kind==='tram'||!o.collide||o.top<=(w?CLEARANCE:0)||o.y>(w?4.476:3.41))continue
   if(o.realm!==w&&o.realm!==2)continue
   assert.fail(o.kind+' at '+o.x+', '+o.z)
  }
 }
 for(const w of [0,1])for(let sign of [-1,1]){
  const z=TRACK+1.743
  assert.equal(g.space.block(g,sign*TERMINUS,0,z,HEIGHT,w),null)
 }
})
test('passengers keep their walking loops clear of the tracks',()=>{
 for(const {curve} of paths)for(let i=0;i<360;i++){
  const p=curve.getPointAt(i/360)
  assert.ok(Math.abs(p.z-TRACK)>WIDTH*.5+.391)
 }
 for(const [z]of visitors)assert.ok(Math.abs(z-TRACK)>WIDTH*.5+.415)
})
test('the winter driver stops, switching frees the rails, shifting back requires headroom',()=>{
 const g=new Adventure()
 Object.assign(g,{x:0,y:0,z:TRACK})
 time(g,10)
 const t=g.tram
 assert.ok(t.blocked>0&&t.x< -LENGTH*.5-RADIUS&&t.x> -4.101)
 time(g,2,()=>({shift:true}))
 assert.equal(g.world,1)
 assert.ok(Math.abs(t.x)<1.321)
 assert.equal(g.space.tram[1].y,CLEARANCE)
 assert.equal(g.space.tram[0].x,t.x)
 time(g,.5,()=>({shift:true}))
 assert.equal(g.world,1)
 time(g,1.5)
 g.advance(1/60,{shift:true})
 assert.equal(g.world,0)
})
test('the cross-town service brakes at both ends, and ground contact stays stable',()=>{
 const g=new Adventure(),stops=[]
 time(g,60,()=>{
  const t=g.tram
  assert.ok(t.door>=0&&t.door<=1&&t.speed>=0&&Math.abs(t.x)<=TERMINUS+.0001)
  if(t.dock){
   assert.equal(t.speed,0)
   if(t.dock!==stops.at(-1))stops.push(t.dock)
  }
 },90)
 assert.deepEqual(stops.slice(0,4),[-1,1,-1,1])
})
for(const hz of [30,60,120])test('the crossing never places a player inside the vehicle at '+hz+' Hz',()=>{
 for(let j=0;j<18;j++){
  const g=new Adventure()
  Object.assign(g,{x:(j%3-1)*1.28,y:0,z:TRACK+5.1})
  time(g,4.5+.191*j)
  time(g,3,t=>({x:.024,z:-1,run:true,jump:t<.115&&j%2===0}),hz)
 }
})
