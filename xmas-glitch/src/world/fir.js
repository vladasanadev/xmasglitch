import * as T from 'three'
import {material,light,paint,brass,gold,frost,half,shapes} from './kit.js'
import {needleLevels as levels,conifer} from './spruce.js'
import {parcel, bowRibbon} from './wrap.js'
const tau=Math.PI*2
const bauble=new T.SphereGeometry(.5,13,9)
const silver=paint(0xd9d1bd,.046),champagne=paint(0xe3b075,.072),carmine=paint(0xbd0b19,.119),lacquer=paint(0x893223,.08),jade=paint(0x33796b,.084)
const tin=material(8,0xb28e61,.15,.67),filament=light(0xffd387,4.31),flame=light(0xff4825,2.66)
const colors=[carmine,champagne,champagne,lacquer,silver,jade,carmine,champagne]
const swatch=new T.Color()
const maroon=paint(0x88151c,.27),burgundy=paint(0xb21b27,.45),paper=paint(0xb48c5a,.58)
const teal=paint(0x104539,.63),linen=paint(0xf3dca7,.8),wood=paint(0x482d22,.67)

const mat=new T.Matrix4(),rot=new T.Quaternion(),scale=new T.Vector3(),euler=new T.Euler()

export function firMaterial(field){
 return new T.ShaderMaterial({name:'Norway spruce • volumetric boughs',side:T.DoubleSide,
  uniforms:{...field.uniforms},
  vertexShader:`
   attribute vec3 branchTint;
   varying vec3 pigment;
   uniform float uTime;
   uniform vec3 uSun,uAmbient,uKeyColor;
   uniform vec4 uLights[12];
   uniform vec3 uFlux[12];
   void main(){
    mat4 world=modelMatrix*instanceMatrix;
    vec4 p=world*vec4(position,1.);
    vec3 N=normalize(mat3(world)*normal);
    p.x+=sin(p.z*.81+p.y*2.6+uTime*1.24)*.012*position.x;
    float sky=clamp(.51+.49*N.y,.0,1.);
    float t=clamp(position.x,0.,1.);
    vec3 V=normalize(cameraPosition-p.xyz);
    vec3 irrad=.125+uAmbient*(.56+.61*sky)+(.14+.64*max(.0,dot(N,uSun)))*uKeyColor;
    vec3 spec=vec3(0.);
    for(int j=0;j<5;j++){
     vec3 L=uLights[j].xyz-p.xyz;
     float q=dot(L,L);
     float edge=max(0.,1.-q*uLights[j].w);
     vec3 power=uFlux[j]*(edge*edge/(6.4+q));
     L*=inversesqrt(q+.001);
     irrad+=power*(.08+.43*max(.0,dot(L,N)));
     float hl=clamp(dot(N,normalize(V+L)),.0,1.);
     spec+=power*hl*hl*hl*hl*hl*hl*.028;
    }
    vec3 color=branchTint*(.32+.93*instanceColor);
    float tint=smoothstep(.7,.99,N.y)*smoothstep(.61,.95,.5+.5*sin(3.1*p.x+2.19*p.z-9.4*p.y));
    vec3 tips=mix(color,vec3(.212,.291,.352),.487*tint*t);
    pigment=(tips*irrad+spec)*(.267+.81*t);
    gl_Position=projectionMatrix*viewMatrix*p;
   }
  `,
  fragmentShader:`
   varying vec3 pigment;
   void main(){gl_FragColor=vec4(pigment,1.);}
  `})
}

export class Fir{
 constructor(parent,kit,rng){
  this.parent=parent;this.k=kit;this.rng=rng;this.batches=new Map()
 }
 sprig(x,y,z,length,roll,yaw,pitch,tint=0xffffff,gain=1,hero=0){
  const p=this.k.toWorld(x,y,z)
  rot.setFromEuler(euler.set(roll,yaw,pitch,'YZX')).premultiply(this.k.heading)
  scale.set(length,length,length)
  // Split only large hero branches. A camera on the north side doesn't
  // need to tessellate the south-facing needles or the crown at 12 metres.
  const code=hero?1+(p.x>=this.k.position.x?1:0)+(p.z>=this.k.position.z?2:0):0
  let batch=this.batches.get(code)
  if(!batch){batch={m:[],tints:[]};this.batches.set(code,batch)}
  mat.compose(p,rot,scale).toArray(batch.m,batch.m.length)
  if(this.record)this.record.push(mat.clone())
  swatch.set(tint).multiplyScalar(gain)
  batch.tints.push(swatch.r,swatch.g,swatch.b)
 }
 flush(material){
  for(const [code,{m,tints}] of this.batches){
   const o=new T.InstancedMesh(levels[0],material,tints.length/3)
   o.userData.rigid=true;o.userData.needleLevels=levels;o.userData.premium=code>0
   o.instanceMatrix.array.set(m)
   o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3)
   o.computeBoundingSphere()
   this.parent.add(o)
  }
  this.batches.clear()
 }
 bow(x,y,z,l){
  const k=this.k
  for(const side of [-1,1]){
   k.piece(bowRibbon,burgundy,x,y-l*.036,z+.041,l*1.92,l*1.38,l*1.96,0,side<0?Math.PI:0,.127*side)
   k.rod(maroon,x,y-.019,z+.013,x+side*l*.183,y-l*.462,z+.034,l*.146,l*.041)
   k.rod(burgundy,x+side*l*.183,y-l*.462,z+.034,x+side*l*.221,y-l*.683,z+.117,l*.143,l*.031)
  }
  k.ball(burgundy,x,y,z+.051,l*.22,l*.27,l*.306)
 }
 wreath(x,y,z,l){
  const k=this.k,r=this.rng
  k.ring(teal,x,y,z,l)
  for(let j=0;j<19;j++){
   const angle=j*tau/19
   const px=x+Math.cos(angle)*l*.456,py=y+Math.sin(angle)*l*.456
   this.sprig(px,py,z+.04,l*.51,r()*.5,.06,angle+1.85,0x8f9955,.88)
   if(j%2){
    k.ball(j%3?maroon:gold,px,py,z+.111,l*.105,l*.11,l*.11)
    k.glow(px,py,z+.165,0xff9c39,.24,.68)
   }
  }
  this.bow(x,y-l*.39,z+.14,l*.51)
 }
 swag(x1,y,z,x2,dip,l=.68,lights=true){
  const k=this.k,r=this.rng,segments=Math.ceil((x2-x1)*3/l)
  for(let i=0;i<segments;i++){
   const t=i/segments,x=x1+(x2-x1)*t,py=y-4*t*(1-t)*dip
   const a=Math.atan(-4*dip*(1.-2*t)/(x2-x1))
   this.sprig(x,py,z,l*(.88+r()*.27),r()*1.13-.51,r()*.34-.2,a+r()*.45-.18,0xc3af7b,.7+r()*.9)
   if(lights){
    k.glow(x,py-.056,z+.151,0xffb04a,.41,.78+r()*.7)
    if(i%3===0)k.ball(i%2?gold:maroon,x,py-l*.169,z+.08,.107,.119,.107)
   }
  }
 }
 presents(x,y,z,s){parcel(this.k,this.rng,x,y,z,s)}
 tree(x,y,z,h,{decorated=true,gifts=false,detail=1,star=true,bough=null}={}){
  const k=this.k,r=this.rng,width=h*.244
  k.piece(shapes.taper,wood,x,y+h*.472,z,.048*h,h*.94,.048*h)
  k.ball(frost,x,y-.027,z,width*1.52,.17,width*1.31)
  k.contact(x,y+.067,z,width*3.17,width*3.18,1.08)
  const hooks=bough?.hooks
  this.record=bough?.needles
  conifer(this,x,y,z,h,{decorated,detail,bark:wood,ornament(bx,by,bz,a,j,i,t,hot){
   const peg=hooks&&{x:bx,y:by,z:bz,j,i,t,hot,tip:bough.needles.at(-1)}
   if(peg)hooks.push(peg)
   if(hot||i%2===1){
    const red=j%5===1&&i%3===0
    const size=detail?.027:.019
    k.ball(red?flame:filament,bx,by,bz,size,size*1.53,size,0,a,.37)
    k.glow(bx,by,bz,red?0xff3923:0xffbc58,.415+r()*.19,1.18+r()*1.27)
   }
   if(detail&&r()>.638&&j>0&&t<.912){
    const d=(.101+r()**2*.133)*(1.-t*.418)
    const hook=.07+r()*.094
    const paint=colors[Math.floor(r()*colors.length)]
    if(peg){
     peg.size=d;peg.drop=hook
     return
    }
    k.line(tin,bx,by+.037,bz,bx,by-hook,bz,.006)
    k.pole(champagne,bx,by-hook,bz,d*.221,d*.202,d*.234)
    k.piece(bauble,paint,bx,by-hook-d*.526,bz,d,d,d)
   }
  }})
  this.record=null
  if(star&&decorated){
   const l=h*.058
   for(let j=0;j<4;j++)k.box(brass,x,y+h*.953,z,.021,l*1.82,.028,0,0,j*Math.PI/4)
   k.glow(x,y+h*.953,z+.037,0xffae3c,l*8,2.35)
  }
  if(gifts)for(let j=0;j<7;j++){
   const a=j*2.4,l=.31+r()*.47
   this.presents(x+width*.69*Math.cos(a),y+.04,z+width*.69*Math.sin(a),l)
  }
 }
}
