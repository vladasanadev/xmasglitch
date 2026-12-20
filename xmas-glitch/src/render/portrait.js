import * as T from 'three'
import {benchMark} from '../player/bench.js'

// A second, tight shadow frustum resolves wrinkles, lids and strands which
// are far smaller than one texel of the shadow map covering the street.
const studio=13
const face=new T.Vector3(),beam=new T.Vector3(),reflector=new T.Color()
function subject(g){
 const d=g.dialogue
 if(!d||d.lines[d.n][0]==='Mei')return null
 const role=d.anchor.id
 if(role==='nell'&&d.lines[d.n][0]==='The bench')return [-1.981,1.246,3.504]
 if(role==='nell'||role==='after')return [-2.16,1.534,2.94]
 if(role==='porter')return [-7.811,7.578,-226.714]
 if(role==='rook')return [17.63,1.717,-7.02]
 if(role==='bar')return [21.21,1.636,10.76]
 return null
}

// The carriage lamps are low and broad. Light from the tree separates
// the copper bun and the wool collar from the buildings across the square.
export const openingLights=[
 {x:-1.193,y:.243,z:.452,key:0xffbf7c,intensity:3.523,fill:0x8ad7ef,bounce:.87,
  side:-.802,rim:0xffaa52,strip:1.71,cut:.596,hair:4.82,radius:.39},
 {x:-1.19,y:.25,z:.719,key:0xff7c39,intensity:4.562,fill:0x62d8ff,bounce:1.169,
  side:1.132,rim:0x39dfff,strip:1.132,cut:.639,hair:4.29,radius:.388}
]

export class Portrait{
 constructor(scene,small,crowd={actors:[]}){
  this.crowd=crowd;this.outside=[]
  const size=small?512:1024
  const target=this.target=new T.WebGLRenderTarget(size,size)
  const map=target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
  map.magFilter=map.minFilter=T.NearestFilter
  const strip=this.strip=new T.WebGLRenderTarget(size,size)
  strip.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
  strip.depthTexture.magFilter=strip.depthTexture.minFilter=T.NearestFilter
  this.material=new T.MeshDepthMaterial({side:T.FrontSide,colorWrite:false})
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.06,5)
  this.camera.layers.set(studio)
  this.uniforms={
   uRear:{value:strip.depthTexture},uRearP:{value:new T.Matrix4()},
   uPortrait:{value:map},uPortraitN:{value:1/size},uPortraitScale:{value:new T.Vector2()},uPortraitP:{value:new T.Matrix4()},
   uPortraitDir:{value:new T.Vector3()},uPortraitC:{value:new T.Color()},uStaging:{value:new T.Vector4()},
   uHairBack:{value:new T.Vector4()},uStrip:{value:new T.Vector4()},uBounceDir:{value:new T.Vector3()},uBounceHue:{value:new T.Color()}
  }
  scene.traverse(m=>{
   if(m.isSkinnedMesh&&m.castShadow||m.userData.castDetail)m.layers.enable(studio)
  })
 }
 // Connect light direction to the street lanterns in play. At close range
 // use a cross light from just over the shoulder of the person listening.
 draw(r,scene,camera,g,menu,w,stage=menu?1:0){
  const shot=subject(g),u=this.uniforms,cam=this.camera
  const close=menu||!!g.dialogue
  const rig=menu?openingLights[w]:null
  let span=menu?.627:close?.717:1.409
  if(shot)face.set(...shot)
  else{
   const place=benchMark(g)??g
   face.set(place.x,place.y+(close?1.528:1.166),place.z)
  }
  const inside=Math.abs(g.x)>12&&g.z> -14&&g.z<19
  const side=(g.dialogue?.anchor?.id==='nell'||g.dialogue?.anchor?.id==='after')?-1:1
  const d=u.uPortraitDir.value
  const person=!menu&&g.dialogue?.lines[g.dialogue.n][0]
  const featured=person==='Mei'||person==='Yun'||!menu&&!!shot&&person!=='The bench'
  let offset=-.33
  u.uStrip.value.set(0,0,0,0)
  if(close){
   const m=camera.matrixWorld.elements
   const hero=!shot
   const across=menu?rig.x:(hero?1:-1)*side
   const back=menu?rig.z:featured?hero?side<0?-.079:-.132:-.172:hero?.28:.117
   if(featured){
    // Cut the soft frontal return. A narrow strip on the far side catches
    // rain, fine copper filaments and tiny creases in the wet jacket.
    const pulse=w?.94+.06*Math.cos(g.age*2.17):1
    offset=-across*.615
    u.uStrip.value.set(1.,w?.379:.625,w?.13:.35,.738).multiplyScalar(pulse)
   }
   if(menu){
    offset=rig.side
    const rgb=u.uStrip.value
    const source=u.uPortraitC.value.setHex(rig.rim).multiplyScalar(rig.strip)
    rgb.set(source.r,source.g,source.b,rig.cut)
   }
   d.set(m[0]*across+m[8]*back,menu?rig.y:.457,m[2]*across+m[10]*back)
   const sister=w&&person==='Mei'&&side<0
   const cooler=sister?0x7edafe:w?0x7fc8fc:inside?0xffc99a:0xaccaf4
   u.uBounceDir.value.set(m[8]-.625*m[0]*across,.036,m[10]-.625*m[2]*across).normalize()
   u.uBounceHue.value.set(menu?rig.fill:cooler).multiplyScalar(menu?rig.bounce:sister?.839:featured?w?.586:.387:shot?w?.744:.521:w?.867:.486)
  }else{
   const z=g.z
   const alpha=Math.sin(z*.257)*.151
   d.set(w?-.378:inside?-.85:.467+alpha,.479,inside?.25:-.883)
   // Cool return from the promenade side. The long glancing highlight
   // runs across the leather as its wearer turns under each street light.
   u.uBounceDir.value.set((w?.653:-.757)+.461*Math.sin(z*.418),.542,.78).normalize()
   const pulse=.866+.119*Math.cos(z*.647)+.056*Math.sin(g.x*.614)
   u.uBounceHue.value.set(w?0x9ccffa:inside?0xffd4a4:0xffe4c4).multiplyScalar(pulse*(inside?.846:1.36))
  }
  const basis=camera.matrixWorld.elements
  u.uHairBack.value.set(-basis[8]+offset*basis[0],featured?.564:.41,-basis[10]+offset*basis[2],menu?rig.hair:featured?5.38:close?.776:.342)
  d.normalize()
  u.uStaging.value.set(face.x,face.y,face.z,close?1:0)
  const power=menu?rig.intensity:featured?w?4.17:3.261:shot?3.336:close?w?3.438:2.367:inside?2.78:5.36
  u.uPortraitC.value.set(menu?rig.key:featured?w?0xff9d5d:0xffc589:w?shot?0xff6a26:0xff7133:shot?0xffd399:close?0xffd2a2:0xffcc8b).multiplyScalar(power)
  u.uPortraitScale.value.set(.5/span,menu?rig.radius:close?.341:.113)
  if(stage&&!menu){
   // Match the opening portrait exactly at the first instant. Open
   // the actor's shadow frustum as her shoulders leave the close shot.
   const key=openingLights[w],m=basis
   const x=key.x,z=key.z
   face.y+=.362*stage;span-=.782*stage
   d.lerp(beam.set(m[0]*x+m[8]*z,key.y,m[2]*x+m[10]*z).normalize(),stage).normalize()
   u.uPortraitScale.value.set(.5/span,.113+stage*(key.radius-.113))
   u.uStaging.value.set(face.x,face.y,face.z,stage)
   u.uPortraitC.value.lerp(reflector.set(key.key).multiplyScalar(key.intensity),stage)
   u.uBounceDir.value.lerp(beam.set(m[8]-.625*m[0]*x,.036,m[10]-.625*m[2]*x).normalize(),stage).normalize()
   u.uBounceHue.value.lerp(reflector.set(key.fill).multiplyScalar(key.bounce),stage)
   const glow=reflector.set(key.rim).multiplyScalar(key.strip*stage)
   u.uStrip.value.set(glow.r,glow.g,glow.b,key.cut*stage)
   offset+=stage*(key.side-offset)
   u.uHairBack.value.set(-m[8]+offset*m[0],.41,-m[10]+offset*m[2],.342+stage*(key.hair-.342))
  }
  cam.position.copy(face).addScaledVector(d,2.5);cam.lookAt(face)
  cam.left=-span;cam.right=span;cam.top=span;cam.bottom=-span
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  u.uPortraitP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  // Both studio frusta fit inside a 3.3 m sphere around the subject.
  // Even a fully posed commuter with luggage fits inside the 5.7 m margin.
  // Exclude the whole skeleton only for these two local depth passes.
  const outside=this.outside
  for(const {root} of this.crowd.actors)if(root.visible&&root.position.distanceToSquared(face)>81){
   outside.push(root);root.visible=false
  }
  const saved=r.getRenderTarget(),prior=scene.overrideMaterial,shadow=r.shadowMap.needsUpdate
  try{
   scene.overrideMaterial=this.material
   r.shadowMap.needsUpdate=false
   r.setRenderTarget(this.target)
   r.render(scene,cam)
   if(stage>0||featured){
    // The bun shades the crown, the collar the jaw. Use an independent
    // projection so the second source stops at the first visible layer.
    cam.position.copy(u.uHairBack.value).normalize().multiplyScalar(2.5).add(face)
    cam.lookAt(face);cam.updateMatrixWorld()
    u.uRearP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    r.setRenderTarget(this.strip)
    r.render(scene,cam)
   }
  }finally{
   for(const root of outside)root.visible=true
   outside.length=0
   scene.overrideMaterial=prior
   r.shadowMap.needsUpdate=shadow
   r.setRenderTarget(saved)
  }
 }
}
export const portraitGLSL=`
 precision highp sampler2D;
 uniform sampler2D uPortrait,uRear;
 uniform vec2 uPortraitScale;
 uniform mat4 uPortraitP,uRearP;
 uniform float uPortraitN;
 uniform vec3 uPortraitDir,uPortraitC,uBounceDir,uBounceHue;
 uniform vec4 uStaging,uHairBack,uStrip;
 float softShadow(vec3 point,vec3 N,sampler2D lamp,mat4 P,vec3 ray,float source){
  vec3 q=(P*vec4(point+N*.00139,1.)).xyz*.5+.5;
  float edge=max(abs(q.x-.5),abs(q.y-.5));
  if(edge>.498)return 0.;
  float inv=uPortraitScale.x;
  float cosine=max(.213,dot(N,ray));
  vec2 slope=clamp((mat3(P)*N).xy*(.5/inv)/cosine,vec2(-1.3),vec2(1.3));
  float rz=q.z*4.94-.00089;
  float seed=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))));
  vec2 v=vec2(cos(seed*6.2832),sin(seed*6.2832));
  mat2 tap=mat2(-.73737,.67549,-.67549,-.73737);
  // Estimate the separation of the shadow caster and receiver in metres.
  // The projected receiver slope prevents a cheek shadowing its own edge.
  float total=0.,amount=0.;
  for(int i=0;i<10;i++){
   vec2 d=v*(.013*sqrt(float(i)*.107));
   float z=texture(lamp,q.xy+d*inv).r*4.94;
   float diff=rz-z+dot(slope,d);
   float weight=smoothstep(.0021,.0049,diff);
   amount+=weight;
   total+=weight*min(.133,diff);
   v=tap*v;
  }
  float disc=clamp(source*total/(amount+.318),1.82*uPortraitN/inv,.04);
  float lit=0.,count=0.;
  for(int i=0;i<28;i++){
   if(i==9&&disc<.0058)break;
   if(i==15&&uStaging.w<.5)break;
   float f=fract(.381966*float(i)+seed*.069);
   float radius=disc*sqrt(f);
   vec2 d=v*radius;
   float z=texture(lamp,q.xy+d*inv).r*4.94;
   float bias=.000972+.127*radius;
   float behind=rz-z+dot(slope,d);
   float w=1.-.57*f;
   lit+=w*(1.-smoothstep(-bias,bias,behind));
   count+=w;
   v=tap*v;
  }
  return (1.-smoothstep(.389,.499,edge))*lit/count;
 }
`
export const portraitShade=`
  vec3 keyDelta=worldSample-uStaging.xyz;
  float staged=1.-smoothstep(.46,1.39,length(keyDelta*vec3(1.,.61,1.)));
  float specular=0.;\n  float occHair=0.;
  float backVisibility=1.;
  if(staged>.01){
    float cut=staged*uStrip.w;
    irradiance*=1.-cut*.817;
    reflectedLight.directDiffuse*=1.-cut;
    reflectedLight.directSpecular*=1.-cut*.77;
    if(cut>.01){
     vec3 rear=normalize(uHairBack.xyz);
     float slope=dot(worldNormal,rear);
     if(slope>-.649)
      backVisibility=softShadow(worldSample,worldNormal,uRear,uRearP,rear,.421);
     else backVisibility=0.;
     float rim=clamp(1.-dot(toEye,worldNormal),0.,1.);
     float gloss=clamp(dot(worldNormal,normalize(toEye+rear)),0.,1.);
     float scatterWidth=mix(117.,11.,smoothstep(.09,1.,material.roughness));
     float glint=pow(gloss,scatterWidth)*(.066+.413*rim);
     float band=clamp((slope+.14)*.877,0.,1.);
     vec3 strip=staged*uStrip.rgb*(.066+.934*backVisibility);
     reflectedLight.directDiffuse+=strip*band*1.648*material.diffuseColor;
     reflectedLight.directSpecular+=strip*(glint+.944*pow(rim,3.)*band);
     #ifdef HUMAN_SKIN
      // Forward scattering at thin grazing edges turns deep red.
      reflectedLight.directDiffuse+=strip*vec3(.513,.147,.05)*rim*rim*smoothstep(-.338,.39,slope);
     #endif
    }
    float occ=softShadow(worldSample,worldNormal,uPortrait,uPortraitP,uPortraitDir,uPortraitScale.y);
    occHair=occ;\n    float dotN=dot(worldNormal,uPortraitDir);
    float dd=clamp(.153+.847*dotN,0.,1.);
    vec3 halfDir=normalize(uPortraitDir+toEye);
    float angleHalf=clamp(dot(halfDir,worldNormal),0.,1.);
    float width=mix(174.,9.,smoothstep(.19,1.,material.roughness));
    specular=.47*pow(angleHalf,width)*(width*.075+.5);
    float edge=.33*pow(1.-max(0.,dot(worldNormal,toEye)),3.)*max(0.,dotN+.4);
    vec3 warm=uPortraitC*occ*staged;
    vec3 scatter=vec3(.13,.046,.029)*max(.0,1.-abs(dotN*1.51));
    vec3 k=material.diffuseColor*(vec3(dd)+scatter)*.318;
    #if defined(HUMAN_SKIN) || defined(VESPER_CLOTH)
     // Broad red transmission at the shadow boundary. Tight, neutral
     // specular light stays on top of the diffuse layers of the skin.
     float curve=clamp(length(fwidth(worldNormal))/max(.00001,length(fwidth(worldSample)))*.00413,.0,1.);
     float soft=clamp(.256+.744*dotN,0.,1.);
     vec3 diffusion=vec3(soft,mix(dd,soft,.33),dd);
     vec3 scattered=mix(vec3(occ),vec3(.41+.59*occ,.177+.823*occ,.07+.93*occ),curve);
     float under=exp(-3.66*abs(dotN))*(.39+.61*curve);
     vec3 irradianceKey=uPortraitC*staged*scattered;
     vec3 keySkin=irradianceKey*material.diffuseColor*(diffusion+vec3(.157,.022,.018)*under)*.318;
     #ifdef VESPER_CLOTH
      reflectedLight.directDiffuse+=mix(warm*k,keySkin,skinZone);
     #else
      reflectedLight.directDiffuse+=keySkin;
      specular*=.769;
     #endif
    #else
     reflectedLight.directDiffuse+=warm*k;
    #endif
    #ifdef VESPER_CLOTH
      specular*=1.-clamp(cotton*.848+.562*twill+.47*jacket+skinZone*.438+.687*fleece,0.,.886);
      edge*=1.-.714*cloth-.171*skinZone;
    #endif
    if(uStaging.w>.001){
     float illum=clamp(.281+.719*dot(worldNormal,uBounceDir),0.,1.);
     vec3 bounce=uBounceHue*staged*(.107+illum*.823)*uStaging.w;
     reflectedLight.directDiffuse+=bounce*material.diffuseColor*.31831;
     float lobe=clamp(dot(worldNormal,normalize(uBounceDir+toEye)),0.,1.);
     reflectedLight.directSpecular+=bounce*pow(lobe,31.)*.019;
    }
    #ifdef VESPER_CLOTH
    if(uStaging.w<.999){
     float cosine=clamp(dot(worldNormal,uBounceDir),0.,1.);
     float hide=jacket*(.776+.224*back);
     vec3 bounce=uBounceHue*staged*(1.-uStaging.w)*(1.-.431*smoothstep(1.316,1.417,p.y));
     vec3 diff=material.diffuseColor*(.163+.837*cosine);
     float lobe=clamp(dot(worldNormal,normalize(uBounceDir+toEye)),0.,1.);
     float gloss=mix(91.,22.,material.roughness);
     float spec=pow(lobe,gloss);
     float fibre=hide*(.026+.049*rain)+.294*pearlDrops;
     reflectedLight.directDiffuse+=bounce*diff*(.378*hide+.096*cloth+.068*arm);
     reflectedLight.directSpecular+=bounce*spec*fibre;
    }
    #endif
    reflectedLight.directSpecular+=warm*(specular*.049+edge*(.34+.4*(1.-material.roughness)));
  }
`
