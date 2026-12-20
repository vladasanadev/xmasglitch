import {angle,clamp,dist} from './math.js'
import {resonators} from './story.js'

// A hound stalks in one reality, telegraphs a breach, then crosses to the
// last known position. A decoy breaks pursuit even when it is beyond a wall.
function hound(g,i){
 const x=i?8.71:-7.64,z=i?-70.1:-58
 return {x,y:6,z,heading:0,realm:i,phase:'stalk',t:0,delay:i?2.8:1.35,force:0,speed:0,kind:'hound'}
}
export function hunt(g,dt){
 if(g.flags.ticket||g.z>=-43.15||g.z< -75.21||g.y<4.4||g.aboard){
  if(g.hounds.length)g.hounds=[]
  return
 }
 if(!g.hounds.length){
  g.hounds=[hound(g,0),hound(g,1)]
  g.emit('hunt')
 }
 const ease=g.assist?.69:1
 for(const a of g.hounds){
  a.t+=dt;a.delay-=dt;a.speed=0
  let prey=g.echo&&g.echo.world===a.realm?g.echo:g
  if(a.delay>0){a.heading=angle(a.heading,Math.atan2(prey.x-a.x,prey.z-a.z),8,dt);continue}
  if(a.phase==='recover'){
   if(a.t>1.61){a.t=0;a.phase='stalk'}
   continue
  }
  if(a.phase==='breach'){
   if(a.t>.93){
    a.x=a.next.x;a.z=a.next.z;a.realm=a.next.realm
    a.phase='stalk';a.t=0;a.delay=.78
    g.emit('blink')
   }
   continue
  }
  if(a.phase==='strike'){
   if(a.t>(g.assist?1.06:.62)){
    if(a.realm===g.world&&dist(a.aim,g)<1.82&&g.y<7.01)g.hurt()
    if(g.echo&&a.realm===g.echo.world&&dist(a.aim,g.echo)<2.21){g.echo=null;g.emit('parry')}
    a.t=0;a.phase='recover'
   }
   continue
  }
  const d=dist(a,prey)
  a.heading=angle(a.heading,Math.atan2(prey.x-a.x,prey.z-a.z),8,dt)
  if(a.realm!==prey.world||d>17||a.t>6||!g.space.support(g,a.x,6.14,a.z,a.realm)){
   if(a.t>.43){
    let x=clamp(prey.x+(prey.x>0?-1:1)*2,-8,8)
    let z=clamp(prey.z+5.77,-69.49,-45)
    if(!g.space.support(g,x,6.16,z,prey.world))x=prey.world?6.37:-6.37
    if(!g.space.support(g,x,6.16,z,prey.world))x=0
    if(g.space.block(g,x,6,z,1.82,prey.world))x=prey.world?6.27:-6.27
    a.next={x,z,realm:prey.world}
    a.phase='breach';a.t=0
   }
   continue
  }
  if(d<2.22){
   a.phase='strike';a.t=0;a.aim={x:prey.x,z:prey.z}
   g.emit('charge')
  }else{
   let speed=ease*(d>8?5.9:4.03)
   const dx=speed*dt*(prey.x-a.x)/d,dz=speed*dt*(prey.z-a.z)/d
   if(g.space.block(g,a.x+dx,6,a.z+dz,1.63,a.realm)){
    // Phase through solid obstacles after telegraphing a location behind them.
    a.t=7
   }else{
    a.x+=dx;a.z+=dz;a.speed=speed
   }
  }
 }
}

export function keeper(g,dt){
 if(!g.flags.choir||g.flags.silence||g.z> -305.32||!g.ground&&g.y<5.55)return
 if(!g.boss){
  g.boss={x:0,y:6,z:-319.5,heading:0,hits:0,lock:false,t:0,since:0,aim:null,kind:'keeper'}
  g.emit('boss')
 }
 const b=g.boss
 b.t+=dt;b.since+=dt
 const r=resonators[b.hits]
 b.heading=angle(b.heading,Math.atan2(g.x-b.x,g.z-b.z),4,dt)
 if(!b.lock){
  b.inCircle=dist(r,g)<3.76&&r.realm===g.world&&g.ground
  b.realm=r.realm
  if(b.t>(b.hits?.93:1.18)&&b.inCircle||b.t>(g.assist?11:7.1)){
   b.lock=true;b.t=0;b.convert=false;b.aim={x:g.x,z:g.z};b.strike=g.assist?3.48:2.03-.18*b.hits
   g.emit('charge')
  }
  return
 }
 if(b.t<b.strike)return
 const good=b.convert&&g.echo&&g.echo.world===r.realm&&dist(g.echo,r)<3.77&&g.world!==r.realm
 if(good){
  g.echo=null
  b.hits++;b.since=0;g.emit('parry');g.emit('tone',[293.66,440,587.33][b.hits-1])
  if(b.hits===3){
   g.learn('silence');g.emit('open');g.boss=null;g.notice('The bells fall silent')
  }else{
   g.notice('Bell '+b.hits+' of 3 restored')
  }
 }else{
  if(dist(b.aim,g)<2.59&&g.y<6.76&&!g.assist)g.hurt()
  g.notice(b.inCircle?'Switch while the red circle closes':'Stand close to the active bell to bait the keeper')
 }
 b.lock=false;b.inCircle=false;b.t=0;b.aim=null
}
