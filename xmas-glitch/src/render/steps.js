import * as T from 'three'
import {random,clamp} from '../adventure/math.js'
import {sole} from '../foley.js'
import {specularGLSL} from './reflections.js'
import {DRY} from './mirror.js'

// Each impact throws a ring of actual droplets or pieces of snow crust.
// Velocities are integrated from the moment the foot touched the surface,
// including the initial horizontal momentum of the boot.
const radius=.0034
const die=new T.IcosahedronGeometry(1,1)
const p=new T.Vector3(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
const rot=new T.Quaternion(),size=new T.Vector3(),m=new T.Matrix4(),tint=new T.Color()
const sprayFilm=field=>new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{...field.uniforms},
 name:'Snow crust & spray',
 vertexShader:`
  varying vec3 viewN,at,kind;
  void main(){
   vec4 wp=instanceMatrix*vec4(position,1.);
   mat3 matrix=mat3(instanceMatrix);
   viewN=matrix*(normal/vec3(dot(matrix[0],matrix[0]),dot(matrix[1],matrix[1]),dot(matrix[2],matrix[2])));
   at=wp.xyz;
   kind=instanceColor;
   gl_Position=projectionMatrix*viewMatrix*wp;
  }`,
 fragmentShader:specularGLSL+`
  varying vec3 viewN,at,kind;
  void main(){
   vec3 e=normalize(cameraPosition-at);
   vec3 n=normalize(viewN);
   vec3 r=reflect(-e,n);
   float rim=1.-abs(dot(n,e));
   float f=.027+.83*pow(rim,3.9);
   vec3 reflected=localSpecular(at,r,.099);
   float glint=pow(max(0.,dot(r,normalize(vec3(-.24,.386,-.823)))),13.);
   vec3 foggy=(.067+.129*max(.0,n.y)) * vec3(.713,.88,1.11);
   vec3 through=localSpecular(at,refract(-e,n,.752),.18);
   vec3 col=mix(.23*through+.23*foggy,reflected*1.77,sqrt(f));
   col+=vec3(.45,.724,.978)*glint;
   col=mix(col,foggy+reflected*.251,kind.b);
   gl_FragColor=vec4(col*kind.r,mix(.286+.58*sqrt(f)+.442*glint,.896,kind.b));
  }`
})

export class Spray{
 constructor(scene,compact){
  this.rng=random(108203)
  this.items=Array.from({length:compact?114:248},()=>({t:-1e3,color:new T.Color()}))
  this.materials=[]
  this.mesh=new T.InstancedMesh(die,null,this.items.length)
  this.mesh.name='Tread impact'
  this.mesh.frustumCulled=false
  this.mesh.visible=false
  this.mesh.layers.set(DRY)
  this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  this.mesh.setColorAt(0,tint)
  this.mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  this.index=0
  this.last=-1e3
  this.compact=compact
  scene.add(this.mesh)
 }
 reset(){this.last=-1e3;this.mesh.visible=false;for(const item of this.items)item.t=-1e3}
 impact(g,shoe,land){
  const kind=g.floor?.kind
  if(!kind||!['street','platform','concourse','roof','walk','terrace','landing'].includes(kind))return
  const s=sole(shoe.x,shoe.y,g.world,kind)
  const r=this.rng,snow=s==='snow'
  const speed=clamp(g.speed/7.8)
  const thrust=land?.57+g.land*.61:.211+.611*speed
  const density=(this.compact?.57:1)*(s==='stone'?.42:1)
  const count=Math.round((9+36*thrust)*density)
  this.last=g.age
  for(let i=0;i<count;i++){
   const d=this.items[this.index++%this.items.length]
   const a=r()*Math.PI*2
   const lateral=.61+r()*.783
   const dx=Math.cos(a)*.072,dz=Math.sin(a)*.14
   const bounce=(.427+1.231*r())*thrust*lateral
   const spread=land?.65:.157
   d.x=shoe.x+dx*shoe.z-dz*shoe.w
   d.z=shoe.y+dz*shoe.z+dx*shoe.w
   d.y=g.y+(snow?.031:.014)
   d.vx=(d.x-shoe.x)*bounce*9.4+shoe.w*thrust*(1.1-spread)
   d.vz=(d.z-shoe.y)*bounce*7.7-shoe.z*thrust*(1.1-spread)
   d.vy=Math.sqrt(thrust)*(.48+r()*1.842)
   d.size=radius*(.536+r()*1.051)*(snow?1.354:.81)
   d.t=g.age+.038*r()
   d.w=g.world
   d.ice=snow
   d.color.setRGB(.692+r()*.878,0,snow?1:0)
  }
 }
 update(g,world,hidden,field){
  const mesh=this.mesh
  mesh.material=this.materials[world]??=sprayFilm(field)
  mesh.visible=!hidden&&g.age<this.last+.628
  if(!mesh.visible)return
  let j=0
  for(const d of this.items){
   const t=g.age-d.t
   if(d.w!==world||t<0||t>.614)continue
   const h=t*(d.vy-4.905*t)
   if(h<0)continue
   const air=Math.exp((d.ice?-2.41:-1.26)*t)
   p.set(d.x+d.vx*t*air,d.y+h,d.z+d.vz*t*air)
   v.set(d.vx*air,d.vy-9.81*t,d.vz*air)
   const l=v.length(),a=d.size
   size.set(a,a*(1.+(d.ice?.159:.781)*l),a)
   rot.setFromUnitVectors(up,v.normalize())
   mesh.setMatrixAt(j,m.compose(p,rot,size))
   mesh.setColorAt(j++,d.color)
  }
  mesh.count=j
  mesh.visible=j>0
  if(j){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
}
