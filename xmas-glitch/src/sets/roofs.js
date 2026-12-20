import {two,tau,half,shapes,choose,paint,light,material,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,glowing,signal,pendant,pipe,strand,railing,spruce,ice} from './finishes.js'
import {windowFinish} from '../world/casement.js'
import {windowBay,pitched} from './architecture.js'
import {arc,dial} from '../world/clockwork.js'
import {vault,rib,truss,pinnacle,pairedColumn,snowstar,finial} from './masonry.js'

const enamel=paint(0x153739,.27),oxidized=material(8,0x1e5258,1.753,.477)
const stripe=paint(0xd7b556,.6),opal=light(0xcadcd1,.67),marble=material(6,0xddd6c9,1.411,.49)
const safety=material(8,0xcf341d,.918,.57)
const chimney=material(2,0xc98362,1.651,.3)
const cool=light(0x5bcaed,.823),warm=light(0xff9e49,.918)
function grandStair(k,o,w){
 const j=o.step,h=o.h,a=o.w*.5
 const service=o.service,metal=w?steel:green
 k.box(w?coal:brick,0,h*.5-.049,0,o.w,h-.098,o.d)
 k.box(service?grille:w?steel:stone,0,h-.085,.02,o.w,.166,o.d+.041)
 k.box(w?iron:marble,0,h-.074,o.d*.5+.037,o.w,.062,.045)
 if(!service&&!w){
  k.box(wine,0,h-.003,0,3.13,.021,o.d+.005)
  for(let sign of two)k.box(gold,sign*1.462,h+.009,.032,.046,.011,o.d)
 }
 for(let sign of two){
  const x=sign*(a-.117)
  if(j%4===0){
   k.box(metal,x,h+.319,0,.107,1.209,.11)
   k.pole(w?rust:copper,x,h+.081,0,.169,.133,.167)
   k.pole(metal,x,h+.811,0,.14,.117,.141)
   k.ball(w?steel:gold,x,h+.971,0,.119,.119,.119)
  }
  for(let high of [1.01,.44]){
   const y=h+high
   k.rod(high===1.01?w?rust:copper:metal,x,y-.087,.51*o.d,x,y+.087,-o.d*.51,.066,high===1.01?.072:.028)
  }
  if((j+1)%3===1){
   k.box(w?arctic:filament,sign*(a-.438),h-.09,o.d*.5+.066,.411,.066,.022)
   k.glow(sign*(a-.438),h-.09,o.d*.5+.107,w?0x38cdff:0xff9a35,.764,.811)
  }
 }
}
function stairHouse(k,f,r,o,w){
 k.box(w?basalt:brick,0,o.h*.5,0,o.w,o.h,o.d)
 const z=o.d*.5,h=o.h,s=o.side
 const mat=w?graphite:green
 for(let n=0;n<6;n++){
  const u=z-(n+.5)*o.d/6
  const d=(3.36+6*(n+.64)/6)
  k.within(-s*o.w*.5,0,u,-s*half,()=>{
   k.box(mat,0,d,0,2.186,.504,.263)
   k.box(w?steel:stone,0,d+.273,.08,2.199,.121,.314)
   k.box(w?steel:copper,-.918,7.587,0,.141,8.012,.392)
   if(n<5)windowBay(k,r,0,d+1.419,.051,1.04,1.643,w,n<2)
   else{
    k.box(mat,0,d+1.224,0,1.43,1.37,.226)
    k.label(w?cyan:brass,'IV',0,d+1.224,.147,.588,.657)
   }
   if(n%2===s*.5+.5){
    pendant(k,.71,d+2.144,.53,1.291,w)
    k.box(mat,.71,d+2.771,.23,.083,.086,.759)
    k.lamp(.71,d+2.125,.736,w?0x25c9ff:0xffac46,5.81,6.127,w?.041:0)
   }
  })
 }
 k.box(w?iron:stone,0,h-.21,0,o.w+.419,.519,o.d+.211)
 for(let sign of two)k.box(w?steel:marble,0,h-.057,sign*z,o.w+.487,.619,.631)
 if(!w)k.box(frost,0,h+.091,0,o.w+.378,.121,o.d+.382)
 for(let j=0;j<6;j++){
  const Z=z-.5-j*2.371
  k.piece(finial,w?steel:green,0,h+.017,Z,.457,1.187,.464)
  if(!w)k.ball(frost,0,h+.236,Z,.605,.309,.56)
 }
}
function flue(k,r,o,w){
 const h=o.h,a=o.w,b=o.d
 k.contact(0,0,0,a*2.729,b*2.1)
 k.box(w?graphite:chimney,0,h*.43,0,a*.87,h*.86,b*.88)
 for(let y of [.107,.182,h*.732,h*.853])k.box(w?steel:stone,0,y,0,a*(y<.5?1:.956),.11,b)
 for(let j of two){
  const x=j*a*.198
  k.pole(w?iron:rust,x,h*.969,0,.391,h*.238,.391)
  k.pole(w?steel:safety,x,h*1.071,0,.531,.144,.524)
  k.pole(w?signal:coal,x,h*1.112,0,.398,.022,.388)
  k.vent(x,h*1.117,0,w?6.551:5.819,.13,w?.925:.731,w?0xff6622:0xae967f,53,w?1.761:1.27,.145)
  if(w)k.glow(x,h*1.116,0,0xff390d,.997,.762)
 }
 for(let i of two){
  k.box(w?iron:copper,i*a*.434,h*.458,.451,.061,h*.783,.059)
  if(!w)k.round(frost,0,h*.877,i*b*.379,1.363,.139,.426)
 }
 if(w){
  for(let n=0;n<7;n++)k.box(n===2?cyan:grille,0,.381+n*.129,b*.455,1.041,.082,.129,.284)
 }else{
  k.ring(green,0,.924,.666,.633)
  for(let j=0;j<12;j++){
   const a=tau*j/12
   k.ball(j%2?spruce:green,.278*Math.cos(a),.923+.281*Math.sin(a),.666,.223,.207,.161)
   if(j%3===0)k.ball(berry,.278*Math.cos(a),.923+.281*Math.sin(a),.774,.099,.112,.08)
  }
 }
}
function signalPost(k,o,w){
 const n=o.x>0?1:-1,tall=o.h,stand=w?graphite:enamel
 k.box(stand,0,.251,0,.636,.498,.75)
 k.box(w?rust:copper,0,.488,0,.695,.093,.781)
 pipe(k,stand,0,.501,0,tall-.609,.191)
 for(let i of two)k.pole(iron,i*.188,tall*.494,-.132,.043,tall-.62,.043)
 for(let j=0;j<10;j++)k.box(w?steel:green,0,.764+j*.286,-.133,.472,.031,.076)
 k.box(stand,0,tall-1.061,.214,.718,1.56,.383)
 for(let i=0;i<3;i++){
  const y=tall-.597-i*.461
  const active=i===(o.z< -127?2:0),lamp=active?(i?arctic:signal):tar
  k.pole(w?steel:copper,0,y,.449,.43,.19,.43,half)
  k.pole(iron,0,y,.532,.37,.153,.37,half)
  k.pole(lamp,0,y,.615,.29,.033,.29,half)
  k.ball(lamp,0,y,.621,.285,.285,.066)
  k.piece(vault,stand,0,y+.054,.57,.436,.212,.47)
  if(active){
   const c=i?0x5effee:0xfe2708
   k.glow(0,y,.687,c,2.85,1.9)
   k.lamp(0,y,.816,c,4.6,4.91)
  }
 }
 k.box(w?iron:white,0,1.896,.183,.517,.414,.071)
 k.label(w?cyan:tar,'04',0,1.896,.229,.342,.197)
 k.box(w?steel:green,n*.439,2.664,0,.731,.072,.142)
 k.round(w?safety:wine,n*.738,2.878,-.029,.096,.711,.191)
 if(!w)k.round(frost,0,tall-.223,.155,.776,.112,.49)
 k.contact(0,0,0,1.982,1.829)
}
function upperBlock(k,f,r,o,w){
 const s=o.side,h=o.h
 k.box(w?graphite:brick,0,h*.5,0,o.w,h,o.d)
 k.within(-s*o.w*.5,0,0,-s*half,()=>{
  k.box(w?grille:stone,0,h-.526,.096,o.d+.228,.803,.657)
  k.box(w?steel:frost,0,h-.048,.097,o.d+.49,.171,.736)
  for(let n=-2;n<=2;n++){
   windowBay(k,r,n*2.934,h-2.49,.021,1.532,2.14,w,0)
   k.box(w?steel:stone,n*2.934-1.242,h-3.907,0,.421,7.347,.394)
  }
  railing(k,o.d,h,.15,w)
 })
 for(let j=0;j<3;j++){
  const z=-5+j*5.61
  k.box(w?steel:brick,s*1.141,h+2.917,z,3.21,5.834,4.369)
  if(!w){
   k.within(s*1.141,h,z,half,()=>pitched(k,stone,4.677,5.79,2.608,3.616,true,false))
   k.box(brick,s*1.399,h+7,z+.996,.694,4.02,.59)
  }
  k.within(-s*.54,h,z,-s*half,()=>{
   windowBay(k,r,0,2.48,0,2.014,3.26,w,0)
   if(w)pipe(k,steel,-1.632,.434,.23,9.58,.413)
  })
 }
}
function catwalk(k,f,r,o,w){
 const h=o.h,a=o.w,b=o.d
 const shell=w?graphite:green,trim=w?steel:copper
 for(const sign of two){
  for(let y of [h-.17,h-.54,h-1.217]){
   k.box(y===h-.54?trim:shell,0,y,sign*b*.5,a+.32,.11,.392)
   k.box(y===h-.54?trim:shell,sign*a*.5,y,0,.432,.11,b+.3)
  }
  const n=Math.max(2,Math.round(a/2.3))
  k.within(0,0,b*.5*sign,sign<0?Math.PI:0,()=>{
   for(let i=0;i<n;i++){
    const x=a*((i+.5)/n-.5)
    k.box(shell,x,h-2.457,.112,a/n-.245,2.821,.492)
    k.box(windowFinish(choose(r,w?[cool,coal,coal,warm]:[opal,warm,ebony]),Math.abs(x*.821)%1,w),x,h-2.411,.362,a/n-.56,1.647,.031)
    k.box(trim,x,h-2.498,.414,.095,1.673,.108)
    k.box(shell,x,h-2.851,.414,a/n-.518,.207,.104)
    k.box(trim,x,h-.536,.177,.891,.091,.236)
    k.box(w?arctic:filament,x,h-.563,.306,.626,.074,.053)
    k.glow(x,h-.569,.344,w?0x27ccff:0xffb743,1.819,.928)
   }
  })
  const nTiles=Math.ceil(b/2.057)
  for(let i=0;i<nTiles;i++){
   let z=b*((i+.5)/nTiles-.5)
   k.box(shell,sign*a*.5,h-3.4,z,.799,6.974,.487)
   k.rod(trim,sign*(a*.5+.4),h-2.278,z-.831,sign*(a*.5+.4),h-1.239,z+.831,.158)
  }
 }
 // Continuous rails of light on the parapets trace actual walkable edges.
 for(let j of two){
  const outer=o.kind==='roof'&&b>5
  if(outer){
   k.box(shell,j*(a*.5-.195),h+.024,0,.38,.162,b)
   k.box(trim,j*(a*.5-.149),h+.11,0,.032,.034,b-.049)
   k.box(w?arctic:filament,j*(a*.5-.242),h+.107,0,.064,.041,b-.067)
   for(let i=-1;i<=1;i++)k.glow(j*(a*.5-.211),h+.138,i*b*.37,w?0x2bd6ff:0xffb353,1.679,.742)
   k.lamp(j*(a*.5-.32),h+.256,.25,w?0x3bdaff:0xffa346,3.14,4.7)
  }else{
   const width=o.kind==='terrace'?6.55:o.kind==='landing'?4.967:3.21
   k.box(shell,j*(a-width)*.5,h+.071,-b*.5+.161,width,.221,.376)
   k.box(w?arctic:filament,j*(a-width)*.5,h+.18,-b*.5+.161,width-.346,.048,.082)
   for(let s of two)k.glow(j*(a-width)*.5+s*width*.38,h+.193,-b*.5+.159,w?0x2bd6ff:0xffb353,1.717,.849)
  }
 }
 if(o.kind==='landing'||o.kind==='terrace'){
  for(let side of two){
   k.within(side*(a*.5-.086),h,0,half,()=>railing(k,b-.496,0,0,w,1.08))
   k.within(side*(a*.5-.336),h,-b*.388,0,()=>{
    k.pole(shell,0,2.131,0,.152,4.262,.154)
    k.piece(finial,trim,0,4.119,0,.424,1.173,.424)
    k.pole(w?arctic:glass,0,3.83,0,.307,.438,.315)
    k.glow(0,3.83,0,w?0x36ddff:0xffb13b,2.72,1.427)
    k.lamp(0,3.92,.12,w?0x2fbdff:0xffa763,8.3,7.5)
   })
  }
 }
 if(o.kind==='terrace'){
  for(let j=0;j<3;j++){
   for(let side of two)k.rod(w?arctic:brass,0,h+.048,-2.42+j*.656,side*1.03,h+.043,-1.94+j*.656,.094,.055)
  }
 }
}

export function roofSet(k,f,r,o,w){
 switch(o.kind){
 case 'passage':
  k.box(w?basalt:brick,0,o.h*.5,0,o.w,o.h-.074,o.d)
  k.box(w?grille:marble,0,o.h-.05,0,o.w,.101,o.d)
  for(let i=0;i<9;i++)k.box(w?steel:copper,(i-4)*.723,o.h+.004,0,.031,.019,o.d)
  return
 case 'stairSide':return stairHouse(k,f,r,o,w)
 case 'tread':return grandStair(k,o,w)
 case 'tower':return upperBlock(k,f,r,o,w)
 case 'landing':case 'terrace':case 'roof':return catwalk(k,f,r,o,w)
 case 'signal':return signalPost(k,o,w)
 case 'flue':return flue(k,r,o,w)
 case 'duct':
  k.contact(0,.01,0,o.w*2,o.d*1.9)
  k.round(w?iron:green,0,o.h*.5,0,o.w,o.h,o.d)
  for(let i of two)for(let j=0;j<13;j++)k.box(w?rust:graphite,i*o.w*.49,.418,j*.137-.793,.097,.58,.044,0,.086*i)
  k.pole(coal,0,o.h-.02,0,1.081,.093,1.093)
  k.ring(steel,0,o.h+.011,0,1.13,half)
  for(let j=0;j<5;j++)k.box(w?steel:iron,0,o.h+.057,0,1.06,.044,.031,0,tau*.1*j)
  return
 case 'lowBeam':
  for(let side of two){
   k.box(green,side*2.57,-.092,0,.219,2.37,.38)
   k.box(copper,side*2.57,.513,0,.328,.426,.576)
  }
  k.box(green,0,.491,0,5.371,.981,.59)
  k.box(walnut,0,.511,.36,5.21,.881,.176)
  k.label(pearl,'LOW ARCH',0,.648,.476,1.839,.236)
  k.label(white,'107 CM',0,.351,.472,1.053,.163)
  for(let i of two)for(let j=0;j<3;j++)k.box(stripe,i*(1.469+.36*j),.511,.456,.157,.68,.051,0,0,i*-.477)
  k.box(wine,0,.041,.04,5.392,.093,.804)
  k.box(brass,0,.121,.449,5.366,.042,.038)
  k.box(copper,0,.982,0,5.452,.079,.797)
  k.round(frost,0,1.044,0,5.541,.113,.863)
  k.lamp(0,.861,.6,0xffc78a,4.69,6.09)
  return
 }
 return false
}

export function skybridges(d){
 const w=d.w
 d.cell(0,-36.45,16,11,(k,f,r)=>{
  const mat=w?steel:green
  for(let i=0;i<5;i++){
   const z=-29.46-i*3.133,base=5.05+i*1.212
   k.piece(vault,mat,0,base,z,7.452,2.418,.407)
   k.piece(rib,w?cyan:brass,0,base,z+.235,7.25,2.309,.045)
   for(let s of two){
    k.box(mat,s*3.517,base-1.038,z,.244,2.1,.365)
    k.box(w?steel:stone,s*3.517,base-.987,z,.419,.338,.491)
    k.line(mat,s*3.481,base+.098,z,s*3.481,base+1.317,z-3.145,.131)
   }
   if(i===0){
    k.box(mat,0,5.021,z,5.76,.826,.263)
    k.box(w?steel:copper,0,4.592,z,5.873,.068,.368)
    k.label(w?cyan:glass,w?'SERVICE 404':'NIGHT EXPRESS',0,5.071,z+.171,3.812,.351)
    for(let sign of two)k.line(iron,2.27*sign,5.154,z,2.27*sign,7.023,z,.058)
   }else if(!w){
    k.line(iron,0,base+1.61,z,0,base+2.282,z,.023)
    snowstar(k,0,base+1.239,z,.983,0)
   }
  }
  k.box(w?graphite:enamel,8.98,4.868,-31.4,3.061,.764,.198)
  k.label(w?cyan:pearl,'SERVICE',8.98,4.871,-31.282,1.898,.247)
  for(let n of two)k.line(iron,8.98+n*1.321,0,-31.4,8.98+n*1.321,5.451,-31.4,.087)
  for(let n=0;n<4;n++){
   const z=-30.819-n*3.47
   pendant(k,10.558,3.876+n*1.49,z,1.32,w)
   k.line(iron,10.558,4.521+n*1.49,z,11.294,4.53+n*1.49,z,.087)
  }
 },{range:55})
 d.cell(0,-59,18,18,(k,f,r)=>{
  const style=w?graphite:green
  for(const side of two){
   for(let j=0;j<3;j++){
    k.within(14.66*side,-18,-46.53-j*12.386,0,()=>{
     const b=j===1?29:25
     k.box(w?basalt:brick,0,b*.5,0,4.27,b,5.24)
     k.within(-side*2.184,0,0,-side*half,()=>{
      for(let l of [b-7.7,b-4.84,b-2.25])for(let i of two)windowBay(k,r,i*1.058,l,.029,1.066,1.968,w,0)
      k.box(style,0,b-.383,0,6.01,.557,.413)
      k.box(w?steel:frost,0,b-.071,0,5.97,.117,.656)
      for(let i of two)pipe(k,w?steel:green,i*2.196,b-12,.141,12.14,.244)
     })
     pinnacle(k,0,b,0,3.668,j===1?11.994:7.227,w)
     if(w)for(let i=0;i<4;i++)k.box(i===2?signal:iron,0,b-1.362-i*.315,0,4.717,.179,5.72)
    })
   }
   k.box(style,side*11.82,4.68,-59,.691,4.141,4.821)
   k.box(w?grille:brick,side*12.461,2.595,-59,1.138,7.044,4.821)
   k.box(w?steel:stone,side*12.01,6.241,-59,1.419,.376,4.821)
   k.within(side*11.76,6,-59,half,()=>railing(k,4.68,0,0,w))
   if(!w){
    for(let z of [-47.907,-59.273,-72.653]){
     const x=side*10.63
     if(z< -70)strand(k,x,10.486,z-1,side*3.23,9.837,z,1.19,.41)
     else strand(k,x,10.38,z,0,11.493,z,1.64,.394)
    }
   }else{
    for(let j=0;j<5;j++)strand(k,side*15.66,12.42+j*.43,-46.87,side*12.33,15.416-j*.198,-70.398,3.46+j*.53,1.09,false,1,.032+.027*r())
   }
  }
  if(!w){
   for(let i of two)strand(k,i*14.65,15.391,-58.92,0,11.517,-59.21,1.087,.701,false,0,.045)
   strand(k,0,11.57,-59.293,0,11.499,-47.87,.477,.65,false,0,.048)
   snowstar(k,0,10.687,-59.291,1.823,w)
  }
 },{range:69,shadow:false})
}
