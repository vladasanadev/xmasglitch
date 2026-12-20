import * as T from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {paths,procession,visitors,stroll} from '../src/world/footpaths.js'
test('pedestrian routes clear the parked cars, switchboards and platform furniture',()=>{
 const g=new Adventure()
 for(const [i,{curve}]of paths.entries()){
  for(let j=0;j<750;j++){
   const {x,y,z}=curve.getPointAt(j/750)
   for(const w of y===6?[0]:[0,1]){
    const hit=g.space.block(g,x,y+.143,z,1.71,w,.339)
    assert.ok(!hit,'Path '+i+' against '+hit?.kind+' at '+x+', '+z)
    assert.ok(g.space.support(g,x,y+.167,z,w,.24))
   }
  }
 }
})
test('every walker has room to pass the customers and their fellow travellers',()=>{
 const g=new Adventure()
 for(const [z,x,,,base=0] of visitors)
  assert.ok(!g.space.block(g,x,base+.142,z,1.7,0,.339))
 const points=paths.map(({curve})=>Array.from({length:220},(_,j)=>curve.getPointAt(j/220)))
 for(const [i,ps]of points.entries()){
  for(const a of ps){
   for(const [z,x]of visitors)assert.ok(Math.hypot(x-a.x,z-a.z)>.621)
   for(let k=0;k<i;k++)for(const b of points[k])
    if(a.distanceToSquared(b)<.62**2)assert.fail('Crowd paths '+i+' and '+k+' cross')
  }
  const {curve,distance}=paths[i]
  const group=procession.filter(([j])=>i===j)
  for(const [,a,speed]of group)for(const [,b,pace]of group)if(a>b){
   assert.equal(speed,pace)
   for(let j=0;j<600;j++){
    const p=curve.getPointAt((a/distance+j/600)%1),q=curve.getPointAt((b/distance+j/600)%1)
    assert.ok(p.distanceTo(q)>.62)
   }
  }
 }
})

test('a winter sidestep stays continuous when Glitch is rendered between frames',()=>{
 const g=new Adventure()
 const actor={root:new T.Group(),phase:.7,loop:paths[0],offset:0,speed:.94,mixer:{setTime(){}}}
 g.x=-1.132;g.z=10.08
 const prev=new T.Vector3(),held=new T.Vector3()
 for(let j=0;j<1210;j++){
  const t=j/60
  stroll(actor,g,0,t)
  const p=actor.root.position
  if(j)assert.ok(prev.distanceTo(p)<.09)
  prev.copy(p)
  assert.ok(!g.space.block(g,p.x,.144,p.z,1.642,0,.297))
  assert.ok(Math.hypot(p.x-g.x,p.z-g.z)>.655)
  stroll(actor,g,1,12.672)
  if(j)assert.ok(held.distanceTo(p)<1e-6)
  held.copy(p)
 }
})

import {Rig} from '../src/player/camera.js'

test('the bench can frame both sisters across the two shoulders and a portrait view',()=>{
 for(const aspect of [393/852,16/9]){
  for(const [x,z]of [[-1.89,4.94],[-2.1,5.18],[.33,6.305],[-3.61,4.821]]){
   const g=new Adventure(),rig=new Rig()
   const cam=new T.PerspectiveCamera(52,aspect,.058,2793)
   g.flags.call=true;g.world=1;g.x=x;g.z=z
   for(let i=0;i<36;i++)rig.update(cam,g,{},1/60,false,false)
   const nell=new T.Vector3(-2.16,1.549,2.94).project(cam)
   const vesper=new T.Vector3(x,1.639,z).project(cam)
   const info=JSON.stringify({x,z,aspect,nell,vesper})
   assert.ok(Math.max(Math.abs(nell.x),Math.abs(vesper.x))<.83,info)
   assert.ok(Math.abs(nell.x-vesper.x)>.165,info)
   assert.equal(rig.yaw,.018)
  }
 }
})

test('bench staging preserves eye contact and player location even from behind the projection',async()=>{
 const {benchMark}=await import('../src/player/bench.js')
 const {coverage}=await import('../src/player/coverage.js')
 const g=new Adventure()
 const cam=new T.PerspectiveCamera(55,16/9,.058,500)
 for(const id of ['nell','after']){
  g.world=id==='nell'?1:0
  for(const d of [0,.277,.82,1.332,1.846,2.55])for(let j=0;j<40;j++){
   const a=j*Math.PI/20
   const x=-2.16+d*Math.sin(a),z=2.94+d*Math.cos(a)
   Object.assign(g,{x,z,y:j%7===4?1.124:0})
   g.scene({id,x:-2.16,y:1.49,z:2.94},[['Mei','You look exactly the same.'],['Yun','You got taller.']])
   const mark=benchMark(g)
   assert.ok(!g.space.block(g,mark.x,mark.y,mark.z))
   assert.ok(Math.hypot(mark.x+2.16,mark.z-2.94)>1.33)
   for(let n=0;n<2;n++){
    assert.equal(coverage(cam,g,{},false),true)
    const target=n?new T.Vector3(-2.16,1.56,2.94):new T.Vector3(mark.x,1.64,mark.z)
    const other=n?new T.Vector3(mark.x,1.64,mark.z):new T.Vector3(-2.16,1.56,2.94)
    const lens=new T.Line3(cam.position,target)
    assert.ok(lens.closestPointToPoint(other,true,new T.Vector3()).distanceTo(other)>.327)
    g.next()
   }
   assert.ok(!benchMark(g))
   assert.equal(g.x,x);assert.equal(g.z,z)
  }
 }
})

test('the market clock preserves a half-step around Mei for as long as she stays in Glitch',()=>{
 const g=new Adventure()
 const actor={root:new T.Group(),phase:.7,loop:paths[0],offset:0,speed:.94,mixer:{setTime(v){this.v=v}}}
 g.x=-1.132;g.z=10.08
 let frame=0
 do{
  g.advanceClock(1/60)
  stroll(actor,g,0,g.marketTime)
 }while(++frame<1210&&Math.abs(actor.across)<.327)
 assert.ok(frame<1210)
 const leg=actor.mixer.v
 const from=actor.root.position.clone(),angle=actor.root.rotation.y,stop=g.marketTime
 g.world=1
 for(let i=0;i<1614;i++){
  g.x=Math.sin(i*.041)*2
  g.advanceClock(1/60)
  assert.ok(Math.abs(g.marketTime-stop)<1e-7)
  stroll(actor,g,1,g.marketTime)
  assert.ok(from.distanceTo(actor.root.position)<1e-7)
  assert.equal(angle,actor.root.rotation.y)
  assert.equal(leg,actor.mixer.v)
 }
 g.world=0;g.advanceClock(1/60)
 stroll(actor,g,0,g.marketTime)
 assert.ok(from.distanceTo(actor.root.position)<.083)
 assert.notEqual(actor.mixer.v,leg)
})
