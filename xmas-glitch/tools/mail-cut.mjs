import {test} from './browser.mjs'
import assert from 'node:assert/strict'

await test(async(p,save)=>{
 await p.waitForFunction(()=>window.review?.ready,{},{timeout:54000})
 await p.evaluate(async east=>{
  const {game:g,view:v,freeze}=window.review
  freeze()
  const {stops,PLATFORM_Z}=await import('/src/adventure/lastpost.js')
  const o=stops[east?1:0]
  Object.assign(g,{x:o.x,z:PLATFORM_Z,y:0,world:0,heading:0,started:true})
  v.rig.reset()
  g.act()
  for(let j=0;j<375;j++)g.advance(1/60)
  for(let n=0;n<8;n++)v.draw(g,1/60,false)
 },!!process.env.EAST)
 const prefix=process.env.PREFIX||'window-'
 for(const [index,steps]of [0,1,3,4,4,4,7,30,88,1,3,4,4,4,7,18].entries()){
  const stat=await p.evaluate(async([steps,index])=>{
   const {game:g,view:v}=window.review
   for(let j=0;j<steps;j++){
    g.advance(1/60,{shift:!j&&(index===1||index===9)})
    if(steps<7||j%6===0||j===steps-1)v.draw(g,1/60,false)
   }
   const cam=v.camera
   return [g.rider?.time,v.phase,g.world,g.x,g.y,cam.position.x,cam.position.y,cam.position.z]
  },[steps,index])
  console.log(index,...stat.map(n=>+n.toFixed(3)))
  assert.ok(Math.abs(stat[3]-stat[5])<5)
  assert.ok(stat[2]?stat[6]>4.6:stat[6]<2.41)
  if(!process.env.ONLY||process.env.ONLY.split(',').includes(String(index)))await save(prefix+index)
 }
},{width:+(process.env.WIDTH||1440),height:+(process.env.HEIGHT||810)})
