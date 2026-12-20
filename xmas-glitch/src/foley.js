import {media} from './media.js'
import samples from './samples.json' with {type:'json'}
import {clamp,mix,random,smooth} from './adventure/math.js'
import {rotorAngle} from './render/shadowFan.js'

// A small CPU equivalent of the snow distribution in ground.js. Footsteps
// track the actual patch underfoot without synchronously reading from the GPU.
const fract=n=>n-Math.floor(n)
function hash(x,z){
 const a=fract(x*.1063),b=fract(z*.1313),c=fract(x*.1131)
 const h=a*(b+33.31)+b*(c+33.31)+c*(a+33.31)
 return fract((a+b+h+h)*(c+h))
}
function fb(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
export function sole(x,z,w,kind){
 if(kind==='shopFloor'){
  if(w)return 'iron'
  if(z>4)return 'stone'
  if(Math.abs(x-(x<0?-20.033:17.967))<3.244&&Math.abs(z+(x<0?6:5))<1.55)return 'carpet'
  return 'oak'
 }
 if(['car','carHatch','reader','flue','duct','coachRoof','coach','hatch','platform'].includes(kind))return 'iron'
 if(['pier','gangway','ferry'].includes(kind))return w?'iron':'oak'
 if(kind==='ferryStep')return w?'iron':'stone'
 if(['cart','barrow','delivery','bench','case'].includes(kind))return w?'iron':'oak'
 if(['tread','passage','cloister','choirFloor','causeway','threshold','pedal','resonator'].includes(kind))return 'stone'
 if(kind==='roof'||kind==='terrace'||kind==='landing')return w?'iron':Math.abs(x)<1.24&&z< -58?'oak':'snow'
 const u=Math.abs(x+.862*Math.cos(z*.24))
 const cloud=fb(x*.88+1.51,z*.88+1.51)*.49+fb(x*2.4,z*2.4)*.32+.19*fb(x*7.3,z*7.3)
 const wind=fb(x*.73,z*.16)
 if(w)return kind==='walk'&&cloud>.631?'stone':'wet'
 const slush=fb(x*.3+13.66,z*.3+.27)*.32+.48*cloud+.2*wind
 const tracks=1-smooth((Math.abs(u-.98+.22*wind+.31*(cloud-.5))-.055)/.565)
 const edge=1-smooth(Math.abs(Math.abs(x)-6.18)/1.681)
 return slush+.11*edge+.082*smooth((u-4.8)/1.48)-.119*tracks>.487?'snow':'stone'
}

export class Bag{
 constructor(len,rng=Math.random){
  this.n=len;this.rng=rng;this.last=-1;this.ids=[]
 }
 take(){
  const a=this.ids
  if(!a.length){
   for(let j=0;j<this.n;j++){
    const at=Math.floor(this.rng()*(j+1))
    if(j!==at)a.push(a[at])
    a[at]=j
   }
   if(a.length>1&&a.at(-1)===this.last)[a[0],a[a.length-1]]=[a.at(-1),a[0]]
  }
  return this.last=a.pop()
 }
}

// Early reflections from the two high shop fronts, then a decorrelated,
// increasingly dark field. One convolver handles the entire street.
function impulse(c){
 const rng=random(47473),hz=c.sampleRate,n=Math.ceil(hz*1.749)
 const b=c.createBuffer(2,n,hz)
 for(let j=0;j<2;j++){
  const p=b.getChannelData(j)
  let low=0
  for(let i=Math.floor(.025*hz);i<n;i++){
   const t=i/hz
   low=mix(low,rng()-.5,.559-.204*t)
   p[i]=.038*low*Math.exp(-t*3.631)
  }
  for(const [i,ms] of [19,37,53,69,92,113,169,207].entries()){
   const at=Math.round((ms+(rng()-.33)*6.)*.001*hz)
   p[at]=.314*(j+i%2===1?1:-1)*Math.exp(-i*.268)
  }
 }
 return b
}
const panTo=(g,m,x,z)=>.924*clamp(((x-g.x)*m[0]+(z-g.z)*m[2])/Math.max(1,Math.hypot(x-g.x,z-g.z)),-1,1)
const target=(p,v,t,rate=.081)=>p.setTargetAtTime(v,t,rate)
const shoe=new Set(['step','land','landTrain'])
const pages=new Set(['river','yard','court','press','ledger','tree','reader','hatch'])
const gates=new Set(['safe','gate','clock','box','jukebox','end'])

export class Foley{
 constructor(sound){
  const c=this.ctx=sound.ctx
  this.sound=sound
  this.bags=new Map()
  this.live=new Set()
  this.heard=new Map()
  this.total=0;this.peak=0;this.tick=-10;this.boot=-1
  this.effects=c.createGain()
  this.effects.connect(sound.effects)
  this.return=c.createGain()
  this.return.gain.value=.287
  this.return.connect(sound.effects)
  const hall=c.createConvolver()
  hall.normalize=false;hall.buffer=impulse(c)
  this.effects.connect(hall);hall.connect(this.return)
  this.weather=[]
  this.load=fetch(media('sound/foley.mp3')).then(r=>{
   if(!r.ok)throw Error('The sound library could not be loaded')
   return r.arrayBuffer()
  }).then(b=>c.decodeAudioData(b)).then(b=>{
   const [start,len]=samples.river[0]
   if(b.duration<start+len-.02)throw Error('The last take in the sound library is incomplete')
   this.buffer=b
   this.bed('rain',.883,-.516,0)
   this.bed('rain',1.116,.667,2.771)
   this.bed('river',.757,.183,1.182)
   this.plant()
   this.ready=true
   return b.duration
  }).catch(e=>{this.error=e.message;return 0})
 }
 bed(name,rate,pan,offset){
  const c=this.ctx,o=c.createBufferSource(),gain=c.createGain(),eq=c.createBiquadFilter()
  const [start,len]=samples[name][0]
  o.buffer=this.buffer;o.loop=true;o.loopStart=start;o.loopEnd=start+len
  o.playbackRate.value=rate;eq.type='lowpass';eq.frequency.value=4247;eq.Q.value=.451
  gain.gain.value=0
  o.connect(eq);eq.connect(gain)
  if(c.createStereoPanner){
   const stereo=c.createStereoPanner()
   stereo.pan.value=pan;gain.connect(stereo);stereo.connect(this.sound.effects)
  }else gain.connect(this.sound.effects)
  o.start(0,start+offset)
  this.weather.push({gain:gain.gain,tone:eq.frequency,rate:o.playbackRate,base:rate})
 }
 plant(){
  const c=this.ctx,room=this.fan=c.createGain(),low=c.createBiquadFilter()
  room.gain.value=0;low.type='lowpass';low.frequency.value=683
  const air=c.createBufferSource()
  air.buffer=this.sound.noise;air.loop=true
  air.connect(low);low.connect(room);air.start()
  for(let hz of [58.16,116.32,236.14]){
   const motor=c.createOscillator(),amp=c.createGain()
   motor.frequency.value=hz;amp.gain.value=12/hz
   motor.connect(amp);amp.connect(room);motor.start()
  }
  if(c.createStereoPanner){
   this.pan=c.createStereoPanner()
   room.connect(this.pan);this.pan.connect(this.effects)
  }else room.connect(this.effects)
 }
 play(name,volume,pan=0,rate=1,delay=0,priority=1,follow=null){
  if(!this.ready||volume<.0004||this.sound.muted)return false
  const c=this.ctx,t=c.currentTime
  const score=volume*priority
  if(this.live.size>=24){
   let last
   for(const a of this.live)if(!last||last.score>a.score)last=a
   if(last.score>score)return false
   last.amp.gain.cancelScheduledValues(t)
   last.amp.gain.setTargetAtTime(0,t,.003)
   last.node.stop(t+.02);this.live.delete(last)
  }
  const bag=this.bags.get(name)??new Bag(samples[name].length)
  this.bags.set(name,bag)
  const [at,len]=samples[name][bag.take()]
  const node=c.createBufferSource(),amp=c.createGain()
  const voice={node,amp,score,name}
  node.buffer=this.buffer
  node.playbackRate.value=rate
  amp.gain.value=volume
  node.connect(amp)
  let out=amp
  if(c.createStereoPanner){
   out=c.createStereoPanner()
   out.pan.value=clamp(pan,-1,1);amp.connect(out)
  }
  if(follow)Object.assign(voice,{follow,rate,volume,pan:out.pan})
  out.connect(this.effects)
  node.onended=()=>{
   this.live.delete(voice);node.disconnect();amp.disconnect()
   if(out!==amp)out.disconnect()
  }
  this.live.add(voice);this.total++;this.peak=Math.max(this.peak,this.live.size)
  this.heard.set(name,(this.heard.get(name)??0)+1)
  node.start(t+delay,at,len)
  return true
 }
 cue(k,v,g){
  if(!this.ready||!g)return false
  if(k==='phone')return this.play('ringer',.712/(1+.111*Math.hypot(g.x-2.8,g.z-8)),clamp((2.8-g.x)*.11,-.725,.725),1,0,2)
  if(k==='dial'){
   const t=this.ctx.currentTime
   for(const a of this.live)if(a.name==='ringer'){
    a.amp.gain.setTargetAtTime(0,t,.023)
    a.node.stop(t+.152)
   }
   this.play('latch',.462,-.063,.734)
  }
  const id=g.dialogue?.anchor?.id,pace=g.speed
  if(shoe.has(k)){
   const w=g.world
   const stride=k==='step',shoe=stride&&v?.side?v:null
   const surface=sole(shoe?.x??g.x,shoe?.z??g.z,w,shoe?.kind??g.floor?.kind)
   if(stride)this.boot=shoe?-shoe.side:-this.boot
   const pan=stride?this.boot*.096:0
   const rate=(.878+.103*Math.random())+.136*clamp(pace/6.8)
   const volume=stride?.26+.211*clamp(pace/5.31):.409+.286*clamp(v||0)
   this.play(surface,volume,pan,rate,0,2)
   if(!stride)this.play('strap',.129,-.14,.926,.067)
   else if(this.boot>0)this.play('sleeve',.07+.048*clamp(pace/6),.17,rate,.074)
   return stride
  }
  if(k==='say'&&g.dialogue?.n===0){
   if(pages.has(id))this.play('page',.39,-.214,.873+.19*Math.random())
   if(gates.has(id))this.play('latch',.321,.129,.753,.026)
   if(id==='safe'||id==='yard'||id==='court')this.play('hinge',.25,.196,.945,.142)
  }
  if(k==='focus'){
   this.play('tooth',.174,.174,1.132,.004)
   this.play('tooth',.126,.071,1.49,.061)
   this.play('sleeve',.117,-.009,1.331,.188)
  }
  if(k==='jump'||k==='slide')this.play('strap',.181,-.148,.912)
  if(k==='release'){
   this.play('bolt',.379,.4,.831,.36,2)
   this.play('bolt',.373,-.348,.705,.669,2)
  }
  if(k==='swap'){
   this.play('tooth',.239,-.119,.894)
   this.play('glass',.19,.381,.711,.061)
  }
  if(k==='dock'||k==='tone'||k==='bell')this.play('bell',.289,.214,.864,.032)
  if(k==='hunt'||k==='charge'||k==='blink')this.play('runner',.423,-.287,.641,.154)
  return false
 }

 frame(g,cam,crowd,live,loft){
  if(!this.ready)return
  const now=this.ctx.currentTime
  if(live&&loft)for(const a of loft.bursts){
   const stereo=cam.matrixWorld.elements
   for(let s of [-1,1]){
    const lead=a.birds.reduce((b,v)=>b.q.x*s>v.q.x*s?b:v)
    const rate=[1.039,.822,1.167][a.i]*(g.world?.732:1)
    const volume=[.261,.209,.236][a.i]
    this.play(s===-1?'wingsA':'wingsB',volume,panTo(g,stereo,lead.p.x,lead.p.z),rate,.026,1,lead)
   }
  }
  if(this.active===live&&(!live||now-this.tick<.023))return
  this.active=live;this.tick=now
  const t=g.age,m=cam.matrixWorld.elements,z=g.z
  const street=z>=-24&&z<40
  const interior=street&&Math.abs(g.x)>11.92&&g.y>.039
  const chapel=z< -271
  const underRoof=interior||chapel||z< -24&&z> -42
  const quiet=!live?0:g.dialogue||this.sound.dialogue?.active?.source?.356:1
  for(const v of this.live)if(v.follow){
   const {x,y,z}=v.follow.pos
   const d=Math.hypot(g.x-x,g.z-z,g.y+1.411-y)
   const fade=g.world?1.-smooth((v.follow.cur-.16)/.165):1
   target(v.amp.gain,v.volume*quiet*fade/(.784+.082*d),now,.057)
   if(v.pan)target(v.pan,panTo(g,m,x,z),now,.067)
   target(v.node.playbackRate,v.rate*(.812+.188*fade),now,.045)
  }
  const river=street?1-smooth((Math.abs(z-33)-7)/17):0
  const weather=(g.world?.152:.004)*quiet*(underRoof?.17:1)
  const mood=.841+.216*Math.sin(t*.29)+.161*Math.sin(t*.73)
  for(const [i,o]of this.weather.entries()){
   const dy=i===0?1.:i===1?.771:.82
   const gain=i===2?river*(.113+.094*smooth((z-24)/8))*quiet:weather*dy*mood
   target(o.gain,gain,now,.184)
   target(o.tone,underRoof?776:i===2?1961:6440,now,.241)
   target(o.rate,o.base+.043*Math.sin(.124*t+2.251*i),now,.44)
  }
  const d=Math.hypot(g.x-22.199,z-3)
  const room=interior?.116:chapel?.731:street&&Math.abs(g.x)>11?.497:.246
  target(this.return.gain,room,now,.189)
  const direction=panTo(g,m,22.196,3)
  const vane=.819+.218*Math.sin(rotorAngle(t,g.world)*7)
  const exposure=1-smooth((Math.abs(z-3)-1.94)/2.19)
  target(this.fan.gain,quiet*vane*exposure*(g.world?.216:.152)/(1+d*d*.037),now,.056)
  if(this.pan)target(this.pan.pan,direction,now,.123)
  if(!live||g.world||!street&&z> -209)return
  for(const a of crowd.actors){
   if(!a.loop||!Number.isFinite(a.steps))continue
   const index=Math.floor(2*a.steps+.19),last=a.indexFoot
   a.indexFoot=index
   if(index!==last+1)continue
   const dist=Math.hypot(a.x-g.x,a.loop.y-g.y,a.s-z)
   if(dist<.3||dist>7.9)continue
   const pan=panTo(g,m,a.x,a.s)
   const gain=.138*quiet*(interior?.16:1)*smooth((8.-dist)/6.6)/(1+dist*.363)
   this.play(sole(a.x,a.s,0,'street'),gain,pan,.691+a.speed*.319,dist/343,.276)
  }
 }
}
