// One continuous shot. Use the application command and test input
// handoff against the normal adventure clock and both title previews.
import assert from 'node:assert/strict'
import {test} from './browser.mjs'
const fps=60
const frames=(process.env.FRAMES||'0,9,16,22,28,33,38,43,48,54,65,77,89,104').split(',').map(Number)
const prefix=process.env.PREFIX||'opening-'
const noHud=!!process.env.CLEAN
await test(async(p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:46000})
 await p.evaluate(clean=>{
  const {app}=window.review
  app.freeze=true
  if(clean)document.getElementById('screen').hidden=true
 },noHud)
 for(const [wi,world] of (process.env.REALMS||'0,1').split(',').map(Number).entries()){
  const opened=await p.evaluate(async ({world,moment})=>{
   const {app,view:v}=window.review
   if(app.screen!=='title')app.command('title')
   const g=app.g
   g.age=moment
   g.world=v.lastWorld=world;v.phase=1
   for(let j=0;j<9;j++){v.draw(g,1/60,true);await new Promise(requestAnimationFrame)}
   app.command('fresh')
   return !!v.rig.opening
  },{world,moment:+process.env.MOMENT||1.981+wi*3.1})
  assert.ok(opened)
  let prev=-1
  for(const frame of frames){
   const stats=await p.evaluate(async({start,stop,dt})=>{
    const {app,game:g,view:v}=window.review
    for(let i=start;i<=stop;i++){
     if(i)g.advance(dt,{})
     app.drain()
     v.draw(g,i?dt:0);app.ui.render()
     await new Promise(requestAnimationFrame)
    }
    const c=v.camera
    return [v.rig.opening?.t,g.age,v.cast.look,v.lens.focusDepth,c.position.z,c.fov,
      v.lens.stage,v.renderer.getContext().getError(),g.world]
   },{start:prev+1,stop:frame,dt:1/fps})
   assert.equal(stats[7],0)
   assert.equal(stats[8],0)
   for(const value of stats.slice(1))assert.ok(Number.isFinite(value))
   if(frame===0)assert.equal(stats[6],1)
   if(frame>=101)assert.equal(stats[0],undefined)
   if(process.env.STATS)console.log(frame,stats.slice(0,7).map(x=>x?.toFixed(3)))
   prev=frame;await shot(prefix+world+'-'+frame)
  }
  console.log('First ring from '+(world?'Glitch':'Christmas')+' passed')
 }
 await p.evaluate(()=>{
  const {app,view:v}=window.review
  app.command('title')
  app.command('fresh')
  const g=app.g
  for(let j=0;j<11;j++){
   g.advance(1/30,{z:-1});app.drain()
   v.draw(g,1/30)
  }
  if(v.rig.opening||g.z>=14.373)throw Error('The opening intercepted movement')
  app.command('title');app.prefs.reduced=true
  app.command('fresh')
  if(v.rig.opening||app.entering>0)throw Error('Reduced motion must start in play')
 })
 console.log('Movement and reduced motion passed')
},{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||810),touch:!!process.env.TOUCH})
