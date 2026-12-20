import * as T from 'three'
import {random,smooth} from '../adventure/math.js'

// The same fold is used on both banks. Each crease has two faces, with
// a separate edge strip where the vellum doubles back over itself.
function fold(){
 const pos=[],uv=[],kind=[]
 function triangle(a,b,c,k){
  pos.push(...a,...b,...c);kind.push(k,k,k)
  for(const [x,y,z]of [a,b,c])uv.push(x+y*.16,y+z*.24)
 }
 function panel(a,b,c,d,k){
  triangle(a,b,c,k);triangle(a,c,d,k)
 }
 for(const side of [-1,1]){
  for(const i of [-1,1]){
   const a=[0,-.041,.069*side],b=[i*.21,-.034,.049*side]
   const c=[i*.421,.171,0],d=[0,.121,.137*side],e=[i*.196,.137,.089*side]
   const f=[0,.112,.131*side],h=[i*.197,.126,.083*side]
   const k=[0,.006,.039*side],point=[-.073,.226,0],base=[i*.175,.041,.011*side]
   panel(a,b,e,d,side*i>0?1:.87)
   triangle(b,c,e,.76)
   panel(d,e,h,f,1.14)
   triangle(e,c,h,.974)
   panel(f,h,base,k,.744)
   panel(h,c,b,base,.819)
   triangle(k,point,base,i<0?1.136:.941)
   triangle(base,[i*.175,.041,0],point,.921)
   triangle(a,b,[i*.21,-.034,0],.413)
   triangle([0,-.041,0],a,[i*.21,-.034,0],.392)
   // A pinched tip and the ridge running down the paper keel.
   triangle([i*.21,-.034,0],b,c,.771)
   triangle([i*.21,-.034,0],c,base,.68)
  }
 }
 function turn(rings,n,k){
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
   const at=([y,r,x=0],m)=>[.105+x+Math.cos(m*6.2832/n)*r,y,Math.sin(m*6.2832/n)*r]
   const a=rings[j-1],b=rings[j]
   panel(at(a,i),at(a,i+1),at(b,i+1),at(b,i),k)
  }
 }
 turn([[.024,.034],[.173,.036],[.178,.032],[.169,.022],[.169,0]],16,2)
 turn([[.17,.002],[.201,.0016,-.003]],7,3)
 turn([[.177,.002],[.185,.012],[.196,.0156],[.213,.0142,-.002],[.235,.0096,-.004],[.254,.0043,-.007],[.268,0,-.016]],16,4)
 turn([[.019,.039],[.09,.039],[.093,.04],[.096,.042],[.097,.038]],9,5)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('kind',new T.Float32BufferAttribute(kind,1))
 geo.computeVertexNormals()
 return geo
}
const vertexShader=`
 attribute float kind;
 attribute vec3 wick;
 uniform float uTime;
 varying vec3 vPaper,vWick,vNormal;
 varying vec2 vUv;
 varying float vKind;
 void main(){
  vec3 local=position;
  float p=wick.z;
  if(kind>3.5&&kind<4.5){
   float curve=clamp((local.y-.189)*12.,0.,1.);
   local.x+=curve*curve*(-.004+.008*sin(uTime*21.7+p)+.009*sin(uTime*12.8-p));
   local.z+=curve*.007*cos(uTime*13.+p);
   local.y+=curve*.008*sin(16.*uTime+2.*p);
  }
  if(kind<1.5){
   local.x+=.008*sin(local.z*38.12+p)*local.y+.002*sin(local.x*39.+p);
   local.y+=.007*cos(local.x*19.+p)*sin(local.z*14.);
   local.z+=.005*sin(local.x*29.+p)*local.z*7.;
  }
  if(kind>1.5&&kind<2.5)local.y+=.0037*sin(local.x*111.32+p)*cos(local.z*91.);
  vNormal=mat3(instanceMatrix)*normal;
  vKind=kind;vWick=wick;vUv=uv;vPaper=local;
  vec4 real=modelMatrix*instanceMatrix*vec4(local,1.);
  gl_Position=projectionMatrix*viewMatrix*real;
 }`
const fragmentShader=`
 uniform float uRealm;
 varying vec3 vPaper,vWick,vNormal;
 varying vec2 vUv;
 varying float vKind;
 float h(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 void main(){
  float intensity=vWick.x;
  float tint=vWick.y;
  vec3 p=vPaper;
  vec3 N=normalize(vNormal);
  vec3 wax=mix(vec3(1.,.273,.044),vec3(.063,.541,1.),uRealm);
  vec3 hot=mix(vec3(1.,.765,.298),vec3(.317,.84,1.),uRealm);
  vec3 white=mix(vec3(.338,.241,.161),vec3(.219,.333,.386),uRealm);
  vec3 ink=mix(vec3(.187,.061,.032),vec3(.015,.102,.177),uRealm);
  vec3 flame=p-vec3(.105,.194,.0);
  float throwDistance=dot(flame,flame);
  float transmission=.041/(throwDistance+.018);
  float side=.51+.49*dot(N,normalize(vec3(.391,.897,.22)));
  vec3 sheet=white*(.289+.283*side)*vKind;
  sheet+=wax*intensity*transmission*(.081+vKind*.627)*mix(.7,1.,tint);
  // Wet, thin mulberry paper. Flecks of sizing and short fibres let
  // the light through. Each line of writing has its own hand and margin.
  float tooth=h(floor(vUv*1067.))-.5;
  float grain=h(floor(vUv*vec2(437.,1203.)))-.5;
  vec2 page=vUv*vec2(112.,39.);
  page.y+=.16*sin(33.*vUv.x)+.031*sin(6.*page.x)+tooth*.064;
  vec2 pen=vec2(page.x-page.y*.316,page.y);
  vec2 letter=floor(pen);
  vec2 mark=fract(pen);
  float seed=h(letter);
  float space=h(vec2(floor(pen.x*.139),letter.y));
  float y=(mark.y-.437)*1.841;
  float join=cos(mark.x*6.283)*.17-.31;
  float nib=mix(.841,1.26,seed);
  float stroke=abs(y-join-sin(mark.x*6.283)*.091);
  float loop=abs(length(vec2((mark.x-.441)*1.92,y-.06)*vec2(nib,1.))-.351);
  float flick=abs(mark.x-.68-y*.134)+max(0.,-y-.39)+max(0.,y-seed*.703);
  float script=1.-smoothstep(.009,.112,min(stroke,min(loop,flick)));
  float visible=1.-smoothstep(.14,.99,fwidth(pen.x));
  sheet*=1.-(.57+.31*seed)*smoothstep(.156,.284,space)*script*visible;
  sheet*=1.+.264*tooth+.227*grain;
  sheet*=1.-.638*(1.-smoothstep(.001,.044+.007*sin(p.x*118.)+.009*grain,p.y));
  // Circular cancellation mark with two parallel waves.
  vec2 post=p.xy-vec2(.22,.081);
  float mr=length(post)+.0016*grain;
  float edge=abs(mr-.038);
  float seal=1.-smoothstep(.0001,.0023,min(edge,abs(mr-.032)));
  float scroll=abs(abs(post.y+sin(post.x*122.131)*.003)-.005);
  seal=max(seal,(1.-smoothstep(.0001,.0016,scroll))*step(-.117,post.x)*step(post.x,-.017));
  sheet=mix(sheet,sheet*vec3(.47,.039,.034),seal*.911);
  vec3 c=sheet;
  if(vKind>1.5){
   float rim=smoothstep(.113,.185,p.y);
   float leak=smoothstep(.086,.198,p.y)*(.69+.31*N.y);
   c=mix(ink,hot*intensity*leak,rim)+vec3(.14,.058,.014)+white*.172;
  }
  if(vKind>2.5)c=ink*.063;
  if(vKind>3.5){
   float q=clamp((p.y-.178)*11.,0.,1.);
   float layer=smoothstep(.03,.26,q);
   vec3 ember=mix(vec3(.087,.151,.611),vec3(.241,.016,.661),uRealm);
   vec3 body=mix(hot,wax,smoothstep(.431,.951,q));
   c=intensity*mix(ember*.459,body*mix(7.7,1.193,q),layer);
  }
  if(vKind>4.5)c=ink+white*.041;
  gl_FragColor=vec4(c,1.);
 }`

const reach=24
const at=new T.Object3D()
export const lanternCount=14
export class Crossing{
 constructor(w){
  this.w=w
  this.lights=Array.from({length:lanternCount},()=>new T.Vector4())
  const r=random(311292)
  this.list=Array.from({length:48},(_,i)=>{
   const lane=i<38?i%4:4+i%3
   const n=i<38?Math.floor(i/4):(i-38)/3
   const x=lane<4?(((n*7)%10)*4.8+lane*2.184+r()*1.563+reach)%48-reach:4.69+n*2.834+lane*.103
   const z=lane<4?39.064+lane*.998+(r()-.5)*.512:34.298+(lane-4)*1.483+(r()-.5)*.617
   return {x,z,scale:.492+r()*.645,speed:lane>3?.029:.401+lane*.024,p:r()*6.2831,yaw:(r()-.5)*1.47,tint:r(),lift:.212+r()*.92,delay:r()*.657+Math.abs(x)*.059}
  })
  Object.assign(this.list[0],{x:-.546,z:39.812,scale:1.035,p:1.21,speed:.401,delay:0,lift:.126,yaw:-.151})
  const geo=fold()
  const vectors=this.wick=new T.InstancedBufferAttribute(new Float32Array(3*this.list.length),3)
  geo.setAttribute('wick',vectors)
  this.list[1].x=6.141
  this.list[3].x=2.788
  this.material=new T.ShaderMaterial({name:'Folded post',uniforms:{uTime:{value:0},uRealm:{value:w}},vertexShader,fragmentShader,side:T.DoubleSide})
  this.boats=new T.InstancedMesh(geo,this.material,this.list.length)
  this.boats.name='The return post'
  this.boats.frustumCulled=false
  this.boats.visible=false
  this.boats.instanceMatrix.setUsage(T.DynamicDrawUsage)
  this.sorted=[]
 }
 update(g,cam,tide){
  const boats=this.boats
  boats.visible=!!g.flags.ferryman&&cam.position.z>11
  if(!boats.visible)return
  const t=g.age,elapsed=g.launched==null?t+11:t-g.launched
  this.material.uniforms.uTime.value=t
  this.sorted.length=0
  for(let i=0;i<this.list.length;i++){
   const o=this.list[i],a=t+o.p,p=o.p
   const appear=smooth((elapsed-o.delay)/.821)
   const x=i<38?(o.x+o.speed*elapsed+reach)%48-reach: o.x+.43*Math.sin(elapsed*.283+p)
   const z=o.z+.182*Math.cos(a*.953)+.118*Math.sin(.55*a)
   const h=tide(x,z,t)
   const rise=this.w*smooth((elapsed-o.delay-.241)/3.799)*o.lift*(.573+.497*Math.sin(t*.813+p))
   const down=(1-appear)*.426
   const y=h+rise-down
   const dx=tide(x+.205,z,t)-tide(x-.205,z,t)
   const dz=tide(x,z+.125,t)-tide(x,z-.125,t)
   const roll=dx*1.428+.052*Math.cos(1.246*a),pitch=dz*-2.957+.046*Math.sin(1.647*a)
   const yaw=o.yaw+.264*Math.sin(a*.739)
   const light=appear*(1.+.062*Math.sin(a*10.9)+.046*Math.cos(19.21*t+p))
   at.position.set(x,y,z)
   at.rotation.set(pitch,yaw,roll,'ZXY')
   at.scale.setScalar(o.scale)
   at.updateMatrix()
   boats.setMatrixAt(i,at.matrix)
   this.wick.setXYZ(i,light,o.tint,p)
   o.realX=x+.105*o.scale*Math.cos(yaw);o.realZ=z-.105*o.scale*Math.sin(yaw)
   o.height=.177*o.scale+rise;o.light=light*o.scale*o.scale
   o.d2=at.position.distanceToSquared(cam.position)
   this.sorted.push(o)
  }
  this.sorted.sort((a,b)=>a.d2-b.d2)
  for(let i=0;i<lanternCount;i++){
   const o=this.sorted[i]
   this.lights[i].set(o.realX,o.height,o.realZ,o.light)
  }
  this.wick.needsUpdate=boats.instanceMatrix.needsUpdate=true
 }
}
