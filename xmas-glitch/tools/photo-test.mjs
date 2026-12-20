import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
await test(async(p,save)=>{
 const prefix=process.env.PREFIX||'photo-'
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await begin(p)
 await p.waitForTimeout(815)
 const camera=()=>p.evaluate(()=>{
  const {view:v}=window.review
  return [v.rig.yaw,v.rig.pitch,v.cast.hero.root.visible]
 })
 const drag=async()=>{
  await p.mouse.move(778,319)
  await p.mouse.down()
  await p.mouse.move(853,392,{steps:12})
  await p.mouse.up()
 }
 await drag()
 const before=await camera()
 await p.keyboard.press('p')
 const hide=p.locator('[name="hideHero"]')
 await hide.check()
 await p.waitForTimeout(317)
 assert.equal((await camera())[2],false)
 await save(prefix+'panel')
 await p.locator('[data-command="cameraReset"]').click()
 assert.equal(await hide.isChecked(),false)
 await hide.check()
 await p.keyboard.press('h')
 await p.waitForTimeout(220)
 await save(prefix+'square')
 const download=p.waitForEvent('download',{timeout:8000})
 await p.keyboard.press('v')
 const shot=await download
 assert.ok(shot.suggestedFilename().startsWith('Shenzhen-christmas'))
 const file=await shot.createReadStream()
 let count=0
 for await(const bytes of file)count+=bytes.length
 assert.ok(count>38000)
 await p.keyboard.press('Escape')
 await p.waitForTimeout(254)
 assert.deepEqual(await camera(),before)
 console.log('Returned to starting camera, Mei visible, JPEG bytes',count)
})
