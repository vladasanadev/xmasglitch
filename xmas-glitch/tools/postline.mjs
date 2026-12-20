import {test,begin,tmp} from './browser.mjs'
import {observeMix,pcm} from './listen.mjs'
import {PLATFORM_Z} from '../src/adventure/lastpost.js'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const touch=!!process.env.TOUCH,origin=process.env.EAST?1:-1
await test(async(p,save)=>{
 const snap=label=>save((process.env.PREFIX||'mail-')+label)
 const act=async(shift=false)=>touch?p.locator(shift?'#world':'#prompt').tap():p.keyboard.press(shift?'e':'f')
 const at=async(t,tag)=>{
  await p.waitForFunction(until=>window.review.game.rider?.time>=until, t,{timeout:17000})
  if(tag)await snap(tag)
 }
 await p.locator('#start').waitFor({timeout:52000})
 await begin(p)
 await p.evaluate(async([s,reduced])=>{
  const {game:g,app,view:v}=window.review
  const {stops,PLATFORM_Z}=await import('/src/adventure/lastpost.js')
  app.prefs.reduced=reduced
  const site=stops[s>0?1:0]
  Object.assign(g,{x:site.x,z:PLATFORM_Z,y:0,heading:0})
  v.rig.reset()
  v.rig.yaw=Math.PI
 },[origin,!!process.env.REDUCED])
 const prompt=p.locator('#prompt')
 await prompt.waitFor({state:'visible',timeout:11000})
 assert.match(await prompt.textContent(),/No. 7/)
 await snap('stop')
 await act()
 await at(.52,'punch')
 await at(2.02,'window')
 await at(4.63,'approach')
 await act(true)
 await at(5.12,'lift')
 await at(6.28,'roof')
 await at(8.16,'signal')
 assert.equal(await p.evaluate(()=>window.review.game.rider.caught),true)
 await act(true)
 await at(8.47,'fall')
 await at(9.71,'home')
 await at(12.97,'brake')
 await p.waitForFunction(()=>!window.review.game.rider,{},{timeout:9000})
 await p.waitForTimeout(320)
 await snap('arrival')
 const result=await p.evaluate(()=>{
  const g=window.review.game
  return [g.x,g.z,g.flags.recording,g.world,g.shifts,g.fragments,g.falls,g.nearby?.id]
 })
 console.log(result)
 assert.deepEqual(result,[-19.661*origin,PLATFORM_Z,true,0,2,0,0,origin<0?'eastStop':'westStop'])
 assert.ok(await p.evaluate(()=>window.review.app.audio.dialogue.store.has('5-11vowvx')))
 await p.keyboard.press('j')
 const entry=p.locator('#panel details').filter({hasText:'Yun’s recording'})
 await entry.locator('summary').click({timeout:4000})
 await snap('recording')
 const replay=entry.locator('[data-command="record"]')
 if(touch)await replay.tap()
 else await replay.click()
 await p.waitForFunction(()=>window.review.app.audio.dialogue.active?.source,{}, {timeout:9000})
 await p.waitForTimeout(641)
 await snap('replay')
 if(process.env.MIX){
  await p.waitForTimeout(9131)
  await pcm(p,join(tmp,process.env.MIX))
 }
 console.log(touch?'Touch':'Keys','transfer and recording OK')
},{touch,custom:process.env.MIX?observeMix:undefined,width:+(process.env.WIDTH||1440),height:+(process.env.HEIGHT||810)})
