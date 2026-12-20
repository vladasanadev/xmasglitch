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

export function crown(group,surface,part){
 const rand=random(705119),hair=groom(group,'Mei · swept copper hair')
 const base=new T.MeshStandardMaterial({roughness:.51,color:0x591408,side:T.DoubleSide})
 function scalp(angle,u,lift=0){
  const front=Math.cos(angle),s=Math.sin(angle)
  const t=(2.59-1.574*smooth((front+.64)/1.53))*u
  const y=1623+132*Math.cos(t),r=Math.sin(t)
  const spread=1+.016*Math.cos(16*angle+u*5)+.018*Math.sin(9*angle-u*8)
  return v((102+lift)*r*s*spread,y+lift*Math.cos(t),-14+(117+lift)*r*front*spread-13*smooth((u-.63)/.37))
 }
 part(group.parent,'Auburn hairline',surface(88,32,scalp).scale(.001,.001,.001),base)
 for(let j=0;j<188;j++){
  const a=j/188*TAU,drift=.074+rand()*.164,start=rand(),tuft=j%11===0
  hair.lock(t=>{
   const u=.045+t*(.956+.026*start),f=Math.sin(pi*t)
   return scalp(a+drift*Math.sin(t*3.75)+.123*(1-t)+.29*Math.sin(pi*t)*Math.sin(a+.5)+.109*Math.sin(t*5.21)*Math.sin(a*4),u,(tuft?3.47:3)+(.4+5*start)*f)
  },t=>(tuft?2.47:1.17)*(.38+.71*Math.sin(pi*t))*(1-.975*smooth((t-.89)/.11)),tones[tuft?2:1+Math.floor(rand()*4.38)],20,tuft?6:3)
 }
 // A low coil of separate locks threaded through a metal comb.
 const bun=part(group,'Coiled knot',new T.SphereGeometry(1,32,21),base)
 bun.position.set(0,1782,-50);bun.scale.set(52,41,54)
 for(let i=0;i<94;i++){
  const a=TAU*i/94,r=47+rand()*11,lift=rand()*7
  hair.lock(t=>{
   const arc=pi*t,y=1744+Math.sin(arc*.63)*70,turn=a+.91*t
   const d=20*(1-t)+r*Math.sin(arc)**.86*.8
   return v(d*Math.cos(turn),y+lift*t,-49+d*Math.sin(turn)-10*t)
  },t=>(i%6===0?6.2:1.05)*(.23+.77*Math.sin(t*pi)),tones[i%6===0?2:1+Math.floor(rand()*5)],14,i%6===0?6:3)
 }
 const brass=gold()
 for(const [y,r,h] of [[1751,48,17],[1758,50,3],[1744,50,3]]){
  const band=part(group,'Engraved hair cuff',new T.CylinderGeometry(r,r+.6,h,36),brass)
  band.position.set(0,y,-49);band.rotation.x=.117
 }
 // Several longer locks define the temples. Flyaways have asymmetric lengths.
 for(const s of [-1,1])for(let i=0;i<42;i++){
  const k=rand(),sweep=rand()*14,drift=rand()*16
  const path=curve([[s*(4+drift),1709+7*k,82],[s*(47+drift),1716+11*k,83-sweep],[s*(79+sweep),1679+k*17,47+drift],[s*(97+sweep),1632+14*k,14+drift],[s*(90+drift),1568+54*rand(),37+sweep],[s*(89+rand()*33),1504+68*k,21+rand()*61]])
  hair.lock(t=>path.getPoint(t),t=>(i%9===1?4.7:.38+1.19*k)*(.24+Math.sin(pi*t)**.72)*(1-.97*t*t),tones[i%9===1?2:1+i%5],23,i%9===1?6:3)
 }
 for(let j=0;j<77;j++){
  const b=rand()*TAU,extent=rand()*.45+.52,offset=rand()*17
  hair.lock(t=>scalp(b+.29*Math.sin(4*t+offset),t*extent+.06,7+offset*Math.sin(pi*t)),t=>.43*(1-t*t),tones[3+j%4],14,3)
 }
 hair.finish()
}

export function braid(spine){
 const node=new T.Group();node.scale.setScalar(.001);spine.add(node)
 const wind={value:v()},rand=random(548771),hair=groom(node,'Mei · woven three-strand braid',wind)
 const path=curve([[-3,1607,-88],[18,1556,-122],[65,1514,-142],[107,1462,-179],[133,1402,-211],[146,1330,-207],[139,1260,-186]])
 // A three-strand plait crosses in a figure eight. The front and rear
 // branches alternate at each crossing and gradually close into the cuff.
 function point(t,j){
  const q=path.getPointAt(t),tangent=path.getTangentAt(t)
  const across=v().crossVectors(tangent,v(0,0,1)).normalize(),depth=v().crossVectors(across,tangent)
  const a=TAU*(2.57*t+.042*Math.sin(pi*t*2)+j/3)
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
