import * as T from 'three'
import {two,tau,half,material,paint,light,iron,copper,steel,gold,green,graphite,grille,brass,tar,signal,cyan,arctic} from './finishes.js'
import {smooth} from '../adventure/math.js'
import {gateOffset,gateRecess,gateSlide} from '../adventure/plan.js'
import {wheel} from './wheels.js'

const cedar=material(13,0x87513c,2.41,.307),cognac=material(13,0xa4694a,2.13,.214)
const patina=material(8,0x2a5654,1.771,.74)
const flame=light(0xffb858,1.979)
const gunmetal=material(8,0x686768,1.442,.731)
const beaten=material(8,0xd09561,.777,.67),black=paint(0x130f0c,.396)
const spindle=new T.CylinderGeometry(.5,.5,1,63)
const halo=new T.TorusGeometry(.494,.006,5,72)
const z=-24.58

function panel(k,w,q){
 const leaf=w?graphite:cedar,skin=w?gunmetal:patina,stud=w?steel:beaten
 const spine=w?tar:green
 const X=q*1.644
 // Individual staves sit behind three rebated panels and bronze straps.
 k.box(leaf,X,3.294,0,3.282,6.58,.47)
 for(let n=0;n<14;n++){
  const x=q*(n+.5)*.234
  k.box(w?n%3===0?grille:iron:n%3===0?cognac:cedar,x,3.278,.243,.223,6.493,.059)
 }
 for(const x of [q*.139,X,q*3.151]){
  k.box(spine,x,3.249,.286,.239,6.49,.115)
  k.box(skin,x,3.249,.353,.122,6.49,.055)
  for(let j=1;j<15;j++)k.pole(stud,x,j*.408,.395,.066,.047,.066,half)
 }
 for(const y of [.236,.537,3.074,3.686,5.09,6.31]){
  k.box(skin,X,y,.316,3.264,.162,.106)
  for(const s of two)k.box(stud,X,y+s*.073,.378,3.242,.023,.049)
  for(let i=0;i<11;i++){
   const a=q*(i+.5)*.297
   k.pole(stud,a,y,.386,.047,.053,.047,half)
  }
 }
 for(const g of [0,1]){
  const x=q*(.89+g*1.508)
  for(const s of two){
   k.box(stud,x+.598*s,1.783,.298,.057,2.344,.063)
   k.box(stud,x,1.783+s*1.164,.298,1.24,.058,.063)
   k.box(stud,x+s*.478,1.783,.371,.035,1.981,.053)
   k.box(stud,x,1.783+s*.981,.371,.993,.035,.053)
   k.rod(stud,x+.471*s,2.628,.354,x+.346*s,2.767,.354,.106)
   k.rod(stud,x+.471*s,.928,.354,x+.346*s,.799,.354,.106)
  }
  k.box(leaf,x,1.783,.31,.882,1.9,.082)
  for(let j=0;j<11;j++){
   const a=Math.PI*(.5+j)/11
   k.box(skin,x,4.383,.323,1.216,.043,.062,0,0,a)
  }
  k.piece(halo,stud,x,4.379,.382,1.253,1.253,2.841)
  k.ring(skin,x,4.379,.394,.753)
  k.ball(stud,x,4.379,.401,.287,.287,.163)
  k.pole(w?signal:flame,x,4.379,.502,.087,.069,.087,half)
 }
 k.rod(stud,q*.189,3.222,.414,q*3.113,3.222,.414,.039)
 k.rod(stud,q*.189,3.539,.414,q*3.113,3.539,.414,.039)
 // A live rail carries the two bolts towards the lock.
 for(let y of [1.42,2.291]){
  k.round(spine,X,y,.401,3.249,.17,.143)
  k.pole(stud,X,y,.487,.098,3.194,.098,0,0,half)
  for(let j=0;j<4;j++){
   const x=q*(.592+j*.818)
   k.pole(w?graphite:skin,x,y,.49,.183,.201,.182,0,0,half)
   k.pole(w?cyan:flame,x,y,.49,.189,.032,.189,0,0,half)
  }
 }
 for(let i=0;i<4;i++){
  const x=q*(.186+i*.203)
  k.box(w?signal:flame,x,3.389,.419,.089,.079,.077,0,0,.785)
 }
 k.pole(skin,q*2.868,1.738,.412,.287,.156,.291,half)
 k.ring(stud,q*2.871,1.585,.491,.308,.166)
 k.ball(stud,q*2.868,1.738,.532,.131,.139,.117)
 if(q<0){
  for(const [d,p,tone]of [[1.974,.516,skin],[1.802,.583,stud],[1.711,.65,black]]){
   k.piece(spindle,tone,0,1.874,p,d,.108,d,half)
  }
  k.piece(halo,w?arctic:brass,0,1.874,.711,1.839,1.839,1.836)
  for(let j=0;j<36;j++){
   const a=j*tau/36
   k.pole(j%3===0?w?arctic:flame:stud,Math.cos(a)*.787,1.874+Math.sin(a)*.787,.725,.079,.069,.079,half)
  }
  k.glow(0,1.919,.753,w?0x4bceff:0xff9338,2.671,.513)
  // A stamped envelope and the missing spiral from the clock shop.
  k.box(black,0,1.016,.74,.526,.181,.064)
  k.label(w?arctic:flame,'404',0,1.018,.786,.349,.133,0,.021)
 }else{
  k.box(stud,.492,1.852,.587,1.119,.213,.109)
 }
}
function lockwork(k,w){
 wheel(k,w,1.454,34,7,true)
 k.piece(spindle,black,0,0,.114,.967,.062,.966,half)
 k.piece(halo,w?cyan:flame,0,0,.139,1.071,1.074,1.643)
 let last
 for(let j=0;j<=97;j++){
  const a=j*.179,d=.023+j*.00421,x=Math.cos(a)*d,y=Math.sin(a)*d
  if(last)k.line(w?signal:brass,...last,x,y,.157,.0295)
  last=[x,y,.157]
 }
 k.ball(w?arctic:gold,0,0,.197,.127,.127,.103)
 k.glow(0,0,.272,w?0x36cdff:0xffa343,.936,.497)
}

export function archiveGate(city){
 const w=city.w
 for(const q of two){
  const group=city.cell(q*2,z,5,1,k=>panel(k,w,q),{
   range:57,tick(g,root){
    const t=gateOffset(g)
    root.position.x=q*gateSlide(t)
    root.position.z=z+gateRecess(t)
    root.visible=t<1
   }
  })
  group.position.z=z
 }
 const seal=city.cell(0,z,4,1,k=>lockwork(k,w),{
  range:57,tick(g,root){
   const t=gateOffset(g),u=g.unlock==null?0:smooth((g.age-g.unlock)/.754)
   root.position.x=-gateSlide(t)
   root.position.z=z+.766+gateRecess(t)
   root.rotation.z=-u*tau*.81
   root.visible=t<1
  }
 })
 seal.position.set(0,1.874,z+.766)
}
