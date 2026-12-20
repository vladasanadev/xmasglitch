// Public-build check. Only visible labels and ordinary input are used.
import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
const prefix=process.env.PREFIX||'starling-'
await test(async(p,save)=>{
 const shot=id=>save(prefix+id)
 const hold=async(key,ms)=>{
  await p.keyboard.down(key)
  try{await p.waitForTimeout(ms)}finally{await p.keyboard.up(key)}
  await p.waitForTimeout(160)
 }
 const seek=async(key,selector,text,max=5900)=>{
  await p.keyboard.down(key)
  try{await p.locator(selector).filter({hasText:text}).waitFor({state:'visible',timeout:max})}
  catch(e){await shot('stop');throw e}
  finally{await p.keyboard.up(key)}
 }
 await p.locator('#start').waitFor({timeout:44000})
 await begin(p);await p.waitForTimeout(796)
 await p.mouse.move(263,329);await p.mouse.down()
 await p.mouse.move(950,334,{steps:7});await p.mouse.up()
 await hold('KeyA',1345)
 await seek('KeyW','#location','Night ferry')
 await hold('KeyW',1532)
 await shot('pier')
 await hold('KeyD',1834)
 await seek('KeyW','#prompt','Ring three times',3961)
 await p.waitForTimeout(286)
 await shot('bell')
 await p.keyboard.press('f')
 await p.locator('#prompt').filter({hasText:'Switch to Glitch'}).waitFor({timeout:2700})
 await p.keyboard.press('e')
 await p.locator('#prompt').filter({hasText:'Answer with a long ring'}).waitFor({timeout:2700})
 await p.waitForTimeout(1016);await p.keyboard.press('f')
 await p.locator('#hud').waitFor({state:'hidden',timeout:2800})
 await p.waitForTimeout(2681)
 await shot('paper')
 await p.keyboard.press('f');await p.waitForTimeout(418)
 const hint=await p.locator('#prompt').innerText()
 assert.ok(hint.toLowerCase().includes('reply'),hint)
 console.log('Arrived on the Starling',hint)
},{build:true})
