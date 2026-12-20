// Offline preparation only. None of the game code contacts a third party.
import {mkdir,stat,rename,readFile} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'

const temp=process.env.GAME_SCRATCH
if(!temp)throw Error('Supply GAME_SCRATCH for CC0 originals')
const output=resolve(temp,'forms')
const names=process.argv.slice(2)
const origin='https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/'
let failed=0
for(const name of names){
 if(!/^[a-zA-Z0-9_]+$/.test(name))throw Error('Bad model ID')
 async function download(f){
  if(!/^(textures\/)?[a-zA-Z0-9._ -]+$/.test(f)||f.includes('..'))throw Error('Unexpected dependency '+f)
  const target=resolve(output,name,f)
  if(!(await stat(target).catch(()=>false))){
   await mkdir(dirname(target),{recursive:true})
   const tree=f.startsWith('textures/')?origin.replace('gltf/',f.endsWith('.png')?'png/':'jpg/'):origin
   const url=tree+name+'/'+f.replace('textures/','').replaceAll(' ','%20')
   execFileSync('curl',['-fsSL','--retry','2','--max-time','48','--max-filesize','26000000',
    '-A','Christmas404/1.0 (https://christmas-404.vercel.app; CC0 game asset preparation)',
    '-o',target+'.part',url],{stdio:'inherit'})
   await rename(target+'.part',target)
  }
  return target
 }
 try{
  const f=await download(name+'_1k.gltf')
  const g=JSON.parse(await readFile(f,'utf8'))
  const files=new Set([...g.buffers,...(g.images||[])].map(dep=>dep.uri))
  let bytes=0
  for(const uri of files)bytes+=(await stat(await download(uri))).size
  console.log(name,files.size,'files',Math.ceil(bytes/1024)+' KiB',g.meshes.length,'meshes',g.materials.map(m=>m.name).join(', ').slice(0,133))
 }catch(err){
  failed++
  console.error(name,err.message.slice(-206))
 }
}
if(failed)process.exitCode=1
