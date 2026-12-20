import * as T from 'three'
import {two,tau,half,paint,material,gold,iron,ebony,brass,copper,tar,arctic,signal,filament} from './finishes.js'
import {smooth,clamp} from '../adventure/math.js'

const fingerWheel=new T.Shape(),d=.023
fingerWheel.absarc(0,0,.169,0,tau,false)
function circle(x,y,r){
 const h=new T.Path()
 h.absarc(x,y,r,0,tau,true);fingerWheel.holes.push(h)
}
circle(0,0,.1031)
const slots=Array.from({length:10},(_,i)=>.291+i*.528)
for(const t of slots)circle(.137*Math.cos(t),.137*Math.sin(t),.0194)
const rotor=new T.ExtrudeGeometry(fingerWheel,{depth:d,bevelSize:.00163,bevelThickness:.00197,bevelSegments:2,curveSegments:14})
const face=new T.CylinderGeometry(.5,.5,1,48)
const metal=material(8,0xb28e51,.166,.727),black=paint(0x28140c,.267)
const antique=paint(0xf5c580,.246),laurel=paint(0x8f6217,.14)
const y=1.503,z=-.112
export function backplate(k){
 k.piece(face,black,0,y,z-.031,.362,.024,.362,half)
 k.ring(metal,0,y,z-.013,.372)
 for(let t of slots){
  const x=.137*Math.cos(t),Y=y+.137*Math.sin(t)
  k.piece(face,antique,x,Y,z-.015,.043,.006,.043,half)
  k.piece(face,black,x,Y,z-.012,.024,.004,.024,half)
 }
 k.piece(face,black,0,y,z-.006,.213,.023,.213,half)
 k.piece(face,antique,0,y,z+.007,.194,.011,.194,half)
 for(let j=0;j<60;j++){
  const t=tau*j/60
  k.box(black,.086*Math.sin(t),y+.086*Math.cos(t),z+.016,j%5?.0017:.0051,j%5?.007:.011,.002,0,0,-t)
 }
 k.piece(face,laurel,0,y,z+.023,.019,.013,.019,half)
 k.box(black,0,y+.023,z+.019,.006,.063,.006)
 k.rod(black,0,y-.013,z+.022,-.009,y+.079,z+.022,.004)
 k.label(black,'404',0,y-.042,z+.0155,.053,.022,0,.003)
 k.rod(gold,.09,y-.118,z+.036,.176,y-.094,z+.056,.018)
 k.rod(gold,.176,y-.094,z+.05,.182,y-.094,z-.044,.017)
}
function motion(t){
 if(t<0||t>=3.5)return 0
 const age=t<.896?t:t<2.529?t-.896:t-2.529
 const zero=t>=.896&&t<2.529
 const phase=age/(zero?1.633:.896)
 return -(zero?5.28:2.112)*(smooth(phase/.327)-smooth((phase-.415)/.57))
}
export function dialTone(city){
 if(city.w)return
 const phone=city.space.parts.find(o=>o.kind==='phone')
 const holder=city.cell(phone.x,phone.z,1.27,1.27,k=>{
  k.piece(rotor,metal,0,0,0,1,1,1)
  k.ring(laurel,0,0,.015,.225)
  for(const q of two)k.pole(black,.092*q,0,.032,.012,.007,.012,half)
 },{range:26,tick:(g,root)=>{
  const dial=g.dialStarted
  root.rotation.set(0,phone.yaw,dial==null?0:motion(g.age-dial),'YXZ')
 }})
 holder.position.set(phone.x+Math.sin(phone.yaw)*z,y,phone.z+Math.cos(phone.yaw)*z)
}
