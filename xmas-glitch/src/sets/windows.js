import {two,half,material,light,iron,copper,cream,coal,graphite,slate,rust,brass,walnut,oak,ebony,grille,pearl,steel,scarlet,arctic,signal,pipe,glass,spruce,navy,green,filament} from './finishes.js'
import {windowFinish} from '../world/casement.js'
import {prop} from '../world/forms.js'
import {vault,rib,pillar,bell} from './masonry.js'

const ivory=material(4,0xc59f76,1.351,.181)
const nickel=material(8,0xbecbb7,1.723,.714)
const cherry=material(11,0x4e1c10,.972,.439)
const stained=material(19,0x366769,1.649,.46)
const bronze=material(8,0xd3995f,.679,.73)
const gilt=material(8,0xf2b570,.551,.779)
const sage=material(18,0x407055,2.18,.572)
const enamel=material(19,0x173c35,1.191,.388)
const salt=material(6,0x86705f,1.731,.223)
const midnight=light(0x346092,.116),blue=light(0x5385b1,.263),cloud=light(0x587ca7,.653)
const bloom=light(0xfbb56d,1.284),heater=light(0xde6a25,.553),grey=light(0x6d8cab,.327)
const teal=light(0x47d6f9,1.052),red=light(0xff2908,.441),ash=light(0x5592ac,.079)

// Rooms on the upper gallery sit behind the steelwork. You can look
// sideways past the lamps to see the shutters and service doors within.
function gallery(k,r,w,n,s){
 const on=n===8||n===6&&s===1||n===3||n===1&&s<0
 const busy=n===8||n===6&&s>0||n===3&&s<0
 const steelwork=w?graphite:stained
 const wood=w?iron:walnut
 const edge=w?steel:bronze
 const bulb=w?n===8?teal:red:bloom
 const tint=w?n===8?0x59dbff:0xff3e18:0xffa046
 const room=w?iron:on?ivory:slate
 const x=n%2===0?1.834:-1.967
 // Continuous head and sill with brick reveals on two sides.
 k.box(wood,0,1.671,-1.336,5.85,.123,2.911)
 k.box(w?iron:coal,0,6.284,-1.369,5.98,.213,2.897)
 k.box(room,0,3.917,-2.712,5.992,4.821,.14)
 for(const side of two){
  k.box(w?graphite:salt,side*2.886,3.954,-1.237,.29,4.667,2.959)
  k.box(steelwork,side*2.698,3.97,-.011,.171,4.613,.193)
 }
 if(busy){
  k.box(wood,-x,2.958,-2.594,1.403,2.489,.174)
  for(const j of two){
   k.box(steelwork,-x+j*.733,2.957,-2.439,.119,2.503,.142)
   k.box(n===8?bulb:blue,-x+j*.27,3.572,-2.481,.468,.896,.088)
   k.box(w?steel:oak,-x+j*.274,2.393,-2.454,.48,1.009,.048)
  }
  k.box(steelwork,-x,4.249,-2.452,1.588,.179,.211)
  k.box(wood,.419,2.169,-1.145,2.986,.864,.763)
  k.box(w?iron:oak,.423,2.633,-1.186,3.161,.081,.876)
  for(let i=0;i<14;i++){
   const a=.286+i*.109,h=.123+r()*.371
   k.box(i%4?cherry:cream,a,2.683+h*.5,-1.13,.101,h,.342,.0,0,(i-6.5)*.004)
   k.box(i%3?gilt:green,a,2.747,-.952,.083,.019,.011)
  }
  k.box(wood,x,2.846,-2.19,1.293,2.231,.724)
  for(let i=0;i<6;i++){
   k.box(steelwork,x,1.913+.352*i,-1.795,1.19,.323,.081)
   k.box(edge,x,1.942+.352*i,-1.741,.184,.044,.039)
  }
  k.pole(edge,-.362,2.937,-.998,.034,.624,.034)
  k.piece(bell,w?nickel:sage,-.362,3.109,-.998,.479,.262,.479)
  k.ball(filament,-.362,3.104,-.998,.191,.125,.191)
  if(!w){
   prop(k,'teapot',-.738,2.682,-1.077,.231,.971,{gain:1.442})
   prop(k,'books',-.047,2.68,-1.19,.281,.041,{gain:1.471})
  }
  k.glow(-.362,3.102,-.973,tint,.741,.791)
  k.lamp(-.362,3.039,-.942,tint,1.35,2.451)
 }else if(n%3===0||!on){
  // Half-drawn louvre shutters seen through the more distant glass.
  const len=.91+r()*2.18
  k.box(steelwork,x*.619,4.946,-.871,2.091,.197,.27)
  for(let i=1;i<=Math.ceil(len/.142);i++)k.box(wood,x*.615,4.991-.141*i,-.876,2.02,.037,.187,.61)
  for(const j of two)k.line(iron,x*.614+j*.964,4.912,-.891,x*.614+j*.964,4.991-len,-.891,.016)
  k.box(wood,0,1.998,-1.92,5.117,.537,.799)
  for(let i=-2;i<=2;i++){
   const h=.226+r()*.923
   k.box(i%2?steelwork:wood,i*.911,2.283+h*.5,-1.899,r()*.36+.473,h,.627,.0,r()*.239)
  }
 }
 // Different exposures for the far side of the building, filtered
 // through its own reveals. No image or view-aligned facade.
 for(let i=-2;i<=2;i++){
  const t=i*1.039
  const warm=on?(busy?bloom:heater):Math.abs(i)===2&&n%3===1?heater:null
  const back=w?(on?bulb:i%3?ash:blue):warm||(n===9||n===5?cloud:n%3?grey:midnight)
  if(!busy||Math.abs(i)<2){
   k.box(windowFinish(back,.09+r()*.768,true),t,4.052,-2.59,.981,3.933,.151)
   k.box(steelwork,t-.517,4.073,-2.466,.093,3.971,.152)
  }
  k.box(steelwork,t,3.911,-.063,.047,4.668,.154)
  k.box(steelwork,t-.519,3.914,-.059,.113,4.601,.231)
  k.box(edge,t-.518,3.918,.062,.022,4.569,.019)
 }
 for(let i=0;i<5;i++){
  const a=2.196+i*.888
  k.box(steelwork,0,a,-.013,5.591,.067,.173)
  if(i===2)k.box(edge,0,a+.08,.069,5.61,.026,.104)
 }
 k.pane(0,3.856,-.171,5.376,4.30)
 k.piece(vault,steelwork,0,3.811,.044,5.784,2.553,.389)
 k.piece(rib,edge,0,3.848,.251,5.459,2.341,.068)
 k.piece(rib,edge,0,3.879,.251,2.021,.898,.064)
 for(let i=0;i<=8;i++){
  const a=i*Math.PI/8
  k.rod(steelwork,0,3.821,.207,Math.cos(a)*2.696,3.823+Math.sin(a)*2.301,.207,.062)
  k.ball(edge,Math.cos(a)*2.698,3.823+Math.sin(a)*2.297,.304,.064,.064,.034)
 }
 k.box(steelwork,0,3.813,.189,5.568,.112,.214)
 k.box(edge,0,3.748,.234,5.619,.029,.143)
 if(on){
  const p=.757*s
  k.pole(steelwork,p,5.339,-1.639,.038,1.799,.038)
  k.piece(bell,w?steel:edge,p,4.17,-1.639,.899,.468,.899)
  k.ball(w?bulb:glass,p,4.141,-1.639,.402,.21,.402)
  k.glow(p,4.131,-1.617,tint,2.802,1.817)
  k.lamp(p,4.071,-1.632,tint,13.447,busy?7.651:5.717,.04)
 }
 if(n===7||n===2&&s===1||n===4&&s<0){
  const value=n===7?'SHENZHEN':s===1?'PARCELS':'TELEGRAPH'
  k.round(steelwork,0,3.243,.448,3.692,1.076,.283)
  k.round(edge,0,3.226,.597,3.526,.925,.056)
  k.round(w?graphite:enamel,0,3.226,.644,3.446,.866,.051)
  k.label(w?arctic:pearl,w?'04':'~'+value,0,3.236,.684,w?.74:2.847,.341)
  for(let i of two)for(let j of two)k.ball(gilt,1.663*i,3.226+.347*j,.669,.061,.061,.036)
 }else if(w&&n%2===1){
  for(let j of two){
   pipe(k,j>0?rust:steel,j*1.586,.102,.493,6.36,.188)
   k.box(n===9?scarlet:arctic,j*1.66,4.278,.643,.044,2.214,.089)
  }
 }
}

export function stationWindows(city){
 const w=city.w
 for(const s of two)for(let j=0;j<11;j++){
  const x=s*11.474,z=-271+6*j
  city.cell(x,z,3.163,3.226,(k,f,r)=>{
   k.local(x,6,z,-s*half)
   gallery(k,r,w,j,s)
  },{range:56,shadow:false})
 }
}
