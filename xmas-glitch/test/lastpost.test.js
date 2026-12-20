import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {PLATFORM_Z,stops,STEP,RECORD} from '../src/adventure/lastpost.js'
import {TRACK,CLEARANCE,LENGTH,WIDTH} from '../src/adventure/postline.js'
import {voiceId} from '../src/voice.js'
import {Loft} from '../src/world/loft.js'
import {statSync} from 'node:fs'

for(const rate of [30,60,120])for(const stop of stops){
 test('both transfers on the Seven at '+rate+' Hz · '+stop.id,()=>{
  const g=new Adventure()
  g.flags.call=true;g.flags.nell=true
  Object.assign(g,{x:stop.x,z:PLATFORM_Z})
  for(let world of [0,1]){
   g.world=world
   const x=g.x
   assert.equal(g.nearby?.id,stops[x>0?1:0].id)
   g.advance(1/rate,{action:true})
   assert.ok(g.rider)
   let shifted=false,transit=0
   for(let i=0;g.rider&&i<rate*16;i++){
    const r=g.rider
    const shift=r.sat&&!r.arriving&&(g.world?!!r.caught:!r.read)
    if(r.sat&&!r.arriving){
     assert.equal(g.z,TRACK)
     assert.ok(Math.abs(g.x-g.tram.x)<.001)
     assert.ok(g.world?g.y>CLEARANCE+1.81:g.y>.59&&g.y<.64)
     if(g.tram.speed>4.6)transit++
    }
    g.advance(1/rate,r.arriving?{}:{x:.9,z:.3,jump:i%17===0,slide:i%43===0,shift})
    if(r.read)shifted=true
   }
   assert.ok(shifted&&transit>rate*4)
   assert.deepEqual([g.world,g.x,g.z,g.rider,g.letters,g.fragments,g.falls],[0,-x,PLATFORM_Z,null,0,1,0])
   assert.equal(g.space.block(g,g.x,g.y,g.z,1.78,0),null)
   assert.equal(g.flags.recording,true)
   assert.equal(new Adventure({save:g.save()}).flags.recording,true)
  }
 })
}
test('short cuts and respawns never grant the recording',()=>{
 const g=new Adventure()
 Object.assign(g,{x:stops[1].x,z:PLATFORM_Z,world:1})
 g.act()
 for(let i=0;i<130;i++)g.advance(1/60,{action:i===16||i===26})
 assert.deepEqual([g.world,g.x,g.z,g.rider,g.flags.recording],[1,stops[0].x,PLATFORM_Z,null,undefined])
 g.act();g.advance(.1)
 assert.ok(g.rider)
 g.spawn('bench')
 assert.equal(g.rider,null)
})
test('both sound cues resolve to real tracks',()=>{
 for(const pair of [['Dad’s recording',STEP],['Yun',RECORD]]){
  assert.ok(statSync('public/sound/voice/'+voiceId(pair)+'.mp3').size>20000)
 }
})
test('the feeding flock takes wing before the crossing and returns to the pavement',()=>{
 const g=new Adventure()
 const loft=Object.create(Loft.prototype)
 loft.reset()
 let airborne=0,landed=0
 for(let i=0;i<60*120;i++){
  g.advance(1/120,{shift:i%103===0})
  loft.update(g,1/120,false)
  const a=loft.flocks[2]
  if(a.lift)airborne++
  else if(i>1200)landed++
  for(const b of a.birds){
   const {x,y,z}=b.pos
   if(y>3.533||Math.abs(z-TRACK)>WIDTH*.5+.3)continue
   assert.ok(Math.abs(g.tram.x-x)>LENGTH*.5+.253)
  }
 }
 assert.ok(airborne>500&&landed>500)
})
