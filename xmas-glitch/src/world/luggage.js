import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {sewing} from '../player/tailor.js'
import {bowRibbon} from './wrap.js'

// All fittings below are in millimetres in the grip frame. Bake the ribs,
// stays and rolled edges into a handful of draws shared by the travellers.
const round=new RoundedBoxGeometry(1,1,1,1,.023)
const cap=new T.SphereGeometry(1,10,8),shaft=new T.CylinderGeometry(1,1,2,14)
const cube=new T.BoxGeometry()
const brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.65})
const canvas=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide})
const cardboard=new T.MeshStandardMaterial({vertexColors:true,roughness:.807})
const coat=[0x142733,0x491821,0x754225,0x1f3331,0x73422a,0x202124,0x1a242e,0x334437]
const gold=0xdfab6a,rust=0x855837,black=0x211d21
const tau=Math.PI*2
const memo=new Map()
function gift(root,style){
 const paper=sewing(root,cardboard),silk=sewing(root,brass)
 const lower=[0x876049,0x2f4c41,0x9d6751,0x794636][style%4]
 const top=[0x801e2c,0x83221b,0x671c27,0x3b3b47][style%4]
 for(const [x,y,z,w,h,d,color]of [[0,0,0,421,187,286,lower],[25,183,-11,348,178,254,top]]){
  paper.dab(round,color,x,y,z,w,h,d)
  paper.dab(round,color,x,y+h*.388,z,w+9,49,d+9)
  const base=y+h*.388-24
  paper.dab(cube,0x44251e,x,base,z,w+3,6,d+3)
  // The four bands turn under the lid and meet again under the parcel.
  const cut=x+23
  silk.dab(cube,gold,cut,y,z,24,h+4,d+3)
  silk.dab(cube,gold,cut,y+h*.388,z,24,54,d+12)
  silk.dab(cube,gold,x,y,z-19,w+3,h+4,21)
  silk.dab(cube,gold,x,y+h*.388,z-19,w+12,54,21)
  for(const s of [-1,1])silk.dab(cube,rust,cut+s*9,y,z,2,h+8,d+5)
 }
 for(const a of [.246,2.281,3.334])silk.dab(bowRibbon,gold,48,279,-31,434,467,439,0,a)
 silk.dab(cap,gold,47,290,-31,23,16,14)
 // Label tucked through the knot and a pair of trimmed tails.
 paper.dab(cube,0xf3dfb8,92,278,36,49,2,94,0,.51)
 silk.lock(gold,[[49,290,-24],[23,281,30],[-8,276,52],[-28,277,93]],8,12,6,.169,0)
 silk.lock(gold,[[49,290,-24],[78,284,6],[129,275,14],[166,276,31]],8,10,6,.162,0)
 silk.finish();paper.finish()
}
function canopy(root,style){
 const bar=sewing(root,brass),trim=sewing(root,canvas)
 const n=10,y=910
 const shape=(i,u,t)=>{
  const a=tau*(i+u)/n,fall=Math.sin(u*Math.PI)
  const r=664*t*(1-.066*fall*fall*t*t)
  return [Math.sin(a)*r,y-258*t*t+18*fall*t*t+2.7*t*fall*Math.sin(u*tau*3.4),Math.cos(a)*r]
 }
 // Tension varies from the sewn rib to the unsupported centre of each
 // fabric panel. Normals are split at the stitched seams.
 const pos=[],faces=[],rgb=[]
 for(let i=0;i<n;i++){
  const base=pos.length/3,shade=new T.Color(coat[style])
  for(let j=0;j<=9;j++){
   for(let l=0;l<=10;l++){
    const u=l/10,t=j/9
    const c=shade.clone().multiplyScalar((i%2?.912:1.034)*(u===0||u===1?.64:1))
    pos.push(...shape(i,u,t).map(v=>v*.001));rgb.push(c.r,c.g,c.b)
    const k=base+j*11+l
    if(j<9&&l<10)faces.push(k,k+11,k+12,k,k+12,k+1)
   }
  }
  const rib=Array.from({length:7},(_,j)=>shape(i,0,j/6))
  bar.lock(black,rib,4,12,6,1,0)
  const [x,b,z]=rib[6]
  bar.dab(cap,gold,x,b-1,z,6,8,6)
  const eye=shape(i,0,.547)
  bar.lock(black,[[0,651,0],[eye[0]*.8,781,eye[2]*.8],eye],3,6,5,1,0)
  bar.dab(cap,rust,...eye,8,7,8)
  trim.lock(0xb88858,Array.from({length:9},(_,j)=>shape(i,j/8,1)),3,11,5,1,0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(faces);g.computeVertexNormals()
 const surface=new T.Mesh(g,canvas)
 surface.castShadow=true;surface.receiveShadow=true;surface.userData.character=true
 root.add(surface)
 bar.dab(shaft,black,0,465,0,8,503,8)
 bar.dab(shaft,rust,0,650,0,18,27,18)
 bar.dab(cap,rust,0,909,0,27,6,27)
 bar.dab(shaft,gold,0,949,0,7,41,7)
 bar.dab(shaft,0x653921,0,-6,0,15,81,15)
 bar.dab(shaft,gold,0,76,0,16,4,16)
 bar.lock(0x71442d,[[0,-76,0],[0,-120,0],[0,-138,17],[0,-144,44],[0,-124,66],[0,-89,71]],14,17,8,1,0)
 bar.dab(cap,gold,0,-89,71,14,9,13)
 bar.finish();trim.finish()
}
function oil(root){
 const frame=sewing(root,brass)
 // Bail pivots through the glove. A cage protects the chimney.
 frame.dab(shaft,black,0,0,0,13,57,13)
 for(const s of [-1,1]){
  frame.lock(rust,[[0,-32,0],[s*57,-82,0],[s*84,-154,0],[s*79,-213,0]],5,15,6,1,0)
  frame.dab(cap,gold,s*77,-208,0,11,11,11)
 }
 for(const [r,h,c]of [[76,-412,black],[81,-401,rust],[86,-386,gold],[72,-372,black],[80,-215,black],[90,-207,rust],[77,-193,rust],[65,-183,black],[41,-174,rust],[33,-161,black]]){
  frame.dab(shaft,c,0,h,0,r,8,r)
 }
 for(let j=0;j<8;j++){
  const p=tau*j/8,x=Math.sin(p),z=Math.cos(p)
  frame.dab(shaft,j%2?rust:black,69*x,-296,69*z,4.4,89,4.4)
  frame.lock(rust,[[69*x,-378,69*z],[79*Math.sin(p+.4),-297,79*Math.cos(p+.4)],[69*z,-213,-69*x]],2.2,7,4,1,0)
 }
 frame.finish()
 const light=new T.Mesh(shaft,new T.MeshBasicMaterial({color:new T.Color(0xffba6a).multiplyScalar(4.47)}))
 light.scale.set(.061,.084,.061);light.position.y=-.29
 root.add(light)
}
export function luggage(root,id,style){
 const grip=new T.Group()
 root.add(grip)
 if(!id)return grip
 const code=id*16+(id===3?0:style)
 if(!memo.has(code)){
  const p=new T.Group()
  if(id===1)gift(p,style)
  if(id===2)canopy(p,style)
  if(id===3)oil(p)
  memo.set(code,p)
 }
 grip.add(memo.get(code).clone())
 if(id===1)grip.position.set(0,1.204,.305)
 if(id===2)grip.position.set(.297,1.176,.236)
 if(id===3)grip.position.set(.318,1.087,.222)
 return grip
}
