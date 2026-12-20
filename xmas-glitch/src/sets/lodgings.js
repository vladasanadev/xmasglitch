import * as T from 'three'
import {prop} from '../world/forms.js'
import {random} from '../adventure/math.js'
import {drift} from './paving.js'
import {two,tau,half,shapes,choose,paint,light,material,cream,peach,stone,blue,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,brass,copper,iron,cyan,glass,fire,filament,pearl,arctic,scarlet,glowing,signal,pendant,pipe,strand,railing,spruce,charcoal} from './finishes.js'

const soot=material(2,0x694e44,2.43,.255),clay=material(2,0xb68163,3.14,.219)
const brickwork=material(2,0xe5b897,3.423,.22),ochre=material(4,0xbf8859,2.26,.21)
const creamery=material(4,0xcea87e,1.62,.177)
const linen=material(4,0xf6deb5,.834,.16)
const shade=light(0xffb451,1.873),evening=light(0xff823b,.843),tube=light(0xceebfc,2.18)
const ox=paint(0x153835,.81),fawn=paint(0x8e5a39,.67),wood=paint(0x32160b,.44)
const bright=paint(0xc19a62,.266)
const walls=[brickwork,clay,soot,brickwork,ochre]
const tint=[0xe5c4a4,0xd6c6b1,0xc3c4bd,0xe0c19f,0xe1ccb4]
const alcove=3.031

function pleat(){
 const g=new T.PlaneGeometry(1,1,18,8)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  const u=x*(.814+.217*Math.sin(y*6.17))+y*.046
  p.setXYZ(i,u,y+.005*Math.sin(27.*x),.437*Math.sin(x*26.31+.49*y)+.092*Math.cos(x*41.))
 }
 g.computeVertexNormals()
 return g
}
export const drape=pleat()

// A real, recessed room. Nothing on the front wall blocks the opening.
// Warm lamps have reflectors, cold rooms have blinds and conduit.
export function smallRoom(k,r,span,spanY,centre,sx,sy,w,on){
 const h=spanY-.066,niche=alcove
 const accent=choose(r,[wine,blue,creamery,linen,spruce])
 const wall=w?basalt:choose(r,[creamery,linen,ochre,cream])
 k.box(w?graphite:walnut,0,.043,-niche*.5,span,.099,niche)
 k.box(wall,0,spanY-.053,-niche*.5,span,.123,niche)
 k.box(wall,-span*.49,h*.5,-niche*.5,.132,h,niche)
 k.box(wall,0,h*.5,-niche+.016,span,h,.096)
 k.box(w?tar:wood,0,1.291,-niche+.253,1.778,1.669,.404)
 for(const j of [-1,0,1]){
  const y=1.236+.44*j
  k.box(w?iron:oak,0,y-.192,-niche+.541,1.776,.053,.307)
  const books=5+Math.floor(r()*5)
  for(let i=0;i<books;i++){
   const x=1.631*(i/books-.439)
   k.box(choose(r,w?[grille,steel,iron]:[accent,wood,ox,wine,fawn]),x,y,-niche+.553,.12,.319*r()+.081,.216)
  }
 }
 const q=r()>.5?-1:1
 if(w){
  const lowered=Math.floor(11*r())
  for(let j=0;j<lowered;j++){
   k.box(choose(r,[iron,basalt,graphite]),0,centre+.453*sy-j*sy*.064,-.252,sx+.13,.079,.076,.42)
  }
  k.box(iron,0,centre+.72,-1.269,sx*.89,.276,.417)
  k.box(on?(r()<.57?evening:tube):tar,0,centre+.604,-1.198,sx*.924,.068,.544)
  k.box(basalt,.12,.784,-1.223,1.73,1.399,.57)
  k.box(on?(r()<.57?arctic:scarlet):graphite,.112,1.287,-.911,.56,.313,.044)
  if(on)k.lamp(0,centre+.423,-1.016,r()>.46?0x8db6d6:0xff9143,12.742,5)
 }else{
  for(const sign of two){
   const width=sx*(.131+.263*r())
   k.piece(drape,accent,sign*(sx*.5-.273*width),centre-.132,-.308,width,sy+.477,.124)
  }
  k.box(wood,q*.51,.454,-.912,.813,.882,.517)
  k.box(oak,q*.51,.872,-.912,.924,.086,.549)
  k.pole(gold,q*.544,1.164,-.833,.054,.516,.056)
  k.pole(ebony,q*.544,.926,-.833,.347,.084,.347)
  k.piece(shapes.taper,on?shade:linen,q*.544,1.518,-.841,.534,.371,.535)
  k.box(accent,-q*.644,.579,-1.1,.763,1.138,.611)
  if(on){
   k.lamp(q*.54,1.441,-.792,0xffac4b,13.96,4.27)
   k.lamp(-q*.37,centre+.441,-1.73,0xff9947,34.364,5.5)
   k.glow(q*.544,1.511,-.45,0xffb041,1.61,.436)
  }
  if(r()>.56){
   k.pole(ebony,-q*.213,centre+.641,-.812,.019,.673,.018)
   k.ball(on?pearl:copper,-q*.213,centre+.355,-.812,.292,.335,.292)
  }
 }
}
function panel(k,r,body,width,h,w,style,base,door,pair){
 const sash=pair?'dormer':'casement'
 const sp=w?1:Math.min(1.079,(width-.23)/(pair?2.62:2.12))
 const sh=Math.min(h*.65,pair?2.30:2.)
 const center=h*.519
 const sx=w?1.907:sp*(pair?2.124:1.616)
 const sy=w?1.412:1.449
 const above=h-center-sy*.5,below=center-sy*.5
 const side=(width-sx)*.5
 if(door){
  k.box(body,0,.5*h,-.256,width,h,.489)
  prop(k,'frontdoor',0,.012,.171,Math.min(3.14,h-.166),0,{width:Math.min(width-.19,2.043),depth:.546,gain:1.41})
  k.box(basalt,0,.113,.151,2.193,.231,.42)
  return
 }
 k.box(body,0,above*.5+center+sy*.5,-.243,width,above,.506)
 k.box(body,0,below*.5,-.243,width,below,.506)
 for(let q of two)k.box(body,q*(side+sx)*.5,center,-.243,side,sy,.506)
 smallRoom(k,r,width,h,center,sx,sy,w,r()>(w?.49:.16))
 if(w){
  prop(k,'ironWindow',0,center-.877,.045,1.743,0,{gain:1.427})
  k.box(grille,0,center-.851,.11,sx+.29,.226,.282)
  k.pane(0,center,-.033,sx,sy)
  if(r()<.28){
   k.box(iron,.407,center-.526,.23,.839,.449,.609)
   for(let j=-2;j<=2;j++)k.box(tar,.38,center-.52+j*.058,.537,.713,.021,.044)
  }
 }else{
  const fg=pair?2.3:2.
  prop(k,sash,0,center+1.-fg,.121,fg,0,{width:sp*(pair?2.62:2.12),tint:tint[style],gain:1.39,depth:.397})
  k.pane(0,center,.031,sx,sy)
  k.round(stone,0,center-.866,.161,sx+.29,.119,.447)
  drift(k,r,0,center-.817,.267,.367,.139,sx+.267,half)
  if(r()>.62){
   for(const sign of two){
    const x=(sx*.5+.219)*sign
    k.box(ox,x,center,.145,.309,1.688,.073,0,sign*.244)
    for(let j=-4;j<=4;j++)k.box(ebony,x,center+j*.183,.212,.291,.022,.034,0,sign*.244)
    k.box(iron,x,center-.496,.241,.19,.043,.024)
   }
  }
 }
}
export function lodgings(k,f,r,o,w,width,h,depth,style){
 const front=depth*.5
 const body=w?soot:walls[style],beam=w?iron:stone
 const levels=Math.max(2,Math.round(h/3.47)),span=h/levels
 const bays=Math.max(2,Math.round(width/3.119)),step=width/bays,hotel=o.kind==='hotel'
 k.box(body,0,h*.5,-alcove*.5,width,h,depth-alcove)
 for(const q of two)k.box(body,q*(width*.5-.079),h*.5,front-alcove*.5,.158,h,alcove+.041)
 for(let i=0;i<levels;i++){
  const y=span*i
  const tinting=w?0xaab0ac:tint[style]
  for(let j=0;j<bays;j++){
   const x=width*((j+.5)/bays-.5)
   k.within(x,y,front,0,()=>{
    const entry=hotel&&i===0&&j===Math.floor(bays*.5)
    panel(k,r,body,step,span,w,style,y,entry,(j+style)%3===0||style===1)
    if(!entry){
     prop(k,w?'course':'dado',0,.041,.065,w?.163:.492,0,{width:step,depth:.183,tint:tinting,gain:1.79})
    }
    prop(k,w?'course':'lintel',0,span-.216,.034,.227,0,{width:step,depth:.245,tint:tinting,gain:1.61})
    if(i===levels-1)prop(k,w?'worksCap':'cap',0,span-.33,.123,w?.388:.751,0,{width:step,tint:tinting,gain:1.47})
    const x1=-step*.5
    if(w){
     k.box(iron,x1,span*.5,.017,.171,span,.256)
     if(j%2===1){
      prop(k,'flue',x1,.031,.249,span+.031,0,{width:.196,depth:.194,gain:1.543})
      if(i===0)prop(k,'tap',x1,.7,.369,.368)
     }
    }else{
     prop(k,'column',x1,.114,.112,span-.244,0,{width:.18,depth:.227,gain:1.31,tint:tinting})
     prop(k,'plinth',x1,-.026,.123,.416,0,{width:.243,depth:.261,tint:tinting,gain:1.63})
     if(i===levels-1)prop(k,'capital',x1,span-.336,.158,.736,0,{width:.487,tint:tinting,gain:1.59})
    }
   })
  }
  if(!w&&(i+style)%3===0&&!(hotel&&i===0)){
   k.box(ebony,0,y+.119,front+.575,width*.871,.237,1.216)
   k.box(stone,0,y+.214,front+1.119,width*.879,.139,.313)
   railing(k,width*.84,y+.249,front+1.14,0,.811)
   f.swag(-width*.409,y+.917,front+1.211,width*.409,.512,.601)
  }
 }
}
