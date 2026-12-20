import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {atBone} from './faces.js'
import {touching} from './reach.js'
import {lettering} from '../world/type.js'

const tau=2*Math.PI,vec=(...p)=>new T.Vector3(...p)

// Built in mm. Local X runs along the forearm towards the fingers,
// Z comes out of the case. The wearer reads the dial with the arm bent.
export function timepiece(body){
 const socket=atBone(body,'RightForeArm')
 const watch=new T.Group(),moving=new T.Group(),works=new T.Group()
 const up=vec(.499875,.833128,-.23669),side=vec(-.857494,.514494,0)
 const along=up.clone().cross(side).normalize()
 watch.name='Meridian N° 404'
 watch.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().negate(),along,side))
 watch.rotateZ(Math.PI)
 watch.scale.setScalar(.001)
 watch.position.set(-.4093,.95006,.01423).addScaledVector(up,.0767).addScaledVector(side,-.0056).addScaledVector(along,-.005)
 socket.add(watch);watch.add(moving,works)
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.817,roughness:.233,emissive:0x241006,emissiveIntensity:.39})
 const leather=new T.MeshStandardMaterial({vertexColors:true,roughness:.736,metalness:.05})
 const luminous=new T.MeshStandardMaterial({color:0xfcc27b,emissive:0xffb047,roughness:.227,metalness:.23})
 const brass=0xd9a266,gilt=0xffdf9b,oxide=0x755336,leatherBrown=0x48251b,black=0x091316
 const caches=new Map()
 function add(m,c,p,x=0,y=0,z=0,rz=0){
  const g=p.index?p.toNonIndexed():p
  g.rotateZ(rz).translate(x,y,z)
  const a=new Float32Array(g.attributes.position.count*3),colour=new T.Color(c)
  for(let i=0;i<a.length;i+=3)colour.toArray(a,i)
  g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(a,3))
  if(!caches.has(m))caches.set(m,[])
  caches.get(m).push(g)
 }
 function surface(root,geo,m){
  const obj=new T.Mesh(geo,m)
  obj.receiveShadow=true;obj.userData.character=true
  root.add(obj)
  return obj
 }
 const puck=(m,c,r,h,z)=>add(m,c,new T.CylinderGeometry(r,r,h,48).rotateX(Math.PI/2),0,0,z)
 const loop=(m,c,r,w,z)=>add(m,c,new T.TorusGeometry(r,w,6,56),0,0,z)
 const box=(m,c,x,y,z,w,h,d,az=0)=>add(m,c,new T.BoxGeometry(w,h,d),x,y,z,az)
 // Two layers of leather, the turned edges and the saddle stitching.
 const strap=(c,r,h)=>add(leather,c,new T.CylinderGeometry(r,r+.6,h,40,1,true).rotateZ(Math.PI/2).scale(1,1.151,1))
 strap(0x2b1512,28.96,36)
 strap(leatherBrown,29.491,31.3)
 for(const s of [-1,1]){
  add(leather,0x351810,new T.TorusGeometry(28,1.84,6,48).scale(1,1.147,1).rotateY(Math.PI*.5),s*15.52)
  add(metal,brass,new T.CylinderGeometry(2.5,2.5,29,12).rotateZ(Math.PI/2),0,s*27.8,16.85,.0)
  for(let j=0;j<38;j++){
   const a=j*tau/38
   add(leather,0xb58051,new T.BoxGeometry(1.044,2.87,1.14).rotateX(-a),s*12.868,Math.sin(a)*34.416,29.86*Math.cos(a))
  }
  for(const u of [-1,1]){
   add(metal,brass,new T.BoxGeometry(4.2,15.8,5.6).rotateX(-s*.734),u*14.82,s*19.82,25.41)
   add(metal,gilt,new T.SphereGeometry(1.47,9,6),u*15.04,s*22.377,27.41)
  }
 }
 // A stepped bezel. The inner indexing ring lights up when the crown turns.
 puck(metal,oxide,23.326,6.78,27.92)
 puck(metal,brass,24.1,3.14,31.16)
 puck(leather,black,21.53,1.54,32.87)
 loop(metal,gilt,22.69,1.437,32.86)
 loop(luminous,gilt,20.368,.72,33.74)
 loop(metal,brass,15.481,.325,33.9)
 loop(metal,oxide,10.2,.221,33.813)
 for(let j=0;j<60;j++){
  const a=j*tau/60,major=j%5===0
  const r=major?17.848:18.742
  box(major?luminous:metal,gilt,-Math.sin(a)*r,Math.cos(a)*r,34.263,major?1.128:.476,major?3.363:1.46,.54,a)

 }
 add(metal,brass,new T.CylinderGeometry(3.98,3.98,5.661,24).rotateZ(Math.PI*.5),25.92,0,29.359)
 for(let j=-2;j<=2;j++)add(metal,gilt,new T.TorusGeometry(3.933,.463,6,16).rotateY(Math.PI/2),25.93+j,0,29.357)
 add(luminous,gilt,new T.SphereGeometry(1.81,12,6),28.116,0,29.35)
 const needle=surface(moving,new T.BoxGeometry(.74,18.86,.322).translate(0,6.61,35.362),luminous)
 box(metal,gilt,-.831,4.66,34.951,1.42,11.02,.279,.177)
 puck(metal,gilt,2.389,2.38,35.36)
 puck(luminous,0xffffff,1.484,.882,36.795)
 // A hand-cut chapter ring and sunburst engine turning. Resolve the
 // small engraving only when the player can read the dial.
 for(const [m,parts]of caches)surface(watch,mergeGeometries(parts),m)
 caches.clear()
 const ivory=0xffdfa8
 const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.345,roughness:.311,emissive:0x382411,emissiveIntensity:.461})
 for(let j=0;j<12;j++){
  const a=-j*tau/12
  const numeral=String(j||12)
  const letter=lettering('~'+numeral).clone().scale(1.74*numeral.length,2.771,.331)
  add(enamel,ivory,letter,-Math.sin(a)*12.671,Math.cos(a)*12.671,34.089)
 }
 for(let j=0;j<96;j++){
  const a=j*tau/96
  box(metal,j%2?0x483a26:0x12202a,-Math.sin(a)*8.7,Math.cos(a)*8.7,33.674,.094,12.2,.109,a)
  box(metal,j%3?0xc99659:0x543822,-Math.sin(a)*23.778,Math.cos(a)*23.778,31.832,.622,1.44,1.818,a)
 }
 for(let i=0;i<8;i++){
  const a=(i+.5)*tau/8
  const x=22.617*Math.sin(a),y=22.617*Math.cos(a)
  add(metal,oxide,new T.CylinderGeometry(.815,.992,.614,18).rotateX(Math.PI/2),x,y,34.131)
  box(leather,black,x,y,34.461,.261,1.134,.062,2.3*i+.214)
 }
 add(enamel,ivory,lettering('MERIDIAN').clone().scale(10.811,1.573,.236),0,6.433,34.237)
 add(enamel,ivory,lettering('404').clone().scale(4.247,1.038,.149),0,4.441,34.137)
 add(metal,brass,new T.TorusGeometry(3.64,.298,6,38),0,-5.94,34.003)
 add(leather,0x170e11,new T.CylinderGeometry(3.488,3.599,.221,27).rotateX(Math.PI/2),0,-5.94,33.874)
 for(let j=0;j<20;j++){
  const a=j*tau/20
  box(metal,ivory,Math.sin(a)*2.973,-5.94+Math.cos(a)*2.973,34.195,.248,.63,.23,-a)
 }
 const second=surface(works,new T.BoxGeometry(.391,3.443,.207).translate(0,1.214,0),enamel.clone())
 second.material.vertexColors=false
 second.material.color.setHex(0xfa7044)
 second.position.set(0,-5.94,34.544)
 const glass=new T.MeshStandardMaterial({roughness:.131,metalness:.35,color:0x80b7cc,transparent:true,opacity:.16,depthWrite:false})
 const cover=surface(moving,new T.SphereGeometry(21.264,36,13,0,tau,0,Math.PI/2).rotateX(Math.PI/2).scale(1,1,.112),glass)
 cover.position.z=35.989
 for(const [m,parts]of caches)surface(works,mergeGeometries(parts),m)
 let lastWorld=0,began=-1
 return g=>{
  if(lastWorld!==g.world){began=g.age;lastWorld=g.world}
  const t=Math.min(1,(g.age-began)*1.41)
  works.visible=!!g.dialogue||g.help>0
  second.rotation.z=-tau*(Math.floor(g.age*4)/240+.166)
  const near=touching(g)
  const listen=g.dialogue?.lines[g.dialogue.n][1].startsWith('Listen to your watch')
  const ping=listen?Math.exp(-9*(g.dialogue.time-.781)**2):0
  const flare=near?Math.exp(-7*(g.dialogue.time-1.372)**2):ping*.692
  luminous.emissive.set(g.world?0x6ef3ff:0xffbb54)
  luminous.emissiveIntensity=.614+.228*Math.cos(g.age*2.821)+1.664*Math.min(1,g.help)+Math.sin(t*Math.PI)*4.827+flare*3.1
  needle.rotation.z=.10472+(g.world?-1:1)*((1-t)**2+flare)*tau
 }
}
