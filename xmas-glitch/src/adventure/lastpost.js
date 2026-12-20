import {WINTER,FAULT} from './math.js'
import {TRACK,TERMINUS,CLEARANCE,syncTram} from './postline.js'
import {newBody} from './motion.js'

// The narrow platform is south of the line. Both playable stops have a
// separate pavement in each reality, clear of the luggage and the car.
export const PLATFORM_Z=TRACK+1.529
export const STOP_Z=[-12.216,-11.216]
export const STEP='Mind the step, girls. Hold on to each other.'
export const RECORD='I rode the Seven all afternoon. Every time the doors opened, Dad said “Mind the step.” They still use the recording he made when we were little.'
export const REQUEST=1.293
export const name=s=>s===1?'Shenzhen Post':'Meridian Clocks'
export const stops=[-1,1].map((s,i)=>({
 id:s<0?'westStop':'eastStop',s,x:s*TERMINUS,y:1.387,z:STOP_Z[i],realm:2,radius:s<0?1.763:2.536,
 label:'Ride No. 7 to '+name(-s)
}))

function dock(g,s,wait){
 Object.assign(g.tram,{x:s*TERMINUS,speed:0,dir:-s,door:1,wait,blocked:0,ring:.62,dock:s})
 syncTram(g.space,g.tram)
}
export function board(g,s){
 if(g.rider||g.dialogue||!g.ground||g.rewind)return
 g.rider={from:s,time:0,sat:false,arriving:false,caught:false,read:false}
 g.help=0;g.echo=null;g.notices=[]
 g.emit('punch',s)
 g.speed=g.vx=g.vy=g.vz=g.slide=0
}

// We cut to the brass punch while waiting for the car. The whole trip,
// including a real stop at the other end, plays on the normal timetable.
function embark(g,r){
 dock(g,r.from,1.539)
 r.sat=true
 Object.assign(g,newBody(g.tram.x,0,TRACK))
 g.heading=-r.from*Math.PI/2
 g.emit('board',-r.from)
 g.notices=[]
}
function seat(g){
 const t=g.tram
 g.x=t.x;g.z=TRACK
 g.y=g.world===FAULT?CLEARANCE+1.86+.033*Math.sin(g.age*2.173):.619
 g.floor=g.space.tram[g.world]
 g.ground=true
}
function change(g){
 if(g.ending||g.cooldown>0)return
 g.world=1-g.world
 g.shifts++;g.cooldown=.511
 seat(g)
 g.emit('swap',g.world)
 g.ally?.followShift(g)
}
function leave(g,r){
 const s=-r.from
 Object.assign(g,newBody(s*TERMINUS,0,PLATFORM_Z))
 g.floor=g.space.support(g,g.x,.18,g.z)
 g.heading=-s*Math.PI/2
 g.rider=null;g.echo=null;g.help=0
 g.emit('stepOff',s)
 g.notices=[]
 if(r.read){
  if(!g.flags.recording){g.learn('recording');g.emit('bell')}
  g.notice('Yun’s recording  ·  Saved in your journal',4.74)
 }else if(!g.ending&&!g.flags.recording)g.notice('The recording plays above the square in Glitch',4.51)
 else g.notice(name(s))
}
export function nextPost(g,dt,input){
 const r=g.rider
 r.time+=dt
 g.cooldown=Math.max(0,g.cooldown-dt)
 if(r.arriving){
  // Hold on the terminal just long enough for the doors to slide.
  if(r.time>.68)leave(g,r)
  return
 }
 if(!r.sat){
  if(r.time>=REQUEST||input.action)embark(g,r)
  else return
  input.action=false
 }
 seat(g)
 if(input.shift)change(g)
 if(g.world===FAULT&&Math.abs(g.tram.x)<6.412&&!r.caught&&!g.ending){
  r.caught=true
  g.emit('tuneIn')
  g.notice('A voice is coming through. Bring it back to Christmas.',3.248)
 }
 if(r.caught&&!r.read&&g.world===WINTER){
  r.read=true
  g.emit('recording')
  g.notices=[]
  g.notice('Dad   “'+STEP+'”',4.72)
 }
 if(g.tram.dock===-r.from||input.action){
  if(g.tram.dock!==-r.from){
   dock(g,-r.from,6.414)
   g.emit('mailStop',-r.from)
  }
  seat(g)
  r.arriving=true
  r.time=0
 }
}
