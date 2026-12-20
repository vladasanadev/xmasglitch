import assert from 'node:assert/strict'
import {test,begin} from './browser.mjs'

await test(async(p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await begin(p)
 await p.waitForTimeout(718)
 const prefix=process.env.PREFIX||'cinema-'
 console.log('Entry',await p.evaluate(()=>window.review.view.renderer.getContext().getError()))
 const modes=['Cinema','Balanced','Performance','Adaptive','Cinema']
 const switchTo=async quality=>{
  const data=await p.evaluate(name=>{
   const {app,view:v}=window.review
   app.preference('quality',name)
   const gl=v.renderer.getContext()
   return [v.lens.samples,v.lens.views.map(t=>t.samples),gl.drawingBufferWidth,gl.drawingBufferHeight]
  },quality)
  const [max,samples]=data
  const wanted=quality==='Cinema'?max:0
  assert.deepEqual(samples,[wanted,wanted])
  return data
 }
 for(const [j,m]of modes.entries()){
  const stats=await switchTo(m)
  if(j===0||j===4)await p.keyboard.press('e')
  await p.waitForTimeout(1373)
  const {valid,world,draws,status}= await p.evaluate(()=>{
   const {view:v,game:g}=window.review
   const gl=v.renderer.getContext()
   const status=[gl.getError(),gl.isContextLost(),v.renderer.info.render.frame,window.review.app.screen,g.age]
   return {valid:status[0]===0&&!status[1],world:g.world,draws:v.renderer.info.render.calls,status}
  })
  console.log(m,stats,valid,world,draws,status)
  assert.ok(valid&&draws>0)
  assert.equal(world,j===4?0:1)
  if(j===0||j===4)await shot(prefix+j)
 }
 for(const [width,height] of [[957,723],[516,937],[1481,738]]){
  await p.keyboard.press('e')
  await p.waitForTimeout(78)
  await p.setViewportSize({width,height})
  await p.waitForTimeout(914)
  const state=await p.evaluate(()=>{
   const {view:v}=window.review
   const gl=v.renderer.getContext()
   return v.lens.views.every(t=>t.depthTexture.image.width===gl.drawingBufferWidth&&
    t.depthTexture.image.height===gl.drawingBufferHeight)&&!gl.isContextLost()&&!gl.getError()
  })
  assert.ok(state,width+' x '+height)
 }
 const scaling=await p.evaluate(async()=>{
  window.review.freeze()
  const {app,view:v,game:g}=window.review
  const gl=v.renderer.getContext(),result=[]
  for(const [q,still] of [['Cinema',false],['Balanced',false],['Balanced',true],['Adaptive',false]]){
   app.preference('quality',q)
   g.world=1-g.world;g.age+=.025
   v.draw(g,.025,false,still)
   await new Promise(requestAnimationFrame)
   const ext=v.lens.u.previousExtent.value
   const target=v.lens.seam.target
   const ok=v.lens.views.every(t=>t.viewport.width===t.width&&t.viewport.height===t.height&&!t.scissorTest&&
    t.width===target.width&&t.height===target.height&&t.texture!==target.texture&&
    target.depthTexture.image.width===t.width&&target.depthTexture.image.height===t.height&&t.depthTexture!==target.depthTexture)
   result.push([q,still,ext.x,ext.y,ok,gl.getError(),v.lens.views[0].samples])
  }
  return result
 })
 for(const [q,still,x,y,ok,error,samples] of scaling){
  assert.ok(ok&&error===0&&Math.abs(x-y)<.002,q)
  if(still||samples)assert.equal(x,1)
  else assert.ok(x>=.669&&x<1,q)
 }
 console.log('Depth attachments follow both realities through adaptive resolution and viewport changes')
},{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||810),touch:!!process.env.TOUCH})
