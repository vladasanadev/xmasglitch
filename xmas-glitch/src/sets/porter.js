import * as T from 'three'
import {two,tau,half,material,paint,light,iron,copper,cream,coal,graphite,slate,rust,brass,walnut,oak,ebony,grille,pearl,steel,scarlet,arctic,signal,pipe,glass,spruce,navy,green,filament} from './finishes.js'
import {prop} from '../world/forms.js'
import {parcel} from '../world/wrap.js'
import {bell,rib} from './masonry.js'

const maple=material(13,0xce8e4d,.934,.44),wood=material(13,0x884327,.962,.46)
const brasswork=material(8,0xd9b285,.671,.756),naval=material(18,0x2a4b55,1.419,.476)
const crockery=paint(0xe1ded0,.172),enamel=material(19,0x265541,1.686,.521)
const narrow=material(11,0x4b180e,.757,.463)
const red=material(10,0xad2b1a,.19,.096),blue=material(10,0x305571,.21,.136)
const soot=material(8,0x251e1e,.831,.45)
const glaze=material(8,0x416157,.673,.568)
const linen=material(4,0xd7c3a4,.127,.193),news=material(4,0xada289,.368,.064)
const white=light(0xffd8a9,1.003)
function scarf(){
 const path=new T.CatmullRomCurve3([[.023,.499,-.166],[.011,.512,-.061],[-.021,.499,.194],
  [-.077,.487,.276],[-.082,.444,.304],[-.048,.31,.318],[-.022,.159,.34],[-.019,.081,.329]].map(p=>new T.Vector3(...p)))
 const steps=37,p=[],ix=[],delta=new T.Vector3(0,1,0)
 const X=new T.Vector3(1,0,0)
 for(let i=0;i<steps;i++){
  const u=i/(steps-1)
  const centre=path.getPoint(u),dir=path.getTangent(u)
  delta.crossVectors(dir,X)
  for(let j=0;j<=16;j++){
   const x=j/8-1,idx=i*17+j
   const rise=.011*Math.sin(x*8.2+u*6)+.005*Math.sin(x*12.61-u*5)-.012*x*x
   const v=centre.clone().addScaledVector(X,.097*x).addScaledVector(delta,rise).addScaledVector(dir,.013*Math.cos(j*.821+u*4.551))
   p.push(v.x,v.y,v.z)
   if(i&&j)ix.push(idx-18,idx-1,idx,idx,idx-17,idx-18)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
 return g
}
const drape=scarf()

function bracket(k,frame,pts,w,d){
 for(let i=1;i<pts.length;i++)k.rod(frame,...pts[i-1],...pts[i],w,d)
}
export function railwaySeat(k,r,o,w){
 const second=o.z< -233,third=o.z< -250
 const ironwork=w?graphite:naval
 const seat=w?steel:second?wood:maple
 k.contact(0,0,0,3.57,1.42,.932)
 for(const s of two){
  const x=.919*s
  for(const end of two){
   const z=end*.204
   k.pole(ironwork,x,.027,z,.131,.047,.134)
   k.contact(x,0,z,.279,.241,1.46)
   k.rod(ironwork,x,.053,z,x,.364,z*.804,.054,.071)
   k.ball(brasswork,x,.107,z*.963,.078,.034,.081)
  }
  k.line(ironwork,x,.304,-.169,x,.304,.17,.035)
  k.round(ironwork,x,.395,0,.092,.071,.612)
  k.rod(ironwork,x,.386,-.249,x,1.049,-.381,.059,.065)
  k.pole(brasswork,x,1.047,-.381,.087,.089,.078)
  k.ball(brasswork,x,1.103,-.381,.107,.086,.107)
  // An S-shaped cast end, bent oak arm rest and brass handrail.
  bracket(k,ironwork,[[x,.39,.221],[x,.593,.222],[x,.679,.189],[x,.709,.09],[x,.716,-.119],[x,.69,-.314]],.048,.051)
  for(let i=0;i<7;i++){
   const t=i/6
   k.rod(ironwork,x,.432,.097-.045*Math.sin(Math.PI*t),x,.624,-.214*t,.013,.011)
  }
  k.round(w?soot:wood,x,.719,-.055,.109,.052,.361,.021)
  k.piece(rib,brasswork,x,.448,-.067,.263,.192,.022,0,half)
  for(let j=0;j<5;j++)k.ball(brasswork,x,.468,.225-j*.109,.019,.012,.019)
 }
 for(let j=0;j<5;j++){
  const y=.454-.017*Math.sin(j*Math.PI/4)
  const z=.226-j*.109
  k.round(seat,0,y,z,2.209,.051,.102,.1*(2-j))
  if(j===0)k.box(brasswork,0,y+.007,z+.048,2.187,.012,.011)
 }
 for(let i=0;i<5;i++){
  const h=.558+i*.119,z=-.241-i*.024
  k.round(seat,0,h,z,2.207,.11,.048,-.197)
  for(const s of two)k.ball(brasswork,s*.91,h,z+.024,.028,.027,.012)
 }
 if(w){
  k.line(second?arctic:scarlet,-1.07,.541,-.199,1.07,.541,-.199,.009)
  if(third)return
 }
 const stage=(o.x<0?0:3)+(third?2:second?1:0)
 if([0,2,4].includes(stage))prop(k,'case',stage===2?.488:-.411,.469,-.012,.506,r()*.39-.184,{gain:1.75,tint:stage===4?0x809ecf:0xffffff,grounded:true})
 if([0,3,5].includes(stage)){
  k.within(stage===0?.308:stage===3?.411:-.447,0,.019,.052,()=>{
   k.piece(drape,stage===0?red:blue,0,0,0,1,1,1)
   for(let i=0;i<26;i++){
    const x=i*.0073-.112
    k.line(stage===0?red:blue,x,.091,.329,x+.011*Math.sin(i),.031+.028*r(),.34+r()*.017,.0035)
   }
  })
 }
 if(stage===3||stage===2)parcel(k,r,-.671,.47,0,.33,-.272,.85)
 if(stage===1||stage===5)prop(k,'books',.407,.46,.083,.226,-.166,{gain:1.554,grounded:true})
 if(stage===4||stage===1)paper(k,.113,.471,.018,.124,.792)
}
function paper(k,x,y,z,yaw,s=1){
 k.within(x,y,z,yaw,()=>{
  k.box(news,0,.012,0,.347*s,.02,.273*s)
  for(let i=0;i<3;i++)k.box(linen,0,.024+i*.003,0,s*(.35-.001*i),.0017,.276*s,0,.016*i)
  for(let i=0;i<7;i++)k.box(soot,-.079*s,.031,i*.016*s,.123*s,.001,.0049*s)
  k.box(graphite,.074*s,.031,.048*s,.126*s,.001,.103*s)
  k.box(narrow,0,.031,-.077*s,.283*s,.001,.031*s)
 })
}

export function serviceDesk(k,w){
 const shade=w?0x7aeaff:0xffce84
 prop(k,'radio',-.819,.978,.049,.276,.053,{gain:1.592,grounded:true})
 prop(k,'cup',-.328,.982,.071,.116,.147,{gain:1.327})
 prop(k,'oil',.904,.977,-.169,.649,-.227,{glow:shade,lux:3.63,gain:1.686})
 k.lamp(.889,1.341,-.184,w?0x4bdaff:0xffb778,2.879,3.89,.037)
 k.glow(.91,1.282,-.117,shade,.88,.79)
 k.pole(soot,.101,.984,.437,.137,.017,.137)
 k.pole(brasswork,.101,1.004,.437,.117,.029,.117)
 k.piece(bell,brasswork,.101,1.021,.437,.119,.057,.119)
 k.pole(soot,.101,1.083,.437,.006,.023,.006)
 k.pole(iron,.101,1.097,.437,.036,.008,.036)
 k.pole(soot,.727,1.058,.294,.087,.152,.087)
 for(let i=0;i<7;i++)k.rod(i%2?oak:enamel,.72,1.083,.294,.726+.034*Math.sin(i*4),1.17+i*.016,.288+.038*Math.cos(i),.009,.01)
}
export function kioskInterior(k,r,w,coffee){
 if(w){
  for(let i=-3;i<=3;i++){
   const x=i*.323
   k.box(i%2?grille:graphite,x,1.487,-.283,.291,.659,.334)
   k.pole(steel,x,1.607,-.106,.214,.036,.214,half)
   k.pole(i%2?signal:arctic,x,1.608,-.083,.145,.023,.145,half)
   for(let j=0;j<5;j++)k.box(i%2===0?iron:scarlet,x,1.246+.039*j,-.107,.173,.016,.039)
   k.rod(soot,x,1.196,-.153,x+.043,1.079,.306,.029,.031)
  }
 }else if(coffee){
  // Copper boiler, drip tray, group heads, cups and milk cans.
  k.pole(soot,-.647,1.295,-.116,.52,.192,.52)
  k.pole(brasswork,-.647,1.644,-.116,.462,.63,.462)
  k.ball(brasswork,-.647,1.961,-.116,.47,.236,.473)
  k.pole(soot,-.647,2.046,-.116,.262,.056,.257)
  k.pole(wood,-.647,2.121,-.116,.066,.116,.068)
  for(const h of [1.333,1.441,1.907])k.ring(soot,-.647,h,-.116,.465,half)
  k.box(iron,-.647,1.252,.179,.82,.064,.375)
  for(let i=0;i<13;i++)k.box(nickel,-.968+i*.053,1.287,.185,.014,.008,.246)
  for(const i of two){
   k.round(iron,-.647+i*.139,1.713,.119,.157,.122,.329)
   k.pole(brasswork,-.647+i*.139,1.624,.201,.132,.112,.13)
   k.rod(soot,-.647+i*.139,1.607,.213,-.647+i*.241,1.634,.481,.022,.025)
   prop(k,'cup',-.647+i*.133,1.296,.209,.113,i*1.901,{gain:1.656})
  }
  for(let i=0;i<4;i++){
   const x=.218+i*.239
   k.pole(i%2?crockery:glaze,x,1.429,-.126,.201,.464,.204)
   k.pole(wood,x,1.667,-.126,.212,.037,.217)
   k.round(ebony,x,1.444,-.022,.13,.12,.022)
   k.pole(brasswork,x,1.701,-.126,.042,.034,.044)
  }
  prop(k,'plate',.662,1.246,.704,.047,.054,{gain:1.267})
  prop(k,'cup',.66,1.281,.707,.106,1.02,{gain:1.746})
  prop(k,'teapot',.193,1.248,.72,.249,-.47,{gain:1.721})
  k.vent(.673,1.373,.715,.521,.016,.411,0xbfb093,12,.861,.081)
  k.vent(-.672,1.819,.177,.81,.039,.473,0xb39177,16,1.446,.184)
 }else{
  prop(k,'books',-.742,1.239,-.139,.368,.119,{gain:1.43})
  prop(k,'books',.097,1.234,-.101,.282,-.177,{gain:1.638})
  prop(k,'radio',.717,1.235,-.078,.22,.129,{gain:1.51})
  for(let j=0;j<4;j++){
   for(let i=0;i<Math.floor(5+r()*2);i++)paper(k,.517*j-.781,1.248+i*.033,.747,r()*.091-.037,1.034)
  }
 }
 if(!w){
  k.lamp(-.167,1.881,.241,0xffba6c,2.27,2.861)
  k.glow(.094,1.987,.439,0xffa541,1.621,.69)
 }
}
const nickel=material(8,0xbecbb7,1.723,.714)
