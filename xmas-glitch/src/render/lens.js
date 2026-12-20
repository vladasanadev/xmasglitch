import * as T from 'three'
import {Iris,confusion} from './iris.js'
import {Fringe} from './fringe.js'
import {Seam} from './seam.js'
import {Shutter} from './shutter.js'
import {pulseGLSL,lastArrival} from './pulse.js'
import {Contact,contactResolve} from './contact.js'
import {Air,fogFilter} from './air.js'
import {clamp} from '../adventure/math.js'

const vertexShader=`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const sampleShader=`
 varying vec2 v;
 uniform sampler2D source;
 uniform vec2 px;
 uniform float threshold;
 void main(){
  vec2 d=px;
  vec3 c=texture2D(source,v).rgb*4.;
  c+=texture2D(source,v+vec2(d.x,d.y)).rgb;
  c+=texture2D(source,v+vec2(d.x,-d.y)).rgb;
  c+=texture2D(source,v+vec2(-d.x,d.y)).rgb;
  c+=texture2D(source,v-d).rgb;
  c+=texture2D(source,v+vec2(d.x*1.73,0.)).rgb;
  c+=texture2D(source,v-vec2(d.x*1.73,0.)).rgb;
  c+=texture2D(source,v+vec2(.0,d.y*1.73)).rgb;
  c+=texture2D(source,v-vec2(.0,d.y*1.73)).rgb;
  c*=1./12.;
  float a=max(c.r,max(c.g,c.b));
  c*=mix(1.,smoothstep(.36,1.41,a),threshold);
  gl_FragColor=vec4(min(c,vec3(15.)),1.);
 }
`
const atmosphere=fogFilter+`
 vec3 throughAir(vec2 uv,float z,vec3 direction,vec3 color){
  float inWorld=1.-smoothstep(frustum.y*.882,frustum.y*.999,z);
  float fog=(1.-exp(-pow(max(0.,z-3.)*.0102,1.43)))*(1.-smoothstep(77.,210.,z)*.63)*inWorld;
  float sun=pow(max(0.,dot(direction,normalize(vec3(-.316,.298,-1.)))),9.);
  vec3 warm=mix(vec3(.29,.188,.125),vec3(.91,.309,.115),weight);
  vec3 scatter=mix(mist,warm,sun*(.41+.32*weight))*mix(.87,1.24,smoothstep(-.16,.28,direction.y));
  color=mix(color,scatter,fog*.512);
  // Soot accumulates in layers along sightlines. Leave the near player
  // and close conversations free of the sunlit dust.
  float dust=(1.-exp(-.032*max(.0,z-3.4)))*inWorld;
  float bank=1.-smoothstep(.034,.385,abs(direction.y));
  // A pale bank sits over the water and between successive rooflines.
  // Keep the lights on the far shore and their reflected streaks legible.
  float shore=smoothstep(-24.,12.,eyeOrigin.z);
  float water=shore*smoothstep(.04,.72,direction.z);
  vec3 honey=mix(vec3(.473,.179,.081),vec3(.654,.242,.113),water);
  vec3 suspended=mix(scatter,honey,.66+.27*bank);
  color=mix(color,suspended,dust*weight*(.152+(.273+.263*water)*bank));
  vec3 medium=fetchAir(uv,z);
  medium*=1.-weight*(.153+.61*smoothstep(48.,153.,z));
  color=color*exp(-dot(medium,coeff)*1.416)+medium*.91;
  return color;
 }
`
const finalShader=pulseGLSL+contactResolve+`
 varying vec2 v;
 uniform sampler2D source,other,depth,oldDepth,nearGlow,midGlow,farGlow,wideGlow;
 uniform vec2 pixel,frustum;
 uniform sampler2D background,translucent;
 uniform float useFront;
 uniform float disc;
 uniform float weight,realm,phase,now,aspect,noise,hurt,focus,aperture,zoom,death;
 uniform float bloom,exposure,motion,flash,reflectionTime;
 uniform vec3 mist,eyeOrigin;
 uniform mat3 worldRay;
 uniform vec2 lens;
 const vec3 coeff=vec3(.226,.678,.096);
 ${atmosphere}
 float lut(float x){return clamp(x,0.,1.);}
 float hash(vec2 x){
  vec3 p=fract(vec3(x.xyx)*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float metres(vec2 coord){
  float z=texture2D(depth,coord).x;
  return frustum.x*frustum.y/(frustum.y-z*(frustum.y-frustum.x));
 }
 vec3 filmic(vec3 c){
  // Protect the blue-green shadows while allowing practical lights to
  // roll smoothly into a straw-coloured shoulder. Work in linear light.
  c=max(vec3(.0),c-.0096);
  float floorL=dot(c,coeff);
  vec3 split=mix(vec3(.963,1.037,.977),vec3(1.046,.988,.927),smoothstep(.023,.326,floorL)*(1.-realm));
  c*=split*(.853+.202*smoothstep(.029,.181,floorL));
  c=mix(c,vec3(dot(c,coeff)),.016);
  vec3 shoulder=(c*(2.283*c+.081))/(c*(2.226*c+.674)+.207);
  float grey=dot(shoulder,coeff);
  vec3 black=mix(vec3(.00133,.00281,.0048),vec3(.0037,.0024,.0034),realm);
  float toe=1.-smoothstep(.009,.151,grey);
  vec3 cut=mix(vec3(.768,1.039,1.027),vec3(.92,.951,1.048),realm);
  shoulder*=mix(vec3(1.),cut,toe);
  shoulder+=black*(1.-smoothstep(.01,.317,grey));
  shoulder=mix(vec3(dot(shoulder,coeff)),shoulder,1.004-.162*smoothstep(.24,.964,grey));
  return shoulder;
 }
 // Use local contrast to smooth subpixel geometry without softening texture everywhere.
 vec3 resolve(vec2 uv,vec3 center,float z,out vec4 distant){
  vec2 dp=pixel;
  vec3 N=texture2D(source,uv+vec2(0.,dp.y)).rgb;
  vec3 S=texture2D(source,uv-vec2(0.,dp.y)).rgb;
  vec3 E=texture2D(source,uv+vec2(dp.x,0.)).rgb;
  vec3 W=texture2D(source,uv-vec2(dp.x,0.)).rgb;
  vec4 l=vec4(dot(N,coeff),dot(S,coeff),dot(E,coeff),dot(W,coeff));
  float hi=max(max(l.x,l.y),max(l.z,l.w));
  float lo=min(min(l.x,l.y),min(l.z,l.w));
  float contrast=(hi-lo)/(.09+hi);
  vec3 avg=(N+S+E+W)*.25;
  vec2 dir=vec2(l.y-l.x,l.z-l.w);
  dir/=(max(abs(dir.x),abs(dir.y))+.001);
  vec2 axis=dir*dp*.58;
  vec3 aa=(texture2D(source,uv-axis).rgb+texture2D(source,uv+axis).rgb)*.5;
  float strength=smoothstep(.25,.73,contrast);
  float aaL=dot(aa,coeff);
  float silhouette=(1.-smoothstep(1.68,3.97,z))*smoothstep(.18,.757,contrast);
  vec3 sharp=center+clamp(center-avg,-.17,.17)*(.423-.374*silhouette);
  vec3 result=mix(sharp,mix(aa,avg,.18+.331*silhouette),strength*(.29+.24*silhouette));
  float q=1.-focus/max(.21,z);
  float factor=disc>0.?smoothstep(.24,.476,q):0.;
  distant=vec4(.0);
  if(factor>.0){
   distant=texture2D(background,uv);
   distant.a*=factor;
   if(distant.a>.995)return distant.rgb;
  }
  float radius=min(10.,max(aperture,disc*.894)*max(0.,abs(q)-.055));
  if(radius>.53){
   vec3 color=result;
   float samples=1.;
   for(int j=0;j<25;j++){
    float k=float(j);
    float a=k*2.39996;
    vec2 pos=uv+sqrt((k+.9)/25.)*vec2(cos(a),sin(a))*dp*radius;
    float dk=metres(pos);
    // Occlude far bokeh with the focused foreground. Surfaces well
    // behind the focal plane still exchange light across depth edges.
    float mask=z>focus?smoothstep(.96,1.349,dk/max(.1,focus)):smoothstep(.13,.82,dk/z);
    color+=texture2D(source,pos).rgb*mask;
    samples+=mask;
   }
   result=mix(result,color/samples,smoothstep(.53,1.94,radius));
  }
  return result;
 }
 void main(){
  vec2 uv=v;
  vec2 d=uv-vec2(.5,.456);
  vec2 centered=d*vec2(aspect,1.);
  float radius=length(centered);
  vec2 ray=normalize(vec3((v*2.-1.)*lens,-1.)).xy;
  vec3 direction=worldRay*normalize(vec3((v*2.-1.)*lens,-1.));
  float z=metres(uv);
  vec4 distant;
  vec3 color=resolve(uv,texture2D(source,uv).rgb,z,distant);
  color=environmentAt(color,uv,z);
  if(noise>.42){
   vec2 shift=vec2(.0012*noise,0.)*motion;
   color.r=texture2D(source,uv+shift).r;
   color.b=texture2D(source,uv-shift).b;
  }
  if(zoom>.0){
   vec2 delta=d*(zoom*.009)*motion;
   vec3 streak=texture2D(source,uv-delta).rgb+texture2D(source,uv-2.*delta).rgb+texture2D(source,uv-3.*delta).rgb;
   color=mix(color,streak/3.,zoom*.38*smoothstep(.25,.58,length(d)));
  }
  vec3 halo=texture2D(nearGlow,uv).rgb*.175+
     texture2D(midGlow,uv).rgb*.26+
     texture2D(farGlow,uv).rgb*.335+
     texture2D(wideGlow,uv).rgb*.43;
  vec3 line=vec3(0.);
  for(int j=-3;j<=3;j++){
   float t=float(j);
   line+=texture2D(midGlow,uv+vec2(t*.027,0.)).rgb*(1.-abs(t)*.215);
  }
  if(distant.a<.995)color=throughAir(uv,z,direction,color);
  color=mix(color,distant.rgb,distant.a);
  if(useFront>.5){
   // Normal blending into a zeroed attachment gives premultiplied radiance.
   vec4 front=texture2D(translucent,uv);
   if(front.a>.001){
    vec2 stepUV=pixel*clamp(1.05+.38*abs(1.-focus/max(.05,z)),.54,1.57);
    vec4 spread=texture2D(translucent,uv+stepUV*vec2(.77,.31))
     +texture2D(translucent,uv-stepUV*vec2(.77,.31))
     +texture2D(translucent,uv+stepUV*vec2(.31,-.77))
     +texture2D(translucent,uv-stepUV*vec2(.31,-.77));
    front=mix(front,.25*spread,.731);
    color=front.rgb+(1.-front.a)*color;
   }
  }
  color+=halo*bloom+line*mix(vec3(.005,.003,.002),vec3(.002,.005,.008),realm);
  color+=flash*vec3(.58,.21,.042)*exp(-3.*radius);
  color*=1.-(.367-.038*weight)*smoothstep(.154,.722,length(v-.5));
  color*=1.+reflectionTime*.18;
  // Cyan fluorescents become sodium vapour in the eclipse. Use the
  // transition weight rather than the button state for a continuous shift.
  vec3 sodium=max(color,vec3(0.));
  float cyan=max(0.,max(sodium.b,sodium.g)-sodium.r);
  float power=dot(sodium,vec3(.256,.591,.153));
  vec3 tungsten=sodium*vec3(.952,.859,.805)+vec3(.166,.078,.061)*power;
  float fluorescent=smoothstep(.0,.58,cyan/(.025+power));
  tungsten=mix(tungsten,power*vec3(1.89,.829,.359),.944*fluorescent);
  color=mix(color,tungsten,weight);
  color=filmic(color*exposure);
  // Gentle shadow lift from light scattered in the wet air.
  color+=weight*vec3(.012,.0055,.0031)*(1.-smoothstep(.03,.42,dot(color,coeff)))*smoothstep(3.,17.,z);
  color=mix(color,vec3(.66,.014,.008),hurt*smoothstep(.02,.65,length(v-.5)));
  color=mix(color,vec3(.017,.042,.079),death);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  float grain=hash(floor(gl_FragCoord.xy)+fract(now*4.2))-.5;
  gl_FragColor.rgb+=grain*(.017+.012*realm);
 }`
const param=value=>({value})
const v2=()=>param(new T.Vector2())
function pass(name,fragmentShader,uniforms){
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name,vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false}))
 mesh.frustumCulled=false
 return mesh
}
export class Lens{
 constructor(renderer){
  this.r=renderer
  this.hdr=renderer.extensions.has('EXT_color_buffer_float')
  // Query both attachments. Some WebGL devices support antialiasing for
  // colour but cannot resolve the depth texture used by the lens.
  const gl=renderer.getContext()
  const samples=fmt=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[])
  const colors=samples(this.hdr?gl.RGBA16F:gl.RGBA8),depths=samples(gl.DEPTH_COMPONENT24)
  this.samples=Math.max(0,...colors.filter(n=>n<=4&&depths.includes(n)))
  this.shutter=new Shutter(this.hdr)
  this.air=new Air(this.hdr)
  this.contact=new Contact(this.hdr)
  const type=this.hdr?T.HalfFloatType:T.UnsignedByteType
  this.views=[0,1].map(i=>{
   const t=new T.WebGLRenderTarget(4,4,{type,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)})
   t.texture.name=i?'Exposed city':'Winter city'
   return t
  })
  this.glow=Array.from({length:5},()=>new T.WebGLRenderTarget(4,4,{type,depthBuffer:false}))
  this.camera=new T.Camera()
  this.blur=pass('Light scattering',sampleShader,{source:param(null),px:v2(),threshold:param(1)})
  this.fadingScale=.8
  this.fringe=new Fringe(type)
  this.u={translucent:this.fringe.map,useFront:this.fringe.enabled,disc:param(0),background:param(null),previousExtent:v2(),...this.contact.filter,airTex:param(this.air.target.texture),airStep:v2(),airScale:param(this.hdr?1:100),source:param(null),other:param(null),depth:param(null),oldDepth:param(null),eyeOrigin:param(new T.Vector3()),uPulse:param(new T.Vector4()),
   nearGlow:param(this.glow[1].texture),midGlow:param(this.glow[2].texture),
   farGlow:param(this.glow[3].texture),wideGlow:param(this.glow[4].texture),pixel:v2(),
   frustum:v2(),lens:v2(),worldRay:param(new T.Matrix3()),mist:param(new T.Vector3()),
   realm:param(0),weight:param(0),phase:param(1),now:param(0),aspect:param(1),noise:param(0),hurt:param(0),
   exposure:param(1),motion:param(1),bloom:param(.26),flash:param(0),focus:param(3),aperture:param(0),zoom:param(0),death:param(0),reflectionTime:param(0)}
  this.seam=new Seam(type,pass,this.u,this.shutter.frames?.[0])
  this.iris=new Iris(type,pass,this.u,atmosphere)
  this.quad=pass('Anamorphic grade',finalShader,this.u)
  this.light=1
  this.bloom=1
 }
 cinema(on){
  const n=on?this.samples:0
  for(const v of this.views)if(v.samples!==n){
   v.dispose()
   v.samples=n
   this.shutter.previous=-1
  }
 }
 resize(w,h){
  this.views.forEach(t=>{
   t.setSize(w,h)
   const depth=t.depthTexture
   if(depth.image.width!==w||depth.image.height!==h){
    depth.image.width=w;depth.image.height=h;depth.needsUpdate=true
   }
  })
  this.shutter.resize(w,h)
  this.air.resize(w,h)
  this.contact.resize(w,h)
  this.u.airStep.value.set(1/this.air.target.width,1/this.air.target.height)
  this.glow.forEach((t,i)=>t.setSize(Math.max(2,w>>(i+1)),Math.max(2,h>>(i+1))))
  this.u.pixel.value.set(1/w,1/h);this.u.aspect.value=w/h
 }
 draw(scene,cam,g,phase,renderWorld,reduced,flare){
  const w=g.world,r=this.r,u=this.u,t=g.age
  u.phase.value=phase;u.realm.value=w;u.now.value=t;u.hurt.value=g.rewind*.9+g.hurtTime*1.21
  const arrive=reduced?T.MathUtils.smoothstep(phase,0,.56):T.MathUtils.smoothstep(phase,.055,.368)
  u.weight.value=w?arrive:1-arrive
  u.zoom.value=reduced?0:g.aboard?.58:g.boost>0?.42:0
  u.motion.value=reduced?0:1
  u.noise.value=w*(Math.sin(t*1.4)>.972&&!g.dialogue?.69:.02);u.flash.value=flare
  u.frustum.value.set(cam.near,cam.far)
  u.lens.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5])
  u.bloom.value=this.bloom*(w?.158:.149)
  u.exposure.value=this.light*(w?.977:.978)
  const weather=u.weight.value
  u.mist.value.set(.06+.452*weather,.109+.089*weather,.158-.064*weather)
  u.reflectionTime.value=g.help>0?1:0
  u.death.value=g.rewind>0?.6*Math.sin(g.rewind*Math.PI/.83)**6:0
  u.focus.value=this.focusDepth||Math.hypot(cam.position.x-g.x,cam.position.z-g.z,cam.position.y-g.y-1.3)
  u.aperture.value=this.aperture??0
  // After resizing, the dormant realm may not have a framebuffer yet.
  // Never bind its depth buffer as a plain texture at the previous size.
  const {width,height}=this.views[w]
  const closeup=this.menu||u.aperture.value>2&&u.focus.value<1.875
  const iris=this.stage>0||g.dialogue&&u.aperture.value>=6.1
  u.disc.value=iris?confusion(u.lens.value.y,u.focus.value,height,u.aspect.value,this.stage>0?3.47:u.aperture.value>8?1.65:3.4)*(this.stage||1):0
  const outgoing=this.views[phase<lastArrival?1-w:w]
  u.source.value=this.views[w].texture;u.other.value=outgoing.texture
  u.depth.value=this.views[w].depthTexture
  u.oldDepth.value=outgoing.depthTexture
  u.eyeOrigin.value.copy(cam.position)
  cam.updateMatrixWorld()
  u.worldRay.value.setFromMatrix4(cam.matrixWorld)
  this.shutter.begin(cam)
  const draw=(k,width,height)=>{
   const t=this.views[k]
   const region=width!==t.width||height!==t.height
   if(region){
    t.viewport.set(0,0,width,height)
    t.scissor.set(0,0,width,height)
    t.scissorTest=true
   }
   try{
    renderWorld(k,height)
    r.setRenderTarget(t)
    r.render(scene,cam)
   }finally{
    if(region){
     t.viewport.set(0,0,t.width,t.height)
     t.scissor.set(0,0,t.width,t.height)
     t.scissorTest=false
    }
   }
  }
  // Both cameras stay live. Bound the disappearing scene's fill cost
  // inside the existing attachments with the same rectangle for depth
  // and colour. Cinema mode keeps multisampling on the full image.
  u.previousExtent.value.set(1,1)
  if(closeup)this.fringe.separate()
  try{
   if(phase<lastArrival){
    const ratio=outgoing.samples||reduced||closeup?1:this.fadingScale
    const W=Math.max(1,Math.round(width*ratio)),H=Math.max(1,Math.round(height*ratio))
    u.previousExtent.value.set(W/width,H/height)
    draw(1-w,W,H)
   }
   draw(w,width,height)
  }
  finally{if(closeup)this.fringe.restore()}
  const frame=this.seam.fold(r,this.camera,this.views[w],phase)
  const resolve=this.shutter.resolve(r,cam,frame,g,phase,reduced)
  // The shutter restores the unjittered projection. Sample the foreground
  // in that coordinate frame so hair stays still while the lens converges.
  this.fringe.composite(r,scene,cam,frame,closeup)
  u.source.value=resolve.texture
  u.depth.value=frame.depthTexture
  this.contact.draw(r,u,frame)
  u.realm.value=weather
  this.air.draw(r,u,frame.depthTexture,cam,g,this.field,this.shadow,phase<lastArrival?this.departing:null,this.retiringShadow)
  if(u.disc.value>0)this.iris.draw(r,this.camera,width,height)
  const q=this.blur.material.uniforms
  for(let j=0;j<this.glow.length;j++){
   const src=j===0?resolve:this.glow[j-1]
   q.source.value=src.texture;q.px.value.set(1/src.width,1/src.height)
   q.threshold.value=+(j===0)
   r.setRenderTarget(this.glow[j])
   r.render(this.blur,this.camera)
  }
  r.setRenderTarget(null);r.render(this.quad,this.camera)
 }
}
