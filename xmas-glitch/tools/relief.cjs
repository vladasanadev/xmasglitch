// Pack the metric surface channel into a lossless, vertically oriented
// stream. Each field is sampled in the exact UV frame of its normal map.
const sharp=require('sharp')
const {gzipSync}=require('node:zlib')
const {writeFileSync}=require('node:fs')
const {join}=require('node:path')
const maps=['snow_02','cobblestone_floor_08','asphalt_02']
async function pack(width){
 const layers=[]
 for(const name of maps){
  const source=join(process.argv[2],name+'_disp_1k.png')
  const heights=await sharp(source).resize(width,width).flip().removeAlpha().greyscale().raw().toBuffer()
  if(heights.length!==width*width)throw Error(name)
  for(let j=heights.length-1;j>0;j--)heights[j]-=heights[j-1]
  layers.push(heights)
 }
 const raw=gzipSync(Buffer.concat(layers),{level:9})
 console.log(width,raw.length)
 writeFileSync(join(__dirname,'../public/surfaces/road-'+width+'.vol'),raw)
}
pack(1024).then(()=>pack(512))
