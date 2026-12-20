import * as T from 'three'
import {forelockSurface,temples} from './roots.js'
import {HairMotion} from './sway.js'
import {random,smooth,mix} from '../adventure/math.js'

// Groom in the head's bind frame in millimetres. The root strokes start on
// the forehead, turn round the ear and finish at the nape. The last point
// of each guide lives inside the ribbon at the base of the knot.
const sweep=[
 [[0,1693,79],[2,1714,91],[4,1743,64],[7,1761,26],[5,1771,-16],[2,1774,-54]],
 [[21,1699,75],[27,1717,86],[27,1744,61],[24,1763,24],[16,1769,-18],[8,1774,-54]],
 [[44,1686,63],[49,1717,72],[47,1740,55],[39,1756,19],[26,1766,-18],[12,1776,-55]],
 [[54,1672,53],[62,1706,63],[61,1734,41],[54,1750,9],[39,1764,-23],[16,1778,-54]],
 [[62,1668,44],[71,1699,45],[73,1720,25],[64,1743,-5],[46,1758,-34],[22,1773,-55]],
 [[64,1635,28],[79,1679,31],[81,1701,13],[78,1721,-19],[61,1748,-41],[26,1770,-58]],
 [[64,1612,21],[78,1653,23],[83,1678,4],[83,1709,-27],[64,1739,-46],[26,1768,-59]],
 [[69,1635,8],[79,1662,0],[83,1677,-24],[84,1696,-47],[67,1727,-62],[26,1766,-64]],
 [[69,1642,-19],[79,1655,-28],[82,1663,-47],[77,1687,-67],[61,1728,-75],[19,1768,-67]],
 [[62,1624,-35],[74,1643,-47],[78,1662,-63],[71,1689,-81],[55,1726,-88],[18,1766,-69]],
 [[49,1583,-33],[64,1604,-50],[74,1644,-76],[66,1684,-94],[49,1722,-98],[16,1762,-70]],
 [[38,1557,-35],[53,1576,-56],[66,1621,-85],[62,1671,-103],[42,1724,-106],[15,1763,-72]],
 [[26,1545,-47],[39,1564,-69],[48,1613,-95],[45,1671,-114],[30,1721,-109],[11,1762,-73]],
 [[0,1543,-58],[0,1558,-74],[0,1613,-102],[0,1677,-119],[0,1718,-112],[0,1762,-73]]
]
const locks=[
 // The front sweep turns back above the cheekbone. The two unpinned
 // strands catch the key light without obscuring the actor's eyeline.
 [6.7,[[0,1706,85],[-12,1716,99],[-29,1708,109],[-48,1683,106],[-57,1658,95],[-62,1627,91],[-60,1602,101],[-49,1581,101],[-47,1563,94]]],
 [7.1,[[-6,1701,89],[-29,1718,96],[-51,1704,100],[-67,1677,93],[-72,1643,81],[-72,1618,85],[-79,1594,88],[-78,1571,79],[-69,1551,78],[-68,1531,95]]],
 [1.86,[[-14,1709,88],[-34,1705,107],[-45,1686,107],[-53,1669,101],[-53,1648,98],[-52,1627,103],[-39,1608,105]]],
 [7.9,[[0,1703,84],[14,1713,94],[37,1707,98],[55,1693,86],[65,1677,65],[72,1662,42],[79,1651,18],[78,1648,0],[72,1636,-9],[62,1603,-24]]],
 [7.7,[[14,1702,86],[41,1713,91],[62,1705,83],[76,1681,58],[81,1663,32],[79,1654,8],[80,1642,-11],[77,1621,-40]]],
 [1.9,[[3,1701,85],[21,1709,97],[41,1698,101],[55,1677,97],[62,1656,91],[66,1633,92],[65,1613,98],[62,1594,97],[66,1582,89],[68,1569,84]]],
 [1.07,[[21,1709,84],[52,1699,91],[65,1684,77],[69,1653,59],[71,1628,53],[68,1609,59],[69,1589,66],[79,1567,68],[78,1547,62]]]
]
const TAU=Math.PI*2
const shape=points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
const scalp=sweep[0].map((_,i)=>shape(sweep.map(row=>row[i])))
const pigment=[0x591e11,0x682617,0x71210f,0x822b18,0x862e17,0x893519,0xa14121,0xb95428,0xa04320,0x83291b].map(hex=>new T.Color(hex))

function silk(clock,soft=false){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.693})
 if(soft){
  m.transparent=true
  m.depthWrite=false
  m.forceSinglePass=true
  m.defines={GOSSAMER:1}
  m.userData.strandDepth={opaque:{value:null},layer:{value:0}}
 }
 m.customProgramCacheKey=()=>soft?'copperVeil':'copperFilaments'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{dew:{value:new T.Vector4()}},clock)
  s.vertexShader=`
   attribute vec4 flow;attribute vec2 line;
   varying vec3 filament;
   varying vec2 thread;\n   varying float grainCover;uniform float focalPixels;attribute float shaft;
   uniform float strandTime,impulse,wind,flyAmount;
  `+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float tip=flow.a;
   #ifdef GOSSAMER
    // A flyaway is a narrow swept tube. As its diameter drops below one
    // pixel, conserve its projected area with partial coverage. A width
    // floor prevents the silhouette breaking into disconnected points.
    vec3 cp=(modelViewMatrix*vec4(position,1.)).xyz;
    float unit=max(.000037,-cp.z/(focalPixels*projectionMatrix[1][1]));
    float padding=clamp(unit*1.21-shaft,0.,.001411);
    transformed+=normalize(normal)*padding;
    grainCover=clamp(.79*shaft/(shaft+padding+.000007),.013,.746)*flyAmount;
   #else
    grainCover=1.;
   #endif
   float wave=sin(strandTime*2.664+position.y*22.+position.x*16.);
   transformed.x+=tip*(.0023*wave+.0063*wind);
   transformed.y+=tip*.0083*abs(wind);
   transformed.z+=tip*(.0027*cos(strandTime*3.31+position.y*16.)-.043*impulse);
   filament=normalize(normalMatrix*flow.xyz);thread=line;`)
  if(soft){
   const depth=m.userData.strandDepth
   s.uniforms.strandOpaque=depth.opaque
   s.uniforms.strandLayer=depth.layer
   s.fragmentShader='uniform highp sampler2D strandOpaque; uniform float strandLayer;\n'+s.fragmentShader
  }
  s.fragmentShader='uniform vec4 dew;varying vec3 filament;varying vec2 thread;varying float grainCover;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    #ifdef GOSSAMER
    if(strandLayer>.5){
     float surface=texelFetch(strandOpaque,ivec2(gl_FragCoord.xy),0).r;
     if(gl_FragCoord.z>surface+.000003)discard;
    }
    #endif
    float track=thread.x+.093*sin(13.*thread.y);
    float density=fwidth(track);
    float strand=sin(track*11.78+1.36*sin(thread.y*8.))*.55+sin(track*23.704+1.3*sin(thread.y*9.))*.45;
    float curl=sin(thread.y*15.+.318*thread.x)*cos(2.09*thread.x+thread.y*4.614);
    float detail=1.-smoothstep(.046,.439,density);
    diffuseColor.rgb*=1.+detail*.469*strand+.208*curl*(1.-smoothstep(.31,1.27,density));
    diffuseColor.rgb*=1.-dew.y*.291;
    diffuseColor.a=grainCover;`)
   .replace('#include <opaque_fragment>',`
    vec3 T=normalize(filament);
    vec3 L=normalize(mat3(viewMatrix)*uPortraitDir);
    vec3 V=normalize(vViewPosition);
    vec3 H=normalize(V+L);
    // Two shifted longitudinal highlights, one nearly white and one
    // penetrating the cuticle and returning through the red pigment.
    float proj=dot(T,H)+.014*curl;
    float first=exp(-121.*(proj+.075)*(proj+.075));
    float back=exp(-31.*(proj-.19)*(proj-.19));
    float through=.12+.88*smoothstep(-.39,.58,dot(normal,L));
    float occult=occHair;
    float silk=.847+.294*detail*strand+.097*curl;
    float tr=.16*pow(max(.0,dot(V,-L)),4.);
    vec3 returnLight=first*vec3(.039,.019,.011)+diffuseColor.rgb*(.537*back+tr);
    float film=dew.y*dew.y;
    vec3 sheen=vec3(.063,.107,.152)*film;
    vec3 cool=normalize(mat3(viewMatrix)*uBounceDir);
    float dir=dot(T,normalize(cool+V));
    float wetLobe=exp(-168.*(dir+.031)*(dir+.031));
    // The warm rear light shines through the least dense fibres and
    // reflects over the crown in a broad, off-centre secondary band.
    vec3 rimDir=normalize(mat3(viewMatrix)*uHairBack.xyz);
    float grazing=clamp(dot(-V,rimDir),0.,1.);
    float normalGate=smoothstep(-.44,.41,dot(normal,rimDir));
    float along=dot(normalize(V+rimDir+vec3(.002)),T);
    float gloss=exp(-37.*(along-.134)*(along-.134))*.43+.571*exp(-89.*(along+.05)*(along+.05));
    float fly=mix(.136,.547,1.-grainCover);
    float lit=.434*gloss+.271*grazing*grazing;
    vec3 light=uPortraitC/max(max(uPortraitC.r,uPortraitC.b),.011);
    vec3 copper=mix(vec3(1.,.387,.11),light,.249);
    vec3 kicker=uHairBack.w*lit*normalGate*copper*fly*(.149+.851*backVisibility);
    vec3 middle=returnLight*uPortraitC*silk*through*(.053+.947*occult);
    float waterMask=smoothstep(-.25,.83,dot(normal,cool))*(.671+.322*strand);
    // A diffuse return from neighbouring hairs fills the dark grooves of
    // the knot. Transmission favours long wavelengths on isolated tips.
    float angle=dot(V,T);
    float weave=sqrt(max(.003,1.-angle*angle));
    vec3 diffuse=diffuseColor.rgb*(.062+.11*weave)*vec3(1.04,.852,.657);
    float lift=smoothstep(.0,.84,1.-grainCover);
    float passThrough=pow(max(.0,dot(-V,rimDir)),5.);
    float transmission=lift*passThrough*(.18+.82*backVisibility)*(.21+.79*weave);
    vec3 shine=uHairBack.w*vec3(.142,.042,.011)*transmission;
    outgoingLight=outgoingLight*.587+middle+kicker+shine+diffuse+sheen*wetLobe*waterMask;
    #ifdef GOSSAMER
     // Transmission is broad along each filament. Roll off isolated glints
     // before premultiplying the narrowest silhouette.
     outgoingLight*=1./(1.+.336*max(outgoingLight.r,outgoingLight.b));
    #endif
    #include <opaque_fragment>`)
 }
 return m
}


// Each strand has a real cross-section. Transport its frame from root to
// tip so highlights travel with the grain when the character turns.
function spun(parent,material,motion=null){
 const mobile=[]
 let points=[],normals=[],attr=[],uv=[],rgb=[],tri=[],shaft=[],mid=[],far=[]
 const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),p=new T.Vector3(),t=new T.Vector3()
 const side=new T.Vector3(),zAxis=new T.Vector3(0,0,1),xAxis=new T.Vector3(1,0,0)
 function strand(curve,tone,rad,aspect,res,joints,loose,gain=1,root=.62,taper=0,lock=null){
  const start=points.length/3
  if(lock)mobile.push({base:start,lock,res,n:joints})
  for(let i=0;i<=res;i++){
   const f=i/res
   curve.getPoint(f,p);curve.getTangent(f,t)
   if(i===0||Math.abs(t.dot(a))>.946)a.copy(Math.abs(t.z)>.91?xAxis:zAxis)
   b.crossVectors(t,a).normalize();a.crossVectors(b,t).normalize()
   const fly=lock?0:loose*f*f
   const width=rad*(1.-taper*(1.-smooth(f*5.6)))*(.781+.219*smooth(f*6))*(1.-smooth((f-.25)/.789)*Math.min(1,loose*1.969+.212))
   const exposure=(root+(1-root)*smooth(f*4.5))*(1.-.161*smooth((f-.76)*4.3))*gain
   for(let j=0;j<joints;j++){
    const w=Math.cos(TAU*j/joints),v=Math.sin(TAU*j/joints)
    side.copy(p).addScaledVector(a,width*w*aspect).addScaledVector(b,width*v)
    n.copy(a).multiplyScalar(w/aspect).addScaledVector(b,v).normalize()
    points.push(.001*side.x,.001*side.y,.001*side.z)
    attr.push(t.x,t.y,t.z,fly);normals.push(n.x,n.y,n.z)
    uv.push(v*rad,f);shaft.push(width*.001)
    rgb.push(exposure*tone.r,exposure*tone.g,exposure*tone.b)
    if(i===0)continue
    const x=start+(i-1)*joints+j,y=start+(i-1)*joints+(j+1)%joints
    tri.push(x,y,x+joints,x+joints,y,y+joints)
    if(i%2===0||i===res){
     const first=(i%2===0?i-2:i-1)
     const u=start+first*joints+j,z=start+first*joints+(j+1)%joints
     mid.push(u,z,x+joints,x+joints,z,y+joints)
    }
    if(i%3===0||i===res){
     const first=i-((i-1)%3+1)
     const u=start+first*joints+j,z=start+first*joints+(j+1)%joints
     far.push(u,z,x+joints,x+joints,z,y+joints)
    }
   }
  }
 }
 function finish(shadow){
  const g=new T.BufferGeometry()
  for(const [key,x,size] of [['position',points,3],['normal',normals,3],['color',rgb,3],['flow',attr,4],['line',uv,2],['shaft',shaft,1]]){
   g.setAttribute(key,new T.Float32BufferAttribute(x,size))
  }
  g.setIndex(tri);g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name=shadow?'Copper · twist':'Copper · flyaways'
  // Reuse the same sections of the lock. Drop the intermediate rings
  // in the mid and wide shots but preserve each end and its tangent.
  const levels=[g]
  for(const index of [mid,far]){
   const lo=new T.BufferGeometry()
   for(const [key,a] of Object.entries(g.attributes))lo.setAttribute(key,a)
   lo.setIndex(index);lo.boundingSphere=g.boundingSphere
   levels.push(lo)
  }
  let level=0
  m.userData.frame=distance=>{
   if(distance<2.307)level=0
   else if(distance>4.293)level=2
   else if(distance>2.537&&distance<4.076)level=1
   m.geometry=levels[level]
  }
  m.receiveShadow=true;m.castShadow=shadow
  m.userData.character=true;m.userData.castDetail=shadow
  parent.add(m)
  motion?.attach(m,mobile)
  points=normals=attr=uv=rgb=tri=shaft=mid=far=null
  return m
 }
 return {strand,finish}
}

// The lightest fibres have a visible root and a very short terminal.
// Sweep in groups, following the curve of the helix instead of ending
// every strand along one straight line above the ear.
const margins=[
 [[64,1664,42],[72,1676,39],[77,1690,28],[80,1705,18]],
 [[67,1633,31],[72,1649,32],[78,1668,27],[81,1684,21]],
 [[69,1611,21],[73,1622,23],[78,1646,23],[81,1664,18]],
 [[73,1636,11],[76,1642,12],[78,1654,7],[80,1666,3]],
 [[75,1644,-4],[77,1650,-10],[81,1657,-18],[82,1674,-24]],
 [[74,1634,-20],[76,1639,-27],[78,1651,-37],[81,1664,-43]],
 [[69,1614,-27],[71,1620,-34],[75,1636,-45],[76,1648,-52]],
 [[63,1594,-29],[65,1602,-35],[70,1616,-46],[72,1635,-58]],
 [[56,1576,-29],[60,1582,-35],[64,1596,-46],[66,1613,-57]],
 [[46,1552,-32],[49,1560,-40],[55,1572,-51],[60,1588,-65]],
 [[37,1547,-47],[41,1554,-55],[44,1564,-66],[50,1584,-79]],
 [[20,1541,-62],[27,1549,-68],[31,1560,-75],[35,1576,-83]],
 [[0,1543,-67],[2,1548,-73],[8,1559,-80],[15,1574,-86]]
]
const margin=margins[0].map((_,i)=>shape(margins.map(row=>row[i])))
function hairline(fine,main){
 const rnd=random(903)
 const step=()=>rnd()*2-1
 const normal=new T.Vector3()
 for(const side of [-1,1])for(let j=0;j<101;j++){
  const u=(j+rnd())/101
  const arch=u>.25&&u<.51
  const kink=step()*2.36
  const reach=rnd()**2*(arch?1.84:u>.59?7.95:6.21)
  const gap=Math.sin(u*97.)*1.94+Math.sin(u*182.+side)*1.28
  const group=3+Math.floor(rnd()*6)
  for(let k=0;k<group;k++){
   const outlier=(k===0)
   const path=margin.map((c,i)=>{
    const loc=Math.max(0,Math.min(1,u+step()*.005+kink*i*.00244))
    const p=c.getPoint(loc)
    normal.set(p.x,0,p.z+8).normalize()
    p.addScaledVector(normal,(i===0?-.84:i===1?.83:i===2?1.12:-.64)+step()*1.84+(outlier?1.26:0))
    const lift=(reach+gap)*(i===0?1:i===1?.382:0)
    p.y+=step()*(outlier?3.47:1.46)-lift
    p.z+=step()*1.62+lift*.38+kink
    p.x*=side
    return p
   })
   if(outlier){
    // A few kinked ends return towards the nape. The rest lie close
    // against the skin, tucked under the thicker locks.
    const tip=path[0].clone()
    tip.y-=2.61+rnd()*(u>.63?9.21:4.28);tip.x+=side*(1.44+step()*2.68)
    tip.z+=step()*4.76
    path.unshift(tip)
   }
   const dye=pigment[Math.floor(rnd()*8)]
   const core=k===1&&j%2===0
   const width=core?.238:outlier?.055+rnd()*.074:.062+rnd()*.107
   const curve=new T.CatmullRomCurve3(path)
   const set=core?main:fine
   set.strand(curve,dye,width,.736,10,3,.015,1.151,1.247,.998)
  }
 }
}

// Short wisps follow the knot, then leave its surface and double back
// into the tie. Each family uses a common arc, with its own escaping
// strand and smaller hairs that lie closer to the parent lock.
function untucked(fine){
 const randomHair=random(59036),wiggle=()=>randomHair()*2-1
 const cinnamon=()=>pigment[3+Math.floor(randomHair()*7)]
 const swirl=(a,r,h)=>[-4+Math.cos(a)*r,1788+h,-54+Math.sin(a)*r*.909]
 for(let family=0;family<47;family++){
  const phase=2.39996*family
  const rise=32+23*randomHair()+10*Math.sin(phase*2.011)
  const skew=wiggle()*.46+.38
  const up=randomHair()>.42
  const free=family%4===0
  const spread=wiggle()*7.71
  const body=[
   swirl(phase,27,-32),swirl(phase-.14,58,-23+spread),
   swirl(phase,67+spread,3.21+spread),swirl(phase+.298,61+spread,rise*.712),
   swirl(phase+skew+.363,44,rise),swirl(phase+skew*1.257+.836,21,rise*.701),
   swirl(phase+skew*1.921+1.34,15,1)]
  if(up){
   body.reverse()
   body[1][1]+=7
  }
  const count=4+Math.floor(randomHair()*4)
  for(let j=0;j<count;j++){
   const open=j===0&&free
   const fuzz=open?8.3:j===1?4.94:2.16
   const total=open?5:7
   const shapeKeys=body.slice(0,total).map(([x,y,z],i)=>{
    const f=i/total
    const amp=fuzz*(Math.sin(Math.PI*f)+.171)
    const rise=(open?1.246:.16)*amp
    return [x+wiggle()*amp,y+wiggle()*amp+rise,z+wiggle()*amp]
   })
   const radius=(open?.101:.076)+randomHair()*.098
   fine.strand(shape(shapeKeys),cinnamon(),radius,.883,19,3,open?.405:.032,.939,.346,.23)
  }
 }
 // The brushed crown is interrupted by a few curved hairs which lift
 // clear of the bulk at different heights above the temples.
 const out=new T.Vector3(),origin=new T.Vector3(0,1661,-33)
 for(let i=0;i<143;i++){
  const side=i%2?1:-1
  const top=i%4<2
  const u=(top?.059:.307)+randomHair()*(top?.266:.488)
  const lift=7.82+randomHair()**3*11.1
  const bend=.068*wiggle()
  const end=i%7?6:5
  const keys=scalp.slice(0,end).map((row,j)=>{
   const f=j/5,arc=Math.sin(f*Math.PI)
   const knot=row.getPoint(Math.max(0,Math.min(1,u+arc*bend+.027*wiggle())))
   knot.x*=side
   out.copy(knot).sub(origin).normalize()
   knot.addScaledVector(out,arc*lift+(end===5&&j===4?6:0)+1.95*wiggle()-(j===0?6:1.73))
   knot.y+=wiggle()*2.2
   return knot
  })
  fine.strand(new T.CatmullRomCurve3(keys),cinnamon(),.067+randomHair()*.108,.827,17,3,end===5?.44:.035,.953,.429,.51)
 }
}

export function copperHair(skull,dew={value:new T.Vector4()},face=null,motion=new HairMotion()){
 const skin=face?forelockSurface(face):null
 const clock={dew,strandTime:{value:0},impulse:{value:0},wind:{value:0},focalPixels:{value:405},flyAmount:{value:1}}
 const m=silk(clock),foundation=spun(skull,m,motion),main=spun(skull,m,motion),fine=spun(skull,silk(clock,true),motion)
 const r=random(5856)
 const colour=(min=0,span=10)=>pigment[min+Math.floor(r()*span)]
 const sgn=()=>r()*2-1
 function trail(path,width,loose,number,tight=false,pinned=false){
  const n=path.length
  const lock=!pinned&&loose>.33?motion.guide(path,width):null
  for(let j=0;j<number;j++){
   const dense=j<number*.274
   const fringe=j>number*.881
   const rho=width*(dense?r()*.774:fringe?1.287+r()*.623:.64+.544*r())
   const base=j*2.4,drift=sgn()*.974
   const offsets=path.map(([x,y,z],i)=>{
    const f=i/(n-1),a=base+f*drift+Math.sin(f*4.994)*.541
    const w=rho*(.514+.486*smooth(f*5.37))*(1.-.431*smooth((f-.68)*4.74))
    const shake=(fringe?2.53:dense?.39:.941)*(tight?.562:1.)
    return [x+Math.cos(a)*w+sgn()*shake,y+Math.sin(a*2.+.713)*w*.57+sgn()*shake,z+w*Math.sin(a)*.873+sgn()*shake*.96]
   })
   // Start the locks on the scalp. The first bend eases flat against
   // the forehead before it rises into the swept part.
   const root=offsets[0]
   const planted=skin&&root[1]>1695&&root[2]>72&&Math.abs(root[0])<46
   if(planted){
    const depth=skin(root[0],root[1])
    if(depth!=null){
     root[2]=depth-(dense?7.171:3.873)
     root[1]+=dense?2.232:.681
     // Divide the bend between the first two guides so the broad
     // section turns gently before crossing a smaller strand.
     const tip=offsets[1]
     const x=.532*root[0]+.468*tip[0]
     const y=.54*root[1]+.46*tip[1]+1.717
     const scalp=skin(x,y)
     if(scalp!=null)offsets.splice(1,0,[x,y,scalp+1.069+(tip[2]-path[1][2])*.61])
    }
   }
   const sec=shape(offsets)
   const rad=dense?width*(.26+r()*.18):fringe?.113+r()*.146:.185+r()*.464
   const count=Math.ceil(n*(loose>.46?2.38:1.56))
   const batch=dense&&j%3===0?foundation:dense||j%4===0?main:fine
   batch.strand(sec,colour(0,dense?7:10),rad,dense?.62:.816,count,dense?6:4,pinned?.005:loose,fringe?.94:dense?.797:1.07,.62,planted?.971:0,lock)
  }
 }
 // Scalp and crown. Reinforce the contour with a band of smaller fibres
 // offset from the underlying locks by a fraction of a millimetre.
 const out=new T.Vector3()
 for(const side of [-1,1]){
  for(let i=0;i<448;i++){
   const coarse=i<83
   const u=coarse?(i+.4)/83:r()
   const tuft=coarse?0:r()**4*6.+.81
   const guide=scalp.map((row,j)=>{
    const f=j/5
    const dist=.021*Math.sin(5.316*u+f*4.6)*Math.sin(Math.PI*f)+.0082*Math.sin(u*83.+f*4.216)
    const p=row.getPoint(Math.min(1,Math.max(0,u+dist)))
    p.x*=side
    out.copy(p).sub(new T.Vector3(0,1644,-7)).normalize()
    p.addScaledVector(out,(coarse?-1.34:tuft+1.376)+(j===0?-2.61:0)+sgn()*.818)
    p.x+=sgn()*.987;p.z+=sgn()*1.171
    if(!j){
     p.y+=sgn()*(u<.411?4.116:coarse?4.84:10.48)
     if(u>.36){
      p.addScaledVector(out,coarse?-1.103:1.173)
      p.z+=sgn()*(coarse?2.316:4.711)
     }
    }
    if(skin&&j===0&&u<.32){
     const inset=1.-smooth((u-.186)/.134)
     if(coarse)p.y+=inset*4.64
     const z=skin(p.x,p.y)
     if(z!=null)p.z=mix(p.z,z-(coarse?13.199:i%3===0?6.3:4.3),inset)
    }
    if(j===2||j===3){p.x+=sgn()*.988;p.y+=2.133*Math.sin(21.*u+2.13*j)}
    return p
   })
   const curve=new T.CatmullRomCurve3(guide)
   const batch=coarse?foundation:i%3===0?main:fine
   batch.strand(curve,colour(0,coarse?6:10),coarse?4.117:.151+r()*.416,coarse?.864:.642,19,coarse?6:4,.021,coarse?.778:1.031,.62,.965)
  }
  trail([[side*63,1653,19],[side*79,1631,28],[side*79,1602,36],[side*74,1581,46],[side*82,1557,51],[side*93,1541,44],[side*96,1520,32]],4.674,.58,38)
  // Short fine hairs cross the irregular line of the temple.
  for(let j=0;j<211;j++){
   const u=.502*r(),guide=scalp.slice(0,4).map((row,i)=>{
    const p=row.getPoint(Math.min(1,Math.max(0,u+.019*Math.sin(i*1.17+u*5.2))))
    p.x*=side
    out.copy(p).sub(new T.Vector3(0,1632,-4)).normalize()
    p.addScaledVector(out,i===0?1.421+r()*7.87:1.07+r()*6.61)
    p.y+=i===0?-6.67+sgn()*8.18:sgn()*3.24
    if(i===0)p.z+=r()*4.9
    return p
   })
   const tone=colour(1,8),rad=.103+r()*.186
   if(skin&&u<.22)continue
   if(skin&&u<.357){
    const p=guide[0],z=skin(p.x,p.y)
    if(z!=null)p.z=z-.717
   }
   fine.strand(new T.CatmullRomCurve3(guide),tone,rad*.868,.863,9,3,.02,.879,.51,.974)
  }
  trail([[side*63,1662,38],[side*76,1632,34],[side*80,1604,37],[side*75,1583,53],[side*67,1569,65],[side*65,1541,74]],6.594,.43,38)
  trail([[side*54,1657,29],[side*72,1611,49],[side*71,1596,62],[side*78,1569,58],[side*92,1553,44],[side*95,1521,35],[side*83,1502,21]],2.866,.57,29)
 }
 for(const [width,path]of locks)trail(path,width,1.,Math.floor(55+width*5.824),false,path.at(-1)[2]<0)
 // The side sweeps share an underlayer. Work across the parting here
 // so neither split in the combed hair exposes the cranial mesh below.
 for(const row of [0,13]){
  const guides=sweep[row]
  for(let j=0;j<103;j++){
   const coarse=j<19
   const f=coarse?(j-9)/9:sgn()
   const path=guides.map(([x,y,z],i)=>{
    const k=i/5,a=Math.sin(3.861*k+f)
    const spread=row===0?9+Math.abs(x):9+14*Math.sin(Math.PI*k)
    const gap=row===0?1.354:0
    const p=new T.Vector3(f*spread+2.7*a+sgn()*.523,y+gap,z+sgn()*.823)
    out.set(0,p.y-1644,p.z+7).normalize()
    p.addScaledVector(out,(coarse?-.32:2.57+r()*2.47)-1.02*Math.sin(f*8.+.93))
    if(skin&&row===0){
     const bend=2.561*Math.sin(14*f+.77)+1.144*Math.sin(18.26*j)
     if(!i){
      p.y+=bend+3.62*Math.abs(f)+(coarse?8.41:1.38)
      p.x*=coarse?.72:.97
      p.z=skin(p.x,p.y)-(coarse?15.722:j%3===0?8.48:6.74)
     }else if(i===1){
      p.y+=bend*.371+.83
      p.z+=bend*.469-(coarse?4.327:.81)
     }
    }
    return p
   })
   const curve=new T.CatmullRomCurve3(path)
   const batch=coarse?foundation:j%3===0?main:fine
   batch.strand(curve,colour(0,coarse?5:9),coarse?3.47:.158+r()*.229,.827,16,coarse?6:4,.021,coarse?.746:.984,.62,.961)
  }
 }
 // A few loops untuck on the shade side of the bun. They pick up the
 // lamp's fine rim without making the mass of the hair uniformly bright.
 for(const side of [-1,1])for(let j=0;j<27;j++){
  const dx=side*(32+r()*29),dz=r()*12
  const trail=[[dx*.31,1768,-42],[dx,1763,-53],[dx*1.23,1763+r()*26,-85-dz],[dx*.97,1807+r()*24,-92+dz],[dx*.41,1820+r()*24,-95+dz],[dx*.07,1816,-74]]
  const curve=shape(trail)
  fine.strand(curve,colour(1,9),.081+r()*.153,.88,21,4,.147,.987)
 }
 // A loosely folded bun. The inner turns pass through the elastic before
 // returning to the outside in the opposite direction.
 for(let j=0;j<14;j++){
  const a=j*TAU/14
  const guide=[]
  for(let i=0;i<=9;i++){
   const f=i/9,t=TAU*f
   const r=37.66-21.86*Math.cos(t)+3.22*Math.sin(t*2+a*5)
   const u=a+1.21*f+.171*Math.sin(f*4.361+j*.6)+.054*Math.sin(j*13.762+i*2.347)
   guide.push([Math.cos(u)*r-3.3,1788-(35.191+4.143*Math.sin(j*2.762))*Math.sin(t)+Math.sin(u*2+.15)*10.513,-53+Math.sin(u)*r*.82+7.31*Math.cos(t)])
  }
  trail(guide,14.36,.013,42,true)
 }
 for(let j=0;j<4;j++){
  const guide=Array.from({length:13},(_,i)=>{
   const a=j*1.7+i*.424,s=55.4+4.67*Math.sin(a*3.4+j)
   return [-3+s*Math.sin(a),1772+i*.879+j*5.97+14.27*Math.sin(a+j),-48+.914*s*Math.cos(a)]
  })
  trail(guide,4.153,.046,26,true)
 }
 if(skin)temples(skin,fine,pigment)
 hairline(fine,main)
 untucked(fine)
 const base=foundation.finish(true)
 const inner=main.finish(false)
 inner.name='Copper · loose locks'
 inner.layers.set(1)
 const flyaways=fine.finish(false)
 flyaways.onBeforeRender=renderer=>{clock.focalPixels.value=.5*renderer.domElement.height}
 flyaways.layers.set(1)
 inner.layers.enable(13)
 return (g,close,distance=0)=>{
  base.userData.frame(distance)
  inner.userData.frame(distance)
  clock.strandTime.value=g.age
  clock.impulse.value=Math.min(1,g.speed/6)
  clock.wind.value=Math.sin(g.age*.935)*.42+Math.sin(g.age*3.7)*.22+clock.impulse.value*Math.sin(g.age*7.1)*.43
  clock.flyAmount.value=1.-smooth((distance-1.86)/.921)
  flyaways.visible=close&&clock.flyAmount.value>.002
  motion.tick(skull,g,dew.value.y)
  if(close)inner.layers.enable(13)
  else inner.layers.disable(13)
 }
}

// The sisters have the same red pigment. Yun's part is much farther
// to the left. Most of her hair is tucked inside the heavy fur hood.
export function nellsHair(skull){
 const clock={strandTime:{value:0},impulse:{value:0},wind:{value:0},focalPixels:{value:405},flyAmount:{value:1}}
 const coarse=spun(skull,silk(clock)),soft=spun(skull,silk(clock,true))
 const r=random(52115),wave=()=>r()*2-1
 function trace(knots,width,count,motion=.021){
  for(let i=0;i<count;i++){
   const broad=i<count*.196
   const angle=i*2.39996
   const spread=broad?.744:1.124+.48*r()
   const reach=width*spread*Math.sqrt(r())
   const guide=knots.map(([x,y,z],k)=>{
    const f=k/(knots.length-1),a=angle+f*.425
    const drift=(broad?.283:.627)*wave()+.119*width*Math.sin(f*5+angle)
    return [x+reach*Math.sin(a)+drift,y+reach*Math.cos(a)-.172*k+drift,z+.927*reach*Math.cos(a+.43)+wave()*1.173]
   })
   const colour=pigment[Math.floor(r()*(broad?6:10))]
   const path=shape(guide),radius=broad?.66+.342*width:.194+.331*r()
   const bunch=broad?coarse:soft
   bunch.strand(path,colour,radius,.812,knots.length*2,broad?6:4,motion,broad?.541:.846,.547)
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<10;i++){
   const h=(i+.5)/10
   trace([
    [-17,1680+21*h,112-15*h],[-16+side*21,1695+17*h,127-h*7],
    [side*36-10,1685+21*h,125-8*h],[side*(56+3*h)-1,1669+26*h,111-8*h],
    [side*(69+9*h),1644+24*h,86-7*h],[side*(80+7*h),1618+16*h,54-18*h],
    [side*77,1587+11*h,32],[side*72,1539,7]],7.1,22)
  }
  for(let j=0;j<9;j++){
   const q=j/8,x0=side>0?-14:0
   const x=x0+(side*66-x0)*q
   trace([[x,1684-12*q,107-21*q*q],[x+6*side,1704-11*q,119-16*q*q],
    [x*.931+7*side,1727,113],[x*.861,1746,93],[x*.48,1741,36]],6.8,19)
  }
  trace([[side*37,1694,118],[side*61,1674,111],[side*66,1648,92],
   [side*70,1626,78],[side*66,1601,97],[side*72,1584,101],[side*88,1556,94],
   [side*86,1514,68]],3.1,51,.534)
  trace([[side*51,1674,99],[side*62,1665,112],[side*58,1640,117],[side*62,1618,104],
    [side*72,1607,94],[side*72,1596,98]],1.37,19,.751)
 }
 trace([[-18,1697,119],[-10,1694,131],[17,1682,134],[40,1675,126],[54,1656,116],[59,1634,115],[54,1613,117]],3.37,41,.254)
 trace([[-16,1702,118],[-19,1686,129],[-9,1678,130],[13,1673,128],[27,1662,128]],.939,17,.131)
 const root=coarse.finish(true),wisp=soft.finish(false)
 root.name='Yun · winter parting'
 wisp.name='Yun · loose strands'
 wisp.layers.set(1)
 wisp.onBeforeRender=renderer=>{clock.focalPixels.value=.5*renderer.domElement.height}
 return (g,close,distance=0)=>{
  root.userData.frame(distance)
  clock.strandTime.value=g.age
  clock.wind.value=Math.sin(g.age*1.161)*.22+.31*Math.sin(g.age*1.724)
  clock.flyAmount.value=1.-smooth((distance-1.86)/.921)
  wisp.visible=close&&clock.flyAmount.value>.002
 }
}

// Rook pins her hair below the backs of her glasses. The temple bands
// come from a continuous parting, so arcs meet the knot even in profile.
export function silverHair(skull){
 const clock={strandTime:{value:0},impulse:{value:0},wind:{value:0},focalPixels:{value:405},flyAmount:{value:1}}
 const core=spun(skull,silk(clock)),wisps=spun(skull,silk(clock,true))
 const random01=random(121315),sgn=()=>2*random01()-1
 const palette=[0x34282a,0x44363b,0x3b3234,0x5f504f,0x6e5b51,0x75605d,0x918787,0xb9ae9c,0xc2b2a0].map(c=>new T.Color(c))
 const row=[
  [[21,1686,111],[6,1714,133],[-5,1748,104],[-3,1778,44],[1,1780,-19],[2,1744,-61],[3,1692,-82],[0,1643,-77]],
  [[24,1687,112],[8,1721,130],[37,1748,111],[39,1766,46],[39,1769,-13],[36,1733,-73],[26,1695,-89],[9,1640,-83]],
  [[17,1686,117],[36,1701,125],[61,1723,96],[74,1734,45],[68,1730,-22],[56,1707,-76],[42,1667,-91],[20,1646,-92]],
  [[33,1687,110],[47,1684,119],[71,1694,96],[87,1701,36],[86,1691,-23],[69,1676,-72],[47,1655,-84],[22,1633,-81]],
  [[53,1663,86],[61,1667,101],[75,1679,83],[89,1682,28],[88,1673,-26],[74,1662,-69],[45,1641,-83],[15,1612,-86]],
  [[66,1627,52],[74,1637,71],[84,1661,61],[92,1661,23],[88,1657,-23],[78,1649,-55],[49,1627,-76],[18,1621,-91]],
  [[68,1631,24],[75,1644,28],[82,1648,26],[86,1652,-6],[83,1637,-21],[77,1619,-46],[57,1614,-68],[19,1613,-87]],
  [[58,1582,-6],[62,1593,-8],[71,1599,-17],[73,1608,-32],[68,1591,-45],[65,1587,-64],[47,1596,-79],[24,1611,-94]],
  [[46,1543,-1],[48,1558,-10],[49,1562,-27],[57,1566,-36],[54,1567,-51],[42,1578,-67],[31,1594,-77],[15,1615,-93]],
  [[0,1535,-17],[0,1541,-24],[1,1546,-37],[1,1550,-51],[1,1559,-61],[0,1574,-72],[0,1591,-85],[0,1618,-91]]
 ]
 const contours=row[0].map((_,i)=>shape(row.map(k=>k[i])))
 for(const side of [-1,1]){
  for(let i=0;i<439;i++){
   const solid=i<114,t=solid?(i+.359)/114:random01()
   const f=t*5.26,crest=1-smooth(t*2.25)
   const loose=solid?0:1+random01()**2*6.54
   const seed=sgn()*1.417,clump=Math.sin(23.43*t+.8)+.41*Math.sin(63*t)
   const section=contours.map((guide,k)=>{
    const q=guide.getPoint(Math.min(1,Math.max(0,t+.015*Math.cos(f*12.667+.511*k)+.013*Math.sin(1.161*k+f)+.016*clump*Math.sin(.711*k+1.13))))
    if(side<0){
     q.x=-q.x+41*crest*(1.-smooth(k/5))
     q.y+=crest*3.71*Math.sin(k)
     q.z+=3.13*crest
    }
    const tangent=q.clone().sub(new T.Vector3(0,1640,8)).normalize()
    q.addScaledVector(tangent,loose+1.214*sgn()+2.721*clump+2.3*Math.sin(3*k+seed))
    q.y-=9.5*smooth((q.y-1714)/63)
    q.x+=3.711*Math.sin(1.514*k+t*8+seed)*smooth(k/1.5)
    q.x+=1.916*sgn()
    q.y+=1.722*sgn()
    return q
   })
   const lock=solid?core:wisps
   lock.strand(new T.CatmullRomCurve3(section),palette[Math.floor(random01()*(solid?6:9))],
     solid?3.1+1.363*random01():.19+.579*random01(),.807,21,solid?6:4,.062,solid?.77:.947)
  }
  // Loose curls in front of the arms of the spectacles.
  for(let j=0;j<49;j++){
   const x=side*(59+sgn()*3.14),b=sgn()*4.11
   const arc=[[x*.55,1696,111+b],[x,1671+b,104+b],[x*1.15,1652+b,74+b],
    [x*1.18,1634+b,65+b],[x*1.11,1617+b,79+b],[x*1.16,1594+b,66+b],[x*1.29,1581+b,59+b]]
   wisps.strand(shape(arc),palette[j%9],.13+.471*random01(),.841,16,4,.221)
  }
 }
 for(let j=0;j<276;j++){
  const a=j*2.39996
  const soft=j>120
  const arc=Array.from({length:11},(_,i)=>{
   const f=i/10,b=f*2*Math.PI
   const radius=37-22*Math.cos(b)+(soft?4:0)+sgn()*1.639
   const u=a+1.376*f
   return [radius*Math.sin(u),1628+radius*.852*Math.cos(u),-104+32*Math.sin(b)+Math.sin(a*4.+f)*8.1]
  })
  const lock=soft?wisps:core
  lock.strand(shape(arc),palette[j%(soft?9:5)],soft?.554:4.33,.829,21,soft?4:6,.006,.801)
 }
 const hair=core.finish(true),loose=wisps.finish(false)
 hair.name='Rook · silver chignon';loose.name='Rook · strands'
 loose.layers.set(1)
 loose.onBeforeRender=renderer=>{clock.focalPixels.value=.5*renderer.domElement.height}
 return (g,close,distance=0)=>{
  hair.userData.frame(distance)
  clock.flyAmount.value=1.-smooth((distance-1.86)/.921)
  loose.visible=close&&clock.flyAmount.value>.002
  clock.strandTime.value=g.age
  clock.wind.value=.09*Math.cos(g.age*1.417)
 }
}
