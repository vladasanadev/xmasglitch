import * as T from 'three'
import {exhaust} from './exhaust.js'
import {rotorMask} from './shadowFan.js'
import {volumeGLSL} from './regions.js'
import {reachAt} from './pulse.js'
import {clamp} from '../adventure/math.js'

// Real world-space light cones, evaluated against the scene depth. The
// cylinder around each downlight bounds the integration interval so the
// samples can be concentrated inside the bright part of the plume.
const N=18
const passVertex=`
 varying vec2 uvScreen;
 void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const integrate='#define AIR_BOUNDARY 1\n'+volumeGLSL+rotorMask+`
 precision highp sampler2DShadow;
 uniform sampler2DShadow lunarDepth;
 uniform mat4 moon;
 uniform vec3 sunDir;
 varying vec2 uvScreen;
 uniform sampler2D depthMap;
 uniform vec2 clipping,scale;
 uniform mat3 axes;
 uniform vec3 eye;
 uniform float time,realm;
 uniform vec4 lights[${N}],spectrum[${N}],direction[${N}];
 float rho(vec3 p){
  p=fract(p*.1171);p+=dot(p,p.yzx+23.73);
  return fract((p.x+p.z)*p.y);
 }
 float vapour(vec3 p){
  vec3 k=floor(p),q=fract(p);
  q=q*q*(3.-2.*q);
  return mix(
   mix(mix(rho(k),rho(k+vec3(1.,0.,0.)),q.x),mix(rho(k+vec3(0.,1.,0.)),rho(k+vec3(1.,1.,0.)),q.x),q.y),
   mix(mix(rho(k+vec3(0.,0.,1.)),rho(k+vec3(1.,0.,1.)),q.x),mix(rho(k+vec3(0.,1.,1.)),rho(k+1.),q.x),q.y),q.z
  );
 }
 float scattering(vec3 l,vec3 ray,float reach,float slope,float farLimit,vec4 axis){
  bool film=axis.w>2.5,rotor=axis.w>1.5&&!film;
  axis.w=min(1.,axis.w);
  vec3 q=l-eye;
  float rayY=dot(ray,axis.xyz),qy=dot(q,axis.xyz);
  float rr=max(.000001,1.-rayY*rayY);
  float centre=(dot(q,ray)-rayY*qy)/rr;
  float radial=max(.0,dot(q,q)-qy*qy-centre*centre*rr);
  float size=.43+reach*slope;
  if(radial>size*size)return 0.;
  float delta=sqrt(max(size*size-radial,.0)/max(rr,.001));
  float nearD=max(.04,centre-delta),farD=min(centre+delta,farLimit);
  if(abs(rayY)>.0001){
   float a=(qy-.34)/rayY,b=(qy+reach)/rayY;
   nearD=max(nearD,min(a,b));farD=min(farD,max(a,b));
  }
  if(nearD>=farD)return 0.;
  float stepLen=(farD-nearD)*.1666667;
  vec3 sampleAt=ray*(nearD+.5*stepLen)-q;
  float sum=0.;
  for(int j=0;j<6;j++){
   float yy=dot(sampleAt,axis.xyz);
   float t=clamp(yy/reach,0.,1.);
   float radius=.142+max(.0,yy+.17)*slope;
   float sq=max(0.,dot(sampleAt,sampleAt)-yy*yy)/(radius*radius);
   float w=1.-smoothstep(.74,1.,t);
   float spread=exp2(-2.463*sq)+.073*exp2(-.411*sq);
   spread+=axis.w*.491*(1.-smoothstep(.633,1.42,sq));
   float fog=1.;
   if(sq<4.&&yy>0.){
    vec3 drift=(sampleAt+l)*vec3(1.1,1.218,.683)+vec3(time*-.27,-time*.184,.0);
    fog=.562+vapour(drift)*.796;
    if(rotor)fog*=throughBlades(sampleAt+l,time,realm);
    if(film){
     vec3 lateral=sampleAt-yy*axis.xyz;
     float band=lateral.y/radius;
     float shutter=.82+.12*sin(band*13.+time*2.2)+.06*sin(band*23.+time*3.);
     float mask=1.-smoothstep(.62,1.274,abs(band));
     fog*=shutter*(.08+mask*1.03);
    }
   }
   // Suppress veiling directly on the lens. The visible part of a
   // beam in the middle distance still has the full scattering length.
   float nearLight=mix(1.,.043+.957*smoothstep(.32,4.68,nearD+(float(j)+.5)*stepLen),axis.w);
   sum+=fog*w*spread*(1.-.614*t)*smoothstep(-.03,.081,yy)*nearLight;
   sampleAt+=ray*stepLen;
  }
  float lineT=dot(q,ray);
  vec3 diff=ray*clamp(lineT,.0,farLimit)-q;
  float aureole=.226/(.123+dot(diff,diff))*smoothstep(0.,1.,lineT);
  float phase=.911+.961*axis.w*pow(max(0.,-rayY),7.);
  return (sum*stepLen*.562*phase+aureole*.234)*(1.-smoothstep(19.,49.,lineT));
 }
 void main(){
  vec2 v=uvScreen;
  float raw=texture2D(depthMap,v).r;
  float z=clipping.x*clipping.y/(clipping.y-raw*(clipping.y-clipping.x));
  vec3 cameraRay=vec3((v*2.-1.)*scale,-1.);
  float dist=z*length(cameraRay);
  vec3 D=axes*normalize(cameraRay);
  float blend=realm;
  vec3 lit=vec3(0.);
  for(int i=0;i<${N};i++){
   vec4 l=lights[i],c=spectrum[i];
   if(l.w<.03)break;
   lit+=c.rgb*scattering(l.xyz,D,l.w,c.w,dist,direction[i]);
  }
  float maximum=max(.0,max(lit.r,max(lit.g,lit.b))-.251);
  lit*=1./(1.+maximum*(1.-smoothstep(3.82,11.6,dist))*.936);
  // Warm steam rolls out of the service ducts. Colder wind moves the
  // finer layer aloft. Sample the same sun shadow map that lights the brick
  // so a chimney or a crossing train actually breaks the light shaft.
  float deck=eye.z> -34.?0.:6.;
  float stepLen=min(35.,dist)/18.;
  float air=.0,optical=.0;
  float jitter=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec3 veil=vec3(0.);
  float phase=pow(max(.0,dot(sunDir,D)),7.);
  vec3 moonColour=mix(vec3(.109,.291,.441),vec3(.769,.234,.051),blend)*(.021+.066*phase);
  vec3 rayStep=mat3(moon)*D*stepLen;
  vec3 moonPos=(moon*vec4(eye,1.)).xyz;
  float rayStart=.23+.54*jitter;
  for(int j=0;j<18;j++){
   float stepAt=float(j)+rayStart;
   float t=stepAt*stepLen;
   vec3 p=eye+D*t;
   vec3 q=moonPos+rayStep*stepAt;
   float outside=max(abs(q.x-.5),abs(q.y-.5));
   float sun=outside>=.5?0.:texture(lunarDepth,q)*(1.-smoothstep(.391,.50,outside));
   float h=p.y-deck;
   vec3 drift=p*vec3(.247,.716,.268)+vec3(-time*.177,-time*.069,time*.073);
   float density=vapour(drift)+.58*vapour(drift*2.52+vec3(7.3,-time*.119,1.));
   float bank=exp(-abs(h-.44)*1.244);
   float roll=smoothstep(.487,1.35,density);
   vec4 sampleLight=indirectAt(p);
   float sky=smoothstep(.043,.74,sampleLight.a);
   float haze=(.11+.486*roll)*(.194+.781*sky);
   float ground=bank*roll*roll*(.41+.59*sky);
   // Wind carries suspended droplets off the bay. Sample along the
   // camera ray so the bank rolls around railings instead of over Mei.
   float sea=blend*smoothstep(-12.,23.,p.z)*smoothstep(3.1,12.,t);
   float saline=sea*exp(-abs(h-1.13)*.45)*(.28+.72*roll);
   float heat=.0;
   if(p.z>-24.&&p.z<23.&&h<3.8){
    vec2 nearSteam=vec2(abs(p.x)-5.843-.498*h-.39*sin(time*.61+p.z),p.z-3.79);
    nearSteam.y=mod(nearSteam.y+5.93,12.45)-5.93;
    heat=exp(-dot(nearSteam,nearSteam)/(1.1+.68*max(.0,h)))*exp(-.927*abs(h-.17))*roll;
   }
   float weight=stepLen*exp(-optical);
   vec3 skyGlow=mix(vec3(.081,.155,.208),vec3(.284,.117,.052),blend);
   vec3 local=sampleLight.rgb*vec3(.171,.155,.124);
   vec3 bounce=local*.41+skyGlow*.31;
   vec3 silver=skyGlow*(.023*haze+.051*ground)+bounce*(.014*haze+.093*ground);
   silver+=vec3(.55,.215,.093)*saline*.024;
   optical+=weight*.018*saline;
   silver+=moonColour*sun*(.947*haze+.71*ground);
   silver+=mix(vec3(.349,.341,.242),vec3(.281,.404,.496),blend)*heat*.247;
   if(p.z>26.2&&p.z<46.8&&p.y<.31){
    // Fragments of warmer air skim the surface and thin out where the
    // wind breaks around the archways, independent of the ground bank.
    float reach=p.y+2.719;
    float barrier=smoothstep(26.2,28.,p.z)*(1.-smoothstep(45.1,46.8,p.z));
    float salt=vapour(p*vec3(.491,2.133,.596)-vec3(time*.324,time*.161,time*.071));
    float curl=smoothstep(.43,1.436,density*.421+salt*.833);
    float mist=barrier*(.143+.857*curl)*exp(-abs(reach-.133-.267*roll)*(2.19-1.19*roll));
    vec3 beam=mix(vec3(.171,.246,.306),vec3(.081,.196,.299),blend);
    silver+=mist*(beam*(.174+.149*sun)+local*.371);
    optical+=weight*mist*.083;
   }
   veil+=silver*weight;
   optical+=weight*(.017*haze+.048*ground+.16*heat);
   air+=density*(1.+.137*ground);
  }
  float interior=smoothstep(10.8,12.36,abs(eye.x))*smoothstep(-17.,-12.,eye.z)*(1.-smoothstep(17.,19.,eye.z));
  vec3 result=lit*(.39+air*.023)*(1.-.502*interior)+veil*(1.-.48*interior);
  gl_FragColor=vec4(result,min(z,100.));
 }
`
const param=value=>({value})
export class Air{
 constructor(hdr){
  this.target=new T.WebGLRenderTarget(4,4,{depthBuffer:false,type:hdr?T.HalfFloatType:T.UnsignedByteType})
  this.target.texture.name='Scattered light'
  this.hdr=hdr
  const pack=()=>param(Array.from({length:N},()=>new T.Vector4()))
  this.u={former:param(null),localPulse:param(new T.Vector4()),slow:param(0),uIrradiance:param(null),uBaked:param(0),lunarDepth:param(null),moon:param(new T.Matrix4()),sunDir:param(new T.Vector3()),lights:pack(),spectrum:pack(),direction:pack(),time:param(0),realm:param(0),
   eye:param(new T.Vector3()),axes:param(new T.Matrix3()),clipping:param(new T.Vector2()),
   scale:param(new T.Vector2()),depthMap:param(null)}
  this.pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:this.u,vertexShader:passVertex,fragmentShader:hdr?integrate:integrate.replace('min(z,100.)','min(.01*z,1.)'),depthTest:false,depthWrite:false
  }))
  this.pass.name='Volumetric air'
  this.pass.frustumCulled=false
  this.camera=new T.Camera()
  this.steam=exhaust(this.u)
  this.near=[]
 }
 resize(w,h){
  const k=Math.min(.45,Math.sqrt(201000/(w*h)))
  this.target.setSize(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)))
 }
 draw(r,view,depth,cam,g,field,shadow,departing,previous){
  const u=this.u,pulse=view.uPulse.value,soft=!view.motion.value
  u.localPulse.value.copy(pulse)
  u.slow.value=+soft
  u.former.value=(departing||field).uniforms.uIrradiance.value
  u.uIrradiance.value=field.uniforms.uIrradiance.value
  u.uBaked.value=field.uniforms.uBaked.value
  const old=departing&&previous?.map&&pulse.w<(soft?.28:.201)
  u.sunDir.value.copy((old?departing:field).uniforms.uSun.value)
  u.lunarDepth.value=(old?previous:shadow).map.depthTexture
  u.moon.value.copy((old?previous:shadow).matrix)
  u.depthMap.value=depth
  u.axes.value.copy(view.worldRay.value)
  u.eye.value.copy(cam.position)
  u.time.value=g.age;u.realm.value=view.weight.value
  u.clipping.value.copy(view.frustum.value);u.scale.value.copy(view.lens.value)
  const sources=this.near
  sources.length=0
  const m=cam.matrixWorld.elements
  for(const layer of departing?[departing,field]:[field])for(let a of layer.sources){
   if(a.off||!(a.air||a.beam))continue
   const dx=a.x-m[12],dy=a.y-m[13],dz=a.z-m[14]
   const len=Math.sqrt(dx*dx+dy*dy+dz*dz)
   if(len>55)continue
   const z=-dx*m[8]-dy*m[9]-dz*m[10]
   if(!a.beam?.film&&(z< -3||Math.abs(m[0]*dx+m[1]*dy+m[2]*dz)>4+z*view.lens.value.x))continue
   const front=departing?reachAt(pulse,a.x,a.y,a.z,soft):1
   a.presence=layer===field?front:1-front
   if(a.presence<.001)continue
   a.importance=len-(a.moving?4.6:0)-(a.beam?5.132:a.air.power*4.015)+6.54*(1-a.presence)
   sources.push(a)
  }
  sources.sort((a,b)=>a.importance-b.importance)
  for(let j=0;j<N;j++){
   const src=sources[j],p=u.lights.value[j],c=u.spectrum.value[j]
   if(!src){p.w=0;break}
   const beam=src.beam||src.air,b=beam.tint||src.c
   const axis=u.direction.value[j]
   if(src.beam)axis.set(beam.dir.x,beam.dir.y,beam.dir.z,beam.rotor?2:beam.film?3:1)
   else axis.set(0,-1,0,0)
   const fade=clamp(((sources[N]?.importance||59)-src.importance)/4.96)
   const pulse=1-src.variation*Math.pow(Math.cos(g.age*5.7+src.z*41),12)
   const shop=!src.exterior&&Math.abs(src.x)>11.4&&src.z> -17&&src.z<19
   const warmRoom=clamp((Math.abs(cam.position.x)-9.98)*.443)*clamp((cam.position.z+18.14)*.244)*clamp((19.82-cam.position.z)*.34)
   const strength=shop?.219*(1.-warmRoom*.412):1.
   const lens=src.moving?.466+.534*clamp((src.importance+7.129)/5.84):1
   const gain=lens*strength*src.presence*(beam.gain==null?beam.power:beam.gain*.441)*pulse*fade/Math.max(.01,b.r,b.g,b.b)
   p.set(src.x,src.y,src.z,beam.span??beam.reach)
   c.set(b.r*gain,b.g*gain,b.b*gain,beam.width)
  }
  r.setRenderTarget(this.target)
  r.render(this.pass,this.camera)
  this.steam(r,cam,field,this.target,departing,pulse,soft)
 }
}
export const fogFilter=`
 uniform sampler2D airTex;
 uniform vec2 airStep;
 uniform float airScale;
 vec3 fetchAir(vec2 uv,float z){
  vec2 px=uv/airStep-.5;
  vec2 a=(floor(px)+.5)*airStep;
  vec2 pos=fract(px);
  vec3 sum=vec3(.0);
  float total=.001;
  for(int j=0;j<4;j++){
   vec2 index=vec2(mod(float(j),2.),floor(float(j)*.5));
   vec4 value=texture2D(airTex,a+airStep*index);
   vec2 inverse=mix(vec2(1.)-pos,pos,index);
   float dz=abs(airScale*value.a-min(z,100.));
   float weight=inverse.x*inverse.y/(.002+dz*dz);
   sum+=value.rgb*weight;total+=weight;
  }
  return sum/total;
 }
`
