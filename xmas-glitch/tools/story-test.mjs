import assert from 'node:assert/strict'
import {journey} from '../test/traveller.js'
import {test,begin} from './browser.mjs'

// Record control samples from a successful simulation then run exactly that
// input against the live, rendered game. No teleport, level selector or flag
// manipulation. The camera follows the traveller's chosen direction.
const hz=60
function route(which){
 const tape=[],bookmarks=[]
 let seen='start',last=''
 function recordInput(i,g){
  tape.push(i)
  let key=''
  if(i.action)key='visit-'+(g.dialogue?.anchor.id||g.nearby?.id)
  else if(!g.flags.gate&&g.letters===3&&seen!=='letters'){seen='letters';key='letters'}
  else if(g.check==='clock'&&g.y>2.7&&seen!=='stairs'){seen='stairs';key='stairs'}
  else if(g.check==='roof'&&g.z< -51&&seen!=='roof'){seen='roof';key='roof'}
  else if(!g.aboard&&!g.ground&&g.z< -74&&g.world===1&&seen!=='gap'){seen='gap';key='gap'}
  else if(g.ride>4.5&&g.ride<10&&seen!=='sky'){seen='sky';key='sky'}
  else if(g.flags.arrived&&!g.flags.porter&&g.x< -2&&seen!=='port'){seen='port';key='port'}
  else if(g.plate===0&&seen!=='echo'){seen='echo';key='echo'}
  else if(g.boss?.lock&&g.boss.inCircle&&seen!=='lock'){seen='lock';key='lock'}
  if(key&&key!==last){bookmarks.push([key,tape.length]);last=key}
 }
 const {g}=journey({choose:which===1?1:0,reverse:which===1,letters:which===2,recordInput})
 assert.equal(g.ending,['home','open','all'][which])
 bookmarks.push(['end',tape.length])
 return {tape,bookmarks,expected:g.ending}
}
const choices=process.env.ENDINGS?.split(',').map(Number)||[0,1,2]
const stride=Number(process.env.STRIDE||11)
const prefix=process.env.PREFIX
await test(async(p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 await p.evaluate(()=>{window.review.app.freeze=true})
 await begin(p)
 for(const which of choices){
  const {tape,bookmarks,expected}=route(which)
  await p.evaluate(({tape,hz,stride})=>{
   const {app:a,view:v}=window.review
   a.reset(null)
   a.curtain.style.opacity=0
   a.prefs.autoplay=false
   const g=a.g
   window.replayIndex=0
   window.replay=async until=>{
    let n=0
    for(;window.replayIndex<until;window.replayIndex++){
     const i=tape[window.replayIndex]
     if(i.next!=null){
      if(!g.dialogue)throw Error('Lost interaction at '+window.replayIndex)
      g.next(i.next)
     }else{
      g.advance(1/hz,i)
      n++
      if(g.speed>.68&&!g.inScene){
       const yaw=Math.PI-g.heading
       const d=yaw-v.rig.yaw
       v.rig.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*.081
      }
     }
     a.drain()
     if(n>=stride||window.replayIndex+1===until){
      if(!Number.isFinite(g.x+g.y+g.z)||g.falls)throw Error('Bad position at '+window.replayIndex)
      v.draw(g,Math.max(n/hz,1/hz),false,false)
      if(a.screen==='play')a.ui.render()
      n=0
      await new Promise(requestAnimationFrame)
     }
    }
    return [g.ending,g.fragments,g.falls,g.shifts,g.letters,a.screen]
   }
  },{tape,hz,stride})
  let result
  for(const [key,until]of bookmarks){
   result=await p.evaluate(until=>window.replay(until),until)
   if(prefix&&(!process.env.ONLY||process.env.ONLY.split(',').includes(key)))await shot(prefix+which+'-'+key)
  }
  console.log('Journey',which,result.join(' / '),tape.length+' samples through '+bookmarks.length+' beats')
  assert.deepEqual(result.slice(0,3),[expected,5,0])
  assert.equal(result[5],'end')
  if(which===2)assert.equal(result[4],3)
  await p.locator('[data-screen="end"]').waitFor({timeout:1500})
 }
 await p.reload()
 await p.waitForFunction(()=>window.review?.ready,null,{timeout:45000})
 assert.equal(await p.locator('#start').innerText().then(s=>s.toLowerCase()),'explore epilogue')
 await begin(p)
 const resumed=await p.evaluate(()=>[window.review.game.ending,window.review.app.collection])
 assert.equal(resumed[0],route(choices.at(-1)).expected)
 assert.equal(resumed[1].length,choices.length)
 console.log('Saved endings',resumed)
},{timeout:258000,touch:!!process.env.TOUCH,width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||810)})
