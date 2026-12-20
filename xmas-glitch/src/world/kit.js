import * as T from 'three'
import {profile} from './turning.js'
import {flushWindows} from './glazing.js'
import {lettering} from './type.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {enamelGLSL} from '../render/enamel.js'
import {transmitted} from './casement.js'
import {pulseGLSL} from '../render/pulse.js'
import {baseFragment,shadowFooter,shadowVertex,lit} from '../render/surfaces.js'

const half=Math.PI/2, Y=new T.Vector3(0,1,0)
const box=new T.BoxGeometry()
const softened=new RoundedBoxGeometry(1,1,1,1,.065)
const column=new T.CylinderGeometry(.5,.5,1,9)
const taper=new T.CylinderGeometry(.325,.5,1,10)
const cone=new T.CylinderGeometry(.002,.5,1,12)
const bulb=new T.SphereGeometry(.5,7,5)
const torus=new T.TorusGeometry(.47,.03,5,40)
const shape=new T.Shape()
shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(0,1);shape.closePath()
const gable=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
const spec=(color,layer=-1,scale=1,polish=.4,light=0)=>({color:new T.Color(color),layer,scale,polish,light})
export const light=(color,power=2)=>spec(color,-1,1,0,power)
export const paint=(color,rough=.63)=>spec(color,-1,1,1-rough)
export const material=(layer,color=0xffffff,size=2.5,finish=.24)=>spec(color,layer,1/size,finish)
export const iron=material(8,0x797a7e,1.8,.57),copper=material(8,0xfbb472,1.86,.69)
export const gold=spec(0xe9af63,-1,1,.89)
export const charcoal=paint(0x28242a,.76)
export const timber=material(3,0x966557,1.44,.38)
export const spruce=material(3,0x275349,1.1,.22)
export const frost=material(0,0xe3efff,2.45,.11)
export const brass=light(0xffb651,3.1),glass=light(0xffd990,5)
export const red=light(0xfd2316,3.65),cyan=light(0x42ecff,3.44)
const vertexShader=shadowVertex+pulseGLSL+`
 attribute vec4 finish;
 varying vec2 vUV;
 varying vec3 vLocal;
 varying vec3 vPosition,vNormal,vTangent,vBase;
 varying vec4 vFinish;
 void main(){
  mat4 m=modelMatrix*instanceMatrix;
  vec4 worldPosition=m*vec4(position,1.);
  mat3 obj=mat3(m);
  vec3 dim=vec3(length(obj[0]),length(obj[1]),length(obj[2]));
  if(abs(uPulse.w)<.7){
   // Stay rigid per moulding, brick, slice of clockwork or length of
   // cable. Keep foundations fixed so the player can still read the jump.
   vec3 P=m[3].xyz;
   vec3 d=P-uPulse.xyz;
   float t=abs(uPulse.w)-arrival(length(d));
   float size=max(dim.x,max(dim.y,dim.z));
   float amount=(1.-smoothstep(2.61,8.41,size))*(1.-smoothstep(0.,.168,abs(t)));
   if(amount>.001){
    vec3 h=fract(P.zyx*vec3(.0973,.1099,.1031));
    h+=dot(h,h.yzx+31.32);
    vec3 rnd=fract((h.xxy+h.yxx)*h.zyx);
    float lift=amount*(.24+.89*rnd.y);
    vec3 part=worldPosition.xyz-P;
    float theta=lift*(rnd.x-.5)*1.41;
    vec2 at=vec2(cos(theta),sin(theta));
    mat2 rock=mat2(at.x,at.y,-at.y,at.x);
    worldPosition.xy+=rock*part.xy-part.xy;
    worldPosition.xyz+=lift*(vec3(.0,.621,.0)+d/max(.83,length(d))*.412+(rnd-.5)*.71);
   }
  }
  mat3 normalBasis=mat3(cross(obj[1],obj[2]),cross(obj[2],obj[0]),cross(obj[0],obj[1]));
  vNormal=normalize(normalBasis*normal);
  vec3 n=abs(normal);
  vec3 a=obj[0];
  if(n.z>.5){
   vUV=(position.xy*dim.xy)*vec2(sign(normal.z),1.);
   a*=sign(normal.z);
  }else if(n.x>.5){
   vUV=(position.zy*dim.zy)*vec2(-sign(normal.x),1.);
   a=-sign(normal.x)*obj[2];
  }else vUV=(position.xz*dim.xz)*vec2(1.,-sign(normal.y));
  vTangent=normalize(a);
  vLocal=vec3(uv,position.y+.5);
  vBase=instanceColor;
  vPosition=worldPosition.xyz;
  vFinish=finish;
  vUV=vUV*finish.y+vec2(instanceMatrix[3].x*.47+instanceMatrix[3].z*.59,instanceMatrix[3].y);
  vec3 transformedNormal=mat3(viewMatrix)*vNormal;
  `+shadowFooter+`
 }
`
const fragmentShader=baseFragment+pulseGLSL+transmitted+enamelGLSL+`
 uniform sampler2DArray uProp,uFinish;
 varying vec2 vUV;
 varying vec3 vNormal,vTangent,vBase,vLocal;
 varying vec4 vFinish;
 void main(){
  if(behindFold(vPosition)){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  vec3 E=normalize(cameraPosition-vPosition);
  float z=distance(uEye,vPosition);
  vec3 N=normalize(vNormal);
  float index=vFinish.x;
  vec3 color=vBase;
  vec3 tangent=normalize(vTangent);
  vec3 vertical=cross(N,tangent);
  float metal=smoothstep(.5,.91,vFinish.z);
  float gloss=vFinish.z;
  vec3 result=vec3(0.);
  if(vFinish.w>.001){
   result=mix(color,vec3(dot(color,vec3(.25,.65,.1))),.056)*vFinish.w*(.64+.064*uRealm);
   if(index>-.5){
    vec3 enamel=texture(uColor,vec3(vUV,index)).rgb;
    result*=.547+1.83*enamel;
    result+=.063*pow(1.-max(.0,dot(E,N)),5.);
   }else if(abs(index+5.)<.02){
    result=sealedBeam(result,vLocal.xy,E,N,vFinish.z>.5);
   }else if(abs(index+7.)<.01){
    result=glassLight(result,E,N,vLocal,vPosition,vFinish.y,vFinish.z);
   }else if(index< -3.5){
    vec2 q=vec2(vPosition.x+vPosition.z,vPosition.y);
    float cloud=fb(q*2.401+.29*fb(q*9.2));
    float chip=fb(q*19.+1.7*fb(q*8.));
    float lead=abs(fract(2.184*q.x+q.y*.74+chip*.184)-.5);
    float crack=1.-smoothstep(.004,.033+fwidth(lead)*.44,lead);
    result*=(.39+cloud*.725+chip*.337)*(1.-.711*crack);
    result+=vec3(.12,.18,.24)*pow(1.-max(.0,dot(E,N)),5.);
   }
  }
  else{
   if(index>=-.5){
    vec3 uvw=vec3(vUV,index);
    vec3 tint=texture(uColor,uvw).rgb;
    vec3 packedMap=texture(uNormal,uvw).rgb;
    // Tiled diffuse is exposed for the base reflectance of each surface.
    float exposure=index<.5?2.92:index<1.5?1.25:index<2.5?1.68:index<3.5?1.68:index<4.5?2.52:index<5.5?1.18:1.19;
    if(index>15.5){
     // The same rain front leaves vertical carbon streaks on the
     // painted masonry and salt corrosion along the foot of the doors.
     vec2 wall=vec2(vPosition.x*.913+vPosition.z*1.037,vPosition.y);
     float line=fb(wall*vec2(11.41,.76)+.451*packedMap.xy);
     float flake=fb(wall*2.391+packedMap.rg*.743);
     float stain=1.-smoothstep(.027,.816,wall.y+.861*(flake-.5)+.467*(line-.5));
     float flow=smoothstep(.47,.96,line*.641+flake*.391);
     float scale=index<16.5?1.515:index<17.5?1.216:index<18.5?1.887:1.193;
     tint*=scale*(1.-.201*flow-.433*stain);
     gloss+=.172*stain+.092*flow;
     vec2 edge=min(vLocal.xy,1.-vLocal.xy);
     if(index>17.5&&index<19.5){
      float weather=1.-smoothstep(.004,.041,min(edge.x,edge.y)+.047*(flow-.5)+.011*stain);
      float corrosion=stain*.453+weather*.461+.124*flow;
      tint=mix(tint,vec3(.182,.082,.047)*(.326+flake),corrosion);
      gloss-=corrosion*.311;
     }
    }else if(index>9.5){
     // Neutralise the warm light in the leather and plank samples before dyeing.
     if(index<10.5){
      float fibre=dot(tint,vec3(.32,.51,.17));
      tint=mix(vec3(fibre),tint,.28)*2.843;
     }else if(index<11.5){
      tint=mix(vec3(tint.r),tint,.217)*5.486;
     }else if(index<12.5)tint*=2.663;
     else if(index<13.5)tint=mix(tint,vec3(tint.r),.361)*1.959;
     else tint*=1.951;
    }
    color*=tint*exposure;
    vec2 slope=(packedMap.xy-.5)*(index>15.5?1.46:.88);
    N=normalize(N+(tangent*slope.x+vertical*slope.y)*(1.-smoothstep(12.,34.,z)));
    gloss=clamp(gloss+(1.-packedMap.z)*.28,0.,.96);
   }
   if(index<=-9.999){
    vec3 uv=vec3(vLocal.xy,-10.-index);
    vec4 detail=texture(uFinish,uv);
    vec3 surface=texture(uProp,uv).rgb;
    vec3 dx=dFdx(vPosition),dy=dFdy(vPosition);
    vec2 a=dFdx(uv.xy),b=dFdy(uv.xy);
    vec3 x=cross(dy,N),y=cross(N,dx);
    vec3 T=x*a.x+y*b.x;
    vec3 B=x*a.y+y*b.y;
    float norm=inversesqrt(max(1.e-18,max(dot(T,T),dot(B,B))));
    vec2 xy=(detail.rg-.50196)*1.718;
    float nz=sqrt(max(.03,1.-dot(xy,xy)));
    N=normalize(N*nz+(xy.x*T+xy.y*B)*norm);
    metal=clamp((detail.a-.50196)*2.008,.0,1.);
    gloss=clamp(1.035-detail.b,.11,.943);
    color*=surface*1.61;
   }else if(index< -5.5){
    // Dirty clearcoat on enamel and chrome. Warp wet highlights at two
    // scales while keeping a continuous reflection over each coach panel.
    vec2 place=vUV*vec2(.614,.377);
    vec3 a=texture(uNormal,vec3(place,8.)).rgb;
    vec3 b=texture(uColor,vec3(place*2.37,6.)).rgb;
    vec2 relief=(a.xy-.5)*.061;
    N=normalize(N+relief.x*tangent+relief.y*vertical);
    float dust=smoothstep(.277,.468,b.g)*.43+.14*a.z;
    gloss=clamp((index< -6.5?.974:.86)-dust*.441,.44,.973);
    metal=index< -6.5?.914:.281;
    color=mix(color,vec3(.123,.105,.086),dust*.173);
    if(index< -7.5){
     // Old enamel. Downward streaks pass through a fine layer of salt.
     // Use panel coordinates so the grime stays attached to the vehicle.
     vec2 stressUV=vUV*.431;
     vec3 coat=texture(uColor,vec3(stressUV,18.)).rgb;
     vec3 nick=texture(uNormal,vec3(stressUV,18.)).rgb;
     float wash=texture(uColor,vec3(vUV*vec2(1.272,.133),6.)).r;
     float rust=smoothstep(.014,.091,coat.r-coat.g);
     float roughness=smoothstep(.021,.56,1.-nick.z);
     float grit=smoothstep(.5,.887,b.g+wash*.568);
     float low=1.-smoothstep(.026,.31,vLocal.z+.278*(grit-.41));
     float weather=clamp(.24*roughness+.22*grit+.312*rust+.421*low,.0,.841);
     vec2 cut=(nick.xy-.5)*(.083+.31*weather);
     N=normalize(N+tangent*cut.x+vertical*cut.y);
     gloss=clamp(.954-.417*weather-.207*dust+.171*(wash-.3),.31,.96);
     metal=index< -8.5?.821:.147;
     color*=.678+.306*coat.g+.617*wash;
     color=mix(color,vec3(.163,.083,.036),.421*rust);
     color=mix(color,vec3(.1,.073,.049),.19*weather+.37*low);
    }
   }else if(index< -5.04){
    coachFinish(index,vPosition,E,N,color,gloss,metal);
   }else if(index< -4.91){
    vec3 uv=vec3((vPosition.xz+vPosition.y*vec2(.22,.881))*.44,0.);
    vec3 surface=texture(uColor,uv).rgb;
    vec3 powder=texture(uNormal,uv).rgb;
    vec2 micro=texture(uNormal,vec3(uv.xy*4.127,0.)).rg;
    float dirty=texture(uColor,vec3(uv.xy*1.789,6.)).r;
    float heel=1.-smoothstep(.007,.234,vPosition.y+.11*(dirty-.221)+.044*(surface.g-.531));
    float cavity=.81+.212*smoothstep(.36,1.,N.y);
    color*=cavity*(.473+surface*.731);
    color=mix(color,vec3(.142,.133,.124)*(.551+dirty),.463*heel);
    vec2 ice=.393*(powder.xy-.562)+.414*(micro-.564);
    N=normalize(N+vec3(ice.x,.044,ice.y)*(1.-smoothstep(3.,12.,z)));
    gloss=clamp(.126+heel*.22+.34*(powder.z-.51),.063,.721);
   }else if(index< -1.5){
    vec2 d=abs(fract(vUV+.5)-.5);
    vec2 e=fwidth(vUV)+.0001;
    float fade=1.-smoothstep(.09,.32,length(e));
    if(index> -2.5){
     // Woven tartan paper, filtered to avoid crawling lines in motion.
     vec2 bar=1.-smoothstep(.102-e,.108+e,d);
     vec2 pin=1.-smoothstep(.017-e,.019+e,abs(d-.216));
     color*=1.-.422*fade*(bar.x+bar.y);
     color=mix(color,vec3(.572,.312,.073),max(pin.x,pin.y)*fade*.64);
    }else{
     float emboss=1.-smoothstep(.007-length(e),.016+length(e),abs(length(d)-.26));
     color+=vec3(.264,.171,.083)*emboss*fade;
     gloss+=emboss*fade*.25;
    }
   }
   result=incident(vPosition,N,E,gloss,color,metal);
   if(index> -9.5)result*=.683+.317*clamp(vLocal.z*6.37,0.,1.);
   result+=color*metal*(.033+.083*pow(max(.0,dot(reflect(-E,N),uSun)),3.));
  }
  gl_FragColor=vec4(result,1.);
 }
`
export function finishes(field){
 const mat=lit({name:'Town materials',vertexShader,fragmentShader},
  field.uniforms)
 return mat
}
export const shapes={box,column,taper,cone,bulb,torus,gable}
const v=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),euler=new T.Euler(),m=new T.Matrix4()
const disc=new T.CircleGeometry(.5,18)
const identity=new T.Quaternion(),dir=new T.Vector3(),a1=new T.Vector3(),a2=new T.Vector3()
// A kit is one visibility cell. Parts in a cell share vertex buffers and a material.
// The origin follows the street. Local (x, y, z) runs across a facade, up and outward.
export class Kit{
 constructor(parent,mat,field,glints,shadows=true){
  this.parent=parent;this.mat=mat;this.field=field;this.glints=glints
  this.shadows=shadows;this.position=new T.Vector3();this.heading=new T.Quaternion()
  this.batches=new Map();this.marks=[];this.windows=[]
 }
 local(x=0,y=0,z=0,yaw=0){
  this.position.set(x,y,z);this.heading.setFromAxisAngle(Y,yaw)
  return this
 }
 within(x,y,z,yaw,fn){
  const origin=this.position.clone(),frame=this.heading.clone()
  this.position.copy(this.toWorld(x,y,z))
  this.heading.multiply(q.setFromAxisAngle(Y,yaw))
  fn()
  this.position.copy(origin);this.heading.copy(frame)
 }
 toWorld(x,y,z){
  return v.set(x,y,z).applyQuaternion(this.heading).add(this.position)
 }
 pane(x,y,z,w,h,yaw=0,pitch=0,glass=0){
  const p=this.toWorld(x,y,z)
  q.setFromEuler(euler.set(pitch,yaw,0,'YXZ')).premultiply(this.heading)
  this.windows.push({m:new T.Matrix4().compose(p,q,scale.set(w,h,.012)),glass})
 }
 vent(x,y,z,h,radius,density,c=0x657d96,range=92,speed=1.214,growth=.163){
  const outlets=this.field.outlets??=[]
  const outlet={p:this.toWorld(x,y,z).clone(),h,radius,density,c,range,speed,growth}
  outlets.push(outlet)
  return outlet
 }
 glow(x,y,z,tint,radius,gain=1){
  const pos=this.toWorld(x,y,z)
  this.glints?.add(pos.x,pos.y,pos.z,tint,radius,gain)
 }
 lamp(x,y,z,color,power,range=9,flicker=0){
  const p=this.toWorld(x,y,z)
  return this.field.lamp(p.x,p.y,p.z,color,power,range,flicker)
 }
 contact(x,y,z,w,d,opacity=.94){
  const p=this.toWorld(x,y+.027,z)
  q.setFromAxisAngle(new T.Vector3(1,0,0),-half).premultiply(this.heading)
  scale.set(w,d,1)
  m.compose(p,q,scale)
  this.marks.push({m:m.clone(),opacity})
 }
 piece(kind,style,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let b=this.batches.get(kind)
  if(!b){b={matrices:[],styles:[],tints:[]};this.batches.set(kind,b)}
  const pos=this.toWorld(x,y,z)
  scale.set(w,h,d)
  if(rx?.isQuaternion)q.copy(rx)
  else if(rx||ry||rz)q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
  else q.copy(identity)
  q.premultiply(this.heading)
  m.compose(pos,q,scale)
  m.toArray(b.matrices,b.matrices.length)
  const c=style.color
  b.tints.push(c.r,c.g,c.b)
  b.styles.push(style.layer,style.scale,style.polish,style.light)
 }
 // Horizontal ends, even on steep or curved runs. A plain cylinder
 // rotation would bank the full width and put the beams above the road.
 ribbon(style,x,y,z,X,Y,Z,width,height){
  this.box(style,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,width,height,1)
  const array=this.batches.get(box).matrices,j=array.length-8
  array[j]=x-X;array[j+1]=y-Y;array[j+2]=z-Z
 }
 label(style,label,x,y,z,width,height,ry=0,depth=.038){
  this.piece(lettering(label),style,x,y,z,width,height,depth,0,ry)
 }
 round(...a){this.piece(softened,...a)}
 box(...a){this.piece(box,...a)}
 pole(...a){this.piece(column,...a)}
 ball(...a){this.piece(bulb,...a)}
 ring(style,x,y,z,d,rx=0,ry=0,rz=0){this.piece(torus,style,x,y,z,d,d,d,rx,ry,rz)}
 roof(...a){this.piece(gable,...a)}
 rod(style,x0,y0,z0,x1,y1,z1,width,depth,kind=box){
  dir.set(x1-x0,y1-y0,z1-z0);const length=dir.length()
  if(length<.0001)return
  q.setFromUnitVectors(Y,dir.normalize())
  this.piece(kind,style,(x1+x0)/2,(y1+y0)/2,(z1+z0)/2,width,length,depth||width,q)
 }
 line(style,x0,y0,z0,x1,y1,z1,width){
  this.rod(style,x0,y0,z0,x1,y1,z1,width,width,column)
 }
 shadowsOnGround(){
  if(!this.marks.length)return
  const mat=new T.ShaderMaterial({
   name:'Prop contact',transparent:true,depthWrite:false,
   vertexShader:`
    varying vec2 v;
    varying float density;
    void main(){
     v=2.*uv-1.;
     density=instanceColor.r;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 v;
    varying float density;
    void main(){
     float radial=dot(v,v);
     float a=exp(-3.4*radial)*.72+exp(-22.*radial)*.28;
     gl_FragColor=vec4(.009,.013,.027,a*density*(1.-smoothstep(.7,1.,radial)));
    }`
  })
  const batch=new T.InstancedMesh(disc,mat,this.marks.length),c=new T.Color()
  this.marks.forEach(({m,opacity},j)=>{
   batch.setMatrixAt(j,m);batch.setColorAt(j,c.setScalar(opacity))
  })
  batch.renderOrder=-1;batch.userData.rigid=true;batch.layers.set(1);batch.computeBoundingSphere()
  this.parent.add(batch);this.marks.length=0
 }
 flush(){
  this.trim?.flush()
  for(const [source,b] of this.batches){
   const geo=new T.BufferGeometry()
   // Instances differ in finish only. Do not rescan every vertex of the
   // same street lamp, window or railing for each block in both cities.
   if(!source.boundingSphere)source.computeBoundingSphere()
   geo.boundingSphere=source.boundingSphere.clone()
   geo.name=source.name
   geo.setIndex(source.index)
   for(const [name,a] of Object.entries(source.attributes))geo.setAttribute(name,a)
   geo.setAttribute('finish',new T.InstancedBufferAttribute(new Float32Array(b.styles),4))
   const mesh=new T.InstancedMesh(geo,this.mat,b.tints.length/3)
   mesh.instanceMatrix.array.set(b.matrices)
   mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.tints),3)
   mesh.userData.form=source===box?1:source===column||source===taper?2:source===bulb?3:source===softened?1:0
   mesh.castShadow=this.shadows&&source!==bulb&&source!==torus
   mesh.receiveShadow=true;mesh.userData.rigid=true;mesh.userData.owned=true
   mesh.computeBoundingSphere()
   {
    let extent=0
    for(let j=0;j<b.matrices.length;j+=16){
     const a=b.matrices
     for(let i=j;i<j+12;i+=4)extent=Math.max(extent,Math.hypot(a[i],a[i+1],a[i+2]))
    }
    // Small objects still shade the static light field. Do not re-draw
    // keys, crockery and lettering in the directional map every frame.
    const signage=source.name.startsWith('Cast type')
    const prop=b.styles[0]<=-10||signage||source!==box&&source!==column&&source!==bulb&&b.styles[0]===-1
    if(extent<.193||prop&&extent<.84||signage)mesh.castShadow=false
    if(extent<.233||prop&&extent<1.124)mesh.layers.set(1)
    if(source.name.startsWith('Cast type')&&extent<1.9)mesh.layers.set(1)
    if(prop&&extent<.61){
     mesh.layers.set(1)
     mesh.userData.fine=Math.max(9.54,extent*31.57)
    }
   }
   if(source.userData.distant){
    const far=new T.BufferGeometry(),low=source.userData.distant
    for(const [name,a] of Object.entries(low.attributes))far.setAttribute(name,a)
    if(low.index)far.setIndex(low.index)
    far.setAttribute('finish',geo.attributes.finish)
    far.name=low.name
    mesh.userData.windowLevels=[geo,far]
    if(source.userData.machine)mesh.userData.machine=true
    if(source.userData.snowBank){
     mesh.layers.set(1)
     mesh.userData.snowBank=true
     mesh.userData.fine=27.6
    }
    mesh.castShadow=false
   }
   if(this.valleyTrim)mesh.layers.set(1)
   if(source.userData.chips){
    mesh.layers.set(1)
    mesh.userData.fine=16.4
    mesh.castShadow=false
   }
   if(this.inShop){
    const r=mesh.boundingSphere.radius
    if(source!==box)mesh.layers.set(1)
    mesh.userData.fine=source===box?47.1:source.name==='book_encyclopedia_set_01'?10.1:
     source.name==='mantel_clock_01'?11.2:source.name==='lantern_chandelier_01'?15.8:
     Math.min(19.7,mesh.userData.fine||13.37)+(r>4?1.79:0)
   }
   if(source===column||source===bulb||source===torus||source===softened)mesh.userData.profile=profile(source,mesh)
   this.parent.add(mesh)
  }
  this.batches.clear()
  this.shadowsOnGround()
  flushWindows(this)
 }
}
export {half}
