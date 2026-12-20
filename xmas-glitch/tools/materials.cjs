// Offline PBR data packing. Input is the 1k JPEG material maps from Poly Haven.
// Stores diffuse times ambient occlusion plus a linear normal-XY and roughness atlas.
// The loader separates layers before mip generation, so UVs tile without atlas bleed.
const path = require('node:path')
const { mkdir } = require('node:fs/promises')
const sharp = require('sharp')
const materials = [
 'snow_02','cobblestone_floor_08','brick_wall_001','weathered_brown_planks',
 'plastered_wall_03','roof_tiles_14','concrete_wall_007','asphalt_02',
 'rusty_metal_04','metal_plate',
 'wool_boucle','brown_leather','old_mosaic_floor','old_wooden_floor_03','rustic_stone_wall_02'
]
// One WebP strip cannot be taller than 16383 pixels. Load each strip
// into the same texture array so that extra scans do not cost samplers.
const patina=['jolcham_oak_bark_01',
 'factory_brick','damaged_plaster','green_metal_rust','painted_metal_shutter','asphalt_snow']
const extension=process.argv.includes('--patina')
const sets=extension?patina:materials
const small=process.argv.includes('--compact')
const width=small?512:extension?768:1024, cells=width*width
const target=path.join(__dirname,'../public/surfaces')
async function pixels(name,type){
 return sharp(path.join(process.argv[2],name+'_'+type+'_1k.jpg'))
   .removeAlpha().resize(width,width,{fit:extension?'fill':'cover'}).raw().toBuffer()
}
async function pack(){
 await mkdir(target,{recursive:true})
 const out=[[],[]]
 for(const name of sets){
  const [d,n,r]=await Promise.all(['diff','nor_gl','arm'].map(t=>pixels(name,t)))
  const rgb=Buffer.alloc(cells*3), data=Buffer.alloc(cells*3)
  const mean=[0,0,0,0,0,0]
  for(let k=0;k<cells*3;k+=3){
   let ao=.22+.78*r[k]/255
   for(let j=0;j<3;j++){
    rgb[k+j]=Math.round(d[k+j]*ao)
    mean[j]+=rgb[k+j]/cells
   }
   data[k]=n[k];data[k+1]=n[k+1];data[k+2]=r[k+1]
   mean[3]+=r[k+1]/cells;mean[4]+=r[k+2]/cells;mean[5]+=Math.abs(n[k]-128)/cells
  }
  console.log(name,mean.map(a=>a.toFixed(1)).join(' '))
  out[0].push(rgb);out[1].push(data)
 }
 for(const [i,name] of ['color','normal'].entries()){
  const image=sharp(Buffer.concat(out[i]),{raw:{width,height:width*sets.length,channels:3}})
  const info=await image.webp({quality:small?(i?89:84):extension?(i?92:89):(i?96:94),effort:5,smartSubsample:true}).toFile(path.join(target,name+(extension?'-patina':'')+(small?'':'-1k')+'.webp'))
  console.log(name,info.size)
 }
}
pack().catch(err=>{console.error(err);process.exitCode=1})

