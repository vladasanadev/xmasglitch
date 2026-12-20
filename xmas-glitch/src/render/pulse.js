import * as T from 'three'

// Unit time of arrival at a point in *world* space. The signal begins at
// the hand, accelerates down the avenue and catches the skyline after it.
// The cut in Lens must outlive the last arrival plus its outer feather.
export const pulseGLSL=`
 uniform vec4 uPulse;
 float arrival(float d){
  return .071*sqrt(min(53.,d));
 }
 // The nearer intersection decides the fold. This intersection on
 // the departing layer is only needed for its depth once the rim
 // and its refracted wake have cleared it.
 bool behindFold(vec3 P){
  return uPulse.w<-.108&&-uPulse.w>arrival(distance(P,uPulse.xyz))+.108;
 }
 vec3 fractureColor(float realm){
  return (uPulse.w>0.?realm:1.-realm)<.5?vec3(1.44,.46,.101):vec3(.149,.77,1.32);
 }
`
export const lastArrival=.57

// Propagation is shared by lamps and steam outlets. A broad feather
// allows suspended light to lead a solid surface by a few centimetres.
export function reachAt(p,x,y,z,reduced=false){
 if(p.w>=lastArrival)return 1
 const arrival=.071*Math.sqrt(Math.min(53,Math.hypot(x-p.x,y-p.y,z-p.z)))
 return reduced?T.MathUtils.smoothstep(p.w,0,.56):
  T.MathUtils.smoothstep(p.w,Math.max(0,arrival-.046),arrival+.046)
}

// Mei shares her exact pose in both layers. Even when running away
// from the centre, once the wave has reached her entire silhouette, the
// nearer depth in Lens always selects her incoming surface. Allow room
// for outstretched limbs, an offset rig, stripe jitter and the feather.
export function crossedBody(origin,p,phase){
 const d=Math.hypot(p.x-origin.x,p.y+.94-origin.y,p.z-origin.z)+1.67
 return phase>.064+.071*Math.sqrt(Math.min(d,53))
}

const vertexShader=`
 attribute vec4 launch;
 attribute vec3 shape;
 uniform float time;
 varying vec3 vNormal,vView;
 varying float glint,facet;
 void main(){
  float t=clamp((time-launch.w)*1.5,0.,1.);
  vec2 dir=vec2(cos(launch.x),sin(launch.x));
  float r=.16+launch.y*t*(1.28-.45*t);
  vec3 origin=vec3(dir.x*r,launch.z*t-3.08*t*t,dir.y*r);
  float a=shape.y+shape.z*t*13.;
  vec2 c=vec2(cos(a),sin(a));
  mat2 tumble=mat2(c.x,c.y,-c.y,c.x);
  mat2 radial=mat2(dir.x,dir.y,-dir.y,dir.x);
  vec3 point=position*shape.x*vec3(.6,.22,1.74+.57*shape.z);
  point*=smoothstep(0.,.07,t)*(1.-smoothstep(.407,1.,t));
  vec3 n=normalize(normal/vec3(.6,.22,1.74+.57*shape.z));
  point.xy=tumble*point.xy;
  n.xy=tumble*n.xy;
  point.xz=radial*point.xz;
  n.xz=radial*n.xz;
  float soften=smoothstep(.581,2.84,distance(cameraPosition,modelMatrix[3].xyz+origin));
  vec4 world=modelMatrix*vec4(point*soften+origin,1.);
  vView=cameraPosition-world.xyz;
  vNormal=n;
  glint=(.34+abs(c.y)*1.56)*smoothstep(0.,.09,t)*(1.-smoothstep(.42,.97,t));
  facet=shape.z;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const fragmentShader=`
 varying vec3 vNormal,vView;
 varying float glint,facet;
 uniform vec3 dye;
 void main(){
  vec3 E=normalize(vView),N=normalize(vNormal);
  vec3 H=reflect(-E,N);
  float flash=pow(max(0.,dot(H,normalize(vec3(-.442,.814,.277)))),9.);
  float e=pow(1.-abs(dot(E,N)),3.);
  vec3 sky=mix(vec3(.009,.021,.046),dye,(.21+.16*facet)*smoothstep(-.427,.78,H.y));
  gl_FragColor=vec4(sky+glint*(vec3(.88,1.,1.14)*flash*2.319+dye*(.68*e+.17*step(.684,facet))),1.);
 }`

// Small solids tumble out of the shift, reflecting in the wet road.
// No sprites. The fixed launch pattern is deterministic on a replay.
export class Splinters extends T.Mesh{
 constructor(){
  const geometry=new T.InstancedBufferGeometry().copy(new T.TetrahedronGeometry(.5))
  let seed=2325
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const launch=[],shape=[]
  for(let i=0;i<398;i++){
   const near=i<87
   launch.push(random()*Math.PI*2,near?1.4+random()*4.2:4.32+random()*19.13,random()*7.23-1.69,random()*.28)
   shape.push((.013+random()**2*.071)*(near?.49:1.083),random()*6.28,random())
  }
  geometry.setAttribute('launch',new T.InstancedBufferAttribute(new Float32Array(launch),4))
  geometry.setAttribute('shape',new T.InstancedBufferAttribute(new Float32Array(shape),3))
  geometry.instanceCount=launch.length/4
  super(geometry,new T.ShaderMaterial({name:'Cut glass',vertexShader,fragmentShader,uniforms:{time:{value:0},dye:{value:new T.Color()}}}))
  this.frustumCulled=false
  this.visible=false
 }
 update(origin,time,realm,reduced){
  this.visible=!reduced&&time>0&&time<.953
  if(!this.visible)return
  this.position.copy(origin)
  const u=this.material.uniforms
  u.time.value=time
  u.dye.value.set(realm?0x70eaff:0xffc170)
 }
}
