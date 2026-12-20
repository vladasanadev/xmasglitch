import {Kit} from '../world/kit.js'
import {prop} from '../world/forms.js'
import {random} from '../adventure/math.js'
import {drift} from './paving.js'
import {drape,smallRoom} from './lodgings.js'
import {two,half,shapes,material,choose,light,paint,pearl,white,navy,green,steel,iron,graphite,stone,cream,tar,walnut,copper,gold,brass,wine,ebony,oak,glowing,arctic} from './finishes.js'

const leather=material(10,0x73372d,1.18,.46)
const lining=material(4,0xbaa075,.73,.181)
const felt=material(4,0x214347,.681,.227)
const rose=material(4,0x783229,.596,.21)
const marble=material(6,0xbfb5a3,.857,.417)
const parchment=material(4,0xeee0bc,.76,.146)
const mint=paint(0x769786,.47)
const amber=light(0xffb56a,4.33),reading=light(0xffbe61,2.44)
const lacquer=paint(0x222628,.26)
const wall=material(4,0xcdb287,1.897,.18)
const putty=material(4,0x739995,1.46,.16)
const shutter=material(8,0x363331,1.369,.547)
const milk=light(0xffd393,1.31)

function teaRoom(k,r,width,id){
 k.box(wall,0,1.836,-2.904,width,3.671,.127)
 k.box(oak,0,.047,-1.507,width,.087,3.098)
 k.box(ebony,0,.66,-2.738,width,1.32,.221)
 for(let i=-5;i<=5;i++)k.box(walnut,i*width/11,.604,-2.607,width/11-.034,1.147,.046)
 k.box(oak,0,1.28,-2.64,width,.094,.134)
 k.box(copper,0,1.317,-2.586,width,.024,.042)
 const hue=choose(r,[felt,rose,lining])
 for(const s of two){
  k.box(wall,s*(width*.5-.064),1.766,-1.473,.119,3.601,2.961)
  k.box(walnut,s*width*.437,.688,-1.537,.207,1.34,2.4)
  const x=s*(1.023+r()*.043)
  k.piece(drape,hue,x,1.54,-.375,.492+r()*.479,3.04,.147)
  k.box(ebony,s*.841,1.983,-2.724,1.011,.882,.146)
  k.box(gold,s*.841,1.983,-2.648,.952,.804,.021)
  k.box(putty,s*.841,1.983,-2.628,.869,.712,.023)
 }
 k.box(ebony,0,3.321,-1.433,width,.159,3.053)
 k.box(leather,0,.753,-2.232,2.943,.60,.258,-.087)
 k.box(walnut,0,.302,-1.938,2.93,.391,.74)
 k.round(leather,0,.558,-1.993,2.934,.217,.684)
 for(let j=-9;j<=9;j++)k.box(rose,j*.149,.876,-2.092,.136,.456,.082,-.089)
 const t=.214*(id%2?1:-1)
 k.pole(lacquer,t,.142,-1.372,.752,.121,.752)
 k.pole(gold,t,.491,-1.372,.098,.734,.098)
 k.pole(oak,t,.804,-1.372,1.266,.091,1.266)
 k.pole(marble,t,.857,-1.372,1.283,.059,1.283)
 for(const s of two){
  const x=t+.383*s
  k.pole(white,x,.898,-1.178,.271,.025,.271)
  k.piece(shapes.taper,white,x,.988,-1.178,.141,.148,.141,Math.PI)
  k.pole(lacquer,x,1.052,-1.178,.119,.025,.119)
  k.ring(white,x+.076*s,.98,-1.178,.098)
  k.pole(gold,x,1.063,-1.178,.14,.007,.14)
  k.box(copper,x,.906,-1.009,.23,.009,.022,0,.286*s)
 }
 const b=t+.044
 k.pole(lacquer,b,.913,-1.673,.244,.065,.244)
 k.pole(gold,b,1.156,-1.673,.034,.486,.034)
 k.pole(copper,b,1.384,-1.673,.104,.064,.104)
 k.piece(shapes.taper,milk,b,1.421,-1.673,.312,.287,.312)
 k.glow(b,1.372,-1.456,0xffaf52,1.554,.907)
 k.lamp(b,1.324,-1.505,0xff9c46,15.576,3.71).air=null
 k.lamp(-.319,2.469,-1.424,0xffb261,36.127,5.04).air=null
 k.pole(ebony,-.27,2.78,-1.931,.033,1.043,.033)
 k.pole(copper,-.27,2.31,-1.931,.33,.081,.33)
 k.piece(shapes.taper,amber,-.27,2.199,-1.931,.539,.251,.536)
 k.pole(copper,-.27,2.068,-1.931,.554,.032,.554)
 k.pole(amber,-.27,2.04,-1.931,.316,.059,.316)
 if(id%2===0)prop(k,'radio',-.57,.647,-.357,.457,.178,{gain:1.44})
 else prop(k,'mantel',.389,.644,-.37,.524,-.066,{gain:1.58})
}
function exchange(k,r,width,w){
 const body=w?graphite:walnut,edge=w?steel:oak
 const s=w?shutter:putty
 k.box(body,0,.052,-1.469,width,.122,2.946)
 k.box(s,0,3.44,-1.469,width,.156,3.009)
 k.box(s,0,1.718,-2.931,width,3.462,.136)
 for(const j of two)k.box(s,j*(width*.5-.057),1.718,-1.488,.135,3.462,2.977)
 k.box(body,0,1.301,-2.622,width,2.521,.516)
 for(let i=0;i<5;i++)for(let j=-3;j<=3;j++){
  const x=j*.439,y=.406+i*.429
  k.box(choose(r,w?[tar,iron,graphite]:[oak,walnut,ebony]),x,y,-2.297,.414,.394,.163)
  k.box(w?steel:copper,x,y+.051,-2.197,.162,.057,.065)
  if(r()>.653)k.box(w?arctic:parchment,x,y-.053,-2.206,.139,.046,.007)
 }
 k.box(body,.024,.507,-1.158,2.327,1.01,.791)
 k.box(edge,.024,1.018,-1.158,2.436,.099,.862)
 for(const s of two){
  for(let j=0;j<9;j++){
   k.box(choose(r,[parchment,lining,cream]),s*.806,1.078+j*.033,-1.045,.356,.033,.371,0,r()*.298)
  }
 }
 const n=choose(r,[-.533,.496,.118])
 k.box(w?iron:green,n,2.864,-1.48,1.353,.157,.383)
 k.box(w?arctic:reading,n,2.764,-1.47,1.193,.049,.346)
 k.lamp(n,2.63,-1.438,w?0x86cbf8:0xffbf75,w?20.4:37.4,4.512).air=null
 if(w){
  k.box(iron,0,1.459,-1.563,.863,.721,.542)
  k.box(arctic,0,1.459,-1.273,.782,.568,.038)
  k.lamp(0,1.292,-1.087,0x47d9ff,6.324,2.861).air=null
 }else{
  prop(k,'rotary',.167,1.062,-1.127,.281,.312,{gain:1.471})
  k.pole(ebony,-.375,1.118,-1.16,.225,.066,.226)
  k.pole(copper,-.375,1.406,-1.16,.031,.542,.031)
  k.round(green,-.375,1.682,-1.086,.441,.188,.303,-.238)
  k.box(pearl,-.375,1.604,-1.067,.391,.042,.247,-.313)
  k.lamp(-.38,1.525,-1.169,0xffbb58,4.41,2.03).air=null
 }
 const slats=w?Math.floor(5+r()*12):Math.floor(1+r()*6)
 for(let i=0;i<slats;i++)k.box(w?iron:mint,0,2.921-i*.094,-.287,1.798,.034,.101,.68)
 for(let sign of two)k.box(w?iron:lining,.655*sign,2.971-slats*.047,-.253,.009,.157+.094*slats,.007)
}

function frame(k,r,x,y,z,w){
 const trim=w?steel:stone,sash=w?iron:ebony
 for(const sign of two){
  k.box(trim,x+sign*.981,y,z-.063,.212,2.613,.571)
  k.box(sash,x+sign*.853,y,z-.183,.098,2.413,.138)
  k.box(sash,x,y+sign*1.164,z-.177,1.791,.072,.132)
  k.box(w?shutter:walnut,x+sign*.911,y,z+.033,.079,2.441,.153)
  k.box(w?steel:stone,x+sign*1.157,y,z+.022,.125,2.762,.233)
  k.box(w?graphite:marble,x+sign*.967,y+1.247,z+.082,.314,.214,.511)
  k.box(w?iron:copper,x+sign*.872,y,z+.062,.034,2.347,.167)
 }
 k.pane(x,y,z-.128,1.712,2.361)
 k.box(sash,x,y,z-.094,.072,2.377,.144)
 k.box(sash,x,y+.408,z-.074,1.791,.081,.179)
 k.box(w?steel:copper,x,y+.498,z-.061,1.791,.027,.186)
 for(let j=-1;j<=1;j+=2)k.box(sash,x+.401*j,y+.813,z-.117,.038,.736,.101)
 k.box(trim,x,y-1.216,z+.028,2.343,.194,.789)
 k.box(w?iron:stone,x,y-1.364,z+.047,2.194,.117,.511)
 k.box(trim,x,y+1.283,z-.005,2.362,.223,.722)
 k.box(w?shutter:marble,x,y+1.457,z+.094,2.545,.166,.749)
 if(!w){
  drift(k,r,x,y-1.126,z+.254,.356,.127,2.266,half)
  for(let sign of two){
   k.box(ebony,x+sign*1.326,y,z+.171,.332,2.348,.123,0,sign*.296)
   for(let i=0;i<12;i++)k.box(green,x+sign*1.332,y-1.038+i*.188,z+.209,.31,.171,.083,-.37,sign*.296)
   for(let i of two)k.box(iron,x+sign*1.36,y+i*.814,z+.287,.362,.057,.061,0,sign*.296)
  }
 }else{
  for(let sign of two)k.box(iron,x+sign*.422,y,z-.079,.026,2.31,.092)
  k.box(shutter,x,y+1.532,z+.343,1.929,.237,.431)
  if(r()<.47)k.box(glowing,x-.624,y+1.538,z+.57,.361,.057,.022)
 }
}

// The front two windows of each wing face the player. The remaining
// ground floor is concealed by the two hotels. Upstairs, the shutters
// reveal small rooms with a real three-metre sightline.
export function stationWindows(k,o,w,width,base){
 const r=random(w*7293+4219+o.side*337)
 const furniture=new Kit(k.parent,k.mat,k.field,k.glints,false)
 furniture.inShop=true
 furniture.position.copy(k.position)
 furniture.heading.copy(k.heading)
 const z=o.d*.5
 k.box(base,0,o.h*.5,-z+.213,o.w,o.h,.426)
 const depth=.36
 for(let j=0;j<6;j++){
  const x=(j-2.5)*width
  const index=o.side>0?j:5-j
  const visible=index<2
  for(let level=0;level<3;level++){
   const bottom=level*3.995
   const h=level===2?o.h-bottom:3.995
   const y=bottom+1.79
   if(!visible&&level<2){
    k.box(base,x,bottom+h*.5,z-.181,width,h,.366)
    continue
   }
   k.box(base,x,bottom+.29,z-depth*.5,width,.58,depth)
   k.box(base,x,bottom+1.5+h*.5,z-depth*.5,width,h-3,depth)
   const side=(width-1.757)*.5
   for(const s of two)k.box(base,x+s*(side+1.757)*.5,bottom+1.79,z-depth*.5,side,2.426,depth)
   frame(k,r,x,y,z,w)
   furniture.within(x,bottom,z-.029,0,()=>{
    if(level===0){
     if(w||o.side>0&&index===1)exchange(furniture,r,width,w)
     else teaRoom(furniture,r,width,index+(o.side>0?3:0))
    }else if(level===1&&index===1)exchange(furniture,r,width,w)
    else smallRoom(furniture,r,width,3.995,1.79,1.757,2.398,w,r()>(w?.46:.29))
   })
  }
 }
 for(let side of two)k.box(base,side*(o.w*.5-.116),o.h*.5,0,.232,o.h,o.d)
 furniture.flush()
}
