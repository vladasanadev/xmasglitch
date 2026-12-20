import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {locomotion} from '../player/locomotion.js'
import {lettering} from '../world/type.js'
import {Kit} from '../world/kit.js'
import {Glints} from '../world/lighting.js'
import {stops} from '../adventure/lastpost.js'
import {TRACK,CLEARANCE,TERMINUS} from '../adventure/postline.js'
import {two,tau,half,paint,material,light,iron,graphite,grille,tar,steel,copper,brass,gold,frost,signal,pearl,arctic,glass,ebony,walnut,oak,navy,fire} from './finishes.js'
import {coachwork} from './coach.js'

const rim=material(-7,0xdd9c55,.4,.95),nickel=material(-7,0xc2bbaf,.2,.961)
const brassplate=material(-7,0xa97a46,.44,.869),pitch=material(-6,0x191815,.38,.769)
const lacquer=material(-8,0x9f210c,.773,.773),garnet=material(-8,0x5f1411,.887,.675)
const parchment=material(-8,0xe5cca4,.867,.645),moss=material(-6,0x17443a,.67,.77)
const crimson=material(11,0x872b18,.548,.17),parcel=material(4,0xc69f78,.693,.247)
const ghost=material(-9,0x304653,.797,.96),body=material(-8,0x263643,1.091,.923)
const white=light(0xffe8c6,6.23),ember=light(0xc13111,.647),dial=light(0xfbc479,.829)
const petrol=light(0x16b8cb,.67),gas=light(0x96e6ff,6.268)
const disc=new T.CylinderGeometry(.5,.5,1,32)
const jewel=new T.SphereGeometry(.5,22,16)
const mould=new T.TorusGeometry(.483,.017,8,42)

function part(city,root,make,shadow=false){
 const pivot=new T.Group(),lm=new Glints(pivot,city.field)
 const kit=new Kit(pivot,city.mat,city.field,lm,shadow)
 make(kit)
 kit.flush();lm.flush(city.bulbs)
 root.add(pivot)
 return pivot
}

// Worn rail heads sit in iron channels flush with the crown of the setts.
// The central cable and the messenger wire continue into both sorting halls.
function road(k,r,w){
 k.local(0,0,TRACK)
 for(const s of two){
  const z=s*.584
  k.box(graphite,0,.003,z,50.12,.019,.184)
  k.box(tar,0,.011,z-.053*s,50.12,.006,.049)
  k.box(iron,0,.015,z-.082*s,50.12,.018,.021)
  for(let i=-4;i<=4;i++){
   k.box(steel,i*5.52,.017,z,5.514,.031,.064)
   k.box(nickel,i*5.52,.034,z,5.515,.011,.053)
   for(let j=-4;j<=4;j++){
    const x=i*5.52+j*.614+.06*r()
    k.box(graphite,x,.006,z+.076*s,.135,.026,.161)
    k.pole(iron,x,.022,z+.119*s,.035,.029,.035)
    k.box(brassplate,x,.019,z+.05*s,.062,.034,.048)
   }
   k.box(iron,i*5.52+2.757,.019,z+.047*s,.383,.033,.044)
  }
  // A low island at each end. A brass edge, grip ribs and a toe light
  // let the rider see the platform from the far end of a dark street.
  for(const end of two){
   const x=end*TERMINUS
   k.box(graphite,x,.006,1.253*s,4.853,.032,.283)
   for(let j=-18;j<=18;j++){
    k.box(j%4?steel:rim,x+.13*j,.025,1.256*s,.084,.014,.153)
   }
   k.box(brassplate,x,.021,1.123*s,4.856,.022,.022)
   for(const sign of two)k.box(w?signal:pearl,x+2.33*sign,.029,1.252*s,.131,.018,.042)
  }
 }
 if(w){
  for(let j=-9;j<=9;j++){
   k.box(graphite,j*2.53,.004,0,.567,.021,.28)
   for(let i=-2;i<=2;i++)k.box((i===0||Math.abs(j)===8)?petrol:iron,j*2.53+.092*i,.018,0,.029,.01,.187,0,-.24)
  }
  return
 }
 k.line(brassplate,-25.293,4.46,0,25.293,4.46,0,.022)
 for(let i=-1;i<=1;i++){
  const x=16.84*i
  for(let j=0;j<10;j++){
   const at=a=>4.69+.41*((a-5)/5)**2
   const X=x+(j-5)*1.684
   k.line(tar,X,at(j),0,X+1.684,at(j+1),0,.021)
   k.line(iron,X,at(j),0,X,4.46,0,.013)
   k.box(iron,X,4.49,0,.085,.061,.041)
   if(j!==0)continue
   for(const s of two){
    k.line(tar,X,5.106,0,X,5.763,s*6.714,.016)
    k.line(iron,X,4.539,0,X,5.138,s*1.611,.014)
    for(let n=0;n<4;n++)k.pole(ebony,X,5.27+.011*n,(1.665+n*.071)*s,.114,.052,.114,half)
   }
  }
 }
}

const profile=(low,top,width,front,curve=.34)=>{
 const stations=[]
 for(const s of two){
  const strip=[[front-.636,width,low,top],[front-.282,width-.023,low,top],[front-.098,width-.116,low+.006,top-.009],[front-.026,width-.247,low+.012,top-.027],[front,width-.482,low+.028,top-.047]]
  for(const [x,...p]of(s<0?strip.reverse():strip))stations.push([x*s,...p])
 }
 return coachwork(stations,40,curve).rotateY(half)
}
const fascia=profile(2.664,2.99,.941,3.014,.256)
const crown=profile(2.923,3.175,.998,3.067,.71)
const rime=profile(3.109,3.247,.968,3.019,.82)
const skirt=profile(.414,.599,.917,3.014,.222)
const buffer=profile(.498,.591,.97,3.073,.371)

function wheelset(k){
 for(const s of two)k.within(0,0,.584*s,s>0?0:Math.PI,()=>{
  k.piece(disc,graphite,0,0,-.054,.574,.026,.574,half)
  k.piece(disc,iron,0,0,.007,.526,.097,.526,half)
  k.piece(disc,garnet,0,0,.063,.466,.041,.466,half)
  k.piece(disc,pitch,0,0,.089,.387,.019,.387,half)
  for(let j=0;j<10;j++){
   const a=j*tau/10
   k.rod(garnet,0,0,.1,.202*Math.cos(a),.202*Math.sin(a),.1,.032,.034)
  }
  k.piece(disc,nickel,0,0,.114,.156,.085,.156,half)
  k.piece(disc,rim,0,0,.16,.11,.014,.11,half)
 })
}
function bogies(k,city,root,actions){
 k.contact(0,0,0,7.987,2.779,1.532)
 for(const s of two){
  const x=1.756*s
  k.box(tar,x,.439,0,1.846,.203,.985)
  for(const side of two){
   const z=.807*side
   k.box(graphite,x,.37,z,1.748,.104,.118)
   k.round(iron,x,.326,z,.518,.273,.13)
   k.box(pitch,x,.224,z,.684,.085,.168)
   for(let i=0;i<5;i++)k.box(graphite,x,.253+i*.032,z*1.077,.433,.017,.044)
   for(const sign of two){
    k.contact(x+sign*.536,-.005,.588*side,.833,.426,1.248)
    k.rod(pitch,x+.316*sign,.387,z,x+.554*sign,.28,z,.088,.102)
    k.round(steel,x+sign*.536,.298,z,.224,.199,.157)
    k.pole(tar,x+sign*.536,.298,z*1.123,.144,.043,.144,half)
    k.pole(brassplate,x+sign*.536,.298,z*1.149,.097,.031,.097,half)
    for(let n=0;n<4;n++)k.pole(iron,x+sign*.739,.265+n*.043,z,.12,.032,.12)
   }
  }
  for(const d of two){
   const hub=part(city,root,wheelset)
   hub.position.set(x+.536*d,.301,0)
   actions.push(t=>{hub.rotation.z=-t.x/.262})
  }
 }
}

function folding(k,w,dir){
 const edge=w?steel:rim,sill=w?body:walnut
 for(const i of two){
  k.box(sill,i*.251,1.582,0,.083,2.069,.071)
  k.box(edge,i*.251,1.996,.041,.012,.863,.027)
 }
 for(const y of [.599,1.422,2.562])k.box(sill,0,y,0,.548,.094,.077)
 k.box(sill,0,.989,0,.445,.773,.046)
 k.pane(0,1.99,0,.47,1.07)
 for(const s of two){
  k.box(w?grille:ebony,0,.997,.026*s,.424,.707,.024)
  k.box(w?graphite:walnut,0,.997,.041*s,.38,.649,.02)
  k.box(edge,0,.613,.047*s,.497,.034,.012)
  for(let i=0;i<4;i++)k.box(sill,(i-1.5)*.089,.994,.053*s,.014,.633,.015)
  k.line(edge,-dir*.243,1.513,s*.058,-dir*.243,1.988,s*.058,.027)
  for(const h of [1.512,1.989])k.pole(edge,-dir*.243,h,s*.045,.049,.071,.049,half)
 }
 for(let n=-1;n<=1;n++)k.box(edge,.137*n,2.465,.017,.012,.131,.025)
 k.box(w?arctic:edge,0,2.396,.01,.427,.019,.039)
}

function sliding(city,root,actions,w){
 for(const side of two)for(const dir of two){
  const panel=part(city,root,k=>folding(k,w,dir))
  panel.rotation.y=side>0?0:Math.PI
  panel.position.z=.925*side
  actions.push(t=>{
   panel.position.x=dir*side*(.283+(side>0?t.door*.596:0))
   panel.position.z=side*(.912+.078*Math.min(1,t.door*6)*(side>0?1:0))
  })
 }
}

function sorting(k,r){
 // Oak slats, a velvet bench and tied parcels on the luggage shelves.
 for(let i=-7;i<=7;i++)k.box(i%3?walnut:oak,0,.593,i*.113,5.472,.047,.109)
 for(const s of two){
  k.within(1.432*s,0,-.588,0,()=>{
   k.round(walnut,0,.807,0,1.448,.452,.484)
   k.round(crimson,0,1.057,.038,1.463,.108,.522)
   k.round(crimson,0,1.367,-.196,1.467,.631,.105,-.054)
   for(let i=-3;i<=3;i++){
    k.pole(gold,i*.194,1.35,-.146,.025,.013,.025,half)
    k.box(ebony,i*.196,1.563,-.251,.172,.848,.028)
   }
   for(const a of two)k.line(rim,.721*a,1.093,.214,.721*a,2.574,.214,.037)
  })
  for(const d of two){
   const x=1.341*s,z=d*.639
   k.box(walnut,x,2.282,z,1.432,.042,.321)
   for(let j=0;j<7;j++){
    const t=(j-3)*.193
    k.box(ebony,x+t,2.404,z,.015,.219,.243)
   }
   for(let j=0;j<5;j++){
    const X=x+(j-2)*.243,h=.081+.119*r()
    k.within(X,2.3,z+.083-r()*.162,.111*r(),()=>{
     k.box(r()>.23?parcel:crimson,0,h/2,0,.229,h,.207)
     k.box(oak,0,h/2,0,.012,h+.008,.214)
     k.box(oak,0,h/2,0,.234,h+.009,.013)
    })
   }
   for(const a of two)k.line(rim,x+.687*a,2.227,z-.193*d,x+.687*a,2.676,z-.193*d,.022)
   k.line(rim,x-.703,2.321,z-.183*d,x+.703,2.321,z-.183*d,.022)
   k.line(ebony,x-.707,2.194,z-.187*d,x+.707,2.194,z-.187*d,.035)
   for(let i=-2;i<=2;i++){
    k.box(ebony,x+i*.262,2.119,z-.187*d,.039,.153,.017)
    k.ring(rim,x+i*.262,2.017,z-.187*d,.131)
   }
  }
  k.within(s*2.641,.61,0,s*half,()=>{
   k.round(walnut,0,.494,0,1.329,.954,.379)
   k.round(ebony,0,.946,-.011,1.423,.076,.454)
   k.pole(brassplate,-.432,1.039,0,.209,.137,.209)
   k.ring(rim,-.433,1.125,-.013,.233,half)
   k.line(graphite,.218,.929,0,.226,1.18,-.123,.044)
   k.ball(ebony,.226,1.184,-.124,.096,.096,.096)
   k.box(moss,.106,.84,-.218,.451,.114,.055)
  })
 }
 for(let j=-2;j<=2;j++){
  k.pole(brassplate,j*1.132,2.632,0,.284,.073,.284)
  k.piece(jewel,glass,j*1.132,2.581,0,.246,.123,.246)
  k.glow(j*1.132,2.531,0,0xffb249,1.757,.556)
 }
}

function sash(k,x,width,hue=parchment){
 for(const s of two){
  k.box(hue,x+s*width*.5,2.17,0,.073,1.08,.099)
  k.box(rim,x+s*(width*.5-.056),2.174,.025,.016,1.017,.031)
  k.box(walnut,x,2.163+.49*s,0,width,.056,.068)
  k.box(brassplate,x,2.131+.494*s,.038,width,.017,.034)
 }
 k.pane(x,2.161,0,width-.078,.936)
 k.box(ebony,x,2.447,.012,width-.051,.032,.051)
 for(let i=-1;i<=1;i++)k.box(rim,x+width*.193*i,2.546,.021,.016,.18,.024)
}

function bodySides(k){
 for(const j of two){
  const x=j*1.523
  k.box(garnet,x,1.118,0,1.933,1.112,.1)
  k.round(lacquer,x,1.128,.045,1.924,1.016,.048)
  for(const sign of two){
   k.box(rim,x+sign*.921,1.114,.072,.015,.807,.01)
   k.box(rim,x,1.114+sign*.405,.071,1.858,.016,.013)
  }
  for(let h=0;h<=10;h++){
   k.pole(brassplate,x+(h-5)*.178,.646,.052,.027,.039,.027,half)
   k.pole(brassplate,x+(h-5)*.178,1.558,.062,.022,.029,.022,half)
  }
  k.label(gold,'~SHENZHEN',x,1.212,.081,1.396,.207,0,.023)
  k.label(rim,'POST',x,.927,.079,.648,.129,0,.021)
  for(const sign of two){
   k.box(rim,x+sign*.618,.934,.081,.329,.012,.014)
   k.box(rim,x+sign*.414,.934,.081,.069,.069,.018,0,0,.785)
  }
  for(let n=-1;n<=1;n++)sash(k,x+n*.616,.616)
  k.box(parchment,x,1.64,.011,1.933,.09,.15)
  k.box(pitch,x,1.587,.055,1.967,.041,.11)
  k.box(ebony,x,2.645,0,1.958,.074,.119)
  k.box(parchment,x,2.784,.063,1.947,.24,.07)
  k.box(rim,x,2.683,.107,1.958,.029,.03)
  for(let n=-5;n<=5;n++){
   k.box(moss,x+n*.141,2.787,.105,.082,.142,.017,0,0,.786)
   k.ball(rim,x+n*.141,2.787,.113,.029,.029,.029)
  }
  k.pole(rim,j*.627,1.634,.107,.039,1.413,.039)
  for(const h of [.924,1.663,2.342])k.pole(brassplate,j*.627,h,.064,.062,.095,.062,half)
 }
 k.round(moss,0,2.775,.066,1.201,.292,.139)
 k.label(dial,'~7',0,2.776,.141,.142,.196,0,.015)
 for(const s of two){
  k.box(rim,s*.399,2.781,.141,.263,.018,.022)
  k.box(parchment,s*.579,1.619,.001,.061,2.026,.117)
 }
}


function dais(k){
 k.box(tar,0,.321,-.051,1.21,.168,.377)
 for(let j=0;j<2;j++){
  k.box(walnut,0,.217+.169*j,.047-.079*j,1.124,.067,.249)
  k.box(nickel,0,.224+.169*j,.171-.079*j,1.116,.044,.014)
  for(let i=-2;i<=2;i++)k.box(iron,0,.254+.169*j,.047-.079*j+.055*i,1.08,.015,.013)
 }
}
function bow(k,f,s){
 // Two chamfered corner panes bridge the straight passenger windows
 // and the narrow windscreen. Continuous brass rub strips below them.
 for(const j of two){
  k.within(j*.712,0,2.712,Math.atan2(.466,.329)*j,()=>{
   k.box(lacquer,0,1.124,0,.634,1.098,.129)
   k.box(parchment,0,1.631,.019,.634,.091,.155)
   for(let y of [.679,1.541,2.644])k.box(rim,0,y,.071,.639,.024,.024)
   k.box(parchment,0,2.72,0,.621,.263,.154)
   sash(k,0,.6)
  })
  k.pole(brassplate,j*.526,1.093,2.978,.054,.961,.054)
  k.pole(walnut,j*.528,2.161,2.955,.069,1.066,.069)
  k.pole(brassplate,j*.928,1.091,2.535,.041,.929,.041)
  for(let n=0;n<6;n++){
   k.pole(rim,j*.475,.695+n*.167,2.985,.023,.031,.023,half)
   k.pole(iron,j*.9,.691+n*.168,2.665,.026,.041,.026,half)
  }
  k.within(.762*j,1.137,2.76,j*.95,()=>{
   k.box(garnet,0,-.036,.008,.443,.701,.043)
   k.box(ebony,0,.071,.033,.376,.399,.022)
   for(let i=0;i<9;i++)k.box(lacquer,0,.216-i*.04,.052,.387,.043,.043,-.36)
   k.pole(nickel,0,-.244,.031,.086,.031,.086,half)
   k.line(pitch,-.047,-.246,.054,.04,-.243,.054,.011)
   k.box(rim,0,.323,.029,.448,.016,.017)
  })
  k.box(ebony,j*.527,2.167,2.947,.069,1.123,.092)
  k.pole(rim,j*.451,1.126,2.989,.119,.09,.119,half)
  k.piece(jewel,ember,j*.45,1.126,3.028,.096,.096,.066)
  k.line(iron,j*.562,2.27,2.93,j*.947,2.277,2.72,.028)
  k.pole(ebony,j*.943,2.277,2.718,.057,.296,.057)
  k.round(pitch,j*.963,2.165,2.719,.164,.243,.07,0,-j*.716)
  k.round(nickel,j*.946,2.165,2.681,.123,.211,.069,0,-j*.716)
 }
 k.box(lacquer,0,1.113,2.899,1.073,1.123,.154)
 k.box(parchment,0,1.652,2.936,1.044,.097,.16)
 for(const h of [.664,1.547,2.671])k.box(rim,0,h,2.979,1.062,.034,.025)
 sash(k,0,1.04)
 k.rod(pitch,-.42,1.76,3.004,.203,2.135,3.004,.016,.026)
 k.line(ebony,-.167,2.133,3.014,.443,2.133,3.014,.023)
 k.round(garnet,0,2.803,2.974,1.376,.33,.088)
 k.round(rim,0,2.806,3.01,1.314,.303,.074)
 k.round(dial,0,2.806,3.04,1.26,.269,.039)
 k.label(pitch,s>0?'7  POST':'7  MERIDIAN',0,2.806,3.063,s>0?.798:1.126,.162,0,.013)
 k.piece(disc,pitch,0,1.196,2.992,.481,.081,.481,half)
 k.piece(disc,brassplate,0,1.196,3.044,.42,.077,.42,half)
 k.piece(mould,rim,0,1.196,3.094,.365,.365,.534)
 f.wreath(0,1.191,3.012,.676)
 for(let j=0;j<16;j++){
  const a=tau*j/16
  k.piece(jewel,copper,.204*Math.cos(a),1.196+.204*Math.sin(a),3.079,.019,.019,.019)
 }
 k.round(ebony,0,.64,3.041,.472,.186,.062)
 k.round(rim,0,.641,3.063,.438,.161,.027)
 k.label(pitch,'~07',0,.641,3.08,.236,.121,0,.013)
 k.round(graphite,0,.392,2.794,.226,.211,.578)
 k.pole(steel,0,.396,3.114,.292,.092,.292,half)
 for(let i=-7;i<=7;i++)k.rod(iron,i*.098,.188,3.044,i*.075,.47,2.897,.021,.025)
 k.box(graphite,0,.177,3.037,1.452,.064,.062)
}
function collector(k){
 k.box(graphite,0,3.258,0,1.391,.097,.994)
 k.box(ebony,0,3.328,0,1.176,.069,.768)
 k.pole(nickel,0,4.435,0,.05,.967,.05,half)
 for(const sign of two){
  k.box(rim,0,4.391,.289*sign,.077,.079,.163)
  for(const s of two){
   k.line(pitch,s*.064,3.371,sign*.277,s*.73,3.878,sign*.257,.043)
   k.line(pitch,s*.73,3.878,sign*.257,0,4.388,sign*.271,.038)
   k.pole(brassplate,s*.73,3.878,sign*.257,.092,.092,.092,half)
   k.line(iron,s*.73,3.878,-.257,s*.73,3.878,.257,.032)
  }
 }
 for(const s of two)for(const a of [.916,1.44,1.964]){
  k.pole(steel,s*a,3.225,0,.326,.207,.326)
  k.pole(graphite,s*a,3.326,0,.386,.058,.386)
  k.ball(frost,s*a,3.363,0,.36,.087,.359)
 }
}

function carriage(k,f,r,city,root,actions){
 bogies(k,city,root,actions)
 for(const [geo,coat]of[[skirt,ebony],[buffer,garnet],[fascia,parchment],[crown,moss],[rime,frost]])k.piece(geo,coat,0,0,0,1,1,1)
 for(const s of two){
  k.within(0,0,.858*s,s>0?0:Math.PI,()=>{
   bodySides(k)
   dais(k)
   k.box(brassplate,0,2.928,.117,5.318,.039,.061)
  })
  k.within(0,0,0,half*s,()=>bow(k,f,s))
  for(let j=0;j<59;j++){
   const x=r()*5.287-2.642,drop=.041+r()**3*.158
   k.ball(frost,x,3.099,.884*s,.057+r()*.193,drop,.147)
  }
 }
 sorting(k,r)
 sliding(city,root,actions,false)
 collector(k)
 const stand=city.assets.resident&&locomotion(city.assets.resident.scene).idle
 if(stand)for(const s of two){
  const person=clone(city.assets.resident.scene),skin=person.getObjectByProperty('isSkinnedMesh',true)
  skin.material=skin.material.clone()
  skin.material.color.set(s>0?0x9b8472:0x816842)
  const mix=new T.AnimationMixer(person)
  mix.clipAction(stand).play()
  person.scale.setScalar(1.028)
  person.position.set(s*2.19,.592,-s*.052)
  root.add(person)
  actions.push((t,g)=>{
   person.rotation.y=s*half+(s===t.dir?.147:2.924)*s+.062*Math.sin(g.age*2.64)
   if(Math.abs(g.z-TRACK)<35&&Math.abs(g.x-t.x)<28)mix.setTime((g.age+s*2+3)%10.8)
  })
 }
}


function lamps(city,root,actions){
 const w=city.w,h=w?CLEARANCE:0
 function moving(dx,dy,dz,color,power,range,flutter=.023){
  const lamp=city.field.lamp(0,0,0,color,power,range,flutter)
  lamp.moving=true
  actions.push(t=>{lamp.x=t.x+dx;lamp.y=h+dy;lamp.z=TRACK+dz})
  return lamp
 }
 for(const s of two){
  const tint=w?0x90ebff:0xffdfa4
  const beam=moving(s*3.172,w?.721:1.196,0,tint,w?28:19.73,w?12.79:11.64)
  beam.beam={dir:new T.Vector3(s,w?-.373:-.147,0).normalize(),span:w?11.673:9.72,width:w?.228:.193,gain:w?.413:.329}
  const head=part(city,root,k=>{
   if(!w){
    k.piece(jewel,white,0,1.196,3.086,.346,.346,.094)
    for(let i=-5;i<=5;i++)k.box(glass,i*.03,1.196,3.133-.0014*i*i,.011,.312-.006*i*i,.011)
    k.glow(0,1.196,3.155,tint,4.624,2.44)
   }else{
    k.box(gas,0,.721,3.088,1.121,.062,.081)
    k.glow(0,.721,3.171,tint,4.28,1.86)
   }
  })
  const tail=part(city,root,k=>{
   if(w){
    k.box(signal,0,.721,3.088,1.121,.062,.081)
   }else{
    k.piece(jewel,ember,0,1.196,3.086,.347,.347,.094)
    for(const d of two)k.piece(jewel,signal,d*.45,1.126,3.03,.101,.101,.069)
   }
   k.glow(0,w?.721:1.15,3.157,0xff3013,2.251,1.121)
  })
  head.rotation.y=tail.rotation.y=s*half
  actions.push(t=>{head.visible=!(tail.visible=beam.off=t.dir!==s)})
  moving(s*1.328,w?.281:2.396,0,w?0x40b8ee:0xffaf58,w?6.08:4.827,w?4.791:3.41)
 }
 const step=moving(0,w?.089:1.788,1.154,w?0xff400c:0xffb453,3.016,3.847)
 step.air={width:.471,power:.144,reach:w?3.617:2.11}
 actions.push(t=>{step.off=!t.dock})
}

export function postline(city){
 const actions=[]
 for(const stop of stops)station(city,stop,actions)
 city.cell(0,TRACK,26,1.91,(k,f,r)=>road(k,r,city.w),{shadow:false,range:56})
 const car=city.cell(0,TRACK,23,2.33,(k,f,r,root)=>{
  root.userData.borne=true
  if(city.w)flyer(k,city,root,actions)
  else carriage(k,f,r,city,root,actions)
  lamps(city,root,actions)
 },{tick:()=>{},range:54})
 return g=>{
  if(!g.tram)return
  const t=g.tram
  city.floor.uniforms.uCar.value.set(t.x,t.dir*t.speed,t.door)
  car.position.set(t.x,city.w?CLEARANCE+.033*Math.sin(g.age*2.173):0,TRACK)
  car.rotation.x=city.w?.011*Math.sin(g.age*1.673):.0014*t.speed*Math.sin(t.x*1.742)
  for(const move of actions)move(t,g)
 }
}


const blueplate=material(8,0x3f5869,.68,.83),carmine=material(8,0x98270f,.721,.69)
const baffle=paint(0x101114,.415),apron=material(8,0xc1ba9b,1.13,.741)
const tint=material(-7,0x0d1b22,.49,.949),ruby=light(0xfe3c0b,3.55)
const carapace=coachwork([
 [-3.039,.632,.623,1.061],[-2.911,.841,.414,1.132],[-2.553,.94,.354,1.177],[-2.23,.962,.376,1.118],
 [2.23,.962,.376,1.118],[2.553,.94,.354,1.177],[2.911,.841,.414,1.132],[3.039,.632,.623,1.061]
],40,.302).rotateY(half)
const topShell=coachwork([
 [-2.913,.573,1.044,1.062],[-2.387,.718,1.054,1.558],[-1.864,.847,1.054,1.69],
 [1.864,.847,1.054,1.69],[2.387,.718,1.054,1.558],[2.913,.573,1.044,1.062]
],44,.397).rotateY(half)
const intake=new T.LatheGeometry([[.359,-.088],[.348,.127],[.405,.143],[.489,.088],[.504,-.037],[.481,-.099],[.426,-.148],[.359,-.088]].map(v=>new T.Vector2(...v)),44)
function turbine(k,city,root,actions,x,z){
 const starboard=z>0
 k.piece(intake,blueplate,x,.236,z,1,1,1)
 k.piece(mould,ghost,x,.132,z,.972,.972,.881,half)
 k.piece(mould,arctic,x,.081,z,.822,.822,.772,half)
 k.piece(mould,petrol,x,.11,z,.719,.719,.938,half)
 k.piece(disc,tint,x,.265,z,.613,.061,.613)
 k.piece(disc,nickel,x,.166,z,.229,.188,.229)
 k.piece(jewel,graphite,x,.071,z,.258,.146,.258)
 k.piece(disc,gas,x,.018,z,.139,.017,.139)
 k.glow(x,.006,z,0x4597cc,1.82,.616)
 const spinning=part(city,root,k=>{
  for(let j=0;j<11;j++){
   const a=tau*j/11
   k.within(0,0,0,a,()=>{
    k.box(j%2?blueplate:steel,0,0,.213,.094,.035,.269,.097,.267,-.541)
   })
  }
 })
 spinning.position.set(x,.171,z)
 for(let n=0;n<5;n++){
  const a=tau*n/5
  k.rod(iron,x,.075,z,x+.428*Math.sin(a),.108,z+.428*Math.cos(a),.02,.021)
 }
 for(let j=0;j<8;j++){
  const a=tau*j/8
  k.pole(steel,x+.452*Math.sin(a),.116,z+.452*Math.cos(a),.031,.046,.031)
 }
 const light=city.field.lamp(0,0,0,0x46c3fa,starboard?5.97:3.277,4.913,.051)
 light.air={reach:3.13,width:.312,power:starboard?.249:.207}
 light.moving=true
 actions.push((t,g)=>{
  spinning.rotation.y=Math.sign(z*x)*(g.age*(36.135+.179*x+.141*z)+Math.abs(t.x)*.734)
  light.x=t.x+x;light.y=CLEARANCE+.041;light.z=TRACK+z
 })
}

function freightFace(k,s){
 k.round(baffle,0,.743,3.016,1.331,.326,.138)
 k.round(blueplate,0,.892,3.046,1.426,.068,.146)
 k.box(nickel,0,.573,3.046,1.236,.026,.085)
 k.box(petrol,0,.825,3.119,.463,.021,.018)
 k.box(graphite,0,.392,2.813,.381,.22,.417)
 k.round(grille,0,.371,3.019,.253,.179,.016)
 for(let n=0;n<7;n++)k.box(iron,(n-3)*.034,.374,3.032,.012,.152,.014)
 for(const d of two){
  k.rod(steel,d*.614,.514,3.046,d*.838,.398,2.797,.093,.061)
  k.rod(blueplate,d*.551,1.061,2.942,d*.686,1.528,2.186,.116,.059)
  k.rod(ruby,d*.681,.917,3.063,d*.851,.921,2.817,.037,.033)
  k.rod(iron,d*.111,1.051,2.962,d*.152,1.654,2.143,.034,.037)
  k.round(steel,d*.699,1.378,2.087,.237,.287,.942,.332)
  k.round(tint,d*.775,1.473,2.112,.151,.142,.649,.394)
  k.round(carmine,d*.759,1.462,1.69,.261,.371,.344)
  k.line(steel,d*.766,1.506,1.702,d*.862,1.902,1.463,.022)
  k.ball(signal,d*.865,1.901,1.457,.045,.045,.045)
  for(let j=0;j<4;j++){
   k.box(steel,d*.813,.811,2.473+.072*j,.256,.063,.034)
   k.box(ruby,d*.877,1.45,1.619+.047*j,.045,.135,.031)
  }
  k.glow(d*.905,1.467,1.632,0xfd3911,1.715,.829)
 }
 k.round(ghost,0,1.678,1.884,.989,.117,.498,.114)
 k.round(baffle,0,1.691,2.14,.907,.118,.091)
 k.label(signal,s>0?'HALCYON':'ARCHIVE',0,1.692,2.191,.812,.083,0,.013)
}
function freightSide(k){
 k.round(blueplate,0,.952,.844,1.26,1.199,.243)
 k.round(grille,0,.968,.973,1.069,1.046,.031)
 k.box(ruby,0,1.002,.994,.014,.964,.019)
 k.round(tint,0,1.231,.995,.829,.394,.042)
 k.label(arctic,'07',0,1.239,1.025,.368,.198,0,.017)
 k.box(tint,0,.794,1.004,.869,.349,.051)
 for(let i=-5;i<=5;i++)k.box(graphite,i*.069,.79,1.039,.034,.286,.027,0,.426)
 for(const s of two){
  k.box(petrol,s*.457,.931,.999,.024,.867,.021)
  k.round(ghost,s*1.68,.483,.844,1.938,.181,.276)
  k.round(carmine,s*1.451,1.104,.86,1.446,.121,.207)
  k.round(blueplate,s*1.521,1.488,.8,1.711,.167,.164)
  k.round(graphite,s*1.361,1.279,.84,1.361,.296,.053)
  k.round(tint,s*1.372,.836,.949,1.382,.402,.082)
  k.box(arctic,s*1.42,.593,.992,1.347,.022,.019)
  k.box(ghost,s*1.27,1.642,.704,1.062,.071,.238)
  k.box(signal,s*1.401,1.28,.879,1.287,.105,.027)
  k.glow(s*1.348,1.291,.912,0xff4210,2.481,.694)
  for(let j=0;j<16;j++){
   const x=s*(.794+j*.079)
   k.rod(j%3?blueplate:ghost,x,1.129,.903,x+.079*s,1.422,.902,.035,.041)
   k.box(iron,x,.469,.989,.021,.102,.011)
  }
  k.label(dial,s<0?'M  7':'09 A',1.182*s,.884,1.001,.566,.082,0,.019)
  for(const j of two){
   k.line(steel,j*.564,.291,.156*s,j*1.294,.291,.156*s,.089)
   k.box(graphite,j*.862,.286,.151*s,.146,.134,.387)
  }
  for(let j=0;j<6;j++){
   k.round(carmine,s*(1.611+j*.069),.833,.997,.036,.23,.034,0,0,-.296*s)
   k.box(iron,s*(.951+.087*j),.754,.993,.069,.046,.023)
  }
  k.round(ghost,2.394*s,.824,.931,.514,.519,.183)
  k.round(grille,2.394*s,.824,1.022,.419,.424,.039)
  for(let j=0;j<5;j++)k.box(j%2?iron:apron,2.412*s,.686+j*.071,1.046,.363,.033,.037)
  k.box(signal,2.411*s,.527,1.023,.419,.041,.026)
  k.glow(2.433*s,.521,1.045,0xff400e,1.723,.481)
 }
}
function flyer(k,city,root,actions){
 k.piece(carapace,body,0,0,0,1,1,1)
 k.piece(topShell,tint,0,0,0,1,1,1)
 k.round(graphite,0,1.688,0,3.519,.166,1.376)
 k.round(grille,0,1.789,0,2.273,.094,1.246)
 k.round(tar,0,.276,0,2.783,.327,1.607)
 k.round(iron,0,.106,0,1.654,.083,.933)
 k.round(grille,0,.064,0,1.47,.05,.806)
 for(let j=-5;j<=5;j++){
  k.box(blueplate,j*.14,.031,0,.054,.061,.836,0,0,.346)
  k.box(steel,j*.188,1.851,0,.081,.046,1.087,0,0,.416)
 }
 for(const s of two){
  k.within(0,0,0,half*s,()=>freightFace(k,s))
  k.within(0,0,0,s>0?0:Math.PI,()=>freightSide(k))
  for(const d of two)turbine(k,city,root,actions,1.972*s,.521*d)
  k.box(ruby,s*1.006,.121,0,.039,.039,.852)
  k.line(steel,s*1.22,.157,-.49,s*1.22,.157,.49,.197)
  for(const d of two){
   k.round(carmine,1.113*s,.173,.601*d,.623,.159,.211)
   k.box(baffle,1.132*s,.091,.602*d,.486,.048,.177)
   k.box(ruby,1.12*s,.063,.602*d,.322,.017,.096)
  }
 }
}

function station(city,stop,actions){
 const {x,z,s}=stop,w=city.w
 const cover=w?body:moss,edge=w?nickel:rim,sign=w?petrol:dial,lit=w?gas:glass
 city.cell(x,z,1.1,.581,(k,f,r,root)=>{
  k.local(x,1.518,z,Math.PI)
  // Enamel route plate, fare machine, date wheels and receptacle.
  k.round(graphite,0,0,-.028,.764,1.247,.139)
  k.round(cover,0,0,.031,.709,1.181,.084)
  k.round(edge,0,.381,.087,.645,.346,.069)
  k.round(sign,0,.381,.116,.613,.311,.039)
  k.label(tar,'NO  7',0,.432,.141,.397,.113,0,.009)
  k.label(pitch,s<0?'SHENZHEN POST':'MERIDIAN',0,.297,.141,.543,.069,0,.009)
  for(const j of two){
   k.pole(iron,.319*j,0,.061,.026,1.164,.026)
   for(const h of [.549,-.54,.177])k.pole(edge,.329*j,h,.078,.033,.022,.033,half)
  }
  k.round(brassplate,0,-.084,.096,.573,.438,.091)
  k.round(ebony,0,-.084,.145,.536,.409,.034)
  k.box(edge,0,-.367,.143,.523,.038,.234)
  k.round(pitch,0,-.223,.174,.384,.083,.061)
  k.box(w?arctic:lit,0,-.221,.206,.26,.029,.028)
  k.label(w?arctic:gold,'DEPART',0,-.471,.079,.434,.071,0,.011)
  for(const j of two){
   k.round(iron,.224*j,-.085,.182,.061,.28,.052)
   for(let n=0;n<6;n++)k.box(tar,j*.224,.004-.036*n,.212,.044,.011,.031)
  }
  k.piece(disc,edge,0,-.022,.174,.292,.118,.292,half)
  k.piece(disc,cover,0,-.022,.232,.247,.04,.247,half)
  k.piece(mould,lit,0,-.022,.255,.202,.202,.192)
  k.piece(jewel,w?signal:garnet,0,-.022,.246,.169,.169,.112)
  k.box(graphite,0,.627,.094,.818,.087,.374,.042)
  if(!w)k.round(frost,0,.671,.091,.832,.048,.381,.047)
  k.box(lit,0,.574,.173,.589,.026,.083)
  k.glow(0,.573,.208,w?0x75ceff:0xff9e4a,.949,.612)
  k.lamp(0,.488,.526,w?0x69eaff:0xffb35e,1.988,2.653,.019)
  // A perpendicular roundel is visible from the mouth of the alley.
  k.line(steel,0,1.049,0,0,1.049,.752,.051)
  k.line(steel,0,1.431,0,0,1.049,.608,.031)
  k.piece(disc,cover,0,1.049,.639,.632,.141,.632,0,0,half)
  for(const j of two)k.within(j*.072,1.049,.639,j*half,()=>{
   k.piece(mould,edge,0,0,0,.592,.592,.69)
   k.piece(disc,sign,0,0,.01,.53,.026,.53,half)
   k.label(pitch,'7',0,0,.028,.221,.346,0,.015)
  })
  const paper=part(city,root,l=>{
   l.round(w?body:parcel,0,0,0,.243,.008,.23)
   l.box(w?arctic:garnet,0,.005,.073,.212,.004,.012)
   l.box(w?arctic:brassplate,-.072,.005,-.023,.013,.004,.094)
   l.piece(lettering('007'),w?arctic:ebony,.026,.007,-.023,.115,.058,.005,-half)
  })
  paper.visible=false;paper.position.set(x,1.286,z-.099)
  paper.rotation.y=Math.PI
  actions.push((t,g)=>{
   const elapsed=g.rider?.from===s?g.rider.time:0
   paper.visible=elapsed>.197&&elapsed<1.28&&!g.rider?.sat
   if(paper.visible){
    paper.rotation.x=-.174
    paper.position.set(x,1.286,z-.099-.197*Math.min(1,(elapsed-.19)*3.15))
   }
  })
 },{range:31,shadow:false})
}
