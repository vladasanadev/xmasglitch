import {clamp,dist} from './math.js'
import {buildPlan,START,syncGate,syncTrain,RIDE,railAt,swingAt,liftAt} from './plan.js'
import {newBody,move,shift,STEP_TIME} from './motion.js'
import {nearest,sites,chapter,currentCase,fragmentCount,letterCount,endings} from './story.js'
import {board,nextPost} from './lastpost.js'
import {firstRun,stepTram} from './postline.js'
import {wind,turnGlass} from './globe.js'
import {interact} from './conversations.js'
import {hunt,keeper} from './keeper.js'

export const slot='xmasglitch.adventure.2'
const locations={
 square:[0,0,15,0],bench:[0,0,4.48,1],shops:[0,0,-2.1,0],clock:[0,0,-20.96,0],
 roof:[0,6,-46,0],signals:[0,6,-71,0],train:[0,6,-82.6,1],endTrain:[0,6,-217.5,1],
 platform:[0,6,-217.5,0],choir:[0,6,-278,0],arena:[0,6,-306.65,0]
}
export const chapters=locations
export class Adventure {
 constructor({space=buildPlan(),assist=false,save=null}={}){
  this.space=space;this.assist=assist
  this.tram=firstRun(this.space)
  this.events=[];this.world=0;this.age=0;this.stolenTime=0;this.elapsed=0;this.started=false;this.carry=0
  this.flags={};this.ride=0;this.aboard=false;this.arrival=false
  this.check='square';this.falls=0;this.shifts=0;this.dialogue=null;this.notices=[]
  this.signalUntil=0;this.launched=null;this.lastToll=null
  this.plate=-1;this.harmonyTime=0;this.notes=0;this.ending=null;this.finalTime=0
  this.boss=null;this.hounds=[];this.rewind=0;this.cooldown=0;this.guard=0;this.hp=3
  this.echo=null;this.boost=0;this.hurtTime=0;this.help=0;this.idle=0;this.saved=0
  if(save)this.restore(save)
  this.spawn(this.check)
 }
 // Glitch steals the market's time. Derive its local clock from the
 // simulation so that rendering the street twice cannot advance a walk.
 get marketTime(){return this.age-this.stolenTime}
 get objective(){return currentCase(this)}
 get nearby(){return nearest(this)}
 get chapter(){return chapter(this)}
 get fragments(){return fragmentCount(this)}
 get letters(){return letterCount(this)}
 turnGlass(){turnGlass(this)}
 get inScene(){return this.dialogue||this.ending&&this.finalTime<6}
 emit(name,value){this.events.push({name,value})}
 notice(text,duration=3){
  if(this.notices[0]?.text===text)return
  this.notices=[{text,duration}]
  this.emit('notice',text)
 }
 save(){
  return {v:2,flags:{...this.flags},check:this.check,elapsed:Math.floor(this.elapsed),
   ending:this.ending,shifts:this.shifts,falls:this.falls,notes:this.notes}
 }
 restore(data){
  if(data?.v!==2||!data.flags||!Object.hasOwn(locations,data.check))return
  for(const [key,value]of Object.entries(data.flags))if(value===true&&/^[a-z]{2,18}$/i.test(key))this.flags[key]=true
  for(const field of ['shifts','falls','elapsed','notes'])if(Number.isFinite(data[field]))this[field]=clamp(Math.floor(data[field]),0,field==='notes'?2:1e8)
  this.check=data.check
  if(Object.hasOwn(endings,data.ending)){
   this.ending=data.ending;this.finalTime=7;this.check='square'
  }
  if(this.flags.ticket)this.ride=RIDE
 }
 saveAt(key=this.check){
  if(this.ending)key='square'
  this.check=key;this.saved++
  this.emit('save')
 }
 spawn(key){
  const [x,y,z,w]=locations[key]
  this.signalUntil=0;this.lastToll=null;this.crossing=false;this.rider=null
  Object.assign(this,newBody(x,y,z))
  this.world=w;this.unlock=null
  this.boost=0;this.cooldown=0;this.hurtTime=0;this.hp=3;this.guard=1.18
  this.hounds=[];this.boss=null;this.echo=null;this.plate=-1;this.dialogue=null
  this.ride=this.flags.ticket&&key!=='train'?RIDE:0
  syncTrain(this.space,this.ride);syncGate(this)
  this.floor=this.space.support(this,x,y,z)
  this.aboard=this.floor?.kind==='car'
  this.emit('spawn')
 }
 launch(){
  this.crossing=true
  this.launched=this.lastToll=this.age
  this.emit('toll',1)
 }
 get watching(){return this.crossing&&this.age-this.launched>.43&&this.age-this.launched<6.84}
 learn(key){
  if(this.flags[key])return
  const count=this.fragments
  this.flags[key]=true
  if(this.fragments>count){
   this.emit('shard',this.fragments)
   this.notice('Source fragment restored  ·  '+this.fragments+' / 5',3.9)
  }
  const point=({nell:'bench',spring:'shops',stamp:'shops',gate:'clock',ticket:'train',arrived:'platform',porter:'platform',harmony:'choir',choir:'choir',silence:'arena'})[key]
  this.saveAt(point)
 }
 scene(anchor,lines,done=null,choices=null){
  this.dialogue={anchor,lines,done,choices,n:0,time:0}
  if(anchor&&Math.hypot(anchor.x-this.x,anchor.z-this.z)>.26)this.heading=Math.atan2(anchor.x-this.x,anchor.z-this.z)
  this.vx=0;this.vz=0;this.speed=0
  if(anchor.id==='nell'&&lines[0][0]==='The bench')this.emit('through')
  this.emit('say',lines[0])
 }
 next(i=null){
  const d=this.dialogue;if(!d)return
  if(d.globe&&wind(this))return true
  if(d.n===d.lines.length-1){
   if(d.choices&&!d.choices[i])return false
   this.dialogue=null
   d.done?.()
   if(d.choices)d.choices[i].act()
   this.emit('continue')
   return true
  }
  d.n++;d.time=0;d.spokenAt=d.voiceStart=d.voiceEnd=null
  if(d.anchor?.id==='gate'&&d.n===2){this.unlock=this.age;this.emit('release')}
  this.emit('say',d.lines[d.n])
  return true
 }
 act(){
  if(this.dialogue){this.next();return}
  if(this.inScene||this.rewind||!this.ground)return
  const item=this.nearby
  if(!item){
   const target=this.objective.site
   if(target&&!this.boss){
    this.help=Math.max(this.help,3.71)
    this.emit('focus')
   }
   return
  }
  if(item.id==='westStop'||item.id==='eastStop')return board(this,item.s)
  interact(this,item)
 }
 conclude(key){
  if(!endings[key])return
  this.ending=key;this.finalTime=0
  this.ride=RIDE;this.flags.silence=true
  this.saveAt('square')
  this.emit('win',key)
 }
 hurt(){
  if(this.guard>0||this.rewind>0)return
  this.hp--;this.guard=2.5;this.hurtTime=.52;this.emit('hurt')
  if(this.hp<=0)this.lose('The clock turned back')
 }
 lose(msg){
  if(this.rewind>0)return
  this.rewind=.96;this.falls++;this.emit('fall');this.notice(msg)
 }
 advance(ms,input={}){
  // Bound backlog. Inputs that arrive between two display frames survive until a tick consumes them.
  this.carry+=Math.min(.15,Math.max(0,ms))
  if(input.jump)this.pJump=true
  if(input.slide)this.pSlide=true
  if(input.shift)this.pShift=true
  if(input.action)this.pAct=true
  while(this.carry>=STEP_TIME){
   this.tick(STEP_TIME,{...input,jump:this.pJump,slide:this.pSlide,shift:this.pShift,action:this.pAct})
   this.carry-=STEP_TIME
   this.pJump=this.pSlide=this.pShift=this.pAct=false
  }
 }
 advanceClock(dt){
  this.age+=dt
  if(this.world)this.stolenTime+=dt
 }
 tick(dt,input){
  this.advanceClock(dt)
  stepTram(this,dt)
  if(this.unlock!=null&&this.age-this.unlock<2.4)syncGate(this)
  if(this.notices.length&&(this.notices[0].duration-=dt)<=0)this.notices.shift()
  if(this.ending){
   if(this.finalTime<6){
    this.finalTime+=dt
    if(this.finalTime>=3&&this.finalTime-dt<3)this.spawn('square')
    if(this.finalTime>=6)this.emit('credits')
    return
   }
  }
  if(this.dialogue){
   this.dialogue.time+=dt
   if(this.dialogue.globe){
    this.cooldown=Math.max(0,this.cooldown-dt)
    if(input.shift){this.turnGlass();return}
   }
   if(input.action)this.next()
   return
  }
  if(this.rewind>0){
   this.rewind=Math.max(0,this.rewind-dt)
   if(this.rewind<.52&&this.rewind+dt>=.52)this.spawn(this.check)
   return
  }
  this.started=true
  this.elapsed+=dt
  if(this.rider){nextPost(this,dt,input);return}
  if(this.crossing){
   if(this.age-this.launched>=6.84||input.shift||input.jump||input.slide||Math.abs(input.x||0)+Math.abs(input.z||0)>.13)this.crossing=false
   else if(input.action){this.crossing=false;input.action=false;this.notices=[]}
  }
  if(input.action){this.act();if(this.dialogue||this.rider)return}
  for(let t of ['guard','cooldown','hurtTime','boost','help'])if(this[t]>0)this[t]=Math.max(0,this[t]-dt)
  if(this.z<26)this.signalUntil=0
  if(this.signalUntil>0&&this.age>=this.signalUntil){
   this.signalUntil=0
   if(this.z>30)this.notice('The bell fell quiet. Start again in Christmas.')
  }
  if(this.echo&&(this.echo.life-=dt)<=0)this.echo=null
  if(input.shift){
   shift(this)
   if(this.signalUntil>this.age&&this.world)this.notice('One long ring will call him home')
   else if(this.flags.call&&!this.flags.nell&&this.world===1)this.help=Math.max(this.help,6.67)
  }
  const f=this.flags
  if(f.ticket&&!f.arrived&&this.ride<RIDE){
   const before=this.ride
   this.ride=Math.min(RIDE,this.ride+dt)
   if(this.world===1&&(this.aboard||!this.ground)){
    this.y+=liftAt(this.ride)-liftAt(before)
    this.z+=railAt(this.ride)-railAt(before)
    this.x+=swingAt(this.ride)-swingAt(before)
   }
   syncTrain(this.space,this.ride)
   if(this.ride===RIDE){this.saveAt('endTrain');this.emit('dock');this.notice('Platform four  ·  Change to Christmas')}
  }
  move(this,this,input,dt)
  this.ally?.update(this,input,dt)
  const aboard=this.floor?.kind==='car'||this.floor?.kind==='carHatch'||this.floor?.kind==='reader'
  if(aboard&&!this.aboard&&!f.ticket){
   this.emit('landTrain');this.saveAt('train')
  }
  this.aboard=aboard
  if(!f.arrived&&f.ticket&&this.ride>RIDE-1.48&&this.ground&&this.world===0&&this.z< -208){
   this.ride=RIDE;syncTrain(this.space,this.ride);this.learn('arrived');this.emit('exit')
   this.notice('Platform four  ·  Listen for the conductor')
  }
  if(f.gate&&!f.ticket&&this.ground){
   if(this.z< -68.7&&this.z>=-74.1&&this.check!=='signals'&&!aboard)this.saveAt('signals')
   if(this.z< -44&&this.z> -48.63&&this.check!=='roof')this.saveAt('roof')
   if(this.z> -27&&this.check!=='clock')this.saveAt('clock')
  }
  if(this.y< -2.7||this.z< -42&&this.y<2.85){
   this.lose(this.z< -73&&!this.flags.ticket?'Sprint from the red signals. Jump and switch to Glitch.':'Your watch brought you back')
   return
  }
  if(!this.ending){
   hunt(this,dt)
   if(this.z< -274&&f.arrived){
    if(this.check==='platform')this.saveAt('choir')
    if(!f.harmony&&f.porter)this.playChord(dt)
    if(this.z< -305&&f.choir&&this.check!=='arena')this.saveAt('arena')
    keeper(this,dt)
   }
  }
  if(this.ground&&this.speed>.21)this.idle=0
  else this.idle+=dt
 }
 playChord(dt){
  const j=this.world
  const active=key=>this.ground&&dist(sites[key],this)<1.39
  const occupied=active(j?'right':'left')
  if(occupied&&this.plate!==j)this.emit('tone',j?659.25:440)
  this.plate=occupied?j:-1
  const other=this.echo?.held===(j?'left':'right')||this.ally?.onPedal?.(1-j)
  if(other&&occupied){
   this.harmonyTime+=dt
   if(this.harmonyTime>.3){
    this.learn('harmony');this.emit('melody');this.notice('Two voices  ·  The music box is awake')
   }
  }else this.harmonyTime=0
 }
}
