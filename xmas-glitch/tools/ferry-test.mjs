// Traverse the quay using real movement keys and mouse gestures. The
// inspection hooks only report where to release a key and assert the save.
import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
const prefix=process.env.PREFIX||'voyage-'
const stick=!!process.env.STICK
const touch=!!process.env.TOUCH||stick
const width=+(process.env.WIDTH||1440)
await test(async(p,save)=>{
 const shot=id=>save(prefix+id)
 const session=stick?await p.context().newCDPSession(p):null
 const point=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1}]})
 const at=()=>p.evaluate(()=>{
  const {game:g,view:v}=window.review
  return [g.x,g.y,g.z,v.rig.yaw,g.nearby?.id,g.ground,g.world,g.letters,g.watching]
 })
 const wait=(check,arg,timeout=9000)=>p.waitForFunction(check,arg,{timeout})
 async function walk(key,axis,n,sign){
  const code='Key'+key
  if(stick){
   const rect=await p.locator('#pad').boundingBox()
   const x=rect.x+rect.width*.5,y=rect.y+rect.height*.5
   await point('touchStart',x,y)
   await point('touchMove',x+(key==='D'?51:key==='A'?-51:0),y+(key==='W'?-51:key==='S'?51:0))
  }else await p.keyboard.down(code)
  try{await wait(([axis,n,sign])=>sign*(window.review.game[axis]-n)>=0,[axis,n,sign],6750)}
  catch(e){console.error('Where',await at());await shot('stuck');throw e}
  finally{if(stick)await point('touchEnd');else await p.keyboard.up(code)}
  await wait(()=>window.review.game.speed<.027)
 }
 const command=async k=>touch?p.locator('#prompt').tap():p.keyboard.press(k)
 const advance=()=>touch?p.locator('#answers .button,#answers button').first().tap():p.keyboard.press('f')
 await p.locator('#start').waitFor({timeout:45000})
 await begin(p)
 await p.waitForTimeout(478)
 const offset=Math.round((Math.PI-(await at())[3])/(stick?3.75/Math.max(335,Math.min(806,width,+(process.env.HEIGHT||810))):.00455))
 const gestures=Math.ceil(offset/(width*.7))
 for(let n=0;n<gestures;n++){
  const x=Math.round(width*.131),dx=Math.round(offset/gestures)
  if(stick){
   await point('touchStart',x,202)
   await point('touchMove',x+dx,202)
   await point('touchEnd')
  }else{
   await p.mouse.move(x,260)
   await p.mouse.down()
   await p.mouse.move(x+dx,260,{steps:5})
   await p.mouse.up()
  }
 }
 await walk('D','x',-2.893,-1)
 await walk('W','z',23.34,1)
 console.log('Embankment',await at())
 assert.equal((await at())[4],'river')
 await shot('embankment')
 await command('f');await wait(()=>!!window.review.game.dialogue)
 await p.waitForTimeout(444);await shot('letter')
 await advance()
 await walk('A','x',3.976,1)
 await shot('entry')
 await walk('W','z',31.406,1)
 await shot('pier')
 await walk('D','x',-1.376,-1)
 await shot('ramp')
 await walk('W','z',35.927,1)
 console.log('Deck',await at())
 assert.equal((await at())[4],'shipbell')
 await shot('deck')
 await command('f')
 await wait(()=>window.review.game.signalUntil>window.review.game.age)
 await p.waitForTimeout(689);await shot('signal')
 await command('e')
 await wait(()=>window.review.game.world===1)
 await p.waitForTimeout(781);await shot('next')
 await command('f')
 await wait(()=>window.review.game.watching)
 await p.waitForTimeout(729)
 await shot('first')
 await p.waitForTimeout(2217)
 await shot('half')
 await wait(()=>!window.review.game.watching)
 await shot('arrived')
 await command('f')
 await wait(()=>!!window.review.game.dialogue)
 await advance()
 await p.locator('#answers .option').last().waitFor({timeout:2000})
 await shot('message')
 if(touch)await p.locator('#answers .option').last().tap()
 else await p.keyboard.press('2')
 await wait(()=>window.review.game.watching)
 if(touch)await p.touchscreen.tap(Math.floor(width/2),293)
 else await p.keyboard.press('f')
 await wait(()=>!window.review.game.watching,null,2500)
 console.log('Answer',await at())
 assert.equal((await at())[7],1)
 const nav=async(key,cmd)=>stick?p.locator('button[data-command="'+cmd+'"]:visible').first().tap():p.keyboard.press(key)
 await nav('j','journal')
 await shot('journal')
 await nav('Escape','back')
 assert.equal(await p.evaluate(()=>window.review.game.flags.ferryman),true)
 await nav('Escape','back')
 await p.locator('button[data-command="title"]:visible').first().click()
 await begin(p)
 await wait(()=>window.review.game.flags.ferryman)
 console.log('Restored',await at())
},{width,height:+(process.env.HEIGHT||810),touch})
