import * as T from 'three'

// Reproject the previous sample through the actual camera path. Save depth in
// metres alongside HDR radiance, so a foreground edge can reject stale history.
// New pixels keep their own colour. No cross-reality blending occurs here.
const vertexShader=`
 varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const fragmentShader=`
 varying vec2 uv0;
 uniform sampler2D current,depth,last;
 uniform mat4 oldView,invView;
 uniform float mixHistory,exposureTime,seq,small;
 uniform vec2 dp,planes;
 uniform vec3 eye,body;
 uniform vec2 lens;
 const vec3 Y=vec3(.247,.659,.094);
 float saturate(float x){return clamp(x,0.,1.);}
 float metres(float z){return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));}
 vec3 inView(vec2 uv,float z){return vec3((uv*2.-1.)*lens*z,-z);}
 vec3 localPoint(vec2 uv){return inView(uv,metres(texture2D(depth,uv).r));}
 vec3 shortest(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
 float coverage(vec2 uv,float z){
  if(z>38.)return 1.;
  vec3 p=inView(uv,z);
  vec3 dx=shortest(localPoint(uv+vec2(dp.x,0.))-p,p-localPoint(uv-vec2(dp.x,0.)));
  vec3 dy=shortest(localPoint(uv+vec2(0.,dp.y))-p,p-localPoint(uv-vec2(0.,dp.y)));
  vec3 n=normalize(cross(dx,dy));
  vec2 pixels=clamp(.449/(lens*dp*z*2.),vec2(2.5),vec2(93.));
  float grain=fract(52.9829*fract(dot(floor(uv/dp),vec2(.067111,.005837))))+seq*.3125;
  float angle=grain*6.283185;
  vec2 rot=vec2(cos(angle),sin(angle));
  float horizon=0.;
  const int count=12;
  for(int i=0;i<count;i++){
   if(i==6&&small>.5)break;
   float f=fract(float(i)*.3125+grain*.42);
   float reach=.082+.918*f*f;
   vec2 shift=round(pixels*rot*reach)*dp;
   vec3 ray=localPoint(uv+shift)-p;
   float d2=dot(ray,ray);
   float norm=dot(ray,n)*inversesqrt(.000021+d2);
   float atten=1.-smoothstep(.028,.366,d2);
   horizon+=max(norm-.097,0.)*atten*smoothstep(.000004,.000115,d2);
   rot=mat2(-.73737,.67549,-.67549,-.73737)*rot;
  }
  horizon*=mix(.08333,.16666,small);
  return clamp(exp2(-3.193*horizon*(1.-smoothstep(19.,38.,z))),.32,1.);
 }
 vec3 energy(vec3 x){
  float l=dot(x,Y);
  return x/(1.+l);
 }
 vec3 restore(vec3 x){
  return x/max(.013,1.-dot(x,Y));
 }
 vec3 clampToLocal(vec3 color,vec3 lo,vec3 hi){
  vec3 center=(lo+hi)*.5,d=(hi-lo)*.5+vec3(.004);
  vec3 diff=color-center;
  vec3 orth=abs(diff)/d;
  return center+diff/max(1.,max(max(orth.r,orth.g),orth.b));
 }
// Diffuse the light travelling through the skin. The negative alpha
// values in the floating-point target carry the diffuse fraction of
// opaque skin texels only. The corneal glint, hair and metal stay sharp.
// Distances in the kernel are in metres, independent of lens and DPI.
vec3 diffuseSkin(vec2 uv,vec4 source,float z){
 float diffuse=clamp(-source.a,.0,1.);
 vec2 unit=.5/(lens*max(.14,z));
 float size=unit.y/dp.y;
 if(diffuse<.027||size<119.)return source.rgb;
 vec3 core=diffuse*source.rgb;
 vec3 sum=core*vec3(.983,2.117,3.227),norm=vec3(.983,2.117,3.227);
 float spin=fract(52.982*fract(dot(floor(uv/dp),vec2(.06711,.00583)))+.2673*seq)*6.283185;
 vec2 dir=vec2(cos(spin),sin(spin));
 mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
 for(int k=0;k<18;k++){
  if(k==9&&(small>.5||size<413.))break;
  float f=fract((float(k)+.5)*.381966+.049*seq);
  float r=(.00053+.0139*f*f);
  vec2 q=uv+dir*r*unit;
  dir=turn*dir;
  vec4 s=texture2D(current,q);
  if(s.a>-.025)continue;
  float dz=metres(texture2D(depth,q).r)-z;
  float d=sqrt(r*r+dz*dz);
  float gate=1.-smoothstep(.0071,.0184,d);
  // Two scales per channel approximate scattering in the epidermis
  // and deeper connective tissues. Red travels considerably farther.
  vec3 h=d*vec3(527.,1061.,1581.);
  vec3 weight=gate*(.103+f)*(exp(-h)*3.723+exp(-h*.365)*1.36);
  norm+=weight;
  sum+=s.rgb*clamp(-s.a,0.,1.)*weight;
 }
 vec3 tint=vec3(.849,.718,.545)*smoothstep(119.,548.,size);
 return max(vec3(0.),source.rgb+tint*(sum/norm-core));
}
 void main(){
  vec2 uv=uv0;
  float depthSample=texture2D(depth,uv).r;
  float z=metres(depthSample);
  vec4 light=texture2D(current,uv);
  vec3 central=light.a<.0?diffuseSkin(uv,light,z):light.rgb;
  float ao=coverage(uv,z);
  ao=mix(ao,1.,smoothstep(.22,1.346,dot(Y,central)));
  vec4 pos=invView*vec4(uv*2.-1.,depthSample*2.-1.,1.);
  vec3 P=pos.xyz/pos.w;
  vec4 before=oldView*vec4(P,1.);
  vec2 prev=before.xy/max(.0001,before.w)*.5+.5;
  vec2 drift=(uv-prev)/dp;
  float speed=length(drift);
  float valid=step(.01,before.w)*step(max(abs(prev.x-.5),abs(prev.y-.5)),.499)*mixHistory;
  vec3 color=energy(central*ao);
  // Clip colour of the old sample to the current footprint, using a
  // luminance-compressed domain. This suppresses trails from moving lights.
  if(valid>.0){
   vec4 old=texture2D(last,prev);
   float mismatch=abs(old.w-before.w);
   float agreement=1.-smoothstep(.027+.009*z,.14+.037*z,mismatch);
   vec3 lo=color,hi=color,m1=color,m2=color*color;
   for(int i=0;i<8;i++){
    vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):i==3?vec2(0,-1):
     i==4?vec2(1,1):i==5?vec2(-1,1):i==6?vec2(1,-1):vec2(-1,-1);
    vec3 s=energy(texture2D(current,uv+d*dp).rgb);
    lo=min(lo,s*min(.9,ao));hi=max(hi,s);
    m1+=s;m2+=s*s;
   }
   vec3 mean=m1/9.;
   vec3 sigma=sqrt(max(m2/9.-mean*mean,vec3(0.)));
   vec3 span=sigma*1.462+vec3(.0027);
   lo=min(color,max(lo,mean*ao-span));hi=max(color,min(hi,mean+span));
   vec3 clamped=clampToLocal(energy(old.rgb),lo,hi);
   float bodyMask=1.-smoothstep(.427,1.028,length((P-body)*vec3(1.,.531,1.)));
   float history=mix(.812,.49,smoothstep(2.,27.,speed))*(.38+.62*agreement);
   history*=1.-bodyMask*smoothstep(1.76,6.3,speed)*.47;
   float diff=abs(dot(color-clamped,Y));
   history*=1.-.314*smoothstep(.041,.334,diff);
   // A foreground filament and the background behind it have different
   // depths on alternating subpixel samples. At low velocity let coverage
   // accumulate inside the local colour envelope instead of flashing.
   float stable=(1.-smoothstep(1.17,3.61,speed))*(1.-smoothstep(2.6,5.5,z));
   float fibres=stable*smoothstep(.011,.075,dot(sigma,Y));
   history=mix(history,.891,fibres);
   color=mix(color,clamped,history*valid);
   if(speed>4.4&&exposureTime>0.){
    // A short centred shutter. Exclude the tracked actor and stop samples
    // at depth discontinuities to avoid dark borders across the skyline.
    vec2 lengthUv=drift*dp*min(.31*exposureTime,14.5/speed);
    float k=(1.-bodyMask)*smoothstep(4.4,12.,speed);
    vec3 streak=vec3(0.);float weight=0.;
    for(int i=0;i<6;i++){
     vec2 q=uv+lengthUv*((float(i)-2.5)*.192);
     float dz=abs(metres(texture2D(depth,q).r)-z);
     float hem=1.-smoothstep(.28*z,.57*z,dz);
     streak+=hem*energy(texture2D(current,q).rgb*ao);
     weight+=hem;
    }
    color=mix(color,streak/max(weight,1.),.54*k);
   }
  }
  gl_FragColor=vec4(restore(max(color,vec3(0.))),min(z,512.));
 }
`
const h=(k,r)=>{
 let p=1,v=0
 for(;k>0;k=Math.floor(k/r)){p/=r;v+=p*(k%r)}
 return v-.5
}
const uniform=value=>({value})
export class Shutter{
 constructor(enabled){
  this.enabled=enabled
  this.index=0;this.seq=0
  this.previous=-1
  this.p=new T.Matrix4()
  this.camera=new T.Camera()
  this.u={
   current:uniform(null),depth:uniform(null),last:uniform(null),oldView:uniform(new T.Matrix4()),
   invView:uniform(new T.Matrix4()),mixHistory:uniform(0),exposureTime:uniform(0),seq:uniform(0),
   small:uniform(matchMedia('(pointer:coarse)').matches?1:0),
   dp:uniform(new T.Vector2()),planes:uniform(new T.Vector2()),eye:uniform(new T.Vector3()),
   lens:uniform(new T.Vector2()),body:uniform(new T.Vector3())
  }
  this.pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Photographic shutter',uniforms:this.u,vertexShader,fragmentShader,depthTest:false,depthWrite:false}))
  this.pass.frustumCulled=false
  if(enabled)this.frames=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}))
 }
 resize(w,h){
  if(!this.enabled)return
  this.frames.forEach(f=>f.setSize(w,h))
  this.u.dp.value.set(1/w,1/h)
  this.previous=-1
 }
 begin(cam){
  if(!this.enabled)return
  const m=cam.projectionMatrix
  this.p.copy(m)
  const j=this.seq%12+1,dp=this.u.dp.value
  m.elements[8]+=h(j,2)*dp.x*1.803
  m.elements[9]+=h(j,3)*dp.y*1.803
  cam.projectionMatrixInverse.copy(m).invert()
 }
 resolve(r,cam,source,g,phase,reduced){
  if(!this.enabled)return source
  if(source===this.frames[0])this.index=1
  const u=this.u,A=this.frames[this.index],B=this.frames[1-this.index]
  u.current.value=source.texture;u.depth.value=source.depthTexture;u.last.value=B.texture
  u.invView.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  u.mixHistory.value=this.previous===g.world&&u.eye.value.distanceTo(cam.position)<3.14&&phase>.832?1:0
  u.eye.value.copy(cam.position)
  u.body.value.set(g.x,g.y+.954,g.z)
  u.planes.value.set(cam.near,cam.far)
  u.lens.value.set(1/this.p.elements[0],1/this.p.elements[5])
  u.seq.value=this.seq%8;u.exposureTime.value=reduced?0:1
  r.setRenderTarget(A);r.render(this.pass,this.camera)
  u.oldView.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  this.previous=g.world;this.index=1-this.index;this.seq++
  cam.projectionMatrix.copy(this.p)
  cam.projectionMatrixInverse.copy(this.p).invert()
  return A
 }
}
