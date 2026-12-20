import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
await test(async(p,shot)=>{
 await begin(p)
 await p.evaluate(()=>{
  const {game:g,app:a}=window.review
  Object.assign(g,{x:-1.46,z:4.11,world:1,started:true,heading:Math.PI})
  g.flags.call=true;g.act();a.drain()
  if(g.dialogue?.anchor.id!=='nell')throw Error('Unexpected anchor '+g.dialogue?.anchor.id)
  const c=a.audio.ctx,measure=c.createAnalyser()
  measure.fftSize=1024
  a.audio.dialogue.output.connect(measure)
  let stats=window.review.qa={jaw:0,round:0,spread:0,consonant:0,volume:0,frames:0,clock:0}
  const samples=new Float32Array(1024)
  function sample(){
   if(!g.dialogue)return
   measure.getFloatTimeDomainData(samples)
   for(const key of ['jaw','spread','round','consonant'])stats[key]=Math.max(stats[key],g.dialogue[key]||0)
   stats.volume=Math.max(stats.volume,...samples)
   stats.frames++
   stats.clock=c.currentTime
   requestAnimationFrame(sample)
  }
  sample()
 })
 const ready=fn=>p.waitForFunction(fn,null,{timeout:12700})
 await ready(()=>window.review.game.dialogue.n===0&&window.review.game.dialogue.jaw>.14)
 await shot('lines-v')
 await ready(()=>window.review.game.dialogue.n===1&&window.review.game.dialogue.jaw>.14)
 await shot('lines-n')
 await p.keyboard.press('Escape')
 const before=await p.evaluate(()=>window.review.app.audio.dialogue.active.offset)
 await p.waitForTimeout(411)
 const during=await p.evaluate(()=>window.review.app.audio.dialogue.active.offset)
 assert.equal(before,during)
 await p.keyboard.press('Escape')
 await ready(()=>window.review.game.dialogue?.n===2)
 await p.keyboard.press('f');await p.keyboard.press('f')
 await ready(()=>window.review.game.dialogue?.n===3)
 await p.keyboard.press('1')
 await ready(()=>window.review.game.dialogue?.n===0)
 await p.keyboard.press('f')
 await p.keyboard.press('f')
 const result=await p.evaluate(()=>({...window.review.qa,text:window.review.game.dialogue?.lines[window.review.game.dialogue.n][1],speaking:!!window.review.app.audio.dialogue.active}))
 console.log(result)
 assert.ok(result.round>.09&&result.spread>.08&&result.consonant>.055)
 assert.ok(result.volume>.03&&result.jaw>.24&&result.frames>30)
},{width:1280,height:720})