import * as T from 'three'

// Radius in output pixels of a point at infinity, for a 24 mm-high
// sensor. Account for vertical framing on portrait screens. Close-up
// inserts and photo mode can stop the lens down independently.
export function confusion(tanHalfFov,focus,height,aspect,stop=1.65){
 const film=.024/Math.min(1,aspect/.91)
 const f=.5*film/Math.max(.1,tanHalfFov)
 return Math.min(23,height*.023,height*f*f/(2*film*stop*Math.max(.1,focus-f)))
}

// Premultiply the far field before filtering. The fourth channel holds
// the projected disc radius, weighted by *visible* background. A single
// thread crossing a light cannot paint a streak across its circle.
const prepare=atmosphere=>`
 varying vec2 v;
 uniform sampler2D source,depth;
 uniform vec2 pixel,frustum;
 uniform float focus,weight;
 uniform vec2 lens;
 uniform mat3 worldRay;
 uniform vec3 mist,eyeOrigin;
 const vec3 coeff=vec3(.226,.678,.096);
 ${atmosphere}
 void main(){
  // Align the 2:1 gather with texel centres, including odd target sizes.
  vec2 p=floor(gl_FragCoord.xy)*2.+.5;
  vec4 sum=vec4(0.);
  float radii=0.;
  for(int j=0;j<4;j++){
   vec2 at=(p+vec2(float(j%2),float(j/2)))*pixel;
   float z=texture2D(depth,at).r;
   float q=max(0.,1.-focus*(1./frustum.x+z*(1./frustum.y-1./frustum.x)));
   float a=q*smoothstep(.057,.218,q);
   vec3 radiance=texture2D(source,at).rgb;
   sum+=vec4(min(radiance,vec3(29.)),1.)*a;
   radii+=a*q;
  }
  // Scatter in world space before passing through the lens. Otherwise
  // every silhouette would cut a pin-sharp hole in the defocused haze.
  if(sum.a>.0001){
   float z=min(frustum.y,focus/max(.00001,1.-radii/sum.a));
   vec3 direction=worldRay*normalize(vec3((v*2.-1.)*lens,-1.));
   sum.rgb=throughAir(v,z,direction,sum.rgb/sum.a)*sum.a;
  }
  gl_FragColor=sum*.25;
 }
`
const gather=`
 varying vec2 v;
 uniform sampler2D field;
 uniform vec2 stepSize;
 uniform float radius,aspect;
 void main(){
  vec4 local=texture2D(field,v);
  if(local.a<.028){gl_FragColor=vec4(0.);return;}
  // A nine-blade stop and mechanical vignetting, both in lens space.
  // Off-axis highlights narrow along the radius from the optical axis.
  vec2 uv=(v-.5)*vec2(aspect,1.);
  float eccentricity=dot(uv,uv);
  vec2 axis=uv*inversesqrt(eccentricity+.00001);
  float squeeze=min(.41,eccentricity*.444);
  vec2 dir=vec2(1.,0.);
  mat2 turn=mat2(-.73736888,.6754903,-.6754903,-.73736888);
  vec4 sum=vec4(0.);
  float extent=clamp(local.a+.183,.401,1.);
  for(int j=0;j<72;j++){
   float r=extent*sqrt((float(j)+.368)/72.);
   // cos(9 theta) by repeated tripling.
   float c=dir.x*(4.*dir.x*dir.x-3.);
   c=c*(4.*c*c-3.);
   vec2 shape=dir-axis*dot(axis,dir)*squeeze;
   vec2 p=v+shape*r*radius*stepSize*(.975+.024*c)*vec2(.924,1.089);
   vec4 s=texture2D(field,p);
   float visible=1.-smoothstep(s.a-.102,s.a+.061,r);
   float weight=visible/max(.061,s.a*s.a*s.a);
   sum+=s*weight;
   dir=turn*dir;
  }
  gl_FragColor=sum.a>.09?vec4(sum.rgb/sum.a,1.):vec4(0.);
 }
`
export class Iris{
 constructor(type,pass,u,atmosphere){
  const target=()=>new T.WebGLRenderTarget(2,2,{type,depthBuffer:false})
  this.field=target()
  this.out=target()
  this.reduce=pass('Focus separation',prepare(atmosphere),{
   source:u.source,depth:u.depth,pixel:u.pixel,frustum:u.frustum,focus:u.focus,
   weight:u.weight,worldRay:u.worldRay,lens:u.lens,mist:u.mist,eyeOrigin:u.eyeOrigin,
   airScale:u.airScale,airStep:u.airStep,airTex:u.airTex
  })
  this.integrate=pass('Iris',gather,{field:{value:this.field.texture},stepSize:{value:new T.Vector2()},radius:u.disc,aspect:u.aspect})
  u.background.value=this.out.texture
 }
 draw(r,camera,w,h){
  const x=Math.ceil(w/2),y=Math.ceil(h/2)
  this.field.setSize(x,y);this.out.setSize(x,y)
  this.integrate.material.uniforms.stepSize.value.set(.5/x,.5/y)
  r.setRenderTarget(this.field);r.render(this.reduce,camera)
  r.setRenderTarget(this.out);r.render(this.integrate,camera)
 }
}
