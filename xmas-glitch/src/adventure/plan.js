import {cars} from './traffic.js'
import {rails} from './postline.js'
import {quayPlan} from './quay.js'
import {Space} from './space.js'
import {HALF, BOTH, WINTER, FAULT, smooth} from './math.js'

export const cordon=Array.from({length:12},(_,i)=>{
 const yaw=HALF*i/3,r=3.526
 const x=r*Math.sin(yaw),z=r*Math.cos(yaw)
 return {x,z,yaw,span:2*r*Math.tan(HALF/6)}
})

export const START={x:0,y:0,z:15}
export const RAIL_START=-82.6, RAIL_END=-217.5, RIDE=13.5
export const railAt=t=>RAIL_START+(RAIL_END-RAIL_START)*smooth(t/RIDE)
export const swingAt=t=>2.51*Math.sin(2*Math.PI*smooth(t/RIDE))
export function liftAt(t){
 if(t<=0||t>=RIDE)return 0
 const p=smooth(t/RIDE)
 // Clear the archive portal before climbing above the signal cables.
 return 1.65*Math.sin(p*Math.PI)**2+4.74*smooth((p-.25)/.29)*(1-smooth((p-.57)/.35))
}
export const townBounds=[-26,26,-24,26]
export const rooms=[
 {id:'workshop',side:-1,z:-6,depth:12,name:'Meridian Clocks'},
 {id:'post',side:1,z:-5,depth:12,name:'Shenzhen Post'},
 {id:'cafe',side:1,z:11,depth:12,name:'Candle Café'}
]
function room(p,r){
 const {side,z,depth,id}=r,door=3
 const body={room:id,side}
 const wing=(depth-door)*.5
 for(const sign of [-1,1]){
  p.box('shopFront',side*12,0,z+sign*(wing+door)*.5,.5,5.4,wing,{...body,sign})
  const end=z+sign*(depth-.38)/2
  if(id==='post'&&sign===1){
   // Original parcel port. The wicket survives as a pedestrian route
   // through the back of the sorting room in the failed simulation.
   const leaf=(x,y,w,h)=>p.box('shopWall',x,y,end,w,h,.38,{...body,sign})
   leaf(16.85,0,9.20,5.38)
   leaf(24.405,0,3.21,5.38)
   leaf(22.125,2.67,1.35,2.71)
   p.box('wicket',22.125,0,end,1.35,2.67,.38,{visible:false,realm:WINTER})
  }else p.box('shopWall',side*19.13,0,end,13.76,5.38,.38,{...body,sign})
 }
 p.box('shopDoor',side*12,3.11,z,.51,2.29,door,body)
 p.box('shopWall',side*25.834,0,z,.33,5.41,depth,body)
 p.box('shopUpper',side*19,5.38,z,14,7.36,depth,body)
 p.box('shopFloor',side*19,-.21,z,13.54,.299,depth-.2,body)
 p.box('threshold',side*12,.016,z,1.28,.086,3.14,body)
 for(const i of [-1,1]){
  const length=id==='cafe'?9.33:8.07
  p.box(id==='cafe'?'shelves':'cabinet',side*(13.03+length*.5),.091,z+i*5,1.02,3.37,length,
   {room:id,sign:i,yaw:i*HALF})
 }
}

// The road is cambered into two raised promenades. Gaps at the side
// streets preserve a flush path to the freight yard and riverside.
export const promenade=[[ -22.65,-18.31 ],[ -12.73, .12 ],[ 2.22,17.83 ]]
export const curb=.106,curbEdge=6.21
export function grade(x,z){
 return Math.abs(x)>curbEdge&&Math.abs(x)<11.99&&promenade.some(([a,b])=>z>a&&z<b)?curb:0
}
// Door travel is measured from the moment the last tumbler releases.
// Returning to a checkpoint restores the open gate without replaying it.
export function gateOffset(g){
 if(g.unlock==null)return g.flags.gate?1:0
 return smooth((g.age-g.unlock-.495)/1.716)
}
export const gateSlide=t=>3.646*t,gateRecess=t=>-.613*smooth(t*4)
function gate(p){
 const opts={mobile:true,when:g=>gateOffset(g)<1}
 p.doors=[-1,1].map(side=>p.box('gate',side*1.65,0,-24.244,3.3,6.6,1.31,{...opts,side}))
 p.doors.push(p.box('gate',0,.864,-23.73,1.962,2.02,.37,{...opts,side:0}))
}
export function syncGate(g){
 const t=gateOffset(g)
 for(const leaf of g.space.doors){
  leaf.x=leaf.side*1.65+(leaf.side||-1)*gateSlide(t)
  leaf.z=(leaf.side?-24.244:-23.73)+gateRecess(t)
 }
}
function village(p){
 // The public streets, interior floor, canal edge and north arcade share a datum.
 p.box('street',0,-.79,1,52,.79,50)
 p.box('riverWall',0,-8.31,26.08,53,9.79,.59,{collide:false,camera:false})
 for(const sign of [-1,1]){
  p.box('blockWall',sign*26.58,-.51,1,.98,7.4,51,{side:sign})
  p.box('clockWing',sign*14.94,0,-25.58,22.12,13,3.55,{side:sign})
  p.box('gatePier',sign*4.15,0,-25.44,1.84,18,4.48,{side:sign})
  // The plinth and hood protrude into the square beyond the wall.
  p.box('footing',sign*4.15,0,-22.963,2.24,1.069,.599,{visible:false})
  p.box('buttress',sign*4.15,1.069,-23.077,2.071,4.27,.619,{visible:false})
  p.box('sills',sign*8.536,0,-23.548,6.877,3.47,.466,{visible:false})
  p.box('hotel',sign*19,0,-21.28,14,10.9,5.63,{side:sign,style:sign<0?2:1})
  p.box('hotel',sign*19,0,22.81,14,8.9,6.35,{side:sign,style:sign<0?3:0})
  for(const [start,end] of promenade){
   p.box('walk',sign*(11.99+curbEdge)/2,-.16,(start+end)/2,11.99-curbEdge,.16+curb,end-start,{side:sign})
  }
  p.box('lamppost',sign*7.18,curb,16.7,.49,4.18,.49,{side:sign})
  p.box('lamppost',sign===1?8.147:-7.18,curb,sign===1?5.316:2.87,.49,4.13,.49,{side:sign})
  p.box('lamppost',sign*7.18,curb,-12,.49,4.13,.49,{side:sign})
  p.box('lamppost',sign*6.97,curb,-21.05,.49,4.13,.49,{side:sign})
  p.box('pine',sign*9.84,curb,-20.82,1.34,5.43,1.34)
  p.box('pine',sign*10.19,0,23.89,1.17,4.75,1.17)
  for(const [x,z,h] of [[9.84,-20.82,5.43],[10.19,23.89,4.75]]){
   p.box('boughs',sign*x,.69,z,.439*h,.52*h,.439*h,{visible:false,collide:false,realm:WINTER})
  }
  p.box('riverside',sign*8.02,0,24.08,2.4,1.12,.69,{yaw:Math.PI})
  p.box('cart',sign*19.72,0,-16.972,2.08,2.46,4.43,{yaw:HALF,side:sign})
 }
 p.box('gateRoof',0,6.51,-25.53,8.1,17.16,4.6)
 p.box('hotel',-19,0,9.48,14,10.7,15.13,{side:-1,style:4})
 for(const r of rooms)room(p,r)
 p.box('tree',-5.5,0,-5.5,3.44,13.9,3.44)
 // Keep a jumping visitor off the gifts and below the revolving switches.
 p.box('presents',-5.5,.22,-5.5,5.35,4.1,5.35,{yaw:.07,visible:false,camera:false})
 for(const {x,z,yaw,span} of cordon)p.box('cordon',x-5.5,0,z-5.5,span+.045,2.22,.081,{yaw,visible:false,camera:false})
 p.box('boughs',-5.5,.786,-5.5,6.48,3.56,6.48,{visible:false,collide:false,realm:WINTER})
 p.box('dais',-5.5,0,-5.5,5.21,.38,5.21,{yaw:.07})
 p.box('phone',2.8,0,8,1.17,2.62,1.12,{yaw:-.31})
 p.box('bench',-2.8,0,2,2.27,1.124,.662,{yaw:.27})
 p.box('kiosk',-9.31,curb,8.87,3.61,3.68,1.58,{yaw:HALF,style:0})
 p.box('kiosk',-9.57,curb,14.44,3.61,3.68,1.58,{yaw:HALF,style:1})
 p.box('kiosk',7.649,curb,-7.88,3.61,3.68,1.58,{yaw:-HALF,style:2})
 p.box('barrow',-4.86,0,18.23,1.73,1.19,1.27,{yaw:-.49})
 p.box('hatch',3.87,0,-16.6,2,.68,1.05,{yaw:-.22})
 p.box('postbox',11.28,curb,-2.45,.71,1.32,.71,{yaw:-HALF})
 p.box('barrow',-18,0,.69,1.73,1.19,1.27,{yaw:.02})
 p.box('shed',24.51,0,3,2.97,3.7,3.18,{side:1})
 // Back doors let the two halves of the village overlap.
 p.box('shutter',21.19,0,-5,.41,5.36,11.35,{realm:WINTER})
 for(let n of [-1,1])p.box('partition',21.19,0,-5+n*3.6,.41,5.36,4.18,{realm:FAULT})
 p.box('safe',24.13,.089,-5,2.84,2.36,1.39,{yaw:-HALF})
 p.box('counter',17.5,.089,-8.21,5.54,1.05,1.37,{shop:'post'})
 p.box('letterPress',17.37,.089,-1.84,2.23,1.32,1.37,{yaw:Math.PI})
 p.box('cabinet',-24.82,.089,-6,1.22,3.83,8.97,{room:'workshop',yaw:0})
 p.box('bellTable',-22.78,.089,-6,1.2,.941,8.46)
 p.box('clockDesk',-16.96,.089,-9.05,4.86,1.12,1.57)
 p.box('tallClock',-15.05,.089,-2.29,1.36,3.61,1.03,{yaw:Math.PI})
 p.box('bar',22.69,.089,11,8.44,1.17,1.38,{yaw:-HALF})
 for(let i of [-1,1])for(let j of [0,1])p.box('cafeTable',15.21+j*4.12,.089,11+i*2.96,2.57,1.063,1.47)
 p.box('jukebox',24.92,.089,11,1.48,2.47,1.03,{yaw:-HALF})
 // A route over the parked vehicles. Both the bonnet and the luggage
 // roof have walkable collision, and the new roofs sit lower after a shift.
 for(const [x,z,yaw,mail,on,dark]of cars){
  const body={yaw,visible:false}
  p.box('coach',x,0,z,1.916,1.123,4.665,{yaw,mail,on,dark})
  const roof=(offset,height,depth,realm)=>p.box('coachRoof',x+offset*Math.sin(yaw),1.123,z+offset*Math.cos(yaw),1.557,height-1.123,depth,{...body,realm})
  roof(mail?-1.179:-.498,mail?2.17:1.943,mail?2.137:2.244,WINTER)
  if(mail)roof(.263,1.916,.917,WINTER)
  if(!mail&&!dark)roof(-.93,2.539,.91,WINTER)
  roof(-.267,1.742,1.887,FAULT)
 }
 // Handwritten memories scattered off the direct path.
 p.box('case',-21.41,0,18.36,1.27,.811,.78,{yaw:.18})
 p.box('case',22.8,0,-12.465,1.27,.811,.78,{yaw:-.18})
 p.box('case',-3.03,0,24.82,1.27,.811,.78,{yaw:-.22})
}

function rooftop(p){
 p.box('passage',0,-1.1,-26.75,7.08,1.1,5.52)
 // 36 stone steps, rise 166.67 mm. The east stair looks out across the freight yard.
 for(let j=0;j<36;j++){
  const height=(j+1)/6,z=-29.5-(j+.5)*13.5/36
  p.box('tread',0,-1,z,7.07,1+height,13.5/36,{step:j})
  p.box('tread',9,-1,-30-(j+.5)*13/36,3.16,1+height,13/36,{step:j,service:true})
 }
 p.box('passage',6.73,-1.1,-28.69,7.42,1.1,2.65)
 for(const side of [-1,1]){
  p.box('stairSide',side*4.65,-3,side===1?-36.57:-35.19,2.13,11.59,side===1?12.85:15.61,{side})
  p.box('tower',side*13.98,-15.65,-35.18,5.87,21.32,16.13,{side})
 }
 p.box('landing',0,-11,-46,23,17,6.02)
 // The roof lanes are connected at both ends and across the suspended skywalk.
 p.box('roof',-7.5,-12.02,-53,7.74,18.02,8.08,{realm:WINTER})
 p.box('roof',7.5,-18.52,-53,7.74,24.52,8.08,{realm:FAULT})
 p.box('roof',0,-17,-59,22,23,4.76)
 p.box('roof',0,-9,-64.85,5.18,15,7.34,{realm:WINTER})
 p.box('roof',-7.5,-17,-65.11,6.19,23,8,{realm:FAULT})
 p.box('roof',7.5,-16,-65.11,5.96,22,8,{realm:FAULT})
 p.box('terrace',0,-19,-71.1,22,25,5.86)
 for(const sign of [-1,1]){
  p.box('flue',sign*8.86,6,-54,1.48,2.13,1.41,{realm:sign===1?FAULT:WINTER})
  p.box('duct',sign*4.18,6,-59,1.23,.841,2.05)
  p.box('flue',sign*9.4,6,-70.58,1.46,2.29,1.36)
 }
 p.box('lowBeam',0,7.07,-64.21,5.13,1.07,.65,{realm:WINTER})
 p.box('signal',3.23,6,-72.6,.84,3.95,.94)
 p.box('signal',-3.23,6,-72.6,.84,3.95,.94)
}

function railway(p){
 for(let car=0;car<3;car++){
  p.box('car',0,1.62,RAIL_START-car*12.963,5.19,4.38,12.97,{realm:FAULT,mobile:true,car})
 }
 p.box('engine',0,1.16,RAIL_START-40.582,4.82,6.98,16.51,{realm:FAULT,mobile:true})
 p.box('reader',1.08,6,RAIL_START-4.3,.61,.98,.62,{realm:FAULT,mobile:true})
 p.box('carHatch',-1.23,6,RAIL_START-15.75,.877,.57,1.33,{realm:FAULT,mobile:true})
 p.trainParts=p.moving.slice()
 for(let o of p.trainParts){o.homeX=o.x;o.homeY=o.y;o.homeZ=o.z;o.when=g=>!g.flags.arrived}
 for(let sign of [-1,1])p.box('approach',sign*10.6,-14,-115,8.54,39,13.1,{side:sign})
 p.box('vault',0,15.49,-115,14.2,12,13.11)
}
export function syncTrain(p,t){
 const x=swingAt(t),y=liftAt(t),z=railAt(t)-RAIL_START
 for(let o of p.trainParts){o.x=o.homeX+x;o.y=o.homeY+y;o.top=o.y+o.h;o.z=o.homeZ+z}
}

function station(p){
 p.box('concourse',0,-18,-241,23,24,66,{realm:WINTER})
 for(let side of [-1,1]){
  p.box('platform',side*8,-18,-241,7,24,66,{realm:FAULT,side})
  p.box('canopy',side*11.994,-10,-241,1.04,23,66,{side})
  p.box('seat',side*8.19,6,-224,2.27,1.124,.662,{yaw:-side*HALF})
  p.box('seat',side*8.25,6,-235,2.27,1.124,.662,{yaw:-side*HALF})
  p.box('pine',side*8.21,6,-267,1.83,6.79,1.83)
  p.box('baggage',side*9.15,6,-244.58,3.167,2.16,1.634,{yaw:-side*1.43,side})
  p.box('seat',side*8.21,6,-258.9,2.27,1.124,.662,{yaw:-side*HALF})
  p.box('newspaper',side*6.97,6,-252.84,2.779,2.862,1.681,{yaw:-side*HALF,side})
  p.box('signal',side*4.8,6,-271.5,.77,4.13,.77)
 }
 p.box('ticketOffice',6.76,6,-229,3.16,3.5,3.31,{yaw:-HALF})
 p.box('archivist',-6.76,6,-227,2.46,.97,1.39,{yaw:HALF})
 p.box('choirFloor',0,-19,-287,24,25,26.18)
 for(let side of [-1,1]){
  p.box('naveWall',side*12.6,-2,-287,1.4,25,26.3,{side})
  p.box('naveWing',side*7.97,6,-274.59,8.13,13,1.18,{side})
  p.box('organ',side*7.54,6,-298.21,8.72,14.95,3.17,{side})
  for(let z of [-280,-287,-294])p.box('column',side*8.21,6,z,1.41,12.33,1.36,{side})
  for(let i=0;i<2;i++)p.box('pew',side*5.19,6,-286-i*3,4.22,1.09,1.071,{side})
 }
 p.box('plate',-4.91,6,-282,.2*12,.098,2.4,{realm:WINTER})
 p.box('plate',4.91,6,-282,.2*12,.098,2.4,{realm:FAULT})
 p.box('choirDoor',0,6,-298.89,6.76,7.47,.64,{when:g=>!g.flags.choir})
 p.box('musicBox',0,6,-294.4,2.03,1.23,1.15)
 p.box('naveCeiling',0,21.4,-287,24.43,3.27,26.05)
 p.box('causeway',0,-11,-302,6.9,17,4.23)
 p.box('cloister',0,-14,-318,29,20,28.22)
 for(const [i,x,z]of [[0,-9,-313],[1,8.91,-313],[2,0,-327]]){
  p.box('resonator',x,6,z,2,2.86,2,{i})
 }
 for(let side of [-1,1])for(let z of [-308,-318,-328])p.box('pinnacle',side*13.04,6,z,1.8,8.1,1.8,{side})
 p.box('pendulum',0,6,-331.41,2.13,4.6,1.015)
}

// The crown is mostly air. Only the bole and the root grate block travel.
export const boulevard=[
 [-8.191,5.967,1.047,-.4417],[-8.01,-17.037,.919,2.49],[-7.727,19.63,.959,-.883],
 [8.52,3.415,1.096,-1.6367],[7.213,-17.746,1.109,2.173],[6.883,14.355,.926,1.361]
]
// x, z, quarter turns, width, height, depth. Back walls are at x=26.
export const streetFurniture=[
 ['ash',13.327,1.432,0,.809,.967,.62],
 ['crate',15.016,4.541,2,1.541,1.18,.736],
 ['beer',20.136,4.48,2,1.903,1.02,.902],
 ['ash',17.666,1.46,0,.791,.965,.605],
 ['crate',14.231,-11.574,2,1.657,.932,.898],
 ['beer',16.051,-17.934,0,1.842,1.16,.972],
 ['ash',21.261,-11.491,2,.791,.967,.605],
 ['crate',25.17,-16.769,-1,1.633,.93,.956],
 ['beer',-13.607,-12.493,2,1.848,1.06,.948],
 ['crate',-16.386,-17.839,0,1.538,.981,.891],
 ['ash',-21.928,-12.547,2,.809,.967,.621],
 ['crate',-25.331,-16.896,1,1.687,1.093,.94],
 ['beer',-15.836,17.607,0,1.741,.94,.854],
 ['ash',-24.379,19.162,2,.795,.964,.621],
 ['ash',15.438,17.467,0,.79,.965,.614],
 ['crate',23.136,19.121,2,1.611,.907,.857]
]
export function buildPlan(){
 const space=new Space()
 village(space);rooftop(space);railway(space);station(space);gate(space)
 for(const [x,z,s] of boulevard)space.box('oak',x,grade(x,z),z,.426*s,3.139,.446*s,{visible:false})
 for(const [role,x,z,turn,w,h,d] of streetFurniture)space.box('delivery',x,0,z,w,h,d,{yaw:turn*HALF,role,visible:false})
 streetClearance(space)
 quayPlan(space)
 rails(space)
 return space
}
function streetClearance(space){
 const solid={visible:false}
 for(const {side,z,depth,id} of rooms)for(const sign of [-1,1]){
  const edge=z+depth*sign/2
  const slot=(x,width,y,h,d,collision=true)=>space.box('wallFixture',side*x,y,edge+sign*d/2,width,h,d,{visible:false,collide:collision})
  const slim=id!=='post'&&sign>0
  // Skirts and cornices stop the camera backing through a window.
  slot(16.816,9.14,0,4.66,.206)
  slot(24.53,2.959,0,4.66,.197)
  slot(14.518,1.89,2.207,1.66,.437,false)
  if(!slim){
   slot(13.693,.691,1.338,.758,.551)
   slot(15.656,.918,1.169,.624,.512)
   slot(24.143,1.449,2.466,.932,.514,false)
   if(id!=='post')slot(12.834,.559,1.063,.52,.631)
   const elevated=id==='workshop'&&sign<0
   if(elevated)slot(20.481,.381,0,2.379,.323)
   slot(20.481,.571,1.046+(elevated?1.374:0),.537,.631,!elevated)
  }
 }
 // The grille projects beyond the machinery. Leave the parcel wicket
 // immediately north and the barrel store on its south side accessible.
 space.box('fanGuard',22.573,2.013,3,1.041,1.739,1.864,solid)
 space.box('fanGuard',22.866,0,3,.372,2.151,3.01,solid)
}
