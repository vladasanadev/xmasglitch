import {observeMix,pcm} from './listen.mjs'
import {join} from 'node:path'
import {test,begin,tmp} from './browser.mjs'
import assert from 'node:assert/strict'

const touch=!!process.env.TOUCH
await test(async(p,save)=>{
 const shot=label=>save((process.env.PREFIX||'musicbox-')+label)
 const button=act=>p.locator('#answers button[data-command="'+act+'"]')
 const act=async(shift=false)=>touch?button(shift?'shift':'act').tap():p.keyboard.press(shift?'e':'f')
 const at=async(beat,time)=>{
  await p.waitForFunction(([id,t])=>{
   const d=window.review.game.dialogue
   return d?.globe===id&&d.time>=t
  },[beat,time],{timeout:12000})
  const box=await p.locator('#speech').boundingBox()
  assert.ok(box.width>40&&box.x>=-.01&&box.y>0&&box.y+box.height<=p.viewportSize().height)
 }
 await p.locator('#start').waitFor({timeout:52000})
 await begin(p)
 await p.evaluate(reduced=>{
  const {game:g,app,view:v}=window.review
  app.prefs.reduced=reduced
  Object.assign(g,{x:-5.12,z:-1.481,y:0,heading:Math.PI})
  v.rig.reset()
 },!!process.env.REDUCED)
 const prompt=p.locator('#prompt')
 await prompt.waitFor({state:'visible',timeout:9000})
 assert.match(await prompt.textContent(),/tag/i)
 if(touch)await prompt.tap()
 else await act()
 await at('tag',1.112);await shot('read')
 await act(true)
 await at('key',.231);await shot('shift')
 await at('key',1.718);await shot('key')
 await act()
 await at('charged',.397);await shot('wind')
 await at('charged',1.476);await act(true)
 await at('music',1.04);await shot('gift')
 await at('music',2.916);await shot('sisters')
 await at('music',6.732);await shot('home')
 if(process.env.MIX){
  await at('music',10.16)
  await pcm(p,join(tmp,process.env.MIX))
 }
 await act()
 await p.locator('#dialogue').waitFor({state:'hidden',timeout:4000})
 const info=await p.evaluate(()=>{
  const g=window.review.game
  return [g.flags.globe,g.world,g.shifts,g.fragments,g.x,g.z]
 })
 assert.deepEqual(info,[true,0,2,0,-5.12,-1.481])
 await p.keyboard.press('j')
 const answer=p.locator('#panel details').filter({hasText:'Two window seats'})
 await answer.locator('summary').click({timeout:4000})
 await shot('diary')
 console.log(touch?'Touch':'Keyboard',info,'unlocked, journal checked')
},{touch,custom:process.env.MIX?observeMix:undefined,width:+(process.env.WIDTH||1440),height:+(process.env.HEIGHT||810)})
