import {angle,clamp,approach} from './math.js'
import {stride} from './stride.js'
import {HEIGHT,CROUCH} from './space.js'

export const STEP_TIME=1/120
export const JOG=3.09, WALK=1.47, RUN=6.8, SLIDE=.81, VAULT=.43
export const newBody=(x,y,z)=>({
 x,y,z,vx:0,vy:0,vz:0,speed:0,walk:0,heading:Math.PI,
 gait:.231,ground:true,floor:null,grace:.11,queue:0,slide:0,roll:0,
 air:0,land:0,crouch:false,takeoff:0,lift:false,climb:null
})

export function move(g,a,input,dt){
 const space=g.space,w=g.world,worldY=a.y
 let x=input.x||0,z=input.z||0
 const len=Math.hypot(x,z)
 if(len>1){x/=len;z/=len}
 const speed=input.run?RUN:input.walk?WALK:JOG
 const accel=a.ground?(len>.08?24:37):12.7
 a.queue=input.jump?.167:Math.max(0,a.queue-dt)
 a.grace=a.ground?.128:Math.max(0,a.grace-dt)
 a.land=Math.max(0,a.land-dt*3.8)
 const canRise=!space.block(g,a.x,a.y,a.z,HEIGHT,w)
 a.slide=Math.max(0,a.slide-dt)
 if(a.ground&&input.slide&&a.slide<=0&&a.speed>1.04){
  a.slide=SLIDE;g.emit('slide')
 }
 a.crouch=a.slide>.055||!canRise
 let h=a.crouch?CROUCH:HEIGHT
 if(input.slide&&a.speed<.24&&a.ground)a.crouch=true
 if(a.slide>0){
  const u=a.slide/SLIDE
  const v=4.6+4.51*u
  if(len>.1)a.heading=angle(a.heading,Math.atan2(x,z),2.9,dt)
  a.vx=Math.sin(a.heading)*v
  a.vz=Math.cos(a.heading)*v
 }else{
  const v=canRise?speed:2.68
  a.vx=approach(a.vx,x*v,accel*dt);a.vz=approach(a.vz,z*v,accel*dt)
  if(len>.061)a.heading=angle(a.heading,Math.atan2(x,z),a.ground?17:8,dt)
 }
 if(a.queue>0&&a.grace>0&&canRise){
  a.queue=0;a.vy=6.86;a.grace=0;a.slide=0;a.crouch=false;a.takeoff=a.y
  a.ground=false;a.air=0;a.lift=false;h=HEIGHT
  g.emit('jump')
 }
 const was=a.ground,yVel=a.vy,ox=a.x,oz=a.z
 a.vy=Math.max(a.vy-(w?15.3:19.27)*dt,-25.9)
 const stop=space.move(g,a,a.vx*dt,a.vy*dt,a.vz*dt,h,w)
 if(stop&&a.ground&&input.run&&len>.91&&stop.top-a.y<1.04&&stop.top-a.y>.31&&canRise){
  // Stepping into a low obstacle with intent gives the next jump a small vault assist.
  a.queue=.08
 }
 const dx=a.x-ox,dz=a.z-oz
 const moved=Math.hypot(dx,dz)
 a.speed=moved/dt
 if(a.slide>0&&a.speed<.6)a.slide=0
 if(Math.abs(dx)<.00001)a.vx=0
 if(Math.abs(dz)<.00001)a.vz=0
 if(a.ground){
  if(!was){
   a.land=clamp((-yVel-1)/9)
   g.emit('land',a.land)
  }
  a.walk+=moved
  if(!a.crouch&&a.speed>.1){
   const shoe=stride(a,moved)
   if(shoe)g.emit(a===g?'step':'companionStep',shoe)
  }
  a.air=0;a.lift=false
 }else{
  a.air+=dt
  if(was)a.takeoff=worldY
 }
}
export function shift(g){
 if(g.cooldown>0||g.rewind||g.ending)return
 const w=1-g.world
 const hit=g.space.block(g,g.x,g.y,g.z,g.crouch?CROUCH:HEIGHT,w)
 if(hit){
  g.notice(hit.kind==='shutter'?'Step clear of the shutter first':'Solid matter on the other side. Step clear.')
  g.emit('denied')
  return
 }
 const pedal=g.plate
 g.echo={x:g.x,y:g.y,z:g.z,heading:g.heading,world:g.world,life:g.assist?14:8.8,held:pedal===0?'left':pedal===1?'right':null}
 g.world=w;g.cooldown=.42;g.shifts++;g.plate=-1
 if(!g.ground&&g.vy> -4.41&&!g.lift){
  g.vy=Math.max(2.43,g.vy+1.48);g.lift=true;g.boost=.28
 }
 g.emit('swap',w)
 if(g.boss&&g.boss.lock&&g.boss.inCircle&&!g.boss.convert&&g.boss.realm!==w)g.boss.convert=true
 g.ally?.followShift(g)
}
