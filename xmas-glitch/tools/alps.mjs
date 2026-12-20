// Build the alpine landscape from USGS elevation samples in the Bernese Oberland.
// Inputs are the two Skadi WGS84 .hgt.gz tiles named in ASSETS.md.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {join} from 'node:path'
const dir=process.env.GAME_SCRATCH
const tiles=[7,8].map(lon=>{
 const file=gunzipSync(readFileSync(join(dir,'N46E00'+lon+'.hgt.gz')))
 if(file.length!==3601*3601*2)throw Error('Expected a one arc-second DEM')
 file.swap16()
 return new Int16Array(file.buffer,file.byteOffset,file.byteLength/2)
})
function terrain(lat,lon){
 const px=(lon-7)*3600,py=(47-lat)*3600
 const as=3600/111160,ew=3600/(111300*Math.cos(lat*Math.PI/180))
 return (east,north)=>{
  let x=px+east*ew,y=py-north*as
  const id=Number(x>=3600)
  x-=id*3600
  if(y<0||y>=3600||x<0||x>=3600)throw Error('Outside terrain')
  const i=Math.floor(x),j=Math.floor(y)
  const row=j*3601+i,b=tiles[id]
  const tx=x-i,ty=y-j
  const lo=b[row]+tx*(b[row+1]-b[row])
  const hi=b[row+3601]+tx*(b[row+3602]-b[row+3601])
  return lo+ty*(hi-lo)
 }
}
import {smooth,clamp} from '../src/adventure/math.js'
// Place a long rail corridor beneath the north faces. Keep the measured
// valley high above the model town. The centre blends under the set floor.
const north=46.628,east=8.011,heading=159*Math.PI/180
const h=terrain(north,east),c=Math.cos(heading),s=Math.sin(heading)
const tilesPerAxis=8,quads=92,n=tilesPerAxis*quads+1,pitch=31
const dem=new Float32Array(n*n),bytes=Buffer.alloc(n*n*4+16)
bytes.writeUInt32LE(n,0);bytes.writeUInt32LE(quads,4);bytes.writeFloatLE(pitch,8)
const elevation=1307
bytes.writeFloatLE(elevation,12)
let low=9999,high=-1
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const x=(i-(n-1)*.5)*pitch,z=(j-(n-1)*.5)*pitch
 const eye=h(c*x-s*z,-s*x-c*z)
 const rail=Math.hypot(x,Math.max(0,Math.abs(z)-1374))
 // Flatten the very closest banks under the city. No peaks are stretched.
 const near=1-smooth((rail-486)/963)
 const H=eye+near*Math.min(0,elevation-247-eye)
 dem[j*n+i]=H
 low=Math.min(low,H);high=Math.max(high,H)
}
console.log('Mountain relief (metres)',[low,high])
const makeRay=(x,z)=>{
 const r=Math.hypot(x,z),steps=[]
 let last=0
 for(let t=1.21;t<456;t*=1.211){
  const di=Math.round(x/r*t),dj=Math.round(z/r*t)
  if(di+dj*n===last)continue
  last=di+dj*n
  steps.push({di,dj,step:last,k:1/(Math.hypot(di,dj)*pitch)})
 }
 return steps
}
const dome=Array.from({length:12},(_,idx)=>makeRay(Math.cos(idx*Math.PI/6),Math.sin(idx*Math.PI/6)))
const moon=makeRay(.527,-.841),sun=makeRay(-.258,-1)
function skyline(ray,x,y,k,H){
 let steep=0
 for(let j=0;j<ray.length;j++){
  const m=ray[j]
  if(x+m.di<0||x+m.di>=n||y+m.dj<0||y+m.dj>=n)break
  const slope=(dem[k+m.step]-H)*m.k
  if(slope>steep)steep=slope
 }
 return steep
}
let target=16
for(let j=0;j<n;j++){
 let prev=0
 for(let i=0;i<n;i++){
  const k=j*n+i,H=dem[k]
  let occ=0
  for(const ray of dome){
   const t=skyline(ray,i,j,k,H)
   occ+=t*t/(1+t*t)
  }
  const lunar=smooth((.726-skyline(moon,i,j,k,H+4))/.119)
  const solar=smooth((.257-skyline(sun,i,j,k,H+4))/.064)
  // Delta-encode elevations along each row. Keep both penumbras.
  const a=Math.round(H*4)
  bytes.writeInt16LE(a-prev,target)
  bytes[target+2]=Math.round(255*clamp(1-occ*1.46/dome.length))
  bytes[target+3]=Math.round(15*lunar)+16*Math.round(15*solar)
  prev=a;target+=4
 }
}
const packed=gzipSync(bytes,{level:9})
writeFileSync('public/objects/alps.vol',packed)
console.log('Stored',n*n,'elevations + visibility in',packed.length,'bytes')
