// Reshape a right hand with the CC0 reference joints, in millimetres.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createRequire} from 'node:module'
import * as T from 'three'
const sharp=createRequire(import.meta.url)('sharp')
const path=join(process.env.GAME_SCRATCH,'heads')
const rows=name=>readFileSync(join(path,name),'utf8').split(/\r?\n/)
const base=[],uv=[],parts={}
let group
for(const line of rows('base.obj')){
 const [tag,...fields]=line.trim().split(/\s+/)
 if(tag==='g')group=parts[fields[0]]??=[]
 if(tag==='v')base.push(new T.Vector3(...fields.map(Number)))
 if(tag==='vt')uv.push(new T.Vector2(...fields.map(Number)))
 if(tag==='f')group.push(fields.map(x=>x.split('/').map(i=>Number(i)-1)))
}
const joint=(points,key)=>{
 const used=new Set(parts[key].flat().map(([i])=>i))
 const sum=new T.Vector3()
 for(const i of used)sum.add(points[i])
 return sum.multiplyScalar(1/used.size)
}
function morph(targets){
 const points=base.map(p=>p.clone())
 for(const [name,weight] of targets){
  for(const l of rows(name+'.target')){
   if(!/^\d/.test(l))continue
   const [i,x,y,z]=l.split(/\s+/).map(Number)
   points[i].addScaledVector(new T.Vector3(x,y,z),weight)
  }
 }
 return points
}

const p=morph([['caucasian-female-young',1]])
const pt=k=>joint(p,'joint-r-'+k)
const w=pt('hand'),ax=pt('finger-3-1').sub(w).normalize(),across=pt('finger-2-1').sub(pt('finger-5-1')).normalize(),back=across.clone().cross(ax).normalize().negate(),thumb=ax.clone().cross(back).normalize().negate()
const coords=p.map(v=>v.clone().sub(w)).map(v=>new T.Vector3(ax.dot(v),thumb.dot(v),back.dot(v)).multiplyScalar(100))
const faces=parts.body.filter(face=>face.every(([i])=>coords[i].x>=-34&&coords[i].length()<202&&p[i].x< -3))

// Use the real webbing of each finger as the boundary of articulation.
// Smooth the neighbourhood over connected vertices, never through air
// between the fingers. This keeps the little finger free of the ring.
const pins=Array.from({length:5},(_,i)=>Array.from({length:4},(_,j)=>{
 const v=pt('finger-'+(i+1)+'-'+(j+1)).sub(w)
 return new T.Vector3(ax.dot(v),thumb.dot(v),back.dot(v)).multiplyScalar(100)
}))
const all=[...new Set(faces.flat().map(([i])=>i))]
const ring=new Map(all.map(i=>[i,new Set()]))
const weights=new Map()
for(const face of faces)for(const [j,[i]] of face.entries()){
 ring.get(i).add(face[(j+1)%4][0])
}
for(const i of all){
 const v=coords[i]
 let closest=Infinity,f=0
 for(const [finger,chain] of pins.entries()){
  for(let j=0;j<3;j++){
   const dis=new T.Line3(chain[j],chain[j+1]).closestPointToPoint(v,true,new T.Vector3()).distanceTo(v)
   if(dis<closest){closest=dis;f=finger}
  }
 }
 weights.set(i,pins.map((_,j)=>Number(j===f)))
}
for(let pass=0;pass<4;pass++){
 const updated=new Map()
 for(const i of all){
  const a=ring.get(i)
  updated.set(i,weights.get(i).map((v,k)=>.65*v+.35*[...a].reduce((sum,j)=>sum+weights.get(j)[k],0)/a.size))
 }
 for(const i of all)weights.set(i,updated.get(i))
}
function bend(i,reach){
 const v=coords[i],result=new T.Vector3()
 const finger=weights.get(i)
 for(let k=0;k<5;k++){
  if(finger[k]<.00001)continue
  const chain=pins[k],a=v.clone()
  for(let j=2;j>=0;j--){
   const pivot=chain[j]
   const local=chain[j+1].clone().sub(pivot).normalize()
   const amt=T.MathUtils.smoothstep(v.clone().sub(pivot).dot(local),-10,9)
   const angle=k===0?(reach?[-.074,-.143,-.035]:[.537,.508,.343]):reach?
      [-.209-.02*k,-.151,-.18]:[.607+k*.034,.957,.698]
   const hinge=k===0?new T.Vector3(-.08,.42,-.93).normalize():new T.Vector3(0,1,0)
   a.sub(pivot).applyAxisAngle(hinge,angle[j]*amt)
   if(k!==0&&j===0)a.applyAxisAngle(new T.Vector3(0,0,1),(2.32-k)*amt*(reach?-.119:-.132))
   a.add(pivot)
  }
  result.addScaledVector(a,finger[k])
 }
 return result
}

// Mark the hem of each finger and taper its leather covering.
function hem(i){
 const v=coords[i],sum=weights.get(i)
 return sum.reduce((s,b,k)=>{
  if(!b)return s
  const line=pins[k][1].clone().sub(pins[k][0]).normalize()
  return s+b*(v.clone().sub(pins[k][1]).dot(line)+(k===0?-11:5))
 },0)
}
// The terminal joint defines a rounded nail bed on the dorsal side.
function enamel(i){
 const v=coords[i],sum=weights.get(i)
 return sum.reduce((s,b,k)=>{
  if(!b||k===0)return s
  const line=pins[k][3].clone().sub(pins[k][2])
  const q=v.clone().sub(pins[k][2])
  const d=q.dot(line)/line.lengthSq()
  const ring=q.addScaledVector(line,-d)
  const l=k===4?3.75:4.63
  const a=Math.pow((d-.661)/.296,4)+Math.pow(ring.y/l,4)
  return s+b*T.MathUtils.smoothstep(ring.z,.13,2.11)*(1-T.MathUtils.smoothstep(a,.631,1.913))
 },0)
}
const skin=await sharp(join(path,'sister.png')).resize(2048,2048).removeAlpha().raw().toBuffer()
const rgb=new Map()
for(const f of faces)for(const [i,u] of f){
 const a=uv[u],j=3*(Math.floor(a.x*2048)+2048*Math.floor((1-a.y)*2048))
 if(!rgb.has(i)||a.y<.7)rgb.set(i,[skin[j],skin[j+1],skin[j+2]])
}
const original=all.map(i=>{
 const v=coords[i],border=hem(i)
 const pad=1-T.MathUtils.smoothstep(border,-2,2)
 const q=1+.121*pad
 function fit(p){
  const fold=.66*Math.sin(v.x*.413+v.y*.043)*Math.exp(-v.x*v.x*.00211)
  const extent=(p.z+4)*q+fold-4
  return [.991*p.x,p.y*(.945+pad*.047),extent]
 }
 return [...fit(v),...fit(bend(i,true)),...fit(bend(i,false)),border,enamel(i),...rgb.get(i)]
})

// One Catmull-Clark pass at export. Morph targets share every edge.
const index=new Map(all.map((n,i)=>[n,i]))
const quads=faces.map(f=>f.map(([i])=>index.get(i)))
function subd(points,faces){
 const sum=(sets,ws)=>sets[0].map((_,i)=>sets.reduce((s,p,j)=>s+p[i]*(ws?.[j]??(1/sets.length)),0))
 const mids=faces.map(f=>sum(f.map(i=>points[i])))
 const edges=new Map()
 const byNode=points.map(()=>({face:[],edge:[]}))
 const key=(i,j)=>Math.min(i,j)*points.length+Math.max(i,j)
 for(const [k,quad] of faces.entries())for(const [idx,i] of quad.entries()){
  const j=quad[(idx+1)%4],n=key(i,j)
  if(!edges.has(n)){
   edges.set(n,{end:[i,j],joint:[]})
   byNode[i].edge.push(j);byNode[j].edge.push(i)
  }
  edges.get(n).joint.push(mids[k])
  byNode[i].face.push(mids[k])
 }
 const out=points.map((p,i)=>{
  const {edge,face}=byNode[i],n=edge.length
  if(n!==face.length)return p
  return sum([sum(face),sum(edge.map(k=>points[k])),p],[1/n,1/n,1-2/n])
 })
 for(const e of edges.values()){
  e.id=out.length
  out.push(sum([...e.end.map(i=>points[i]),...e.joint]))
 }
 const tris=[]
 for(const [k,f]of faces.entries()){
  const c=out.length;out.push(mids[k])
  for(const [j,i]of f.entries()){
   const a=edges.get(key(i,f[(j+1)%4])).id,b=edges.get(key(i,f[(j+3)%4])).id
   tris.push(i,a,c,c,b,i)
  }
 }
 return [out,tris]
}
const [points,tris]=subd(original,quads)
const data=new Int16Array(points.length*14)
for(const [i,a]of points.entries())for(const [j,v]of a.entries()){
 const n=Math.round(v*(j===10?10000:j>10?100:133))
 if(Math.abs(n)>32767||!Number.isFinite(n))throw Error('Invalid hand coordinates '+[i,j,v,n,a])
 data[i*14+j]=n
}
writeFileSync('public/cast/fingers.bin',Buffer.concat([Buffer.from(new Uint32Array([points.length,tris.length]).buffer),Buffer.from(data.buffer),Buffer.from(new Uint16Array(tris).buffer)]))
console.log(points.length,'knots',tris.length/3,'triangles',points.filter(a=>a[10]>.38).length,'nail bed vertices')
