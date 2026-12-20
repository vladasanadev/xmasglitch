import hood from './hood.json' with {type:'json'}
import * as T from 'three'
import {random,smooth} from '../adventure/math.js'
import {jawline,smoothJaw} from './mandible.js'
import {sewing} from './tailor.js'

const tau=Math.PI*2

// The throat and the coat share one skin, skeleton and pigment shader.
// Bind the base to the breastbone and the upper rings to the neck and
// jaw, gradually shifting the weight as the collarbones turn away.
export function neckline(body,portrait=null){
 const rim=portrait?jawline(portrait):null
 const geo=body.geometry,attrs=geo.attributes,old=attrs.position.count,sides=rim?.length??52
 const section=[
  [1385,48,48,-16],[1395,55,54,-17],[1406,63,59,-18],
  [1414,68,61,-24],[1421,66,59,-27],[1429,62,55,-28],
  [1437,57,51,-29],[1447,52,47,-29],[1457,48.6,44,-28],
  [1467,46.9,42,-27],[1478,46,41,-26],[1488,46,42,-25],
  [1498,47.1,43,-24],[1510,48,44,-21],[1526,49.3,46,-17],
  [1533,49.8,49,-16],[1548,48,52,-12],[1566,47.3,56,-10]]
 const count=old+section.length*sides
 const jaw=portrait?.attributes.position
 const ratio=k=>Math.max(0,(k-9)/(section.length-10))
 const out={}
 for(const [key,buf]of Object.entries(attrs)){
  const a=new buf.array.constructor(count*buf.itemSize)
  a.set(buf.array)
  out[key]=new T.BufferAttribute(a,buf.itemSize,buf.normalized)
 }
 const bones=body.skeleton.bones
 const joint=name=>bones.findIndex(b=>b.name===name)
 const spine=joint('Spine'),low=joint('Spine01'),neck=joint('neck'),head=joint('Head')
 if([spine,low,neck,head].includes(-1))throw Error('Missing clavicle joint')
 const {position:p,skinIndex:ids,skinWeight:w,arms:tag,normal:n}=out
 const at=(i,y)=>{
  const rise=smooth((y-1421)/87),tilt=.73*smooth((y-1491)/73)
  const base=.341*(1-smooth((y-1394)/48))
  ids.setXYZW(i,low,spine,neck,head)
  w.setXYZW(i,base,1-rise-base,rise-tilt,tilt)
 }
 const faces=[]
 const a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3()
 for(const [k,[y,rx,rz,cz]] of section.entries()){
  for(let j=0;j<sides;j++){
   const i=old+k*sides+j
   let theta=tau*j/sides
   if(rim){
    const angle=Math.atan2(jaw.getX(rim[j])+.0008,jaw.getZ(rim[j])+.014)
    theta=.35*(theta+Math.PI+Math.PI/sides)+.65*(angle+tau)
   }
   const c=Math.cos(theta),d=Math.sin(theta)
   const tendon=Math.exp(-101*(Math.abs(d)-(.321+(y-1421)*.00407))**2)*Math.max(0,c)
   const hollow=2.71*Math.exp(-61*d*d-((y-1425)**2)/358)*Math.max(0,c)
   const f=smooth((y-1389)/41)*(1-smooth((y-1512)/43))
   const x=d*rx*(1+.016*tendon*f),z=cz+c*rz+2.38*tendon*f-hollow
   p.setXYZ(i,x*.001,y*.001,z*.001)
   tag.setX(i,-1)
   at(i,y)
   if(rim&&k>=9){
    // Ease from the tendons on the neck bone to a loop shared with the
    // talking head. Both endpoints have the same rest pose and weights.
    const t=ratio(k),q=smooth(t),j0=rim[j]
    const u=jaw.getX(j0)*1000,v=jaw.getY(j0)*1000,r=jaw.getZ(j0)*1000
    const roll=t*t*(2.-t)
    const raise=d*d*Math.sin(t*Math.PI)
    const h=1467+(v-1467)*t
    const tendon=1.93*Math.exp(-28*(Math.abs(d)-(.72+.25*t))**2)*Math.min(1,4*t)*Math.max(0,c)
    const side=46.9*d*(1.-roll)+u*roll+.374*raise*d
    const depth=(-27+c*42)*(1.-roll)+r*roll+tendon*(1-q)
    const phase=smooth((h-1467)/48)
    const groove=smooth((depth+62)/20)*(1.-smooth((depth+18)/29))*smooth((h-1467)/18)*smooth((v-h)/17)
    const radius=46.9-.5*phase+5*smooth((h-1524)/36)
    const mass=radius*Math.sqrt(Math.max(0,1.-((depth+27-13*phase)/(42+12*phase))**2))
    const profile=Math.sign(side)*mass-.8*phase
    p.setXYZ(i,(side+(profile-side)*groove)*.001,h*.001,depth*.001)
    const tilt=smooth((h-1465)/Math.min(58,v-1465)),base=.62*(1.-q)*(1.-q)
    w.setXYZW(i,0,base*(1-tilt),(1-base)*(1-tilt),tilt)
   }
   if(k===0)continue
   const next=old+k*sides+(j+1)%sides
   faces.push(i-sides,next-sides,i,next-sides,next,i)
  }
 }
 // Relax the coarse scan below the ring. Both sides converge to the
 // same tangent, preventing a bright patch as she lifts her chin.
 for(let i=0;i<old;i++){
  const x=p.getX(i)*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000
  if(rim&&attrs.zone.getX(i)!==3&&y>1421&&Math.abs(x)<80&&z> -89&&z<49){
   const gain=smooth((y-1421)/39)*smooth((80-Math.abs(x))/21)*smooth((z+89)/29)
   p.setXYZ(i,.001*x*(1.-.715*gain),.001*(y-gain*Math.max(0,y-1461)),.001*(z*(1.-.616*gain)-16*gain))
   if(gain>.97)continue
  }
  if(y<1373||Math.abs(x)>67||z>62||z< -46)continue
  const gain=smooth((y-1383)/33)*smooth((67-Math.abs(x))/23)*smooth((62-z)/25)
  const q=smooth((z+46)/41)*gain
  p.setZ(i,(z-q*smooth((y-1402)/37)*8.71)*.001)
  p.setX(i,x*(1-gain*.255*smooth((y-1410)/53))*.001)
  if(gain>.747)at(i,y)
  if(q>.016){
   normal.fromBufferAttribute(n,i)
   normal.lerp(a.set(x*.0061,.524,1).normalize(),q).normalize()
   n.setXYZ(i,normal.x,normal.y,normal.z)
   tag.setX(i,-q)
  }
 }
 for(let i=old;i<count;i++){
  const j=(i-old)%sides
  const prev=j?i-1:i+sides-1,next=j===sides-1?i-sides+1:i+1
  a.fromBufferAttribute(p,next).sub(normal.fromBufferAttribute(p,prev))
  b.fromBufferAttribute(p,i+sides<count?i+sides:i).sub(normal.fromBufferAttribute(p,i-sides>=old?i-sides:i))
  normal.crossVectors(a,b).normalize()
  const x=p.getX(i)*1000
  const q=smooth((1.432-p.getY(i))/.023)*smooth((p.getZ(i)+.025)/.043)
  normal.lerp(a.set(x*.0061,.524,1).normalize(),q).normalize()
  if(rim&&i>=count-sides){
   const nf=portrait.attributes.normal
   normal.lerp(a.fromBufferAttribute(nf,rim[j]),.597).normalize()
   nf.setXYZ(rim[j],normal.x,normal.y,normal.z)
  }
  n.setXYZ(i,normal.x,normal.y,normal.z)
 }
 if(rim)smoothJaw(portrait,out,old+5*sides,rim,faces)
 for(const [key,buf]of Object.entries(out))geo.setAttribute(key,buf)
 geo.setIndex([...geo.index.array,...faces])
 geo.computeBoundingBox();geo.computeBoundingSphere()
}

// Keep the turnover of the collar behind the lapel. It follows the spine,
// while the exposed pile on each shoulder follows the sleeve's joint blend.
export function roll(spine){
 const p=[[68,1414,31],[81,1446,34],[92,1467,24],[99,1486,-5],[103,1492,-44],[85,1498,-84],[46,1506,-107],[0,1509,-112]]
 const path=p.concat(p.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z]))
 const wool=sewing(spine,new T.MeshStandardMaterial({vertexColors:true,roughness:.952}))
 wool.lock(0xcaaa84,path,29.4,79,19,.941,0,.058)
 const mesh=wool.finish()
 mesh.name='Mei · turned collar'
 mesh.castShadow=false
 return mesh
}

// Each curl has two triangular sections and a tip. Inherit the four largest
// influences interpolated at the root, avoiding a rigid fringe that floats
// as she raises an arm. Winding and length vary across individual clumps.
export function fleece(body,turn,lining=false){
 const n0=new T.Vector3(),n1=new T.Vector3(),n2=new T.Vector3()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3()
 const p=new T.Vector3(),d=new T.Vector3(),e=new T.Vector3(),q=new T.Vector3()
 const t=new T.Vector3(),s=new T.Vector3(),f=new T.Vector3()
 const color=new T.Color(),r=random(192)
 const shade=new T.MeshStandardMaterial({vertexColors:true,roughness:.944})
 const unit=new T.Vector3(),normal=new T.Vector3()
 function comb(src,skin){
  const g=src.geometry
  const {position,normal:norm,zone,skinIndex:bone,skinWeight:power}=g.attributes
  const count=lining?18300:skin?14600:11700
  const xyz=new Float32Array(21*count),ns=new Float32Array(21*count),rgb=new Float32Array(21*count)
  const ids=skin&&new Uint16Array(28*count),weights=skin&&new Float32Array(28*count)
  const index=new Uint32Array(count*27)
  const influences=new Map()
  const joints=new Uint16Array(4),w=new Float32Array(4)
  // Uniform reservoir over the entire seam. Its winding starts on the right
  // lapel, so filling the buffer in face order leaves bare wool on the left.
  const pick=random(8011)
  let size=0,seen=0
  function curl(x,y,z,i,j,k){
   const slot=seen<count?seen:Math.floor(pick()*(seen+1))
   seen++
   if(slot>=count)return
   size=Math.min(count,seen)
   const base=slot*7
   let pointer=slot*27
   if(skin){
    influences.clear()
    for(let h=0;h<3;h++){
     const root=h===0?i:h===1?j:k,area=h===0?x:h===1?y:z
     for(let b=0;b<4;b++){
      const joint=bone.getComponent(root,b)
      influences.set(joint,(influences.get(joint)||0)+area*power.getComponent(root,b))
     }
    }
    w.fill(0)
    for(const [key,value] of influences){
     if(value<=w[3])continue
     let rank=3
     while(rank>0&&value>w[rank-1]){
      w[rank]=w[rank-1];joints[rank]=joints[rank-1];rank--
     }
     w[rank]=value;joints[rank]=key
    }
    const total=w[0]+w[1]+w[2]+w[3]
    for(let l=0;l<4;l++)w[l]/=total
    for(let m=0;m<7;m++){
     ids.set(joints,(base+m)*4);weights.set(w,(base+m)*4)
    }
   }
   const spin=p.x*352+p.y*477+p.z*341
   const twist=Math.sin(spin)*.33
   const clump=.51+.49*Math.cos((lining?268:407)*p.z+Math.sin(p.x*124+p.y*171)*2.876)
   const h=lining?.00291+.00721*r()**2+.00611*clump:.00139+.00321*r()+.00221*clump
   const w1=(.000411+r()*.000391)*(lining?1.53:1)
   const phase=tau*r(),bend=(.00069+.00187*r())*(lining?2.29:1)
   const lift=lining?.00321:skin?.00094:.00169
   if(lining)t.set(.459*Math.sin(p.z*44)+twist,-1,.36+twist)
   else t.set(.59+twist,.17+twist,1.)
   s.crossVectors(n,t).normalize()
   t.crossVectors(s,n).normalize()
   color.setHex(r()<.46?0xeeceab:r()>.21?0xe1bc92:0xffe3c1).multiplyScalar(.737+.15*r()+.208*clump)
   for(let v=0;v<7;v++){
    const j=base+v,u=j*3,level=v<3?0:v<6?1:2
    const radius=level===0?w1:level===1?w1*.621:0
    const ang=phase+tau*(v%3)/3+level*.51
    const rise=level===0?-.00083:level===1?h*.621:h+lift*.43
    const arc=level===0?0:level===1?bend:bend*.426
    const advance=(level===0?0:level===1?.00044:.001463)*(lining?3.221:1)
    unit.copy(t).multiplyScalar(Math.cos(ang)).addScaledVector(s,Math.sin(ang))
    q.copy(p).addScaledVector(n,rise)
     .addScaledVector(t,arc*Math.cos(phase)+advance)
     .addScaledVector(s,arc*Math.sin(phase)+twist*.0021)
     .addScaledVector(unit,radius)
    q.toArray(xyz,u)
    normal.copy(n).addScaledVector(unit,level===2?.139:.394).normalize().toArray(ns,u)
    const shade=level===0?(lining?.463:.673):level===1?.926:1.196
    rgb[u]=shade*color.r;rgb[u+1]=shade*color.g;rgb[u+2]=shade*color.b
   }
   for(let m=0;m<3;m++){
    const a=base+m,b=base+(m+1)%3
    index[pointer++]=a;index[pointer++]=b;index[pointer++]=a+3
    index[pointer++]=b;index[pointer++]=b+3;index[pointer++]=a+3
    index[pointer++]=a+3;index[pointer++]=b+3;index[pointer++]=base+6
   }
  }
  let group=0
  for(let l=0;l<g.index.count;l+=3){
   if(lining){
    while(group<hood.length&&l>=hood[group+1])group+=2
    if(group===hood.length)break
    if(l<hood[group])continue
   }
   const i=g.index.getX(l),j=g.index.getX(l+1),k=g.index.getX(l+2)
   if(skin&&!lining&&(zone.getX(i)!==3||zone.getX(j)!==3||zone.getX(k)!==3))continue
   a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,j);c.fromBufferAttribute(position,k)
   if(skin&&a.y<1.371)continue
   n0.fromBufferAttribute(norm,i);n1.fromBufferAttribute(norm,j);n2.fromBufferAttribute(norm,k)
   f.crossVectors(d.subVectors(b,a),e.subVectors(c,a))
   const number=Math.min(67,Math.floor(f.length()*(lining?68366:skin?69171:77996)+r()))
   for(let m=0;m<number;m++){
    const b0=Math.sqrt(r()),x=1-b0,y=b0*r(),z=b0-y
    p.copy(a).multiplyScalar(x).addScaledVector(b,y).addScaledVector(c,z)
    n.copy(n0).multiplyScalar(x).addScaledVector(n1,y).addScaledVector(n2,z).normalize()
    if(skin&&!lining&&(f.dot(n)<.0||p.y<1.382||p.y<1.414&&Math.abs(p.x)>.148||n.y<-.31))continue
    if(skin&&p.y>1.491&&p.z<.011&&Math.abs(p.x)<.125)continue
    if(!skin&&n.y<-.65)continue
    curl(x,y,z,i,j,k)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [key,buf]of [['position',xyz],['normal',ns],['color',rgb]])
   geo.setAttribute(key,new T.BufferAttribute(buf.slice(0,size*21),3))
  // Group the nine triangles of each curl, then distribute precision
  // changes across the coat. A distance change never cuts a curl in half
  // or reveals a bare patch running in triangle order across the collar.
  const order=random(73526)
  for(let i=size-1;i>0;i--){
   const j=Math.floor(order()*(i+1))
   for(let k=0;k<27;k++){
    const old=index[i*27+k]
    index[i*27+k]=index[j*27+k]
    index[j*27+k]=old
   }
  }
  geo.setIndex(new T.BufferAttribute(index.slice(0,size*27),1))
  let mesh
  if(skin){
   geo.setAttribute('skinIndex',new T.BufferAttribute(ids.slice(0,size*28),4))
   geo.setAttribute('skinWeight',new T.BufferAttribute(weights.slice(0,size*28),4))
   mesh=new T.SkinnedMesh(geo,shade)
   mesh.position.copy(src.position);mesh.scale.copy(src.scale);mesh.quaternion.copy(src.quaternion)
   mesh.bindMode=src.bindMode
   mesh.bind(src.skeleton,src.bindMatrix)
   mesh.boundingSphere=src.boundingSphere?.clone()??null
  }else mesh=new T.Mesh(geo,shade)
  mesh.name=lining?'Yun · hood piping':skin?'Shearling · shoulders':'Shearling · roll'
  mesh.receiveShadow=true;mesh.castShadow=false
  mesh.userData.character=true
  mesh.layers.set(1)
  src.parent.add(mesh)
  return mesh
 }
 const curls=[comb(body,true)]
 if(turn)curls.push(comb(turn,false))
 return (near,distance=0)=>{
  const fraction=Math.min(1,(2.037/Math.max(.01,distance))**2.862)
  for(const m of curls){
   m.visible=near
   const count=m.geometry.index.count
   m.geometry.setDrawRange(0,Math.round(count*fraction/27)*27)
  }
 }
}
