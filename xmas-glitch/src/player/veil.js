import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {atBone} from './faces.js'
import {random,smooth,clamp,TAU} from '../adventure/math.js'

// All measurements below use the skeleton's rest frame, in millimetres.
const vec=(...p)=>new T.Vector3(...p)
function part(group,name,geo,mat,casts=true){
 const m=new T.Mesh(geo,mat)
 m.name=name;m.userData.character=true;m.castShadow=casts;m.receiveShadow=true
 group.add(m);return m
}
function surface(n,m,point){
 const xyz=[],uv=[],index=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const t=i/n,u=j/m,p=point(t*TAU,u)
  xyz.push(...p.toArray());uv.push(t,u)
  if(i*j){const k=j*(n+1)+i;index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const normal=g.attributes.normal,a=vec(),b=vec()
 for(let i=0;i<=m;i++){
  const k=i*(n+1)
  a.fromBufferAttribute(normal,k).add(b.fromBufferAttribute(normal,k+n)).normalize()
  normal.setXYZ(k,a.x,a.y,a.z);normal.setXYZ(k+n,a.x,a.y,a.z)
 }
 return g
}
function cloth(hex){
 const m=new T.MeshStandardMaterial({color:hex,side:T.DoubleSide,roughness:.73})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 sewn;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sewn=uv;')
  shader.fragmentShader='varying vec2 sewn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 grid=sewn*vec2(907.,611.);
  vec2 p=floor(grid);
  float h=fract(52.982*fract(dot(p,vec2(.06711,.00583))));
  float fine=1.-smoothstep(.5,3.,length(fwidth(grid)));
  float dust=smoothstep(.944,.999,h)*fine;
  float woven=sin(grid.x*3.14)*cos(grid.y*3.14)*.12;
  diffuseColor.rgb*=.97+.29*(h-.5)*fine+fine*woven;
  diffuseColor.rgb+=vec3(.127,.111,.086)*dust;`)
 }
 m.customProgramCacheKey=()=> 'glacierTwill'
 return m
}
function rim(a){
 const s=Math.sin(a),c=Math.cos(a)
 return vec(113*c*(1+.074*s),1625+131*s,85+10*s-8*c*c)
}
function shearling(parent){
 const rnd=random(153022),pos=[],rgb=[],idx=[]
 const base=new T.MeshStandardMaterial({color:0xc8a67e,roughness:1,side:T.DoubleSide})
 part(parent,'Folded fleece',surface(128,16,(a,t)=>{
  const v=TAU*t,r=21+1.8*Math.sin(23*a)
  return rim(a).add(vec(Math.cos(a)*Math.cos(v),Math.sin(a)*Math.cos(v),Math.sin(v)).multiplyScalar(r))
 }),base,false)
 for(let i=0;i<6700;i++){
  const a=rnd()*TAU,b=rnd()*TAU
  const along=vec(-Math.sin(a),Math.cos(a),0)
  const normal=vec(Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b))
  const origin=rim(a).addScaledVector(normal,17+rnd()*3)
  const len=5+rnd()**1.8*12+3*Math.sin(a*21)
  const w=1.44+rnd()*1.79,wisp=rnd()*6-3
  const tone=new T.Color(0xf2d7ae).multiplyScalar(.63+rnd()*.57)
  let start=pos.length/3
  for(let j=0;j<3;j++){
   const t=j/2
   const v=origin.clone().addScaledVector(normal,t*len).addScaledVector(along,t*(wisp+4.5*Math.sin(a*17+b*2)))
   v.y-=t*t*7;v.z+=2.5*t*Math.cos(36*a)
   for(const sign of [-1,1]){
    const pt=v.clone().addScaledVector(along,sign*w*(1-.976*t))
    pos.push(...pt.toArray());rgb.push(...tone.toArray().map(x=>x*(.56+.46*t)))
   }
   if(j){const q=start+2*j;idx.push(q-2,q-1,q,q,q-1,q+1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return part(parent,'Shearling guard hairs',geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}),false)
}
function visor(textures){
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{sky:{value:textures.bay},other:{value:textures.ruin},night:{value:0}},
  vertexShader:`varying vec3 N,P;
    void main(){
     vec4 wp=modelMatrix*vec4(position,1.);
     N=normalize(mat3(modelMatrix)*normal);
     P=wp.xyz;
     gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
  fragmentShader:`varying vec3 N,P;
   uniform sampler2D sky,other;
   uniform float night;
   void main(){
    vec3 E=normalize(cameraPosition-P),n=normalize(N);
    vec3 R=reflect(-E,n);
    float f=1.-abs(dot(E,n));
    vec2 uv=vec2(fract(.57+atan(R.x,R.z)*.235),clamp(.395+R.y*.64,.018,.979));
    vec3 env=mix(texture2D(sky,uv).rgb,texture2D(other,uv).rgb,night);
    float horizon=exp(-13.*abs(R.y+.05));
    float sliver=pow(max(0.,dot(R,normalize(vec3(-.63,.25,.42)))),148.);
    float strip=pow(max(0.,1.-abs(R.x-.52-R.y*.17)),125.)*smoothstep(-.13,.08,R.y);
    vec3 c=vec3(.0019,.0038,.0067)+env*(.217+.41*horizon+.21*f);
    c+=vec3(.028,.12,.17)*f*f+vec3(1.,.5,.18)*sliver+vec3(.23,.84,1.6)*strip;
    c+=vec3(.27,.18,.116)*pow(f,6.);
    gl_FragColor=vec4(c,1.);
   }`
 })
}
function hood(root,textures){
 const group=new T.Group();group.scale.setScalar(.001);root.add(group)
 const mask=visor(textures)
 // Convex black ceramic face shield with a deeper, narrower jaw and a
 // continuous brass gasket. The skyline slides optically as the head turns.
 function shield(a,u){
  const s=Math.sin(a),c=Math.cos(a),r=Math.sin(u*1.51)
  return vec(108*c*r*(1+.14*s*r),1621+130*s*r,34+111*Math.cos(u*1.51)+9*s*r)
 }
 part(group,'Obsidian · mirrored face shield',surface(84,34,shield),mask)
 const seal=new T.MeshStandardMaterial({color:0x211918,metalness:.66,roughness:.36,side:T.DoubleSide})
 const rimGold=new T.MeshStandardMaterial({color:0xb78a54,metalness:.57,roughness:.35,side:T.DoubleSide})
 for(const [r,w,m] of [[.808,6,seal],[.767,1.9,rimGold],[.749,1.31,seal]]){
  part(group,'Brass visor gasket',surface(96,8,(a,t)=>{
   const p=shield(a,r)
   return p.add(vec(Math.cos(a)*Math.cos(TAU*t),Math.sin(a)*Math.cos(TAU*t),Math.sin(TAU*t)).multiplyScalar(w))
  }),m,false)
 }
 const crimson=cloth(0x9e1d18)
 // The seams follow the crown over the back of the skull.
 const shell=(a,t)=>{
  const s=Math.sin(a),c=Math.cos(a)
  const side=1-t**3,fold=(4*Math.sin(a*12+t*12)+2.8*Math.sin(19*a-4*t)+1.6*Math.sin(9*a+44*t))*(.45+.55*t)
  const z=81-239*Math.sin(t*1.562)
  const flare=Math.sin(t*Math.PI)
  const gather=1.0-.42*smooth((s+.91)/.4)
  const R=Math.max(0,Math.sqrt(1-t**3.5))
  return vec((113+38*flare+fold)*R*c,1620-16*t+(133+32*flare+fold)*s*R, z-gather*11*flare+fold*side)
 }
 part(group,'Weatherproof hood',surface(112,55,shell),crimson)
 const piping=new T.MeshStandardMaterial({color:0x550f0a,roughness:.59})
 for(const a of [.68,1.57,2.46,3.73,5.71]){
  const path=Array.from({length:43},(_,i)=>shell(a+.028*Math.sin(i*.11),i/43))
  part(group,'Sealed hood seam',new T.TubeGeometry(new T.CatmullRomCurve3(path),41,1.52,5,false),piping,false)
 }
 const tufts=shearling(group)
 const neck=new T.Mesh(new T.SphereGeometry(1,36,22),seal)
 neck.position.set(0,1518,1);neck.scale.set(82,81,91);group.add(neck)
 return (world,near)=>{mask.uniforms.night.value=world;tufts.visible=near}
}


// Each of the three bundles weaves over and then under its neighbours.
// The plait leaves the lining, wraps the shoulder and trails behind the coat.
function plait(spine){
 const group=new T.Group();spine.add(group);group.scale.setScalar(.001)
 const hair=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.08,emissive:0x491606,emissiveIntensity:.6})
 const sway={value:new T.Vector3()}
 hair.onBeforeCompile=shader=>{
  shader.uniforms.sway=sway
  shader.vertexShader='uniform vec3 sway;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float trail=smoothstep(0.,1.,(1455.-position.y)/474.);
    transformed+=sway*trail;`)
 }
 hair.customProgramCacheKey=()=> 'braidWind'
 const path=new T.CatmullRomCurve3([[-63,1551,93],[-106,1517,105],[-145,1490,73],[-154,1482,4],[-148,1468,-80],[-130,1425,-151],[-105,1361,-186],[-72,1292,-191],[-59,1165,-189],[-67,1082,-191]].map(p=>vec(...p)))
 const parts=[],rnd=random(1800351)
 function bundle(points,radius,hex,n,l=7){
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(points),n,radius,l,false)
  const p=tube.attributes.position,c=[],v=new T.Color(hex)
  for(let i=0;i<p.count;i++){
   const shade=.76+.21*Math.cos(i%(l+1)*TAU/l)+rnd()*.125
   c.push(v.r*shade,v.g*shade,v.b*shade)
  }
  tube.setAttribute('color',new T.Float32BufferAttribute(c,3))
  parts.push(tube)
 }
 const locks=[0xe6621d,0x9e2b09,0xe27a2f]
 for(let j=0;j<3;j++){
  const strand=[]
  for(let k=0;k<=132;k++){
   const u=k/132,theta=u*TAU*4.52+TAU*j/3,p=path.getPointAt(u)
   const t=path.getTangentAt(u),v=vec(Math.sin(Math.PI*smooth(u/.49)),0,Math.cos(Math.PI*smooth(u/.49)))
   const a=vec().crossVectors(t,v).normalize(),b=vec().crossVectors(a,t)
   const radius=(26.3-6.1*u)*(1-.68*smooth((u-.925)/.075))
   strand.push(p.addScaledVector(a,Math.sin(theta)*radius).addScaledVector(b,Math.sin(theta*2)*radius*.64))
  }
  bundle(strand,16.2,locks[j],132,10)
  for(let l=0;l<9;l++){
   const theta=rnd()*TAU
   const rope=strand.map((p,i)=>{
    const a=theta+i*.157+Math.cos(i*.213)*.48
    return p.clone().add(vec(Math.sin(a)*13,Math.cos(i*.24)*5,Math.cos(a)*13))
   })
   bundle(rope,l%3===0?1.14:.78,[0xd55e1f,0x71200a,0xeb7534,0x571005][l%4],111,3)
  }
 }
 for(let j=0;j<48;j++){
  const x=(rnd()-.5)*26,z=(rnd()-.5)*21,y=952+rnd()*54
  bundle([[-71+x*.43,1086,-191+z*.42],[-71+x,1055,-191+z],[-74+x*1.4,1021,-194+z],[-91+x*2.2,y,-196+z*1.67]].map(p=>vec(...p)),1.39+rnd()*2.81,locks[j%3],12,4)
 }
 for(let i=0;i<7;i++){
  const g=new T.CylinderGeometry(23,23,4,24).translate(-71,1075+i*3.5,-191)
  const rgb=[],c=new T.Color(i===0||i===6?0xd7a161:0x20171a)
  for(let j=0;j<g.attributes.position.count;j++)rgb.push(...c.toArray())
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));parts.push(g)
 }
 const hairMesh=part(group,'Copper braid · weighted silk',mergeGeometries(parts),hair)
 hairMesh.frustumCulled=false
 let last=null,momentum=0
 return (g,dt,quiet)=>{
  const turn=last==null?0:Math.sin(g.heading-last)
  last=g.heading
  momentum=clamp(momentum*Math.exp(-dt*6)+turn*22,-37,37)
  const t=g.age,walk=Math.min(1,g.speed/4),phase=g.gait*TAU
  const x=Math.sin(t*1.84)*6+Math.sin(phase)*walk*27+momentum
  sway.value.set(quiet?0:x,walk*12,quiet?-4:-4-walk*(20+Math.cos(phase*2)*9))
 }
}
function sleeves(body){
 const ids=[],weights=[],rgb=[],pieces=[]
 const bones=body.skeleton.bones,find=name=>bones.findIndex(b=>b.name===name)
 for(const sign of [-1,1]){
  const side=sign===1?'Left':'Right',up=find(side+'Arm'),fore=find(side+'ForeArm'),shoulder=find(side+'Shoulder')
  const centre=new T.CatmullRomCurve3([[175,1480,-37],[189,1417,-39],[225,1282,-46],[273,1170,-49],[331,1075,-19],[377,999,1]].map(([x,y,z])=>vec(sign*x,y,z)))
  const piece=surface(42,70,(a,t)=>{
   const p=centre.getPointAt(t),axis=centre.getTangentAt(t)
   const x=vec().crossVectors(vec(0,0,1),axis).normalize(),z=vec().crossVectors(axis,x)
   const bell=1-smooth(t/.39),cuff=smooth((t-.79)/.14)
   const puff=2.1*Math.sin(81*t+3*Math.sin(a+.5))+3.3*Math.sin(42*t-2*a)
   const radius=(63+22*bell-11*t-9*cuff+puff*(.47+smooth(t/.5)))*(t<.146?Math.sqrt(1-(1-t/.146)**2):1)
   const rel=vec().addScaledVector(x,radius*Math.cos(a)).addScaledVector(z,(radius+5)*Math.sin(a))
   const q=p.clone().add(rel)
   const elbow=smooth((t-.495)/.206),cap=.54*(1-smooth(t/.189))
   ids.push(shoulder,up,fore,0);weights.push(cap,1-cap-elbow,elbow,0)
   const stripe=Math.abs(Math.sin(a))
   const seam=Math.abs(t-.326)<.009||Math.abs(t-.89)<.009
   const hue=t>.923||seam?0x241c1c:stripe<.15&&sign*rel.x>0?0xb29b81:0x791611
   const dye=new T.Color(hue).multiplyScalar(.94+.08*Math.sin(t*113+2*a))
   rgb.push(...dye.toArray())
   return q
  })
  pieces.push(piece)
 }
 const geometry=mergeGeometries(pieces).scale(.001,.001,.001)
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const m=cloth(0xffffff);m.vertexColors=true
 const mesh=new T.SkinnedMesh(geometry,m);mesh.name='Padded flight sleeves'
 mesh.position.copy(body.position);mesh.scale.copy(body.scale);mesh.quaternion.copy(body.quaternion)
 mesh.bindMode=body.bindMode;mesh.bind(body.skeleton,body.bindMatrix)
 mesh.receiveShadow=mesh.castShadow=true;mesh.frustumCulled=false
 body.parent.add(mesh)
}
function serviceStar(body){
 const metal=new T.MeshStandardMaterial({color:0xf2b763,roughness:.338,metalness:.58,side:T.DoubleSide})
 const p=[]
 for(let i=0;i<10;i++){
  const corner=j=>{
   const u=TAU*j/10,r=j%2?.015:.032
   return [0,Math.cos(u)*r,Math.sin(u)*r]
  }
  p.push(.011,0,0,...corner(i),...corner(i+1))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 for(const s of [-1,1]){
  const pivot=atBone(body,s>0?'LeftArm':'RightArm')
  const star=part(pivot,'Shenzhen transit service · star',g,metal,false)
  star.position.set(s*.294,1.367,-.038)
  star.rotation.set(0,s>0?0:Math.PI,.32)
 }
}
function harness(group){
 const leather=new T.MeshStandardMaterial({color:0x201917,roughness:.48})
 const brass=new T.MeshStandardMaterial({color:0xc49353,metalness:.56,roughness:.36})
 const chest=new T.Group();chest.scale.setScalar(.001);group.add(chest)
 const shapes=[],clasps=[]
 for(const s of [-1,1]){
  const path=[[s*118,1453,-32],[s*125,1418,-107],[s*109,1342,-131],[s*71,1192,-128],[s*59,1128,-121]].map(p=>vec(...p))
  for(let j=0;j<=10;j++){
   const u=j*2.8-14
   shapes.push(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>p.clone().add(vec(u,0,0)))),18,3.4,4))
  }
  for(const y of [1340,1231])for(const a of [-1,1]){
   const x=s*(y===1340?108:81)
   clasps.push(new T.BoxGeometry(38,4,7).translate(x,y+15*a,-135))
   clasps.push(new T.BoxGeometry(4,34,7).translate(x+17*a,y,-135))
  }
 }
 part(chest,'Cross-back webbing',mergeGeometries(shapes),leather)
 part(chest,'Double brass slides',mergeGeometries(clasps),brass)
}
export function outfit(hero,body,textures){
 const skull=hero.mouth.node
 // Keep eyeline transforms for the shot solver, but replace the old face
 // and groom completely. The invisible rig continues driving dialogue.
 for(const mesh of skull.children)mesh.visible=false
 const fit=hood(skull,textures)
 const spine=atBone(hero,'Spine'),hair=plait(spine)
 sleeves(body);harness(spine);serviceStar(hero)
 return (g,dt,quiet,range)=>{fit(g.world,range<4.9);hair(g,dt,quiet)}
}
