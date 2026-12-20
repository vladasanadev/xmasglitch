// Offline transfer of sky visibility and static area lights onto a sparse
// 3D lattice. This reads the same meshes that the browser instantiates.
import * as T from 'three'
import {readFile,writeFile,stat,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {packLight} from '../src/render/light-codec.js'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import {cars,onStreet,axle} from '../src/adventure/traffic.js'
import {buildPlan} from '../src/adventure/plan.js'
import {loadForms} from '../src/world/forms.js'
import {City} from '../src/sets/city.js'
import {regions,atlasSize} from '../src/render/regions.js'
const tmp=process.env.GAME_SCRATCH
if(!tmp)throw Error('Set GAME_SCRATCH to a scratch directory.')
const exe=join(tmp,'field-solver')
execFileSync('clang++',['-std=c++17','-O3','-ffast-math','-pthread','tools/field.cpp','-o',exe],{stdio:'inherit'})
await mkdir('public/light',{recursive:true})
await loadForms(await readFile('public/objects/market.vol'))
const bytes=atlasSize.reduce((a,b)=>a*b,4)
for(let w of [0,1]){
 const scene=new T.Scene(),city=new City(scene,w,{surfaces:{}},buildPlan(),{uniforms:{}})
 city.assemble()
 scene.updateMatrixWorld(true)
 const all=[],lamps=city.field.sources.filter(a=>!a.moving&&a.z> -350)
 const m=new T.Matrix4(),tmpV=new T.Vector3()
 for(let cell of city.cells){
  if(cell.dynamic||cell.root.userData.borne)continue
  cell.root.traverse(obj=>{
   if(!obj.isInstancedMesh||!obj.geometry.attributes.finish||!obj.userData.form)return
   for(let i=0;i<obj.count;i++){
    obj.getMatrixAt(i,m);m.premultiply(obj.matrixWorld)
    const a=m.elements,pos=tmpV.setFromMatrixPosition(m)
    if(Math.abs(pos.x)>42||pos.z>46||pos.z< -349||pos.y< -30)continue
    const sx=Math.hypot(...a.slice(0,3)),sy=Math.hypot(...a.slice(4,7)),sz=Math.hypot(...a.slice(8,11))
    const d=[sx,sy,sz].sort((a,b)=>a-b)
    const light=obj.geometry.attributes.finish.getW(i)
    if(!light&&(d[1]<.148||d[2]<.236||d[0]<.028))continue
    if(light&&d[2]<.034)continue
    const rgb=obj.instanceColor.array.subarray(i*3,i*3+3)
    all.push(obj.userData.form,...a.slice(12,15),...a.slice(0,3),...a.slice(4,7),...a.slice(8,11),...rgb,light)
   }
  })
 }
 // The swept bodywork does not share one of the canonical kit shapes.
 // Closed chassis, wheel and roof volumes cast area-light shadows too.
 for(const [i,[,,angle,mail,,dark]] of cars.entries()){
  const body=new T.Color(w?0x244453:mail?0x6d201c:dark?0x0c1318:0x153d32)
  const tire=new T.Color(0x161717),A=Math.cos(angle),B=Math.sin(angle)
  const part=(x,y,z,width,height,depth,c=body)=>{
   const [X,Z]=onStreet(x,z,i)
   all.push(1,X,y,Z,A*width,0,-B*width,0,height,0,B*depth,0,A*depth,c.r,c.g,c.b,0)
  }
  part(0,w?.689:.652,-.253,1.607,.728,3.741)
  part(0,w?.639:.776,1.849,w?1.567:.864,w?.361:.638,.67)
  part(0,1.713,-.311,1.362,.123,1.673,tire)
  if(w)part(0,1.284,-.262,1.381,.589,1.992)
  else if(mail)part(0,1.457,-1.211,1.617,1.197,1.927)
  else part(0,1.174,-1.038,1.194,.47,.543,tire)
  for(const e of [-1,1])for(const s of [-1,1]){
   part((w?axle.relay:axle.width)*s,w?.597:.412,w?e*axle.pods:e<0?axle.rear:axle.front,
    w?.334:.214,w?.704:.749,.723,tire)
  }
 }
 const records=[...atlasSize,regions.length,all.length/17,lamps.length,...regions.flat()]
 const fixture=lamps.flatMap(l=>[l.x,l.y,l.z,l.c.r,l.c.g,l.c.b,l.range])
 const file=join(tmp,'set'+w+'.bin'),out=join(tmp,'irr'+w+'.rgba')
 await writeFile(file,Buffer.concat([records,fixture,all].map(x=>Buffer.from(new Float32Array(x).buffer))))
 execFileSync(exe,[file,out],{stdio:'inherit'})
 const values=await readFile(out)
 if(values.length!==bytes)throw Error('Unexpected field length')
 const compressed=gzipSync(packLight(values,atlasSize[0]),{level:9})
 await writeFile('public/light/'+(w?'fault':'winter')+'.vol',compressed)
 console.log(w,all.length/17,'solids,',lamps.length,'fixtures,',compressed.length,'compressed bytes')
}
