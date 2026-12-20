import {wares} from './wares.js'
import {half,shapes,material,paint,light,gold,glass,brass,iron,copper,charcoal,timber,frost,red,cyan} from './kit.js'

const sides=[-1,1]
const ebony=material(3,0x321d1b,.91,.43)
const berry=material(3,0x92212a,1.75,.34),pine=material(3,0x214439,1.36,.27),walnut=material(3,0x673628,1.57,.42)
const ash=material(8,0x5e737b,2.31,.48),fawn=material(2,0xbb9e80,2.25,.47)
const slate=material(5,0x161e2b,3.77,.37)
const lemon=light(0xffda8a,1.78)

export function stall(k,fir,r,x,s,a,kind=0){
 const color=[berry,pine,walnut][kind]
 k.contact(0,0,0,5.84,3.11,.971)
 k.box(walnut,0,.378,0,3.33,.772,1.262)
 k.box(ebony,0,1.661,-.534,3.276,1.923,.137)
 for(let j=-7;j<=7;j++)k.box(j%4===0?walnut:color,j*.221,.411,.636,.217,.821,.073)
 for(let y of [.117,.712])k.box(gold,0,y,.686,3.26,.066,.068)
 k.box(walnut,0,.828,.033,3.664,.111,1.535)
 k.box(copper,0,.846,.809,3.577,.053,.086)
 for(const j of sides){
  for(const z of [-.487,.55]){
   k.box(walnut,1.567*j,1.448,z,.131,2.912,.14)
   for(let y of [1.05,2.537,2.727])k.box(copper,1.567*j,y,z,.166,.079,.191)
  }
 }
 k.within(0,.517,0,0,()=>{
  for(const j of sides){
   k.rod(walnut,j*1.566,1.71,.557,1.03*j,2.329,.569,.097,.09)
   k.box(color,0,2.542,j*.5,3.86,.158,1.35,j*.49)
   k.box(frost,0,2.653,j*.498,3.93,.131,1.36,j*.49)
   k.roof(color,1.69*j,2.299,0,2.132,.613,.064,0,half)
   k.glow(j*1.439,1.754,.82,0xffa243,1.541,.63)
  }
  k.box(gold,0,2.262,1.076,3.88,.099,.097)
  k.box(color,0,2.371,1.115,2.07,.614,.103)
  for(const side of sides){
   k.box(copper,0,2.371+.259*side,1.172,2.027,.014,.012)
   k.box(copper,.994*side,2.371,1.172,.014,.533,.012)
   k.box(gold,.966*side,2.366,1.18,.049,.049,.012,0,0,.785)
   for(const line of [-1,1])k.ball(gold,.939*side,2.371+.218*line,1.177,.026,.026,.014)
  }
  k.label(gold,'~SHENZHEN',0,2.206,1.18,.542,.064,0,.009)
  k.label(light(0xd4a86b,.813),['~PATISSERIE','~TOYS','~CLOCKS'][kind],0,2.425,1.18,kind===0?1.846:kind===1?.914:1.28,.224)
  k.box(frost,0,2.705,1.104,2.112,.079,.168)
  fir.swag(-1.867,2.316,1.14,-1.005,.219,.437)
  fir.swag(1.018,2.316,1.14,1.867,.217,.437)
  for(let i=-6;i<=6;i++){
   let x=i*.266,len=.046+r()*.134
   k.box(iron,x,2.186-len*.5,.788,.016,len,.016)
   k.ball(lemon,x,2.185-len,.788,.084,.118,.084)
   k.glow(x,2.164-len,.809,0xffb63a,.584,.94)
  }
 })
 k.lamp(.06,2.256,1.126,0xffb66a,7.231,4.18,.022)
 for(let side of sides)k.lamp(side*1.137,2.244,.419,0xffa751,1.428,1.868,.031)
 wares(k,r,kind)
 if(kind===1)fir.bow(.016,.44,.736,.67)
 else fir.wreath(0,.448,.736,.648)
}
export function bench(k,x,s,a){
 k.contact(0,0,0,3.43,1.34,.785)
 for(let side of sides){
  for(let z of [-.189,.188])k.box(iron,side*.856,.241,z,.079,.52,.081)
  k.box(iron,side*.861,.631,-.248,.083,.84,.077,-.16)
  k.box(copper,side*.861,.673,0,.071,.065,.573)
  k.box(copper,side*.861,.53,.231,.06,.31,.06)
 }
 for(let j=-1;j<=1;j++){
  k.box(walnut,0,.437,j*.168,2.25,.077,.146)
  k.box(timber,0,.832+j*.187,-.274-j*.03,2.23,.15,.066,-.15)
 }
 k.ball(frost,.389,.491,0,1.63,.171,.527)
 k.ball(frost,0,1.104,-.299,2.21,.122,.12)
}
export function brickOven(k,x,y,s,a){
 k.box(fawn,0,.47,0,1.064,.947,1.119)
 k.ball(fawn,0,1.081,0,1.251,1.23,1.46)
 k.pole(ash,0,2.142,-.117,.234,1.33,.243)
 k.pole(iron,0,2.851,-.117,.486,.113,.481)
 k.pole(charcoal,0,.97,.658,.663,.109,.652,half)
 k.pole(brass,0,.94,.724,.543,.044,.52,half)
 for(let j=-2;j<=2;j++)k.box(walnut,j*.108,.79,.764,.095,.125,.38)
 k.lamp(0,.9,1.09,0xff670c,5.73,4.12,.13)
 k.glow(0,.96,.846,0xffb259,2.53,.971)
}

export function hover(k,x,y,s,angle,delivery=false){
 // Original cab with twin induction pods and low flanking ice lamps.
 const paintwork=delivery?material(8,0xb08054,2.77,.47):material(9,0x467088,3.14,.64)
 const tint=paint(0x0c1a25,.113),canopy=paint(0x182e37,.138)
 k.contact(0,-y+.181,0,3.77,6.937,.949)
 k.box(charcoal,0,.34,0,1.934,.45,3.913)
 k.box(paintwork,0,.604,-.137,2.038,.48,4.254)
 k.box(ash,0,.759,1.462,1.883,.202,1.55,.079)
 k.box(tint,0,.916,.868,1.808,.092,1.36,.688)
 k.box(paintwork,0,1.367,-.33,1.581,.113,1.729)
 k.box(canopy,0,1.006,-.329,1.677,.688,1.729)
 k.box(canopy,0,1.001,.848,1.722,.126,.887,.921)
 if(delivery)k.box(paintwork,0,1.124,-1.729,1.887,.911,1.189)
 for(let sign of sides){
  const X=sign*.992
  k.box(paintwork,X,.561,0,.298,.408,3.46)
  k.box(iron,X,.604,-.36,.339,.111,3.76)
  for(let z of [-1.314,1.354]){
   k.pole(charcoal,X,.302,z,.938,.343,.938,0,0,half)
   k.ring(ash,sign*1.184,.302,z,.844,0,half)
   k.ring(cyan,sign*1.209,.302,z,.423,0,half)
   k.pole(tint,sign*1.212,.302,z,.424,.062,.421,0,0,half)
   k.box(iron,X,.744,z,.451,.183,1.183)
  }
  k.rod(paintwork,.828*sign,1.38,.461,X,.746,1.293,.106,.096)
  k.box(ash,sign*.864,1.11,-.483,.082,.57,.129)
  k.box(paintwork,sign*.981,1.054,.659,.324,.127,.191)
  k.box(glass,sign*.719,.615,2.072,.392,.172,.117)
  k.box(red,sign*.743,.654,-2.295,.403,.139,.072)
  k.glow(sign*.719,.62,2.141,0xbce8ff,2.132,1.079)
  k.glow(sign*.743,.627,-2.381,0xff1a0c,1.412,.94)
 }
 k.box(ash,0,.332,2.119,1.887,.138,.227)
 for(let j=-5;j<=5;j++)k.box(iron,j*.077,.659,2.031,.046,.306,.162)
 k.lamp(0,.596,2.62,0x96eaff,7.414,6.13)
}
