import {snowPrint,tailoring,hideDetail,nap} from './damp.js'

// Fibres and leather share the original skin and normal maps. Work in bind
// space so fabric texture does not float when she turns or raises a hand.
export function detailedSkin(node,surfaces,water){
 node.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return
  const m=mesh.material
  m.userData.wardrobe=true
  m.onBeforeCompile=shader=>{
   shader.uniforms.deposition=water
   shader.uniforms.leatherBase={value:surfaces.albedo};shader.uniforms.leatherNormal={value:surfaces.normal}
   shader.vertexShader='attribute float zone,arms;varying vec3 vBindPosition;varying float vZone,vExposed;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vBindPosition=position;vZone=zone;vExposed=arms;')
   shader.fragmentShader=snowPrint+tailoring+`varying vec3 vBindPosition;varying float vZone,vExposed;
     uniform highp sampler2DArray leatherBase,leatherNormal;
     float channel(float dist,float width){
      float aa=clamp(fwidth(dist),.00026,.0048);
      return 1.-smoothstep(width-aa,width+aa,abs(dist));
     }
     `+shader.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
      vec3 p=vBindPosition;
      float hair=(1.-smoothstep(.18,.56,abs(vZone-2.)))*smoothstep(1.526,1.576,p.y);
      float fleece=smoothstep(2.49,2.98,vZone);
      float fibre=fract(52.982*fract(dot(floor(vec2(p.x*2921.+p.z*2113.,p.y*1042.)),vec2(.06711,.00583))));
      float thread=sin((p.x+p.z*.21+p.y*.117)*2881.)*.067+fibre*.184;
      vec3 albedo=diffuseColor.rgb;
      float red=albedo.r-max(albedo.g,albedo.b);
      float yoke=smoothstep(1.052,1.09,p.y)*(1.-smoothstep(1.409,1.496,p.y))*(1.-smoothstep(.166,.2,abs(p.x)));
      float jacket=yoke*smoothstep(.008,.033,red)*(1.-smoothstep(.078,.269,albedo.g))*(1.-fleece);
      float twill=1.-smoothstep(.916,1.167,p.y);
      vec2 uvw=vec2(p.x+p.z*p.x*1.531,p.y-.041*abs(p.x));
      float front=smoothstep(.025,.073,p.z);
      float cotton=(1.-smoothstep(.019,.043,albedo.r))*front*
       (1.-smoothstep(.051,.087,abs(p.x)))*smoothstep(1.023,1.081,p.y)*
       (1.-smoothstep(1.338,1.37,p.y));
      float cloth=clamp(twill*.812+cotton,0.,1.);
      vec2 clothUV=vec2(p.x*1.54+p.z*.433,1.711*p.y+p.x*.163);
      vec3 yarn=texture(leatherBase,vec3(clothUV*3.716,10.)).rgb;
      vec3 loops=texture(leatherNormal,vec3(clothUV*3.716,10.)).rgb;
      float print=mix(.708,1.38,clamp(dot(yarn,vec3(.627,1.37,.288)),0.,1.));
      float rib=1.-smoothstep(.168,.53,fwidth(uvw.x)*674.);
      float roll=1.+.114*rib*sin(uvw.x*4231.+.949*sin(p.y*115.));
      vec3 hide=texture(leatherBase,vec3(uvw*2.417,11.)).rgb;
      vec3 grainN=texture(leatherNormal,vec3(uvw*2.417,11.)).rgb;
      float wear=dot(hide,vec3(.39,.44,.17));
      // The two shaped panels meet a double-stitched yoke. Filter the
      // thread by footprint to avoid crawling when the camera moves.
      float back=1.-smoothstep(-.058,.015,p.z);
      float curve=(p.y-1.178)*.185+(p.y-1.141)*(p.y-1.141)*.31;
      float seam=abs(p.x)-.085-curve;
      float crossY=p.y-1.383-.162*abs(p.x);
      float groove=max(channel(seam,.0024),channel(crossY,.0033));
      float selvedge=channel(abs(seam)-.0041,.00061)+channel(abs(crossY)-.0051,.00065);
      float threadPhase=(abs(crossY)<abs(seam)?p.x:p.y)*216.;
      float stitch=.67+.33*sin(threadPhase*6.2831853)*(1.-smoothstep(.12,.73,fwidth(threadPhase)));
      vec3 scarlet=albedo*vec3(3.252,2.341,2.826)+vec3(.014,.0039,.0017);
      scarlet*=clamp(.694+wear*3.769,.686,1.729);
      scarlet*=1.-.734*groove*back;
      scarlet+=vec3(.142,.064,.027)*selvedge*stitch*back;
      diffuseColor.rgb=mix(diffuseColor.rgb,scarlet,jacket);
      diffuseColor.rgb*=1.+twill*(.372+(fibre-.5)*.116);
      diffuseColor.rgb=mix(diffuseColor.rgb,(diffuseColor.rgb*vec3(1.,1.177,1.242)+vec3(.0032))*roll*print,cloth);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.25,.81,.66)*(.96+thread),hair);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.902,.843,.757)*(.741+.461*fibre),fleece);
      diffuseColor.rgb*=1.+jacket*(fibre-.5)*.068;
      float skinBridge=max(.0,-vExposed);
      float arm=max(.0,vExposed)*smoothstep(.965,1.04,p.y);
      float chest=smoothstep(1.313,1.368,p.y)*smoothstep(.017,.044,p.z)*(1.-smoothstep(.039,.063,abs(p.x)));
      float join=smoothstep(1.37,1.419,p.y);
      float throat=smoothstep(-.096,-.069,p.z)*smoothstep(1.392,1.451,p.y)*(1.-smoothstep(.052,.069,abs(p.x)))*(1.-smoothstep(.027,.062,p.z));
      float skinZone=max(skinBridge,clamp(chest+arm+throat,0.,1.)*(1.-fleece));
      vec3 armBase=albedo.rgb*vec3(.868,.772,.726);
      float variation=fract(sin(dot(floor(p.xy*97.+p.zz*41.),vec2(2.89,3.897)))*9.72);
      float reink=smoothstep(.091,.29,albedo.r);
      float tendon=abs(p.x)-.024-(p.y-1.459)*.147;
      float valley=exp(-1801.*p.x*p.x-721.*pow(abs(p.y-1.406),2.));
      float sinew=(exp(-21061.*tendon*tendon)-.69*exp(-12238.*pow(abs(tendon+.007),2.)))*smoothstep(1.393,1.455,p.y);
      vec3 clavicle=vec3(.749,.421,.286)*(.876-.084*variation+.099*fibre+.15*sinew-.184*valley);
      vec3 epidermis=mix(mix(armBase,clavicle,reink*.152),clavicle,chest*mix(.676,.922,join));
      float contour=1.-.211*smoothstep(.026,.064,abs(p.x))-.36*smoothstep(1.47,1.552,p.y);
      epidermis=mix(epidermis,clavicle*contour,throat);
      float backNeck=1.-.21*smoothstep(.0,.084,-p.z);
      vec3 baseNeck=vec3(.667,.377,.254)*.85*(1.-.28*smoothstep(.046,.084,abs(p.x+.0008)));
      baseNeck*=.73+.27*smoothstep(.015,.083,p.z);
      float mandible=smoothstep(1.437,1.512,p.y);
      epidermis=mix(epidermis,mix(clavicle*backNeck*contour,baseNeck*(.962+.076*fibre),mandible),skinBridge);
      float shoulder=smoothstep(.135,.182,abs(p.x))*smoothstep(1.34,1.398,p.y);
      float specks=smoothstep(.856,.998,variation)*(1.-smoothstep(.03,.21,abs(p.z)))*(.14+.51*shoulder);
      epidermis*=1.-vec3(.166,.216,.252)*specks*max(0.,fibre-.197);
      epidermis*=1.-.127*smoothstep(1.386,1.459,p.y)*shoulder;
      // A knitted neck guard and dark cuffs continue below the insulated shells.
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.011,.012)*(.82+fibre*.36),skinZone);
      float upperWear=smoothstep(.968,1.081,p.y)*(1.-hair);
      vec3 dyed=vec3(.054,.007,.007)+vec3(.539,.101,.085)*dot(diffuseColor.rgb,vec3(.25,.55,.2));
      dyed*=.8+.34*print+.062*fibre;
      diffuseColor.rgb=mix(diffuseColor.rgb,dyed,upperWear);
      skinZone=0.;
      ${hideDetail}
      float ice=crystals(uvw,deposition.x,0.)*upperWear*(1.-skinBridge);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.81,.85),ice);`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.491,hair);
      roughnessFactor=mix(roughnessFactor,.948,fleece);
      roughnessFactor=mix(roughnessFactor,.871+loops.z*.072,cloth);
      roughnessFactor=mix(roughnessFactor,.489+grainN.z*.161-.078*selvedge*back,jacket);
      roughnessFactor=mix(roughnessFactor,mix(.661+.146*throat,.599,mandible*skinBridge),skinZone);
      roughnessFactor=clamp(roughnessFactor-(.106+.167*glaze)*jacket-.087*arm*rain-.392*pearlDrops,.086,1.);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(mix(normal,normalize(vNormal),max(skinZone*.853,skinBridge)));
      vec2 grainSlope=(grainN.xy-.50196)*.66;
      float pipe=channel(abs(seam)-.002,.0017)*sign(seam)*sign(p.x);
      float band=channel(abs(crossY)-.003,.0025)*sign(crossY);
      vec2 puff=vec2(pipe,band)*.204*back;
      vec3 dp1=dFdx(vViewPosition),dp2=dFdy(vViewPosition);
      vec2 d1=dFdx(uvw),d2=dFdy(uvw);
      vec3 c1=cross(dp2,normal),c2=cross(normal,dp1);
      vec3 tangentV=c1*d1.x+c2*d2.x,verticalV=c1*d1.y+c2*d2.y;
      float scaleV=inversesqrt(.0000000000000000001+max(dot(tangentV,tangentV),dot(verticalV,verticalV)));
      vec2 deltaV=grainSlope+puff;
      vec3 micro=scaleV*(tangentV*deltaV.x+verticalV*deltaV.y);
      vec2 knitSlope=(loops.xy-.502)*.762;
      vec3 knit=scaleV*(tangentV*knitSlope.x+verticalV*knitSlope.y);
      normal=normalize(normal-micro*jacket-knit*cloth*(1.-skinZone));
      ${nap}`)
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      metalnessFactor*=1.-clamp(hair+fleece+jacket+skinZone,0.,1.);`)
  }
  m.customProgramCacheKey=()=> 'vesperShell'
  m.needsUpdate=true
 })
}

import {portraitGLSL,portraitShade} from './portrait.js'
import {reflectionUniforms,specularGLSL} from './reflections.js'
import {volumeGLSL} from './regions.js'

// The actors sample the same world-space lighting as architecture. Leave
// Three's skinning, PBR, normal mapping and directional shadow code intact.
export function linkCharacters(scene,portrait){
 const env=reflectionUniforms()
 const field={...portrait.uniforms,...env,uIrradiance:{value:null},uBaked:{value:0}}
 const seen=new Set()
 scene.traverse(mesh=>{
  const m=mesh.material
  if(!(mesh.isSkinnedMesh||mesh.userData.character)||!m?.isMeshStandardMaterial||seen.has(m))return
  seen.add(m)
  const key=m.customProgramCacheKey(),attach=m.onBeforeCompile
  m.customProgramCacheKey=()=>key+'-starfallGI'+(m.userData.dermal?'Dermis':'')
  m.onBeforeCompile=(shader,renderer)=>{
   attach.call(m,shader,renderer)
   Object.assign(shader.uniforms,field)
   if(m.userData.dermal)shader.defines.HUMAN_SKIN=1
   if(m.userData.wardrobe)shader.defines.VESPER_CLOTH=1
   shader.vertexShader='varying vec3 worldSample;\n'+shader.vertexShader.replace('#include <project_vertex>',
    'worldSample=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
   shader.fragmentShader=portraitGLSL+volumeGLSL+specularGLSL+'\nvarying vec3 worldSample;\n'+shader.fragmentShader
    .replace('#include <lights_fragment_maps>',`
      #include <lights_fragment_maps>
      vec3 worldNormal=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec4 room=indirectAt(worldSample+worldNormal*.117);
      float skyAccess=smoothstep(.05,.86,room.a);
      vec3 toEye=normalize(cameraPosition-worldSample);
      vec3 radianceProbe=localSpecular(worldSample,reflect(-toEye,worldNormal),material.roughness);
      float fres=pow(1.-max(0.,dot(worldNormal,toEye)),4.);
      reflectedLight.directSpecular+=uProbeWeight*min(vec3(1.871),radianceProbe)*(.073+.412*fres)*(1.-.58*material.roughness);
      #ifdef VESPER_CLOTH
       float matte=clamp(.68*cloth+.273*jacket+.153*fleece+.211*skinZone,0.,.786);
       reflectedLight.directSpecular*=1.-matte+.3*rain*shell+.64*pearlDrops;
      #endif
      irradiance=irradiance*(.186+.461*skyAccess)+room.rgb*.391;
      reflectedLight.directDiffuse*=.31+.505*skyAccess;
      reflectedLight.directSpecular*=.442+.423*skyAccess;
      ${portraitShade}
     `)
    .replace('#include <opaque_fragment>',`#include <opaque_fragment>
     #if defined(HUMAN_SKIN) || defined(VESPER_CLOTH)
      // A signed diffuse fraction is lossless for an opaque surface in
      // the linear HDR buffer. LDR hardware keeps its usual shader.
      vec3 hL=vec3(.23,.68,.09);
      float flesh=clamp(dot(totalDiffuse,hL)/max(.001,dot(outgoingLight,hL)),.0,1.);
      #ifdef VESPER_CLOTH
      if(skinZone>.657)gl_FragColor.a=-flesh;
      #else
      gl_FragColor.a=-flesh;
      #endif
     #endif`)
  }
  m.needsUpdate=true
 })
 return light=>{
  for(const key in env)field[key].value=light.uniforms[key].value
  field.uIrradiance.value=light.uniforms.uIrradiance.value
  field.uBaked.value=light.uniforms.uBaked.value
 }
}
