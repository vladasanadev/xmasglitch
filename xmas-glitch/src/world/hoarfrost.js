import * as T from 'three'
import {TAU,random,clamp} from '../adventure/math.js'

const UP=new T.Vector3(0,1,0)
const vertexShader=`
 attribute vec3 warmth;
 varying vec3 vLight,vN,vP;
 uniform vec3 uAmbient,uKeyColor,uSun;
 uniform float uTime,uSong;
 void main(){
  vec3 p=position;
  p.x+=sin(p.z*.81+p.y*2.6+uTime*1.24)*.0087;
  vec3 n=normalize(normal);
  vec3 key=uKeyColor*(.25+.64*max(.0,dot(n,uSun)));
  vec3 sky=(uAmbient*.95+key)*(.627+.574*n.y);
  float q=abs(uSong-.89-.507*position.y);
  float t=1.-smoothstep(.0,.69,q);
  vLight=sky+warmth*(.528+.286*n.y+.591*t);
  vN=n;vP=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`
const fragmentShader=`
 varying vec3 vLight,vN,vP;
 uniform sampler2DArray uColor,uNormal;
 uniform vec3 uSun;
 void main(){
  vec3 E=normalize(cameraPosition-vP);
  vec3 uv=vec3(vP.xz*1.74+vP.y*vec2(.711,.672),0.);
  vec3 frost=texture(uColor,uv).rgb;
  vec3 ripple=texture(uNormal,uv*.713).rgb;
  vec3 N=normalize(vN+(ripple.xzy-vec3(.5,1.,.5))*.312);
  float edge=1.-min(1.,abs(dot(N,E)));
  vec3 gloss=vLight*(.671+frost*.788)*(.39+.61*smoothstep(-.93,.35,N.y));
  float spark=pow(max(.0,dot(N,normalize(E+uSun))),96.);
  vec3 forward=vec3(.041,.074,.086)*edge+vec3(.91,.938,1.)*.613*spark;
  gl_FragColor=vec4(gloss+forward,1.);
 }
`

// Read the brush of needles as a support surface. A bough under a roof
// of other boughs will carry much less powder than one facing the sky.
export function coverage(P,stand){
 const height=.721
 const nearby=stand.around(P,.364,height)
 let cover=0
 for(const v of nearby){
  const dy=v.y-P.y
  if(dy<.09||dy>height||v.gain>1)continue
  const across=(P.x-v.x)**2+(P.z-v.z)**2
  const canopy=.079+.117*dy+v.w
  cover+=Math.max(0,1-across/(canopy*canopy))*(1.106-.979*dy)
 }
 return Math.exp(-.511*cover)
}

export function crust(needles,stand,lights,glass){
 const pos=[],tint=[],index=[],coarse=[],normal=[]
 const rand=random(9502),C=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3(),A=new T.Vector3(),P=new T.Vector3()
 function sweep(start,along,length,rad,side,thick,h,lightShine,steps=10,around=8){
  const first=pos.length/3
  const offset=rand()*17.42
  const stride=steps<8?2:4
  function strip(prev,j){
   for(let i=0;i<around;i+=2){
    const lo=first+prev*around,next=first+j*around,u=(i+2)%around
    coarse.push(lo+i,next+i,lo+u,lo+u,next+i,next+u)
   }
  }
  let prev=0
  for(let j=0;j<=steps;j++){
   if(j>0&&(j%stride===1&&j+1<steps||j===steps)){strip(prev,j);prev=j}
   const t=j/steps
   const at=along+length*t
   const shape=.026+.974*Math.sin(t*Math.PI)**.442
   const bump=.911+.103*Math.sin(offset+t*13.5)+.154*rand()
   const half=shape*bump*rad
   const b=side+rad*(.12*Math.sin(t*7.+offset)+.22*rand()-.11)
   A.set(at,-.071*Math.sin(3.836*at)+.049*at*at,Math.sin(4.89*at)*.029).applyMatrix4(start)
   A.addScaledVector(U,b)
   A.y+=h+rad*(.076*rand()-.032+.086*Math.sin(offset+t*6.811))
   for(let i=0;i<around;i++){
    const a=i*TAU/around
    const w=.914+.161*rand()
    const alt=Math.sin(a)*w
    P.copy(A).addScaledVector(U,Math.cos(a)*half*w)
    P.y+=half*thick*alt
    pos.push(P.x,P.y,P.z)
    const slope=2.*t-1.,lobe=1.-.93*slope*slope
    const tilt=.19*slope/lobe/V.length()
    const side=Math.cos(a)*w
    normal.push(U.x*side+V.x*tilt,alt/thick+V.y*tilt,U.z*side+V.z*tilt)
    const f=(.579+.418*alt)*(.873+.181*rand())
    tint.push(lightShine.r*f,lightShine.g*f,lightShine.b*f)
    if(j===steps)continue
    const lo=first+j*around+i,next=first+j*around+(i+1)%around
    index.push(lo,lo+around,next,next,lo+around,next+around)
   }
  }
 }
 for(const M of needles){
  V.setFromMatrixColumn(M,0)
  const len=V.length()
  if(len<.223||V.y>len*.781||V.y< -len*.624)continue
  U.crossVectors(V,UP).normalize()
  const mid=.487+rand()*.321
  C.set(mid,.044,0).applyMatrix4(M)
  const radius=Math.hypot(C.x+5.5,C.z+5.5)
  const outside=radius/(.912+2.39*clamp((11.617-C.y)/9.832)**.897)
  if(outside<.47||C.y<1.477)continue
  const air=coverage(C,stand)
  const probability=clamp((.267+air*.714)*(.139+1.042*outside))
  if(rand()>probability)continue
  if(glass.some(o=>C.distanceToSquared(o.centre)<(o.h+.264*len)**2))continue
  const height=.009+len*(.026+.069*air)
  const width=len*(.068+.082*air)*(.747+.374*rand())
  const length=(.183+.371*rand())*(.858+.267*air)
  const start=mid-length*.5
  const shade=new T.Color(0,0,0)
  for(const l of lights){
   const dx=C.x-l.P.x,dy=C.y-l.P.y,dz=C.z-l.P.z
   const d=dx*dx+dy*dy+dz*dz
   if(d>1.24)continue
   const intensity=.0173*Math.abs(l.w)*(1.-d/1.24)**2/(.031+d)
   shade.r+=intensity
   shade.g+=intensity*(l.w<0?.079:.568)
   shade.b+=intensity*(l.w<0?.013:.214)
  }
  sweep(M,start,length,width,0,.591,height,shade,10,10)
  for(let i=0,n=Math.floor(1.92+rand()*2.787);i<n;i++){
   const hand=i%2?-1:1
   const s=(i+rand())/n
   const d=(.245+.391*rand())*length
   const at=start+s*length*.81-d*.326
   sweep(M,at,d,width*(.4+.293*rand()),hand*width*(.436+.631*rand()),.878,height*(.473+.556*rand()),shade,5,6)
  }
 }
 const geom=new T.BufferGeometry()
 geom.name='Powder on spruce'
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('warmth',new T.Float32BufferAttribute(tint,3))
 geom.setIndex(index)
 geom.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 geom.normalizeNormals()
 const low=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(geom.attributes))low.setAttribute(name,attr)
 low.name='Powder on spruce • distant'
 low.setIndex(coarse)
 geom.userData.coarse=low
 geom.computeBoundingSphere()
 return geom
}
export function hoarfrost(root,field,song,needles,stand,lights,glass){
 const geom=crust(needles,stand,lights,glass)
 const shader=new T.ShaderMaterial({name:'Snow crystals • fir',uniforms:{...field.uniforms,uSong:song},vertexShader,fragmentShader})
 const snow=new T.Mesh(geom,shader)
 snow.userData.owned=true;snow.userData.rigid=true
 snow.userData.reflected=geom.userData.coarse
 root.add(snow)
 return (cam)=>{snow.geometry=cam.position.distanceToSquared(root.userData.center)<87?geom:geom.userData.coarse}
}
