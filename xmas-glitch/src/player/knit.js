import * as T from 'three'
import {TAU} from '../adventure/math.js'
import {sewing} from './tailor.js'

const tones=[0xd6a181,0xb88f76,0x7d4d39,0x7b4530,0x98715a]
const yarn=[0x352d31,0x8a2822,0x43566b,0x5e654b,0x9c5a2d,0x654848,0x243c47]
const shape=new T.SphereGeometry(1,15,12),button=new T.SphereGeometry(1,9,6)
const simplified=new WeakMap()
// Retain the actual jaw, cheeks and brow ridge in long shots. Collapse the
// dense eyelid / mouth area on a 1 cm grid, and close the neck down to the
// scarf in the same draw as the rest of the head.
function profile(surface){
 if(simplified.has(surface))return simplified.get(surface)
 const grid=new Map(),clusters=[],map=[],index=[]
 const p=surface.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const key=100000*Math.floor(x*100)+200*Math.floor(y*100)+Math.floor(z*100)
  if(!grid.has(key)){grid.set(key,clusters.length);clusters.push([0,0,0,0])}
  const at=grid.get(key),row=clusters[at]
  map.push(at);row[0]+=x;row[1]+=y;row[2]+=z;row[3]++
 }
 const list=surface.index.array
 for(let i=0;i<list.length;i+=3){
  const a=map[list[i]],b=map[list[i+1]],c=map[list[i+2]]
  if(a!==b&&b!==c&&a!==c)index.push(a,b,c)
 }
 const g=new T.BufferGeometry()
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(clusters.flatMap(([x,y,z,n])=>[x/n,y/n,z/n]),3))
 g.computeVertexNormals()
 simplified.set(surface,g)
 return g
}

const hat=new T.MeshStandardMaterial({vertexColors:true,roughness:.881})
hat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 crown;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   crown=position;`)
 s.fragmentShader='varying vec3 crown;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float lateral=atan(crown.x*1.21,crown.z);
   float row=(crown.y-1.69)*871.;
   float knit=.5+.5*sin(lateral*73.+.47*sin(row*1.81));
   float edge=1.-smoothstep(.31,1.6,fwidth(row));
   float slab=1.-smoothstep(.002,.005,abs(crown.y-1.691));
   diffuseColor.rgb*=1.+.361*(knit-.5)*edge+.32*slab;`)
}
function bonnet(h,id,seed,fine){
 const c=yarn[seed%yarn.length],style=(seed+Math.floor(seed/9))%4
 if(id===3){
  // A pair of woollen earmuffs framing the pinned-up curls.
  for(let s of [-1,1]){
   h.dab(shape,c,86*s,1634,7,27,48,43,-.229,.087*s,-.182*s)
   h.lock(c,[[s*89,1641,-22],[s*113,1676,-26],[s*91,1743,-32],[s*49,1782,-31],[0,1791,-26]],7.77,11,5,1.63,0)
  }
  return
 }
 if(style===3&&id===1)return
 const tilt=.038*((seed%5)-2)
 if(style===1||style===3){
  h.dab(shape,c,-2,1712,-7,106,79,139,.117,0,tilt)
  h.dab(shape,c,4,1681,99,85,7,54,.076,-.038,tilt)
  h.dab(button,0x3f3229,-1,1795,-27,6,4.2,6)
  if(fine)for(let i=0;i<8;i++){
   const a=i*TAU/8
   const points=Array.from({length:12},(_,j)=>{
    const t=(j+1)*.14
    return [105*Math.sin(t)*Math.sin(a)-1,1713+79*Math.cos(t)-12*Math.sin(t)*Math.cos(a),-14+137*Math.sin(t)*Math.cos(a)]
   })
   h.lock(0x5d4937,points,1.83,12,5,.73,0)
  }
 }else{
  h.dab(shape,c,0,1724,-16,101,99,138,.126,.01,tilt)
  h.dab(shape,c,0,1706,-11,108,62,141,.071,-.03,tilt)
  if(style===2)h.dab(shape,0xb99e7a,-8,1821,-32,34,31,36)
 }
 const rim=Array.from({length:26},(_,j)=>{
  const a=j*TAU/25
  return [100*Math.sin(a),1683+9*Math.cos(a)+tilt*91*Math.sin(a),-8+131*Math.cos(a)]
 })
 h.lock(c,rim,7.11,26,5,1.87,0,.3)
 if(fine)h.lock(0xbd8b59,rim.map(([x,y,z])=>[1.058*x,y+4,1.056*z]),1.643,26,5,1.34,0,.31)
}

export function headwear(parent,id,seed){
 const h=sewing(parent,hat)
 bonnet(h,id,seed,true)
 return h.finish()
}
export function distantHead(surface,hair,id,seed,principal){
 const low=new T.Group(),h=sewing(low)
 h.dab(profile(surface),tones[id],0,0,0,1000,1000,1000)
 h.dab(button,tones[id],0,1515,2,56,95,61,.22)
 h.dab(shape,hair,0,1698,-13,88,83,113,.029)
 if(id!==2&&id!==4)h.dab(shape,hair,0,1647,-44,83,103,71,-.031)
 if(id===3||id===1)h.dab(shape,hair,0,id===3?1797:1727,-88,77,64,85)
 if(!principal)bonnet(h,id,seed,false)
 for(const sign of [-1,1])h.dab(button,hair,32*sign,1642,104,13,6,7)
 h.finish()
 return low
}
