import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {atBone} from './faces.js'
import {crown,braid} from './copper.js'
import {smooth,TAU} from '../adventure/math.js'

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
function cloth(hex,hide){
 const m=new T.MeshStandardMaterial({color:hex,side:T.DoubleSide,roughness:.595,metalness:.052})
 m.onBeforeCompile=shader=>{
  shader.uniforms.tanned={value:hide.albedo};shader.uniforms.grainMap={value:hide.normal}
  shader.vertexShader='varying vec2 sewn;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sewn=uv;')
  shader.fragmentShader='uniform highp sampler2DArray tanned,grainMap;varying vec2 sewn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 grid=sewn*vec2(907.,611.);
  vec2 p=floor(grid);
  float h=fract(52.982*fract(dot(p,vec2(.06711,.00583))));
  float fine=1.-smoothstep(.5,3.,length(fwidth(grid)));
  float dust=smoothstep(.965,.999,h)*fine;
  float woven=sin(grid.x*3.14)*cos(grid.y*3.14)*.12;
  diffuseColor.rgb*=.91+.49*(h-.5)*fine+fine*woven;
  vec2 leatherUV=sewn*vec2(4.,.74)+vec2(.028*sin(sewn.y*9.),.016*sin(sewn.x*37.6991));
  vec3 vegTan=texture(tanned,vec3(leatherUV,11.)).rgb;
  vec3 crease=texture(grainMap,vec3(leatherUV,11.)).rgb;
  float grainValue=clamp(dot(vegTan,vec3(1.89,1.76,1.05)),.23,1.47);
  float stitch=abs(fract(sewn.x*10.+.025*sin(16.*sewn.y))-.5);
  float seam=1.-smoothstep(.003,.019+min(.025,fwidth(stitch)),stitch);
  float dash=.5+.44*sin(sewn.y*284.);
  diffuseColor.rgb*=.51+.89*grainValue;
  diffuseColor.rgb+=vec3(.127,.111,.086)*dust+vec3(.131,.079,.028)*seam*dash;
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(.61+.135*(grainValue-.62)+.28*(crease.y-.5),.39,.81);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 U=dFdx(-vViewPosition),V=dFdy(-vViewPosition);
   normal=normalize(normal+.48*(U*(crease.x-.502)+V*(crease.y-.502))/max(.00001,length(U)+length(V)));
  `)
 }
 m.customProgramCacheKey=()=> 'glacierTwill'
 return m
}

// A porcelain shell with a smoked silver layer. The city reflection moves
// with the camera, but the pinhole lights and gold inlay stay on the mask.
function visor(textures){
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{sky:{value:textures.bay},other:{value:textures.ruin},night:{value:0}},
  vertexShader:`varying vec3 N,P,Q;
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    N=normalize(mat3(modelMatrix)*normal);P=wp.xyz;
    Q=position-vec3(0.,1618.,0.);
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`varying vec3 N,P,Q;
   uniform sampler2D sky,other;
   uniform float night;
   void main(){
    vec3 E=normalize(cameraPosition-P),n=normalize(N);
    vec3 R=reflect(-E,n);
    float f=1.-abs(dot(E,n));
    vec2 uv=vec2(fract(.54+atan(R.x,R.z)*.205),clamp(.56+R.y*.53,.01,.988));
    vec3 env=mix(texture2D(sky,uv).rgb,texture2D(other,uv).rgb,night);
    float horizon=exp(-8.*abs(R.y+.23));
    float highlight=pow(max(0.,dot(R,normalize(vec3(-.34,.7,.67)))),166.);
    float strip=pow(max(0.,1.-abs(R.x-.74-R.y*.31)),154.)*smoothstep(-.12,.19,R.y);
    vec3 lacquer=vec3(.002,.004,.007)+env*(.058+.41*horizon+.10*f);
    lacquer+=vec3(.019,.046,.059)*f*f+vec3(.3,.5,.64)*highlight+vec3(1.,.35,.10)*strip;
    lacquer+=vec3(.26,.155,.043)*pow(f,6.);
    float radius=length(vec2(abs(Q.x)-39.,Q.y-5.));
    float aa=clamp(fwidth(radius),.35,5.);
    float light=1.-smoothstep(1.52-aa,2.21+aa,radius);
    lacquer+=vec3(5.6,.83,.065)*(light+.18*exp(-.31*radius))*smoothstep(70.,98.,Q.z);
    gl_FragColor=vec4(lacquer,1.);
   }`
 })
}
function maskAndHair(root,textures){
 const group=new T.Group();group.scale.setScalar(.001);root.add(group)
 const mask=visor(textures)
 function shield(a,u){
  const s=Math.sin(a),c=Math.cos(a),r=Math.sin(u*1.407)
  const x=89*c*r*(1+.235*s*r),y=1618+116*s*r
  return vec(x,y,18+109*Math.cos(u*1.407)+7*s*r+4*Math.exp(-x*x/242)*(1.-smooth((y-1620)/40)))
 }
 part(group,'Obsidian · eclipse mask',surface(88,39,shield),mask)
 const seal=new T.MeshStandardMaterial({color:0x151116,metalness:.32,roughness:.41,side:T.DoubleSide})
 const metal=new T.MeshStandardMaterial({color:0xe9b655,metalness:.53,roughness:.33,side:T.DoubleSide,emissive:0x431600})
 for(const [r,w,m] of [[.94,5,seal],[.86,1.38,metal]]){
  part(group,'Visor rim',surface(96,8,(a,t)=>shield(a,r).add(vec(Math.cos(a)*Math.cos(TAU*t),Math.sin(a)*Math.cos(TAU*t),Math.sin(TAU*t)).multiplyScalar(w))),m,false)
 }
 const veins=[]
 for(const points of [
  [[.934,.51],[.794,.614],[.525,.709],[.277,.747],[.05,.762],[-.054,.721],[-.174,.744],[-.35,.74],[-.477,.661],[-.61,.696],[-.778,.721],[-1.15,.852],[-1.445,.95]],
  [[.79,.594],[.84,.48],[.947,.407],[1.04,.411]],
  [[.3,.739],[.53,.597],[.677,.488],[.696,.42]],
  [[-.05,.723],[-.141,.633],[-.22,.615],[-.279,.572]],
  [[-.477,.661],[-.575,.564],[-.72,.518]],
  [[2.512,.75],[2.773,.795],[3.44,.812],[3.99,.848]]
 ]){
  const pts=points.map(([a,r])=>shield(a,r).add(vec(Math.cos(a)*1.5,Math.sin(a)*1.3,1.55)))
  veins.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,points.length>8?1.0:.63,4))
 }
 part(group,'Lacquer and gilt · cloud scroll',mergeGeometries(veins),metal,false)
 const skull=part(group,'Inner mask',new T.SphereGeometry(1,48,32),seal)
 skull.position.set(0,1624,-2);skull.scale.set(91,117,95)
 const neck=part(group,'Neck guard',new T.SphereGeometry(1,28,18),seal)
 neck.position.set(0,1517,-13);neck.scale.set(74,87,79)
 crown(group,surface,part)
 return world=>{mask.uniforms.night.value=world}
}

// The outer storm yoke is cut on the bias and falls further over the
// sleeves. Its centre notch frames a light visible from the chase camera.
function cape(spine,hide){
 const g=new T.Group();g.scale.setScalar(.001);spine.add(g)
 const shell=cloth(0x42342f,hide),panel=cloth(0x2b2120,hide),brocade=cloth(0x8c1a0a,hide)
 const gilt=new T.MeshStandardMaterial({color:0xbd8144,metalness:.46,roughness:.39,side:T.DoubleSide})
 const rims=[],stitches=[]
 const curve=(fn,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:101},(_,j)=>fn(TAU*j/101)),true),104,r,5,true)
 for(let j=1;j>=0;j--){
  const flap=(a,t)=>{
   const c=Math.cos(a),s=Math.sin(a),side=Math.abs(c)**2
   const notch=(1-smooth((Math.abs(c)-.11)/.2))*smooth((-s-.68)/.22)
   const ease=Math.sin(t*1.485),wrinkle=(Math.sin(9*a+3*t)*2.2+Math.sin(17*a-4*t)*1.64)*ease
   const x=(94+ease*(234-9*j)+wrinkle)*c
   const z=(100+ease*(82-13*j+36*side)+wrinkle)*s-12-15*smooth((s-.91)/.09)*ease
   const y=1506-j*26-t*(74+32*j)-t*t*(70+56*side-23*notch+5*Math.sin(6*a))+wrinkle+29*side*Math.sin(t*3.14)+52*t*t*Math.max(0,s)**15
   return vec(x,y,z)
  }
  part(spine,j?'Double-cut lining':'Storm leather · shoulder mantle',surface(100,25,flap).scale(.001,.001,.001),j?panel:shell)
  rims.push(curve(a=>flap(a,1),j?3.3:3.7))
  stitches.push(curve(a=>flap(a,1).add(vec(Math.cos(a)*2,0,Math.sin(a)*2)),1.27))
  stitches.push(curve(a=>flap(a,.969).add(vec(Math.cos(a)*1.14,0,Math.sin(a)*1.17)),.57))
 }
 const collar=(a,t)=>{
  const s=Math.sin(a),c=Math.cos(a)
  return vec(c*(102+7*t),1481+t*(67-24*s-10*Math.max(0,s)**24),s*(98+5*t)-12)
 }
 part(g,'Oxblood mandarin collar',surface(84,12,collar),brocade)
 for(const t of [0,.16,.99])stitches.push(curve(a=>collar(a,t),t===.99?2.41:1.24))
 for(let j=0;j<2;j++){
  const points=Array.from({length:189},(_,i)=>{const a=TAU*i/189
   return collar(a,.55+.192*Math.cos(14*a+j*Math.PI)).add(vec(1.2*Math.cos(a),0,1.2*Math.sin(a)))
  })
  stitches.push(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),189,.79,4,true))
 }
 part(g,'Rolled storm hems',mergeGeometries(rims),panel)
 part(g,'Gold-work bindings',mergeGeometries(stitches),gilt)
 // Knotted frog closures at the collar and an angled front fastening.
 for(const s of [-1,1]){
  const clasp=new T.TorusGeometry(6.7,1.5,6,16)
  part(g,'Collar clasp',clasp.translate(13*s,1512,91),gilt)
  const pipe=new T.TubeGeometry(new T.CatmullRomCurve3([[38*s,1507,86],[21*s,1513,91],[0,1513,94]].map(p=>vec(...p))),11,1.48,5)
  part(g,'Mandarin button',pipe,gilt)
 }
 const beacon=new T.MeshBasicMaterial({color:new T.Color(6.8,1.91,.23)})
 part(g,'Transit beacon · housing',new T.BoxGeometry(83,20,14).translate(0,1366,-191),panel)
 part(g,'Transit beacon · brass surround',new T.BoxGeometry(71,11,6).translate(0,1366,-199),gilt)
 part(g,'Transit beacon',new T.BoxGeometry(64,6,6).translate(0,1366,-201),beacon,false)
}

function sleeves(body,hide){
 const ids=[],weights=[],rgb=[],pieces=[]
 const bones=body.skeleton.bones,find=name=>bones.findIndex(b=>b.name===name)
 for(const sign of [-1,1]){
  const side=sign===1?'Left':'Right',up=find(side+'Arm'),fore=find(side+'ForeArm'),shoulder=find(side+'Shoulder')
  const centre=new T.CatmullRomCurve3([[175,1450,-37],[189,1385,-39],[225,1282,-46],[273,1170,-49],[331,1075,-19],[377,999,1]].map(([x,y,z])=>vec(sign*x,y,z)))
  const piece=surface(42,70,(a,t)=>{
   const p=centre.getPointAt(t),axis=centre.getTangentAt(t)
   const x=vec().crossVectors(vec(0,0,1),axis).normalize(),z=vec().crossVectors(axis,x)
   const bell=1-smooth(t/.39),cuff=smooth((t-.79)/.14)
   const puff=2.1*Math.sin(81*t+3*Math.sin(a+.5))+3.3*Math.sin(42*t-2*a)
   const radius=(73+17*bell-13*t-16*cuff+puff*(.87+smooth(t/.5)*1.24))*(t<.146?Math.sqrt(1-(1-t/.146)**2):1)
   const rel=vec().addScaledVector(x,radius*Math.cos(a)).addScaledVector(z,(radius+5)*Math.sin(a))
   const q=p.clone().add(rel)
   const elbow=smooth((t-.495)/.206),cap=.54*(1-smooth(t/.189))
   ids.push(shoulder,up,fore,0);weights.push(cap,1-cap-elbow,elbow,0)
   const stripe=Math.abs(Math.sin(a))
   const seam=Math.abs(t-.326)<.009||Math.abs(t-.89)<.009
   const hue=t>.923||seam?0x130f0e:stripe<.041&&sign*rel.x>0?0x62402d:0x332422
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
 const m=cloth(0xffffff,hide);m.vertexColors=true
 const mesh=new T.SkinnedMesh(geometry,m);mesh.name='Padded flight sleeves'
 mesh.position.copy(body.position);mesh.scale.copy(body.scale);mesh.quaternion.copy(body.quaternion)
 mesh.bindMode=body.bindMode;mesh.bind(body.skeleton,body.bindMatrix)
 mesh.receiveShadow=mesh.castShadow=true;mesh.frustumCulled=false
 body.parent.add(mesh)
}
function harness(group){
 const leather=new T.MeshStandardMaterial({color:0x171010,roughness:.48})
 const brass=new T.MeshStandardMaterial({color:0xc49353,metalness:.56,roughness:.36})
 const chest=new T.Group();chest.scale.setScalar(.001);group.add(chest)
 const shapes=[],clasps=[]
 for(const s of [-1,1]){
  const path=[[s*118,1453,-32],[s*125,1418,-107],[s*104,1336,-153],[s*84,1192,-131],[s*77,1095,-118]].map(p=>vec(...p))
  for(let j=0;j<=10;j++){
   const u=j*2.8-14
   shapes.push(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>p.clone().add(vec(u,0,0)))),18,3.4,4))
  }
  for(const y of [1281,1141])for(const a of [-1,1]){
   const x=s*(y===1281?96:79)
   clasps.push(new T.BoxGeometry(38,4,7).translate(x,y+15*a,y===1281?-153:-134))
   clasps.push(new T.BoxGeometry(4,34,7).translate(x+17*a,y,y===1281?-153:-134))
  }
 }
 part(chest,'Cross-back webbing',mergeGeometries(shapes),leather)
 part(chest,'Double brass slides',mergeGeometries(clasps),brass)
}

function craneBadge(hero){
 const mat=new T.MeshStandardMaterial({color:0xfbca72,roughness:.46,metalness:.28,side:T.DoubleSide})
 const outline=[[-51,3],[-38,10],[-21,6],[-10,8],[-27,37],[-4,29],[22,12],[18,4],[49,-8],[15,-6],[36,-18],[1,-11],[-20,1],[-35,6]]
 const points=[]
 for(const [i,p] of outline.entries()){
  const q=outline[(i+1)%outline.length]
  points.push(.008,0,0,0,p[1]*.001,p[0]*.001,0,q[1]*.001,q[0]*.001)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals()
 for(const s of [-1,1]){
  const shoulder=atBone(hero,s>0?'LeftArm':'RightArm')
  const badge=part(shoulder,'Embroidered sleeve crane',geo,mat,false)
  badge.position.set(s*.313,1.255,-.047);badge.rotation.set(0,s===1?0:Math.PI,.32)
 }
}
export function outfit(hero,body,textures,hide){
 const skull=hero.mouth.node
 for(const mesh of skull.children)mesh.visible=false
 hero.turn.visible=false
 const fit=maskAndHair(skull,textures)
 const spine=atBone(hero,'Spine'),hair=braid(spine)
 sleeves(body,hide);cape(spine,hide);harness(spine);craneBadge(hero)
 return (g,dt,quiet)=>{fit(g.world);hair(g,dt,quiet)}
}
