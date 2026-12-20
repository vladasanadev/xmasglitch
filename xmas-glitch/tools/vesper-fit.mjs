// Identify the boundary between the loose hair, hairline and the low
// resolution portion of the moving head. Read only the model's albedo.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const sharp=createRequire(import.meta.url)('sharp')
const file=readFileSync('public/art/vesper.glb')
const len=file.readUInt32LE(12)
const glb=JSON.parse(file.subarray(20,20+len))
const view=i=>{
 const {byteOffset=0,byteLength}=glb.bufferViews[i]
 return file.subarray(28+len+byteOffset,28+len+byteOffset+byteLength)
}
const prim=glb.meshes[0].primitives[0]
const rows=i=>{
 const a=glb.accessors[prim.attributes[i]],data=view(a.bufferView)
 if(a.componentType!==5126)throw Error('unexpected attributes')
 return new Float32Array(data.buffer,data.byteOffset+(a.byteOffset||0),a.count*(a.type==='VEC2'?2:3))
}
const pos=rows('POSITION'),uv=rows('TEXCOORD_0')
const base=glb.materials[0].pbrMetallicRoughness.baseColorTexture.index
const {data,info:{width,height,channels}}=await sharp(view(glb.images[glb.textures[base].source].bufferView)).raw().toBuffer({resolveWithObject:true})
const values=[]
for(let i=0;i<pos.length/3;i++){
 const x=Math.min(width-1,Math.max(0,Math.floor(uv[2*i]*width)))
 const y=Math.min(height-1,Math.max(0,Math.floor(uv[2*i+1]*height)))
 const off=(y*width+x)*channels
 const [r,g,b]=data.subarray(off,off+3)
 values.push({i,r,g,b,x:pos[3*i],y:pos[3*i+1],z:pos[3*i+2]})
}

// Each byte describes the surface type on one existing skin vertex.
const parts=new Uint8Array(values.length)
for(const {i,r,g,b,x,y,z} of values){
 const u=Math.abs(x)
 const edge=Math.min(.119,.111-.57*u+Math.min(.002,-.35*Math.max(0,1.59-y)))
 const physical=z<=edge||z<.062||u<.026&&z<.118||u<.051&&y>1.581&&y<1.689&&z<.1||u<.062&&z<.085&&y>1.621&&y<1.698
 const skin=(r>200&&g>133&&b>114&&g-b<36)||(r-g<59&&g-b<21)
 if(y>1.512&&u<.088&&z>-.029&&y<1.749&&physical&&(skin||u<.033&&y<1.688||u<.056&&y>1.618&&y<1.66)){
  parts[i]=1
 }else if(y>1.524&&(u>.028||y>1.684)&&y>1.544+(z<-.018?.045:0)){
  parts[i]=2
 }else if(y>1.376&&y<1.551&&u<.206&&g>103&&r>155&&b>80&&g-b>17&&(u>.059||z<-.077))parts[i]=3
}
writeFileSync('public/cast/fit.bin',parts)