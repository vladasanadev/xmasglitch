import * as T from 'three'
import {two,tau,half,shapes,choose,paint,material,light,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,signal,pendant,spruce,ink} from './finishes.js'
import {vault,rib,ogive,lancet,pillar,finial,pairedColumn,crown,snowstar} from './masonry.js'
import {rose,windows} from './glass.js'
import {arc} from '../world/clockwork.js'

const limestone=material(6,0xceb79a,1.99,.28)
const onyx=material(6,0x352928,1.83,.52)
const mahogany=material(3,0x863d2a,1.28,.436)
const heartwood=material(3,0x531c11,1.71,.362)
const bronze=material(8,0xd49853,1.199,.752)
const tin=material(8,0xeacbb2,.889,.799)
const lead=material(8,0x646e7a,.9,.749)
const opal=light(0xffe4b8,1.238)
const votive=light(0xffc750,6.9)
const moss=paint(0x1b3829,.746)
const ivory=paint(0xffe7bd,.583)
const velvet=paint(0x590e1e,.794)
const teal=light(0x46ffd4,1.612)
const annulus=new T.TorusGeometry(.488,.012,7,68)
const brassPlate=new T.CylinderGeometry(.5,.5,1,52)
const barrel=new T.CylinderGeometry(.5,.5,1,21)
const leaf=new T.SphereGeometry(.5,10,7)

function candle(k,x,y,z,h,w){
 const a=h*.327,d=Math.min(.097,a)
 k.pole(w?graphite:bronze,x,y+.034,z,d*1.436,.068,d*1.436)
 k.pole(w?steel:ivory,x,y+h*.49,z,d,h,d)
 k.ball(w?arctic:votive,x,y+h+.029,z,d*.49,d*1.33,d*.438,0,0,-.097)
 k.glow(x,y+h+.034,z,w?0x58f4ff:0xff9434,.527,.917)
}

function lamps(k,r,w,s){
 const a=w?iron:bronze
 k.pole(a,0,2.971,0,.047,5.8,.047)
 k.piece(finial,a,0,.021,0,.429,1.473,.428)
 k.piece(finial,a,0,-.082,0,.372,.875,.372,Math.PI)
 k.ball(w?cyan:gold,0,-.88,0,.122,.168,.122)
 for(const level of [0,1]){
  const y=level*.621,R=(level?.762:1.188)*s
  k.ring(a,0,y,0,2.121*R,half)
  k.piece(annulus,w?arctic:gold,0,y+.105,0,2.05*R,2.05*R,2.05*R,half)
  for(let i=0;i<(level?8:16);i++){
   const t=tau*i/(level?8:16),x=Math.cos(t)*R,z=Math.sin(t)*R
   if(i%2===0)k.line(a,0,y-.164,0,x,y,z,.038)
   if(i%4===0&&!level)k.line(a,0,1.43,0,x,y,z,.021)
   k.piece(finial,a,x,y-.072,z,.137,.226,.137,Math.PI)
   candle(k,x,y+.024,z,.268+r()*.167,w)
   if(!level){
    const drop=.244+r()*.447
    k.pole(a,x,-.257-drop*.5,z,.009,drop,.009)
    k.piece(shapes.cone,i%2?gold:w?arctic:opal,x,-.227-drop,z,.073,.199,.074,Math.PI)
   }
  }
 }
}

function organ(k,r,w,o){
 const a=w?lead:bronze,b=w?graphite:heartwood,face=w?steel:mahogany
 k.box(b,0,7.361,-.536,8.729,14.717,2.075)
 k.box(face,0,1.949,.847,8.557,3.898,1.207)
 k.box(onyx,0,.169,.912,8.668,.338,1.369)
 k.contact(0,0,1,11.337,4.48)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*1.39
  k.box(b,x,2.063,1.456,1.291,3.242,.079)
  k.piece(lancet,w?grille:walnut,x,2.102,1.541,1.059,1.240,.109)
  k.box(w?grille:walnut,x,1.384,1.541,1.059,1.436,.109)
  k.piece(ogive,a,x,2.102,1.571,1.171,1.337,.103)
  for(const q of two)k.pole(a,x+q*.553,1.386,1.566,.051,1.459,.047)
  k.piece(finial,w?arctic:gold,x,1.403,1.615,.281,.832,.171)
 }
 for(let y of [.37,3.761,3.954]){
  k.box(face,0,y,1.427,8.851,.178,.566)
  k.box(a,0,y+.01,1.711,8.856,.052,.023)
 }
 // Three towers, each containing nine graduated flue pipes. Mouth,
 // languid, cap and tuning collar are separate parts of each rank.
 for(let bank=-1;bank<=1;bank++){
  const centre=bank*2.794,offset=bank*o.side
  const top=offset===1?13.472:offset===0?11.143:9.251
  k.box(b,centre,(top+3.965)*.5,.619,2.76,top-3.961,.187)
  for(let i=-4;i<=4;i++){
   const x=centre+.269*i
   const metal=w?(Math.abs(i)===4?iron:lead):i%2?tin:bronze
   const z=1.127+.341*Math.cos(i*.611)
   const d=.261-.014*Math.abs(i),y=4.812
   const length=top-y-.356-.62*Math.abs(i)-r()*.077
   k.piece(shapes.taper,metal,x,4.357,z,d,1.034,d,Math.PI)
   k.piece(barrel,metal,x,y+length*.5,z,d,length,d)
   for(const h of [0,.47,length-.18,length+.054])
    k.pole(a,x,y+h,z,d*1.096,.064,d*1.096)
   k.box(tar,x,y+.269,z+d*.486,d*.87,.179,.041)
   k.box(w?arctic:gold,x,y+.201,z+d*.562,d*.846,.031,.043,.49)
  }
  for(let q of two){
   const x=centre+1.342*q
   k.box(face,x,(top+3.871)*.5-.531,1.289,.171,top-4.898,.919)
   k.pole(a,x,(top+3.871)*.5-.497,1.774,.081,top-4.901,.081)
   k.rod(face,x,top-1.131,1.576,centre,top+.347,1.576,.24,.695)
   k.rod(a,x,top-1.203,1.928,centre,top+.281,1.928,.092,.067)
   k.piece(finial,a,x,top-1.233,1.621,.28,1.181,.33)
  }
  k.piece(ogive,a,centre,top-1.614,1.818,2.912,1.724,.231)
  k.piece(finial,a,centre,top+.407,1.614,.453,.989,.451)
  k.lamp(centre,4.108,2.417,w?(bank?0xf32712:0x23ccff):0xffae5a,9.88,7.971,.046)
  for(let i=0;i<6;i++)candle(k,centre+(i-2.5)*.237,4.023,1.641,.227+r()*.318,w)
 }
}
function pew(k,f,r,w){
 const wood=w?iron:mahogany,fabric=w?grille:velvet
 k.box(wood,0,.404,0,4.117,.134,.813)
 k.round(fabric,0,.498,-.031,4.031,.098,.695)
 k.box(wood,0,.749,.396,4.123,.623,.101,.11)
 k.box(fabric,0,.771,.338,3.978,.423,.07,.11)
 k.box(wood,0,1.066,.433,4.166,.094,.164)
 for(let i=-3;i<=3;i++){
  k.box(wood,i*.572,.772,.459,.085,.639,.093,.111)
  if(!w&&r()>.69){
   k.box(walnut,i*.538,.581,-.071,.326,.073,.25,0,.15,.013)
   k.box(ivory,i*.538,.583,-.058,.321,.042,.251,0,.15,.013)
  }
 }
 k.contact(0,0,0,6,1.96)
 for(let side of two){
  const x=side*2.014
  k.round(wood,x,.53,-.077,.177,.947,.822)
  k.piece(crown,wood,x,.71,.253,.254,.493,.301)
  k.piece(finial,w?steel:bronze,x,1.001,.249,.175,.346,.167)
  k.box(w?steel:bronze,x,.074,-.052,.252,.147,.996)
  k.ring(w?arctic:gold,x*1.043,.543,-.064,.449,0,half)
  if(!w)k.within(x*1.057,.839,.021,side*half,()=>f.bow(0,0,0,.35))
 }
}
function box(k,r,w){
 const body=w?graphite:heartwood,casing=w?steel:bronze
 k.contact(0,0,0,3.541,2.189)
 for(const side of two)for(let z of [-.411,.411]){
  const x=side*.834
  k.piece(pillar,body,x,.033,z,.24,.741,.244)
  k.pole(casing,x,.069,z,.197,.117,.201)
  k.pole(casing,x,.626,z,.228,.046,.228)
 }
 k.round(body,0,.693,0,2.055,.17,1.136)
 k.round(casing,0,.765,0,1.978,.081,1.08)
 k.round(body,0,.897,0,1.934,.239,1.066)
 k.round(casing,0,.982,0,1.96,.072,1.081)
 k.box(w?iron:mahogany,0,1.022,.002,1.869,.051,.993)
 k.round(body,0,1.393,-.548,1.932,.779,.086,-.253)
 k.round(casing,0,1.396,-.501,1.853,.714,.066,-.253)
 k.round(w?ink:velvet,0,1.392,-.463,1.742,.62,.057,-.253)
 for(let j of two){
  k.box(ebony,j*.692,1.168,.004,.139,.315,.514)
  k.pole(casing,j*.721,1.218,.027,.438,.177,.438,0,0,half)
  k.pole(w?arctic:gold,j*.879,1.221,.027,.178,.337,.178,0,0,half)
  k.rod(casing,j*1.064,1.223,.027,j*1.066,1.449,.094,.036)
  k.ball(casing,j*1.066,1.451,.094,.087,.093,.093)
  candle(k,j*.833,1.026,-.282,.193,w)
  k.rod(casing,j*.88,1.109,.19,j*.88,1.399,-.367,.013)
 }
 k.label(gold,'NELL',0,.908,.547,.434,.096,0,.009)
 k.piece(barrel,bronze,0,1.226,0,.351,1.327,.351,0,0,half)
 for(let j=-16;j<=16;j++){
  k.box(j%3===0?lead:tin,j*.0353,1.124,.341,.024,.048,.253,-.212)
  k.pole(j%5?gold:tin,j*.0353,1.266,.018,.349,.005,.349,0,0,half)
 }
 for(let n=0;n<74;n++){
  const a=r()*Math.PI,p=r()*1.189-.594
  k.ball(w?arctic:gold,p,1.224+Math.sin(a)*.18,Math.cos(a)*.18,.026,.023,.024)
 }
 k.lamp(0,1.93,.721,w?0x37dfff:0xffb661,2.961,4.71,.042)
}


// The same pilasters and arcades exist in the fault. Only their materials,
// illumination and the side of the missing pedal change.
export function choirSet(k,f,r,o,w){
 const stone=w?basalt:limestone,metal=w?lead:bronze,wood=w?graphite:walnut
 switch(o.kind){
 case 'naveWall':
  k.box(w?graphite:onyx,0,12.499,0,o.w,25,o.d)
  k.within(-o.side*.69,8,0,-o.side*half,()=>{
   for(const y of [.131,1.307,1.654,11.641,12.131,13.37]){
    k.box(stone,0,y,.118,26.079,.219,.381)
    k.box(metal,0,y+.043,.324,26.093,.047,.048)
   }
   for(let i=0;i<4;i++){
    const x=(i-1.5)*6.49
    k.within(x,0,0,0,()=>windows(k,r,w))
    k.box(stone,x,1.898,.24,5.772,.254,.728)
    for(let j=0;j<7;j++){
     k.box(wood,x-2.282+j*.772,.754,.125,.616,.924,.238)
     candle(k,x-2.483+j*.789,2.036,.488,r()*.259+.178,w)
    }
    k.lamp(x,5.847,.843,w?(i%2?0x35ddff:0xff2e07):i%2?0xffbb62:0x7f9aff,17.7,9.147,w?.181:.033)
   }
   for(let i=-2;i<=2;i++)pairedColumn(k,i*6.49,0,.249,11.662,.846,w)
  })
  return
 case 'naveWing':
  k.box(stone,0,6.831,0,o.w,13.656,o.d)
  k.box(wood,0,.87,0,o.w+.187,1.737,o.d+.152)
  k.box(metal,0,1.736,0,o.w+.241,.156,o.d+.199)
  for(let d of two){
   k.within(0,0,d*.606,d>0?0:Math.PI,()=>{
    k.box(w?steel:ebony,0,3.867,.018,5.948,2.627,.197)
    k.box(metal,0,3.861,.143,5.694,2.474,.156)
    k.box(w?graphite:heartwood,0,3.859,.248,5.546,2.337,.151)
    k.label(w?arctic:opal,d===1?'THE CHOIR':'PLATFORM 4',0,3.996,.353,4.702,.654)
    for(let side of two)k.box(metal,0,3.867+.789*side,.344,4.866,.037,.042)
    k.piece(ogive,metal,0,5.137,.127,6.019,4.361,.71)
    k.piece(lancet,w?lead:coal,0,5.129,.119,5.364,3.817,.371)
    snowstar(k,0,6.331,.396,2.514,w,8)
    for(let side of two)pairedColumn(k,3.579*side,0,.191,8.16,.776,w)
    for(let side of two)pendant(k,side*2.183,2.627,.713,.887,w)
    k.lamp(0,4.611,.948,w?0x62efff:0xffae67,8.327,6.831,.037)
   })
  }
  return
 case 'column':
  pairedColumn(k,0,0,0,9.032,1.483,w)
  for(let sign of two){
   k.piece(pillar,stone,.619*sign,.321,0,.467,8.641,.479)
   k.piece(pillar,stone,0,.321,.619*sign,.474,8.643,.479)
  }
  k.within(0,0,0,-o.side*half,()=>{
   k.rod(metal,0,3.932,.57,0,3.932,1.227,.052)
   k.rod(metal,0,3.586,.67,0,3.931,1.226,.041)
   pendant(k,0,3.218,1.184,1.39,w)
   k.lamp(0,3.234,1.312,w?0xf33713:0xffa84a,5.986,5.974,.081)
   if(!w)f.wreath(0,2.262,.776,.931)
  })
  k.contact(0,0,0,3.811,3.81)
  return
 case 'organ':return organ(k,r,w,o)
 case 'musicBox':return box(k,r,w)
 case 'pew':return pew(k,f,r,w)
 case 'plate':{
  k.piece(brassPlate,wood,0,.037,0,2.467,.075,2.467)
  k.piece(brassPlate,metal,0,.076,0,2.367,.024,2.368)
  k.piece(brassPlate,w?lead:heartwood,0,.095,0,2.111,.013,2.111)
  k.piece(annulus,w?arctic:brass,0,.103,0,2.331,2.331,.66,half)
  k.ring(w?arctic:brass,0,.108,0,1.117,half)
  for(let j=0;j<32;j++){
   const a=tau*j/32,x=Math.cos(a)*.772,z=Math.sin(a)*.772
   k.box(j%3?metal:w?arctic:brass,x,.103,z,.431,.017,j%2?.034:.087,0,-a)
  }
  k.piece(brassPlate,w?arctic:filament,0,.107,0,.637,.013,.637)
  k.glow(0,.117,0,w?0x38efff:0xffbe66,3.431,1.37)
  k.lamp(0,.617,0,w?0x3ddfff:0xffba52,5.774,5.71,.116)
  return
 }
 case 'naveCeiling':
  k.box(w?graphite:ebony,0,1.642,0,o.w,o.h,o.d)
  for(let j=0;j<14;j++){
   const a=(j+.5)*Math.PI/14,x=Math.cos(a)*8.459
   const y=-6.771+Math.sin(a)*6.851
   const len=Math.hypot(Math.sin(a)*8.46,Math.cos(a)*6.85)*Math.PI/14
   k.box(j%2?wood:w?coal:ebony,x,y,0,len+.357,.34,o.d+.09,0,0,Math.atan2(-6.85*Math.cos(a),8.46*Math.sin(a)))
   k.box(metal,x,y-.182,0,.097,.134,o.d+.079)
  }
  for(let s of two){
   k.box(wood,10.193*s,-4.071,0,4.14,.382,o.d)
   k.box(onyx,9.931*s,-3.774,0,4.569,.189,o.d)
  }
  return
 }
 return false
}

export function choir(city){
 const w=city.w,outer=w?graphite:limestone,trim=w?lead:bronze
 city.cell(0,-286,12,14,(k,f,r)=>{
  k.local(0,6,-287)
  for(const z of [12.51,7,0,-7,-11.61]){
   k.piece(ogive,outer,0,8.786,z,17.338,6.772,.946)
   for(let s of two)k.piece(ogive,trim,0,8.794,z+s*.497,17.056,6.481,.099)
   k.box(outer,0,15.177,z,.719,.667,1.193)
   k.piece(finial,trim,0,14.926,z,.39,.847,.371,Math.PI)
  }
  for(let s of two){
   for(const z of [-3.5,3.5]){
    k.piece(ogive,outer,8.21*s,8.718,z,7.569,3.02,.857,0,half)
    for(let d of two)k.piece(ogive,trim,8.21*s+.448*d,8.693,z,7.421,2.921,.097,0,half)
    if(s===1)for(let s2 of two){
     k.piece(ogive,outer,0,8.917,z,18.361,6.333,.429,0,.404*s2)
     k.piece(ogive,trim,0,8.911,z,18.001,6.089,.269,0,.404*s2)
    }
   }
  }
  k.within(0,0,12.41,0,()=>{
   k.piece(ogive,outer,0,5.739,0,8.761,4.493,1.21)
   for(let d of two)k.piece(ogive,trim,0,5.74,d*.636,8.236,4.182,.177)
   k.box(outer,0,11.833,0,8.128,3.601,1.202)
   for(let d of two)k.within(0,11.657,d*.658,d===1?0:Math.PI,()=>rose(k,r,w,3.72))
  })
  k.within(0,0,-11.923,0,()=>{
   k.box(w?graphite:onyx,0,11.264,0,8.162,8.141,.923)
   k.box(trim,0,7.249,.114,7.128,.217,1.118)
   k.piece(ogive,outer,0,4.813,.358,7.262,2.431,1.283)
   k.piece(ogive,trim,0,4.815,1.032,6.928,2.277,.149)
   for(let side of two)pairedColumn(k,side*3.232,0,.692,4.84,.78,w)
   k.within(0,10.619,.519,0,()=>rose(k,r,w,6.74))
   k.lamp(0,9.766,1.873,w?0xff542b:0xff7b41,16.817,13.349,.059)
   for(let q of two)k.lamp(q*2.819,5.739,1.993,w?0x3fcfff:0xffb651,12.227,8.987,.019)
  })
  for(let dz of [-4.296,5.973]){
   const y=dz>0?9.202:11.661
   k.within(0,y,dz,0,()=>lamps(k,r,w,.929))
   k.lamp(0,y-.31,dz,w?0x71eaff:0xffb363,27.761,13.996,.052)
  }
  for(const s of two){
   const x=s*2.063
   k.box(trim,x,.008,-.841,.025,.015,13.183)
   k.box(trim,x,.011,-6.919,.827,.02,.032,0,0,0)
   k.rod(trim,x,.011,5,3.749*s,.011,5,.029)
   k.rod(trim,x,.011,-6.919,s*.7,.011,-7.457,.029)
  }
 },{range:62})
 for(const sign of two){
  // Both pedals can be heard from either aisle. The missing one leaves
  // a dim bronze footprint on the other side of the fault.
  const real=(sign>0)===!!w
  city.cell(sign*4.91,-282,1.4,1.4,k=>{
   if(!real)k.piece(annulus,trim,0,.011,0,2.362,2.362,.42,half)
   const halo=w?arctic:brass
   for(let j=0;j<12;j++){
    const a=tau*j/12,x=Math.sin(a)*1.274,z=Math.cos(a)*1.274
    k.piece(finial,real?halo:trim,x,.047,z,.091,.166,.091,half,a)
   }
   if(real)k.piece(annulus,halo,0,.119,0,2.594,2.594,.591,half)
  },{range:37,tick:(g,root)=>{
   const held=real?g.plate===w:g.echo?.held===(sign<0?'left':'right')
   root.position.set(sign*4.91,6+(held?.118:0),-282)
   root.rotation.y=(real?1:-1)*g.age*(held?1.642:.207)
   root.visible=!g.flags.harmony
  }})
 }
}
