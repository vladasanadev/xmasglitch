import {test,begin} from './browser.mjs'
import {strict as assert} from 'node:assert'
await test(async p=>{
 await begin(p)
 await p.evaluate(()=>{
  const {app,view}=window.review
  const s=app.audio,measure=s.ctx.createAnalyser()
  s.turbine.gain.connect(measure)
  window.review.output=measure
  // Sweep over multiple passes, checking the actual lens position and
  // direction in world space, including each parent's moving transform.
  const patrol=view.cities[1].watchman
  for(let i=0;i<=390;i++){
   patrol.update({age:i*.11})
   for(const {lamp,eye}of patrol.eyes){
    const unit=eye.position.clone().set(0,0,.309)
    const source=eye.localToWorld(unit)
    const dir=eye.getWorldDirection(eye.position.clone())
    if(dir.distanceTo(lamp.beam.dir)>1e-4||source.distanceTo(lamp)>1e-4)throw Error('gimbal mismatch')
    if(dir.y>-.18||source.y<2.6)throw Error('height or beam angle out of range')
   }
  }
 })
 async function volume(time){
  await p.waitForTimeout(time)
  return p.evaluate(()=>{
   const a=window.review.output
   const v=new Float32Array(a.fftSize)
   a.getFloatTimeDomainData(v)
   return Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length)
  })
 }
 const start=await volume(355)
 await p.keyboard.press('e')
 const active=await volume(1200)
 await p.keyboard.press('e')
 const end=await volume(734)
 console.log('782 spot transforms, winter / patrol / winter RMS',start,active,end)
 assert.ok(start<.0001&&active>.0003&&end<.0002)
})
