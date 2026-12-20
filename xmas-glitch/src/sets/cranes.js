import * as T from 'three'
import {letters,sites} from '../adventure/story.js'
import {BOTH} from '../adventure/math.js'

// Each creased letter sits on its actual case. The two wings pivot on the
// long fold, leaving the neck, tail and diamond-shaped body stationary.
function foldedBird(){
 const bird=new T.Group(),wings=[]
 const paper=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85,emissive:0xfda64c,emissiveIntensity:.53})
 const point=(x,y,z)=>[x*.001,y*.001,z*.001]
 const o=point(0,2,0),crown=point(0,48,0)
 const fore=point(0,14,45),tail=point(0,8,-52),throat=point(0,99,98),nape=point(0,91,77),nip=point(0,75,125),tip=point(0,82,-154)
 function fold(triangles){
  const positions=[],colors=[]
  for(const [a,b,c,hex] of triangles){
   positions.push(...a,...b,...c)
   const hue=new T.Color(hex).toArray()
   colors.push(...hue,...hue,...hue)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const piece=new T.Mesh(geo,paper);bird.add(piece);return piece
 }
 for(const s of [-1,1]){
  const shoulder=point(s*24,16,1),root=point(s*6,1,31),wing=point(s*176,65,-44),ridge=point(s*59,39,-22)
  fold([[fore,crown,shoulder,0xffd699],[shoulder,crown,tail,0xfff1da],[root,fore,shoulder,0x9e7242],
   [o,shoulder,tail,0xca8765],[root,nape,fore,0xffdc9b],[nape,fore,throat,0xfff8ee],
   [nape,throat,nip,0xda5933],[tail,tip,shoulder,0xffdd98],[o,tip,tail,0xfff7ea]])
  wings.push(fold([[fore,wing,ridge,0xffffec],[ridge,tail,wing,0xffce92],[fore,ridge,shoulder,0xffeac8],[shoulder,ridge,tail,0xd39257]]))
 }
 bird.name='Yun’s folded letter'
 return {bird,wings}
}
export function cranes(city){
 for(const [id] of letters){
  const item=sites[id]
  if(item.realm!==BOTH&&item.realm!==city.w)continue
  const {bird,wings}=foldedBird()
  const base=item.y+.246
  city.cell(item.x,item.z,.66,.66,(_k,_f,_r,node)=>{
   bird.position.set(item.x,base,item.z);node.add(bird)
  },{range:44,shadow:false,tick:g=>{
   bird.visible=!g.flags[id]
   if(!bird.visible)return
   const t=g.age+.41*item.x
   bird.position.y=base+.04*Math.sin(t*1.93)
   bird.rotation.y=t*.51
   wings[0].rotation.z=-.064+.108*Math.cos(t*2.52)
   wings[1].rotation.z=-wings[0].rotation.z
  }})
 }
}
