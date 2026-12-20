import * as T from 'three'
import {Kit} from '../world/kit.js'
import {specularGLSL} from './reflections.js'
import {GLASS} from '../adventure/globe.js'

// A single indexed casting per independently moving part. The fine brass
// beads, milled rail and glazing bars sit below the street light grid.
export function casting(draw){
 const k=new Kit()
 draw(k)
 let count=0,tris=0
 for(const [g,b]of k.batches){
  const n=b.styles.length>>2
  count+=n*g.attributes.position.count
  tris+=n*(g.index?.count??g.attributes.position.count)
 }
 const xyz=new Float32Array(count*3),normal=new Float32Array(count*3),tint=new Float32Array(count*3)
 const stamp=new Float32Array(count*4)
 const faces=count>=65536?new Uint32Array(tris):new Uint16Array(tris)
 const p=new T.Vector3(),m=new T.Matrix4(),n=new T.Matrix3()
 let head=0,tail=0
 for(const [g,b] of k.batches){
  const a=g.attributes
  for(let j=0;j<b.styles.length/4;j++){
   m.fromArray(b.matrices,j*16)
   n.getNormalMatrix(m)
   for(let i=0;i<(g.index?.count??a.position.count);i++)faces[tail++]=head+(g.index?g.index.array[i]:i)
   for(let i=0;i<a.position.count;i++){
    p.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(xyz,head*3)
    p.fromBufferAttribute(a.normal,i).applyNormalMatrix(n).toArray(normal,head*3)
    for(let c=0;c<3;c++)tint[head*3+c]=b.tints[j*3+c]
    for(let c=0;c<4;c++)stamp[head*4+c]=b.styles[j*4+c]
    head++
   }
  }
 }
 const mesh=new T.BufferGeometry()
 mesh.setIndex(new T.BufferAttribute(faces,1))
 const attach=(key,array,size=3)=>mesh.setAttribute(key,new T.BufferAttribute(array,size))
 attach('position',xyz);attach('normal',normal);attach('enamel',tint);attach('finish',stamp,4)
 mesh.computeBoundingSphere()
 return mesh
}

// Fermat's principle at a spherical interface. In the plane through the
// observer, centre and object, find the surface point where tangential
// components of the incoming and outgoing wave vectors match. Keep the
// original depth plane so that neighbours occlude in the right order.
const bend=`
 vec3 apparent(vec3 P){
  vec3 toViewer=cameraPosition-centre;
  float d=length(toViewer);
  if(d<.245||d>4.)return P;
  vec3 axis=toViewer/d;
  vec3 rel=P-centre;
  float z=dot(rel,axis);
  vec3 up=rel-z*axis;
  float r=max(.000001,length(up)),R=.219;
  float limit=acos(R/d);
  float theta=clamp(atan(r,max(.0001,d-z))*(d/R-1.)*1.17,.0,limit);
  for(int j=0;j<5;j++){
   float s=sin(theta),c=cos(theta);
   float axial=z*c+r*s;
   float i=z*s-r*c,o=d*s;
   float a=inversesqrt(max(.000037,R*R+z*z+r*r-2.*R*axial));
   float b=inversesqrt(max(.0001,R*R+d*d-2.*R*d*c));
   float F=1.19*i*a+o*b;
   float gradient=1.19*a*(axial-R*i*i*a*a)+b*(d*c-R*o*o*b*b);
   theta=clamp(theta-clamp(F/max(.358,gradient),-.227,.227),0.,limit);
  }
  float rho=(d-z)*sin(theta)*R/(d-R*cos(theta));
  vec3 shift=(rho/r-1.)*up*(1.-smoothstep(2.,4.,d));
  // The glass terminates at the bezel. Points in the bed are viewed
  // through the flatter bottom, where the radial magnification vanishes.
  return P+shift*smoothstep(-.109,-.091,rel.y)*(1.-smoothstep(.194,.216,length(rel)));
 }
`
const vertexShader=`
 uniform vec3 centre;
 uniform float elapsed,turning;
 attribute vec3 enamel;
 attribute vec4 finish;
 varying vec3 objectP,P,N,base;
 varying vec4 finishInfo;
 ${bend}
 void main(){
  vec3 pos=position;
  #ifdef FLAKES
   vec3 a=position;
   vec3 seed=normal;
   float t=elapsed;
   float volume=max(.0,min(1.,turning));
   float r=seed.x;
   float top=sqrt(max(.0,.203*.203-r*r));
   float phase=seed.z;
   float period=top+.097;
   float y=mod(phase*period-t*(.063+.056*phase),period)-.097;
   float spin=seed.y+t*(.294+.231*phase)+.3*sin(phase*33.+t);
   vec3 anchor=vec3(cos(spin)*r,y,sin(spin)*r);
   vec2 spinY=vec2(cos(spin*4.),sin(spin*4.));
   a.xy=mat2(spinY.x,spinY.y,-spinY.y,spinY.x)*a.xy;
   pos=anchor+a*volume*smoothstep(-.097,-.064,y)*smoothstep(.0,.028,top-y);
  #endif
  P=(modelMatrix*vec4(pos,1.)).xyz;
  objectP=pos;
  N=mat3(modelMatrix)*normal;
  base=enamel;finishInfo=finish;
  vec3 target=P;
  #ifdef IN_GLASS
   target=apparent(P);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(target,1.);
 }
`
const metal=`
 precision highp sampler2DArray;
 uniform sampler2DArray uColor,uNormal;
 uniform sampler2D tabletop;
 uniform mat4 lampProject;
 uniform float fault,elapsed,turning,train;
 uniform vec3 centre,tableKey;
 varying vec3 objectP,P,N,base;
 varying vec4 finishInfo;
 ${specularGLSL}
 float shadow(vec3 point,vec3 n){
  vec3 q=(lampProject*vec4(point+n*.00079,1.)).xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.5)return 1.;
  float amount=.0;
  vec2 stepDir=vec2(.315,.95);
  for(int j=0;j<14;j++){
   vec2 t=stepDir*sqrt((float(j)+.23)/14.);
   float z=texture(tabletop,q.xy+t*.0029).r;
   amount+=smoothstep(-.00037,.00102,z-q.z+.000451);
   stepDir=mat2(-.737369,.675490,-.675490,-.737369)*stepDir;
  }
  return amount/14.;
 }
 float noiseAt(vec3 p){
  p=fract(p*vec3(.11369,.13787,.19849));
  p+=dot(p,p.yzx+17.21);return fract((p.x+p.z)*p.y);
 }
 vec3 practical(vec3 n,vec3 eye,vec3 source,vec3 tint,vec3 albedo,float rough,float metal){
  vec3 h=normalize(eye+source);
  float facing=max(dot(n,source),.0);
  float cosine=max(dot(n,h),.0);
  float w=rough*rough;
  float lobe=w/(1.0003+(w-1.)*cosine*cosine);
  float fresnel=pow(1.-max(.0,dot(h,eye)),5.);
  vec3 f=mix(vec3(.041),mix(albedo,vec3(.935),.16),metal);
  vec3 spec=mix(f,vec3(1.),fresnel)*lobe*lobe*(.163/w);
  return tint*facing*(albedo*(1.-metal*.66)*.31+spec);
 }
 void main(){
  float index=finishInfo.x;
  bool brass=index< -3.5&&index> -4.5;
  bool painted=index< -4.5;
  bool velvet=index< -1.5&&index> -3.5;
  vec3 n=normalize(N),eye=normalize(cameraPosition-P);
  vec3 p=P-centre;
  vec3 color=base;
  float rough=clamp(1.-finishInfo.z,.064,.841);
  float metal=brass?.91:index==8.?.461:.038;
  vec3 absN=abs(n);
  vec2 surface=absN.y>.72?objectP.xz:absN.z>absN.x?objectP.xy:objectP.zy;
  vec3 uv=vec3(surface*finishInfo.y,max(index,0.));
  if(brass)uv.z=8.;
  if(velvet||painted)uv.z=3.;
  vec3 grains=texture(uColor,uv).rgb;
  vec3 tex=texture(uNormal,uv).rgb;
  vec3 t=normalize(cross(n,absN.y>.72?vec3(1.,0.,0.):vec3(0.,1.,0.)));
  float flake=noiseAt(floor(objectP*7287.))-.5;
  float fine=1.-smoothstep(.000104,.000983,length(fwidth(objectP)));
  float gap=length(p.xz);
  float turn=sin(p.y*25300.+.12*flake)*(1.-smoothstep(.000034,.000298,fwidth(p.y)));
  if(brass){
   color*=.813+.476*grains.r+fine*(.197*flake+.126*turn);
   rough+=.089*(1.-grains.g)+.047*turn*fine;
  }else if(painted){
   // Lacquer wears at the high spots. Small breaks expose the warmer
   // wood under the paint and leave a glossier ring along each chip.
   float pattern=texture(uColor,vec3(surface*133.1,8.)).r;
   float patina=texture(uNormal,vec3(surface*71.9,3.)).b;
   float chip=smoothstep(.37,.64,pattern)*smoothstep(.14,.33,1.-patina);
   float thin=.87+.633*grains.g+.161*flake*fine;
   color=mix(color*thin,vec3(.351,.206,.113),chip*.712);
   float gouge=sin(3432.*surface.y+67.*sin(surface.x*131.)+4.*grains.r);
   rough=clamp(rough+(.279-grains.r)*.279+chip*.231+fine*.053*gouge,.107,.912);
   metal=.166;
  }else if(velvet){
   vec2 tartan=abs(fract(surface*8.+.5)-.5);
   if(index> -2.5){
    color*=.381+.309*smoothstep(.066,.076,tartan.x)+.31*smoothstep(.055,.063,tartan.y);
    color=mix(color,vec3(.73,.39,.13),.603*(1.-smoothstep(.002,.011,min(abs(tartan.x-.171),abs(tartan.y-.181)))));
   }
   color*=1.+fine*.44*flake;
  }else if(index>-.5)color*=mix(vec3(.71),grains*1.836,.742);
  if(index>-.5||brass||velvet||painted){
   vec2 relief=(tex.xy-.502)*(brass?.183:painted?.187:.359);
   n=normalize(n+t*relief.x+cross(n,t)*(relief.y+fine*((brass?.024:.053)*flake)));
  }
  rough=clamp(rough,.077,.933);
  float rim=pow(1.-max(.0,dot(n,eye)),4.);
  vec3 back=localSpecular(P,reflect(-eye,n),rough);
  vec3 key=mix(vec3(4.1,2.68,1.357),vec3(2.,3.226,4.417),fault);
  vec3 strip=mix(vec3(4.6,1.833,.447),vec3(5.18,.57,.169),fault);
  float lit=shadow(P,n);
  float bounce=clamp((p.y+.293)*1.98,.0,1.);
  vec3 hue=mix(vec3(.164,.134,.131),vec3(.086,.147,.253),fault);
  vec3 light=color*hue*(.73+.661*bounce);
  light+=practical(n,eye,normalize(tableKey),key*(.083+.917*lit),color,rough,metal);
  light+=practical(n,eye,normalize(vec3(.76,.212,-.54)),strip,color,rough,metal)*(.356+.716*bounce);
  light+=practical(n,eye,normalize(vec3(.61,.182,.691)),vec3(.161,.437,.853),color,rough,metal);
  light+=back*uProbeWeight*(rim*.479+.71*metal+.051)*(.976-.62*rough);
  if(velvet)light+=vec3(.393,.074,.032)*rim;
  float wave=.717+.223*turning+.088*sin(elapsed*3.+P.z*24.);
  light+=color*finishInfo.w*wave;
  #ifdef IN_GLASS
   // Blue scattering from the snow bed and warm return from the town.
   light+=color*(vec3(.127,.136,.167)+vec3(.431,.139,.033)*turning*(1.-smoothstep(.021,.114,gap)));
   vec3 carriage=vec3(.141*sin(train),-.067,.141*cos(train));
   float radial=atan(p.x,p.z)-train+.207;
   float bed=1.-smoothstep(-.096,-.0918,p.y);
   float chassis=smoothstep(.613,.749,cos(radial))*(1.-smoothstep(.014,.026,abs(gap-.141)));
   light*=1.-bed*chassis*.78;
   float spill=1.-smoothstep(.011,.037,length(p-carriage));
   vec3 up=normalize(vec3(.44,.86,.16));
   vec3 filament=vec3(1.,.473,.142)*spill;
   light+=filament*color*(.26+.426*max(.0,dot(n,up)));
   light+=filament*.223*pow(max(.0,dot(n,normalize(eye+up))),47.);
   light*=mix(vec3(1.),vec3(.284,.648,.878),fault*.751);
  #else
   // Contact beneath the spun foot of the globe.
   if(p.y<-.314)light*=.417+.583*smoothstep(.164,.236,gap);
  #endif
  gl_FragColor=vec4(light,1.);
 }
`
const bowl=`
 varying vec3 P,N;
 uniform vec3 centre,tableKey;
 uniform float fault;
 uniform highp sampler2DArray uNormal;
 ${specularGLSL}
 void main(){
  vec3 E=normalize(cameraPosition-P);
  vec3 n=normalize(N);
  vec2 uv=vec2(atan(n.z,n.x)*.31831,n.y);
  vec3 dirt=texture(uNormal,vec3(uv*2.17,8.)).rgb;
  n=normalize(n+(dirt-.5)*vec3(.026,.027,.0));
  float f=clamp(dot(E,n),.0,1.);
  float rim=.047+.851*pow(1.-f,4.41);
  vec3 R=reflect(-E,n);
  vec3 town=localSpecular(P,R,.041);
  vec3 lamp=normalize(tableKey);
  vec3 orange=normalize(vec3(.731,.287,-.611));
  float key=max(.0,dot(R,lamp));
  float wide=max(.0,dot(R,orange));
  vec3 warm=mix(vec3(1.,.615,.269),vec3(.31,.81,1.),fault);
  vec3 shine=warm*(3.138*pow(key,1047.)+.296*pow(key,45.));
  shine+=vec3(1.,.23,.048)*(4.71*pow(wide,591.)+.317*pow(wide,17.));
  shine+=vec3(.414,.563,.789)*pow(1.-abs(dot(R,normalize(vec3(-.396,.211,.913)))),17.)*.096;
  float band=exp(-2165.*(f-.189)*(f-.189));
  vec3 tint=vec3(.166,.273,.327)*(.046+.317*band+.371*rim);
  float cover=clamp(rim+.076*band,.0,1.);
  gl_FragColor=vec4(tint+shine+(.084+.716*rim)*town*uProbeWeight,cover);
 }
`

export function miniature(field,w,small){
 const size=small?512:1024
 const lamp=new T.OrthographicCamera(-.413,.413,.413,-.413,.071,2.41)
 const target=new T.WebGLRenderTarget(size,size)
 const depth=target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
 depth.minFilter=depth.magFilter=T.NearestFilter
 const centre=new T.Vector3(GLASS.x,GLASS.y,GLASS.z)
 const key=new T.Vector3(-.653,.77,.556).normalize()
 const clip=new T.Matrix4()
 const stage=new T.Scene(),casters=[]
 const shade=new T.MeshDepthMaterial({colorWrite:false})
 const pivot=centre.clone().add(new T.Vector3(0,-.148,0))
 lamp.position.copy(pivot).addScaledVector(key,1.231)
 lamp.lookAt(pivot);lamp.updateMatrixWorld()
 clip.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse)
 const u={...field.uniforms,centre:{value:centre},tableKey:{value:key},lampProject:{value:clip},tabletop:{value:depth},train:{value:0},elapsed:{value:0},fault:{value:w},turning:{value:0}}
 const mat=(name,defines={},fragmentShader=metal,extra={})=>new T.ShaderMaterial({name,vertexShader,fragmentShader,defines,uniforms:u,...extra})
 const outside=mat('Spun brass'),inside=mat('Painted tin',{IN_GLASS:1})
 const water=mat('Blown glass',{},bowl,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 const dust=mat('Glitter',{IN_GLASS:1,FLAKES:1},`
  varying vec3 P;
  void main(){
   vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
   float bounce=abs(dot(normal,normalize(vec3(.621,.72,-.461))));
   gl_FragColor=vec4(vec3(2.51,2.092,1.412)*(.173+bounce*bounce),1.);
  }`)
 const part=(root,geo,title,material,opaque=true)=>{
  const m=new T.Mesh(geo,material)
  m.layers.set(1);m.name=title
  root.add(m)
  if(opaque){
   const shadow=new T.Mesh(geo,shade)
   shadow.matrixAutoUpdate=false
   stage.add(shadow)
   casters.push({m,shadow})
  }
  return m
 }
 function illuminate(r){
  const old=r.getRenderTarget()
  for(const {m,shadow}of casters){
   shadow.matrix.copy(m.matrixWorld)
   shadow.matrixWorldNeedsUpdate=true
   shadow.visible=m.visible
  }
  r.setRenderTarget(target)
  r.render(stage,lamp)
  r.setRenderTarget(old)
 }
 return {part,illuminate,u,inside,outside,dust,water}
}
