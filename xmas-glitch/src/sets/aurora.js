import * as T from 'three'
import {two,half,tau,material,paint,light,iron,gold,steel,pearl,arctic,brass,grille,frost,signal,graphite,tar,copper,slate,cyan,fire} from './finishes.js'

const enamel=paint(0x103536,.283),bezel=material(8,0xffd388,1.291,.79)
const stripe=paint(0x802319,.361),coal=paint(0x100e11,.509),fawn=paint(0xe4c086,.37)
const rib=material(8,0x54716b,1.153,.782),tin=material(8,0xa99a78,.757,.529)
const amber=light(0xff9337,4.073),chase=light(0xffd894,6.211)
const milk=light(0xffce96,1.317),rose=light(0xf53814,1.844),mercury=light(0x39d8ff,2.139)
const blueGlass=paint(0x225765,.077)
const z0=9.48
const lineX=-12
const r=9.871
const bay=.713
const front=3.116
const arc=a=>[r*Math.sin(a),front+r*(Math.cos(a)-1)]

function canopy(k,w){
 const fin=w?iron:bezel,body=w?graphite:enamel
 // A bowed cornice, three rows of brass and individually socketed lamps.
 // Angled panels return to the facade at each end of the canopy.
 const rows=22,turn=2*bay/rows
 const length=2*r*Math.tan(turn*.5)
 for(let j=0;j<rows;j++){
  const a=-bay+turn*(j+.5)
  const [x,z]=arc(a)
  const leaf=j%2
  k.within(x,4.371,z,a,()=>{
   k.box(body,0,0,-.118,length+.012,.984,.273)
   k.box(fin,0,.508,-.092,length+.029,.092,.361)
   k.box(fin,0,-.529,-.08,length+.042,.077,.381)
   k.box(w?tar:stripe,0,-.377,.036,length+.011,.166,.104)
   k.box(body,0,.617,-.174,length+.047,.147,.578)
   if(!w)k.box(frost,0,.724,-.177,length+.064,.117,.502)
   for(const t of two){
    k.box(w?steel:fin,0,t*.301,.065,length+.014,.034,.035)
    k.box(w?iron:fin,0,t*.431,.08,length+.014,.022,.039)
    k.box(w?mercury:amber,0,t*.557,.079,length+.02,.011,.026)
   }
   if(w){
    k.box(grille,0,0,.036,length-.036,.516,.071)
    k.box(iron,-length*.47,0,.091,.059,.836,.117)
    for(let n=-1;n<2;n++)k.box(n===1&&leaf?rose:steel,0,.196*n+.013,.089,.386,.059,.091)
   }else{
    k.box(milk,0,0,.031,length+.014,.554,.041)
    for(const t of two)k.box(fawn,0,.181*t,.062,length+.004,.011,.007)
    k.box(tin,-length*.5,0,.068,.009,.559,.012)
    for(let n=-1;n<2;n++){
     const x=n*.193
     k.pole(tin,x,-.383,.082,.107,.084,.107,half)
     const dead=j===3&&n===0||j===16&&n===-1
     k.ball(dead?rib:(leaf&&n===0?amber:chase),x,-.391,.134,.071,.079,.084)
     if(!dead&&n===0)k.glow(x,-.388,.169,0xff8d25,.683,.61)
    }
   }
   if(!leaf)k.line(fin,0,.621,-.442,0,1.211,-.746,.033)
  })
  // Separate radial ribs and a continuous sheet of metal under the sign.
  const width=r*turn
  k.box(body,x,4.175,(z-.07)*.5,width,.537,Math.max(.199,z-.144))
  k.box(w?grille:rib,x,3.951,z*.499,width-.083,.291,z-.176)
  if(j%2===0)k.box(fin,x-.226,3.807,z*.446,.038,.142,z*.814)
  if(j%2===1&&j>1&&j<rows-2){
   k.pole(fin,x,3.809,z*.583,.197,.099,.197)
   k.ball(w?rose:pearl,x,3.748,z*.583,.114,.114,.114)
  }
 }
 if(!w){
  // A film title set in individual metal letters, tangent to the curve.
  const title='NIGHT EXPRESS'
  for(const [i,ch]of [...title].entries()){
   if(ch===' ')continue
   const a=(i-6)*.041
   const [x,z]=arc(a)
   k.within(x,4.372,z,a,()=>{
    k.label(coal,ch,0,.004,.111,ch==='I'?.084:.289,.332,0,.055)
   })
  }
  for(const s of two){
   const a=s*.428,[x,z]=arc(a)
   k.within(x,4.37,z,a,()=>{
    k.label(coal,'~MIDNIGHT',0,0,.121,1.644,.246,0,.031)
    for(const t of two){
     k.box(coal,t*1.118,0,.124,.114,.114,.044,0,0,.785)
     k.ball(amber,t*1.118,0,.159,.044,.044,.036)
    }
   })
  }
 }
 for(const q of two){
  k.line(fin,q*4.048,5.04,1.771,q*4.048,6.809,.155,.084)
  k.line(body,q*1.423,5.04,2.786,q*1.423,6.817,.143,.127)
  k.rod(fin,q*1.423,6.796,.151,q*1.423,6.796,.491,.251,.206)
  k.glow(q*2.193,3.657,2.51,w?0xf92b0d:0xffab52,3.21,w?.114:.217)
  k.lamp(q*2.141,3.451,2.971,w?0xff4123:0xffb360,w?13.14:27.91,7.26,w?.106:.016)
 }
}


// A back-to-back enamel sign. Its steel spine attaches to two different
// floors. The wings follow the tip of the blade like a vintage radio dial.
function blade(k,w){
 const body=w?tar:enamel,band=w?steel:bezel
 const face=w?mercury:chase
 k.within(4.84,7.611,2.706,-half,()=>{
  for(const q of two){
   k.box(iron,-1.839,q*2.296,0,2.654,.184,.187)
   k.box(iron,-2.866,q*2.21,0,.192,.556,.251)
   k.line(w?steel:tin,-.636,q*2.219,0,-2.874,q*1.106,0,.086)
  }
  k.round(body,0,0,0,1.335,5.033,.377)
  for(const side of two){
   k.within(0,0,0,side===1?0:Math.PI,()=>{
    k.box(w?graphite:stripe,0,0,.182,1.181,4.939,.053)
    k.box(coal,0,0,.224,1.037,4.785,.039)
    for(const q of two){
     for(let i=0;i<3;i++){
      const h=(w?2.713:5.168)-.326*i
      k.box(i===0?band:body,q*(.647+i*.078),q*(w?.953:0),.173,.079,h,.193)
      k.box(i===1?(w?rose:amber):band,q*(.651+i*.077),q*(w?.953:0),.279,.029,h-.121,.038)
      if(i===0&&!w)for(let n=0;n<23;n++){
       k.ball((n+q)%7?amber:brass,q*.597,2.301-.207*n,.248,.057,.063,.065)
      }
     }
     k.box(band,0,q*2.457,.229,1.271,.062,.126)
     if(w)for(let n=0;n<6;n++)k.box(n%3?steel:rose,q*.741,q*(-1.936+n*.211),.291,.349,.041,.046)
    }
    const text=w?'REPLAY':'AURORA'
    for(const [j,c] of [...text].entries()){
     const y=(2.5-j)*.744,d=c==='L'?.46:.542
     k.label(band,(w?'':'~')+c,0,y,.279,d+.073,.658,0,.103)
     k.label(w&&j===2?iron:face,(w?'':'~')+c,0,y,.349,d,.579,0,.043)
     if(!w||j!==2)k.glow(0,y,.398,w?0x06afff:0xffae45,1.336,w?.263:.314)
    }
   })
  }
  if(!w){
   for(let n=-4;n<=4;n++){
    const h=1.017-.167*Math.abs(n)
    k.round(n===0?brass:bezel,.129*n,2.51+h*.5,0,.086,h,.26)
   }
   k.pole(amber,0,3.419,0,.129,.367,.129)
   k.ball(chase,0,3.659,0,.134,.137,.134)
   k.glow(0,3.659,.169,0xffa130,1.414,.429)
  }
  for(const q of two)k.lamp(0,.161,q*.558,w?0x5fddff:0xff9441,w?25.36:24.16,6.237,w?.129:.021)
 })
}

const reelProfile=(()=>{
 const face=new T.Shape()
 face.absarc(0,0,.557,0,tau,false)
 for(let i=0;i<6;i++){
  const t=tau*i/6
  const cut=new T.Path()
  cut.absarc(Math.cos(t)*.343,Math.sin(t)*.343,.135,0,tau,true)
  face.holes.push(cut)
 }
 return new T.ExtrudeGeometry(face,{curveSegments:16,depth:.043,bevelThickness:.008,bevelSize:.008,bevelSegments:2})
})()
const ring=new T.TorusGeometry(.563,.016,7,48)
const cap=new T.SphereGeometry(.5,26,16)
function spool(k,w,s){
 if(w){
  for(let i=0;i<11;i++){
   const a=i*tau/11
   k.round(i%4?iron:steel,Math.sin(a)*.314,Math.cos(a)*.314,.053,.221,.412,.048,.036,.609,-a)
   k.box(i%4?tar:rose,Math.sin(a)*.461,Math.cos(a)*.461,.143,.087,.062,.043,0,0,-a)
  }
 }else{
  for(const z of [-.177,.069]){
   k.piece(reelProfile,bezel,0,0,z,1,1,1)
   k.piece(ring,fawn,0,0,z+.044,1,1,1)
  }
  k.pole(coal,0,0,-.051,.955,.151,.955,half)
  for(let n=0;n<6;n++){
   const a=n*tau/6
   k.pole((n+s)%4?enamel:chase,.349*Math.sin(a),.349*Math.cos(a),.051,.293,.035,.293,half)
   k.pole(coal,.196*Math.cos(a),.196*Math.sin(a),.128,.031,.022,.031,half)
  }
 }
 k.pole(w?slate:bezel,0,0,.102,.326,.128,.326,half)
 k.pole(iron,0,0,.191,.241,.08,.241,half)
 k.pole(w?signal:brass,0,0,.241,.117,.079,.117,half)
}

function projector(k,w){
 // The original housing, polished condenser and the two spools survive
 // in both realities. The shaft bearings become extraction fan motors.
 const frame=w?graphite:bezel
 const base=5.142
 k.within(0,base,2.141,0,()=>{
  for(const q of two){
   k.rod(frame,q*.926,0,0,q*.713,.915,0,.083,.116)
   k.rod(frame,q*.713,.915,0,q*.861,1.171,0,.087,.126)
   k.pole(frame,q*.861,1.171,.108,.199,.739,.199,half)
   if(w){
    k.box(grille,q*.861,1.166,.128,1.229,1.238,.287)
    k.ring(steel,q*.861,1.171,.361,1.314)
    k.ring(rose,q*.861,1.171,.381,1.146)
   }
   for(let i=0;i<5;i++){
    const size=.903-i*.124
    k.box(i%2?frame:w?rose:amber,q*(1.103+size*.53),.597-.124*i,.307,size,.086,.191)
   }
  }
  k.round(w?tar:enamel,0,.422,0,1.191,.797,.791)
  k.box(frame,0,.407,.396,1.116,.675,.217)
  k.lamp(0,.47,1.214,w?0xfd2213:0xffbb68,17.417,4.13,.116)
 })
}

function lamphouse(city){
 const w=city.w,origin=new T.Vector3(-9.349,5.569,z0)
 const lamp=city.field.lamp(origin.x,origin.y,origin.z,w?0xff220e:0xffbf78,w?21.11:32.52,18,.047)
 lamp.moving=true;lamp.exterior=true
 const dir=new T.Vector3(),aim=new T.Vector3(),at=new T.Vector3()
 const film=lamp.beam={dir,width:w?.067:.081,span:14.37,gain:.22,tint:new T.Color(w?0xf92812:0xffdcab),film:true}
 let prior=-1,previous=null
 const update=(g,root)=>{
  const t=g.age,calling=!g.flags.call,answering=!calling&&!g.flags.nell
  if(calling)at.set(2.8,1.765,8)
  else if(answering)at.set(-2.149,1.563,2.947)
  else at.set(1.174+4.738*Math.sin(t*.11),5.335+2.734*Math.cos(t*.194),6.481+4.817*Math.sin(t*.31))
  const jump=prior<0||t<prior||t===prior&&previous!==g.flags
  aim.lerp(at,jump?1:1-Math.exp((prior-t)*2.866))
  prior=t;previous=g.flags
  dir.copy(aim).sub(origin)
  const length=dir.length()
  film.span=length+(answering?1.52:2.9)
  dir.normalize()
  lamp.x=origin.x+dir.x*.461;lamp.y=origin.y+dir.y*.461;lamp.z=origin.z+dir.z*.461
  film.gain=(w?.572:.512)*(calling?1:answering?1.089:.494)*(.936+.064*Math.sin(t*31))
  root.lookAt(aim)
 }
 const group=city.cell(origin.x,origin.z,1.07,1.07,(k)=>{
  const frame=w?graphite:bezel
  for(let n=0;n<6;n++)k.pole(n%2?coal:frame,0,0,.057*n,.68-.041*n,.071,.68-.041*n,half)
  k.piece(cap,blueGlass,0,0,.322,.467,.471,.197)
  k.ring(w?rose:pearl,0,0,.378,.402)
  k.piece(cap,w?signal:chase,0,0,.403,.172,.163,.111)
  k.glow(0,0,.526,w?0xff310c:0xffae68,1.874,.84)
 },{range:55,shadow:false,tick:update})
 group.name='Lamphouse'
 group.position.copy(origin);group.userData.borne=true
 update({age:0,flags:{}},group)
 city.lamphouse=lamp
}
export function aurora(city){
 const w=city.w
 city.cell(-10.7,z0,2.642,7.35,k=>{
  k.local(lineX,0,z0,half)
  canopy(k,w);blade(k,w);projector(k,w)
 },{range:56})
 lamphouse(city)
 for(const q of two){
  const x=-9.429,z=z0-q*.861
  const onTurn=(g,root)=>{
   const gear=w?7.87+.21*q:.873+.153*q
   root.rotation.set(0,half,g.age*gear+.841*q,'YXZ')
  }
  const root=city.cell(x,z,1,1,k=>spool(k,w,q),{range:39,shadow:false,tick:onTurn})
  root.name=w?'Air intake':'Projector spool'
  root.position.set(x,6.313,z);root.userData.borne=true
  onTurn({age:0},root)
 }
}
