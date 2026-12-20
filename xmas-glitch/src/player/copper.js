import * as T from 'three'
import {random,smooth,clamp,TAU} from '../adventure/math.js'

const v=(...p)=>new T.Vector3(...p)
const curve=pts=>new T.CatmullRomCurve3(pts.map(p=>v(...p)))
const pi=Math.PI
const gold=()=>new T.MeshStandardMaterial({color:0xd99a49,roughness:.31,metalness:.55,side:T.DoubleSide})
const tones=[0x350e09,0x55130c,0x761c0b,0x942810,0xb73b16,0xe16426,0xff9951]

// One tapered stream of cross sections per lock. A transported normal keeps
// the highlights running along the fibre even as its tangent turns over.
function groom(parent,label,wind=null){
 const positions=[],tints=[],indices=[],normals=[]
 function lock(sample,radius,hue,n=24,sides=5,flat=1){
  const rgb=new T.Color(hue),center=[],normal=v(),side=v(),bin=v()
  let first=positions.length/3
  for(let i=0;i<=n;i++)center.push(sample(i/n))
  for(let i=0;i<=n;i++){
   const t=i/n,axis=v().subVectors(center[Math.min(i+1,n)],center[Math.max(0,i-1)]).normalize()
   if(i===0)side.set(0,0,1)
   if(Math.abs(axis.dot(side))>.965)side.set(1,0,0)
   bin.crossVectors(axis,side).normalize();side.crossVectors(bin,axis).normalize()
   const r=radius(t)
   for(let j=0;j<sides;j++){
    const a=j/sides*TAU,c=Math.cos(a),s=Math.sin(a),k=first+i*sides+j
    const q=center[i].clone().addScaledVector(side,r*c*flat).addScaledVector(bin,r*s)
    normal.copy(side).multiplyScalar(c/flat).addScaledVector(bin,s).normalize()
    const value=(.78+.22*Math.cos(a*3.))*(.8+.2*Math.sin(t*pi))
    positions.push(q.x,q.y,q.z);tints.push(rgb.r*value,rgb.g*value,rgb.b*value)
    normals.push(normal.x,normal.y,normal.z)
    if(i){
     const h=j===sides-1?k+1-sides:k+1
     indices.push(k-sides,h-sides,k,h-sides,h,k)
    }
   }
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [name,data] of [['position',positions],['color',tints],['normal',normals]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geo.setIndex(indices)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.485,metalness:.045,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.21,.107,.055);')
   if(!wind)return
   shader.uniforms.sway=wind
   shader.vertexShader='uniform vec3 sway;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed+=sway*smoothstep(0.,1.,(1510.-position.y)/339.);')
  }
  mat.customProgramCacheKey=()=>wind?'wovenBraid':'copperGroom'
  const mesh=new T.Mesh(geo,mat)
  mesh.castShadow=mesh.receiveShadow=true;mesh.userData.character=true
  mesh.name=label;parent.add(mesh)
 }
 return {lock,finish}
}

export function braid(spine){
 const node=new T.Group();node.scale.setScalar(.001);spine.add(node)
 const wind={value:v()},rand=random(548771),hair=groom(node,'Mei · woven three-strand braid',wind)
 const path=curve([[86,1552,64],[134,1534,41],[164,1508,-23],[164,1471,-117],[138,1411,-205],[117,1338,-208],[103,1264,-177]])
 // A three-strand plait crosses in a figure eight. The front and rear
 // branches alternate at each crossing and gradually close into the cuff.
 function point(t,j){
  const q=path.getPointAt(t),tangent=path.getTangentAt(t)
  const across=v().crossVectors(tangent,v(0,0,1)).normalize(),depth=v().crossVectors(across,tangent)
  const a=TAU*(3.07*t+.042*Math.sin(pi*t*2)+j/3)
  const r=(20.7-6.3*t)*(1-.77*smooth((t-.903)/.097))
  return q.addScaledVector(across,r*Math.sin(a)).addScaledVector(depth,.723*r*Math.sin(a*2))
 }
 for(let j=0;j<3;j++){
  const centre=Array.from({length:120},(_,k)=>point(k/119,j))
  const stem=new T.CatmullRomCurve3(centre)
  const offset=t=>(14.71-5.22*t)*(1-.061*Math.sin(6*pi*t))
  hair.lock(t=>stem.getPoint(t),offset,[0x9a240b,0x78200c,0xb43711][j],115,11,.944)
  const frames=stem.computeFrenetFrames(99,false)
  for(let l=0;l<21;l++){
   const phase=l/21*TAU,w=rand(),puff=rand()
   hair.lock(t=>{
    const a=phase+1.5*t+.13*Math.sin(30*t+phase),i=Math.round(t*99)
    const r=offset(t)*(.979+puff*.066)+.72*Math.cos(t*25+phase)
    return stem.getPoint(t).addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r)
   },t=>(.43+.59*w)*(.94-.27*t),tones[1+l%6],99,3)
  }
 }
 const tip=path.getPointAt(1)
 for(let j=0;j<73;j++){
  const a=rand()*TAU,s=rand()*19,x=Math.cos(a)*s,z=Math.sin(a)*s,len=58+rand()*38
  hair.lock(t=>tip.clone().add(v(x*(.64+.81*t)+12*t*t-8*Math.sin(t*4),-t*len,z*(.54+.95*t)+8*t*t)),t=>(1.2+2*(j%4)/3)*(1-.985*t**1.5),tones[1+j%5],11,4)
 }
 hair.finish()
 const group=new T.Group();group.position.copy(tip);group.rotation.z=-.108;node.add(group)
 const brass=gold(),dark=new T.MeshStandardMaterial({color:0x32170d,metalness:.64,roughness:.39})
 for(const [r,y,h,m] of [[18.6,0,24,brass],[19.7,-10,3,brass],[19.7,10,3,brass],[19.1,-6,2,dark],[19.1,6,2,dark]]){
  const ring=new T.Mesh(new T.CylinderGeometry(r,r,h,24),m);ring.position.y=y;group.add(ring)
 }
 let last=null,x=0,dx=0,z=0,dz=0
 return (g,dt,quiet)=>{
  const turn=last==null?0:Math.sin(g.heading-last);last=g.heading
  const k=Math.min(Math.max(dt,0),.045),walk=Math.min(1,g.speed/4),beat=g.gait*TAU
  const targetX=quiet?0:4.1*Math.sin(g.age*1.72)+24*walk*Math.sin(beat)
  const targetZ=quiet?0:-walk*(22+11*Math.cos(beat*2))
  dx=(dx+k*168*(targetX-x)+(quiet?0:clamp(turn*270,-96,96)))*Math.exp(-k*12)
  dz=(dz+k*195*(targetZ-z))*Math.exp(-k*14)
  x=clamp(x+k*dx,-41,41);z=clamp(z+k*dz,-45,5)
  wind.value.set(x,Math.hypot(x,z)*.215,z)
  group.position.copy(tip).addScaledVector(wind.value,smooth((1510-tip.y)/339))
 }
}
