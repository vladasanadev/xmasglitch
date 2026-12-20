import * as T from 'three'
import {rotorAngle} from '../render/shadowFan.js'
import {rooms,streetFurniture} from '../adventure/plan.js'
import {prop} from '../world/forms.js'
import {drift} from './paving.js'
import {two,tau,half,paint,material,light,steel,graphite,iron,ebony,walnut,tar,navy,stone,pearl,filament,copper,arctic,signal,frost,wine,rust,basalt,pipe,pendant,strand} from './finishes.js'

const bond=material(16,0xeab598,1.472,.34),burnt=material(16,0x85675b,1.34,.24)
const patch=material(17,0xd4c3ab,3.28,.235),exposed=material(17,0x928480,3.416,.352)
const green=material(18,0xe8eada,.869,.562),tank=material(18,0x75859c,.756,.519)
const corrugated=material(19,0x947e75,3.348,.55),roller=material(19,0x52869b,3.061,.53)
const chalk=paint(0xecd7ad,.547),umber=paint(0x6e321c,.476)
const louver=light(0xfc9638,1.24),argon=light(0x38d7ff,1.511)
const wallDim=light(0xe88531,.301)
const sliver=light(0xff681a,3.82)
const metalWin=material(-7,0x473931,.312,.967)

// The brass reflectors keep the beam off the upper parts of the wall.
// The same fitting supplies light to the wet street and the air in front.
function reflector(k,w,x,y,z,cold=false,intensity=1,hang=false){
 const glass=cold?arctic:w?sliver:filament,tint=cold?(w?0x51c7ee:0xa6cff4):w?0xff6825:0xffae56
 k.pole(iron,x,y+.135,z,.284,.127,.284)
 k.pole(w?graphite:green,x,y+.065,z,.59,.05,.59)
 k.pole(glass,x,y+.033,z,.451,.027,.451)
 k.ball(glass,x,y-.029,z,.234,.216,.234)
 if(!hang){
  k.line(iron,x,y+.168,z,x,y+.345,z-.18,.072)
  k.line(iron,x,y+.345,z-.18,x,y+.345,.07,.072)
  k.line(iron,x,y+.35,z-.253,x,y+.682,.112,.049)
  k.box(w?graphite:green,x,y+.439,.104,.205,.693,.119)
  for(let dy of [.157,.433,.736])k.ball(w?iron:copper,x,y+dy,.172,.047,.047,.041)
 }
 k.glow(x,y-.079,z,tint,3.932,1.382*intensity)
 const lamp=k.lamp(x,y-.141,z,tint,(w?18.349:17.241)*intensity,7.216,w&&!cold?.107:.013)
 lamp.exterior=true
 lamp.air={reach:y+.571,width:w?.386:.419,power:(w?.797:.543)*intensity,tint:new T.Color(tint)}
}
function duct(k,w,x,y,z,size,emits=false){
 const face=w?graphite:green
 k.round(face,x,y,z,size*1.683,size,.323)
 k.box(ebony,x,y,z+.16,size*1.541,size*.805,.071)
 for(let i=-4;i<=4;i++){
  k.box(w?steel:iron,x,y+i*.085*size,z+.199,size*1.506,size*.053,.142,.314)
 }
 for(const s of two){
  for(const j of two)k.ball(w?steel:copper,x+s*.79*size,y+j*.425*size,z+.181,.042,.042,.029)
  k.box(face,x+s*.342*size,y,z+.249,.041,size*.775,.043)
 }
 if(emits){
  const hue=w?0xba6237:0xbdbdb5
  const jet=k.vent(x,y-.147,z+.329,2.043,.087,.419,hue,25,1.346,.155)
  jet.jet=new T.Vector3(0,0,.776).applyQuaternion(k.heading)
 }
}
function valve(k,w,x,y,z){
 const paint=w?steel:green
 k.pole(paint,x,y,z,.359,.271,.351)
 k.pole(iron,x,y,z+.216,.124,.269,.124,half)
 k.ring(w?rust:wine,x,y,z+.359,.491)
 for(let i=0;i<3;i++)k.box(w?rust:wine,x,y,z+.358,.027,.466,.034,0,0,i*tau/6)
 k.pole(copper,x,y,z+.373,.094,.079,.094,half)
}
function castPipe(k,w,x,s,valved,lift=0){
 const coat=w?rust:green
 pipe(k,coat,x,0,.202,6.622,.173)
 for(let y of [.38,.533,2.239,4.443,4.611,5.72]){
  k.pole(iron,x,y,.201,.237,.058,.237)
  k.box(iron,x,y,.136,.383,.051,.104)
  for(let i of two)k.ball(steel,x+.159*i,y,.197,.042,.047,.031)
 }
 for(let i=0;i<2;i++){
  const v=x+s*(.193+.106*i)
  k.pole(w?steel:iron,v,2.483,.11,.049,4.953,.049)
  k.line(iron,v,4.914,.113,x+s*.673,5.193+i*.106,.121,.043)
 }
 if(valved)valve(k,w,x,1.322+lift,.199)
}
function transom(k,w,x,y,len,shut,r){
 const cap=w?steel:stone,frame=w?tank:ebony,glass=w?argon:r()>.351?louver:wallDim
 const height=1.341
 k.box(frame,x,y,.082,len+.215,height+.158,.193)
 k.box(cap,x,y-.78,.191,len+.451,.127,.452)
 k.box(iron,x,y+.79,.113,len+.361,.112,.29)
 if(!w){
  k.round(frost,x,y+.86,.156,len+.279,.062,.298)
  k.round(frost,x,y-.689,.311,len+.304,.061,.173)
 }
 if(shut){
  k.box(w?roller:corrugated,x,y,.184,len,height,.044)
  for(let i=0;i<=5;i++)k.box(iron,x,y-.644+.174*i,.225,len,.022,.069)
  for(let i of two)k.box(frame,x+i*len*.441,y,.239,.033,1.311,.065)
  return
 }
 k.box(glass,x,y,.182,len-.038,height-.058,.022)
 // Shutters behind the ironwork vary the visible panes inside each bay.
 for(let i of two){
  k.box(i===1?metalWin:frame,x+i*len*.252,y+.392*r(),.216,len*.453,.239+.552*r(),.039)
 }
 k.pane(x,y,.253,len,1.288)
 for(let j=-1;j<=1;j++){
  k.box(frame,x,y+.32*j,.262,len+.014,.053,.11)
  k.box(frame,x+len*.25*j,y,.262,.059,height,.112)
 }
 for(let i=-4;i<=4;i++)k.pole(iron,x+len*.104*i,y,.338,.019,1.387,.019)
 for(let i of two)k.box(iron,x,y+.516*i,.338,len+.119,.038,.047)
 k.glow(x,y,.414,w?0x36a7f4:0xff942e,1.53,.477)
}
function enamel(k,w,title,x,y,z,breadth){
 k.round(w?graphite:green,x,y,z,breadth+.148,.412,.083)
 k.round(w?steel:chalk,x,y,z+.044,breadth+.083,.349,.023)
 k.box(w?tar:navy,x,y,z+.061,breadth+.049,.319,.019)
 k.label(w?arctic:chalk,'~'+title,x,y,z+.082,breadth-.159,.167,0,.012)
 for(let s of two)k.ball(steel,x+s*(breadth*.5-.025),y,z+.083,.033,.033,.014)
}
function entry(k,w,x,sign,open=false){
 const frame=w?graphite:green
 k.box(basalt,x,2.798,.107,1.843,.217,.279)
 k.box(iron,x,2.658,.041,1.47,.159,.384)
 for(let i of two){
  k.box(frame,x+i*.724,1.337,.076,.139,2.698,.269)
  k.box(iron,x+i*.734,1.339,.203,.084,2.714,.056)
  for(let dy of [.271,.491,1.713,2.308])k.box(w?steel:copper,x+i*.729,dy,.235,.109,.153,.041)
 }
 if(!open){
  k.box(w?roller:walnut,x,1.316,.011,1.385,2.632,.157)
  k.round(iron,x,.21,.096,1.264,.341,.042)
  k.box(frame,x,1.867,.094,.945,.992,.084)
  k.box(w?argon:louver,x,1.874,.147,.806,.815,.038)
  for(let j=-2;j<=2;j++){
   k.box(iron,x+.146*j,1.884,.176,.034,.841,.036)
   k.box(iron,x,1.884+.146*j,.176,.814,.038,.038)
  }
  k.box(w?steel:copper,x,1.17,.143,.578,.129,.064)
  k.box(tar,x,1.17,.183,.496,.051,.037)
  k.round(iron,x+.492,.962,.117,.151,.381,.086)
  k.pole(copper,x+.492,.968,.204,.059,.241,.059)
 }else{
  k.box(arctic,x,2.554,.162,1.321,.027,.044)
  for(let i of two){
   k.box(steel,x+i*.66,1.34,-.239,.043,2.663,.574)
   k.box(arctic,x+i*.689,1.327,.237,.022,2.47,.032)
  }
  k.glow(x,2.494,.243,0x63caff,1.733,.926)
  k.lamp(x,2.13,.231,0x3ed3ff,4.761,3.117)
 }
 enamel(k,w,sign,x,2.971,.279,1.469)
}
function clutter(k,w,r,role,width,height,d){
 if(role==='ash'){
  prop(k,'bin',0,0,0,height,.061,{width,depth:d,gain:1.379,tint:w?0x95bec5:0xe4d0b1})
  if(!w)k.ball(frost,.063,height-.023,0,.539,.134,.459)
 }else if(role==='beer'){
  for(let i of two){
   const h=i<0?height:height*.913,s=.847*h,x=.267*i*width
   if(!w){
    prop(k,'barrel',x,0,.006,h,r()*tau,{width:s,depth:s,gain:1.712})
    k.ball(frost,x+.057,h-.061,.022,.61,.097,.621)
   }else{
    k.pole(i<0?iron:tank,x,h/2,0,s,h,s)
    for(let y of [.043,.457,.521,.939])k.pole(steel,x,y*h,0,s+.057,.036,s+.057)
    k.pole(iron,x+.139,h,.129,.124,.076,.124)
    k.box(umber,x,h*.73,s*.473,.221,.134,.043)
   }
  }
 }else{
  const floors=3
  for(let i=0;i<floors;i++){
   const h=height/floors
   if(w){
    k.round(i%2?green:graphite,0,h*(i+.501),0,width,h-.021,d)
    for(let j of two)k.box(iron,j*width*.31,h*(i+.529),0,.061,h,d+.042)
    k.box(steel,0,h*(i+.557),d*.49,.381,.084,.058)
   }else{
    prop(k,'crate',(r()-.5)*.057,i*h,0,h,(r()-.5)*.196,{width:width*(.946+r()*.053),depth:d,gain:.971+r()*.464})
   }
  }
 }
 k.contact(0,0,0,width*2.037,d*2.409,.998)
 if(!w)drift(k,r,.058,0,.226,width*1.379,.139,d,.13)
}

function drain(k,w,a,b,y,z){
 k.line(w?graphite:green,a,y,z,b,y,z,.147)
 const n=Math.max(2,Math.ceil((b-a)/1.989))
 for(let j=0;j<=n;j++){
  const x=a+(b-a)*j/n
  k.box(iron,x,y,.114,.063,.246,.199)
  k.pole(steel,x,y,z,.192,.074,.192,0,0,half)
 }
}
function wall(k,w,r,side,sign,id){
 const u=p=>(p-19.13)*side*sign
 const brick=w?burnt:id==='post'?bond:patch,back=w?exposed:id==='cafe'?bond:burnt
 const delivery=id==='post'&&sign>0,slim=(id==='workshop'&&sign>0)||(id==='cafe'&&sign>0)
 const cap=w?tank:walnut
 function span(left,right,base=0){
  const x=u((left+right)/2),width=right-left
  k.box(brick,x,(5.363+base)*.5,.026,width,5.368-base,.064)
  if(base===0){
   k.box(back,x,.523,.075,width,1.022,.111)
   k.box(cap,x,1.061,.096,width,.108,.143)
   k.box(w?iron:stone,x,.165,.094,width,.243,.163)
   k.box(w?steel:copper,x,.319,.132,width,.037,.071)
   if(!w){
    for(let a=left+.622;a<right-.421;a+=.913+r()*1.28){
     const len=.601+r()*.943
     drift(k,r,u(a),0,.191,len,.092+r()*.116,.486+r()*.231)
    }
   }
  }
 }
 if(delivery){
  span(12.22,21.45);span(22.8,25.991);span(21.45,22.8,2.67)
  if(!w)k.box(walnut,u(22.125),1.333,-.19,1.359,2.679,.388)
  entry(k,w,u(22.125),w?'SORTING':'PARCELS',w)
 }else span(12.22,25.995)
 const deep=id==='post'?16.734:id==='cafe'?18.957:13.336
 for(const p of [12.52,16.123,20.834,25.549]){
  const x=u(p)
  k.box(cap,x,2.718,.109,.181,5.436,.169)
  k.box(w?steel:stone,x,.491,.145,.324,.981,.216)
  k.box(w?iron:ebony,x,3.851,.142,.229,.388,.179)
 }
 k.box(back,0,5.057,.113,13.828,.537,.143)
 k.box(cap,0,5.339,.169,13.927,.136,.367)
 if(!w)k.box(frost,0,5.424,.221,13.903,.08,.279)
 drain(k,w,-6.826,6.754,4.528,.278)
 drain(k,w,-6.826,6.754,4.762,.239)
 if(w||!slim){
  castPipe(k,w,u(12.834),side*sign,!slim&&id!=='post')
  castPipe(k,w,u(20.481),-side*sign,!slim,id==='workshop'&&sign<0?1.374:0)
 }
 if(!slim){
  prop(k,'fuses',u(13.683),1.367,.257,.673,0,{gain:1.456,tint:w?0x99b5c3:0xbfa997})
  k.line(iron,u(13.637),1.62,.167,u(13.637),4.436,.167,.046)
  k.line(iron,u(13.77),1.387,.153,u(13.77),.254,.153,.039)
  if(sign<0&&id==='post'||id==='workshop'){
   k.box(w?roller:corrugated,u(18.207),1.57,.138,3.176,3.14,.223)
   for(let i of two)k.box(iron,u(18.207+i*1.62),1.62,.208,.101,3.239,.246)
   k.round(w?iron:green,u(18.207),3.177,.224,3.502,.372,.449)
   k.box(tar,u(18.207),.121,.265,3.212,.147,.114)
   enamel(k,w,id==='post'?'MAIL   03':'PARTS   01',u(18.207),3.836,.171,1.969)
  }else if(!delivery)entry(k,w,u(17.753),w?'RELAY   11':'CELLAR')
  else transom(k,w,u(18.741),2.886,1.857,false,r)
  duct(k,w,u(15.656),1.491,.179,.519,true)
  duct(k,w,u(24.143),2.84,.159,.749,false)
  if(!delivery)transom(k,w,u(22.627),2.933,1.633,id==='post',r)
 }else{
  transom(k,w,u(17.811),2.856,1.821,false,r)
  transom(k,w,u(23.003),2.92,1.949,true,r)
  duct(k,w,u(20.772),3.738,.133,.51,false)
 }
 transom(k,w,u(14.528),3.056,1.481,id!=='workshop'&&sign<0,r)
 if(!slim||id==='workshop'){
  const blue=w?(id==='post'&&sign<0||id==='cafe'):id==='workshop'
  reflector(k,w,u(deep),4.051,.897,blue,id==='post'?.838:.737)
 }else{
  prop(k,'sconce',u(14.717),1.571,.223,.487,0,{gain:1.664,lux:3.699,glow:w?0x58dcff:0xffaf63})
  k.glow(u(14.717),1.819,.409,w?0x56aaf7:0xffbf5a,2.742,.763)
  k.lamp(u(14.717),1.819,.419,w?0x51cafd:0xffbf6a,5.219,4.717,.019)
 }
}
function lintel(k,w,x,y,z,width){
 const beam=w?steel:walnut
 k.box(basalt,x,y+.627,z,width+.461,1.296,.263)
 k.box(beam,x,y,z,width+.534,.159,.411)
 k.box(w?iron:stone,x,y-.141,z,width+.218,.141,.327)
 for(let i of two){
  k.box(beam,x+i*(width*.5+.021),y/2,z,.271,y,.357)
  k.box(basalt,x+i*(width*.5+.021),.353,z,.437,.707,.559)
  k.rod(beam,x+i*(width*.5-.146),y-.979,z,x+i*(width*.5-1.021),y,z,.209,.271)
 }
}
function back(k,w,r,x,z,side,width,role){
 k.local(x,0,z,-half*side)
 const delivery=role==='shed',court=role==='toys'
 const frame=w?tank:green
 k.box(w?burnt:bond,0,2.321,0,width,4.642,.158)
 if(!delivery){
  lintel(k,w,0,4.526,0,width-.118)
  if(width>3.71){
   for(let s of two){
    castPipe(k,w,s*2.197,-s,true)
    k.box(w?roller:corrugated,s*1.089,1.944,.119,1.969,3.889,.164)
    for(let y of [1.3,2.596])k.box(w?steel:graphite,s*1.089,y,.247,1.998,.051,.057)
   }
   k.box(frame,0,1.981,.19,.181,3.984,.221)
   k.round(iron,0,4.064,.171,4.507,.541,.343)
   k.label(w?argon:pearl,side>0?'~SHENZHEN POST':'~MERIDIAN',0,4.098,.369,3.823,.289,0,.026)
   for(let j of two){
    k.box(iron,j*1.144,2.033,.245,.901,.926,.123)
    k.ring(w?signal:chalk,j*1.144,2.033,.329,.827)
    k.label(w?signal:chalk,j===1?'4':'0',j*1.144,2.041,.367,.324,.426)
   }
   loadingLights(k,w,side<0)
  }else{
   if(court)entry(k,w,0,'TOYS')
   else duct(k,w,0,2.356,.111,.871,true)
   reflector(k,w,0,3.81,.82,side<0&&w,.776)
  }
 }else{
  k.box(frame,0,2.366,.088,3.511,4.623,.214)
  k.box(iron,0,4.821,.091,3.933,.158,.777)
  if(!w)k.round(frost,0,4.943,.153,3.906,.134,.787)
  k.round(tar,0,2.938,.219,2.302,2.877,.217)
  k.box(w?sliver:wallDim,0,2.861,.337,2.169,2.653,.083)
  for(let j=-4;j<=4;j++)k.box(w?steel:iron,0,2.811+j*.276,.412,2.252,.047,.248,.422)
  for(let i of two)k.box(iron,i*.511,2.859,.561,.067,2.799,.117)
  k.ring(iron,0,2.849,.652,1.828)
  k.ring(iron,0,2.849,.911,1.809)
  for(let j=0;j<8;j++){
   const a=j*tau/8
   k.box(iron,.849*Math.sin(a),2.849+.849*Math.cos(a),.795,.049,.087,.328,0,0,-a)
   k.box(iron,0,2.849,.929,.014,1.751,.012,0,0,a*.5)
  }
  for(let j=1;j<6;j++)k.ring(iron,0,2.849,.929,.311*j)
  enamel(k,w,'POST    04',0,.96,.239,1.439)
  const tint=w?0xff6118:0xff9136
  k.glow(0,2.736,.634,tint,3.914,.583)
  k.lamp(0,2.874,.941,tint,w?3.711:2.794,3.974,.097)
  const hot=k.lamp(0,2.849,-1.311,tint,w?108.347:93.624,11.861,.011)
  hot.exterior=true;hot.beam={dir:new T.Vector3(-1,0,0),width:.441,span:9.69,gain:w?.371:.337,rotor:true}
  k.vent(.519,.131,1.089,3.473,.362,.357,w?0xff6a1e:0xffad79,32,.968,.249)
  k.vent(-.842,1.497,.889,2.216,.247,.442,w?0xb95620:0xb79b73,27,1.136,.226)
 }
}
function loadingLights(k,w,cold){
 const color=w?(cold?0x4dcced:0xff5316):cold?0xa2dcff:0xff9231
 for(const i of two){
  const x=i*2.01
  prop(k,'cage',x,3.371,.373,.467,0,{gain:1.53,glow:color,lux:3.344})
  k.glow(x,3.604,.58,color,2.783,.731)
  k.lamp(x,3.512,.782,color,8.297,5.834,.046)
 }
 k.vent(1.508,.02,.517,3.162,.411,.717,color,31,1.775,.279)
}


function ventilator(city){
 const blade=new T.Shape()
 blade.moveTo(.06,-.031)
 blade.bezierCurveTo(.311,-.016,.526,.042,.782,.184)
 blade.quadraticCurveTo(.831,.243,.704,.419)
 blade.bezierCurveTo(.583,.357,.212,.143,.081,.076)
 blade.closePath()
 const foil=new T.ExtrudeGeometry(blade,{depth:.019,bevelEnabled:true,bevelThickness:.006,bevelSize:.008,bevelSegments:1,curveSegments:6})
 const turn=(game,rotor)=>{
  rotor.position.set(22.216,2.849,3)
  rotor.rotation.set(0,-half,rotorAngle(game.age,city.w),'YXZ')
 }
 const rotor=city.cell(22.216,3,.41,.97,k=>{
  k.pole(graphite,0,0,0,.323,.179,.323,half)
  k.pole(iron,0,0,.114,.187,.069,.187,half)
  for(let i=0;i<7;i++){
   const angle=tau*i/7
   k.piece(foil,city.w?tank:green,0,0,-.01,1,1,1,0,0,angle)
   k.ball(iron,Math.cos(angle)*.121,Math.sin(angle)*.121,.096,.036,.036,.039)
  }
 },{tick:turn,range:26,shadow:false})
 rotor.userData.borne=true
}
function spanWires(k,w,side,z,width,shed=false){
 const elevated=z< -10?w?3.631:1.874:0
 k.local(side*17.24,elevated,z,half)
 for(let i=0;i<4;i++){
  const a=(i-2)*.171
  strand(k,-width/2-.019,5.376+a,1.97+a,width/2+.017,5.744-a,2.269-a,1.209+i*.336,.231,!w&&i===2,w,.019)
 }
 for(let i of two)k.pole(iron,i*width*.482,5.176,1.943,.107,2.316,.107)
 const toward=side>.5?1:-1
 k.local(side*(shed?20.203:14.499),elevated,z,half)
 const drop=shed?.951:1.327,skew=shed?-.157:1.21*toward
 strand(k,-width*.51,5.217,skew,width*.51,5.217,-skew,drop,.341,false,w,.032)
 k.pole(iron,0,4.955-drop,0,.039,.618,.039)
 reflector(k,w,0,4.508-drop,0,shed?!w:side<0,.911,true)
}

// All three passages have the same dimensions as the physics world. The
// end of the centre passage is a ventilation plant. Its north wall is the
// back of the post office, with an open wicket only in the second reality.
export function lanes(city){
 const w=city.w
 ventilator(city)
 for(const {id,z,side,depth} of rooms)for(const sign of two){
  const end=z+depth*sign/2
  city.cell(19*side,end,7.97,1.483,(k,f,r)=>{
   k.local(19.13*side,0,end,sign===1?0:Math.PI)
   wall(k,w,r,side,sign,id)
  },{range:26.8})
 }
 for(const [z,side,width,id] of [[3,1,4,'shed'],[-14.73,1,7.39,'postal'],[-15.23,-1,6.418,'clock'],[18.302,1,2.627,'cafe'],[18.333,-1,2.572,'toys'],[.952,-1,1.91,'watches']]){
  const shed=id==='shed'
  city.cell(19*side,z,7.761,width*.5,(k,f,r)=>{
   back(k,w,r,side*(shed?22.99:26.043),z,side,width,id)
   if(width>3.86)spanWires(k,w,side,z,width,shed)
   if(id==='watches'){
    k.local(-17.461,0,.953,-half)
    k.box(w?steel:green,0,3.329,0,1.936,.481,.129)
    k.label(w?arctic:pearl,'~WEST  YARD',0,3.329,.096,1.649,.178)
    pendant(k,0,3.023,.042,.978,w)
    k.lamp(0,2.919,.443,w?0x6ddbff:0xff8c39,6.779,5.718,.041)
    k.vent(0,1.28,-.359,1.996,.217,.354,w?0x538a87:0xe89456,23)
   }
   for(const [role,x,depth,turn,wd,h,d] of streetFurniture){
    if(side*x<=0||Math.abs(depth-z)>width/2+.002)continue
    k.local(x,0,depth,turn*half)
    clutter(k,w,r,role,wd,h,d)
   }
  },{range:22.947})
 }
}
