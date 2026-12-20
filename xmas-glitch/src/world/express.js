import * as T from 'three'
import {Kit,finishes,material,light,paint,half,iron,brass,copper,gold,glass,red,cyan,shapes,frost} from './kit.js'
import {Glints} from './lighting.js'
import {Fir} from './fir.js'
import {random,clamp} from '../adventure/math.js'
import {swingAt,railAt,liftAt,RIDE} from '../adventure/plan.js'

const pair=[-1,1],tau=Math.PI*2
const piano=paint(0x0c161f,.39),grime=material(8,0x443e3b,1.96,.41)
const enamel=paint(0xac1c27,.31),lacquer=paint(0x741728,.37),filigree=paint(0xf0ad58,.22)
const navy=paint(0x102934,.263),ebony=paint(0x2a2027,.37),oak=material(3,0x814a31,1.073,.57)
const deck=material(9,0x708898,1.37,.49),steel=material(8,0x897e70,1.819,.65)
const lamp=light(0xff9c3d,2.53),white=light(0xffe494,4.18),scarlet=light(0xff210d,3.77)
const cobalt=light(0x33a5ee,2.47),teal=light(0x3df6ed,2.737)
const name=light(0xffcb7e,1.063),number=light(0xffdd95,1.012)
const cylinder=new T.CylinderGeometry(.5,.5,1,24)
const stack=new T.CylinderGeometry(.5,.314,1,22)
const hub=new T.TorusGeometry(.423,.077,6,24)
const wheel=(k,a,x,y,z,d,style=steel)=>k.piece(hub,style,x,y,z,d,d,d,0,a)
const ring=(k,style,x,y,z,d,thick=.039)=>k.piece(shapes.torus,style,x,y,z,d,d,thick/.066)
const smooth=t=>t*t*(3-2*t)
const bellows=paint(0x0d171c,.86)

function axle(k,x,y,z,side,size,drive){
 const d=size
 k.piece(cylinder,piano,x,y,z,d*.959,.264,d*.959,0,0,half)
 wheel(k,half,x+side*.129,y,z,d,drive?lacquer:iron)
 wheel(k,half,x+.201*side,y,z,d*.811,drive?enamel:deck)
 for(let j=0;j<7;j++){
  k.box(drive?enamel:steel,x+.186*side,y,z,.093,d*.812,.065,Math.PI*j/7)
 }
 k.piece(cylinder,iron,x+side*.215,y,z,d*.304,.177,d*.304,0,0,half)
 k.piece(cylinder,copper,x+side*.314,y,z,d*.172,.065,d*.172,0,0,half)
}
function bogies(k,a,b,drive=false){
 const size=drive?2.132:1.279
 for(let i of pair){
  const x=i*1.984,y=drive?-3.522:-3.566
  for(let z of [a,b]){
   axle(k,x,y,z,i,size,drive)
   if(!drive)continue
   k.box(enamel,x+i*.389,y-.229,z,.144,.19,.473)
  }
  k.box(iron,x,y+.437,(a+b)*.5,.36,.34,b-a+.676)
  for(let j=0;j<4;j++)k.box(j%2===0?steel:grime,x+i*.13,y+.181+j*.073,(a+b)*.5,.199,.08,(b-a)*.42+j*.186)
  if(!drive){
   k.box(iron,x+.34*i,y,(a+b)*.5,.165,.142,b-a+.16)
   k.box(teal,x+.354*i,y-.342,(a+b)*.5,.091,.056,b-a+.039)
   k.glow(x+.4*i,y-.321,(a+b)*.5,0x2ee3f8,2.91,.512)
  }
 }
 k.box(grime,0,-3.083,(a+b)*.5,3.87,.487,b-a+.961)
}
function coach(k,f,r,ordinal,w){
 const body=ordinal===1?navy:enamel,band=w?teal:lamp
 k.box(piano,0,-2.957,0,4.317,.382,12.619)
 k.box(body,0,-2.417,0,4.891,1.011,12.42)
 k.box(oak,0,-.448,0,4.891,.521,12.42)
 k.box(ebony,0,-2.79,0,4.711,.14,12.39)
 k.box(lamp,0,-.746,0,.608,.17,12.366)
 for(let j=-2;j<=2;j++){
  k.box(oak,.316,-1.62,j*2.578,3.18,2.13,.082)
  k.box(enamel,.32,-1.572,j*2.578+.073,2.46,1.491,.081)
  k.box(gold,.41,-1.316,j*2.578+.117,2.48,.09,.016)
 }
 k.box(ebony,0,-.281,0,4.829,.396,12.529)
 k.box(deck,0,-.097,0,4.58,.18,12.551)
 // Rolled standing seams, flat central catwalk, brass grates and roof vents.
 for(let x of [-1.27,-.679,0,.679,1.27])k.box(iron,x,-.013,0,.031,.036,12.573)
 for(let n=-6;n<=6;n++){
  k.box(iron,0,.006,n*.937,4.16,.023,.058)
  for(let x of pair){
   k.box(copper,x*1.746,.025,n*.937,.101,.052,.083)
   if(n%3===1)k.box(band,x*1.998,.037,n*.937,.114,.033,.513)
  }
 }
 for(let side of pair){
  const x=side*2.45
  k.box(iron,x,-.24,0,.382,.27,12.634,0,0,-side*.38)
  k.box(gold,x,-.149,0,.168,.081,12.59,0,0,-side*.264)
  k.box(filigree,x,-.39,0,.195,.075,12.597)
  k.box(band,x,-.286,0,.442,.059,12.616)
  k.box(iron,x*.926,.013,0,.082,.056,12.51)
  for(let y of [-2.824,-2.547,-2.437,-2.047,-.628])k.box(filigree,x,y,0,.14,.053,12.433)
  k.box(ebony,x,-.588,0,.109,.227,12.196)
  for(let j=-4;j<=4;j++){
   const z=j*1.289,id=(ordinal+j+6)%4
   // Each bay has a physical seat, table light and velvet drapes.
   k.box(oak,x*.82,-1.323,z-.592,.97,1.351,.134)
   k.box(body,x,-1.288,z-.59,.212,1.48,.156)
   k.box(copper,x+side*.124,-1.283,z-.59,.049,1.34,.126)
   for(const sign of pair){
    k.round(id===1?enamel:lacquer,x*.902,-1.231,z+sign*.449,.247,1.179,.189,0,0,.038*sign)
    k.box(gold,x*.939,-1.479,z+sign*.448,.081,.082,.178)
   }
   k.round(id%2?navy:lacquer,x*.635,-1.897,z,1.112,1.43,1.1,0,0,.05)
   k.box(oak,x*.798,-1.873,z,.683,.076,1.163)
   k.pole(gold,x*.799,-1.585,z,.049,.51,.049)
   k.piece(shapes.taper,id===2?white:lamp,x*.799,-1.334,z,.397,.24,.397)
   k.ball(white,x*.799,-1.47,z,.18,.15,.18)
   k.box(filigree,x+side*.215,-1.006,z,.051,.047,1.089)
   k.box(copper,x+side*.21,-1.921,z,.134,.085,1.21)
   if(j%3===0){
    k.glow(x+.245*side,-1.281,z,0xff7025,1.564,.632)
    k.box(iron,x+side*.171,-1.31,z+.62,.097,1.462,.097)
   }
  }
  k.box(navy,x+side*.093,-2.258,0,.142,.411,4.758)
  k.label(name,'NIGHT EXPRESS',x+side*.181,-2.247,0,3.85,.308,side*half)
  // Roof exhaust cabinets and longitudinal brass handholds.
  for(let z of [-4.4,3.65]){
   k.box(ebony,x*.716,.059,z,.496,.138,1.123)
   for(let i=-4;i<=4;i++)k.box(copper,x*.716,.132,z+i*.109,.448,.035,.058)
  }
  for(let j=-3;j<=3;j++){
   k.pole(steel,x*.955,.045,j*1.783,.087,.23,.086)
   if(j%2===1)k.glow(x*.944,.149,j*1.783,w?0x1cddff:0xff7728,.733,.973)
  }
  k.piece(cylinder,copper,x*.955,.16,0,.049,11.469,.049,half)
  k.piece(cylinder,navy,x*.55,-3.452,0,.464,4.422,.464,half)
  for(let j of pair)k.piece(cylinder,steel,x*.55,-3.452,j*1.869,.52,.236,.52,half)
 }
 for(let end of pair){
  const z=end*6.242
  k.box(body,0,-1.525,z,4.642,2.667,.139)
  k.box(steel,0,-1.562,z+.112*end,1.379,2.467,.167)
  k.box(oak,0,-1.528,z+.211*end,1.164,2.312,.092)
  k.box(lamp,0,-1.116,z+.278*end,.924,.873,.051)
  k.box(copper,0,-1.117,z+.314*end,.063,.89,.067)
  k.box(filigree,.39,-1.7,z+.28*end,.091,.181,.086)
  for(let side of pair){
   k.box(copper,side*1.476,-1.19,z+.081*end,1.15,1.269,.121)
   k.box(side>0?lamp:white,side*1.476,-1.21,z+.154*end,1.01,1.161,.052)
   k.box(iron,side*1.478,-1.21,z+.18*end,.061,1.198,.076)
   k.box(gold,side*1.476,-.914,z+.199*end,1.021,.047,.076)
   k.piece(cylinder,steel,side*2.237,-1.266,z+.195*end,.076,2.751,.075)
   if(end===1&&ordinal===0){
    k.piece(cylinder,iron,side*1.917,-2.31,z+.179,.548,.26,.548,half)
    k.piece(cylinder,scarlet,side*1.917,-2.31,z+.324,.411,.066,.411,half)
    k.glow(side*1.917,-2.31,z+.382,0xff1f09,2.587,1.812)
    k.piece(cylinder,steel,side*1.593,-2.981,z+.31,.31,.631,.31,half)
    k.piece(cylinder,iron,side*1.593,-2.981,z+.64,.623,.114,.623,half)
   }
  }
  if(end===-1){
   k.box(bellows,0,-1.346,z-.258,2.113,2.613,.526)
   for(let j=0;j<4;j++)k.box(grime,0,-1.35,z-.07-j*.117,2.179,2.703,.061)
  }
 }
 if(!ordinal){
  k.box(navy,0,-.403,6.51,1.684,.401,.121)
  k.label(number,'NO 24',0,-.397,6.597,1.016,.288)
  for(let sign of pair){
   for(let i=0;i<5;i++)k.piece(cylinder,copper,sign*2.249,-.66-i*.433,6.537,.064,.546,.064,0,0,half)
   k.piece(cylinder,copper,sign*1.979,-1.581,6.537,.061,2.524,.061)
  }
  f.wreath(0,-2.081,6.643,.782)
 }
 bogies(k,-5.216,-3.21);bogies(k,3.21,5.216)
}

function locomotive(k,f,r,w){
 k.box(iron,0,-2.839,.414,4.589,.598,15.43)
 k.box(enamel,0,-2.518,.379,4.746,.226,15.516)
 k.box(gold,0,-2.461,.344,4.818,.064,15.542)
 k.box(deck,0,-2.289,.316,4.94,.094,15.511)
 // Coal bunker and glass driving cab face the last passenger coach.
 k.box(navy,0,-1.475,6.19,4.33,1.877,3.44)
 for(let i=0;i<83;i++){
  let x=r()*3.67-1.835,z=5.236+r()*2.261
  k.box(grime,x,-.61+r()*.42,z,.177+r()*.382,.171+r()*.193,.226+r()*.415,r(),r(),r())
 }
 k.box(lacquer,0,-.451,3.111,4.156,3.675,3.19)
 k.box(steel,0,1.327,3.132,4.482,.192,3.671)
 k.box(ebony,0,1.446,3.127,4.628,.178,3.764)
 k.box(copper,0,1.541,3.141,4.772,.107,3.882)
 for(let n=-2;n<=2;n++){
  k.box(gold,n*.771,.451,4.763,.666,1.28,.152)
  k.box(lamp,n*.771,.458,4.859,.565,1.138,.046)
  k.box(copper,n*.771,.769,4.883,.582,.044,.063)
 }
 for(let side of pair){
  k.glow(1.171*side,.657,4.943,0xff9727,2.561,.976)
  k.box(iron,side*2.111,.461,3.219,.097,1.497,2.593)
  for(let j=-1;j<=1;j++){
   k.box(j===1?white:lamp,side*2.19,.49,3.215+.84*j,.071,1.289,.739)
   k.box(copper,side*2.204,1.171,3.215+.84*j,.071,.121,.896)
  }
  k.box(navy,side*2.078,-1.196,3.216,.071,.971,2.723)
  k.label(number,'NO 24',side*2.151,-1.189,3.207,1.709,.622,side*half)
  for(let j=0;j<7;j++)k.box(copper,side*2.21,-2.526+j*.361,5.366,.097,.044,.667)
  for(let z of [5.07,5.64])k.pole(iron,side*2.236,-1.259,z,.071,2.889,.071)
 }
 // Polished firebox, jacketed boiler, steam domes, double flue and guard.
 k.piece(cylinder,enamel,0,-.627,-2.977,3.41,9.461,3.41,half)
 k.piece(cylinder,navy,0,-.627,-6.552,3.53,2.449,3.53,half)
 for(let j=0;j<11;j++){
  const z=1.43-j*.917
  k.piece(cylinder,j===0||j===10?iron:filigree,0,-.627,z,3.525,.081,3.525,half)
  if(j%3===1)k.piece(cylinder,steel,0,-.627,z-.177,3.548,.069,3.548,half)
 }
 for(let z of [.37,-1.994,-3.733]){
  const style=z< -2?iron:copper
  k.piece(cylinder,style,0,1.296,z,1.177,1.09,1.177)
  k.ball(style,0,1.816,z,1.174,.69,1.17)
  k.piece(cylinder,gold,0,1.27,z,1.27,.106,1.27)
 }
 k.piece(cylinder,iron,0,1.721,-6.244,1.1,1.809,1.1)
 k.piece(stack,navy,0,2.64,-6.244,1.8,1.102,1.8)
 for(let y of [2.727,3.113,3.261]){
  const d=y<3?1.641:1.979
  k.piece(cylinder,y<3?iron:copper,0,y,-6.244,d,.141,d)
 }
 k.piece(cylinder,piano,0,3.333,-6.244,1.647,.029,1.647)
 k.piece(cylinder,iron,0,-.631,-7.821,3.479,.404,3.479,half)
 k.piece(cylinder,steel,0,-.631,-8.067,2.925,.224,2.925,half)
 for(let size of [1.975,2.793,3.323])ring(k,filigree,0,-.63,-8.181,size,.114)
 k.piece(cylinder,ebony,0,-.633,-8.191,1.912,.093,1.912,half)
 k.label(number,'24',0,-.496,-8.302,1.19,.86,Math.PI)
 for(let j=0;j<18;j++){
  let a=tau*j/18
  k.ball(gold,1.456*Math.cos(a),-.63+1.456*Math.sin(a),-8.222,.128,.128,.128)
 }
 k.piece(cylinder,iron,0,.945,-8.081,.973,.712,.973,half)
 k.piece(cylinder,white,0,.944,-8.461,.721,.062,.72,half)
 k.glow(0,.953,-8.572,0xffce90,6.77,2.49)
 for(let side of pair){
  for(let n=0;n<5;n++){
   const z=.541-1.347*n
   k.piece(cylinder,copper,side*1.75,-.119,z,.107,1.42,.107,half)
   k.pole(gold,side*1.75,-.366,z,.084,.513,.085)
  }
  k.piece(cylinder,iron,1.877*side,-1.901,-2.491,.479,10.26,.472,half)
  k.piece(cylinder,steel,1.881*side,-1.44,-2.756,.292,9.011,.291,half)
  k.piece(cylinder,copper,1.889*side,-1.41,-6.565,.38,1.902,.38,half)
  k.box(iron,side*2.309,-2.11,-2.88,.081,.681,9.72)
  k.box(w?cyan:lamp,side*2.366,-2.19,-2.88,.077,.041,9.587)
  k.piece(cylinder,iron,side*1.666,-2.851,-7.477,.531,1.649,.532,half)
  k.piece(cylinder,red,side*1.666,-2.851,-8.33,.463,.076,.463,half)
  k.glow(side*1.666,-2.842,-8.418,0xff4e1f,2.979,1.26)
  k.rod(iron,side*2.279,-2.971,-7.681,.037*side,-4.112,-9.283,.155,.164)
  for(let j=0;j<=9;j++){
   k.rod(enamel,side*.216*j,-3.02,-7.603,side*.226*j,-4.253,-9.41+j*.142,.116,.141)
  }
  k.rod(steel,side*2.281,-4.278,-7.972,.01*side,-4.287,-9.496,.189,.166)
 }
 bogies(k,4.766,6.89)
 bogies(k,-.35,2.1,true)
 bogies(k,-5.26,-2.82,true)
}

function engineMotion(parent,m,field,g){
 const k=new Kit(parent,m,field,null,false)
 for(let side of pair){
  k.box(steel,side*2.448,-3.67,-1.457,.136,.186,7.967)
  for(let z of [-5.26,-2.82,-.35,2.1]){
   k.piece(cylinder,brass,side*2.514,-3.67,z,.306,.099,.306,0,0,half)
  }
 }
 k.flush()
}

export class Express{
 constructor(d){
  this.root=new T.Group();d.root.add(this.root)
  const r=random(909),m=d.mat
  for(let j=0;j<4;j++){
   const car=new T.Group()
   this.root.add(car)
   const points=new Glints(car,d.field),k=new Kit(car,m,d.field,points,true),f=new Fir(car,k,r)
   if(j<3)coach(k,f,r,j,1)
   else{
    locomotive(k,f,r,1)
    this.gear=new T.Group();car.add(this.gear)
    engineMotion(this.gear,m,d.field)
   }
   car.position.set(0,0,-(j<3?j*12.963:40.582))
   k.flush();f.flush(d.foliage);points.flush(d.bulbs)
  }
  this.lamps=[d.field.lamp(0,.39,-800,0xff972f,8.3,8),d.field.lamp(0,1.42,-800,0x2cdcff,10.3,9)]
 }
 update(g){
  const t=g.ride
  this.root.visible=g.z< -11&&g.z> -300&&!g.flags.arrived
  const z=railAt(t),x=swingAt(t)
  this.root.position.set(x,6+liftAt(t),z)
  this.gear.position.y=.209*Math.sin((z+1)*1.16)
  this.gear.position.z=.209*Math.cos((z+1)*1.16)
  for(let j=0;j<this.lamps.length;j++){
   const a=this.lamps[j]
   a.x=x+(j?-2.17:2.17);a.y=7.03+liftAt(t);a.z=z-(j?4.468:-2.721)
   a.off=!this.root.visible
  }
 }
}
