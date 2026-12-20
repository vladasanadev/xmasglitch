import * as T from 'three'
import {random,TAU} from '../adventure/math.js'
import {DRY} from './mirror.js'
import {pulseGLSL} from './pulse.js'
import {focusLayer} from './fringe.js'
import {landing} from './downpour.js'
import {volumeGLSL} from './regions.js'

// Light from the same moving emitters, projector, patrol searchlights and
// volumetric probes as the street. All particles exist in world space.
const weather=volumeGLSL+pulseGLSL+`
 const float TAU=6.28318530718;
 uniform vec3 center,craft,eyes[2],aim[2];
 uniform vec4 projector,axis,runner;
 uniform float now,world,resolution;
 uniform vec4 uLights[12];
 uniform vec3 uFlux[12];
 uniform vec2 dash,optic,mail;
 uniform vec3 dolly;
 uniform float soft;
 attribute vec3 orbit;
 varying vec3 radiance;
 varying float alpha;
 mat2 spin(float a){
  vec2 c=vec2(cos(a),sin(a));return mat2(c.x,c.y,-c.y,c.x);
 }
 vec3 parallax(vec3 p,float scale){
  vec3 d=p-craft;
  float wash=(1.-smoothstep(1.16,3.49,length(d.xz)))*(1.-smoothstep(-.73,.125,d.y));
  vec2 lateral=d.xz+.343*vec2(-d.z,d.x);
  return vec3(lateral.x,0.,lateral.y)*scale*wash;
 }
 vec3 exposure(vec3 p,float r,float seed,vec3 normalW){
  vec4 probe=indirectAt(p);
  float amount=.244+.756*smoothstep(.06,.763,probe.a);
  vec3 ice=vec3(.511,.731,1.024)*amount;
  vec3 light=probe.rgb*.419;
  #ifndef IMPACT
   for(int j=0;j<8;j++){
    vec3 d=uLights[j].xyz-p;
    float d2=dot(d,d);
    float edge=max(0.,1.-d2*uLights[j].w);
    light+=uFlux[j]*edge*edge/(1.46+d2);
   }
  #endif
  vec3 L=normalize(vec3(.43,.81,-.63));
  vec3 eye=normalize(center-p);
  float cosine=abs(dot(normalW,L));
  float spark=pow(abs(dot(normalW,normalize(L+eye))),9.);
  float bright=pow(.5+.5*sin(now*2.71+p.y+.81*p.z),3.);
  vec3 scatter=ice*(.437+.57*r+.34*bright)+light*1.257;
  scatter*=.726+.314*cosine+1.24*spark;
  if(world>.5){
   vec3 spectrum=mix(vec3(.136,.448,.731),vec3(1.17,.236,.081),step(.837,seed));
   scatter=light*.856+spectrum*(.36+.63*bright+spark*.616);
   for(int j=0;j<2;j++){
    vec3 path=p-eyes[j];
    float along=dot(path,aim[j]);
    float radius=.11+.141*max(.0,along);
    float q=length(path-aim[j]*along);
    float shaft=smoothstep(.0,.12,along)*(1.-smoothstep(6.9,11.1,along))*(1.-smoothstep(.61,1.471,q/radius));
    scatter+=shaft*vec3(2.84,5.013,7.91);
   }
  }
  vec3 q=p-projector.xyz;
  float along=dot(q,axis.xyz);
  if(along>.0&&along<projector.w){
   float radius=.131+axis.w*along;
   vec3 rel=q-axis.xyz*along;
   float silver=(1.-smoothstep(.24,1.11,length(rel)/radius))*(1.-smoothstep(.79,1.,along/projector.w));
   scatter+=mix(vec3(5.13,3.84,1.937),vec3(6.714,1.36,.263),world)*silver;
  }
  return min(scatter,vec3(9.));
 }
 float shelter(vec3 p){
  float x=abs(p.x);
  if(x>12.&&x<26.&&p.y<5.7&&((p.x<0.&&p.z>-12.&&p.z<0.)||
   (p.x>0.&&((p.z>-11.&&p.z<1.)||(p.z>5.&&p.z<17.)))))return 0.;
  if(x<11.65&&p.z< -208.&&p.z> -274.&&p.y<12.)return mix(.047,.88,1.-smoothstep(.28,3.96,x));
  if(x<12.&&p.z< -274.&&p.z> -300.)return 0.;
  if(x<3.291&&p.z< -24.&&p.z> -29.4&&p.y<6.34)return 0.;
  return 1.;
 }
 // Airborne packets drift around the coat and are drawn into its wake.
 vec3 billow(vec3 p,float seed,float r){
  vec3 nearP=p-runner.xyz;
  float h=abs(nearP.y-.965);
  vec2 v=dash/max(.123,length(dash));
  float tail=clamp(-dot(v,nearP.xz),0.,3.64);
  vec2 offset=nearP.xz+v*tail;
  float range=length(offset);
  float b=(1.-smoothstep(.17,1.38+tail*.251,range))*(1.-smoothstep(.6,1.363,h));
  vec2 side=vec2(v.y,-v.x);
  vec2 curl=side*sin(4.*tail+r*17.+seed*3.1+now*1.26)*.497;
  vec2 sway=(v*.287+curl)*clamp(runner.w*.32,0.,1.);
  vec2 deflect=nearP.xz*.483*(1.-smoothstep(.0,.663,tail));
  return vec3(sway.x+deflect.x,h*.17+tail*.212,sway.y+deflect.y)*b;
 }
`
const freefall=`
 float flight(float seed,float r,out vec3 p,out vec3 velocity,out float width){
  #ifdef NEAR_LENS
   vec3 span=vec3(9.7,5.8,10.1);
  #elif defined(CRYSTAL)
   vec3 span=vec3(12.,8.,13.);
  #else
   vec3 span=vec3(29.,15.,43.);
  #endif
  vec3 start=(orbit-.5)*span;
  p.z=mod(start.z-center.z+.5*span.z,span.z)-.5*span.z+center.z;
  float speed=.551+r*.614+seed*.383;
  float phase=now*.782+r*24.+p.z*.478;
  float drift=sin(phase)*.379+.142*sin(seed*12.+now*1.536);
  float gust=.63*sin(p.z*.317+now*.736)+.472*cos(now*.197-start.y);
  float wind=.26;
  float flow=-.574;
  if(world>.5){
   // The fault reverses the lightest drops in narrow bands of updraft.
   wind=1.149;
   flow=seed>.734?3.751+sin(start.z*3.): -6.363;
   drift*=.213;
  }
  p.x=mod(start.x+span.x*.5-center.x+now*wind+gust+drift,span.x)-span.x*.5+center.x;
  float floorY=center.y-.367*span.y;
  p.y=mod(start.y-floorY+now*flow*speed,span.y)+floorY;
  velocity=vec3(wind+.311*cos(phase)+.463*cos(p.z*.317+now*.736)-.093*sin(now*.197-start.y),flow*speed,.064);
  if(world>.5){
   p+=parallax(p,.31+.074*sin((p.y-craft.y)*6.13+now*4.));
   velocity+=parallax(p,3.67);
  }else p+=billow(p,seed,r);
  vec3 edge=abs((p-center)/span);
  float boundary=(1.-smoothstep(.441,.498,max(edge.x,edge.z)))*smoothstep(.0,.84,p.y-floorY);
  #ifdef CRYSTAL
   width=.0052+.0103*r*r;
   boundary*=1.-smoothstep(4.2,6.6,length(p-center));
  #else
   width=world>.5?.0016+.0037*r*r:.0025+.011*r*r*r;
   #ifdef NEAR_LENS
    float howClose=length(center-p);
    width=world>.5?.0011+.0014*r*r:.0012+.0047*r*r*r;
    boundary*=smoothstep(.36,.967,howClose)*(1.-smoothstep(2.62,4.377,howClose));
   #endif
  #endif
  return boundary*shelter(p);
 }
`

const vertex=weather+landing+freefall+`
 varying vec3 section;
 void main(){
  float seed=fract(52.33*orbit.y+orbit.z*.59);
  float r=fract(abs(orbit.x*715.21+orbit.z*13.7+orbit.y*.831));
  vec3 p=vec3(0.),velocity=vec3(0.);
  float width=0.;
  #ifdef IMPACT
   float visible=crown(orbit,now,p,velocity,width);
  #else
   float visible=flight(seed,r,p,velocity,width);
  #endif
  gl_Position=vec4(2.,2.,2.,1.);
  section=vec3(0.);alpha=0.;radiance=vec3(.0);
  if(visible<.001)return;
  if(abs(p.z-mail.y)<.989&&abs(p.x-mail.x)<3.067&&p.y<(world>.5?4.38:3.14))return;
  float flash=.0;
  if(abs(uPulse.w)<.58){
   vec3 radial=p-uPulse.xyz;
   float place=length(radial);
   float wave=abs(uPulse.w)-arrival(place);
   float kick=smoothstep(-.042,.019,wave)*(1.-smoothstep(.028,.182,wave))*(1.-smoothstep(7.,23.,place));
   p+=radial/(.11+place)*kick*(.513+.492*r);
   velocity+=radial/(.12+place)*kick*4.57;
   flash=kick;
  }
  vec4 mv=viewMatrix*vec4(p,1.);
  float z=-mv.z;
  if(z<.28||z>30.||abs(mv.x*projectionMatrix[0][0])>z+.26||abs(mv.y*projectionMatrix[1][1])>z+.26)return;
  // Velocity defines a three-dimensional shutter interval. The minimum
  // footprint conserves coverage as a crystal falls below pixel size.
  float pixel=2.*z/(resolution*projectionMatrix[1][1]);
  float spread=max(width,pixel*.851);
  float cover=clamp(width/spread,.0,1.);
  float face=smoothstep(.481,1.329,z);
  // Near-camera rain has no depth writes. Broaden its cross section
  // and preserve projected area before the opaque lens gather. Reduce
  // direct glare in the shallow region in front of a portrait.
  if(optic.y>.0){
   float q=max(.0,optic.x/z-1.);
   float diameter=optic.y*pixel*min(1.21,q);
   float bound=sqrt(diameter*diameter+spread*spread);
   face*=spread/bound*mix(.071,1.,smoothstep(.025,.267,z-optic.x+.033));
   spread=bound;
  }
  vec3 shape=position.xyz,normalW;
  #ifdef CRYSTAL
   mat2 tilt=spin(seed*16.+now*(1.158+2.387*r));
   mat2 roll=spin(18.01*r-now*(1.731+seed));
   shape.xz=tilt*shape.xz;
   shape.yz=roll*shape.yz;
   shape.xy=tilt*shape.xy;
   normalW=normal;
   normalW.xz=tilt*normalW.xz;
   normalW.yz=roll*normalW.yz;
   normalW.xy=tilt*normalW.xy;
   shape*=spread*(1.+.413*(1.-face));
   alpha=.817*face*visible*cover;
  #else
   velocity-=dolly*(world>.5?.732:.977);
   vec3 down=normalize(velocity+vec3(.0,.001,.0));
   vec3 across=normalize(cross(down,vec3(.0,.0,1.)));
   vec3 third=cross(across,down);
   mat3 basis=mat3(across,down,third);
   normalW=basis*normal;
   float speed=length(velocity);
   float drag=min(.331,(.013+.012*seed)*speed)*(1.-.591*soft);
   if(world<.5)drag*=.335;
   #ifdef IMPACT
    drag*=.619;
   #else
    spread+=.006*(1.-face);
   #endif
   // Integrate an ellipsoid inside the shutter volume. The cross
   // section is evaluated in normalised particle space where even a
   // rain streak at a grazing angle has a circular cross-section.
   vec3 size=vec3(spread,spread+drag*.5,spread);
   float nearBlur=1.-smoothstep(1.27,5.71,z);
   size.xz+=nearBlur*mix(.004,.0018,world);
   vec3 localEye=normalize((p-cameraPosition)*basis/size);
   section=cross(position,localEye);
   float broaden=1.54+.41*nearBlur;
   shape=basis*(shape*size*broaden);
   alpha=visible*mix(.79,.377,world)*sqrt(cover)*face/(1.+nearBlur*1.21);
   #ifdef IMPACT
    alpha=visible*sqrt(cover)*face;
   #endif
  #endif
  alpha*=(1.-smoothstep(11.,27.,z))*(1.-.334*soft);
  radiance=exposure(p,r,seed,normalW)+flash*fractureColor(world)*2.561;
  #ifdef IMPACT
   radiance*=1.381;
  #endif
  gl_Position=projectionMatrix*(mv+viewMatrix*vec4(shape,.0));
 }
`
const fragment=`
 varying float alpha;
 varying vec3 radiance;
 varying vec3 section;
 void main(){
  float a=alpha;
  #ifndef CRYSTAL
   float r2=dot(section,section);
   // An octahedron of unit radius contains the sphere r² = 1/3.
   float chord=max(.0,1.-3.*r2);
   a*=sqrt(chord)*smoothstep(.0,.594,chord);
  #endif
  gl_FragColor=vec4(radiance,a);
 }
`
function grain(){
 const g=new T.BufferGeometry()
 const points=[1,0,0,0,0,-1,-1,0,0,0,0,1,0,1,0,0,-1,0]
 const tris=[]
 for(let i=0;i<4;i++){
  const n=(i+1)%4
  tris.push(i,n,4,n,i,5)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(points,3))
 g.setIndex(tris)
 return g
}
// Six ridged spines and twin offshoots. Each has a diamond-shaped section
// so even a flake tumbling edge-on has changing relief and a closed volume.
export function dendrite(){
 const vertices=[],index=[]
 function shaft(x,z,u,v,r,h){
  const a=vertices.length/3,b=Math.atan2(v-z,u-x)
  const s=Math.sin(b)*r,c=Math.cos(b)*r
  for(const [l,k]of [[x,z],[u,v]]){
   const m=l===u&&k===v?.467:1.
   vertices.push(l-s*m,.0,k+c*m,l,h*m,k,l+s*m,.0,k-c*m,l,-h*m,k)
  }
  for(let j=0;j<4;j++){
   const n=(j+1)%4
   index.push(a+j,a+j+4,a+n,a+n,a+j+4,a+n+4)
  }
  index.push(a,a+1,a+2,a,a+2,a+3,a+4,a+6,a+5,a+4,a+7,a+6)
 }
 for(let i=0;i<6;i++){
  const t=i*TAU/6,x=Math.cos(t),z=Math.sin(t)
  shaft(0,0,x,z,.145,.134)
  for(const s of [-1,1]){
   const a=t+s*TAU/6
   shaft(x*.481,z*.481,x*.481+.426*Math.cos(a),z*.481+.426*Math.sin(a),.098,.077)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
// Large raindrops and flurries close to the lens are rendered after
// the distant field. Each is a swept icosahedron with world velocity.
// Spread the same light over its shutter interval and defocus footprint.
const drops=weather+freefall+`
 varying vec3 facet;
 varying float footprint;
 void main(){
  float seed=fract(52.33*orbit.y+orbit.z*.59);
  float r=fract(abs(orbit.x*715.21+orbit.z*13.7+orbit.y*.831));
  vec3 p=vec3(0.),velocity=vec3(0.);
  float width=0.;
  float gate=flight(seed,r,p,velocity,width);
  alpha=0.;radiance=vec3(.0);facet=vec3(.0);footprint=0.;
  gl_Position=vec4(2.,2.,2.,1.);
  if(gate<.001||p.y<.015)return;
  if(abs(p.z-mail.y)<.989&&abs(p.x-mail.x)<3.067&&p.y<(world>.5?4.38:3.14))return;
  vec4 mv=viewMatrix*vec4(p,1.);
  float z=-mv.z;
  if(z<.27||abs(mv.x*projectionMatrix[0][0])>z+.16||abs(mv.y*projectionMatrix[1][1])>z+.16)return;
  float pixel=2.*z/(resolution*projectionMatrix[1][1]);
  float blur=max(.0,abs(1.-optic.x/z)-.017)*pixel*max(3.,optic.y)*.914;
  float spread=sqrt(width*width+blur*blur+pixel*pixel*.479);
  velocity-=dolly*.641;
  float fast=length(velocity);
  vec3 axis=normalize(velocity+vec3(.00131));
  vec3 side=normalize(cross(axis,vec3(0.,0.,1.)));
  mat3 orient=mat3(side,axis,cross(side,axis));
  float interval=(1.-.61*soft)*mix(.00472,.00852,world);
  float reach=.5*min(.147,interval*fast);
  vec3 grain=position*vec3(spread,spread+reach,spread);
  float cover=clamp(width*width/(spread*(spread+reach)),.0,1.);
  float mist=smoothstep(.0,.022,blur)*.39;
  alpha=min(.911,gate*sqrt(cover)*(.821-mist)*(1.-.6*soft));
  vec3 normalW=normalize(orient*normal);
  vec3 gleam=exposure(p,r,seed,normalW);
  float sparkle=.55+.45*pow(max(0.,sin(orbit.z*13.+now*3.104)),5.);
  radiance=gleam*mix(1.67,1.18,world)*sparkle;
  vec3 view=normalize(center-p);
  facet=orient*position;
  footprint=dot(facet,view);
  gl_Position=projectionMatrix*(mv+viewMatrix*vec4(orient*grain,0.));
 }`
const nearFragment=`
 uniform highp sampler2D nearDepth;
 varying vec3 radiance;
 varying float alpha;
 varying vec3 facet;
 varying float footprint;
 void main(){
  float z=texelFetch(nearDepth,ivec2(gl_FragCoord.xy),0).x;
  if(gl_FragCoord.z>z)discard;
  float edge=smoothstep(-.02,.687,footprint);
  gl_FragColor=vec4(radiance,alpha*(.16+.84*edge));
 }`

const uniform=value=>({value})
export function snow(compact){
 const rng=random(2903),root=new T.Group()
 const u=root.uniforms={
  mail:uniform(new T.Vector2(-174,0)),now:uniform(0),projector:uniform(new T.Vector4()),axis:uniform(new T.Vector4()),craft:uniform(new T.Vector3(0,0,-1400)),
  eyes:uniform([new T.Vector3(),new T.Vector3()]),aim:uniform([new T.Vector3(),new T.Vector3()]),center:uniform(new T.Vector3()),
  world:uniform(0),resolution:uniform(1),uIrradiance:uniform(null),uBaked:uniform(0),
  dolly:uniform(new T.Vector3()),uPulse:uniform(new T.Vector4()),soft:uniform(0),
  optic:uniform(new T.Vector2()),runner:uniform(new T.Vector4()),dash:uniform(new T.Vector2()),uLights:uniform([]),uFlux:uniform([])
 }
 function packet(name,g,defines,orbits){
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',g.attributes.position)
  geo.setAttribute('normal',g.attributes.normal)
  geo.setIndex(g.index)
  geo.setAttribute('orbit',new T.InstancedBufferAttribute(new Float32Array(orbits),3))
  geo.instanceCount=orbits.length/3
  const o=new T.Mesh(geo,new T.ShaderMaterial({name,transparent:true,depthWrite:false,defines,
   vertexShader:vertex,fragmentShader:fragment,uniforms:u}))
  o.name=name;o.frustumCulled=false;o.layers.set(DRY);o.renderOrder=51;root.add(o)
  return o
 }
 const arcs=n=>Array.from({length:n*3},()=>rng())
 const coarse=grain()
 const count=compact?10980:17422
 const grains=packet('Weather • distant',coarse,{},arcs(count))
 const flake=packet('Dendritic snow',dendrite(),{CRYSTAL:1},arcs(compact?228:536))
 const hits=[]
 for(let k of [0,1]){
  const side=k?14:8
  for(let a=-side;a<=side;a++)for(let b=-side;b<=side;b++){
   if(Math.hypot(a,b)>side+1)continue
   for(let j=0;j<(compact?3:6);j++)hits.push(a,b,k*.5+j/16)
  }
 }
 const hail=packet('Drizzle • last metre',coarse,{IMPACT:1},hits)
 const close=packet('Weather • focal plane',new T.IcosahedronGeometry(1),{NEAR_LENS:1},arcs(compact?1234:2144))
 close.layers.set(focusLayer)
 close.material.vertexShader=drops
 close.material.fragmentShader=nearFragment
 close.material.userData.weatherDepth=uniform(null)
 close.material.uniforms={...u,nearDepth:close.material.userData.weatherDepth}
 close.renderOrder=73
 const v=new T.Vector3()
 root.track=(camera,dt,soft)=>{
  u.soft.value=+soft
  if(dt>0){
   v.subVectors(camera.position,u.center.value).divideScalar(dt)
   if(v.lengthSq()>1024||soft)u.dolly.value.setScalar(0)
   else u.dolly.value.lerp(v,1.-Math.exp(-19.44*dt))
  }
  u.center.value.copy(camera.position)
  grains.geometry.instanceCount=soft?Math.floor(.62*count):count
 }
 root.bindWeather=(field,g,w)=>{
  flake.visible=!w&&!u.soft.value;hail.visible=!!w
  u.uPulse.value.copy(field.uniforms.uPulse.value)
  u.runner.value.set(g.x,g.y,g.z,g.speed)
  u.dash.value.set(g.vx,g.vz)
  if(g.tram)u.mail.value.set(g.tram.x,g.space.tram[w].z)
  for(const k of ['uIrradiance','uBaked','uLights','uFlux'])u[k].value=field.uniforms[k].value
 }
 return root
}
