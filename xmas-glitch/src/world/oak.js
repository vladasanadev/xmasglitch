import * as T from 'three'
import {TAU,random,smooth} from '../adventure/math.js'
import {baseFragment,shadowVertex,shadowFooter,lit} from '../render/surfaces.js'
import {pulseGLSL} from '../render/pulse.js'

const up=new T.Vector3(0,1,0)
const v=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(a,y=0)=>v(Math.cos(a),y,Math.sin(a))

// One continuous coordinate frame along the length of each branch. A round
// log becomes less regular towards the roots. Snow accumulates on the upper
// part of sloping branches, inside the silhouettes of their little forks.
function skin(buff,path,radii,depth,seed){
 const sides=[23,11,7,5,3,3][depth],span=sides+1
 const {pts,normal,uv,tangent,load,indices}=buff
 const n=path.length,base=pts.length/3,tilt=v(1,0,0)
 let t=seed*13.273
 for(let j=0;j<n;j++){
  const pt=path[j],r=radii[j]
  if(j)t+=pt.distanceTo(path[j-1])
  const forward=path[Math.min(n-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize()
  if(Math.abs(tilt.dot(forward))>.989)tilt.copy(up)
  tilt.addScaledVector(forward,-tilt.dot(forward)).normalize()
  const side=v().crossVectors(forward,tilt)
  const flare=depth===0?Math.exp(-pt.y*2.97):0
  const ring=base+j*span
  const m=Math.max(.061,radii[0])*TAU/1.286
  for(let i=0;i<=sides;i++){
   const a=i*TAU/sides,cs=Math.cos(a),sn=Math.sin(a)
   const N=tilt.clone().multiplyScalar(cs).addScaledVector(side,sn)
   const T=side.clone().multiplyScalar(cs).addScaledVector(tilt,-sn)
   const u=5*a+seed+t*.358,lobe=Math.sin(u)+.63*Math.cos(8*a-t*.292)
   const length=r*(1+.052*lobe+flare*(.285+.197*lobe)+.063*Math.cos(t*4.95+a*3))
   const cap=smooth((N.y-.135)*1.65)*smooth(r*79)
   const snow=cap*Math.min(.091,r*1.18)*(.68+.28*Math.sin(t*7.17+a)*Math.cos(t*3.23+seed))
   const p=pt.clone().addScaledVector(N,length)
   pts.push(p.x,p.y,p.z)
   N.addScaledVector(T,Math.sin(u+1.3)*.115).normalize()
   normal.push(N.x,N.y,N.z)
   tangent.push(T.x,T.y,T.z)
   uv.push(i/sides*m+seed,t*.373)
   load.push(snow,N.y,Math.max(0,pt.y-2)*.187,depth)
   if(i&&j)indices.push(ring+i-span-1,ring+i-span,ring+i-1,ring+i-1,ring+i-span,ring+i)
  }
 }
}

export function seedOak(id){
 const rand=random(id*23396177+1327143)
 const dirs=()=>rand()-.5
 const level=[[],[],[],[],[],[]],lights=[],cables=[]
 const origin=v(0,-.12,0)
 function branch(start,angle,upright,length,radius,depth){
  const path=[start],radii=[radius]
  const count=[18,13,7,5,3,2][depth],shoots=[6,6,5,3,2,0][depth]+(depth<4&&rand()<.563?1:0)
  const dir=radial(angle,upright).normalize(),phase=rand()*TAU
  for(let i=1;i<=count;i++){
   const q=i/count,weight=depth===0?.114:depth===1?.275:.517
   dir.addScaledVector(v(dirs(),dirs(),dirs()),weight)
   if(depth===0&&i<10)dir.lerp(up,.69)
   if(depth>0){
    const lift=depth===1?.068:depth===2?.115:.142
    dir.y=Math.max(path[i-1].y<2.767?.18:-.145,dir.y+lift*(q-.191))
   }
   dir.normalize()
   const p=path[i-1].clone().addScaledVector(dir,length/count*(.826+rand()*.354))
   path.push(p)
   const root=depth===0?1.44*Math.exp(-q*21.):0
   const taper=depth===0?.073:depth===1?.016:.0
   radii.push(Math.max(depth>2?.0028:.0051,radius*(root+taper+(1-taper)*Math.pow(1-q,depth===0?.777:1.254))*(.947+.11*rand())))
  }
  level[depth].push({path,radii,phase})
  if(depth===0||depth===1){
   let prev,turn=phase
   const n=depth?25:111
   for(let i=0;i<=n;i++){
    const a=depth?.048+.659*i/n:.074+.671*i/n
    const c=a*count,k=Math.floor(c),b=c-k
    const r=(radii[k]*(1-b)+radii[k+1]*b)*1.086+.014
    const p=path[k].clone().lerp(path[k+1],b)
    const axis=path[k+1].clone().sub(path[k]).normalize(),right=radial(angle+1.6)
    right.addScaledVector(axis,-axis.dot(right)).normalize()
    turn+=depth?.879+dirs()*.299:.694+dirs()*.196
    p.addScaledVector(right,Math.cos(turn)*r).addScaledVector(v().crossVectors(axis,right),Math.sin(turn)*r)
    if(prev&&p.y<4.991)cables.push([prev,p])
    if(i%3===1&&p.y<4.9)lights.push({p,bright:rand(),axis})
    prev=p
   }
  }
  for(let j=0;j<shoots;j++){
   const t=depth===0?.512+j/shoots*.446:.15+(.838*(j+.774*rand())/shoots)
   const at=Math.min(count-1,Math.max(1,Math.round(count*t)))
   const p=path[at],side=(j%2?1:-1)
   const theta=depth===0?phase+j*2.381+dirs()*.571:angle+side*(.453+rand()*1.145)
   const rise=depth===0?.417+t*.69+dirs()*.41:rand()*.846-.137
   const span=depth===0?(3.44+dirs()*1.06):length*(.406+.221*rand())*(1.061-.323*t)
   const width=Math.min(.582*radius,radii[at]*(.56+rand()*.29))
   if(span>.088&&width>.00163)branch(p,theta,rise,span,width,depth+1)
  }
 }
 branch(origin,0,16.3,4.932+dirs()*.689,.169,0)
 const buff={pts:[],normal:[],tangent:[],uv:[],load:[],indices:[]}
 const detail=[]
 for(let d=0;d<level.length;d++){
  for(const b of level[d])skin(buff,b.path,b.radii,d,b.phase)
  detail.push(buff.indices.length)
 }
 const geo=new T.BufferGeometry()
 for(let [name,attr,size] of [['position','pts',3],['normal','normal',3],['tangent3','tangent',3],['uv','uv',2],['branch','load',4]]){
  geo.setAttribute(name,new T.Float32BufferAttribute(buff[attr],size))
 }
 geo.setIndex(buff.indices);geo.computeBoundingSphere()
 return {lights,cables,geo,detail}
}

const vertexShader=shadowVertex+pulseGLSL+`
 attribute vec3 tangent3;
 attribute vec4 branch;
 uniform float uTime,uRealm;
 varying vec3 vPosition,vNormal,vAcross;
 varying vec2 vUV;
 varying vec3 vSnow;
 void main(){
  vec3 N=normalize(mat3(modelMatrix)*normal);
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  float load=branch.x*(1.-uRealm);
  worldPosition.xyz+=load*(vec3(.0,.546,.0)+N*.687);
  vec3 p=worldPosition.xyz;
  float wind=(.32+sin(p.x*.643+uTime*1.63+p.z*.55))*.0183+sin(2.87*p.z-uTime*3.75)*.0034;
  worldPosition.xz+=vec2(wind,wind*.581)*branch.z*branch.z;
  float arrivalTime=abs(uPulse.w)-arrival(distance(p,uPulse.xyz));
  float wave=1.-smoothstep(.0,.179,abs(arrivalTime));
  worldPosition.xyz+=wave*branch.z*vec3(.11*sin(4.4*p.x),.523,.16*cos(4.32*p.z));
  vNormal=N;
  vAcross=normalize(mat3(modelMatrix)*tangent3);
  vSnow=vec3(branch.y,branch.w,wave);
  vUV=uv;
  vPosition=worldPosition.xyz;
  vec3 transformedNormal=mat3(viewMatrix)*vNormal;
 `+shadowFooter+`
 }
`
const fragmentShader=baseFragment+`
 varying vec3 vNormal,vAcross,vSnow;
 varying vec2 vUV;
 void main(){
  vec3 E=normalize(cameraPosition-vPosition),N=normalize(vNormal);
  vec3 map=texture(uColor,vec3(vUV,15.)).rgb;
  vec2 relief=texture(uNormal,vec3(vUV,15.)).rg-.5;
  float luminance=dot(map,vec3(.26,.61,.13));
  float grain=fb(vUV*vec2(6.2,26.71));
  float edge=.23+(grain-.5)*.86+(luminance-.069)*1.714;
  float cap=smoothstep(edge,edge+.33,vSnow.x)*(1.-uRealm);
  float fade=(1.-smoothstep(2.,5.,vSnow.y))*(1.-smoothstep(8.,24.,distance(cameraPosition,vPosition)));
  vec3 trunk=mix(map,vec3(luminance)*vec3(.327,.261,.309),uRealm);
  vec3 color=mix(trunk*.884,vec3(.512,.614,.821)*(.6+.742*grain),cap);
  vec3 T=normalize(vAcross);
  N=normalize(N+(relief.x*T+relief.y*cross(N,T))*mix(1.138,.349,cap)*fade+vec3(.0,cap*.247,.0));
  vec3 light=incident(vPosition,N,E,mix(.394,.739,uRealm)*(1.-.818*cap),color,.046+uRealm*.235);
  light+=vec3(.128,.576,.912)*vSnow.z*.211;
  gl_FragColor=vec4(light,1.);
 }
`
export const oakMaterial=field=>lit({vertexShader,fragmentShader,name:'Snow on the avenue'},field.uniforms)
