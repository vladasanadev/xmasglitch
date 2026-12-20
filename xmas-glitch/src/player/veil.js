import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {atBone} from './faces.js'
import {braid} from './copper.js'
import {snowPrint} from '../render/damp.js'
import {random,smooth,TAU} from '../adventure/math.js'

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
function cloth(hex,hide,weather,cut='trim'){
 // Area of one UV tile in the rest pose, in metres. Keep crystals the
 // same physical size on a cuff, a shoulder panel and the hood.
 const scale={hood:[.84,.356],mantle:[1.52,.293],sleeve:[.465,.587],trim:[.56,.138]}[cut]
 const m=new T.MeshStandardMaterial({color:hex,side:T.DoubleSide,roughness:.595,metalness:.052})
 m.onBeforeCompile=shader=>{
  shader.uniforms.powderState=weather
  shader.uniforms.hoodPanel={value:cut==='hood'?1:0}
  shader.uniforms.patternSize={value:new T.Vector2(...scale)}
  shader.uniforms.tanned={value:hide.albedo};shader.uniforms.grainMap={value:hide.normal}
  shader.vertexShader='varying vec2 sewn;varying vec3 patternPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sewn=uv;patternPoint=position;')
  shader.fragmentShader=snowPrint+'uniform vec4 powderState;uniform vec2 patternSize;varying vec3 patternPoint;uniform float hoodPanel;uniform highp sampler2DArray tanned,grainMap;varying vec2 sewn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float rear=hoodPanel*smoothstep(.057,.139,-patternPoint.z);
  vec2 panelUV=mix(sewn,vec2(.5+patternPoint.x*1.21,3.1*(patternPoint.y-1.452)),rear);
  vec2 grid=panelUV*vec2(907.,611.);
  vec2 p=floor(grid);
  float h=fract(52.982*fract(dot(p,vec2(.06711,.00583))));
  float fine=1.-smoothstep(.5,3.,length(fwidth(grid)));
  float dust=smoothstep(.965,.999,h)*fine;
  float woven=sin(grid.x*3.14)*cos(grid.y*3.14)*.12;
  diffuseColor.rgb*=.91+.49*(h-.5)*fine+fine*woven;
  vec2 leatherUV=panelUV*vec2(4.,.74)+vec2(.028*sin(sewn.y*9.),.016*sin(sewn.x*37.6991));
  vec3 vegTan=texture(tanned,vec3(leatherUV,11.)).rgb;
  vec3 crease=texture(grainMap,vec3(leatherUV,11.)).rgb;
  float grainValue=clamp(dot(vegTan,vec3(1.89,1.76,1.05)),.23,1.47);
  float stitch=abs(fract(sewn.x*10.+.025*sin(16.*sewn.y))-.5);
  float seam=1.-smoothstep(.003,.019+min(.025,fwidth(stitch)),stitch);
  seam*=1.-hoodPanel;
  float topstitch=abs(abs(patternPoint.x)-.0053);
  float row=1.-smoothstep(.00037,.00087+fwidth(topstitch),topstitch);
  seam+=rear*row*(1.-smoothstep(.002,.004,fwidth(patternPoint.y)));
  float dash=.5+.44*sin(panelUV.y*284.);
  diffuseColor.rgb*=.51+.89*grainValue;
  diffuseColor.rgb+=vec3(.127,.111,.086)*dust+vec3(.131,.079,.028)*seam*dash;
  vec2 clothPos=panelUV*patternSize;
  float upward=max(0.,(vec4(normalize(vNormal),0.)*viewMatrix).y);
  float powder=crystals(clothPos,powderState.x,upward);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.766,.818,.856),powder);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(.706+.11*hoodPanel+.12*(grainValue-.62)+.24*(crease.y-.5),.56,.93);
   roughnessFactor=mix(roughnessFactor,.93,powder);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 U=dFdx(-vViewPosition),V=dFdy(-vViewPosition);
   normal=normalize(normal+.79*(U*(crease.x-.502)+V*(crease.y-.502))/max(.00001,length(U)+length(V)));
  `).replace('#include <opaque_fragment>',`
   outgoingLight-=totalSpecular*(.45+.34*hoodPanel);
   #include <opaque_fragment>
  `)
 }
 m.customProgramCacheKey=()=> 'glacierTwill'
 return m
}

function rim(a){
 const s=Math.sin(a),c=Math.cos(a)
 return vec(111*c*(1+.081*s),1625+129*s,90+11*s-8*c*c)
}
function shearling(parent){
 const rnd=random(153022),pos=[],rgb=[],idx=[]
 const base=new T.MeshStandardMaterial({color:0x977b5e,roughness:1,side:T.DoubleSide})
 part(parent,'Folded fleece',surface(128,16,(a,t)=>{
  const v=TAU*t,r=20.5+1.7*Math.sin(23*a)+1.13*Math.sin(31*a+1.6)
  return rim(a).add(vec(Math.cos(a)*Math.cos(v),Math.sin(a)*Math.cos(v),Math.sin(v)).multiplyScalar(r))
 }),base,false)
 for(let i=0;i<8350;i++){
  const a=rnd()*TAU,b=rnd()*TAU
  const along=vec(-Math.sin(a),Math.cos(a),0)
  const normal=vec(Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b))
  const origin=rim(a).addScaledVector(normal,16+rnd()*4)
  const len=8+rnd()**1.84*17+3*Math.sin(a*21)+2.7*Math.sin(13*a+b)
  const w=1.14+rnd()*1.54,wisp=rnd()*9-4.5
  const tone=new T.Color(i%9===0?0xfff6e8:i%5===1?0xc69f75:0xf1d7b7)
  tone.multiplyScalar(.51+rnd()*.52+.13*Math.cos(21*a+b))
  const curl=rnd()*TAU,tilt=rnd()*.56-.28
  let start=pos.length/3
  for(let j=0;j<=3;j++){
   const t=j/3
   const v=origin.clone().addScaledVector(normal,t*len).addScaledVector(along,t*(wisp+6.4*Math.sin(a*17+b*2)+Math.sin(curl+5.2*t)*3.3))
   v.y-=t*t*9;v.z+=t*(3*Math.cos(36*a)+3.8*Math.sin(4*t+curl))
   for(const sign of [-1,1]){
    const pt=v.clone().addScaledVector(along,sign*w*(1-.976*t)).addScaledVector(normal,sign*tilt*w*(1-t))
    pos.push(...pt.toArray());rgb.push(...tone.toArray().map(x=>x*(.39+.85*t)))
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
    // Analytic normals keep the highlight continuous across the pole.
    vec3 q=position-vec3(0.,1624.,36.);
    q.z-=q.y*.044;
    vec3 nn=q/vec3(12544.,16384.,15376.);
    nn.y-=.044*nn.z;
    N=normalize(mat3(modelMatrix)*nn);P=wp.xyz;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`varying vec3 N,P;
   uniform sampler2D sky,other;
   uniform float night;
   void main(){
    vec3 E=normalize(cameraPosition-P),n=normalize(N);
    vec3 R=reflect(-E,n);
    float f=1.-abs(dot(E,n));
    vec2 uv=vec2(fract(.54+atan(R.x,R.z)*.205),clamp(.56+R.y*.53,.01,.988));
    vec3 env=mix(texture2D(sky,uv).rgb,texture2D(other,uv).rgb,night);
    float horizon=exp(-11.*abs(R.y+.09));
    float edge=f*f*(.52+.48*f);
    vec3 tint=mix(vec3(.32,.59,.83),vec3(1.,.46,.16),night);
    vec3 lacquer=vec3(.0019,.0031,.0045)+env*(.061+.36*horizon+.152*edge);
    lacquer+=tint*(.055*edge+.011*smoothstep(.05,.91,R.y));
    // A broad sky reflection and a warm sliver of the quay across curved glass.
    float skyLight=max(dot(R,normalize(vec3(-.54,.83,.13))),0.);
    float quay=max(dot(R,normalize(vec3(.93,.17,-.27))),0.);
    lacquer+=tint*(.069*pow(skyLight,11.)+.073*pow(skyLight,72.));
    lacquer+=vec3(1.,.49,.16)*(.093*pow(quay,24.)+.91*pow(quay,502.));
    gl_FragColor=vec4(lacquer,1.);
   }`
 })
}
function hood(root,textures,hide,weather){
 const group=new T.Group();group.scale.setScalar(.001);root.add(group)
 const mask=visor(textures)
 // The shell returns inside the fleece. Nothing is drawn on the glass.
 function shield(a,u){
  const s=Math.sin(a),c=Math.cos(a),r=Math.sin(u*1.51)
  return vec(112*c*r,1624+128*s*r,36+124*Math.cos(u*1.51)+5.632*s*r)
 }
 part(group,'Obsidian · plain black faceplate',surface(96,45,shield),mask)
 const seal=new T.MeshStandardMaterial({color:0x100d10,roughness:.72,side:T.DoubleSide})
 const crimson=cloth(0x80141a,hide,weather,'hood')
 // The seams follow the crown over the back of the skull.
 const shell=(a,t)=>{
  const s=Math.sin(a),c=Math.cos(a)
  // Two side panels join along the crown. The gathers collect at the
  // nape, then die out before the rounded back of the hood.
  const q=Math.PI*.5*t,arc=Math.sin(q),roll=Math.cos(q)
  const gather=Math.sin(11*a+8*t)*2.5+Math.cos(17*a-3*t)*1.4+Math.sin(23*a+20*t)
  const crumple=(.37+.56*smooth((-s+.25)/.96))*gather*roll*roll
  const dist=roll*(1+.52*arc),x=(113+crumple)*c*dist
  const y=1620-7*arc+(133+crumple)*s*dist-17*arc*arc
  const seam=Math.exp(-x*x/77)
  const relaxed=4.7*Math.sin(x*.036+(y-1550)*.052)*smooth((1610-y)/98.)
  const z=88-249*arc+crumple*.7+(2.8*seam+relaxed)*arc
  return vec(x,y,z)
 }
 part(root,'Storm hood',surface(112,55,shell).scale(.001,.001,.001),crimson)
 // A gathered cowl rolls around the nape and settles over the shoulder cape.
 const cowl=(a,t)=>{
  const s=Math.sin(a),c=Math.cos(a),r=Math.sin(t*Math.PI)
  const wave=Math.cos(6*a+3*t)+.49*Math.sin(14*a+5*t)
  return vec((116+34*r+6*wave)*c,1560-111*t+18*c*c+29*s+6*wave,
   (114+33*r+7*wave)*s-29-11*t)
 }
 part(root,'Gathered hood lining',surface(92,24,cowl).scale(.001,.001,.001),crimson)
 const piping=new T.MeshStandardMaterial({color:0x550f0a,roughness:.59})
 const seams=[]
 for(const a of [.69,Math.PI/2,2.45,3.88,Math.PI*1.5,5.55]){
  const path=Array.from({length:48},(_,i)=>shell(a+.012*Math.sin(i*.135),i/47))
  seams.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),48,1.27,5,false))
 }
 part(group,'Sealed hood seams',mergeGeometries(seams),piping,false)
 const tufts=shearling(group)
 const neck=new T.Mesh(new T.SphereGeometry(1,36,22),seal)
 neck.position.set(0,1518,1);neck.scale.set(82,81,91);group.add(neck)
 return (world,near)=>{mask.uniforms.night.value=world;tufts.visible=near}
}


// The outer storm yoke is cut on the bias and falls further over the
// sleeves. Its centre notch frames a light visible from the chase camera.
function cape(spine,hide,weather){
 const g=new T.Group();g.scale.setScalar(.001);spine.add(g)
 const shell=cloth(0x641517,hide,weather,'mantle'),panel=cloth(0x481615,hide,weather,'mantle'),brocade=cloth(0x901b11,hide,weather)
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

function sleeves(body,hide,weather){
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
   const braid=sign*rel.x>0&&stripe<.22
   const hue=t>.923||seam?0x130f0e:braid?(stripe<.09?0xddc5a2:0x9e673c):0x701518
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
 const m=cloth(0xffffff,hide,weather,'sleeve');m.vertexColors=true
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
 const shapes=[],clasps=[],thread=[]
 for(const s of [-1,1]){
  const path=[[s*118,1453,-32],[s*125,1418,-107],[s*104,1336,-153],[s*84,1192,-131],[s*77,1095,-118]].map(p=>vec(...p))
  for(let j=0;j<=10;j++){
   const u=j*2.8-14
   shapes.push(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>p.clone().add(vec(u,0,0)))),18,3.4,4))
  }
  for(const edge of [-1,1]){
   const seam=new T.CatmullRomCurve3(path.map(p=>p.clone().add(vec(11*edge,0,-3.5))))
   for(let i=0;i<37;i++)thread.push(new T.TubeGeometry(new T.LineCurve3(seam.getPointAt(i/37),seam.getPointAt((i+.58)/37)),1,.58,4))
  }
  for(const y of [1281,1141])for(const a of [-1,1]){
   const x=s*(y===1281?96:79)
   clasps.push(new T.BoxGeometry(38,4,7).translate(x,y+15*a,y===1281?-153:-134))
   clasps.push(new T.BoxGeometry(4,34,7).translate(x+17*a,y,y===1281?-153:-134))
  }
 }
 part(chest,'Cross-back webbing',mergeGeometries(shapes),leather)
 part(chest,'Double brass slides',mergeGeometries([...clasps,...thread]),brass)
}

// Folded five-point brass patch from the jacket on the cover.
function northStar(hero){
 const mat=new T.MeshStandardMaterial({color:0xe3a759,roughness:.38,metalness:.39,side:T.DoubleSide})
 const points=[],outline=[]
 for(let i=0;i<10;i++){
  const a=i*TAU/10,r=i%2?.018:.038
  outline.push([i%2?.002:0,r*Math.cos(a),r*Math.sin(a)])
 }
 for(let i=0;i<10;i++)points.push(.012,0,0,...outline[i],...outline[(i+1)%10])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals()
 for(const s of [-1,1]){
  const shoulder=atBone(hero,s>0?'LeftArm':'RightArm')
  const badge=part(shoulder,'North Star · brass sleeve patch',geo,mat,false)
  badge.position.set(s*.314,1.257,-.047);badge.rotation.set(0,s===1?0:Math.PI,.36)
 }
}
export function outfit(hero,body,textures,hide,weather){
 const skull=hero.mouth.node
 const fit=hood(skull,textures,hide,weather)
 const spine=atBone(hero,'Spine'),hair=braid(spine)
 sleeves(body,hide,weather);cape(spine,hide,weather);harness(spine);northStar(hero)
 return (g,dt,quiet,range)=>{fit(g.world,range<6.8);hair(g,dt,quiet)}
}
