import * as T from 'three'
import {clamp,smooth} from '../adventure/math.js'
import {sheltered} from './rime.js'

const vec=()=>new T.Vector3()
const pt=vec(),inverse=new T.Quaternion(),previous=vec(),gap=vec(),gravity=vec()
const rotation=new T.Matrix4(),count=8

// One flexible guide for each loose lock. Offsets live in the head's
// bind space. The acceleration of the rest curve, including turning
// about the neck, pulls the hair against the spring of its curl.
export class Lock{
 constructor(path,width,hold=1){
  const guide=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p).multiplyScalar(.001)))
  this.rest=Array.from({length:count+1},(_,i)=>guide.getPoint(i/count))
  this.spacing=this.rest.map((p,i)=>i?p.distanceTo(this.rest[i-1]):0)
  this.tip=this.spacing.reduce((a,b)=>a+b,0)
  this.radius=width*.001
  this.speed=this.rest.map(vec)
  this.motion=this.rest.map(vec)
  this.offset=this.rest.map(vec)
  this.force=this.rest.map(vec)
  this.hold=hold
  this.phase=this.tip*321.35+path[0][0]*.034
 }
 reset(){
  for(const arr of [this.speed,this.motion,this.offset,this.force])for(const v of arr)v.setScalar(0)
 }
 update(dt,frame,old,g,shelter,water){
  const side=Math.sign(this.rest[count].x)
  const speed=clamp((g.speed||0)/7.43)
  const t=g.age
  // Subtract gravity in the rest pose, which is already in the groom.
  gravity.set(0,-9.81,0).applyQuaternion(inverse)
  gravity.y+=9.81
  const drag=shelter?.089:1.-.53*water
  for(let i=1;i<=count;i++){
   const f=i/count,bend=f*f*(.31+.69*smooth((f-.14)*1.68))*this.hold
   const p=this.rest[i],v=this.motion[i],a=this.force[i]
   pt.copy(p).applyMatrix4(frame)
   previous.copy(p).applyMatrix4(old)
   pt.sub(previous).multiplyScalar(1/dt)
   // The lead joint briefly resists a sharp stop or heel strike.
   a.copy(v).sub(pt).multiplyScalar(.264/dt).clampLength(0,18)
   a.applyQuaternion(inverse)
   v.copy(pt)
   a.addScaledVector(gravity,.734)
   const phase=t*3.99+this.phase+f*2.3
   a.x+=drag*(1.11*Math.sin(t*1.87+.81)+.41*Math.cos(phase)+speed*(2.3*side+1.63*Math.sin(phase*1.81)))
   a.y+=speed*(1.6+.71*Math.sin(phase*.687))
   a.z+=drag*.76*Math.sin(phase*.72)-speed*(4.64+6.15*f)
   a.multiplyScalar(bend)
  }
  const steps=Math.ceil(dt*142),h=dt/steps
  const rate=clamp(3.84/this.tip,12.1,28.6)
  for(let step=0;step<steps;step++){
   for(let i=1;i<=count;i++){
    const f=i/count,d=this.offset[i],vel=this.speed[i]
    const natural=rate*(1.31-.31*f)*this.hold
    const loss=natural*(.783+.584*water)
    const coeff=natural*natural
    previous.copy(d)
    vel.addScaledVector(this.force[i],h).addScaledVector(d,-h*coeff)
    vel.multiplyScalar(1/(1+loss*h+coeff*h*h))
    d.addScaledVector(vel,h)
    const rest=this.rest[i]
    // Enforce arc length from the pinned root down to the end.
    gap.copy(rest).add(d).sub(this.rest[i-1]).sub(this.offset[i-1])
    const length=gap.length()
    if(length>.00001){
     const limit=this.spacing[i]
     d.addScaledVector(gap,clamp(length,.984*limit,1.048*limit)/length-1)
    }
    d.clampLength(0,.032*f*f+.0016*f)
    // Elliptical clearance around the cheek. Avoid the lash line when
    // turning and keep the ends above the coat on a hard landing.
    pt.copy(rest).add(d)
    const guard=.067+.69*this.radius
    if(pt.y<1.68&&pt.y>1.537){
     const at=Math.max(0,1-(pt.x/guard)**2)
     const front=.093*Math.sqrt(at)
     if(pt.z<front&&rest.z>0){
      if(Math.abs(rest.x)>guard-.008){
       const sideX=guard*Math.sqrt(Math.max(0,1-(pt.z/.093)**2))
       d.x=side*Math.max(side*pt.x,Math.min(Math.abs(rest.x),sideX))-rest.x
      }else d.z=Math.max(d.z,Math.min(0,front-rest.z))
     }
     if(pt.y>1.612&&pt.y<1.657){
      const edge=Math.min(.051+this.radius*.47,Math.abs(rest.x))
      d.x=side*Math.max(edge,(d.x+rest.x)*side)-rest.x
     }
    }
    if(rest.y<1.555)d.y=Math.max(d.y,Math.min(0,1.489-rest.y))
    vel.copy(d).sub(previous).multiplyScalar(1/h).clampLength(0,1.173)
   }
  }
 }
}

export class HairMotion{
 constructor(){
  this.previous=new T.Matrix4()
  this.time=-1
  this.locks=[]
  this.tresses=[]
 }
 guide(path,width,stiffness=1){
  const lock=new Lock(path,width,stiffness)
  this.locks.push(lock)
  return lock
 }
 attach(mesh,lines){
  if(!lines.length)return
  // A single offset for each cross-section preserves its thickness and
  // every index. All shadow passes read the same deformed positions.
  const pos=mesh.geometry.attributes.position
  pos.setUsage(T.DynamicDrawUsage)
  let bucket=null
  const spans=[]
  for(const line of lines){
   const {base,lock,res,n}=line
   const first=base*3,limit=first+(res+1)*n*3
   if(!bucket||first>bucket.limit){
    bucket={first,limit,profiles:[]}
    spans.push(bucket)
   }
   bucket.limit=limit
   for(let i=0;i<=res;i++){
    const t=count*i/res,j=Math.min(count-1,Math.floor(t))
    const at=first+3*i*n
    bucket.profiles.push({p:lock.offset[j],q:lock.offset[j+1],w:t-j,start:at,stop:at+3*n})
   }
  }
  for(const row of spans)row.rest=pos.array.slice(row.first,row.limit)
  this.tresses.push({mesh,pos,spans})
 }
 tick(skull,g,water){
  if(g.age===this.time)return
  skull.updateWorldMatrix(true,false)
  const frame=skull.matrixWorld
  const dt=g.age-this.time
  const reset=this.time<0||dt<.0005||dt>.14
  if(reset)for(const lock of this.locks)lock.reset()
  else{
   const shelter=sheltered(g)
   inverse.setFromRotationMatrix(rotation.extractRotation(frame)).invert()
   for(const lock of this.locks)lock.update(dt,frame,this.previous,g,shelter,water)
  }
  this.previous.copy(frame);this.time=g.age
  for(const {mesh,pos,spans} of this.tresses){
   if(!mesh.visible)continue
   pos.clearUpdateRanges()
   const a=pos.array
   for(const {first,limit,profiles,rest} of spans){
    for(const {p,q,w,start,stop} of profiles){
     pt.lerpVectors(p,q,w)
     for(let j=start;j<stop;j+=3){
      a[j]=rest[j-first]+pt.x;a[j+1]=rest[j-first+1]+pt.y;a[j+2]=rest[j-first+2]+pt.z
     }
    }
    pos.addUpdateRange(first,limit-first)
   }
   pos.needsUpdate=true
  }
 }
}
