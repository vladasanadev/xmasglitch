import * as T from 'three'
import {two,tau,half,paint,material,light,brass,copper,steel,iron,cyan,gold,graphite,tar,filament,signal,scarlet,glass,arctic} from './finishes.js'
import {arc} from '../world/clockwork.js'
import {finial} from './masonry.js'

const old=material(8,0x673423,1.916,.574)
const burnished=material(8,0xc48949,1.781,.831)
const chrome=material(8,0x688fa4,2.011,.773)
const white=light(0xead2a8,1.21)
const circle=new T.CylinderGeometry(.5,.5,1,40)
const rim=new T.TorusGeometry(.492,.008,6,92)
const pieces=new Map()
// Root circle, pressure flanks and a relieved outer edge. Reverse-wound holes
// pierce the actual brass so the sky shows through as the escapement turns.
function blank(n,spokes){
 const key=100*n+spokes
 if(pieces.has(key))return pieces.get(key)
 const s=new T.Shape()
 const pitch=tau/n
 let i=0
 for(let j=0;j<n;j++){
  for(const [off,f] of [[0,.0],[.212,0],[.291,.61],[.352,1],[.637,1],[.69,.61],[.736,0]]){
   const a=pitch*(j+off),R=.5-(1-f)*.98/n
   s[i++?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)
  }
 }
 s.closePath()
 const R=.444-1./n,r=.099,gap=.019
 for(let j=0;j<spokes;j++){
  const a=j*tau/spokes,b=(j+1)*tau/spokes
  const hole=new T.Path()
  hole.absarc(0,0,R,b-gap/R,a+gap/R,true)
  hole.absarc(0,0,r,a+gap/r,b-gap/r,false)
  hole.closePath()
  s.holes.push(hole)
 }
 const gear=new T.ExtrudeGeometry(s,{depth:1,curveSegments:7,bevelEnabled:true,
  bevelThickness:.041,bevelSize:.00186,bevelSegments:1}).translate(0,0,-.5)
 pieces.set(key,gear)
 return gear
}
export function wheel(k,w,d,teeth=31,spokes=6,bright=false){
 const core=w?chrome:burnished,cut=w?steel:old
 const hub=bright?w?cyan:brass:core
 k.piece(blank(teeth,spokes),core,0,0,0,d,d,.054*d)
 for(let q of two){
  const rimD=d*(.972-2/teeth)
  k.piece(rim,cut,0,0,d*.029*q,rimD,rimD,d*.764)
 }
 k.piece(circle,cut,0,0,0,d*.22,d*.14,d*.22,half)
 k.piece(circle,core,0,0,.037*d,d*.16,d*.126,d*.16,half)
 k.piece(circle,hub,0,0,.083*d,d*.114,d*.054,d*.114,half)
 for(let i=0;i<spokes;i++){
  const a=i*tau/spokes
  k.pole(cut,.079*d*Math.cos(a),.079*d*Math.sin(a),.092*d,.016*d,.038*d,.016*d,half)
  if(d>2)k.pole(cut,.304*d*Math.cos(a),.304*d*Math.sin(a),.037*d,.024*d,.033*d,.024*d,half)
 }
}

function chapter(k,w,D){
 const outer=w?chrome:burnished,inner=w?graphite:old,index=w?arctic:white
 const R=D*.5
 k.ring(inner,0,0,0,D*1.074)
 for(let q of [1,.86,.728]){
  k.piece(rim,outer,0,0,.429,D*q,D*q,D)
 }
 arc(k,index,0,0,.286,.489*D,.024*D,.037*D,96,0,tau)
 arc(k,inner,0,0,-.17,.433*D,.149*D,.036*D,88,0,tau)
 arc(k,index,0,0,.267,.375*D,.009*D,.038*D,76,0,tau)
 for(let j=0;j<120;j++){
  const a=j*tau/120,dx=Math.sin(a),dy=Math.cos(a)
  if(j%10){
   const long=j%2
   k.box(long?outer:index,dx*R*.916,dy*R*.916,.343,.046,long?.266:.555,.221,0,0,-a)
   continue
  }
  const x=dx*R*.852,y=dy*R*.852
  const mark=j%30===0
  k.box(outer,x,y,.467,mark?.491:.317,R*.173,.319,0,0,-a)
  k.box(index,x,y,.661,mark?.257:.107,R*.149,.098,0,0,-a)
  k.box(index,dx*R*.716,dy*R*.716,.381,.327,.328,.215,0,0,.7854-a)
  k.piece(finial,outer,dx*R*.978,dy*R*.978,.411,.729,1.519,.539,0,0,-a)
  if(mark)k.glow(x,y,.722,w?0x68ffff:0xffce7d,4.32,.843)
 }
 k.piece(circle,iron,0,0,-1.413,D*.195,6.41,D*.195,half)
 for(let i=0;i<8;i++){
  const a=tau*i/8,dx=Math.sin(a),dy=Math.cos(a)
  k.rod(inner,0,0,-1.23,R*dx,R*dy,-1.23,.243,.448)
  k.rod(outer,0,0,-1.018,R*dx,R*dy,-1.018,.059,.114)
 }
}

const clock={x:0,y:15.583,z:-336.31,d:18.071}
export function clockwork(city){
 const w=city.w,{x,y,z,d}=clock
 city.cell(x,z,11,5,k=>{
  k.local(x,y,z)
  chapter(k,w,d)
  for(let sign of two){
   k.lamp(sign*7.39,-2.966,2.591,w?0x6affff:0xffba65,39,12.7,.061)
   k.lamp(sign*3.173,-7.241,2.241,w?0xff4e0b:0xffb857,19.51,9.566,.033)
   for(const d of [6.311,7.771]){
    k.pole(iron,d*sign,-.973,-2.238,.459,25.181,.46)
    for(let j=-5;j<=5;j++)k.pole(w?steel:copper,d*sign,j*2.191,-2.238,.71,.371,.716)
   }
   for(let j=0;j<6;j++){
    const y=(j-3)*4.192
    k.rod(graphite,sign*6.337,y,-2.255,sign*7.791,y+2.071,-2.255,.169,.396)
    k.rod(graphite,sign*7.791,y+2.071,-2.255,sign*6.337,y+4.192,-2.255,.169,.396)
   }
  }
 },{range:86})
 for(const [dx,dy,dz,D,n,spokes,speed]of [
  [0,0,-.146,9.74,62,12,-1.],[0,0,.246,6.289,45,9,.157],
  [-4.71,2.616,.298,4.774,31,7,-.231],[4.71,2.616,.298,4.774,31,7,-.231],
  [-4.41,-3.054,.351,4.316,29,7,-.247],[4.41,-3.054,.351,4.316,29,7,-.247],
  [-9.312,-4.231,-1.146,5.651,35,8,1.04],[9.312,-4.231,-1.146,5.651,35,8,1.04],
  [-8.227,5.151,-.956,6.539,41,8,.67],[8.227,5.151,-.956,6.539,41,8,.67]
 ]){
  const spin=(g,root)=>{
   const ticks=g.age*(w?1.89:1.38)
   const t=ticks-Math.sin(tau*ticks)*.094
   root.rotation.z=(w?-1:1)*speed*t*(g.flags.silence?.04:.124)
  }
  const root=city.cell(x+dx,z+dz,D*.5,2,k=>wheel(k,w,D,n,spokes,dx===0),{range:82,shadow:false,tick:spin})
  root.position.set(x+dx,y+dy,z+dz)
 }
 for(let i=0;i<3;i++){
  const length=i===0?d*.422:i===1?d*.298:d*.448
  const hand=city.cell(x,z,11,2,k=>{
   const color=w?cyan:filament,base=w?chrome:burnished
   const width=i===2?.081:i===1?.316:.218
   k.pole(base,0,0,0,1.342,.771,1.342,half)
   k.box(i===2?signal:base,0,length*.39,0,width,length*1.067,.189)
   k.box(i===2?signal:color,0,length*.39,.114,width*.327,length*1.01,.088)
   k.piece(finial,i===2?signal:base,0,length*.849,0,i===2?.237:.544,length*.179,.416)
   k.ring(i===2?signal:base,0,-1.054,.028,i===2?.334:.647)
   k.ball(i===2?signal:base,0,0,.191,1.143,1.148,.806)
  },{range:76,shadow:false,tick:(g,root)=>{
   let a=i===0?.105:i===1?.0087:Math.PI*1.391
   if(i===2){
    const n=g.age*1.72
    a+=(w?1:-1)*.1047*(Math.floor(n)+Math.min(1,(n%1)*4.74))
   }
   root.rotation.z=g.flags.silence?(i===2?0:a*.04):a
  }})
  hand.position.set(x,y,z+1.151+.344*i)
 }
}
