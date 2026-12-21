import {media} from './media.js'
// Optional speech is streamed a few lines ahead. Captions, controls and
// story progression never wait for a download or depend on an audio device.
const roles=['Mei','Yun','Rook','Esme','Conductor','Dad’s recording']
export function voiceId([role,line]){
 const actor=roles.indexOf(role)
 // Renamed lines play as subtitles. Never play a recording saying another name.
 if(actor<0||/\b(Mei|Yun|Shenzhen)\b/.test(line))return null
 const id=[...line].reduce((n,c)=>Math.imul(n^c.codePointAt(0),16777619),2166136261)>>>0
 return actor+'-'+id.toString(36)
}

// Keep consonants and the pitch of the recording intact. Only shorten quiet
// runs between phrases. Leave room for a breath, crossfade inside the silence,
// and measure facial cues on the edited take, once per cached clip.
export function tightenSpeech(ctx,buffer){
 const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i))
 const rate=buffer.sampleRate,block=Math.round(rate*.01),n=buffer.length
 const cuts=[]
 let quiet=0
 for(let i=0;i<n;i+=block){
  let live=false
  for(const pcm of channels){
   for(let j=i;j<Math.min(n,i+block);j++){
    if(Math.abs(pcm[j])>.0045){live=true;break}
   }
   if(live)break
  }
  if(!live)continue
  if(quiet===0&&i>block*5)cuts.push([0,i-block*4])
  else if(i-quiet>block*25)cuts.push([quiet+block*10,i-block*9])
  quiet=Math.min(n,i+block)
 }
 if(!quiet)return buffer
 if(n-quiet>block*7)cuts.push([quiet+block*6,n])
 if(!cuts.length)return buffer
 const length=n-cuts.reduce((sum,[a,b])=>sum+b-a,0)
 const result=ctx.createBuffer(channels.length,length,rate)
 channels.forEach((pcm,ch)=>{
  const out=result.getChannelData(ch)
  let read=0,write=0
  for(const [a,b]of cuts){
   out.set(pcm.subarray(read,a),write)
   write+=a-read;read=b
   if(a&&b<n){
    const fade=Math.round(rate*.004)
    for(let j=0;j<fade;j++){
     const mix=(j+1)/fade,at=write-fade+j
     out[at]+=(pcm[b-fade+j]-out[at])*mix
    }
   }
  }
  out.set(pcm.subarray(read),write)
 })
 return result
}

// A missing clip, muted audio or a renamed character must never stall a
// conversation. Hold choices, inspected notes and the interactive snow globe.
export function advanceConversation(g,auto,bus){
 const d=g.dialogue
 if(!auto||!d||d.globe||bus?.mix.paused)return
 const last=d.n===d.lines.length-1
 if(last&&d.choices)return
 const [name,line]=d.lines[d.n]
 if(!roles.includes(name)&&(last||!d.lines.some(([speaker])=>roles.includes(speaker))))return
 const audible=bus&&!bus.mix.muted&&bus.mix.voices>0&&(!bus.c||bus.c.state==='running')
 const hold=last ? .32 : .115
 const reading=Math.max(1.05,line.length/22+.25)+(last ? .32 : 0)
 if(d.voiceEnd!=null&&audible){
  // Some audio devices stay "running" with a frozen clock. The game
  // clock advances only in play, so real pauses never eat this timeout.
  const deadline=Math.max(reading,(d.voiceStart||0)+d.voiceEnd+hold+.45)
  if((d.spokenAt??0)<d.voiceEnd+hold&&d.time<deadline)return
 }else if(d.time<reading)return
 g.next()
}

// Articulation follows the recorded vocal envelope. A bank of overlapping
// resonators estimates vowel shape and consonant emphasis. It runs once
// after decoding, so a pause, a skip or different frame rates can't cause
// the face to drift away from the voice.
function resonator(hz,rate,q=1.641){
 const w=2*Math.PI*Math.min(.43,hz/rate)
 const a=Math.sin(w)/(2*q),k=1/(1+a)
 return {gain:a*k,p:2*Math.cos(w)*k,r:(a-1)*k,y1:0,y2:0}
}
const unit=x=>Math.max(0,Math.min(1,x))
export function analyseSpeech(buf){
 const samples=buf.getChannelData(0),rate=buf.sampleRate
 const length=Math.ceil(60*samples.length/rate)
 const jaw=new Float32Array(length),round=new Float32Array(length),spread=new Float32Array(length),consonant=new Float32Array(length)
 const bands=[373,792,1233,2369,5522].map(hz=>resonator(hz,rate))
 const energy=new Float64Array(bands.length)
 for(let i=0;i<length;i++){
  const first=Math.round(rate*i/60),last=Math.min(Math.round(rate*(i+1)/60),samples.length)
  let power=0,velocity=0
  for(let j=first;j<last;j++){
   power+=samples[j]**2
   velocity+=(samples[j]-(samples[j-1]||0))**2
  }
  for(let k=0;k<bands.length;k++){
   const b=bands[k]
   let {gain,p,r,y1,y2}=b,total=0
   for(let j=first;j<last;j++){
    const y=gain*(samples[j]-(samples[j-2]||0))+p*y1+r*y2
    y2=y1;y1=y;total+=y*y
   }
   b.y1=y1;b.y2=y2
   energy[k]=Math.sqrt(total/(power+.001))
  }
  const voice=Math.sqrt(power/Math.max(1,last-first)),high=Math.sqrt(velocity/(power+.001))
  const [bass,vowel,mid,front,hiss]=energy
  const fed=unit((Math.max(0,voice-.0031)*7.07)**.686)
  const sharp=unit(1.351*hiss+.578*high+.227*front)
  const open=unit(.604+.92*vowel+.254*mid-.37*bass-.68*sharp)
  jaw[i]=fed*(.22+open*.78)*(1-.498*sharp)
  round[i]=fed*unit(.201+bass*.777+.631*mid-1.045*front-.51*vowel-.693*sharp)
  spread[i]=fed*unit(.055+front*1.568-.346*mid+.213*sharp)
  consonant[i]=unit(voice*23.12)*sharp
 }
 function smooth(track){
  const next=new Float32Array(length)
  for(let i=0;i<length;i++){
   for(let j=-2;j<4;j++)next[i]+=(track[i+j]||0)*[.082,.16,.246,.253,.172,.087][j+2]
  }
  return next
 }
 return {jaw:smooth(jaw),round:smooth(round),spread:smooth(spread),consonant:smooth(consonant)}
}
function sample(track,t){
 const a=Math.floor(t)
 return (track[a]||0)*(a+1-t)+(track[a+1]||0)*(t-a)
}
function impulse(c){
 const length=Math.floor(c.sampleRate*1.49),buf=c.createBuffer(2,length,c.sampleRate)
 for(let i=0;i<2;i++){
  const a=buf.getChannelData(i)
  let x=0
  for(let t=0;t<length;t++){
   x=x*.743+(Math.random()-.5)*.32
   a[t]=t<c.sampleRate*.022?0:x*Math.exp(-6.45*t/length)
  }
  for(const t of [.039,.052,.085,.091,.17])a[Math.floor((t+.005*i)*c.sampleRate)]+=.71
 }
 return buf
}
export class DialogueBus{
 constructor(mix){
  this.mix=mix
  const c=this.c=mix.ctx
  this.store=new Map()
  this.output=c.createGain();this.output.connect(mix.bus)
  this.room=c.createConvolver();this.room.buffer=impulse(c)
  this.room.connect(this.output)
 }
 get(key){
  if(this.store.has(key))return this.store.get(key)
  const clip=fetch(media('sound/voice/'+key+'.mp3'))
   .then(res=>{if(!res.ok)throw Error();return res.arrayBuffer()})
   .then(bytes=>this.c.decodeAudioData(bytes))
   .then(buffer=>tightenSpeech(this.c,buffer))
   .then(buffer=>({buffer,motion:analyseSpeech(buffer)}))
   .catch(()=>{this.store.delete(key);return null})
  this.store.set(key,clip)
  while(this.store.size>12)this.store.delete(this.store.keys().next().value)
  return clip
 }
 stop(){
  const t=this.active
  this.active=null
  if(!t)return
  this.hush(t)
  this.mix.levels()
 }
 hush(t){
  if(!t.source)return
  const now=this.c.currentTime
  t.offset=Math.min(t.clip.buffer.duration-.043,t.offset+Math.max(0,now-t.start))
  t.amp.gain.cancelScheduledValues(now)
  t.amp.gain.setTargetAtTime(0,now,.008)
  t.source.stop(now+.045)
  t.source=null
 }
 speak(g,announcement=null){
  this.stop()
  const d=announcement?{lines:[announcement],n:0,time:0,broadcast:g.age}:g.dialogue
  if(!d)return
  const current=voiceId(d.lines[d.n])
  const cached=current?this.get(current):null
  for(const l of d.lines.slice(d.n+1,d.n+5)){
   const key=voiceId(l)
   if(key)this.get(key)
  }
  d.jaw=d.round=d.spread=d.consonant=null
  if(!current)return
  const id=d.anchor?.id
  const radio=id==='phone'&&d.lines[d.n][0]==='Yun'
  const archival=announcement!=null||d.lines[d.n][0]==='Dad’s recording'
  const t=this.active={d,n:d.n,offset:0,radio,archival,tail:g.z< -241?.285:g.z< -193?.17:Math.abs(g.x)>12?.093:.052}
  d.jaw=0;d.round=0;d.spread=0;d.consonant=0;d.spokenAt=null
  cached.then(clip=>{
   if(t!==this.active)return
   if(!clip||d.time>.72){d.jaw=null;d.round=null;this.stop();return}
   t.clip=clip;d.voiceStart=d.time;d.voiceEnd=clip.buffer.duration
   this.resume()
  })
 }
 resume(){
  const c=this.c,t=this.active
  if(!t?.clip||t.source||this.mix.paused||t.offset>=t.clip.buffer.duration)return
  const {radio,archival}=t
  const source=t.source=c.createBufferSource()
  source.buffer=t.clip.buffer
  const highs=c.createBiquadFilter(),lows=c.createBiquadFilter()
  highs.type='highpass';highs.frequency.value=radio?462:archival?251:86
  lows.type='lowpass';lows.frequency.value=radio?3520:archival?4583:10932
  const amp=t.amp=c.createGain(),send=c.createGain()
  amp.gain.value=radio?1.26:archival?1.117:1
  send.gain.value=radio?.114:t.tail
  source.connect(highs);highs.connect(lows);lows.connect(amp)
  amp.connect(this.output);amp.connect(send);send.connect(this.room)
  t.start=c.currentTime+.018
  source.start(t.start,t.offset)
  this.mix.levels()
 }
 frame(g){
  const t=this.active
  if(!t)return
  const d=t.d.broadcast!=null&&!g.dialogue?t.d:g.dialogue
  if(t.d!==d||t.n!==d.n){this.stop();return}
  if(d.broadcast!=null)d.time=g.age-d.broadcast
  if(!t.clip)return
  if(!t.source&&t.offset<t.clip.buffer.duration)this.resume()
  const life=t.offset+(t.source?Math.max(0,this.c.currentTime-t.start):0)
  d.spokenAt=life
  const motion=t.clip.motion,index=life*60+1
  d.jaw=sample(motion.jaw,index)
  d.round=sample(motion.round,index+.984)
  d.spread=sample(motion.spread,index+.126)
  d.consonant=sample(motion.consonant,index)
  // Keep the measured end on the line even after releasing the audio node.
  if(life>=t.clip.buffer.duration+.34&&!this.mix.paused)this.stop()
 }
 levels(){
  const t=this.active
  const amount=this.mix.voices
  this.output.gain.setTargetAtTime(amount*.934,this.c.currentTime,.029)
  if(t?.source&&this.mix.paused)this.hush(t)
  return this.mix.muted||amount<.02||!t?.source?1:.377
 }
}