import * as T from 'three'
import {two,half,tau,light,material,iron,steel,graphite,white} from './finishes.js'
import {lacquer,brushed,tyre,machining,revolve} from './motors.js'
import {axle} from '../adventure/traffic.js'
import {coachwork} from './coachwork.js'

// A pneumatic post office, from the same fleet as the tram police.
// The spindle is outboard. Air goes in through the side and leaves
// underneath the gondola through a gimballed row of pressure vanes.
const plate=material(-5.3,0x464b52,.611,.769)
const smoked=material(-5.3,0x153449,.62,.962)
const copperRed=material(-5.3,0xc46f44,.617,.81)
const metallic=material(-5.3,0x798d9b,.45,.88)
const black=lacquer(0x0a1018),carbon=lacquer(0x182021),blue=lacquer(0x1b4955)
const silver=lacquer(0x50545c)
const pool=light(0x45caff,3.66),heat=light(0xf13803,4.92),dipped=light(0x9ad4f9,8.96)
const whiteHot=light(0xdcf6ff,17.37),cool=light(0x78d3e2,1.616),marker=light(0xff932c,4.168)
const cowling=coachwork([
 [-2.371,.593,.523,.894],[-2.324,.718,.486,.983],[-2.201,.827,.447,1.046],
 [-1.871,.902,.439,1.149],[-1.612,.904,.428,1.176],[-1.167,.848,.415,1.18],
 [-.917,.817,.401,1.164],[-.122,.818,.354,1.139],[.558,.834,.371,1.116],
 [.976,.891,.395,1.072],[1.354,.913,.436,1.012],[1.736,.867,.429,.968],
 [2.064,.812,.437,.876],[2.304,.756,.518,.789],[2.366,.677,.546,.757]
],44,.302)
const dome=coachwork([
 [-1.787,.628,1.031,1.063],[-1.508,.716,1.013,1.218],[-1.18,.735,.984,1.541],
 [-.907,.73,1.031,1.721],[-.711,.737,.975,1.762],[-.131,.751,.974,1.743],
 [.159,.754,.956,1.71],[.398,.763,.926,1.632],[.91,.761,.954,1.351],
 [1.327,.702,.847,1.106],[1.522,.547,.801,.931]
],42,.289)
const cabin=coachwork([
 [-1.017,.464,1.631,1.665],[-.907,.681,1.629,1.756],[-.732,.717,1.634,1.809],
 [-.397,.711,1.641,1.813],[-.064,.703,1.642,1.79],[.251,.688,1.624,1.724],[.364,.643,1.61,1.669]
],32,.381)
const skid=coachwork([
 [-2.252,.589,.409,.501],[-2.174,.741,.347,.527],[-1.411,.696,.272,.456],[-1.018,.735,.251,.449],
 [.857,.722,.279,.442],[1.731,.706,.341,.479],[2.173,.725,.389,.486],[2.343,.677,.491,.523]
],24,.334)
const fairing=coachwork([
 [-1.039,.076,.956,.989],[-.897,.088,.797,1.037],[-.776,.103,.69,1.072],
 [.351,.097,.742,1.013],[.837,.081,.711,.933],[.949,.057,.827,.871]
],24,.279)
const collar=revolve([
 [.271,-.223],[.34,-.223],[.391,-.201],[.423,-.142],[.433,-.074],[.431,.05],
 [.419,.096],[.389,.118],[.369,.148],[.326,.167],[.291,.166],[.272,.135],
 [.261,.091],[.262,-.072],[.271,-.223]
],56)
const lip=revolve([[.396,.091],[.409,.114],[.389,.123],[.374,.139],[.35,.133]],48)
const motor=revolve([[0,-.127],[.121,-.117],[.142,-.068],[.146,.056],[.131,.093],[.082,.16],[.046,.178],[0,.179]],36)
const hoop=machining(new T.TorusGeometry(.5,.017,7,48),new T.TorusGeometry(.5,.017,4,24))
const disc=machining(new T.CylinderGeometry(.5,.5,1,40),new T.CylinderGeometry(.5,.5,1,12))
const lens=machining(new T.SphereGeometry(.5,18,12),new T.SphereGeometry(.5,7,5))
const plenum=revolve([[.236,-.039],[.307,-.047],[.319,-.008],[.314,.037],[.292,.069],[.237,.072],[.216,.039],[.236,-.039]])
function compressor(){
 const points=[],uv=[],idx=[]
 for(let i=0;i<19;i++){
  const angle=i/19*tau
  for(let j=0;j<6;j++){
   const t=j/5,r=.079+.23*t
   for(let k=0;k<2;k++){
    const a=angle+.646*t*t-.261*t+.296*k
    points.push(r*Math.cos(a),r*Math.sin(a),(.072-k*.051)*(.58+.54*t))
    uv.push(t,k)
    if(j&&k){
     const n=points.length/3-1
     idx.push(n-3,n-1,n-2,n-2,n-1,n,n-3,n-2,n-1,n-2,n,n-1)
    }
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(idx)
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 // A blade twists across a thin span. One copy for each side so the
 // vertex lighting of the pressure face cannot cancel the suction face.
 const g=geometry.toNonIndexed()
 g.name='Air compressor'
 g.computeVertexNormals()
 return g
}
const rotor=compressor()
function propulsor(k,s,end,coat){
 const z=axle.pods*end,x=axle.relay*s,y=.576
 k.within(x,y,z,s*half,()=>{
  k.piece(collar,coat,0,0,0,1,1,1)
  k.piece(lip,metallic,0,0,0,1,1,1)
  k.piece(disc,tyre,0,0,.018,.551,.033,.551,half)
  k.piece(rotor,brushed,0,0,.051,1,1,1)
  k.piece(motor,plate,0,0,.001,1,1,1)
  k.piece(disc,graphite,0,0,.176,.106,.019,.106,half)
  k.piece(hoop,copperRed,0,0,.112,.239,.239,.37)
  k.piece(hoop,black,0,0,.172,.657,.657,.314)
  k.piece(hoop,end>0?pool:heat,0,0,.166,.597,.597,.347)
  k.piece(hoop,carbon,0,0,.183,.092,.092,.18)
  k.piece(hoop,metallic,0,0,.151,.207,.207,.33)
  k.piece(hoop,end>0?cool:marker,0,0,.18,.137,.137,.23)
  for(let j=0;j<24;j++){
   const a=(j+.5)/24*tau,d=Math.sin(a),e=Math.cos(a)
   k.box(j%6===3?copperRed:plate,d*.348,e*.348,.162,.044,.066,.019,0,0,-a-.247)
   if(j%3===1)k.pole(black,d*.367,e*.367,.168,.023,.013,.023,half)
  }
  for(let j=-3;j<=3;j++){
   const a=.186*j,d=Math.sin(a),e=Math.cos(a)
   k.round(black,d*.422,e*.422,.041,.062,.047,.198,0,0,-a)
   k.box(iron,d*.444,e*.444,.062,.043,.012,.111,0,0,-a)
  }
 })
 // The warm side of the nozzle is recessed above the rim. It can be
 // seen from street level without intersecting the compressor ring.
 const bearing=end>0?cool:heat
 k.piece(plenum,plate,x-.079*s,.158,z,1,.964,.882,half)
 k.piece(hoop,bearing,x-.079*s,.103,z,.494,.494,.659,half)
 k.piece(disc,bearing,x-.079*s,.129,z,.411,.051,.411,half)
 k.glow(x-.069*s,.079,z,end>0?0x76daff:0xff491f,.958,1.191)
 for(let j=-3;j<=3;j++)k.box(graphite,x-.079*s,.106,z+j*.054,.438-.016*j*j,.058,.023,.426)
 k.lamp(x-.044*s,.112,z,end>0?0x42bdff:0xff3817,.348,1.27,.039)
}

function side(k,i,coat,second,id){
 const x=i*.854
 k.piece(fairing,coat,i*.815,0,0,1,1,1)
 k.piece(fairing,plate,i*.846,-.057,.023,.717,.967,.962)
 k.rod(carbon,i*.724,1.047,1.419,i*.689,1.663,.317,.089,.094)
 k.line(metallic,i*.759,1.076,1.381,i*.701,1.709,.258,.023)
 k.rod(plate,i*.714,1.051,-1.583,i*.687,1.733,-.938,.14,.176)
 k.line(metallic,i*.777,1.089,-1.548,i*.747,1.713,-.927,.029)
 k.rod(black,i*.749,1.009,-.821,i*.711,1.738,-.624,.073,.108)
 k.line(plate,i*.749,1.647,-.804,i*.746,1.599,.346,.068)
 k.line(carbon,i*.737,1.076,.872,i*.739,1.113,-1.22,.052)
 k.line(carbon,i*.741,1.066,.661,i*.729,1.647,.274,.049)
 k.rod(plate,x*.993,1.057,1.015,i*.952,1.214,.719,.051,.071)
 k.round(black,i*.946,1.214,.761,.161,.097,.284,.133)
 k.round(metallic,i*.961,1.217,.63,.132,.069,.037,.133)
 k.box(marker,i*.976,1.222,.899,.079,.014,.051,.141)
 // A recessed door, flush grip, floor rails and heat exchanger behind it.
 k.round(black,x,.613,-.051,.141,.421,1.971)
 k.round(graphite,x,.615,-.045,.161,.326,1.771)
 k.box(plate,i*.948,.653,-.191,.024,.222,1.389)
 k.box(black,i*.967,.677,-.289,.029,.161,1.073)
 for(let j=0;j<5;j++)k.line(graphite,i*.977,.592+j*.033,.289,i*.977,.592+j*.033,-.873,.017)
 k.box(second,i*.967,.826,-.048,.031,.014,1.685)
 k.line(black,i*.948,.724,.471,i*.948,1.013,.719,.026)
 k.round(carbon,i*.92,.917,-.37,.062,.078,.243)
 k.box(brushed,i*.956,.921,-.371,.021,.031,.184)
 k.round(tyre,i*.912,.438,.0,.162,.122,1.911)
 k.line(steel,i*.99,.435,-.93,i*.99,.435,.918,.038)
 k.line(black,i*.892,.312,-1.02,i*.892,.312,1.02,.092)
 for(let j=0;j<8;j++){
  const z=-1.307+j*.055
  k.rod(plate,.858*i,.997,z,.83*i,1.182,z+.131,.094,.033)
  k.rod(graphite,.853*i,.939,z-.035,.835*i,1.142,z+.09,.091,.041)
 }
 k.within(i*.939,.938,.186,i*half,()=>{
  k.box(plate,0,0,0,.421,.143,.019)
  k.label(white,id,0,.008,.013,.213,.093,0,.008)
  for(let j of two)k.box(copperRed,j*.151,0,.011,.026,.099,.012,0,0,-.287)
 })
 for(const end of two){
  propulsor(k,i,end,coat)
  k.round(black,i*.817,.964,1.557*end,.236,.096,1.139)
  k.line(plate,i*.946,1.009,1.17*end,i*.957,.926,2.014*end,.047)
  k.box(second,i*.928,.929,2.031*end,.043,.047,.162,.077)
 }
}

function nose(k,coat){
 k.round(black,0,.629,2.289,1.616,.271,.127,.123)
 k.round(plate,0,.469,2.278,1.542,.081,.139,-.196)
 k.round(carbon,0,.482,2.33,1.317,.059,.141,-.17)
 k.round(graphite,0,.679,2.378,.571,.157,.046,.081)
 for(let j=-5;j<=5;j++)k.box(black,j*.043,.684,2.411,.021,.117,.031,0,-.26)
 k.piece(hoop,metallic,0,.668,2.416,.137,.137,.367)
 k.box(marker,0,.668,2.42,.032,.069,.011,0,0,-.31)
 for(let i of two){
  k.round(black,.531*i,.673,2.32,.59,.207,.13,.164,.047*i)
  k.round(plate,.531*i,.672,2.392,.554,.162,.043,.169,.047*i)
  k.round(black,.527*i,.668,2.402,.529,.138,.038,.169,.047*i)
  for(let j=0;j<5;j++){
   const x=(.329+.097*j)*i,z=2.428-j*.003
   k.piece(disc,brushed,x,.673,z-.007,.092,.034,.092,half)
   k.piece(lens,j===4?marker:j<2?whiteHot:dipped,x,.673,z+.012,.071,.054,.062)
   k.piece(hoop,graphite,x,.677,z+.023,.088,.087,.114)
  }
  k.box(dipped,.488*i,.746,2.427,.391,.016,.018,0,.032*i)
  k.round(black,.73*i,.467,2.326,.161,.127,.09,-.071,.24*i)
  k.piece(lens,marker,.728*i,.473,2.367,.129,.059,.054)
  k.rod(plate,.169*i,.821,2.236,.481*i,1.023,1.379,.029,.041)
  k.round(graphite,.36*i,.936,1.897,.194,.054,.467,.186,-.341*i)
  for(let j=0;j<6;j++){
   k.box(black,(.414-j*.014)*i,.973-.011*j,1.76+j*.049,.164,.021,.039,.306,-.331*i)
  }
  k.rod(black,i*.834,.829,2.127,i*.879,.414,1.991,.177,.167)
  k.rod(plate,i*.786,.553,2.284,i*.889,.498,2.127,.06,.09)
  k.rod(carbon,i*.741,.744,2.317,i*.817,.821,2.097,.093,.047)
  k.glow(.481*i,.706,2.47,0xb9f3ff,2.69,1.707)
  const lamp=k.lamp(.481*i,.733,2.618,0x9ee2ff,7.013,9.741,.039)
  const axis=k.toWorld(.538*i,.328,7.244).clone().sub(k.toWorld(.481*i,.733,2.68)).normalize()
  lamp.beam={dir:axis,span:9.73,width:.127,gain:.266}
 }
}
function rear(k,id){
 k.round(black,0,.692,-2.341,1.696,.421,.141)
 k.round(plate,0,.586,-2.411,1.548,.049,.038)
 k.round(graphite,0,.814,-2.421,1.492,.131,.047)
 k.round(black,0,.814,-2.45,1.466,.096,.043)
 k.round(heat,0,.804,-2.473,1.429,.024,.026)
 k.label(white,id==='024'?'RELAY  024':'PATROL  '+id,0,.673,-2.424,.684,.086,Math.PI,.014)
 for(let i of two){
  k.round(carbon,i*.617,.737,-2.453,.341,.177,.051)
  for(let j=0;j<5;j++){
   k.box(j===4?marker:heat,(.492+j*.062)*i,.743,-2.488,.044,.129,.029,0,0,.229*i)
  }
  k.round(tyre,i*.467,.446,-2.313,.643,.209,.197,-.081)
  for(let j=0;j<3;j++){
   k.piece(disc,metallic,(.262+.176*j)*i,.446,-2.376,.164,.146,.155,half)
   k.piece(disc,tyre,(.262+.176*j)*i,.446,-2.42,.147,.071,.137,half)
   k.piece(hoop,heat,(.262+.176*j)*i,.446,-2.458,.124,.114,.279)
  }
  k.glow(.634*i,.738,-2.531,0xff2607,2.466,1.686)
  k.lamp(.675*i,.739,-2.549,0xff3512,3.274,3.49,.109)
 }
 for(let j=0;j<6;j++){
  k.rod(plate,-.673,.966+.056*j,-2.223+.129*j,.673,.966+.056*j,-2.223+.129*j,.051,.091)
 }
}

export function suspension(t,x,z){
 const a=t*2.394+z*1.241
 return .017*Math.sin(a)+.009*Math.sin(a*1.739+x)+.001*Math.sin(24.*t)
}
function animate(k,o,start){
 const root=k.parent,lamps=k.field.sources.slice(start).map(l=>[l,l.y])
 const m=new T.Matrix4(),r=new T.Matrix4()
 let rotors=null,bind=[]
 root.userData.suspended=(g,camera)=>{
  if(!rotors){
   rotors=root.children.find(o=>o.geometry?.name==='Air compressor')
   if(!rotors)throw Error('Missing compressor assembly')
   for(let j=0;j<rotors.count;j++){
    const b=new T.Matrix4()
    rotors.getMatrixAt(j,b);bind.push(b)
   }
   rotors.castShadow=false
  }
  const t=g.age,dy=suspension(t,o.x,o.z)
  root.position.y=dy
  for(let j=0;j<lamps.length;j++)lamps[j][0].y=lamps[j][1]+dy
  if(Math.abs(camera.position.z-o.z)>23||Math.abs(camera.position.x-o.x)>23)return
  for(let j=0;j<bind.length;j++){
   const a=(j%2?1:-1)*(t*1.109+.175*Math.sin(t*.541+o.x+j))
   rotors.setMatrixAt(j,m.multiplyMatrices(bind[j],r.makeRotationZ(a)))
  }
  rotors.instanceMatrix.needsUpdate=true
 }
}

export function interceptor(k,r,o){
 const start=k.field.sources.length,id=o.mail?'024':o.dark?'192':'404'
 const body=o.mail?blue:o.dark?black:silver,second=o.mail?pool:heat
 k.piece(cowling,body,0,0,0,1,1,1)
 k.piece(skid,plate,0,0,0,1,1,1)
 k.piece(dome,smoked,0,0,0,1,1,1)
 k.piece(cabin,body,0,0,0,1,1,1)
 nose(k,body)
 for(let i of two)side(k,i,body,second,id)
 rear(k,id)
 k.round(plate,0,1.799,-.501,1.314,.092,.433,.029)
 k.round(black,0,1.846,-.511,1.193,.134,.222)
 for(let j=-6;j<=6;j++){
  k.round(j===0?brushed:second,j*.077,1.858,-.513,.061,.066,.244)
 }
 k.line(plate,-.479,1.736,-.801,-.531,2.078,-1.02,.017)
 k.glow(0,1.916,-.473,o.mail?0x42d0ff:0xff3d1e,1.958,1.311)
 animate(k,o,start)
}
