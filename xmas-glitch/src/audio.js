import {media} from './media.js'
// Both orchestral and synthetic masters run from the same audio clock.
import {TramSound} from './posthorn.js'
import {Cylinder} from './cylinder.js'
import {Foley} from './foley.js'
import {Turbine} from './turbine.js'
import {DialogueBus} from './voice.js'
export class Sound {
 constructor(){this.ctx=null;this.muted=false;this.world=0;this.music=.68;this.fx=.8;this.voices=.91;this.paused=false}
 open(){
  if(this.ctx){this.ctx.resume().catch(()=>{});return}
  try{this.ctx=new AudioContext({latencyHint:'interactive'})}
  catch{this.failed=true;return}
  this.failed=false
  const c=this.ctx
  const bus=this.bus=c.createGain(),limit=c.createDynamicsCompressor()
  limit.threshold.value=-8;limit.knee.value=8;limit.ratio.value=8;limit.attack.value=.002;limit.release.value=.18
  bus.connect(limit);limit.connect(c.destination)
  this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
  const data=this.noise.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
  this.stems=[0,1].map(()=>{const a=c.createGain();a.connect(bus);return a})
  this.effects=c.createGain();this.effects.connect(bus)
  this.cylinder=new Cylinder(this)
  this.dialogue=new DialogueBus(this);this.levels(true)
  this.turbine=new Turbine(this)
  this.foley=new Foley(this)
  this.tram=new TramSound(this)
  this.output=limit
  this.ping(523,.26,.09);this.ping(784,.42,.065,.07)
  const wind=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain()
  wind.buffer=this.noise;wind.loop=true;filter.type='lowpass';filter.frequency.value=340
  amp.gain.value=.055;wind.connect(filter);filter.connect(amp);amp.connect(this.effects);wind.start()
  Promise.all(['carol','fault'].map(async name=>{
   const buf=await (await fetch(media('sound/'+name+'.mp3'))).arrayBuffer()
   return c.decodeAudioData(buf)
  })).then(pair=>{
   const now=c.currentTime+.05
   this.players=pair.map((buffer,index)=>{
    const p=c.createBufferSource();p.buffer=buffer;p.loop=true;p.loopEnd=Math.min(...pair.map(b=>b.duration))
    p.connect(this.stems[index]);p.start(now);return p
   })
  }).catch(()=>{this.musicUnavailable=true})
 }
 levels(immediate=false){
  if(!this.ctx)return
  const target=(node,g,t=.04)=>immediate?node.gain.value=g:node.gain.setTargetAtTime(g,this.ctx.currentTime,t)
  const duck=this.dialogue.levels()*this.cylinder.levels()
  target(this.bus,this.muted?0:this.paused?.25:.86)
  target(this.effects,this.fx)
  target(this.stems[0],this.music*duck*(this.world?.01:.378),.083)
  target(this.stems[1],this.world?this.music*duck*.538:0,.083)
 }
 shift(w){this.world=w;this.levels()}
 cable(g,cam,lifts,live){
  if(!this.ctx||!lifts)return
  for(const line of lifts.bells){
   const t=line.clock(g)-.053
   const last=line.previous
   line.previous=t
   if(!live||g.dialogue||g.world||g.aboard||this.paused||last==null||Math.floor(t)-Math.floor(last)!==1||Math.abs(t-last)>.022)continue
   for(const side of [-1,1]){
    const dx=line.run*side-g.x,dz=line.z-g.z
    const d=Math.hypot(dx,dz,5),u=cam.matrixWorld.elements
    const vol=.135*Math.max(0,1-d/43)**2/(.6+.148*d)
    if(vol<.00046)continue
    const pan=.87*(dx*u[0]+dz*u[2])/d
    const base=side===1?698.45:523.26
    for(const delay of [0,.34]){
     const at=d/343+delay+(side===1?.18:0)
     for(const [k,weight,tail]of [[1,.76,2.1],[2.01,.34,1.7],[2.725,.26,1.13],[4.362,.11,.463]]){
      this.ping(base*k,tail,vol*weight,at,base*k*.998,'sine',pan)
     }
    }
   }
  }
 }
 ping(hz,d,a,delay=0,end=hz,kind='sine',pan=0){
  const c=this.ctx;if(!c||this.muted)return
  const t=c.currentTime+delay,o=kind==='air'?c.createBufferSource():c.createOscillator(),g=c.createGain()
  let f
  if(kind==='air'){o.buffer=this.noise;f=c.createBiquadFilter();f.type='bandpass';f.Q.value=.72;o.connect(f);f.connect(g)}
  else{o.type=kind;f=o;o.connect(g)}
  f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+d)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+Math.min(.014,d*.18))
  g.gain.exponentialRampToValueAtTime(.00003,t+d)
  if(pan&&c.createStereoPanner){let p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(this.effects)}else g.connect(this.effects)
  o.start(t);o.stop(t+d+.01)
 }
 signal(weight=1,at=0){
  for(const [index,h]of [987.77,739.99,1174.66].entries()){
   const onset=at+[0,.154,.374][index],pan=(index-1)*.361
   this.ping(h,1.68,weight*.096,onset,h*.9991,'sine',pan)
   this.ping(h*2.01,.85,weight*.035,onset,h*2.004,'sine',pan)
   this.ping(h/2,1.133,weight*.071,onset+.01,h*.4997,'sine',-.12)
  }
 }
 cue(k,v,game){
  if(this.tram?.cue(k,game)||this.foley?.cue(k,v,game))return
  const n=(...p)=>this.ping(...p),air=(hz,d,a,end=hz,t=0,pan=0)=>n(hz,d,a,t,end,'air',pan)
  const chord=(a,vol=.13,s=.087)=>a.forEach((f,j)=>{n(f,1.33,vol,j*s);n(f*2.001,.94,vol*.27,j*s);n(f,1,.037,j*s+.28)})
  switch(k){
   case 'wind':{
    this.foley.play('hinge',.084,.341,.674)
    for(let i=0;i<18;i++){
     // The hand slows at the end of each turn.
     const t=i/17,at=1.06*(.5+Math.asin(1.91*t-.955)/Math.PI)
     this.foley.play('tooth',.161+.081*(i%2),.22+i*.006,.893+.231*t,at)
     n(1042+39*(i%3),.069,.017,at,933,'sine',.14)
    }
    this.foley.play('latch',.267,.152,1.256,1.086)
    break
   }
   case 'souvenir':
    this.foley.play('tooth',.172,-.291,.938,.113)
    this.foley.play('tooth',.153,-.242,.766,.217)
    break
   case 'toll':{
    // An inharmonic bell, its hard attack followed by the much slower
    // beating of the two lowest modes. A whistle answers across the river.
    const short=v===3
    for(const [i,at]of (short?[0,.363,.719]:[0]).entries()){
     const Hz=short?490.41+i*.81:327.88
     air(2640,.117,.149,943,at,-.164)
     for(const [f,d,a]of [[.502,3.041,.089],[1,4.46,.118],[1.006,4.18,.084],[1.201,3.231,.053],[1.978,4.433,.071],[2.678,2.094,.066],[4.177,1.637,.039],[5.372,1.333,.018]]){
      n(Hz*f,d*(short?.261:1.182),a,at,Hz*f*.999,'sine',-.184)
      n(Hz*f,d*.417,a*.171,at+.179,Hz*f*.998,'sine',.61)
     }
    }
    if(!short){
     for(const [at,h,pan]of [[1.331,293.665,.731],[1.657,369.994,-.611],[1.994,440,.126],[2.732,587.33,.48]]){
      air(h*2,2.271,.039,h*2.013,at,pan)
      n(h,3.976,.076,at,h*.997,'sine',pan)
      n(h*2,3.131,.036,at+.133,h*1.995,'sine',pan)
     }
    }
    break
   }
   case 'phone':{
    const pan=Math.min(.8,Math.max(-.8,(2.8-v.x)*.13)),volume=Math.min(.13,.92/(6+Math.hypot(v.x-2.8,v.z-8)))
    for(const [j,t]of [0,.32,.66,1.41].entries()){
     for(let i=0;i<(j===3?10:3);i++){
      const d=t+i*.061
      n(854,.23,volume,d,851,'sine',pan);n(1340,.25,volume*.49,d+.025,1335,'sine',pan)
      n(2350,.151,volume*.26,d,2344,'sine',pan);air(2390,.072,volume*.32,824,d,pan)
     }
    }
    break
   }
   case 'dial':{
    // Mechanical detent, returning governor and the pulse train of a 4-0-4 call.
    for(const [at,span,count] of [[0,.896,4],[.896,1.633,10],[2.529,.896,4]]){
     air(1374,span*.403,.077,3384,at);air(1905,span*.618,.13,1397,at+.39*span)
     n(263,.09,.124,at+.33*span,177,'triangle')
     for(let j=0;j<count;j++){
      const t=at+span*(.414+.564*(j+.43)/count)
      air(3486,.034,.24,684,t)
      n(986,.033,.044,t,318,'triangle');n(159,.067,.06,t+.018,67)
     }
     air(2802,.131,.169,473,at+span-.031);n(204,.133,.131,at+span-.028,117)
    }
    for(const hz of [352,441])n(hz,.72,.048,3.51)
    break
   }
   case 'through':{
    for(const [j,t] of [0,.459,.8,1.007,1.147,1.212].entries()){
     n(1410+53*j,.048,.049,t,736,'triangle',-.4)
     air(3516,.055,.097,721,t,-.426)
    }
    air(266,.76,.133,2603,.739,-.173)
    n(116,1.237,.18,1.192,27)
    for(const [i,hz]of [880,882.3,1174.66,1760,2349.33,3136].entries()){
     n(hz,2.224-i*.121,.078/(1+.442*i),1.201+i*.064,hz*.994,'sine',-.516+i*.196)
    }
    air(3453,1.203,.121,241,1.258,.644)
    break
   }
   case 'melody':chord([440,659.25,293.66],.19,.517);break
   case 'tone':chord([v,v*2.002,v*3.012],.135,.006);n(v,3.51,.14,0,v-.45);break
   case 'landTrain':air(344,.48,.19,522);chord([359,535],.084);break
   case 'denied':n(178,.38,.15,0,100,'triangle');break
   case 'dock':air(1600,1.2,.185,240);chord([392,523,698]);break
   case 'select': n(790,.09,.07,0,1060);break
   case 'go':case 'return':chord([293.66,440,587.33]);break
   case 'step':air(this.world?1700:3200,.156,.096,430+Math.random()*500);n(90+Math.random()*40,.1,.065,0,49);break
   case 'jump':air(330,.32,.24,1800);n(95,.24,.075,0,330);break
   case 'land':n(128,.33,.17*v,0,35);air(1440,.4,.23*v,120);break
   case 'slide':air(3500,.83,.21,220);air(880,.48,.17,210,.19);break
   case 'swap':this.shift(v);air(800,.54,.25,170,.01,-.74);air(3400,.46,.19,250,.1,.7)
    n(v?590:53,.41,.14,0,v?55:490,'triangle');n(101,.5,.26,.036,28)
    for(let j=0;j<7;j++)n(640/(j+1),.102,.042,.025*j,300+j*30,'sawtooth')
    break
   case 'shard':chord([587.33,880,1174.66,1318.5,1760].slice(0,Math.min(v+2,5)));break
   case 'bell':chord([1318,1568,2093],.137);break
   case 'fall':case 'hurt':n(230,.87,.26,0,29,'triangle');air(980,.9,.32,80);break
   case 'hunt':case 'boss':case 'blink':n(103,1.15,.17,0,36,'sawtooth',-.74);n(109,1.25,.11,.04,37,'triangle',.6);air(180,1.25,.36);break
   case 'charge':n(85,1.6,.24,0,350);for(let j=0;j<4;j++)n(1046,.18,.09,.235*j);break
   case 'parry':n(98,.84,.24,0,42);chord([293,587,880],.15);break
   case 'say':
    if(!v?.[1]?.startsWith('Listen to your watch'))break
    // Teach the chime that will lead the player on the street. Keep the
    // teeth quiet enough that Yun's first consonants still read.
    for(let j=0;j<7;j++){
     const t=.036+.25*j
     air(j%2?3790:2391,.047,.043,1201,t,.117)
     n(j%2?2153:1824,.093,.026,t,1701,'sine',-.126)
    }
    this.signal(.51,.614)
    break
   case 'focus':this.signal(1,0);break
   case 'crack':for(let j=0;j<8;j++){n(106+j*17,.49,.18,j*.12,23,'triangle');air(821-j*55,.78,.28,142,.12*j)}break
   case 'train':for(let f of [330,392,440])n(f,1.82,.12,.07,f*1.014,'triangle');air(580,2,.27,1450);break
   case 'release':{
    // Key teeth, then the different resonances of the two moving leaves.
    for(let j=0;j<9;j++){
     const t=.084*j
     air(2261,.081,.166,737,t);n(792,.129,.043,t,619)
    }
    for(const p of [-.681,.681]){
     const t=.499+.114*p
     n(84+9*p,1.966,.105,t,31,'triangle',p)
     air(129,1.831,.226,48,t,p)
     air(683,.574,.111,214,t+.152,p)
     for(let i=0;i<11;i++)air(1242,.108,.069,197,t+.142*i,p)
     n(151,.813,.136,t+1.685,43,'sine',p);air(331,.49,.232,64,t+1.69,p)
    }
    break
   }
   case 'exit':case 'open':case 'win':chord([293.66,369.99,440,587.33,739.98,880,1174.66],.17,.142);air(380,2.1,.23,4700);break
  }
 }
}
