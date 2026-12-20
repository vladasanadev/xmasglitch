import * as T from 'three'
import {random,TAU} from '../adventure/math.js'

// Meshes in these outlying villages are only two to ten pixels tall at
// game scale. The terrain, roofs, spruces and lit windows all share depth.
function model(construct){
 const XYZ=[],tints=[]
 const tri=(a,b,c,color,power=1)=>{
  const tone=new T.Color(color).multiplyScalar(power)
  for(const v of [a,b,c]){
   XYZ.push(...v)
   tints.push(tone.r,tone.g,tone.b)
  }
 }
 construct(tri,(a,b,c,d,color,power)=>{
  tri(a,b,c,color,power);tri(c,d,a,color,power)
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(XYZ,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 return g
}
function spruce(){
 return model(tri=>{
  for(let j=0;j<4;j++){
   const ring=[],h=.131+j*.192,r=.185-j*.028
   const peak=[.023,h+.327-j*.021,.015]
   for(let i=0;i<6;i++){
    const a=i*TAU/6+j*1.724,t=r*(i%2?.81:1.104)
    ring.push([t*Math.cos(a),h+(i%2?.047:0),t*Math.sin(a)])
   }
   for(let i=0;i<6;i++)tri(peak,ring[i],ring[(i+1)%6],i%3===0?0x415e6c:0x112635,.51+j*.221)
  }
 })
}
function refuge(){
 return model((tri,face)=>{
  for(const s of [-1,1]){
   const z=s*.46,x=s*.64,y=.413
   face([-.64,-.263,z],[.64,-.263,z],[.64,y,z],[-.64,y,z],s<0?0x463733:0x211c20)
   face([x,-.263,-.46],[x,-.263,.46],[x,y,.46],[x,y,-.46],0x2d2624)
   tri([x,y,-.46],[x,y,.46],[x,.753,0],0x362622)
   face([-.766,.783,0],[.766,.783,0],[.766,.338,s*.595],[-.766,.338,s*.595],s>0?0x60718d:0xa8b8ca)
   for(let q of [-.41,-.11,.36]){
    const m=z*1.027
    face([q-.08,.131,m],[q+.077,.131,m],[q+.077,.317,m],[q-.08,.317,m],0xffb451,5.54)
   }
   const A=x*1.031
   face([A,.184,-.1],[A,.184,.109],[A,.47,.109],[A,.47,-.1],0xff974f,7.33)
  }
 })
}
const material=new T.ShaderMaterial({side:T.DoubleSide,
 vertexShader:`
  attribute vec3 color;varying vec3 lit;
  void main(){
   vec4 p=instanceMatrix*vec4(position,1.);
   vec3 world=(modelMatrix*p).xyz;
   float d=distance(cameraPosition,world);
   float layer=exp(-abs(world.y-21.)*.041);
   float haze=clamp(.07+.576*(1.-exp(-.00138*d))+.263*layer,.0,.93);
   vec3 lamp=color*instanceColor;
   lit=mix(lamp,vec3(.069,.144,.234),haze);
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,
 fragmentShader:`varying vec3 lit;
 void main(){gl_FragColor=vec4(lit,1.);}`
})
export function timberline(city){
 const group=new T.Group()
 if(city.w)return group
 group.name='On the ridge'
 const r=random(377)
 const sample=city.assets.range.sample
 const styles=[spruce(),refuge()],sets=new Map()
 const add=(id,x,y,z,h,a,value)=>{
  const key=id+':'+Math.floor(x/479)+':'+Math.floor((z+149)/479)
  if(!sets.has(key))sets.set(key,{id,pts:[]})
  sets.get(key).pts.push([x,y,z,h,a,value])
 }
 for(let i=0;i<6310;i++){
  const a=r()*TAU,d=227+Math.pow(r(),.847)*717
  const x=d*Math.cos(a),z=d*Math.sin(a)-149
  const [y,up]=sample(x,z)
  if(y>105||up<.644||y< -28)continue
  const village=i%27===0&&up>.808
  for(let j=0;j<(village?9:7);j++){
   const h=village?2.861+r()*1.51:2.2+3.9*r()
   const X=x+(r()-.5)*(village?46:28),Z=z+(r()-.5)*(village?39:31)
   const [Y,n]=sample(X,Z)
   if(!village&&n>.932&&r()<.851||n<.563)continue
   add(village?1:0,X,Y-(village?.27:h*.18),Z,h,a+1.47*(r()-.5),village?.318+1.751*r():.534+.431*r())
  }
 }
 const temp=new T.Object3D(),tint=new T.Color()
 for(const {id,pts} of sets.values()){
  const mesh=new T.InstancedMesh(styles[id],material,pts.length)
  mesh.name=id?'Pasture · cabins':'Pasture · wood'
  for(const [i,[x,y,z,h,a,lum]]of pts.entries()){
   temp.position.set(x,y,z);temp.scale.setScalar(h)
   temp.rotation.y=a;temp.updateMatrix()
   mesh.setMatrixAt(i,temp.matrix)
   mesh.setColorAt(i,tint.setScalar(lum))
  }
  mesh.computeBoundingSphere()
  mesh.renderOrder=3
  group.add(mesh)
 }
 city.root.add(group)
 return group
}
