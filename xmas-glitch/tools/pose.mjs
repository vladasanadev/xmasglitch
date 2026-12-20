// Measure foot contact and head direction in the shipped animation clips.
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const base=path.join(path.dirname(fileURLToPath(import.meta.url)),'../public/art')
const file=await readFile(path.join(base,(process.argv[2]||'vesper')+'.glb'))
const data=JSON.parse(file.subarray(20,file.readUInt32LE(12)+20))
data.materials=[{name:'Null'}]
data.buffers[0].uri='data:application/octet-stream;base64,'+file.subarray(28+file.readUInt32LE(12)).toString('base64')
delete data.images;delete data.textures
globalThis.ProgressEvent=class{}
const g=await new GLTFLoader().parseAsync(JSON.stringify(data),'')
const model=g.scene
const joint=n=>model.getObjectByName(n)
const pos=n=>joint(n).getWorldPosition(new T.Vector3())
const v=new T.Vector3()
const mixer=new T.AnimationMixer(model)
const vec=p=>p.toArray().map(t=>t.toFixed(2)).join(' ')
const mesh=model.getObjectByProperty('isSkinnedMesh',true)
for(const clip of g.animations){
 mixer.stopAllAction()
 const a=mixer.clipAction(clip);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play()
 console.log(clip.name,clip.duration.toFixed(3))
 let count=clip.name==='Idle'?12:6
 for(let j=0;j<=count;j++){
  let t=j/count*clip.duration
  mixer.setTime(t);model.updateMatrixWorld();mesh.skeleton.update()
  let hh=pos('Head'),ft=pos('headfront').sub(hh).normalize(),min=+Infinity,max=-Infinity
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
   mesh.getVertexPosition(i,v);v.applyMatrix4(mesh.matrixWorld)
   min=Math.min(min,v.y);max=Math.max(max,v.y)
  }
  console.log(t.toFixed(2),vec(hh),vec(ft),Math.round(Math.atan2(ft.x,ft.z)*180/Math.PI),min.toFixed(3),max.toFixed(3))
 }
}
