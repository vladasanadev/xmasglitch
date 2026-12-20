import * as T from 'three'
import {spans as garlands} from '../world/garland.js'
import {railwaySeat} from './porter.js'
import {steamerTrunk} from './postbag.js'
import {spans} from '../adventure/quay.js'
import {two,tau,half,shapes,paint,material,light,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,signal,pendant,pipe,strand,railing,spruce,envelope,chair} from './finishes.js'
import {snowstar} from './masonry.js'
import {coach} from './coach.js'
import {stall,bench,hover} from '../world/stalls.js'
import {backplate} from './dialtone.js'
import {prop} from '../world/forms.js'
import {pavement,drift} from './paving.js'
import {parcel} from '../world/wrap.js'
import {arc,dial} from '../world/clockwork.js'

const trunk=material(3,0x594838,1.47,.21),redPaint=material(3,0xda1c14,1.438,.49),gilded=paint(0xe0ad6b,.17)
const lamp=light(0xffce85,3.41),mist=light(0x9bffff,2.417)
const slateGreen=material(8,0x254744,1.18,.77)

const stove=material(8,0xac7942,.83,.69),claret=paint(0x610d11,.371)
const signOpal=light(0xffdeab,1.462),ivory=paint(0xf4d8a0,.748)
function telephone(k,f,w){
 const frame=w?iron:redPaint,trim=w?steel:stove,wood=w?grille:ebony,lit=w?arctic:signOpal
 const fillet=w?graphite:claret,pip=w?arctic:ivory
 k.contact(0,0,0,2.924,2.943,1.063)
 k.round(basalt,0,.043,0,1.323,.115,1.331)
 k.box(iron,0,.112,0,1.216,.024,1.23)
 k.box(w?grille:slate,0,.127,.017,1.015,.012,1.063)
 k.box(frame,0,1.183,-.516,1.172,2.143,.117)
 for(let i=-4;i<=4;i++){
  k.box(wood,i*.109,1.111,-.453,.105,1.961,.049)
  if(i%2)k.box(trim,i*.109,.572,-.421,.042,.027,.01)
 }
 for(let q of two){
  for(let v of two){
   const x=q*.519,z=v*.494
   k.round(frame,x,1.165,z,.139,2.165,.149)
   k.round(fillet,q*.583,1.238,z,.033,1.746,.12)
   k.pole(fillet,x*.931,1.221,v*.567,.038,1.637,.038)
   for(let [h,s,l] of [[.19,.16,.167],[.323,.047,.184],[.42,.136,.161],[.492,.037,.173],[2.041,.076,.171],[2.119,.054,.182]]){
    k.round(h===.323||h===2.041?trim:frame,x,h,z,l,s,l+.012)
   }
   for(let y of [.253,.449,2.037])k.ball(trim,x,y,z+v*.084,.031,.031,.023)
  }
  k.box(frame,q*.536,.349,0,.11,.481,.905)
  k.box(fillet,q*.596,.339,0,.038,.337,.735)
  k.box(frame,q*.612,.348,0,.022,.264,.646)
  for(let j of [-1,1])k.box(frame,q*.523,1.33,j*.183,.062,1.51,.038)
  for(let i=0;i<7;i++){
   k.box(frame,q*.527,.593+i*.249,0,.091,.043,.921)
   k.box(fillet,q*.531,.611+i*.249,0,.11,.012,.92)
  }
 }
 for(let h of [.178,.633,.712,1.983])k.box(wood,0,h,-.377,.969,.062,.143)
 k.round(frame,0,2.243,0,1.191,.309,1.196)
 for(let i=0;i<4;i++){
  k.within(0,2.251,0,i*half,()=>{
   k.round(fillet,0,0,.612,1.125,.275,.046)
   k.round(trim,0,0,.638,1.052,.247,.037)
   k.box(lit,0,0,.662,1.016,.211,.015)
   // The local telephone sign is mounted by the district renderer.
   for(let q of two)k.ball(stove,q*.475,.001,.681,.024,.023,.011)
  })
 }
 for(const [height,span,base] of [[2.091,1.238,trim],[2.131,1.209,frame],[2.391,1.247,fillet],[2.443,1.19,trim],[2.488,1.287,frame]]){
  k.round(base,0,height,0,span,.058,span)
 }
 k.round(frame,0,2.546,0,1.21,.102,1.196)
 k.ball(frame,0,2.587,0,1.156,.256,1.161)
 if(!w){
  k.pole(gold,0,2.646,0,.137,.278,.137)
  k.round(frost,-.018,2.591,-.007,1.183,.067,1.214)
  k.ball(frost,-.046,2.609,.044,1.279,.216,1.154)
  for(let i=-4;i<=4;i++){
   const x=i*.122
   k.ball(frost,x,2.578,.542,.259,.109+.03*Math.sin(i*3.307),.149)
   if(i>1)k.piece(shapes.cone,frost,x,2.478,.635,.034,.172,.028,Math.PI)
  }
 }
 k.pole(trim,0,2.046,.04,.381,.069,.374)
 k.pole(lit,0,2.017,.04,.246,.031,.244)
 k.glow(0,1.989,.044,w?0x8bebff:0xffb54f,1.061,.879)
 k.round(wood,0,1.236,-.364,.871,1.517,.114)
 k.box(w?steel:walnut,0,.872,-.209,.927,.054,.453)
 k.box(trim,0,.891,.021,.94,.071,.027)
 if(w){
  prop(k,'payphone',0,.931,-.091,1.019,0,{gain:.719})
  prop(k,'fuses',0,.254,-.197,.467,0,{gain:1.319})
  k.box(arctic,0,1.979,-.104,.636,.03,.07)
  for(const sign of two){
   k.box(cyan,.488*sign,1.454,.571,.014,.956,.02)
   k.box(iron,sign*.37,1.621,-.196,.063,.537,.127)
  }
 }else{
  prop(k,'rotary',0,1.052,-.167,.809,0,{gain:.811})
  backplate(k)
  k.round(stove,0,1.931,-.23,.459,.117,.057)
  k.box(white,0,1.929,-.197,.417,.093,.016)
  k.label(tar,'404',0,1.931,-.182,.137,.072,0,.006)
  k.box(ivory,0,.474,-.393,.597,.317,.016)
  for(let j=0;j<8;j++)k.box(stove,0,.591-j*.034,-.38,.327+(j%3)*.088,.009,.011)
  f.wreath(0,1.535,-.687,.709)
 }
 k.lamp(.13,1.884,.157,w?0x80daff:0xffb664,2.917,2.941,.061)
 k.lamp(-.13,1.636,1.18,w?0x36acff:0xff8946,1.776,3.243,.036)
}
function standard(k,f,r,w,side){
 const body=w?graphite:slateGreen
 k.contact(0,0,0,1.814,1.83)
 if(!w){
  const silver=k.position.z>7||side<0&&k.position.z>0||side>0&&k.position.z<0
  prop(k,'lamp',0,0,0,4.918,0,{gain:2.111,lux:silver?3.508:5.603,glow:silver?0xc7e4ff:0xffdfa6})
  k.pole(silver?mist:lamp,0,4.178,.002,.174,.369,.176)
  k.ball(silver?mist:lamp,0,4.293,.002,.257,.279,.258)
  k.rod(body,0,3.041,0,-side*.828,3.047,0,.043)
  k.line(body,0,2.581,0,-side*.6,3.035,0,.029)
  k.pole(gold,-side*.664,2.769,0,.018,.527,.019)
  f.wreath(-side*.667,2.139,.034,.872)
  k.glow(0,4.227,.161,silver?0x98c6ff:0xffaf50,silver?5.141:4.619,silver?1.41:1.13)
  k.lamp(-side*.177,4.183,0,silver?0xb6d9ff:0xffb766,silver?38.656:30.211,10.966,.011).air={reach:5.46,width:silver?.356:.303,power:silver?.746:.478,tint:new T.Color(silver?0x87b8ff:0xffc687)}
  k.lamp(-side*.236,.366,0,0xff851b,2.041,3.03)
 }else{
  k.pole(body,0,.096,0,.593,.161,.593)
  k.piece(shapes.taper,body,0,.41,0,.456,.653,.456)
  k.piece(shapes.taper,body,0,2.227,0,.202,3.064,.202)
  for(let h of [.168,.231,.798,.863,2.113,3.128,3.681])k.pole(iron,0,h,0,h<.87?.381:.227,.065,h<.87?.381:.227)
  prop(k,'camera',-side*.317,2.973,.131,.309,-side*.671,{rx:.124})
  pipe(k,rust,.166,.085,0,2.91,.071)
  k.box(iron,0,1.35,.126,.332,.775,.212)
  k.box(scarlet,0,1.55,.245,.267,.029,.031)
  k.rod(body,0,3.342,0,-side*1.381,4.318,.07,.171,.153)
  k.box(grille,-side*1.411,4.259,-.013,1.798,.248,.619,0,0,side*.21)
  k.box(side===1?arctic:signal,-side*1.449,4.116,-.018,1.557,.081,.532,0,0,side*.21)
  const color=side===1?0x50cfff:0xff490d
  k.glow(-side*1.631,4.011,.069,color,5.21,1.072)
  k.lamp(-side*1.466,3.81,.011,color,34.813,10.6,.131).air={reach:5.164,width:.419,power:.486}
 }
}

function mainTree(k,f,r,w,bough){
 const h=11.51
 if(!w){
  f.tree(0,.34,0,h,{decorated:true,detail:1,star:false,bough})
  for(let i=0;i<17;i++){
   const a=i*tau/17+.039*r()
   const radius=i%4===0?1.463:1.971+r()*.263
   const z=radius*Math.sin(a),horizontal=radius*Math.cos(a)
   const x=z>1.536&&Math.abs(horizontal-.217)<.816?horizontal-.994:horizontal
   const yaw=half-a+r()*.211-.107,size=.437+r()*.231
   const stack=i%4===0||i%5===1
   const h=parcel(k,r,x,.377,z,size,yaw,.458+r()*.611,!stack)
   if(stack)parcel(k,r,x+.024,h+.386,z,size*.667,yaw+.248,.89)
   if(i%4===0)parcel(k,r,x*1.435,.377,z*1.435,.384,yaw-.137,.764)
  }
  for(let j=0;j<6;j++){
   const a=tau*j/6
   k.lamp(Math.cos(a)*2.33,1.23+j%3*1.71,Math.sin(a)*2.33,j%2?0xff8b28:0xffae4a,14.581,7,.067)
  }
 }else{
  for(let j=0;j<12;j++){
   // Same twelve sockets in world space. Power travels up the spine
   // while the neighbourhood's broken clockwork rotates around them.
   const y=2.047+j*.787,R=2.883*(1-j*.069)
   bough.hooks.push({y,R,j,whips:[r(),r(),r(),r()]})
  }
  for(let j of two)k.lamp(j*2.461,2.53,.767,0xff2309,15.94,6.16,.181)
 }
}

export function squareProp(k,f,r,o,w,bough){
 switch(o.kind){
 case 'coach':return coach(k,f,r,o,w)
 case 'walk':return pavement(k,o,w)
 case 'lamppost':
  if(!w){
   drift(k,r,.114,.004,.139,1.652,.193,1.247,.078)
   drift(k,r,-.181,.003,.148,.691,.122,1.517,-.31)
  }
  return standard(k,f,r,w,o.side)
 case 'kiosk':
  if(!w)return stall(k,f,r,0,0,0,o.style)
  k.box(grille,0,1.51,0,3.612,3.041,1.407)
  for(let j=-2;j<=2;j++){
   k.box(graphite,j*.687,1.608,.718,.655,2.62,.117)
   k.box(tar,j*.687,1.66,.802,.504,2.199,.111)
   for(let i=0;i<15;i++)k.box(r()>.72?arctic:iron,j*.687,.711+i*.141,.868,.465,.071,.051)
  }
  k.box(signal,0,3.047,.793,3.46,.097,.287)
  k.label(white,['SHIFT','VOID','ECHO'][o.style],0,2.64,.912,2.71,.481)
  k.lamp(0,2.761,1.177,0xff4c0c,11.44,5.4,.265)
  return
 case 'tree':return mainTree(k,f,r,w,bough)
 case 'dais':
  k.box(w?graphite:stone,0,.174,0,o.w,.348,o.d)
  k.box(w?rust:copper,0,.32,0,o.w+.146,.112,o.d+.146)
  k.contact(0,0,0,9.61,9.61)
  for(let j=0;j<4;j++)k.within(0,0,0,j*half,()=>{
   k.box(w?grille:walnut,0,.168,2.611,5.195,.191,.024)
   k.box(w?steel:gold,0,.081,2.622,5.221,.026,.051)
   k.box(w?tar:oak,0,.277,2.683,5.26,.061,.036)
   for(let i=-8;i<=8;i++){
    k.box(w?graphite:stove,i*.293,.166,2.641,.037,.163,.044)
    k.ball(w?steel:gold,i*.293,.171,2.668,.029,.031,.017)
   }
   for(let s of two){
    const x=s*2.455
    k.box(w?graphite:stove,x,.433,2.469,.271,.153,.275)
    k.pole(w?steel:gold,x,.541,2.466,.133,.133,.133)
    k.pole(w?iron:stove,x,.727,2.466,.083,.271,.083)
    k.pole(w?scarlet:lamp,x,.893,2.466,.082,.121,.082)
    k.pole(w?steel:gold,x,.971,2.466,.131,.051,.131)
    k.ball(w?iron:stove,x,1.013,2.466,.119,.117,.119)
    k.glow(x,.9,2.507,w?0xff330b:0xffaf42,.536,.742)
   }
   k.rod(w?steel:gold,-2.455,.617,2.469,-1.628,.457,2.47,.028)
   k.rod(w?steel:gold,2.455,.617,2.469,1.628,.457,2.47,.028)
  })
  return
 case 'pine':
  if(!w)f.tree(0,0,0,o.h,{decorated:true,detail:0,gifts:false})
  else{
   k.box(iron,0,o.h*.5,0,o.w,o.h,o.d)
   k.box(grille,0,o.h*.524,0,o.w*1.07,o.h*.916,o.d*1.07)
   for(let j of two)k.box(scarlet,j*o.w*.387,o.h*.561,o.d*.541,.096,o.h*.716,.121)
   k.label(arctic,'04',0,o.h*.74,o.d*.558,.708,.813)
  }
  return
 case 'phone':
  if(!w){
   for(const s of two)drift(k,r,s*.571,0,-.149,.761,.195,1.739)
   drift(k,r,0,.003,-.62,1.711,.216,.963,.13)
  }
  return telephone(k,f,w)
 case 'seat':return railwaySeat(k,r,o,w)
 case 'bench':case 'riverside':{
  if(w)return bench(k)
  prop(k,'bench',0,0,0,.996,0,{width:2.217,depth:.648,grounded:true,gain:1.071})
  if(o.kind!=='seat'){
   k.round(frost,0,.994,-.297,2.176,.037,.084)
   k.ball(frost,.694,.501,-.081,.674,.052,.246)
  }
  return
 }
 case 'riverWall':
  for(const [a,b]of spans)k.within((a+b)/2,0,0,0,()=>{
   k.box(w?basalt:brick,0,4.34,0,b-a,8.631,o.d)
   k.box(stone,0,8.314,0,b-a,.413,o.d+.32)
   railing(k,b-a,8.543,0,w)
  })
  return
 case 'case':return steamerTrunk(k,w,o.z>22?'river':o.x<0?'court':'yard')
 case 'cart':
  if(w)return hover(k,0,0,0,0,true)
  k.box(walnut,0,.77,0,o.w,.389,o.d)
  for(let j of two){
   k.rod(ebony,j*.873,.733,-1.39,j*.873,1.742,1.171,.163,.14)
   k.box(wine,j*.989,.937,0,.157,.499,o.d)
   for(let i of two){
    k.ring(iron,j*.991,.523,i*1.49,1.042,0,half)
    for(let a=0;a<7;a++)k.box(oak,j*.991,.523,i*1.49,.039,.994,.049,Math.PI*a/7)
    k.pole(ebony,j*.991,.523,i*1.49,.236,.297,.236,0,0,half)
   }
  }
  for(let j=0;j<5;j++)f.presents(0,.971,-1.644+j*.699,.56+r()*.37)
  return
 case 'barrow':
  k.box(ebony,0,.526,0,o.w,.657,o.d)
  for(let j of [-2,-1,0,1,2])k.box(oak,j*.335,.578,.612,.289,.682,.121)
  if(!w)k.ball(frost,0,.876,0,1.762,.341,1.31)
  else k.box(rust,0,.915,0,1.74,.385,1.301)
  for(let i of two)k.pole(iron,i*.81,.296,0,.585,.161,.586,0,0,half)
  return
 case 'postbox':
  k.pole(w?rust:redPaint,0,.645,0,.674,1.273,.674)
  k.pole(gold,0,1.21,0,.777,.054,.777)
  k.ball(w?iron:redPaint,0,1.265,0,.771,.26,.771)
  k.box(tar,0,1.05,.307,.389,.075,.091)
  k.label(filament,'POST',0,.856,.354,.336,.134)
  return
 case 'hatch':k.box(w?graphite:brick,0,.313,0,o.w,.626,o.d);k.box(w?grille:frost,0,.684,0,o.w+.06,.14,o.d+.06);return
 case 'shed':k.box(w?steel:walnut,0,1.87,0,o.w,3.74,o.d);k.box(w?iron:frost,0,3.84,0,o.w+.38,.221,o.d+.38);return
 }
 return false
}

export function overhead(k,f,r,w){
 k.local()
 for(const [j,z]of [-19,-11.8,1.4,5,17,22].entries()){
  const y=6.36+(j%3)*1.17+(j===3&&!w?2.476:0)
  if(w){
   for(let i=0;i<5;i++)strand(k,-12,y+r()*3.4,z+r()*1.47,12,y+1.47*r(),z+r()*2.31,i*.38+1.38,.88,false,true,i%2?.032:.091)
   if(j%2===0){
    strand(k,-12,y+1.9,z+.81,12,y+.971,z+2,1.88,.735,true,true)
    k.box(iron,-4.27,y+.15,z+1.21,1.82,.63,.26)
    k.label(signal,'404',-4.27,y+.181,z+1.369,1.281,.46)
   }
  }else{
   // The cable sags in space between the actual two opposite cornices.
   // Counterweights hang on the low points, staggered away from the clock.
   const {a,b,skew,ly,ry,drop,spacing}=garlands[j]
   strand(k,-12,ly,a,12,ry,b,drop,spacing)
   if(j===0||j===2||j===5){
    strand(k,-12,ly+.519,a-.583,12,ry+.118,b+.173,drop+.261,.419)
    for(let i=0;i<5;i++){
     const x=([-8.63,-5.331,-2.081,3.913,7.142][i]+1.017*r())*(j===0?-1:1)
     const t=x/24+.5
     const Y=ly+(ry-ly)*t-drop*Math.sin(t*Math.PI),Z=a+t*skew,h=.267+r()*.55
     k.rod(iron,x,Y,Z,x,Y-h,Z,.011)
     if(i%2===0){
      const size=.627+r()*.242
      k.within(x,Y-h-size*.42,Z,(r()-.5)*1.116,()=>snowstar(k,0,0,0,size,false))
     }else{
      k.pole(gold,x,Y-h,Z,.071,.085,.073)
      k.ball(redPaint,x,Y-h-.143,Z,.262,.256,.262)
      k.ring(brass,x,Y-h-.142,Z,.279,half)
     }
    }
   }
  }
 }
}
