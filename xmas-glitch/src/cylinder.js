import {media} from './media.js'
// The clockwork follows the same simulation clock as the train. A pause
// or late download resumes from the right tooth on the brass cylinder.
export class Cylinder{
 constructor(sound){
  this.audio=sound
  this.context=sound.ctx
  this.song=null
  this.channel=null
  this.ready=false
 }
 preload(){
  if(this.ready)return
  this.ready=true
  fetch(media('sound/two-seats.mp3')).then(r=>{
   if(!r.ok)throw Error('Missing roll')
   return r.arrayBuffer()
  }).then(data=>this.context.decodeAudioData(data)).then(b=>this.song=b).catch(()=>{this.failed=true})
 }
 levels(){
  if(this.audio.paused&&this.channel)this.stop()
  if(this.channel)this.channel.gain.gain.setTargetAtTime(.923*this.audio.music,this.context.currentTime,.084)
  return this.channel?.267:1
 }
 stop(){
  const old=this.channel
  if(!old)return
  const t=this.context.currentTime
  this.channel=null
  old.gain.gain.cancelScheduledValues(t)
  old.gain.gain.setTargetAtTime(0,t,.047)
  old.source.stop(t+.281)
 }
 follow(g){
  const d=g.dialogue
  if(!this.ready&&(d?.globe||Math.hypot(g.x+5.5,g.z+5.5)<9))this.preload()
  const at=g.age-g.globeAt,c=this.context
  const inPlay=this.song&&d?.globe==='music'&&!this.audio.paused&&at>=0&&at<9.67
  if(this.channel&&(!inPlay||this.channel.d!==d||Math.abs(at-c.currentTime+this.channel.start)>.328)){
   this.stop();this.audio.levels()
  }
  if(!inPlay||this.channel)return
  const gain=c.createGain(),source=c.createBufferSource()
  source.buffer=this.song
  source.connect(gain);gain.connect(this.audio.bus);gain.gain.value=0
  this.channel={d,gain,source,start:c.currentTime-at}
  source.start(c.currentTime,at)
  this.audio.levels()
 }
}
