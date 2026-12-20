import {reachAt} from './pulse.js'
import * as T from 'three'
import {random} from '../adventure/math.js'

// Each outlet has a finite volume. Integrate through that volume only
// until the ray reaches an opaque surface. The separate blend factors
// retain the depth stored in the fourth component of the air buffer.
const vert=`
 varying vec3 target,origin,tone,boxRadius;
 varying vec4 settings;
 attribute vec4 nozzle;
 attribute vec2 jet;
 varying vec2 throwXZ;
 void main(){
  vec4 wp=instanceMatrix*vec4(position,1.);
  target=wp.xyz;
  origin=instanceMatrix[3].xyz;
  boxRadius=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z)*.5;
  origin.y-=boxRadius.y;
  tone=instanceColor;settings=nozzle;throwXZ=jet;
  gl_Position=projectionMatrix*viewMatrix*wp;
 }
`
const frag=`
 precision highp sampler3D;
 uniform highp sampler3D turbulence;
 uniform sampler2D depthMap;
 uniform vec2 clipping,texel;
 uniform float time,realm;
 uniform vec3 sunDir;
 varying vec3 target,origin,tone,boxRadius;
 varying vec2 throwXZ;
 varying vec4 settings;
 vec3 eddy(vec3 v){
  vec3 a=textureLod(turbulence,v*.01953,0.).xyz-.5;
  vec3 b=textureLod(turbulence,(v+a*1.313)*.0391,0.).zxy-.5;
  vec3 c=textureLod(turbulence,(v+b)*.083,0.).yzx-.5;
  return .97*a+.594*b+.366*c;
 }
 void main(){
  vec3 ray=normalize(target-cameraPosition);
  vec3 start=cameraPosition-origin;
  vec3 centre=vec3(0.,boxRadius.y,0.);
  vec3 box=(centre-start)/ray;
  vec3 ext=boxRadius/abs(ray);
  vec3 lo=box-ext,hi=box+ext;
  float raw=texture2D(depthMap,gl_FragCoord.xy*texel).r;
  float z=clipping.x*clipping.y/(clipping.y-raw*(clipping.y-clipping.x));
  float farSide=z/max(.02,-(viewMatrix*vec4(ray,0.)).z);
  float a=max(.054,max(max(lo.x,lo.y),lo.z));
  float b=min(farSide,min(min(hi.x,hi.y),hi.z));
  if(a>=b)discard;
  float stride=(b-a)/14.;
  float H=boxRadius.y*2.;
  float radius=settings.x;
  float seed=dot(origin.xz,vec2(1.713,.521));
  bool puff=settings.z<0.;
  float u=time*abs(settings.z)+seed;
  bool spout=dot(throwXZ,throwXZ)>.01;
  float yaw=sin(time*.376+seed);
  float jitter=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec3 p=start+ray*(a+stride*(.164+.672*jitter));
  float weight=0.,base=0.,edge=0.;
  for(int i=0;i<14;i++){
   float y=clamp(p.y/H,0.,1.);
   float curve=(.06+.16*y)*p.y;
   vec2 wind=vec2(curve*(1.+.31*yaw)+.043*p.y*sin(y*8.-u*.88),p.y*(.049+.074*cos(y*6.-u)));
   // The steam leaves a grille nearly horizontally, mixes with cold
   // air, then turns upwards. Each successive eddy carries the old one.
   if(spout)wind+=throwXZ*(1.-exp(-8.1*y))*(.819+.16*sin(5.99*y-1.33*u));
   vec2 centreline=p.xz-wind;
   float w=radius+p.y*settings.w;
   if(dot(centreline,centreline)<5.*w*w){
    vec3 q=vec3(centreline.x,p.y,centreline.y)/max(radius*2.44,H*.148);
    q.y=q.y-u;q.z+=seed;
    vec3 air=eddy(q);
    if(spout)air+=.891*eddy(q*2.138+vec3(.0,.43*u,.0));
    vec2 m=centreline/w+air.xz*(.384+1.53*y);
    float boundary=dot(m,m);
    float flow=(1.-smoothstep(.25,1.,y))*smoothstep(.0,.041,y);
    float fog=(.326+smoothstep(-.313,.469,air.y))*(.776+.19*cos(u*2.74-y*9.2));
    if(spout){
     fog*=smoothstep(.014,.752,air.x+air.y+.446)*(.627+.264*cos(u*2.344-y*13.591));
     flow*=smoothstep(.0,.128,y);
    }
    if(puff){
     vec2 curl=centreline/max(radius,.004)+air.xz*.857;
     flow=sin(y*3.14159265);
     boundary=dot(curl,curl)*1.252+10.7*pow(abs(y-.48),2.);
    }
    float s=exp(-1.758*boundary)*fog*flow/(1.+1.72*y);
    weight+=s;
    base+=s*exp(-8.627*y);
    edge+=s*(.68+.646*air.x+.5*air.y);
   }
   p+=ray*stride;
  }
  if(weight<=.001)discard;
  float optical=weight*settings.y*stride/max(H*.092,.091);
  float facing=pow(clamp(dot(sunDir,ray),0.,1.),5.);
  vec3 silver=mix(vec3(.097,.162,.253),vec3(.057,.109,.166),realm);
  silver+=mix(vec3(.306,.422,.683),vec3(1.003,.396,.102),realm)*facing;
  vec3 C=silver*(.76+edge/weight*.63)+tone*(.169+base/weight*1.58);
  if(puff)C=tone*(.431+.946*edge/weight)+silver*.712;
  gl_FragColor=vec4(C,1.-exp(-optical));
 }
`

export function exhaust(shared){
 const r=random(206),size=48,data=new Uint8Array(size*size*size*4)
 for(let i=0;i<data.length;i++)data[i]=r()*256
 const noise=new T.Data3DTexture(data,size,size,size)
 noise.wrapS=noise.wrapT=noise.wrapR=T.RepeatWrapping
 noise.minFilter=noise.magFilter=T.LinearFilter
 noise.needsUpdate=true
 const max=88
 const geo=new T.BoxGeometry()
 const extra=new T.InstancedBufferAttribute(new Float32Array(4*max),4)
 geo.setAttribute('nozzle',extra)
 const jets=new T.InstancedBufferAttribute(new Float32Array(2*max),2)
 geo.setAttribute('jet',jets)
 const texel=new T.Vector2()
 const layer=new T.InstancedMesh(geo,new T.ShaderMaterial({
  vertexShader:vert,fragmentShader:frag,uniforms:{...shared,texel:{value:texel},turbulence:{value:noise}},
  side:T.BackSide,transparent:true,depthWrite:false,depthTest:false,
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor
 }),max)
 layer.name='Condensation · integrated'
 layer.frustumCulled=false
 const entries=[],m=new T.Matrix4(),tone=new T.Color()
 return (renderer,camera,field,target,departing,pulse,soft)=>{
  if(!departing&&!field.outlets?.length&&!field.breath?.length)return
  const e=camera.matrixWorld.elements,aspect=camera.aspect*Math.tan(camera.fov*Math.PI/360)
  entries.length=0
  for(const layer of departing?[departing,field]:[field])for(const vents of [layer.outlets,layer.breath])for(const vent of vents??[]){
   const x=vent.p.x-e[12],y=vent.p.y+vent.h*.396-e[13],z=vent.p.z-e[14]
   const length=x*x+y*y+z*z
   if(length>vent.range*vent.range)continue
   const axial=-e[8]*x-e[9]*y-e[10]*z
   if(axial< -vent.h||Math.abs(e[0]*x+e[1]*y+e[2]*z)>aspect*axial+vent.h*.91)continue
   if(Math.abs(e[4]*x+e[5]*y+e[6]*z)>aspect*axial/camera.aspect+vent.h)continue
   const front=departing?reachAt(pulse,vent.p.x,vent.p.y,vent.p.z,soft):1
   vent.opacity=layer===field?front:1-front
   if(vent.opacity<.001)continue
   vent.dist=Math.sqrt(length)
   entries.push(vent)
  }
  if(!entries.length)return
  entries.sort((a,b)=>a.dist-b.dist)
  layer.count=Math.min(max,entries.length)
  for(let i=0;i<layer.count;i++){
   const v=entries[layer.count-i-1],H=v.h
   const cut=1.-T.MathUtils.smoothstep(v.dist,.69*v.range,v.range)
   const jet=v.jet
   jets.setXY(i,jet?.x||0,jet?.z||0)
   m.makeScale(H*.921+v.radius*3+Math.abs(jet?.x||0),H,H*.755+v.radius*3+Math.abs(jet?.z||0))
   m.setPosition(v.p.x,v.p.y+H*.5-.02,v.p.z)
   layer.setMatrixAt(i,m)
   layer.setColorAt(i,tone.set(v.c))
   extra.setXYZW(i,v.radius,cut*v.density*v.opacity,v.speed,v.growth)
  }
  jets.needsUpdate=extra.needsUpdate=layer.instanceMatrix.needsUpdate=layer.instanceColor.needsUpdate=true
  texel.set(1/target.width,1/target.height)
  const prev=renderer.autoClear
  renderer.autoClear=false;renderer.render(layer,camera);renderer.autoClear=prev
 }
}
