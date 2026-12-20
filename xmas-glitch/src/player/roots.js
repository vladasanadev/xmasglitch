import * as T from 'three'
import {random,smooth} from '../adventure/math.js'

// Locate the forward surface of the actual subdivided skull in its bind
// pose. The groom is in mm. A few buckets keep the one-off fit cheap.
export function forelockSurface(geometry){
 const buckets=Array.from({length:52},()=>[])
 const p=geometry.attributes.position,ids=geometry.index.array
 const at=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const column=x=>Math.floor((x+78)/3)
 for(let j=0;j<ids.length;j+=3){
  const i=ids[j]
  if(p.getY(i)<1.607||p.getZ(i)<-.002)continue
  at.fromBufferAttribute(p,i).multiplyScalar(1000)
  u.fromBufferAttribute(p,ids[j+1]).multiplyScalar(1000)
  v.fromBufferAttribute(p,ids[j+2]).multiplyScalar(1000)
  const left=Math.max(0,column(Math.min(at.x,u.x,v.x)))
  const right=Math.min(51,column(Math.max(at.x,u.x,v.x)))
  u.sub(at);v.sub(at)
  const d=u.x*v.y-u.y*v.x
  if(d<=.0001)continue
  const tri={x:at.x,y:at.y,z:at.z,ax:v.y/d,ay:-v.x/d,bx:-u.y/d,by:u.x/d,uz:u.z,vz:v.z}
  for(let k=left;k<=right;k++)buckets[k].push(tri)
 }
 return (x,y)=>{
  let front=-Infinity
  for(const q of buckets[column(x)]||[]){
   const px=x-q.x,py=y-q.y,a=px*q.ax+py*q.ay,b=px*q.bx+py*q.by
   if(a<-.00001||b<-.00001||a+b>1.00001)continue
   front=Math.max(front,q.z+q.uz*a+q.vz*b)
  }
  return Number.isFinite(front)?front:null
 }
}

// Scatter short hairs in small families with the same initial direction.
// The first point is barely under the skin. A much finer arc touches the
// skull again before the ends disappear into the longer upsweep.
export function temples(surface,fine,pigment){
 const rnd=random(833901),signed=()=>2*rnd()-1
 for(const side of [-1,1])for(let k=0;k<74;k++){
  const u=(k+rnd())/74,base=side*(.48+57.9*u)
  const peak=3.7*smooth(u*3.88)-17.72*smooth((u-.39)*1.54)
  const lower=1694.94+peak+1.88*Math.sin(u*16.2+side)+2.77*signed()
  const dir=side*(.29+.403*Math.sin(u*7.1)+signed()*.62)
  const normal=.229+.96*rnd()
  const tone=pigment[1+Math.floor(6*rnd())]
  const fibres=3+Math.floor(rnd()*4)
  for(let i=0;i<fibres;i++){
   const xx=base+.968*signed(),yy=lower+signed()*1.911
   const offset=1.133*signed()
   const kink=signed()*1.17
   const path=[]
   for(let j=0;j<6;j++){
    const t=j*.2
    const x=xx+dir*t*11.1+offset*t+Math.sin(4.36*t)*kink
    const y=yy+19.5*t-1.68*Math.sin(Math.PI*t)
    const scalp=surface(x,y)
    if(scalp==null)break
    const z=scalp-.258+normal*3.96*t*t+.826*Math.sin(Math.PI*t)
    path.push(new T.Vector3(x,y,z))
   }
   if(path.length<4)continue
   const curve=new T.CatmullRomCurve3(path)
   fine.strand(curve,tone,.041+.097*rnd(),.75,8,3,.0006,.862,.934,.756)
  }
 }
}
