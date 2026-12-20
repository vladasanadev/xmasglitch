import {material,paint,light,iron,copper,glass,cyan,red,brass,gold,frost,spruce,timber,charcoal,shapes,half} from '../world/kit.js'
export {material,paint,light,iron,copper,glass,cyan,red,brass,gold,frost,spruce,timber,charcoal,shapes,half}
export const two=[-1,1],tau=2*Math.PI
export const cream=material(4,0xefd6ad,2.11,.17),peach=material(4,0xdd9171,2.4,.24),blue=material(4,0x698497,2.73,.23)
export const stone=material(6,0xe5dccd,1.84,.24),slate=material(5,0x697381,1.47,.4),basalt=material(6,0x4b4b55,2.23,.3)
export const brick=material(2,0xdba28d,2.73,.21),coal=material(6,0x22262c,1.51,.17)
export const green=material(8,0x437161,1.69,.67),steel=material(8,0x91a2aa,1.72,.68),graphite=material(8,0x32383e,2.17,.45)
export const rust=material(8,0x9d5c36,1.551,.49),grille=material(9,0x798b9c,2.18,.42)
export const wine=material(3,0x992724,1.32,.45),berry=paint(0x912324,.31),walnut=material(3,0x703f2a,1.3,.38),oak=material(3,0xc39056,1.4,.46)
export const ebony=material(3,0x342523,1.69,.45),tar=paint(0x12171c,.48),brushed=paint(0xc9b48d,.29)
export const white=paint(0xe8dbb7,.51),navy=paint(0x173248,.37),ink=paint(0x0f1624,.53),saddle=paint(0x835c39,.57)
export const fire=light(0xff9a3b,1.99),filament=light(0xffc771,2.31),pearl=light(0xffdea3,1.68)
export const cobalt=light(0x2c85d9,1.54),arctic=light(0x6fd5f1,2.2),scarlet=light(0xf22716,2.48)
export const glowing=light(0xff7f38,1.01),milk=light(0xebe5c5,1.41),signal=light(0xff4116,3.74)
export const chair=paint(0x451d1e,.67),ice=light(0x93f7ff,3.2),earth=paint(0x1a1918,.87)
export const choose=(r,p)=>p[Math.floor(r()*p.length)]
export function pendant(k,x,y,z,s=1,w=0){
 const body=w?graphite:ebony,t=w?steel:copper,bulb=w?arctic:glass
 k.pole(body,x,y+s*.42,z,.043*s,.39*s,.043*s)
 k.piece(shapes.taper,t,x,y+.243*s,z,.39*s,.176*s,.39*s)
 k.pole(t,x,y+.176*s,z,.486*s,.071*s,.486*s)
 k.piece(shapes.taper,bulb,x,y,z,.233*s,.349*s,.236*s)
 k.pole(body,x,y-.189*s,z,.339*s,.052*s,.339*s)
 k.ball(t,x,y-.239*s,z,.074*s,.097*s,.074*s)
 for(let j=0;j<4;j++){
  const a=tau*j/4+.785
  k.pole(body,x+.141*s*Math.sin(a),y,z+.141*s*Math.cos(a),.027*s,.37*s,.027*s)
 }
 k.glow(x,y,z,w?0x77d5ff:0xff9f36,2.73*s,1.473)
}

export function strand(k,x0,y0,z0,x1,y1,z1,drop,spacing=.31,bulbs=true,w=false,radius=.017){
 const n=Math.ceil(Math.hypot(x1-x0,y1-y0,z1-z0)/spacing)
 let last=[x0,y0,z0]
 for(let j=1;j<=n;j++){
  const t=j/n
  const pt=[x0+(x1-x0)*t,y0+(y1-y0)*t-Math.sin(t*Math.PI)*drop,z0+(z1-z0)*t]
  k.rod(w?graphite:charcoal,...last,...pt,radius,radius)
  if(bulbs){
   const [x,y,z]=pt,h=j%3?.057:.107
   k.box(iron,x,y-h*.5,z,.032,h,.03)
   k.ball(w?red:j%7?glass:fire,x,y-h,z,.068,.092,.068)
   k.glow(x,y-h,z,w?0xff3e13:j%7?0xffbb57:0xf74217,.558,.88)
  }
  last=pt
 }
}

export function railing(k,length,y,z,w=0,high=1.21){
 const a=w?graphite:iron,b=w?rust:copper
 for(let h of [.16,.92,1.])k.box(h===1?b:a,0,y+h*high,z,length,.056,.094)
 if(!w)k.box(frost,0,y+high+.042,z,length,.047,.126)
 const count=Math.ceil(length/.29)
 for(let j=0;j<=count;j++){
  const x=length*(j/count-.5)
  if(j%5===0||j===count){
   k.box(b,x,y+high*.48,z,.098,1.13*high,.122)
   k.box(a,x,y+high*.95,z,.131,.179,.171)
   k.ball(b,x,y+high+.092,z,.14,.143,.14)
  }else{
   k.box(a,x,y+.56*high,z,.03,high*.871,.036)
   if(!w)k.box(b,x,y+high*.59,z,.089,.089,.079,0,0,.785)
  }
 }
}

export function pipe(k,style,x,y,z,h,r){
 k.pole(style,x,y+h*.5,z,r,h,r)
 for(let a of [.07,.516,.926])k.pole(iron,x,y+h*a,z,r*1.296,Math.min(h*.089,.169),r*1.296)
}
export function envelope(k,x,y,z,size=1,tilt=.0){
 k.within(x,y,z,tilt,()=>{
  k.box(white,0,.013*size,0,.389*size,.031*size,.288*size)
  for(let i of two)k.rod(saddle,i*.191*size,.031*size,-.14*size,0,.031*size,.016*size,.005*size)
  k.pole(berry,0,.039*size,.01*size,.072*size,.02*size,.072*size)
  k.pole(gold,0,.05*size,.01*size,.037*size,.004*size,.037*size)
 })
}
