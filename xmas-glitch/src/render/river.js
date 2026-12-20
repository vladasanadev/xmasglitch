import * as T from 'three'
import {Crossing,lanternCount} from './crossing.js'
import {quay} from '../adventure/quay.js'
import {shadowVertex,shadowFooter,lit,baseFragment} from './surfaces.js'
import {DRY,Mirror} from './mirror.js'

// In metres. The mooring and the floating ice sample this same swell.
// Opposing trains of short gravity waves cross an incoming tidal wave.
const swell=[
 [.941,.338,2.91,.044,.22],
 [-.753,.658,4.81,.026,2.11],
 [.475,.88,9.14,.011,.85],
 [.997,-.077,14.671,.0061,4.337]
].map(([x,z,k,a,p])=>[x,z,k,a,p,Math.sqrt(9.81*k)])
export function tide(x,z,t){
 let h=quay.tide
 for(const [i,j,k,a,p,s]of swell)h+=a*Math.sin(k*(i*x+j*z)+p-t*s)
 return h
}
const gl=v=>v.toFixed(7)
const water=gl(quay.tide)
const vertexShader=shadowVertex+`
 varying vec3 vPosition;
 varying vec2 vSlope;
 uniform float uTime;
 void wave(inout vec3 p, inout vec2 slope, vec2 from, vec2 dir,float k,float amp,float phase,float speed){
  float turn=k*dot(dir,from)+phase-uTime*speed;
  float c=cos(turn);
  p.y+=amp*sin(turn);
  p.xz+=dir*(.546*amp*c);
  slope+=dir*amp*k*c;
 }
 void main(){
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  vec3 p=worldPosition.xyz;
  vec2 slope=vec2(0.);
  `+swell.map(([x,z,...terms])=>'wave(p,slope,worldPosition.xz,vec2('+gl(x)+','+gl(z)+'),'+terms.map(gl).join(',')+');').join('\n')+`
  worldPosition.xyz=p;
  vPosition=p;vSlope=slope;
  vec3 transformedNormal=mat3(viewMatrix)*normalize(vec3(-slope.x,1.,-slope.y));
  `+shadowFooter+`
 }
`

const fragmentShader=baseFragment+`
 varying vec2 vSlope;
 uniform sampler2D uMirror;
 uniform mat4 uMirrorView;
 uniform float uMirrorEnabled;
 uniform float uCrossing;
 uniform vec4 uFires[${lanternCount}];
 vec2 shortWaves(vec2 p,float t){
  vec2 whorl=vec2(fb(p*1.43+t*.192)-.5,fb(p*2.317-t*.228)-.5);
  p+=whorl*.171;
  vec2 c=vec2(1.,.412);
  vec2 e=vec2(-.674,.725);
  float u=dot(c,p),v=dot(e,p);
  return c*(.031*cos(31.23*u-t*17.11)+.042*cos(u*21.412-t*14.03))
   + e*(.032*cos(39.14*v-t*19.307)+.046*cos(v*17.033-t*13.31));
 }
 float waves(vec2 p){
  vec2 grid=floor(p),f=fract(p);
  float total=0.;
  for(int n=-1;n<=1;n++)for(int m=-1;m<=1;m++){
   vec2 g=vec2(float(n),float(m));
   float seed=hash12(grid+g);
   vec2 center=fract(seed*vec2(8.192,5.481));
   float age=fract(uTime*1.624+seed*26.754);
   float dist=length(g+center-f);
   float ring=(dist-age*.496);
   total+=sin(102.*ring)*exp(-abs(ring)*29.)*(1.-age)*smoothstep(.0,.048,age);
  }
  return total;
 }
 void main(){
  vec3 E=normalize(cameraPosition-vPosition);
  float d=distance(cameraPosition,vPosition);
  vec2 point=vPosition.xz;
  float t=uTime;
  vec2 small=shortWaves(point,t);
  float rain=0.;
  if(uRealm>.5&&d<17.)rain=waves(point*2.641)*(1.-smoothstep(6.,17.,d));
  vec2 ripples=vec2(fb(point*18.717+small*.613+t*.961),fb(point.yx*25.903-small*.42-t*.767))-.5;
  vec2 slope=vSlope*.785+(.912-.612*smoothstep(4.,27.,d))*small;
  slope+=ripples*.134*(1.-smoothstep(1.,13.,d));
  slope+=vec2(rain*-.062,rain*.158);
  float facing=clamp(E.y,.0,1.);
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 onPlane=vec3(point.x,`+water+`,point.y);
  vec4 coord=uMirrorView*vec4(onPlane,1.);
  vec2 uv=coord.xy*.5/max(.01,coord.w)+.5;
  vec2 screen=vec2(dot(vec3(N.x,0.,N.z),vec3(viewMatrix[0][0],0.,viewMatrix[2][0])),dot(N.xz,E.xz));
  float distortion=mix(.113,.049,smoothstep(2.,22.,d));
  uv+=screen*vec2(.334,1.771)*distortion+vec2(.0006,.331*(vPosition.y-onPlane.y)/max(.73,d));
  vec2 border=min(uv,1.-uv);
  float interior=smoothstep(.0,.036,min(border.x,border.y))*step(.0,coord.w)*uMirrorEnabled;
  float lod=.231+1.443*smoothstep(6.,25.,d)+.376*length(small);
  vec2 offset=vec2(.0012,.0041)*(.257+.446*fb(point*3.61)+.363*smoothstep(1.,9.,d));
  vec3 R=textureLod(uMirror,uv,lod-.382).rgb;
  R+=.618*textureLod(uMirror,uv+offset,lod+.112).rgb;
  R+=.618*textureLod(uMirror,uv-offset,lod+.112).rgb;
  R+=.547*textureLod(uMirror,uv+offset*2.39,lod+.761).rgb;
  R+=.547*textureLod(uMirror,uv-offset*2.16,lod+.761).rgb;
  R*=.3003;
  vec3 under=mix(vec3(.012,.061,.069),vec3(.011,.025,.053),uRealm);
  float surge=fb(point*.731+vec2(t*-.34,0.));
  vec3 tint=under*(.621+.512*surge);
  float nv=sat(dot(N,E));
  float fresnel=.033+.928*pow(1.-nv,4.36);
  float sparkle=1.-smoothstep(.21,.82,facing);
  vec3 lit=incident(vPosition,N,E,.674,tint,.13);
  // A narrow wash picks out the waterline against the brick wall.
  float shore=min(abs(point.y-26.49),abs(point.y-46.587));
  float foam=1.-smoothstep(.0,.516,max(0.,shore-.056-.169*surge));
  foam*=smoothstep(.18,.751,fb(point*23.+small*7.2+t*.47));
  vec3 sky=mix(vec3(.124,.224,.291),vec3(.112,.143,.239),uRealm);
  vec3 image=mix(sky,R,interior);
  vec3 carry=mix(vec3(.49,.712,.791),vec3(.896,.961,.925),fresnel);
  vec3 result=lit*(1.-.65*fresnel)+image*carry*(.247+.707*fresnel+.124*sparkle);
  if(uCrossing>.5){
   vec3 flame=mix(vec3(1.,.328,.049),vec3(.141,.723,1.),uRealm);
   vec3 outgoing=reflect(-E,N);
   float bounce=0.;
   for(int n=0;n<${lanternCount};n++){
    vec4 wick=uFires[n];
    vec3 diff=wick.xyz-vec3(vPosition.x,vPosition.y-(${water}),vPosition.z);
    float q=dot(diff,diff);
    if(q>4.)continue;
    float radial=.027/(q+.074);
    float shine=sat(dot(outgoing,diff*inversesqrt(q+.0001)));
    float ribbon=pow(shine,39.)*1.1+pow(shine,121.)*5.4;
    bounce+=wick.w*radial*(.29+1.84*ribbon)*(1.-smoothstep(.36,4.,q));
   }
   result+=flame*bounce;
  }
  result+=vec3(.046,.098,.114)*(foam+abs(rain)*.741);
  gl_FragColor=vec4(max(vec3(0.),result),1.);
 }
`

// Resolve this view only when water is in sight. Deck boards and road
// cobbles stay on their own planes and never sample the canal's mirror.
const frustum=new T.Frustum(),clip=new T.Matrix4()
const near=new T.Box3(new T.Vector3(-23,quay.tide-.12,26.19),new T.Vector3(23,quay.tide+.12,46.758))
const span=new T.PlaneGeometry(118,22.132,396,108).rotateX(-Math.PI/2)
export class River{
 constructor(city,hdr){
  const m=this.mirror=new Mirror(hdr)
  this.crossing=new Crossing(city.w)
  city.root.add(this.crossing.boats)
  const mat=lit({name:'The Tern',vertexShader,fragmentShader},{
   ...city.field.uniforms,...m.uniforms,uFires:{value:this.crossing.lights},uCrossing:{value:0}
  })
  const sheet=this.sheet=new T.Mesh(span,mat)
  sheet.name='Tidal reach'
  sheet.position.set(0,quay.tide,36.743)
  sheet.layers.set(DRY);sheet.receiveShadow=true;sheet.updateMatrixWorld()
  city.root.add(sheet)
 }
 update(r,scene,cam,g,city,active){
  const m=this.mirror
  const test=cam.position.z>9&&frustum.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(near)
  this.sheet.visible=!!test
  this.crossing.update(g,cam,tide)
  this.sheet.material.uniforms.uCrossing.value=this.crossing.boats.visible?1:0
  if(!test||!active)return
  if(!m.reuse(cam,quay.tide,g,true)){
   city.bulbs.uniforms.screenHeight.value=m.target.height
   m.render(r,scene,cam,quay.tide,g)
  }
 }
}
