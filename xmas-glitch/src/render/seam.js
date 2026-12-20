import * as T from 'three'
import {pulseGLSL,lastArrival} from './pulse.js'

// Keep distance and HDR radiance paired until after the fold. Otherwise
// the still-visible post office gets the neon sign's reflections, and
// a tree that is already gone can illuminate the glass in the new city.
const shader=pulseGLSL+`
 varying vec2 v;
 uniform sampler2D source,other,depth,oldDepth;
 uniform vec2 previousExtent,pixel,lens,frustum;
 uniform vec3 eyeOrigin;
 uniform mat3 worldRay;
 uniform float motion,phase,now,realm;
 float hash(vec2 x){
  vec3 p=fract(vec3(x.xyx)*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float metres(float z){
  return frustum.x*frustum.y/(frustum.y-z*(frustum.y-frustum.x));
 }
 vec2 old(vec2 uv){
  return clamp(uv*previousExtent,pixel*.5,previousExtent-pixel*.5);
 }
 void main(){
  float z=texture2D(depth,v).r;
  float y=texture2D(oldDepth,old(v)).r;
  vec2 uv=v,previous=v;
  float blend;
  float glass=0.,hot=0.,gash=0.;
  vec2 dispersion=vec2(0.);
  if(motion>.5){
   vec3 ray=worldRay*vec3((v*2.-1.)*lens,-1.);
   vec3 offset=eyeOrigin-uPulse.xyz;
   vec3 a=offset+ray*metres(z),b=offset+ray*metres(y);
   vec3 P=dot(a,a)<dot(b,b)?a:b;
   float D=length(P);
   float locality=smoothstep(.714,3.33,D);
   // Ribs originate at the watch in metres. Their intersection with the
   // actual street is different from the curve on a vertical wall.
   vec3 q=P/(.37+D);
   float ridges=dot(q,vec3(6.472,8.371,-9.868));
   float meander=sin(ridges+1.46*sin(7.72*q.y+12.1*q.z));
   float row=hash(vec2(floor(v.y*143.),floor(now*31.)));
   float stripe=hash(vec2(floor(v.y*43.),floor(now*24.)));
   float front=phase-arrival(D);
   front+=locality*(.003*meander+.0032*(row-.5)+.0013*(stripe-.5));
   float take=smoothstep(.0,.067,phase)*(1.-smoothstep(.514,.568,phase));
   float wave=exp(-abs(front)*49.)*take;
   blend=1.-smoothstep(-.011,.022,front);
   if(wave>.007){
    float centre=.27+.73*locality;
    float ridge=exp(-abs(front)*211.);
    hot=centre*ridge*take;
    glass=wave*centre;
    gash=(row-.5)*smoothstep(.812,.93,row)*locality;
    vec2 axis=(v-.5)*vec2(.77,1.);
    // Light refracts into the colder air on the far side. A wider
    // displaced secondary crest reaches the same surface a beat later.
    float wake=exp(-abs(front-.039)*122.)*locality*take;
    vec2 push=axis*(.037*glass-.017*wake)*(1.+.28*meander);
    vec2 tear=vec2(.037*gash*wave,0.);
    uv=clamp(v+push+tear,pixel,1.-pixel);
    previous=v-.73*push+tear;
    dispersion=(axis*.013+vec2(.00147*row,.00039))*wave*centre;
    z=texture2D(depth,uv).r;
    y=texture2D(oldDepth,old(previous)).r;
   }
  }else blend=1.-smoothstep(0.,.56,phase);
  vec4 fresh=texture2D(source,uv);
  vec4 past=texture2D(other,old(previous));
  if(glass>.024){
   fresh.r=texture2D(source,uv+dispersion).r;
   fresh.b=texture2D(source,uv-dispersion).b;
   past.r=texture2D(other,old(previous-dispersion)).r;
   past.b=texture2D(other,old(previous+dispersion)).b;
  }
  vec3 color=mix(fresh.rgb,past.rgb,blend);
  vec3 edge=fractureColor(realm);
  color+=glass*(edge*(.226+.234*gash)+.135*max(fresh.rgb,past.rgb));
  color+=hot*(edge*.615+vec3(.177,.158,.142));
  gl_FragDepth=blend>.5?y:z;
  gl_FragColor=vec4(color,blend>.5?past.a:fresh.a);
 }`

export class Seam{
 constructor(type,make,shared,history){
  // No temporal history is sampled during the shift. Resolve the seam
  // into the oldest shutter buffer, leaving its other half for exposure.
  this.target=history||new T.WebGLRenderTarget(4,4,{type})
  this.target.depthBuffer=true
  this.target.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType)
  const u={}
  for(const k of ['source','other','depth','oldDepth','eyeOrigin','worldRay','uPulse','phase','now','motion','realm','frustum','lens','pixel','previousExtent'])u[k]=shared[k]
  this.pass=make('Surface of the shift',shader,u)
  const mat=this.pass.material
  mat.depthTest=true;mat.depthWrite=true;mat.depthFunc=T.AlwaysDepth
 }
 fold(r,camera,frame,phase){
  if(phase>=lastArrival)return frame
  const t=this.target
  t.setSize(frame.width,frame.height)
  r.setRenderTarget(t);r.render(this.pass,camera)
  return t
 }
}
