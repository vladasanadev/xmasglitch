import * as T from 'three'
import {specularGLSL} from '../render/reflections.js'
import {DRY} from '../render/mirror.js'

const pane=new T.BoxGeometry()
const windowMat=new WeakMap()
const vertexShader=`
 varying vec3 P,N;
 varying float car;
 varying vec2 v,d;
 void main(){
  mat4 m=modelMatrix*instanceMatrix;
  P=(m*vec4(position,1.)).xyz;
  N=normalize(mat3(m)*normal);
  v=uv;car=instanceColor.x;
  d=vec2(length(m[0].xyz),length(m[1].xyz));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`
const fragmentShader=specularGLSL+`
 precision highp sampler2DArray;
 varying vec3 P,N;
 varying vec2 v,d;
 varying float car;
 uniform float uTime,uRealm;
 uniform sampler2DArray uColor,uNormal;
 uniform vec4 uLights[12];
 uniform vec3 uFlux[12];
 float grain(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.163,.137,.103));
  q+=dot(q,q.zxy+33.33);
  return fract((q.x+q.z)*q.y);
 }
 vec2 water(vec2 p){
  vec2 cell=floor(p);
  vec2 q=fract(p)-.5;
  float r=grain(cell);
  q+=vec2(.54*(r-.5),.57*(grain(cell+1.)-.5));
  q.x+=.15*q.y*q.y;
  float radius=length(q*vec2(1.,.77));
  return q*(1.-smoothstep(.012,.131+.083*r,radius))*step(.43,r);
 }
 void main(){
  vec2 p=(v-.5)*d;
  vec3 x=normalize(N),e=normalize(cameraPosition-P);
  vec3 t=cross(x,vec3(.0,1.,.0));
  vec2 trim=min(v,1.-v)*d;
  float dist=distance(cameraPosition,P);
  float dew=(1.-smoothstep(.0,.133,min(trim.x,trim.y)));
  vec2 mark=P.xy*vec2(.243,.364)+P.zy*.266;
  vec2 smear=texture(uNormal,vec3(mark,4.)).xy-.5;
  float salt=texture(uColor,vec3(mark*1.73,6.)).r;
  float runs=texture(uColor,vec3(p*vec2(2.65,.163),0.)).r;
  vec2 beads=vec2(0.);
  if(dist<12.){
   float streak=uTime*uRealm*.027;
   vec2 rain=water((p+vec2(2.,streak))*17.57)+water((p+vec2(-.32,streak*1.413))*45.);
   beads=rain*(.3+.62*uRealm)*(1.-smoothstep(3.,12.,dist));
  }
  float ice=0.;
  float fogging=0.;
  if(abs(car)>.5&&dist<23.&&abs(x.y)<.82){
   // Ice feathers around each gasket. The two wipers pivot upwards
   // from the centre divider and leave an interrupted arc of residue.
   float span=1.-smoothstep(13.,23.,dist);
   vec2 q=p*vec2(sign(car),1.)+d*.5;
   float waterline=length(q-vec2(.062,.057));
   float arc=1.-smoothstep(.556,.588,waterline);
   float edge=min(trim.x,trim.y);
   float ridge=sin(waterline*964.)*(1.-smoothstep(.001,.004,fwidth(waterline)));
   float fan=smoothstep(.025,.037,q.y-.111*q.x)*smoothstep(.036,.068,q.x);
   float clear=abs(car)<1.5?arc*fan:0.;
   vec3 crystals=texture(uNormal,vec3(mark*11.12,0.)).rgb;
   float clumps=texture(uColor,vec3(mark*4.41+smear*.41,0.)).g;
   float flakes=texture(uColor,vec3(mark*16.617,5.)).r;
   float white=clamp(.17+clumps*.64+flakes*.93+.31*runs,.0,.956);
   float bank=max(.0,1.-smoothstep(.014,.136,edge-.046*(white-.573)));
   float film=.816-.816*clear;
   fogging=span*(.23*film+.069*bank+.07*ridge*clear);
   ice=span*(film*.26+.616*bank*bank)*(1.47*white+.074)*(1.-.748*clear)*(1.-uRealm);
   ice=min(ice,.89);
   smear+=(crystals.xy-.5)*ice*.744;
   beads*=1.-.911*clear;
  }
  vec2 warp=smear*.436+beads+vec2(.001,.004)*runs;
  vec3 n=normalize(x+warp.x*t+vec3(.0,warp.y,.0));
  vec3 ray=reflect(-e,n);
  float f=pow(1.-clamp(dot(n,e),.0,1.),4.);
  vec3 surface=localSpecular(P,ray,.081+salt*.27+.26*dew);
  vec3 film=mix(vec3(.051,.089,.145),vec3(.018,.047,.072),uRealm);
  surface=mix(film,surface,uProbeWeight);
  float frost=(.62+2.21*salt)*dew*(1.-uRealm)*.315;
  vec3 gloss=vec3(.0);
  for(int j=0;j<12;j++){
   vec3 l=uLights[j].xyz-P;
   float sq=dot(l,l);
   float a=clamp(1.-sq*uLights[j].w,.0,1.);
   float hit=clamp(dot(ray,normalize(l)),.0,1.);
   gloss+=uFlux[j]*a*a*pow(hit,122.)/(.914+sq);
  }
  vec3 result=mix(surface*.71+gloss,vec3(.269,.311,.373),min(.73,frost));
  result+=film*(runs+.21)+vec3(.094,.12,.09)*salt;
  if(abs(car)>.5){
   vec3 frozen=vec3(.38,.426,.447)*(.491+salt*.533)+.289*gloss;
   result=mix(result,frozen,ice);
   result+=vec3(.117,.128,.137)*fogging;
   result+=gloss*ice*.362;
  }
  float transparency=ice+fogging+.126+.322*f+frost+length(beads)*1.74;
  gl_FragColor=vec4(result,clamp(transparency,.103,.78));
 }`
export function flushWindows(k){
 if(!k.windows.length)return
 let mat=windowMat.get(k.field)
 if(!mat){
  mat=new T.ShaderMaterial({name:'Crown glass',transparent:true,depthWrite:false,
   uniforms:k.field.uniforms,vertexShader,fragmentShader})
  windowMat.set(k.field,mat)
 }
 const mesh=new T.InstancedMesh(pane,mat,k.windows.length)
 const c=new T.Color()
 k.windows.forEach(({m,glass},j)=>{
  mesh.setMatrixAt(j,m)
  mesh.setColorAt(j,c.setRGB(glass,0,0))
 })
 mesh.computeBoundingSphere()
 mesh.userData.rigid=true;mesh.renderOrder=4
 k.parent.add(mesh)
 k.windows.length=0
}
