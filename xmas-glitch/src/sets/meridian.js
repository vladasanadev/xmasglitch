import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {two,tau,half,material,light,paint,iron,copper,brass,graphite,gold,green,steel,slate,rust,glass,tar,frost,arctic,scarlet,signal,cyan} from './finishes.js'
import {pillar,bell,ogive,lancet,finial} from './masonry.js'
import {lettering} from '../world/type.js'
import {wheel} from './wheels.js'

export const ashlar=material(14,0xc4b59d,3.723,.318),grey=material(14,0x676675,3.22,.395)
const limestone=material(6,0xb39d88,1.721,.223),pewter=material(8,0x6c7481,1.837,.592)
const cladding=material(8,0x664738,1.33,.559),tarnish=material(8,0xcf9957,.823,.635)
const inlay=material(8,0xf6d499,.896,.682),umber=material(8,0x482217,1.21,.348)
const dialFace=material(8,0x2e3e52,1.743,.485),night=paint(0x111727,.583)
const mica={...material(6,0xffb75a,1.217,.21),light:1.546}
const warm={...material(6,0xffbe72,1.273,.2),light:1.866}
const cool={...material(8,0x5bd5f6,1.183,.213),light:1.541}
const ember=light(0xfe7b30,1.63),slit=light(0xffc371,4.056)
const pale=light(0xffd99a,2.744),coals=light(0xc43718,.652)
const darkBronze=paint(0x2b1813,.486)
const rounds=new T.CylinderGeometry(.5,.5,1,80)
const mould=new T.TorusGeometry(.49,.01,6,80)
function circle(k,s,d,z,l=.046,x=0,y=0){k.piece(rounds,s,x,y,z,d,l,d,half)}
function rim(k,s,d,z,x=0,y=0){k.piece(mould,s,x,y,z,d,d,d)}
const numbers=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
const engraving=[.584,.112,.212,.316,.416,.331,.418,.511,.579,.45,.376,.473]
const apogee=[0,11.84,-22.451]

// Keep even a single stroke at the back of the square. Treat the whole
// inscription as one object, so numeral I never disappears ahead of VIII.
const cast=mergeGeometries(numbers.map((word,j)=>{
 const a=j*tau/12
 return lettering('~'+word).clone().scale(engraving[j],.483,.153)
  .rotateZ(-a).translate(Math.sin(a)*2.586,Math.cos(a)*2.586,.452)
}))
cast.name='Dial relief'
// Numerals cast individually in high relief over translucent panels. The
// movement behind the glass turns independently of the hands.
export function meridian(k,w){
 k.within(0,5.33,2.406,0,()=>{
  const trim=w?steel:tarnish,core=w?graphite:cladding
  circle(k,core,6.689,.019,.26)
  circle(k,trim,6.483,.189,.159)
  circle(k,w?night:darkBronze,6.339,.276,.098)
  rim(k,trim,6.628,.293)
  circle(k,w?cool:warm,5.895,.319)
  circle(k,w?tar:dialFace,4.468,.386,.116)
  rim(k,trim,4.551,.449)
  rim(k,trim,5.982,.388)
  // Minute dots outside the chapter ring and filigree mounting screws.
  k.piece(cast,w?tar:umber,0,0,0,1,1,1)
  for(let n=0;n<60;n++){
   const a=n*tau/60,X=Math.sin(a),Y=Math.cos(a),hour=n%5===0
   k.box(hour?w?scarlet:glass:trim,X*3.076,Y*3.076,.379,hour?.084:.04,hour?.201:.101,.079,0,0,-a)
   if(hour){
    const j=n/5
    const theta=a+tau/24
    const u=Math.sin(theta),v=Math.cos(theta)
    k.box(core,u*2.594,v*2.594,.367,.027,.722,.069,0,0,-theta)
    k.pole(core,u*3.198,v*3.198,.364,.108,.118,.108,half)
    k.box(trim,u*1.934,v*1.934,.468,.104,.104,.078,0,0,-theta+.785)
    k.glow(X*2.593,Y*2.593,.438,w?0x58dfff:0xffbb51,1.347,.246)
    if(j%3===0){
     k.line(trim,X*.83,Y*.83,.461,X*2.112,Y*2.112,.461,.028)
     k.ball(w?signal:slit,X*1.903,Y*1.903,.479,.184,.184,.152)
    }
   }
  }
  for(let j=0;j<24;j++){
   const a=j*tau/24
   k.box(core,3.503*Math.sin(a),3.503*Math.cos(a),-.022,.823,.28,.395,0,0,-a)
   k.box(trim,3.459*Math.sin(a),3.459*Math.cos(a),.18,.073,.248,.122,0,0,-a)
  }
  rim(k,w?arctic:inlay,3.693,.473)
  rim(k,core,3.571,.507)
  circle(k,night,3.341,.485,.048)
  circle(k,w?coals:mica,1.683,.514)
  // Wound hour and minute hands remain trapped at eleven fifty-nine.
  for(const [i,a,length,b]of [[0,-.009,1.452,.136],[1,-.1047,2.197,.076]]){
   const z=1.026+i*.146,X=Math.sin(a),Y=Math.cos(a)
   k.rod(w?iron:umber,-X*.72,-Y*.72,z,X*length,Y*length,z,b*1.4,b*.547)
   k.box(w?signal:pale,X*length*.412,Y*length*.412,z+.068,b*.471,length*.949,.046,0,0,-a)
   k.box(w?scarlet:inlay,length*X,length*Y,z,.191,.191,.09,0,0,.785-a)
   k.ring(w?steel:tarnish,-X*.631,-Y*.631,z,.314)
  }
  k.pole(core,0,0,.932,.319,.732,.319,half)
  k.ball(w?signal:brass,0,0,1.322,.238,.239,.16)
  k.glow(0,0,1.406,w?0xff2505:0xff9b37,2.924,1.351)
  for(const q of two){
   k.lamp(q*1.641,-.631,2.063,w?0x4ec2ff:0xffae56,16.986,5.69,.014)
   for(const s of two){
    const x=q*2.869,y=s*2.982
    k.ring(core,x,y,.116,.946)
    k.ring(trim,x,y,.183,.818)
    k.pole(w?tar:green,x,y,.129,.752,.034,.752,half)
    for(let j=0;j<4;j++)k.box(trim,x,y,.252,.054,j%2?.47:.703,.091,0,0,.78539*j)
    k.ball(w?scarlet:pale,x,y,.306,.173,.173,.12)
   }
  }
 })
}
export function workings(city){
 const w=city.w
 for(const [u,v,depth,d,count,speed]of [[-.691,-.147,0,1.689,31,1],[.714,-.267,.039,1.19,22,-31/22],[.237,.792,-.059,1.271,23,31/23]]){
  const [x,y,z]=apogee
  const root=city.cell(x+u,z,1,1,k=>wheel(k,w,d,count,5,w),{
   range:57,shadow:false,tick:(g,obj)=>{
    const sec=g.age%1,step=Math.floor(g.age)+Math.min(1,sec*7.6)**.363
    obj.rotation.z=w?-g.age*.45*speed:(step+.16)*speed*tau/62
   }
  })
  root.position.set(x+u,y+v,z+depth)
 }
}


export function belfry(k,w){
 const metal=w?iron:tarnish,mason=w?grey:ashlar
 k.box(mason,0,12.542,2.326,6.667,6.013,.142)
 for(const n of [-1,0,1]){
  const x=n*2.083
  k.box(night,x,11.424,2.399,1.638,3.594,.182)
  k.piece(lancet,night,x,13.195,2.447,1.642,1.988,.089)
  k.piece(lancet,w?coals:mica,x,13.154,2.496,1.452,1.674,.054)
  k.piece(ogive,mason,x,13.185,2.619,1.851,2.16,.431)
  k.piece(ogive,metal,x,13.17,2.723,1.612,1.851,.261)
  k.ring(metal,x,13.799,2.624,.788)
  k.ring(w?steel:cladding,x,13.799,2.677,.552)
  k.pole(w?scarlet:glass,x,13.799,2.713,.217,.16,.217,half)
  for(let i=-1;i<=1;i++){
   k.box(w?scarlet:ember,x+i*.419,11.61,2.521,.308,3.077,.06)
   k.box(metal,x+i*.419,12.21,2.618,.091,2.083,.091)
  }
  for(let i=0;i<6;i++){
   k.box(metal,x,9.838+i*.231,2.688,1.659,.081,.436,.449)
  }
  k.pole(metal,x,12.87,2.716,.083,1.072,.083)
  k.box(metal,x,12.517,2.841,1.403,.196,.253)
  if(w)for(let j=0;j<8;j++)k.box(j%3?graphite:signal,x,11.346+j*.157,2.714,1.672,.089,.235,0,0,.063)
  else{
   k.ball(cladding,x,11.348,2.793,.229,.331,.219)
   k.piece(bell,tarnish,x,11.374,2.79,1.272,1.097,1.264)
   k.pole(gold,x,11.624,2.79,1.024,.052,1.015)
   k.pole(umber,x,12.039,2.79,.837,.051,.832)
  }
  k.lamp(x,11.21,3.511,w?0xff4012:0xff8626,9.977,4.72,.021)
 }
 for(const q of [-3,-1,1,3]){
  const x=q*1.045
  k.piece(pillar,mason,x,9.533,2.683,.613,3.779,.614)
  k.piece(finial,metal,x,13.365,2.858,.293,.737,.294)
  k.box(metal,x,13.222,2.782,.568,.284,.576)
 }
 for(const [y,size]of [[9.417,.771],[15.52,1.008],[15.791,1.071]]){
  k.box(mason,0,y,2.497,7.545,.233,size)
  k.box(metal,0,y+.146,2.543,7.624,.086,size+.094)
  if(!w)k.box(frost,0,y+.227,2.606,7.61,.098,size+.139)
 }
}

// The two masonry piers are built as bonded ashlar below the springing.
// A weather-stained hood caps each buttress, with gold bands higher up.
export function piers(k,w){
 const stone=w?grey:ashlar,trim=w?pewter:limestone,metal=w?steel:tarnish
 for(let i=0;i<13;i++){
  const y=.203+i*.407
  if(!i||i%2===0)k.box(stone,0,y,2.23,1.842,.403,.362+.034*Math.cos(i*3.14))
  else for(const s of two)k.box(stone,s*.465,y,2.233,.912,.403,.354+.044*Math.sin(i*s))
 }
 for(let i=0;i<4;i++){
  const y=.207+i*.253
  k.box(i%2===0?trim:stone,0,y,2.298,2.23-i*.071,i===0?.409:.137,.957-i*.079)
 }
 for(const side of two){
  const x=side*.817
  k.piece(pillar,trim,x,1.055,2.464,.457,4.068,.492)
  k.box(metal,x,5.159,2.442,.545,.143,.523)
  k.piece(finial,metal,x,5.237,2.482,.301,.967,.303)
 }
 // Angled foot lights cast back up onto the damp stone.
 k.pole(w?graphite:cladding,0,.963,2.662,.316,.174,.214,-.432)
 k.pole(w?scarlet:slit,0,1.036,2.609,.265,.068,.218,-.432)
 k.lamp(0,1.148,3.011,w?0xff4811:0xffaa57,16.82,5.21,.022)
 for(const [n,y]of [7.927,10.104,12.832,15.887].entries()){
  k.box(w?night:darkBronze,0,y,2.302,1.138,1.636,.122)
  for(let j=-1;j<=1;j++)k.box(w?n%2===1?arctic:scarlet:mica,j*.304,y,2.385,.207,1.387,.182)
  for(let j=-2;j<=2;j++)k.box(metal,0,y+j*.326,2.508,1.201,.064,.131)
  k.piece(ogive,trim,0,y+.32,2.589,1.259,1.196,.316)
  for(const side of two)k.box(metal,side*.556,y-.144,2.531,.122,1.019,.221)
  k.box(trim,0,y-.779,2.586,1.546,.161,.48)
 }
}
