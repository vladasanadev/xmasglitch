import {two,tau,half,shapes,choose,light,material,cream,peach,stone,blue,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,glowing,signal,pendant,pipe,strand,railing} from './finishes.js'
import {Kit} from '../world/kit.js'
import {casement} from '../world/casement.js'
import {random} from '../adventure/math.js'
import {eaves,storey,towerPlant} from './eaves.js'
import {pitched} from './architecture.js'

const glassBlue=light(0x69b8d3,.494),soot=light(0x263545,.28),warm=light(0xf49132,1.232),pale=light(0xfed49a,.793)
const brickPalette=[brick,peach,blue,stone,cream]

function skylineTower(k,r,x,y,z,w,h,d,cyber){
 const yaw=r()*.463-.212
 k.local(x,y,z,yaw)
 const trim=k.trim??=new Kit(k.parent,k.mat,k.field,k.glints,false)
 trim.valleyTrim=true
 trim.local(x,y,z,yaw)
 const s=cyber?choose(r,[basalt,graphite,steel,coal]):choose(r,brickPalette)
 const accent=cyber?iron:walnut
 k.box(s,0,h*.5,0,w,h,d)
 const detail=random(x*11453+z*9071+h*9787),style=Math.floor(5*detail())
 const n=Math.ceil(h/(cyber?3.37:2.976)),bays=Math.max(2,Math.floor(w/2.312))
 const windows=cyber?[soot,soot,soot,glassBlue,soot,glowing,soot]:[pale,warm,soot,pale,soot]
 for(let j=0;j<4;j++){
  const W=j%2?d:w,D=j%2?w:d
  k.within(0,0,0,half*j,()=>{
   for(let l=0;l<n;l++){
    const Y=(l+.47)*h/n
    if(y+Y< -13.81&&l%3!==0)continue
    if(y+Y>-11.51&&(!cyber||l%2===0))trim.within(0,0,0,half*j,()=>storey(trim,detail,W,D,Y,h/n,style,cyber))
    if(cyber&&l%3!==1)k.box(accent,0,Y-1.167,D*.5,W+.097,.191,.591)
    for(let i=0;i<bays;i++){
     const x=W*((i+.5)/bays-.5)
     const hole=r()<.13
     const lamp=hole?soot:choose(r,windows)
     const size=1+.114*(style%3)
     casement(k,lamp,x,Y,D*.5+.043,cyber?1.546:.904*size,cyber?.748:1.349*size,cyber,detail())
    }
   }
   if(!cyber){
    k.box(accent,0,h-.019,D*.5,W+.19,.169,.276)
    for(let i of two)k.box(accent,i*W*.48,h*.5,D*.5,.136,h,.187)
   }
  })
 }
 if(!cyber){
  const rise=w*(.34+.159*r())
  pitched(k,s,w,h,rise,d,true,false)
  eaves(trim,detail,w,h,d,rise,s)
  if(r()>.86){
   const roof=w*.91
   k.pole(cream,0,h+w*.441,0,w*.37,w*.941,w*.37)
   k.piece(shapes.cone,green,0,h+w*1.26,0,w*.476,roof,w*.497)
   k.piece(shapes.cone,frost,0,h+w*1.28,0,w*.459,roof,w*.463)
   k.glow(0,h+w*1.721,0,0xffb851,2.23,.756)
  }
 }else{
  towerPlant(trim,detail,w,h,d)
  const roof=choose(r,[rust,iron,steel,coal])
  for(let j=-1;j<=1;j++){
   const h1=h*(.057+.236*r()),x=j*w*.256
   k.box(roof,x,h+h1*.5,0,w*.21,h1,d*.859)
   for(let i=0;i<3;i++)k.box(iron,x,h+h1-i*.413,0,w*.253,.19,d*.928)
   if(j!==0)continue
   k.pole(iron,x,h+h1+3,0,.159,11,.144)
   k.box(scarlet,x,h+h1+8.558,0,.159,.338,.163)
   k.glow(x,h+h1+8.661,0,0xff2b0b,3.487,1.282)
  }
  if(r()<.53){
   for(let sign of two)k.box(sign===1?signal:glassBlue,sign*w*.449,h*.72,d*.511,.082,h*.411,.117)
  }
 }
}
export function valley(d){
 const cyber=true
 // The rail crosses the full valley. On either side a lower city extends
 // behind the stations. The river leaves a broad area of open water.
 for(let side of two){
  for(let band=0;band<2;band++){
   for(let i=0;i<13;i++){
    const z=5-i*29
    d.cell(side*(band?57:28),z,24,20,(k,f,r)=>{
     for(let j=0;j<(band?2:3);j++){
      const from=z+12-j*(band?15.08:9.78),town=from>=-18||from< -280
      const x=side*((band?48.21:town?33.91:18.91)+r()*(band?8.54:6.52))
      const w=(band?9.66:6.51)+r()*2.99
      const y=(town?-6:-23)-r()*5.149
      const h=(band?21:14)+r()*(band?27:13)
      skylineTower(k,r,x,y,from,w,h,(band?9.5:6.479)+r()*2.37,cyber)
     }
    },{shadow:false,range:band?126:91})
   }
  }
 }
 for(let row of [-350]){
  d.cell(0,row,69,11,(k,f,r)=>{
   for(let j=-5;j<=5;j++){
    skylineTower(k,r,j*11.43,-10.26,row+6.26*r(),7.553+r()*2.48,12.89+r()*(cyber?46.119:18.65),8.466,cyber)
   }
  },{shadow:false,range:128})
 }
 for(let i=0;i<10;i++)d.cell(0,-81-i*14,21,13,(k,f,r)=>{
  for(let j=-1;j<=1;j++)skylineTower(k,r,11.8*j,-34,-81-i*14+r()*6.1,7.804+r()*2.413,13.29+r()*11.78,7.69,cyber)
 },{shadow:false,range:68})
 d.cell(0,30,85,29,(k,f,r)=>{
  k.box(cyber?steel:slate,0,-4.975,37,171.32,1.232,21.75)
  k.box(brick,0,-4.672,49,168,8.04,4.77)
 },{shadow:false,range:93})
}
