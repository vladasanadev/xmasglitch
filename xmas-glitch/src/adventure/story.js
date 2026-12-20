import {BOTH, WINTER, FAULT,dist} from './math.js'
import {stops} from './lastpost.js'
import {quay} from './quay.js'
import {railAt,swingAt,liftAt,RIDE} from './plan.js'

export const fragments=[
 ['call','The voice','A call from the far side of the street. The clock started counting again when I said her name.'],
 ['spring','The tune','We used to play three bells at Dad’s shop. I still remember which one had a crack.'],
 ['stamp','The address','The station has sent out the same envelope 403 times. This time it knows where to find us.'],
 ['ticket','The passenger','On the other side of the punched ticket, a list of everyone the town forgot.'],
 ['choir','The harmony','We held both halves of a single chord. The clock is listening.']
]
export const letters=[
 ['river','For the ferryman','If the river freezes again, bring your skates. I never did teach you to stop. Love, Ma.'],
 ['court','For Esme','The doll has both eyes now. You can pick her up whenever you like. I kept the chipped blue one in a tin for you.'],
 ['yard','For the night porter','Sunday, platform four. I have your coat. You can keep the ticket. I want you to stay.']
]
export const chimes=[
 {name:'Moon',z:-3.23,world:0,hz:293.66},
 {name:'Star',z:-6,world:0,hz:440},
 {name:'Wing',z:-8.79,world:1,hz:659.25}
]
export const melody=[1,2,0]
export const resonators=[
 {name:'west',x:-9,z:-313,realm:0},
 {name:'east',x:8.91,z:-313,realm:1},
 {name:'north',x:0,z:-327,realm:0}
]
export const endings={
 home:{name:'A place at the table',title:'December 25',line:'For the first time in twelve years, I woke up and found two cups by the stove.'},
 open:{name:'The first train out',title:'Beyond Shenzhen',line:'Nobody knew what came after the edge of the map. Yun called dibs on the window seat.'},
 all:{name:'No undelivered mail',title:'Everyone came home',line:'By morning we had run out of chairs. We opened the doors of the café and carried the tables into the street.'}
}
const sites=Object.fromEntries(stops.map(o=>[o.id,{...o,realm:BOTH}]))
function place(id,label,x,y,z,realm=BOTH,radius=2.28){
 sites[id]={id,label,x,y,z,realm,radius}
}
place('phone','Answer the telephone',2.8,1.45,8,BOTH,2.751)
place('nell','Talk to Yun',-2.16,1.49,2.94,FAULT,2.63)
place('bench','Inspect the bench',-2.8,.85,2,WINTER)
place('tree','Read the gift tag',-5.5,1.65,-5.5,BOTH,4.37)
place('ledger','Read the repair book',-16.9,1.28,-8.71)
place('clock','Wind the grandfather clock',-15.05,1.53,-2.64)
for(let j=0;j<chimes.length;j++)place('chime'+j,'Ring the '+chimes[j].name.toLowerCase()+' bell',-22.24,1.67,chimes[j].z,BOTH,2.09)
place('rook','Talk to Rook',17.63,1.54,-7.02,WINTER,2.43)
place('safe','Open box 404',23.57,1.17,-5,WINTER)
place('press','Examine the cancellation stamp',17.4,1.41,-2.09)
place('bar','Ask about the music box',21.21,1.54,10.76,WINTER,2.64)
place('jukebox','Play the recording',24.5,1.36,11,FAULT,2.33)
place('court','Unfold the paper crane',-21.41,.91,18.36,WINTER)
place('yard','Unfold the paper crane',22.8,.93,-12.465,FAULT)
place('river','Unfold the paper crane',-3.03,.96,24.82)
place('shipbell','Ring the ship’s bell',quay.bellX,quay.deck+1.32,quay.bellZ-.37,BOTH,2.064)
place('gate','Unlock the clock gate',0,1.44,-24.2,BOTH,3.5)
place('roofs','Reach the rooftops',0,6,-46)
place('launch','Cross to the train',0,6,-73.38,BOTH)
place('reader','Punch the ticket',1.08,7,-86.9,FAULT)
place('hatch','Open the roof hatch',-1.23,6.6,-98.35,FAULT)
place('arrival','Reach the snow platform',0,6,-217.5,WINTER)
place('porter','Speak to the conductor',-6.09,7.42,-226.96,WINTER,2.65)
place('station','Check the departure board',5.39,7.45,-229,BOTH)
place('choir','Enter the choir',0,6,-278)
place('left','Stand on the west pedal',-4.91,6.14,-282,WINTER)
place('right','Stand on the east pedal',4.91,6.14,-282,FAULT)
place('box','Turn the music box',0,7.29,-293.93,BOTH)
place('tower','Enter the belltower',0,6,-307.35)
place('end','Set the clock',0,7.44,-330.87,BOTH,2.54)
place('after','Find Yun',-2.16,1.49,2.91,WINTER,2.58)
for(let j=0;j<3;j++){
 const {name,x,z,realm}=resonators[j]
 place('stone'+j,'Tune the '+name+' bell',x,7.66,z,realm,3.6)
}
export {sites}

const passive=new Set(['roofs','launch','arrival','choir','left','right','tower','stone0','stone1','stone2'])
export const letterCount=g=>letters.reduce((n,[key])=>n+Number(!!g.flags[key]),0)
export const fragmentCount=g=>fragments.reduce((n,[key])=>n+Number(!!g.flags[key]),0)
export function target(g,key){
 const o=sites[key]
 if(!o)return null
 if(key==='reader'||key==='hatch')return {...o,x:o.x+swingAt(g.ride),y:o.y+liftAt(g.ride),z:railAt(g.ride)+(key==='reader'?-4.3:-15.75)}
 return o
}
export function possible(g,k){
 const f=g.flags
 if(passive.has(k))return false
 if(k==='phone')return !f.call||!!g.ending
 if(k==='nell')return !!f.call&&!g.ending
 if(k==='after')return !!g.ending
 if(k==='gate')return !f.gate
 if(k==='end')return !!f.silence
 if(k==='hatch'||k==='reader')return !f.arrived&&g.floor?.kind==='car'
 if(k==='safe')return !f.stamp
 if(letters.some(([id])=>id===k))return !f[k]
 if(k.startsWith('chime'))return !f.spring
 return true
}
export function nearest(g){
 if(g.rider||g.rewind>0||g.dialogue||g.boss&&!g.flags.silence)return null
 let best=Infinity,item
 for(const k in sites){
  const site=sites[k]
  if(Math.abs(site.z-g.z)>6&&k!=='hatch'&&k!=='reader')continue
  if((site.realm!==BOTH&&site.realm!==g.world)||!possible(g,k))continue
  let o=target(g,k),d=dist(o,g)
  if((k==='westStop'||k==='eastStop')&&g.z< -13.226)continue
  if(d>=o.radius||Math.abs(g.y+1-o.y)>1.89||d>best)continue
  const gap=g.space.cast(g,g.x,g.y+1.36,g.z,o.x,o.y,o.z,.012)
  if((1-gap)*d>Math.max(.93,o.radius*.41)&&k!=='tree')continue
  if(k==='shipbell'){
   const active=g.signalUntil>g.age
   if(g.flags.ferryman)o={...o,label:'Read the ferryman’s reply'}
   else if(g.world&&active)o={...o,label:'Answer with a long ring'}
   else if(g.world&&!g.ending)o={...o,label:'Read the brass plate'}
   else if(!g.ending)o={...o,label:active?'Repeat the signal':'Ring three times'}
  }
  if(['court','yard','river'].includes(k)&&g.flags[k])o={...o,label:'Read the letter again'}
  if(k==='phone'&&g.flags.call)o={...o,label:'Listen again'}
  if(k==='after')o={...o,label:'Talk to Yun'}
  if(k==='reader'&&g.flags.ticket)o={...o,label:'Read the passenger list'}
  best=d;item=o
 }
 return item
}

function objective(g,k,title,detail,secondary=null){
 return {title,detail,site:target(g,k),secondary:target(g,secondary)}
}
export function currentCase(g){
 const f=g.flags,w=g.world,a=(...x)=>objective(g,...x)
 if(g.z>26.38&&!f.ferryman&&!g.ending){
  if(g.signalUntil>g.age)return a('shipbell',w?'Give one long ring':'Switch to Glitch','Answer the bell before the last note fades.')
  return a('shipbell','Call the ferryman',w?'The first three notes belong to Christmas.':'Take the gangway to the brass bell at the bow.')
 }
 if(g.ending)return a(f.farewell?null:'after',f.farewell?'Christmas morning':'Return to the bench',f.farewell?'Shenzhen is yours to explore.':'Find Yun by the giving tree.')
 if(!f.call)return a('phone','Answer the ringing phone','The red phone by the tree is ringing with Yun’s secret knock.')
 if(!f.nell)return a('nell',w?'Find Yun by the bench':'Look for Yun in Glitch',w?'Talk to your sister under the big tree.':'Change reality and find your sister by the empty bench.')
 if(!f.stamp&&f.rook&&g.x>12.28&&g.z>1&&g.z<5){
  return a('safe','Find the parcel door',w?'Walk past the steam. The lit doorway on the north wall leads to box 404.':'Shift into Glitch in the alley to see the way through.')
 }
 if(!f.spring&&!f.stamp){
  const nearPost=g.x>5||f.rook&&!f.ledger
  if(g.x>11&&g.z>=-11&&g.z<=1||g.x< -11&&g.z>=-12&&g.z<=0){
   if(g.x>0)return postGoal(g,a)
   return workshopGoal(g,a)
  }
  return a(nearPost?'rook':'ledger','Investigate the two shops',w?'Chrono Relay is west of the tree. Dead Letters is across the square to the east.':'Look west for Meridian Clocks and east for Shenzhen Post. Visit either one first.',nearPost?'ledger':'rook')
 }
 if(f.stamp&&g.x>21.27&&g.z>=-11&&g.z<=1)return a('rook','Leave the sorting room',w?'Use the open shutter or the parcel door in the south wall.':'Switch to Glitch to pass through the shutter.')
 if(!f.spring)return workshopGoal(g,a)
 if(!f.stamp)return postGoal(g,a)
 if(!f.gate)return a('gate','Open the clock gate',g.letters<3?
  'The gate is north of the square. Three optional letters unlock another ending. Check your journal before you board.':
  'Set the spring and the address into the gate at the north end of the square.')
 if(!f.ticket){
  if(g.floor?.kind==='car')return a('reader','Punch your ticket','The brass reader is near the front of the last carriage.')
  if(g.z> -43)return a('roofs','Climb to the rooftops','The stairs run under the clock. A second flight runs along the east wall.')
  if(g.z> -56.6)return a('launch','Lose the hounds',w?'Take the eastern roof in Glitch. Change reality to leave a decoy.':'Take the western roof in Christmas. Change reality to leave a decoy.')
  if(g.z> -68)return a('launch','Reach the red signals',w?'The outer roofs hold here.':'Slide under the middle beam or use a side roof in Glitch.')
  return a('launch','Jump onto the Night Express',w?'The last carriage is below the signals. Run and jump.':'Run and jump from between the signals. Switch in midair to land on the train.')
 }
 if(!f.arrived){
  if(g.ride<RIDE-.16)return a('arrival','Ride through the breach','Stay in Glitch until the last stop. Explore the carriage roofs.')
  return a('arrival','Step into the snow','Switch to Christmas over the station to leave the train.')
 }
 if(!f.porter)return a('porter','Find the conductor','Look for the lantern on the west platform in Christmas.')
 if(!f.harmony){
  if(g.z> -274)return a('choir','Enter the choir','Walk north through the arch, past the two fir trees.')
  if(g.echo?.held||g.plate>=0){
   const west=g.echo?.held?g.echo.held==='left':g.plate===0
   return a(west?'right':'left',g.echo?.held?'Reach the opposite pedal':'Leave an echo here',g.echo?.held?'Run to the lit pedal before the echo fades.':'Switch reality while standing on the pedal, then cross the aisle.')
  }
  return a(w?'right':'left','Play both pedals together','Step onto a glowing floor pedal. Your echo can hold a note in the other world.')
 }
 if(!f.choir)return a('box','Wind the music box','The brass cylinder holds the last fragment.')
 if(!f.silence){
  if(!g.boss)return a('tower','Meet the Bellwether','Follow the chimes through the organ doors.')
  const j=g.boss.hits,r=resonators[j]
  return a('stone'+j,g.boss.lock?'Shift away from the strike':w===r.realm?'Lure it to the '+r.name+' bell':'Enter '+(r.realm?'Glitch':'Christmas'),'Stand inside the bell’s circle. When the stag lowers its head, switch to leave a decoy.')
 }
 return a('end','Decide what midnight means','Turn the pendulum at the far end of the belltower.')
}
function workshopGoal(g,a){
 if(!g.flags.ledger)return a('ledger',g.world?'Search Chrono Relay':'Search Meridian Clocks','Look for the repair book on the long desk in the west shop.')
 const j=melody[g.notes],next=chimes[j]
 return a('chime'+j,'Play the family tune',g.flags.cafe||g.assist?'Star in Christmas, Wing in Glitch, Moon in Christmas.':'Three bells, two worlds. Check the repair book or ask at the café.')
}
function postGoal(g,a){
 if(!g.flags.rook)return a('rook','Speak to the postmaster',g.world?'Go east to Dead Letters. Shift to Christmas to speak to Rook.':'Find Rook behind the counter in Shenzhen Post, east of the tree.')
 const beyond=g.x>21.4
 return a('safe','Find P.O. box 404',beyond?'Open the brass box in Christmas.':'Cross the sorting shutter in Glitch. The box is on the far side.')
}
export function chapter(g){
 if(g.ending)return 'Epilogue'
 if(g.z< -299)return 'V   /   Midnight'
 if(g.z< -208&&g.flags.ticket)return 'IV   /   The broken choir'
 if(g.aboard||g.flags.ticket)return 'III   /   Night Express'
 if(g.z< -26)return 'II   /   Glass rooftops'
 return 'I   /   The missing sister'
}
export function district(g){
 if(g.z> -24){
  if(g.z>34.113)return g.world?'Return 404':'The Starling'
  if(g.z>26.38)return 'Night ferry'
  if(g.z>22)return 'The frozen quay'
  if(g.x< -12&&g.z>=-12&&g.z<0)return 'Meridian Clocks'
  if(g.x>12&&g.z>=-11&&g.z<1)return 'Shenzhen Post'
  if(g.x>12&&g.z>=5&&g.z<=17)return 'Candle Café'
  return 'Shenzhen Bay'
 }
 if(g.z> -43)return 'Clock gate'
 if(g.z> -75)return 'The glass roofs'
 if(g.aboard||g.z> -208)return 'Night Express'
 if(g.z> -274)return 'Platform four'
 if(g.z> -300)return 'The broken choir'
 return 'Midnight Spire'
}
