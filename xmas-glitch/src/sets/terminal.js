import {windowFinish} from '../world/casement.js'
import {serviceDesk,kioskInterior} from './porter.js'
import {two,tau,half,shapes,choose,paint,material,light,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,signal,glowing,pendant,pipe,strand,railing,spruce,envelope,chair,ink,saddle} from './finishes.js'
import {arc,dial} from '../world/clockwork.js'
import {vault,rib,lancet,truss,pairedColumn,pillar,snowstar,finial,crown} from './masonry.js'
import {windowBay} from './architecture.js'
const platformTop=material(6,0xd6bd96,1.77,.36)
const safety=material(8,0xde9b57,1.31,.4),antique=material(8,0xa68345,.95,.76)
const enamel=paint(0x0b3e35,.344),black=paint(0x0d1015,.492),tile=paint(0x172b35,.238)
const linen=paint(0xe4d9ad,.77),cardinal=paint(0x9e2020,.52),mask=light(0x497794,.181)
const dusk=light(0x236884,.29),fog=light(0x3a6c99,.417),latch=paint(0xe0a969,.33)
const tea=paint(0x7b4b21,.493)
function baggage(k,r,o,w){
 const m=w?steel:green
 for(let x of two)for(let z of two){
  k.ring(tar,1.069*x,.286,z*.574,.529)
  k.pole(iron,1.069*x,.286,z*.574,.392,.114,.381,half)
  k.pole(gold,1.069*x,.286,z*.574,.122,.163,.138,half)
  k.box(m,1.069*x,.423,z*.563,.227,.328,.072)
  k.box(m,x*1.43,.948,z*.642,.078,1.13,.084)
  k.box(w?steel:copper,1.423*x,1.513,0,.082,.087,1.37)
  k.contact(x*1.067,0,z*.571,.644,.281)
 }
 k.box(m,0,.57,0,3.029,.116,1.49)
 for(let j=-4;j<=4;j++)k.box(w?grille:walnut,j*.316,.656,0,.296,.081,1.39)
 for(let t of two)k.box(m,0,.826,t*.729,3.041,.056,.071)
 for(let j of [-1,0,1]){
  let y=.71
  for(let l=0;l<(j===-1?2:3);l++){
   const h=.287+r()*.146,a=.743+r()*.163,b=.586+r()*.369
   k.within(.877*j,y,(r()-.5)*.224,r()*.317-.158,()=>{
    const c=choose(r,[tea,saddle,ebony,wine,green,navy,chair])
    k.round(c,0,.5*h,0,a,h,b)
    k.box(ebony,0,.668*h,0,a+.015,.039,b+.015)
    for(let sign of two){
     k.round(antique,sign*a*.32,h*.52,0,.053,h+.022,b+.037)
     k.round(latch,sign*a*.32,h*.64,b*.51,.061,.084,.044)
     k.box(iron,sign*.084,h*.4,b*.56,.041,.041,.076)
    }
    k.round(ebony,0,h*.4,b*.591,.194,.052,.049)
    if(j===1&&!l)envelope(k,.037,h,-.052,.887,-.145)
   })
   y+=h+.014
  }
 }
 k.contact(0,0,0,4.169,2.223)
}
function booth(k,r,w,name,wide){
 const a=wide?3.11:2.716,d=wide?3.24:1.519,H=wide?3.27:2.646
 const frame=w?graphite:green,trim=w?rust:gold,wall=w?grille:walnut
 k.box(wall,0,.573,0,a,1.146,d)
 k.box(frame,0,H*.471,-d*.478,a*.977,H*.89,.159)
 k.box(w?mask:wide?glowing:windowFinish(light(0xf79a3a,.508),name==='NEWS'?.42:.93,true),0,1.728,-d*.394,a-.181,1.224,.046)
 if(!wide){
  for(const j of [-1,0,1])k.box(frame,j*.787,1.626,-d*.349,.059,.963,.065)
  k.box(w?graphite:oak,0,1.819,-d*.331,a-.124,.048,.241)
 }
 k.box(trim,0,1.09,0,a+.082,.093,d+.069)
 k.box(frame,0,.132,0,a+.157,.226,d+.171)
 for(let s of two){
  k.box(frame,s*(a-.144)*.5,H*.5,0,.173,H,d)
  k.box(trim,s*(a-.144)*.5,H*.51,d*.513,.077,H,.072)
  k.box(trim,s*(a-.144)*.5,2.088,-d*.357,.076,.824,d*.237)
 }
 k.box(frame,0,H-.172,0,a+.167,.376,d+.169)
 k.box(trim,0,H+.025,0,a+.338,.098,d+.348)
 k.box(frame,0,H-.515,d*.485,a+.031,.543,.187)
 k.box(trim,0,H-.8,d*.499,a+.079,.022,.189)
 k.label(w?arctic:pearl,w?name:'~'+name,0,H-.546,d*.485+.121,a*.706,.249,0,.031)
 for(let x of [-.93,0,.93]){
  k.box(w?grille:spruce,x,.598,d*.498,.807,.736,.104)
  k.box(w?steel:green,x,.582,d*.534,.581,.546,.112)
 }
 k.box(w?steel:oak,0,1.166,d*.472,a+.131,.156,.593)
 k.box(trim,0,1.103,d*.478,a+.219,.037,.628)
 if(wide){
  for(let j=-5;j<=5;j++){
   const high=Math.abs(j)<2?.726:1.276
   k.pole(antique,j*.231,2.528-high*.5,d*.5,.026,high,.027)
  }
  k.box(antique,0,2.179,d*.5,a-.119,.042,.043)
  k.box(antique,0,1.819,d*.5,.476,.042,.043)
  k.box(ink,0,1.47,-.351,.761,.538,.357)
  k.box(w?arctic:filament,0,1.571,-.137,.609,.17,.059)
  envelope(k,.043,1.248,d*.527,.952,-.21)
  k.within(0,0,d*.62,0,()=>{
   k.round(tar,0,2.021,.159,2.878,1.419,.134)
   for(let i=0;i<5;i++){
    const h=2.514-i*.253
    for(let j=-7;j<=7;j++)k.box(tile,j*.18,h,.25,.154,.222,.035)
    k.label(i===2?w?arctic:brass:i===3?scarlet:linen,['21 03   NORTH','22 16   EAST','23 59   404','00 00   CLOSED','00 01   NORTH'][i],0,h,.284,2.211,.127,0,.021)
   }
   for(let j of two)k.pole(iron,1.18*j,1.548,.137,.06,.67,.061)
  })
 }else kioskInterior(k,r,w,name==='COFFEE'||name==='VOID')
 if(!w)k.round(frost,0,H+.103,0,a+.212,.142,d+.247)
 k.glow(.12,H-.527,d*.5+.193,w?0x46dfff:0xffb14c,2.713,.588)
 k.lamp(0,H-.493,d*.5+.427,w?0x33c3ff:0xffb751,6.11,6.1)
 k.contact(0,0,0,a*1.63,d*1.635)
}
function counter(k,w){
 k.box(w?iron:walnut,0,.461,0,2.391,.921,1.361)
 for(let j=-3;j<=3;j++)k.box(w?steel:spruce,j*.32,.426,.718,.286,.748,.072)
 k.box(w?steel:copper,0,.144,0,2.54,.077,1.477)
 k.box(w?grille:oak,0,.918,0,2.543,.117,1.482)
 k.label(w?cyan:brass,'INQUIRIES',0,.522,.795,1.838,.195)
 serviceDesk(k,w)
 envelope(k,.387,.977,.094,.855,.197)
 k.contact(0,0,0,4.053,1.994)
}
function platform(k,o,w){
 const halfWidth=o.w*.5,h=o.h,s=o.side
 for(const j of two){
  const x=w?j*halfWidth:j*4.76
  k.box(w?iron:platformTop,x,h-.088,0,.689,.227,o.d)
  k.box(w?safety:green,x,h+.043,0,.247,.066,o.d)
  for(let i=0;i<54;i++){
   const z=(i-26.5)*1.212
   k.box(w?arctic:gold,x,h+.078,z,.072,.021,.938)
   if(i%4===0){
    k.box(w?steel:antique,x,h+.078,z-.549,.383,.021,.064)
    k.glow(x,h+.102,z,w?0x3abfee:0xffbd5a,1.044,.76)
   }
  }
 }
 if(w){
  k.box(coal,-s*halfWidth,h-1.776,0,.446,3.523,o.d)
  for(let j=-7;j<=7;j++){
   const z=4.405*j
   k.box(steel,-s*(halfWidth+.053),h-1.646,z,.717,2.882,.501)
   k.box(safety,-s*(halfWidth+.203),h-.763,z,.376,.198,2.982)
   k.box(arctic,-s*(halfWidth+.314),h-.492,z,.141,.071,.815)
  }
 }else{
  for(let i=-7;i<=7;i++){
   for(let j of two)k.box(antique,j*3.969,h+.027,i*4.38,.065,.035,4.269)
  }
 }
}

function canopyWall(k,r,o,w){
 const s=o.side,h=o.h,H=16,a=o.w*.5
 const frame=w?graphite:green,trim=w?steel:copper
 k.box(w?basalt:brick,0,H*.5,0,o.w,H,o.d)
 k.within(-a*s,H,0,-s*half,()=>{
  k.box(w?grille:brick,0,.799,0,o.d,1.582,.91)
  k.box(w?steel:stone,0,1.58,.026,o.d,.199,1.17)
  k.box(trim,0,1.709,.09,o.d,.063,1.183)
  k.box(frame,0,6.645,0,o.d,.709,1.331)
  k.box(trim,0,6.293,.161,o.d,.161,1.161)
  for(let i=0;i<=11;i++){
   const x=i*6-33
   k.piece(pillar,frame,x,.031,.29,.734,6.438,.754)
   for(let t of [1.103,5.618,6.433])k.pole(trim,x,t,.296,.714,.116,.718)
   k.rod(frame,x,4.189,.339,x,7.162,2.559,.189,.154)
   if(i%2===1){
    pendant(k,x,3.463,1.497,1.787,w)
    k.box(frame,x,4.406,.889,.137,.163,1.466)
    k.lamp(x,3.482,1.584,w?0x4ad8ff:0xffac51,14.4,8.38,w?.164:0)
   }
  }
 })
}
export function platformSet(k,f,r,o,w){
 switch(o.kind){
 case 'canopy':return canopyWall(k,r,o,w)
 case 'concourse':case 'platform':return platform(k,o,w)
 case 'newspaper':return booth(k,r,w,o.side===1?w?'CHARGE':'NEWS':w?'VOID':'COFFEE',false)
 case 'ticketOffice':return booth(k,r,w,w?'LAST CALL':'DEPARTURES',true)
 case 'archivist':return counter(k,w)
 case 'baggage':return baggage(k,r,o,w)
 }
 return false
}

function platformArch(k,r,w,first){
 const frame=w?graphite:green,shiny=w?steel:copper
 // Riveted crescent truss. Inner/outer edge plates are independent of the web.
 k.piece(vault,frame,0,0,0,24.562,8.685,.367)
 k.piece(vault,frame,0,-.289,0,23.043,7.464,.333)
 for(let sign of two){
  k.piece(rib,shiny,0,-.293,sign*.223,22.514,7.128,.129)
  k.piece(rib,shiny,0,.021,sign*.227,24.613,8.648,.113)
 }
 for(let j=0;j<31;j++){
  const a=j*Math.PI/30
  const b=a+(j%2?1:-1)*Math.PI/30
  const x=11.881*Math.cos(a),y=8.432*Math.sin(a)
  k.rod(frame,x,y,0,11.469*Math.cos(a),7.121*Math.sin(a)-.248,0,.088,.128)
  if(j>0)k.rod(frame,x,y,0,11.457*Math.cos(b),7.123*Math.sin(b)-.248,0,.088,.128)
  if(!w&&j%2===1){
   const X=11.228*Math.cos(a),Y=6.892*Math.sin(a)-.357
   k.ball(glass,X,Y,0,.122,.139,.119)
   k.glow(X,Y,0,0xffb34e,1.329,.833)
  }
 }
 for(const side of two){
  k.rod(frame,side*11.217,-2.714,0,side*8.111,4.45,0,.241,.36)
  k.box(shiny,side*11.127,-.614,0,.927,.353,1.425)
 }
 if(first){
  k.piece(vault,w?grille:brick,0,-.28,0,25.834,10.218,.979)
  k.piece(rib,w?warning:filament,0,-.11,.643,25.883,10.083,.092)
  for(let j of two){
   k.box(w?basalt:stone,j*11.891,-2.786,.079,2.271,8.413,2.046)
   k.box(frame,j*11.893,1.385,.068,2.987,.386,2.618)
   k.piece(crown,frame,j*11.893,1.534,.073,2.936,2.72,2.898)
   k.piece(finial,shiny,j*11.893,4.031,.049,.72,2.039,.721)
   k.box(w?arctic:glass,j*11.9,-2.419,1.177,.351,3.683,.142)
   k.glow(j*11.9,-2.419,1.247,w?0x30d3ff:0xff913e,3.21,1.36)
  }
  truss(k,0,2.417,0,22.536,.621,1.31,w)
  k.box(frame,0,2.439,.523,11.614,2.219,.598)
  k.box(shiny,0,2.431,.859,11.389,1.997,.083)
  k.box(w?black:enamel,0,2.422,.914,11.261,1.831,.062)
  k.label(w?signal:pearl,w?'END OF LINE':'SHENZHEN',0,2.478,.983,9.47,.988)
  dial(k,0,5.767,.136,4.291,w,true,false)
  for(let x of two)k.rod(iron,x*9.818,2.14,.051,0,4.799,0,.122,.151)
 }
}
const warning=light(0xff3b19,4.221)
export function terminal(city){
 const w=city.w
 for(let segment=0;segment<3;segment++){
  city.cell(0,-219-22*segment,14,11,(k,f,r)=>{
   const frame=w?graphite:green,shiny=w?steel:copper
   k.local(0,12.513,-219-22*segment)
   // Glazed arched train shed. Each pane has a physical edge strip and mullion.
   for(let j=0;j<28;j++){
    const a=j*Math.PI/28,b=(j+1)*Math.PI/28
    const x=12.382*Math.cos(a),y=8.748*Math.sin(a),u=12.382*Math.cos(b),v=8.748*Math.sin(b)
    const theta=Math.atan2(v-y,u-x)
    k.box(frame,x,y,0,.123,.141,22.06,0,0,theta)
    if(w&&(j%7===3||j%7===4)||!w&&j>10&&j<17)continue
    const mat=w?(j%3?grille:coal):choose(r,[mask,mask,dusk,slate,slate])
    k.box(mat,(x+u)*.5,(y+v)*.5,0,Math.hypot(x-u,y-v)+.043,.069,22.015,0,0,theta)
   }
   for(let j=0;j<4;j++){
    const z=11-j*5.5
    k.within(0,0,z,0,()=>platformArch(k,r,w,segment===0&&j===0))
    for(let s of two){
     const X=s*6.988
     const c=w?0xff5415:0xffb547
     k.pole(frame,X,1.572,z,.031,7.36,.031)
     k.pole(shiny,X,-1.681,z,.443,.267,.43)
     k.piece(shapes.taper,frame,X,-1.939,z,.969,.217,.956)
     k.pole(w?signal:glass,X,-2.131,z,.58,.153,.58)
     k.glow(X,-2.18,z,c,2.862,1.41)
     k.lamp(X,-2.258,z,c,12.68,8.54,w?.091:0)
    }
    if((j===2||segment===0&&j===0)&&!(segment===1&&j===2)){
     for(let side of two){
      const x=side*8.611
      k.box(frame,x,-3.141,z,2.086,1.862,.244)
      k.box(shiny,x,-3.148,z+.149,1.896,1.678,.087)
      k.box(w?tile:green,x,-3.152,z+.202,1.839,1.619,.043)
      k.label(w?cyan:glass,'4',x,-3.162,z+.261,.746,.994)
      for(let j of two)k.pole(iron,x+j*.741,-.726,z,.04,3.28,.04)
     }
    }
   }
   if(w){
    for(let i of two){
     k.box(graphite,9.421*i,-.661,0,.996,.799,22.13)
     for(let j=0;j<8;j++){
      k.box(j%2?signal:arctic,9.421*i,-1.084,j*2.698-9.48,.599,.074,1.886)
      k.glow(9.421*i,-1.111,j*2.698-9.48,j%2?0xff361b:0x32ebff,2.139,.63)
     }
    }
   }else{
    for(let side of two){
     for(let dz of [-6.76,4.48]){
      if(side===1)strand(k,-10.889,.791,dz,10.889,.791,dz,2.157,.334)
      k.pole(antique,4.47*side,1.77,dz,.024,5.149,.029)
      snowstar(k,4.471*side,-1.046,dz,1.38,w)
     }
    }
   }
   if(segment===1){
    for(let s of two)k.line(iron,s*1.476,6.912,5.506,s*1.476,.341,5.506,.078)
    for(let d of two)k.within(0,1.022,5.506,d===1?0:Math.PI,()=>dial(k,0,0,0,4.06,w))
    for(const side of two){
     k.piece(finial,shiny,side*2.431,1.091,5.51,.368,1.331,.367)
     k.line(shiny,side*2.431,1.13,5.51,side*1.747,1.126,5.511,.121)
    }
   }
   if(w){
    k.local(0,0,-219-22*segment)
    k.box(coal,0,-.018,0,9.76,1.037,22)
    for(let sign of two){
     k.box(rust,sign*1.36,.742,0,.09,.439,22)
     k.box(steel,sign*1.36,.994,0,.194,.089,22)
    }
    for(let j=0;j<28;j++)k.box(ebony,0,.553,(j-13.5)*.784,4.13,.169,.316)
   }
  },{range:104})
 }
}
