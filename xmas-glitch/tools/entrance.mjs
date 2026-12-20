// Measure focus and the angle between each optical axis and the lens in
// a live title shot. Save the same instants in both versions of the city.
import {test} from './browser.mjs'
const times=process.env.AT?.split(',').map(Number)??[.51,2.33,6.82,9.51]
const setup=JSON.parse(process.env.METER||'null')
const phone=!!process.env.TOUCH
const worlds=process.env.REALMS?.split(',').map(Number)??[0,1]
await test(async(p,save)=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:55000})
 await p.evaluate(()=>window.review.freeze())
 for(const world of worlds)for(const [i,age] of times.entries()){
  const measures=await p.evaluate(async ({world,age,setup})=>{
   if(setup){
    const {openingLights}=await import('/src/render/portrait.js')
    Object.assign(openingLights[world],setup)
   }
   const {game:g,view:v}=window.review
   Object.assign(g,{age,world})
   v.phase=1;v.lastWorld=world
   for(let j=0;j<9;j++){
    v.draw(g,.016,true)
    await new Promise(requestAnimationFrame)
   }
   const c=v.camera,H=v.cast.hero.body.mouth
   const eyes=H.eyes.map(e=>{
    const x=e.getWorldPosition(c.position.clone())
    const a=c.position.clone().sub(x).normalize()
    const ray=e.getWorldDirection(x.clone())
    const error=a.angleTo(ray)*180/Math.PI
    const eyeZ=-x.clone().applyMatrix4(c.matrixWorldInverse).z
    const defocus=(eyeZ-.015-v.lens.focusDepth)*1e3
    const center=x.project(c)
    const to=H.node.worldToLocal(c.position.clone()).sub(e.position)
    return [error,defocus,center.x,center.y,Math.atan2(to.x,to.z),Math.atan2(-to.y,Math.hypot(to.x,to.z))].map(n=>+n.toFixed(3))
   })
   return eyes.map(e=>e.join(' ')).join(' / ')
  },{world,age,setup:setup?.[i]})
  if(world===worlds[0])console.log('at',age,measures)
  await save((process.env.PREFIX||'opening-')+world+'-'+i)
 }
},{touch:phone,width:phone?393:1440,height:phone?852:810})
