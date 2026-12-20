import * as T from 'three'
import {casement} from '../world/casement.js'
import {two,tau,half,shapes,stone,slate,blue,ebony,basalt,brick,coal,green,steel,graphite,grille,tar,gold,frost,brass,copper,iron,cyan,glass,filament,arctic,signal,pendant,fire,glowing,ice} from './finishes.js'

// All sections are modelled in profile, then turned or extruded.
// Arch springings sit on y=0. The outer span is one metre.
const revolve=(points,n=24)=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),n)
const solid=(outline,bevel=0)=>new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:bevel>0,
 bevelThickness:bevel*2,bevelSize:bevel,bevelSegments:2,curveSegments:12}).translate(0,0,-.5)
function form(cusp,rim,fill=false){
 const s=new T.Shape()
 s.moveTo(-.5,0)
 s.bezierCurveTo(-.5,.55,-.36,cusp?.65:1,0,1)
 s.bezierCurveTo(.36,cusp?.65:1,.5,.55,.5,0)
 if(!fill){
  const b=1-2*rim
  s.lineTo(.5*b,0)
  s.bezierCurveTo(.5*b,.55*b,.36*b,(cusp?.65:1)*b,0,b)
  s.bezierCurveTo(-.36*b,(cusp?.65:1)*b,-.5*b,.55*b,-.5*b,0)
 }
 s.closePath()
 return solid(s)
}
export const vault=form(false,.027),rib=form(false,.0089),ogive=form(true,.055),lancet=form(true,.04,true)
export const bell=revolve([[.32,.102],[.46,.0],[.499,.024],[.489,.069],[.426,.116],[.4,.177],[.407,.193],[.372,.229],[.31,.523],[.29,.737],[.3,.791],[.269,.849],[.224,.902],[.163,.924],[.115,.94],[.085,.973],[.001,1]],36)
export const onion=revolve([[.001,0],[.33,0],[.421,.043],[.399,.064],[.47,.141],[.493,.206],[.5,.29],[.48,.374],[.421,.475],[.24,.624],[.122,.717],[.05,.802],[.002,1]])
export const crown=revolve([[0,0],[.419,0],[.444,.048],[.48,.067],[.483,.109],[.442,.139],[.414,.409],[.377,.59],[.312,.718],[.248,.806],[.157,.876],[.071,.93],[.01,1]],28)
export const pillar=revolve([[.48,0],[.479,.051],[.388,.063],[.393,.085],[.449,.09],[.445,.11],[.36,.118],[.308,.727],[.29,.86],[.36,.87],[.371,.887],[.341,.899],[.47,.962],[.393,.971],[.49,.99],[.49,1]],20)
export const finial=revolve([[.49,0],[.499,.049],[.288,.115],[.23,.31],[.355,.375],[.41,.49],[.359,.566],[.201,.642],[.016,1]],12)

export function pairedColumn(k,x,y,z,h,s,w){
 const outer=w?graphite:stone,trim=w?steel:copper
 k.piece(pillar,outer,x,y,z,s,h,s)
 k.box(w?coal:basalt,x,y+.037*h,z,1.058*s,.074*h,1.058*s)
 k.box(trim,x,y+.076*h,z,.875*s,.016*h,.875*s)
 k.box(outer,x,y+h,z,1.12*s,.047*h,1.12*s)
 for(const p of [.119,.812,.856,.975])k.pole(trim,x,y+p*h,z,.858*s,.014*h,.858*s)
 for(let j=0;j<8;j++){
  const a=tau*j/8
  const mat=w&&(j%4===0)?arctic:outer
  k.pole(mat,x+Math.cos(a)*s*.316,y+h*.484,z+Math.sin(a)*s*.316,.102*s,.69*h,.102*s)
 }
}
export function pinnacle(k,x,y,z,s,h,w){
 k.within(x,y,z,0,()=>{
  const m=w?graphite:stone
  k.pole(m,0,h*.174,0,s,h*.351,s)
  k.pole(w?rustTrim:copper,0,h*.347,0,s*1.172,.069*h,s*1.172)
  for(let n=0;n<8;n++){
   const a=n*tau/8
   k.within(0,0,0,a,()=>{
    casement(k,n%3===1?w?signal:glowing:w?arctic:filament,0,.218*h,s*.508,.19*s,h*.17,w,(.171*n+.42)%1)
    k.box(w?steel:copper,0,.303*h,s*.535,.23*s,.069,.162)
    k.box(w?steel:slate,s*.131,.217*h,s*.49,.033*s,h*.23,.184)
   })
  }
  const top=w?steel:green
  k.piece(onion,top,0,.355*h,0,s*1.43,h*.479,s*1.43)
  if(!w)k.piece(onion,frost,0,.396*h,0,s*1.366,h*.45,s*1.366)
  k.pole(iron,0,h*.813,0,.046*s,h*.369,.046*s)
  k.piece(finial,w?signal:gold,0,.86*h,0,.19*s,h*.157,.19*s)
  k.glow(0,h*.899,0,w?0xff4514:0xffbd51,.892*s,.81)
 })
}
const rustTrim=steel
export function snowstar(k,x,y,z,span,w,points=6){
 const led=w?cyan:glass
 for(let j=0;j<points;j++){
  const a=j*tau/points
  const H=span*.421,dx=Math.sin(a)*H,dy=Math.cos(a)*H
  k.rod(led,x,y,z,x+dx,y+dy,z,.013*span,.018*span)
  for(const f of two){
   const b=a+f*.343
   k.rod(led,x+dx*.529,y+dy*.529,z,x+Math.sin(b)*.806*H,y+Math.cos(b)*.806*H,z,.017*span,.018*span)
  }
 }
 k.ring(w?steel:gold,x,y,z,.398*span)
 k.glow(x,y,z,w?0x61dfff:0xffcc73,.868*span,.841)
}
export function truss(k,x,y,z,length,depth,high,w=0){
 const m=w?graphite:green
 for(let j of two){
  k.box(m,x,y+j*high*.5,z,length,.152,depth)
  k.box(w?steel:copper,x,y+j*(high*.5-.074),z,length,.029,depth+.034)
 }
 const count=Math.max(2,2*Math.round(length/(2*high*1.167)))
 for(let j=0;j<count;j++){
  const X=x+length*(j/count-.5)
  const a=(j%2?1:-1)*high*.5
  k.rod(m,X,y+a,z,X+length/count,y-a,z,.079,depth*.51)
  k.box(m,X,y,z,.054,high,depth*.41)
 }
}
export function dialLamp(k,x,y,z,w){
 k.box(w?grille:green,x,y+.57,z,.194,.115,.451)
 k.box(iron,x,y+.58,z+.242,.056,.28,.062)
 pendant(k,x,y,z+.363,1.,w)
 k.lamp(x,y,z+.492,w?0x3ebfff:0xff9e45,4.7,5.69,w?.08:.007)
}
