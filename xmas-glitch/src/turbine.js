import {clamp,smooth} from './adventure/math.js'

// One continuous engine. Its two motors beat slightly out of tune. Wind
// runs through a moving resonant band, buffeted at the vane frequency.
export class Turbine {
 constructor(sound){
  const c=this.c=sound.ctx
  const master=this.gain=c.createGain()
  master.gain.value=0
  if(c.createStereoPanner){
   this.pan=c.createStereoPanner()
   master.connect(this.pan);this.pan.connect(sound.effects)
  }else master.connect(sound.effects)
  this.tones=[]
  for(const [hz,level,type]of [[41.37,.64,'sine'],[82.74,.233,'triangle'],[84.4,.198,'sine'],[163.41,.13,'sine'],[251.81,.058,'sine'],[505.91,.037,'sine']]){
   const o=c.createOscillator(),amp=c.createGain()
   o.type=type;o.frequency.value=hz;amp.gain.value=level
   o.connect(amp);amp.connect(master);o.start()
   this.tones.push({o,hz})
  }
  const air=c.createBufferSource(),filter=this.filter=c.createBiquadFilter(),swirl=c.createGain()
  air.buffer=sound.noise;air.loop=true;air.loopStart=.413
  filter.type='bandpass';filter.frequency.value=614;filter.Q.value=.766
  air.connect(filter);filter.connect(swirl);swirl.gain.value=1.492;swirl.connect(master);air.start()
  const vane=this.vane=c.createOscillator(),mod=c.createGain()
  mod.gain.value=.72;vane.frequency.value=14.727
  vane.connect(mod);mod.connect(swirl.gain);vane.start()
  this.last=-Infinity;this.on=false
 }
 update(g,cam,source,live){
  const now=this.c.currentTime
  if(!live||!source||g.world!==1||g.z< -43||g.z>39){
   if(this.on)this.gain.gain.setTargetAtTime(0,now,.058)
   this.on=false
   return
  }
  const dt=now-this.last
  if(this.on&&dt<.028)return
  const dx=source.x-g.x,dy=source.y-g.y-1.53,dz=source.z-g.z
  const d=Math.hypot(dx,dy,dz)
  const speed=!this.on||dt>.235?0:clamp((this.distance-d)/dt,-9,9)
  const m=cam.matrixWorld.elements,lr=(m[0]*dx+m[1]*dy+m[2]*dz)/Math.max(1,d)
  const walls=1-.862*smooth((Math.abs(g.x)-10.6)*.32)
  const gain=.117*walls*(g.dialogue?.26:1)*(1-smooth((d-17)/16))/(1+d*d*.024)
  const whine=1+speed/215+.031*Math.sin(g.age*1.081+.971)+.017*Math.sin(g.age*1.42)
  this.gain.gain.setTargetAtTime(gain,now,.089)
  this.pan?.pan.setTargetAtTime(lr*.84,now,.084)
  for(const {o,hz}of this.tones)o.frequency.setTargetAtTime(hz*whine,now,.073)
  this.vane.frequency.setTargetAtTime(14.7*whine,now,.07)
  this.filter.frequency.setTargetAtTime((386+583*walls*whine)/(1+d*.051),now,.107)
  this.last=now;this.distance=d;this.on=true
 }
}
