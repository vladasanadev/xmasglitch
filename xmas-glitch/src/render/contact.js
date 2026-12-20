import * as T from 'three'

// Limited-radius horizon occlusion. Reconstruct tangent directions from
// the conservative side of depth breaks so a lamp cannot cast a dark halo
// over the sky. This pass works in view metres, independent of resolution.
const vertexShader=`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const fragmentShader=`
 varying vec2 v;
 uniform sampler2D depthMap;
 uniform sampler2D surface;
 uniform vec2 cone,interval,pixel;
 uniform float logRange;
 float depthZ(vec2 uv){
  float z=texture2D(depthMap,uv).r;
  return interval.x*interval.y/(interval.y-z*(interval.y-interval.x));
 }
 vec3 viewPoint(vec2 uv){
  return vec3((uv*2.-1.)*cone,-1.)*depthZ(uv);
 }
 vec3 tangentAt(vec3 pos,vec2 uv,vec2 d){
  vec3 a=pos-viewPoint(uv-d),b=viewPoint(uv+d)-pos;
  return abs(a.z)<abs(b.z)?a:b;
 }
 float noise(vec2 p){
  return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));
 }
 void main(){
  vec2 at=(floor(v/pixel)+.5)*pixel;
  vec3 p=viewPoint(at);
  float z=-p.z;
  if(z>=38.){
   gl_FragColor=vec4(.5,.0,.5,1.);
   return;
  }
  vec3 x=tangentAt(p,at,vec2(pixel.x,0.));
  vec3 y=tangentAt(p,at,vec2(0.,pixel.y));
  vec3 c=cross(x,y);
  vec3 normal=c*inversesqrt(max(1.e-23,dot(c,c)));
  float r=mix(.206,.776,smoothstep(.9,9.1,z));
  float stepSize=max(.0005,z*cone.y*pixel.y*2.);
  float maxPixels=clamp(r/stepSize,4.,93.);
  float bias=.00191+min(.043,stepSize*.68);
  float angle=1.04719755*noise(floor(gl_FragCoord.xy));
  float jitter=noise(floor(gl_FragCoord.yx+31.36));
  vec2 ray=vec2(cos(angle),sin(angle));
  float occ=0.;
  vec2 bounce=vec2(0.);
  for(int i=0;i<6;i++){
   float horizon=0.;
   vec2 sourceUV=at;
   for(int j=0;j<3;j++){
    float curve=(float(j)+.446+.64*jitter)*.3125;
    float rad=1.61+curve*curve*maxPixels;
    vec2 uv=at+floor(ray*rad+.5)*pixel;
    vec3 q=viewPoint(uv);
    vec3 delta=q-p;
    float d2=dot(delta,delta);
    float facing=max(.0,(dot(normal,delta)-bias)*inversesqrt(max(1.e-8,d2))-.047);
    float falloff=max(.0,1.-d2/(r*r));
    float contact=facing*falloff;
    if(contact>horizon){horizon=contact;sourceUV=uv;}
   }
   vec3 neighbor=texture2D(surface,sourceUV).rgb;
   // Pass on reflected colour, excluding bright emitters. The volumetric
   // light field already accounts for their energy in the neighbourhood.
   float amount=dot(neighbor,vec3(.263,.66,.077));
   vec2 spread=(neighbor.rb-neighbor.gg)*(.94/(.28+amount));
   bounce+=spread*horizon*(1.-smoothstep(.42,1.41,amount));
   occ+=horizon;
   ray=mat2(.5,.8660254,-.8660254,.5)*ray;
   jitter=fract(jitter+.623781);
  }
  occ=clamp(occ*.209,.0,.93)*(1.-smoothstep(23.,38.,z));
  float layer=clamp(log2(z/.044)/logRange,0.,1.);
  gl_FragColor=vec4(.5+bounce.x*.133,occ,.5+bounce.y*.133,layer);
 }
`

export const contactResolve=`
 uniform sampler2D contactMap;
 uniform vec2 contactStep;
 uniform float contactStrength,contactRange;
 vec3 environmentAt(vec3 color,vec2 uv,float z){
  if(z>38.||contactStrength<=.001)return color;
  float layer=clamp(log2(z/.044)/contactRange,0.,1.);
  float transition=.00194+.0174/(1.+z)+.64*(abs(dFdx(layer))+abs(dFdy(layer)));
  vec3 total=vec3(0.);
  float norm=.0;
  vec2 cell=uv/contactStep-.5;
  vec2 origin=floor(cell+.5);
  vec2 sub=cell-origin;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec2 v=vec2(float(i),float(j));
   vec4 n=texture2D(contactMap,(origin+v+.5)*contactStep);
   float delta=(layer-n.w)/transition;
   float spatial=max(0.,1.-dot(v-sub,v-sub)*.266);
   float s=spatial/(1.+delta*delta*2.23);
   total+=s*n.rgb;
   norm+=s;
  }
  vec3 field=(total+vec3(.011,.0,.011))/(norm+.022);
  float strength=contactStrength*(1.-.83*smoothstep(.33,1.54,max(color.r,max(color.g,color.b))));
  vec2 bounce=field.rb-.5;
  vec3 chroma=vec3(bounce.x,-dot(bounce,vec2(.21,.13)),bounce.y);
  vec3 gain=mix(vec3(.991),vec3(.112,.149,.186),field.g)+chroma*.669;
  return color*mix(vec3(1.),clamp(gain,vec3(.212),vec3(1.21)),strength);
 }
`

export class Contact{
 constructor(hdr){
  this.target=new T.WebGLRenderTarget(4,4,{type:hdr?T.HalfFloatType:T.UnsignedByteType,
   depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  this.target.texture.name='Contact and reflected colour'
  this.filter={
   contactMap:{value:this.target.texture},contactStep:{value:new T.Vector2()},
   contactStrength:{value:1},contactRange:{value:Math.log2(38/.044)}
  }
  this.u={depthMap:{value:null},surface:{value:null},interval:{value:null},cone:{value:null},pixel:{value:null},logRange:this.filter.contactRange}
  this.camera=new T.Camera()
  this.pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   name:'Local horizon',uniforms:this.u,vertexShader,fragmentShader,depthTest:false,depthWrite:false
  }))
  this.pass.frustumCulled=false
  this.strength=1
 }
 resize(width,height){
  this.target.setSize(Math.max(2,Math.round(width*.5)),Math.max(2,Math.round(height*.5)))
  this.filter.contactStep.value.set(1/this.target.width,1/this.target.height)
 }
 draw(renderer,u,view){
  this.filter.contactStrength.value=this.strength
  if(!this.strength)return
  const p=this.u
  p.interval.value=u.frustum.value
  p.cone.value=u.lens.value
  p.pixel.value=u.pixel.value
  p.depthMap.value=view.depthTexture
  p.surface.value=view.texture
  renderer.setRenderTarget(this.target)
  renderer.render(this.pass,this.camera)
 }
}
