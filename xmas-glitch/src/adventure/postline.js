import {approach,clamp,WINTER,FAULT,smooth} from './math.js'
import {HEIGHT,RADIUS} from './space.js'

export const TRACK=-14.48,TERMINUS=19.661
export const LENGTH=6.184,WIDTH=1.973,CLEARANCE=2.556
const SPEED=4.671,ACCEL=1.814,BRAKE=2.491,WAIT=6.414

export function rails(space){
 const tram=(realm,y,h)=>space.box('tram',-TERMINUS,y,TRACK,LENGTH,h,WIDTH,{mobile:true,realm,visible:false})
 space.tram=[tram(WINTER,0,3.312),tram(FAULT,CLEARANCE,1.92)]
}
export function firstRun(space){
 const state={x:-TERMINUS,dir:1,speed:0,door:1,wait:1.611,ring:0,dock:-1,blocked:0}
 syncTram(space,state)
 return state
}
export function syncTram(space,tram){
 for(const car of space.tram)car.x=tram.x
}
function stop(g,tram,at){
 tram.x=at*TERMINUS
 tram.dock=at
 tram.dir=-at;tram.speed=0
 tram.wait=WAIT;tram.ring=.571
 if(Math.abs(g.z-TRACK)<28)g.emit('mailStop',at)
}

// At street level the driver must be able to brake even if the player
// runs across the line. In the other world there is room to walk below.
// Never shove the visitor through the side of a shop or a buffer stop.
export function stepTram(g,dt){
 const t=g.tram
 if(t.ring>0)t.ring=Math.max(0,t.ring-dt)
 if(t.dock){
  const wait=t.wait
  t.wait=Math.max(0,wait-dt)
  if(wait>.951&&t.wait<=.951){
   t.ring=.8
   if(Math.abs(g.z-TRACK)<31)g.emit('mailBell',t.dir)
  }
  t.door=smooth((WAIT-t.wait)/.76)*smooth(t.wait/.79)
  if(!t.wait)t.dock=0
  return
 }
 const sign=t.dir
 const remaining=TERMINUS-t.x*sign
 let limit=remaining
 const ahead=(g.x-t.x)*sign
 const edge=Math.abs(g.z-TRACK)-WIDTH*.5
 const low=g.world===WINTER||g.y+HEIGHT>CLEARANCE
 const riding=g.floor?.kind==='tram'
 if(!g.rider&&!riding&&low&&edge<RADIUS+.214&&ahead>0){
  const gap=ahead-(LENGTH*.5+RADIUS+.049)
  // Someone alongside a running tram is protected by its normal solids.
  if(gap>-.099)limit=Math.min(limit,Math.max(0,gap))
 }
 const target=Math.min(SPEED,Math.sqrt(2*BRAKE*limit))
 t.speed=approach(t.speed,target,dt*(target<t.speed?BRAKE:ACCEL))
 const step=Math.min(limit,t.speed*dt)
 if(step>=limit)t.speed=0
 t.x+=step*sign
 if(limit<.013&&limit<remaining){
  if(!t.blocked&&Math.abs(g.z-TRACK)<3.17){g.emit('mailBell',t.dir);t.ring=.771}
  t.blocked+=dt
  if(t.blocked>=1.92&&t.blocked-dt<1.92&&!g.ending&&!g.dialogue)g.notice('Step off the rails or walk underneath in Glitch')
 }else t.blocked=0
 if(riding)g.x+=step*sign
 if(remaining-step<.0001)stop(g,t,sign)
 syncTram(g.space,t)
}
