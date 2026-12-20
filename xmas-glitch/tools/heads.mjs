// Offline build of the speaking roles. Shape the CC0 topology around its
// native eye joints before isolating the face and rebasing the UV island.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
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
function quantize(v,array,index,scale){
 v.multiplyScalar(scale).round()
 if(v.toArray().some(n=>!Number.isFinite(n)||Math.abs(n)>32767))throw Error('Morph outside quantization range')
 v.toArray(array,index)
}
const roles={
 sister:[['caucasian-female-young',1]],
 postmistress:[['asian-female-old',.8],['caucasian-female-young',.2]],
 conductor:[['african-male-young',.81],['caucasian-male-old',.19]],
 baker:[['african-female-young',1]],
 elder:[['caucasian-male-old',1]]
}

const output='public/cast'
mkdirSync(output,{recursive:true})
const vertices=[],byId=new Map(),tris=[]
const region=parts.body.filter(vs=>vs.every(([i,u])=>uv[u].x>.63&&base[i].y>5.96))
const size=2048,box={left:1296,top:352,width:752,height:1696}
for(const face of region){
 const [a,b,c,d]=face.map(([i,u])=>{
  if(!byId.has(u)){
   const x=size*uv[u].x-box.left,y=size*(1-uv[u].y)-box.top
   if(x<0||x>=box.width||y<0||y>=box.height)throw Error('Unexpected UV '+[x,y])
   byId.set(u,vertices.length)
   vertices.push({i,x,y})
  }
  return byId.get(u)
 })
 tris.push(a,b,c,c,d,a)
}
// Keep only triangles used by the head, plus a 5 px gutter for mip filtering.
const mask=Buffer.alloc(box.width*box.height)
for(let j=0;j<tris.length;j+=3){
 const [a,b,c]=tris.slice(j,j+3).map(i=>vertices[i])
 const edge=(p,q,x,y)=>(x-p.x)*(q.y-p.y)-(y-p.y)*(q.x-p.x)
 const dir=Math.sign(edge(a,b,c.x,c.y))||1
 for(let y=Math.floor(Math.min(a.y,b.y,c.y));y<=Math.ceil(Math.max(a.y,b.y,c.y));y++){
  for(let x=Math.floor(Math.min(a.x,b.x,c.x));x<=Math.ceil(Math.max(a.x,b.x,c.x));x++){
   if(dir*edge(a,b,x+.5,y+.5)<0||dir*edge(b,c,x+.5,y+.5)<0||dir*edge(c,a,x+.5,y+.5)<0)continue
   mask[x+y*box.width]=255
  }
 }
}
const area=await sharp(mask,{raw:{width:box.width,height:box.height,channels:1}}).dilate(6).greyscale().raw().toBuffer()
const count=vertices.length
const atlas=new Uint16Array(count*2)
vertices.forEach(({x,y},n)=>{
 atlas[n*2]=Math.round(65535*x/box.width)
 atlas[n*2+1]=Math.round(65535*(1-y/box.height))
})
const toBuf=array=>Buffer.from(array.buffer)
writeFileSync(join(output,'cast.bin'),Buffer.concat([toBuf(new Uint32Array([count,tris.length])),toBuf(atlas),toBuf(new Uint16Array(tris))]))
for(const [role,targets] of Object.entries(roles)){
 const geom=morph(targets)
 const l=joint(geom,'joint-l-eye'),r=joint(geom,'joint-r-eye'),center=l.clone().lerp(r,.5)
 const h=role==='conductor'||role==='elder'?.101:.107
 const k=new T.Vector3(.107,h,.1055),eye=new T.Vector3(0,1.64,.092)
 const bind=(v)=>v.clone().sub(center).multiply(k).add(eye)
 const expr=(...actions)=>morph(targets.flatMap(([tag,w])=>actions.map(action=>[tag.split('-')[0]+'-'+action,w])))
 const blend=[expr('eye-left-closure','eye-right-closure'),expr('mouth-open'),expr('mouth-pursing'),expr('mouth-corner-puller'),expr('eyebrows-left-inner-up','eyebrows-right-inner-up')]
 const rest=new Int16Array(count*3)
 const delta=new Int16Array(count*3*blend.length)
 vertices.forEach(({i},n)=>{
  quantize(bind(geom[i]).sub(eye),rest,n*3,142000)
  blend.forEach((b,j)=>quantize(b[i].clone().sub(base[i]).multiply(k),delta,(j*count+n)*3,500000))
 })
 const marks=[bind(l),bind(r),bind(geom[468]),bind(geom[466])].flatMap(a=>a.toArray())
 writeFileSync(join(output,role+'.bin'),Buffer.concat([toBuf(new Float32Array(marks)),toBuf(rest),toBuf(delta)]))
 const face=await sharp(join(path,role+'.png')).resize(size,size).extract(box).removeAlpha().raw().toBuffer()
 for(let i=0;i<area.length;i++)if(area[i]<1){
  face[i*3]=66;face[i*3+1]=38;face[i*3+2]=28
 }
 await sharp(face,{raw:{width:box.width,height:box.height,channels:3}}).webp({quality:92,smartSubsample:true}).toFile(join(output,role+'.webp'))
}
console.log(count,'face vertices,',tris.length/3,'triangles per head')