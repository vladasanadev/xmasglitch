import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {resolve,join} from 'node:path'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
globalThis.ProgressEvent??=class{}
const tmp=process.env.GAME_SCRATCH
if(!tmp)throw Error('Supply GAME_SCRATCH with originals')
export async function inspect(id){
 const base=resolve(tmp,'forms',id)
 const data=JSON.parse(await readFile(join(base,id+'_1k.gltf')))
 for(const buf of data.buffers){
  const file=await readFile(join(base,buf.uri))
  if(file.length!==buf.byteLength)throw Error(id+' buffer size mismatch')
  buf.uri='data:application/octet-stream;base64,'+file.toString('base64')
 }
 const json={...data,images:[],textures:[],materials:data.materials.map((x,i)=>({name:'slot_'+i}))}
 for(const node of json.nodes)node.extras={...node.extras,original:node.name}
 const {scene}=await new GLTFLoader().parseAsync(JSON.stringify(json),'')
 scene.updateMatrixWorld(true)
 const parts=[]
 scene.traverse(m=>{
  if(!m.isMesh)return
  const index=Number(m.material.name.slice(5))
  const mat=data.materials[index]
  const name=m.userData.original||m.parent.userData.original||m.name
  const geom=m.geometry.clone().applyMatrix4(m.matrixWorld)
  geom.computeBoundingBox()
  const size=v=>new T.Vector3()
  const bounds=geom.boundingBox,center=bounds.getCenter(size()),dim=bounds.getSize(size())
  const texture=entry=>entry?join(base,data.images[data.textures[entry.index].source].uri):undefined
  const surf=mat.pbrMetallicRoughness||{}
  const textures=[texture(surf.baseColorTexture),texture(mat.normalTexture),texture(surf.metallicRoughnessTexture)]
  parts.push({geom,index,mat:mat.name,glass:mat.alphaMode==='BLEND',textures,name,bounds,center,dim})
 })
 return parts
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 for(const id of process.argv.slice(2)){
  console.log(id)
  try{
   const parts=await inspect(id)
   const p=v=>v.toArray().map(n=>n.toFixed(3)).join(' ')
   for(const part of parts.slice(0,Math.min(24,Number(process.env.LIMIT||12)))){
    const {name,index,mat,geom,center,dim,textures}=part
    console.log(index,name,geom.index?.count/3, p(center),' : ',p(dim),textures.map(Boolean).includes(false)?'missing maps':'')
   }
  }catch(e){console.log(e.message)}
 }
}
