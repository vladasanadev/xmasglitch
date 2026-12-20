import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {locomotion} from '../player/locomotion.js'
import {two,half,material,light,paint,slate,brick,stone,walnut,steel,tar,green,iron,frost,copper,gold,glass,pearl,fire,oak,spruce} from './finishes.js'
import {coachwork} from './coach.js'
import {snowstar,truss,pinnacle} from './masonry.js'
import {windowBay} from './architecture.js'
import {smooth} from '../adventure/math.js'

const enamel=paint(0xc73114,.34),pine=paint(0x217363,.35)
const plate=paint(0xf7dda1,.527),edge=paint(0x312823,.53)
const lamps=light(0xffbd6b,1.959),lining=light(0xffad56,.784)
const rim=new T.TorusGeometry(.145,.025,8,24)
const axle=new T.CylinderGeometry(.138,.138,.173,20)
const skirt=coachwork([
 [-.934,1.337,.189,.815],[-.868,1.502,.067,.887],[-.66,1.566,.033,.907],
 [0,1.579,.014,.918],[.66,1.566,.033,.907],[.868,1.502,.067,.887],[.934,1.337,.189,.815]
],36,.22)
const lid=coachwork([[-1.03,1.348,.026,.106],[-.91,1.61,0,.15],[-.72,1.648,.0,.181],
 [0,1.663,.0,.241],[.72,1.648,.0,.181],[.91,1.61,0,.15],[1.03,1.348,.026,.106]],40,.28)

// Cabin origin at the hanging joint. The hanger is independent from the
// trolley, so the floor stays level as the bogie tilts with the rope.
function cabin(k,no){
 const color=no===1?enamel:pine
 k.piece(skirt,color,0,-4.16,0,1,1,1)
 k.piece(lid,color,0,-2.038,0,1,1,1)
 k.piece(lid,frost,-.027,-1.967,.012,1.016,1.12,1.008)
 k.round(iron,0,-4.121,0,2.781,.194,1.529)
 k.round(edge,0,-4.241,0,1.961,.081,1.286)
 for(let j=-3;j<=3;j++)k.box(steel,j*.256,-4.293,0,.094,.068,1.04)
 k.box(lining,0,-2.04,0,2.878,.042,1.71)
 k.box(lining,0,-2.908,-.714,2.739,1.294,.036)
 k.box(lamps,0,-2.083,0,1.472,.052,.266)
 // Interior. The benches have a slatted walnut back, leather seat and
 // headrail. The driver has a transverse half-height instrument rack.
 for(const s of two){
  k.round(walnut,s*1.31,-3.171,0,.104,.691,1.41,0,0,-s*.166)
  k.round(edge,s*1.138,-3.536,0,.509,.164,1.523)
  k.line(copper,s*1.399,-2.742,.715,s*1.399,-2.742,-.715,.04)
  for(let j=-4;j<=4;j++)k.box(oak,s*1.298,-3.113,.151*j,.129,.573,.11,0,0,-s*.166)
  k.pane(1.519*s,-2.629,0,1.581,1.207,half)
  for(const z of [-.758,0,.758])k.box(plate,s*1.524,-2.674,z,.074,1.338,.059)
  k.round(copper,s*1.559,-3.252,0,.042,.039,1.498)
  k.box(tar,s*1.565,-3.762,0,.053,.32,.28)
  k.pole(s===no?glass:fire,s*1.62,-3.755,0,.183,.095,.183,0,0,half)
  k.glow(s*1.708,-3.755,0,s===no?0xffd298:0xff673e,1.317,.69)
  k.box(iron,s*.934,-1.78,0,.127,.161,1.538)
  for(let j of two){
   k.rod(green,.119*s,-.533,.088*j,1.048*s,-1.803,.63*j,.078,.072)
   k.rod(steel,.168*s,-.911,.118*j,.727*s,-1.713,.62*j,.057,.053)
   k.box(spruce,s*1.472,-2.667,j*.797,.094,1.367,.091,0,s*j*.448)
  }
  k.within(0,0,.887*s,s>0?0:Math.PI,()=>{
   k.box(copper,0,-3.364,.04,2.781,.052,.047)
   k.box(plate,0,-3.458,.04,2.78,.027,.038)
   k.box(plate,0,-2.09,0,2.919,.114,.086)
   k.box(color,0,-2.241,.008,2.912,.187,.067)
   for(let i=0;i<4;i++){
    const x=(i-1.5)*.69
    k.pane(x,-2.8,.007,.678,.991)
    k.box(lining,x,-2.281,-.069,.671,.098,.119)
    k.box(walnut,x,-2.795,-.656,.042,1.19,.042)
    k.box(steel,x,-2.421,-.601,.036,.156,.036)
    k.ring(copper,x,-2.517,-.599,.137)
   }
   for(let i=-2;i<=2;i++)k.box(plate,i*.692,-2.717,.047,.054,1.224,.076)
   k.box(plate,0,-3.25,.032,2.832,.07,.107)
   k.box(copper,0,-2.417,.042,2.788,.021,.041)
   k.box(tar,0,-2.211,.051,1.383,.203,.053)
   k.label(pearl,'SHENZHEN',0,-2.21,.099,1.173,.131,0,.022)
   k.label(plate,no===1?'04':'05',1.007,-3.722,.07,.289,.181,0,.019)
   k.label(plate,'~ALP',-1.003,-3.719,.064,.419,.129,0,.024)
   for(let j of two){
    k.box(copper,j*.698,-3.551,.034,.026,.976,.033)
    k.line(iron,j*.722,-3.363,.134,j*.722,-3.747,.134,.024)
    k.line(iron,j*.722,-3.719,.056,j*.722,-3.719,.139,.023)
    k.box(iron,j*.69,-4.101,.075,.049,.289,.133)
   }
   k.box(edge,0,-4.237,.159,1.592,.067,.277)
   snowstar(k,0,-3.731,.073,.416,0)
   for(let i=-4;i<=4;i++){
    k.ball(lamps,.323*i,-2.048,.093,.045,.06,.045)
    if(!(i%2))k.glow(.323*i,-2.058,.146,0xffb149,.331,.367)
   }
   k.glow(0,-2.557,.183,0xffb354,2.439,.361)
  })
 }
 k.box(iron,0,-.92,.078,.164,1.744,.147)
 k.round(green,0,-.137,0,.566,.222,.283)
 k.pole(copper,0,-.173,0,.162,.418,.162,half)
}
function trolley(k){
 for(const s of two){
  k.round(iron,0,.126,.165*s,1.579,.14,.063)
  k.rod(tar,-.591,.146,s*.165,-.114,-.182,s*.093,.056,.059)
  k.rod(tar,.591,.146,s*.165,.114,-.182,s*.093,.056,.059)
  for(let x of [.294,.623]){
   k.piece(axle,tar,x*s,.175,0,1,1,1,half)
   for(let z of two){
    k.piece(rim,steel,x*s,.175,z*.079,1,1,1)
    k.pole(copper,x*s,.175,z*.191,.073,.056,.073,half)
   }
  }
 }
 k.line(iron,-.731,.284,0,.731,.284,0,.037)
}

export function rope(river){
 const run=river?13.785:31.92,overrun=run+1.971
 const a=river?51.67:209.37
 const height=x=>a*(Math.cosh(x/a)-1)
 const slope=x=>Math.atan(Math.sinh(x/a))
 const rise=height(run)
 return {run,overrun,height,slope,rise}
}

function terminal(k,r,side,base,z,river){
 const {run,rise}=rope(river)
 const f=base+rise-4.421,x=side*(run+.893),y=river?-6:-19
 k.local(x,0,z)
 k.box(brick,0,(f+y)*.5,0,6.028,f-y,7.754)
 for(let i of two){
  k.within(0,0,i*3.911,i<0?Math.PI:0,()=>{
   for(let n=0;n<(river?3:6);n++){
    const Y=f-1.938-2.781*n
    for(let x of [-1.838,0,1.838])windowBay(k,r,x,Y,.018,.961,1.819,false,0)
    k.box(stone,0,Y-1.192,.145,6.163,.229,.414)
   }
   k.box(green,0,f-.329,.159,6.383,.576,.369)
   k.box(copper,0,f-.596,.266,6.382,.046,.214)
   k.label(plate,river?'PIER  4':'SUMMIT',0,f-.316,.373,2.271,.31)
  })
  k.within(i*2.992,0,0,half*i,()=>{
   for(let n=0;n<(river?2:4);n++)for(let x of [-2.571,0,2.571])windowBay(k,r,x,f-2.929-4.594*n,.023,1.267,2.933,false,0)
   k.box(stone,0,f-.392,.16,8.129,.539,.471)
  })
 }
 k.box(slate,0,f-.074,0,6.64,.206,8.759)
 k.box(frost,0,f+.047,0,6.689,.066,8.78)
 k.box(walnut,side*2.519,f+2.419,0,.243,4.84,8.204)
 for(let s of two){
  let p=s*3.697
  k.piece(axle,steel,side*.53,base+rise+.33,s*1.591,3.891,3.008,3.891,0,0,half)
  for(let j of two){
   k.box(green,2.723*j,f+2.562,p,.21,5.124,.221)
   k.box(copper,2.723*j,f+1.322,p,.264,.102,.268)
   k.rod(green,2.723*j,f+3.515,p,1.421*j,f+4.896,p,.136,.165)
  }
  k.within(0,f+4.941,p,0,()=>truss(k,0,0,0,6.038,.218,.581))
  k.round(lamps,0,f+4.359,p,2.77,.059,.095)
  k.glow(0,f+4.322,p,0xffbc5b,2.718,.363)
  for(let x of [-2.214,2.214])k.glow(x,f+4.444,p+.24*s,0xff9e46,.957,.613)
 }
 k.box(green,0,f+5.384,0,6.413,.322,8.457)
 k.box(frost,0,f+5.594,0,6.498,.152,8.51)
 k.box(green,side*1.257,f+5.716,-1.237,2.273,.409,2.263)
 pinnacle(k,side*1.257,f+5.831,-1.237,2.142,4.913,0)
 k.vent(-.736*side,f+5.612,2.407,4.778,.256,.412,0x8697ad,50,.939)
 k.local()
}

function wire(k,base,z,river){
 const {overrun,height}=rope(river)
 for(let i=0;i<42;i++){
  const x=overrun*(i/21-1),X=x+overrun/21
  k.line(tar,x,base+height(x),z,X,base+height(X),z,.065)
  k.line(iron,x,base+height(x)+.544,z+.059,X,base+height(X)+.544,z+.059,.022)
  if(i%3===1){
   k.line(iron,x,base+height(x),z,x,base+height(x)+.545,z+.061,.019)
   k.ball(lamps,x,base+height(x)+.543,z+.058,.052,.072,.052)
   k.glow(x,base+height(x)+.546,z+.056,0xffb456,.627,.595)
  }
 }
}

function inspector(city,car,s,stand){
 if(!stand)return
 const keeper=clone(city.assets.resident.scene)
 const gear=keeper.getObjectByProperty('isSkinnedMesh',true)
 gear.material=gear.material.clone()
 gear.material.color.set(0x725640)
 const mixer=new T.AnimationMixer(keeper)
 mixer.clipAction(stand).play()
 keeper.scale.setScalar(1.073)
 keeper.position.set(s*.381,-4.024,.061)
 keeper.rotation.y=s*-.795
 car.add(keeper)
 return mixer
}

export function cableway(city){
 const carts=[]
 const bells=[]
 const stand=city.assets.resident&&locomotion(city.assets.resident.scene).idle
 for(const [z,base,river]of [[-82.713,13.413,false],[34.817,8.316,true]]){
  const {run,height,slope}=rope(river)
  const clock=g=>(g.age+(river?-2.56:.913))/(river?13.79:21.562)
  bells.push({clock,z,run})
  const bounds=[0,z,run+5,6],options={range:river?59:69,shadow:false}
  city.cell(...bounds,(k,f,r)=>{
   for(let j of two){
    terminal(k,r,j,base,z,river)
    wire(k,base,z+1.743*j,river)
   }
  },options)
  for(const s of two){
   const car=city.cell(...bounds,(k,f)=>{
    cabin(k,s)
    f.presents(-s*.727,-3.333,.143,.527)
    f.presents(-s*.663,-2.859,.111,.279)
   },options)
   const tram=city.cell(...bounds,trolley,options)
   const keeper=inspector(city,car,s,stand)
   car.userData.borne=tram.userData.borne=true
   const bulb=city.field.lamp(0,0,0,0xffbd65,4.371,4.54,.026)
   bulb.moving=true
   carts.push(g=>{
    const t=clock(g)
    // The cars occupy opposite ends of one rope. They pause inside
    // the sheds, then accelerate out in opposite directions.
    const u=t%2
    const travel=2*smooth(((u<1?u:2-u)-.072)/.856)-1
    const x=s*run*travel
    tram.position.set(x,base+height(x),z+1.743*s)
    tram.rotation.z=slope(x)
    car.position.copy(tram.position)
    const rocking=Math.sin(g.age*2.67+z)*.011
    car.rotation.set(rocking,river?Math.PI:0,.025*s*travel*(1-smooth((Math.abs(travel)-.871)*8))+.008*Math.sin(t*48.22))
    if(Math.abs(g.z-z)<74)keeper?.setTime(g.age%10.8)
    bulb.x=x;bulb.y=car.position.y-2.474;bulb.z=car.position.z+(river?-1:1)*1.382
   })
  }
 }
 const update=g=>{for(const move of carts)move(g)}
 update.bells=bells
 return update
}
