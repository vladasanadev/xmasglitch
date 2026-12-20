// Live dialogue at the bench, with streamed performances, a keyboard
// choice and a check that repeated advance inputs cannot commit a branch.
import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
const prefix=process.env.PREFIX||'sisters-'
const small=!!process.env.TOUCH
await test(async(p,save)=>{
 await p.locator('#start').waitFor({timeout:45000})
 await begin(p)
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:15000})
 const press=key=>p.keyboard.press(key)
 await p.evaluate(input=>{
  const {app:a,game:g,view:v}=window.review
  a.prefs.autoplay=false;a.prefs.reduced=input.reduced
  g.flags.call=true
  Object.assign(g,{x:input.x,y:0,z:input.z,world:1,heading:-2.5})
  v.lastWorld=1;v.phase=1
  v.rig.reset();v.cast.look=g.heading
  a.audio.shift(1)
 },{x:+(process.env.X||-1.46),z:+(process.env.Z||4.11),reduced:!!process.env.REDUCED})
 await wait(()=>window.review.game.nearby?.id==='nell')
 await press('f')
 const shot=async (id,at)=>{
  await wait(t=>window.review.game.dialogue?.time>=t,at)
  await save(prefix+id)
  const data=await p.evaluate(()=>{
   const {game:g,view:v}=window.review,d=g.dialogue
   const actor=d.lines[d.n][0]==='Yun'?v.cast.nell:v.cast.hero
   const eyes=actor.body.mouth.eyes,eye=eyes[0]
   const q=eye.position.clone()
   const z=-eye.getWorldPosition(q).applyMatrix4(v.camera.matrixWorldInverse).z
   const width=document.querySelector('#speech').getBoundingClientRect().width
   const xy=q.applyMatrix4(v.camera.projectionMatrix).toArray()
   const clock=v.cast.clock.localToWorld(q.set(0,0,35)).project(v.camera).toArray()
   const aim=[v.cast.hero,v.cast.nell].map((subject,i,actors)=>{
    const eyes=subject.body.mouth.eyes,match=actors[1-i].body.mouth.eyes
    const pos=o=>o.getWorldPosition(q.clone())
    const target=pos(match[0]).lerp(pos(match[1]),.5)
    const start=pos(eyes[0]).lerp(pos(eyes[1]),.5)
    const dir=eyes[0].getWorldDirection(q.clone()).lerp(eyes[1].getWorldDirection(q.clone()),.5).normalize()
    const crystal=v.cast.clock.localToWorld(q.clone().set(0,0,35)).sub(start).normalize()
    const wanted=target.sub(start).normalize()
    return [Math.round(dir.angleTo(wanted)*57.296),Math.round((dir.y-wanted.y)*57.296),Math.round(wanted.clone().cross(dir).y*57.296),Math.round(dir.angleTo(crystal)*57.296)]
   })
   return {xy,width,clock,focus:v.lens.focusDepth,z,t:d.spokenAt??-1,aim}
  })
  if(process.env.GAZE)console.log(id,data.aim.map(v=>v.join(',')).join(' / '))
  if(['shock','same','taller','cycles','resolve'].includes(id))
   assert(data.aim.every(angles=>angles[0]<9),'Lost eye contact in '+id+' '+JSON.stringify(data.aim))
  if(id==='hand'&&!process.env.REDUCED){
   assert(Math.abs(data.clock[0])<.61&&Math.abs(data.clock[1])<.53,JSON.stringify(data.clock))
  }else{
   const [x,y]=data.xy
   assert(Math.abs(x)<.88&&y>-.33&&y<.71,JSON.stringify({id,data}))
   assert(Math.abs(data.z-data.focus)<.084,JSON.stringify({id,data}))
  }
  assert(data.t>=0,'Unvoiced line '+id)
 }
 await shot('shock',.521)
 await shot('same',1.261)
 await press('f');await shot('taller',.944)
 await press('f');await shot('river',2.396)
 await press('f');await shot('cycles',.462)
 for(const k of ['f','f','Space','f'])await press(k)
 assert.equal(await p.locator('#answers .option').count(),2)
 await press('Enter')
 await wait(()=>window.review.game.dialogue?.lines[0][1].startsWith('Tonight'))
 await shot('count',.386)
 await press('f');await shot('resolve',.871)
 await press('f');await shot('together',.748)
 await press('f');await shot('lost',1.146)
 await press('f');await shot('hand',1.094)
 await shot('listen',2.132)
 await press('f');await wait(()=>window.review.game.flags.nell&&!window.review.game.dialogue)
 const place=await p.evaluate(()=>[window.review.game.x,window.review.game.z])
 assert.deepEqual(place,[+(process.env.X||-1.46),+(process.env.Z||4.11)])
 await p.waitForTimeout(450);await save(prefix+'walk')
 console.log('Reunion · streamed dialogue, focus, input protection, first answer, return to play')
},{width:+(process.env.WIDTH||1440),height:+(process.env.HEIGHT||810),touch:small})
