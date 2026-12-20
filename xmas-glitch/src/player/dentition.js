import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {sewing} from './tailor.js'
import {clamp,smooth} from '../adventure/math.js'

// Shape a softened crown. The cutting edge of a central incisor is
// broad and thin, the canines come to a shallow point at either side.
function crown(pointed){
 const g=new RoundedBoxGeometry(1,1,1,3,.187),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const root=smooth(y+.41),blade=1.-root
  const relief=.072*Math.sin(x*17+.26)*blade
  const peak=pointed?-.117*Math.cos(x*4.71):.011*Math.sin(x*18.81)
  p.setXYZ(i,x*(1.-.155*root),y+(peak+.114*x*x)*blade,
   z*(1.-.339*blade)-.337*x*x+.139*Math.cos(y*3.14159)+.187*relief)
 }
 p.needsUpdate=true
 g.computeVertexNormals()
 return g
}
const incisor=crown(false),canine=crown(true)
const pad=new T.SphereGeometry(1,23,14)
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.427})
// Only the reflected light enters under the upper lip. Vary the
// translucency and tone from the incisal edge towards the gum line.
enamel.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float front=clamp(dot(normalize(vViewPosition),normal),.0,1.);
  float occlusion=.223+.777*front;
  vec3 ivory=diffuseColor.rgb*vec3(1.,.91,.827);
  float pearl=smoothstep(.083,.394,diffuseColor.g);
  vec3 fill=ivory*(.071+.127*pearl)*occlusion;
  outgoingLight=min(outgoingLight,ivory*1.127)*.473+fill;
  #include <opaque_fragment>`)
}
const feature=(p,i)=>new T.Vector3().fromBufferAttribute(p,i)
export function dentition(skull,surface){
 const rest=surface.attributes.position
 const lip=feature(rest,558),floor=feature(rest,685)
 const low=feature(surface.morphAttributes.position[1],685)
 const curl=feature(surface.morphAttributes.position[2],558)
 const upper=sewing(skull,enamel),lower=sewing(skull,enamel),soft=sewing(skull,enamel)
 const center=lip.x*1000,top=lip.y*1000,z=lip.z*1000-2.24
 for(const side of [-1,1]){
  for(const [x,w,h,angle,depth,tone]of [
   [4.11,8.61,9.824,.144,.81,0xe5ded0],[11.58,6.811,8.73,.373,2.62,0xc2b9a8],
   [17.29,6.48,8.71,.694,6.41,0x9c8c7a],[21.84,6.78,8.43,1.09,11.5,0x756456]
  ]){
   const yaw=side*angle
   const shape=x>15&&x<21?canine:incisor
   upper.dab(shape,tone,center+side*x,top+1.021+(9.35-h)*.13+.061*side,z-depth-1.183,w,h,4.17,-.098,yaw,side*.073)
  }
  for(const [x,w,d] of [[2.91,5.956,.39],[8.571,5.936,1.479],[13.78,5.976,4.18],[18.47,6.64,8.039]]){
   lower.dab(incisor,0xafa196,center+side*x,top-4.767,z-d-4.14,w,7.768,3.97,Math.PI+.091,.049*x*side,side*.041)
  }
 }
 // A dark, rounded backstop stays behind the entire opening. The
 // tongue has its own hinge and can rise independently on a consonant.
 upper.dab(pad,0x3b1418,center,top-6.615,z-22.05,23.277,16.28,5.138)
 soft.dab(pad,0xb65351,center,top-10.751,z-19.172,15.77,5.47,11.58)
 soft.dab(pad,0xa34a46,center,top-11.371,z-23.846,15.27,7.637,7.917)
 const maxilla=upper.finish(),mandible=lower.finish(),tip=soft.finish()
 maxilla.name='Upper arch'
 mandible.name='Lower arch'
 tip.name='Tongue'
 maxilla.castShadow=mandible.castShadow=tip.castShadow=false
 return (morph,consonant=0)=>{
  const open=morph[1],wide=smooth(open/.27)
  maxilla.visible=mandible.visible=tip.visible=open>.004||morph[3]>.19
  maxilla.position.copy(curl).multiplyScalar(morph[2]*.374)
  // Both rows remain behind the wet line as the lower lip recedes.
  const y=low.y*open,dz=low.z*open
  const touch=clamp(consonant*1.22)
  mandible.position.set(0,Math.min(0,y*.873+.00058)+.00116*touch+floor.y-lip.y,dz*.617+.00058*wide)
  const lift=wide*.00271+.00337*touch-.00376*morph[2]
  tip.position.set(.00041*(morph[7]||0),lift+y*.249,dz*.291+.00064*touch)
 }
}
