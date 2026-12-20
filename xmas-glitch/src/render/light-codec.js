// Reversible filter for the RGBA light volumes. Predict each voxel from
// three preceding neighbours, then store the residuals in channel order.
// Arithmetic wraps modulo 256, including at row and slice boundaries.
const header=[88,71,76,49] // XGL1
export function packLight(data,width){
 const n=data.length/4,stride=width*4
 const out=new Uint8Array(data.length+4)
 out.set(header)
 for(let i=0;i<data.length;i++){
  const x=data[i-4]||0,y=data[i-stride]||0,z=data[i-stride-4]||0
  out[4+(i&3)*n+(i>>2)]=data[i]-x-y+z
 }
 return out
}
export async function unpackLight(bytes,size,pause){
 const count=size[0]*size[1]*size[2]
 if(bytes.length===count*4)return bytes // Previously cached RGBA bake
 if(bytes.length!==count*4+4||header.some((v,i)=>bytes[i]!==v))throw Error('Invalid irradiance volume')
 const out=new Uint8Array(count*4),stride=size[0]*4
 for(let c=0;c<4;c++){
  let delta=0,j=4+c*count
  for(let i=c;i<out.length;i+=4){
   delta=(delta+bytes[j++])&255
   out[i]=delta+(i<stride?0:out[i-stride])
  }
  if(pause&&c!==3)await pause()
 }
 return out
}
