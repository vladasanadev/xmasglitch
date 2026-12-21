import {inspect} from './globe.js'
import {chimes,melody,letters,letterCount,endings} from './story.js'

const V='Mei',N='Yun',R='Rook',P='Conductor'
const caption=(speaker,...lines)=>lines.map(text=>[speaker,text])
const choice=(label,act)=>({label,act})
const read=(heading,text)=>[[heading,text]]
export function interact(g,o){
 const f=g.flags
 const scene=(lines,done=null,choices=null,anchor=o)=>g.scene(anchor,lines,done,choices)
 const flag=k=>()=>g.learn(k)
 const note=(name,text)=>scene(read(name,text))
 if(o.id==='shipbell'){
  if(f.ferryman)return scene([
   ...(f.river?[]:[['A fold in the paper','The letter this answers is in a leather case on the embankment, just west of the stairs.']]),
   ['The ferryman’s reply','Ma, I learned to stop. There’s a mark on the ice right outside our kitchen window.'],
   ['The ferryman’s reply','Leave the lamp on tonight. I’ve got one more crossing to make.']
  ],null,[choice('Read it again later',()=>{}),choice('Watch the crossing',()=>g.launch())])
  if(g.world&&!(g.signalUntil>g.age)&&!g.ending)return note('The brass plate','Call from Christmas with three short rings. On the other side, answer with one long ring before the sound dies away.')
  if(g.lastToll!=null&&g.age-g.lastToll<.88&&!g.world)return
  g.lastToll=g.age
  if(!g.world&&!g.ending){
   g.signalUntil=g.age+(g.assist?23:12)
   g.emit('toll',3)
   g.notice('Three short rings  ·  Switch to Glitch and answer the bell',4.36)
   return
  }
  g.signalUntil=0
  g.launch()
  g.learn('ferryman')
  g.notice('One long ring  ·  Watch the river',4.916)
  return
 }
 const lost=letters.find(v=>v[0]===o.id)
 if(lost){
  return scene(read(lost[1],lost[2]),()=>{
   g.learn(lost[0]);g.emit('bell')
   const count='Letter '+letterCount(g)+' of 3'
   if(o.id==='river')g.notice(count+'  ·  '+(f.ferryman?'The ferryman wrote back':'Take the steps down to the night ferry'),4.797)
   else g.notice('Letter kept  ·  '+letterCount(g)+' of 3')
  })
 }
 if(o.id.startsWith('chime')){
  if(!f.ledger)return note('Meridian Clocks','A spring is wedged inside the bell. The repair book is open on the other desk.')
  const n=Number(o.id.slice(-1)),bell=chimes[n]
  g.emit('tone',bell.hz)
  if(bell.world!==g.world){
   g.notice('A dull knock. Try the other reality.');return
  }
  if(n===melody[g.notes]){
   g.notes++
   if(g.notes===3){
    g.notes=0
    return scene([
     ['Meridian Clocks','The cracked bell falls quiet. A brass spring uncoils in the open drawer.'],
     [V,'Dad put our tune in the lock. He knew we’d make it this far.']
    ],flag('spring'))
   }
   g.notice(bell.name+' rang true  ·  '+g.notes+' of 3')
  }else{
   g.notes=n===melody[0]?1:0
   g.notice(g.notes?'The star begins the tune':'The chord broke. Start with the star.')
  }
  return
 }
 switch(o.id){
 case 'phone':{
  if(!g.world){g.dialStarted=g.age;g.emit('dial')}
  // Replays use a fresh scene and never award a second fragment or move a save.
  const firstCall=()=>scene([
   ['Telephone','Three short rings. One long. Yun’s secret knock, twelve years after she vanished.'],
   [V,'Yun? Is that you?'],
   [N,'I kept calling. Some years you almost picked up.'],
   [V,'Where are you?'],
   [N,'Our bench, under the big tree. Press the crown on Dad’s watch. Look again.']
  ],f.call||g.ending?null:flag('call'))
  if(!f.call||g.ending)return firstCall()
  const directions=f.spring&&f.stamp?'Take the north stair. Don’t wait for me. I’m already on that train.':
   'Try the clocks west of here and the post office across the square. They’re two halves of the same lock.'
  return scene(f.nell?[[V,'And if I get lost?'],[N,directions]]:
   [[V,'Where are you?'],[N,'Our bench, under the big tree. Press the crown on Dad’s watch. Look again.']],
   null,[choice('Hang up',()=>{}),choice('Replay first call',firstCall)])
 }
 case 'bench':
  return note('A place for two',f.call?'There are fresh tracks in the snow. None lead away. Try the watch.':'Someone has swept the snow off one end.')
 case 'tree':
  return inspect(g,o)
 case 'nell':
  if(f.nell)return scene(caption(N,f.spring&&f.stamp?'Take the north stair. Don’t wait for me. I’m already on that train.':'Try the clocks west of here and the post office across the square. They’re two halves of the same lock.'))
  return scene([
   [V,'You look exactly the same.'],
   [N,'You got taller. That’s new.'],
   [V,'I watched them search the river. Every day, for months.'],
   [N,'The town runs Christmas Eve over and over. The clock keeps the snow and the songs. It loses a few people each time.']
  ],null,[
   choice('How many times?',()=>scene([[N,'Tonight is four hundred and four. I’ve been counting by cutting lines under the seat.'],[V,'We’re getting you out.'],...directions()],flag('nell'))),
   choice('Take my hand.',()=>scene([['The bench','Your fingers pass through the blue light of her glove.'],[N,'Close. We’ll need a little more time.'],...directions()],()=>{g.learn('hand');g.learn('nell')}))
  ])
 case 'ledger':
  return scene([
   ['Repair book  ·  24 December','First the star in the warm shop. Then a wing where the glass is blue. Last, the old moon back in the warm.'],
   [V,'Three bells on the long bench. Dad used to make us play for our supper.']
  ],flag('ledger'))
 case 'clock':
  g.emit('tone',293.66)
  return note('The grandfather clock','The hands insist it’s a minute to midnight. Behind the face is a strip of paper. “Begin with the star.”')
 case 'press':
  return note('Returned to sender','In a tray under the stamping arm, hundreds of identical envelopes. The one on top has your handwriting.')
 case 'rook':
  if(!f.nell)return scene(caption(R,'That telephone has been going all winter. Would you mind getting it?'))
  if(f.stamp)return scene(caption(R,'I can hear the train from here. Smells like a thunderstorm. Take the gate by the tall clock.'))
  if(f.rook)return scene(caption(R,'Slip through the sorting shutter in Glitch, then come back here to open box 404. And mind the ceiling.'))
  return scene([
   [R,'Mei. We’ve had a letter for you since before I took this job.'],
   [V,'How long have you been here?'],
   [R,'According to my pay slip? Six minutes. According to my feet? Years.'],
   [R,'Box 404. The shutter only opens on the other side. The key only turns here. You can manage the rest.']
  ],flag('rook'))
 case 'safe':
  if(!f.rook)return note('Box 404','A tiny brass lock. Ask the postmaster at the Christmas counter for the key.')
  return scene([
   ['Box 404','An envelope addressed to two sisters. Inside is the return half of a train ticket. “Passenger count exceeds capacity.”'],
   [V,'She wasn’t lost. Somebody took her name off the list.'],
   ['The envelope','The address glows through your glove. There’s room for one line beneath your name.']
  ],null,[
   choice('Write Yun’s name.',()=>{g.learn('signed');g.learn('stamp')}),
   choice('Leave space for everyone.',flag('stamp'))
  ])
 case 'bar':
  return scene([
   ['Esme','She used to sit on that end stool for hours. Kept asking me to play the same three notes.'],
   [V,'Can you still play them?'],
   ['Esme','Star. Wing. Moon. A high note in the middle. I put the machine behind the bar when the ceiling started leaking.']
  ],()=>{g.learn('cafe');g.emit('melody')})
 case 'jukebox':
  g.emit('melody')
  return scene([['A scratched recording','A piano plays. In the space between the second and third notes, two girls burst out laughing.'],[V,'I never heard Dad laugh so hard.']],flag('music'))
 case 'gate':
  if(!f.nell||!f.spring||!f.stamp)return note('Clock gate',!f.nell?'A telephone number is engraved on the lock. Somewhere behind you, a bell rings.':'A spiral and a postmark are cut into the lock. Look in Meridian Clocks and Shenzhen Post.')
  return scene([
   [N,'Listen. When the clock sees you, it sends its hounds. They’ll follow your shadow through a wall.'],
   [V,'Then I’ll give them the wrong shadow.'],
   ['The watch','Each time you change reality, an echo of you stays behind for a few seconds. The hounds go for it first.']
  ],()=>{g.learn('gate');g.emit('open')})
 case 'reader':
  if(f.ticket)return note('Departure register','Carriage four carries every name no one in Shenzhen remembers.')
  return scene([
   ['Night Express','The machine stamps your ticket. A ribbon of names runs out onto the roof.'],
   [N,f.signed?'You put my name back. For a moment I could feel the cold.':'There’s a blank line here. I remember all their names, Mei. I’ll fill it in.'],
   [N,'Stay in Glitch until we stop. When the far platform lines up, switch back to the snow.']
  ],()=>{g.learn('ticket');g.emit('train')})
 case 'hatch':
  return scene([['Carriage four','One small glove. A tangerine wrapped in paper. A punch card printed with two words. “Keep everyone.”']],flag('hatch'))
 case 'porter':
  if(f.porter)return scene(caption(P,'Step on one pedal. Leave your echo there and cross to the other. The two notes have to overlap.'))
  return scene([
   [P,'Tickets, please.'],
   [V,'You’ve got a train full of people the town erased. Why didn’t you take them home?'],
   [P,'I tried that once. The Bellwether turned us back. It thinks the town will collapse if it stores another day.'],
   [P,'The choir used to calm it. Try the two pedals in the nave, beyond those doors. One for you, one for your echo.']
  ],flag('porter'))
 case 'station':
  return note('Departures','Last departure, 23.59. A strip of masking tape covers the destination. Under it, in pencil, “Tomorrow.”')
 case 'box':
  if(!f.harmony)return note('Two voices','The cylinder won’t turn. A brass thread runs from each end, back across the nave to the two pedals.')
  if(f.choir)return note('The music box','The two parts of the tune run together now.')
  return scene([
   [N,'That’s us singing. He kept a copy.'],
   ['Dad’s recording','“Mei, if it comes after you, stay close to the bells. Let it charge. Leave your echo just as it strikes.”'],
   ['Dad’s recording','“Do that three times and you can get to the pendulum. Whatever you decide, make it your choice this time.”']
  ],()=>{g.learn('choir');g.emit('open')})
 case 'end':{
  const opts=[
   choice('Give Yun my place in town.',()=>g.conclude('home')),
   choice('Leave together on the train.',()=>g.conclude('open'))
  ]
  if(letterCount(g)===3)opts.unshift(choice('Use the three return addresses.',()=>g.conclude('all')))
  return scene([
   [N,'The clock has one space left. Give me yours and they’ll forget you instead.'],
   [V,'Or we leave on the train and find out where it goes.'],
   [N,letterCount(g)===3?'Wait. Those three letters. They all have return addresses outside Shenzhen. We could send the memories out and bring everyone back.':'If we had all three letters from town we could send the memories somewhere else.'],
   [V,'Christmas is over in one second. I think I know what to do.']
  ],null,opts)
 }
 case 'after':
  return scene([
   [N,g.ending==='home'?'They don’t remember your name. So I told them. We can keep telling them.':g.ending==='open'?'Look out the window. We get to keep the whole village in here.':'Esme’s looking for chairs. The conductor’s bringing his entire family.'],
   [V,endings[g.ending].line]
  ],flag('farewell'))
 }
}

function directions(){
 return [[N,'The clock gate needs Dad’s spring and a return address. Look in his workshop and the post office. Either one first.'],[V,'And if I get lost?'],[N,'Listen to your watch. Follow the sound it makes.']]
}
