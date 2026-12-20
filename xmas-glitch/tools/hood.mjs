// Identify the light lining of the GLB with image samples at the UV vertices.
// Store runs of triangle offsets so a live scene never reads texture data back.
import { readFile,writeFile } from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const base=path.join(path.dirname(fileURLToPath(import.meta.url)),'../public/art')
const file=await readFile(path.join(base,'echo'+'.glb'))
const data=JSON.parse(file.subarray(20,file.readUInt32LE(12)+20))
data.materials=[{name:'Null'}]
data.buffers[0].uri='data:application/octet-stream;base64,'+file.subarray(28+file.readUInt32LE(12)).toString('base64')
delete data.images;delete data.textures
globalThis.ProgressEvent=class{}
const g=await new GLTFLoader().parseAsync(JSON.stringify(data),'')
const model=g.scene
const mesh=model.getObjectByProperty('isSkinnedMesh',true)
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
const raw=JSON.parse(file.subarray(20,file.readUInt32LE(12)+20))
const {byteOffset:offset,byteLength}=raw.bufferViews[raw.images[1].bufferView],start=28+file.readUInt32LE(12)+offset
const {data:pixels,info:{width,height}}=await sharp(file.subarray(start,start+byteLength)).removeAlpha().raw().toBuffer({resolveWithObject:true})
const {position:p,normal:ns,uv}=mesh.geometry.attributes,index=mesh.geometry.index
const color=i=>{
 const off=3*(Math.floor(uv.getX(i)*width)+Math.floor(uv.getY(i)*height)*width)
 return pixels.slice(off,off+3)
}
const verts=[]
for(let j=0;j<p.count;j++){
 const q=new T.Vector3().fromBufferAttribute(p,j).multiplyScalar(1000)
 const x=Math.abs(q.x),y=q.y-1640,z=q.z,r=Math.hypot(x,y),a=Math.atan2(x,y)
 if(a>2.41||z< -39||r<79||y< -118)continue
 const [red,g,b]=color(j)
 if(g>=92&&g>red*.613&&b>red*.56)verts.push({r,z,a,j})
}
const valid=new Set(verts.map(v=>v.j)),a=new T.Vector3(),b=a.clone(),c=a.clone()
let area=0
const runs=[]
for(let i=0;i<index.count;i+=3){
 const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2)
 if(valid.has(j)+valid.has(k)+valid.has(l)<2)continue
 a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k).sub(a);c.fromBufferAttribute(p,l).sub(a)
 area+=b.cross(c).length()*.5
 if(runs.length&&runs.at(-1)===i)runs[runs.length-1]=i+3
 else runs.push(i,i+3)
}
console.log(valid.size,area,runs.length)
if(area<.08||area>.19)throw Error('Inspect the hood in the new model before baking')
await writeFile(path.join(base,'../../src/player/hood.json'),JSON.stringify(runs)+'\n')
