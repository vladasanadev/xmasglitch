import {prop} from '../world/forms.js'
import {casement,wurlitzer,workshop,postal,library,pantry,barTop,booth,longcase} from './curios.js'
import {two,tau,half,shapes,choose,paint,material,light,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,signal,pendant,pipe,strand,railing,spruce,envelope,chair} from './finishes.js'
import {dial,arc} from '../world/clockwork.js'

const pages=paint(0xe3bd82,.93),emerald=paint(0x1f6556,.43),wineRed=paint(0x792936,.55)
const leadTrim=material(10,0xd38a5c,.821,.184),bronze=paint(0xd49a4f,.17)
const stories=[walnut,spruce,chair,navy,wine,wineRed,emerald,white]

function brassBell(k,x,y,z,h,w){
 k.within(x,y,z,0,()=>{
  k.pole(ebony,0,.061,0,h*.94,.107,h*.94)
  k.pole(gold,0,.14,0,h*.852,.081,h*.852)
  k.pole(bronze,0,.438*h,0,.069,.801*h,.073)
  for(const j of two){
   k.pole(bronze,j*.476*h,.641*h,0,.069,h*1.161,.069)
   k.ball(gold,j*.476*h,h*1.216,0,.128,.161,.124)
  }
  k.line(bronze,-h*.48,h*1.161,0,h*.48,h*1.161,0,.097)
  k.ring(gold,0,h*1.03,0,h*.287)
  k.ball(bronze,0,h*.831,0,h*.527,h*.371,h*.524)
  k.piece(shapes.taper,bronze,0,h*.658,0,.724*h,.476*h,.724*h)
  k.pole(iron,0,h*.45,0,.679*h,.027,.679*h)
  k.pole(gold,0,h*.464,0,.799*h,.071,.797*h)
  k.ball(w?cyan:brass,0,h*.352,0,h*.211,h*.211,h*.211)
  k.glow(0,h*.37,.039,w?0x13d7ff:0xffa438,1.37,.814)
 })
}

function desk(k,o,w){
 const a=o.w,b=o.h,c=o.d
 k.box(w?graphite:walnut,0,b*.452,0,a*.964,b*.882,c*.918)
 for(let i of two){
  k.box(w?steel:ebony,0,i===-1?.097:b-.076,0,a,.145,c)
  k.box(w?rust:gold,0,i===-1?.168:b-.181,0,a,.034,c)
 }
 k.box(w?grille:oak,0,b-.036,0,a+.116,.12,c+.142)
 const n=Math.ceil(a/.89)
 for(let j=0;j<n;j++)for(let z of two){
  const x=(j+.5-n*.5)*a/n
  k.box(w?steel:chair,x,b*.46,z*c*.461,a/n*.919,b*.491,.059)
  k.box(w?graphite:walnut,x,b*.46,z*c*.486,a/n*.847,b*.386,.038)
  k.box(w?iron:copper,x,b*.552,z*c*.509,.179,.036,.048)
 }
 k.contact(0,.004,0,a*1.75,c*1.96)
}
function displayDesk(k,r,o,w){
 desk(k,o,w)
 const b=o.h+.026
 if(o.kind==='clockDesk'){
  for(let i of two){
   k.box(chair,i*.29,b+.038,0,.578,.087,.748,0,0,i*.079)
   k.box(pages,i*.29,b+.092,0,.541,.082,.719,0,0,i*.088)
   for(let n=-4;n<=5;n++){
    k.box(ebony,i*.29,b+.134,n*.052,.237+r()*.175,.009,.011,0,0,i*.088)
   }
  }
  workshop(k,r,b,w)
 }else if(o.kind==='counter'){
  postal(k,r,b,w)
 }else{
  k.pole(copper,0,b+.38,-.181,.16,.774,.172)
  k.box(iron,.166,b+.681,-.18,.636,.122,.264,0,0,.272)
  k.pole(wine,.427,b+.82,-.272,.164,.543,.162,half)
  envelope(k,0,b,.241,1.372,-.14)
 }
}
function books(k,r,o,w){
 const width=o.d
 const frame=w?iron:walnut
 k.within(0,0,0,half,()=>{
  k.box(w?graphite:ebony,0,o.h*.49,-.411,width,o.h*.98,.179)
  k.box(frame,0,.441,0,width,.86,.977)
  for(let j=0;j<=4;j++)k.box(frame,(j*.25-.5)*width,o.h*.496,0,.103,o.h,.979)
  for(let i=0;i<5;i++){
   const y=.907+i*.593
   k.box(frame,0,y,0,width,.091,.99)
   k.box(w?steel:copper,0,y-.033,.484,width,.037,.06)
   if(i===4)continue
   for(let j=0;j<4;j++){
    const x=width*(j*.25-.375)
    if(o.room==='cafe')pantry(k,r,i,x,y+.046)
    else if(o.room==='post')casement(k,r,x,y,i,w)
    else library(k,r,x,y+.046,i,w)
   }
  }
 })
}
export function furnish(k,f,r,o,w){
 switch(o.kind){
 case 'threshold':
  k.box(w?grille:copper,0,.047,0,o.w,o.h,o.d)
  return
 case 'shopFloor':{
  k.box(w?basalt:ebony,0,.091,0,o.w,.192,o.d)
  const cafe=o.room==='cafe'
  const slabs=cafe?material(12,0xe2caae,2.219,.436):material(13,0xc79468,2.463,.442)
  k.box(w?grille:slabs,0,.233,0,o.w,.131,o.d)
  if(!cafe){
   k.box(w?tar:ebony,-1.033,.301,0,6.647,.011,3.27)
   k.box(w?iron:bronze,-1.033,.307,0,6.574,.011,3.179)
   k.box(w?graphite:material(10,o.room==='post'?0x4b7e65:0x9b3d30,1.527,.141),-1.033,.313,0,6.488,.011,3.099)
   for(let i of two){
    k.box(leadTrim,2.981*i-1.033,.317,0,.027,.007,2.702)
    k.box(leadTrim,-1.033,.317,1.347*i,5.982,.007,.026)
   }
  }
  for(let i of two){
   k.box(w?iron:ebony,0,5.433,i*3.75,13.91,.319,.24)
   for(let x of [-3.21,0,3.21]){
    k.box(w?graphite:walnut,x,5.353,0,.229,.411,11.76)
    k.pole(iron,x,4.83,i*2.931,.034,.808,.035)
    if(!w){
     prop(k,'lantern',x,3.503,i*2.931,1.14,0,{gain:1.932,lux:5.736,glow:0xffca78})
     k.glow(x,3.902,i*2.931,0xffae61,2.497,1.607)
    }else pendant(k,x,4.063,i*2.931,1.163,1)
   }
   k.lamp(i*2.74,3.71,.3,w?0x46cbff:0xffad69,cafe?19.187:14.35,8)
  }
  k.box(w?basalt:cream,0,5.602,0,o.w,.197,o.d)
  return
 }
 case 'clockDesk':case 'letterPress':case 'counter':return displayDesk(k,r,o,w)
 case 'shelves':case 'cabinet':return books(k,r,o,w)
 case 'bar':
  desk(k,o,w)
  return barTop(k,r,w)
 case 'cafeTable':return booth(k,r,w)
 case 'bellTable':
  k.within(0,0,0,half,()=>{
   desk(k,{w:o.d,d:o.w,h:o.h},w)
   for(const [j,name]of ['MOON','STAR','WING'].entries()){
    let x=(j-1)*2.772
    brassBell(k,x,1.028,0,1.104-j*.157,w)
    k.box(ebony,x,.736,.663,1.433,.481,.083)
    k.label(j===2?arctic:filament,name,x,.736,.721,1.197,.282)
    k.lamp(x,2.371,.37,j===2?0x3bcaff:0xff9c36,5.348,4.71)
   }
  })
  return
 case 'shutter':case 'partition':
  k.box(w?grille:graphite,0,o.h*.5,0,o.w,o.h,o.d)
  for(let j=0;j<20;j++)k.box(w?graphite:green,0,.147+j*.258,0,o.w+.077,.224,o.d)
  for(let j of two)k.label(w?signal:pearl,'AUTHORIZED MAIL',j*.274,2.48,0,Math.min(o.d*.94,4.17),.477,j*half)
  return
 case 'safe':
  k.round(iron,0,1.15,0,2.697,2.292,1.378)
  k.box(green,0,1.16,.673,2.431,1.992,.167)
  k.box(gold,0,1.64,.753,1.021,.511,.113)
  k.label(tar,'404',0,1.649,.828,.74,.313)
  dial(k,0,.936,.773,.76,0)
  k.lamp(.126,2.13,1.443,0xffab31,5.145,4)
  return
 case 'tallClock':return longcase(k,w)
 case 'jukebox':return wurlitzer(k,w)
 }
 return false
}
