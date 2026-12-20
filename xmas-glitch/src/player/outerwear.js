import * as T from 'three'
import {smooth,TAU} from '../adventure/math.js'

// Each cut has a complete shoulder yoke under the collar. Both sleeves
// overlap the armholes and taper onto the actual hand bones, so an elbow
// can flex around a gift without opening the coat at the shoulder.
const wardrobe=new Map()
const lowerHalf=new WeakMap()
const profiles=[
 // height, half width, back depth, chest depth, pleat height
 [1062,179,136,141,4],[1089,179,128,139,5],[1112,173,121,132,4],
 [1144,157,108,123,3],[1171,153,102,115,3.6],[1181,156,102,118,3.2],
 [1201,158,105,123,3.6],[1229,161,109,128,5.6],[1254,169,117,133,4],
 [1287,178,124,149,3.1],[1324,184,131,158,3],[1352,186,132,153,2.9],
 [1369,183,129,146,3.7],[1387,186,124,142,3.4],[1404,197,121,136,3.4],
 [1421,201,117,126,3.3],[1437,200,111,117,2.9],[1448,193,106,111,2.1],
 [1458,178,97,102,1.5],[1467,154,91,94,1.6],[1479,123,82,84,1.4],
 [1493,91,71,72,1],[1503,52,46,46,.5],[1496,7,6,6,.3]
]
const cuff=[
 // distance above upper arm joint toward hand, sleeve radius, forward ease
 [-.172,11,1],[-.113,44,1],[-.071,56,1.11],[.012,69,1.129],
 [.107,76,1.164],[.179,76,1.163],[.252,74,1.155],[.281,72,1.164],[.334,75,1.182],
 [.429,72,1.16],[.51,70,1.147],[.567,73,1.12],[.617,69,1.12],[.663,75,1.1],
 [.709,68,1.143],[.78,71,1.074],[.881,63,1.096],[.936,71,1.083],[1.018,62,1.125],
 [1.112,69,1.061],[1.164,61,1.109],[1.218,64,1.077],[1.363,61,1.076],
 [1.617,54,1.069],[1.746,51,1.096],[1.787,56,1.017],[1.851,56,1.095],
 [1.875,58,1.071],[1.902,51,1.055],[1.964,52,1.064],[1.979,49,1.037],
 [1.986,31,1.035],[1.949,6,1]
]
const pos=new T.Vector3(),offset=new T.Vector3(),basis=new T.Vector3(),across=new T.Vector3()
const axis=new T.Vector3(),front=new T.Vector3(0,0,1)
const sides=[-1,1]
const cross=(r,q,a)=>Math.sign(r)*Math.abs(r)**q*a
function hem(cut){
 if(cut===0)return [[997,164,131,132,1],[995,207,163,164,1],[1003,212,169,169,1],[1035,199,154,152,3]]
 const height=cut===1?916:815
 return [[height+13,173,152,156,1],[height+4,217,173,179,2],[height,232,183,191,3.1],
  [height+17,232,184,192,3.1],[(height+995)*.5,222,175,173,4],[1014,211,156,159,4]]
}
function tailor(shell,cut,fitted){
 const bones=shell.skeleton.bones,byName=Object.fromEntries(bones.map((b,i)=>[b.name,i]))
 const key=cut+'-'+!!fitted+'-'+bones.map(o=>o.name).join('/')
 if(wardrobe.has(key))return wardrobe.get(key)
 const g=new T.BufferGeometry(),xyz=[],tint=[],index=[],weights=[],bind=[]
 function vertex(x,y,z,colour,blend){
  xyz.push(.001*x,.001*y,.001*z)
  tint.push(...colour)
  const total=blend.reduce((s,v)=>s+v[1],0)
  for(let i=0;i<4;i++){
   const pair=blend[i]
   bind.push(pair?byName[pair[0]]:0);weights.push(pair?pair[1]/total:0)
  }
 }
 function ring(steps,sections,draw,reverse=false){
  const first=xyz.length/3
  for(let j=0;j<steps;j++){
   for(let i=0;i<sections;i++){
    draw(i*TAU/sections,j,i)
    if(!j)continue
    const n=first+(j-1)*sections
    const a=n+i,b=n+(i+1)%sections
    if(reverse)index.push(a,a+sections,b,b,a+sections,b+sections)
    else index.push(a,b,a+sections,b,b+sections,a+sections)
   }
  }
 }
 function bodyBind(x,y){
  if(y<1064){
   const leg=(1-smooth((y-838)/222))*.667,r=smooth((x+73)/146)
   return [['Hips',1-leg],['LeftUpLeg',leg*r],['RightUpLeg',leg*(1-r)]]
  }
  if(y<1181){const t=smooth((y-1064)/117);return [['Hips',1-t],['Spine02',t]]}
  if(y<1293){const t=smooth((y-1181)/112);return [['Spine02',1-t],['Spine01',t]]}
  const top=smooth((y-1293)/119)
  const sleeve=.301*smooth((Math.abs(x)-106)/93)*smooth((y-1365)/80)
  return [['Spine01',1-top],['Spine',top-sleeve],[x>0?'LeftShoulder':'RightShoulder',sleeve]]
 }
 const rows=hem(cut).concat(profiles),steps=fitted?92:52
 function fit(row,a){
  const [h,r,back,fore,variance]=row
  const sn=Math.sin(a),cs=Math.cos(a)
  const open=smooth((1120-h)/242)
  const bag=cut===0?1.046:cut===1?.994:1.01
  // Compression under the shoulder runs diagonally into the armhole.
  const gather=smooth((h-1230)/174)*smooth((1491-h)/56)*smooth((Math.abs(sn)-.27)/.42)
  const tuck=Math.sin(16*a+h*.03+Math.cos(h*.062+a*5))*.63+Math.sin(19*a+h*.051)*.35
  const roll=variance*(Math.sin(7*a+h*.003)+.491*Math.sin(13*a+h*.011)+tuck*gather*2.24)
  const x=cross(sn,.923,r*bag+roll)
  const y=h+open*(7*Math.cos(2*a)+3*Math.sin(6*a-.4))+4*Math.sin(a+.15)
  const z=cross(cs,.886,(cs>0?fore:back)*bag+roll+open*16*Math.abs(sn))
  return [x,y,z,.879+.041*roll]
 }
 ring(rows.length,steps,(a,j,i)=>{
  const [x,y,z,ao]=fit(rows[j],a)
  const weave=j<2?.51:i===steps/2?.616:ao
  const belt=(cut===0&&j>=1&&j<=3)||(cut===2&&y>1168&&y<1207)
  vertex(x,y,z,[weave*(belt?.611:1),belt?.33:0,0],bodyBind(x,y))
 })
 // The placket buttonholes follow the rib cage, even on a turn.
 ring(rows.length-1,6,(a,j)=>{
  const [,y,z]=fit(rows[j],0)
  const x=2+16*Math.sin(a)
  vertex(x,y,z+7*Math.cos(a),[.88+.18*Math.cos(a),.153,0],bodyBind(x,y))
 })
 for(let j=4;j<rows.length-5;j+=3){
  const [x,y,z]=fit(rows[j],0)
  ring(4,9,(a,i)=>{
   const rad=[.01,1,.922,.01][i]*(cut===2?10.5:7.6)
   vertex(x+2+rad*Math.sin(a),y+rad*Math.cos(a),z+6+i*2.33,[1,.66,.924],bodyBind(x,y))
  },true)
 }
 for(const side of sides){
  const id=side===1?'Left':'Right'
  const A=new T.Vector3(side*157,1417,-19),B=new T.Vector3(side*258,1238,-36),C=new T.Vector3(side*407,1043,25)
  const AB=B.clone().sub(A),BC=C.clone().sub(B)
  ring(cuff.length,fitted?39:21,(a,j)=>{
   const [u,w,f]=cuff[j]
   pos.copy(u<1?A:B).addScaledVector(u<1?AB:BC,u<1?u:u-1)
   axis.copy(AB).lerp(BC,smooth((u-.69)/.62)).normalize()
   across.crossVectors(front,axis).normalize();basis.crossVectors(axis,across)
   const sin=Math.sin(a),cos=Math.cos(a)
   const bunch=Math.exp(-7*(u-.91)**2)
   const fold=(Math.sin(7*a+u*21.6+side*2.1)+.57*Math.cos(11*a+Math.sin(13*u)+u*9))*(1.93+1.76*bunch)
   const r=(w+Math.sin(3*a+u*7.061)*2.96+Math.sin(7*a+u*2.17)*1.747+fold)*(cut===0?1.036:1)
   offset.copy(across).multiplyScalar(sin*r).addScaledVector(basis,cos*r*f)
   offset.addScaledVector(axis,cos*bunch*17*Math.sin(4*a+u*5.01))
   pos.add(offset)
   pos.y-=smooth((.22-u)/.33)*Math.max(0,offset.x*side)*.212
   const upper=smooth((u-.02)/.53),lower=smooth((u-.688)/.59)
   const shade=.816+.12*Math.cos(a*4+u*1.67)+bunch*.038*(r-67)+.036*fold
   vertex(pos.x,pos.y,pos.z,[Math.max(.31,shade*(u>1.898?.53:1)),u>1.893?.6:0,0],
    [[id+'Shoulder',1-upper],[id+'Arm',upper-lower],[id+'ForeArm',lower]])
  },true)
 }
 for(const [name,array,size]of [['position',xyz,3],['tailoring',tint,3],['skinWeight',weights,4]])g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bind,4))
 g.setIndex(index);g.computeVertexNormals()
 wardrobe.set(key,g)
 return g
}

function clothing(surface,hue,fault){
 const m=new T.MeshStandardMaterial({roughness:.877,metalness:0})
 m.name='Fulled wool'
 m.onBeforeCompile=s=>{
  s.uniforms.weft={value:surface.albedo}
  s.uniforms.pile={value:surface.normal}
  s.uniforms.coat=hue;s.uniforms.fracture=fault
  s.vertexShader='uniform float fracture; attribute vec3 tailoring; varying vec3 tailoringDetails,localP;\n'+s.vertexShader
    .replace('#include <begin_vertex>',`#include <begin_vertex>
     localP=position;tailoringDetails=tailoring;
     transformed.x+=fracture*sin(floor(position.y*36.)*9.1)*.07;`)
  s.fragmentShader='varying vec3 tailoringDetails,localP; uniform vec3 coat; uniform float fracture; uniform highp sampler2DArray weft,pile;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 panel=tailoringDetails;
    vec2 weaveCoord=vec2(localP.x+localP.z*.626,localP.y-.17*localP.z);
    weaveCoord+=sin(weaveCoord.yx*31.+.63*sin(weaveCoord*56.))*.0026;
    vec3 uvw=vec3(weaveCoord*3.847,10.);
    vec3 fibre=texture(weft,uvw).rgb;
    vec3 flecks=texture(pile,uvw).rgb;
    vec2 k=abs(fract(weaveCoord*11.54)-.5);
    float thread=1.-smoothstep(.012,.036,min(k.x,k.y));
    float nap=1.-smoothstep(.0031,.0087,length(fwidth(weaveCoord)));
    float fly=fract(52.98*fract(dot(floor(weaveCoord*1530.),vec2(.06711,.00583))));
    float fleck=sin(weaveCoord.y*1472.+5.27*sin(weaveCoord.x*369.)+4.*fly);
    vec3 wool=(coat+vec3(.008,.006,.005))*panel.x*(.971+fibre*.883)*(.732+.533*flecks.r);
    wool*=1.+(.507*(fly-.5)+.186*fleck)*nap;
    vec3 button=vec3(.717,.426,.179);
    vec3 trim=mix(vec3(.016,.011,.009),button,panel.z);
    diffuseColor.rgb=mix(wool,trim,panel.y);
    diffuseColor.rgb*=1.-.76*fracture;
    diffuseColor.rgb+=.136*thread*min(.52,coat.r)*(1.-smoothstep(1.,5.,length(vViewPosition)));
    totalEmissiveRadiance+=(fracture*step(.845,fract(localP.y*143.)))*vec3(.14,.7,.85);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(.832+fibre.r*.076,.276,panel.y*panel.z);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+vec3(flecks.xy-.5,.0)*.183*(1.-panel.z)+vec3(fly-.5,fleck*.42,.0)*nap*.22);`)
 }
 m.customProgramCacheKey=()=> 'FulledWool'
 return m
}

export function overcoat(body,surface,coat,fracture,cut,fitted=false){
 const original=body.geometry
 if(!lowerHalf.has(original)){
  const garment=original.clone(),p=garment.attributes.position,idx=garment.index
  const sewn=[]
  for(let i=0;i<idx.count;i+=3){
   const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2)
   const keep=j=>p.getY(j)<(Math.abs(p.getX(j))>.304?1.119:1.066)
   if(keep(a)||keep(b)||keep(c))sewn.push(a,b,c)
  }
  garment.setIndex(sewn)
  lowerHalf.set(original,garment)
 }
 body.geometry=lowerHalf.get(original)
 const upper=new T.SkinnedMesh(tailor(body,cut,fitted),clothing(surface,coat,fracture))
 upper.name='Winter overcoat'
 upper.position.copy(body.position)
 upper.quaternion.copy(body.quaternion)
 upper.scale.copy(body.scale)
 upper.bind(body.skeleton,body.bindMatrix)
 upper.boundingSphere=body.boundingSphere
 upper.castShadow=upper.receiveShadow=true
 body.parent.add(upper)
}
