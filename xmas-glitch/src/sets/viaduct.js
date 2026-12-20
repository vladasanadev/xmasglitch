import {two,tau,half,shapes,choose,paint,light,material,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,glowing,signal,pendant,pipe,strand,railing,spruce,ice,envelope} from './finishes.js'
import {windowFinish} from '../world/casement.js'
import {windowBay,pitched} from './architecture.js'
import {arc,dial} from '../world/clockwork.js'
import {vault,rib,truss,pinnacle,pairedColumn,snowstar,finial,crown} from './masonry.js'

const blade=material(8,0x1f3d47,2.4,.71),zinc=material(8,0xb9c3bc,1.732,.79)
const safety=material(8,0xb53422,1.97,.58)
const warning=light(0xff3a14,4.217),sun=light(0xff9029,1.624),panel=paint(0x14212a,.39)
const off=paint(0x254849,.23),umber=material(6,0x7e5435,2.487,.28)
function pier(k,r,o,w){
 const s=o.side,W=o.w,H=o.h,D=o.d
 const masonry=w?basalt:brick,inner=w?graphite:green,accent=w?steel:stone
 k.box(masonry,0,H*.5,0,W,H,D)
 for(let n of two){
  k.within(0,0,D*.5*n,n===1?0:Math.PI,()=>{
   for(let sign of two){
    k.box(inner,sign*(W*.5-.387),H*.546,0,1.136,.908*H,.956)
    k.box(accent,sign*(W*.5-.386),H*.5,.633,.801,H+.326,.371)
    k.box(inner,sign*(W*.5-.394),H*.637,.849,.417,H*.572,.199)
    for(let l=0;l<7;l++){
     const y=9.781+4.632*l
     k.box(w?steel:cream,sign*(W*.5-.39),y,.398,1.779,.687,1.217)
     k.box(w?rust:green,sign*(W*.5-.39),y-.414,.441,1.681,.192,1.31)
    }
   }
   for(let i=0;i<7;i++){
    const y=9.616+i*4.222
    k.box(accent,0,y,0,W+.17,.379,.981)
    k.box(inner,0,y+.274,.137,W,.224,.729)
    if(w){
     k.box(i%2?grille:coal,0,y+2.189,.361,W-2.164,3.388,.899)
     for(let j=0;j<6;j++)k.box(i===4&&j===0?cyan:graphite,0,y+1.116+j*.387,.94,W-2.167,.273,.244,.136)
     for(let a of two)k.box(iron,a*2.395,y+1.967,1.122,.214,3.45,.241)
    }else for(let j of [-1,0,1]){
     const x=j*1.786
     windowBay(k,r,x,y+2.197,.061,1.032,2.423,0,0)
     k.piece(vault,stone,x,y+3.382,.235,1.673,.639,.518)
    }
   }
   if(w){
    k.box(blade,0,23.617,1.47,4.97,7.38,.827)
    k.box(grille,0,23.546,1.907,4.489,6.811,.169)
    k.label(zinc,s===1?'B':'A',0,24.461,2.028,2.241,3.391)
    k.label(warning,'04',0,21.662,2.034,2.274,1.158)
    k.box(steel,0,19.571,1.669,6.336,.462,2.101)
    for(let j of two){
     pipe(k,safety,j*3.054,5.418,1.331,31.271,.26)
     k.box(j===s?signal:rust,j*3.211,24.811,1.613,.077,15.28,.157)
     k.glow(j*3.211,24.711,1.781,j===s?0xff431d:0x577e8a,3.828,1.33)
    }
    k.box(warning,0,25.979,2.093,5.789,.051,.126)
   }else{
    for(let y of [17.967,30.701]){
     k.box(green,0,y,.792,7.689,.463,2.371)
     k.box(frost,0,y+.269,.846,7.785,.121,2.436)
     railing(k,7.664,y+.236,1.871,0)
    }
    k.piece(vault,stone,0,H-3.749,.441,6.129,3.596,.733)
   }
  })
 }
 k.within(-s*W*.5,0,0,-s*half,()=>{
  for(let j=-2;j<=2;j++){
   const x=2.524*j
   k.box(inner,x,19.611,.123,.34,25,.359)
   k.box(accent,x,19.812,.288,.21,23.74,.21)
   k.box(w?grille:coal,x+1.191,19.63,.055,2.121,16.263,.138)
   for(let i=0;i<4;i++){
    const y=14.731+i*3.738
    k.box(w?iron:stone,x,y,.171,.798,.416,.45)
    k.box(windowFinish(w?sun:filament,(.31*i+.67*j+3.22)%1,w),x+1.197,y,.14,1.635,1.988,.144)
    for(let j=-1;j<=1;j++)k.box(inner,x+1.17+j*.39,y,.236,.07,2.376,.088)
    k.box(inner,x+1.171,y,.23,1.798,.047,.078)
   }
   if(w){
    pipe(k,j===0?rust:zinc,x,10,.514,19.82,.193)
    k.box(j%2?warning:arctic,x,21.468,.67,.084,3.31,.069)
    k.glow(x,21.264,.699,j%2?0xff3a0f:0x2befff,3.413,1.217)
   }else pendant(k,x,23.3,.981,2.44,0)
   k.lamp(x,22.246,.962,w&&j%2?0xff4a16:w?0x26ccff:0xffa544,7.3,7.62)
  }
  for(let y of [11.71,14.926,26.45]){
   k.box(inner,0,y,.461,D,.263,.427)
   k.box(w?signal:brass,0,y+.152,.653,D,.034,.057)
  }
 })
 k.box(inner,0,H-.175,0,W+.39,.618,D+.45)
 k.box(accent,0,H+.191,0,W+.92,.226,D+.891)
 if(w){
  for(let j=0;j<3;j++){
   const b=j===0&&s===1||j===2&&s===-1?13.46:5+5.087*r()
   const x=1.523*s,z=(j-1)*3.917
   k.box(iron,x,H+b*.5,z,4.169,b,3.47)
   for(let i=0;i<5;i++)k.box(i===1?rust:graphite,x,H+b-.719*i,z,4.726,.361,3.803)
   pipe(k,iron,x,H+b,z,3.859,.144)
   k.pole(signal,x,H+b+3.915,z,.153,.237,.159)
   k.glow(x,H+b+3.977,z,0xff310e,2.892,1.41)
  }
 }else{
  k.box(cream,0,H+1.146,0,7.611,2.178,11.839)
  for(let z of two)pinnacle(k,0,H+1.982,z*3.657,5.41,z>0?12.935:9.711,0)
  for(let i of two)for(let j of two)pinnacle(k,i*3.378,H,j*5.941,1.946,7.163,0)
 }
}

function lintel(k,r,o,w){
 const W=o.w,H=o.h,D=o.d
 const frame=w?graphite:green
 k.box(w?basalt:brick,0,H*.5,0,W,H,D)
 for(let j=-3;j<=3;j++){
  const z=j*2.141
  const width=12.768
  k.piece(vault,frame,0,-5.119,z,width,5.481,.443)
  k.piece(rib,w?steel:copper,0,-5.146,z+.291,12.427,5.231,.091)
  k.box(frame,0,.117,z,W,.593,.598)
  if(j%2===1||j===-1||j===-3){
   k.piece(rib,w?arctic:brass,0,-5.262,z+.387,width-.57,5.158,.095)
   k.glow(0,-.227,z+.491,w?0xff5c21:0xffb656,4.311,1.54)
  }
  if(w)for(let side of two){
   k.box(grille,side*3.12,-.331,z,4.39,.52,.79)
   k.box(j%2?fire:scarlet,side*3.12,-.591,z,3.78,.082,.164)
  }
 }
 for(let s of two){
  k.within(0,0,D*.5*s,s===1?0:Math.PI,()=>{
   k.box(w?steel:stone,0,.369,.362,W+1.293,.779,.664)
   k.box(frame,0,.833,.588,W+1.873,.174,.717)
   k.piece(vault,w?steel:stone,0,-5.116,.562,14.33,5.927,.86)
   truss(k,0,H-3.386,.676,W+.34,.521,1.432,w)
   if(w){
    k.box(graphite,0,H*.48,.761,12.673,7.94,.877)
    for(let j=-4;j<=4;j++){
     const x=j*1.387
     k.box(j%2?grille:basalt,x,5.687,1.19,.949,7.188,.397)
     k.box(iron,x,6.33,1.519,.318,7.269,.482)
    }
    k.box(panel,0,5.672,1.859,12.361,2.381,.513)
    k.label(sun,'ARCHIVE',0,5.681,2.213,9.023,1.281)
    for(let j of two){
     k.box(warning,j*5.507,5.842,2.198,.191,1.53,.13)
     k.glow(j*5.507,5.752,2.25,0xff2f08,3.869,1.35)
    }
    k.box(warning,0,1.418,1.426,W-.339,.096,.114)
   }else{
    for(let j=-3;j<=3;j++)windowBay(k,r,j*1.778,6.321,.476,1.336,4.957,0,0)
    k.box(green,0,2.25,.773,11.98,2.184,.682)
    k.label(filament,'SHENZHEN',0,2.274,1.17,8.828,1.091)
    for(let j of two)snowstar(k,j*5.123,2.217,1.184,1.389,0)
    dial(k,0,7.434,1.111,6.698,0,true,false)
    for(let x of two)strand(k,0,1.32,1.67,x*6.948,1.37,1.171,.73,.256)
   }
  })
 }
 if(!w){
  pitched(k,cream,W+.56,H-.317,4.96,D+.71,true,false)
  pinnacle(k,0,H+3.912,0,2.3,7.38,0)
 }else{
  k.box(grille,0,H-.521,0,W+1.563,1.158,D+.717)
  for(let j of two){
   k.box(graphite,j*4.848,H+1.363,.217,4.83,2.93,10.14)
   for(let t=0;t<7;t++)k.box(t%2?zinc:steel,j*4.46,H+2.689,t*1.063-3.51,4.436,.735,.563)
  }
 }
}

function ticketReader(k){
 const shell=material(8,0xb34924,1.023,.61)
 k.round(iron,0,.079,0,.619,.157,.588)
 k.box(steel,0,.149,0,.588,.091,.559)
 k.round(shell,0,.442,0,.452,.692,.433)
 k.round(copper,0,.747,0,.607,.342,.519)
 k.round(blade,0,.887,0,.521,.303,.542)
 k.box(arctic,0,.928,.29,.362,.106,.062)
 k.box(tar,0,.742,.28,.452,.089,.059)
 k.box(gold,0,.692,.342,.483,.029,.191)
 k.box(white,0,.749,.321,.264,.014,.121)
 k.label(pearl,'TICKET',0,.416,.229,.354,.089)
 k.ring(steel,0,.903,.312,.147)
 for(let i of two){
  k.box(copper,i*.259,.677,0,.027,.314,.332)
  k.line(zinc,i*.301,.717,.012,i*.301,1.169,-.247,.043)
  k.ball(warning,i*.301,1.169,-.247,.102,.104,.109)
 }
 k.line(iron,-.316,1.167,-.247,.316,1.167,-.247,.083)
 k.glow(0,.961,.29,0x66eaff,1.766,1.13)
 k.contact(0,.02,0,1.36,1.23)
}
export function railSet(k,f,r,o,w){
 switch(o.kind){
 case 'approach':return pier(k,r,o,w)
 case 'vault':return lintel(k,r,o,w)
 case 'reader':return ticketReader(k)
 case 'carHatch':
  k.round(iron,0,.173,0,.966,.419,1.419)
  k.round(blade,0,.452,0,.91,.276,1.361)
  k.box(grille,0,.551,0,.79,.091,1.061)
  k.ring(copper,0,.614,0,.453,half)
  k.line(zinc,0,.624,-.214,0,.627,.214,.052)
  for(let i of two){
   k.box(rust,i*.357,.609,0,.041,.039,1.018)
   k.box(warning,0,.411,.694,.494,.029,.062)
  }
  envelope(k,.044,.612,.427,.749,.301)
  return
 }
 return false
}
