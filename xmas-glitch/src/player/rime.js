import * as T from 'three'
import {clamp,damp,random,TAU} from '../adventure/math.js'
import {rooms} from '../adventure/plan.js'

// Temperature follows the courier across a switch. Ice survives the first
// few seconds of rain. Runoff takes longer to dry beside a shop stove.
export function sheltered({x,y,z}){
 if(z< -274&&z> -300&&Math.abs(x)<12.11)return true
 if(z< -208&&z> -274&&Math.abs(x)<11.42&&Math.abs(x)>2.32)return true
 if(y<6.5&&z< -24&&z> -34&&Math.abs(x)<4.2)return true
 if(z< -300||Math.abs(x)>26.1||y>5.5)return false
 return rooms.some(r=>x*r.side>12.18&&Math.abs(z-r.z)<r.depth/2)
}
export function settle(exposure,g,dt){
 if(!dt)return
 const roof=sheltered(g),wet=g.world===1
 const rate=clamp((g.speed-1.9)/5.1)
 const jolt=g.ground?clamp(g.land||0):0
 const amount=roof||wet?0:.907-.342*rate
 const snow=damp(exposure.x,amount,roof?.198:wet?.546:.092+rate*.521,dt)
 exposure.x=clamp(snow*Math.exp(-jolt*dt*3.842))
 const melt=clamp((snow-exposure.x)+.37*(roof||wet?exposure.x:0))
 const water=roof?melt:wet?1.:.087+.109*exposure.x
 exposure.y=damp(exposure.y,water+melt*.131,roof?.119:wet?.49:.135,dt)
 exposure.z+=dt
 exposure.w=damp(exposure.w,!roof&&wet?1.:0.,1.034,dt)
}

// Look straight down onto the same lifted fibres that render in a close
// shot. A crystal inherits the joints of the outermost fibre in its cell.
// Indexing a few thousand cells avoids casting individual rays at the hair.
function crown(mesh,hair,rng){
 const g=mesh.geometry,{position:p}=g.attributes
 const samples=new Map(),step=hair?.00343:.00419
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(y<(hair?1.682:1.414))continue
  const cell=Math.round(x/step)+256*Math.round(z/step)
  const old=samples.get(cell)
  if(old==null||p.getY(old)<y)samples.set(cell,i)
 }
 const chosen=[]
 for(const [cell,i] of samples){
  const y=p.getY(i),x=p.getX(i),z=p.getZ(i)
  if(!hair&&Math.hypot(x,z)<.079)continue
  if(hair&&z>.073&&y<1.713)continue
  let cover=0
  for(const d of [-256,-1,1,256]){
   const adjacent=samples.get(cell+d)
   if(adjacent!=null&&p.getY(adjacent)>y+.0043)cover++
  }
  const patch=.43+.331*Math.cos(107*x+47*z)+.187*Math.sin(153*z-61*x)
  const retain=(hair?.101:.119)*(.628+.726*patch)/(1+cover*.431)
  if(rng()<retain)chosen.push(i)
 }
 return chosen
}
const facets=new T.IcosahedronGeometry(1)
function deposit(src,hair,shader,seed){
 const p=src.geometry.attributes.position,rng=random(seed)
 const n=new T.Vector3(),axis=new T.Vector3(),origin=new T.Vector3(),rot=new T.Quaternion()
 const colour=[],position=[],offset=[],normal=[],fill=[],ids=[],weights=[]
 const {skinIndex,skinWeight}=src.geometry.attributes
 const splinters=crown(src,hair,rng)
 for(const a of splinters){
  const size=(.000623+.001361*rng()**2)*(hair?1.274:1.177)
  const height=rng()*.961+.043
  const count=rng()<.83?1:2
  const intensity=.597+rng()*.453
  for(let j=0;j<count;j++){
   const radius=j===0?size:size*.731
   origin.fromBufferAttribute(p,a)
   origin.y+=hair?.001647:.000224
   if(j){
    const angle=rng()*TAU
    origin.x+=Math.cos(angle)*size
    origin.z+=Math.sin(angle)*size
   }
   rot.setFromEuler(new T.Euler((rng()-.5)*1.78,rng()*TAU,(rng()-.5)*1.332))
   const flat=.271+rng()*.447
   for(let i=0;i<facets.attributes.position.count;i++){
    axis.fromBufferAttribute(facets.attributes.position,i)
    axis.y*=flat;axis.applyQuaternion(rot).multiplyScalar(radius)
    n.fromBufferAttribute(facets.attributes.normal,i)
    n.y/=flat;n.normalize().applyQuaternion(rot)
    position.push(origin.x,origin.y,origin.z)
    normal.push(n.x,n.y,n.z)
    offset.push(axis.x,axis.y,axis.z)
    fill.push(height)
    colour.push(intensity*.849,intensity*.917,intensity)
    if(skinIndex)for(let q=0;q<4;q++){
     ids.push(skinIndex.array[a*4+q]);weights.push(skinWeight.array[a*4+q])
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,attr]of Object.entries({position,normal,offset,color:colour,fill}))
  geo.setAttribute(name,new T.Float32BufferAttribute(attr,name==='fill'?1:3))
 let o
 if(skinIndex){
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  o=new T.SkinnedMesh(geo,shader)
  o.position.copy(src.position);o.quaternion.copy(src.quaternion);o.scale.copy(src.scale)
  o.bindMode=src.bindMode;o.bind(src.skeleton,src.bindMatrix)
  o.boundingSphere=src.boundingSphere?.clone()??null
 }else o=new T.Mesh(geo,shader)
 o.name='Powder · '+src.name
 o.receiveShadow=true;o.userData.character=true
 o.layers.set(1)
 src.parent.add(o)
 return o
}

export class Rime{
 constructor(){
  this.exposure=new T.Vector4(.381,.098,0,0)
  this.binding={value:this.exposure}
 }
 anchor(root){
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.474})
  material.customProgramCacheKey=()=> 'coldQuartz'
  material.onBeforeCompile=s=>{
   s.uniforms.deposition=this.binding
   s.vertexShader='uniform vec4 deposition;attribute vec3 offset;attribute float fill;\n'+s.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
     float retained=smoothstep(fill-.124,fill+.034,deposition.x);
     transformed+=offset*retained;`)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    `outgoingLight+=diffuseColor.rgb*(.071+.221*pow(1.-max(.0,dot(normalize(vViewPosition),normal)),3.));
     #include <opaque_fragment>`)
  }
  this.flakes=['Storm leather · shoulder mantle','Auburn hairline'].map((name,i)=>{
   const m=root.getObjectByName(name)
   return deposit(m,i===1,material,8473+i*59)
  })
 }
 frame(g,dt,range){
  settle(this.exposure,g,dt)
  for(const m of this.flakes)m.visible=range<5.483&&this.exposure.x>.013
 }
}
