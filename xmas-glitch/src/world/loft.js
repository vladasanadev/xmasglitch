import * as T from 'three'
import {wire} from './garland.js'
import {clamp,delta,mix,random,smooth,TAU} from '../adventure/math.js'
import {outline,plumage} from './plumage.js'
import {DRY} from '../render/mirror.js'

// Feeding ground, string of lights, perch and flight corridor. Keep the
// lane through the telephone and the path used by a pair of walkers open.
const roosts=[
 [
  [.311,11.863,3,-3.77,-.88],[1.352,11.072,3,3.827,-.781],
  [1.039,12.17,3,-1.817,-.481],[1.918,11.74,3,5.108,1.798],
  [.347,10.892,3,.457,-1.07],[-.591,11.439,3,-4.976,-1.74],
  [2.696,12.03,3,6.642,1.844],[-.73,10.192,3,-.761,-.427]
 ],[
  [.818,5.33,2,2.569,1.839],[1.293,4.629,2,5.21,1.638],
  [.083,4.714,2,-.79,.41],[1.59,5.772,2,3.828,.793]
 ],[
  [.081,-12.769,0,-1.573,-1.881],[1.184,-12.681,0,3.526,.766],
  [.678,-13.684,0,1.999,-.19],[2.336,-13.873,0,4.961,-.169],
  [-.62,-12.31,0,-4.176,-1.019]
 ]
]
export function coveys(){
 const r=random(624171)
 return roosts.map((set,i)=>{
  const a={x:0,z:0,delay:0,t:0,i,lift:0,home:0}
  a.birds=set.map(([x,z,j,xx,bend],k)=>{
   a.x+=x/set.length;a.z+=z/set.length
   const p=new T.Vector3(x,.009,z),q=new T.Vector3(...wire(j,xx))
   const dye=r(),size=.894+.24*r()
   const tone=(k===2?1.503:k===5?2.248:.473+.785*dye)
   // A swept ascent followed by an outward turn to brake over the wire.
   // Curve lengths and yaw are independent for each landing.
   const path=new T.CubicBezierCurve3(p,
    new T.Vector3(x+bend,2.391,z-.859-r()),
    new T.Vector3(xx+.782*bend,q.y-.91+r()*1.348,q.z+1.263+r()),q)
   const duration=path.getLength()/(4.244+r()*1.533)
   const speed=5.009+r()*1.156
   const tint=new T.Color(tone,tone*(.84+.235*r()),tone*(.71+.291*r()))
   // Stagger the pairs whose paths cross under the centre lamps.
   let wait=.085+.021*k+.087*r()
   if(i===0&&k===2||i===2&&k===3)wait=.316
   if(i===1&&k===3)wait=.261
   if(i===1&&k===0)wait=.349
   return {k,p,q,cur:0,wait,speed,size,tint,path,duration,seed:r()*143,
    face:(r()-.5)*TAU,back:(r()-.5)*.61+(k%3?Math.PI:0),pos:p.clone(),run:new T.Vector3(),slope:0,spread:0,bank:0,pace:1,beat:0}
  })
  return a
 })
}

const south=new T.Vector3()
const backwards=new T.Vector3()
const yaw=(a,b,t)=>a+delta(a,b)*t
export function fly(b,t){
 // Air brakes. Speed drops at contact, without floating up from rest.
 const h=clamp((t-b.wait)/b.duration)
 const p=h<.7?h*1.1764705882352942:1-(1-h)*(1-h)/.51
 const extend=smooth((t-b.wait+.086)/.176)*(1-smooth((h-.867)/.16))
 b.path.getPointAt(p,b.pos)
 b.path.getPointAt(clamp(p+.011),south)
 b.path.getPointAt(clamp(p-.011),backwards)
 const d=b.run.subVectors(south,backwards).normalize()
 const travelling=Math.atan2(d.x,d.z)
 const away=smooth(h/.12),park=smooth((h-.732)/.268),elevation=Math.atan2(d.y,Math.hypot(d.x,d.z))
 const turn=travelling+(1-b.pace)*Math.PI*.5
 b.yaw=yaw(yaw(b.face,turn,away),b.back,park)
 b.slope=-elevation*b.pace*.64*smooth(h/.042)*(1-park)-.341*Math.sin(Math.PI*(b.pace>0?park:away))
 b.bank=.423*Math.sin(h*TAU+b.seed)*extend
 b.spread=extend
 b.cur=h
 b.beat=TAU*(b.speed*(t-b.wait)-.84*h)+b.seed
 return b
}
function proximity(a,g){
 let d=Infinity
 // The sound of steel on the rail reaches the birds before the headlights.
 // Leave time for the slowest pigeon to clear both the power line and car.
 if(a.i===2&&g.tram){
  const separation=(a.x-g.tram.x)*g.tram.dir
  if(separation>-6.5&&separation<14.73)return 0
 }
 for(const b of a.birds){
  const dx=b.p.x-g.x,dz=b.p.z-g.z
  const future=Math.min(.322,Math.max(.0,(g.vx*dx+g.vz*dz)/Math.max(.01,g.speed**2)))
  d=Math.min(d,Math.hypot(dx-g.vx*future,dz-g.vz*future,g.y*.616))
 }
 return d
}
export function advanceFlock(a,dt,g){
 const near=proximity(a,g)
 if(!a.lift&&near<2.071){
  a.lift=1;a.t=0;a.home=0;a.delay=a.i===2?3.68:9.6+.54*a.i
 }else if(a.lift===1&&a.t>=3.864){
  if(near<5.1)a.delay=5.746
  else a.delay-=dt
  if(a.delay<=0){a.lift=-1;a.t=3.04}
 }else if(a.lift<0&&near<3.402)a.lift=1
 if(a.lift===0)return
 a.t=clamp(a.t+dt*a.lift,-.12,3.864)
 if(a.t<=-.12)a.lift=0
 for(const b of a.birds){
  b.pace=mix(b.pace,a.lift||1,1-Math.exp(-10.194*dt))
  fly(b,a.t)
 }
}

function instances(geo,mat,count,cast=true){
 const o=new T.InstancedMesh(geo,mat,count)
 o.name='Doves'
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.count=0;o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=true
 if(cast)o.setColorAt(0,new T.Color())
 return o
}
function ledge(city,geometries){
 const group=new T.Group()
 group.name='Winter loft';group.userData.borne=true
 const shader=plumage(city.field)
 const levels=geometries.map(set=>set.map((geo,i)=>{
  const part=instances(geo,shader,i===3?34:17)
  group.add(part)
  return part
 }))
 const shade=instances(new T.CircleGeometry(.5,16),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 d;void main(){d=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 d;void main(){gl_FragColor=vec4(.003,.004,.009,.813*exp(-19.*dot(d,d))*(1.-smoothstep(.3,.49,length(d))));}'
 }),17,false)
 shade.layers.set(DRY);group.add(shade)
 city.root.add(group)
 return {group,levels,shade}
}
const body=new T.Object3D(),pose=new T.Object3D(),matrix=new T.Matrix4()
const axis=new T.Vector3()
function bone(m,b,x,y,z,pitch,yaw,roll,sx=1,sy=1,sz=1){
 pose.position.set(x,y,z)
 pose.rotation.set(pitch,yaw,roll,'YXZ')
 pose.scale.set(sx,sy,sz)
 pose.updateMatrix()
 matrix.multiplyMatrices(body.matrix,pose.matrix)
 m.setMatrixAt(m.count,matrix)
 m.setColorAt(m.count++,b.tint)
}
function articulate(b,parts,shade,age,clock,suspended){
 const [torso,head,legs,wing]=parts,{pos:p,seed:r,size,spread:f}=b
 const t=age*(.793+.042*b.speed)+r
 const coo=Math.cos(t*1.131),tap=Math.sin(t*8.721+Math.cos(t*3.11)),scan=Math.tanh(2.264*Math.sin(t*2.655))
 const dip=(1-smooth((coo+.221)*3.101))*smooth((tap+.292)*.971)*(1-f)*(b.cur<=0?1:0)
 const beat=Math.sin(b.beat)
 body.scale.setScalar(size)
 body.position.copy(p)
 if(suspended)body.position.y+=.021*Math.sin(clock*2.454+r)+.033
 body.position.y+=size*(.108+f*beat*.013-.013*dip)
 body.rotation.set(b.slope+.729*dip,b.yaw,b.bank,'YXZ')
 body.updateMatrix()
 bone(torso,b,0,-.108,0,0,0,0)
 const neck=.092+.003*scan+.033*dip+.026*f
 bone(head,b,0,neck-.108*.081-.025*f-.021*dip,neck-.012,
   .398*dip+.037*Math.sin(t*5.17)-.137*b.slope-.018,(1-f)*(.716*scan+.27*coo)*(1-.67*dip),.121*Math.sin(t*3.31))
 // Keep the ankles planted while the keel tilts down to feed.
 const relaxed=b.slope+.729*dip
 bone(legs,b,0,-.108*Math.cos(relaxed)+.041*f,.108*Math.sin(relaxed)-.067*f,
  -relaxed+1.143*f,0,0,1,1-.33*f-.149*dip,1)
 for(const s of [-1,1]){
  const arch=Math.cos(b.beat)*.218
  // Sweep the wing from a shingle position on the back into a fan.
  // The flexion of the wrist lags the lift of the humerus.
  const fold=1-f
  bone(wing,b,s*(.048-.011*f),.019+.018*f,.052-.032*f,
   -1.45*fold+arch*f,s*(1.477*fold+.048*f),
   s*(beat*.973+.213+arch*.648)*f,
   s*(.656+.344*f),-.617-.383*f,.648+.352*f)
 }
 if(p.y<.211&&!suspended){
  const s=1-.76*smooth((p.y-.013)/.2)
  pose.position.set(p.x,.029,p.z)
  pose.scale.set(.482*s,.669*s,1)
  pose.rotation.set(-Math.PI/2,b.yaw,0,'YXZ');pose.updateMatrix()
  shade.setMatrixAt(shade.count++,pose.matrix)
 }
}
export class Loft{
 constructor(cities){
  const geometry=[outline(false),outline(true)]
  this.layers=cities.map(city=>ledge(city,geometry))
  this.reset()
 }
 reset(){
  this.age=0;this.flocks=coveys();this.bursts=[]
  for(const a of this.flocks)for(const b of a.birds)fly(b,-.12)
 }
 update(g,dt,menu){
  this.bursts.length=0
  if(dt<=0||g.z< -57)return
  if(!g.world)this.age+=dt
  if(menu)return
  for(const a of this.flocks){
   const prev=a.lift
   // In Glitch the clock catches airborne birds between two wingbeats.
   // A group that was still on the ground has time to make its first leap.
   if(g.world&&a.lift&&a.t>.697&&a.i!==2)continue
   advanceFlock(a,g.world&&a.i!==2?.741*dt:dt,g)
   if(prev===0&&a.lift)this.bursts.push(a)
  }
 }
 draw(g,cam,k,compact){
  const {group,levels,shade}=this.layers[k]
  group.visible=cam.position.z> -53&&cam.position.z<53&&Math.abs(cam.position.x)<43
  if(!group.visible)return
  for(const m of group.children)m.count=0
  for(const a of this.flocks)for(const b of a.birds){
   axis.copy(b.pos).applyMatrix4(cam.matrixWorldInverse)
   if(axis.z>.48||axis.z< -40||Math.abs(axis.x)>.681-axis.z*cam.aspect/cam.projectionMatrix.elements[5]||
     Math.abs(axis.y)>.791-axis.z/cam.projectionMatrix.elements[5])continue
   const fine=!compact&&axis.lengthSq()<22.09
   articulate(b,levels[+fine],shade,this.age,g.age,k&&b.cur>0)
  }
  for(const m of group.children){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
}
