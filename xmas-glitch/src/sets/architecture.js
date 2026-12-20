import {two,tau,half,shapes,choose,paint,light,material,cream,peach,stone,blue,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,glowing,signal,pendant,pipe,strand,railing,spruce,charcoal} from './finishes.js'
import {ashlar,grey,belfry,meridian,piers} from './meridian.js'
import {marquee} from './marquees.js'
import {stationWindows} from './annex.js'
import {windowFinish} from '../world/casement.js'
import {lodgings} from './lodgings.js'
import {prop} from '../world/forms.js'
import {arc,dial} from '../world/clockwork.js'

const night=paint(0x1a2b3b,.19)
const lace=light(0xe6a64f,1.249),shade=light(0xb39d7d,.731),mist=light(0x6e92b3,.754)
const wood=[walnut,wine,green,ebony],plaster=[cream,peach,brick,blue]
const names={post:'SHENZHEN POST',workshop:'MERIDIAN CLOCKS',cafe:'CANDLE CAFÉ'}
const faultNames={post:'DEAD LETTERS',workshop:'CHRONO RELAY',cafe:'CANDLE 24'}

// A casement sits between projecting jambs. Light comes from inside the
// recess. The window mouldings, drapery and objects cast separate shadows.
export function windowBay(k,r,x,y,z,width,height,glitch=false,detail=1){
 const frame=glitch?graphite:ebony
 const lamp=r()<.196?night:choose(r,glitch?[fire,night,mist,glowing,night]:[shade,glowing,filament,lace])
 const accent=glitch?steel:copper
 k.box(frame,x,y,z+.025,width+.193,height+.195,.108)
 k.box(windowFinish(lamp,Math.abs(3.571*x+7.181*y+11.711*z)%1,glitch),x,y,z+.09,width,height,.044)
 for(let sign of two){
  const xx=x+sign*width*.475
  k.box(frame,xx,y,z+.151,.062,height+.155,.167)
  k.box(frame,x,y+sign*height*.476,z+.155,width,.071,.166)
  k.box(glitch?graphite:stone,x,y+sign*(height*.52+.067),z+.18,width+.38,sign===1?.103:.17,.417)
  if(detail&&!glitch){
   k.box(green,xx+sign*.214,y,z+.209,.273,height*.97,.073,0,sign*.24)
   for(let j=0;j<5;j++)k.box(ebony,xx+sign*.226,y+height*(j-2)*.191,z+.254,.288,.037,.054,0,sign*.239)
   k.box(accent,xx+sign*.227,y+height*.346,z+.291,.282,.072,.05,0,sign*.237)
   k.box(frost,x,y-height*.52+.047,z+.268,width+.39,.083,.29)
  }
 }
 k.box(frame,x,y,z+.179,.051,height,.112)
 k.box(frame,x,y+height*.181,z+.181,width,.053,.103)
 if(detail){
  if(glitch){
   for(let j=0;j<6;j++)k.box(graphite,x,y+height*(j*.116-.4),z+.242,width+.07,.031,.124,.39)
   k.box(r()<.4?scarlet:fire,x,y+height*.51,z+.411,width*.778,.049,.044)
  }else{
   for(let sign of two){
    k.box(choose(r,[wine,cream,navy]),x+sign*width*.364,y,z+.123,.143,height*.949,.047,0,0,sign*.059)
    if(r()>.52)k.pole(brass,x+width*.241*sign,y-.352*height,z+.263,.074,.182,.074)
   }
   k.glow(x,y-.041,z+.27,0xff9c32,1.21,.17)
  }
 }
}

export function pitched(k,surface,width,base,rise,depth,snow=true,detail=true){
 const slope=Math.atan2(rise,width*.5)
 const span=Math.hypot(rise,width*.5)
 k.roof(surface,0,base,0,width,rise,depth)
 for(let sign of two){
  const a=-sign*slope
  k.box(slate,sign*width*.25,base+rise*.5,0,span+.66,.258,depth+.742,0,0,a)
  if(snow)k.box(frost,sign*width*.25,base+rise*.5+.193,0,span+.72,.241,depth+.838,0,0,a)
  k.box(ebony,sign*width*.25,base+rise*.5-.04,depth*.5+.394,span+.677,.29,.111,0,0,a)
  k.box(copper,sign*width*.25,base+rise*.5-.136,depth*.5+.464,span+.666,.04,.081,0,0,a)
  if(!detail)continue
  k.box(green,sign*(width*.5+.28),base-.184,0,.29,.14,depth+.618)
  k.box(ebony,sign*width*.446,base+.39,depth*.5+.061,.164,1.038,.183)
  k.rod(ebony,sign*width*.38,base+.103,depth*.5+.115,0,base+rise*.819,depth*.5+.115,.166,.144)
  const count=Math.ceil(span/.364)
  for(let j=0;j<count;j++){
   const u=(j+.5)/count
   const X=sign*(width*.5+.266)*u,Y=base+(1-u)*rise-.243
   k.ball(glass,X,Y,depth*.5+.476,.089,.09,.089)
   k.glow(X,Y,depth*.5+.49,0xffa33d,.51,.82)
  }
 }
 k.box(ebony,0,base+.064,depth*.5+.148,width,.218,.225)
 k.box(snow?frost:slate,0,base+rise+.186,0,.401,.31,depth+.862)
}
function pier(k,side,h,w){
 const body=w?coal:stone,trim=w?rust:copper
 k.box(body,side*.01,h*.5,0,.411,h,.542)
 k.box(trim,0,.192,0,.589,.382,.66)
 k.box(body,0,.692,0,.53,.644,.542)
 for(let y of [.39,1.03,h*.716,h-.26]){
  k.box(trim,.0,y,.04,.506,.124,.591)
 }
 if(w)k.box(signal,0,h*.41,.291,.076,h*.483,.027)
}
function cityRoof(k,r,w,width,height,depth,style){
 const sign=style%2?-1:1
 if(!w){
  const rise=Math.min(5.888,width*(.401+.094*r()))
  pitched(k,plaster[style%4],width,height,rise,depth)
  windowBay(k,r,0,height+rise*.328,depth*.5+.047,1.04,1.441,false,0)
  const h=rise*.77+1.77
  k.box(brick,sign*width*.264,height+h*.5,-1.49,.928,h,1.014)
  for(let j=0;j<3;j++)k.box(j===2?frost:stone,sign*width*.264,height+h+.117*j,-1.49,1.137,.136,1.124)
  k.box(walnut,0,height+rise*.815,depth*.5+.087,.157,rise*.41,.156)
  return
 }
 const dz=depth*.5
 k.box(graphite,0,height,.0,width+.47,.671,depth+.814)
 k.box(rust,0,height+.32,0,width+.126,.132,depth+.227)
 for(let j=0;j<6;j++){
  const x=(r()-.5)*width*.691,z=(r()-.5)*depth*.581
  const h=2.089+6.59*r()
  k.box(j%2?grille:graphite,x,height+h*.5,z,1.619,h,2.14)
  for(let l=0;l<3;l++)k.box(iron,x,height+h-l*.276,z,1.82,.16,2.26)
  k.pole(iron,x,height+h+2.24,z,.098,5.6,.098)
  if(j%3===0)k.glow(x,height+h+5.09,z,0xff210b,2.291,1.212)
 }
 k.box(signal,-width*.24,height+.099,dz+.43,width*.39,.134,.123)
}
function steelFacade(k,r,x,y,z,width,height,style){
 k.box(graphite,x,y+height*.5,z+.082,width-.11,height,.235)
 const bay=Math.max(2,Math.round(width/2.96))
 for(let j=0;j<bay;j++){
  const px=x+(j+.5-bay*.5)*width/bay,D=.24+r()*.688
  k.box(j%2?basalt:grille,px,y+height*.5,z+.153,width/bay-.06,height-.16,D)
  const n=Math.floor(height/2.477)
  for(let i=0;i<n;i++){
   const Y=y+height*(i+.55)/n
   if((style+j+i)%3){
    windowBay(k,r,px,Y,z+.16+D*.5,width/bay*.661,1.454,true,i<2)
   }else{
    const len=width/bay*.772
    k.box(iron,px,Y,z+D*.5+.366,len,1.038,.524)
    for(let i=-4;i<=4;i++)k.box(coal,px,Y+i*.09,z+D*.5+.643,len*.92,.056,.071,.2)
    k.box(scarlet,px+len*.44,Y,z+D*.5+.696,.041,.663,.038)
   }
   k.box(iron,px,Y-1.19,z+.612,width/bay,.183,.977)
  }
  if(j%2)pipe(k,iron,px+width/bay*.426,y,z+1.13,height,.209)
 }
}

export function upperHouse(k,f,r,o,w){
 const h=o.h,width=o.d,depth=o.w,style=o.style??(o.room==='post'?1:o.room==='cafe'?3:2)
 const wall=w?basalt:plaster[style%4],beam=wood[style%4],front=depth*.5
 k.within(0,0,0,-o.side*half,()=>{
  lodgings(k,f,r,o,w,width,h,depth,style)
  cityRoof(k,r,w,width,h,depth,style)
  for(let sign of two){
   pipe(k,w?iron:green,sign*(width*.5-.258),.086,front+.461,h,.148)
   k.within(sign*width*.5,0,0,sign*half,()=>{
    for(let j=0;j<4;j++)for(let i=0;i<h/3-1;i++){
     const x=-depth*.377+depth*.25*j,y=(i+.59)*3.411
     windowBay(k,r,x,y,.057,1.27,1.613,w,0)
    }
   })
  }
 })
}

function shopFront(k,f,r,o,w){
 const width=o.d,style=w?graphite:o.room==='workshop'?green:o.room==='post'?wine:walnut
 k.within(0,0,0,-o.side*half,()=>{
  k.box(style,0,.491,0,width,.982,.54)
  k.box(style,0,4.341,0,width,2.109,.517)
  k.box(w?iron:walnut,0,.954,0,width+.08,.194,.942)
  k.box(w?rust:copper,0,.855,.411,width+.081,.077,.141)
  for(const side of two)k.within((width*.5-.214)*side,0,.027,0,()=>pier(k,side,5.372,w))
  k.pane(0,2.17,.102,width-.32,2.223)
  for(let j=-2;j<=2;j++){
   const x=j*width/5.56
   if(j!==0)k.box(style,x,2.11,.061,.063,2.27,.14)
  }
  for(let j of [1.081,2.656,3.318])k.box(style,0,j,.046,width,.094,.204)
  for(let i=-6;i<=6;i++){
   k.box(style,i*width/14,2.971,.109,.028,.661,.052,0,0,.376)
   k.box(style,i*width/14,2.971,.121,.028,.661,.052,0,0,-.376)
  }
  k.box(w?iron:ebony,0,3.41,.234,width,.183,.432)
  if(!w){
   k.box(frost,0,1.083,.32,width,.079,.34)
   for(let i=-6;i<=6;i++){
    const x=i*width/13
    k.box(i%2===0?style:cream,x,3.564,.76,width/13,.096,1.433,.226)
    k.box(i%2===0?style:white,x,3.241,1.431,width/13,.317,.074)
    k.ball(i%2===0?style:white,x,3.122,1.421,.341,.22,.066)
   }
   k.box(frost,0,3.656,.716,width+.088,.159,1.508,.223)
   f.swag(-width*.39,3.212,1.545,width*.389,.286,.55)
   for(const sign of two){
    pendant(k,sign*width*.316,2.43,.919,.883)
    k.line(iron,sign*width*.316,3.57,.924,sign*width*.316,2.89,.924,.029)
   }
   for(let j=-2;j<=2;j++){
    const x=j*.617,h=.38+r()*.26
    if(o.room==='workshop'){
     if(j===0||Math.abs(j)===2){
      const H=j?.312:.467
      prop(k,'mantel',x,1.086,-.143,H,0,{gain:1.216})
     }else{
      prop(k,'watch',x,1.104,-.054,.263,0,{gain:1.397,rx:-.156})
      k.box(gold,x,1.094,-.042,.307,.061,.103)
     }
    }else if(o.room==='post')f.presents(x,1.055,-.116,h)
    else{
     k.pole(copper,x,1.112,-.133,.538,.07,.511)
     k.ball(j%2?wine:oak,x,1.231,-.117,.39,.226,.291)
     k.ball(cream,x,1.316,-.118,.331,.102,.229)
    }
   }
  }else{
   for(let j=0;j<8;j++){
    const x=width*(j/8-.44)
    k.box(graphite,x,4.508,.514,.388,1.075,.568)
    k.box(j===1?scarlet:grille,x,4.511,.871,.341,.963,.157)
   }
   k.box(steel,0,3.444,.686,width,.236,1.572)
   k.box(o.sign<0?scarlet:arctic,0,3.363,1.457,width-.31,.104,.081)
   k.glow(0,3.34,1.52,o.sign<0?0xff320d:0x36eaff,4.78,.725)
   for(let j=-2;j<=2;j++)k.box(tar,.713*j,1.498,-.074,.576,.991,.341)
  }
  k.lamp(0,2.32,.93,w?o.sign<0?0xff381e:0x3eaaff:0xff9031,w?13.32:15.94,7,w?.29:.022)
  k.lamp(0,1.91,-.892,w?0x33abff:0xffae4b,7.41,5)
 })
}
function shopDoor(k,f,r,o,w){
 const ink=w?o.side===1?cyan:scarlet:filament
 k.within(0,0,0,-o.side*half,()=>{
  k.box(w?coal:brick,0,1.147,0,3,2.3,.536)
  for(let j of [-1.4,1.4]){
   k.box(w?iron:green,j,-1.495,.137,.221,3.127,.714)
   k.box(w?steel:gold,j,-.051,.208,.362,.316,.754)
   k.box(w?steel:gold,j,-2.729,.154,.311,.677,.671)
  }
  k.box(w?iron:copper,0,.154,.262,3.461,.168,.678)
  marquee(k,f,r,o,w)
  k.lamp(0,-.48,.17,w?0x7bd4ff:0xffbb57,11,5)
 })
}

function flanking(k,f,r,o,w){
 const side=o.side,front=o.d*.5
 const base=w?grey:ashlar,trim=w?iron:stone
 const count=6,width=o.w/count
 stationWindows(k,o,w,width,base)
 for(let j=0;j<count;j++){
  const x=(j+.5-count*.5)*width
  k.box(trim,x-width*.5,6.7,front+.143,.372,13.38,.432)
  for(let y of [1.79,5.785,9.781]){
   k.box(trim,x,y+1.823,front+.094,width,.161,.339)
  }
  if(!w)arc(k,copper,x,11.024,front+.113,1.128,.091,.102,14)
  if(w&&j%2===1)pipe(k,rust,x+.89,.014,front+.61,17,.292)
 }
 k.box(trim,0,13.121,front+.017,o.w+.14,.442,.886)
 if(w)steelFacade(k,r,0,13.21,-.46,o.w,11.57,0)
 else{
  k.roof(green,0,13.31,0,o.d+2.11,3.54,o.w+.3,0,half)
  for(let j=-2;j<=2;j++)k.within(j*4.02,13.04,1.061,0,()=>{
   k.box(cream,0,.764,0,1.88,1.71,1.91)
   windowBay(k,r,0,.93,1.112,1.051,1.253,false,0)
   pitched(k,green,2.01,1.57,1.389,2.306,true,false)
  })
  for(let j of two)f.swag(j<0?-10.856:.01,4.99,front+.779,j<0?0:10.91,.86,.987)
 }
}
function spire(k,x,y,z,d,h,w){
 const roof=w?graphite:green
 for(let i of [0,1,2]){
  const r=d*(1-.235*i),base=y+h*i*.274
  k.pole(w?steel:gold,x,base,z,r*1.009,.221,r*1.009)
  k.piece(shapes.cone,roof,x,base+h*.201,z,r,h*.402,r)
  if(!w)k.piece(shapes.cone,frost,x,base+h*.201+.161,z,r*.941,h*.409,r*.941)
 }
 k.pole(copper,x,y+h*.964,z,.081,h*.327,.081)
 k.ball(w?signal:brass,x,y+h*1.101,z,.263,.327,.263)
 k.glow(x,y+h*1.101,z,w?0xff2104:0xffac31,2.42,1.07)
}

function jamb(k,r,o,w){
 const trim=w?graphite:stone,accent=w?steel:copper
 k.box(w?grey:ashlar,0,o.h*.5,0,o.w,o.h,o.d)
 for(let sign of two){
  k.box(trim,sign*.74,11.994,2.349,.451,12,.367)
  k.box(accent,sign*.74,11.986,2.574,.113,11.91,.124)
 }
 for(let y of [5.32,5.69,6.91,7.18,11.521,14.13,17.49,18]){
  k.box(trim,0,y,0,2.361,.275,5.34)
  k.box(accent,0,y+.147,0,2.38,.061,5.351)
 }
 piers(k,w)
 k.lamp(0,3.13,3.516,w?0xff420d:0xff9737,7.371,6.31)
 spire(k,0,18.33,0,3.83,9,w)
}
function crown(k,f,o,w){
 const wall=w?grey:ashlar,trim=w?graphite:stone,metal=w?steel:copper
 k.box(wall,0,8.39,0,o.w,16.82,4.6)
 arc(k,trim,0,-3.162,0,3.49,.57,4.629,48)
 arc(k,metal,0,-3.162,2.393,3.43,.204,.37)
 arc(k,w?arctic:glass,0,-3.162,2.601,3.32,.039,.063)
 for(let i=-11;i<=11;i++){
  const theta=i*.127
  const X=Math.sin(theta),Y=Math.cos(theta)
  k.box(metal,3.92*X,3.92*Y-3.16,2.372,.294,.867,.259,0,0,-theta)
  k.glow(X*3.181,Y*3.181-3.162,2.519,w?0x1cdfff:0xffb84e,.68,.92)
 }
 for(let i of two){
  k.box(trim,i*3.58,8.396,2.356,.623,16.8,.872)
  k.box(metal,i*3.58,8.356,2.863,.212,16.72,.226)
  k.pole(trim,i*3.14,-4.712,0,.74,3.58,.747)
  k.lamp(i*2.39,-2.82,1.23,w?0x1ac3ff:0xff9629,13.4,8)
 }
 k.box(metal,0,1.146,2.34,7.41,.29,.63)
 k.box(trim,0,1.371,2.37,7.79,.294,.931)
 meridian(k,w)
 belfry(k,w)
 for(let i of [9.087,9.42,15.71,16.62])k.box(metal,0,i,0,o.w+.61,.295,o.d+.479)
 for(let sign of two){
  k.within(0,4.467,0,sign*half,()=>dial(k,0,0,4.061,4.211,w,true,false))
  if(!w)f.swag(sign<0?-3.422:0,1.048,2.921,sign<0?0:3.422,.65,.83)
 }
 if(!w)f.wreath(0,.361,3.11,1.646)
 spire(k,0,16.96,0,8.412,w?7.07:14.314,w)
}

export function structure(k,f,r,o,w){
 switch(o.kind){
 case 'shopFront':return shopFront(k,f,r,o,w)
 case 'shopDoor':return shopDoor(k,f,r,o,w)
 case 'hotel':case 'shopUpper':return upperHouse(k,f,r,o,w)
 case 'shopWall':
  k.box(w?basalt:cream,0,o.h*.5,0,o.w,o.h,o.d)
  for(let y of [.217,1.06,4.912])if(y>o.y)k.box(w?grille:walnut,0,y-o.y,0,o.w+.064,.206,o.d+.092)
  return
 case 'blockWall':k.box(w?basalt:brick,0,o.h*.5,0,o.w,o.h,o.d);return
 case 'clockWing':return flanking(k,f,r,o,w)
 case 'gatePier':return jamb(k,r,o,w)
 case 'gateRoof':return crown(k,f,o,w)
 case 'choirDoor':{
  const span=o.w
  for(let sign of two){
   const x=sign*span*.25
   k.box(w?graphite:green,x,o.h*.5,0,span*.5,o.h,o.d)
   for(let i=-3;i<=3;i++){
    k.box(w?grille:walnut,x+i*.438,o.h*.5,.343,.387,o.h-.242,.128)
    k.box(w?iron:copper,x+i*.438,1.613,.431,.034,2.915,.071)
   }
   for(let y of [.37,3.445,5.708])k.box(w?rust:copper,x,y,.482,span*.5,.192,.127)
  }
  dial(k,0,1.931,.58,1.465,w)
  return
 }
 }
 return false
}
