import './ui/cover.js'
import {Adventure,slot} from './adventure/game.js'
import {STEP,RECORD} from './adventure/lastpost.js'
import {voiceId,advanceConversation} from './voice.js'
import {endings} from './adventure/story.js'
import {syncTrain,RIDE} from './adventure/plan.js'
import {clamp} from './adventure/math.js'
import {View} from './view.js'
import {Sound} from './audio.js'
import {Controls} from './ui/controls.js'
import {Interface} from './ui/interface.js'

const prefsKey='xmasglitch.accessibility.2',endKey='xmasglitch.discovered.2'
function read(key,other){
 try{return JSON.parse(localStorage.getItem(key))??other}catch{return other}
}
function store(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
const places={square:'Shenzhen Bay',bench:'The giving tree',shops:'The two shops',clock:'The clock gate',roof:'Glass rooftops',signals:'The red signals',train:'Night Express',endTrain:'The last stop',platform:'Platform four',choir:'The broken choir',arena:'Midnight Spire'}
const defaults={
 quality:'Adaptive',light:1,bloom:1,music:.63,voices:.91,autoplay:true,fx:.75,sensitivity:1,muted:false,invert:false,
 assist:false,large:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches
}
const cameraDefaults={distance:3.5,lift:.15,shoulder:.27,fov:46,focus:3.37,aperture:3.8,roll:0,hideHero:false}
const frame=()=>new Promise(requestAnimationFrame)
class XmasGlitch{
 constructor(){
  this.prefs={...defaults}
  const old=read(prefsKey,{})
  for(const [key,value]of Object.entries(defaults))if(typeof old[key]===typeof value)this.prefs[key]=old[key]
  const saved=read(slot,null)
  this.saveData=saved?.v===2&&Object.hasOwn(places,saved.check)&&saved.flags?saved:null
  this.collection=[...new Set([].concat(read(endKey,[])).filter(k=>Object.hasOwn(endings,k)))]
  this.origin='title';this.screen='loading';this.stack=[]
  this.g=new Adventure({assist:this.prefs.assist})
  this.controls=new Controls(this);this.ui=new Interface(this)
  this.audio=new Sound()
  this.lastRing=-3.08;this.cameraMotion=0;this.capture=false
  this.shown=false;this.wake=true
  this.autoScale=matchMedia('(pointer:coarse)').matches?.75:.9;this.stats={time:0,n:0,low:0,high:0}
  this.curtain=document.getElementById('curtain')
  this.canvas=document.getElementById('game')
  this.canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();this.suspend();this.freeze=true;this.ui.fail('Graphics memory was reset. Your last checkpoint is safe. Reload to continue.')
  })
  addEventListener('resize',()=>{this.view?.resize();this.wake=true})
  document.addEventListener('fullscreenchange',()=>{if(this.screen==='title')this.ui.title();if(this.screen==='settings')this.ui.change()})
  this.tick=t=>this.update(t)
 }
 savedPlace(){return this.saveData.ending?'Epilogue':places[this.saveData.check]}
 async start(){
  this.view=new View(this.canvas,this.g.space)
  this.show('title')
  this.prev=performance.now()
  requestAnimationFrame(this.tick)
  this.apply()
  // Give the cover the first paint, then use time spent in the menu to
  // stream the city. Data Saver and slow mobile connections stay opt-in.
  const connection=navigator.connection
  const defer=!globalThis.xmasArchive&&(connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType))
  if(defer&&!this.pending&&!(import.meta.env.DEV&&location.search.includes('review'))){
   await new Promise(resolve=>this.startCity=resolve)
   this.startCity=null
  }
  await frame()
  if(!this.pending)await frame()
  const progress=n=>this.ui.loading(.095+n,n<.635?'Preparing Shenzhen':n<.79?'Lighting the square':'Tuning both realities')
  progress(0)
  await this.view.load(progress)
  await this.view.prime(new Adventure({space:this.g.space}),progress)
  this.view.lastWorld=this.g.world
  this.ui.loading(1,'One minute to midnight')
  await frame()
  this.g.events.length=0
  this.ready=true
  if(this.pending){
   const {save,origin}=this.pending;this.pending=null
   this.screen='title';this.reset(save,origin)
   if(origin==='play'&&!save)this.persist()
  }
  if(import.meta.env.DEV&&location.search.includes('review')){
   const app=this
   window.review={get game(){return app.g},app,view:this.view,ready:true,freeze(){app.freeze=true;document.getElementById('screen').hidden=true}}
  }
  this.prev=performance.now()
 }
 preference(k,value){
  if(!Object.hasOwn(defaults,k))return
  this.prefs[k]=value;this.apply();store(prefsKey,this.prefs)
 }
 apply(){
  const s=this.prefs,v=this.view,sound=this.audio
  Object.assign(sound,{muted:s.muted,music:s.music,voices:s.voices,fx:s.fx})
  sound.levels()
  this.g.assist=s.assist
  v.lens.bloom=s.bloom;v.lens.light=s.light
  v.lens.cinema(s.quality==='Cinema')
  document.body.classList.toggle('large',s.large)
  document.body.classList.toggle('reduced',s.reduced)
  const scale=({Adaptive:this.autoScale,Cinema:1.125,Balanced:.869,Performance:.66})[s.quality]||1
  if(v.pixelScale!==scale){v.pixelScale=scale;v.resize()}
  this.wake=true
 }
 suspend(){
  this.controls.release()
  if(this.screen==='play'&&!this.g.ending)this.open('pause')
  if(document.hidden)this.audio.ctx?.suspend().catch(()=>{})
 }
 show(s){
  if(this.screen==='photo'&&s!=='photo'&&this.returnCamera){
   Object.assign(this.view.rig,this.returnCamera)
   this.returnCamera=null
  }
  this.screen=s;this.controls.release()
  this.wake=true
  if(s==='title'||s==='play'){
   this.stack=[];this.origin=s
   this.view.rig.photo=null
  }
  if(s==='photo'){
   this.view.rig.photo={...cameraDefaults}
   this.returnCamera={yaw:this.view.rig.yaw,pitch:this.view.rig.pitch,reach:this.view.rig.reach}
  }
  else if(this.view.rig.photo)this.view.rig.photo=null
  this.audio.paused=!['title','play'].includes(s)
  this.audio.levels()
  this.ui.change()
 }
 open(s){this.stack.push(this.screen);this.show(s)}
 back(){this.show(this.stack.pop()||this.origin)}
 persist(){
  this.saveData=this.g.save();this.saveError=!store(slot,this.saveData)
  this.ui.message(this.saveError?'Saved for this session':'Saved',1510)
 }
 reset(save,origin='play'){
  if(!this.ready){
   this.pending={save,origin};this.show('loading');this.startCity?.();return
  }
  this.audio.dialogue?.stop()
  const {age,stolenTime,world}=this.g
  const walkIn=origin==='play'&&this.screen==='title'&&!save&&!this.prefs.reduced
  this.g=new Adventure({space:this.g.space,save,assist:this.prefs.assist})
  this.g.age=age;this.g.stolenTime=stolenTime
  this.view.lastWorld=this.g.world;this.view.phase=1
  this.view.spray.reset()
  for(const city of this.view.cities)city.floor.reset()
  this.view.lens.shutter.previous=-1
  this.lastRing=-3.08
  this.controls.autoRun=false;this.controls.sprint.classList.remove('active')
  this.show(origin)
  this.drain()
  this.audio.shift(this.g.world)
  this.prev=performance.now()
  if(walkIn){
   this.view.rig.firstBell(this.g)
   this.view.lastWorld=world
   this.lastRing=-4.478
  }
  this.entering=!walkIn&&origin==='play'&&!this.prefs.reduced?.47:0
  if(origin==='play')this.audio.cue('go')
 }
 command(cmd,arg){
  if(this.screen==='loading')return
  const {g,audio:s,controls:c,view:v,screen}=this
  if(s.ctx?.state!=='running')s.open()
  if(cmd==='mute'){
   this.preference('muted',!this.prefs.muted)
   this.ui.sound()
   if(screen==='settings')this.ui.change()
   return
  }
  if(cmd==='full'){
   const change=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
   change?.catch(()=>this.ui.message('Fullscreen unavailable'))
   return
  }
  if(screen==='title'&&cmd==='shift'){
   if(this.shiftUntil>performance.now())return
   this.shiftUntil=performance.now()+500
   g.world=1-g.world
   this.ui.reality()
   s.shift(g.world)
   s.cue('swap',g.world,g)
   return
  }
  if(cmd==='back'){
   if(screen==='play'){this.open('pause');return}
   if(screen==='end'){this.show('play');return}
   if(screen!=='title')this.back()
   return
  }
  if(cmd==='journal'&&screen==='journal'||cmd==='photo'&&screen==='photo'){this.back();return}
  if(screen==='play'&&cmd==='shift'&&g.dialogue?.globe){
   g.turnGlass();this.drain();this.ui.render()
   return
  }
  if(cmd==='act'||cmd==='answer'){
   if(screen!=='play')return
   if(g.dialogue){
    const last=g.dialogue.n===g.dialogue.lines.length-1
    if(cmd==='answer'&&(!last||!g.dialogue.choices))return
    g.next(cmd==='answer'?Number(arg):null);this.drain();this.ui.render()
   }else if(cmd==='act')c.pressed.action=true
   return
  }
  if(cmd==='record'&&screen==='journal'&&g.flags.recording){
   this.show('play')
   s.dialogue?.speak(g,['Yun',RECORD])
   g.notice('Yun   “'+RECORD+'”',10.632)
   return
  }
  if(cmd==='focus'){
   if(screen==='journal')this.show('play')
   if(this.screen==='play'&&!g.inScene){g.help=8;s.cue('focus')}
   return
  }
  if(screen==='play'){
   if(g.inScene)return
   if(['jump','shift','slide'].includes(cmd)){c.pressed[cmd]=true;return}
   if(cmd==='face'){v.rig.yaw=Math.PI-g.heading;v.rig.pitch=.112;return}
   if(cmd==='assist'){this.preference('assist',!this.prefs.assist);g.notice(g.assist?'Story assist enabled':'Story assist disabled');return}
  }
  if(['settings','how','journal','photo','restart','rescue'].includes(cmd)){
   s.cue('select');this.open(cmd);return
  }
  switch(cmd){
   case 'fresh':
    this.reset(null);if(this.ready)this.persist();break
   case 'play':this.reset(this.saveData);break
   case 'title':this.reset(null,'title');break
   case 'respawn':g.rewind=0;g.spawn(g.check);this.drain();this.show('play');break
   case 'epilogue':this.show('play');break
   case 'hide':if(screen==='photo')document.getElementById('screen').classList.toggle('clean');break
   case 'cameraReset':
    Object.assign(v.rig.photo,cameraDefaults)
    v.rig.yaw=Math.PI-g.heading;v.rig.pitch=.089;v.rig.reach=1;this.ui.photoSync();break
   case 'shot':if(screen==='photo')this.capture=true;break
   case 'share':this.share();break
  }
 }
 async share(){
  const data={title:'XMAS GLITCH',text:'I found “'+endings[this.g.ending].name+'” in XMAS GLITCH. Can you get both sisters home?',url:new URL('.',location.href).href}
  try{
   if(navigator.share)await navigator.share(data)
   else{await navigator.clipboard.writeText(data.text+' '+data.url);this.ui.message('Ending and link copied')}
  }catch(e){if(e.name!=='AbortError')this.ui.message('Sharing unavailable')}
 }
 photo(){
  this.capture=false
  this.canvas.toBlob(file=>{
   if(!file){this.ui.message('Photo unavailable');return}
   const anchor=document.createElement('a')
   anchor.href=URL.createObjectURL(file)
   anchor.download='Shenzhen-'+(this.g.world?'glitch':'christmas')+'-'+Date.now()+'.jpg'
   anchor.click()
   setTimeout(()=>URL.revokeObjectURL(anchor.href),12000)
   this.ui.message('Photograph saved')
  },'image/jpeg',.978)
 }
 drain(){
  const {g,view:v,audio:s}=this
  for(const {name,value}of g.events){
   v.cue(name,g,value);s.cue(name,value,g)
   if(name==='punch')s.dialogue?.get(voiceId(['Dad’s recording',STEP]))
   if(name==='recording')s.dialogue?.speak(g,['Dad’s recording',STEP])
   if(name==='say'){this.controls.release();s.dialogue?.speak(g)}
   if(name==='continue'&&!g.dialogue)s.dialogue?.stop()
   if(name==='save')this.persist()
   if(name==='spawn'){s.dialogue?.stop();s.shift(g.world)}
   if(name==='win'&&!this.collection.includes(value)){
    this.collection.push(value);store(endKey,this.collection)
   }
   if(name==='credits')this.show('end')
  }
  g.events.length=0
 }
 adapt(dt){
  if(this.prefs.quality!=='Adaptive'||this.view.phase<1||dt>.111||this.screen!=='play')return
  const stats=this.stats
  stats.n++;stats.time+=dt
  if(stats.time<1.84)return
  const fps=stats.n/stats.time
  stats.n=stats.time=0
  stats.low=fps<47?stats.low+1:0
  stats.high=fps>58?stats.high+1:0
  const old=this.autoScale
  if(stats.low>=2)this.autoScale=clamp(old-(fps<32?.159:.085),.61,1)
  if(stats.high>=8)this.autoScale=clamp(old+.049,.61,1)
  if(old!==this.autoScale){stats.low=stats.high=0;this.apply()}
 }
 update(time){
  if(this.freeze)return
  const dt=clamp((time-this.prev)/1000,0,.125)
  this.prev=time
  this.controls.poll(dt)
  const {g,view:v,screen}=this
  const menu=this.origin==='title'
  // The two cover illustrations have their own snow, embers and transition.
  // Keep WebGL asleep until the player enters the world.
  if(menu||!this.ready||document.hidden){
   requestAnimationFrame(this.tick);return
  }
  const moving=['play','photo','end'].includes(screen)
  if(screen==='play'){
   g.advance(dt,this.controls.sample(dt))
   if(!this.soundWarning&&(this.audio.failed||this.audio.foley?.error||this.audio.musicUnavailable)){
    this.soundWarning=true
    this.ui.message(this.audio.failed?'Audio unavailable. Captions are active.':'Some sounds could not load. Captions are active.',3500)
   }
   this.audio.dialogue?.frame(g)
   advanceConversation(g,this.prefs.autoplay,this.audio.dialogue)
   this.audio.cylinder?.follow(g)
   this.drain()
   if(!g.flags.call&&!g.dialogue&&!g.rider&&!this.audio.dialogue?.active&&g.elapsed>this.lastRing+4.62){
    this.lastRing=g.elapsed;this.audio.cue('phone',g,g)
   }
  }else if(menu&&moving||screen==='end')g.advanceClock(dt)
  if(moving||this.wake){
   const visualDt=screen==='photo'?0:moving?dt:0
   v.draw(g,visualDt,menu,this.prefs.reduced)
   this.audio.foley?.frame(g,v.camera,v.crowd,screen==='play',v.loft)
   this.audio.tram?.update(g,v.camera,screen==='play')
   this.audio.turbine?.update(g,v.camera,v.cities[1].watchman?.position,screen==='play')
   this.audio.cable(g,v.camera,v.cities[0].lifts,screen==='play')
   if(this.capture)this.photo()
   if(this.screen==='play')this.ui.render()
   this.entering=Math.max(0,(this.entering||0)-dt)
   const end=g.ending&&g.finalTime<6?clamp(1.57-Math.abs(3-g.finalTime)*1.12):0
   const fade=Math.max(this.entering/.47,end)
   if(this.fade!==fade){this.fade=fade;this.curtain.style.opacity=fade}
   this.wake=false;this.adapt(dt)
  }
  requestAnimationFrame(this.tick)
 }
}
const app=new XmasGlitch()
app.start().catch(e=>{
 console.error(e)
 app.screen='loading';app.ui.change()
 app.ui.fail(app.view?'Shenzhen could not finish loading. Check your connection and try again.':'This story needs WebGL 2. Turn on hardware acceleration and try again.')
})
