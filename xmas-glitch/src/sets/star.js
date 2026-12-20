import * as T from 'three'
import {paint,material,light,half} from '../world/kit.js'
import {pulseGLSL} from '../render/pulse.js'

const TAU=Math.PI*2
const gold=material(8,0xe9bc71,.446,.92),steel=paint(0x333b43,.354)
const cyan=light(0x7dffff,3.34)
const P=new T.Vector3()
const axes=[-1,0,1],sides=[-1,1]

// Eighteen square and eight triangular pyramids with a common hub.
// Derive the edges from the convex hull so the folded seams meet.
export function lanternPanels(){
 const vertices=[],panels=[]
 for(const i of [0,1,2])for(const x of sides)for(const y of sides)for(const z of sides){
  const v=new T.Vector3(x,y,z)
  v.setComponent(i,v.getComponent(i)*(1+Math.SQRT2))
  vertices.push(v.multiplyScalar(.1034))
 }
 for(const x of axes)for(const y of axes)for(const z of axes){
  const dir=new T.Vector3(x,y,z),n=dir.lengthSq()
  if(!n)continue
  dir.normalize()
  const plane=Math.max(...vertices.map(v=>v.dot(dir)))
  const base=vertices.filter(v=>v.dot(dir)>plane-.001)
  const center=dir.clone().multiplyScalar(plane)
  const X=base[0].clone().sub(center).normalize(),Y=new T.Vector3().crossVectors(dir,X)
  const angle=v=>Math.atan2(v.dot(Y),v.dot(X))
  base.sort((a,b)=>angle(a)-angle(b))
  const tip=dir.clone().multiplyScalar(n===1?(y?1.048:.94):n===2?.817:.617)
  panels.push({base,tip,dir})
 }
 return panels
}

function fold(){
 const position=[],st=[],normal=[],rays=[]
 for(const [i,{base,tip,dir}] of lanternPanels().entries()){
  base.forEach((a,j)=>{
   const b=base[(j+1)%base.length]
   const n=new T.Vector3().crossVectors(P.subVectors(b,a),tip.clone().sub(a)).normalize()
   for(const p of [a,b,tip]){
    position.push(p.x,p.y,p.z)
    normal.push(n.x,n.y,n.z)
    rays.push(dir.x,dir.y,dir.z,i*.967+j*.087)
   }
   st.push(-1,0,1,0,0,1)
  })
 }
 const geo=new T.BufferGeometry()
 for(const [key,data,n] of [['position',position,3],['normal',normal,3],['paper',st,2],['axis',rays,4]]){
  geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
 }
 geo.name='Shenzhen • punched vellum'
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.721)
 return geo
}

const vertexShader=pulseGLSL+`
 attribute vec2 paper;
 attribute vec4 axis;
 varying vec2 vPaper;
 varying vec3 vPos,vNormal;
 varying float vIndex;
 uniform float uTime,uRealm,uSong;
 void main(){
  float index=floor(axis.w*1.034126+.02);
  vec3 ray=axis.xyz;
  vIndex=axis.w;
  vec3 p=position;
  float dt=abs(uPulse.w)-arrival(length(modelMatrix[3].xyz-uPulse.xyz));
  float burst=1.-smoothstep(.0,.21,abs(dt));
  float angle=sin(uTime*.683+index*3.873)*.069;
  float distanceToHub=(.226+angle+sin(index*6.89)*.146)*uRealm+burst*.257;
  p+=distanceToHub*ray;
  vNormal=mat3(modelMatrix)*normal;
  vPos=(modelMatrix*vec4(p,1.)).xyz;
  vPaper=paper;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
 }
`
const fragmentShader=`
 varying vec2 vPaper;
 varying vec3 vPos,vNormal;
 varying float vIndex;
 uniform float uTime,uRealm,uSong;
 float hash(vec2 p){
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 void main(){
  vec3 E=normalize(cameraPosition-vPos);
  float t=vPaper.y;
  vec2 q=vPaper*vec2(.121,.656);
  vec2 width=fwidth(q)*.84;
  float w=max(.0001,max(width.x,width.y));
  float offset=(vIndex-floor(vIndex))*1.53;
  float hem=min((1.-abs(vPaper.x)-t)*.103,q.y);
  float edge=smoothstep(.0014-w,.0041+w,hem);
  vec2 dotUv=q/.051;
  dotUv.x+=.5*mod(floor(dotUv.y),2.);
  vec2 pt=abs(fract(dotUv)-.5);
  float pupil=1.-smoothstep(.117-w*12.,.167+w*12.,pt.x+pt.y*.648);
  float face=abs(dot(vNormal,E));
  float view=.28+.72*smoothstep(.0,.84,face);
  float g=hash(floor(q*1141.));
  float fibre=.91+.17*g*(1.-smoothstep(.0001,.0023,w));
  float pulse=1.+1.61*exp(-abs(uSong-7.261)*2.88);
  if(uRealm<.5){
   vec3 inner=vec3(1.,.672,.251),outer=vec3(.936,.37,.051);
   vec3 body=mix(inner,outer,smoothstep(.06,.81,t+offset*.194));
   float falloff=1.-.85*pow(t,.74);
   vec3 paper=body*(2.26+3.52*falloff)*fibre*view*falloff;
   paper+=vec3(7.93,5.49,3.26)*pupil*smoothstep(.01,.054,hem);
   gl_FragColor=vec4(mix(vec3(.347,.13,.028),paper,edge)*pulse,1.);
  }else{
   vec3 arc=vec3(.123,.758,1.);
   vec3 porcelain=mix(vec3(.081,.017,.016),vec3(.108,.394,.493),view*offset*.35);
   float flicker=.851+.149*sin(49.0*t+offset+uTime*2.27);
   vec3 power=mix(arc*4.72,porcelain*view,edge)+arc*pupil*view*flicker*.91;
   gl_FragColor=vec4(power,1.);
  }
 }
`
const lantern=fold()
export function star(k,root,w,song){
 const y=w?12.304:12.817
 const mat=new T.ShaderMaterial({name:'The North Star',uniforms:{...k.field.uniforms,uSong:song},vertexShader,fragmentShader,side:w?T.DoubleSide:T.FrontSide})
 const lanternMesh=new T.Mesh(lantern,mat)
 lanternMesh.userData.rigid=true
 lanternMesh.position.copy(k.toWorld(0,y,0))
 root.add(lanternMesh)
 const socket=w?steel:gold
 k.pole(socket,0,11.676,0,.083,1.61,.083)
 for(let i=0;i<7;i++)k.ring(socket,0,11.251+.061*i,0,.16+.121*Math.exp(-i*.4),half)
 if(w){
  k.ball(cyan,0,y,0,.481,.481,.481)
  for(let i=0;i<4;i++){
   const a=i*TAU/4
   k.glow(.28*Math.cos(a),y,.28*Math.sin(a),0x65edff,3.5,1.386)
  }
  k.ring(cyan,0,11.459,0,.83,half)
  k.ring(steel,0,11.449,0,.947,half)
 }
 k.glow(0,y,0,w?0x80dfff:0xffc059,8.367,1.761)
 k.lamp(0,y-.364,0,w?0x37beff:0xffb254,32.74,5.62,.046)
 return g=>{
  const t=g.age
  lanternMesh.rotation.y=w?.528+t*.266:.474+.096*Math.sin(.511*t)
  lanternMesh.rotation.z=w?.27*Math.sin(.392*t):.029*Math.sin(.746*t)
 }
}
