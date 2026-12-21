import {breathe} from '../schedule.js'
import {unpackLight} from './light-codec.js'
import {media} from '../media.js'
import * as T from 'three'
import pages from '../world/packing.json' with {type:'json'}
import {volumeGLSL,atlasSize} from './regions.js'
import {rotorMask} from './shadowFan.js'
import {reflectionUniforms,specularGLSL} from './reflections.js'
import {clamp} from '../adventure/math.js'

// Each texture layer has its own mip chain. There is no atlas edge to sample at grazing angles.
async function layers(name,srgb,full,uv,prepare,t){
 const urls=uv?pages.map((_,i)=>'objects/'+name+(i?'-'+(i+1):'')+'.webp'):['','-patina'].map(s=>'surfaces/'+name+s+(full?'-1k':'')+'.webp')
 const profile=name==='normal'&&!uv?fetch(media('surfaces/road-'+(full?1024:512)+'.vol')).then(async file=>{
  if(!file.ok)throw Error('Unable to read the street relief')
  return new Uint8Array(await new Response(file.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 }).catch(()=>null):null
 const files=await Promise.all(urls.map(async url=>{
  const res=await fetch(media(url))
  if(!res.ok)throw new Error('Unable to load '+name+' surface data')
  return res.blob()
 }))
 // Download concurrently but never hold four expanded atlases, four RGBA
 // arrays and their GPU copies at once. The original pixels and mipmaps stay intact.
 return prepare(async()=>{
  const sheets=await Promise.all(files.map(blob=>createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'})))
  const count=sheets.reduce((a,s)=>a+s.height/s.width,0)
  const d=sheets[0].width*(uv&&!full?.5:1)
  const canvas=document.createElement('canvas')
  canvas.width=d;canvas.height=d
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.globalCompositeOperation='copy'
  const data=new Uint8Array(d*d*4*count)
  if(!uv){ctx.translate(0,d);ctx.scale(1,-1)}
  let layer=0,at=performance.now()
  for(const src of sheets){
   const width=src.width
   for(let j=0;j<src.height/width;j++){
    ctx.drawImage(src,0,j*width,width,width,0,0,d,d)
    data.set(ctx.getImageData(0,0,d,d).data,layer++*d*d*4)
    if(performance.now()-at>6){await breathe();at=performance.now()}
   }
   src.close()
  }
  canvas.width=canvas.height=1
  // Keep the original sampler count. The fourth channel of the
  // tangent-space array was unused. No rescaling after the mip chain.
  const height=await profile
  if(profile){
   if(height?.length===3*d*d){
    let k=0
    for(const layer of [0,1,7]){
     let last=0
     for(let i=0,o=layer*d*d*4+3;i<d*d;i++,o+=4)data[o]=last=(last+height[k++])&255
    }
   }else{
    for(const layer of [0,1,7])for(let i=0,o=layer*d*d*4+3;i<d*d;i++,o+=4)data[o]=142
   }
  }
  t.image={data,width:d,height:d,depth:count}
  t.name='Surface array / '+name
  t.wrapS=t.wrapT=T.RepeatWrapping
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.generateMipmaps=true;t.anisotropy=full?8:4
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.needsUpdate=true
  return t
 })
}
export async function radiance(name,texture=new T.Data3DTexture()){
 let data
 try{
  const response=await fetch(media('light/'+name+'.vol'))
  if(!response.ok)throw Error('Field unavailable')
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
  data=await unpackLight(new Uint8Array(await new Response(stream).arrayBuffer()),atlasSize,breathe)
 }catch{
  data=new Uint8Array([0,0,0,208])
 }
 const [width,height,depth]=data.length===4?[1,1,1]:atlasSize
 texture.image={data,width,height,depth}
 texture.name=name+' • indirect light'
 texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false
 texture.unpackAlignment=1;texture.needsUpdate=true
 return texture
}
// Allocate sampler identities before downloading. City geometry and costumes
// can be built while the large sheets are decoded. Nothing is drawn until
// every original layer, height channel and mip chain has reached the GPU.
export function streamSurfaces(compact,upload){
 const full=!compact&&(!navigator.deviceMemory||navigator.deviceMemory>=4)
 const d=full?1024:512
 const albedo=new T.DataArrayTexture(null,d,d),normal=new T.DataArrayTexture(null,d,d)
 const props=new T.DataArrayTexture(),finish=new T.DataArrayTexture()
 const fields=[0,1].map(()=>new T.Data3DTexture(null,...atlasSize))
 let tail=Promise.resolve()
 function prepare(make){
  const next=tail.then(async()=>{
   const texture=await make()
   upload(texture)
   await breathe()
   return texture
  })
  tail=next.then(()=>{},()=>{})
  return next
 }
 const ready=Promise.all([
  layers('color',true,full,false,prepare,albedo),layers('normal',false,full,false,prepare,normal),
  radiance('winter',fields[0]).then(upload),radiance('fault',fields[1]).then(upload),
  layers('lacquer',true,full,true,prepare,props),layers('finish',false,full,true,prepare,finish)
 ])
 return {textures:{albedo,normal,props,finish,fields},ready}
}

const count=12
export const shadowVertex=`
 #include <common>
 #include <shadowmap_pars_vertex>
`
export const shadowFooter=`
 vec4 mvPosition=viewMatrix*worldPosition;
 gl_Position=projectionMatrix*mvPosition;
 #include <shadowmap_vertex>
`
export const baseFragment=volumeGLSL+specularGLSL+rotorMask+`
 #include <common>
 uniform bool receiveShadow;
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 precision highp sampler2DArray;
 uniform sampler2DArray uColor,uNormal;
 uniform vec3 uEye,uSun,uKeyColor,uAmbient,uBounce;
 uniform vec2 uOrigin;
 uniform float uTime;
 uniform vec4 uLights[12];
 uniform vec3 uFlux[12];
 uniform vec4 uAim[12];
 uniform vec4 uPlayer;
 uniform float uRealm;
 varying vec3 vPosition;
 float sat(float a){return clamp(a,0.,1.);}
 float squareOf(float x){return x*x;}
 float hash12(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1063,.1313,.1131));
  q+=dot(q,q.yzx+33.31);
  return fract((q.x+q.y)*q.z);
 }
 float fb(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+1.),f.x),f.y);
 }
 // The field measures incoming flux on a small diffuse receiver. A second
 // sample offset by the surface normal estimates directionality at ledges.
 float glint(vec3 N,vec3 E,vec3 L,float rough2,float nv,float nl){
  vec3 h=normalize(L+E);
  float nh=sat(dot(N,h));
  float a2=rough2*rough2;
  float d=nh*nh*(a2-1.)+1.;
  float masking=nl*(nv*(1.-rough2)+rough2)+nv*(nl*(1.-rough2)+rough2);
  return nl*a2/(max(.000001,6.283*d*d*masking));
 }
 vec3 incident(vec3 P,vec3 N,vec3 E,float gloss,vec3 diffuse,float metal){
  float d=distance(uEye,P);
  float facing=sat(dot(N,uSun));
  vec4 probe=indirectAt(P+N*.161);
  vec4 front=indirectAt(P+N*.512);
  vec3 ambient=mix(uBounce,uAmbient,clamp(N.y*.49+.51,.01,.99));
  float open=sat(mix(probe.a,front.a,.27));
  float exposure=smoothstep(.04,.85,open);
  float shade=.29+.71*exposure;
  if(d<20.)shade=mix(getShadowMask(),shade,smoothstep(12.,20.,d));
  float shelter=.18+.82*exposure;
  vec3 sunlight=uKeyColor*shade*shelter;
  vec3 irradiance=mix(probe.rgb,front.rgb,.114);
  irradiance=mix(irradiance,irradiance.bgr,.014);
  float lit=sat(max(max(irradiance.r,irradiance.g),irradiance.b)*3.054);
  float cavity=sat(.543+.48*(probe.a-front.a)*3.91+open*.62);
  vec3 fill=ambient*(.16+.763*exposure)+irradiance*(.249+.046*N.y)*cavity;
  vec3 base=fill+sunlight*facing;
  vec3 tone=mix(diffuse,vec3(dot(diffuse,vec3(.226,.679,.095))),.088);
  float nv=max(.005,dot(N,E));
  float rough=clamp(1.016-gloss*.889,.139,.98);
  vec3 F=mix(vec3(.031),clamp(tone*1.49,vec3(.07),vec3(.92)),metal);
  float edge=pow(1.-nv,5.);
  vec3 f0=mix(F,vec3(.936),edge);
  vec3 refl=reflect(-E,N);
  vec3 reflection=mix(uBounce,uAmbient,smoothstep(-.6,.32,refl.y))*(.13+.71*open);
  reflection+=irradiance*(.07+.16*gloss);
  if(gloss>.301&&uProbeWeight>.001&&d<24.){
   vec3 local=min(localSpecular(P,refl,rough),vec3(5.67));
   float weight=uProbeWeight*smoothstep(.301,.67,gloss)*(1.-smoothstep(14.,24.,d));
   reflection=mix(reflection,local*(.66+.389*gloss),weight);
  }
  vec3 hot=sunlight*glint(N,E,uSun,rough*rough+.041,nv,facing);
  for(int j=0;j<12;j++){
   vec3 L=uLights[j].xyz-P;
   float len2=dot(L,L);
   float fall=max(1.-len2*uLights[j].w,0.);
   if(fall>0.){
    float inv=inversesqrt(max(.0001,len2));
    L*=inv;
    float nl=max(dot(L,N),0.);
    if(nl==0.)continue; // Both the diffuse and microfacet terms contain nl.
    vec3 power=uFlux[j]*(fall*fall/(.55+len2));
    if(uAim[j].w>.0){
     float spot=dot(-L,uAim[j].xyz);
     float width=uAim[j].w;
     power*=.064+2.92*smoothstep(1.-2.17*width,1.-width*.239,spot);
    }
    if(uAim[j].w<-.5)power*=throughBlades(P,uTime,uRealm)*2.63;
    float direct=mix(.13,.59,lit);
    base+=power*(direct*nl);
    float disk=.019+.102*min(1.,inv);
    hot+=power*glint(N,E,L,rough*rough+disk,nv,nl)*(.189+.731*lit);
   }
  }
  vec3 incoming=reflection*(.23+gloss*.74)+min(hot,vec3(15.4));
  return tone*base*(1.-.73*metal)+f0*incoming;
 }
`
export function lit(parameters,uniforms){
 return new T.ShaderMaterial({...parameters,lights:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...uniforms}})
}

const vec=()=>new T.Vector3()
const rank=(a,b)=>a.priority-b.priority
export class LightField{
 constructor(w,materials){
  this.w=w
  this.sources=[]
  this.uniforms={
   ...reflectionUniforms(),
   uIrradiance:{value:materials.fields?.[w]||null},uBaked:{value:materials.fields?.[w].image.width>1?1:0},
   uProp:{value:materials.props},uFinish:{value:materials.finish},
   uColor:{value:materials.albedo},uNormal:{value:materials.normal},uOrigin:{value:new T.Vector2()},
   uSun:{value:vec()},uEye:{value:vec()},uKeyColor:{value:vec()},uRealm:{value:w},uTime:{value:0},
   uAmbient:{value:vec()},uBounce:{value:vec()},uPulse:{value:new T.Vector4(0,0,0,2)},uPlayer:{value:new T.Vector4()},
   uLights:{value:Array.from({length:count},()=>new T.Vector4(0,0,0,1))},
   uAim:{value:Array.from({length:count},()=>new T.Vector4(0,0,0,0))},
   uFlux:{value:Array.from({length:count},vec)}
  }
  this.local=[]
 }
 lamp(x,y,z,color,power,range=9,variation=0){
  const c=new T.Color(color).multiplyScalar(power)
  const lamp={x,y,z,c,range,variation,priority:0}
  const height=y-(z< -41?6:0)
  if(power>4&&height>1.12&&height<11.7){
   lamp.air={reach:Math.min(9.1,height*1.287),width:this.w?.381:.426,power:(this.w?.226:.173)*clamp((power-2)/18,.14,1.6)}
  }
  this.sources.push(lamp)
  return lamp
 }
 update(g,camera,sun,phase){
  const u=this.uniforms,w=this.w,local=this.local
  u.uOrigin.value.set(0,0)
  u.uEye.value.copy(camera.position)
  u.uSun.value.copy(sun)
  u.uAmbient.value.set(...(w?[.241,.118,.092]:[.073,.145,.197]))
  u.uBounce.value.set(...(w?[.084,.031,.019]:[.032,.029,.031]))
  u.uKeyColor.value.set(...(w?[2.314,.838,.25]:[.206,.36,.492]))
  u.uPlayer.value.set(g.x,g.y,g.z,1-phase)
  u.uTime.value=g.age
  local.length=0
  for(const a of this.sources){
   let x=a.x-g.x,y=a.y-g.y-1,z=a.z-g.z
   let d2=x*x+z*z+y*y
   if(d2>1600||a.off)continue
   const view=camera.matrixWorld.elements
   const along=Math.max(-12,Math.min(14,-view[8]*x-view[10]*z))
   a.priority=Math.sqrt(d2)-.31*along-.111*a.range-(a.moving?4.8:0)
   local.push(a)
  }
  local.sort(rank)
  const fadeStart=(local[count]?.priority??32)-4.24
  for(let j=0;j<count;j++){
   const l=local[j],p=u.uLights.value[j],c=u.uFlux.value[j]
   const dir=u.uAim.value[j]
   if(l?.beam){
    const {dir:axis,width}=l.beam
    dir.set(axis.x,axis.y,axis.z,l.beam.rotor?-1:width*width)
   }else dir.w=0
   if(!l){c.setScalar(0);p.set(0,-1000,0,1);continue}
   p.set(l.x,l.y,l.z,1/(l.range*l.range))
   const gain=(1-l.variation*Math.pow(Math.cos(l.z*41+g.age*5.7),12))
   const fade=clamp((l.priority-fadeStart)/4.24,0,1)
   c.set(l.c.r,l.c.g,l.c.b).multiplyScalar(gain*(1.-fade*fade*(3.-2.*fade)))
  }
 }
 // A moving pair of virtual area lights approximates light bounced by shopfronts.
 // Their weighted centres follow the practical lights, even when walking backwards.
 fillCharacter(pair,g){
  const {uLights:P,uFlux:C,uAim:A}=this.uniforms
  for(let j=0;j<2;j++){
   const side=j===0?-1:1,light=pair[j]
   let x=0,y=0,z=0,q=0,r=0,b=0,green=0
   for(let i=0;i<count;i++){
    const p=P.value[i],c=C.value[i]
    let dx=p.x-g.x,dz=p.z-g.z,dy=p.y-g.y-1.17
    const d=dx*dx+dy*dy+dz*dz
    let a=clamp(.5+side*dx*.52,0,1)*Math.max(0,1-d*p.w)**2/(1.4+d)
    const axis=A.value[i]
    if(axis.w>0){
     const focus=-(axis.x*dx+axis.y*dy+axis.z*dz)/Math.sqrt(.001+d)
     const l=clamp((focus-1+axis.w*2.97)/(axis.w*2.66))
     a*=.129+2.7*l*l*(3-2*l)
    }
    const w=(c.x+c.y*.82+c.z*.76)*a
    r+=c.x*a;b+=c.z*a;green+=c.y*a
    x+=p.x*w;y+=p.y*w;z+=p.z*w;q+=w
   }
   const peak=Math.max(r,green,b)
   light.intensity=0
   if(q<.0001)continue
   light.position.set(x/q,y/q,z/q)
   light.color.setRGB(r/peak,green/peak,b/peak)
   const d=(x/q-g.x)**2+(y/q-1.23-g.y)**2+(z/q-g.z)**2
   light.intensity=Math.min(17.82,peak*d*.851)
  }
 }
}
