import * as T from 'three'
import {two,tau,half,shapes,choose,paint,material,light,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,signal,pendant,railing} from './finishes.js'
import {vault,rib,ogive,lancet,bell,finial,pillar,pairedColumn,crown,snowstar,pinnacle} from './masonry.js'
import {clockwork,wheel} from './wheels.js'
import {resonators} from '../adventure/story.js'
import {smooth,clamp} from '../adventure/math.js'
const bronze=material(8,0xd49259,.87,.674)
const granite=material(6,0x6b6967,1.776,.341)
const bright=material(8,0xf6ca63,.68,.81)
const platinum=material(8,0xe8f3f2,.881,.829)
const marble=material(6,0xb2a58f,2.143,.28)
const red=light(0xff230b,5.011)
const lime=light(0x5bffc5,3.219)
const band=new T.TorusGeometry(.493,.007,6,88)
const lens=new T.SphereGeometry(.5,22,12)
const glassBell=light(0xffffdc,1.913)
const heart=light(0xff9e3e,1.582)
const inward=[1.027,-1.027,0]
function bellHousing(k,r,w,i){
 const frame=w?graphite:walnut,strip=w?steel:bronze
 k.contact(0,0,0,3.656,3.36,1.132)
 k.round(w?graphite:granite,0,.133,0,1.976,.264,1.97)
 k.box(strip,0,.271,0,1.885,.048,1.884)
 k.box(w?grille:ebony,0,.369,0,1.762,.157,1.76)
 for(let q of two)for(let side of two){
  const x=q*.796,z=side*.753
  k.piece(pillar,frame,x,.318,z,.362,2.147,.342)
  for(let y of [.546,1.881,2.267])k.pole(strip,x,y,z,.297,.12,.293)
  k.rod(strip,x,1.825,z,x*.641,2.342,z,.082,.098)
  k.piece(finial,strip,x,2.431,z,.274,.642,.244)
 }
 k.box(frame,0,2.382,0,1.918,.147,1.752)
 k.box(strip,0,2.486,0,1.954,.071,1.862)
 k.piece(crown,w?iron:green,0,2.489,0,1.836,.64,1.822)
 if(!w)k.piece(crown,frost,-.053,2.57,-.03,1.792,.571,1.736)
 k.piece(finial,strip,0,3.041,0,.211,.44,.219)
 k.pole(strip,0,2.191,0,.228,.519,.237)
 for(let j=0;j<4;j++){
  k.within(0,0,0,j*half,()=>{
   k.box(frame,0,.587,.769,1.556,.31,.117)
   k.box(strip,0,.614,.841,1.509,.241,.041)
   k.box(ebony,0,.616,.869,1.482,.207,.018)
   k.label(resonators[i].realm?arctic:pearl,resonators[i].name.toUpperCase(),0,.611,.895,.913,.123,0,.015)
   k.piece(ogive,strip,0,1.902,.745,1.661,.456,.193)
  })
 }
 k.lamp(0,1.091,.087,resonators[i].realm?0x40eeff:0xff9c37,4.491,5.691,.104)
}
function finalClock(k,w){
 const wood=w?graphite:ebony,metal=w?steel:bronze
 k.contact(0,0,0,3.69,2.241)
 k.round(w?iron:granite,0,.217,0,2.211,.473,1.127)
 k.box(metal,0,.482,0,2.124,.071,1.181)
 k.round(wood,0,.817,0,2.076,.642,1.052)
 k.box(w?grille:mahogany,0,2.496,-.383,1.957,2.977,.247)
 k.round(metal,0,1.151,0,2.069,.157,1.095)
 for(let sign of two){
  const x=sign*.903
  k.piece(pillar,wood,x,.937,.371,.413,3.274,.397)
  k.pole(metal,x,2.56,.57,.086,2.657,.064)
  k.piece(finial,metal,x,4.024,.297,.298,.791,.287)
  k.box(wood,x,2.547,-.044,.183,3.117,.931)
  for(let h of [1.4,3.44,3.74])k.pole(metal,x,h,.38,.347,.119,.347)
 }
 k.box(wood,0,4.121,0,2.116,.326,1.018)
 k.piece(vault,metal,0,4.227,.169,2.13,.574,.791)
 k.piece(ogive,metal,0,3.44,.483,1.967,.619,.187)
 k.label(w?cyan:glass,'MIDNIGHT',0,4.103,.539,1.697,.219)
 k.round(wood,0,.883,.629,1.817,.341,.638,.11)
 for(let j=-2;j<=2;j++){
  const x=j*.342
  k.pole(metal,x,1.053,.741,.272,.13,.277)
  k.ball(w?arctic:pearl,x,1.141,.726,.203,.131,.209)
 }
 k.lamp(0,2.361,1.073,w?0x45ffff:0xffac57,8.331,6.651,.028)
}
const mahogany=material(3,0x673a23,2.813,.28)
export function midnightSet(k,f,r,o,w){
 const dark=w?graphite:granite,metal=w?steel:bronze,ashlar=w?iron:marble
 switch(o.kind){
 case 'resonator':return bellHousing(k,r,w,o.i)
 case 'pendulum':return finalClock(k,w)
 case 'pinnacle':{
  k.contact(0,0,0,4.36,4.42)
  k.box(dark,0,.539,0,2.134,1.111,2.031)
  k.box(metal,0,1.127,0,2.197,.104,2.021)
  pairedColumn(k,0,1.183,0,6.941,1.889,w)
  pinnacle(k,0,8.259,0,1.741,6.219,w)
  if(!w)f.wreath(-o.side,2.849,0,.573)
  k.within(0,0,0,-o.side*half,()=>{
   k.rod(metal,0,5.28,.71,0,5.28,2.142,.093)
   k.rod(metal,0,4.612,.649,0,5.28,1.939,.087)
   pendant(k,0,4.323,2.066,1.82,w)
   k.lamp(0,4.053,2.121,w?0xff4716:0xffac5a,21.627,9.662,.019)
  })
  return
 }
 }
 return false
}
function frame(city){
 const w=city.w,dark=w?graphite:granite,metal=w?steel:bronze,ashlar=w?iron:stone
 city.cell(0,-318,15,15,(k,f,r)=>{
  k.local(0,6,-318)
  for(let sign of two){
   // The uncovered clockyard has a low guard rail and a high arcade.
   k.within(sign*14.311,0,0,half*sign,()=>{
    railing(k,27.989,.027,0,w,.921)
    k.box(dark,0,-.086,0,28.268,.343,.548)
    for(let i=-7;i<=7;i++){
     k.box(dark,i*1.941,.524,0,.321,1.141,.369)
     k.box(metal,i*1.941,1.093,0,.409,.103,.447)
     if(!w)k.ball(frost,i*1.941,1.201,0,.447,.158,.444)
    }
   })
   k.within(sign*13.041,0,0,half*sign,()=>{
    for(let dz of [-5,5]){
     k.piece(ogive,ashlar,dz,7.622,0,11.61,6.472,1.046)
     for(let q of two)k.piece(ogive,metal,dz,7.786,.583*q,11.108,6.127,.183)
     if(!w)k.piece(ogive,frost,dz,8.047,-.051,11.374,6.149,1.081)
     k.piece(finial,metal,dz,13.808,0,.519,1.929,.527)
     k.pole(metal,dz,11.253,0,.068,3.97,.079)
     k.piece(bell,w?steel:bronze,dz,8.151,0,2.481,2.364,2.456)
     k.ball(w?signal:glass,dz,8.109,0,.329,.461,.31)
     k.glow(dz,8.033,.143,w?0xff4613:0xffab5d,3.231,1.281)
    }
    k.box(dark,0,7.978,0,22.179,.614,1.19)
    k.box(metal,0,7.866,.461,22.341,.194,.423)
    for(let dx of [-5,5]){
     k.box(ebony,dx,5.023,0,3.427,.197,.167)
     for(let d of two)k.line(metal,dx+1.573*d,5.022,0,dx+1.573*d,7.767,0,.044)
     k.within(dx,3.873,-.174,Math.PI,()=>snowstar(k,0,0,0,1.831,w))
    }
   })
   k.within(8.973*sign,0,13.83,0,()=>railing(k,10.91,.021,0,w,.948))
   k.within(7.68*sign,0,-13.837,0,()=>railing(k,13.328,.011,0,w,1.021))
   k.within(3.299*sign,0,16.131,half,()=>railing(k,4.879,0,0,w,1.178))
   k.rod(metal,sign*2.844,.013,14.733,sign*2.141,.013,18.029,.041)
   k.rod(metal,sign*2.844,.013,14.733,sign*7.821,.013,6.943,.057)
   for(let z of [-13.977,13.911]){
    k.pole(ashlar,13.976*sign,.608,z,.779,1.217,.779)
    k.piece(finial,metal,13.977*sign,1.151,z,.791,1.481,.788)
   }
  }
  for(let d of [11.631,11.867,18.916,19.409]){
   k.piece(band,metal,0,.012,-1.49,d,d,1.12,half)
  }
  for(let i=0;i<72;i++){
   const a=i*tau/72
   const x=Math.sin(a)*9.184,z=Math.cos(a)*9.184-1.49
   k.box(i%6?metal:w?arctic:heart,x,.019,z,.053,.029,i%6?.244:.564,0,a)
  }
  for(let sign of two){
   for(let x of [3.614,6.827,10.247]){
    k.lamp(sign*x,1.387,-12.681,w?0xc64c28:0xffaa44,6.626,5.311,.064)
    k.box(dark,sign*x,.613,-13.672,.686,1.216,.716)
    pendant(k,sign*x,1.476,-13.694,1.031,w)
   }
  }
 },{range:69})
}


// A completed chime sets its own train of gears in motion. The radius of
// each light circuit is identical to the resonator's interaction radius.
function stations(city){
 const w=city.w
 for(let j=0;j<3;j++){
  const p=resonators[j],a=inward[j]
  const hanger=city.cell(p.x,p.z,2,2,k=>{
   k.piece(bell,w?platinum:bright,0,-1.154,0,1.263,1.184,1.271)
   k.pole(iron,0,-.904,0,.058,.746,.064)
   k.ball(w?arctic:gold,0,-1.293,0,.228,.241,.237)
   for(let q of [-1,1]){
    k.box(w?steel:bronze,q*.552,-.103,0,.178,.184,.173)
    k.rod(w?steel:bronze,q*.411,-.106,0,q*.118,-.378,0,.069,.067)
   }
  },{range:53,tick:(g,root)=>{
   const live=g.boss?.hits===j
   const ring=g.flags.silence||g.boss?.hits>j
   const size=live?g.boss.lock?.167:.053:ring?.395:.006
   root.rotation.set(Math.sin(g.age*(live&&g.boss.lock?13.7:4.07))*size,a,0,'YXZ')
  }})
  hanger.position.set(p.x,8.079,p.z)
  const border=city.cell(p.x,p.z,4,4,k=>{
   const target=p.realm?w?cyan:arctic:brass
   k.piece(band,target,0,.064,0,7.527,7.527,1.911,half)
   k.piece(band,w?platinum:bright,0,.032,0,7.297,7.297,1.371,half)
   for(let i=0;i<32;i++){
    const a=tau*i/32
    const x=Math.sin(a)*3.408,z=Math.cos(a)*3.408
    k.box(target,x,.056,z,.079,.043,i%4?.173:.369,0,a)
    if(i%4===0)k.glow(x,.139,z,w?0x54dcff:0xffb340,.779,.667)
   }
   for(let i=0;i<4;i++)k.within(0,0,0,i*half,()=>{
    k.piece(band,target,0,2.471,0,1.986,1.986,1.337,half)
    k.piece(finial,target,0,4.118,.468,.281,.499,.288,Math.PI)
    k.line(target,0,4.172,.475,0,4.177,-.477,.031)
   })
   k.glow(0,3.777,0,w?0x34ebff:0xffbf57,2.711,1.344)
  },{range:54,shadow:false,tick:(g,root)=>{
   root.visible=g.boss?.hits===j&&p.realm===w
   root.rotation.y=g.age*(g.boss?.inCircle?.481:.134)
  }})
  border.position.set(p.x,6,p.z)
  const proof=city.cell(p.x,p.z,2,2,k=>{
   k.piece(band,lime,0,.441,0,2.527,2.527,1.717,half)
   for(let i of two)k.pole(lime,i*.813,1.571,.81,.031,1.331,.051)
   k.glow(0,1.483,.862,0x76ffd2,1.963,1.081)
   k.ball(lime,0,3.457,0,.194,.192,.194)
  },{range:48,shadow:false,tick:(g,root)=>{root.visible=g.flags.silence||g.boss?.hits>j}})
  proof.position.set(p.x,6,p.z);proof.rotation.y=a
  const x0=(j-1)*3.531
  const gear=city.cell(x0,-334.871,1.992,1.116,k=>wheel(k,w,2.771,19,6,true),{
   range:63,shadow:false,tick:(g,root)=>{
    const active=g.flags.silence||g.boss?.hits>j
    if(active)root.rotation.z=(j%2?-1:1)*g.age*.671
    root.position.y=active?9.258:8.717
   }})
  gear.position.set(x0,8.717,-334.871)
 }
}
function stopClock(city){
 const w=city.w
 const bob=city.cell(0,-331.38,2,1,k=>{
  k.piece(band,w?platinum:gold,0,-1.683,0,.942,.942,2.811)
  k.piece(lens,w?steel:bronze,0,-1.683,0,.87,.86,.339)
  k.piece(lens,w?cyan:heart,0,-1.683,.121,.557,.557,.279)
  k.ring(w?platinum:gold,0,-1.681,.216,.536)
  k.pole(w?platinum:gold,0,-.739,0,.071,1.48,.076)
  for(const q of two)k.pole(w?steel:bronze,.086*q,-.688,0,.036,1.392,.049)
  k.glow(0,-1.686,.279,w?0x68e8ff:0xff9323,.891,.933)
 },{range:54,tick:(g,root)=>{root.rotation.z=g.flags.silence?0:.207*Math.sin(g.age*3.14159)}})
 bob.position.set(0,9.693,-331.283)
}

export function midnight(city){
 clockwork(city)
 frame(city)
 stations(city)
 stopClock(city)
}
