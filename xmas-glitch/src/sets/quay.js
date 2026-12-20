import * as T from 'three'
import {quay as q,step,highWater,ropeEnds} from '../adventure/quay.js'
import {two,tau,half,shapes,material,light,cream,stone,slate,basalt,brick,coal,green,steel,graphite,rust,grille,wine,berry,walnut,oak,ebony,tar,white,navy,gold,frost,copper,iron,glass,fire,filament,pearl,arctic,scarlet,signal,strand} from './finishes.js'
import {vault,bell} from './masonry.js'
import {drift} from './paving.js'

const bronze=material(8,0xf3b06a,1.94,.791)
const wormwood=material(13,0xac8365,1.24,.472),tear=material(3,0x866053,1.269,.54)
const rope=material(10,0xbda789,.413,.146),silt=material(14,0x836352,1.797,.312)
const ink=material(8,0x12222a,1.144,.581),patina=material(8,0x4c685e,.94,.491)
const carmine=material(8,0x8a1d14,.945,.446),washed=material(4,0xe2cfac,1.576,.47)
const honey=light(0xffba5f,2.69),teal=light(0x53eaff,2.916)
const goldDust=0xff9841,iceLight=0x60ccff
const warm=0xffbb72,hot=0xff400c

// Each light has a thick globe and an iron guard. The two hoops pick up
// a bright line at grazing angles, even when the lamp itself is occluded.
export function cage(k,w,x,y,z,r=1,on=1){
 const hue=w?iceLight:goldDust
 const rim=w?graphite:patina
 k.pole(rim,x,y-.179*r,z,.293*r,.062*r,.293*r)
 k.ball(w?teal:honey,x,y,z,.191*r,.323*r,.191*r)
 k.pole(iron,x,y+.158*r,z,.213*r,.047*r,.213*r)
 k.piece(shapes.taper,rim,x,y+.192*r,z,.276*r,.118*r,.276*r)
 for(const a of [-1,1]){
  k.ring(iron,x,y+.076*r*a,z,.236*r,half)
  k.line(rim,x+.109*a*r,y-.16*r,z,x+.109*a*r,y+.16*r,z,.018*r)
  k.line(rim,x,y-.16*r,z+.109*a*r,x,y+.16*r,z+.109*a*r,.018*r)
 }
 if(!w)k.ball(frost,x,y+.238*r,z,.22*r,.081*r,.226*r)
 k.glow(x,y,z,hue,1.719*r,1.041)
 if(on)k.lamp(x,y+.038,z,hue,on*3.174*r,5.43*r,.073)
}
function cleat(k,x,y,z,w){
 const a=w?graphite:patina
 k.round(a,x,y+.031,z,.393,.062,.28)
 for(const i of two){
  k.pole(iron,x+.085*i,y+.154,z,.127,.219,.133)
  k.pole(w?rust:bronze,x+.085*i,y+.259,z,.166,.048,.166)
  k.pole(steel,x+.149*i,y+.068,z-.082,.034,.019,.034)
 }
 k.rod(a,x-.24,y+.217,z,x+.24,y+.217,z,.058,.122)
 for(let j=0;j<3;j++)k.piece(shapes.torus,w?steel:rope,x,y+.11+.03*j,z,.386,.193,.38,half,0,j*.039)
}

function steps(k,r,w){
 const x=q.entry,z=q.start,d=highWater-z
 const surface=w?graphite:stone
 k.box(w?basalt:silt,x,-2.67,z-.226,q.width+.12,5.246,.48)
 for(let j=0;j<q.risers;j++){
  const [s,y]=step(j)
  k.box(w?graphite:slate,x,(y-4)*.5,s,q.width+.041,y+3.986,q.run)
  k.round(surface,x,y-.026,s+.012,q.width+.038,.051,q.run+.033)
  k.rod(w?steel:bronze,x-.951,y+.002,s+.121,x+.928,y+.002,s+.121,.009,.036)
  for(let a of two){
   const h=x+a*q.width*.5
   k.box(w?ink:basalt,h,(y-3.691)*.5,s,.226,4.24+y,q.run+.011)
   k.box(surface,h,y+.263,s,.311,.072,q.run+.015)
   k.rod(iron,h,y+.291,s,h,y+1.173,s,.028)
   if(j%3===0){
    k.pole(iron,h,y+.641,s,.067,1.201,.067)
    k.pole(w?steel:bronze,h,y+.879,s,.087,.065,.087)
   }
   if(j%4===2){
    k.box(ink,h-a*.117,y+.138,s,.021,.137,.233)
    k.box(w?arctic:pearl,h-a*.132,y+.146,s,.019,.069,.169)
    k.glow(h-a*.157,y+.146,s,w?iceLight:warm,.591,.411)
    k.lamp(h-a*.211,y+.164,s,w?iceLight:warm,.402,1.89)
   }
   if(!w&&r()>.349)drift(k,r,h-a*.137,y,s,.241+r()*.196,.074+r()*.046,.31)
  }
 }
 for(const a of two){
  const h=x+a*q.width*.5
  for(const u of [.788,1.14,1.203])k.line(u>1.18?copper:iron,h,u,z-.11,h,u+q.landing,highWater-.026,u>1.18?.072:.044)
  k.box(surface,h,.611,z,.359,1.222,.462)
  k.round(w?graphite:patina,h,1.179,z,.44,.186,.496)
  cage(k,w,h,1.581,z,1.371)
  k.line(iron,h,.851,z+.227,h,2.98,z+.227,.099)
  k.pole(copper,h,2.882,z+.227,.173,.291,.173)
 }
 k.within(x,2.677,z+.154,Math.PI,()=>{
  k.round(ink,0,0,0,3.174,.54,.169)
  for(const s of two)k.box(w?rust:bronze,0,.221*s,.084,3.121,.019,.013)
  k.label(w?signal:pearl,w?'PIER  04':'SHEKOU  FERRY',0,-.115,.095,2.084,.113)
  if(!w)k.box(frost,0,.291,0,3.23,.08,.231)
  k.glow(.364,0,.121,w?hot:warm,2.041,.371)
 })
}
function ropes(k,w,x0,x1,z,h=q.landing,deep=false){
 const N=Math.max(1,Math.ceil((x1-x0)/2.677))
 const dx=(x1-x0)/N
 for(let i=0;i<=N;i++){
  const x=x0+i*dx,y=h+(i%2?.957:1.036)
  const post=w?ink:deep?ebony:patina
  k.pole(post,x,(y-3.97)*.5,z,deep?.257:.117,y+3.97,deep?.261:.117)
  k.pole(w?steel:iron,x,y-.102,z,deep?.268:.129,.148,deep?.268:.129)
  for(let d of [0,.039])k.pole(w?rust:bronze,x,y-d,z,deep?.284:.141,.024,deep?.284:.141)
  if(!w)k.ball(frost,x,y+.027,z,deep?.291:.149,deep?.098:.057,deep?.279:.167)
  if(i===0)continue
  for(const d of [.11,.595]){
   const start=h+((i-1)%2?.957:1.036)
   let last=[x-dx,start-d,z]
   for(let m=1;m<=10;m++){
    const t=m*.1
    const next=[x-dx*(1-t),start+(y-start)*t-d-.753*t*(1-t),z+.042*Math.sin(t*Math.PI)]
    k.line(w?steel:rope,...last,...next,d<.2?.047:.031)
    last=next
   }
  }
 }
}
function landing(k,r,w){
 const h=q.landing,mid=(highWater+q.end)/2,span=q.end-highWater
 const count=91,dx=q.extent*2/count
 for(let j=0;j<count;j++){
  const x=-q.extent+dx*(j+.5)
  const shade=w?(j%4?graphite:steel):[wormwood,tear,ebony,wormwood,walnut][Math.floor(r()*5)]
  k.box(shade,x,h-.068-r()*.011,mid,dx-.009,.142,span+r()*.107)
  for(const s of two)k.box(iron,x+s*.071,h,mid+s*1.248,.03,.012,.03)
  if(!w&&j%3===2&&Math.abs(x-q.entry)>2)drift(k,r,x,h,highWater+.178,.474+r()*.981,r()*.171+.073,.628+r()*.183)
 }
 for(let sign of two){
  k.box(w?graphite:ebony,0,h-.236,mid+sign*span*.47,q.extent*2,.271,.215)
  k.within(sign*(q.extent-.036),0,mid,half,()=>ropes(k,w,-span/2,span/2,0,h,true))
  const a=sign<0?[-q.extent,q.entry-q.width*.5]:[q.entry+q.width*.5,q.extent]
  ropes(k,w,...a,highWater+.044,h,true)
 }
 for(const [a,b]of ropeEnds)ropes(k,w,a,b,q.end-.029,h,true)
 for(let j=-5;j<=5;j++){
  const x=j*2.144
  k.pole(w?iron:ebony,x,-3.119,mid,.279,2.183,.307)
  k.box(w?graphite:ebony,x,h-.412,mid,.312,.397,span+.215)
  if(j===2||j===-1)continue
  k.line(iron,x,h-.418,q.end-.134,x-.783,h-1.371,q.end-.134,.127)
 }
 for(const x of [-9.44,-3.483,.611,5.842,10.731]){
  cleat(k,x,h,q.end-.299,w)
  if(Math.abs(x)>9||x>.5)cage(k,w,x,h+.235,highWater+.355,1.087,.866)
 }
 for(const s of two){
  const x=q.gang+s*q.gap*.5
  k.line(w?iron:bronze,x,-.934,33.067,x,-.743,34.468,.047)
  for(let j=0;j<6;j++){
   const z=33.067+j*.28
   k.line(iron,x,h,z,x,-.913+j*.037,z,.048)
  }
 }
 for(let j=0;j<9;j++)k.box(w?steel:oak,q.gang,-2.041+j*.035,33.076+j*.171,q.gap,.149,.169,-.19)
 for(const x of [7.973,9.085]){
  k.round(w?iron:tear,x,h+.539,31.95,1.047,1.084,1.192)
  for(let j of two){
   k.box(w?steel:iron,x+j*.336,h+.551,31.95,.061,1.116,1.221)
   k.box(w?steel:iron,x,h+.551+j*.408,31.95,1.068,.043,1.22)
  }
  k.rod(w?rust:walnut,x-.503,h+.117,31.334,x+.502,h+.963,31.334,.117,.036)
  if(!w)drift(k,r,x,h+1.086,31.95,1.153,.088,1.238)
 }
 if(!w)strand(k,-11.16,1.471,30.27,q.entry-q.width*.5,2.982,26.27,.987,.347,true)
}

const lime=material(6,0x97867a,1.73,.472),pierBrick=material(2,0xa26e58,1.426,.364)
const darkOak=material(3,0x462921,2.104,.354),gate=material(8,0x2f4249,1.336,.462)
const sepia=light(0xf58a2a,.892),electric=light(0xe33916,.973)
function archBlock(){
 const s=new T.Shape()
 s.moveTo(-3.319,0)
 s.lineTo(-2.771,0)
 s.bezierCurveTo(-2.771,1.17,-1.951,1.943,0,1.943)
 s.bezierCurveTo(1.951,1.943,2.771,1.17,2.771,0)
 s.lineTo(3.319,0);s.lineTo(3.319,2.623);s.lineTo(-3.319,2.623);s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:13})
 g.translate(0,0,-.5)
 return g
}
const span=archBlock()
const quayWidth=6.634
function boathouse(k,f,r,w,j){
 const x=j*quayWidth
 k.local(x,-1.328,43.024,Math.PI)
 const working=j===0||j===-2||j===3||j===-4
 const warmWindow=w?(j===0?arctic:electric):working?honey:sepia
 const glint=w?(j===0?iceLight:hot):goldDust
 const weathered=w?gate:pierBrick,face=w?rust:lime
 k.box(weathered,0,2.607,-1.384,quayWidth,.821,3.82)
 k.piece(span,weathered,0,0,-1.322,1,1,3.566)
 k.piece(vault,face,0,0,.49,5.891,2.051,.226)
 for(let i=-9;i<=9;i++){
  const a=i*.16
  k.box(i===0?(w?graphite:stone):face,2.945*Math.sin(a),2.11*Math.cos(a),.559,i? .319+.071*Math.cos(a):.459,i?.27:.581,.233,0,0,-a)
  if(w&&i%3!==1)k.box(warmWindow,2.745*Math.sin(a),1.923*Math.cos(a),.618,.239,.03,.057,0,0,-a)
  if(!w&&i%2===0)k.glow(2.714*Math.sin(a),1.887*Math.cos(a),.588,0xffbc61,.779,.693)
 }
 for(const a of two){
  k.box(weathered,a*3.068,-1.171,-1.333,.556,2.401,3.581)
  k.box(face,a*3.048,.031,-1.312,.574,.279,3.991)
  k.pole(w?graphite:silt,a*3.302,-.819,.177,.697,2.324,.672)
  k.pole(face,a*3.302,.276,.186,.827,.191,.794)
  k.box(ink,a*2.357,-.297,-1.775,.201,2.807,2.2)
  k.box(iron,a*1.961,-.152,-2.473,.101,2.431,1.677)
 }
 // Inside each vault the front pier, shutter, glazing and lantern are at
 // separate depths. The awake workshops spill their colour onto the water.
 k.box(ink,0,-.452,-3.011,5.61,4.541,.174)
 k.box(w?basalt:slate,0,-1.703,-2.472,5.664,1.076,1.497)
 if(working){
  k.box(warmWindow,0,.412,-2.856,4.422,1.64,.114)
  k.box(w?arctic:pearl,0,1.19,-2.789,4.363,.043,.093)
  for(let i=-5;i<=5;i++)k.box(darkOak,i*.431,.352,-2.714,i%2?.094:.037,1.907,.105)
  for(let i=0;i<3;i++)k.box(iron,0,-.211+i*.527,-2.721,4.31,.056,.123)
  for(let i=0;i<11;i++){
   const h=.391+r()*1.103
   k.box(i%2?darkOak:ink,4*r()-2,h*.5-1.172,-2.071,.195+r()*.559,h,.761,r()*.051,r()*.341)
  }
  k.lamp(.19,.543,-1.416,glint,13.641,7.409,.049)
  k.glow(0,.77,-1.5,glint,5.434,1.416)
  if(Math.abs(j)<=2)k.vent(.813,-1.59,-.957,2.13,.239,.263,w?0x49555f:0x7a6957,49,.419,.293)
 }else{
  const tint=w?graphite:Math.abs(j)%2?green:walnut
  for(let a=0;a<16;a++)k.box(tint,(a-7.5)*.298,-.157,-2.383,.289,2.392,.214)
  for(let i of two){
   k.rod(iron,0,.692,-2.211,i*2.251,-.986,-2.211,.109,.107)
   k.box(ink,i*1.067,.334,-2.192,1.32,.684,.072)
   for(let a of two)k.box(w?electric:j===1?sepia:patina,i*1.067+.288*a,.334,-2.127,.509,.562,.077)
   k.box(iron,0,i*.946,-2.202,4.732,.093,.104)
  }
 }
 const p=(j%2?1:-1)*3.246
 if(j%2){
  for(let s of two){
   k.line(iron,s*3.281,.25,.864,s*3.281,.25,1.374,.091)
   cage(k,w,s*3.281,.382,1.343,1.261,.776)
  }
 }
 k.box(face,0,3.057,-.994,quayWidth,.249,3.637)
 k.box(w?steel:basalt,0,2.808,.631,quayWidth,.137,.232)
 if(!w)k.box(frost,0,3.197,.446,quayWidth,.091,.732)
 for(let s of two)k.box(w?rust:iron,0,3.66+.321*s,.441,quayWidth,.069,.061)
 for(let n=-8;n<=8;n++)k.box(iron,n*quayWidth/17,3.612,.432,.029,.894,.058)
 if(j%2){
  k.line(w?steel:iron,p,3.116,.44,p,5.963,.44,.132)
  k.line(w?steel:iron,p,5.912,.44,p,5.733,1.691,.121)
  k.ball(w?signal:honey,p,5.608,1.649,.481,.222,.466)
  k.piece(shapes.taper,graphite,p,5.771,1.664,.659,.216,.667)
  k.glow(p,5.487,1.611,glint,3.591,1.296)
  k.lamp(p,5.391,1.629,glint,8.349,9.715)
 }
 if(!w){
  strand(k,-3.324,3.671,.736,3.324,3.671,.736,.639,.348)
  if(j%2===0)f.wreath(0,2.751,.839,.824)
 }else{
  k.box(j%2?arctic:signal,0,3.064,.948,quayWidth-.13,.083,.078)
  for(let i=0;i<4;i++)k.box(ink,(i-1.5)*1.53,3.041,.939,.371,.187,.163)
 }
}
export function quay(city){
 const w=city.w
 city.cell(q.entry,28.1,2.6,2.92,(k,f,r)=>steps(k,r,w),{range:44})
 city.cell(0,31.991,12,2.73,(k,f,r)=>landing(k,r,w),{range:42})
 for(let j=-2;j<=2;j++)city.cell(j*quayWidth*3,44.45,10.08,4.256,(k,f,r)=>{
  for(let i=-1;i<=1;i++)boathouse(k,f,r,w,j*3+i)
 },{range:57,shadow:false})
}
