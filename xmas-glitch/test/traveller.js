import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'

export function journey({assist=false,choose=0,reverse=false,letters=false,hz=60,recordInput=null}={}){
 const g=new Adventure({assist})
 const dt=1/hz,record=[]
 const pos=()=>[g.x,g.y,g.z,g.world,g.nearby?.id].map(v=>v?.toFixed?.(2)??v).join(',')
 const step=(input={})=>{
  g.advance(dt,input)
  recordInput?.(input,g)
  g.events.length=0
 }
 const wait=n=>{for(let i=0;i<Math.round(n*hz);i++)step()}
 const action=k=>{step({[k]:true});if(hz>120)step()}
 const talk=(key,pick=0)=>{
  record.push([key,pos()])
  assert.equal(g.nearby?.id,key,'expected '+key+' at '+pos())
  action('action')
  for(let j=0;j<16&&g.dialogue;j++){wait(.07);g.next(pick);recordInput?.({next:pick},g)}
  wait(.1)
 }
 const swap=()=>{
  if(g.cooldown>0)wait(g.cooldown+.025)
  const w=g.world
  action('shift');assert.equal(g.world,1-w,'phase blocked at '+pos())
 }
 const walk=(x,z,run=false)=>{
  let limit=hz*(2+Math.hypot(x-g.x,z-g.z)/(run?4:2))
  while(limit-->0){
   const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz)
   if(d<.13)break
   const k=Math.max(.115,Math.min(1,d/(run?1.24:.73)))
   step({x:k*dx/d,z:k*dz/d,run})
  }
  wait(.12)
  assert.ok(limit>0,'blocked at '+pos()+' en route to '+[x,z])
 }
 const go=(...points)=>points.forEach(o=>walk(...o))
 const shop=()=>{
  go([-1,4.46],[-8.87,4.46],[-10.43,3.49],[-10.41,-6],[-16.88,-6],[-16.88,-7.62])
  talk('ledger')
  go([-16.88,-6],[-21,-6])
  talk('chime1');swap();walk(-21,-8.76)
  talk('chime2');swap();walk(-21,-3.27)
  talk('chime0');assert.ok(g.flags.spring)
  go([-21,-6],[-10.32,-6],[-10.29,4.41],[0,4.45])
 }
 const post=()=>{
  go([8.2,4.41],[9.85,4.44],[9.86,-5],[17.57,-5],[17.57,-5.86])
  talk('rook');swap();go([17.58,-5],[22.58,-5]);swap()
  talk('safe',1)
  assert.ok(g.flags.stamp);swap()
  go([18.97,-5],[9.84,-5],[9.85,4.63],[0,4.35]);swap()
 }
 walk(2.4,9.43);talk('phone');swap();walk(-1.41,4.02)
 talk('nell',choose%2)
 swap()
 if(letters){
  go([0,10],[0,22.01],[-3,23.37]);talk('river')
  go([0,23],[0,18.19],[-19.99,18.21]);talk('court')
  go([0,18.16],[9.92,5.2],[9.96,-12.54],[14.36,-12.714],[15.26,-12.69],[21.314,-12.61])
  swap();talk('yard');swap()
  go([15.26,-12.47],[14.36,-12.714],[9.96,-12.54],[9.92,5.2],[0,4.39])
 }
 if(reverse){post();shop()}else{shop();post()}
 assert.equal(g.fragments,3)
 walk(0,-22.81,true)
 talk('gate');assert.ok(g.flags.gate)
 walk(0,-45.81,true)
 assert.equal(g.y,6)
 // Cross by the western snow roof, then return to the outer roof in Glitch.
 go([-6.38,-45.91,true],[-6.38,-58.86,true])
 swap()
 walk(-6.32,-70.61,true)
 walk(.07,-70.66,true);swap()
 for(let j=0;j<hz*.443;j++)step({z:-1,run:true})
 assert.ok(g.z> -74.22&&g.z< -71,'launch at '+pos())
 step({jump:true,z:-1,run:true})
 for(let j=0;j<hz*1.1;j++)step({shift:j===Math.round(.178*hz),z:-1,run:true})
 wait(.24)
 assert.ok(g.aboard,'missed at '+pos())
 walk(.66,-85.63);talk('reader');wait(13.77)
 assert.ok(g.aboard);swap();wait(.25);assert.ok(g.flags.arrived)
 walk(-5.06,-226.37,true);talk('porter')
 go([0,-231,true],[0,-278,true],[-4.91,-282])
 assert.equal(g.plate,0);swap();walk(4.91,-282,true);wait(.42);assert.ok(g.flags.harmony)
 go([0,-282],[0,-292.33,true]);talk('box')
 go([2,-292.38],[2,-300.35],[0,-307.6,true])
 for(const [x,z]of [[-7,-313],[7,-313],[0,-325]]){
  if(g.boss.realm!==g.world)swap()
  walk(x,z,true)
  for(let i=0;i<4*hz&&!g.boss.lock;i++)step()
  assert.ok(g.boss.inCircle,'missed resonance at '+pos())
  swap();wait(g.assist?3.68:2.21)
 }
 assert.ok(g.flags.silence)
 walk(0,-325.19)
 go([2.33,-325.2],[2.41,-329.74],[0,-329.74])
 talk('end',choose);wait(6.25)
 assert.ok(g.ending);assert.equal(g.falls,0)
 assert.equal(g.fragments,5)
 return {g,record}
}
