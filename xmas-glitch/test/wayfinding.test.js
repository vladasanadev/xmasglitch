import assert from 'node:assert/strict'
import test from 'node:test'
import {FlightPlan} from '../src/adventure/wayfinding.js'
import {Adventure} from '../src/adventure/game.js'
import {move,shift} from '../src/adventure/motion.js'
import {sites} from '../src/adventure/story.js'
import {syncGate} from '../src/adventure/plan.js'

function travel(g,goal,run=false,rate=30){
 const path=new FlightPlan(),site=sites[goal]
 let changes=0,lower=0
 g.floor=g.space.support(g,g.x,g.y+.31,g.z)
 g.y=g.floor.top
 for(let n=0;n<rate*28;n++){
  const a=path.update(g,site)
  g.age+=1/rate;g.cooldown=Math.max(0,g.cooldown-1/rate)
  if(!a)continue
  const d=Math.hypot(a.x-g.x,a.z-g.z)
  if(a.end&&d<.325){
   if(!a.shift)return {changes,lower}
   if(!g.cooldown){changes++;shift(g)}
   continue
  }
  if(a.low)lower++
  for(let j=0;j<120/rate;j++)move(g,g,{
   x:(a.x-g.x)/Math.max(.5,d),z:(a.z-g.z)/Math.max(.5,d),slide:a.low&&!j,run
  },1/120)
  assert(g.ground,'Off the edge on the way to '+goal+' at '+g.x+','+g.z)
 }
 assert.fail('Stuck at '+[g.x,g.z]+' on the way to '+goal)
}
function ready(x,z,w=0,y=0){
 const g=new Adventure()
 Object.assign(g,{x,y,z,world:w,age:1})
 g.flags.gate=z<=-21
 g.flags.arrived=z< -200
 syncGate(g)
 return g
}

test('following the wren reaches Yun from either side of the booth',()=>{
 for(const x of [1.92,2.8,3.44,4.217]){
  const g=ready(x,10.39,1)
  g.flags.call=true
  travel(g,'nell')
  assert.equal(g.nearby?.id,'nell')
 }
})
test('the walkable path respects shifts, a shutter, stairs and the gangway',()=>{
 for(const [x,z,w,name,changes,y] of [
  [0,4.48,1,'ledger',0],[0,4.48,1,'rook',1],[16,-6,0,'safe',2],
  [23,-5,0,'rook',2],[22.08,2.19,1,'safe',1],[-20,-5,0,'chime2',1],
  [4.17,26.69,0,'shipbell',0,-.33],[-1.18,36.11,1,'phone',0,-1.75],
  [0,-21,1,'roofs',0],[-6,-225,0,'choir',0,6],[0,-279,1,'left',1,6],
  [0,-307,1,'stone1',0,6]
 ]){
  const g=ready(x,z,w,y)
  const result=travel(g,name)
  assert.equal(result.changes,changes,name)
 }
})
test('paths across broken roofs allow a running turn, slide or switch without falling',()=>{
 for(const x of [-7.62,0,2.3,9.42])for(const w of [0,1])for(const run of [false,true]){
  const g=ready(x,-46,w,6)
  const result=travel(g,'launch',run,run?20:60)
  assert(g.z< -71.79)
  if(!x&&!w)assert(result.lower>0||result.changes>0)
 }
})
