import * as T from 'three'
import {skinGLSL} from './complexion.js'
import {mix,smooth} from '../adventure/math.js'

// Register the new facial cage to the approved, rigged head. These are
// measurements of the eye sockets, brow, jaw and mouth in bind pose, in m.
const bridge=1.6355
export function register(point){
 const x=point.x,y=point.y-1.64
 const nose=Math.exp(-x*x*1550-600*(y+.033)**2)
 const lower=smooth((-y-.036)/.062)
 const temples=smooth((Math.abs(x)-.048)/.021)
 const lids=Math.exp(-1052*y*y)
 const z=point.z-.0271+.0031*lids-.0021*lower+.00065*nose
 const throat=(1-smooth((point.y-1.556)/.021))*(1-smooth((point.z-.024)/.031))
 const high=bridge+y*mix(1.138,1.018,smooth((y+.009)/.031))-.0031*nose
 // The scan tapers in beneath the jaw. Preserve the sweep of the
 // sternocleidomastoid instead of pinching the skin below each ear.
 const taper=(1-smooth((high-1.547)/.028))*smooth((z+.066)/.025)*(1-smooth((z+.021)/.029))
 const width=x*mix(1.077,.901,Math.max(temples*.412,lower*.88))*(1-.144*throat)
 const muscle=(.0464+.005*smooth((high-1.524)/.036))*Math.sqrt(Math.max(0,1-((z+.014)/.054)**2))
 const half=mix(width,Math.sign(x)*muscle,taper*smooth((Math.abs(x)-.011)/.012))
 const u=Math.abs(half)*1000,t=(bridge-high)*1000
 const front=smooth((z-.055)/.036)
 // Register the profile as well as the front projection. Only the soft
 // tissue moves. Preserve the sockets, oral cavity, cranium and ear.
 const bump=(cx,cy,sx,sy)=>Math.exp(-(((u-cx)/sx)**2+((t-cy)/sy)**2))*front
 const tip=bump(0,36,14,17),bridgeTop=bump(0,16,8,16)
 const septum=bump(0,46,5,5),wing=bump(11,39,5,6.5)
 const cheek=bump(39,33,19,22),lip=bump(0,79,13,6)
 const x1=half*(1.-.033*bump(22,71,8,9)+.019*wing+.044*bump(46,66,22,28))
 const lid=bump(33,6.58,14.67,3.87)
 const rise=-1.46*tip+1.63*septum-.51*wing-.295*cheek+.941*lid
 const relief=-3.14*tip-1.37*bridgeTop-.77*septum+.739*wing+1.57*cheek+1.196*lip+.734*lid
 // Follow the top of the globe as the lid opens. The upper peak
 // sits a little outside the pupil. The tear duct is lower than the
 // canthus by the temple. Re-evaluate the same arcs on every shape.
 const upper=bump(33.8,-4.63,10.9,5.58)
 const inside=bump(19.88,.89,3.97,4.02)
 const corner=bump(47.93,.71,6.13,6.32)
 const eyes=smooth((z-.069)/.0101)
 const edge=eyes*(1.228*upper-1.87*inside+1.18*corner)
 const contour=(t-.39-edge*.5)*edge*.043
 const spread=(.412*corner-.452*inside)*eyes
 // Fit the exposed rim, tarsal plate and the crease as a continuous
 // field in millimetres. This also moves the inside wall of the lid
 // so that the globe stays seated through a blink.
 const canthus=bump(48.8,.3,3.94,5.8)
 const duct=bump(19.7,2.8,5.43,4.69)
 const arch=bump(28.2,-5.24,8.16,4.6)
 const lateral=bump(42.3,-4.88,6.24,4.71)
 const bag=bump(36.6,6.,7.43,4.4)
 const sweep=bump(23.2,5.48,7.8,4.46)
 const angle=Math.sign(x1)
 const aperture=eyes*(.591*arch-.823*lateral-.784*canthus-1.19*duct+.583*sweep-.687*bag+.28*bump(22,5.39,4.,3.8))
 const fold=bump(34,-8.4,13.3,1.64)
 const plate=bump(35,-6.23,12.4,1.71)
 const orbital=eyes*(-.651*fold+.414*plate+.154*bag+.217*canthus+.109*sweep)
 // Keep the original dental rows and the collars locked. A little
 // fullness just outside the mouth, an asymmetrical cupid's bow and
 // a softer turn towards the chin change the profile in moving light.
 const jaw=bump(20,104,24,18)
 const chin=bump(0,119,31,12)
 const bow=bump(5.8,65,4.36,4.75)
 const smiling=bump(23.8,72,7.9,6.4)
 const alar=bump(12,43,6.3,7.7)
 const mid=bump(7,32,13.2,17)
 const side=angle*(.232*cheek-.235*smiling-.101*lateral+.28*bow)
 const sculptY=1.64*chin+.964*jaw+.752*bow+.577*smiling+.762*tip+.382*alar+side
 const sculptZ=-1.84*chin-1.12*jaw-1.74*mid-.668*tip-.336*alar-.981*bump(0,66,10.8,7.4)
  +.481*bow+1.22*bump(12,78,11,7.54)+.948*bump(31,58,16,22)
 const sculptX=spread+eyes*(.283*canthus-.507*duct)-1.76*jaw+.641*cheek+.224*smiling
 return point.set(x1-.0008+angle*sculptX*.001,high+(rise+edge+aperture+sculptY)*.001,z+(relief+contour+orbital+sculptZ)*.001)
}

const matcap=`
 uniform sampler2D albedo2;
 varying vec3 vHead;
 varying vec3 vLocal;
 vec3 pigment(vec3 original,out float lip,out float eyelid){
  vec3 p=vHead;
  float t=1.6355-p.y;
  float x=p.x+.0008;
  float u=.507+x*(4.77+.29*smoothstep(.001,.038,t));
  float v=.413+t*mix(4.48,4.812,smoothstep(.017,.051,t));
  float dd=abs(x)-.0332;
  vec2 socket=vec2(dd,t);
  float rim=length(socket*vec2(.46,1.));
  float interior=smoothstep(.054,.087,p.z+.287*abs(p.x))*(1.-smoothstep(.044,.073,abs(p.x)));
  float coverage=interior*(1.-smoothstep(1.679,1.699,p.y))*smoothstep(1.512,1.54,p.y);
  vec2 coord=vec2(u,1.-v);
  vec3 albedo=texture2D(albedo2,coord).rgb;
  // The globes, tear line, lids and the mouth opening are three-dimensional.
  // Interpolate adjacent pigment through their empty photographic regions.
  vec3 browBone=texture2D(albedo2,vec2(u,.644+.007*smoothstep(.004,.024,abs(dd)))).rgb;
  vec3 cheekBone=texture2D(albedo2,vec2(u,.524-.009*smoothstep(.0,.02,abs(dd)))).rgb;
  vec3 orbital=mix(browBone,cheekBone,smoothstep(-.002,.005,t));
  float sweep=t+dd*.078;
  float lidFold=length(vec2(dd*.375,sweep+.0016));
  float wet=1.-smoothstep(.0058,.0121,lidFold);
  eyelid=wet*interior;
  albedo=mix(albedo,orbital*vec3(1.077,.947,.929),wet);
  // Measure along the rest-pose lid in millimetres. The shadow and
  // liner stay with their individual triangles when the upper lid folds.
  float sx=dd*1000.,sy=.35-t*1000.;
  float insideEye=max(.0,.38-sx);
  float outsideEye=max(.0,sx-.38);
  float browArc=6.13-.0436*insideEye*insideEye-.0181*outsideEye*outsideEye;
  float influence=interior*smoothstep(.077,.082,p.z+.00027*sx);
  float across=smoothstep(-15.2,-7.,sx)*(1.-smoothstep(11.,16.,sx));
  float crease=sy-browArc-2.54-smoothstep(-4.,13.,sx)*.636;
  float fold=(1.-smoothstep(.084,1.113,abs(crease)))*across*influence;
  float shade=(1.-smoothstep(.218,3.67,abs(crease-.31)))*across*influence;
  albedo*=1.-vec3(.286,.383,.42)*fold-vec3(.082,.167,.172)*shade;
  float lipDist=length(vec2(x*.458,t-.0712));
  lip=(1.-smoothstep(.008,.0127,lipDist))*coverage;
  vec3 pigments=albedo*vec3(1.08,1.122,1.146);
  // Pad the cut of the UV island under the ear. At glancing angles the
  // last mip otherwise samples the dark atlas gutter under the jaw.
  float jaw=(1.-smoothstep(.009,.052,p.z))*(1.-smoothstep(1.558,1.587,p.y));
  original=mix(original,vec3(.667,.377,.254),jaw);
  vec3 tone=mix(original*.85,pigments,coverage);
  float brow=1.+.168*exp(-rim*rim*4200.);
  float side=1.-.28*smoothstep(.046,.084,abs(x));
  float crown=1.-.46*smoothstep(1.68,1.726,p.y);
  float nasal=exp(-pow(abs(abs(x)-.0094)/.004,2.)-pow(abs(t-.045)/.0024,2.))*interior;
  tone*=(1.-.471*nasal)*side*brow*crown;
  float lipPlane=exp(-pow(abs(x)/.021,2.)-pow(abs(t-.071)/.012,2.))*interior;
  tone*=1.+.146*interior+.223*lipPlane;
  // A soft root shadow follows the undercut at the ear. Filter it
  // across the finer locks as they lose coverage in a wider shot.
  float temple=smoothstep(.04,.07,abs(x));
  float scalp=smoothstep(1.631,1.655,p.y-smoothstep(-.018,.057,p.z)*.019);
  float behind=1.-smoothstep(-.052,-.021,p.z+sin(p.y*352.)*.0017);
  float nape=behind*smoothstep(1.523,1.563,p.y);
  tone*=1.-.53*max(scalp*temple,nape);
  tone*=.73+.27*smoothstep(.015,.083,p.z);
  float inside=(1.-smoothstep(.068,.087,p.z))*(1.-smoothstep(.015,.028,abs(x)))*smoothstep(.043,.065,t)*(1.-smoothstep(.082,.108,t));
  tone=mix(tone,tone*vec3(.33,.09,.086),inside);
  float tail=smoothstep(12.,15.75,sx);
  float sweepUp=2.182+.284*(sx-15.);
  float stroke=mix(browArc,sweepUp,tail);
  float width=mix(.71,1.581,smoothstep(-6.,14.45,sx))*(1.-smoothstep(14.,19.852,sx));
  // The surface unfolds four-fold at the crease during a blink.
  // Clamp its width to the stretched, moving metric as the fold opens.
  float scaleLid=clamp(length(vec2(dFdx(vLocal.y),dFdy(vLocal.y)))/max(.000001,length(vec2(dFdx(vHead.y),dFdy(vHead.y)))),1.,4.6);
  float lift=abs(vHead.y-vLocal.y);
  float k=(sy-stroke)*scaleLid;
  // Near the outside corner a few folding triangles turn edge-on.
  // Let the real lash roots provide the fine line through closure.
  float closure=smoothstep(.00044,.00324,lift);
  float feather=clamp(fwidth(k)*.536,.156,1.);
  float pigmentMask=(1.-smoothstep(width*.628-feather,width*.628+feather,abs(k+.18)));
  pigmentMask*=smoothstep(-13.2,-5.82,sx)*(1.-smoothstep(16.,20.238,sx))*influence;
  float lidShadow=(1.-smoothstep(.0,1.611,abs(k)))*across*influence;
  pigmentMask*=1.-.954*closure;
  tone*=1.-.416*lidShadow*(1.-.809*closure);
  tone=mix(tone,vec3(.018,.008,.006),.969*pigmentMask);
  float rimY=sy+6.38-.0079*insideEye*insideEye-.0236*outsideEye*outsideEye;
  float underLid=(1.-smoothstep(.02,1.69,abs(rimY+1.25)))*across*influence;
  float liner=(1.-smoothstep(.016,.672,abs(rimY-.074)))*across*influence;
  tone*=1.-vec3(.137,.204,.227)*underLid;
  tone=mix(tone,vec3(.641,.261,.189),liner*.531);
  eyelid=max(eyelid*(1.-pigmentMask),liner);
  return tone;
 }`
function fitLips(surface){
 // Several vertices on the upper and lower seams have almost the same
 // coordinates. The hinge motion identifies which side each belongs to.
 const {position:p}=surface.attributes,jaw=surface.morphAttributes.position[1]
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)*1000+.8),y=p.getY(i)*1000-1560,z=p.getZ(i)*1000-91
  if(x>29||y< -27||y>14||z< -21)continue
  const front=smooth((z+21)/16)
  const lower=smooth((-jaw.getY(i)-.009)/.019)
  const side=smooth((x-3)/11)*(1.-smooth((x-19)/9))
  const crest=Math.exp(-(((x-11)/6.3)**2))
  const seal=front*Math.exp(-(((y-1.25*crest)/4.86)**2))*(1-smooth((x-18)/8.71))
  const press=(.337+side*.642+crest*.419)*seal
  p.setY(i,p.getY(i)+.001*press*(lower-.32))
  // The rolling lower lip travels less far back than the bone.
  const soft=front*Math.exp(-((y/13)**2))*(1-smooth((x-18)/11))
  jaw.setZ(i,jaw.getZ(i)*(1.-.302*soft*lower))
  jaw.setY(i,jaw.getY(i)*(1.-.047*side*soft*lower))
  jaw.setX(i,jaw.getX(i)-Math.sign(p.getX(i)+.0008)*soft*.0026*smooth(x/19))
 }
}
export function movingFace(base,texture){
 const surface=base.surface.clone(),mark=base.mark.map(p=>register(p.clone()))
 const pos=surface.attributes.position,ref=base.surface.attributes.position
 for(let i=0;i<pos.count;i++){
  const p=new T.Vector3().fromBufferAttribute(ref,i)
  const p0=register(p.clone())
  pos.setXYZ(i,p0.x,p0.y,p0.z)
  for(let m of surface.morphAttributes.position){
   const delta=register(new T.Vector3().fromBufferAttribute(m,i).add(p)).sub(p0)
   m.setXYZ(i,delta.x,delta.y,delta.z)
  }
 }
 fitLips(surface)
 surface.computeVertexNormals()
 surface.computeBoundingSphere()
 texture.anisotropy=8
 const skin=new T.MeshStandardMaterial({map:base.skin.map,roughness:.599})
 skin.userData.dermal=true
 skin.customProgramCacheKey=()=> 'corneaSkin'
 skin.onBeforeCompile=shader=>{
  shader.uniforms.albedo2={value:texture}
  shader.vertexShader='varying vec3 vHead,vLocal;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vHead=position;')
   .replace('#include <morphtarget_vertex>','#include <morphtarget_vertex>\n vLocal=transformed;')
  shader.fragmentShader=skinGLSL+matcap+'\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    float mouth,socket,height,oil;
    diffuseColor.rgb=pigment(diffuseColor.rgb,mouth,socket);
    complexion(vHead,mouth,socket,1.,diffuseColor.rgb,height,oil);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    float baseNose=smoothstep(.036,.057,1.6355-vHead.y);
    roughnessFactor=mix(roughnessFactor-.153*oil+.054*baseNose,.418,mouth+.76*socket);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=fineSkinNormal(-vViewPosition,normal,height);`)
 }
 return {surface,mark,skin}
}
export function groom(root,fit){
 const mesh=root.getObjectByProperty('isSkinnedMesh',true),geo=mesh.geometry=mesh.geometry.clone()
 const {position:p,skinIndex:j,skinWeight:b}=geo.attributes
 if(p.count!==fit.length)throw Error('Head boundary does not match this wardrobe')
 const head=mesh.skeleton.bones.findIndex(v=>v.name==='Head')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x)
  if(fit[i]===1){
   const u=smooth((y-1.497)/.036)*smooth((1.733-y)/.04)*smooth((z+.017)/.054)*(1-smooth((a-.046)/.04))
   p.setXYZ(i,x*(1-.136*u),y+.012*u*smooth((1.575-y)/.04),z-.069*u)
  }
  if(fit[i]===2&&y>1.527&&z>.054){
   const part=smooth((y-1.521)/.077)*(1-smooth((y-1.687)/.053))*smooth((a-.012)/.041)
   p.setX(i,x+Math.sign(x)*part*(x<0?.005:.008))
  }
  if(y>1.512&&a<.134&&z>-.12){
   const k=smooth((y-1.512)/.053)
   if(k>=.99){b.setXYZW(i,1,0,0,0);j.setXYZW(i,head,0,0,0)}
  }
 }
 // The fitted talking head now extends all the way to the hairline.
 // Keep the jacket, its collar and the base of the neck. Omit the coarse
 // head shell and baked fringe instead of compositing two faces together.
 const reduced=[],idx=geo.index.array
 function exposed(i){
  const y=p.getY(i),z=p.getZ(i),u=Math.abs(p.getX(i))
  if(u>.206)return false
  const throat=smooth((.067-u)/.019)*smooth((z+.094)/.033)*smooth((.037-z)/.018)
  const fold=1.448+.038*throat+.081*smooth((u-.048)/.089)+.088*smooth((.004-z)/.047)
  return y>Math.min(fold,1.533)
 }
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2]
  if(exposed(a)&&exposed(b)&&exposed(c))continue
  reduced.push(a,b,c)
 }
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),x=p.getX(i),y=p.getY(i),u=Math.abs(x)
  const throat=smooth((.067-u)/.016)*smooth((z+.094)/.033)*smooth((.037-z)/.018)
  const trim=1.428+.043*throat+.092*smooth((u-.044)/.081)+.099*smooth((.038-z)/.099)
  // Round the shearling back into the turned edge instead of leaving
  // clipped triangular points along the former hairline.
  if(fit[i]===3&&y>1.474){
   const top=1.491+.006*smooth((.026-z)/.077)-.016*smooth((z-.009)/.044)
   const t=smooth((y-1.475)/.07)*smooth((.169-u)/.046)
   p.setY(i,Math.min(y,top+.012*Math.tanh((y-top)/.012)))
   p.setX(i,x*(1.-.122*t))
   continue
  }
  // The scan includes the inner lining between tufts. Tuck its loose
  // ends under the roll, including vertices tagged as leather.
  if(z<-.057&&y>1.472&&u<.18){
   p.setY(i,1.472+.016*Math.tanh((y-1.472)/.016))
   continue
  }
  if(y>trim){
   p.setY(i,Math.min(trim,1.512)+.0028*smooth((y-trim)*41))
   if(z>.011&&u<.086)p.setZ(i,z-.061*smooth((y-trim)*23))
  }
 }
 geo.setIndex(reduced)
 geo.setAttribute('zone',new T.BufferAttribute(fit,1))
 geo.computeBoundingSphere()
 return mesh
}
