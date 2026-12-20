import * as T from 'three'
import {specularGLSL} from './reflections.js'
import {pulseGLSL} from './pulse.js'

// One piece of blown glass. A narrow collar of folded brass fits over
// the neck. The local origin is the pin, to keep the hook still in wind.
export function ornamentMould(n,steps,kind){
 const profile=[]
 for(let i=0;i<=steps;i++){
  const a=Math.PI*i/steps,r=Math.sin(a),y=Math.cos(a)
  const bead=kind===2?.88+.12*Math.cos(4*a):1
  const shape=kind===1?.911+y*.407:1
  profile.push(new T.Vector2(r*shape*bead,-1.308-y))
 }
 const lip=[[.174,-.322],[.186,-.193],[.237,-.191],[.22,-.143],[.18,-.144],[.18,-.079],[.096,-.056],[.066,0],[0,0]]
 for(const [i,[r,y]] of lip.entries()){
  if(n<13&&(i===2||i===3||i===5))continue
  profile.push(new T.Vector2(r,y))
 }
 const geo=new T.LatheGeometry(profile,n)
 geo.name='Silvered glass • '+['round','pear','drop'][kind]
 const {position,uv}=geo.attributes
 for(let j=0;j<position.count;j++){
  const i=j%profile.length
  uv.setY(j,i<=steps?i/steps:1.1+(i-steps)*.077)
  if(i<=steps||n<13)continue
  const a=Math.floor(j/profile.length)*Math.PI*2/n
  const flute=1+.089*Math.cos(a*10)
  position.setXYZ(j,position.getX(j)*flute,position.getY(j),position.getZ(j)*flute)
 }
 return geo
}
const shader=pulseGLSL+`
 attribute vec4 setA,setB,setC,setD;
 attribute vec2 id;
 varying vec2 vPaper,vSeed;
 varying vec3 vNormal,vPosition,vBase,vLocal;
 varying vec4 one,two,three,four;
 uniform float uTime,uSong,uRealm;
 void main(){
  mat4 matrix=modelMatrix*instanceMatrix;
  vec3 scale=vec3(length(matrix[0].xyz),length(matrix[1].xyz),length(matrix[2].xyz));
  float breeze=sin(uTime*2.49+id.x)*.021+sin(uTime*1.14+id.x*.2)*.033;
  float dt=abs(uPulse.w)-arrival(length(matrix[3].xyz-uPulse.xyz));
  float wave=abs(uSong-.94-matrix[3].y*.526);
  float s=breeze*(1.+3.23*(1.-smoothstep(.0,.88,wave)));
  s+=sin(id.x)*(1.-smoothstep(.0,.19,abs(dt)))*.746;
  mat2 roll=mat2(cos(s),sin(s),-sin(s),cos(s));
  vec3 v=(matrix*vec4(position,0.)).xyz;
  v.xy=roll*v.xy;
  vec3 p=matrix[3].xyz+v;
  vec3 n=mat3(matrix)*(normal/(scale*scale));
  n.xy=roll*n.xy;
  vNormal=normalize(n);
  vPaper=uv;
  vSeed=id;
  vBase=instanceColor;
  vPosition=p;
  vLocal=position;
  one=setA;two=setB;three=setC;four=setD;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
`

const fragmentShader=specularGLSL+`
 uniform sampler2DArray uColor,uNormal;
 uniform vec3 uSun,uAmbient;
 uniform float uSong,uTime;
 varying vec2 vPaper,vSeed;
 varying vec3 vNormal,vPosition,vBase,vLocal;
 varying vec4 one,two,three,four;
 // These are the individual bulbs actually closest to each pendant. The
 // reflected source has finite area even when the glass fills the screen.
 vec3 bulb(vec4 light,vec3 R,vec3 N,float width){
  vec3 l=light.xyz-vPosition;
  float d2=max(.002,dot(l,l));
  float inv=inversesqrt(d2);
  l*=inv;
  float theta=max(.0,dot(R,l)),a=2.-2.*theta;
  float open=smoothstep(-.082,.086,dot(N,l));
  float radius=.00068/d2+.0017;
  float spot=radius/(radius+width);
  float core=1.-smoothstep(.24*(radius+width),1.19*(radius+width),a);
  float shine=core*spot*7.67+.039/(a+width+.009)+.05*theta;
  float size=abs(light.w);
  float passage=uSong-.94-.526*(light.y-1.123)-.083*length(light.xz+vec2(5.283,3.213));
  size*=.933+.117*sin(uTime*1.51+light.x+light.y*2.57)+1.43*(1.-smoothstep(.0,.61,abs(passage)));
  vec3 lamp=light.w<.0?vec3(1.,.093,.033):vec3(1.,.637,.271);
  return lamp*open*shine*(size/(1.+d2*1.81));
 }
 void main(){
  vec3 N=normalize(vNormal),V=normalize(cameraPosition-vPosition);
  vec2 uv=vPaper;
  float brass=step(1.026,uv.y);
  float temper=vSeed.x;
  vec2 q=vLocal.xy*.34+vLocal.zy*vec2(.214,.107)+temper*.561;
  vec3 patina=texture(uNormal,vec3(q*.713,8.)).xyz;
  float pits=texture(uColor,vec3(q*1.271,6.)).r;
  float pock=smoothstep(.214,.66,pits);
  N=normalize(N+vec3(patina.rg-.5,patina.b-.75)*(.023+.047*pock+.211*brass));
  vec3 R=reflect(-V,N);
  float v=clamp(dot(V,N),.0,1.);
  float width=min(1.,dot(dFdx(R),dFdx(R))+dot(dFdy(R),dFdy(R)))*.231;
  float edge=pow(1.-v,4.);
  float roughness=.052+.096*pock+.18*brass;
  vec3 env=mix(vec3(.048,.039,.033),vec3(.321,.378,.466),smoothstep(-.43,.39,R.y));
  vec3 room=min(localSpecular(vPosition,R,roughness),vec3(6.42));
  float back=smoothstep(-.61,.75,dot(normalize(vPosition.xz+5.5),R.xz));
  env=mix(env,room*1.41,uProbeWeight)*(.267+.804*back);
  vec3 spec=bulb(one,R,N,width)+bulb(two,R,N,width)+bulb(three,R,N,width)+bulb(four,R,N,width);
  vec3 base=vBase;
  float finial=smoothstep(.86,1.11,uv.y);
  // Thin painted gilding, filtered as the camera draws away.
  vec2 printUV=vec2(uv.x*17.,uv.y-.5);
  float p=abs(printUV.y);
  float fw=max(.001,fwidth(p));
  float band=1.-smoothstep(.007-fw,.012+fw,abs(p-.074));
  float a=abs(fract(printUV.x)-.5);
  float diamonds=(1.-smoothstep(.211,.312,a+15.81*p))*(1.-smoothstep(.004,.037,fw));
  float gilding=(.76*band+.83*diamonds)*step(.43,vSeed.y);
  vec3 gold=vec3(.932,.498,.122);
  base=mix(base,gold,max(brass,gilding));
  float silver=clamp(max(base.r,max(base.g,base.b)),.0,1.);
  float fall=.83+.174*R.y+(1.-v)*.27;
  vec3 bounce=base*(.36+.086*N.y+env*.847+spec*.29)*fall;
  vec3 clear=mix(vec3(.178)+base*.753,vec3(.867),edge);
  vec3 film=(env+spec*1.183)*clear;
  vec3 colour=(bounce+film)*(.86-.23*finial)*(1.-.34*pock);
  float glint=pow(max(.0,dot(R,uSun)),141.);
  colour+=vec3(.411,.76,.937)*glint*(.34+silver);
  gl_FragColor=vec4(colour,1.);
 }
`
export function silver(city,song,suspension,root){
 const mat=new T.ShaderMaterial({name:'Mercury glass',uniforms:{...city.field.uniforms,uSong:song},vertexShader:shader,fragmentShader})
 const batches=[]
 const matrix=new T.Matrix4(),spin=new T.Quaternion(),Y=new T.Vector3(0,1,0)
 const stretch=new T.Vector3(),tint=new T.Color()
 for(let kind of [0,1,2]){
  const list=suspension.filter(p=>p.kind===kind)
  if(!list.length)continue
  const id=[],nearest=[[],[],[],[]]
  const high=ornamentMould(28,20,kind),low=ornamentMould(11,kind===2?11:8,kind)
  const mesh=new T.InstancedMesh(low,mat,list.length)
  for(const [i,p] of list.entries()){
   stretch.set(p.r,p.h,p.r)
   spin.setFromAxisAngle(Y,p.seed)
   mesh.setMatrixAt(i,matrix.compose(p.pos,spin,stretch))
   mesh.setColorAt(i,tint.set(p.color))
   id.push(p.seed,p.gilt)
   for(let j=0;j<4;j++){
    const {P,w}=p.lights[j]
    nearest[j].push(P.x,P.y,P.z,w)
   }
  }
  for(const [i,arr] of [id,...nearest].entries()){
   const attribute=new T.InstancedBufferAttribute(new Float32Array(arr),i===0?2:4)
   const key=['id','setA','setB','setC','setD'][i]
   high.setAttribute(key,attribute);low.setAttribute(key,attribute)
  }
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.341
  mesh.userData.rigid=true;mesh.userData.owned=true;mesh.userData.reflected=low
  batches.push({mesh,high,low})
  root.add(mesh)
 }
 return cam=>{
  const d2=cam.position.distanceToSquared(root.userData.center)
  for(const b of batches)b.mesh.geometry=d2<(city.slim?27:93)?b.high:b.low
 }
}
