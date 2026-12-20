import * as T from 'three'

export class Glints{
 constructor(parent,field){
  this.parent=parent;this.field=field;this.pos=[];this.tint=[];this.data=[];this.color=new T.Color()
 }
 add(x,y,z,tint,diameter,gain){
  this.pos.push(x,y,z)
  const c=this.color.set(tint)
  this.tint.push(c.r*gain,c.g*gain,c.b*gain)
  this.data.push(diameter,Math.sin(x*3+y*11-z))
 }
 flush(material){
  if(!this.pos.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  geo.setAttribute('hue',new T.Float32BufferAttribute(this.tint,3))
  geo.setAttribute('sizePhase',new T.Float32BufferAttribute(this.data,2))
  const lights=new T.Points(geo,material)
  lights.userData.rigid=true;lights.userData.owned=true
  this.parent.add(lights)
  this.pos=null;this.tint=null;this.data=null
 }
}

export function lightMaterial(field,screenHeight={value:800},uSong={value:-1}){
 return new T.ShaderMaterial({name:'Practical bulbs',uniforms:{uTime:field.uniforms.uTime,screenHeight,uSong},
 vertexShader:`
  uniform float screenHeight,uTime,uSong;
  attribute vec2 sizePhase;
  attribute vec3 hue;
  varying vec3 tint;
  varying float sub,glare;
  void main(){
   vec4 view=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*view;
   // The emissive part is placed on the near skin of the bulb.
   gl_Position.z-=.15*projectionMatrix[3][2]*-1.*min(.58,sizePhase.x)/max(-view.z,.17);
   float d=sizePhase.x*screenHeight*projectionMatrix[1][1]*.53/max(.23,-view.z);
   sub=clamp(3./max(d,1.),.035,.41);
   glare=clamp(sizePhase.x*1.14,.19,1.);
   float wave=0.;
   float sparkle=1.;
   if(uSong>=0.){
    vec3 p=position-vec3(-5.283,1.123,-3.213);
    float run=.526*p.y+.083*length(p.xz);
    float along=abs(uSong-.94-run);
    float echo=abs(uSong-10.084-.72*run);
    wave=(1.-smoothstep(.0,.79,min(along,echo)))*(.53+.49*sizePhase.y);
    sparkle=.897+.103*cos(uTime*1.93+position.x*9.21);
   }
   gl_PointSize=clamp(d*(1.+.62*wave),4.,286.);
   float fade=(1.-smoothstep(39.,98.,-view.z))*smoothstep(.2,.79,-view.z);
   tint=hue*(sparkle+2.77*wave)*(.85+.15*sin(uTime*2.12+sizePhase.y*8.9))*fade*smoothstep(.08,2.9,d);
  }
 `,
 fragmentShader:`
  varying vec3 tint;
  varying float sub,glare;
  void main(){
   vec2 p=gl_PointCoord*2.-1.;
   float d=dot(p,p);
   if(d>1.)discard;
   float core=1.-smoothstep(sub*sub*.24,sub*sub+.002,d);
   float falloff=exp(-sqrt(d)*6.7)*1.47+exp(-32.*d)*.39;
   float strip=exp(-abs(p.y)*101.-5.*abs(p.x));
   gl_FragColor=vec4(tint*(core*3.02+falloff*glare*.51+strip*.28*glare),1.);
  }
 `,transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false})
}
