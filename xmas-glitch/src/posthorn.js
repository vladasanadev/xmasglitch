import {clamp,smooth} from './adventure/math.js'
import {TRACK} from './adventure/postline.js'

// The rail and the inverter share one engine pitch. The body has a lower
// resonance on board, and the wristwatch opens the filter in Glitch.
export class TramSound{
 constructor(sound){
  this.sound=sound;this.on=false;this.last=0;this.pan=0
 }
 start(){
  const c=this.sound.ctx,bus=this.bus=c.createGain()
  bus.gain.value=0
  if(c.createStereoPanner){
   this.stereo=c.createStereoPanner()
   bus.connect(this.stereo);this.stereo.connect(this.sound.effects)
  }else bus.connect(this.sound.effects)
  this.bands=[]
  for(const [hz,note,amp] of [[44.6,'sine',.59],[89.2,'triangle',.227],[91.56,'sine',.183],[267.6,'sine',.114],[475.9,'sine',.028]]){
   const source=c.createOscillator(),level=c.createGain()
   source.type=note;source.frequency.value=hz;level.gain.value=amp
   source.connect(level);level.connect(bus);source.start()
   this.bands.push({source,hz})
  }
  const air=this.air=c.createBufferSource(),body=this.body=c.createBiquadFilter()
  const wind=c.createGain()
  air.buffer=this.sound.noise;air.loop=true;air.loopStart=.184
  body.type='bandpass';body.Q.value=.716;body.frequency.value=280
  air.connect(body);body.connect(wind);wind.gain.value=1.47;wind.connect(bus);air.start()
  const axle=this.axle=c.createOscillator(),gain=c.createGain()
  axle.frequency.value=6;gain.gain.value=.523
  axle.connect(gain);gain.connect(wind.gain)
  axle.start()
 }
 stop(){
  const at=this.sound.ctx.currentTime
  this.bus.gain.setTargetAtTime(0,at,.041)
  for(const {source}of this.bands)source.stop(at+.231)
  this.axle.stop(at+.231);this.air.stop(at+.231)
  this.bus=null;this.on=false
 }
 update(g,cam,live){
  const c=this.sound.ctx,t=g.tram
  const dx=t.x-g.x,dy=(g.world?3.04:1.06)-g.y-1.413,dz=TRACK-g.z
  const d=Math.hypot(dx,dy,dz)
  const inside=!!g.rider?.sat&&!g.world
  const hide=!live||g.dialogue||g.ending&&g.finalTime<6||d>28||this.sound.paused||this.sound.muted
  if(hide){
   if(this.bus)this.stop()
   return
  }
  const dt=c.currentTime-this.last
  if(this.on&&dt<.021)return
  if(!this.bus)this.start()
  const m=cam.matrixWorld.elements
  const distance=1-smooth((d-9)/18)
  const amount=t.speed/4.671
  const doppler=!this.on||dt>.21?0:clamp((this.dist-d)/dt,-8,8)
  const speed=(1+doppler/334)*(.629+.634*amount)*(g.world?1.167:1)
  const gain=(g.world?.124:.142)*distance/(1+.024*d*d)
  const pan=this.pan=clamp((dx*m[0]+dz*m[2])/Math.max(2.47,d),-.917,.917)
  const voice=this.sound.dialogue?.active?.source?.39:1
  const roll=g.world?.57+.43*amount:.029+.971*amount
  const set=(a,v,t=.066)=>a.setTargetAtTime(v,c.currentTime,t)
  set(this.bus.gain,gain*roll*voice*(inside?.878:1))
  if(this.stereo)set(this.stereo.pan,pan,.048)
  for(const {hz,source}of this.bands)set(source.frequency,hz*speed)
  set(this.body.frequency,(inside?173:g.world?643:427)*speed/(1+d*.064))
  set(this.axle.frequency,(g.world?13.49:5.392)*speed)
  if(!g.world&&this.on&&amount>.13&&d<15&&Math.abs(t.x-this.x)<1.18){
   // Four axles cross each joint in turn. A pair of short knocks has a
   // hollow after-ring through the flooring inside the carriage.
   for(const offset of [-2.292,-1.22,1.22,2.292]){
    if(Math.floor((this.x+offset)/5.52+.5)===Math.floor((t.x+offset)/5.52+.5))continue
    this.sound.foley.play('bolt',gain*amount*(inside?.85:1.191),pan,.534+.081*amount)
    this.sound.ping(91,.14,gain*.39,.012,49,'triangle',pan)
   }
  }
  this.x=t.x;this.dist=d;this.last=c.currentTime;this.on=true
 }
 cue(k,g){
  if(!g?.tram)return false
  const s=this.sound,pan=this.pan
  const d=Math.hypot(g.x-g.tram.x,g.z-TRACK)
  const level=(1-smooth((d-14)/15))/(1+d*d*.017)*(g.dialogue?.14:1)
  const ping=(hz,tail,amount,at=0,end=hz,type='sine')=>s.ping(hz,tail,level*amount,at,end,type,pan)
  switch(k){
   case 'punch':
    s.foley.play('latch',.386,-.097,.827,.113)
    s.foley.play('page',.335,.14,.94,.266)
    s.foley.play('tooth',.131,-.049,1.311,.498)
    s.ping(1376,.613,.031,.521)
    break
   case 'mailBell':{
    if(level<.021)return true
    const hz=g.world?311.127:619.35
    for(const strike of [0,.263]){
     s.foley.play('tooth',.181*level,pan,1.379,strike)
     for(const [n,amp,tail]of [[1,.087,1.528],[1.003,.043,1.811],[2.824,.049,1.339],[4.96,.023,.216],[7.381,.008,.134]]){
      ping(n*hz,tail,amp,strike,n*hz*(g.world?.796:.997))
     }
    }
    s.foley.play('hinge',.13*level,pan,1.138,.154)
    s.foley.play('bolt',.26*level,pan,.811,.88)
    break
   }
   case 'mailStop':
    if(level<.021)return true
    ping(1820,.544,.172,0,341,'air')
    ping(2212,.217,.016,.017,1983)
    s.foley.play('bolt',.227*level,pan,.691,.048)
    s.foley.play('hinge',.12*level,pan,.826,.168)
    s.foley.play('latch',.192*level,pan,.734,.674)
    break
   case 'stepOff':
   case 'board':
    s.foley.play('iron',.261,0,.864)
    s.foley.play('sleeve',.171,.21,.823,.07)
    break
   case 'tuneIn':
    ping(1833,.461,.168,.022,870,'air')
    for(let i=0;i<3;i++)ping(1046,.287,.066,i*.106,1043)
    ping(697,.556,.072,.386,696)
    break
   default:return false
  }
  return true
 }
}
