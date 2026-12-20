import {test} from 'node:test'
import assert from 'node:assert/strict'
import {curb,buildPlan,rooms,START,RAIL_START,RAIL_END,syncTrain,RIDE} from '../src/adventure/plan.js'
import {move,newBody,STEP_TIME} from '../src/adventure/motion.js'
import {HEIGHT,RADIUS,Space} from '../src/adventure/space.js'
const p=buildPlan()
function walk(target,waypoints,w=0,flags={gate:true,choir:true}){
 const a={...target,ground:true,vy:0,world:w,flags}
 for(let [x,z,y]of waypoints){
  const dx=x-a.x,dz=z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.035))
  for(let j=0;j<n;j++){
   const hit=p.move(a,a,dx/n,-.002,dz/n)
   const at=[a.x,a.y,a.z].map(x=>x.toFixed(2))
   assert.ok(!hit,'blocked by '+hit?.kind+' at '+at+' going to '+[x,z])
   assert.ok(a.ground,'lost footing at '+at)
   assert.ok(!p.block(a,a.x,a.y,a.z),'inside collider at '+at)
  }
  assert.ok(Math.hypot(x-a.x,z-a.z)<.01)
  if(y!=null)assert.ok(Math.abs(a.y-y)<.01,'expected '+y+' got '+a.y)
 }
 return a
}
test('phone, bench, river, gate and each shop are accessible and reversible',()=>{
 for(let w of [0,1]){
  walk(START,[[2.42,9.5],[-2.35,3.33],[0,3.75],[0,22],[3.2,24.5],[0,20],[0,-23],[0,15]],w)
  for(const {z,side}of rooms){
   walk(START,[[0,4.55],[9.51*side,4.55],[9.56*side,z],[19.88*side,z,.089],[10.39*side,z,curb],[10.39*side,4.55],[0,4.55],[0,15]],w)
  }
 }
})
test('rolled kerb reaches the pavement without jumping and drops back to the road at the crossing',()=>{
 for(const side of [-1,1])for(let w of [0,1]){
  walk({x:side*4,y:0,z:11},[[side*7.25,11,curb],[side*7.25,4.76,curb],[side*5.11,4.76,0],[side*5.11,1,0],[side*9,1,0]],w)
 }
})
test('service and main stair can both be climbed and descended without a jump',()=>{
 for(const x of [0,9]){
  const route=[[0,-28.58],[x,-28.58],[x,-45,6],[x,-28.58],[0,-28.58],[0,-21.58,0]]
  walk({x:0,y:0,z:-21.58},route)
 }
})
test('doors, walls, body clearance and ceiling are measured, including a planted obstruction',()=>{
 const a={world:0,flags:{}}
 assert.equal(p.block(a,0,0,-24.51)?.kind,'gate')
 assert.ok(p.cast(a,0,1,-22,0,1,-29)<.5)
 a.flags.gate=true
 assert.equal(p.cast(a,0,1,-22,0,1,-29),1)
 assert.equal(p.block(a,21.2,.09,-5,HEIGHT,0)?.kind,'shutter')
 assert.equal(p.block(a,21.2,.09,-5,HEIGHT,1),null)
 const trial=new Space()
 trial.box('lowLintel',0,HEIGHT-.02,0,3,.21,.5)
 assert.equal(trial.block(a,0,0,0).kind,'lowLintel')
 assert.equal(trial.block(a,0,0,0,.85),null)
})
test('separate upper crossings are continuous, and the roof disappears on the other side',()=>{
 const a={x:0,y:6,z:-46}
 for(let w of [0,1]){
  const x=w?6.19:-6.19
  walk(a,[[x,-46],[x,-57.34],[2.5*Math.sign(x),-57.34],[0,-59]],w)
  assert.equal(p.support({flags:{}},x,6,-53,1-w),null)
 }
})
test('all train cars track the real deck and dock on the warm platform',()=>{
 const g={flags:{},world:1}
 const a=p.moving[0]
 assert.equal(a.z,RAIL_START)
 for(let k=0;k<=120;k++){
  syncTrain(p,k*RIDE/120)
  assert.equal(p.support(g,a.x-1.7,a.top,a.z,1,RADIUS)?.kind,'car')
  assert.equal(p.block(g,a.x-1.7,a.top,a.z),null)
 }
 assert.equal(a.z,RAIL_END)
 assert.equal(p.support(g,0,6,a.z,0).kind,'concourse')
})
test('the connected hall and arena support full camera reversals',()=>{
 walk({x:0,y:6,z:-218},[[0,-246],[0,-278],[-4.9,-282],[0,-282],[0,-292],[2.1,-293],[2.1,-299.2],[0,-306],[0,-318]])
})

test('each parked vehicle can be climbed from its bonnet in either reality',()=>{
 const list=p.parts.filter(o=>o.kind==='coach')
 assert.equal(list.length,3)
 for(const o of list)for(const world of [0,1]){
  const g={...newBody(o.x+3.182*o.s,0,o.z+3.182*o.c),world,space:p,emit(){},flags:{}}
  let hood=false,roof=false,landing=false
  for(let step=0;step<430;step++){
   const jump=g.ground&&(step===0||g.floor?.kind==='coach'&&!roof||g.floor?.kind==='coachRoof'&&g.y<2.22&&o.x>0&&!world)
   move(g,g,{jump,x:-o.s,z:-o.c},STEP_TIME)
   if(!g.ground)continue
   if(g.floor?.kind==='coach')hood=true
   if(g.floor?.kind==='coachRoof'&&hood)roof=true
   if(g.floor?.kind==='street'&&roof){landing=true;break}
  }
  assert.ok(hood&&roof&&landing,'coach '+o.x+' world '+world+' stages '+[hood,roof,landing])
 }
})

test('clock shoulders collide and the camera can clear the lowest boughs',()=>{
 const g={world:0,flags:{}}
 for(const side of [-1,1]){
  assert.equal(p.block(g,side*4.16,0,-22.77)?.kind,'footing')
  assert.equal(p.block(g,side*5.835,0,-23.254)?.kind,'sills')
  assert.equal(p.block(g,side*4.16,0,-21.91),null)
  const x=side*8.784
  assert.ok(p.cast(g,x,1.38,-22.77,x,1.42,-18.81,.156)<.5)
  assert.equal(p.cast(g,x,1.38,-22.77,x,1.42,-18.81,.156,1),1)
  assert.equal(p.cast(g,x,1.38,-20.82,x,1.44,-18.6,.162,0),1)
 }
})
