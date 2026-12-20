// Offline prop conversion. Keep the authored topology and UV orientation.
// Normalise every object at its bounding-box centre and preserve dimensions.
// Compress vertex/index data with meshoptimizer, then pack independent PBR maps.
import * as T from 'three'
import {MeshoptEncoder as codec,MeshoptSimplifier as simplifier} from 'meshoptimizer'
import {createRequire} from 'node:module'
import {inspect} from './inspect-forms.mjs'
import {resolve,join} from 'node:path'
import {writeFile,mkdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const sharp=createRequire(import.meta.url)('sharp')
const out='public/objects',W=640
const layers=[],index={},chunks=[],sources=new Map()
let size=0
await Promise.all([mkdir(out,{recursive:true}),codec.ready,simplifier.ready])
const add=data=>{const offset=size;chunks.push(data);size+=data.length;return [offset,data.length]}
const pack=x=>Math.round(T.MathUtils.clamp(x,-1,1)*127)
const readAxis=(v,k)=>v.getComponent(k)
async function form(key,id,choose=()=>true,limit=15000){
 if(!sources.has(id))sources.set(id,await inspect(id))
 const list=sources.get(id).filter(choose)
 if(!list.length)throw Error(key+' geometry not found')
 const aabb=new T.Box3()
 for(const p of list)aabb.union(p.bounds)
 const center=aabb.getCenter(new T.Vector3())
 const dim=aabb.getSize(new T.Vector3()).max(new T.Vector3(.0001,.0001,.0001))
 const parts={}
 for(const p of list){
  const type=p.mat.endsWith('_bulb')||key==='lantern'&&p.index===2||key==='oil'&&p.index===2?'bulb':p.glass||p.mat.endsWith('_glass')?'glass':'solid'
  if(type==='glass'&&key!=='sconce')continue
  const geom=p.geom.clone()
  for(let name in geom.attributes)if(!['position','uv','normal'].includes(name))geom.deleteAttribute(name)
  if(!geom.attributes.uv)geom.setAttribute('uv',new T.BufferAttribute(new Float32Array(geom.attributes.position.count*2),2))
  geom.setIndex(Array.from(geom.index.array))
  const name=p.textures[0]+'-'+type
  if(!parts[name])parts[name]={type,files:p.textures,meshes:[]}
  parts[name].meshes.push(geom)
 }
 const result=[]
 for(const entry of Object.values(parts)){
  const {meshes,type,files}=entry
  const mesh=meshes.length===1?meshes[0]:mergeGeometries(meshes)
  const {position,uv,normal}=mesh.attributes
  const raw=new Uint32Array(mesh.index.array)
  const full=new Float32Array(position.count*3)
  for(let j=0;j<position.count;j++)full.set([position.getX(j),position.getY(j),position.getZ(j)],3*j)
  let ids=raw
  if(raw.length>limit*3){
   const colors=new Float32Array(position.count*5)
   for(let i=0;i<position.count;i++)colors.set([normal.getX(i),normal.getY(i),normal.getZ(i),uv.getX(i),uv.getY(i)],5*i)
   ids=simplifier.simplifyWithAttributes(raw,full,3,colors,5,[.023,.023,.023,.219,.219],null,limit*3,.0069,['Permissive'])[0]
  }
  const [map,n]=codec.reorderMesh(ids,true,true)
  const stride=16,rawbuf=new ArrayBuffer(n*stride),v=new DataView(rawbuf)
  for(let i=0;i<position.count;i++){
   const j=map[i]
   if(j>=n)continue
   const offset=j*stride
   for(let a=0;a<3;a++){
    const x=(full[i*3+a]-readAxis(center,a))/readAxis(dim,a)
    v.setInt16(offset+a*2,Math.round(x*65530),true)
    v.setInt8(offset+6+a,pack(normal.getComponent(i,a)))
   }
   v.setInt16(offset+10,Math.round(uv.getX(i)*8192),true)
   v.setInt16(offset+12,Math.round(uv.getY(i)*8192),true)
  }
  const vertices=add(codec.encodeVertexBuffer(new Uint8Array(rawbuf),n,stride))
  const indices=add(codec.encodeIndexBuffer(new Uint8Array(ids.buffer,ids.byteOffset,ids.byteLength),ids.length,4))
  let l=layers.findIndex(p=>p[0]===files[0])
  if(l===-1&&type==='solid'){
   if(files.some(x=>!x))throw Error('Missing PBR for '+key)
   layers.push(files);l=layers.length-1
  }
  result.push({type,l,vertices,indices,n,m:ids.length})
 }
 index[key]={id,dim:dim.toArray(),parts:result}
 console.log(key,result.map(({l,n,m})=>l+':'+n+'/'+m/3).join(' '),Math.round(size/1024)+' KiB')
}
await form('lamp','street_lamp_01',()=>true,11600)
await form('rotary','vintage_telephone_wall_clock')
await form('payphone','korean_public_payphone_01',()=>true,24700)
await form('bench','painted_wooden_bench')
await form('junction','utility_box_02')
await form('camera','security_camera_01',()=>true,5400)
await form('bin','metal_trash_can',p=>p.index===0)
await form('fuses','power_box_01',()=>true,9890)
await form('longcase','vintage_grandfather_clock_01')
await form('mantel','mantel_clock_01',()=>true,5700)
await form('case','vintage_suitcase',p=>p.index===0)
await form('sconce','industrial_wall_lamp')
await form('barrel','wine_barrel_01',()=>true,5350)
await form('crate','wooden_crate_01',()=>true,5280)
const flats='modular_urban_apartments_facade',works='modular_factory_facade'
for(const [key,name] of [
 ['lintel','cornice_standard_standard_01'],['cap','crown_standard_standard_01'],['capital','crown_pier_pedestal_01'],['column','wall_pier_standard_01'],['plinth','dado_pier_pedestal_01'],
 ['dado','dado_standard_standard_01'],['frontdoor','door_centered_large_01'],['casement','window_centered_large_02'],['dormer','window_centered_double_01']
])await form(key,flats,p=>p.name===name&&!p.glass&&p.index!==1)
for(const [key,name] of [
 ['worksCap','crown_standard_standard_01'],['ironWindow','window_centered_large_01'],['course','cornice01_standard_standard_01']
])await form(key,works,p=>p.name===name&&!p.glass&&p.index!==2)
for(const [key,num] of [['flue','02'],['bend','03'],['tap','08']])await form(key,'modular_industrial_pipes_01',p=>p.name.endsWith('pipe'+num))
await form('lantern','lantern_chandelier_01')
await form('teapot','tea_set_01',p=>p.name.includes('teapot'),4364)
await form('plate','tea_set_01',p=>p.name.endsWith('saucer_circular_04'),1222)
await form('cup','tea_set_01',p=>p.name.endsWith('cup_small_02'),1784)
await form('oil','vintage_oil_lamp',p=>p.index!==0,3600)
await form('radio','vintage_radio_transceiver',p=>p.index===0)
await form('shelves','wooden_bookshelf_worn')
await form('books','book_encyclopedia_set_01',()=>true,4120)
await form('watch','vintage_pocket_watch',p=>p.index===1)
await form('cage','industrial_caged_sconce',p=>p.name.endsWith('sconce_a'))
async function pixels(filename){
 const a=await sharp(filename).toColourspace('srgb').removeAlpha().resize(W,W).raw().toBuffer()
 if(a.length!==W*W*3)throw Error('Unexpected dimensions for '+filename)
 return a
}
const stacks=[[],[]],cache=resolve(process.env.GAME_SCRATCH,'packed')
await mkdir(cache,{recursive:true})
for(const [im,nor,arm] of layers){
 const [c,n,m]=await Promise.all([pixels(im),pixels(nor),pixels(arm)])
 const b=Buffer.alloc(W*W*4)
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const i=(x+y*W)*3,j=(x+y*W)*4
  const ao=m[i]===0?1:.282+.718*m[i]/255
  for(let k=0;k<3;k++)c[i+k]=Math.round(c[i+k]*ao)
  b[j]=n[i];b[j+1]=n[i+1];b[j+2]=m[i+1];b[j+3]=128+(m[i+2]>>1)
 }
 stacks[0].push(c);stacks[1].push(b)
}
const sizes=[]
const group=16
for(let start=0;start<layers.length;start+=group){
 const suffix=start?'-'+(1+start/group):''
 const count=Math.min(group,layers.length-start)
 sizes.push(count)
 for(let j of [0,1]){
  const shape={width:W,height:W*count,channels:j?4:3}
  const info=await sharp(Buffer.concat(stacks[j].slice(start,start+count)),{raw:shape})
   .webp({quality:j?93:91,effort:5,alphaQuality:94,smartSubsample:true}).toFile(join(out,(j?'finish':'lacquer')+suffix+'.webp'))
  console.log('PBR',suffix,info.size)
 }
}
await writeFile('src/world/packing.json',JSON.stringify(sizes)+'\n')
const metadata=Buffer.from(JSON.stringify(index))
const count=Buffer.alloc(4)
count.writeUInt32LE(metadata.length)
const archive=gzipSync(Buffer.concat([count,metadata,...chunks]),{level:9})
await writeFile(join(out,'market.vol'),archive)
console.log('Archive',archive.length)
