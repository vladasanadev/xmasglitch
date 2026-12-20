import * as T from 'three'
import {two,tau,half,material,paint,iron,copper,steel,gold,frost} from './finishes.js'
import {lettering} from '../world/type.js'

const leather=material(11,0xb96d49,.741,.487),edges=material(11,0x5a3222,.773,.412)
const strap=material(11,0x81402a,.366,.408),struck=material(8,0xf7cb84,.541,.754)
const paper=material(4,0xeed0a0,.51,.227),parchment=material(4,0xc7945d,.51,.176)
const thread=material(10,0xedc792,.319,.217),wax=material(11,0xcf1709,.907,.613)
const ink=paint(0x351811,.792),pitch=paint(0x241b1a,.674)
const bright=material(8,0xd1ede6,.371,.731)
const oxblood=material(11,0x963225,.376,.537)
const sole=material(11,0x3b2016,.417,.38)
const rubber=material(8,0x302427,1.168,.174)

// Leather last, constructed as a stack of cross-sections. Width,
// forefoot, heel and the angle of the instep vary independently.
const rows=[
 [.047,-.118,.119,.049],[.054,-.138,.153,.058],[.063,-.144,.161,.063],
 [.067,-.141,.159,.061],[.079,-.136,.158,.058],[.091,-.136,.149,.054],
 [.099,-.133,.132,.054],[.106,-.134,.091,.052],[.117,-.132,.061,.048],
 [.127,-.124,.029,.047],[.146,-.119,.013,.046],[.152,-.113,.003,.044],
 [.173,-.118,.005,.042],[.183,-.119,.009,.042],[.192,-.115,.008,.041],
 [.227,-.111,.011,.047],[.237,-.117,.014,.051],[.246,-.116,.017,.049],
 [.251,-.109,.014,.048],[.251,-.102,.008,.044],[.238,-.099,.006,.042]
]
function bootMesh(){
 const coords=[],indices=[],around=32
 for(let j=0;j<rows.length;j++){
  const [y,a,b,r]=rows[j]
  for(let n=0;n<around;n++){
   const p=n*tau/around,c=Math.cos(p),s=Math.sin(p)
   const x=(b+a+(b-a)*Math.sign(c)*Math.pow(Math.abs(c),.844))*.5
   const fold=j>3&&j<16?.0019*Math.sin(193*y+s*3.13+7*c):0
   coords.push(x+fold,y+fold*.74+s*.001,(r+fold)*Math.sign(s)*Math.pow(Math.abs(s),.813))
   const u=j*around+n,v=j*around+(n+1)%around
   if(j>0)indices.push(u-around,u,v,v,v-around,u-around)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function bladeMesh(){
 const s=new T.Shape()
 s.moveTo(-.161,0)
 s.bezierCurveTo(-.05,-.001,.126,-.003,.153,.006)
 s.lineTo(.161,.011);s.lineTo(.167,.019);s.lineTo(.156,.024)
 s.bezierCurveTo(.124,.014,.097,.015,-.081,.016)
 s.bezierCurveTo(-.147,.016,-.157,.011,-.161,0)
 return new T.ExtrudeGeometry(s,{depth:.005,bevelThickness:.00056,bevelSize:.0008,bevelSegments:2,curveSegments:9})
}
const boot=bootMesh(),blade=bladeMesh()
const rim=new T.CylinderGeometry(.5,.5,1,36)
const loop=new T.TorusGeometry(.475,.025,8,45)
function skate(k,x,y,z,a,second){
 k.within(x,y,z,a,()=>{
  k.contact(.0,-.026,.002,.582,.138,1.36)
  k.contact(.003,-.025,.002,.481,.04,1.214)
  k.piece(boot,second?leather:oxblood,0,0,0,1,1,1)
  k.round(rubber,-.093,.045,0,.091,.021,.092)
  k.round(sole,.042,.057,0,.227,.012,.101)
  k.round(sole,-.071,.231,0,.083,.011,.068)
  k.piece(blade,bright,0,.001,-.0025,1,1,1)
  k.rod(steel,.088,.015,0,.071,.054,0,.018,.009)
  k.rod(steel,.029,.016,0,.061,.054,0,.009,.009)
  k.rod(steel,-.099,.012,0,-.085,.043,0,.032,.012)
  k.rod(steel,.124,.017,0,.124,.054,0,.009,.009)
  for(let j=0;j<5;j++)k.box(steel,.143+.0045*j,.009+.0028*j,0,.006,.007,.005,0,0,-.614)
  for(const side of two){
   k.line(strap,-.128,.072,.028*side,-.094,.152,.041*side,.005)
   k.line(strap,-.094,.152,.041*side,-.091,.241,.042*side,.005)
  }
  const holes=[[.094,.106],[.063,.116],[.034,.127],[.018,.142],[.009,.159],[.009,.177],[.011,.197],[.014,.219],[.016,.234]]
  holes.forEach(([x,h],i)=>{
   for(const s of two){
    const z=.021*s
    k.piece(rim,struck,x-.006,h,z,.0099,.0041,.0099,0,0,i>3?-1.21:-.416)
    if(i){
     const [a,b]=holes[i-1]
     k.line(thread,a+.003,b+.002,-z,x+.003,h+.002,z,.0037)
    }
   }
  })
  for(const s of two){
   k.piece(loop,thread,.036,.227,.024*s,.041,.023,.061,half,.34*s)
   k.line(thread,.024,.228,0,.083,.198,.036*s,.0035)
   k.line(thread,.082,.198,.036*s,.091,.154,.059*s,.0034)
  }
 })
}

const flap=new T.Shape()
flap.moveTo(-.168,-.108);flap.lineTo(.168,-.108);flap.lineTo(.017,.019)
flap.quadraticCurveTo(.0,.033,-.019,.018)
flap.lineTo(-.168,-.108)
const gFlap=new T.ExtrudeGeometry(flap,{depth:.0023,bevelEnabled:false,curveSegments:6})
export function dispatch(k,x,y,z,a){
 k.within(x,y,z,a,()=>{
  k.contact(0,-.026,0,.657,.429,1.497)
  k.box(parchment,0,.006,0,.341,.0113,.226)
  k.box(paper,0,.012,0,.342,.0036,.227)
  for(let n=0;n<4;n++)k.box(parchment,.001,.003+n*.002,.001,.343,.0007,.228+n*.001)
  k.piece(gFlap,paper,0,.0149,0,1,1,1,-half,Math.PI)
  for(const s of two){
   k.line(parchment,s*.167,.0152,.107,0,.0152,-.023,.00193)
   k.line(parchment,s*.167,.0174,-.106,0,.0174,.028,.00162)
   for(let j=0;j<13;j++)k.box(j%2?oxblood:iron,s*.165,.0176,.097-j*.016,.004,.0013,.008,0,.42)
  }
  // A pinched sealing-wax rosette and star impression.
  for(let i=0;i<20;i++){
   const a=tau*i/20,h=.0186+.0023*Math.cos(4.181*i)
   k.ball(wax,h*Math.cos(a),.020,h*Math.sin(a)-.006,.014,.0093,.013)
  }
  k.piece(rim,wax,0,.02,-.006,.043,.007,.043)
  k.ring(oxblood,0,.0237,-.006,.036,half)
  for(let j=0;j<3;j++)k.box(struck,0,.024,-.006,.025,.0019,.0022,0,j*Math.PI/3)
  k.piece(lettering('~SHENZHEN'),ink,.002,.01463,.074,.092,.0096,.00061,-half)
  k.piece(lettering('~POST'),ink,.002,.01465,.09,.045,.007,.00061,-half)
 })
}
export function steamerTrunk(k,w,who){
 k.contact(0,0,0,2.017,1.223)
 k.round(edges,0,.346,0,1.243,.672,.732)
 k.round(leather,0,.352,0,1.249,.618,.737)
 k.round(sole,0,.649,0,1.263,.083,.748)
 k.round(leather,0,.691,0,1.258,.101,.75)
 for(const s of two){
  k.round(strap,s*.398,.357,0,.089,.741,.749)
  for(let n=-1;n<=1;n+=2){
   k.line(thread,s*.398+n*.034,.731,-.34,s*.398+n*.034,.731,.34,.002)
   const z=n*.372
   k.round(struck,s*.398,.537,z,.124,.131,.026)
   k.round(edges,s*.398,.527,n*.387,.087,.096,.012)
   k.rod(struck,s*.398,.508,n*.39,s*.398,.625,n*.387,.018,.012)
   for(let j=0;j<7;j++)k.ball(struck,s*.399,.111+.057*j,z,.013,.013,.011)
   k.round(struck,s*.568,.668,n*.356,.117,.135,.05)
   k.round(struck,s*.603,.673,n*.313,.064,.119,.121)
   k.round(struck,s*.598,.092,n*.334,.077,.124,.086)
   k.round(struck,s*.096,.427,z,.058,.076,.023)
   k.rod(sole,s*.093,.43,z,s*.086,.472,n*.423,.027,.019)
  }
  k.round(edges,0,.476,s*.424,.181,.039,.033)
  k.round(struck,.001,.576,.375*s,.121,.07,.006)
  k.ball(ink,.001,.58,.381*s,.016,.014,.012)
  k.box(ink,.001,.569,.381*s,.009,.014,.012)
 }
 if(who==='river'){
  skate(k,-.404,.742,.109,.583,false)
  skate(k,-.37,.742,-.087,.312,true)
 }else{
  k.within(-.341,.748,-.067,.135,()=>{
   k.round(strap,0,.019,0,.283,.038,.322)
   k.round(oxblood,0,.051,0,.274,.028,.316)
   k.round(paper,0,.072,0,.253,.019,.308)
   k.round(parchment,0,.089,.017,.146,.023,.137)
   k.piece(rim,struck,0,.1,.028,.056,.007,.056)
  })
 }
 dispatch(k,.105,.744,-.031,who==='river'?Math.PI-.34:.391)
 for(let j=0;j<3;j++)k.piece(rim,iron,.383+j*.036,.744,.239-j*.021,.025,.003,.025)
 if(!w){
  for(let i=0;i<18;i++){
   const s=Math.sin(i*91.343),x=i*.031-.454
   k.ball(frost,x,.742,.339+s*.004,.052+.031*Math.cos(i),.0047+.023*Math.pow(s,2),.057+.029*Math.cos(i*1.937))
  }
 }
 k.lamp(-.483,1.21,-.36,w?0xff6641:0xffca91,1.141,1.731)
 k.lamp(.314,1.273,.083,w?0x6ef6f8:0xffae59,1.613,3.12)
}
