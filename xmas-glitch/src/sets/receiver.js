import * as T from 'three'
import {Kit} from '../world/kit.js'
import {Glints} from '../world/lighting.js'
import {random,TAU,smooth} from '../adventure/math.js'
import {iron,steel,rust,copper,grille,graphite,light,scarlet,arctic,signal,material,half,tar} from './finishes.js'

const barrel=new T.CylinderGeometry(.5,.5,1,36)
const copperWire=material(8,0x985535,.711,.784),verdigris=material(8,0x356a6e,.891,.742)
const enamel=material(8,0xb82d15,.916,.509),insulator=material(8,0x181e24,.347,.624)
const diode=light(0xff2107,4.718),cathode=light(0x59e7ff,4.978)
const dim=light(0xe53119,.53),bleed=light(0x59bdc6,1.274)

function spine(k,hooks){
 for(let [y,d,h,s] of [[5.701,.737,11.223,graphite],[.53,1.814,.413,steel],[.801,1.452,.242,grille],[.931,1.431,.035,diode],[1.007,1.457,.084,iron]]){
  k.piece(barrel,s,0,y,0,d,h,d)
 }
 for(let i=0;i<17;i++){
  const a=TAU*i/17
  k.within(0,0,0,a,()=>{
   k.box(i%4?steel:rust,0,6.117,.362,.053,9.616,.081)
   k.box(i%4?dim:bleed,0,6.127,.405,.017,9.511,.008)
   k.box(insulator,0,.681,.849,.166,.528,.237)
   k.box(copperWire,0,.645,.962,.06,.473,.047)
   k.box(i%6===1?arctic:signal,0,.941,.882,.112,.028,.074)
  })
 }
 for(const {y,j} of hooks){
  const lamp=j%4===2?cathode:diode
  k.piece(barrel,steel,0,y,0,.991,.186,.991)
  k.piece(barrel,lamp,0,y+.123,0,.941,.031,.941)
  k.piece(barrel,iron,0,y-.141,0,.862,.08,.862)
  k.glow(0,y+.217,.435,lamp===diode?0xff2406:0x68efff,1.96,1.071)
 }
 for(let i=0;i<6;i++){
  const a=TAU*i/6+.619
  k.within(0,0,0,a,()=>{
   k.box(iron,0,.601,1.381,.219,.234,1.491)
   for(let dx of [-.081,.081])k.box(steel,dx,.692,1.41,.039,.086,1.377)
   k.box(enamel,0,.611,2.127,.461,.481,.361)
   k.box(grille,0,.739,2.313,.318,.131,.029)
   k.box(diode,0,.553,2.318,.176,.032,.014)
   for(let j of [-1,0,1]){
    k.rod(insulator,j*.128,1.549,.421,j*.128,.992,1.563,.072)
    k.rod(steel,j*.128,.992,1.563,j*.128,.826,2.076,.074)
   }
  })
 }
 // The toy has a clear pocket in front of the switchgear.
 k.lamp(.081,1.276,1.471,0x6cefff,4.849,3.02,.139)
 k.lamp(-1.361,6.778,.631,0xff1707,13.91,6.47,.164)
 k.lamp(.921,8.901,-.53,0x30b9ff,14.621,5.861,.127)
 k.vent(-1.293,.617,-.713,4.63,.311,.456,0x98453d,41,1.441,.173)
 k.vent(.844,.651,-1.671,2.88,.212,.445,0x46698b,42,1.731,.186)
}

function sector(k,y,R,a,b,s,d,h){
 const x=R*Math.sin(a),z=R*Math.cos(a)
 const X=R*Math.sin(b),Z=R*Math.cos(b)
 k.rod(s,x,y,z,X,y,Z,h,d)
}

function turntable(k,{y,j,R,whips},r){
 const n=24+Math.floor(R*3)*2
 const m=TAU/n,off=j*1.497
 const sign=j%2?1:-1,lean=r()*.079*sign
 const height=a=>y+Math.sin(a+.637)*lean
 const color=j%4===2?cathode:diode
 const c=color===cathode?0x42e7ff:0xff2205
 const width=.088+R*.027
 const heavy=j<4
 for(let i=0;i<n;i++){
  const a=off+i*m,b=a+m,angle=(a+b)/2
  const t=height(angle),opening=(i+j*3)%n
  const cut=opening<Math.ceil(n*.133)||opening%12===4||r()>.944
  if(cut){
   if(r()<.43)sector(k,t,R*.827,a,b,rust,.039,.035)
   continue
  }
  // Drive belt, riveted steel surround and sections of exposed filament.
  sector(k,t,R*.901,a,b+.011,i%8===2?enamel:i%3===0?grille:graphite,width,.203)
  sector(k,t+.117,R*.907,a,b+.001,steel,width*1.21,.021)
  sector(k,t-.109,R*.897,a,b+.004,copperWire,width*1.06,.036)
  if((i+j*3)%4!==2||r()>.569){
   const gap=.019+r()*.033
   sector(k,t+.031,R*.901+width*.51,a+m*gap,b-m*gap,r()>.238?color:dim,.016,.017+(i%4===1?.061:0))
  }
  k.within(0,t,0,a,()=>{
   k.box(i%4?iron:verdigris,0,0,R*.918+width*.28,.049,.258,width*.681)
   if(heavy){
    k.box(steel,0,.047,R*.918+width*.661,.022,.024,.022)
    k.box(steel,0,-.079,R*.918+width*.661,.022,.024,.022)
   }
  })
 }
 for(let i=0;i<13;i++){
  const a=off+TAU*i/13,t=height(a)
  const scale=.869+.166*r()
  const d=R*scale
  k.within(0,t,0,a,()=>{
   const axial=i%4===0?iron:graphite
   k.rod(axial,0,.174,.379,.021,-.019,d,.064,.124)
   k.rod(i%2?steel:rust,0,.117,.407,0,-.096,d*.857,.031,.069)
   if(i%2===1)k.rod(verdigris,0,.02,.419,.263,-.18,d,.061,.052)
   if(r()>.827)return
   const offset=.046+r()*.213
   k.box(heavy?grille:iron,0,-.112,d,.167,.226,.187)
   k.box(steel,0,-.062,d+.099,.181,.057,.028)
   if(i%3===1){
    k.box(enamel,0,-.181,d+.067,.134,.049,.078)
    return
   }
   const output=i%5===0?cathode:i%5===2?bleed:color
   k.box(insulator,0,-.117-offset*.5,d,.064,offset,.068)
   k.box(output,0,-.181-offset,d,.056,.174,.06)
   k.box(iron,0,-.274-offset,d,.083,.036,.092)
   k.box(i%2===1?signal:arctic,0,-.099,d+.116,.081,.022,.016)
   const hue=output===cathode||output===bleed?0x38ddff:c
   k.glow(0,-.18-offset,d+.031,hue,.492+r()*.244,.777+r()*.592)
   if(i%3===0&&j>0){
    const drop=Math.min(j===1?.466:.969,whips[(i/3)%4]*(.661+r()*.507))
    const dir=r()-.5
    k.rod(tar,.01,-.275-offset,d,.103*dir,-.34-offset-drop*.467,d+.09,.024)
    k.rod(steel,.103*dir,-.34-offset-drop*.467,d+.09,dir*.257,-.378-offset-drop,d+.089,.016)
    k.box(copper,dir*.257,-.387-offset-drop,d+.089,.063,.083,.052)
    if(r()>.507)k.box(output,dir*.257,-.448-offset-drop,d+.089,.04,.047,.037)
   }
  })
 }
}

// The two drives step against one another. On winding the key, both
// ratchets briefly engage, then settle back into their former ratio.
export function rotation(t,wound,drive){
 const teeth=drive===1?12:24
 const count=t*(drive===1?.278:.466)
 const step=Math.floor(count)
 const hold=count-step
 const phase=step+smooth(hold/.411)*.772+.228*hold
 const catchUp=wound<0?0:smooth(wound/1.337)*2
 return (drive===1?1:-1)*(phase+catchUp)*TAU/teeth
}

export function receiver(city,k,root,hooks){
 spine(k,hooks)
 const parts=[],r=random(55131)
 for(let side of [0,1]){
  const group=new T.Group()
  group.name=side?'Upper ratchet':'Counterweight'
  group.position.copy(k.position)
  const light=new Glints(group,city.field)
  const part=new Kit(group,city.mat,city.field,light,false)
  for(const socket of hooks)if(socket.j%2===side)turntable(part,socket,r)
  part.flush()
  light.flush(city.bulbs)
  root.add(group)
  parts.push(group)
 }
 return g=>{
  const wound=g.woundAt==null?-1:g.age-g.woundAt
  for(let i=0;i<2;i++)parts[i].rotation.y=rotation(g.age,wound,i)
 }
}
