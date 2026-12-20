import {half,shapes,material,paint,light,brass,gold,glass,copper,iron,charcoal,timber,frost,cyan,red} from './kit.js'

const tau=Math.PI*2,pair=[-1,1]
const sandstone=material(6,0xe3ccac,1.13,.32),brick=material(2,0xc68b74,2.24,.34)
const soot=paint(0x18202a,.52),ceramic=material(4,0xeaedeb,2.17,.52)
const lapis=material(8,0x415479,1.21,.71),bordeaux=material(3,0x922833,1.45,.51)
const steel=material(9,0x8e98a7,1.7,.53),rust=material(8,0xaf7361,1.27,.63)
const gun=material(6,0x525462,1.67,.36),obsidian=material(5,0x3c435a,1.58,.32)
const led=light(0xff4f18,3.61),pearl=light(0xffdda4,1.81),gilt=light(0xff9224,1.57)
const teal=light(0x26afec,1.34),ivory=light(0xffe0ad,2.91)

export function arc(k,style,x,y,z,radius,width,depth,n=32,offset=0,span=Math.PI){
 for(let i=0;i<n;i++){
  const a=offset+(i+.5)*span/n
  k.box(style,x+Math.cos(a)*radius,y+Math.sin(a)*radius,z,2*Math.tan(span/(2*n))*radius+.017,width,depth,0,0,half+a)
 }
}

export function dial(k,x,y,z,d,realm,live=true,detail=true){
 const dark=realm?gun:lapis,metal=realm?steel:gold,hand=realm?led:brass,lit=realm?cyan:pearl
 k.pole(iron,x,y,z,d,.141*d,d,half)
 k.pole(dark,x,y,z+.073*d,d*.96,.049*d,d*.96,half)
 k.ring(metal,x,y,z+.083*d,1.018*d)
 // Double bezel, chapter ring, and the 60 individually cut minute marks.
 arc(k,lit,x,y,z+d*.101,d*.446,d*.012,d*.009,48,0,tau)
 arc(k,metal,x,y,z+d*.112,d*.342,d*.01,d*.006,48,0,tau)
 for(let j=0;j<60;j++){
  const a=tau*j/60,X=Math.sin(a),Y=Math.cos(a),big=j%5===0
  if(!detail&&!big)continue
  const rad=d*(big?.392:.429)
  k.box(big?lit:metal,x+X*rad,y+Y*rad,z+.112*d,d*(big?.016:.007),d*(big?.081:.023),.011*d,0,0,-a)
  if(!big)continue
  k.box(metal,x+X*.299*d,y+Y*.299*d,z+.112*d,.024*d,d*.024,d*.013,0,0,.78539-a)
  if(j%15===0){
   k.glow(x+X*.396*d,y+Y*.396*d,z+.122*d,realm?0x62dfff:0xffbe49,d*.213,.76)
  }
 }
 if(detail){
  for(let j=0;j<8;j++){
   const a=tau*j/8
   k.rod(metal,x,y,z+.107*d,x+Math.cos(a)*.287*d,y+Math.sin(a)*.287*d,z+.108*d,d*.005,d*.004)
  }
  k.ring(copper,x,y,z+.119*d,.379*d)
  k.pole(metal,x,y,z+.115*d,d*.308,.014*d,d*.308,half)
  k.pole(dark,x,y,z+.129*d,d*.278,.014*d,d*.278,half)
 }
 // The minute and hour hands are frozen one minute before midnight.
 for(const [a,r,w] of [[-.105,.372,.019],[-.0087,.249,.032]]){
  const dx=Math.sin(a)*d,dy=Math.cos(a)*d
  k.rod(hand,x-dx*.068,y-dy*.068,z+.146*d,x+r*dx,y+r*dy,z+.146*d,d*w,d*.013)
  k.box(lit,x+r*dx,y+r*dy,z+.145*d,.026*d,.026*d,.017*d,0,0,.785-a)
 }
 if(!live)k.rod(red,x,y,z+.162*d,x-d*.19,y+d*.37,z+.162*d,.009*d)
 k.ball(metal,x,y,z+.165*d,.083*d,.083*d,.044*d)
 k.glow(x,y,z+.208*d,realm?0xff2b19:0xffba44,d*.41,1.08)
}
